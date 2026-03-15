# LTI-FRONT-2 · Crear componente AddCandidateForm

**User story:** LTI-1
**Tipo:** Frontend
**Dependencias:** LTI-FRONT-1

## Descripción

Implementar el formulario de añadir candidato como componente React funcional. Incluye secciones para datos personales, educación (máx. 3), experiencia laboral y carga de CV. Usa React Bootstrap para el diseño responsive.

## Archivos a crear

- `frontend/src/components/AddCandidateForm/AddCandidateForm.tsx`
- `frontend/src/components/AddCandidateForm/AddCandidateForm.css`

## Estructura del componente

```
AddCandidateForm
├── Sección: Datos personales
│   ├── firstName (text, required)
│   ├── lastName (text, required)
│   ├── email (email, required)
│   ├── phone (text, optional)
│   └── address (text, optional)
├── Sección: Educación (dinámica, máx. 3 entradas)
│   ├── institution (text, required)
│   ├── title (text, required)
│   ├── startDate (date, required)
│   ├── endDate (date, optional)
│   └── [+ Añadir educación] / [× Eliminar]
├── Sección: Experiencia laboral (dinámica)
│   ├── company (text, required)
│   ├── position (text, required)
│   ├── description (textarea, optional)
│   ├── startDate (date, required)
│   ├── endDate (date, optional)
│   └── [+ Añadir experiencia] / [× Eliminar]
├── Sección: CV
│   └── file input (accept=".pdf,.docx", max 10MB)
└── Botones: [Cancelar] [Guardar candidato]
```

## Comportamiento

- **Estado**: gestionar con `useState` (datos del form, lista de educaciones, lista de experiencias, archivo CV, loading, error, success)
- **Validación frontend**: mostrar mensajes de error inline antes de enviar (email formato, campos requeridos, máx 3 educaciones)
- **Envío**: construir `FormData`, llamar a `addCandidate(formData)` del servicio
- **Loading**: deshabilitar el botón de envío y mostrar spinner mientras la petición está en curso
- **Éxito**: mostrar alerta verde `"Candidato añadido exitosamente"` y limpiar el formulario
- **Error**: mostrar alerta roja con el mensaje de error recibido del backend
- **Cancelar**: navegar de vuelta al dashboard con `useNavigate`

## Librerías a usar

- `react-bootstrap`: `Form`, `Button`, `Alert`, `Spinner`, `Card`, `Container`, `Row`, `Col`
- `react-router-dom`: `useNavigate`

## Criterios de aceptación

- [ ] Todos los campos del formulario están presentes con sus validaciones visuales
- [ ] El botón "+ Añadir educación" se deshabilita cuando hay 3 educaciones
- [ ] El spinner se muestra durante el envío y el botón queda deshabilitado
- [ ] Se muestra mensaje de éxito verde tras crear el candidato correctamente
- [ ] Se muestra mensaje de error rojo con el texto del backend en caso de fallo
- [ ] El diseño es responsive (funciona en móvil, tablet y escritorio)
- [ ] El componente compila sin errores TypeScript
