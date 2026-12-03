<div align="center">
  <img src="docs/media/medfo-readme-cover.svg" alt="Medfo — medical documents, explained clearly" width="100%" />

  <br />

  <p><strong>Make the important details easier to understand.</strong><br />
  Medfo turns a lab report or prescription into a clear, structured explanation.</p>

  <p>
    <a href="https://github.com/Faseeh206/medfo-gdg-buildathon"><img src="https://img.shields.io/badge/DEVFEST%20PAKISTAN-2026%20BUILDATHON-6B4734?style=for-the-badge&labelColor=332B24" alt="DevFest Pakistan 2026 Buildathon" /></a>
    <img src="https://img.shields.io/badge/AI-Gemini%20on%20Vertex%20AI-377356?style=for-the-badge&labelColor=332B24" alt="Gemini on Vertex AI" />
    <img src="https://img.shields.io/badge/API-FastAPI-377356?style=for-the-badge&labelColor=332B24" alt="FastAPI" />
    <img src="https://img.shields.io/badge/WEB-React%20%2B%20Vite-A8582E?style=for-the-badge&labelColor=332B24" alt="React and Vite" />
    <a href="LICENSE"><img src="https://img.shields.io/badge/LICENSE-MIT-A8582E?style=for-the-badge&labelColor=332B24" alt="MIT license" /></a>
  </p>

  <p><a href="#the-scan">The scan</a> &nbsp;·&nbsp; <a href="#run-locally">Run locally</a> &nbsp;·&nbsp; <a href="#configuration">Configuration</a> &nbsp;·&nbsp; <a href="#team">Team</a></p>
</div>

---

## A clearer view of a medical document

Lab reports and prescriptions can be difficult to read quickly. Medfo extracts the visible details, groups them into a structured result, and explains them in everyday language—so someone can prepare better questions for a qualified clinician.

<table>
  <tr>
    <td width="50%" align="center">
      <strong>01 &nbsp; Upload and analyze</strong><br />
      <sub>A document goes through one Gemini analysis request.</sub><br /><br />
      <img src="docs/media/document-flow.gif" alt="Illustrated document upload and Gemini analysis flow" width="100%" />
    </td>
    <td width="50%" align="center">
      <strong>02 &nbsp; Review the explanation</strong><br />
      <sub>Extracted details are shown beside a plain-language summary.</sub><br /><br />
      <img src="docs/media/result-clarity.gif" alt="Illustrative lab result with a plain-language explanation" width="100%" />
    </td>
  </tr>
</table>

## What Medfo does

- Accepts one **PDF, JPG, or PNG** lab report or prescription per scan.
- Extracts visible lab measurements, units, reference ranges, and prescription directions.
- Shows the extracted information with an everyday-language explanation.
- Keeps scan history when a database is configured; otherwise, a serverless deployment can return a result without storing history.
- Includes fictional sample reports for exploring the interface.

## The scan

| Step | What happens |
| --- | --- |
| **01 · Upload** | The browser sends the selected document to the FastAPI backend. |
| **02 · Check** | The backend checks the file type, size, PDF readability, and page count. |
| **03 · Analyze** | Gemini on Vertex AI reads the document in a multimodal request and returns structured information. |
| **04 · Explain** | Pydantic validates the response; Medfo displays the result with a medical-safety reminder. |
| **05 · Save, when configured** | A connected database stores the structured result and scan details for history. |

### Buildathon fit

This repository is submitted in the **Agents of Change** theme. The current implementation uses one Gemini document-analysis request, followed by schema validation and application rules. It does **not yet** run an autonomous, tool-using agent loop. The demo visuals show the real document-to-result flow and are illustrative, not recordings of real medical records.

## Built with

| Part | Technology |
| --- | --- |
| Web app | React, Vite, GSAP |
| API | Python, FastAPI, Pydantic |
| Document analysis | Gemini through Vertex AI, using the Google Gen AI SDK |
| Storage | SQLite for local development; PostgreSQL for hosted history |

## Run locally

**You’ll need:** Node.js 22.12 or later, Python 3.11 or later, and the Google Cloud CLI.

1. Enable the Vertex AI API in the Google Cloud project you plan to use.
2. From the repository root, install dependencies and create the local environment file:

   ```powershell
   npm run setup
   ```

3. Set `GOOGLE_CLOUD_PROJECT` in `backend/.env` to that project’s ID. Keep `.env` private; it is excluded from Git.
4. Sign in for local server-side authentication:

   ```powershell
   gcloud auth application-default login
   ```

5. Start Medfo:

   ```powershell
   npm start
   ```

6. Open [http://127.0.0.1:8000](http://127.0.0.1:8000).

For frontend hot reload, run `npm run dev` from the repository root. Vite runs at `http://127.0.0.1:5173` and proxies API requests to port `8000`.

## Configuration

Use [`backend/.env.example`](backend/.env.example) as the template. The Gemini call runs on the backend; no Gemini key belongs in browser code.

| Variable | Default | Purpose |
| --- | --- | --- |
| `GOOGLE_CLOUD_PROJECT` | — | Google Cloud project with Vertex AI enabled |
| `GOOGLE_CLOUD_LOCATION` | `global` | Vertex AI location |
| `GEMINI_MODEL` | `gemini-3.8-flash` | Model used for document analysis |
| `DATABASE_URL` | — | Optional PostgreSQL connection string for hosted history |
| `CORS_ORIGINS` | — | Comma-separated frontend origins allowed to call the API |
| `MAX_UPLOAD_BYTES` | `10 MB` locally; `4 MB` on Vercel | Maximum accepted upload size |

Local authentication uses Google Application Default Credentials from `gcloud auth application-default login`. A hosted backend needs its own server-side Google Cloud identity; never commit a service-account key, API key, or `.env` file. If `DATABASE_URL` is not set on Vercel, analysis can run statelessly and scan history is unavailable.

## API reference

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Service and configuration status |
| `POST` | `/api/analyze` | Analyze one uploaded document |
| `GET` | `/api/history` | List saved scans for this browser |
| `GET` | `/api/history/{id}` | Read a saved scan |
| `DELETE` | `/api/history/{id}` | Delete a saved scan |

## Privacy and medical safety

Uploaded documents are sent to Google Cloud Vertex AI for analysis. When database storage is enabled, Medfo saves structured results and scan details; it does not need the original document to show a saved explanation. Use fictional sample documents in public demos. Medfo is an information aid, not a diagnosis or treatment plan—review important information with a qualified clinician.

## Team

**Built for DevFest Pakistan 2026 Buildathon by:**

| Team member |
| --- |
| Muhammad Faseeh |
| Umamah Ibreeq Zafar (GL) |
| Anumta Nadeem |
| Dua-E-Zehra |

## License

Released under the [MIT License](LICENSE).
