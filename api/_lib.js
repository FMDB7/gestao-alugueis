const { SignJWT, importPKCS8 } = require('jose');
const { neon } = require('@neondatabase/serverless');

const ACCESS_TTL = 30 * 60;      // JWT de acesso: 30 min (renovável)
const SESSION_CAP = 8 * 60 * 60; // teto absoluto da sessão: 8 h

const sql = () => neon(process.env.DATABASE_URL_LOGIN);

async function emitirJwt(user, capEm) {
  const key = await importPKCS8(process.env.JWT_PRIVATE_KEY.replace(/\\n/g, '\n'), 'ES256');
  const agora = Math.floor(Date.now() / 1000);
  const cap = capEm || agora + SESSION_CAP;
  const exp = Math.min(agora + ACCESS_TTL, cap);
  const jwt = await new SignJWT({ role: 'authenticated', email: user.email, perfil: user.perfil, cap })
    .setProtectedHeader({ alg: 'ES256', kid: process.env.JWT_KID })
    .setSubject(user.id).setIssuedAt(agora).setExpirationTime(exp).sign(key);
  return { jwt, exp, cap };
}

function publico(u) {
  return { id: u.id, nome: u.nome, email: u.email, perfil: u.perfil, ativo: u.ativo };
}

function lerBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  try { return JSON.parse(req.body || '{}'); } catch { return {}; }
}

module.exports = { sql, emitirJwt, publico, lerBody, ACCESS_TTL };
