# Console Vault

An interactive encyclopedia of gaming consoles — full hardware specs, a 3D viewer with an **interactive teardown**, and side-by-side comparison. Pure HTML/CSS/vanilla JS with [Three.js](https://threejs.org/) loaded from a CDN. **No build step, no backend** — open `index.html` in a browser (or serve the folder over HTTP) and it runs.

## Features

- **Library** — 12 consoles across four generations (PS5/4/3/2, Xbox Series X / One / 360, Switch 2 / Switch / Wii / GameCube, Sega Dreamcast) with real, sourced specs. Live search + filters by brand, generation and media type.
- **3D viewer** — each console is a stylized model built from Three.js primitives (correct proportions & colors). Drag to rotate, scroll to zoom, idles into a slow auto-spin.
- **Interactive teardown** — hit **Open console** to explode the model into its internal parts (motherboard, CPU, GPU, RAM, storage, disc drive / card slot, PSU, cooling). Each part is labeled; hover a part to highlight it and see what it does plus that console's real spec. Bidirectional — hovering a spec panel highlights the matching 3D part. *(The internal layout is a schematic — representative parts with real specs, not a physically accurate disassembly.)*
- **Compare** — pick any 2–3 consoles for a side-by-side spec table with the winner in each row highlighted in green, plus a relative power-score bar chart.
- **Dark, responsive gaming UI** with per-brand accent colors.

## Run it

Just open `index.html`, or serve the folder:

```bash
npx http-server . -p 4180
# then visit http://localhost:4180
```

## Structure

```
index.html
css/styles.css
js/
  data.js       # all console specs (display strings + numeric fields for ranking)
  viewer3d.js   # Three.js models, orbit controls, exploded teardown
  app.js        # hash router, library, detail page, comparison engine
```

## Data notes

Specs are compiled from manufacturer figures and published technical analysis. GPU throughput is FP32 TFLOPS where a modern figure exists; pre-2010 consoles are listed in GFLOPS. The Switch 2 GPU figure (~1.71 TFLOPS) is the widely-reported estimate — Nintendo has not published an official number.

## License

MIT
