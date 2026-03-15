# LTI-BACK-1 · Instalar dependencia multer y configurar middleware de upload

**User story:** LTI-1
**Tipo:** Backend
**Dependencias:** ninguna

## Descripción

Instalar la librería `multer` para gestionar la subida de archivos (CV en PDF/DOCX) y crear el directorio `uploads/` con las restricciones de seguridad correctas.

## Pasos

```bash
cd backend
npm install multer @types/multer
mkdir -p uploads
touch uploads/.gitkeep
```

Añadir `uploads/` al `.gitignore` del backend (excepto `.gitkeep`):

```
# .gitignore
uploads/*
!uploads/.gitkeep
```

## Configuración de multer

Crear `backend/src/infrastructure/upload/multerConfig.ts`:

```typescript
import multer from 'multer';
import path from 'path';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
];
const MAX_FILE_SIZE_MB = 10;

const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (_req, file, cb) => {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    cb(null, `cv-${timestamp}${ext}`);
  }
});

export const uploadCV = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE_MB * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF and DOCX files are allowed'));
    }
  }
});
```

## Criterios de aceptación

- [ ] `multer` y `@types/multer` instalados en `package.json`
- [ ] Directorio `uploads/` creado con `.gitkeep`
- [ ] `uploads/*` añadido al `.gitignore`
- [ ] Configuración de multer restringe a PDF y DOCX con máximo 10 MB
- [ ] El nombre del archivo en disco se genera con timestamp para evitar colisiones
