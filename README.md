# PDF Bank Statement Converter

This is a full-stack web application that allows users to upload PDF bank statements, extracts transaction data using OpenAI-compatible LLMs, and converts it into Excel format.

Built with **Vue 3**, **Cloudflare Workers**, **Hono**, and **TailwindCSS**.

## Project Structure

- **frontend/**: Vue 3 application (Vite + TailwindCSS + i18n)
- **backend/**: Cloudflare Worker application (Hono + OpenAI SDK + pdfjs-dist)

## Prerequisites

- Node.js (v18 or later)
- Cloudflare Account (for deployment)
- OpenAI API Key (or compatible LLM provider)

## Setup & Development

1. **Install Dependencies**
   ```bash
   npm run install:all
   ```

2. **Configure Backend**
   - Rename `backend/.dev.vars.example` to `backend/.dev.vars`
   - Fill in your OpenAI API Key and configuration:
     ```
     OPENAI_API_KEY=sk-your-key
     OPENAI_BASE_URL=https://api.openai.com/v1
     AI_MODEL=gpt-4o
     ```

3. **Configure Frontend**
   - Rename `frontend/.env.example` to `frontend/.env` (optional for dev, required for separate deployment)
   - For local development with proxy, the default settings work out of the box.

4. **Run Locally**
   You can run both frontend and backend concurrently:
   ```bash
   # Terminal 1: Backend
   npm run dev:backend
   
   # Terminal 2: Frontend
   npm run dev:frontend
   ```
   
   The frontend will proxy `/api` requests to the backend at `http://localhost:8787`.

## Deployment

### Backend (Cloudflare Workers)

1. Login to Cloudflare:
   ```bash
   cd backend
   npx wrangler login
   ```

2. Set Secrets (Production):
   ```bash
   npx wrangler secret put OPENAI_API_KEY
   # Enter your key when prompted
   ```

3. Deploy:
   ```bash
   npm run deploy
   ```
   Note the deployment URL (e.g., `https://backend.your-user.workers.dev`).

### Frontend (Cloudflare Pages)

1. Update Production Config:
   - Edit `frontend/.env.production` (create if needed) or set environment variable in Cloudflare Dashboard.
   - Set `VITE_API_URL` to your backend Worker URL (no trailing slash).
     ```
     VITE_API_URL=https://backend.your-user.workers.dev
     ```

2. Build & Deploy:
   ```bash
   cd frontend
   npm run build
   npx wrangler pages deploy dist
   ```

## Features

- **Privacy Focused**: Files are processed in memory and not permanently stored (unless configured otherwise).
- **Multi-language**: Supports English, Simplified Chinese, and Traditional Chinese.
- **Client-side Excel Generation**: Reduces server load by generating `.xlsx` files in the browser.
- **Adaptive LLM Extraction**: Uses GPT/LLM to intelligently parse unstructured PDF tables.

## Tech Stack

- **Frontend**: Vue 3, TypeScript, TailwindCSS, lucide-vue-next, xlsx, vue-i18n
- **Backend**: Hono, Cloudflare Workers, pdfjs-dist, OpenAI Node SDK
