# Architecture Diagrams

Visual reference for how the system fits together. The rules these diagrams illustrate live in
`project-overview.md` → Architecture. Read this when you need the full picture of a flow.

---

## 🔌 System

```mermaid
graph TD;
  Browser[Clinic dashboard] <--> Web[Next.js on Vercel]
  Visitor[Patient on clinic site] <--> Widget[Chat widget]
  Web -- reads, under RLS --> DB[(Supabase Postgres + pgvector)]
  Web -- writes, business logic, AI --> API[FastAPI on Railway]
  Widget --> API
  API -- service role --> DB
  API --> Claude[Claude API]
  API --> Voyage[Voyage AI embeddings]
  API --> Resend[Resend email]
  Web --> Stripe[Stripe]
```

---

## 🔐 Auth Flow

```mermaid
flowchart LR
  User --> SignUp[Sign up form]
  SignUp --> Action[Next.js Server Action]
  Action --> SupaAuth[Supabase Auth]
  SupaAuth --> Trigger[DB trigger: create org + profile]
  SupaAuth --> Email[Verification email]
  Email --> Confirm["/auth/confirm"]
  Confirm --> Cookie[Session cookie]
  Cookie --> Dashboard
```

Full details: `docs/specs/01-auth.md`.

---

## 🧠 RAG Flow

```mermaid
flowchart TD
  subgraph Ingest
    Upload[Upload PDF / TXT / DOCX] --> Parse[Parse text]
    Parse --> Chunk[Chunk: 512 tokens, 50 overlap]
    Chunk --> Embed1[Voyage AI embed]
    Embed1 --> Store[(pgvector)]
  end
  subgraph Answer
    Question[Patient question] --> Embed2[Voyage AI embed]
    Embed2 --> Search[Similarity search]
    Store --> Search
    Search --> Prompt[Prompt: context + chat history]
    Prompt --> Claude[Claude API]
    Claude --> Stream[Stream answer to widget]
  end
```
