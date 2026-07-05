# NyayAI — AI-Powered Indian Legal Assistant

NyayAI helps citizens understand legal documents and helps lawyers draft legal notices faster. Professional legal assistance powered by AI — available to everyone.

---

## Features

### ✅ Legal Draft Assistant
Generate professionally formatted Indian legal notices — from cheque bounce to property disputes — in seconds with AI-powered drafting.
- Structured A4 paper preview with advocate letterhead
- Advocate details (name, enrollment number, chamber address, contact)
- Download as **PDF** or editable **Word (.docx)**
- Copy to clipboard or Print

### ✅ Document Summary
Paste any Indian legal document and get an instant plain-language breakdown.
- Key parties involved
- Important dates
- Main obligations
- Potential risks
- Relevant Indian Acts & Sections

### 🔜 Coming Soon
- Legal Q&A
- Case Research

---

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **AI**: Groq API
- **Styling**: Custom CSS (dark gold theme)
- **Fonts**: Inter + Playfair Display (Google Fonts)
- **Export**: jsPDF (PDF), docx (Word)
- **Notifications**: Sonner

---

## Getting Started

### 1. Install dependencies
```bash
npm install
```

### 2. Set up environment variables
Create a `.env.local` file in the root:
```env
GROQ_API_KEY=your_groq_api_key_here

# Optional — for analytics & feedback persistence
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Optional — for admin CSV export
ADMIN_EXPORT_TOKEN=your_long_random_secret
```

Get your Groq API key at [console.groq.com](https://console.groq.com/)

### 3. Run the development server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```
app/
├── page.tsx                  # Home page
├── layout.tsx                # Root layout
├── globals.css               # Global styles
├── legal-draft/
│   └── page.tsx              # Legal Draft Assistant page
├── document-summary/
│   └── page.tsx              # Document Summary page
└── api/
    ├── legal-draft/
    │   ├── route.ts          # Legal notice generation API
    │   └── word/route.ts     # Word document export API
    ├── document-summary/
    │   └── route.ts          # Document analysis API
    ├── feedback/
    │   └── route.ts          # User feedback API
    ├── analytics/
    │   └── route.ts          # Anonymous analytics API
    └── admin/export/
        └── route.ts          # Admin CSV export API

components/
├── layout/
│   ├── AppLayout.tsx         # Main layout wrapper
│   ├── Sidebar.tsx           # Navigation sidebar
│   └── Footer.tsx            # Footer
├── legal-draft/
│   ├── DraftForm.tsx         # Notice input form
│   ├── DraftOutput.tsx       # A4 notice preview + export
│   ├── FeedbackCard.tsx      # Post-generation feedback
│   └── AnalyticsConsent.tsx  # Analytics opt-in banner
└── document-summary/
    ├── DocumentInput.tsx     # Document paste form
    ├── SummaryCards.tsx      # Analysis results cards
    └── types.ts              # TypeScript types

lib/
├── grok.ts                   # Groq API client
├── legal-notice.ts           # LegalNotice types & helpers
├── docx.ts                   # Word document generator
├── analytics-client.ts       # Client-side analytics
└── pilot-store.ts            # Data persistence (Supabase / CSV)
```

---

## Disclaimer

AI-generated content. Always verify legal citations and documents with a qualified lawyer before use. NyayAI is not a law firm.
