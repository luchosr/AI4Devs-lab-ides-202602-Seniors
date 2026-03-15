# LTI-BACK-4 · Implementar candidateService.ts

**User story:** LTI-1
**Tipo:** Backend
**Dependencias:** LTI-BACK-2, LTI-BACK-3

## Descripción

Crear el servicio de aplicación que orquesta el flujo completo de creación de un candidato: validación → creación de entidades de dominio → persistencia → registro del CV subido.

## Archivo a crear

`backend/src/application/services/candidateService.ts`

## Función principal

```typescript
import { CandidateInput } from '../validators/candidateValidator';

export interface AddCandidateResult {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  educations: object[];
  workExperiences: object[];
  resume?: object;
}

export async function addCandidate(
  data: CandidateInput,
  cvFile?: Express.Multer.File
): Promise<AddCandidateResult>
```

## Flujo de la función `addCandidate`

1. Llamar a `validateCandidateData(data)` — lanza `Error` si inválido
2. Crear instancia `Candidate` y llamar a `candidate.save()` con `educations` y `workExperiences` anidados
3. Si se recibió `cvFile`, crear instancia `Resume` y llamar a `resume.save()`
4. Retornar el candidato creado con todas sus relaciones
5. En caso de error Prisma `P2002` (email duplicado), relanzar como `Error('Email already exists')`

## Manejo de errores

| Error origen | Error relanzado |
|---|---|
| Validación fallida | `Error` con mensaje del validador |
| Prisma `P2002` | `Error('Email already exists')` |
| Cualquier otro error de DB | Dejar propagar como `Error` genérico |

## Criterios de aceptación

- [ ] El servicio llama al validador antes de cualquier operación de dominio
- [ ] El servicio no usa PrismaClient directamente (delega en entidades de dominio)
- [ ] El CV se registra en `Resume` solo si se recibió el archivo
- [ ] El error Prisma `P2002` se transforma en mensaje legible
- [ ] La función retorna el objeto completo del candidato creado
