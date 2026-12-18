# DigitalCore Talent Hub

**[Open the live website](https://digitalcore-talent-hub-kd26.nuttyvale8192.chatgpt.site)** · [Test results](TESTING.md)

DigitalCore Talent Hub is a recruitment demo for digital and cloud roles. Candidates can find jobs, apply and track their progress. Recruiters can manage openings, review applications and export hiring reports. A human reviewer makes each hiring decision.

The public demo opens without sign-in. Use fictional details only. Guest changes stay in the current browser tab, so you can try both sides of an application in one session.

## Try the live demo

1. In **Explore jobs**, search for **Full Stack Developer** in Chennai. Apply with fictional details and list Java, React and MySQL as your skills.
2. Open **Recruiter portal → Pipeline** and select your application. Draft a summary and questions. React should appear as a match. Node.js and TypeScript should appear as skills to verify.
3. Review the draft, change the stage to **Screening** and save. Return to **My applications** to see the updated timeline.
4. Under **Recruiter portal → Analytics**, download the funnel CSV. It contains aggregate stage counts and percentages.
5. Open **Ask assistant** and try “Remote Python roles”. Expand **Sources** to inspect the job descriptions.

## Public and local features

| Feature | Public website | Local setup with Ollama |
| --- | --- | --- |
| Job search, bookmarks, applications and recruiter dashboard | Available | Available |
| Career assistant | Keyword search with source passages | Semantic search with `nomic-embed-text` and verified extracts from `llama3.2:3b` |
| Recruiter drafts | Structured summaries and template questions | Structured summaries and AI-assisted questions with human approval |
| Funnel CSV | Generated in the browser | Flask reporting with browser fallback |

The public site never connects to your computer. Local AI is optional. The assistant falls back to document lookup or templates if the local service is unavailable.

## Run locally on Windows

Install Git and Node.js 24 LTS. For the full local setup, install Python 3.12 and Ollama. Run the following in PowerShell for a fresh checkout.

```powershell
git clone https://github.com/kowshika26/DigitalCore-Talent-Hub.git
cd DigitalCore-Talent-Hub
ollama pull llama3.2:3b
ollama pull nomic-embed-text
.\Run-Local.cmd
```

The launcher sets up missing dependencies, runs the application and service tests, initializes the local D1 table if needed and starts the API and frontend. Open the localhost URL printed by the frontend. Keep both terminals running.

To try semantic search, open **Ask assistant**, enable **Use local Ollama** and ask “Which position involves building data pipelines?” Look for the vector search label and check the cited sources.

## Frontend and database only

For a fresh checkout without Python or Ollama, run these commands in the project folder. Apply the migration only once per new local database. Skip it if you already ran the Windows launcher.

```sh
npm ci
npm run verify
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_dusty_scarlet_spider.sql
npm run dev
```

In Windows PowerShell, use `npm.cmd` if script execution is restricted.

## Architecture

- **Frontend** uses React and Vinext with the Next.js App Router interface.
- **Workspace API** runs on a Cloudflare Worker. Drizzle stores workspace records in D1 SQLite. Revision checks prevent stale writes.
- **Local assistant** uses FastAPI and Ollama. Retrieval ranks passages by cosine similarity. The service checks returned quotations against the retrieved evidence. Candidate summaries use reported fields, and generated questions require review.
- **Reporting** uses Flask on the same local port. It accepts anonymous stage histories. Each application counts once per stage reached, and only its latest stage counts toward current totals.

| Endpoint | Purpose |
| --- | --- |
| `GET /api/hub` | Read the signed-in workspace and revision |
| `POST /api/hub` | Validate and save a workspace revision |
| `POST /api/assistant/retrieve` | Rank supplied passages by semantic similarity |
| `POST /api/assistant/query` | Extract supporting quotations |
| `POST /api/assist/summary` | Prepare an editable summary and interview questions |
| `GET /reports/health` | Check the Flask service |
| `POST /reports/funnel?format=csv` | Export aggregate funnel metrics |

The first two routes run on the frontend host. The optional local service runs on `127.0.0.1:8011`. See [FastAPI docs](http://127.0.0.1:8011/docs) and [Flask health](http://127.0.0.1:8011/reports/health) while it is running.

## Verification and limits

Run `npm run verify` for ESLint, TypeScript, the Node tests and a production build. Run `python -m unittest assistant.test_service` in the Python environment for the service tests. The automated model tests use simulated responses. See [TESTING.md](TESTING.md) for coverage.

Both views share a demo workspace. There is no separate recruiter authorization or company-level isolation. Use sample data only and keep the development servers on localhost. This prototype has not been validated for production hiring or high-volume traffic.
