## [original]

Añadir Candidato al Sistema
Como reclutador,
Quiero tener la capacidad de añadir candidatos al sistema ATS,
Para que pueda gestionar sus datos y procesos de selección de manera eficiente.

Criterios de Aceptación:

Accesibilidad de la función: Debe haber un botón o enlace claramente visible para añadir un nuevo candidato desde la página principal del dashboard del reclutador.

Formulario de ingreso de datos: Al seleccionar la opción de añadir candidato, se debe presentar un formulario que incluya los campos necesarios para capturar la información del candidato como nombre, apellido, correo electrónico, teléfono, dirección, educación y experiencia laboral.

Validación de datos: El formulario debe validar los datos ingresados para asegurar que son completos y correctos. Por ejemplo, el correo electrónico debe tener un formato válido y los campos obligatorios no deben estar vacíos.

Carga de documentos: El reclutador debe tener la opción de cargar el CV del candidato en formato PDF o DOCX.

Confirmación de añadido: Una vez completado el formulario y enviada la información, debe aparecer un mensaje de confirmación indicando que el candidato ha sido añadido exitosamente al sistema.

Errores y manejo de excepciones: En caso de error (por ejemplo, fallo en la conexión con el servidor), el sistema debe mostrar un mensaje adecuado al usuario para informarle del problema.

Accesibilidad y compatibilidad: La funcionalidad debe ser accesible y compatible con diferentes dispositivos y navegadores web.

Notas:

La interfaz debe ser intuitiva y fácil de usar para minimizar el tiempo de entrenamiento necesario para los nuevos reclutadores.

Considerar la posibilidad de integrar funcionalidades de autocompletado para los campos de educación y experiencia laboral, basados en datos preexistentes en el sistema.

Tareas Técnicas:

Implementar la interfaz de usuario para el formulario de añadir candidato.

Desarrollar el backend necesario para procesar la información ingresada en el formulario.

Asegurar la seguridad y privacidad de los datos del candidato.

---

## [enhanced]

# LTI-1 · Añadir Candidato al Sistema

**Como** reclutador,
**Quiero** añadir nuevos candidatos al sistema ATS completando un formulario con sus datos personales, formación, experiencia laboral y CV,
**Para** gestionar su perfil y asociarlos a procesos de selección de manera eficiente.

---

## Campos del formulario

### Datos personales (modelo `Candidate`)

| Campo | Tipo | Obligatorio | Validación |
|---|---|---|---|
| `firstName` | string | Sí | 2–100 caracteres, solo letras |
| `lastName` | string | Sí | 2–100 caracteres, solo letras |
| `email` | string | Sí | Formato email válido, único en el sistema |
| `phone` | string | No | Formato español: `(6\|7\|9)XXXXXXXX` (max 15 chars) |
| `address` | string | No | Max 100 caracteres |

### Educación (modelo `Education`, máx. 3 registros)

| Campo | Tipo | Obligatorio |
|---|---|---|
| `institution` | string | Sí (max 100 chars) |
| `title` | string | Sí (max 250 chars) |
| `startDate` | date (ISO 8601) | Sí |
| `endDate` | date (ISO 8601) | No (null si en curso) |

### Experiencia laboral (modelo `WorkExperience`)

| Campo | Tipo | Obligatorio |
|---|---|---|
| `company` | string | Sí (max 100 chars) |
| `position` | string | Sí (max 100 chars) |
| `description` | string | No (max 200 chars) |
| `startDate` | date (ISO 8601) | Sí |
| `endDate` | date (ISO 8601) | No (null si empleo actual) |

### CV (modelo `Resume`)

| Campo | Detalle |
|---|---|
| Formato aceptado | PDF, DOCX |
| Tamaño máximo | 10 MB |
| Almacenamiento | `backend/uploads/` (ruta guardada en `Resume.filePath`) |

---

## Endpoint

### `POST /api/candidates`

**Content-Type:** `multipart/form-data`

**Request body:**

```json
{
  "firstName": "Ana",
  "lastName": "García",
  "email": "ana.garcia@email.com",
  "phone": "612345678",
  "address": "Calle Mayor 1, Madrid",
  "educations": [
    {
      "institution": "Universidad Complutense",
      "title": "Grado en Informática",
      "startDate": "2015-09-01",
      "endDate": "2019-06-30"
    }
  ],
  "workExperiences": [
    {
      "company": "Acme Corp",
      "position": "Desarrolladora Backend",
      "description": "Desarrollo de APIs REST con Node.js",
      "startDate": "2019-07-01",
      "endDate": null
    }
  ],
  "cv": "<archivo binario>"
}
```

**Response `201 Created`:**

```json
{
  "id": 42,
  "firstName": "Ana",
  "lastName": "García",
  "email": "ana.garcia@email.com",
  "phone": "612345678",
  "address": "Calle Mayor 1, Madrid",
  "educations": [...],
  "workExperiences": [...],
  "resume": {
    "id": 1,
    "filePath": "uploads/cv-42-1710000000000.pdf",
    "fileType": "application/pdf",
    "uploadDate": "2026-03-15T10:00:00.000Z"
  }
}
```

**Códigos de respuesta:**

| Código | Caso |
|---|---|
| `201` | Candidato creado correctamente |
| `400` | Datos inválidos (campo obligatorio vacío, formato incorrecto, email duplicado, >3 educaciones, archivo no permitido) |
| `500` | Error interno del servidor |

---

## Archivos a crear / modificar

### Backend (arquitectura DDD)

```
backend/
├── prisma/
│   └── schema.prisma                          ← MODIFICAR: añadir modelos Candidate, Education, WorkExperience, Resume
├── src/
│   ├── domain/
│   │   ├── candidate.ts                       ← CREAR: entidad con constructor y save()
│   │   ├── education.ts                       ← CREAR: entidad Education
│   │   ├── workExperience.ts                  ← CREAR: entidad WorkExperience
│   │   └── resume.ts                          ← CREAR: entidad Resume
│   ├── application/
│   │   ├── services/
│   │   │   └── candidateService.ts            ← CREAR: addCandidate(data, file)
│   │   └── validators/
│   │       └── candidateValidator.ts          ← CREAR: validateCandidateData(data)
│   ├── presentation/
│   │   ├── controllers/
│   │   │   └── candidateController.ts         ← CREAR: POST handler
│   │   └── routes/
│   │       └── candidateRoutes.ts             ← CREAR: POST /api/candidates
│   └── index.ts                               ← MODIFICAR: registrar candidateRoutes y multer middleware
└── uploads/                                   ← CREAR: directorio para CVs (gitignore)
```

**Dependencia adicional requerida:**

```bash
npm install multer @types/multer
```

Configurar `multer` con:
- `dest: 'uploads/'`
- `fileFilter`: aceptar solo `application/pdf` y `application/vnd.openxmlformats-officedocument.wordprocessingml.document`
- `limits.fileSize`: 10 MB

### Prisma schema — modelos a añadir

```prisma
model Candidate {
  id              Int              @id @default(autoincrement())
  firstName       String           @db.VarChar(100)
  lastName        String           @db.VarChar(100)
  email           String           @unique @db.VarChar(255)
  phone           String?          @db.VarChar(15)
  address         String?          @db.VarChar(100)
  educations      Education[]
  workExperiences WorkExperience[]
  resumes         Resume[]
  applications    Application[]
}

model Education {
  id          Int       @id @default(autoincrement())
  institution String    @db.VarChar(100)
  title       String    @db.VarChar(250)
  startDate   DateTime
  endDate     DateTime?
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
}

model WorkExperience {
  id          Int       @id @default(autoincrement())
  company     String    @db.VarChar(100)
  position    String    @db.VarChar(100)
  description String?   @db.VarChar(200)
  startDate   DateTime
  endDate     DateTime?
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
}

model Resume {
  id          Int       @id @default(autoincrement())
  filePath    String    @db.VarChar(500)
  fileType    String    @db.VarChar(50)
  uploadDate  DateTime  @default(now())
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
}
```

### Frontend (React + React Bootstrap + axios)

```
frontend/src/
├── services/
│   └── candidateService.js          ← CREAR: función addCandidate(formData)
├── components/
│   └── AddCandidateForm/
│       ├── AddCandidateForm.tsx     ← CREAR: formulario multi-sección con FileInput
│       └── AddCandidateForm.css     ← CREAR: estilos del formulario
└── App.js                           ← MODIFICAR: añadir ruta /candidates/new
```

La ruta del dashboard debe incluir un botón **"Añadir candidato"** que navegue a `/candidates/new`.

---

## Pasos para completar la tarea

1. **Actualizar `schema.prisma`** con los 4 modelos nuevos y ejecutar migración:
   ```bash
   cd backend && npx prisma migrate dev --name add-candidate-model
   ```
2. **Crear entidades de dominio** (`candidate.ts`, `education.ts`, `workExperience.ts`, `resume.ts`) con constructores que validen invariantes y métodos `save()` usando PrismaClient.
3. **Implementar `candidateValidator.ts`** con todas las reglas de validación del modelo de datos.
4. **Implementar `candidateService.ts`** que orqueste: validación → creación de entidades → guardado → upload de CV.
5. **Crear `candidateController.ts`** y `candidateRoutes.ts`; registrar en `index.ts` con el middleware `multer`.
6. **Crear `candidateService.js` en frontend** con `addCandidate(formData)` usando axios a `POST /api/candidates`.
7. **Crear componente `AddCandidateForm.tsx`** con secciones colapsables para educación y experiencia, y campo de carga de archivos.
8. **Registrar la ruta `/candidates/new`** en `App.js`.
9. **Escribir tests unitarios** (ver sección de testing).
10. **Verificar** el flujo completo con el backend y frontend corriendo (`npm run dev` / `npm start`).

---

## Tests unitarios requeridos

**Cobertura mínima: 90% (estándar del proyecto — Jest)**

### `backend/src/tests/candidateService.test.ts`

- ✅ Crear candidato con datos válidos → retorna candidato con `id`
- ✅ Falla si `email` ya existe → lanza error `P2002` (Prisma unique constraint)
- ✅ Falla si `firstName` tiene menos de 2 caracteres
- ✅ Falla si `email` tiene formato inválido
- ✅ Falla si se intentan añadir más de 3 educaciones
- ✅ Guarda archivo CV correctamente y registra `Resume`
- ✅ Falla si el tipo de archivo del CV no es PDF ni DOCX

### `backend/src/tests/candidateController.test.ts`

- ✅ `POST /api/candidates` con body válido → responde `201` con el candidato
- ✅ `POST /api/candidates` con email inválido → responde `400`
- ✅ `POST /api/candidates` sin `firstName` → responde `400`
- ✅ Error interno en servicio → responde `500`

---

## Requisitos no funcionales

- **Seguridad**: No almacenar rutas de archivo con path traversal; sanitizar nombres de archivo antes de guardar en disco. Los archivos subidos deben validarse en tipo MIME (no solo extensión).
- **Privacidad**: El directorio `uploads/` no debe ser accesible públicamente sin autenticación (preparar middleware de autorización cuando se implemente auth).
- **Rendimiento**: La respuesta del endpoint `POST /api/candidates` no debe superar 2 segundos en condiciones normales para archivos hasta 10 MB.
- **Compatibilidad**: El formulario debe funcionar correctamente en Chrome, Firefox y Safari (últimas 2 versiones). Diseño responsive con React Bootstrap.
- **Idempotencia**: Si el mismo email se envía dos veces, el sistema debe retornar `400` con mensaje claro: `"Email already exists"`.
