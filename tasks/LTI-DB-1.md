# LTI-DB-1 · Actualizar schema.prisma con modelos de candidato

**User story:** LTI-1
**Tipo:** Base de datos
**Dependencias:** ninguna

## Descripción

Añadir los cuatro nuevos modelos al archivo `backend/prisma/schema.prisma` necesarios para soportar la funcionalidad de añadir candidatos al sistema.

## Archivo a modificar

`backend/prisma/schema.prisma`

## Modelos a añadir

```prisma
model Candidate {
  id              Int              @id @default(autoincrement())
  firstName       String           @db.VarChar(100)
  lastName        String           @db.VarChar(100)
  email           String           @unique @db.VarChar(255)
  phone           String?          @db.VarChar(15)
  address         String?          @db.VarChar(100)
  educations      Education[]
  workExperiences WorkExperience[]
  resumes         Resume[]
  applications    Application[]
}

model Education {
  id          Int       @id @default(autoincrement())
  institution String    @db.VarChar(100)
  title       String    @db.VarChar(250)
  startDate   DateTime
  endDate     DateTime?
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
}

model WorkExperience {
  id          Int       @id @default(autoincrement())
  company     String    @db.VarChar(100)
  position    String    @db.VarChar(100)
  description String?   @db.VarChar(200)
  startDate   DateTime
  endDate     DateTime?
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
}

model Resume {
  id          Int       @id @default(autoincrement())
  filePath    String    @db.VarChar(500)
  fileType    String    @db.VarChar(50)
  uploadDate  DateTime  @default(now())
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id])
}
```

## Criterios de aceptación

- [ ] Los 4 modelos están definidos en el schema con los campos y tipos correctos
- [ ] Las relaciones entre modelos son correctas (FK `candidateId` en Education, WorkExperience y Resume)
- [ ] El campo `email` del modelo `Candidate` tiene constraint `@unique`
- [ ] El schema compila sin errores: `npx prisma validate`
