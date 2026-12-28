// Test the WebAssembly compiler build of Neo Script:
// node tools/test_compiler.mjs
import { readFileSync, writeFileSync } from "node:fs";

const wasmBuffer = readFileSync("build/neo-compiler.wasm");
const memory = new WebAssembly.Memory({ initial: 20 });
const inst = new WebAssembly.Instance(new WebAssembly.Module(wasmBuffer), {
  env: { memory },
  wasi_snapshot_preview1: { proc_exit: () => {}, fd_write: () => 0 }
});

const { neo_compile_raw, blood_alloc, blood_free } = inst.exports;

function compileNeo(sourceText) {
  const enc = new TextEncoder().encode(sourceText);
  const base = blood_alloc(65536, 1);
  const srcPtr = base;
  const outPtr = base + 1024;
  const outCap = 65536;

  const memBytes = new Uint8Array(inst.exports.memory.buffer);
  memBytes.set(enc, srcPtr);

  const res = neo_compile_raw(srcPtr, enc.length, outPtr, outCap);
  if (res < 0) {
    throw new Error(`Neo compilation failed with code ${res}`);
  }

  const wasmBytes = new Uint8Array(inst.exports.memory.buffer, outPtr, res);
  return new Uint8Array(wasmBytes);
}

const source = "fn main() { return 42; }";
const wasmModuleBytes = compileNeo(source);
console.log("Successfully compiled Neo source into WASM module of size:", wasmModuleBytes.length);

writeFileSync("build/test-generated.wasm", wasmModuleBytes);
const generatedModule = new WebAssembly.Module(wasmModuleBytes);
const generatedInstance = new WebAssembly.Instance(generatedModule);
const result = generatedInstance.exports.main();
console.log("Generated module main() returned:", result);
assert(result === 42, `Expected 42, got ${result}`);
console.log("All compiler WASM smoke tests passed!");

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}
