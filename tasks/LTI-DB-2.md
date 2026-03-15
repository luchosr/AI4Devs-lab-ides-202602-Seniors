# LTI-DB-2 · Ejecutar migración Prisma para modelos de candidato

**User story:** LTI-1
**Tipo:** Base de datos
**Dependencias:** LTI-DB-1

## Descripción

Ejecutar la migración de base de datos que crea las tablas `Candidate`, `Education`, `WorkExperience` y `Resume` en PostgreSQL a partir del schema actualizado.

## Pasos

```bash
cd backend
npx prisma migrate dev --name add-candidate-model
npx prisma generate
```

## Resultado esperado

- Tablas `Candidate`, `Education`, `WorkExperience` y `Resume` creadas en la base de datos `LTIdb`
- Archivo de migración generado en `backend/prisma/migrations/`
- Cliente Prisma regenerado con los nuevos tipos

## Criterios de aceptación

- [ ] La migración se ejecuta sin errores
- [ ] Las 4 tablas existen en la base de datos con las columnas correctas
- [ ] La constraint `UNIQUE` sobre `Candidate.email` está presente
- [ ] Las foreign keys de `Education`, `WorkExperience` y `Resume` hacia `Candidate` están creadas
- [ ] `npx prisma studio` muestra los nuevos modelos correctamente
