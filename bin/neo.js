#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = fileURLToPath(new URL('.', import.meta.url));
const rootDir = resolve(__dirname, '..');

const args = process.argv.slice(2);
const command = args[0];

if (!command || command === '--help' || command === '-h') {
  console.log(`
Neo-Blood CLI v1.0.0
A blazing-fast programming language and WASM compiler written in Blood.

Usage:
  neo build <input.neo> [output.wasm]   Compile Neo script to WebAssembly
  neo run <input.neo>                 Compile and execute Neo script instantly
  neo ide                             Start the local Web IDE playground server
  neo test                            Run the compiler test suite

Options:
  -h, --help                          Show help
  -v, --version                       Show version
`);
  process.exit(0);
}

if (command === '--version' || command === '-v') {
  console.log('neo-blood v1.0.0');
  process.exit(0);
}

if (command === 'ide') {
  console.log('Starting Neo Native Web Server on port 3000...');
  const { execSync } = await import('node:child_process');
  execSync('cc tools/http_server.c -o build/neo_http_server && ./build/neo_http_server', { stdio: 'inherit', cwd: rootDir });
  process.exit(0);
}

if (command === 'test') {
  console.log('Running Blood compiler test suite...');
  const { execSync } = await import('node:child_process');
  execSync('blood test', { stdio: 'inherit', cwd: rootDir });
  process.exit(0);
}

const isRun = command === 'run';
const isBuild = command === 'build' || (!isRun && !command.startsWith('-'));

if (!isRun && !isBuild) {
  console.error(`Unknown command '${command}'. Run 'neo --help' for usage.`);
  process.exit(1);
}

const inputFile = resolve(process.cwd(), isRun ? args[1] : args[1]);
const outputFile = resolve(process.cwd(), isRun ? 'temp.wasm' : (args[2] || 'out.wasm'));

if (!inputFile || !existsSync(inputFile)) {
  console.error(`Error: input file '${inputFile || ''}' not found.`);
  process.exit(1);
}

const compilerWasmPath = resolve(rootDir, 'build/neo-compiler.wasm');
if (!existsSync(compilerWasmPath)) {
  console.error(`Error: Neo compiler WASM binary not found at ${compilerWasmPath}. Please run 'blood build neo.main --target wasm32-unknown-unknown --emit cdylib -o build/neo-compiler.wasm' first.`);
  process.exit(1);
}

async function main() {
  const wasmBuffer = readFileSync(compilerWasmPath);
  const memory = new WebAssembly.Memory({ initial: 2, maximum: 10000 }); 
  const inst = new WebAssembly.Instance(new WebAssembly.Module(wasmBuffer), {
    env: { memory },
    wasi_snapshot_preview1: { proc_exit: (code) => process.exit(code), fd_write: () => 0 }
  });
  // ... and dynamically grow it if needed
  memory.grow(2000); 

  const { neo_compile_raw, blood_alloc } = inst.exports;
  const sourceText = readFileSync(inputFile, 'utf8');
  const enc = new TextEncoder().encode(sourceText);

  // Allocate source and output in separate, size-aware regions.
  const outCap = Math.max(65536, enc.length * 2);
  const needed = enc.length + outCap + 1024 + (1000000 * 4); // Include space for database
  const currentBytes = inst.exports.memory.buffer.byteLength;
  if (needed > currentBytes) {
    const pages = Math.ceil((needed - currentBytes) / 65536);
    inst.exports.memory.grow(pages);
  }
  const srcPtr = blood_alloc(enc.length, 1);
  const outPtr = blood_alloc(outCap, 1);
  if (!srcPtr || !outPtr) {
    console.error(`Error: could not allocate ${needed} bytes for source (${enc.length}) and output (${outCap}).`);
    process.exit(1);
  }

  const memBytes = new Uint8Array(inst.exports.memory.buffer);
  memBytes.set(enc, srcPtr);

  const res = neo_compile_raw(srcPtr, enc.length, outPtr, outCap);
  if (res < 0) {
    // Negative length beyond legacy codes -1..-4: error message
    // ("Error at line N: ...") written into the output buffer.
    if (res < -4) {
      const msgBytes = new Uint8Array(inst.exports.memory.buffer, outPtr, -res);
      console.error(new TextDecoder().decode(msgBytes));
    } else {
      console.error(`Neo compilation failed with code ${res}`);
    }
    process.exit(1);
  }

  const wasmBytes = new Uint8Array(inst.exports.memory.buffer, outPtr, res);
  writeFileSync(outputFile, wasmBytes);
  console.log(`Successfully compiled '${inputFile}' -> '${outputFile}' (${res} bytes)`);

  if (isRun) {
    const mod = new WebAssembly.Module(wasmBytes);
    const runInst = new WebAssembly.Instance(mod, {
      env: { memory: new WebAssembly.Memory({ initial: 2 }) }
    });
    if (typeof runInst.exports.main === 'function') {
      const result = runInst.exports.main();
      console.log(`Execution result: ${result}`);
    } else {
      console.error("Warning: generated WASM module does not export 'main()'");
    }
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
