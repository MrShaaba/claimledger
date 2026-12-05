# ClaimLedger

A local review workbench for the numeric basis of a customer claim. It exposes arithmetic, comparability problems, supplied uncertainty bounds and an explicit publication-permission flag. Every bundled example is invented.

## Run

Node.js 22 or newer, no dependencies or network connection.

```sh
npm test
npm start
# http://localhost:4415
# PORT=4515 npm start
```

Edit a scenario, run its review, inspect each arithmetic trace and export a JSON result. Import/export is local-file based. There is no saved server state or integration with customer systems.

## Model

Input contains 1–200 claims. Each has a unique id, an `increase` or `decrease` direction, a `percent` or `absolute` improvement threshold, an explicit Boolean `permission`, and baseline/current measures.

A measure names its metric, unit, cohort, period length, sample size and nonnegative value. Optional `low` and `high` bounds must both be present and contain that value. Numeric measures accept zero or finite values from 1e-9 to 1e12. Period lengths are 1–3660 days. The minimum sample is an explicit scenario policy, not a significance test.

Metric, unit, cohort and period length must match exactly. A missing value stays missing. A zero baseline blocks relative change, but can still participate in absolute differences. Unit conversion and cohort normalization are not inferred.

For an increase, improvement is `current − baseline`; for a decrease it is `baseline − current`. Percent improvement divides by the baseline and multiplies by 100. Negative improvement is deterioration.

When both measures supply bounds, the engine evaluates all four endpoint combinations. The resulting interval conservatively contains changes across that rectangle. It assumes no dependence information between baseline and current. A percent interval whose baseline contains zero is undefined and stays under review.

- `supported`: every change inside the supplied bounds meets the target.
- `not_supported`: even the most favorable bound misses the target.
- `needs_review`: incomparable/missing evidence, insufficient sample policy, missing bounds or a range straddling the target.
- `withheld`: permission is false, regardless of arithmetic. Computed arithmetic remains visible.

Point estimates alone never produce `supported`. Thresholds are inclusive. Classification uses unrounded calculations; exported display values are rounded to eight decimal places. Floating-point arithmetic is used for ratios, not exact decimal accounting.

## Interface and limits

`engine.mjs` is a pure function. `server.mjs` provides `POST /api/evaluate` and `GET /api/health`; request bodies are bounded at 1 MB. The UI invalidates old results on edits and malformed imports and ignores late responses to superseded inputs.

This engine does not establish that evidence is true, infer causation, compute statistical confidence from raw samples, verify permission, or approve publication. It does not contain real customer records. Supplied ranges are not automatically confidence intervals. The application has no database, review assignments or collaboration workflow.

## Convenience launchers

From this directory, `./run.sh` starts this project and `./test.sh` runs its native test suite. These scripts change to their own directory, so they also work when invoked by absolute path.

## License

MIT. See `LICENSE`.
