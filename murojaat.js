const { getList, setList } = require('./_db');
async function sendTelegram(text){
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
  if(!token || !chatId) return {ok:false, error:'no env'};
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({chat_id: chatId, text, parse_mode:'HTML'})});
  const j = await r.json().catch(()=>({}));
  return j;
}
function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
function fmtDate(d){ const p=n=>String(n).padStart(2,'0'); return `${p(d.getDate())}/${p(d.getMonth()+1)}/${d.getFullYear()}, ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; }
module.exports = async (req,res)=>{
  if(req.method!=='POST') return res.status(405).json({ok:false});
  try{
    const b = req.body||{};
    const name=(b.name||'').trim(), phone=(b.phone||'').trim(), topic=(b.topic||b.subject||'').trim(), message=(b.message||'').trim();
    if(!name||!phone||!message) return res.status(400).json({ok:false, error:'missing'});
    const list = await getList();
    const id = 'M-' + Math.floor(10000+Math.random()*89999);
    const now = new Date();
    const item = {id, name, phone, topic, message, createdAt: now.toISOString(), device: b.device||'', replies: [], status:'new'};
    list.unshift(item); await setList(list);
    const dt = fmtDate(now);
    // Telefon va /javob qatori — Telegram'da code ichida bo'lgani uchun bosganda copy bo'ladi
    const text =
`🔴 <b>Yangi MUROJAAT</b>
avtocarandijon.uz

👤 <b>Ism:</b> ${esc(name)}
📞 <b>Telefon:</b> <code>${esc(phone)}</code>
💰 <b>Mavzu:</b> ${esc(topic||'-')}
📝 <b>Xabar matni:</b> ${esc(message)}

🆔 <b>Mijoz raqami:</b> <code>${id}</code>
💬 <b>Javob berish uchun shu xabarga Reply qiling yoki yozing:</b>
<code>/javob ${id} javob matni</code>
🕐 ${dt}`;
    const t = await sendTelegram(text);
    return res.status(200).json({ok:true, id, telegram: t});
  }catch(e){ console.error(e); return res.status(500).json({ok:false, error:String(e)}); }
};
