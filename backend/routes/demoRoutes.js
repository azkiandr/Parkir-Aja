import { Router } from 'express';

const MAX_PER_SESSION = 80;
const store = new Map(); // sessionId -> { nextId, commands[] }

function getSession(sessionId) {
  const key = String(sessionId || 'demo-1').slice(0, 64) || 'demo-1';
  if (!store.has(key)) store.set(key, { nextId: 1, commands: [] });
  return { key, ref: store.get(key) };
}

export function createDemoRouter() {
  const router = Router();

  router.get('/session/:id/commands', (req, res) => {
    const { key, ref } = getSession(req.params.id);
    const after = Number(req.query.after || 0);
    const commands = ref.commands.filter((c) => c.id > after);
    res.json({ sessionId: key, commands, latestId: ref.nextId - 1 });
  });

  router.post('/session/:id/command', (req, res) => {
    const { key, ref } = getSession(req.params.id);
    const { target, action, payload, source } = req.body || {};
    if (!action || typeof action !== 'string') {
      return res.status(400).json({ error: 'action wajib diisi' });
    }
    const cmd = {
      id: ref.nextId++,
      ts: Date.now(),
      target: target === 'admin' ? 'admin' : 'user',
      action: String(action).slice(0, 80),
      payload: payload && typeof payload === 'object' ? payload : null,
      source: source ? String(source).slice(0, 80) : null,
    };
    ref.commands.push(cmd);
    if (ref.commands.length > MAX_PER_SESSION) {
      ref.commands.splice(0, ref.commands.length - MAX_PER_SESSION);
    }
    res.json({ ok: true, sessionId: key, command: cmd });
  });

  router.post('/session/:id/clear', (req, res) => {
    const { key, ref } = getSession(req.params.id);
    ref.commands = [];
    res.json({ ok: true, sessionId: key });
  });

  return router;
}
