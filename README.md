# Neo-Blood (`neo-blood`)

[![Neo-Blood CI](https://github.com/abundis29/neo-blood/actions/workflows/main.yml/badge.svg)](https://github.com/abundis29/neo-blood/actions/workflows/main.yml)

**Neo** is a small programming language and compiler, written entirely in **Blood** (`.blood`), that compiles Neo source (`.neo`) directly to WebAssembly (`.wasm`). It is a young, experimental project: a real compiler pipeline (lexer, Pratt parser, AST, WASM codegen) that you can read end to end, break, and fix.

## Demo: the click counter

The centerpiece demo is a click counter whose **entire state machine is written in Neo** ([`examples/counter.neo`](examples/counter.neo)): clamping, increment/decrement, reset, milestones at 10/25/50/100, level, and a triangular score. The web page only paints what Neo returns; every button calls an exported function of the WASM module that Neo compiled in your browser.

```neo
fn clamp_count(count) {
    if count < 0 { return 0 }
    if count > 999 { return 999 }
    return count
}
fn increment(count, step) { return clamp_count(count + step) }
fn milestone(count) {
    if count >= 100 { return 4 }
    if count >= 50 { return 3 }
    if count >= 25 { return 2 }
    if count >= 10 { return 1 }
    return 0
}
```

### Try it in the playground

```bash
bash tools/build_dist.sh   # copies the compiler WASM into dist/
cc tools/neo_cli.c -o build/neo
./build/neo serve          # Neo serves dist/ itself, no Python, no Node server
# Any port works: ./build/neo serve 8080   (or ./build/neo serve --port 8080)
```

Open http://localhost:3000 (or http://localhost:8080 if you picked that port; the server prints the URL on startup). Full documentation lives at [`dist/docs.html`](dist/docs.html), served at http://localhost:3000/docs.html. The counter is the first thing on the page: click **+1** / **+10** / **-1** / **Reset** and watch the count, milestone message, progress bar, level, and score update, all computed by Neo functions. Below it is the full playground: edit any `.neo` program (the counter is loaded by default), press **Run**, and it compiles and executes locally in the tab.

The `dist/` folder is also a standalone static bundle (`index.html` + `neo-compiler.wasm`): any static host can serve it, and the browser does all the work. No `cc`, no Node, no server code at runtime.

## Docs: `counter.neo` line by line

The full program is 42 lines. Here is what each part does.

```neo
// Click counter state machine, all logic in Neo.
// The web UI calls these exported functions directly:
// increment / decrement / reset_count / milestone / level / score.
```

Comments start with `//`. The key design choice: Neo functions are **pure transitions**. The page holds the current `count` and passes it in; Neo returns the next state. No globals, no hidden state.

```neo
fn clamp_count(count) {
    if count < 0 { return 0 }
    if count > 999 { return 999 }
    return count
}
```

`clamp_count` keeps the count inside `0..999`. Every transition routes through it, so the bounds cannot be bypassed.

```neo
fn increment(count, step) { return clamp_count(count + step) }
fn decrement(count, step) { return clamp_count(count - step) }
fn reset_count() { return 0 }
```

The three transitions the buttons call. `+1` is `increment(count, 1)`, `+10` is `increment(count, 10)`, `-1` is `decrement(count, 1)`, Reset is `reset_count()`.

```neo
fn milestone(count) {
    if count >= 100 { return 4 }
    if count >= 50 { return 3 }
    if count >= 25 { return 2 }
    if count >= 10 { return 1 }
    return 0
}
```

`milestone` maps the count to a tier, 0 to 4. The page uses the tier to pick the message text; the decision of *which* tier is Neo's.

```neo
fn next_milestone(count) {
    if count < 10 { return 10 }
    if count < 25 { return 25 }
    if count < 50 { return 50 }
    if count < 100 { return 100 }
    return 999
}
```

`next_milestone` returns the next target, which drives the progress bar (`count / next_milestone`). Past 100 it returns the 999 cap.

```neo
fn level(count) { return count / 10 + 1 }
```

Integer division: level goes up every 10 clicks, starting at 1.

```neo
fn score(count) {
    let total = 0
    let i = 1
    while i <= count {
        total = total + i
        i = i + 1
    }
    return total
}
```

`score` is the triangular number `1 + 2 + ... + count`, computed with a `while` loop and mutable locals (`let`, reassignment). At 10 clicks the score is 55.

```neo
fn main() {
    let c = reset_count()
    c = increment(c, 1)
    c = increment(c, 10)
    c = decrement(c, 1)
    return c + milestone(c) * 1000 + level(c) * 100 + score(c)
}
```

`main` is the headless demo: reset, +1, +10, -1 gives `c = 10`, so it returns `10 + 1*1000 + 2*100 + 55 = 1265`. That is what `./build/neo test` and CI verify, and what **Run** shows in the playground.

### How the page talks to Neo

1. The page fetches `neo-compiler.wasm` (the Neo compiler, itself compiled from Blood to WASM).
2. It compiles the counter source in the browser, producing a small WASM module (about 514 bytes).
3. It instantiates that module and wires each button to an exported function: `ex.increment(count, 1)`, `ex.milestone(count)`, and so on. The compiler exports every function, not just `main`.
4. JavaScript only renders: number, message, bar width, stats. All rules live in `counter.neo`.

## What works today

Verified by the test suite and CI:

- Functions, recursion, conditionals, and loops
- Arrays (including index assignment in current builds) and structs in the AST/codegen
- Boolean logic with short-circuit evaluation
- Semantic checks: duplicate functions/parameters/locals, undefined variables and functions, wrong argument counts
- Error messages with real line numbers, e.g. `Error at line 5: undefined variable 'missing'`
- A native CLI (`build/neo`) with `build`, `run`, `test`, `bench`, and `serve` commands; `serve` serves `dist/` itself
- A browser playground (`dist/`) that compiles and runs Neo locally in the tab
- VS Code syntax highlighting and snippets for `.neo` in `editors/vscode-neo/`

## Quickstart

### Prerequisites

- [Blood compiler](https://github.com/anomalyco/blood) (`blood`) on your `PATH`
- Node.js 18+ (used as the WebAssembly runtime for executing compiled programs from the CLI)
- A C compiler (`cc`) for the native CLI

### Build the compiler

```bash
git clone https://github.com/abundis29/neo-blood.git
cd neo-blood
mkdir -p build
blood build neo.main --target wasm32-unknown-unknown --emit cdylib -o build/neo-compiler.wasm
cc tools/neo_cli.c -o build/neo
```

### Run a program

```bash
node bin/neo.js run examples/counter.neo
# Execution result: 1265
node bin/neo.js run examples/fib.neo
# Execution result: 55
```

Compile only, without running:

```bash
node bin/neo.js examples/arith.neo out.wasm
```

### Run the tests

```bash
./build/neo test   # native test runner: examples + error cases
npm test           # smoke test + example/error tests via Node
blood test         # Blood unit tests
```

## Tests and CI

GitHub Actions runs on every push and pull request to `main`: Blood unit tests, the Node example/error tests, and the native `./build/neo test` suite. The example tests check deterministic results (for example `fib.neo -> 55`, `fib32.neo -> 2178309`, `vault.neo -> 150`) and three error cases (syntax, undefined variable, wrong arity) that must fail with a clear message.

Some examples are showcase snippets rather than runnable programs and are skipped by the test runner: `arrays.neo`, `cli.neo`, `fluid.neo`, `match.neo`, and `server.neo`.

## Benchmarks

There is a `fib(32)` comparison against JavaScript in the playground and in `./build/neo bench`. Treat the numbers as a rough, single-machine illustration, not a rigorous benchmark: they come from one recursive workload, on one machine, without warmup control, repeated trials, or statistical reporting. If you run them, please report your machine, Node/Blood versions, and methodology alongside any numbers.

## Known limits

- **i32 only.** There is no real type system yet; strings and structs exist in the AST but are not type-checked, and duplicate struct/field definitions are not yet diagnosed.
- **Unsupported syntax.** `#` comments and `match` expressions appear in showcase examples but do not compile yet.
- **Node runtime for the CLI.** Executing compiled WASM from the command line goes through Node.js (`tools/run.mjs`); there is no native WASM runtime yet, so the CLI is not dependency-free. The browser playground needs no Node.
- **Pre-alpha.** Expect breaking changes, missing diagnostics, and sharp edges. Do not use Neo for production work.

## License

MIT
