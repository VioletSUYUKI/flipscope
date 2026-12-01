# FlipScope 0.1
Compare two single-label classification runs, paired by sample ID, in a browser. Users can inspect corrected and regressed images by true class, then share a standalone report. Processing is local.

- Input: two UTF-8 CSVs, each with id,truth,pred. An optional image column provides a relative image path. Reject duplicate IDs, missing counterparts, conflicting labels and malformed CSV before calculating metrics.
- Analysis: count pairs for which correctness improves, regresses, stays correct, or stays wrong. The accuracy change in percentage points is 100 × (fixes − regressions) / matched count. Per-class counts use the true label.
- Interaction: open a real example immediately. Filter by result, class or ID. Select example images and export cohort-level metrics plus the selected examples. Imports use safe text and decoded thumbnails.
- Delivery: static files with no server or runtime dependencies, a downloadable ZIP and a reproducible UCI Optical Digits demo. Ship an English/Chinese interface, CSV fixtures and core regression tests.
