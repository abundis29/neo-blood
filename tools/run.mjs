import { readFileSync } from 'node:fs';

const wasmBuffer = readFileSync(process.argv[2] || 'build/server.wasm');
const mod = new WebAssembly.Module(wasmBuffer);
const inst = new WebAssembly.Instance(mod, {
  env: { memory: new WebAssembly.Memory({ initial: 2 }) }
});
if (typeof inst.exports.main === 'function') {
  console.log('Execution result: ' + inst.exports.main());
} else {
  console.log('No main exported');
}
