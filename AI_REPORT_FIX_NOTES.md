# PrepWise AI report-generation fix

This update addresses interview-report failures caused by incomplete or differently named model JSON fields.

Changes:
- The interview-report prompt specifies exact JSON keys, required nested fields, expected counts, and value types.
- The structured-output retry includes the first invalid response, validation issues, and required schema rather than only saying validation failed.
- The LLM layer normalizes common provider aliases such as `purpose` to `intention`, `sampleAnswer` to `answer`, and `dayNumber` to `day` before Zod validation.
- Validation errors are presented as concise paths instead of a huge raw Zod object dump.

No `.env` files or API secrets are included.

Verification: `node --check` passed for both modified backend service files. A live AI generation test requires the user's private provider credentials and configured database, so it was not run here.
