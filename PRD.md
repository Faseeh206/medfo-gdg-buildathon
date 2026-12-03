# Medfo — Product Requirements

## Purpose

Medfo helps people understand laboratory reports and prescriptions by extracting visible document details and presenting a clear, plain-language explanation. It is an informational aid and does not diagnose, prescribe, or replace a qualified clinician.

## Current behavior

- Accepts PDF, PNG, and JPEG uploads.
- Sends the document from the backend to Gemini on Google Cloud Vertex AI / Gemini Enterprise Platform.
- Requests structured JSON and validates the response before presenting it.
- Shows scan history when database storage is available, with sample reports for exploration.
- Provides general medication information and specialist guidance.
- Keeps provider credentials on the backend; the browser does not submit an API key.

## Analysis configuration

The backend reads **GOOGLE_CLOUD_PROJECT**, **GOOGLE_CLOUD_LOCATION**, and **GEMINI_MODEL** from **backend/.env**. Local development uses Google Cloud Application Default Credentials from **gcloud auth application-default login**. Billing is charged to the Google Cloud project linked to the Buildathon billing account.

There is no Gemini Developer API key setting, browser key header, or runtime key-update endpoint in this version.

## API overview

- **GET /api/health** reports backend, database, and model configuration status.
- **POST /api/analyze** accepts a medical document and optional document-type hint.
- **GET /api/history** lists recent records for the current browser.
- **GET /api/history/{record_id}** loads one record.
- **DELETE /api/history/{record_id}** deletes one record.
- **POST /api/sample/{sample_key}** loads a built-in illustrative sample.

## Buildathon agent requirement

The current scan path makes one multimodal Gemini generation request and validates its result. This is useful AI document analysis, but a single model call does not on its own demonstrate an agent doing work. Before presenting Medfo as agent-driven, add a meaningful tool-using or multi-step workflow and show that behavior in the demo.

## Privacy and safety

Uploaded documents are sent to Google Cloud for analysis. Use fictional or synthetic examples in demos. Generated explanations may be wrong or incomplete; users should review them with a qualified clinician.
