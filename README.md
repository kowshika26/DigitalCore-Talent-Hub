# DigitalCore Talent Hub

A recruitment demo for exploring cloud and digital roles. Candidates can filter jobs, save roles, submit a profile with consent and follow application history. The recruiter view supports posting and closing jobs, filtering applicants by skills, updating stages, editing interview drafts, viewing aggregate metrics and checking recent activity.

## Run in VS Code

Install Node.js 24 LTS and Git. Open the project folder in VS Code, then run these commands in the integrated terminal.

```sh
npm ci
npm run verify
```

The **DigitalCore - Verify all** task in **Terminal → Run Task** runs the same checks. It runs ESLint, TypeScript, the Node test suite and a production build. Run just the regression tests with `npm test`.

After the first successful build, initialize the local D1 database once per new working directory.

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_dusty_scarlet_spider.sql
npm run dev
```

Open the localhost URL printed by the server. The development server enables a local test identity on localhost. Use only fictional information.

## Demo walkthrough

1. Search for Full Stack Developer in Chennai, open the role, and submit a sample application.
2. In Recruiter portal, open the applicant, select Screening, and save the review.
3. Return to My applications and check the timestamps. Use the recruiter Analytics and Audit log tabs to inspect the changes.
4. Ask the assistant about DC-411, then ask for salary information. The first reply cites the role and the second reports insufficient evidence.

## Architecture and boundaries

- React and Vinext implement the Next.js App Router interface. A Cloudflare Worker runs the server. Drizzle reads and writes a D1 SQLite table.
- GET /api/hub returns the current workspace revision and its saved data. POST /api/hub validates a JSON object with rev and data. Successful writes return 204. Stale revisions return 409. Invalid data, missing identity, large requests and unsupported formats return 400, 401, 413 and 415 respectively.
- Both views belong to one signed-in demo workspace. There is no independent recruiter authorization or multi-company access control. The platform must supply trusted identity headers. Do not expose a development server to the public.
- The sample assistant uses document lookup rules. Recruiter drafts use editable templates. No external LLM, vector retrieval, FastAPI or Flask service is included. Human reviewers select stages.
- If storage is unavailable, the page can run a separate device demo. Device changes stay in that browser and are not synchronized automatically. If browser storage is blocked they last only for the session.
- The application saves a whole workspace with revision checks. This prototype is unsuitable for real applicant data or production-scale hiring.

See [TESTING.md](TESTING.md) for coverage and limits.
