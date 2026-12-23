# Memphis Pro Academy Onboarding Client Portal (backend)

Express 5 + TypeScript API. It accepts the intake form (multipart), validates it with class-validator, and emails it with the uploaded documents attached using Nodemailer. There is no database.

```bash
cp .env.example .env   # MAIL_SMTP_*, MAIL_SENDER, INTAKE_RECIPIENTS, CORS_ORIGINS
yarn && yarn start:dev # http://localhost:5000/api/v1
```

Scripts: `yarn start:dev` (nodemon + ts-node), `yarn build`, `yarn start:prod`, `yarn typecheck`.

Without `MAIL_SMTP_HOST` the email is built but not delivered (handy locally). For Gmail use an App Password.

## API

`POST /api/v1/intake/submit` (multipart/form-data): text fields from `src/decorators/intake/submit-intake.dto.ts` plus files `idDocuments` (1-5), `proofOfAddress` (1-3), `ssnPictures` (1-4). PNG/JPEG/PDF, 5 MB each, 20 MB total. Rate limited to 10 submissions per 15 minutes per IP.

## Sensitive data

Submissions contain SSNs, credit monitoring logins and ID photos. Request bodies are never logged. Use a dedicated inbox with 2FA and delete messages once processed.

## Deploy on Render

`render.yaml` is a Blueprint (New + > Blueprint), or create a Web Service by hand with Root Directory `backend` and:

- Build command: `yarn install --production=false && yarn build` (Render sets `NODE_ENV=production`, which would otherwise skip the TypeScript dev dependencies)
- Start command: `yarn start:prod`
- Health check path: `/api/v1`

Environment variables:

| Variable | Value |
| --- | --- |
| `NODE_ENV` | `production` |
| `MAIL_SMTP_HOST` | `smtp.gmail.com` |
| `MAIL_SMTP_PORT` | `465` |
| `MAIL_SMTP_USER` | the sending Gmail address |
| `MAIL_SMTP_PASSWORD` | a Gmail App Password |
| `MAIL_SENDER` | `Memphis Pro Academy Intake <that-gmail-address>` |
| `INTAKE_RECIPIENTS` | comma separated inboxes that receive submissions |
| `CORS_ORIGINS` | deployed frontend origin(s), no trailing slash |

`PORT` is provided by Render. Point the frontend's `VITE_API_URL` at `https://<service>.onrender.com/api/v1`.

Note: free Render web services spin down when idle (the first request after a pause is slow) and block outbound SMTP ports, so Gmail SMTP needs a paid instance, or an email API over HTTPS instead.

## Deploy on Vercel

`vercel.json` + `api/index.js` run the Express app (built to `dist/`) as one serverless function. Import the repo in Vercel (framework preset: Other) and set the same variables as on Render, except `NODE_ENV` (Vercel sets it), plus:

| Variable | Value |
| --- | --- |
| `MAX_TOTAL_UPLOAD_MB` | `4` |

Vercel rejects request bodies over 4.5 MB, so large document photos will not fit. Use Render (or any long-running host) if clients upload big files. Point the frontend's `VITE_API_URL` at `https://<project>.vercel.app/api/v1`.
