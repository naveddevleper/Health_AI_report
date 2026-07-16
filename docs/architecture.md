# AI Health Report Translator Architecture

## 1. Complete folder structure
```text
ai-health-report-translator/
├─ README.md
├─ docs/
│  └─ architecture.md
├─ backend/
│  ├─ prisma/
│  │  └─ schema.prisma
│  ├─ src/
│  │  ├─ config/
│  │  ├─ controllers/
│  │  ├─ middleware/
│  │  ├─ routes/
│  │  ├─ services/
│  │  │  ├─ auth.service.js
│  │  │  ├─ upload.service.js
│  │  │  ├─ ocr.service.js
│  │  │  ├─ ai.service.js
│  │  │  └─ storage.service.js
│  │  ├─ utils/
│  │  └─ server.js
│  └─ package.json
├─ frontend/
│  ├─ src/
│  │  ├─ components/
│  │  ├─ pages/
│  │  ├─ hooks/
│  │  ├─ services/
│  │  ├─ context/
│  │  ├─ styles/
│  │  ├─ App.jsx
│  │  └─ main.jsx
│  ├─ index.html
│  ├─ package.json
│  ├─ tailwind.config.js
│  └─ vite.config.js
├─ .env.example
└─ docker-compose.yml
```

## 2. Database schema
### Core entities
- User: stores authentication and profile data
- OAuthAccount: supports Google login and future providers
- Report: stores metadata and processing state for each uploaded report
- ReportVersion: preserves historical versions of translated or summarized content
- TranslationJob: tracks AI processing status and execution logs
- AuditLog: records security-sensitive actions

### Prisma model overview
- Users have many reports and audit logs
- Reports belong to one user and may have many versions and jobs
- Each translation job references a single report

## 3. REST API list
### Authentication
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/google
- POST /api/auth/refresh
- GET /api/auth/me
- POST /api/auth/logout

### Reports
- POST /api/reports/upload
- GET /api/reports
- GET /api/reports/:id
- PATCH /api/reports/:id
- DELETE /api/reports/:id
- POST /api/reports/:id/translate
- GET /api/reports/:id/versions
- POST /api/reports/:id/share

### Admin
- GET /api/admin/users
- GET /api/admin/metrics
- GET /api/admin/audit-logs

## 4. Authentication flow
1. User signs in with email/password or Google OAuth.
2. Backend validates credentials and issues a JWT access token plus refresh token.
3. The client stores the access token in memory or secure HTTP-only cookies.
4. Protected routes validate the JWT signature and role claims.
5. Refresh tokens rotate on use and are stored as hashed values in the database.

## 5. Upload flow
1. User uploads a PDF, image, or scanned document from the frontend.
2. The backend validates file type, size, and MIME signature.
3. The file is uploaded to Cloudinary and a public or signed URL is returned.
4. The system stores metadata in PostgreSQL and creates a report record.
5. A background job starts OCR and AI processing.

## 6. AI processing flow
1. OCR extracts text from PDFs using pdf-parse and from images using Tesseract.js.
2. If the source is an image report, OpenAI Vision inspects the document for layout and visual context.
3. GPT-5.5 translates the extracted content into the user’s preferred language.
4. The service generates a concise summary, medical terminology notes, and confidence metadata.
5. Results are persisted in PostgreSQL and surfaced to the user in the dashboard.

## 7. Security architecture
- JWT access tokens with short expiration and refresh-token rotation
- Password hashing with bcrypt
- HTTPS enforcement and secure cookie settings
- Role-based access control for users and admins
- File upload validation and malware scanning strategy
- Environment variables for API keys and secrets
- Database permissions scoped to application role only
- Rate limiting and request logging middleware

## 8. Deployment architecture
### Frontend
- Vercel deployment for the React application
- Environment variables injected at build time
- CDN for static assets and optimized frontend delivery

### Backend
- Railway deployment for the Express API
- PostgreSQL connection via managed Supabase database
- Background workers for AI and OCR tasks if needed

### Storage
- Cloudinary for uploaded reports and generated assets
- Supabase PostgreSQL for relational data

## 9. ER Diagram
```mermaid
erDiagram
USER ||--o{ REPORT : owns
USER ||--o{ OAUTH_ACCOUNT : has
USER ||--o{ AUDIT_LOG : creates
REPORT ||--o{ REPORT_VERSION : has
REPORT ||--o{ TRANSLATION_JOB : runs

USER {
  string id PK
  string email
  string passwordHash
  string fullName
  string role
  datetime createdAt
}

OAUTH_ACCOUNT {
  string id PK
  string provider
  string providerAccountId
  string accessToken
  string refreshToken
  string userId FK
}

REPORT {
  string id PK
  string userId FK
  string title
  string fileUrl
  string fileName
  string mimeType
  string sourceLanguage
  string targetLanguage
  string status
  string extractedText
  string translatedText
  string summary
  json metadata
  datetime createdAt
}

REPORT_VERSION {
  string id PK
  string reportId FK
  string content
  string versionType
  datetime createdAt
}

TRANSLATION_JOB {
  string id PK
  string reportId FK
  string status
  string errorMessage
  json payload
  datetime createdAt
}

AUDIT_LOG {
  string id PK
  string userId FK
  string action
  string ipAddress
  datetime createdAt
}
```

## 10. Tech explanation
This solution combines a modern React frontend with a scalable Node/Express backend and a relational PostgreSQL database. The upload workflow is resilient because files are stored in Cloudinary while metadata remains in PostgreSQL. AI processing is isolated behind a service layer so OCR, translation, and summarization can be upgraded independently. The architecture is designed for production by emphasizing security, observability, and modular services.
