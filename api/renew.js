const { jwtVerify, importJWK } = require('jose');
const { sql, emitirJwt, publico } = require('./_lib');
const jwks = require('../jwks.json');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ erro: 'metodo' });
  const auth = String(req.headers.authorization || '');
  if (!auth.startsWith('Bearer ')) return res.status(401).json({ erro: 'sem_token' });
  try {
    const key = await importJWK(jwks.keys[0], 'ES256');
    const { payload } = await jwtVerify(auth.slice(7), key, { algorithms: ['ES256'], clockTolerance: 120 });
    const agora = Math.floor(Date.now() / 1000);
    if (!payload.cap || agora >= payload.cap) return res.status(401).json({ erro: 'sessao_expirada' });
    const rows = await sql()`select * from public.sessao_usuario(${payload.sub}::uuid)`;
    if (!rows.length) return res.status(401).json({ erro: 'inativo' });
    const t = await emitirJwt(rows[0], payload.cap);
    return res.status(200).json({ user: publico(rows[0]), jwt: t.jwt, exp: t.exp, cap: t.cap });
  } catch (e) {
    return res.status(401).json({ erro: 'token' });
  }
};
