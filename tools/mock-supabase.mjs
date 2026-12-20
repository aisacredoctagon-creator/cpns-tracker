// Tiruan Supabase RPC untuk uji lokal (memori, dengan CORS): node tools/mock-supabase.mjs [port]
import http from 'node:http';

const db = new Map();
const port = Number(process.argv[2] || 54321);
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS' };
const row = (c) => (db.has(c) ? { data: db.get(c).data, updated_at: db.get(c).updated_at } : null);

http.createServer((req, res) => {
  if (req.method === 'OPTIONS') { res.writeHead(204, cors).end(); return; }
  if (req.url === '/_dump') { res.writeHead(200, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify([...db])); return; }
  let body = '';
  req.on('data', (d) => (body += d));
  req.on('end', () => {
    const send = (code, obj) => res.writeHead(code, { ...cors, 'Content-Type': 'application/json' }).end(JSON.stringify(obj));
    if (!req.headers.apikey) return send(401, { message: 'No API key' });
    const b = body ? JSON.parse(body) : {};
    if (req.url.endsWith('/rpc/get_progress')) return send(200, b.p_code.length >= 24 ? row(b.p_code) : null);
    if (req.url.endsWith('/rpc/put_progress')) {
      if (b.p_code.length < 24) return send(400, { message: 'kode tidak valid' });
      const cur = db.get(b.p_code);
      if (!cur || Date.parse(cur.updated_at) < Date.parse(b.p_updated)) db.set(b.p_code, { data: b.p_data, updated_at: b.p_updated });
      return send(200, row(b.p_code));
    }
    send(404, { message: 'tidak ada' });
  });
}).listen(port, () => console.log(`mock supabase http://localhost:${port}`));
