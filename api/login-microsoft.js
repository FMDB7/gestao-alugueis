const { createRemoteJWKSet, jwtVerify } = require('jose');
const { sql, emitirJwt, publico, lerBody } = require('./_lib');

const CLIENT_ID = process.env.MS_CLIENT_ID || 'b270c0cd-fc9a-4551-84f5-2fe3c6be60fa';
const TENANT = process.env.MS_TENANT || '8003b84e-097a-420a-afa4-ca9eab1bc74d';
const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || 'adm.financeiro@topinternacional.com.br').toLowerCase().split(',');
const jwks = createRemoteJWKSet(new URL(`https://login.microsoftonline.com/${TENANT}/discovery/v2.0/keys`));

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ erro: 'metodo' });
  const { idToken } = lerBody(req);
  if (!idToken) return res.status(400).json({ erro: 'dados' });
  try {
    const { payload } = await jwtVerify(idToken, jwks, {
      audience: CLIENT_ID,
      issuer: `https://login.microsoftonline.com/${TENANT}/v2.0`,
    });
    if (payload.tid !== TENANT) return res.status(401).json({ erro: 'tenant' });
    const email = String(payload.preferred_username || payload.email || payload.upn || '').toLowerCase();
    if (!email) return res.status(401).json({ erro: 'email' });
    const auto = process.env.MS_AUTO_REGISTER !== 'false'; // padrão = comportamento atual
    const rows = await sql()`select * from public.login_microsoft(${email}, ${payload.name || ''}, ${ADMIN_EMAILS.includes(email)}, ${auto})`;
    if (!rows.length) return res.status(403).json({ erro: 'nao_autorizado' });
    const t = await emitirJwt(rows[0]);
    return res.status(200).json({ user: publico(rows[0]), jwt: t.jwt, exp: t.exp, cap: t.cap });
  } catch (e) {
    return res.status(401).json({ erro: 'token' });
  }
};
