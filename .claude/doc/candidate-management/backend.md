# Backend Implementation Plan: Candidate Management (LTI-BACK-2 through LTI-BACK-6)

## Overview

This plan covers the full DDD-layered backend implementation for the candidate creation feature. All files are listed in the order they must be created, since later files depend on earlier ones.

The project uses:
- TypeScript 4.9.5 with `strict: true` in `tsconfig.json`
- Express 4.19.2 as the HTTP framework
- Prisma 5.13.0 with `@prisma/client` for PostgreSQL access
- Jest 29.7.0 + ts-jest 29.1.2 for testing
- supertest 7.0.0 for HTTP integration tests in controller tests
- multer 2.1.1 (already configured at `src/infrastructure/upload/multerConfig.ts`)

Critical note: `@types/multer` is installed. The type `Express.Multer.File` is available only after importing from `multer` or relying on the global augmentation provided by `@types/multer`. In service files, you must add `/// <reference types="multer" />` at the top OR import the type as `import { File } from 'multer'` — the safest approach in strict mode is to use `Express.Multer.File` and ensure `@types/multer` is a dependency (it already is).

---

## Important Known Issues in the Existing Codebase

1. `src/tests/app.test.ts` expects `response.text` to be `'Hello World!'` but `src/index.ts` currently returns `'Hola LTI!'`. This existing test **already fails** before our changes. Do not break it further, but do not fix it either unless instructed — it is a pre-existing issue.

2. `src/index.ts` exports `prisma` as the default export (`export default prisma`). The domain entities will import from this file as `import prisma from '../index'`. This creates a circular-dependency risk when controller tests import `app` from `index.ts` while Prisma mock must be set up before the module loads. The safest fix is to extract the Prisma singleton into its own file (see infrastructure section below).

3. The `jest.config.js` does **not** set `coverageThreshold`. The task requires 90% coverage, but since `jest.config.js` does not enforce it automatically, tests will pass even below threshold unless `--coverage` flag is used. The plan includes adding coverage configuration.

---

## Files to Create/Modify (in order)

### Step 1 — Extract Prisma Client into Infrastructure (new file)

**File:** `backend/src/infrastructure/prismaClient.ts`

**Why:** The current `src/index.ts` exports both the Express `app` and the Prisma singleton. If domain entities import from `../index`, then loading domain entities in tests will start the Express server (side effect). Extracting Prisma into its own file avoids this and makes mocking clean.

**Content:**
```typescript
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
export default prisma;
```

**Note:** After creating this file, update `src/index.ts` to import prisma from this file instead of creating it inline. The existing `export default prisma` in `index.ts` must also be updated or removed to avoid two Prisma instances.

---

### Step 2 — Modify `src/index.ts`

**File:** `backend/src/index.ts` (MODIFY)

**Changes:**
1. Remove `import { PrismaClient } from '@prisma/client'` and the `const prisma = new PrismaClient()` line.
2. Import prisma from the new infrastructure file: `import prisma from './infrastructure/prismaClient'` and re-export it as default for backward compatibility (if needed) — or simply remove the `export default prisma` line since no existing production code uses it (only index.ts used it before).
3. Add `app.use(express.json())` before routes so JSON bodies are parsed.
4. Import and register candidate routes: `import candidateRoutes from './presentation/routes/candidateRoutes'` and `app.use('/api/candidates', candidateRoutes)`.
5. Keep the existing root `GET /` handler and error middleware unchanged.

**Resulting file structure:**
```typescript
import { Request, Response, NextFunction } from 'express';
import express from 'express';
import dotenv from 'dotenv';
import candidateRoutes from './presentation/routes/candidateRoutes';

dotenv.config();

export const app = express();

const port = 3010;

app.use(express.json());

app.get('/', (req, res) => {
  res.send('Hola LTI!');
});

app.use('/api/candidates', candidateRoutes);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error(err.stack);
  res.type('text/plain');
  res.status(500).send('Something broke!');
});

app.listen(port, () => {
  console.log(`Server is running at http://localhost:${port}`);
});
```

**Note:** The Prisma import and `export default prisma` are fully removed from index.ts. The prisma singleton lives only in `infrastructure/prismaClient.ts`.

---

### Step 3 — Domain Entity: `src/domain/candidate.ts` (NEW FILE)

**File:** `backend/src/domain/candidate.ts`

**Key design decisions:**
- The constructor accepts individual named parameters (not a data object) matching the task spec exactly: `firstName, lastName, email, phone?, address?`
- Validations throw `Error` with a message that starts with `'Validation'` so that the controller can detect them by checking `error.message.startsWith('Validation')`
- The `save()` method accepts optional `educations` and `workExperiences` arrays typed as `any[]` per task spec
- The `save()` method uses Prisma nested `create` to insert all related records atomically
- The static `findOne(id)` returns the Prisma result directly (typed as the Prisma result type), not a `Candidate` instance, since the service needs the `id` and relations
- Import prisma from `'../infrastructure/prismaClient'` (NOT from `'../index'`)

**Validation rules for `firstName` and `lastName`:**
- Required (not empty after trim)
- Length: 2–100 characters
- Characters: letters only including accented chars (á é í ó ú ü ñ Á É Í Ó Ú Ü Ñ) — use regex `/^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ\s'-]+$/` with length check separately. Note: the task says "letters only" but names can include hyphens and apostrophes (e.g., O'Brien, Jean-Pierre). The task spec says "letters only (including accented chars and ñ)" so use `/^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]+$/` (no spaces/hyphens) strictly as specified.
- Throw message format: `'Validation error: firstName must be 2-100 characters and contain only letters'`

**Validation rules for `email`:**
- Required
- Use a standard email regex; the simplest reliable pattern is `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`
- Throw message format: `'Validation error: invalid email format'`

**Validation rules for `phone`:**
- Optional — skip validation if undefined/empty
- Pattern: `/^[679]\d{8}$/` (Spanish mobile numbers starting with 6, 7, or 9, total 9 digits)
- Throw message format: `'Validation error: invalid phone number format'`

**Validation rules for `address`:**
- Optional — skip if undefined/empty
- Max 100 chars
- Throw message format: `'Validation error: address must not exceed 100 characters'`

**`save()` method:**
- Takes `educations?: any[], workExperiences?: any[]`
- Uses `prisma.candidate.create({ data: { firstName, lastName, email, phone, address, educations: { create: educations }, workExperiences: { create: workExperiences } } })`
- Only include `educations: { create: [...] }` if `educations` array has items (avoid passing empty `create: []` which could cause Prisma type errors)
- Returns the Prisma result (includes `id`)

**`findOne(id)` static method:**
- `static async findOne(id: number)`
- Uses `prisma.candidate.findUnique({ where: { id }, include: { educations: true, workExperiences: true, resumes: true } })`
- Returns `null` if not found (Prisma returns `null` for `findUnique` when not found)

**Content skeleton:**
```typescript
import prisma from '../infrastructure/prismaClient';

export class Candidate {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;

  constructor(
    firstName: string,
    lastName: string,
    email: string,
    phone?: string,
    address?: string
  ) {
    // validate firstName
    // validate lastName
    // validate email
    // validate phone (if provided)
    // validate address (if provided)
    this.firstName = firstName;
    this.lastName = lastName;
    this.email = email;
    this.phone = phone;
    this.address = address;
  }

  async save(educations?: any[], workExperiences?: any[]) {
    const data: any = {
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      phone: this.phone,
      address: this.address,
    };
    if (educations && educations.length > 0) {
      data.educations = { create: educations };
    }
    if (workExperiences && workExperiences.length > 0) {
      data.workExperiences = { create: workExperiences };
    }
    return await prisma.candidate.create({ data });
  }

  static async findOne(id: number) {
    return await prisma.candidate.findUnique({
      where: { id },
      include: {
        educations: true,
        workExperiences: true,
        resumes: true,
      },
    });
  }
}
```

---

### Step 4 — Domain Entity: `src/domain/education.ts` (NEW FILE)

**File:** `backend/src/domain/education.ts`

**Constructor parameters:** `institution: string, title: string, startDate: Date, endDate?: Date, candidateId?: number`

**Validations:**
- `institution`: required, max 100 chars → throw `'Validation error: institution must not exceed 100 characters'`
- `title`: required, max 250 chars → throw `'Validation error: title must not exceed 250 characters'`
- `startDate`: required, must be a valid Date (not `Invalid Date`) → throw `'Validation error: startDate is required and must be a valid date'`

**`save()` method:**
- Uses `prisma.education.create({ data: { institution, title, startDate, endDate, candidateId } })`
- `candidateId` must not be undefined when `save()` is called. Since candidateId is optional in the constructor (it may be set later when saving nested via Candidate), you need to guard: if `!this.candidateId` throw an error, OR accept that nested saves via Candidate do not call `education.save()` directly.
- Per the task, `education.save()` is a standalone method. The service calls it only when saving a resume; educations are saved nested inside `candidate.save()`. So `candidateId` will be defined when calling `education.save()` directly.

**Content skeleton:**
```typescript
import prisma from '../infrastructure/prismaClient';

export class Education {
  institution: string;
  title: string;
  startDate: Date;
  endDate?: Date;
  candidateId?: number;

  constructor(
    institution: string,
    title: string,
    startDate: Date,
    endDate?: Date,
    candidateId?: number
  ) {
    // validations
    this.institution = institution;
    this.title = title;
    this.startDate = startDate;
    this.endDate = endDate;
    this.candidateId = candidateId;
  }

  async save() {
    return await prisma.education.create({
      data: {
        institution: this.institution,
        title: this.title,
        startDate: this.startDate,
        endDate: this.endDate,
        candidateId: this.candidateId as number,
      },
    });
  }
}
```

---

### Step 5 — Domain Entity: `src/domain/workExperience.ts` (NEW FILE)

**File:** `backend/src/domain/workExperience.ts`

**Constructor parameters:** `company: string, position: string, description?: string, startDate: Date, endDate?: Date, candidateId?: number`

**Validations:**
- `company`: required, max 100 chars → throw `'Validation error: company must not exceed 100 characters'`
- `position`: required, max 100 chars → throw `'Validation error: position must not exceed 100 characters'`
- `description`: optional, if provided max 200 chars → throw `'Validation error: description must not exceed 200 characters'`
- `startDate`: required, valid Date

**`save()` method:**
- Uses `prisma.workExperience.create({ data: { company, position, description, startDate, endDate, candidateId } })`

---

### Step 6 — Domain Entity: `src/domain/resume.ts` (NEW FILE)

**File:** `backend/src/domain/resume.ts`

**Constructor parameters:** `filePath: string, fileType: string, candidateId: number`

**Validations:**
- `filePath`: required, max 500 chars → throw `'Validation error: filePath must not exceed 500 characters'`
- `fileType`: required, max 50 chars → throw `'Validation error: fileType must not exceed 50 characters'`
- `candidateId`: required number

**`save()` method:**
- Uses `prisma.resume.create({ data: { filePath, fileType, candidateId } })`
- Note: The Prisma schema has `uploadDate DateTime @default(now())` so no need to pass uploadDate

---

### Step 7 — Application Validator: `src/application/validators/candidateValidator.ts` (NEW FILE)

**File:** `backend/src/application/validators/candidateValidator.ts`

**Note:** The directory `src/application/validators/` needs to be created.

**Exported interfaces:**
```typescript
export interface EducationInput {
  institution: string;
  title: string;
  startDate: string;
  endDate?: string;
}

export interface WorkExperienceInput {
  company: string;
  position: string;
  description?: string;
  startDate: string;
  endDate?: string;
}

export interface CandidateInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  educations?: EducationInput[];
  workExperiences?: WorkExperienceInput[];
}
```

**`validateCandidateData(data: CandidateInput): void` function:**

All thrown errors must have a message starting with `'Validation'` so the controller's `error.message.startsWith('Validation')` check works.

Validation rules (strictly as specified in the task):

1. `firstName`: required, 2–100 chars, letters only (accented included). Regex: `/^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]{2,100}$/`
2. `lastName`: same as firstName
3. `email`: required, valid RFC 5322 format. Use the same email regex as in the Candidate entity or a robust one. Suggested: `/^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/`
4. `phone`: optional, if provided must match `/^[679]\d{8}$/`
5. `address`: optional, if provided max 100 chars
6. `educations`: optional array, maximum 3 elements. For each:
   - `institution`: required, max 100 chars
   - `title`: required, max 250 chars
   - `startDate`: required, valid ISO 8601 date (parse with `new Date()` and check `isNaN()`)
   - `endDate`: optional, if provided must be valid date AND must be after `startDate`
7. `workExperiences`: optional array, no element limit. For each:
   - `company`: required, max 100 chars
   - `position`: required, max 100 chars
   - `description`: optional, max 200 chars
   - `startDate`: required, valid ISO 8601 date
   - `endDate`: optional, if provided must be after `startDate`

**Important note on `endDate` validation:** The task says endDate must be "after startDate". Use `>` (strictly after). The error message should indicate the field name and index for clarity.

**Error message prefix convention:** All errors thrown by `validateCandidateData` must start with `'Validation error:'` for consistency and to match the controller's detection logic `error.message.startsWith('Validation')`.

---

### Step 8 — Application Service: `src/application/services/candidateService.ts` (NEW FILE)

**File:** `backend/src/application/services/candidateService.ts`

**Note:** The directory `src/application/services/` needs to be created.

**Exported types:**
```typescript
export interface AddCandidateResult {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  educations: object[];
  workExperiences: object[];
  resumes?: object[];
}
```

**`addCandidate` function:**

```typescript
export async function addCandidate(
  data: CandidateInput,
  cvFile?: Express.Multer.File
): Promise<AddCandidateResult>
```

Flow:
1. Call `validateCandidateData(data)` — throws `Error` with message starting with `'Validation'` if invalid. Let it propagate.
2. Convert `data.educations` (string dates) to objects with `Date` instances for Prisma. The educations passed to `candidate.save()` should match Prisma's expected shape: `{ institution, title, startDate: Date, endDate?: Date }`.
3. Convert `data.workExperiences` similarly.
4. Create `new Candidate(data.firstName, data.lastName, data.email, data.phone, data.address)`. This may also throw if validation in the entity catches something the validator missed (defensive programming).
5. Call `candidate.save(educationsForPrisma, workExperiencesForPrisma)`. This returns the Prisma create result.
6. If `cvFile` provided:
   a. Create `new Resume(cvFile.path, cvFile.mimetype, savedCandidate.id)`
   b. Call `resume.save()`
7. Fetch the full candidate with relations using `Candidate.findOne(savedCandidate.id)` and return it.
8. Wrap the entire operation in try/catch:
   - If the Prisma error has `code === 'P2002'`, rethrow as `new Error('Email already exists')`
   - Re-throw all other errors as-is

**Important note about file type validation for CV:**
The task test case "invalid file type: throws error if CV MIME is not PDF or DOCX" implies the service should validate `cvFile.mimetype`. However, multer's `fileFilter` in `multerConfig.ts` already rejects invalid types before the request reaches the controller. If multer rejects the file, the error is passed to Express error middleware and the request never reaches the service.

To make the test "throws error if CV MIME is not PDF or DOCX" testable at the service level (where the mock bypasses multer), add a MIME type check inside `addCandidate`:
```typescript
const ALLOWED_MIME_TYPES = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
if (cvFile && !ALLOWED_MIME_TYPES.includes(cvFile.mimetype)) {
  throw new Error('Validation error: only PDF and DOCX files are allowed');
}
```

**Return value:** Return the result of `Candidate.findOne(savedCandidate.id)` cast as `AddCandidateResult`. Since `findOne` can return `null` theoretically, use non-null assertion or throw if null.

---

### Step 9 — Presentation Controller: `src/presentation/controllers/candidateController.ts` (NEW FILE)

**File:** `backend/src/presentation/controllers/candidateController.ts`

**Note:** The directory `src/presentation/controllers/` needs to be created.

**Content (as specified in the task):**
```typescript
import { Request, Response } from 'express';
import { addCandidate } from '../../application/services/candidateService';

export async function createCandidate(req: Request, res: Response): Promise<void> {
  try {
    const data = {
      ...req.body,
      educations: req.body.educations ? JSON.parse(req.body.educations) : [],
      workExperiences: req.body.workExperiences ? JSON.parse(req.body.workExperiences) : []
    };
    const candidate = await addCandidate(data, req.file);
    res.status(201).json(candidate);
  } catch (error: any) {
    if (error.message === 'Email already exists' || error.message.startsWith('Validation')) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
```

**Important note on JSON parsing:** The controller uses `JSON.parse(req.body.educations)`. This is because when the request is multipart/form-data (for file upload), form fields are strings. When the request is `application/json`, `req.body.educations` would already be an array. The `JSON.parse` on an already-parsed array would fail. The controller as written only safely handles the multipart case. For the controller tests using `application/json`, pass `educations` as an already-parsed array and do NOT stringify it in the test — OR in the test, send the request as multipart. Since the task specifies this exact controller content, implement it as-is without modification. The controller tests using supertest with JSON bodies should send `educations` as a regular array (not stringified), which means `JSON.parse(req.body.educations)` will be called on an array, causing JSON.parse to throw because `JSON.parse([...])` converts the array to string first via toString, which may not be valid JSON. This is a subtle bug in the provided controller. To handle both cases, the implementation should check if `educations` is already an array before parsing:

```typescript
educations: Array.isArray(req.body.educations)
  ? req.body.educations
  : (req.body.educations ? JSON.parse(req.body.educations) : []),
workExperiences: Array.isArray(req.body.workExperiences)
  ? req.body.workExperiences
  : (req.body.workExperiences ? JSON.parse(req.body.workExperiences) : []),
```

Use this safer version instead of the literal task spec to prevent test failures.

---

### Step 10 — Presentation Routes: `src/presentation/routes/candidateRoutes.ts` (NEW FILE)

**File:** `backend/src/presentation/routes/candidateRoutes.ts`

**Note:** The directory `src/presentation/routes/` needs to be created.

**Content:**
```typescript
import { Router } from 'express';
import { uploadCV } from '../../infrastructure/upload/multerConfig';
import { createCandidate } from '../controllers/candidateController';

const router = Router();
router.post('/', uploadCV.single('cv'), createCandidate);
export default router;
```

---

### Step 11 — Unit Tests: `src/tests/candidateService.test.ts` (NEW FILE)

**File:** `backend/src/tests/candidateService.test.ts`

**Mocking strategy:**

The PrismaClient must be mocked BEFORE any module that uses it loads. Since domain entities import from `'../infrastructure/prismaClient'`, mock that module:

```typescript
jest.mock('../infrastructure/prismaClient', () => ({
  __esModule: true,
  default: {
    candidate: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
    education: {
      create: jest.fn(),
    },
    workExperience: {
      create: jest.fn(),
    },
    resume: {
      create: jest.fn(),
    },
  },
}));
```

Note: The task shows mocking `@prisma/client` directly. However, since domain entities import the singleton from `infrastructure/prismaClient.ts`, you must mock the module path `'../infrastructure/prismaClient'` (relative path from the test file in `src/tests/`). The relative path from `src/tests/` to `src/infrastructure/prismaClient` is `'../infrastructure/prismaClient'`.

**Accessing the mock:**
```typescript
import prisma from '../infrastructure/prismaClient';
const mockPrisma = prisma as jest.Mocked<typeof prisma>;
```

Or cast each mock function individually:
```typescript
(prisma.candidate.create as jest.Mock).mockResolvedValue({ ... });
```

**Test cases with AAA pattern:**

1. **Happy path** — creates candidate with valid data, returns object with `id`:
   ```
   // Arrange: mock candidate.create to return { id: 1, firstName: 'John', ... }
   //          mock candidate.findUnique to return the full candidate with relations
   // Act: call addCandidate with valid CandidateInput
   // Assert: result has id property, candidate.create was called once
   ```

2. **Duplicate email** — P2002 Prisma error becomes 'Email already exists':
   ```
   // Arrange: mock candidate.create to throw { code: 'P2002' }
   // Act: call addCandidate with valid data
   // Assert: throws Error with message 'Email already exists'
   ```
   Note: Prisma error objects have a `code` property. Create the mock error as:
   ```typescript
   const prismaError = Object.assign(new Error('Unique constraint'), { code: 'P2002' });
   ```

3. **Short firstName** — validator rejects < 2 chars:
   ```
   // Arrange: data with firstName: 'J'
   // Act: call addCandidate
   // Assert: throws error with message starting with 'Validation'
   ```

4. **Invalid email** — validator rejects bad email:
   ```
   // Arrange: data with email: 'not-an-email'
   // Act: call addCandidate
   // Assert: throws error with message starting with 'Validation'
   ```

5. **More than 3 educations** — validator rejects:
   ```
   // Arrange: data with educations array of 4 items
   // Act: call addCandidate
   // Assert: throws error with message starting with 'Validation'
   ```

6. **CV saved** — Resume record created when cvFile provided:
   ```
   // Arrange: mock candidate.create and findUnique to resolve
   //          mock resume.create to resolve
   //          create a fake Express.Multer.File object: { path: 'uploads/cv-123.pdf', mimetype: 'application/pdf' }
   // Act: call addCandidate with valid data and cvFile
   // Assert: resume.create was called once with correct data
   ```

7. **Invalid file type** — throws for non-PDF/DOCX MIME:
   ```
   // Arrange: fake cvFile with mimetype: 'image/jpeg'
   // Act: call addCandidate with valid data and this file
   // Assert: throws error with message starting with 'Validation'
   ```

**Test organization:**
```typescript
describe('CandidateService - addCandidate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('should_return_candidate_when_valid_data_provided', () => {
    it('should return created candidate with id', async () => { ... });
  });

  describe('should_throw_email_exists_when_P2002_error', () => {
    it('should throw Error with message Email already exists', async () => { ... });
  });
  // ... etc
});
```

---

### Step 12 — Unit Tests: `src/tests/candidateController.test.ts` (NEW FILE)

**File:** `backend/src/tests/candidateController.test.ts`

**Mocking strategy:**

Mock the candidateService module so controller tests never touch the service or database:

```typescript
jest.mock('../application/services/candidateService');
import { addCandidate } from '../application/services/candidateService';
const mockAddCandidate = addCandidate as jest.Mock;
```

Import the `app` from `../index` for supertest. Important: the index.ts imports candidate routes which imports the controller which imports the service — but the service is mocked, so no Prisma connections are made.

However, `src/index.ts` calls `app.listen()` when loaded. This means every test file that imports `app` will start a server. Jest runs files in separate workers so this is generally fine, but the listen call may cause issues with port conflicts in some environments. A common pattern is to not call `listen()` inside `index.ts` but rather in a separate `server.ts` entry point. Since we cannot change the architecture significantly, rely on the fact that `supertest` does not need the server to be listening (it attaches directly to the Express app). The `app.listen()` call does nothing harmful; the port just binds and unbinds.

**Test cases:**

1. **201 created** — POST /api/candidates with valid body:
   ```typescript
   it('should respond 201 with candidate data', async () => {
     // Arrange
     mockAddCandidate.mockResolvedValue({ id: 1, firstName: 'John', lastName: 'Doe', email: 'john@example.com', educations: [], workExperiences: [] });

     // Act
     const response = await request(app)
       .post('/api/candidates')
       .send({ firstName: 'John', lastName: 'Doe', email: 'john@example.com' });

     // Assert
     expect(response.status).toBe(201);
     expect(response.body).toHaveProperty('id', 1);
   });
   ```

2. **400 invalid email** — service throws 'Validation error: invalid email format':
   ```typescript
   // Arrange: mockAddCandidate.mockRejectedValue(new Error('Validation error: invalid email format'))
   // Assert: response.status === 400, response.body.error contains the message
   ```

3. **400 no firstName** — service throws 'Validation error: firstName is required':
   ```typescript
   // Arrange: mockAddCandidate.mockRejectedValue(new Error('Validation error: firstName is required'))
   // Assert: response.status === 400
   ```

4. **500 internal error** — service throws unhandled error:
   ```typescript
   // Arrange: mockAddCandidate.mockRejectedValue(new Error('Database connection lost'))
   // Assert: response.status === 500, response.body.error === 'Internal server error'
   ```

**Test organization:**
```typescript
import request from 'supertest';
import { app } from '../index';
import { addCandidate } from '../application/services/candidateService';

jest.mock('../application/services/candidateService');

describe('CandidateController - POST /api/candidates', () => {
  const mockAddCandidate = addCandidate as jest.Mock;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // test cases here
});
```

---

### Step 13 — Update `jest.config.js` for coverage threshold

**File:** `backend/jest.config.js` (MODIFY)

Add `coverageThreshold` to enforce the 90% requirement from the task spec:

```javascript
module.exports = {
  roots: ['<rootDir>/src'],
  transform: {
    '^.+\\.tsx?$': 'ts-jest',
  },
  testRegex: '(/tests/.*|(\\.|/)(test|spec))\\.tsx?$',
  moduleFileExtensions: ['ts', 'tsx', 'js', 'jsx', 'json', 'node'],
  collectCoverageFrom: [
    'src/**/*.ts',
    '!src/tests/**',
    '!src/index.ts',
  ],
  coverageThreshold: {
    global: {
      branches: 90,
      functions: 90,
      lines: 90,
      statements: 90,
    },
  },
};
```

---

## Directory Structure After Implementation

```
backend/src/
├── domain/
│   ├── candidate.ts          (NEW)
│   ├── education.ts          (NEW)
│   ├── workExperience.ts     (NEW)
│   └── resume.ts             (NEW)
├── application/
│   ├── validators/
│   │   └── candidateValidator.ts   (NEW)
│   └── services/
│       └── candidateService.ts     (NEW)
├── presentation/
│   ├── controllers/
│   │   └── candidateController.ts  (NEW)
│   └── routes/
│       └── candidateRoutes.ts      (NEW)
├── infrastructure/
│   ├── prismaClient.ts        (NEW — extracted from index.ts)
│   └── upload/
│       └── multerConfig.ts    (EXISTING, unchanged)
├── tests/
│   ├── app.test.ts            (EXISTING, unchanged — pre-existing failure)
│   ├── app.test.js            (EXISTING, unchanged)
│   ├── candidateService.test.ts     (NEW)
│   └── candidateController.test.ts  (NEW)
└── index.ts                   (MODIFIED)
```

---

## TypeScript Compilation Notes

The project uses TypeScript 4.9.5 with `strict: true`. Key strict mode implications:

1. **`any` type usage:** The task spec uses `any[]` for `save(educations?: any[], workExperiences?: any[])`. This is intentional for flexibility. TypeScript strict mode will not reject `any[]`, but ESLint may warn. Accept the warnings.

2. **`Express.Multer.File`:** Available from `@types/multer` which is already installed. In service file, no explicit import needed because `@types/multer` augments the global `Express` namespace. However, in strict mode, you may need to add `/// <reference types="multer" />` at the top of `candidateService.ts` if TypeScript cannot find the type.

3. **Prisma return types:** `prisma.candidate.create()` returns a Prisma-typed object, not a `Candidate` class instance. The return type from `save()` will be `Prisma.CandidateGetPayload<...>` or a union. Cast using `as any` where needed or define a return type interface that matches the Prisma result shape.

4. **Non-null assertion in `findOne`:** `Candidate.findOne()` may return `null`. In the service, after calling `findOne(savedCandidate.id)`, use `!` assertion since we just created the candidate (it must exist): `return result!;`

5. **`error: any` in catch blocks:** TypeScript 4 allows `catch (error: any)` which is used in the controller. This is valid.

---

## Existing Test Conflict

The file `src/tests/app.test.ts` (and `app.test.js`) expects `GET /` to return `'Hello World!'` but `index.ts` returns `'Hola LTI!'`. This test was already failing before our changes. Do not fix or remove it. When running `npm test`, this test will continue to fail. The new tests (candidateService.test.ts and candidateController.test.ts) should all pass.

If the CI requirement is that ALL tests pass, then the `app.test.ts` must also be fixed by either:
- Changing `index.ts` `GET /` response to `'Hello World!'` (breaks the current behavior)
- OR updating `app.test.ts` to expect `'Hola LTI!'`

This decision is left to the implementer based on project requirements.

---

## Execution Order

The implementer must create/modify files in this exact order to avoid import resolution errors during development:

1. `src/infrastructure/prismaClient.ts` (extracted singleton)
2. `src/index.ts` (remove prisma, add routes)
3. `src/domain/candidate.ts`
4. `src/domain/education.ts`
5. `src/domain/workExperience.ts`
6. `src/domain/resume.ts`
7. `src/application/validators/candidateValidator.ts`
8. `src/application/services/candidateService.ts`
9. `src/presentation/controllers/candidateController.ts`
10. `src/presentation/routes/candidateRoutes.ts`
11. `src/tests/candidateService.test.ts`
12. `src/tests/candidateController.test.ts`
13. `jest.config.js` (add coverage config)

After all files are created:
- Run `npx tsc --noEmit` from the `backend/` directory
- Fix any TypeScript errors
- Run `npm test` and fix any test failures
