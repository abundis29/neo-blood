# Neo-Blood (`neo-blood`)

[![Neo-Blood CI](https://github.com/abundis29/neo-blood/actions/workflows/main.yml/badge.svg)](https://github.com/abundis29/neo-blood/actions/workflows/main.yml)

**Neo** is a small programming language and compiler, written entirely in **Blood** (`.blood`), that compiles Neo source (`.neo`) directly to WebAssembly (`.wasm`). It is a young, experimental project: a real compiler pipeline (lexer, Pratt parser, AST, WASM codegen) that you can read end to end, break, and fix.

```neo
fn fib(n) {
    if n <= 1 { return n }
    return fib(n - 1) + fib(n - 2)
}
fn main() { return fib(10) }  // 55
```

## What works today

Verified by the test suite and CI:

- Functions, recursion, conditionals, and loops
- Arrays (including index assignment in current builds) and structs in the AST/codegen
- Boolean logic with short-circuit evaluation
- Semantic checks: duplicate functions/parameters/locals, undefined variables and functions, wrong argument counts
- Error messages with line numbers, e.g. `Error at line 1: 'return' needs a value`
- A native CLI (`build/neo`) with `build`, `run`, `test`, `bench`, and `serve` commands
- A local documentation/playground server at http://localhost:3000

## Quickstart

### Prerequisites

- [Blood compiler](https://github.com/anomalyco/blood) (`blood`) on your `PATH`
- Node.js 18+ (used as the WebAssembly runtime for executing compiled programs)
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

### Playground

```bash
./build/neo serve
```

Open http://localhost:3000 for the documentation and playground page served by the native binary.

## Tests and CI

GitHub Actions runs on every push and pull request to `main`: Blood unit tests, the Node example/error tests, and the native `./build/neo test` suite. The example tests check deterministic results (for example `fib.neo -> 55`, `fib32.neo -> 2178309`, `vault.neo -> 150`) and three error cases (syntax, undefined variable, wrong arity) that must fail with a clear message.

Some examples are showcase snippets rather than runnable programs and are skipped by the test runner: `arrays.neo`, `cli.neo`, `fluid.neo`, `match.neo`, and `server.neo`.

## Benchmarks

There is a `fib(32)` comparison against JavaScript in the playground and in `./build/neo bench`. Treat the numbers as a rough, single-machine illustration, not a rigorous benchmark: they come from one recursive workload, on one machine, without warmup control, repeated trials, or statistical reporting. If you run them, please report your machine, Node/Blood versions, and methodology alongside any numbers.

## Known limits

- **i32 only.** There is no real type system yet; strings and structs exist in the AST but are not type-checked, and duplicate struct/field definitions are not yet diagnosed.
- **Unsupported syntax.** `#` comments and `match` expressions appear in showcase examples but do not compile yet.
- **Node runtime.** Executing compiled WASM currently goes through Node.js (`tools/run.mjs`); there is no native WASM runtime yet, so the CLI is not dependency-free.
- **Error lines in codegen.** Parser errors carry accurate line numbers; some codegen errors still report line 1 because the AST does not store source positions yet.
- **Pre-alpha.** Expect breaking changes, missing diagnostics, and sharp edges. Do not use Neo for production work.

## License

MIT
