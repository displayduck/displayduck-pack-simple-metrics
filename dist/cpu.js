const ee = () => typeof crypto < "u" && typeof crypto.randomUUID == "function" ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(36).slice(2)}`;
class te {
  constructor() {
    this.pending = /* @__PURE__ */ new Map(), this.subscribers = /* @__PURE__ */ new Map(), this.handleMessage = (t) => {
      const e = t.data;
      if (!(!e || typeof e != "object")) {
        if (e.kind === "response") {
          this.handleResponse(e);
          return;
        }
        e.kind === "push" && this.handlePush(e);
      }
    }, self.addEventListener("message", this.handleMessage);
  }
  call(t, e) {
    const s = ee(), a = { kind: "request", id: s, method: t, params: e };
    return new Promise((c, l) => {
      this.pending.set(s, { resolve: c, reject: l }), self.postMessage(a);
    });
  }
  emit(t, e) {
    const s = { kind: "event", method: t, params: e };
    self.postMessage(s);
  }
  subscribe(t, e) {
    let s = this.subscribers.get(t);
    return s || (s = /* @__PURE__ */ new Set(), this.subscribers.set(t, s)), s.add(e), () => {
      s?.delete(e);
    };
  }
  handleResponse(t) {
    const e = this.pending.get(t.id);
    e && (this.pending.delete(t.id), t.ok ? e.resolve(t.result) : e.reject(new Error(t.error ?? "RPC call failed.")));
  }
  handlePush(t) {
    const e = this.subscribers.get(t.channel);
    if (e?.size)
      for (const s of [...e])
        s(t.payload);
  }
}
let S = null;
const se = () => (S || (S = new te()), S), re = (r) => String(r ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;"), D = /* @__PURE__ */ new Set(), R = (r, t) => {
  try {
    return r.run(t);
  } catch (e) {
    return D.has(r.source) || (D.add(r.source), console.warn(`[DisplayDuck] Template expression failed: {{ ${r.source} }}`, e)), "";
  }
}, V = (r, t) => {
  let e = "";
  for (const s of r) {
    if (s.type === "text") {
      e += s.value;
      continue;
    }
    if (s.type === "expr") {
      e += re(R(s, t));
      continue;
    }
    if (s.type === "if") {
      R(s, t) && (e += V(s.children, t));
      continue;
    }
    const a = R(s, t);
    if (Array.isArray(a))
      for (const c of a) {
        const l = Object.create(t);
        l.__item = c, e += V(s.children, l);
      }
  }
  return e;
}, ie = (r, t) => V(r, t), ne = (r) => {
  if (typeof r != "function")
    return !1;
  const t = r;
  return t._isSignal === !0 && typeof t.set == "function" && typeof t.subscribe == "function";
}, b = (r) => {
  let t = r;
  const e = /* @__PURE__ */ new Set(), s = (() => t);
  return s._isSignal = !0, s.set = (a) => {
    if (!Object.is(t, a)) {
      t = a;
      for (const c of e)
        c(t);
    }
  }, s.update = (a) => {
    s.set(a(t));
  }, s.subscribe = (a) => (e.add(a), () => e.delete(a)), s;
}, ae = /* @__PURE__ */ new Set([
  // Worker/message-channel plumbing the RPC layer itself needs.
  "self",
  "postMessage",
  "addEventListener",
  "removeEventListener",
  "dispatchEvent",
  "onmessage",
  "onmessageerror",
  "onerror",
  "onunhandledrejection",
  "onrejectionhandled",
  "name",
  "close",
  // Timers / scheduling.
  "setTimeout",
  "clearTimeout",
  "setInterval",
  "clearInterval",
  "queueMicrotask",
  // Pure computation / encoding -- no network, no storage, no cross-context reach.
  "crypto",
  "Crypto",
  "CryptoKey",
  "SubtleCrypto",
  "TextEncoder",
  "TextDecoder",
  "structuredClone",
  "atob",
  "btoa",
  "URL",
  "URLSearchParams",
  "AbortController",
  "AbortSignal",
  // Pure string -> detached-tree parsing, no network/storage/rendering side
  // effects (parsed <script> tags are inert) -- safe to keep in a worker.
  "DOMParser",
  "XMLSerializer",
  "console",
  "performance",
  "Performance",
  "PerformanceEntry",
  "PerformanceMark",
  "PerformanceMeasure",
  // Standard ECMAScript built-ins.
  "Object",
  "Array",
  "Function",
  "Boolean",
  "Symbol",
  "Error",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
  "AggregateError",
  "Number",
  "BigInt",
  "Math",
  "Date",
  "String",
  "RegExp",
  "JSON",
  "Promise",
  "Proxy",
  "Reflect",
  "Map",
  "Set",
  "WeakMap",
  "WeakSet",
  "WeakRef",
  "FinalizationRegistry",
  "ArrayBuffer",
  "SharedArrayBuffer",
  "DataView",
  "Int8Array",
  "Uint8Array",
  "Uint8ClampedArray",
  "Int16Array",
  "Uint16Array",
  "Int32Array",
  "Uint32Array",
  "Float32Array",
  "Float64Array",
  "BigInt64Array",
  "BigUint64Array",
  "globalThis",
  "undefined",
  "NaN",
  "Infinity",
  "parseInt",
  "parseFloat",
  "isNaN",
  "isFinite",
  "encodeURIComponent",
  "decodeURIComponent",
  "encodeURI",
  "decodeURI"
]), oe = () => {
  const r = self;
  for (const t of Object.getOwnPropertyNames(r))
    if (!ae.has(t))
      try {
        delete r[t];
      } catch {
      }
};
oe();
const ce = (r, t) => {
  const e = [];
  for (const s of Object.keys(r)) {
    const a = r[s];
    ne(a) && e.push(a.subscribe(() => t()));
  }
  return () => {
    for (const s of e)
      s();
  };
}, le = (r, t) => new Proxy(
  { payload: t },
  {
    get(e, s) {
      if (typeof s != "string")
        return;
      if (s in e)
        return e[s];
      const a = r[s];
      return typeof a == "function" ? a.bind(r) : a;
    },
    has(e, s) {
      return typeof s != "string" ? !1 : s in e || s in r;
    }
  }
), z = "{{ASSETS}}", ue = /\{\{pack-install-path\}\}\/([^"')\s]+)/g, F = (r, t) => {
  const e = t.trim().replace(/^\.\/+/, "").replace(/^\/+/, "");
  return !r || !e ? t : `${r.replace(/\/+$/, "")}/${e}`;
}, N = (r, t) => {
  if (!t)
    return r;
  let e = r;
  return e.includes(z) && (e = e.replaceAll(z, t)), e.replace(ue, (s, a) => F(t, a));
};
class de {
  constructor(t, e) {
    this.rpc = t, this.selector = e;
  }
  setText(t) {
    this.rpc.emit("dom.setText", { selector: this.selector, text: t });
  }
  setAttribute(t, e) {
    this.rpc.emit("dom.setAttribute", { selector: this.selector, name: t, value: e });
  }
  removeAttribute(t) {
    this.rpc.emit("dom.removeAttribute", { selector: this.selector, name: t });
  }
  setStyle(t, e) {
    this.rpc.emit("dom.setStyle", { selector: this.selector, property: t, value: e });
  }
  addClass(...t) {
    this.rpc.emit("dom.addClass", { selector: this.selector, names: t });
  }
  removeClass(...t) {
    this.rpc.emit("dom.removeClass", { selector: this.selector, names: t });
  }
  toggleClass(t, e) {
    this.rpc.emit("dom.toggleClass", { selector: this.selector, name: t, on: e });
  }
  async getRect() {
    return this.rpc.call("dom.getRect", { selector: this.selector });
  }
}
let ge = class {
  get config() {
    return this._getConfig();
  }
  /** The full payload the host mounted this widget with (id, name,
   * directory, configuredWidgetId, config) -- most packs only need
   * `config`, but this is available for cases that need the widget's own
   * identity, e.g. distinguishing which manifest entry a shared bundle is
   * running as. */
  get payload() {
    return this._getPayload();
  }
  on(t, e, s) {
    return this._onRegister(t, e, s);
  }
  /** Pushed by the host's real ResizeObserver on the mount element -- a
   * worker can't do a synchronous getBoundingClientRect() read cheaply
   * (every read would be a round-trip), so this is push, not pull. */
  onResize(t) {
    return this._onResizeRegister(t);
  }
  /** Internal: called once by createWidgetClass() right after construction. */
  _attach(t) {
    this.dom = t.dom, this.assets = t.assets, this.network = t.network, this.media = t.media, this.audio = t.audio, this.metrics = t.metrics, this.storage = t.storage, this.permissions = t.permissions, this.app = t.app, this._getConfig = t.getConfig, this._getPayload = t.getPayload, this._onRegister = t.onRegister, this._onResizeRegister = t.onResizeRegister;
  }
};
const pe = (r, t) => {
  const e = se();
  let s = null, a = {}, c = {}, l = "", E = [], P = [], h = !1, m = !1, I = () => {
  };
  const v = /* @__PURE__ */ new Map();
  let C = null;
  const H = (i, n, o) => {
    let u = v.get(i);
    u || (u = /* @__PURE__ */ new Map(), v.set(i, u));
    let d = u.get(n);
    return d || (d = /* @__PURE__ */ new Set(), u.set(n, d), e.emit("on.register", { eventName: i, selector: n })), d.add(o), C ??= e.subscribe("dom-event", (k) => {
      const g = k, y = v.get(g.eventName)?.get(g.selector);
      if (y)
        for (const Z of [...y])
          Z(g);
    }), () => {
      d?.delete(o);
    };
  }, w = /* @__PURE__ */ new Set();
  let T = null;
  const W = (i) => (w.add(i), T ??= e.subscribe("resize", (n) => {
    const o = n;
    for (const u of [...w])
      u(o);
  }), () => {
    w.delete(i);
  }), j = {
    fetch: (i) => e.call("network.fetch", { url: i }),
    fetchAsDataUrl: (i) => e.call("network.fetchAsDataUrl", { url: i }),
    checkIframeEmbeddable: (i) => e.call("app.checkIframeEmbeddable", { url: i }),
    request: (i, n) => e.call("network.request", {
      url: i,
      method: n?.method ?? "GET",
      headers: n?.headers,
      body: n?.body
    })
  }, O = {
    get: (i) => e.call("storage.get", { key: i }),
    set: (i, n) => e.call("storage.set", { key: i, value: n }),
    remove: (i) => e.call("storage.remove", { key: i })
  }, x = /* @__PURE__ */ new Map();
  let U = null;
  const $ = {
    playHls: (i) => e.call("media.playHls", { url: i }),
    stop: () => e.call("media.stop"),
    setVolume: (i) => e.call("media.setVolume", { volume: i }),
    setMuted: (i) => e.call("media.setMuted", { muted: i }),
    on: (i, n) => {
      let o = x.get(i);
      return o || (o = /* @__PURE__ */ new Set(), x.set(i, o)), o.add(n), U ??= e.subscribe("media-event", (u) => {
        const { eventName: d, detail: k } = u, g = x.get(d);
        if (g)
          for (const y of [...g])
            y(k);
      }), () => {
        o?.delete(n);
      };
    }
  }, B = {
    listDevices: (i) => e.call("audio.listDevices", { vendor: i }),
    setVolume: (i, n, o) => e.call("audio.setVolume", { vendor: i, deviceId: n, volumePercent: o }),
    setMuted: (i, n, o) => e.call("audio.setMuted", { vendor: i, deviceId: n, muted: o })
  };
  let _ = null, f = null;
  const G = {
    subscribe: (i, n) => (f = n, _ ??= e.subscribe("metrics-update", (o) => {
      f?.(o);
    }), e.call("metrics.subscribe", { intervalMs: i }), () => {
      f = null, e.call("metrics.unsubscribe").catch(() => {
      });
    })
  }, K = {
    has: (i) => E.includes(i),
    get requested() {
      return P;
    }
  }, J = {
    setLoading: (i) => e.emit("app.setLoading", { loading: i }),
    focusView: () => e.call("app.focusView"),
    setRequireFocus: (i) => e.call("app.setRequireFocus", { required: i }),
    isViewFocused: () => e.call("app.isViewFocused"),
    switchView: (i) => e.call("app.switchView", { viewNumber: i })
  }, X = {
    query: (i) => new de(e, i)
  }, Q = {
    resolve: (i) => F(l, i)
  }, M = () => {
    if (h = !1, !s || m)
      return;
    const i = le(s, a), n = N(ie(t.template, i), l), o = N(t.styles, l);
    e.emit("render", { html: n, styles: o }), s.afterRender?.();
  }, Y = () => {
    h || m || (h = !0, queueMicrotask(() => {
      !m && h && M();
    }));
  };
  e.subscribe("init", (i) => {
    const n = i;
    a = n.payload ?? {}, c = n.config ?? {}, l = n.assetsBaseUrl ?? "", E = n.grantedPermissions ?? [], P = n.requestedPermissions ?? [], s = new r(), s._attach({
      dom: X,
      assets: Q,
      network: j,
      media: $,
      audio: B,
      metrics: G,
      storage: O,
      permissions: K,
      app: J,
      getConfig: () => c,
      getPayload: () => a,
      onRegister: H,
      onResizeRegister: W
    }), I = ce(s, Y), s.onInit?.(), M();
  }), e.subscribe("payload-update", (i) => {
    const n = i;
    a = n.payload ?? {}, c = n.config ?? {}, s?.onUpdate?.(a), M();
  }), e.subscribe("destroy", () => {
    m = !0, h = !1, I(), C?.(), T?.(), U?.(), _?.(), f && (f = null, e.call("metrics.unsubscribe").catch(() => {
    })), s?.onDestroy?.();
  }), e.emit("ready");
}, L = (r, t, e) => Math.max(t, Math.min(e, r)), A = (r) => `${Math.round(L(r, 0, 100))}%`, he = 2 * Math.PI * 45;
let fe = class extends ge {
  constructor() {
    super(...arguments), this.gaugeMax = b(100), this.gaugeValue = b(0), this.primaryValue = b("--"), this.secondaryValue = b(""), this.unsubscribeMetrics = null, this.previousInterval = 0;
  }
  onInit() {
    this.previousInterval = this.readInterval(), this.unsubscribeMetrics = this.metrics.subscribe(this.previousInterval, (t) => {
      this.applyMetrics(t);
    });
  }
  onUpdate() {
    const t = this.readInterval();
    t !== this.previousInterval && (this.previousInterval = t, this.unsubscribeMetrics?.(), this.unsubscribeMetrics = this.metrics.subscribe(t, (e) => {
      this.applyMetrics(e);
    }));
  }
  onDestroy() {
    this.unsubscribeMetrics?.(), this.unsubscribeMetrics = null;
  }
  showValue() {
    return this.config.showValue !== !1;
  }
  gaugeStrokeDashoffset() {
    const t = this.gaugeMax(), e = t > 0 ? L(this.gaugeValue() / t * 100, 0, 100) : 0;
    return he * (1 - e / 100);
  }
  iconClass() {
    switch (this.readMetricType()) {
      case "memory":
        return "fas fa-memory";
      case "gpu":
        return "fas fa-display";
      default:
        return "fas fa-microchip";
    }
  }
  applyMetrics(t) {
    switch (this.readMetricType()) {
      case "memory": {
        const e = Number(t.memoryUsedPercent ?? 0);
        this.gaugeMax.set(100), this.gaugeValue.set(e), this.primaryValue.set(A(e)), this.secondaryValue.set(`of ${this.formatTotalMemory(Number(t.memoryTotalBytes ?? 0))}`);
        break;
      }
      case "gpu": {
        const e = Number(t.gpuPercent ?? 0);
        this.gaugeMax.set(100), this.gaugeValue.set(e), this.primaryValue.set(A(e)), this.secondaryValue.set("GPU");
        break;
      }
      default: {
        const e = Number(t.cpuPercent ?? 0);
        this.gaugeMax.set(100), this.gaugeValue.set(e), this.primaryValue.set(A(e)), this.secondaryValue.set("CPU");
      }
    }
  }
  readMetricType() {
    const t = [this.payload.id, this.payload.name].filter((s) => typeof s == "string").join(" ").toLowerCase();
    if (t.includes("memory")) return "memory";
    if (t.includes("gpu")) return "gpu";
    if (t.includes("cpu")) return "cpu";
    const e = this.config;
    return e.metricType === "memory" || e.metricType === "gpu" ? e.metricType : "cpu";
  }
  readInterval() {
    const t = Number(this.config.interval ?? 1e3);
    return Number.isFinite(t) && t > 0 ? Math.max(250, Math.round(t)) : 1e3;
  }
  formatTotalMemory(t) {
    const e = t / 1048576;
    return e >= 1024 * 1024 ? `${(e / (1024 * 1024)).toFixed(2)} TB` : e >= 1024 ? `${(e / 1024).toFixed(1)} GB` : `${e.toFixed(0)} MB`;
  }
};
const p = (r, t) => t in r ? r : globalThis, me = [
  { type: "text", value: `<div class="d-flex gauge-container">
  <div class="gauge">
    <svg viewBox="0 0 100 100" class="gauge-svg">
      <circle class="gauge-track" cx="50" cy="50" r="45"></circle>
      <circle class="gauge-fill" cx="50" cy="50" r="45"
        stroke-dasharray="282.7433"
        stroke-dashoffset="` },
  { type: "expr", source: "gaugeStrokeDashoffset()", run: (r) => p(r, "gaugeStrokeDashoffset").gaugeStrokeDashoffset() },
  { type: "text", value: `"></circle>
    </svg>
  </div>
  <div class="textblock-wrapper ` },
  { type: "expr", source: "showValue() ? 'show-value' : ''", run: (r) => p(r, "showValue").showValue() ? "show-value" : "" },
  { type: "text", value: `">
    <div class="metric-content">
      <i class="metric-icon ` },
  { type: "expr", source: "iconClass()", run: (r) => p(r, "iconClass").iconClass() },
  { type: "text", value: `"></i>
      ` },
  { type: "if", source: "showValue()", run: (r) => p(r, "showValue").showValue(), children: [
    { type: "text", value: `
        <div class="metric-primary">` },
    { type: "expr", source: "primaryValue()", run: (r) => p(r, "primaryValue").primaryValue() },
    { type: "text", value: `</div>
        <div class="metric-secondary">` },
    { type: "expr", source: "secondaryValue()", run: (r) => p(r, "secondaryValue").secondaryValue() },
    { type: "text", value: `</div>
      ` }
  ] },
  { type: "text", value: `
    </div>
  </div>
</div>
` }
], ye = ".gauge-container{position:relative;display:flex;align-items:center;justify-content:center;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden;color:var(--color-primary, #fff);container-type:size;font-size:calc((var(--host-width) + var(--host-height)) / 15)}.gauge-container .gauge{position:absolute;inset:0;z-index:0;display:block;width:100%;height:100%;pointer-events:none}.gauge-container .gauge svg{display:block;width:100%!important;height:100%!important;min-width:100%;min-height:100%;overflow:visible!important}.gauge-container .gauge .gauge-svg{transform:rotate(-90deg)}.gauge-container .gauge .gauge-track{fill:none;stroke:#fff3;stroke-width:8}.gauge-container .gauge .gauge-fill{fill:none;stroke:var(--color-primary, #fff);stroke-width:8;stroke-linecap:round;transition:stroke-dashoffset .5s ease}.gauge-container .textblock-wrapper{position:absolute;inset:0;z-index:1;display:flex;align-items:center;justify-content:center;pointer-events:none}.gauge-container .textblock-wrapper .metric-content{display:flex;align-items:center;justify-content:center;flex-direction:column;gap:.15em;max-width:90%;font-size:1em;text-align:center;opacity:0}.gauge-container .textblock-wrapper.show-value .metric-content{opacity:1}.gauge-container .metric-icon{font-size:1.4em}.gauge-container .metric-primary{font-weight:700}.gauge-container .metric-secondary{max-width:100%;overflow:hidden;font-size:.7em;opacity:.8;text-overflow:ellipsis;white-space:nowrap}", q = pe(fe, { template: me, styles: ye }), be = q, xe = { DisplayDuckWidget: q, Widget: be };
export {
  q as DisplayDuckWidget,
  be as Widget,
  xe as default
};
