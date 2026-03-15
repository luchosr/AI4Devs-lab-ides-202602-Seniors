# LTI-BACK-3 · Implementar candidateValidator.ts

**User story:** LTI-1
**Tipo:** Backend
**Dependencias:** LTI-BACK-2

## Descripción

Crear el módulo de validación de la capa de aplicación que valida el payload completo recibido en `POST /api/candidates` antes de llegar a las entidades de dominio.

## Archivo a crear

`backend/src/application/validators/candidateValidator.ts`

## Interfaz del validador

```typescript
export interface CandidateInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  educations?: EducationInput[];
  workExperiences?: WorkExperienceInput[];
}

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

// Lanza Error con mensaje descriptivo si algo falla
export function validateCandidateData(data: CandidateInput): void
```

## Reglas de validación

- `firstName` y `lastName`: requeridos, 2–100 chars, solo letras (incluye acentos y ñ)
- `email`: requerido, formato RFC 5322
- `phone`: si se provee, debe coincidir con `/^[679]\d{8}$/`
- `address`: si se provee, max 100 chars
- `educations`: array opcional, máximo 3 elementos
  - Cada elemento: `institution` (max 100), `title` (max 250), `startDate` (ISO 8601 válida)
  - `endDate` opcional pero si se provee debe ser fecha válida y posterior a `startDate`
- `workExperiences`: array opcional, sin límite de elementos
  - Cada elemento: `company` (max 100), `position` (max 100), `startDate` (ISO 8601 válida)
  - `description` opcional, max 200 chars
  - `endDate` opcional pero si se provee debe ser posterior a `startDate`

## Criterios de aceptación

- [ ] `validateCandidateData` lanza `Error` con mensaje claro para cada caso inválido
- [ ] Valida correctamente el límite de 3 educaciones
- [ ] Valida el formato de teléfono español
- [ ] Las fechas son verificadas como fechas ISO 8601 válidas
- [ ] El validador no accede a base de datos (lógica pura, fácil de testear)
