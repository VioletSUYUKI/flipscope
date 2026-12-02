# FlipScope

Accuracy rose from **89.37% to 98.00%**. Which handwritten digits did the new model start getting wrong? **[Explore all 12 images in the live demo →](https://violetsuyuki.github.io/flipscope/#sample-explorer)**

**See exactly which images a classifier update fixed and which it broke.** Drop two CSVs into a browser, inspect the changes by class, and send a self-contained HTML report to a teammate. Files and thumbnails stay on your device.

[简体中文](README.zh-CN.md) · [CSV examples](examples/) · [Data attribution](NOTICE.md)

![FlipScope exploring regressions in the UCI Optical Digits test set](docs/preview.png)

## Try it

For offline use, [download FlipScope.html](https://github.com/VioletSUYUKI/flipscope/releases/latest/download/FlipScope.html) and open it in Edge, Chrome or Firefox. Use **EN / 中文** in the header to switch languages.

The demo compares nearest centroid against 1-nearest neighbour on **1,797** held-out handwritten digits. The newer classifier fixes **167** predictions and breaks **12** previously correct ones. Overall accuracy rises from **89.37% to 98.00%**. Click a class to narrow the gallery, or select an image by its checkbox to include it in a report. All numbers come from the original UCI train/test split.

## Compare your predictions

1. Export one UTF-8 CSV per model. Both files must cover the same unique sample IDs and ground truth. Row order can differ.
2. Choose **Import runs**, supply the two files and optionally choose the image folder. The column names are case-insensitive. IDs and labels are case-sensitive strings, so `0001` stays distinct from `1`.
3. Inspect fixes, regressions, shared errors or shared successes. Select up to 100 examples, then choose **Export report**. Its metrics always cover the full matched set. The report embeds the selected thumbnails and works offline.

```csv
id,truth,pred,image
0001,cat,dog,cats/0001.jpg
0002,dog,dog,dogs/0002.jpg
```

Only `image` is optional. Use paths relative to the selected folder. An unavailable image leaves the CSV comparison intact. A duplicate ID, unmatched sample, conflicting ground truth or malformed record stops the import and identifies its source. The example CSVs demonstrate all four outcomes and work without images.

## Reproduce and develop

Node.js 20+ is used for these developer commands. The application itself uses native browser APIs.

```sh
node --test tests/core.test.cjs
node tools/serve.mjs
node tools/build.mjs
```

The local server listens on http://127.0.0.1:4173. The build produces `dist/FlipScope.html`, a single offline application with both CSV templates and the demo included. Exported reports are read-only snapshots.

To reproduce the demo, extract [UCI Optical Digits](https://doi.org/10.24432/C50P49) and run `node tools/build-demo.mjs /path/to/extracted-data`. The script uses the published training split for both classifiers. It records one prediction per model per test image. Neither the app nor the report trains a model.

## Scope and license

FlipScope compares single-label classification predictions with matching ground truth. Images are optional and decoded in the browser. Code is [MIT licensed](LICENSE). The bundled example images derive from CC BY 4.0 data. See [NOTICE.md](NOTICE.md) for attribution and changes.
