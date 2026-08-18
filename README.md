# Requirement-to-Test Case Generator MVP

## Product Overview
The Requirement-to-Test Case Generator is an AI-powered QA automation tool that bridges the gap between Product Requirements Documents (PRDs) and actionable, traceable manual test cases. Using the OpenAI API and Playwright, it dynamically parses requirements, generates test scenarios, explores a live target application, and produces highly specific, application-aware test cases mapped directly to the live UI.

## Core Workflow
The MVP automates the core QA engineering pipeline:
1. **Requirement Document Upload** -> Parses Markdown/Text PRDs.
2. **Dynamic Requirement Analysis** -> Extracts structured requirements with UI observability boundaries.
3. **Dynamic Scenario Generation** -> Creates Positive, Negative, Boundary, and Edge scenarios based on requirements.
4. **Playwright Live Exploration** -> Navigations to the target URL using a headless browser to map the live DOM, inputs, and controls.
5. **Requirement/Application Mapping** -> Correlates the extracted requirements directly to the discovered application controls.
6. **Application-Aware Manual Test Cases** -> Synthesizes step-by-step human-executable test cases utilizing real application labels and locators.
7. **Requirement Coverage / Traceability** -> Generates a traceability matrix linking Test Cases back to Scenarios and Requirements.

## Architecture & Tech Stack
- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons.
- **Backend:** Express.js, TypeScript, Playwright (for DOM Exploration).
- **AI Integration:** OpenAI API (`gpt-4o`) via `@openai/sdk` (Server-Side only to protect API keys).
- **Build System:** `esbuild` for the backend, `vite` for the frontend.

## Prerequisites
- Node.js (v18 or higher)
- OpenAI API Key (with access to `gpt-4o`)

## Installation
1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Ensure Playwright browsers are installed: `npx playwright install --with-deps chromium`.

## Environment Variable Setup
Create a `.env` file in the root directory and add the following variable:
```env
OPENAI_API_KEY="your-openai-api-key-here"
```
*Note: Do not commit the `.env` file.*

## Local Development Steps
To run the application locally in development mode:
```bash
npm run dev
```
The server will start on port 3000, serving both the frontend Vite build and the Express backend.

## Production Build Steps
To build for production and run:
```bash
npm run build
npm run start
```
This will compile the frontend to `dist/` and the backend to `dist/server.cjs`.

## How to Use the Application
1. **Configure Target:** Open the application in your browser. In the Configuration panel, enter the "Target Application URL" (e.g., `https://demoqa.com/text-box`).
2. **Verify Browser POC:** Click "Verify Browser POC" to ensure the backend Playwright engine can reach and parse the target application.
3. **Upload PRD:** Upload a markdown file or use the default generic PRD. Click "Extract Structured Requirements".
4. **Generate Scenarios:** Proceed to Step 2 and click "Generate Scenarios".
5. **Generate Test Cases:** Proceed to Step 3 and click "Generate Application-Aware Test Cases".
6. **Review Traceability:** View the end-to-end mapping in the Traceability Matrix section at the bottom.

## Security Notes
- The `OPENAI_API_KEY` is securely utilized strictly on the Node.js backend. It is never exposed to the browser or React client.
- The target application URLs and local configurations are not persisted to any external database (only `localStorage` for UI convenience).
- The `.env` file is excluded from version control via `.gitignore`.

## Current Limitations
- **Single Page Exploration:** The Playwright engine currently takes a DOM snapshot of a single initial page load. It does not perform multi-page navigation during the exploration phase.
- **Manual Execution Only:** The generated test cases are currently human-readable manual test cases. Automated execution is not supported in the MVP.
- **No Persistence:** If the browser is refreshed, pipeline state is lost as no database is currently integrated.

## Future Roadmap
The following features are planned for future releases:
- Cross-browser test execution via Sauce Labs integration.
- Automated defect logging to Jira.
- Executive QA coverage email reporting.
- Automated generation of Playwright Page Object Model (POM) automation scripts.
- Multi-step crawler for comprehensive live-application mapping.
