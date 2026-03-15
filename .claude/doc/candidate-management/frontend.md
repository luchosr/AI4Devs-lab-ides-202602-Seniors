# Frontend Implementation Plan: Candidate Management (LTI-FRONT-1 through LTI-FRONT-3)

## Overview

This plan covers the full frontend implementation for the candidate creation feature. It requires three new/modified files, plus npm package installation and TypeScript verification.

The project uses:
- React 18.3.1 with TypeScript 4.9.5 (`strict: true`)
- Create React App 5.0.1 (react-scripts) as build tooling
- Currently missing packages that MUST be installed first: `react-router-dom`, `react-bootstrap`, `axios`, `bootstrap`
- The current `frontend/src/App.tsx` is a minimal CRA default app with no routing

---

## Critical Pre-condition: Install Missing Packages

Before writing any code, run this command from `frontend/`:

```bash
npm install react-router-dom react-bootstrap bootstrap axios
npm install --save-dev @types/react-router-dom
```

Notes on packages:
- `react-router-dom` v6 is expected (the task uses `BrowserRouter`, `Routes`, `Route`, `useNavigate` — all v6 APIs)
- `react-bootstrap` requires `bootstrap` as a peer dependency for CSS
- `axios` is used in the service layer
- `@types/react-router-dom` is needed for TypeScript (react-bootstrap and axios ship their own types)
- Do NOT install `@types/bootstrap` — it is not needed when using react-bootstrap

---

## Files to Create/Modify (in order)

### Step 1 — Service: `frontend/src/services/candidateService.js` (NEW FILE)

**File:** `frontend/src/services/candidateService.js`

This is a plain JavaScript file (not TypeScript) as specified by the task. The service must NOT have a try/catch block — errors must propagate to the calling component so it can display them.

**Content:**
```javascript
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

/**
 * Creates a new candidate in the system.
 * @param {FormData} formData - FormData with candidate fields and CV file
 * @returns {Promise<Object>} Created candidate with its id
 */
export async function addCandidate(formData) {
  const response = await axios.post(`${API_BASE_URL}/api/candidates`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
}
```

**Key design decisions:**
- Uses `REACT_APP_API_URL` env var with fallback to `http://localhost:3010` (matches backend port)
- `Content-Type: multipart/form-data` is required for file uploads — axios will set the boundary automatically when it detects a FormData object, but the explicit header is fine
- No try/catch — the component is responsible for error handling
- The caller must build FormData like:
  ```javascript
  const formData = new FormData();
  formData.append('firstName', firstName);
  formData.append('lastName', lastName);
  formData.append('email', email);
  formData.append('phone', phone);         // optional
  formData.append('address', address);     // optional
  formData.append('educations', JSON.stringify(educations));         // array → JSON string
  formData.append('workExperiences', JSON.stringify(workExperiences)); // array → JSON string
  formData.append('cv', cvFile);           // File object from input
  ```

---

### Step 2 — Component: `frontend/src/components/AddCandidateForm/AddCandidateForm.tsx` (NEW FILE)

**File:** `frontend/src/components/AddCandidateForm/AddCandidateForm.tsx`

This is a TypeScript React functional component. It must compile with `strict: true`.

#### Type Definitions (define at top of file, before the component)

```typescript
interface Education {
  institution: string;
  title: string;
  startDate: string;
  endDate: string;
}

interface WorkExperience {
  company: string;
  position: string;
  description: string;
  startDate: string;
  endDate: string;
}

interface PersonalData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
}
```

#### State Variables (all managed with useState)

```typescript
const [personalData, setPersonalData] = useState<PersonalData>({
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  address: '',
});

const [educations, setEducations] = useState<Education[]>([]);
const [workExperiences, setWorkExperiences] = useState<WorkExperience[]>([]);
const [cvFile, setCvFile] = useState<File | null>(null);
const [loading, setLoading] = useState<boolean>(false);
const [error, setError] = useState<string>('');
const [success, setSuccess] = useState<string>('');
```

#### Imports Required

```typescript
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Container, Row, Col, Form, Button, Alert, Card, Spinner } from 'react-bootstrap';
import { addCandidate } from '../../services/candidateService';
import './AddCandidateForm.css';
```

Note: `addCandidate` is imported from a `.js` file. TypeScript can import JS files because `allowJs: true` is set in `tsconfig.json`. No additional configuration needed.

#### Validation Logic (run before submit)

```typescript
const validateForm = (): string | null => {
  if (!personalData.firstName.trim()) return 'First name is required';
  if (!personalData.lastName.trim()) return 'Last name is required';
  if (!personalData.email.trim()) return 'Email is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(personalData.email)) return 'Invalid email format';
  if (educations.length > 3) return 'Maximum 3 educations allowed';
  for (let i = 0; i < educations.length; i++) {
    if (!educations[i].institution.trim()) return `Education ${i + 1}: institution is required`;
    if (!educations[i].title.trim()) return `Education ${i + 1}: title is required`;
    if (!educations[i].startDate) return `Education ${i + 1}: start date is required`;
  }
  for (let i = 0; i < workExperiences.length; i++) {
    if (!workExperiences[i].company.trim()) return `Work experience ${i + 1}: company is required`;
    if (!workExperiences[i].position.trim()) return `Work experience ${i + 1}: position is required`;
    if (!workExperiences[i].startDate) return `Work experience ${i + 1}: start date is required`;
  }
  if (cvFile && cvFile.size > 10 * 1024 * 1024) return 'CV file must not exceed 10MB';
  return null;
};
```

#### Submit Handler

```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  setError('');
  setSuccess('');

  const validationError = validateForm();
  if (validationError) {
    setError(validationError);
    return;
  }

  const formData = new FormData();
  formData.append('firstName', personalData.firstName);
  formData.append('lastName', personalData.lastName);
  formData.append('email', personalData.email);
  if (personalData.phone) formData.append('phone', personalData.phone);
  if (personalData.address) formData.append('address', personalData.address);
  formData.append('educations', JSON.stringify(educations));
  formData.append('workExperiences', JSON.stringify(workExperiences));
  if (cvFile) formData.append('cv', cvFile);

  try {
    setLoading(true);
    await addCandidate(formData);
    setSuccess('Candidate added successfully');
    // Clear form
    setPersonalData({ firstName: '', lastName: '', email: '', phone: '', address: '' });
    setEducations([]);
    setWorkExperiences([]);
    setCvFile(null);
  } catch (err: any) {
    const backendMessage =
      err?.response?.data?.error ||
      err?.response?.data?.message ||
      err?.message ||
      'An error occurred while saving the candidate';
    setError(backendMessage);
  } finally {
    setLoading(false);
  }
};
```

#### Dynamic Array Handlers

```typescript
// Education handlers
const addEducation = () => {
  if (educations.length < 3) {
    setEducations([...educations, { institution: '', title: '', startDate: '', endDate: '' }]);
  }
};

const removeEducation = (index: number) => {
  setEducations(educations.filter((_, i) => i !== index));
};

const updateEducation = (index: number, field: keyof Education, value: string) => {
  const updated = [...educations];
  updated[index] = { ...updated[index], [field]: value };
  setEducations(updated);
};

// Work experience handlers (same pattern, no max limit)
const addWorkExperience = () => {
  setWorkExperiences([...workExperiences, { company: '', position: '', description: '', startDate: '', endDate: '' }]);
};

const removeWorkExperience = (index: number) => {
  setWorkExperiences(workExperiences.filter((_, i) => i !== index));
};

const updateWorkExperience = (index: number, field: keyof WorkExperience, value: string) => {
  const updated = [...workExperiences];
  updated[index] = { ...updated[index], [field]: value };
  setWorkExperiences(updated);
};

// File handler with size validation
const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0] || null;
  if (file && file.size > 10 * 1024 * 1024) {
    setError('CV file must not exceed 10MB');
    setCvFile(null);
    return;
  }
  setError('');
  setCvFile(file);
};
```

#### JSX Structure

The component renders inside a `<Container className="add-candidate-form">` with `<Card>` sections. The rough layout:

```
<Container>
  <h2>Add Candidate</h2>

  {error && <Alert variant="danger">{error}</Alert>}
  {success && <Alert variant="success">{success}</Alert>}

  <Form onSubmit={handleSubmit}>

    {/* Section 1: Personal Data */}
    <Card className="mb-4">
      <Card.Header>Personal Data</Card.Header>
      <Card.Body>
        <Row>
          <Col md={6}>
            <Form.Group className="mb-3">
              <Form.Label>First Name *</Form.Label>
              <Form.Control
                type="text"
                value={personalData.firstName}
                onChange={(e) => setPersonalData({...personalData, firstName: e.target.value})}
                required
              />
            </Form.Group>
          </Col>
          <Col md={6}>
            {/* lastName same pattern */}
          </Col>
        </Row>
        <Row>
          <Col md={6}>
            {/* email, type="email" */}
          </Col>
          <Col md={6}>
            {/* phone, not required */}
          </Col>
        </Row>
        <Row>
          <Col>
            {/* address, not required */}
          </Col>
        </Row>
      </Card.Body>
    </Card>

    {/* Section 2: Education (dynamic, max 3) */}
    <Card className="mb-4">
      <Card.Header>Education</Card.Header>
      <Card.Body>
        {educations.map((edu, index) => (
          <div key={index} className="mb-3 border p-3 rounded">
            <Row>
              <Col md={6}>
                {/* institution */}
              </Col>
              <Col md={6}>
                {/* title */}
              </Col>
            </Row>
            <Row>
              <Col md={5}>
                {/* startDate, type="date" */}
              </Col>
              <Col md={5}>
                {/* endDate, type="date", not required */}
              </Col>
              <Col md={2} className="d-flex align-items-end">
                <Button variant="outline-danger" onClick={() => removeEducation(index)}>
                  Remove
                </Button>
              </Col>
            </Row>
          </div>
        ))}
        <Button
          variant="outline-primary"
          onClick={addEducation}
          disabled={educations.length >= 3}
        >
          + Add education
        </Button>
      </Card.Body>
    </Card>

    {/* Section 3: Work Experience (dynamic, no limit) */}
    <Card className="mb-4">
      <Card.Header>Work Experience</Card.Header>
      <Card.Body>
        {workExperiences.map((exp, index) => (
          <div key={index} className="mb-3 border p-3 rounded">
            <Row>
              <Col md={6}>
                {/* company */}
              </Col>
              <Col md={6}>
                {/* position */}
              </Col>
            </Row>
            <Row>
              <Col>
                {/* description, as Form.Control as="textarea" rows={3}, not required */}
              </Col>
            </Row>
            <Row>
              <Col md={5}>
                {/* startDate, type="date" */}
              </Col>
              <Col md={5}>
                {/* endDate, type="date", not required */}
              </Col>
              <Col md={2} className="d-flex align-items-end">
                <Button variant="outline-danger" onClick={() => removeWorkExperience(index)}>
                  Remove
                </Button>
              </Col>
            </Row>
          </div>
        ))}
        <Button variant="outline-primary" onClick={addWorkExperience}>
          + Add work experience
        </Button>
      </Card.Body>
    </Card>

    {/* Section 4: CV Upload */}
    <Card className="mb-4">
      <Card.Header>CV Upload</Card.Header>
      <Card.Body>
        <Form.Group>
          <Form.Label>Upload CV (PDF or DOCX, max 10MB)</Form.Label>
          <Form.Control
            type="file"
            accept=".pdf,.docx"
            onChange={handleFileChange}
          />
        </Form.Group>
      </Card.Body>
    </Card>

    {/* Section 5: Action Buttons */}
    <div className="d-flex gap-2 justify-content-end">
      <Button variant="secondary" onClick={() => navigate('/')} type="button">
        Cancel
      </Button>
      <Button variant="primary" type="submit" disabled={loading}>
        {loading ? (
          <>
            <Spinner as="span" animation="border" size="sm" className="me-2" />
            Saving...
          </>
        ) : (
          'Save candidate'
        )}
      </Button>
    </div>

  </Form>
</Container>
```

**Important TypeScript notes for this component:**
- `Form.Control as="textarea"` in React Bootstrap requires the prop `as="textarea"` on `Form.Control`, not a separate `<textarea>` element
- When importing `addCandidate` from a `.js` file under `strict: true`, TypeScript may infer `any` for the return type — this is acceptable since `allowJs: true` and `skipLibCheck: true` are configured
- The `err: any` in the catch block is valid in TypeScript 4.9.5 with `useUnknownInCatchVariables` disabled by default in CRA's tsconfig
- `e.target.files?.[0]` uses optional chaining to safely access file list — this compiles fine under strict mode
- Do NOT use `React.FC` wrapper type; the component is a plain function that returns `JSX.Element`

---

### Step 3 — CSS: `frontend/src/components/AddCandidateForm/AddCandidateForm.css` (NEW FILE)

**File:** `frontend/src/components/AddCandidateForm/AddCandidateForm.css`

The CSS uses colors defined in `src/index.css`. The existing `index.css` only defines `body` and `code` font families — no custom CSS variables or color tokens are defined there. Therefore, use Bootstrap's built-in utility classes wherever possible and limit custom CSS to layout adjustments.

```css
.add-candidate-form {
  padding-top: 2rem;
  padding-bottom: 2rem;
  max-width: 900px;
}

.add-candidate-form .card {
  border-radius: 8px;
}

.add-candidate-form .card-header {
  font-weight: 600;
  font-size: 1rem;
}

.add-candidate-form .education-entry,
.add-candidate-form .work-experience-entry {
  background-color: #f8f9fa;
  border-radius: 6px;
}
```

---

### Step 4 — Modify `frontend/src/App.tsx` (MODIFY EXISTING FILE)

**File:** `frontend/src/App.tsx`

Replace the entire file content. The existing content is the CRA default boilerplate (logo, "learn react" link) and must be fully replaced.

**New content:**

```typescript
import React from 'react';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';
import { Button, Container } from 'react-bootstrap';
import AddCandidateForm from './components/AddCandidateForm/AddCandidateForm';
import 'bootstrap/dist/css/bootstrap.min.css';

function Dashboard() {
  const navigate = useNavigate();
  return (
    <Container style={{ padding: '2rem' }}>
      <h1>Recruiter Dashboard</h1>
      <Button variant="primary" onClick={() => navigate('/candidates/new')}>
        + Add candidate
      </Button>
    </Container>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/candidates/new" element={<AddCandidateForm />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
```

**Key design decisions:**
- `import 'bootstrap/dist/css/bootstrap.min.css'` in `App.tsx` makes Bootstrap CSS globally available — this is the standard pattern with react-bootstrap. If preferred, it can instead go into `src/index.tsx`, but `App.tsx` is the common convention used in react-bootstrap documentation
- `Dashboard` is an inner component defined in the same file (not exported separately) — this is acceptable since it has no complex logic and is the entry point
- The `useNavigate` hook is used inside `Dashboard` which is rendered inside `<BrowserRouter>`, so the hook call is valid. It would fail if called inside `App` directly (before the BrowserRouter context is established)
- `App.css` and `logo.svg` imports are removed — they are no longer needed. The `App.css` file can remain in the filesystem but is not imported

**TypeScript notes for App.tsx:**
- No explicit `React.FC` type needed for `Dashboard` or `App`
- `useNavigate` returns a `NavigateFunction` type from `react-router-dom` — TypeScript will infer this correctly
- No TypeScript errors expected in this file after installing packages

---

## Existing Test File Conflict

The existing test at `frontend/src/tests/App.test.tsx` imports and renders `<App />` and expects to find the text "learn react". After replacing App.tsx, this test will fail because the Dashboard component renders "Recruiter Dashboard" text, not "learn react".

**Resolution:** Update the test to match the new App content:

```typescript
// frontend/src/tests/App.test.tsx
import React from 'react';
import { render, screen } from '@testing-library/react';
import App from '../App';

test('renders recruiter dashboard', () => {
  render(<App />);
  const heading = screen.getByText(/recruiter dashboard/i);
  expect(heading).toBeInTheDocument();
});
```

This test update is necessary to avoid a broken test suite. The current `jest.config.js` in the frontend uses `ts-jest` and looks for tests in `src/tests/`. This test file WILL run and WILL fail unless updated.

---

## Directory Structure After Implementation

```
frontend/src/
├── components/
│   └── AddCandidateForm/
│       ├── AddCandidateForm.tsx    (NEW)
│       └── AddCandidateForm.css    (NEW)
├── services/
│   └── candidateService.js         (NEW)
├── tests/
│   └── App.test.tsx                (MODIFY — update expected text)
├── App.tsx                         (MODIFY — full replacement)
├── App.css                         (KEEP — no longer imported but harmless)
├── index.tsx                       (KEEP — unchanged)
└── index.css                       (KEEP — unchanged)
```

---

## Execution Order

Files must be created/modified in this order to avoid import resolution errors:

1. `npm install react-router-dom react-bootstrap bootstrap axios` (packages first)
2. `npm install --save-dev @types/react-router-dom` (types)
3. `frontend/src/services/candidateService.js` (service — no local imports)
4. `frontend/src/components/AddCandidateForm/AddCandidateForm.css` (CSS — no imports)
5. `frontend/src/components/AddCandidateForm/AddCandidateForm.tsx` (component — imports service and CSS)
6. `frontend/src/App.tsx` (router — imports component)
7. `frontend/src/tests/App.test.tsx` (update test to match new App)

After all files are created:
- Run `npx tsc --noEmit` from the `frontend/` directory
- Fix any TypeScript errors
- Do NOT run `npm start` or `npm test` — that is the parent agent's responsibility

---

## TypeScript Compilation Notes

The project has `strict: true` in `tsconfig.json`. Key considerations:

1. **Importing JS from TS:** `import { addCandidate } from '../../services/candidateService'` works because `allowJs: true` is set in `tsconfig.json`. TypeScript will type `addCandidate` as returning `Promise<any>` which is acceptable.

2. **`err: any` in catch blocks:** In TypeScript 4.9.5 with CRA default config, `catch (err: any)` is valid. The `useUnknownInCatchVariables` strict option is part of TypeScript 4.4+, but CRA's tsconfig does not set `useUnknownInCatchVariables: true` explicitly (it's bundled with `strict` but CRA may suppress it). If TypeScript complains, use: `catch (err) { const message = err instanceof Error ? err.message : 'Unknown error'; ... }`.

3. **React Bootstrap component types:** After installing `react-bootstrap`, TypeScript types are bundled with the package (`@types/react-bootstrap` is NOT needed separately). All imports like `{ Container, Row, Col, Form, Button, Alert, Card, Spinner }` will have proper types.

4. **`Form.Control as="textarea"`:** In React Bootstrap v2, `Form.Control` accepts an `as` prop. The TypeScript type for this is `React.ElementType`. Use:
   ```tsx
   <Form.Control
     as="textarea"
     rows={3}
     value={exp.description}
     onChange={(e) => updateWorkExperience(index, 'description', e.target.value)}
   />
   ```

5. **`useNavigate` inside components:** Must only be called inside components that are rendered within a `<BrowserRouter>` context. The `Dashboard` component is rendered inside `<BrowserRouter>` in `App`, so this is correct. Do NOT call `useNavigate` directly inside `App` where BrowserRouter has not yet established context.

6. **File input `onChange` type:** `React.ChangeEvent<HTMLInputElement>` is the correct type for the file input `onChange` handler. Use `e.target.files?.[0]` with optional chaining.

---

## Environment Variable

The service uses `process.env.REACT_APP_API_URL`. For local development, create a `.env` file in the `frontend/` directory:

```
REACT_APP_API_URL=http://localhost:3010
```

CRA automatically loads `.env` files. The fallback in `candidateService.js` (`|| 'http://localhost:3010'`) means this file is optional, but documenting it is good practice. Do NOT commit `.env` to git.

---

## Backend API Contract (Reference)

The `AddCandidateForm` submits to `POST /api/candidates` (via the service). The backend controller expects:
- `Content-Type: multipart/form-data`
- Fields: `firstName`, `lastName`, `email`, `phone?`, `address?`
- `educations` as a JSON-stringified array
- `workExperiences` as a JSON-stringified array
- `cv` as a file field (optional)

On success: HTTP 201 with candidate JSON including `id`
On validation error: HTTP 400 with `{ error: string }`
On server error: HTTP 500 with `{ error: 'Internal server error' }`

The component error handler reads `err?.response?.data?.error` to display the backend message.
