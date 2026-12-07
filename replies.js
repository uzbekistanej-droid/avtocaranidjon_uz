const { getList } = require('./_db');
module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  if (req.method !== 'GET') return res.status(405).json({ ok: false });
  const { clientNo, phones } = req.query || {};
  const phoneList = (phones || '').split(',').filter(Boolean);
  const inquiries = await getList('avtocar:inquiries');
  const allReplies = await getList('avtocar:replies');
  const norm = (p) => String(p||'').replace(/\D/g,'');
  // Faqat shu qurilma (clientNo) uchun — telefon raqami bo'yicha boshqa qurilmaga ketmasin
  const replies = allReplies.filter(r => {
    if (clientNo && r.clientNo === clientNo) return true;
    return false;
  }).map(r => {
    const inq = inquiries.find(i => i.clientNo === r.clientNo) || {};
    return { id: r.id, clientNo: r.clientNo, phone: r.phone || inq.phone || '', ownerKey: r.ownerKey || r.phone || inq.ownerKey || inq.phone || '', reply: r.reply || r.message || '', message: r.reply || r.message || '', kind: r.kind || inq.kind || 'contact', inquiryId: r.inquiryId || inq.id || '', topic: r.topic || inq.topic || '', model: r.model || inq.model || '', createdAt: r.createdAt };
  });
  const myInquiries = inquiries.filter(i => !clientNo || i.clientNo === clientNo);
  return res.status(200).json({ ok: true, replies, inquiries: myInquiries });
};
