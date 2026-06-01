# TechForJustice

**A rule-based government litigation management platform that 
operationalises India's National Litigation Policy (NLP) 2010.**

![React](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react)
![Supabase](https://img.shields.io/badge/Supabase-Database%20%2B%20Auth-3ECF8E?style=flat&logo=supabase)
![Tailwind](https://img.shields.io/badge/Tailwind-CSS-38BDF8?style=flat&logo=tailwindcss)
![Ollama](https://img.shields.io/badge/Ollama-Llama%203.2-black?style=flat)

---

## The Problem

India has **4.5 crore pending court cases**.
The government is responsible for nearly **46%** of them.

Over **₹2,000 crore** is spent annually on government legal fees —
much of it on cases that existing policy already directs should 
not be filed.

The **National Litigation Policy 2010** exists to fix this.
It sets monetary thresholds, mandates ADR before litigation,
and establishes the responsible litigant doctrine.

**The policy is sound. It has never had operational 
infrastructure. Until now.**

---

## What TechForJustice Does

Every case submitted to the platform passes through a 
**four-layer rule engine** grounded in the NLP:

```
Layer 1 — Monetary Threshold Check
          Cases below NLP-prescribed limits are 
          automatically barred. No override permitted.
          Source: NLP 2010 §4.2 · CBDT Circular No. 3/2011

Layer 2 — Constitutional Override
          Constitutional questions and public interest 
          matters escalate to senior officers regardless 
          of monetary value.
          Source: NLP 2010 §3.1

Layer 3 — ADR Suitability
          Eligible disputes are routed to mediation, 
          Lok Adalat, or arbitration before court filing.
          Source: NLP 2010 §6 · Legal Services 
          Authorities Act 1987

Layer 4 — Consistency Check
          Cases are matched against 30 structured past 
          judgments. 3+ government losses on the same 
          legal point → appeal not recommended.
          Source: NLP 2010 §5.3
```

---

## Features

### Core Platform
- **Four-layer NLP rule engine** — every decision 
  traces to a specific policy provision
- **30-case similarity database** — Income Tax, Customs, 
  Service, Land Acquisition, Contractual, General Civil
- **Cascading ministry → department dropdowns** — 
  7 ministries, 30+ departments
- **Judgment PDF upload** — securely stored in 
  Supabase Storage
- **Mandatory case summary** — 100-word minimum 
  when no judgment is uploaded
- **Full form validation** with scroll-to-error

### AI Features (Local — Llama 3.2 via Ollama)
- **AI Legal Memo** — streams a formal three-paragraph 
  disposition memo: rationale, risk assessment, 
  next steps
- **ADR Settlement Notice** — drafts a formal 
  pre-litigation settlement letter under NLP §6, 
  ready for officer review and dispatch

### Output
- **PDF Export** — fully formatted disposition document 
  including verdict, all four rule layers with NLP 
  citations, similar cases table, AI memo, and ADR 
  notice. Auto-named by case reference.

### Authentication and Roles
- **Supabase Auth** — email/password login
- **Officer role** — submits cases, views case log, 
  tracks escalation status in real time
- **Senior Officer role** — separate Escalation Review 
  Portal, reviews pending cases, views judgment PDFs 
  via signed URLs, approves or rejects with written 
  reasons

### Escalation Workflow
- ESCALATE verdict → case appears in senior officer 
  queue as PENDING
- Senior officer approves or rejects with reason
- Officer's Case Log updates **in real time** via 
  Supabase Realtime — no page refresh needed

### Landing Page
- Animated hero with word-by-word headline
- Scroll-triggered number counters for statistics
- Six editorial sections with Intersection Observer 
  scroll animations
- Transparent navbar that transitions on scroll

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Tailwind CSS |
| Typography | Fraunces + Instrument Sans |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Storage | Supabase Storage |
| Realtime | Supabase Realtime |
| AI | Ollama — Llama 3.2 (runs locally) |
| PDF | jsPDF |
| Rule Engine | Custom JS — NLP four-layer framework |

---

## Policy Grounding

| Rule | Source |
|---|---|
| Income Tax threshold ₹10L | CBDT Circular No. 3/2011 |
| Customs threshold ₹10L | CBEC Circular No. 975/09/2013 |
| Service matters threshold ₹2L | DoP&T OM No. 28034/1/2013 |
| ADR mandate | NLP 2010 §6 |
| Responsible litigant doctrine | NLP 2010 §5.3 |
| Constitutional override | NLP 2010 §3.1 |
| Inter-dept dispute escalation | NLP 2010 §7 |
| Lok Adalat routing | Legal Services Authorities Act 1987 §22 |
| Arbitration routing | Arbitration and Conciliation Act 1996 |

---

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project (free tier works)
- Ollama installed locally with Llama 3.2

### Install Ollama and pull the model

```bash
# Install Ollama from https://ollama.com
ollama pull llama3.2
```

### Clone and install

```bash
git clone https://github.com/Snehal-lit/TechForJustice.git
cd TechForJustice/web-app
npm install
```

### Environment setup

Create a `.env` file in the `web-app` folder:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Run the app

Start Ollama first:
```bash
OLLAMA_ORIGINS=* ollama serve
```

Then in a new terminal:
```bash
npm run dev
```

Open `http://localhost:5173`

---

## Demo Credentials

```
Officer:        officer1@techforjustice.gov.in
                Officer@123

Senior Officer: senior@techforjustice.gov.in
                Senior@123
```

---

## Demo Cases

**Case 1 — Do Not Appeal (Layer 1 + Layer 4)**
```
Ministry:     Ministry of Finance
Department:   Income Tax Department
Category:     Income Tax
Amount:       ₹8 lakhs
Court:        High Court
Provisions:   Section 148 ITA, Section 147 ITA
```

**Case 2 — Refer to ADR (Layer 3)**
```
Ministry:     Ministry of Road Transport
Department:   NHAI
Category:     Contractual Payment
Amount:       ₹28 lakhs
Court:        High Court
Provisions:   Section 73 Contract Act, Arbitration Act 1996
ADR willing:  Yes
```

**Case 3 — Escalate (Layer 2)**
```
Ministry:     Ministry of Law and Justice
Department:   Department of Legal Affairs
Category:     General Civil
Amount:       ₹55 lakhs
Court:        Supreme Court
Constitutional question: Yes
```

---

## Project Structure

```
web-app/
├── src/
│   ├── components/
│   │   ├── Landing.jsx       # Landing page
│   │   ├── Login.jsx         # Auth screen
│   │   ├── NavBar.jsx        # Navigation
│   │   ├── NewCase.jsx       # Case intake form
│   │   ├── Decision.jsx      # Verdict output
│   │   ├── CaseLog.jsx       # Session history
│   │   └── SeniorDashboard.jsx # Review portal
│   ├── engine/
│   │   ├── ruleEngine.js     # Four-layer NLP engine
│   │   └── ollamaService.js  # AI memo + ADR notice
│   ├── context/
│   │   └── AuthContext.jsx   # Supabase auth
│   ├── lib/
│   │   └── supabaseClient.js # DB client
│   └── App.jsx
├── db/
│   └── cases.json            # 30-case database
└── .env                      # Not committed
```

---

## Built By

*Srikar Kenche**
3rd Year B.Tech — AI & Data Science

*Built because the problem is real 
and the solution is overdue.*

---

## Future Scope

- NJDG integration for live case outcome data
- eCourts API for real-time case tracking
- Department litigation profiling dashboard
- NIC MeghRaj cloud deployment
- RTI-safe audit log export
- Hindi and regional language interfaces
