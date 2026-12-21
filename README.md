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
