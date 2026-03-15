# LTI-BACK-5 · Crear controller, routes y registrar en index.ts

**User story:** LTI-1
**Tipo:** Backend
**Dependencias:** LTI-BACK-1, LTI-BACK-4

## Descripción

Implementar la capa de presentación: controller Express que delega al servicio y routes que exponen el endpoint `POST /api/candidates`. Registrar todo en `index.ts` con el middleware de multer.

## Archivos a crear / modificar

### CREAR `backend/src/presentation/controllers/candidateController.ts`

```typescript
import { Request, Response } from 'express';
import { addCandidate } from '../../application/services/candidateService';

export async function createCandidate(req: Request, res: Response): Promise<void> {
  try {
    const data = {
      ...req.body,
      educations: req.body.educations ? JSON.parse(req.body.educations) : [],
      workExperiences: req.body.workExperiences ? JSON.parse(req.body.workExperiences) : []
    };
    const candidate = await addCandidate(data, req.file);
    res.status(201).json(candidate);
  } catch (error: any) {
    if (error.message === 'Email already exists' || error.message.startsWith('Validation')) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
```

> Nota: `educations` y `workExperiences` llegan como strings JSON en `multipart/form-data`, por lo que deben ser parseados con `JSON.parse`.

### CREAR `backend/src/presentation/routes/candidateRoutes.ts`

```typescript
import { Router } from 'express';
import { uploadCV } from '../../infrastructure/upload/multerConfig';
import { createCandidate } from '../controllers/candidateController';

const router = Router();

router.post('/', uploadCV.single('cv'), createCandidate);

export default router;
```

### MODIFICAR `backend/src/index.ts`

Registrar el router bajo el prefijo `/api/candidates`:

```typescript
import candidateRoutes from './presentation/routes/candidateRoutes';

app.use(express.json());
app.use('/api/candidates', candidateRoutes);
```

## Criterios de aceptación

- [ ] `POST /api/candidates` responde `201` con el candidato creado cuando los datos son válidos
- [ ] `POST /api/candidates` responde `400` con mensaje de error cuando los datos son inválidos
- [ ] `POST /api/candidates` responde `400` con `"Email already exists"` si el email ya está registrado
- [ ] `POST /api/candidates` responde `500` ante errores internos inesperados
- [ ] El campo `cv` del formulario es procesado por multer y disponible en `req.file`
- [ ] El servidor arranca sin errores (`npm run dev`)
