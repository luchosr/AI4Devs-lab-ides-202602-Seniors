# LTI-DOC-2 · Actualizar specs/development_guide.md con el nuevo endpoint y dependencias

**User story:** LTI-1
**Tipo:** Documentación
**Dependencias:** LTI-BACK-5

## Descripción

Actualizar la guía de desarrollo para reflejar la nueva dependencia `multer`, el endpoint `POST /api/candidates` y cualquier paso adicional de configuración necesario para que un desarrollador nuevo pueda poner en marcha la funcionalidad.

## Archivo a modificar

`specs/development_guide.md`

## Cambios requeridos

### 1. Añadir sección de API endpoints

Añadir una nueva sección **"API Endpoints"** (o ampliar la existente si ya existe) con la documentación del endpoint:

```
### POST /api/candidates

**Descripción:** Crea un nuevo candidato en el sistema.
**Content-Type:** multipart/form-data

**Campos del body:**
- firstName (string, requerido)
- lastName (string, requerido)
- email (string, requerido, único)
- phone (string, opcional)
- address (string, opcional)
- educations (JSON string, opcional, máx. 3 elementos)
- workExperiences (JSON string, opcional)
- cv (File, opcional, PDF o DOCX, máx. 10MB)

**Respuestas:**
- 201: Candidato creado correctamente
- 400: Datos inválidos o email duplicado
- 500: Error interno del servidor
```

### 2. Actualizar dependencias del backend

En la sección de setup del backend, mencionar la instalación de `multer`:

```bash
npm install multer @types/multer
```

### 3. Añadir nota sobre el directorio uploads/

Añadir una nota en la sección de setup indicando que el directorio `uploads/` se crea automáticamente pero está excluido del repositorio:

```
> Nota: El directorio `backend/uploads/` almacena los CVs subidos por los reclutadores.
> Está en .gitignore. En producción debe configurarse como volumen persistente (ver LTI-INFRA-1).
```

## Criterios de aceptación

- [ ] El endpoint `POST /api/candidates` está documentado con sus campos y códigos de respuesta
- [ ] La dependencia `multer` aparece en los pasos de instalación del backend
- [ ] Hay una nota sobre el directorio `uploads/` y su persistencia
- [ ] Un desarrollador nuevo puede seguir la guía sin necesitar contexto adicional
