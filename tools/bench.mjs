import { readFileSync } from 'node:fs';
const mod = new WebAssembly.Module(readFileSync('build/fib32.wasm'));
const inst = new WebAssembly.Instance(mod);

function jsFib(n) {
    if (n <= 1) return n;
    return jsFib(n - 1) + jsFib(n - 2);
}

const t0 = performance.now();
const r1 = jsFib(32);
const t1 = performance.now();
console.log('JS fib(32):', r1, 'in', (t1 - t0).toFixed(2), 'ms');

const t2 = performance.now();
const r2 = inst.exports.main();
const t3 = performance.now();
console.log('Neo WASM fib(32):', r2, 'in', (t3 - t2).toFixed(2), 'ms');
