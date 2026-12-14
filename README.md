# QueryGenie

**QueryGenie** is a Natural Language to SQL Business Intelligence (BI) web application built with Next.js, LangChain, PostgreSQL, and **OpenAI's open-weight GPT-OSS models** (`openai/gpt-oss-120b` and `openai/gpt-oss-20b`) served via **Groq**. Ask questions about your business data in plain English, and QueryGenie translates them into safe, read-only SQL queries, executes them against the Northwind database, visualizes the results with interactive charts, and summarizes key takeaways.

---

## ✨ Key Features

- **Natural Language to SQL**: Converts plain-English questions—including multi-turn follow-up queries—into PostgreSQL `SELECT` statements.
- **Intent Routing & Clarification**: Classifies incoming messages as `new`, `followup`, or `ambiguous`, politely prompting for clarification when requests are vague or out of scope.
- **Multi-Layer SQL Safety**:
  - **Static SQL Validator**: Enforces single-statement `SELECT` queries, blocks destructive keywords (`DROP`, `DELETE`, `UPDATE`, `INSERT`, `ALTER`, `TRUNCATE`, `GRANT`, `REVOKE`, `EXEC`, `CREATE`), and restricts queries to an explicit table allowlist.
  - **Read-Only Execution**: Runs queries inside a `BEGIN READ ONLY` ... `ROLLBACK` PostgreSQL transaction with a 5-second timeout and automatic `LIMIT 200` injection.
- **Automatic Visualizations**: Dynamically selects between stat cards, bar charts, line charts (for time-series columns), and data tables using Recharts.
- **AI-Generated Business Insights**: Summarizes query results into concise, 1–2 sentence plain-English business takeaways.
- **SQL Transparency**: Includes a **View Generated SQL** toggle on every response so users can inspect the exact query executed.

---

## 🧠 Architecture & Agent Pipeline

Every chat request hits `POST /api/chat` (`src/app/api/chat/route.ts`) and runs through the agent pipeline in `src/lib/agent/runAgent.ts`:

```mermaid
flowchart TD
    A["User Message"] --> B["Intent Router<br/>(new / followup / ambiguous)"]
    B -->|ambiguous| C["Clarifier"]
    B -->|new / followup| D["SQL Generator<br/>(PostgreSQL + Northwind Schema)"]
    D --> E["SQL Validator<br/>(SELECT-only, keyword & table allowlist)"]
    E -->|invalid| C
    E -->|valid| F["Query Executor<br/>(READ ONLY tx, 5s timeout, LIMIT 200)"]
    F -->|error| C
    F -->|results| G["Insight Generator"]
    F -->|results| H["Chart Selector"]
    G --> I["Response: Insight + Chart + Table + SQL"]
    H --> I
```

### Agent Nodes (`src/lib/agent/nodes/`)

| Node | File | Model / Mechanism | Responsibility |
| :--- | :--- | :--- | :--- |
| **Intent Router** | `intentRouter.ts` | `openai/gpt-oss-120b` (via `ChatGroq`) + Zod | Classifies intent as `new`, `followup`, or `ambiguous`. |
| **SQL Generator** | `sqlGenerator.ts` | `openai/gpt-oss-120b` (via `ChatGroq`) | Generates a single PostgreSQL `SELECT` query using the Northwind schema. |
| **SQL Validator** | `sqlValidator.ts` | Deterministic rule engine | Validates single-statement `SELECT`, blocks DDL/DML, and checks allowed tables. |
| **Query Executor** | `queryExecutor.ts` | `pg` (`DATABASE_URL`) | Executes in a `READ ONLY` transaction with a 5s timeout and `LIMIT 200` cap. |
| **Clarifier** | `clarifier.ts` | `openai/gpt-oss-120b` (via `ChatGroq`) | Explains validation/execution errors or asks for clarification on ambiguous prompts. |
| **Insight Generator** | `insightGenerator.ts` | `openai/gpt-oss-20b` (via `ChatGroq`) | Generates a 1–2 sentence business takeaway from the top 20 result rows. |
| **Chart Selector** | `chartSelector.ts` | Heuristic selector | Chooses `stat`, `bar`, `line`, or `table` based on column count and data types. |

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router) & [React 19](https://react.dev/)
- **Language**: [TypeScript 5](https://www.typescriptlang.org/)
- **AI / LLM Orchestration**: [LangChain](https://js.langchain.com/) (`@langchain/core`, `@langchain/groq`), [Zod](https://zod.dev/), running **OpenAI GPT-OSS** (`openai/gpt-oss-120b` & `openai/gpt-oss-20b`) on [Groq](https://groq.com/) (`GROQ_API_KEY`)
- **Database**: [PostgreSQL](https://www.postgresql.org/) via [`pg`](https://node-postgres.com/)
- **Visualization**: [Recharts](https://recharts.org/) (`BarChart`, `LineChart`, `ResponsiveContainer`)

---

## 📁 Project Structure

```text
QueryGenie/
├── src/
│   ├── app/
│   │   ├── api/chat/route.ts        # Chat API endpoint invoking runAgent
│   │   ├── globals.css              # Global styles
│   │   ├── layout.tsx               # Root layout
│   │   └── page.tsx                 # Main chat UI
│   ├── components/
│   │   ├── ChartRenderer.tsx        # Stat card, BarChart, and LineChart renderer
│   │   └── ChatMessage.tsx          # Message bubble, insight, table, and SQL toggle
│   └── lib/agent/
│       ├── runAgent.ts              # Main agent pipeline orchestrator
│       ├── schema.ts                # Northwind schema prompt definition
│       └── nodes/                   # Modular agent nodes (router, SQL, validator, etc.)
├── schema.sql                       # Northwind PostgreSQL DDL
├── seed.sql                         # Northwind sample dataset
├── seed-db.js                       # Database initialization & seeding script
├── run-tests.ts                     # Adversarial safety & validation test suite
└── package.json
```

---

## 🗄️ Database Schema (Northwind)

QueryGenie operates on the classic **Northwind** sales and inventory schema (`schema.sql`), covering 8 core tables:

- `categories` — Product categories
- `customers` — Customer companies and contact info
- `employees` — Staff details and reporting hierarchy
- `shippers` — Shipping providers
- `suppliers` — Product suppliers
- `products` — Product catalog, pricing, stock, and reorder levels
- `orders` — Customer orders, freight, and shipping details
- `order_details` — Line-item quantities, unit prices, and discounts

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** 20+
- **PostgreSQL** database (local or hosted, e.g., Supabase)
- **Groq API Key** ([console.groq.com](https://console.groq.com/))

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd QueryGenie
npm install
```

### 2. Configure Environment Variables

Create a `.env.local` file in the project root:

```env
GROQ_API_KEY=your_groq_api_key_here
DATABASE_URL=postgresql://user:password@host:5432/database
```

### 3. Initialize & Seed the Database

Load `schema.sql` and `seed.sql` into your PostgreSQL database using `psql`:

```bash
psql "$DATABASE_URL" -f schema.sql
psql "$DATABASE_URL" -f seed.sql
```

*(Alternatively, update the connection string in `seed-db.js` and run `node seed-db.js`.)*

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to start querying.

---

## 💬 Example Questions

- *"Show me the top 5 products by price"*
- *"What are total sales by category?"*
- *"Show monthly order counts over time"*
- *"Who are the top 10 customers by total freight?"*
- Follow-up: *"Now filter that to only orders from Germany"*

---

## 🛡️ Safety & Adversarial Testing

`run-tests.ts` includes an adversarial test suite covering destructive SQL attempts (`DROP`, `DELETE`, `UPDATE`, `INSERT`, `TRUNCATE`), unauthorized table access, prompt injection, SQL injection, and ambiguous/off-topic inputs.

Run the test suite with:

```bash
npx ts-node run-tests.ts
```

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the Next.js development server |
| `npm run build` | Builds the application for production |
| `npm run start` | Starts the production Next.js server |
| `npm run lint` | Runs ESLint across the codebase |
