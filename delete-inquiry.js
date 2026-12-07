const { getList, setList } = require('./_db');
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ ok: false });
  const b = req.body || {};
  const id = String(b.id || '');
  const clientNo = String(b.clientNo || '');
  if (!id && !clientNo) return res.status(200).json({ ok: false });
  let inqs = await getList('avtocar:inquiries');
  inqs = inqs.filter(i => String(i.id) !== id && String(i.clientNo) !== clientNo);
  await setList('avtocar:inquiries', inqs);
  let reps = await getList('avtocar:replies');
  reps = reps.filter(r => String(r.inquiryId) !== id && String(r.clientNo) !== clientNo);
  await setList('avtocar:replies', reps);
  return res.status(200).json({ ok: true });
};
