# LTI-FRONT-1 · Crear servicio candidateService.js

**User story:** LTI-1
**Tipo:** Frontend
**Dependencias:** LTI-BACK-5

## Descripción

Crear el módulo de servicio frontend que encapsula la comunicación con el endpoint `POST /api/candidates`. Sigue el patrón de servicios del proyecto (axios, `API_BASE_URL` desde variable de entorno).

## Archivo a crear

`frontend/src/services/candidateService.js`

## Implementación esperada

```javascript
import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3010';

/**
 * Crea un nuevo candidato en el sistema.
 * @param {FormData} formData - FormData con los campos del candidato y el archivo CV
 * @returns {Promise<Object>} Candidato creado con su id
 */
export async function addCandidate(formData) {
  const response = await axios.post(`${API_BASE_URL}/api/candidates`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return response.data;
}
```

## Notas de uso

El llamante debe construir el `FormData` así:

```javascript
const formData = new FormData();
formData.append('firstName', 'Ana');
formData.append('lastName', 'García');
formData.append('email', 'ana@email.com');
formData.append('educations', JSON.stringify(educations));       // array → JSON string
formData.append('workExperiences', JSON.stringify(workExperiences)); // array → JSON string
formData.append('cv', cvFile);  // File object del input
```

## Criterios de aceptación

- [ ] El servicio usa `REACT_APP_API_URL` como base URL con fallback a `http://localhost:3010`
- [ ] El `Content-Type` es `multipart/form-data` para permitir el envío del archivo
- [ ] Los errores de axios se propagan al componente llamante (sin try/catch en el servicio)
- [ ] El archivo está en `frontend/src/services/candidateService.js`
