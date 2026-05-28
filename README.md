# TaxflowAI

TaxFlow AI Assistant is a mobile-friendly CA automation prototype for GST invoice review workflows in India.

It helps CA firm staff:

- Upload or simulate invoice batches
- Review mock AI-extracted GST invoice fields
- Flag possible GST review issues using configurable rules
- Correct extracted data
- Mark invoices as verified by CA staff
- Export review-ready Excel workbooks
- Preview client document follow-up reminders

Important: this is an assistive prototype, not a legal compliance engine. It uses language such as "possible issue", "needs review", and "review before filing".

## Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000/dashboard`.

If port `3000` is busy:

```bash
npm run dev -- --port 3001
```

## Checks

```bash
npm run lint
npm run build
```
