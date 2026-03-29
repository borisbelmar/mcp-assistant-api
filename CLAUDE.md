# mcp-assistant-api

Backend REST API y Authorization Server OAuth 2.1. Gestiona usuarios, configuración de
providers, tokens OAuth y sesiones. Actúa como fuente de verdad para el stack completo.

---

## Stack

- **Runtime:** Node.js 20 + TypeScript
- **Framework:** Hono + @hono/node-server
- **Build:** tsup (ESM output)
- **DB:** MongoDB via Mongoose
- **Cache / Sesiones:** Redis via ioredis
- **JWT:** jose (HS256)
- **Validación:** Zod
- **Package manager:** yarn

---

## Estructura de carpetas

```
src/
├── config/
│   └── env.ts            # Zod schema de variables de entorno; process.exit si falta algo
├── db/
│   ├── mongoose.ts       # Conexión MongoDB
│   └── redis.ts          # Cliente Redis singleton
├── middleware/
│   ├── errorHandler.ts   # Handler global de errores Hono
│   ├── internalAuth.ts   # Valida X-Internal-Key (rutas /internal/*)
│   └── session.ts        # Valida cookie mcp_session y adjunta datos al contexto
├── models/               # Schemas Mongoose
│   ├── OAuthClient.ts    # Clientes MCP registrados (Dynamic Client Registration)
│   ├── Preference.ts     # Preferencias del admin
│   ├── ProviderConfig.ts # Schema polimórfico de providers (gmail/outlook/imap/s3/obsidian)
│   └── User.ts           # Admin user
├── routes/
│   ├── auth.ts           # /auth/google — login del panel web
│   ├── health.ts         # /health
│   ├── internal.ts       # /internal/* — consumido por mcp-assistant-server
│   ├── oauthServer.ts    # /oauth/* — AS: authorize, token, register, revoke
│   ├── providerOAuth.ts  # /providers/:id/oauth/* — flujos OAuth de providers
│   └── providers.ts      # /providers — CRUD de provider configs
├── services/
│   ├── authService.ts         # Google login, sesión web
│   ├── encryptionService.ts   # AES-256-GCM para credentials en BD
│   ├── gmailOAuthService.ts   # Authorization Code Flow para Gmail
│   ├── oauthServerService.ts  # Emisión y validación de JWTs, PKCE
│   └── outlookOAuthService.ts # MSAL Device Code Flow
├── app.ts                # Hono app factory — monta routers y middleware
└── index.ts              # Entry point — conecta DB/Redis, inicia servidor
bruno/                    # Colección Bruno (documentación de API ejecutable)
├── bruno.json
├── environments/
│   ├── local.bru
│   └── production.bru
└── **/*.bru              # Un archivo por endpoint
```

---

## Comandos de desarrollo

```bash
yarn install              # instalar dependencias
yarn dev                  # servidor con hot-reload (tsx watch)
yarn build                # compilar con tsup → dist/
yarn start                # ejecutar dist/index.js (producción)
yarn typecheck            # tsc --noEmit (sin emitir, solo chequeo de tipos)
yarn lint                 # eslint src/ (cuando esté configurado)
yarn test                 # vitest (cuando esté configurado)
```

---

## Workflow de desarrollo

1. Implementar el cambio
2. Ejecutar `yarn typecheck` — no debe haber errores de TypeScript
3. Ejecutar `yarn lint` — no debe haber warnings ni errores de ESLint
4. Ejecutar `yarn test` — todos los tests deben pasar
5. Actualizar la colección Bruno si se agrega, modifica o elimina un endpoint
6. Actualizar este `CLAUDE.md` si cambia la estructura de carpetas

---

## Documentación de API (Bruno)

Cada endpoint **debe** tener su archivo `.bru` correspondiente en `bruno/`.
Los archivos se organizan por grupo de rutas (carpetas que coinciden con los routers).
Las variables de entorno sensibles van en `vars:secret` del archivo `.bru`.

Al agregar un endpoint nuevo:
- Crear el `.bru` antes de hacer commit
- Incluir al menos un ejemplo de request exitoso y uno de error (401 / 400)

---

## Convenciones de código

### SOLID aplicado a este proyecto

- **Single Responsibility:** cada `service` hace una sola cosa. `encryptionService` solo cifra/descifra; `authService` solo gestiona sesiones web. No mezclar lógica de BD con lógica de negocio en los routes.
- **Open/Closed:** los providers de OAuth (`gmailOAuthService`, `outlookOAuthService`) implementan un patrón común sin modificar código existente al agregar nuevos providers.
- **Liskov Substitution:** los Mongoose models son intercambiables donde se espera `Document`.
- **Interface Segregation:** los DTOs Zod son específicos por endpoint; no usar un schema genérico para todo.
- **Dependency Inversion:** los routes dependen de services (abstracciones), no de implementaciones concretas de BD o Redis.

### Código limpio

- Funciones pequeñas con una responsabilidad clara; si supera ~30 líneas, dividir
- Nombres descriptivos: `createSessionForUser()` en lugar de `doSession()`
- Sin comentarios que expliquen *qué* hace el código; solo comentarios que expliquen *por qué*
- Sin `any` en TypeScript salvo casos extremos y justificados con un comentario
- Prefer `async/await` sobre callbacks o cadenas de `.then()`
- Errores lanzados como `HTTPException` de Hono en los routes; errores de dominio como clases propias en `services/`

### Seguridad (crítico)

- **Nunca** almacenar secrets en texto plano en MongoDB — usar `encryptionService`
- **Nunca** loggear tokens, passwords ni `ENCRYPTION_KEY`
- Validar toda entrada con Zod antes de tocar la BD
- El endpoint `/internal/*` solo debe responder a requests con `X-Internal-Key` válido
- Los auth codes OAuth se almacenan en Redis con TTL de 5 minutos, no en MongoDB

---

## Variables de entorno

Documentadas en `.env.example`. Todas son validadas al arranque con Zod en `config/env.ts`.
Si falta alguna variable requerida, el proceso termina con `process.exit(1)` y un mensaje claro.

Para generar valores seguros:
```bash
openssl rand -hex 32   # para ENCRYPTION_KEY (64 chars hex)
openssl rand -hex 32   # para JWT_SECRET
```

---

## Versionamiento

Cada repo usa **semver independiente** (`MAJOR.MINOR.PATCH`).

### Tags de release
```
v1.0.0  →  primera versión estable
v1.1.0  →  nueva funcionalidad backwards-compatible
v1.1.1  →  bugfix
v2.0.0  →  breaking change
```

### Formato de commits
```
<type>: <short description in English>

[optional body in English for larger changes]
```

Tipos:
- `feat` → nueva funcionalidad (→ MINOR bump)
- `fix` → corrección de bug (→ PATCH bump)
- `chore` → mantenimiento, deps, config (→ PATCH o nada)
- `refactor` → refactoring sin cambio de comportamiento
- `docs` → solo documentación
- `test` → solo tests
- `perf` → mejora de rendimiento

Breaking changes: agregar `!` después del tipo → `feat!: redesign provider config schema` (→ MAJOR bump)

Ejemplos:
```
feat: add Gmail OAuth authorization code flow
fix: prevent session cookie from leaking on logout
chore: upgrade mongoose to 8.12
feat!: change /internal/providers response shape
```
