import { apiFetch } from "./api.js";

const CLIENT_ID = `c_${Math.random().toString(36).slice(2, 10)}`;

function safeSessionId(raw) {
  const v = String(raw || "demo-1")
    .trim()
    .toLowerCase();
  return /^[a-z0-9_-]{1,40}$/.test(v) ? v : "demo-1";
}

export function getSessionIdFromLocation(loc = window.location) {
  const params = new URLSearchParams(loc.search || "");
  return safeSessionId(params.get("session") || "demo-1");
}

export function getClientId() {
  return CLIENT_ID;
}

export function createSessionBus(sessionId) {
  const sid = safeSessionId(sessionId);
  const channelName = `parkiraja:session:${sid}`;
  let bc = null;
  let closed = false;
  let lastId = 0;
  const seen = new Set();
  const listeners = new Set();
  try {
    if (typeof BroadcastChannel !== "undefined")
      bc = new BroadcastChannel(channelName);
  } catch {
    bc = null;
  }

  function emit(cmd) {
    if (!cmd || !cmd.action) return;
    const id = Number(cmd.id || 0);
    const key =
      id > 0
        ? `id:${id}`
        : `ts:${cmd.ts}:${cmd.action}:${cmd.target}:${cmd.source || ""}`;
    if (seen.has(key)) return;
    seen.add(key);
    if (seen.size > 200) {
      const first = seen.values().next().value;
      seen.delete(first);
    }
    if (id > lastId) lastId = id;
    for (const fn of listeners) fn(cmd);
  }

  function onMessage(ev) {
    const data = ev?.data;
    if (!data || data.type !== "command" || !data.command) return;
    if (data.command.source === CLIENT_ID) return;
    emit(data.command);
  }

  if (bc) bc.addEventListener("message", onMessage);

  function onStorage(ev) {
    if (ev.key !== `parkiraja_bus_${sid}` || !ev.newValue) return;
    try {
      const data = JSON.parse(ev.newValue);
      if (!data || data.type !== "command" || !data.command) return;
      if (data.command.source === CLIENT_ID) return;
      emit(data.command);
    } catch {
      // ignore
    }
  }

  window.addEventListener("storage", onStorage);

  async function poll() {
    if (closed) return;
    try {
      const res = await apiFetch(
        `/api/demo/session/${encodeURIComponent(sid)}/commands?after=${lastId}`,
      );
      const list = Array.isArray(res?.commands) ? res.commands : [];
      for (const cmd of list) {
        if (cmd.source === CLIENT_ID) {
          if (Number(cmd.id) > lastId) lastId = Number(cmd.id);
          continue;
        }
        emit(cmd);
      }
      if (typeof res?.latestId === "number" && res.latestId > lastId)
        lastId = res.latestId;
    } catch {
      // silent: polling fallback
    }
  }

  const pollTimer = window.setInterval(poll, 1500);
  poll();

  return {
    sessionId: sid,
    clientId: CLIENT_ID,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    async publish({ target, action, payload }) {
      const body = {
        target,
        action,
        payload: payload || null,
        source: CLIENT_ID,
      };
      // local broadcast first for same-device snappiness
      const localCmd = { id: 0, ts: Date.now(), ...body };
      try {
        bc?.postMessage({ type: "command", command: localCmd });
      } catch {
        // ignore
      }
      try {
        localStorage.setItem(
          `parkiraja_bus_${sid}`,
          JSON.stringify({ type: "command", command: localCmd }),
        );
      } catch {
        // ignore
      }
      // server for cross-device
      try {
        const res = await apiFetch(
          `/api/demo/session/${encodeURIComponent(sid)}/command`,
          {
            method: "POST",
            body: JSON.stringify(body),
          },
        );
        if (res?.command?.id) {
          lastId = Math.max(lastId, Number(res.command.id));
          // mark the server-id version as seen (we already emitted local ts-key)
          seen.add(`id:${res.command.id}`);
        }
        return res?.command || localCmd;
      } catch {
        return localCmd;
      }
    },
    close() {
      closed = true;
      window.clearInterval(pollTimer);
      window.removeEventListener("storage", onStorage);
      if (bc) {
        bc.removeEventListener("message", onMessage);
        bc.close();
      }
      listeners.clear();
    },
  };
}
