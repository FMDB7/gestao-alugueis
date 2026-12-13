const { sql, emitirJwt, publico, lerBody } = require('./_lib');

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') return res.status(405).json({ erro: 'metodo' });
  const { email, senhaHash } = lerBody(req);
  if (!email || !/^[0-9a-f]{64}$/.test(senhaHash || '')) return res.status(400).json({ erro: 'dados' });
  try {
    const rows = await sql()`select * from public.verificar_login_local(${String(email).toLowerCase()}, ${senhaHash})`;
    if (!rows.length) return res.status(401).json({ erro: 'credenciais' });
    const user = rows[0];
    const t = await emitirJwt(user);
    return res.status(200).json({ user: publico(user), jwt: t.jwt, exp: t.exp, cap: t.cap });
  } catch (e) {
    return res.status(500).json({ erro: 'servidor' });
  }
};
