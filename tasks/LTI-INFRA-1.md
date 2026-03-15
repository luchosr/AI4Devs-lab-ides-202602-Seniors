# LTI-INFRA-1 · Configurar volumen persistente para uploads/ en Docker

**User story:** LTI-1
**Tipo:** Infraestructura
**Dependencias:** LTI-BACK-1

## Descripción

Actualizar `docker-compose.yml` para añadir el servicio de backend y montar el directorio `uploads/` como volumen persistente, de modo que los CVs subidos no se pierdan al reiniciar el contenedor.

## Archivo a modificar

`docker-compose.yml`

## Cambios requeridos

Añadir el servicio `backend` con el volumen para `uploads/` y un volumen con nombre para garantizar persistencia:

```yaml
version: "3.1"

services:
  db:
    image: postgres
    restart: always
    environment:
      POSTGRES_PASSWORD: D1ymf8wyQEGthFR1E9xhCq
      POSTGRES_USER: LTIdbUser
      POSTGRES_DB: LTIdb
    ports:
      - 5432:5432
    volumes:
      - postgres_data:/var/lib/postgresql/data

  backend:
    build: ./backend
    restart: always
    depends_on:
      - db
    environment:
      DATABASE_URL: postgresql://LTIdbUser:D1ymf8wyQEGthFR1E9xhCq@db:5432/LTIdb
      PORT: 3010
      NODE_ENV: development
    ports:
      - 3010:3010
    volumes:
      - candidate_uploads:/app/uploads

volumes:
  postgres_data:
  candidate_uploads:
```

## Notas

- El volumen `candidate_uploads` garantiza que los archivos CV persisten entre reinicios y redespliegues del contenedor.
- El volumen `postgres_data` se añade también para que los datos de la base de datos sean igualmente persistentes (actualmente no estaba configurado).
- Si el backend no se ejecuta en Docker en desarrollo local, el directorio `backend/uploads/` del host actúa como almacenamiento temporal. El volumen es obligatorio en entornos de staging/producción.

## Criterios de aceptación

- [ ] `docker-compose up -d` levanta la base de datos sin errores
- [ ] El volumen `candidate_uploads` aparece en `docker volume ls` tras levantar los servicios
- [ ] Los archivos subidos persisten en el volumen tras hacer `docker-compose restart backend`
- [ ] El volumen `postgres_data` garantiza que los datos de PostgreSQL no se pierden al reiniciar
