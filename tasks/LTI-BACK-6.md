# LTI-BACK-6 · Escribir tests unitarios del backend

**User story:** LTI-1
**Tipo:** Backend
**Dependencias:** LTI-BACK-4, LTI-BACK-5

## Descripción

Implementar los tests unitarios de la capa de aplicación y presentación usando Jest, con mocks de PrismaClient y multer. Cobertura mínima requerida: **90%**.

## Archivos a crear

### `backend/src/tests/candidateService.test.ts`

| Test | Descripción |
|---|---|
| ✅ happy path | Crear candidato con datos válidos retorna objeto con `id` |
| ✅ email duplicado | Lanza `Error('Email already exists')` cuando Prisma retorna `P2002` |
| ✅ firstName corto | Lanza error de validación si `firstName` tiene menos de 2 chars |
| ✅ email inválido | Lanza error de validación si el email no tiene formato correcto |
| ✅ más de 3 educaciones | Lanza error de validación si `educations.length > 3` |
| ✅ CV guardado | Crea registro `Resume` cuando se provee `cvFile` |
| ✅ tipo de archivo inválido | Lanza error si el MIME del CV no es PDF ni DOCX |

### `backend/src/tests/candidateController.test.ts`

| Test | Descripción |
|---|---|
| ✅ 201 creado | `POST /api/candidates` con body válido responde `201` con candidato |
| ✅ 400 email inválido | `POST /api/candidates` con email inválido responde `400` |
| ✅ 400 sin firstName | `POST /api/candidates` sin `firstName` responde `400` |
| ✅ 500 error interno | Error no controlado en el servicio responde `500` |

## Patrón de mocking

```typescript
// Mock de PrismaClient
jest.mock('@prisma/client', () => ({
  PrismaClient: jest.fn().mockImplementation(() => ({
    candidate: {
      create: jest.fn(),
      findUnique: jest.fn()
    },
    // ...
  }))
}));
```

Los tests del controller deben usar `supertest` para realizar peticiones HTTP al app de Express.

## Criterios de aceptación

- [ ] Todos los casos de test listados están implementados
- [ ] `npm test` pasa sin errores
- [ ] `npm run test:coverage` muestra cobertura ≥ 90% para `candidateService.ts` y `candidateController.ts`
- [ ] Los tests son independientes entre sí (sin estado compartido)
- [ ] Los mocks de Prisma evitan conexiones reales a la base de datos
