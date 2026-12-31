# AI Phishing Detection System - React Security Dashboard

A modern web dashboard for Security Operations Center (SOC) analysts to monitor incoming email threats, view AI explanations, inspect malicious URLs, and initiate response actions.

---

## 🚀 Running the Frontend

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Start Vite Dev Server
```bash
npm run dev
```
The dashboard runs at [http://localhost:5173](http://localhost:5173) and connects to the FastAPI backend at `http://localhost:8000`.

---

## 📌 Dashboard Capabilities
- **Real-Time Threat Feed**: Visual pill badges for `Phishing`, `Suspicious`, and `Safe`.
- **Search & Filtering**: Instant search by subject, sender, or report ID plus classification tabs.
- **API Status & Refresh**: Displays live backend connectivity (`Live API Connected` vs. `Offline Demo Preview`) with manual refresh.
- **KPI Metrics**: Total emails scanned, high-risk detection rate, and average threat score.
- **Detailed Threat Inspection Modal**: View extracted Gemini rationale, VirusTotal URL/file hit counts, flagged URLs, and mitigation recommendations (`Esc` to close).

Set `VITE_API_BASE_URL` in `.env` (see root `.env.example`) to point at a non-default FastAPI backend URL.
