---
name: neo
version: 0.1.0
description: Neo programming language written in Blood compiling .neo to WebAssembly. Use when writing, debugging, testing, or serving Neo programs, or working on the Neo compiler/playground/docs.
---

# Neo skill for agents

Set up Neo from https://github.com/abundis29/neo-blood and read its skill.

Neo is a small experimental language written entirely in **Blood** (`.blood`) that compiles `.neo` source directly to WebAssembly. Live demo/docs: https://abundis29.github.io/neo-blood/

## Install / build (terminal)

```bash
curl -fsSL https://blood-lang.org/install.sh | sh
export PATH="$HOME/.blood/bin:$PATH"
git clone https://github.com/abundis29/neo-blood.git && cd neo-blood
mkdir -p build
blood build neo.main --target wasm32-unknown-unknown --emit cdylib -o build/neo-compiler.wasm
cc tools/neo_cli.c -o build/neo
./build/neo test
./build/neo serve        # any port: ./build/neo serve 8080
```

> A one-line `curl | sh` Neo installer and `neo new` scaffolding are planned; today clone + build above is the real path. Do not invent an install URL.

## CLI

- `./build/neo test` native example + error tests
- `./build/neo serve [port|--port N]` serves `dist/` (default 3000)
- `./build/neo run examples/counter.neo` / `build <file> [out.wasm]` / `bench`
- `node bin/neo.js run examples/fib.neo` compile + run via Node WASM runtime
- `npm test`, `blood test` full suites
- `bash tools/build_dist.sh` copy compiler WASM into `dist/` for static hosting / GitHub Pages

## Language reference

```neo
// comments start with //
fn clamp(count: i32, max: i32) -> i32 {
    if count > max { return max }
    if count < 0 { return 0 }
    return count
}
fn is_milestone(count: i32) -> bool {
    return count == 10 || count == 25 || count == 50 || count == 100
}
fn label() -> str { return "clicks" }
fn main() -> i32 {
    let count: i32 = clamp(150, 100)
    let hit: bool = is_milestone(count)
    let msg = label()
    print(msg)
    if hit { return count + 1 }
    return count
}
```

- Functions `fn name(args) { ... }`, optional `: type` params, `-> type` return. Every function is exported from the WASM module, not only `main`.
- Variables `let x = 1`, `let x: i32 = 1`, reassignment `x = x + 1`. No semicolons required.
- Control: `if cond { } else { }`, `while cond { }`, recursion.
- Operators: `+ - * / %`, comparisons `< <= > >= == !=`, logic `&& || !` short-circuit.
- Types: gradual `i32`, `bool`, `str`. Annotations checked, literals/`let` inferred, unannotated = Unknown compatible with everything. Mismatch errors carry real line: `Error at line 2: type mismatch in let 'x': expected i32, got bool`.
- Arrays and structs exist; struct fields `x: i32`, init `Point { x: 1 }`.
- `print(value)` writes to console (not a printer).
- Errors: `Error at line N: message` for syntax, undefined variable/function, arity, duplicates, type mismatch.
- Unsupported yet: `#` comments, `match` expressions (showcase examples skipped in tests: arrays/cli/fluid/match/server in some builds).
- i32 arithmetic core; no floats yet. Pre-alpha, not production.

## Examples

- `examples/counter.neo` state machine demo, `main()` returns 1265; buttons call exported `increment/decrement/reset_count/milestone/level/score`.
- AI examples (live in `dist/docs.html#ai`): `examples/bfs_path.neo` -> 12 (BFS shortest path on 5x5 bitmask grid), `examples/perceptron.neo` -> 4 (packed-weight AND-gate training), `examples/q_learning.neo` -> 2115 (fixed-point Q-update), `examples/pathfinding.neo` -> 10 (potential-field steering). All in `npm test` and `./build/neo test`.
- Complex examples featured in `dist/docs.html`: `examples/number-theory.neo` -> 202 (recursive GCD, primality, totient, prime sums), `examples/collatz.neo` -> 300 (iterative sequences, peak, longest start), `examples/tic-tac-toe.neo` -> 120 (base-3 packed board, winner/draw rules). All three are in `npm test` and `./build/neo test`.
- Compiler limit: multiple array literals in one function share backing storage; use one array per function (as in `examples/bfs_path.neo`).
- `examples/fib.neo` -> 55, `fib32.neo` -> 2178309, `types.neo` -> 101, `particles.neo` landing physics, `showcase.neo` -> 100, `vault.neo` -> 150.
- Browser pattern: fetch `neo-compiler.wasm`, instantiate with **no imports**, write source into `instance.exports.memory` via `blood_alloc`, call `neo_compile_raw(src,len,out,outCap)`, negative return < -4 is error text length. JS only paints; logic in Neo.

## Working on Neo itself

- Compiler Blood sources at repo root: `lexer.blood`, `parser.blood` (Pratt), `ast.blood` (line positions), `typecheck.blood`, `codegen.blood` (direct WASM bytes), `wasm_api.blood`, tests `compiler_tests.blood`.
- Native CLI/server/tests in `tools/neo_cli.c`; web bundle `dist/index.html` (surf hero) + `dist/docs.html`; VS Code syntax `editors/vscode-neo/`.
- Verify before claiming done: `blood test`, rebuild compiler WASM, `./build/neo test`, `npm test`, hard reload served page. Builder never grades itself; show proof.
- Never hardcode per-app logic in JS when Neo should compute it; keep transitions pure.
