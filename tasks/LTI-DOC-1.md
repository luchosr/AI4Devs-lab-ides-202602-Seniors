# LTI-DOC-1 · Actualizar specs/data-model.md con los nuevos modelos

**User story:** LTI-1
**Tipo:** Documentación
**Dependencias:** LTI-DB-1

## Descripción

Actualizar el documento de modelo de datos para reflejar los cuatro nuevos modelos (`Candidate`, `Education`, `WorkExperience`, `Resume`) que se añaden al sistema con esta funcionalidad.

## Archivo a modificar

`specs/data-model.md`

## Cambios requeridos

### 1. Añadir descripciones de los nuevos modelos

Añadir las secciones de descripción para los modelos:

- **Candidate**: campos, reglas de validación y relaciones (ya existe en el doc, verificar que coincide con el schema final implementado)
- **Education**: campos (`institution`, `title`, `startDate`, `endDate?`, `candidateId`), validaciones y relación con `Candidate`
- **WorkExperience**: campos (`company`, `position`, `description?`, `startDate`, `endDate?`, `candidateId`), validaciones y relación con `Candidate`
- **Resume**: campos (`filePath`, `fileType`, `uploadDate`, `candidateId`), validaciones (PDF/DOCX, max 10MB) y relación con `Candidate`

### 2. Actualizar el diagrama Mermaid

El diagrama ERD debe incluir las entidades nuevas y sus relaciones:

```
Candidate ||--o{ Education : "has"
Candidate ||--o{ WorkExperience : "has"
Candidate ||--o{ Resume : "has"
Candidate ||--o{ Application : "submits"
```

### 3. Verificar consistencia

Confirmar que los tipos, longitudes máximas y constraints documentados coinciden exactamente con el schema Prisma implementado en LTI-DB-1.

## Criterios de aceptación

- [ ] Los 4 modelos están documentados con todos sus campos, tipos y validaciones
- [ ] El diagrama Mermaid refleja las nuevas relaciones
- [ ] Los límites de caracteres y constraints documentados coinciden con el schema Prisma real
- [ ] La regla de máximo 3 educaciones por candidato está documentada en `Candidate`
- [ ] Los formatos de archivo aceptados para `Resume` (PDF, DOCX, max 10MB) están documentados
