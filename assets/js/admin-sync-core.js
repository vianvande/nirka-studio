(function(root) {
  'use strict';
  const PREFIX = 'ns_pending_v1:';
  const FIELDS = Object.freeze(('id pria wanita wa tglnikah template paket status bayar tglpesan deadline catatan akadTgl akadJam akadLokasi akadLink resepsiTgl resepsiJam resepsiLokasi resepsiLink music quote quoteRef priaFather priaMother wanitaFather wanitaMother priaIg wanitaIg giftBank giftAcc giftName giftAddress cover priaPhoto wanitaPhoto stories gallery').split(' '));
  const clone = value => JSON.parse(JSON.stringify(value));
  function payload(order) {
    return Object.fromEntries(FIELDS.map(field => [field,order[field] ?? (['stories','gallery'].includes(field) ? [] : '')]));
  }
  function equal(a,b) { return JSON.stringify(payload(a)) === JSON.stringify(payload(b)); }
  function matches(row,patch) { return Object.keys(patch).every(key => JSON.stringify(row[key] ?? (['stories','gallery'].includes(key) ? [] : '')) === JSON.stringify(patch[key])); }
  const revision = value => Number.isSafeInteger(value) && value >= 0;
  class SyncEngine {
    constructor({storage,transport,online = () => true,onState = () => {},onAck = () => {},uuid = () => crypto.randomUUID(),now = () => Date.now()}) {
      Object.assign(this,{storage,transport,online,onState,onAck,uuid,now});
      this.owner = uuid(); this.jobs = new Map(); this.running = new Map(); this.states = new Map(); this.counter = 0;
      this.recover();
    }
    emit(id,phase,extra = {}) {
      const state = {id,phase,...extra}; this.states.set(id,state); this.onState(state); return state;
    }
    recover() {
      for (const key of this.jobs.keys()) if (!this.storage.getItem(key)) this.jobs.delete(key);
      for (let i=0;i<this.storage.length;i++) {
        const key = this.storage.key(i);
        if (!key?.startsWith(PREFIX)) continue;
        try {
          const job = JSON.parse(this.storage.getItem(key));
          if (job.version === 1 && job.key === key && typeof job.payload?.id === 'string' && (job.baseRevision === null || job.baseRevision === undefined || revision(job.baseRevision))) {
            this.jobs.set(key,job); this.counter = Math.max(this.counter,job.sequence || 0);
            this.emit(job.payload.id,job.conflict ? 'conflict' : 'queued',{job});
          }
        } catch { /* Never delete malformed recovery data automatically. */ }
      }
    }
    pending(id) { return [...this.jobs.values()].filter(job => job.payload.id === id).sort((a,b) => a.createdAt-b.createdAt || a.sequence-b.sequence || a.key.localeCompare(b.key)); }
    latest(id) { return this.pending(id).at(-1); }
    enqueue(order,baseRevision,baseOrder = {},changedKeys) {
      const data = payload(order);
      if (!data.id) throw new Error('ID pesanan tidak tersedia.');
      const own = this.pending(data.id).filter(job => job.owner === this.owner);
      const previous = own.at(-1);
      const expected = previous ? previous.baseRevision : baseRevision;
      const base = payload(baseOrder);
      const keys = new Set(changedKeys ? [...changedKeys].filter(field => FIELDS.includes(field)) : FIELDS.filter(field => JSON.stringify(data[field]) !== JSON.stringify(base[field])));
      for (const older of own) Object.keys(older.payload).forEach(key => keys.add(key));
      if (this.inFlight?.get(data.id)?.owner === this.owner) Object.keys(this.inFlight.get(data.id).payload).forEach(key => keys.add(key));
      keys.add('id');
      const patch = expected === null ? data : Object.fromEntries([...keys].map(key => [key,data[key]]));
      const job = {version:1,key:PREFIX+this.uuid(),owner:this.owner,sequence:++this.counter,createdAt:this.now(),payload:clone(patch),baseRevision:expected};
      if (previous?.conflict) { job.conflict = true; job.remote = previous.remote; }
      // Persist the new snapshot before removing an older one. A quota failure
      // leaves both the form and the preceding durable snapshot intact.
      this.storage.setItem(job.key,JSON.stringify(job)); this.jobs.set(job.key,job);
      for (const older of own) { this.storage.removeItem(older.key); this.jobs.delete(older.key); }
      this.emit(data.id,job.conflict ? 'conflict' : this.online() ? 'queued' : 'offline',{job});
      return job;
    }
    remove(job) {
      // Another page can have advanced metadata; never delete its replacement.
      const raw = this.storage.getItem(job.key);
      if (raw && raw === JSON.stringify(job)) this.storage.removeItem(job.key);
      this.jobs.delete(job.key);
    }
    async flush(id) {
      if (this.running.has(id)) return this.running.get(id);
      const task = this.drain(id); this.running.set(id,task);
      try { return await task; } finally {
        this.running.delete(id); this.inFlight?.delete(id);
        if (this.pending(id).length && this.states.get(id)?.phase === 'queued') queueMicrotask(() => this.flush(id));
      }
    }
    async drain(id) {
      while (this.pending(id).length) {
        const job = this.pending(id)[0];
        if (job.conflict) return this.emit(id,'conflict',{job,remote:job.remote});
        if (!this.online()) return this.emit(id,'offline',{job});
        this.emit(id,'syncing',{job});
        if (!this.inFlight) this.inFlight = new Map();
        this.inFlight.set(id,job);
        try {
          let row;
          if (job.baseRevision === undefined) {
            row = await this.transport.read(id);
            if (!row || !matches(row,job.payload)) return this.conflict(job,row);
          } else row = await this.transport.write(clone(job));
          if (!row || !revision(row.revision)) throw Object.assign(new Error('Kolom versi server belum siap.'),{setup:true});
          if (revision(job.baseRevision) && row.revision <= job.baseRevision) throw Object.assign(new Error('Trigger versi server belum aktif.'),{setup:true});
          // Only the same editing stream may advance past its own acknowledgement.
          // A different tab's changed payload remains a conflict even if queued later.
          for (const newer of this.pending(id)) {
            if (newer.key !== job.key && newer.owner === job.owner && newer.baseRevision === job.baseRevision) {
              newer.baseRevision = row.revision;
              this.storage.setItem(newer.key,JSON.stringify(newer));
            }
          }
          this.remove(job); this.onAck({id,row:clone(row),job});
          if (!this.pending(id).length) this.emit(id,'synced',{row,job});
        } catch (error) {
          if (error.conflict) {
            try {
              const row = await this.transport.read(id);
              // Network failure after a successful write is safely idempotent.
              if (row && matches(row,job.payload) && revision(row.revision)) {
                for (const newer of this.pending(id)) if (newer.key !== job.key && newer.owner === job.owner && newer.baseRevision === job.baseRevision) {
                  newer.baseRevision = row.revision; this.storage.setItem(newer.key,JSON.stringify(newer));
                }
                this.remove(job); this.onAck({id,row:clone(row),job});
                if (!this.pending(id).length) this.emit(id,'synced',{row,job});
                continue;
              }
              return this.conflict(job,row);
            } catch (readError) { return this.emit(id,'error',{job,error:readError.message}); }
          }
          return this.emit(id,error.setup ? 'setup' : !this.online() ? 'offline' : 'error',{job,error:error.message,retryable:!error.permanent});
        }
      }
    }
    conflict(job,remote) {
      // If typing replaced an in-flight job, attach the conflict to its newest
      // snapshot; never resurrect the older payload.
      const latest = this.pending(job.payload.id).filter(row => row.owner === job.owner).at(-1);
      if (!latest) return this.emit(job.payload.id,'idle');
      latest.conflict = true; latest.remote = remote ? clone(remote) : null;
      this.storage.setItem(latest.key,JSON.stringify(latest)); this.jobs.set(latest.key,latest);
      return this.emit(job.payload.id,'conflict',{job:latest,remote:latest.remote});
    }
    async useLocal(key) {
      const job = this.jobs.get(key);
      if (!job?.conflict) return;
      const current = await this.transport.read(job.payload.id);
      if (!current || !revision(current.revision) || current.revision !== job.remote?.revision) return this.conflict(job,current);
      if (job.baseRevision === null) throw new Error('ID ini dimiliki pesanan lain. Ekspor salinan lokal dan buat pesanan baru.');
      job.baseRevision = current.revision; delete job.conflict; delete job.remote;
      this.storage.setItem(key,JSON.stringify(job)); this.emit(job.payload.id,'queued',{job});
      return this.flush(job.payload.id);
    }
    backupAndDiscard(id) {
      const jobs = this.pending(id);
      if (jobs.length) this.storage.setItem('ns_backup_v1:'+this.uuid(),JSON.stringify({createdAt:this.now(),jobs}));
      jobs.forEach(job => this.remove(job)); this.emit(id,'discarded');
    }
    flushAll(force = false) {
      const ids = [...new Set([...this.jobs.values()].map(job => job.payload.id))];
      return Promise.all(ids.filter(id => force || !(['setup','conflict'].includes(this.states.get(id)?.phase) || (this.states.get(id)?.phase === 'error' && this.states.get(id)?.retryable === false))).map(id => this.flush(id)));
    }
  }
  function restTransport({base,key,fetcher = fetch}) {
    async function request(query,options = {}) {
      let response;
      try {
        response = await fetcher(`${base}/rest/v1/pesanan?${new URLSearchParams(query)}`,{
          ...options,signal:AbortSignal.timeout(15000),headers:{apikey:key,'Content-Type':'application/json',Prefer:'return=representation',...options.headers}
        });
      } catch { throw new Error('Koneksi cloud terputus atau melewati batas waktu.'); }
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        if (response.status === 409) throw Object.assign(new Error('Versi server berbeda.'),{conflict:true});
        if (body.code === '42703' || body.code === 'PGRST204') throw Object.assign(new Error('Kolom versi server belum tersedia.'),{setup:true});
        throw Object.assign(new Error(`Cloud menolak penyimpanan (${response.status}).`),{permanent:[400,401,403].includes(response.status)});
      }
      return response.json();
    }
    return {
      async read(id) { return (await request({id:'eq.'+id,select:'*',limit:'1'}))[0] || null; },
      async write(job) {
        const query = {select:'*'};
        if (job.baseRevision !== null) { query.id = 'eq.'+job.payload.id; query.revision = 'eq.'+job.baseRevision; }
        const body = Object.fromEntries(Object.entries(job.payload).filter(([key]) => FIELDS.includes(key)));
        const rows = await request(query,{method:job.baseRevision === null ? 'POST' : 'PATCH',body:JSON.stringify(body)});
        if (!rows.length) throw Object.assign(new Error('Pesanan berubah atau dihapus di server.'),{conflict:true});
        return rows[0];
      }
    };
  }
  const api = Object.freeze({SyncEngine,restTransport,payload,equal,matches,revision,PREFIX,FIELDS});
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NirkaSyncCore = api;
})(globalThis);
