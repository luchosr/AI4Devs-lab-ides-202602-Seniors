# LTI-FRONT-3 · Registrar ruta /candidates/new y botón en dashboard

**User story:** LTI-1
**Tipo:** Frontend
**Dependencias:** LTI-FRONT-2

## Descripción

Registrar la ruta `/candidates/new` en el router principal de la aplicación y añadir el botón "Añadir candidato" visible desde el dashboard del reclutador.

## Archivos a modificar

### `frontend/src/App.js`

Añadir la importación del componente y la ruta:

```javascript
import AddCandidateForm from './components/AddCandidateForm/AddCandidateForm';

// Dentro del <Routes>:
<Route path="/candidates/new" element={<AddCandidateForm />} />
```

### Componente de dashboard (identificar el archivo actual)

Añadir un botón prominente que navegue a `/candidates/new`:

```jsx
import { useNavigate } from 'react-router-dom';
import { Button } from 'react-bootstrap';

// En el componente del dashboard:
const navigate = useNavigate();

<Button
  variant="primary"
  onClick={() => navigate('/candidates/new')}
>
  + Añadir candidato
</Button>
```

El botón debe ser visible en la parte superior del dashboard, preferentemente en la cabecera o barra de acciones.

## Criterios de aceptación

- [ ] Navegar a `/candidates/new` muestra el componente `AddCandidateForm`
- [ ] El botón "Añadir candidato" es claramente visible en el dashboard
- [ ] El botón navega correctamente a `/candidates/new` al hacer clic
- [ ] Al cancelar desde el formulario, el usuario regresa al dashboard
- [ ] La ruta funciona correctamente al refrescar la página (no da 404)
- [ ] La aplicación compila y arranca sin errores (`npm start`)
