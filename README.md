# ResumePilot

**AI-powered resume analysis and interview preparation platform**

I built ResumePilot to help students and job seekers prepare for a specific job role. It analyses a resume against a job description, identifies skill gaps, generates interview questions and a preparation roadmap, and creates a tailored resume that can be downloaded as a PDF. The idea is to bring resume improvement and interview preparation together in one place.

## Features

- **Resume analysis:** Upload a PDF resume, enter a job description and optionally add a self-description to provide more context.
- **Match score:** Get an AI-estimated compatibility score between the resume and the job description on a scale of 0 to 100.
- **Interview preparation:** Generate role-specific technical and behavioural questions, along with the interviewer's intention and suggested answers.
- **Skill gap analysis:** Identify missing or weaker skills and their priority (low, medium or high).
- **Preparation roadmap:** Get a day-by-day plan with learning topics and practical tasks.
- **Tailored resume generation:** Download a professional, single-page A4 PDF using information from the original resume and self-description. The AI is instructed to prioritise relevant, factual content.
- **Report history:** Reopen previously generated reports without running the analysis again, and delete reports that are no longer needed.
- **User authentication:** Register, log in and log out. Each user can access and manage their own reports.
- **Responsive UI:** A clean Graphite Teal interface with expandable question cards, tab-based navigation and loading/error states.

## How it works

1. The user registers or logs in.
2. The user uploads a resume (PDF), enters the target job description and optionally provides a self-description.
3. The backend validates the inputs and extracts text from the PDF using `pdf-parse`.
4. The extracted resume text and descriptions are sent to the Groq API. The AI generates a structured interview report, which is validated using Zod.
5. The report is saved in MongoDB with the user's ID and displayed in the React frontend.
6. When the user requests a tailored resume, the backend uses the saved inputs to generate job-specific content. PDFKit formats it into a one-page PDF and returns it for download.

```mermaid
flowchart LR
    A[React Frontend] <-->|REST API| B[Express Backend]
    B <-->|Reports and users| C[(MongoDB)]
    B <-->|Structured AI response| D[Groq API]
    B --> E[PDFKit]
    E -->|Tailored resume PDF| A
```

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React.js, React Router, SCSS, Axios, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB, Mongoose |
| AI | Groq SDK, `openai/gpt-oss-120b`, prompt engineering, structured JSON output |
| Validation | Zod |
| Authentication | JWT, HTTP-only cookies, bcryptjs |
| PDF processing | Multer, pdf-parse, PDFKit |
| API protection | express-rate-limit, cookie-parser, CORS |

I used React Context and custom hooks on the frontend, and separated routes, controllers, middleware, validators and services on the backend to keep the code manageable.

## Project Structure

```text
resume-pilot/
├── backend/
│   ├── src/
│   │   ├── config/          # Database connection
│   │   ├── controllers/     # Authentication and report logic
│   │   ├── middlewares/     # Auth, file validation, errors, rate limiting
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # REST API endpoints
│   │   ├── services/        # AI integration and PDF generation
│   │   ├── validators/      # Zod input validation
│   │   └── app.js
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── config/          # Axios configuration
│   │   ├── features/
│   │   │   ├── auth/        # Login, registration and protected routes
│   │   │   └── interview/   # Upload, report history and interview page
│   │   ├── styles/
│   │   ├── app.route.jsx
│   │   └── style.scss
│   ├── .env.example
│   └── package.json
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 24 (recommended) and npm
- Git
- MongoDB connection (MongoDB Atlas or a local MongoDB instance)
- Groq API key

### 1. Clone the repository

```bash
git clone https://github.com/Mukarram0/resume-pilot.git
cd resume-pilot
```

### 2. Set up the backend

```bash
cd backend
npm ci
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

```dotenv
PORT=3000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
TRUST_PROXY_HOPS=0
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_random_secret
GROQ_API_KEY=your_groq_api_key
```

Replace the placeholder values with your own configuration. You can generate a secure random JWT secret locally with:

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

Never commit your actual `.env` files or credentials to GitHub.

Start the backend:

```bash
npm run dev
```

The backend runs at `http://localhost:3000` with the configuration above.

### 3. Set up the frontend

Open another terminal from the project root.

```bash
cd frontend
npm ci
```

For a custom development backend URL, create a frontend `.env` file with the following variable (the application defaults to this URL):

```dotenv
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser. Keep both development servers running.

## API Endpoints

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Log in and set the authentication cookie |
| POST | `/api/auth/logout` | Revoke the current token and clear the cookie |
| GET | `/api/auth/get-me` | Get the authenticated user's details |

### Interview Reports and Resume Generation

All these endpoints require authentication.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/interview/` | Generate and save an interview report |
| GET | `/api/interview/` | Get the current user's report history |
| GET | `/api/interview/report/:interviewId` | Get a specific report |
| POST | `/api/interview/resume/pdf/:interviewId` | Generate and download a tailored resume PDF |
| DELETE | `/api/interview/report/:interviewId` | Delete a report owned by the current user |

Report generation expects multipart form data with the fields `resume` (PDF file), `jobDescription` (required) and `selfDescription` (optional).

For API testing outside the browser, state-changing requests must include an `Origin` header matching the configured `CLIENT_URL`. Protected endpoints also require the authentication cookie.

## Authentication and API Protection

- Passwords are hashed using bcryptjs before storage.
- JWTs are stored in HTTP-only cookies with a one-day expiry. The cookie uses the Secure flag in production and SameSite=Lax.
- On logout, the token is invalidated through a blacklist in MongoDB, with hashed token entries configured to expire after 24 hours.
- Report queries check the authenticated user's ID along with the report ID, so users cannot view, download or delete another user's report.
- Input validation, PDF file checks, origin validation and centralised error handling are used on the backend.
- Login and registration share a limit of **20 requests per IP address per 15 minutes**.
- Interview and resume generation share a limit of **6 requests per authenticated user per 10 minutes**.

The rate limits help reduce repeated requests and unnecessary AI usage. They use in-memory counters and reset when the server restarts.

## Production Build and Deployment

The project is configured to serve the React production build directly from Express. This keeps the frontend and backend under the same domain and simplifies cookie-based authentication.

To build and start the application in production mode, use the following commands from the project root (the required production environment variables must be set):

```bash
npm ci --prefix backend
npm ci --prefix frontend --include=dev
npm run build --prefix frontend
npm start --prefix backend
```

For deployment on a Node.js hosting service such as Render:

| Setting | Value |
| --- | --- |
| Root directory | Repository root |
| Build command | `npm ci --prefix backend && npm ci --prefix frontend --include=dev && npm run build --prefix frontend` |
| Start command | `npm start --prefix backend` |
| Environment | `NODE_ENV=production` |
| Frontend origin | Set `CLIENT_URL` to the deployed application's HTTPS URL |
| Database and secrets | Set `MONGO_URI`, `JWT_SECRET` and `GROQ_API_KEY` in the hosting dashboard |
| Reverse proxy | Set `TRUST_PROXY_HOPS` to match the hosting platform's trusted proxy setup |

The frontend uses same-origin API requests in production. The server uses the host's `PORT` (or 3000 locally).

To check the frontend source and create a build during development:

```bash
cd frontend
npm run lint
npm run build
```

## Limitations and Responsible Use

- Only text-based PDF resumes are supported for analysis. Files must not exceed 3 MB, 10 pages or 20,000 extracted text characters. Image-only scans may not contain extractable text.
- Job descriptions are limited to 12,000 characters and self-descriptions to 6,000 characters.
- The match score is an AI estimate, not an official ATS score or guarantee of selection.
- AI-generated questions, answers and resumes should be reviewed for factual accuracy. The prompts instruct the model not to invent candidate experience or achievements, but incorrect suggestions are still possible.
- The PDF generator uses a compact layout and may shorten lower-priority content to fit a single page. If the content cannot fit, it returns an error rather than generating multiple pages.
- Resume text and descriptions are sent to the AI provider and saved with the interview report in MongoDB. Uploaded PDF files are processed in memory; the original files are not stored by the application. Users can delete their saved reports from their history.
- AI generation is subject to the provider's usage limits.

## Author

**Mukarram Hussain**  
MCA Student, Aligarh Muslim University

[GitHub – Mukarram0](https://github.com/Mukarram0)
