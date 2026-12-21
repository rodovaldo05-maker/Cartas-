// Conexão com o servidor online (WebSocket em /ws, mesma origem da página).
export class Net {
  constructor() { this.ws = null; this.onRoom = null; this.onStart = null; this.onSnapshot = null; this.onError = null; this.onClose = null; this.queue = []; }
  connect() {
    return new Promise((resolve, reject) => {
      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      let ws;
      try { ws = new WebSocket(`${proto}//${location.host}/ws`); } catch (e) { reject(e); return; }
      this.ws = ws; let opened = false;
      ws.onopen = () => { opened = true; for (const m of this.queue) ws.send(m); this.queue = []; resolve(); };
      ws.onerror = () => { if (!opened) reject(new Error('Não foi possível conectar ao servidor.')); };
      ws.onclose = () => { this.onClose?.(); };
      ws.onmessage = (ev) => {
        let m; try { m = JSON.parse(ev.data); } catch { return; }
        if (m.k === 'snap') this.onSnapshot?.(m);
        else if (m.t === 'room') this.onRoom?.(m);
        else if (m.t === 'start') this.onStart?.(m);
        else if (m.t === 'err') this.onError?.(m.msg);
      };
    });
  }
  send(m) { const s = JSON.stringify(m); if (this.ws && this.ws.readyState === 1) this.ws.send(s); else this.queue.push(s); }
  close() { try { this.ws?.close(); } catch { /* já fechada */ } this.ws = null; }
}
