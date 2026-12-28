import { performance } from 'node:perf_hooks';
import { readFileSync } from 'node:fs';

// 1. JavaScript Fibonacci implementation
function fibJs(n) {
  if (n <= 1) return n;
  return fibJs(n - 1) + fibJs(n - 2);
}

async function runBenchmark() {
  console.log("==================================================");
  console.log("   Neo-Blood (WASM) vs JavaScript Benchmark Suite ");
  console.log("==================================================");

  const n = 35; // Compute fib(35) for heavy benchmark

  // --- Benchmark JavaScript ---
  const startJs = performance.now();
  const resJs = fibJs(n);
  const timeJs = performance.now() - startJs;
  console.log(`[JavaScript] fib(${n}) = ${resJs} | Time: ${timeJs.toFixed(2)}ms`);

  // --- Benchmark Neo-Blood (via WASM) ---
  try {
    const wasmBytes = readFileSync('build/fib.wasm');
    const mod = await WebAssembly.compile(wasmBytes);
    const inst = new WebAssembly.Instance(mod, {});
    
    // Note: if fib is exported or we have a wrapper
    if (typeof inst.exports.main === 'function') {
      const startWasm = performance.now();
      const resWasm = inst.exports.main();
      const timeWasm = performance.now() - startWasm;
      console.log(`[Neo WASM]   main() returned ${resWasm}   | Time: ${timeWasm.toFixed(2)}ms`);
      console.log(`\nSpeedup factor: ${(timeJs / timeWasm).toFixed(2)}x`);
    }
  } catch (err) {
    console.log("[Neo WASM]   (Build build/fib.wasm first via './build/neo build examples/fib.neo build/fib.wasm')");
  }
  console.log("==================================================");
}

runBenchmark();
