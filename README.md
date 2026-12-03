# Medfo

**Medical documents, explained clearly.**

Built for the **DevFest Pakistan 2026 Buildathon — Agents of Change**, Medfo turns a lab report or prescription into organized details and an everyday-language explanation, so people can prepare for a conversation with a qualified clinician.

<p align="center">
  <img src="docs/media/document-flow.gif" width="49%" alt="Animated illustration of a document moving through Medfo's Gemini analysis flow">
  <img src="docs/media/result-clarity.gif" width="49%" alt="Animated illustration of a fictional lab value shown beside its plain-language explanation">
</p>

## What it does

- Accepts one PDF, JPG, or PNG lab report or prescription per scan.
- Extracts visible lab measurements, units, reference ranges, and prescription directions.
- Presents the extracted information alongside a plain-language summary.
- Keeps scan history when a database is configured; includes fictional sample reports for exploring the interface.
- Offers print and sharing tools for the result.

## How a scan works

1. The browser sends the selected document to the FastAPI backend.
2. The backend checks its type, size, and PDF readability.
3. The backend sends the document to Gemini on Vertex AI in a single multimodal request.
4. Pydantic validates the returned structure before the result is displayed.
5. When persistent storage is available, Medfo saves the structured result and scan details to its database.

### Buildathon agent status

Medfo is presented in the Buildathon context, but this version uses **one Gemini document-analysis request**, followed by schema validation and application rules. It does not currently run an autonomous, tool-using agent loop. The GIFs above illustrate the real request-and-result flow; they are not a claim that Medfo already meets the Buildathon's “agents at the core” requirement.

## Technology

| Area | Tools |
| --- | --- |
| Web app | React, Vite, GSAP |
| API | Python, FastAPI, Pydantic |
| Document analysis | Gemini through Vertex AI, using the Google Gen AI SDK |
| Storage | SQLite for local development; PostgreSQL can be configured for hosted use |

## Run locally

You need **Node.js 22.12+**, **Python 3.11+**, and the **Google Cloud CLI**.

1. In Google Cloud, select the project linked to your Buildathon credits and enable the Vertex AI API.
2. From this repository folder, install the app and create the local environment file:

   ```powershell
   npm run setup
   ```

3. Open `backend/.env` and set `GOOGLE_CLOUD_PROJECT` to the Google Cloud project ID. Keep this file private; it is excluded from Git.
4. Sign in for local server-side authentication:

   ```powershell
   gcloud auth application-default login
   ```

5. Start the app:

   ```powershell
   npm start
   ```

6. Open [http://127.0.0.1:8000](http://127.0.0.1:8000).

For frontend hot reload, use `npm run dev`; Vite runs at `http://127.0.0.1:5173` and the API at port `8000`. Create a production frontend build with `npm run build`.

## Configuration

The safe starting template is [`backend/.env.example`](backend/.env.example). `npm run setup` copies it to `backend/.env` if that file does not exist.

| Setting | Default | Purpose |
| --- | --- | --- |
| `GOOGLE_CLOUD_PROJECT` | — | Project ID with Vertex AI enabled and billing configured |
| `GOOGLE_CLOUD_LOCATION` | `global` | Vertex AI location |
| `GEMINI_MODEL` | `gemini-3.8-flash` | Gemini model used for document analysis |
| `DATABASE_URL` | — | Optional PostgreSQL connection string for persistent hosted history |
| `MAX_UPLOAD_BYTES` | 10 MB locally; 4 MB on Vercel | Maximum accepted upload size |

Local analysis uses Google Application Default Credentials from `gcloud auth application-default login`; no Gemini API key is required. For a hosted backend, set up a server-side Google Cloud identity with Vertex AI access and supply configuration through the host's private environment settings. Do not put service-account keys, API keys, or `.env` files in the repository or frontend.

For deployments that need persistent scan history, configure PostgreSQL and set `DATABASE_URL`. A stateless deployment can return a result without retaining scan history. On Vercel, the direct-upload limit is 4 MB.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service and configuration status |
| `POST` | `/api/analyze` | Analyze one uploaded document |
| `GET` | `/api/history` | List saved scans |
| `GET` | `/api/history/{id}` | Read a saved scan |
| `DELETE` | `/api/history/{id}` | Delete a saved scan |

## Privacy and medical safety

An uploaded document is sent to Google Cloud Vertex AI for analysis. If database storage is enabled, Medfo saves structured results and scan details there; it does not need the original document to show the saved explanation. Use fictional sample documents for public demos. Medfo is an explanation aid, not a diagnosis or a treatment plan. Check important information with a qualified clinician.

## Team

- Muhammad Faseeh
- Umamah Ibreeq Zafar (GL)
- Anumta Nadeem
- Dua-E-Zehra

## License

MIT. See [`LICENSE`](LICENSE).
