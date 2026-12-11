# Gestão de Aluguéis

Aplicação de página única (`index.html`) com funções serverless em `/api`.

- **Banco:** Neon Postgres, acessado pela Data API com JWT (RLS por perfil).
- **Login:** e-mail/senha (`/api/login`) ou Microsoft SSO (`/api/login-microsoft`); ambos emitem um JWT ES256 de 30 min, renovável até 8 h (`/api/renew`). Chave pública em `/jwks.json`.
- **Variáveis na Vercel:** `DATABASE_URL_LOGIN`, `JWT_PRIVATE_KEY`, `JWT_KID`, `MS_AUTO_REGISTER` (opcional: `MS_CLIENT_ID`, `MS_TENANT`, `ADMIN_EMAILS`).
