
// Upstash Redis orqali doimiy saqlash
// Env: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
async function redis(cmd, ...args) {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  const res = await fetch(url + '/' + cmd + '/' + args.map(a => encodeURIComponent(a)).join('/'), {
    headers: { Authorization: 'Bearer ' + token },
  });
  const j = await res.json().catch(() => null);
  return j ? j.result : null;
}
async function getList(key) {
  try {
    const raw = await redis('get', key);
    if (!raw) return [];
    return typeof raw === 'string' ? JSON.parse(raw) : raw;
  } catch { return []; }
}
async function pushToList(key, item) {
  const list = await getList(key);
  list.push(item);
  // oxirgi 500 tasini saqlaymiz
  const trimmed = list.slice(-500);
  await redis('set', key, JSON.stringify(trimmed));
  return trimmed;
}
async function setList(key, list){ try{ await redis('set', key, JSON.stringify(list)); }catch{} return list; }
module.exports = { getList, pushToList, setList };
