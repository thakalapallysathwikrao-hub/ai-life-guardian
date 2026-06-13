<p align="center">
  <img src="https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js">
  <img src="https://img.shields.io/badge/Express-4.18-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express">
  <img src="https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License">
  <img src="https://img.shields.io/badge/Platform-Windows%20%7C%20Linux%20%7C%20macOS-lightgrey?style=for-the-badge" alt="Platform">
  <br><br>
  <a href="https://ai-life-guardian.onrender.com" target="_blank">
    <img src="https://img.shields.io/badge/🚀_LIVE_DEMO-ai--life--guardian.onrender.com-00C853?style=for-the-badge&logoColor=white" alt="Live Demo">
  </a>
</p>

# 🛡️ AI Life Guardian

> **An Intelligent Safety & Emergency Response Simulator** — a full-stack web application that monitors simulated sensor data (motion, audio, vision, heart rate), evaluates threat levels using AI-inspired heuristics, and dispatches emergency alerts with evidence logging.

### 🌐 Live Demo: **[https://ai-life-guardian.onrender.com](https://ai-life-guardian.onrender.com)**

---

## 📋 Table of Contents

- [Live Demo](#-live-demo-httpsai-life-guardianonrendercom)
- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Project Architecture](#-project-architecture)
- [System Design Diagram](#-system-design-diagram)
- [Prerequisites](#-prerequisites)
- [Installation & Setup](#-installation--setup)
- [Running the Application](#-running-the-application)
- [API Reference](#-api-reference)
- [Database Schema](#-database-schema)
- [Usage Guide](#-usage-guide)
- [Screenshots](#-screenshots)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)
- [Author](#-author)

---

## 🔍 Overview

AI Life Guardian simulates a personal safety device that continuously monitors a user's environment through multiple sensor channels. When the AI threat-evaluation algorithm detects dangerous conditions (e.g., a fall, a scream, a vehicle crash), it triggers a multi-stage emergency response:

1. **Detection** — Sensor readings cross safety thresholds.
2. **Countdown** — A 10-second countdown gives the user a chance to cancel via PIN.
3. **Dispatch** — If not cancelled, the system triggers a siren, logs evidence, transmits GPS coordinates, and notifies emergency contacts.
4. **Archival** — Every incident is persisted to a SQLite database and backed up as a plaintext evidence log on the server.

The application runs in two modes:
- **Online Mode** — Full-stack with Express backend and SQLite persistence.
- **Offline Mode** — Open `index.html` directly in a browser for a standalone demo (no server required).

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🎯 **AI Threat Gauge** | Real-time circular gauge showing composite threat level (0–100%) |
| 📹 **Vision Analysis** | Webcam integration with facial fear-index simulation |
| 🎤 **Acoustic Monitoring** | Live audio waveform chart with decibel tracking |
| 📊 **Motion Detection** | G-Force accelerometer simulation with impact charts |
| 💓 **Heart Rate Monitoring** | Simulated BPM tracking with anomaly detection |
| 🗺️ **Live GPS Map** | Interactive Leaflet.js map with responder routing |
| 🔐 **PIN-Protected Cancel** | 4-digit PIN to abort emergency dispatch |
| 🚨 **SOS Dispatch System** | Full countdown → siren → evidence logging pipeline |
| 📝 **Evidence Logging** | Server-side plaintext logs saved to `evidence_logs/` |
| 🗃️ **Incident Archive** | SQLite database with full incident history viewer |
| ⚙️ **Configurable Settings** | Adjust sensitivity, contacts, and PIN via the Settings tab |
| 🎮 **Developer Console** | Simulation cockpit with scenario buttons and manual sliders |

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **HTML5** | Semantic page structure |
| **CSS3** | Glassmorphism UI, gradients, animations |
| **Vanilla JavaScript** | Application logic, DOM manipulation |
| **Leaflet.js** | Interactive map rendering |
| **Chart.js** | Real-time sensor data visualization |
| **Font Awesome 6** | Icon library |

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js** | JavaScript runtime |
| **Express.js** | HTTP server and REST API framework |
| **SQLite3** | Embedded relational database |
| **CORS** | Cross-origin resource sharing middleware |
| **fs (Node built-in)** | Evidence log file writing |

---

## 📁 Project Architecture

```
AI LIFE GUARDIAN/
│
├── 📄 server.js                 # Express server entry point (174 lines)
│   ├── Database connection       # SQLite initialization & table creation
│   ├── REST API endpoints        # 5 API routes (see API Reference)
│   ├── Static file serving       # Serves public/ folder
│   └── Evidence log writer       # Writes incident logs to evidence_logs/
│
├── 📁 public/                    # Frontend (served as static files)
│   ├── 📄 index.html            # Main HTML (379 lines) — 3-tab layout
│   │   ├── Tab 1: Dashboard      # Threat gauge, vision, audio, motion
│   │   ├── Tab 2: Maps           # Leaflet map + nearby facilities
│   │   └── Tab 3: Settings       # Config form + incident archive viewer
│   │
│   ├── 📄 app.js                # Core application logic (41KB)
│   │   ├── Sensor simulation     # G-force, decibel, heart rate generators
│   │   ├── AI threat evaluation  # Composite risk scoring algorithm
│   │   ├── Emergency dispatch    # Countdown, siren, SOS pipeline
│   │   ├── API integration       # fetch() calls to /api/* endpoints
│   │   └── Chart rendering       # Audio waveform & motion charts
│   │
│   ├── 📄 demo_control.js       # Developer console logic (5KB)
│   │   ├── Scenario injectors    # Fall, scream, crash, panic buttons
│   │   └── Slider controllers    # Manual sensor value overrides
│   │
│   └── 📄 style.css             # UI styles (20KB)
│       ├── CSS variables          # Color tokens, spacing, typography
│       ├── Phone mockup layout    # Smartphone emulator frame
│       ├── Glassmorphism cards    # Frosted-glass module styling
│       ├── Animations             # Pulse, glow, shake, beacon effects
│       └── Responsive design      # Adapts to different screen sizes
│
├── 📁 evidence_logs/             # Server-generated incident logs (gitignored)
│   └── 📄 incident_1_fall.txt   # Example: plaintext evidence file
│
├── 📄 package.json              # Node.js project manifest
├── 📄 .gitignore                # Excludes node_modules, DB, logs
├── 📄 LICENSE                   # MIT License
└── 📄 README.md                 # This file
```

---

## 🏗️ System Design Diagram

```
┌─────────────────────────────────────────────────────────────────────┐
│                        CLIENT (Browser)                             │
│                                                                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────────┐  │
│  │  index.html   │  │  style.css   │  │  app.js + demo_control   │  │
│  │  (UI Layout)  │  │ (Styling)    │  │  (Logic & API Calls)     │  │
│  └──────┬───────┘  └──────────────┘  └────────────┬─────────────┘  │
│         │                                          │                │
│         │     ┌────────────────────────┐           │                │
│         ├────►│  Leaflet.js (Maps)     │           │                │
│         │     └────────────────────────┘           │                │
│         │     ┌────────────────────────┐           │                │
│         └────►│  Chart.js (Graphs)     │           │                │
│               └────────────────────────┘           │                │
└────────────────────────────────────────────────────┼────────────────┘
                                                     │
                              fetch() REST API calls │
                              (JSON over HTTP)       │
                                                     ▼
┌─────────────────────────────────────────────────────────────────────┐
│                     SERVER (Node.js + Express)                      │
│                         server.js — Port 3000                       │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                     Middleware Stack                         │    │
│  │  ┌──────────┐  ┌──────────────┐  ┌───────────────────────┐ │    │
│  │  │   CORS   │  │  JSON Parser │  │  Static File Server   │ │    │
│  │  └──────────┘  └──────────────┘  │  (serves public/)     │ │    │
│  │                                   └───────────────────────┘ │    │
│  └─────────────────────────────────────────────────────────────┘    │
│                                                                     │
│  ┌─────────────────────────────────────────────────────────────┐    │
│  │                      REST API Routes                        │    │
│  │                                                             │    │
│  │  GET  /api/settings ─────── Read user configuration         │    │
│  │  POST /api/settings ─────── Update user configuration       │    │
│  │  GET  /api/incidents ────── Fetch all incident records      │    │
│  │  POST /api/incidents ────── Archive new incident + log file │    │
│  │  POST /api/verify-pin ───── Validate cancellation PIN       │    │
│  └──────────────────────────────┬──────────────────────────────┘    │
│                                 │                                    │
│                                 ▼                                    │
│  ┌──────────────────────────────────────────────────────────────┐   │
│  │                    Data Layer                                │   │
│  │                                                              │   │
│  │  ┌─────────────────┐        ┌──────────────────────────┐    │   │
│  │  │   SQLite DB      │        │   evidence_logs/          │    │   │
│  │  │  (guardian.db)   │        │   (plaintext .txt files)  │    │   │
│  │  │                  │        │                            │    │   │
│  │  │  ┌────────────┐ │        │  incident_1_fall.txt       │    │   │
│  │  │  │ settings   │ │        │  incident_2_crash.txt      │    │   │
│  │  │  ├────────────┤ │        │  incident_3_scream.txt     │    │   │
│  │  │  │ incidents  │ │        │  ...                        │    │   │
│  │  │  └────────────┘ │        └──────────────────────────┘    │   │
│  │  └─────────────────┘                                        │   │
│  └──────────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────┘
```

---

## ⚙️ Prerequisites

Before you begin, ensure you have the following installed on your system:

| Requirement | Version | Check Command |
|-------------|---------|---------------|
| **Node.js** | 18.x or higher | `node --version` |
| **npm** | 9.x or higher | `npm --version` |
| **Git** | 2.x or higher | `git --version` |

### Download Links
- **Node.js**: [https://nodejs.org/](https://nodejs.org/) (LTS recommended)
- **Git**: [https://git-scm.com/](https://git-scm.com/)

---

## 🚀 Installation & Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/thakalapallysathwikrao-hub/ai-life-guardian.git
```

### Step 2: Navigate into the Project Directory

```bash
cd ai-life-guardian
```

### Step 3: Install Dependencies

```bash
npm install
```

This installs the following packages:
| Package | Version | Purpose |
|---------|---------|---------|
| `express` | ^4.18.2 | Web server framework |
| `sqlite3` | ^5.1.6 | Embedded database driver |
| `cors` | ^2.8.5 | Cross-origin request handling |

### Step 4: Start the Server

```bash
npm start
```

Or equivalently:

```bash
node server.js
```

You should see:

```
==================================================
AI Life Guardian server running at http://localhost:3000
==================================================
Connected to SQLite Database: guardian.db
```

### Step 5: Open in Browser

Navigate to **[http://localhost:3000](http://localhost:3000)** in your web browser.

> **💡 Tip (Windows):** If `npm` doesn't work in PowerShell, run this first:
> ```powershell
> Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
> ```

---

## ▶️ Running the Application

### Online Mode (Recommended)

```bash
node server.js
# Open http://localhost:3000
```

All data is persisted to SQLite. Incidents are logged to `evidence_logs/`.

### Offline Mode (No Server)

Simply open `public/index.html` directly in your browser. The app will run with:
- ✅ Full UI and sensor simulation
- ✅ Charts, maps, and animations
- ❌ No database persistence
- ❌ No server-side evidence logging

---

## 📡 API Reference

All endpoints are prefixed with `/api` and accept/return JSON.

### 1. Get Settings

```http
GET /api/settings
```

**Response:**
```json
{
  "id": 1,
  "contact_email": "guardian.responder@safety.net",
  "contact_phone": "+1 (555) 019-2831",
  "security_pin": "1234",
  "sensitivity": "medium"
}
```

---

### 2. Update Settings

```http
POST /api/settings
Content-Type: application/json
```

**Request Body:**
```json
{
  "contact_email": "user@example.com",
  "contact_phone": "+1 (555) 000-0000",
  "security_pin": "5678",
  "sensitivity": "high"
}
```

**Response:**
```json
{ "message": "Settings saved successfully" }
```

---

### 3. Get All Incidents

```http
GET /api/incidents
```

**Response:**
```json
[
  {
    "id": 1,
    "timestamp": "2026-06-13T19:30:00Z",
    "type": "Elderly Fall Event",
    "max_gforce": 4.2,
    "max_decibel": 85,
    "latitude": 12.9716,
    "longitude": 77.5946,
    "evidence_logs": "[00:00] Impact detected..."
  }
]
```

---

### 4. Archive New Incident

```http
POST /api/incidents
Content-Type: application/json
```

**Request Body:**
```json
{
  "timestamp": "2026-06-13T19:30:00Z",
  "type": "Vehicle Accident",
  "max_gforce": 5.8,
  "max_decibel": 102,
  "latitude": 12.9716,
  "longitude": 77.5946,
  "evidence_logs": "[00:00] Sudden deceleration detected..."
}
```

**Response:**
```json
{
  "message": "Incident archived and dispatched successfully",
  "incidentId": 1
}
```

> **Side Effect:** A plaintext log file is also created at `evidence_logs/incident_<id>_<type>.txt`

---

### 5. Verify PIN

```http
POST /api/verify-pin
Content-Type: application/json
```

**Request Body:**
```json
{ "pin": "1234" }
```

**Response:**
```json
{ "valid": true }
```

---

## 🗄️ Database Schema

The application uses SQLite with two tables:

### `settings` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER (PK) | Always 1 (single-row config) |
| `contact_email` | TEXT | Emergency contact email address |
| `contact_phone` | TEXT | Emergency contact phone number |
| `security_pin` | TEXT | 4-digit PIN for SOS cancellation |
| `sensitivity` | TEXT | Sensor sensitivity: `low`, `medium`, `high` |

### `incidents` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | INTEGER (PK, Auto) | Unique incident identifier |
| `timestamp` | TEXT | ISO 8601 timestamp of the event |
| `type` | TEXT | Incident type (e.g., "Elderly Fall Event") |
| `max_gforce` | REAL | Peak G-force reading during event |
| `max_decibel` | INTEGER | Peak audio decibel level |
| `latitude` | REAL | GPS latitude coordinate |
| `longitude` | REAL | GPS longitude coordinate |
| `evidence_logs` | TEXT | Chronological evidence log text |

---

## 📖 Usage Guide

### Step 1: Launch the Dashboard
After starting the server, open `http://localhost:3000`. You'll see the **Safety Dashboard** with a threat gauge at 0%.

### Step 2: Simulate an Emergency
Use the **Developer Simulation Console** on the right side:
- Click **"Elderly Fall Event"** to simulate a fall (spikes G-force)
- Click **"Vocal Distress Signal"** to simulate a scream (spikes decibels)
- Click **"Vehicle Accident"** to simulate a crash (multi-sensor spike)
- Click **"Panic Expression"** to simulate facial fear detection

### Step 3: Watch the Emergency Pipeline
1. The **threat gauge** rises above the safety threshold
2. The **SOS overlay** appears with a 10-second countdown
3. Enter the correct **PIN** (`1234` by default) to cancel, or let it expire

### Step 4: Dispatch Phase
If the countdown expires:
- A **siren sound** plays at full volume
- **GPS coordinates** are transmitted
- An **evidence log** streams in real-time
- The incident is **saved to the database**

### Step 5: View Incident History
Navigate to the **Settings tab** and scroll down to see the **SQLite Incident Archive** with all past incidents.

### Step 6: Configure Settings
In the **Settings tab**, you can:
- Change the emergency contact email and phone
- Update the SOS cancellation PIN
- Adjust sensor sensitivity (Low / Medium / High)

---

## 🌐 Deployment

### Deploy to Railway

1. Push your code to GitHub (already done ✅)
2. Visit [railway.app](https://railway.app) and connect your GitHub repo
3. Railway auto-detects Node.js and runs `npm start`
4. Your app will be live at a `.railway.app` URL

### Deploy to Render

1. Visit [render.com](https://render.com) → New Web Service
2. Connect your GitHub repository
3. Set **Build Command**: `npm install`
4. Set **Start Command**: `node server.js`
5. Deploy

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server listening port |

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/your-feature`
3. **Commit** your changes: `git commit -m "Add your feature"`
4. **Push** to the branch: `git push origin feature/your-feature`
5. **Open** a Pull Request

### Development Guidelines
- Keep frontend vanilla (no React/Vue/Angular)
- Follow existing code style and commenting patterns
- Test both online and offline modes before submitting

---

## 📄 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

```
MIT License

Copyright (c) 2026 thakalapallysathwikrao-hub

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

---

## 👤 Author

**Sathwik Rao Thakalapally**
- GitHub: [@thakalapallysathwikrao-hub](https://github.com/thakalapallysathwikrao-hub)

---

<p align="center">
  Made with ❤️ for safety and innovation
</p>
