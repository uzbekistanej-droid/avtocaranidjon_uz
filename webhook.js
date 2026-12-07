const { getList, setList } = require('./_db');
async function tg(method, body){
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body)});
  return r.json().catch(()=>({}));
}
function esc(s){ return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
module.exports = async (req,res)=>{
  if(req.method==='GET') return res.status(200).json({ok:true});
  if(req.method!=='POST') return res.status(405).json({ok:false});
  try{
    const body = req.body||{};
    const msg = body.message; if(!msg || !msg.text) return res.status(200).json({ok:true});
    const adminId = String(process.env.TELEGRAM_ADMIN_CHAT_ID||'');
    const chatId = String(msg.chat?.id||'');
    const text = (msg.text||'').trim();
    if(chatId !== adminId) { // mijoz emas, admin emas — javob bermaymiz
      return res.status(200).json({ok:true});
    }
    // /javob M-12345 matn
    const m = text.match(/^\/javob\s+(M-\d+)\s+([\s\S]+)/);
    // Reply orqali javob: Reply qilingan xabardan M-xxxxx ni topamiz
    let replyId = null, replyText = null;
    if(!m && msg.reply_to_message && msg.reply_to_message.text){
      const mm = msg.reply_to_message.text.match(/M-\d+/);
      if(mm){ replyId = mm[0]; replyText = text; }
    }
    const targetId = m ? m[1] : replyId;
    const answer = m ? m[2].trim() : replyText;
    if(targetId && answer){
      const list = await getList();
      const item = list.find(x=>x.id===targetId);
      if(!item){
        await tg('sendMessage',{chat_id: chatId, text:`❌ ${targetId} raqamli murojaat topilmadi.`});
        return res.status(200).json({ok:true});
      }
      item.replies = item.replies||[];
      item.replies.push({text: answer, at: new Date().toISOString()});
      item.status = 'answered';
      await setList(list);
      // Admin'ga TASDIQLASH — shu joyi avval yetishmayotgan edi
      await tg('sendMessage',{chat_id: chatId, text:`✅ ${targetId} raqamli mijozga xabar yuborildi!`});
      return res.status(200).json({ok:true});
    }
    if(text==='/start'){
      await tg('sendMessage',{chat_id: chatId, text:`👋 AvtoCar Andijon admin boti.\n\nJavob berish uchun murojaat xabariga Reply qiling yoki yozing:\n/javob M-12345 javob matni`});
      return res.status(200).json({ok:true});
    }
    // Noto'g'ri format
    if(text.startsWith('/javob')){
      await tg('sendMessage',{chat_id: chatId, text:`❗ To'g'ri format:\n/javob M-12345 javob matni\n\nYoki murojaat xabariga Reply qilib oddiy matn yozing.`});
      return res.status(200).json({ok:true});
    }
    return res.status(200).json({ok:true});
  }catch(e){ console.error(e); return res.status(200).json({ok:true}); }
};
