# Neo web bundle (`dist/`)

Standalone playground that runs entirely in the browser. No `cc`, no Node,
no server code: the Neo compiler itself is WebAssembly
(`neo-compiler.wasm`, built from Blood), so the page fetches it, compiles
the editor contents to WASM, and executes `main()` locally in the tab.

## Contents

- `index.html` — editor, examples dropdown (fib, arith, control, showcase),
  Run button, output and error display. Self-contained, no CDN assets.
- `neo-compiler.wasm` — the compiler. **Not committed by hand**: it is copied
  here from `build/neo-compiler.wasm` by the build script (the repo
  `.gitignore` excludes `*.wasm`, so regenerate it instead of editing it).

## Build

```sh
bash tools/build_dist.sh
```

That rebuilds `build/neo-compiler.wasm` with Blood if it is missing, then
copies it into `dist/`.

## Run locally

Serve it with Neo itself (opening `index.html` via `file://` will fail,
because browsers block `fetch()` of the `.wasm` from local files).
`neo serve` serves this `dist/` folder: `/` is `index.html` and
`neo-compiler.wasm` is sent as `application/wasm`:

```sh
cc tools/neo_cli.c -o build/neo
./build/neo serve          # default port 3000
# open http://localhost:3000
./build/neo serve 8080     # any port 1-65535 (or --port 8080)
# open http://localhost:8080
```

## Deploy

Upload the whole `dist/` folder to any static host (GitHub Pages, Vercel,
Netlify, nginx). Make sure `.wasm` is served as `application/wasm`
(most static hosts already do).
