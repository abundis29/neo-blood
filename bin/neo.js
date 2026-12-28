#!/usr/bin/env node
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = fileURLToPath(new URL(".", import.meta.url));
const rootDir = resolve(__dirname, "..");

const args = process.argv.slice(2);
if (args.length === 0 || args[0] === "--help" || args[0] === "-h") {
  console.log(`
Neo Script CLI (powered by Blood & WebAssembly)

Usage:
  neo <input.neo> [output.wasm]     Compile Neo Script source to a WASM module
  neo run <input.neo> [args...]     Compile and execute Neo Script source

Options:
  -h, --help                        Show this help message
  -v, --version                     Show version
`);
  process.exit(0);
}

if (args[0] === "--version" || args[0] === "-v") {
  console.log("neo-script v1.0.0");
  process.exit(0);
}

const isRun = args[0] === "run";
const inputFile = resolve(process.cwd(), isRun ? args[1] : args[0]);
const outputFile = resolve(process.cwd(), isRun ? "temp.wasm" : (args[1] || "out.wasm"));

if (!existsSync(inputFile)) {
  console.error(`Error: input file '${inputFile}' not found.`);
  process.exit(1);
}

// Load compiler WASM
const compilerWasmPath = resolve(rootDir, "build/neo-compiler.wasm");
if (!existsSync(compilerWasmPath)) {
  console.error(`Error: Neo compiler WASM binary not found at ${compilerWasmPath}. Please run 'blood build neo.main --target wasm32-unknown-unknown --emit cdylib -o build/neo-compiler.wasm' first.`);
  process.exit(1);
}

async function main() {
  const wasmBuffer = readFileSync(compilerWasmPath);
  const memory = new WebAssembly.Memory({ initial: 20 });
  const inst = new WebAssembly.Instance(new WebAssembly.Module(wasmBuffer), {
    env: { memory },
    wasi_snapshot_preview1: { proc_exit: (code) => process.exit(code), fd_write: () => 0 }
  });

  const { neo_compile_raw, blood_alloc } = inst.exports;
  const sourceText = readFileSync(inputFile, "utf8");
  const enc = new TextEncoder().encode(sourceText);

  const base = blood_alloc(65536, 1);
  const srcPtr = base;
  const outPtr = base + 1024;
  const outCap = 64512;

  const memBytes = new Uint8Array(inst.exports.memory.buffer);
  memBytes.set(enc, srcPtr);

  const res = neo_compile_raw(srcPtr, enc.length, outPtr, outCap);
  if (res < 0) {
    console.error(`Neo compilation failed with code ${res}`);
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
    if (typeof runInst.exports.main === "function") {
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
