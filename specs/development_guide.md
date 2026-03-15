# Development Guide

This guide provides step-by-step instructions for setting up the development environment and running tests for the LTI ATS system.

## 🚀 Setup Instructions

### Prerequisites

Ensure you have the following installed:
- **Node.js** (v16 or higher)
- **npm** (v8 or higher)
- **Docker** and **Docker Compose**
- **Git**

### 1. Clone the Repository

```bash
git clone git@github.com:LIDR-academy/AI4Devs-LTI-extended.git
cd AI4Devs-LTI-extended
```

### 2. Environment Configuration

Create environment files for both backend and frontend:

**Backend Environment** (`backend/.env`):
```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=LTIdbUser
DB_PASSWORD=D1ymf8wyQEGthFR1E9xhCq
DB_NAME=LTIdb

# Application Configuration
PORT=3000
NODE_ENV=development

# Prisma Database URL
DATABASE_URL="postgresql://LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@localhost:5432/LTIdb"
```

**Frontend Environment** (`frontend/.env`):
```env
REACT_APP_API_URL=http://localhost:3000
```

### 3. Database Setup (PostgreSQL with Docker)

Start the PostgreSQL database using Docker Compose:

```bash
# Start PostgreSQL container
docker-compose up -d

# Verify the database is running
docker-compose ps
```

The PostgreSQL database will be available at:
- **Host**: `localhost`
- **Port**: `5432`
- **Database**: `LTIdb`
- **Username**: `LTIdbUser`
- **Password**: `D1ymf8wyQEGthFR1E9xhCq`

### 4. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies (includes multer for CV file uploads)
npm install

# Generate Prisma client
npm run prisma:generate

# Run database migrations
npx prisma migrate deploy

# (Optional) Seed the database with sample data
npx prisma db seed

# Start the development server
npm run dev
```

The backend API will be available at `http://localhost:3010`

> **Note:** The `backend/uploads/` directory stores CVs uploaded by recruiters.
> It is listed in `.gitignore`. In production it must be configured as a persistent volume (see `docker-compose.yml`).

## 📡 API Endpoints

### POST /api/candidates

**Description:** Creates a new candidate in the system.
**Content-Type:** multipart/form-data

**Request body fields:**

| Field | Type | Required | Notes |
|---|---|---|---|
| firstName | string | yes | 2–100 chars, letters only |
| lastName | string | yes | 2–100 chars, letters only |
| email | string | yes | must be unique |
| phone | string | no | Spanish format: (6\|7\|9)XXXXXXXX |
| address | string | no | max 100 chars |
| educations | JSON string | no | max 3 elements |
| workExperiences | JSON string | no | no element limit |
| cv | File | no | PDF or DOCX, max 10 MB |

**Responses:**

| Code | Description |
|---|---|
| 201 | Candidate created successfully |
| 400 | Invalid data or duplicate email |
| 500 | Internal server error |

### 5. Frontend Setup

```bash
# Navigate to frontend directory (from project root)
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend application will be available at `http://localhost:3001`

### 6. Cypress Testing Suite Setup

```bash
# From the frontend directory
cd frontend

# Install Cypress (if not already installed)
npm install

# Open Cypress Test Runner (Interactive)
npm run cypress:open

# Or run tests headlessly
npm run cypress:run
```

## 🧪 Testing

### Backend Testing

```bash
cd backend

# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

### Frontend Testing

```bash
cd frontend

# Run unit tests
npm test

# Run E2E tests with Cypress
npm run cypress:run

# Open Cypress Test Runner
npm run cypress:open
```

