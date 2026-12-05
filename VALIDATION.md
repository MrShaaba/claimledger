# Validation

Executed locally on 2026-12-04:

```sh
npm test
```

Result: **11 tests passed, 0 failed**. 10 engine tests and 1 HTTP integration test. Includes 60 interval scenarios with 11 interior samples each; exact threshold boundaries; percent scale invariance; absolute changes; missing/zero values; comparability, sample and permission checks; malformed intervals and numerical underflow inputs.

HTTP tests start an ephemeral loopback server, evaluate a bundled scenario, reject malformed JSON (400) and invalid model input (422), serve the application and refuse unlisted files (404). They close the server after execution.

Browser automation and rendered appearance are verified separately by the collection-level checks. This record does not claim those checks have already passed. No real integrations, customer data, remote services or production deployment were tested. Numeric input bounds are not a performance guarantee for every maximal input.
