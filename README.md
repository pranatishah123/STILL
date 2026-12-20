<div align="center">

# 🕯️ STILL: The Personal Continuity Companion

**An AI-assisted companion that helps families preserve the traditions that matter, understand what is remembered, and carry those traditions forward without confusing suggestions with memories.**

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white)
![Amazon Bedrock](https://img.shields.io/badge/Amazon_Bedrock-AI-FF9900?style=for-the-badge&logo=amazonaws&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-RDS-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)
![Amazon S3](https://img.shields.io/badge/Amazon_S3-media_storage-569A31?style=for-the-badge&logo=amazons3&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-tests-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

**🏆 Built for:** AWS Winter Hacks  
**🎥 Demo video:** [Watch the STILL demo on YouTube](https://youtu.be/-hvceum-n2U)

<a href="https://youtu.be/-hvceum-n2U"><img src="https://img.youtube.com/vi/-hvceum-n2U/hqdefault.jpg" alt="Watch the STILL demo on YouTube" width="720"/></a>

</div>

---

## ✨ What STILL does

Family traditions often live in someone's memory: a recipe remembered by a grandparent, a ritual followed every year, or a small detail that makes a celebration feel like home. When that knowledge is not recorded, it can quietly disappear.

STILL is a **Personal Continuity Companion** built around the idea that a tradition should be possible to remember, preserve, continue, and adapt.

Given a memory such as *"My mother made a special Christmas cake every year. She soaked the fruits beforehand and added orange zest."*, STILL helps the user:

1. **Capture the memory** in their own words or provide a photograph of a handwritten or printed note.
2. **Extract structured details** with Amazon Bedrock, including the tradition, occasion, people, known details, and uncertainties.
3. **Review and correct the extraction** before treating it as a saved memory.
4. **Choose what happens next**: preserve the memory, continue the tradition, or adapt it.
5. **Return to saved memories** through a searchable memories library.
6. **Work with media storage** through user-scoped, pre-signed Amazon S3 upload URLs and stored media metadata.

<p align="center">
<!-- 👉 Drag your HOME PAGE screenshot onto this line, then delete this comment -->
</p>

<p align="center">
<!-- 👉 Drag your REVIEW screenshot (From your memory / Not sure yet) onto this line, then delete this comment -->
</p>

<p align="center">
<!-- 👉 Drag your MEMORIES PAGE screenshot onto this line, then delete this comment -->
</p>

---

## 🌿 The Living Traditions experience

STILL gives users three clear choices after reviewing a memory:

| Mode | What it means |
|---|---|
| **Preserve** | Keep the memory as it is. No plan is required. |
| **Continue** | Use what is remembered as a starting point for carrying the tradition forward. |
| **Adapt** | Make a new version while keeping the original memory distinguishable from suggested changes. |

The experience is designed around a simple principle: **the user remains the authority on their own memories.**

### What the user can do

- Write a memory using a guided capture experience.
- Upload a JPEG, PNG, or WebP image of a note for AI-assisted extraction.
- Review the extracted tradition, occasion, associated person, known details, and unknown details.
- Add or correct details before saving.
- Search saved memories by tradition, occasion, person, or detail.
- Open a memory, continue the tradition, or delete it.

---

## 🚀 Quick start

**Requirements:** Node.js 22+, npm, and (for live AI extraction) an AWS account with Amazon Bedrock model access.

### 1. Clone the repository

```bash
git clone https://github.com/pranatishah123/STILL.git
cd STILL
```

### 2. Install dependencies

The frontend and backend have separate package files:

```bash
cd frontend
npm install

cd ../backend
npm install
```

### 3. Configure the backend

Create `backend/.env` from the example:

```bash
cd backend
cp .env.example .env
```

Set the backend configuration:

```env
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:5173

AWS_REGION=ap-south-1
BEDROCK_MODEL_ID=your-bedrock-model-id

# Amazon S3 media storage
S3_BUCKET=your-s3-bucket-name

# PostgreSQL / Amazon RDS
RDS_REGION=ap-southeast-2
RDS_SECRET_ARN=your-rds-secret-arn
RDS_DATABASE=still
RDS_MAX_POOL_SIZE=5
```

The RDS secret in AWS Secrets Manager must contain `username`, `password`, `host`, and `port`. The backend uses the PostgreSQL CA bundle at `backend/certs/global-bundle.pem` for TLS verification.

`S3_BUCKET` is required by the implemented S3 pre-signing service. It is read directly from the backend environment.

### 4. Configure the frontend

Create `frontend/.env`:

```env
VITE_API_BASE_URL=http://localhost:4000/api/v1
VITE_USE_MOCK=true
```

- `VITE_USE_MOCK=true` uses the frontend's local mock extraction response.
- `VITE_USE_MOCK=false` sends text and image extraction requests to the backend and Amazon Bedrock.

### 5. Run the application

Start the backend:

```bash
cd backend
npm run dev
```

In a second terminal, start the frontend:

```bash
cd frontend
npm run dev
```

Open **http://localhost:5173**.

Check the backend:

```bash
curl http://localhost:4000/api/v1/health
```

> AWS credentials and model access are required for live Bedrock extraction. The frontend mock mode can be used to explore the capture flow without calling Bedrock.

---

## 🏗️ Architecture

STILL is split into a React frontend and an independent Node.js + TypeScript API. The backend separates HTTP routes, controllers, business services, AI integrations, repositories, and cloud storage.

```mermaid
flowchart TD
    subgraph Browser["Frontend — React + Vite"]
        HOME["Home"]
        CAPTURE["Preserve<br/>text or image"]
        REVIEW["Review<br/>confirm extracted details"]
        CHOOSE["Choose<br/>Preserve / Continue / Adapt"]
        LIBRARY["Memories library<br/>search and manage"]
        PLAN["Plan experience"]
    end

    subgraph API["Backend — Express + TypeScript"]
        ROUTER["API router"]
        MEM["Memory routes and controllers"]
        SERVICES["Service layer"]
        AUTH["Development auth middleware"]
        PLANAPI["Plan / Search / Tradition / Upload modules"]
    end

    subgraph AWS["AWS services"]
        BED["Amazon Bedrock<br/>Converse API"]
        S3[("Amazon S3<br/>media objects")]
        SM["AWS Secrets Manager"]
        RDS[("Amazon RDS<br/>PostgreSQL")]
    end

    HOME --> CAPTURE
    CAPTURE --> ROUTER
    ROUTER --> MEM
    MEM --> SERVICES
    SERVICES --> BED
    BED --> SERVICES
    REVIEW --> CHOOSE
    CHOOSE --> PLAN
    LIBRARY --> LIBRARY

    PLANAPI --> AUTH
    PLANAPI --> SERVICES
    SERVICES --> SM
    SM --> RDS
    SERVICES --> S3
    SERVICES --> RDS
```

### Memory extraction flow

```mermaid
sequenceDiagram
    actor U as User
    participant UI as React frontend
    participant API as Express API
    participant B as Amazon Bedrock
    participant V as Zod validator

    U->>UI: Enter memory or select a note image
    UI->>API: POST /memories/extract or /extract-image
    API->>B: Send text or image with extraction prompt
    B-->>API: Structured extraction response
    API->>V: Parse JSON and validate schema
    V-->>API: Validated memory extraction
    API-->>UI: Return extraction marked for review
    UI-->>U: Display editable review experience
    U->>UI: Confirm or correct the details
```

### S3 media upload flow

```mermaid
sequenceDiagram
    actor U as User
    participant UI as Frontend
    participant API as Upload service
    participant S3 as Amazon S3
    participant DB as PostgreSQL

    U->>UI: Select a media file
    UI->>API: Request an upload URL
    API->>API: Validate content type and sanitize filename
    API->>S3: Create pre-signed PUT URL
    S3-->>API: Return short-lived URL
    API->>DB: Store media metadata and object key
    API-->>UI: Return object key and upload URL
    UI->>S3: Upload file directly using the pre-signed URL
    S3-->>UI: Upload response
```

---

## 🧰 AI capabilities and backend modules

| Capability | Implementation | Current behaviour |
|---|---|---|
| `extract_memory` | Amazon Bedrock + extraction prompt | Extracts structured details from text |
| `extract_memory_from_image` | Amazon Bedrock multimodal input | Reads a supported image of a note and extracts details |
| `search_memories` | Memory repository query | Searches a user's saved memory records |
| `answer_from_memories` | Bedrock Converse API + retrieved memories | Produces an answer using retrieved memory context |
| `generate_plan` | Bedrock + Zod plan schema | Generates a structured plan draft marked for review |
| `reconstruct_tradition` | Bedrock extraction pipeline | Converts supplied tradition text into structured details |

AI extraction responses are parsed and validated before being returned. The backend marks extraction results as requiring review; the frontend provides a review step so users can correct the information.

> The current backend search implementation performs case-insensitive text matching over retrieved memory records. It is not a vector-search or embedding-based retrieval system.

---

## ☁️ Amazon integrations

STILL uses AWS services for model inference, media storage, and managed database credentials.

| AWS service | Role in STILL | Implementation |
|---|---|---|
| **Amazon Bedrock** | Text and image memory extraction, memory answers, and plan generation | Bedrock Runtime `Converse` API integration |
| **Amazon S3** | Stores user media objects | S3 client and pre-signed upload/download URL helpers implemented |
| **AWS Secrets Manager** | Supplies PostgreSQL connection credentials | Secret retrieval implemented in the database client |
| **Amazon RDS PostgreSQL** | Stores memories, traditions, plans, tasks, and media metadata | PostgreSQL pool and schema bootstrap implemented |
| **AWS Lambda** | Runs the Express application through a serverless handler | `serverless-http` Lambda handler and esbuild bundle script included |

### Integration status

| Integration | Status |
|---|---|
| Bedrock text extraction | ✅ Implemented in backend |
| Bedrock image extraction | ✅ Implemented in backend |
| Bedrock plan generation | ✅ Backend module implemented |
| PostgreSQL connection through Secrets Manager | ✅ Implemented |
| PostgreSQL schema bootstrap | ✅ Implemented |
| Amazon S3 client | ✅ Implemented |
| S3 pre-signed upload and download URL helpers | ✅ Implemented |
| Upload metadata persistence in PostgreSQL | ✅ Implemented |
| S3 upload HTTP route | 🟡 Route/controller/service exist; router is not yet mounted |
| Frontend text and image extraction integration | ✅ Available when `VITE_USE_MOCK=false` |
| Frontend memory persistence to backend | 🟡 Current review flow uses browser `localStorage` |
| Production authentication | 🔭 Requires a real JWT/OIDC provider |

### Amazon S3 — implemented

S3 media storage is implemented in the backend; it is not a planned feature.

- The backend creates an AWS SDK S3 client.
- `createPresignedUpload()` generates a pre-signed `PUT` URL.
- `createPresignedDownload()` generates a pre-signed `GET` URL.
- Pre-signed URLs expire after **300 seconds**.
- Upload keys are scoped under `users/{userId}/`.
- Filenames are sanitized before being included in object keys.
- Supported content types include JPEG, PNG, WebP, audio formats, and PDF.
- The upload service stores the object key, media type, content type, original filename, user ID, and optional memory ID in PostgreSQL.

The S3 upload route is implemented in its own route module, but is not currently mounted in `backend/src/routes/index.ts`. Therefore, the storage and pre-signing implementation exists, while the HTTP upload endpoint still needs to be registered to become reachable through the main API.

---

## 📡 API

The Express application mounts its active router at `/api/v1`.

### Mounted endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/v1/health` | Returns service status and timestamp |
| `POST` | `/api/v1/memories/extract` | Extracts structured memory details from text |
| `POST` | `/api/v1/memories/extract-image` | Extracts structured memory details from an image |

### Extract a memory from text

```bash
curl -X POST http://localhost:4000/api/v1/memories/extract \
  -H "Content-Type: application/json" \
  -d '{
    "text": "My mother made a special Christmas cake every year. She soaked the fruits beforehand and added orange zest."
  }'
```

The text input must contain at least 10 characters and cannot exceed 12,000 characters.

### Extract a memory from an image

```json
{
  "imageBase64": "<base64-encoded-image>",
  "mediaType": "image/jpeg"
}
```

Supported image types: `image/jpeg`, `image/png`, and `image/webp`.

### Additional backend route modules

The following route modules and controller/service implementations are present in the repository. They are not currently registered in the main router:

| Module | Operations in the route module |
|---|---|
| Plans (`/plans`) | Generate, save, and list plans |
| Search (`/search`) | Search saved memories and answer a question using retrieved memories |
| Traditions (`/traditions`) | Reconstruct, create, list, update, and delete traditions |
| Uploads (`/uploads`) | Generate a pre-signed S3 upload URL and persist media metadata |

Protected route modules currently use a development identity middleware. In production, the middleware returns `AUTH_PROVIDER_NOT_CONFIGURED` until a real authentication provider is integrated.

---

## 🗂️ Project structure

```text
STILL/
├── frontend/
│   ├── src/
│   │   ├── assets/             Images and visual assets
│   │   ├── components/         Shared UI components
│   │   ├── hooks/              Frontend hooks
│   │   ├── pages/              Home, Preserve, Review, Choose, Plan, Memories
│   │   ├── services/           API, extraction, planning and search helpers
│   │   ├── types/              Frontend TypeScript types
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── ai/
│   │   │   ├── parsers/        AI response parsing and validation
│   │   │   ├── prompts/        Bedrock prompts
│   │   │   └── tools/          AI-backed operations
│   │   ├── config/             Environment and AWS clients
│   │   ├── controllers/        HTTP request handlers
│   │   ├── database/           PostgreSQL connection and schema
│   │   ├── middleware/         Authentication middleware
│   │   ├── repositories/       Database access
│   │   ├── routes/             Express route modules
│   │   ├── schemas/            Zod schemas
│   │   ├── services/           Business logic
│   │   ├── storage/            S3 client and pre-signed URL helpers
│   │   ├── types/              Backend TypeScript types
│   │   ├── app.ts              Express application
│   │   ├── lambda.ts           Serverless Lambda handler
│   │   └── server.ts           Local HTTP server
│   ├── scripts/                AWS configuration check
│   ├── tests/                  Unit and integration tests
│   ├── certs/                  PostgreSQL CA bundle
│   ├── .env.example
│   └── package.json
│
├── docs/
│   └── images/
└── README.md
```

---

## 🧪 Tests and development

### Backend scripts

Run from `backend/`:

```bash
npm run dev
npm run build
npm run typecheck
npm test
npm run test:watch
npm run test:coverage
npm run build:lambda
```

| Command | Purpose |
|---|---|
| `npm run dev` | Start the API in watch mode |
| `npm run build` | Compile TypeScript |
| `npm run typecheck` | Run TypeScript checks without emitting files |
| `npm test` | Run the Vitest suite |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run test:coverage` | Run tests with coverage |
| `npm run build:lambda` | Bundle the Lambda handler for Node.js 22 |

### Frontend scripts

Run from `frontend/`:

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type-check and build the frontend |
| `npm run lint` | Run ESLint |
| `npm run preview` | Preview the production build |

---

## 🔐 Privacy and security

Family memories are personal. STILL is designed to keep the user in control:

- **Review before relying on extraction.** AI results are returned as drafts and marked for review.
- **User-scoped media keys.** S3 object keys include the user ID in their prefix.
- **Temporary media access.** S3 pre-signed URLs expire after five minutes.
- **No browser AWS credentials.** AWS operations are performed by the backend using its configured AWS identity.
- **Database credentials via Secrets Manager.** The PostgreSQL client retrieves connection credentials from AWS Secrets Manager.
- **Production authentication is not yet configured.** The current development middleware must be replaced with verified JWT/OIDC authentication before production use.

---

## ⚠️ Honest limitations

- **Frontend memory persistence is local.** The review flow currently saves memories to browser `localStorage`; it is not yet wired to the backend PostgreSQL memory repository.
- **Frontend planning uses mock data.** A Bedrock-backed plan-generation module exists in the backend, but the current frontend plan flow does not call it.
- **Some backend route modules are not mounted.** Plans, search, traditions, and S3 upload routes exist in the codebase but are not registered in the active API router.
- **S3 implementation exists.** The S3 client, pre-signed URL helpers, upload service, and PostgreSQL media metadata persistence are implemented. The upload HTTP route still needs to be mounted.
- **Authentication is development-only.** Protected routes are not ready for production until a real identity provider is integrated.
- **AI output needs human review.** Structured extraction can be incomplete or incorrect; the user should confirm details before treating them as accurate family knowledge.

---

## 🔭 Next steps

Connect the existing backend modules into a complete end-to-end experience: mount the plans, search, traditions, and upload routers; connect the frontend review and planning flows to PostgreSQL-backed APIs; and integrate production authentication. The S3 storage and pre-signed URL implementation is already present and can be exposed through the mounted upload route.

---

<div align="center">

Built with care for the memories and traditions worth keeping.

**STILL — because some things are worth keeping.**

</div>
