# LTI-BACK-2 · Crear entidades de dominio (Candidate, Education, WorkExperience, Resume)

**User story:** LTI-1
**Tipo:** Backend
**Dependencias:** LTI-DB-1, LTI-DB-2

## Descripción

Implementar las cuatro entidades de dominio siguiendo el patrón DDD del proyecto: clases TypeScript con constructor que valida invariantes y método `save()` que persiste usando PrismaClient.

## Archivos a crear

### `backend/src/domain/candidate.ts`

Clase `Candidate` con:
- Constructor que recibe `firstName`, `lastName`, `email`, `phone?`, `address?`
- Validación de invariantes en constructor (lanza `Error` si inválido)
- Método `save()` que hace `prisma.candidate.create(...)` incluyendo `educations` y `workExperiences` anidados
- Método estático `findOne(id: number)` que retorna el candidato con relaciones incluidas

### `backend/src/domain/education.ts`

Clase `Education` con:
- Constructor que recibe `institution`, `title`, `startDate`, `endDate?`, `candidateId`
- Método `save()` que hace `prisma.education.create(...)`

### `backend/src/domain/workExperience.ts`

Clase `WorkExperience` con:
- Constructor que recibe `company`, `position`, `description?`, `startDate`, `endDate?`, `candidateId`
- Método `save()` que hace `prisma.workExperience.create(...)`

### `backend/src/domain/resume.ts`

Clase `Resume` con:
- Constructor que recibe `filePath`, `fileType`, `candidateId`
- Método `save()` que hace `prisma.resume.create(...)`

## Reglas de validación en constructores

| Entidad | Campo | Regla |
|---|---|---|
| Candidate | `firstName` / `lastName` | Requerido, 2–100 chars, solo letras |
| Candidate | `email` | Requerido, formato email válido |
| Candidate | `phone` | Opcional, formato `(6\|7\|9)\d{8}` |
| Candidate | `address` | Opcional, max 100 chars |
| Education | `institution` | Requerido, max 100 chars |
| Education | `title` | Requerido, max 250 chars |
| Education | `startDate` | Requerido, fecha válida |
| WorkExperience | `company` / `position` | Requerido, max 100 chars |
| WorkExperience | `description` | Opcional, max 200 chars |
| Resume | `filePath` | Requerido, max 500 chars |
| Resume | `fileType` | Requerido, max 50 chars |

## Criterios de aceptación

- [ ] Las 4 clases de dominio están creadas en `backend/src/domain/`
- [ ] Los constructores lanzan errores descriptivos cuando los invariantes se violan
- [ ] Los métodos `save()` usan PrismaClient correctamente
- [ ] `Candidate.findOne(id)` incluye `educations`, `workExperiences` y `resumes` en la query
- [ ] El código compila sin errores de TypeScript (`npx tsc --noEmit`)
