require('dotenv').config();
const express = require('express');
const path = require('path');
const app = express();
app.use(express.json({ limit: '18mb' }));
app.use(express.static(__dirname));

const clean = (v, n=500) => String(v ?? '').slice(0,n);
function imagePart(dataUrl) {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const m = dataUrl.match(/^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
  return m ? { inlineData: { mimeType: m[1], data: m[2] } } : null;
}

app.post('/api/ai/matches', async (req, res) => {
  if (!process.env.GEMINI_API_KEY) return res.status(503).json({ error: 'AI matching is not configured yet.' });
  const item = req.body?.item;
  const candidates = Array.isArray(req.body?.candidates) ? req.body.candidates.slice(0,20) : [];
  if (!item || !['lost','found'].includes(item.type) || !candidates.length) return res.status(400).json({ error: 'A valid report and candidate reports are required.' });

  const safeItem = { id: clean(item.id,80), type: item.type, name: clean(item.name,120), category: clean(item.cat,80), description: clean(item.desc,500), image: imagePart(item.image) };
  const safeCandidates = candidates.filter(c => c && c.type !== item.type && c.status !== 'closed').map(c => ({
    id: clean(c.id,80), type: c.type, name: clean(c.name,120), category: clean(c.cat,80), description: clean(c.desc,500), image: imagePart(c.image)
  }));
  const prompt = `You help compare campus lost-and-found reports. Identify only plausible matches; do not assume ownership. Compare object type, category, color, brand, distinctive marks, and context. Images may be missing. Return ONLY JSON in this exact shape: {"matches":[{"id":"candidate id","confidence":0-100,"reason":"short explanation"}]}. Include at most 5 candidates, only when there is meaningful evidence, sorted highest confidence first. Never invent details. The first report is the reference report; the rest are candidates.\nREFERENCE REPORT:\n${JSON.stringify({...safeItem,image:undefined})}\nCANDIDATES:\n${JSON.stringify(safeCandidates.map(({image,...c})=>c))}`;
  const parts = [{ text: prompt }];
  if (safeItem.image) parts.push({ text: 'Reference report photo:' }, safeItem.image);
  safeCandidates.forEach((c,i) => { if(c.image) parts.push({text:`Candidate ${c.id} photo:`},c.image); });
  try {
    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
      method:'POST', headers:{'Content-Type':'application/json'},
      body:JSON.stringify({contents:[{role:'user',parts}],generationConfig:{responseMimeType:'application/json',temperature:0.2}})
    });
    const payload = await response.json();
    if (!response.ok) return res.status(502).json({error: payload.error?.message || 'The AI provider could not process the request.'});
    const raw = payload.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('') || '{"matches":[]}';
    let parsed; try { parsed=JSON.parse(raw); } catch { return res.status(502).json({error:'The AI returned an unreadable result. Please try again.'}); }
    const allowed = new Set(safeCandidates.map(c=>c.id));
    const matches = (Array.isArray(parsed.matches)?parsed.matches:[]).filter(m=>allowed.has(String(m.id))).map(m=>({id:String(m.id),confidence:Math.max(0,Math.min(100,Number(m.confidence)||0)),reason:clean(m.reason,240)})).slice(0,5);
    res.json({matches});
  } catch (e) { res.status(502).json({error:'Could not connect to the AI service. Check the server connection and try again.'}); }
});

const port = Number(process.env.PORT) || 3000;
app.listen(port, () => console.log(`Lost & Found running at http://localhost:${port}`));
