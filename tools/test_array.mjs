// Test arrays and indexing via node test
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
  // Allocate output buffer first so memory is stable
  const outCap = 65536;
  const outPtr = blood_alloc(outCap, 1);
  const srcPtr = blood_alloc(enc.length + 64, 1);

  const memBytes = new Uint8Array(inst.exports.memory.buffer);
  memBytes.set(enc, srcPtr);

  const res = neo_compile_raw(srcPtr, enc.length, outPtr, outCap);
  if (res < 0) {
    throw new Error(`Neo compilation failed with code ${res}`);
  }

  const wasmBytes = new Uint8Array(inst.exports.memory.buffer, outPtr, res);
  return new Uint8Array(wasmBytes);
}

const source = `fn main() {
    let a = [10, 20, 30]
    return a[0]
}`;

const wasmModuleBytes = compileNeo(source);
console.log("Successfully compiled array example, size:", wasmModuleBytes.length);

writeFileSync("build/test-array.wasm", wasmModuleBytes);
const generatedModule = new WebAssembly.Module(wasmModuleBytes);
const generatedInstance = new WebAssembly.Instance(generatedModule, {
  env: { memory: new WebAssembly.Memory({ initial: 2 }) }
});
const result = generatedInstance.exports.main();
console.log("Generated module main() returned:", result);
assert(result === 10, `Expected 10, got ${result}`);
console.log("Array test passed successfully!");

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}
