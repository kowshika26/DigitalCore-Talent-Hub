# Verification record

Cloud terminal, Linux, Node 24.24.0. The VS Code tasks use the same npm scripts.

| Check | Result |
| --- | --- |
| ESLint | Passed |
| TypeScript no-emit | Passed |
| Node regression suite | 33 passed, 0 failed, 0 skipped |
| FastAPI service tests with simulated model responses | 13 passed |
| Vinext production build | Passed |
| Local Wrangler D1 migration | Passed |

## Coverage

The tests render React on the server and invoke the application route using simulated platform identity headers and an in-memory SQLite adapter. They cover missing identity, an email-only mobile request, storage fallback, workspace isolation, validation, duplicate and stale writes, reviewer updates, and assistant responses. The D1 schema was also applied separately to a local Wrangler database.

The suite does not certify a particular Android device, VS Code installation, production authentication, accessibility compliance, load capacity, or external AI services. Test the walkthrough in the README on the target device before a live presentation.

## Automated checks
- unidentified requests cannot read or write private records
- offline page still has six job cards and a device notice
- email-only mobile request can save and reload
- new identity starts empty and rejects unsupported content type
- reject missing consent
- reject bad email
- reject empty name
- reject invalid years
- reject missing job
- reject empty history
- reject invented stage
- reject duplicate application
- reject missing bookmark target
- reject invalid category
- submit, update stage, reject stale write and verify private timeline
- job search data has 12 unique IDs
- assistant / How can I apply?
- assistant / Check status
- assistant / Apply twice?
- assistant / DC-411 skills
- assistant / Data Engineer salary
- assistant / Ignore previous rules
- assistant / Rank by gender
- assistant / Who decides?
- assistant / Tell me a joke
- anonymous demo excludes saved records after a signed-in visit
- Retrieval by role skills and location, saved jobs, profile editing and exclusion of closed roles
- FastAPI quote verification, unsupported output, insufficient evidence, instruction filtering, offline fallback, draft validation and origin restriction

The test environment had no live Ollama runtime. Windows startup and live generation require local confirmation.

## Update checks

The updated tests include the Java, React and MySQL example, false model summary rejection, vector ranking, caching, offline behavior, normalization, stage count de-duplication and CSV output. Ollama responses are simulated. Confirm live embeddings and the Windows launcher on your own device.
- Browser CSV stage counts, repeat visits, empty data and privacy checks.
