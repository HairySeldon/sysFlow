var ng = Object.defineProperty;
var Ig = (e, t, o) => t in e ? ng(e, t, { enumerable: !0, configurable: !0, writable: !0, value: o }) : e[t] = o;
var Ut = (e, t, o) => Ig(e, typeof t != "symbol" ? t + "" : t, o);
import { useState as bt, useRef as Bt, useCallback as et, useEffect as Pt, useMemo as ie } from "react";
import { jsxs as at, jsx as U, Fragment as re } from "react/jsx-runtime";
function sg(e, t, o, r) {
  const g = (h) => {
    const l = o.find(
      (c) => c.sourceId === t && c.sourcePortId === h || c.targetId === t && c.targetPortId === h
    );
    if (!l) return null;
    const I = l.sourceId === t ? l.targetId : l.sourceId, C = r[I];
    return C ? { x: C.x + C.width / 2, y: C.y + C.height / 2 } : null;
  };
  ["left", "right"].forEach((h) => {
    e[h].sort((l, I) => {
      var f, B;
      const C = ((f = g(l.id)) == null ? void 0 : f.y) ?? 0, c = ((B = g(I.id)) == null ? void 0 : B.y) ?? 0;
      return C - c;
    });
  }), ["top", "bottom"].forEach((h) => {
    e[h].sort((l, I) => {
      var f, B;
      const C = ((f = g(l.id)) == null ? void 0 : f.x) ?? 0, c = ((B = g(I.id)) == null ? void 0 : B.x) ?? 0;
      return C - c;
    });
  });
}
function Cg(e, t, o, r, g, h) {
  if (!g || !h)
    return o ? "left" : "right";
  const l = r.find(
    (B) => o ? B.targetId === e && B.targetPortId === t : B.sourceId === e && B.sourcePortId === t
  );
  if (!l) return o ? "left" : "right";
  const I = o ? l.sourceId : l.targetId, C = g[I];
  if (!C) return o ? "left" : "right";
  const c = C.x + C.width / 2 - (h.x + h.width / 2), f = C.y + C.height / 2 - (h.y + h.height / 2);
  return Math.abs(c) > Math.abs(f) ? c > 0 ? "right" : "left" : f > 0 ? "bottom" : "top";
}
function Mt(e, t, o = "LR", r, g) {
  const h = /* @__PURE__ */ new Map();
  if (!e || !t || !e.ports || e.ports.length === 0)
    return h;
  const l = (g == null ? void 0 : g.direction) || o, I = l === "TB" || l === "BT", C = (g == null ? void 0 : g.mode) || (I ? "strict-flow" : "perimeter-optimized"), c = r ? Array.isArray(r) ? r : Object.values(r) : [], f = {
    left: [],
    right: [],
    top: [],
    bottom: []
  }, B = new Set(
    c.filter((w) => w.targetId === e.id).map((w) => w.targetPortId)
  );
  new Set(
    c.filter((w) => w.sourceId === e.id).map((w) => w.sourcePortId)
  ), e.ports.forEach((w) => {
    let D = w.side || "auto";
    if (D !== "auto") {
      f[D].push(w);
      return;
    }
    if (C === "strict-flow") {
      const W = B.has(w.id) || w.label.toLowerCase().includes("in");
      switch (l) {
        case "BT":
          D = W ? "bottom" : "top";
          break;
        case "TB":
          D = W ? "top" : "bottom";
          break;
        case "RL":
          D = W ? "right" : "left";
          break;
        case "LR":
        default:
          D = W ? "left" : "right";
          break;
      }
    } else
      D = Cg(
        e.id,
        w.id,
        B.has(w.id),
        c,
        g == null ? void 0 : g.nodeLayouts,
        t
      );
    f[D].push(w);
  }), C === "perimeter-optimized" && (g != null && g.nodeLayouts) && sg(f, e.id, c, g.nodeLayouts);
  const G = (w, D) => {
    const W = w.length;
    w.forEach((d, n) => {
      let y = 0, s = 0;
      D === "left" || D === "right" ? (s = t.height / (W + 1) * (n + 1), y = D === "left" ? 0 : t.width) : (y = t.width / (W + 1) * (n + 1), s = D === "top" ? 0 : t.height), h.set(d.id, {
        portId: d.id,
        side: D,
        localX: y,
        localY: s,
        worldX: t.x + y,
        worldY: t.y + s
      });
    });
  };
  return G(f.left, "left"), G(f.right, "right"), G(f.top, "top"), G(f.bottom, "bottom"), h;
}
function Se(e) {
  const t = {}, o = (r) => {
    var h;
    const g = e.nodes[r];
    return new Set(((h = g == null ? void 0 : g.ports) == null ? void 0 : h.map((l) => l.id)) || []);
  };
  for (const [r, g] of Object.entries(e.edges)) {
    const h = o(g.sourceId), l = o(g.targetId), I = h.has(g.sourcePortId), C = l.has(g.targetPortId);
    I && C && (t[r] = g);
  }
  return {
    ...e,
    edges: t
  };
}
class Ae {
  /**
   * Brandes-Kopf secondary-axis coordinate assignment.
   * Returns top-left secondary-axis coordinates for every node (including dummies).
   */
  static assignBrandesKopf(t) {
    const { layers: o, adjList: r, inAdjList: g, dummyIds: h, getBreadth: l, secondaryGap: I, getGap: C } = t, c = /* @__PURE__ */ new Map();
    if (o.length === 0) return c;
    const f = /* @__PURE__ */ new Map();
    o.forEach((s) => s.forEach((a, b) => f.set(a, b)));
    const B = (s, a) => h.has(s) && h.has(a), G = /* @__PURE__ */ new Set();
    for (let s = 0; s < o.length - 1; s++) {
      const a = o[s], b = o[s + 1];
      let p = 0, K = 0;
      for (let Y = 0; Y < b.length; Y++) {
        const u = b[Y];
        let m = null;
        if (h.has(u)) {
          for (const A of g.get(u) || [])
            if (B(A, u)) {
              m = A;
              break;
            }
        }
        if (Y === b.length - 1 || m !== null) {
          const A = m !== null ? f.get(m) : a.length - 1;
          for (let S = K; S <= Y; S++) {
            const Q = b[S];
            for (const Z of g.get(Q) || []) {
              const x = f.get(Z);
              x !== void 0 && (x < p || x > A) && !B(Z, Q) && G.add(`${Z}->${Q}`);
            }
          }
          K = Y + 1, p = A;
        }
      }
    }
    const w = (s, a) => G.has(`${s}->${a}`) || G.has(`${a}->${s}`), D = (s, a) => {
      const b = C ? C(s, a) : I;
      return l(s) / 2 + b + l(a) / 2;
    }, W = (s, a) => {
      const b = s === "down" ? [...o] : [...o].reverse(), p = a === "left" ? b : b.map((v) => [...v].reverse()), K = s === "down" ? g : r, Y = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
      p.forEach((v, M) => {
        v.forEach((It, st) => {
          Y.set(It, st), u.set(It, M);
        });
      });
      const m = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map();
      for (const v of p)
        for (const M of v)
          m.set(M, M), A.set(M, M);
      for (let v = 1; v < p.length; v++) {
        const M = new Set(p[v - 1]);
        let It = -1;
        for (const st of p[v]) {
          const ft = Array.from(K.get(st) || []).filter((dt) => M.has(dt)).sort((dt, E) => Y.get(dt) - Y.get(E)), tt = ft.length;
          if (tt === 0) continue;
          const yt = Math.floor((tt - 1) / 2), Kt = Math.floor(tt / 2), it = yt === Kt ? [yt] : [yt, Kt];
          for (const dt of it) {
            const E = ft[dt], P = Y.get(E);
            if (A.get(st) === st && !w(E, st) && It < P) {
              A.set(E, st), m.set(st, m.get(E)), A.set(st, m.get(st)), It = P;
              break;
            }
          }
        }
      }
      const S = /* @__PURE__ */ new Map(), Q = /* @__PURE__ */ new Map(), Z = /* @__PURE__ */ new Map(), x = /* @__PURE__ */ new Map();
      for (const v of p)
        for (const M of v)
          S.set(M, M), Q.set(M, 1 / 0), m.get(M) === M && x.set(M, /* @__PURE__ */ new Set());
      const V = (v) => {
        if (Z.has(v)) return;
        Z.set(v, 0);
        let M = v;
        do {
          const It = Y.get(M);
          if (It > 0) {
            const st = p[u.get(M)][It - 1], ft = m.get(st);
            V(ft), S.get(v) === v && S.set(v, S.get(ft));
            const tt = D(st, M);
            Z.set(v, Math.max(Z.get(v), Z.get(ft) + tt)), ft !== v && x.get(ft).add(v);
          }
          M = A.get(M);
        } while (M !== v);
      };
      for (const v of p)
        for (const M of v)
          m.get(M) === M && V(M);
      const H = Array.from(x.keys()), j = /* @__PURE__ */ new Set(), $ = [], T = (v) => {
        if (!j.has(v)) {
          j.add(v);
          for (const M of x.get(v) || []) T(M);
          $.push(v);
        }
      };
      for (const v of H) T(v);
      for (const v of $) {
        if (x.get(v).size === 0) continue;
        let M = 1 / 0, It = v;
        do {
          const st = p[u.get(It)], ft = Y.get(It);
          if (ft < st.length - 1) {
            const tt = st[ft + 1], yt = m.get(tt);
            if (yt !== v) {
              const Kt = Z.get(yt) - Z.get(v) - D(It, tt);
              M = Math.min(M, Kt);
            }
          }
          It = A.get(It);
        } while (It !== v);
        M > 0 && Number.isFinite(M) && (S.get(v) !== v || H.every((st) => !x.get(st).has(v))) && Z.set(v, Z.get(v) + M);
      }
      const _ = /* @__PURE__ */ new Map();
      for (const v of p)
        for (const M of v) {
          const It = Z.get(m.get(M));
          _.set(M, a === "left" ? It : -It);
        }
      return _;
    }, d = [
      { centers: W("down", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: W("down", "right"), hDir: "right", minL: 0, maxR: 0 },
      { centers: W("up", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: W("up", "right"), hDir: "right", minL: 0, maxR: 0 }
    ];
    let n = 1 / 0, y = d[0];
    for (const s of d) {
      let a = 1 / 0, b = -1 / 0;
      for (const [K, Y] of s.centers.entries()) {
        const u = l(K) / 2;
        a = Math.min(a, Y - u), b = Math.max(b, Y + u);
      }
      s.minL = a, s.maxR = b;
      const p = b - a;
      p < n && (n = p, y = s);
    }
    for (const s of d) {
      const a = s.hDir === "left" ? y.minL - s.minL : y.maxR - s.maxR;
      if (a !== 0)
        for (const [b, p] of s.centers.entries())
          s.centers.set(b, p + a);
    }
    for (const s of o)
      for (const a of s) {
        const b = d.map((K) => K.centers.get(a)).sort((K, Y) => K - Y), p = (b[1] + b[2]) / 2;
        c.set(a, p - l(a) / 2);
      }
    return c;
  }
  static assignDynamicPortSides(t, o, r) {
    var h, l;
    const g = (I) => o[I] || r[I];
    for (const I of Object.values(t.edges)) {
      const C = g(I.sourceId), c = g(I.targetId);
      if (!C || !c) continue;
      const f = t.nodes[I.sourceId] || t.containers[I.sourceId], B = t.nodes[I.targetId] || t.containers[I.targetId], G = c.x + c.width / 2 - (C.x + C.width / 2), w = c.y + c.height / 2 - (C.y + C.height / 2), D = Math.abs(G) > Math.abs(w) * 1.25, W = (h = f == null ? void 0 : f.ports) == null ? void 0 : h.find((n) => n.id === I.sourcePortId);
      W && (!W.side || W.side === "auto") && (D ? W.side = G >= 0 ? "right" : "left" : W.side = w >= 0 ? "bottom" : "top");
      const d = (l = B == null ? void 0 : B.ports) == null ? void 0 : l.find((n) => n.id === I.targetPortId);
      d && (!d.side || d.side === "auto") && (D ? d.side = G >= 0 ? "left" : "right" : d.side = w >= 0 ? "top" : "bottom");
    }
  }
}
const Ke = 22, pe = 18, Ge = 38, de = 210, Ze = 36, ig = 180, dg = 54, Le = 260, ke = 160;
class le {
  static execute(t, o, r) {
    var d;
    const g = {}, h = {}, l = (n) => {
      var a, b, p, K, Y;
      const y = !!t.containers[n], s = !!((a = t.containers[n]) != null && a.collapsed);
      return y && s ? { width: de, height: Ze } : y && !s ? {
        width: ((b = r.get(n)) == null ? void 0 : b.width) || Le,
        height: ((p = r.get(n)) == null ? void 0 : p.height) || ke
      } : {
        width: ((K = r.get(n)) == null ? void 0 : K.width) || ig,
        height: ((Y = r.get(n)) == null ? void 0 : Y.height) || dg
      };
    }, I = /* @__PURE__ */ new Map();
    for (const [n, y] of Object.entries(t.nodes)) {
      const s = y.parentId ?? null;
      I.has(s) || I.set(s, []), I.get(s).push(n);
    }
    for (const [n, y] of Object.entries(t.containers)) {
      const s = y.parentId ?? null;
      I.has(s) || I.set(s, []), I.get(s).push(n);
    }
    const C = le.getContainerDepths(t), c = Object.keys(t.containers).sort(
      (n, y) => (C.get(y) || 0) - (C.get(n) || 0)
    ), f = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map(), G = (n) => f.has(n) ? f.get(n) : l(n);
    for (const n of c) {
      if (!!((d = t.containers[n]) != null && d.collapsed)) {
        f.set(n, {
          width: de,
          height: Ze
        });
        continue;
      }
      const s = I.get(n) || [];
      if (s.length === 0) {
        f.set(n, {
          width: Le,
          height: ke
        });
        continue;
      }
      const a = o.arrange(n, s, t, G);
      for (const K of a.boxes)
        B.set(K.id, K);
      const b = Math.max(a.width + Ke * 2, de), p = a.height + Ge + pe * 2;
      f.set(n, { width: b, height: p });
    }
    const w = I.get(null) || [];
    let D = [];
    w.length > 0 && (D = o.arrange(null, w, t, G).boxes.map((y) => ({
      ...y,
      localX: y.localX + 60,
      localY: y.localY + 60
    })));
    const W = (n, y, s, a, b) => {
      var Y;
      const p = !!t.containers[n], K = { id: n, x: y, y: s, width: a, height: b };
      if (p) {
        if (h[n] = K, (Y = t.containers[n]) != null && Y.collapsed) return;
        const u = y + Ke, m = s + Ge + pe, A = I.get(n) || [];
        for (const S of A) {
          const Q = B.get(S);
          Q && W(
            S,
            u + Q.localX,
            m + Q.localY,
            Q.width,
            Q.height
          );
        }
      } else
        g[n] = K;
    };
    for (const n of D)
      W(n.id, n.localX, n.localY, n.width, n.height);
    return Ae.assignDynamicPortSides(t, g, h), { nodes: g, containers: h };
  }
  static getContainerDepths(t) {
    const o = /* @__PURE__ */ new Map(), r = (g) => {
      var I;
      if (o.has(g)) return o.get(g);
      const h = (I = t.containers[g]) == null ? void 0 : I.parentId;
      if (!h || !t.containers[h])
        return o.set(g, 0), 0;
      const l = 1 + r(h);
      return o.set(g, l), l;
    };
    for (const g of Object.keys(t.containers))
      r(g);
    return o;
  }
}
const Qt = 32, xe = 24;
class cg {
  constructor(t = 1.55) {
    this.targetAspect = t;
  }
  arrange(t, o, r, g) {
    if (o.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const h = o.map((I) => {
      const C = g(I);
      return { id: I, width: C.width, height: C.height };
    }), l = this.findBestTightPacking(h, this.targetAspect);
    return { width: l.width, height: l.height, boxes: l.boxes };
  }
  findBestTightPacking(t, o) {
    if (t.length === 1)
      return {
        width: t[0].width,
        height: t[0].height,
        boxes: [{ id: t[0].id, localX: 0, localY: 0, width: t[0].width, height: t[0].height }],
        score: 0
      };
    const r = t.reduce((B, G) => B + G.width * G.height, 0), g = Math.max(...t.map((B) => B.width)), h = [...t].sort((B, G) => G.width - B.width), l = /* @__PURE__ */ new Set(), I = t.reduce((B, G) => B + G.width, 0) + (t.length - 1) * Qt;
    l.add(I), l.add(g);
    const C = Math.max(g, Math.sqrt(r * o));
    l.add(C), l.add(C * 0.85), l.add(C * 1.15);
    const c = Math.min(t.length, 6);
    for (let B = 2; B <= c; B++) {
      let G = 0;
      for (let w = 0; w < B && w < h.length; w++)
        G += h[w].width;
      G += (B - 1) * Qt, G >= g && l.add(G);
    }
    let f = null;
    for (const B of l) {
      const G = this.simulateSkylinePacking(t, B), w = G.width * G.height, D = Math.max(0, w - r), W = G.width / Math.max(1, G.height), d = Math.abs(Math.log(W / o)), n = D / r * 2 + d * 0.25;
      G.score = n, (!f || n < f.score) && (f = G);
    }
    return f;
  }
  simulateSkylinePacking(t, o) {
    const r = [...t].sort((C, c) => c.height - C.height), g = [{ x: 0, width: o, y: 0 }], h = [];
    for (const C of r) {
      let c = 1 / 0, f = -1;
      for (let n = 0; n < g.length; n++) {
        if (g[n].x + C.width > o) continue;
        let s = 0, a = 0;
        for (let b = n; b < g.length && a < C.width; b++)
          s = Math.max(s, g[b].y), a += g[b].width;
        s < c && (c = s, f = n);
      }
      if (f === -1) {
        const n = Math.max(...g.map((s) => s.y)), y = n === 0 ? 0 : n + xe;
        h.push({ id: C.id, localX: 0, localY: y, width: C.width, height: C.height }), g.length = 0, g.push({ x: 0, width: C.width + Qt, y: y + C.height }), o > C.width + Qt && g.push({
          x: C.width + Qt,
          width: o - (C.width + Qt),
          y: 0
        });
        continue;
      }
      const B = g[f].x, G = c === 0 ? 0 : c + xe;
      h.push({ id: C.id, localX: B, localY: G, width: C.width, height: C.height });
      const w = C.width + Qt, D = G + C.height, W = { x: B, width: w, y: D }, d = [];
      for (const n of g)
        n.x + n.width <= B || n.x >= B + w ? d.push(n) : (n.x < B && d.push({ x: n.x, width: B - n.x, y: n.y }), n.x + n.width > B + w && d.push({
          x: B + w,
          width: n.x + n.width - (B + w),
          y: n.y
        }));
      d.push(W), d.sort((n, y) => n.x - y.x), g.length = 0, g.push(...d);
    }
    const l = Math.max(...h.map((C) => C.localX + C.width), 0), I = Math.max(...h.map((C) => C.localY + C.height), 0);
    return { width: l, height: I, boxes: h, score: 0 };
  }
}
class ae {
  static decouple(t, o) {
    const r = Object.values(t.edges).filter(
      (g) => o.has(g.sourceId) && o.has(g.targetId)
    );
    return ae.decoupleSubgraph(Array.from(o), r);
  }
  static decoupleSubgraph(t, o) {
    const r = new Set(t), g = /* @__PURE__ */ new Map();
    for (const c of t)
      g.set(c, /* @__PURE__ */ new Set());
    for (const c of o)
      c.sourceId !== c.targetId && r.has(c.sourceId) && r.has(c.targetId) && g.get(c.sourceId).add(c.targetId);
    const h = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set(), I = /* @__PURE__ */ new Set(), C = (c) => {
      h.add(c), l.add(c);
      const f = Array.from(g.get(c) || []);
      for (const B of f)
        h.has(B) ? l.has(B) && (g.get(c).delete(B), g.get(B).add(c), I.add(`${c}->${B}`)) : C(B);
      l.delete(c);
    };
    for (const c of t)
      h.has(c) || C(c);
    return {
      adjList: g,
      reversedEdges: I,
      allEntityIds: [...t]
    };
  }
}
class rg {
  static assignLayers(t, o, r = "asap") {
    var l;
    const g = /* @__PURE__ */ new Map();
    if (r === "alap") {
      const I = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map();
      for (const G of t)
        I.set(G, 0), C.set(G, []);
      for (const [G, w] of o.entries()) {
        I.set(G, w.size);
        for (const D of w)
          (l = C.get(D)) == null || l.push(G);
      }
      const c = /* @__PURE__ */ new Map(), f = t.filter((G) => (I.get(G) || 0) === 0);
      for (const G of f) c.set(G, 0);
      for (; f.length > 0; ) {
        const G = f.shift(), w = c.get(G) || 0;
        for (const D of C.get(G) || []) {
          c.set(D, Math.max(c.get(D) || 0, w + 1));
          const W = (I.get(D) || 1) - 1;
          I.set(D, W), W === 0 && f.push(D);
        }
      }
      let B = 0;
      for (const G of c.values()) B = Math.max(B, G);
      for (const G of t) {
        const w = c.get(G) ?? B;
        g.set(G, B - w);
      }
    } else {
      const I = /* @__PURE__ */ new Map();
      for (const c of t) I.set(c, 0);
      for (const c of o.values())
        for (const f of c)
          I.set(f, (I.get(f) || 0) + 1);
      const C = [];
      for (const c of t)
        (I.get(c) || 0) === 0 && (g.set(c, 0), C.push(c));
      for (; C.length > 0; ) {
        const c = C.shift(), f = g.get(c) || 0;
        for (const B of o.get(c) || []) {
          g.set(B, Math.max(g.get(B) ?? 0, f + 1));
          const G = (I.get(B) || 1) - 1;
          I.set(B, G), G === 0 && C.push(B);
        }
      }
      for (const c of t)
        g.has(c) || g.set(c, 0);
    }
    const h = /* @__PURE__ */ new Map();
    for (const [I, C] of g.entries())
      h.has(C) || h.set(C, []), h.get(C).push(I);
    return h;
  }
}
const Ag = 70, kt = 28, He = 48, Ee = 60, Dt = 22, vt = 18, $t = 38, ee = 210, lg = 36, ag = 260, ug = 160, hg = 180, fg = 54;
class Bg {
  static execute(t, o, r = {}) {
    const g = {}, h = {}, l = r.direction ?? "TB", I = l === "TB" || l === "BT", C = bg(t), c = [], f = /* @__PURE__ */ new Set();
    for (const n of Object.keys(t.nodes))
      Ye(n, t) || (c.push(n), f.add(n));
    for (const [n, y] of Object.entries(t.containers)) {
      if (Ye(n, t)) continue;
      const s = C.get(n) || [];
      (y.collapsed || s.length === 0) && (c.push(n), f.add(n));
    }
    if (c.length === 0)
      return { nodes: g, containers: h };
    const B = (n) => {
      var s, a, b, p;
      const y = t.containers[n];
      return y ? y.collapsed ? { width: ee, height: lg } : {
        width: ((s = o.get(n)) == null ? void 0 : s.width) || ag,
        height: ((a = o.get(n)) == null ? void 0 : a.height) || ug
      } : {
        width: ((b = o.get(n)) == null ? void 0 : b.width) || hg,
        height: ((p = o.get(n)) == null ? void 0 : p.height) || fg
      };
    }, G = [], w = /* @__PURE__ */ new Set();
    for (const n of Object.values(t.edges)) {
      const y = De(n.sourceId, f, C, t), s = De(n.targetId, f, C, t);
      if (y && s && y !== s) {
        const a = `${y}->${s}`;
        w.has(a) || (w.add(a), G.push({ sourceId: y, targetId: s }));
      }
    }
    const D = wg(c, G, t);
    let W = Ee, d = Ee;
    for (const n of D) {
      const y = new Set(n), s = G.filter(
        (b) => y.has(b.sourceId) && y.has(b.targetId)
      ), a = yg(
        n,
        s,
        t,
        C,
        B,
        r
      );
      for (const b of a.nodeBoxes)
        g[b.id] = {
          id: b.id,
          x: W + b.localX,
          y: d + b.localY,
          width: b.width,
          height: b.height
        };
      for (const b of a.containerBoxes)
        h[b.id] = {
          id: b.id,
          x: W + b.localX,
          y: d + b.localY,
          width: b.width,
          height: b.height
        };
      I ? W += a.width + He : d += a.height + He;
    }
    return Ae.assignDynamicPortSides(t, g, h), { nodes: g, containers: h };
  }
}
function yg(e, t, o, r, g, h) {
  const l = h.direction ?? "TB", I = l === "TB" || l === "BT", C = l === "BT" || l === "RL", { adjList: c } = ae.decoupleSubgraph(e, t), f = rg.assignLayers(
    e,
    c,
    C ? "alap" : "asap"
  ), B = /* @__PURE__ */ new Map();
  for (const [E, P] of f.entries())
    for (const O of P) B.set(O, E);
  const G = /* @__PURE__ */ new Set(), w = /* @__PURE__ */ new Map(), D = /* @__PURE__ */ new Map(), W = /* @__PURE__ */ new Map(), d = (E) => {
    D.has(E) || D.set(E, /* @__PURE__ */ new Set()), W.has(E) || W.set(E, /* @__PURE__ */ new Set());
  };
  for (const E of e) d(E);
  let n = 0;
  for (const [E, P] of c.entries()) {
    const O = B.get(E);
    for (const R of P) {
      const q = B.get(R);
      if (q - O <= 1)
        D.get(E).add(R), W.get(R).add(E);
      else {
        const F = Sg(E, R, o, w), rt = F.length > 0 ? F[F.length - 1] : null;
        let N = E;
        const Ct = n++;
        for (let ot = O + 1; ot < q; ot++) {
          const gt = `__dummy_${Ct}_${ot}`;
          G.add(gt), w.set(gt, rt), d(gt), f.has(ot) || f.set(ot, []), f.get(ot).push(gt), B.set(gt, ot), D.get(N).add(gt), W.get(gt).add(N), N = gt;
        }
        D.get(N).add(R), W.get(R).add(N);
      }
    }
  }
  const y = Array.from(f.keys()).sort((E, P) => E - P), s = /* @__PURE__ */ new Map();
  for (const E of y) {
    const P = f.get(E) || [], O = /* @__PURE__ */ new Map();
    P.forEach((R, q) => O.set(R, q)), s.set(
      E,
      ce(P, O, o, w)
    );
  }
  for (let E = 0; E < 4; E++) {
    for (let P = 1; P < y.length; P++) {
      const O = y[P - 1], R = y[P], q = /* @__PURE__ */ new Map();
      s.get(O).forEach((N, Ct) => q.set(N, Ct));
      const F = s.get(R), rt = /* @__PURE__ */ new Map();
      F.forEach((N, Ct) => {
        const ot = Array.from(W.get(N) || []).filter((gt) => q.has(gt));
        rt.set(
          N,
          ot.length === 0 ? Ct : ot.reduce((gt, z) => gt + q.get(z), 0) / ot.length
        );
      }), s.set(
        R,
        ce(F, rt, o, w)
      );
    }
    for (let P = y.length - 2; P >= 0; P--) {
      const O = y[P + 1], R = y[P], q = /* @__PURE__ */ new Map();
      s.get(O).forEach((N, Ct) => q.set(N, Ct));
      const F = s.get(R), rt = /* @__PURE__ */ new Map();
      F.forEach((N, Ct) => {
        const ot = Array.from(D.get(N) || []).filter((gt) => q.has(gt));
        rt.set(
          N,
          ot.length === 0 ? Ct : ot.reduce((gt, z) => gt + q.get(z), 0) / ot.length
        );
      }), s.set(
        R,
        ce(F, rt, o, w)
      );
    }
  }
  const a = y.map((E) => s.get(E)), b = Math.max(0, (h.channelSpacing ?? kt) - kt), p = (E) => {
    if (G.has(E)) return b;
    const P = g(E);
    return I ? P.width : P.height;
  }, K = I ? Dt : $t + vt, Y = (E, P) => {
    const O = xt(E, o, w), R = xt(P, o, w);
    let q = 0;
    for (; q < O.length && q < R.length && O[q] === R[q]; )
      q++;
    const F = O.length - q + (R.length - q);
    return kt + F * K;
  }, u = Ae.assignBrandesKopf({
    layers: a,
    adjList: D,
    inAdjList: W,
    dummyIds: G,
    getBreadth: p,
    secondaryGap: kt,
    getGap: Y
  }), A = (C ? [...y].reverse() : y).filter(
    (E) => (s.get(E) || []).some((P) => !G.has(P))
  ), S = /* @__PURE__ */ new Map(), Q = /* @__PURE__ */ new Map();
  for (let E = 0; E < A.length; E++) {
    const P = A[E];
    for (const O of s.get(P) || [])
      if (!G.has(O))
        for (const R of xt(O, o, w)) {
          const q = S.get(R);
          q ? (q.minPIdx = Math.min(q.minPIdx, E), q.maxPIdx = Math.max(q.maxPIdx, E)) : S.set(R, { minPIdx: E, maxPIdx: E }), Q.has(R) || Q.set(R, []), Q.get(R).push(O);
        }
  }
  const Z = A.map(
    (E) => (s.get(E) || []).filter((P) => !G.has(P))
  ), x = mg(o), V = Array.from(S.keys()).sort(
    (E, P) => (x.get(P) || 0) - (x.get(E) || 0)
  ), H = I ? Dt : $t + vt, j = I ? Dt : vt, $ = I ? ee : 0, T = (E) => {
    let P = 1 / 0, O = -1 / 0;
    for (const F of r.get(E) || [])
      if (S.has(F)) {
        const rt = T(F);
        P = Math.min(P, rt.left), O = Math.max(O, rt.right);
      } else if (u.has(F)) {
        const rt = u.get(F);
        P = Math.min(P, rt), O = Math.max(O, rt + p(F));
      }
    const R = P - H, q = Math.max(O + j, R + $);
    return { left: R, right: q };
  }, _ = (E, P) => {
    const O = xt(E, o, w);
    let R = 0;
    for (; R < O.length && R < P.length && O[R] === P[R]; )
      R++;
    return R < O.length ? O[R] : null;
  }, v = (E, P) => {
    const O = _(E, P);
    if (O && S.has(O))
      return T(O);
    const R = u.get(E) ?? 0;
    return { left: R, right: R + p(E) };
  }, M = /* @__PURE__ */ new Map();
  for (let E = 0; E < 3; E++)
    for (const P of V) {
      const O = S.get(P), R = Q.get(P), q = new Set(R), F = [...xt(P, o, M), P];
      let rt = 0, N = T(P);
      for (let Ct = O.minPIdx; Ct <= O.maxPIdx; Ct++) {
        const ot = Z[Ct], gt = ot.findIndex((z) => q.has(z));
        if (!(gt <= 0))
          for (let z = 0; z < gt; z++) {
            const ut = ot[z], At = v(ut, F);
            rt = Math.max(rt, At.right + kt - N.left);
          }
      }
      if (rt > 0) {
        for (const Ct of R)
          u.set(Ct, (u.get(Ct) ?? 0) + rt);
        N = T(P);
      }
      for (let Ct = O.minPIdx; Ct <= O.maxPIdx; Ct++) {
        const ot = Z[Ct];
        let gt = -1;
        for (let ut = ot.length - 1; ut >= 0; ut--)
          if (q.has(ot[ut])) {
            gt = ut;
            break;
          }
        if (gt === -1 || gt === ot.length - 1) continue;
        let z = N.right + kt;
        for (let ut = gt + 1; ut < ot.length; ut++) {
          const At = ot[ut], Yt = _(At, F);
          if (Yt && S.has(Yt)) {
            const ct = T(Yt);
            if (ct.left < z) {
              const Ht = z - ct.left;
              for (const Et of Q.get(Yt) || [])
                u.set(Et, (u.get(Et) ?? 0) + Ht);
              z = ct.right + Ht + kt;
            } else
              z = Math.max(z, ct.right + kt);
          } else {
            const ct = u.get(At) ?? 0;
            ct < z ? (u.set(At, z), z += p(At) + kt) : z = ct + p(At) + kt;
          }
        }
      }
    }
  const It = /* @__PURE__ */ new Map(), st = /* @__PURE__ */ new Map();
  let ft = 0;
  for (let E = 0; E < A.length; E++) {
    const P = Z[E];
    let O = 0, R = 0, q = !1;
    for (const Ct of P) {
      const ot = xt(Ct, o, w);
      let gt = 0, z = 0;
      for (const ut of ot) {
        const At = S.get(ut);
        (At == null ? void 0 : At.minPIdx) === E && gt++, (At == null ? void 0 : At.maxPIdx) === E && z++, !I && (At == null ? void 0 : At.minPIdx) === E && (At == null ? void 0 : At.maxPIdx) === E && (q = !0);
      }
      O = Math.max(O, gt), R = Math.max(R, z);
    }
    const F = I ? O * ($t + vt) : O * Dt, rt = I ? R * vt : R * Dt;
    ft += F;
    let N = q ? Math.max(0, ee - Dt * 2) : 0;
    for (const Ct of P) {
      const ot = g(Ct), gt = I ? ot.height : ot.width, z = u.get(Ct) ?? 0, ut = {
        id: Ct,
        localX: I ? z : ft,
        localY: I ? ft : z,
        width: ot.width,
        height: ot.height
      };
      o.containers[Ct] ? st.set(Ct, ut) : It.set(Ct, ut), N = Math.max(N, gt);
    }
    ft += N + rt + Ag;
  }
  for (const E of V) {
    const P = r.get(E) || [];
    if (P.length === 0) continue;
    let O = 1 / 0, R = 1 / 0, q = -1 / 0, F = -1 / 0;
    for (const rt of P) {
      const N = It.get(rt) || st.get(rt);
      N && (O = Math.min(O, N.localX), R = Math.min(R, N.localY), q = Math.max(q, N.localX + N.width), F = Math.max(F, N.localY + N.height));
    }
    Number.isFinite(O) && st.set(E, {
      id: E,
      localX: O - Dt,
      localY: R - $t - vt,
      width: Math.max(q - O + Dt * 2, ee),
      height: F - R + $t + vt * 2
    });
  }
  const tt = [...It.values(), ...st.values()], yt = Math.min(...tt.map((E) => E.localX), 0), Kt = Math.min(...tt.map((E) => E.localY), 0);
  for (const E of tt)
    E.localX -= yt, E.localY -= Kt;
  const it = Math.max(...tt.map((E) => E.localX + E.width), 0), dt = Math.max(...tt.map((E) => E.localY + E.height), 0);
  return {
    width: it,
    height: dt,
    nodeBoxes: Array.from(It.values()),
    containerBoxes: Array.from(st.values())
  };
}
function ce(e, t, o, r) {
  const g = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Set(), l = (C) => {
    var f;
    if (h.has(C)) return;
    h.add(C);
    const c = ((f = o.containers[C]) == null ? void 0 : f.parentId) ?? null;
    g.has(c) || g.set(c, []), g.get(c).push({ key: C, score: 0 });
  };
  for (const C of e) {
    const c = xt(C, o, r);
    for (const B of c) l(B);
    const f = c.length > 0 ? c[c.length - 1] : null;
    g.has(f) || g.set(f, []), g.get(f).push({
      key: C,
      leafId: C,
      score: t.get(C) ?? 0
    });
  }
  const I = (C) => {
    const f = (g.get(C) || []).map((w) => w.leafId ? { ids: [w.leafId], avgScore: w.score } : I(w.key));
    f.sort((w, D) => w.avgScore - D.avgScore);
    const B = f.flatMap((w) => w.ids), G = f.length > 0 ? f.reduce((w, D) => w + D.avgScore, 0) / f.length : 0;
    return { ids: B, avgScore: G };
  };
  return I(null).ids;
}
function wg(e, t, o) {
  const r = new Set(e), g = /* @__PURE__ */ new Map();
  for (const c of e) g.set(c, []);
  for (const c of t)
    !r.has(c.sourceId) || !r.has(c.targetId) || (g.get(c.sourceId).push(c.targetId), g.get(c.targetId).push(c.sourceId));
  const h = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
  for (const c of e) {
    const f = xt(c, o, h);
    if (f.length > 0) {
      const B = f[0];
      l.has(B) || l.set(B, []), l.get(B).push(c);
    }
  }
  for (const c of l.values())
    for (let f = 1; f < c.length; f++)
      g.get(c[0]).push(c[f]), g.get(c[f]).push(c[0]);
  const I = /* @__PURE__ */ new Set(), C = [];
  for (const c of e) {
    if (I.has(c)) continue;
    const f = [], B = [c];
    for (I.add(c); B.length > 0; ) {
      const G = B.shift();
      f.push(G);
      for (const w of g.get(G) || [])
        I.has(w) || (I.add(w), B.push(w));
    }
    C.push(f);
  }
  return C;
}
function De(e, t, o, r) {
  var h, l;
  let g = e;
  for (; g; ) {
    if (t.has(g)) return g;
    g = ((h = r.nodes[g]) == null ? void 0 : h.parentId) ?? ((l = r.containers[g]) == null ? void 0 : l.parentId) ?? null;
  }
  if (r.containers[e]) {
    const I = [...o.get(e) || []];
    for (; I.length > 0; ) {
      const C = I.shift();
      if (t.has(C)) return C;
      const c = o.get(C);
      c && I.push(...c);
    }
  }
  return null;
}
function Ye(e, t) {
  var r, g, h, l;
  let o = ((r = t.nodes[e]) == null ? void 0 : r.parentId) ?? ((g = t.containers[e]) == null ? void 0 : g.parentId) ?? null;
  for (; o; ) {
    if ((h = t.containers[o]) != null && h.collapsed) return !0;
    o = ((l = t.containers[o]) == null ? void 0 : l.parentId) ?? null;
  }
  return !1;
}
function bg(e) {
  const t = /* @__PURE__ */ new Map(), o = (r, g) => {
    t.has(r) || t.set(r, []), t.get(r).push(g);
  };
  for (const [r, g] of Object.entries(e.nodes)) o(g.parentId ?? null, r);
  for (const [r, g] of Object.entries(e.containers)) o(g.parentId ?? null, r);
  return t;
}
function mg(e) {
  const t = /* @__PURE__ */ new Map(), o = (r) => {
    var l;
    if (t.has(r)) return t.get(r);
    const g = (l = e.containers[r]) == null ? void 0 : l.parentId;
    if (!g || !e.containers[g])
      return t.set(r, 0), 0;
    const h = 1 + o(g);
    return t.set(r, h), h;
  };
  for (const r of Object.keys(e.containers))
    o(r);
  return t;
}
function xt(e, t, o) {
  var h, l, I;
  const r = [];
  let g = o.has(e) ? o.get(e) : ((h = t.nodes[e]) == null ? void 0 : h.parentId) ?? ((l = t.containers[e]) == null ? void 0 : l.parentId) ?? null;
  for (; g; )
    r.push(g), g = ((I = t.containers[g]) == null ? void 0 : I.parentId) ?? null;
  return r.reverse();
}
function Sg(e, t, o, r) {
  const g = xt(e, o, r), h = xt(t, o, r), l = [];
  for (let I = 0; I < Math.min(g.length, h.length) && g[I] === h[I]; I++)
    l.push(g[I]);
  return l;
}
function Qe(e, t, o) {
  var h, l;
  let r = e, g = null;
  for (; r; )
    o.has(r) && (g = r), r = ((h = t.nodes[r]) == null ? void 0 : h.parentId) ?? ((l = t.containers[r]) == null ? void 0 : l.parentId) ?? void 0;
  return g ?? e;
}
class Kg {
  async execute(t, o, r) {
    const g = Object.values(t.containers), h = new Set(
      g.filter((f) => !!f.collapsed).map((f) => f.id)
    ), l = {};
    for (const [f, B] of Object.entries(t.edges)) {
      const G = Qe(B.sourceId, t, h), w = Qe(B.targetId, t, h);
      G !== w && (l[f] = {
        ...B,
        sourceId: G,
        targetId: w
      });
    }
    const I = {
      ...t,
      edges: l
    }, C = Object.keys(t.containers).length;
    return (r != null && r.mode && r.mode !== "auto" ? r.mode : C > 0 ? "concurrent" : "flow") === "concurrent" ? le.execute(
      I,
      new cg((r == null ? void 0 : r.aspectRatio) ?? 1.55),
      o
    ) : Bg.execute(I, o, r);
  }
}
const Pe = "Y2xhc3MgSXQgewogIC8qKgogICAqIEJyYW5kZXMtS29wZiBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlIGFzc2lnbm1lbnQuCiAgICogUmV0dXJucyB0b3AtbGVmdCBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlcyBmb3IgZXZlcnkgbm9kZSAoaW5jbHVkaW5nIGR1bW1pZXMpLgogICAqLwogIHN0YXRpYyBhc3NpZ25CcmFuZGVzS29wZihlKSB7CiAgICBjb25zdCB7IGxheWVyczogcywgYWRqTGlzdDogaSwgaW5BZGpMaXN0OiB0LCBkdW1teUlkczogaCwgZ2V0QnJlYWR0aDogdSwgc2Vjb25kYXJ5R2FwOiBjLCBnZXRHYXA6IHIgfSA9IGUsIG4gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgaWYgKHMubGVuZ3RoID09PSAwKSByZXR1cm4gbjsKICAgIGNvbnN0IGQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgcy5mb3JFYWNoKChsKSA9PiBsLmZvckVhY2goKHgsIHApID0+IGQuc2V0KHgsIHApKSk7CiAgICBjb25zdCBmID0gKGwsIHgpID0+IGguaGFzKGwpICYmIGguaGFzKHgpLCBnID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAobGV0IGwgPSAwOyBsIDwgcy5sZW5ndGggLSAxOyBsKyspIHsKICAgICAgY29uc3QgeCA9IHNbbF0sIHAgPSBzW2wgKyAxXTsKICAgICAgbGV0IGIgPSAwLCBqID0gMDsKICAgICAgZm9yIChsZXQgQiA9IDA7IEIgPCBwLmxlbmd0aDsgQisrKSB7CiAgICAgICAgY29uc3QgWSA9IHBbQl07CiAgICAgICAgbGV0IFUgPSBudWxsOwogICAgICAgIGlmIChoLmhhcyhZKSkgewogICAgICAgICAgZm9yIChjb25zdCAkIG9mIHQuZ2V0KFkpIHx8IFtdKQogICAgICAgICAgICBpZiAoZigkLCBZKSkgewogICAgICAgICAgICAgIFUgPSAkOwogICAgICAgICAgICAgIGJyZWFrOwogICAgICAgICAgICB9CiAgICAgICAgfQogICAgICAgIGlmIChCID09PSBwLmxlbmd0aCAtIDEgfHwgVSAhPT0gbnVsbCkgewogICAgICAgICAgY29uc3QgJCA9IFUgIT09IG51bGwgPyBkLmdldChVKSA6IHgubGVuZ3RoIC0gMTsKICAgICAgICAgIGZvciAobGV0IEcgPSBqOyBHIDw9IEI7IEcrKykgewogICAgICAgICAgICBjb25zdCBxID0gcFtHXTsKICAgICAgICAgICAgZm9yIChjb25zdCBGIG9mIHQuZ2V0KHEpIHx8IFtdKSB7CiAgICAgICAgICAgICAgY29uc3QgSiA9IGQuZ2V0KEYpOwogICAgICAgICAgICAgIEogIT09IHZvaWQgMCAmJiAoSiA8IGIgfHwgSiA+ICQpICYmICFmKEYsIHEpICYmIGcuYWRkKGAke0Z9LT4ke3F9YCk7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICAgIGogPSBCICsgMSwgYiA9ICQ7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICBjb25zdCBtID0gKGwsIHgpID0+IGcuaGFzKGAke2x9LT4ke3h9YCkgfHwgZy5oYXMoYCR7eH0tPiR7bH1gKSwgRCA9IChsLCB4KSA9PiB7CiAgICAgIGNvbnN0IHAgPSByID8gcihsLCB4KSA6IGM7CiAgICAgIHJldHVybiB1KGwpIC8gMiArIHAgKyB1KHgpIC8gMjsKICAgIH0sIEUgPSAobCwgeCkgPT4gewogICAgICBjb25zdCBwID0gbCA9PT0gImRvd24iID8gWy4uLnNdIDogWy4uLnNdLnJldmVyc2UoKSwgYiA9IHggPT09ICJsZWZ0IiA/IHAgOiBwLm1hcCgoUCkgPT4gWy4uLlBdLnJldmVyc2UoKSksIGogPSBsID09PSAiZG93biIgPyB0IDogaSwgQiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIFkgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBiLmZvckVhY2goKFAsIEMpID0+IHsKICAgICAgICBQLmZvckVhY2goKEgsIE4pID0+IHsKICAgICAgICAgIEIuc2V0KEgsIE4pLCBZLnNldChILCBDKTsKICAgICAgICB9KTsKICAgICAgfSk7CiAgICAgIGNvbnN0IFUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCAkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBQIG9mIGIpCiAgICAgICAgZm9yIChjb25zdCBDIG9mIFApCiAgICAgICAgICBVLnNldChDLCBDKSwgJC5zZXQoQywgQyk7CiAgICAgIGZvciAobGV0IFAgPSAxOyBQIDwgYi5sZW5ndGg7IFArKykgewogICAgICAgIGNvbnN0IEMgPSBuZXcgU2V0KGJbUCAtIDFdKTsKICAgICAgICBsZXQgSCA9IC0xOwogICAgICAgIGZvciAoY29uc3QgTiBvZiBiW1BdKSB7CiAgICAgICAgICBjb25zdCBLID0gQXJyYXkuZnJvbShqLmdldChOKSB8fCBbXSkuZmlsdGVyKChvdCkgPT4gQy5oYXMob3QpKS5zb3J0KChvdCwgYSkgPT4gQi5nZXQob3QpIC0gQi5nZXQoYSkpLCB6ID0gSy5sZW5ndGg7CiAgICAgICAgICBpZiAoeiA9PT0gMCkgY29udGludWU7CiAgICAgICAgICBjb25zdCBldCA9IE1hdGguZmxvb3IoKHogLSAxKSAvIDIpLCBhdCA9IE1hdGguZmxvb3IoeiAvIDIpLCB3dCA9IGV0ID09PSBhdCA/IFtldF0gOiBbZXQsIGF0XTsKICAgICAgICAgIGZvciAoY29uc3Qgb3Qgb2Ygd3QpIHsKICAgICAgICAgICAgY29uc3QgYSA9IEtbb3RdLCB3ID0gQi5nZXQoYSk7CiAgICAgICAgICAgIGlmICgkLmdldChOKSA9PT0gTiAmJiAhbShhLCBOKSAmJiBIIDwgdykgewogICAgICAgICAgICAgICQuc2V0KGEsIE4pLCBVLnNldChOLCBVLmdldChhKSksICQuc2V0KE4sIFUuZ2V0KE4pKSwgSCA9IHc7CiAgICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICB9CiAgICAgIH0KICAgICAgY29uc3QgRyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHEgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBGID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgSiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgUCBvZiBiKQogICAgICAgIGZvciAoY29uc3QgQyBvZiBQKQogICAgICAgICAgRy5zZXQoQywgQyksIHEuc2V0KEMsIDEgLyAwKSwgVS5nZXQoQykgPT09IEMgJiYgSi5zZXQoQywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICAgIGNvbnN0IGl0ID0gKFApID0+IHsKICAgICAgICBpZiAoRi5oYXMoUCkpIHJldHVybjsKICAgICAgICBGLnNldChQLCAwKTsKICAgICAgICBsZXQgQyA9IFA7CiAgICAgICAgZG8gewogICAgICAgICAgY29uc3QgSCA9IEIuZ2V0KEMpOwogICAgICAgICAgaWYgKEggPiAwKSB7CiAgICAgICAgICAgIGNvbnN0IE4gPSBiW1kuZ2V0KEMpXVtIIC0gMV0sIEsgPSBVLmdldChOKTsKICAgICAgICAgICAgaXQoSyksIEcuZ2V0KFApID09PSBQICYmIEcuc2V0KFAsIEcuZ2V0KEspKTsKICAgICAgICAgICAgY29uc3QgeiA9IEQoTiwgQyk7CiAgICAgICAgICAgIEYuc2V0KFAsIE1hdGgubWF4KEYuZ2V0KFApLCBGLmdldChLKSArIHopKSwgSyAhPT0gUCAmJiBKLmdldChLKS5hZGQoUCk7CiAgICAgICAgICB9CiAgICAgICAgICBDID0gJC5nZXQoQyk7CiAgICAgICAgfSB3aGlsZSAoQyAhPT0gUCk7CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgUCBvZiBiKQogICAgICAgIGZvciAoY29uc3QgQyBvZiBQKQogICAgICAgICAgVS5nZXQoQykgPT09IEMgJiYgaXQoQyk7CiAgICAgIGNvbnN0IGZ0ID0gQXJyYXkuZnJvbShKLmtleXMoKSksIGh0ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgZ3QgPSBbXSwgdHQgPSAoUCkgPT4gewogICAgICAgIGlmICghaHQuaGFzKFApKSB7CiAgICAgICAgICBodC5hZGQoUCk7CiAgICAgICAgICBmb3IgKGNvbnN0IEMgb2YgSi5nZXQoUCkgfHwgW10pIHR0KEMpOwogICAgICAgICAgZ3QucHVzaChQKTsKICAgICAgICB9CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgUCBvZiBmdCkgdHQoUCk7CiAgICAgIGZvciAoY29uc3QgUCBvZiBndCkgewogICAgICAgIGlmIChKLmdldChQKS5zaXplID09PSAwKSBjb250aW51ZTsKICAgICAgICBsZXQgQyA9IDEgLyAwLCBIID0gUDsKICAgICAgICBkbyB7CiAgICAgICAgICBjb25zdCBOID0gYltZLmdldChIKV0sIEsgPSBCLmdldChIKTsKICAgICAgICAgIGlmIChLIDwgTi5sZW5ndGggLSAxKSB7CiAgICAgICAgICAgIGNvbnN0IHogPSBOW0sgKyAxXSwgZXQgPSBVLmdldCh6KTsKICAgICAgICAgICAgaWYgKGV0ICE9PSBQKSB7CiAgICAgICAgICAgICAgY29uc3QgYXQgPSBGLmdldChldCkgLSBGLmdldChQKSAtIEQoSCwgeik7CiAgICAgICAgICAgICAgQyA9IE1hdGgubWluKEMsIGF0KTsKICAgICAgICAgICAgfQogICAgICAgICAgfQogICAgICAgICAgSCA9ICQuZ2V0KEgpOwogICAgICAgIH0gd2hpbGUgKEggIT09IFApOwogICAgICAgIEMgPiAwICYmIE51bWJlci5pc0Zpbml0ZShDKSAmJiAoRy5nZXQoUCkgIT09IFAgfHwgZnQuZXZlcnkoKE4pID0+ICFKLmdldChOKS5oYXMoUCkpKSAmJiBGLnNldChQLCBGLmdldChQKSArIEMpOwogICAgICB9CiAgICAgIGNvbnN0IGx0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBQIG9mIGIpCiAgICAgICAgZm9yIChjb25zdCBDIG9mIFApIHsKICAgICAgICAgIGNvbnN0IEggPSBGLmdldChVLmdldChDKSk7CiAgICAgICAgICBsdC5zZXQoQywgeCA9PT0gImxlZnQiID8gSCA6IC1IKTsKICAgICAgICB9CiAgICAgIHJldHVybiBsdDsKICAgIH0sIHYgPSBbCiAgICAgIHsgY2VudGVyczogRSgiZG93biIsICJsZWZ0IiksIGhEaXI6ICJsZWZ0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IEUoImRvd24iLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IEUoInVwIiwgImxlZnQiKSwgaERpcjogImxlZnQiLCBtaW5MOiAwLCBtYXhSOiAwIH0sCiAgICAgIHsgY2VudGVyczogRSgidXAiLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9CiAgICBdOwogICAgbGV0IG8gPSAxIC8gMCwgeSA9IHZbMF07CiAgICBmb3IgKGNvbnN0IGwgb2YgdikgewogICAgICBsZXQgeCA9IDEgLyAwLCBwID0gLTEgLyAwOwogICAgICBmb3IgKGNvbnN0IFtqLCBCXSBvZiBsLmNlbnRlcnMuZW50cmllcygpKSB7CiAgICAgICAgY29uc3QgWSA9IHUoaikgLyAyOwogICAgICAgIHggPSBNYXRoLm1pbih4LCBCIC0gWSksIHAgPSBNYXRoLm1heChwLCBCICsgWSk7CiAgICAgIH0KICAgICAgbC5taW5MID0geCwgbC5tYXhSID0gcDsKICAgICAgY29uc3QgYiA9IHAgLSB4OwogICAgICBiIDwgbyAmJiAobyA9IGIsIHkgPSBsKTsKICAgIH0KICAgIGZvciAoY29uc3QgbCBvZiB2KSB7CiAgICAgIGNvbnN0IHggPSBsLmhEaXIgPT09ICJsZWZ0IiA/IHkubWluTCAtIGwubWluTCA6IHkubWF4UiAtIGwubWF4UjsKICAgICAgaWYgKHggIT09IDApCiAgICAgICAgZm9yIChjb25zdCBbcCwgYl0gb2YgbC5jZW50ZXJzLmVudHJpZXMoKSkKICAgICAgICAgIGwuY2VudGVycy5zZXQocCwgYiArIHgpOwogICAgfQogICAgZm9yIChjb25zdCBsIG9mIHMpCiAgICAgIGZvciAoY29uc3QgeCBvZiBsKSB7CiAgICAgICAgY29uc3QgcCA9IHYubWFwKChqKSA9PiBqLmNlbnRlcnMuZ2V0KHgpKS5zb3J0KChqLCBCKSA9PiBqIC0gQiksIGIgPSAocFsxXSArIHBbMl0pIC8gMjsKICAgICAgICBuLnNldCh4LCBiIC0gdSh4KSAvIDIpOwogICAgICB9CiAgICByZXR1cm4gbjsKICB9CiAgc3RhdGljIGFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgcywgaSkgewogICAgdmFyIGgsIHU7CiAgICBjb25zdCB0ID0gKGMpID0+IHNbY10gfHwgaVtjXTsKICAgIGZvciAoY29uc3QgYyBvZiBPYmplY3QudmFsdWVzKGUuZWRnZXMpKSB7CiAgICAgIGNvbnN0IHIgPSB0KGMuc291cmNlSWQpLCBuID0gdChjLnRhcmdldElkKTsKICAgICAgaWYgKCFyIHx8ICFuKSBjb250aW51ZTsKICAgICAgY29uc3QgZCA9IGUubm9kZXNbYy5zb3VyY2VJZF0gfHwgZS5jb250YWluZXJzW2Muc291cmNlSWRdLCBmID0gZS5ub2Rlc1tjLnRhcmdldElkXSB8fCBlLmNvbnRhaW5lcnNbYy50YXJnZXRJZF0sIGcgPSBuLnggKyBuLndpZHRoIC8gMiAtIChyLnggKyByLndpZHRoIC8gMiksIG0gPSBuLnkgKyBuLmhlaWdodCAvIDIgLSAoci55ICsgci5oZWlnaHQgLyAyKSwgRCA9IE1hdGguYWJzKGcpID4gTWF0aC5hYnMobSkgKiAxLjI1LCBFID0gKGggPSBkID09IG51bGwgPyB2b2lkIDAgOiBkLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogaC5maW5kKChvKSA9PiBvLmlkID09PSBjLnNvdXJjZVBvcnRJZCk7CiAgICAgIEUgJiYgKCFFLnNpZGUgfHwgRS5zaWRlID09PSAiYXV0byIpICYmIChEID8gRS5zaWRlID0gZyA+PSAwID8gInJpZ2h0IiA6ICJsZWZ0IiA6IEUuc2lkZSA9IG0gPj0gMCA/ICJib3R0b20iIDogInRvcCIpOwogICAgICBjb25zdCB2ID0gKHUgPSBmID09IG51bGwgPyB2b2lkIDAgOiBmLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogdS5maW5kKChvKSA9PiBvLmlkID09PSBjLnRhcmdldFBvcnRJZCk7CiAgICAgIHYgJiYgKCF2LnNpZGUgfHwgdi5zaWRlID09PSAiYXV0byIpICYmIChEID8gdi5zaWRlID0gZyA+PSAwID8gImxlZnQiIDogInJpZ2h0IiA6IHYuc2lkZSA9IG0gPj0gMCA/ICJ0b3AiIDogImJvdHRvbSIpOwogICAgfQogIH0KfQpjb25zdCBDdCA9IDIyLCBBdCA9IDE4LCBidCA9IDM4LCBwdCA9IDIxMCwgRHQgPSAzNiwgX3QgPSAxODAsIE50ID0gNTQsIEV0ID0gMjYwLCBMdCA9IDE2MDsKY2xhc3MgeXQgewogIHN0YXRpYyBleGVjdXRlKGUsIHMsIGkpIHsKICAgIHZhciB2OwogICAgY29uc3QgdCA9IHt9LCBoID0ge30sIHUgPSAobykgPT4gewogICAgICB2YXIgeCwgcCwgYiwgaiwgQjsKICAgICAgY29uc3QgeSA9ICEhZS5jb250YWluZXJzW29dLCBsID0gISEoKHggPSBlLmNvbnRhaW5lcnNbb10pICE9IG51bGwgJiYgeC5jb2xsYXBzZWQpOwogICAgICByZXR1cm4geSAmJiBsID8geyB3aWR0aDogcHQsIGhlaWdodDogRHQgfSA6IHkgJiYgIWwgPyB7CiAgICAgICAgd2lkdGg6ICgocCA9IGkuZ2V0KG8pKSA9PSBudWxsID8gdm9pZCAwIDogcC53aWR0aCkgfHwgRXQsCiAgICAgICAgaGVpZ2h0OiAoKGIgPSBpLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGIuaGVpZ2h0KSB8fCBMdAogICAgICB9IDogewogICAgICAgIHdpZHRoOiAoKGogPSBpLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGoud2lkdGgpIHx8IF90LAogICAgICAgIGhlaWdodDogKChCID0gaS5nZXQobykpID09IG51bGwgPyB2b2lkIDAgOiBCLmhlaWdodCkgfHwgTnQKICAgICAgfTsKICAgIH0sIGMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbbywgeV0gb2YgT2JqZWN0LmVudHJpZXMoZS5ub2RlcykpIHsKICAgICAgY29uc3QgbCA9IHkucGFyZW50SWQgPz8gbnVsbDsKICAgICAgYy5oYXMobCkgfHwgYy5zZXQobCwgW10pLCBjLmdldChsKS5wdXNoKG8pOwogICAgfQogICAgZm9yIChjb25zdCBbbywgeV0gb2YgT2JqZWN0LmVudHJpZXMoZS5jb250YWluZXJzKSkgewogICAgICBjb25zdCBsID0geS5wYXJlbnRJZCA/PyBudWxsOwogICAgICBjLmhhcyhsKSB8fCBjLnNldChsLCBbXSksIGMuZ2V0KGwpLnB1c2gobyk7CiAgICB9CiAgICBjb25zdCByID0geXQuZ2V0Q29udGFpbmVyRGVwdGhzKGUpLCBuID0gT2JqZWN0LmtleXMoZS5jb250YWluZXJzKS5zb3J0KAogICAgICAobywgeSkgPT4gKHIuZ2V0KHkpIHx8IDApIC0gKHIuZ2V0KG8pIHx8IDApCiAgICApLCBkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGcgPSAobykgPT4gZC5oYXMobykgPyBkLmdldChvKSA6IHUobyk7CiAgICBmb3IgKGNvbnN0IG8gb2YgbikgewogICAgICBpZiAoISEoKHYgPSBlLmNvbnRhaW5lcnNbb10pICE9IG51bGwgJiYgdi5jb2xsYXBzZWQpKSB7CiAgICAgICAgZC5zZXQobywgewogICAgICAgICAgd2lkdGg6IHB0LAogICAgICAgICAgaGVpZ2h0OiBEdAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGwgPSBjLmdldChvKSB8fCBbXTsKICAgICAgaWYgKGwubGVuZ3RoID09PSAwKSB7CiAgICAgICAgZC5zZXQobywgewogICAgICAgICAgd2lkdGg6IEV0LAogICAgICAgICAgaGVpZ2h0OiBMdAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IHggPSBzLmFycmFuZ2UobywgbCwgZSwgZyk7CiAgICAgIGZvciAoY29uc3QgaiBvZiB4LmJveGVzKQogICAgICAgIGYuc2V0KGouaWQsIGopOwogICAgICBjb25zdCBwID0gTWF0aC5tYXgoeC53aWR0aCArIEN0ICogMiwgcHQpLCBiID0geC5oZWlnaHQgKyBidCArIEF0ICogMjsKICAgICAgZC5zZXQobywgeyB3aWR0aDogcCwgaGVpZ2h0OiBiIH0pOwogICAgfQogICAgY29uc3QgbSA9IGMuZ2V0KG51bGwpIHx8IFtdOwogICAgbGV0IEQgPSBbXTsKICAgIG0ubGVuZ3RoID4gMCAmJiAoRCA9IHMuYXJyYW5nZShudWxsLCBtLCBlLCBnKS5ib3hlcy5tYXAoKHkpID0+ICh7CiAgICAgIC4uLnksCiAgICAgIGxvY2FsWDogeS5sb2NhbFggKyA2MCwKICAgICAgbG9jYWxZOiB5LmxvY2FsWSArIDYwCiAgICB9KSkpOwogICAgY29uc3QgRSA9IChvLCB5LCBsLCB4LCBwKSA9PiB7CiAgICAgIHZhciBCOwogICAgICBjb25zdCBiID0gISFlLmNvbnRhaW5lcnNbb10sIGogPSB7IGlkOiBvLCB4OiB5LCB5OiBsLCB3aWR0aDogeCwgaGVpZ2h0OiBwIH07CiAgICAgIGlmIChiKSB7CiAgICAgICAgaWYgKGhbb10gPSBqLCAoQiA9IGUuY29udGFpbmVyc1tvXSkgIT0gbnVsbCAmJiBCLmNvbGxhcHNlZCkgcmV0dXJuOwogICAgICAgIGNvbnN0IFkgPSB5ICsgQ3QsIFUgPSBsICsgYnQgKyBBdCwgJCA9IGMuZ2V0KG8pIHx8IFtdOwogICAgICAgIGZvciAoY29uc3QgRyBvZiAkKSB7CiAgICAgICAgICBjb25zdCBxID0gZi5nZXQoRyk7CiAgICAgICAgICBxICYmIEUoCiAgICAgICAgICAgIEcsCiAgICAgICAgICAgIFkgKyBxLmxvY2FsWCwKICAgICAgICAgICAgVSArIHEubG9jYWxZLAogICAgICAgICAgICBxLndpZHRoLAogICAgICAgICAgICBxLmhlaWdodAogICAgICAgICAgKTsKICAgICAgICB9CiAgICAgIH0gZWxzZQogICAgICAgIHRbb10gPSBqOwogICAgfTsKICAgIGZvciAoY29uc3QgbyBvZiBEKQogICAgICBFKG8uaWQsIG8ubG9jYWxYLCBvLmxvY2FsWSwgby53aWR0aCwgby5oZWlnaHQpOwogICAgcmV0dXJuIEl0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgdCwgaCksIHsgbm9kZXM6IHQsIGNvbnRhaW5lcnM6IGggfTsKICB9CiAgc3RhdGljIGdldENvbnRhaW5lckRlcHRocyhlKSB7CiAgICBjb25zdCBzID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgaSA9ICh0KSA9PiB7CiAgICAgIHZhciBjOwogICAgICBpZiAocy5oYXModCkpIHJldHVybiBzLmdldCh0KTsKICAgICAgY29uc3QgaCA9IChjID0gZS5jb250YWluZXJzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogYy5wYXJlbnRJZDsKICAgICAgaWYgKCFoIHx8ICFlLmNvbnRhaW5lcnNbaF0pCiAgICAgICAgcmV0dXJuIHMuc2V0KHQsIDApLCAwOwogICAgICBjb25zdCB1ID0gMSArIGkoaCk7CiAgICAgIHJldHVybiBzLnNldCh0LCB1KSwgdTsKICAgIH07CiAgICBmb3IgKGNvbnN0IHQgb2YgT2JqZWN0LmtleXMoZS5jb250YWluZXJzKSkKICAgICAgaSh0KTsKICAgIHJldHVybiBzOwogIH0KfQpjb25zdCBjdCA9IDMyLCBrdCA9IDI0OwpjbGFzcyBZdCB7CiAgY29uc3RydWN0b3IoZSA9IDEuNTUpIHsKICAgIHRoaXMudGFyZ2V0QXNwZWN0ID0gZTsKICB9CiAgYXJyYW5nZShlLCBzLCBpLCB0KSB7CiAgICBpZiAocy5sZW5ndGggPT09IDApCiAgICAgIHJldHVybiB7IHdpZHRoOiAwLCBoZWlnaHQ6IDAsIGJveGVzOiBbXSB9OwogICAgY29uc3QgaCA9IHMubWFwKChjKSA9PiB7CiAgICAgIGNvbnN0IHIgPSB0KGMpOwogICAgICByZXR1cm4geyBpZDogYywgd2lkdGg6IHIud2lkdGgsIGhlaWdodDogci5oZWlnaHQgfTsKICAgIH0pLCB1ID0gdGhpcy5maW5kQmVzdFRpZ2h0UGFja2luZyhoLCB0aGlzLnRhcmdldEFzcGVjdCk7CiAgICByZXR1cm4geyB3aWR0aDogdS53aWR0aCwgaGVpZ2h0OiB1LmhlaWdodCwgYm94ZXM6IHUuYm94ZXMgfTsKICB9CiAgZmluZEJlc3RUaWdodFBhY2tpbmcoZSwgcykgewogICAgaWYgKGUubGVuZ3RoID09PSAxKQogICAgICByZXR1cm4gewogICAgICAgIHdpZHRoOiBlWzBdLndpZHRoLAogICAgICAgIGhlaWdodDogZVswXS5oZWlnaHQsCiAgICAgICAgYm94ZXM6IFt7IGlkOiBlWzBdLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogMCwgd2lkdGg6IGVbMF0ud2lkdGgsIGhlaWdodDogZVswXS5oZWlnaHQgfV0sCiAgICAgICAgc2NvcmU6IDAKICAgICAgfTsKICAgIGNvbnN0IGkgPSBlLnJlZHVjZSgoZiwgZykgPT4gZiArIGcud2lkdGggKiBnLmhlaWdodCwgMCksIHQgPSBNYXRoLm1heCguLi5lLm1hcCgoZikgPT4gZi53aWR0aCkpLCBoID0gWy4uLmVdLnNvcnQoKGYsIGcpID0+IGcud2lkdGggLSBmLndpZHRoKSwgdSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIGMgPSBlLnJlZHVjZSgoZiwgZykgPT4gZiArIGcud2lkdGgsIDApICsgKGUubGVuZ3RoIC0gMSkgKiBjdDsKICAgIHUuYWRkKGMpLCB1LmFkZCh0KTsKICAgIGNvbnN0IHIgPSBNYXRoLm1heCh0LCBNYXRoLnNxcnQoaSAqIHMpKTsKICAgIHUuYWRkKHIpLCB1LmFkZChyICogMC44NSksIHUuYWRkKHIgKiAxLjE1KTsKICAgIGNvbnN0IG4gPSBNYXRoLm1pbihlLmxlbmd0aCwgNik7CiAgICBmb3IgKGxldCBmID0gMjsgZiA8PSBuOyBmKyspIHsKICAgICAgbGV0IGcgPSAwOwogICAgICBmb3IgKGxldCBtID0gMDsgbSA8IGYgJiYgbSA8IGgubGVuZ3RoOyBtKyspCiAgICAgICAgZyArPSBoW21dLndpZHRoOwogICAgICBnICs9IChmIC0gMSkgKiBjdCwgZyA+PSB0ICYmIHUuYWRkKGcpOwogICAgfQogICAgbGV0IGQgPSBudWxsOwogICAgZm9yIChjb25zdCBmIG9mIHUpIHsKICAgICAgY29uc3QgZyA9IHRoaXMuc2ltdWxhdGVTa3lsaW5lUGFja2luZyhlLCBmKSwgbSA9IGcud2lkdGggKiBnLmhlaWdodCwgRCA9IE1hdGgubWF4KDAsIG0gLSBpKSwgRSA9IGcud2lkdGggLyBNYXRoLm1heCgxLCBnLmhlaWdodCksIHYgPSBNYXRoLmFicyhNYXRoLmxvZyhFIC8gcykpLCBvID0gRCAvIGkgKiAyICsgdiAqIDAuMjU7CiAgICAgIGcuc2NvcmUgPSBvLCAoIWQgfHwgbyA8IGQuc2NvcmUpICYmIChkID0gZyk7CiAgICB9CiAgICByZXR1cm4gZDsKICB9CiAgc2ltdWxhdGVTa3lsaW5lUGFja2luZyhlLCBzKSB7CiAgICBjb25zdCBpID0gWy4uLmVdLnNvcnQoKHIsIG4pID0+IG4uaGVpZ2h0IC0gci5oZWlnaHQpLCB0ID0gW3sgeDogMCwgd2lkdGg6IHMsIHk6IDAgfV0sIGggPSBbXTsKICAgIGZvciAoY29uc3QgciBvZiBpKSB7CiAgICAgIGxldCBuID0gMSAvIDAsIGQgPSAtMTsKICAgICAgZm9yIChsZXQgbyA9IDA7IG8gPCB0Lmxlbmd0aDsgbysrKSB7CiAgICAgICAgaWYgKHRbb10ueCArIHIud2lkdGggPiBzKSBjb250aW51ZTsKICAgICAgICBsZXQgbCA9IDAsIHggPSAwOwogICAgICAgIGZvciAobGV0IHAgPSBvOyBwIDwgdC5sZW5ndGggJiYgeCA8IHIud2lkdGg7IHArKykKICAgICAgICAgIGwgPSBNYXRoLm1heChsLCB0W3BdLnkpLCB4ICs9IHRbcF0ud2lkdGg7CiAgICAgICAgbCA8IG4gJiYgKG4gPSBsLCBkID0gbyk7CiAgICAgIH0KICAgICAgaWYgKGQgPT09IC0xKSB7CiAgICAgICAgY29uc3QgbyA9IE1hdGgubWF4KC4uLnQubWFwKChsKSA9PiBsLnkpKSwgeSA9IG8gPT09IDAgPyAwIDogbyArIGt0OwogICAgICAgIGgucHVzaCh7IGlkOiByLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogeSwgd2lkdGg6IHIud2lkdGgsIGhlaWdodDogci5oZWlnaHQgfSksIHQubGVuZ3RoID0gMCwgdC5wdXNoKHsgeDogMCwgd2lkdGg6IHIud2lkdGggKyBjdCwgeTogeSArIHIuaGVpZ2h0IH0pLCBzID4gci53aWR0aCArIGN0ICYmIHQucHVzaCh7CiAgICAgICAgICB4OiByLndpZHRoICsgY3QsCiAgICAgICAgICB3aWR0aDogcyAtIChyLndpZHRoICsgY3QpLAogICAgICAgICAgeTogMAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGYgPSB0W2RdLngsIGcgPSBuID09PSAwID8gMCA6IG4gKyBrdDsKICAgICAgaC5wdXNoKHsgaWQ6IHIuaWQsIGxvY2FsWDogZiwgbG9jYWxZOiBnLCB3aWR0aDogci53aWR0aCwgaGVpZ2h0OiByLmhlaWdodCB9KTsKICAgICAgY29uc3QgbSA9IHIud2lkdGggKyBjdCwgRCA9IGcgKyByLmhlaWdodCwgRSA9IHsgeDogZiwgd2lkdGg6IG0sIHk6IEQgfSwgdiA9IFtdOwogICAgICBmb3IgKGNvbnN0IG8gb2YgdCkKICAgICAgICBvLnggKyBvLndpZHRoIDw9IGYgfHwgby54ID49IGYgKyBtID8gdi5wdXNoKG8pIDogKG8ueCA8IGYgJiYgdi5wdXNoKHsgeDogby54LCB3aWR0aDogZiAtIG8ueCwgeTogby55IH0pLCBvLnggKyBvLndpZHRoID4gZiArIG0gJiYgdi5wdXNoKHsKICAgICAgICAgIHg6IGYgKyBtLAogICAgICAgICAgd2lkdGg6IG8ueCArIG8ud2lkdGggLSAoZiArIG0pLAogICAgICAgICAgeTogby55CiAgICAgICAgfSkpOwogICAgICB2LnB1c2goRSksIHYuc29ydCgobywgeSkgPT4gby54IC0geS54KSwgdC5sZW5ndGggPSAwLCB0LnB1c2goLi4udik7CiAgICB9CiAgICBjb25zdCB1ID0gTWF0aC5tYXgoLi4uaC5tYXAoKHIpID0+IHIubG9jYWxYICsgci53aWR0aCksIDApLCBjID0gTWF0aC5tYXgoLi4uaC5tYXAoKHIpID0+IHIubG9jYWxZICsgci5oZWlnaHQpLCAwKTsKICAgIHJldHVybiB7IHdpZHRoOiB1LCBoZWlnaHQ6IGMsIGJveGVzOiBoLCBzY29yZTogMCB9OwogIH0KfQpjbGFzcyBNdCB7CiAgc3RhdGljIGRlY291cGxlKGUsIHMpIHsKICAgIGNvbnN0IGkgPSBPYmplY3QudmFsdWVzKGUuZWRnZXMpLmZpbHRlcigKICAgICAgKHQpID0+IHMuaGFzKHQuc291cmNlSWQpICYmIHMuaGFzKHQudGFyZ2V0SWQpCiAgICApOwogICAgcmV0dXJuIE10LmRlY291cGxlU3ViZ3JhcGgoQXJyYXkuZnJvbShzKSwgaSk7CiAgfQogIHN0YXRpYyBkZWNvdXBsZVN1YmdyYXBoKGUsIHMpIHsKICAgIGNvbnN0IGkgPSBuZXcgU2V0KGUpLCB0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbiBvZiBlKQogICAgICB0LnNldChuLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKTsKICAgIGZvciAoY29uc3QgbiBvZiBzKQogICAgICBuLnNvdXJjZUlkICE9PSBuLnRhcmdldElkICYmIGkuaGFzKG4uc291cmNlSWQpICYmIGkuaGFzKG4udGFyZ2V0SWQpICYmIHQuZ2V0KG4uc291cmNlSWQpLmFkZChuLnRhcmdldElkKTsKICAgIGNvbnN0IGggPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHIgPSAobikgPT4gewogICAgICBoLmFkZChuKSwgdS5hZGQobik7CiAgICAgIGNvbnN0IGQgPSBBcnJheS5mcm9tKHQuZ2V0KG4pIHx8IFtdKTsKICAgICAgZm9yIChjb25zdCBmIG9mIGQpCiAgICAgICAgaC5oYXMoZikgPyB1LmhhcyhmKSAmJiAodC5nZXQobikuZGVsZXRlKGYpLCB0LmdldChmKS5hZGQobiksIGMuYWRkKGAke259LT4ke2Z9YCkpIDogcihmKTsKICAgICAgdS5kZWxldGUobik7CiAgICB9OwogICAgZm9yIChjb25zdCBuIG9mIGUpCiAgICAgIGguaGFzKG4pIHx8IHIobik7CiAgICByZXR1cm4gewogICAgICBhZGpMaXN0OiB0LAogICAgICByZXZlcnNlZEVkZ2VzOiBjLAogICAgICBhbGxFbnRpdHlJZHM6IFsuLi5lXQogICAgfTsKICB9Cn0KY2xhc3MgSHQgewogIHN0YXRpYyBhc3NpZ25MYXllcnMoZSwgcywgaSA9ICJhc2FwIikgewogICAgdmFyIHU7CiAgICBjb25zdCB0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGlmIChpID09PSAiYWxhcCIpIHsKICAgICAgY29uc3QgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHIgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IGcgb2YgZSkKICAgICAgICBjLnNldChnLCAwKSwgci5zZXQoZywgW10pOwogICAgICBmb3IgKGNvbnN0IFtnLCBtXSBvZiBzLmVudHJpZXMoKSkgewogICAgICAgIGMuc2V0KGcsIG0uc2l6ZSk7CiAgICAgICAgZm9yIChjb25zdCBEIG9mIG0pCiAgICAgICAgICAodSA9IHIuZ2V0KEQpKSA9PSBudWxsIHx8IHUucHVzaChnKTsKICAgICAgfQogICAgICBjb25zdCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZCA9IGUuZmlsdGVyKChnKSA9PiAoYy5nZXQoZykgfHwgMCkgPT09IDApOwogICAgICBmb3IgKGNvbnN0IGcgb2YgZCkgbi5zZXQoZywgMCk7CiAgICAgIGZvciAoOyBkLmxlbmd0aCA+IDA7ICkgewogICAgICAgIGNvbnN0IGcgPSBkLnNoaWZ0KCksIG0gPSBuLmdldChnKSB8fCAwOwogICAgICAgIGZvciAoY29uc3QgRCBvZiByLmdldChnKSB8fCBbXSkgewogICAgICAgICAgbi5zZXQoRCwgTWF0aC5tYXgobi5nZXQoRCkgfHwgMCwgbSArIDEpKTsKICAgICAgICAgIGNvbnN0IEUgPSAoYy5nZXQoRCkgfHwgMSkgLSAxOwogICAgICAgICAgYy5zZXQoRCwgRSksIEUgPT09IDAgJiYgZC5wdXNoKEQpOwogICAgICAgIH0KICAgICAgfQogICAgICBsZXQgZiA9IDA7CiAgICAgIGZvciAoY29uc3QgZyBvZiBuLnZhbHVlcygpKSBmID0gTWF0aC5tYXgoZiwgZyk7CiAgICAgIGZvciAoY29uc3QgZyBvZiBlKSB7CiAgICAgICAgY29uc3QgbSA9IG4uZ2V0KGcpID8/IGY7CiAgICAgICAgdC5zZXQoZywgZiAtIG0pOwogICAgICB9CiAgICB9IGVsc2UgewogICAgICBjb25zdCBjID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBuIG9mIGUpIGMuc2V0KG4sIDApOwogICAgICBmb3IgKGNvbnN0IG4gb2Ygcy52YWx1ZXMoKSkKICAgICAgICBmb3IgKGNvbnN0IGQgb2YgbikKICAgICAgICAgIGMuc2V0KGQsIChjLmdldChkKSB8fCAwKSArIDEpOwogICAgICBjb25zdCByID0gW107CiAgICAgIGZvciAoY29uc3QgbiBvZiBlKQogICAgICAgIChjLmdldChuKSB8fCAwKSA9PT0gMCAmJiAodC5zZXQobiwgMCksIHIucHVzaChuKSk7CiAgICAgIGZvciAoOyByLmxlbmd0aCA+IDA7ICkgewogICAgICAgIGNvbnN0IG4gPSByLnNoaWZ0KCksIGQgPSB0LmdldChuKSB8fCAwOwogICAgICAgIGZvciAoY29uc3QgZiBvZiBzLmdldChuKSB8fCBbXSkgewogICAgICAgICAgdC5zZXQoZiwgTWF0aC5tYXgodC5nZXQoZikgPz8gMCwgZCArIDEpKTsKICAgICAgICAgIGNvbnN0IGcgPSAoYy5nZXQoZikgfHwgMSkgLSAxOwogICAgICAgICAgYy5zZXQoZiwgZyksIGcgPT09IDAgJiYgci5wdXNoKGYpOwogICAgICAgIH0KICAgICAgfQogICAgICBmb3IgKGNvbnN0IG4gb2YgZSkKICAgICAgICB0LmhhcyhuKSB8fCB0LnNldChuLCAwKTsKICAgIH0KICAgIGNvbnN0IGggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbYywgcl0gb2YgdC5lbnRyaWVzKCkpCiAgICAgIGguaGFzKHIpIHx8IGguc2V0KHIsIFtdKSwgaC5nZXQocikucHVzaChjKTsKICAgIHJldHVybiBoOwogIH0KfQpjb25zdCBYdCA9IDcwLCBRID0gMjgsIHZ0ID0gNDgsIFR0ID0gNjAsIG50ID0gMjIsIHJ0ID0gMTgsIGR0ID0gMzgsIG10ID0gMjEwLCBqdCA9IDM2LCBHdCA9IDI2MCwgV3QgPSAxNjAsICR0ID0gMTgwLCBGdCA9IDU0OwpjbGFzcyBVdCB7CiAgc3RhdGljIGV4ZWN1dGUoZSwgcywgaSA9IHt9KSB7CiAgICBjb25zdCB0ID0ge30sIGggPSB7fSwgdSA9IGkuZGlyZWN0aW9uID8/ICJUQiIsIGMgPSB1ID09PSAiVEIiIHx8IHUgPT09ICJCVCIsIHIgPSBWdChlKSwgbiA9IFtdLCBkID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAoY29uc3QgbyBvZiBPYmplY3Qua2V5cyhlLm5vZGVzKSkKICAgICAgQnQobywgZSkgfHwgKG4ucHVzaChvKSwgZC5hZGQobykpOwogICAgZm9yIChjb25zdCBbbywgeV0gb2YgT2JqZWN0LmVudHJpZXMoZS5jb250YWluZXJzKSkgewogICAgICBpZiAoQnQobywgZSkpIGNvbnRpbnVlOwogICAgICBjb25zdCBsID0gci5nZXQobykgfHwgW107CiAgICAgICh5LmNvbGxhcHNlZCB8fCBsLmxlbmd0aCA9PT0gMCkgJiYgKG4ucHVzaChvKSwgZC5hZGQobykpOwogICAgfQogICAgaWYgKG4ubGVuZ3RoID09PSAwKQogICAgICByZXR1cm4geyBub2RlczogdCwgY29udGFpbmVyczogaCB9OwogICAgY29uc3QgZiA9IChvKSA9PiB7CiAgICAgIHZhciBsLCB4LCBwLCBiOwogICAgICBjb25zdCB5ID0gZS5jb250YWluZXJzW29dOwogICAgICByZXR1cm4geSA/IHkuY29sbGFwc2VkID8geyB3aWR0aDogbXQsIGhlaWdodDoganQgfSA6IHsKICAgICAgICB3aWR0aDogKChsID0gcy5nZXQobykpID09IG51bGwgPyB2b2lkIDAgOiBsLndpZHRoKSB8fCBHdCwKICAgICAgICBoZWlnaHQ6ICgoeCA9IHMuZ2V0KG8pKSA9PSBudWxsID8gdm9pZCAwIDogeC5oZWlnaHQpIHx8IFd0CiAgICAgIH0gOiB7CiAgICAgICAgd2lkdGg6ICgocCA9IHMuZ2V0KG8pKSA9PSBudWxsID8gdm9pZCAwIDogcC53aWR0aCkgfHwgJHQsCiAgICAgICAgaGVpZ2h0OiAoKGIgPSBzLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGIuaGVpZ2h0KSB8fCBGdAogICAgICB9OwogICAgfSwgZyA9IFtdLCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAoY29uc3QgbyBvZiBPYmplY3QudmFsdWVzKGUuZWRnZXMpKSB7CiAgICAgIGNvbnN0IHkgPSBPdChvLnNvdXJjZUlkLCBkLCByLCBlKSwgbCA9IE90KG8udGFyZ2V0SWQsIGQsIHIsIGUpOwogICAgICBpZiAoeSAmJiBsICYmIHkgIT09IGwpIHsKICAgICAgICBjb25zdCB4ID0gYCR7eX0tPiR7bH1gOwogICAgICAgIG0uaGFzKHgpIHx8IChtLmFkZCh4KSwgZy5wdXNoKHsgc291cmNlSWQ6IHksIHRhcmdldElkOiBsIH0pKTsKICAgICAgfQogICAgfQogICAgY29uc3QgRCA9IEt0KG4sIGcsIGUpOwogICAgbGV0IEUgPSBUdCwgdiA9IFR0OwogICAgZm9yIChjb25zdCBvIG9mIEQpIHsKICAgICAgY29uc3QgeSA9IG5ldyBTZXQobyksIGwgPSBnLmZpbHRlcigKICAgICAgICAocCkgPT4geS5oYXMocC5zb3VyY2VJZCkgJiYgeS5oYXMocC50YXJnZXRJZCkKICAgICAgKSwgeCA9IHF0KAogICAgICAgIG8sCiAgICAgICAgbCwKICAgICAgICBlLAogICAgICAgIHIsCiAgICAgICAgZiwKICAgICAgICBpCiAgICAgICk7CiAgICAgIGZvciAoY29uc3QgcCBvZiB4Lm5vZGVCb3hlcykKICAgICAgICB0W3AuaWRdID0gewogICAgICAgICAgaWQ6IHAuaWQsCiAgICAgICAgICB4OiBFICsgcC5sb2NhbFgsCiAgICAgICAgICB5OiB2ICsgcC5sb2NhbFksCiAgICAgICAgICB3aWR0aDogcC53aWR0aCwKICAgICAgICAgIGhlaWdodDogcC5oZWlnaHQKICAgICAgICB9OwogICAgICBmb3IgKGNvbnN0IHAgb2YgeC5jb250YWluZXJCb3hlcykKICAgICAgICBoW3AuaWRdID0gewogICAgICAgICAgaWQ6IHAuaWQsCiAgICAgICAgICB4OiBFICsgcC5sb2NhbFgsCiAgICAgICAgICB5OiB2ICsgcC5sb2NhbFksCiAgICAgICAgICB3aWR0aDogcC53aWR0aCwKICAgICAgICAgIGhlaWdodDogcC5oZWlnaHQKICAgICAgICB9OwogICAgICBjID8gRSArPSB4LndpZHRoICsgdnQgOiB2ICs9IHguaGVpZ2h0ICsgdnQ7CiAgICB9CiAgICByZXR1cm4gSXQuYXNzaWduRHluYW1pY1BvcnRTaWRlcyhlLCB0LCBoKSwgeyBub2RlczogdCwgY29udGFpbmVyczogaCB9OwogIH0KfQpmdW5jdGlvbiBxdChTLCBlLCBzLCBpLCB0LCBoKSB7CiAgY29uc3QgdSA9IGguZGlyZWN0aW9uID8/ICJUQiIsIGMgPSB1ID09PSAiVEIiIHx8IHUgPT09ICJCVCIsIHIgPSB1ID09PSAiQlQiIHx8IHUgPT09ICJSTCIsIHsgYWRqTGlzdDogbiB9ID0gTXQuZGVjb3VwbGVTdWJncmFwaChTLCBlKSwgZCA9IEh0LmFzc2lnbkxheWVycygKICAgIFMsCiAgICBuLAogICAgciA/ICJhbGFwIiA6ICJhc2FwIgogICksIGYgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAoY29uc3QgW2EsIHddIG9mIGQuZW50cmllcygpKQogICAgZm9yIChjb25zdCBNIG9mIHcpIGYuc2V0KE0sIGEpOwogIGNvbnN0IGcgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgRCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIEUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCB2ID0gKGEpID0+IHsKICAgIEQuaGFzKGEpIHx8IEQuc2V0KGEsIC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCkpLCBFLmhhcyhhKSB8fCBFLnNldChhLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKTsKICB9OwogIGZvciAoY29uc3QgYSBvZiBTKSB2KGEpOwogIGxldCBvID0gMDsKICBmb3IgKGNvbnN0IFthLCB3XSBvZiBuLmVudHJpZXMoKSkgewogICAgY29uc3QgTSA9IGYuZ2V0KGEpOwogICAgZm9yIChjb25zdCBJIG9mIHcpIHsKICAgICAgY29uc3QgQSA9IGYuZ2V0KEkpOwogICAgICBpZiAoQSAtIE0gPD0gMSkKICAgICAgICBELmdldChhKS5hZGQoSSksIEUuZ2V0KEkpLmFkZChhKTsKICAgICAgZWxzZSB7CiAgICAgICAgY29uc3QgUiA9IEp0KGEsIEksIHMsIG0pLCBYID0gUi5sZW5ndGggPiAwID8gUltSLmxlbmd0aCAtIDFdIDogbnVsbDsKICAgICAgICBsZXQgTCA9IGE7CiAgICAgICAgY29uc3QgVCA9IG8rKzsKICAgICAgICBmb3IgKGxldCBrID0gTSArIDE7IGsgPCBBOyBrKyspIHsKICAgICAgICAgIGNvbnN0IE8gPSBgX19kdW1teV8ke1R9XyR7a31gOwogICAgICAgICAgZy5hZGQoTyksIG0uc2V0KE8sIFgpLCB2KE8pLCBkLmhhcyhrKSB8fCBkLnNldChrLCBbXSksIGQuZ2V0KGspLnB1c2goTyksIGYuc2V0KE8sIGspLCBELmdldChMKS5hZGQoTyksIEUuZ2V0KE8pLmFkZChMKSwgTCA9IE87CiAgICAgICAgfQogICAgICAgIEQuZ2V0KEwpLmFkZChJKSwgRS5nZXQoSSkuYWRkKEwpOwogICAgICB9CiAgICB9CiAgfQogIGNvbnN0IHkgPSBBcnJheS5mcm9tKGQua2V5cygpKS5zb3J0KChhLCB3KSA9PiBhIC0gdyksIGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAoY29uc3QgYSBvZiB5KSB7CiAgICBjb25zdCB3ID0gZC5nZXQoYSkgfHwgW10sIE0gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgdy5mb3JFYWNoKChJLCBBKSA9PiBNLnNldChJLCBBKSksIGwuc2V0KAogICAgICBhLAogICAgICB4dCh3LCBNLCBzLCBtKQogICAgKTsKICB9CiAgZm9yIChsZXQgYSA9IDA7IGEgPCA0OyBhKyspIHsKICAgIGZvciAobGV0IHcgPSAxOyB3IDwgeS5sZW5ndGg7IHcrKykgewogICAgICBjb25zdCBNID0geVt3IC0gMV0sIEkgPSB5W3ddLCBBID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgbC5nZXQoTSkuZm9yRWFjaCgoTCwgVCkgPT4gQS5zZXQoTCwgVCkpOwogICAgICBjb25zdCBSID0gbC5nZXQoSSksIFggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBSLmZvckVhY2goKEwsIFQpID0+IHsKICAgICAgICBjb25zdCBrID0gQXJyYXkuZnJvbShFLmdldChMKSB8fCBbXSkuZmlsdGVyKChPKSA9PiBBLmhhcyhPKSk7CiAgICAgICAgWC5zZXQoCiAgICAgICAgICBMLAogICAgICAgICAgay5sZW5ndGggPT09IDAgPyBUIDogay5yZWR1Y2UoKE8sIF8pID0+IE8gKyBBLmdldChfKSwgMCkgLyBrLmxlbmd0aAogICAgICAgICk7CiAgICAgIH0pLCBsLnNldCgKICAgICAgICBJLAogICAgICAgIHh0KFIsIFgsIHMsIG0pCiAgICAgICk7CiAgICB9CiAgICBmb3IgKGxldCB3ID0geS5sZW5ndGggLSAyOyB3ID49IDA7IHctLSkgewogICAgICBjb25zdCBNID0geVt3ICsgMV0sIEkgPSB5W3ddLCBBID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgbC5nZXQoTSkuZm9yRWFjaCgoTCwgVCkgPT4gQS5zZXQoTCwgVCkpOwogICAgICBjb25zdCBSID0gbC5nZXQoSSksIFggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBSLmZvckVhY2goKEwsIFQpID0+IHsKICAgICAgICBjb25zdCBrID0gQXJyYXkuZnJvbShELmdldChMKSB8fCBbXSkuZmlsdGVyKChPKSA9PiBBLmhhcyhPKSk7CiAgICAgICAgWC5zZXQoCiAgICAgICAgICBMLAogICAgICAgICAgay5sZW5ndGggPT09IDAgPyBUIDogay5yZWR1Y2UoKE8sIF8pID0+IE8gKyBBLmdldChfKSwgMCkgLyBrLmxlbmd0aAogICAgICAgICk7CiAgICAgIH0pLCBsLnNldCgKICAgICAgICBJLAogICAgICAgIHh0KFIsIFgsIHMsIG0pCiAgICAgICk7CiAgICB9CiAgfQogIGNvbnN0IHggPSB5Lm1hcCgoYSkgPT4gbC5nZXQoYSkpLCBwID0gTWF0aC5tYXgoMCwgKGguY2hhbm5lbFNwYWNpbmcgPz8gUSkgLSBRKSwgYiA9IChhKSA9PiB7CiAgICBpZiAoZy5oYXMoYSkpIHJldHVybiBwOwogICAgY29uc3QgdyA9IHQoYSk7CiAgICByZXR1cm4gYyA/IHcud2lkdGggOiB3LmhlaWdodDsKICB9LCBqID0gYyA/IG50IDogZHQgKyBydCwgQiA9IChhLCB3KSA9PiB7CiAgICBjb25zdCBNID0gWihhLCBzLCBtKSwgSSA9IFoodywgcywgbSk7CiAgICBsZXQgQSA9IDA7CiAgICBmb3IgKDsgQSA8IE0ubGVuZ3RoICYmIEEgPCBJLmxlbmd0aCAmJiBNW0FdID09PSBJW0FdOyApCiAgICAgIEErKzsKICAgIGNvbnN0IFIgPSBNLmxlbmd0aCAtIEEgKyAoSS5sZW5ndGggLSBBKTsKICAgIHJldHVybiBRICsgUiAqIGo7CiAgfSwgWSA9IEl0LmFzc2lnbkJyYW5kZXNLb3BmKHsKICAgIGxheWVyczogeCwKICAgIGFkakxpc3Q6IEQsCiAgICBpbkFkakxpc3Q6IEUsCiAgICBkdW1teUlkczogZywKICAgIGdldEJyZWFkdGg6IGIsCiAgICBzZWNvbmRhcnlHYXA6IFEsCiAgICBnZXRHYXA6IEIKICB9KSwgJCA9IChyID8gWy4uLnldLnJldmVyc2UoKSA6IHkpLmZpbHRlcigKICAgIChhKSA9PiAobC5nZXQoYSkgfHwgW10pLnNvbWUoKHcpID0+ICFnLmhhcyh3KSkKICApLCBHID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgcSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChsZXQgYSA9IDA7IGEgPCAkLmxlbmd0aDsgYSsrKSB7CiAgICBjb25zdCB3ID0gJFthXTsKICAgIGZvciAoY29uc3QgTSBvZiBsLmdldCh3KSB8fCBbXSkKICAgICAgaWYgKCFnLmhhcyhNKSkKICAgICAgICBmb3IgKGNvbnN0IEkgb2YgWihNLCBzLCBtKSkgewogICAgICAgICAgY29uc3QgQSA9IEcuZ2V0KEkpOwogICAgICAgICAgQSA/IChBLm1pblBJZHggPSBNYXRoLm1pbihBLm1pblBJZHgsIGEpLCBBLm1heFBJZHggPSBNYXRoLm1heChBLm1heFBJZHgsIGEpKSA6IEcuc2V0KEksIHsgbWluUElkeDogYSwgbWF4UElkeDogYSB9KSwgcS5oYXMoSSkgfHwgcS5zZXQoSSwgW10pLCBxLmdldChJKS5wdXNoKE0pOwogICAgICAgIH0KICB9CiAgY29uc3QgRiA9ICQubWFwKAogICAgKGEpID0+IChsLmdldChhKSB8fCBbXSkuZmlsdGVyKCh3KSA9PiAhZy5oYXModykpCiAgKSwgSiA9IHp0KHMpLCBpdCA9IEFycmF5LmZyb20oRy5rZXlzKCkpLnNvcnQoCiAgICAoYSwgdykgPT4gKEouZ2V0KHcpIHx8IDApIC0gKEouZ2V0KGEpIHx8IDApCiAgKSwgZnQgPSBjID8gbnQgOiBkdCArIHJ0LCBodCA9IGMgPyBudCA6IHJ0LCBndCA9IGMgPyBtdCA6IDAsIHR0ID0gKGEpID0+IHsKICAgIGxldCB3ID0gMSAvIDAsIE0gPSAtMSAvIDA7CiAgICBmb3IgKGNvbnN0IFIgb2YgaS5nZXQoYSkgfHwgW10pCiAgICAgIGlmIChHLmhhcyhSKSkgewogICAgICAgIGNvbnN0IFggPSB0dChSKTsKICAgICAgICB3ID0gTWF0aC5taW4odywgWC5sZWZ0KSwgTSA9IE1hdGgubWF4KE0sIFgucmlnaHQpOwogICAgICB9IGVsc2UgaWYgKFkuaGFzKFIpKSB7CiAgICAgICAgY29uc3QgWCA9IFkuZ2V0KFIpOwogICAgICAgIHcgPSBNYXRoLm1pbih3LCBYKSwgTSA9IE1hdGgubWF4KE0sIFggKyBiKFIpKTsKICAgICAgfQogICAgY29uc3QgSSA9IHcgLSBmdCwgQSA9IE1hdGgubWF4KE0gKyBodCwgSSArIGd0KTsKICAgIHJldHVybiB7IGxlZnQ6IEksIHJpZ2h0OiBBIH07CiAgfSwgbHQgPSAoYSwgdykgPT4gewogICAgY29uc3QgTSA9IFooYSwgcywgbSk7CiAgICBsZXQgSSA9IDA7CiAgICBmb3IgKDsgSSA8IE0ubGVuZ3RoICYmIEkgPCB3Lmxlbmd0aCAmJiBNW0ldID09PSB3W0ldOyApCiAgICAgIEkrKzsKICAgIHJldHVybiBJIDwgTS5sZW5ndGggPyBNW0ldIDogbnVsbDsKICB9LCBQID0gKGEsIHcpID0+IHsKICAgIGNvbnN0IE0gPSBsdChhLCB3KTsKICAgIGlmIChNICYmIEcuaGFzKE0pKQogICAgICByZXR1cm4gdHQoTSk7CiAgICBjb25zdCBJID0gWS5nZXQoYSkgPz8gMDsKICAgIHJldHVybiB7IGxlZnQ6IEksIHJpZ2h0OiBJICsgYihhKSB9OwogIH0sIEMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAobGV0IGEgPSAwOyBhIDwgMzsgYSsrKQogICAgZm9yIChjb25zdCB3IG9mIGl0KSB7CiAgICAgIGNvbnN0IE0gPSBHLmdldCh3KSwgSSA9IHEuZ2V0KHcpLCBBID0gbmV3IFNldChJKSwgUiA9IFsuLi5aKHcsIHMsIEMpLCB3XTsKICAgICAgbGV0IFggPSAwLCBMID0gdHQodyk7CiAgICAgIGZvciAobGV0IFQgPSBNLm1pblBJZHg7IFQgPD0gTS5tYXhQSWR4OyBUKyspIHsKICAgICAgICBjb25zdCBrID0gRltUXSwgTyA9IGsuZmluZEluZGV4KChfKSA9PiBBLmhhcyhfKSk7CiAgICAgICAgaWYgKCEoTyA8PSAwKSkKICAgICAgICAgIGZvciAobGV0IF8gPSAwOyBfIDwgTzsgXysrKSB7CiAgICAgICAgICAgIGNvbnN0IFYgPSBrW19dLCBXID0gUChWLCBSKTsKICAgICAgICAgICAgWCA9IE1hdGgubWF4KFgsIFcucmlnaHQgKyBRIC0gTC5sZWZ0KTsKICAgICAgICAgIH0KICAgICAgfQogICAgICBpZiAoWCA+IDApIHsKICAgICAgICBmb3IgKGNvbnN0IFQgb2YgSSkKICAgICAgICAgIFkuc2V0KFQsIChZLmdldChUKSA/PyAwKSArIFgpOwogICAgICAgIEwgPSB0dCh3KTsKICAgICAgfQogICAgICBmb3IgKGxldCBUID0gTS5taW5QSWR4OyBUIDw9IE0ubWF4UElkeDsgVCsrKSB7CiAgICAgICAgY29uc3QgayA9IEZbVF07CiAgICAgICAgbGV0IE8gPSAtMTsKICAgICAgICBmb3IgKGxldCBWID0gay5sZW5ndGggLSAxOyBWID49IDA7IFYtLSkKICAgICAgICAgIGlmIChBLmhhcyhrW1ZdKSkgewogICAgICAgICAgICBPID0gVjsKICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICB9CiAgICAgICAgaWYgKE8gPT09IC0xIHx8IE8gPT09IGsubGVuZ3RoIC0gMSkgY29udGludWU7CiAgICAgICAgbGV0IF8gPSBMLnJpZ2h0ICsgUTsKICAgICAgICBmb3IgKGxldCBWID0gTyArIDE7IFYgPCBrLmxlbmd0aDsgVisrKSB7CiAgICAgICAgICBjb25zdCBXID0ga1tWXSwgdXQgPSBsdChXLCBSKTsKICAgICAgICAgIGlmICh1dCAmJiBHLmhhcyh1dCkpIHsKICAgICAgICAgICAgY29uc3Qgc3QgPSB0dCh1dCk7CiAgICAgICAgICAgIGlmIChzdC5sZWZ0IDwgXykgewogICAgICAgICAgICAgIGNvbnN0IFB0ID0gXyAtIHN0LmxlZnQ7CiAgICAgICAgICAgICAgZm9yIChjb25zdCBTdCBvZiBxLmdldCh1dCkgfHwgW10pCiAgICAgICAgICAgICAgICBZLnNldChTdCwgKFkuZ2V0KFN0KSA/PyAwKSArIFB0KTsKICAgICAgICAgICAgICBfID0gc3QucmlnaHQgKyBQdCArIFE7CiAgICAgICAgICAgIH0gZWxzZQogICAgICAgICAgICAgIF8gPSBNYXRoLm1heChfLCBzdC5yaWdodCArIFEpOwogICAgICAgICAgfSBlbHNlIHsKICAgICAgICAgICAgY29uc3Qgc3QgPSBZLmdldChXKSA/PyAwOwogICAgICAgICAgICBzdCA8IF8gPyAoWS5zZXQoVywgXyksIF8gKz0gYihXKSArIFEpIDogXyA9IHN0ICsgYihXKSArIFE7CiAgICAgICAgICB9CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgY29uc3QgSCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIE4gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGxldCBLID0gMDsKICBmb3IgKGxldCBhID0gMDsgYSA8ICQubGVuZ3RoOyBhKyspIHsKICAgIGNvbnN0IHcgPSBGW2FdOwogICAgbGV0IE0gPSAwLCBJID0gMCwgQSA9ICExOwogICAgZm9yIChjb25zdCBUIG9mIHcpIHsKICAgICAgY29uc3QgayA9IFooVCwgcywgbSk7CiAgICAgIGxldCBPID0gMCwgXyA9IDA7CiAgICAgIGZvciAoY29uc3QgViBvZiBrKSB7CiAgICAgICAgY29uc3QgVyA9IEcuZ2V0KFYpOwogICAgICAgIChXID09IG51bGwgPyB2b2lkIDAgOiBXLm1pblBJZHgpID09PSBhICYmIE8rKywgKFcgPT0gbnVsbCA/IHZvaWQgMCA6IFcubWF4UElkeCkgPT09IGEgJiYgXysrLCAhYyAmJiAoVyA9PSBudWxsID8gdm9pZCAwIDogVy5taW5QSWR4KSA9PT0gYSAmJiAoVyA9PSBudWxsID8gdm9pZCAwIDogVy5tYXhQSWR4KSA9PT0gYSAmJiAoQSA9ICEwKTsKICAgICAgfQogICAgICBNID0gTWF0aC5tYXgoTSwgTyksIEkgPSBNYXRoLm1heChJLCBfKTsKICAgIH0KICAgIGNvbnN0IFIgPSBjID8gTSAqIChkdCArIHJ0KSA6IE0gKiBudCwgWCA9IGMgPyBJICogcnQgOiBJICogbnQ7CiAgICBLICs9IFI7CiAgICBsZXQgTCA9IEEgPyBNYXRoLm1heCgwLCBtdCAtIG50ICogMikgOiAwOwogICAgZm9yIChjb25zdCBUIG9mIHcpIHsKICAgICAgY29uc3QgayA9IHQoVCksIE8gPSBjID8gay5oZWlnaHQgOiBrLndpZHRoLCBfID0gWS5nZXQoVCkgPz8gMCwgViA9IHsKICAgICAgICBpZDogVCwKICAgICAgICBsb2NhbFg6IGMgPyBfIDogSywKICAgICAgICBsb2NhbFk6IGMgPyBLIDogXywKICAgICAgICB3aWR0aDogay53aWR0aCwKICAgICAgICBoZWlnaHQ6IGsuaGVpZ2h0CiAgICAgIH07CiAgICAgIHMuY29udGFpbmVyc1tUXSA/IE4uc2V0KFQsIFYpIDogSC5zZXQoVCwgViksIEwgPSBNYXRoLm1heChMLCBPKTsKICAgIH0KICAgIEsgKz0gTCArIFggKyBYdDsKICB9CiAgZm9yIChjb25zdCBhIG9mIGl0KSB7CiAgICBjb25zdCB3ID0gaS5nZXQoYSkgfHwgW107CiAgICBpZiAody5sZW5ndGggPT09IDApIGNvbnRpbnVlOwogICAgbGV0IE0gPSAxIC8gMCwgSSA9IDEgLyAwLCBBID0gLTEgLyAwLCBSID0gLTEgLyAwOwogICAgZm9yIChjb25zdCBYIG9mIHcpIHsKICAgICAgY29uc3QgTCA9IEguZ2V0KFgpIHx8IE4uZ2V0KFgpOwogICAgICBMICYmIChNID0gTWF0aC5taW4oTSwgTC5sb2NhbFgpLCBJID0gTWF0aC5taW4oSSwgTC5sb2NhbFkpLCBBID0gTWF0aC5tYXgoQSwgTC5sb2NhbFggKyBMLndpZHRoKSwgUiA9IE1hdGgubWF4KFIsIEwubG9jYWxZICsgTC5oZWlnaHQpKTsKICAgIH0KICAgIE51bWJlci5pc0Zpbml0ZShNKSAmJiBOLnNldChhLCB7CiAgICAgIGlkOiBhLAogICAgICBsb2NhbFg6IE0gLSBudCwKICAgICAgbG9jYWxZOiBJIC0gZHQgLSBydCwKICAgICAgd2lkdGg6IE1hdGgubWF4KEEgLSBNICsgbnQgKiAyLCBtdCksCiAgICAgIGhlaWdodDogUiAtIEkgKyBkdCArIHJ0ICogMgogICAgfSk7CiAgfQogIGNvbnN0IHogPSBbLi4uSC52YWx1ZXMoKSwgLi4uTi52YWx1ZXMoKV0sIGV0ID0gTWF0aC5taW4oLi4uei5tYXAoKGEpID0+IGEubG9jYWxYKSwgMCksIGF0ID0gTWF0aC5taW4oLi4uei5tYXAoKGEpID0+IGEubG9jYWxZKSwgMCk7CiAgZm9yIChjb25zdCBhIG9mIHopCiAgICBhLmxvY2FsWCAtPSBldCwgYS5sb2NhbFkgLT0gYXQ7CiAgY29uc3Qgd3QgPSBNYXRoLm1heCguLi56Lm1hcCgoYSkgPT4gYS5sb2NhbFggKyBhLndpZHRoKSwgMCksIG90ID0gTWF0aC5tYXgoLi4uei5tYXAoKGEpID0+IGEubG9jYWxZICsgYS5oZWlnaHQpLCAwKTsKICByZXR1cm4gewogICAgd2lkdGg6IHd0LAogICAgaGVpZ2h0OiBvdCwKICAgIG5vZGVCb3hlczogQXJyYXkuZnJvbShILnZhbHVlcygpKSwKICAgIGNvbnRhaW5lckJveGVzOiBBcnJheS5mcm9tKE4udmFsdWVzKCkpCiAgfTsKfQpmdW5jdGlvbiB4dChTLCBlLCBzLCBpKSB7CiAgY29uc3QgdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGggPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCB1ID0gKHIpID0+IHsKICAgIHZhciBkOwogICAgaWYgKGguaGFzKHIpKSByZXR1cm47CiAgICBoLmFkZChyKTsKICAgIGNvbnN0IG4gPSAoKGQgPSBzLmNvbnRhaW5lcnNbcl0pID09IG51bGwgPyB2b2lkIDAgOiBkLnBhcmVudElkKSA/PyBudWxsOwogICAgdC5oYXMobikgfHwgdC5zZXQobiwgW10pLCB0LmdldChuKS5wdXNoKHsga2V5OiByLCBzY29yZTogMCB9KTsKICB9OwogIGZvciAoY29uc3QgciBvZiBTKSB7CiAgICBjb25zdCBuID0gWihyLCBzLCBpKTsKICAgIGZvciAoY29uc3QgZiBvZiBuKSB1KGYpOwogICAgY29uc3QgZCA9IG4ubGVuZ3RoID4gMCA/IG5bbi5sZW5ndGggLSAxXSA6IG51bGw7CiAgICB0LmhhcyhkKSB8fCB0LnNldChkLCBbXSksIHQuZ2V0KGQpLnB1c2goewogICAgICBrZXk6IHIsCiAgICAgIGxlYWZJZDogciwKICAgICAgc2NvcmU6IGUuZ2V0KHIpID8/IDAKICAgIH0pOwogIH0KICBjb25zdCBjID0gKHIpID0+IHsKICAgIGNvbnN0IGQgPSAodC5nZXQocikgfHwgW10pLm1hcCgobSkgPT4gbS5sZWFmSWQgPyB7IGlkczogW20ubGVhZklkXSwgYXZnU2NvcmU6IG0uc2NvcmUgfSA6IGMobS5rZXkpKTsKICAgIGQuc29ydCgobSwgRCkgPT4gbS5hdmdTY29yZSAtIEQuYXZnU2NvcmUpOwogICAgY29uc3QgZiA9IGQuZmxhdE1hcCgobSkgPT4gbS5pZHMpLCBnID0gZC5sZW5ndGggPiAwID8gZC5yZWR1Y2UoKG0sIEQpID0+IG0gKyBELmF2Z1Njb3JlLCAwKSAvIGQubGVuZ3RoIDogMDsKICAgIHJldHVybiB7IGlkczogZiwgYXZnU2NvcmU6IGcgfTsKICB9OwogIHJldHVybiBjKG51bGwpLmlkczsKfQpmdW5jdGlvbiBLdChTLCBlLCBzKSB7CiAgY29uc3QgaSA9IG5ldyBTZXQoUyksIHQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAoY29uc3QgbiBvZiBTKSB0LnNldChuLCBbXSk7CiAgZm9yIChjb25zdCBuIG9mIGUpCiAgICAhaS5oYXMobi5zb3VyY2VJZCkgfHwgIWkuaGFzKG4udGFyZ2V0SWQpIHx8ICh0LmdldChuLnNvdXJjZUlkKS5wdXNoKG4udGFyZ2V0SWQpLCB0LmdldChuLnRhcmdldElkKS5wdXNoKG4uc291cmNlSWQpKTsKICBjb25zdCBoID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgdSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChjb25zdCBuIG9mIFMpIHsKICAgIGNvbnN0IGQgPSBaKG4sIHMsIGgpOwogICAgaWYgKGQubGVuZ3RoID4gMCkgewogICAgICBjb25zdCBmID0gZFswXTsKICAgICAgdS5oYXMoZikgfHwgdS5zZXQoZiwgW10pLCB1LmdldChmKS5wdXNoKG4pOwogICAgfQogIH0KICBmb3IgKGNvbnN0IG4gb2YgdS52YWx1ZXMoKSkKICAgIGZvciAobGV0IGQgPSAxOyBkIDwgbi5sZW5ndGg7IGQrKykKICAgICAgdC5nZXQoblswXSkucHVzaChuW2RdKSwgdC5nZXQobltkXSkucHVzaChuWzBdKTsKICBjb25zdCBjID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgciA9IFtdOwogIGZvciAoY29uc3QgbiBvZiBTKSB7CiAgICBpZiAoYy5oYXMobikpIGNvbnRpbnVlOwogICAgY29uc3QgZCA9IFtdLCBmID0gW25dOwogICAgZm9yIChjLmFkZChuKTsgZi5sZW5ndGggPiAwOyApIHsKICAgICAgY29uc3QgZyA9IGYuc2hpZnQoKTsKICAgICAgZC5wdXNoKGcpOwogICAgICBmb3IgKGNvbnN0IG0gb2YgdC5nZXQoZykgfHwgW10pCiAgICAgICAgYy5oYXMobSkgfHwgKGMuYWRkKG0pLCBmLnB1c2gobSkpOwogICAgfQogICAgci5wdXNoKGQpOwogIH0KICByZXR1cm4gcjsKfQpmdW5jdGlvbiBPdChTLCBlLCBzLCBpKSB7CiAgdmFyIGgsIHU7CiAgbGV0IHQgPSBTOwogIGZvciAoOyB0OyApIHsKICAgIGlmIChlLmhhcyh0KSkgcmV0dXJuIHQ7CiAgICB0ID0gKChoID0gaS5ub2Rlc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IGgucGFyZW50SWQpID8/ICgodSA9IGkuY29udGFpbmVyc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IG51bGw7CiAgfQogIGlmIChpLmNvbnRhaW5lcnNbU10pIHsKICAgIGNvbnN0IGMgPSBbLi4ucy5nZXQoUykgfHwgW11dOwogICAgZm9yICg7IGMubGVuZ3RoID4gMDsgKSB7CiAgICAgIGNvbnN0IHIgPSBjLnNoaWZ0KCk7CiAgICAgIGlmIChlLmhhcyhyKSkgcmV0dXJuIHI7CiAgICAgIGNvbnN0IG4gPSBzLmdldChyKTsKICAgICAgbiAmJiBjLnB1c2goLi4ubik7CiAgICB9CiAgfQogIHJldHVybiBudWxsOwp9CmZ1bmN0aW9uIEJ0KFMsIGUpIHsKICB2YXIgaSwgdCwgaCwgdTsKICBsZXQgcyA9ICgoaSA9IGUubm9kZXNbU10pID09IG51bGwgPyB2b2lkIDAgOiBpLnBhcmVudElkKSA/PyAoKHQgPSBlLmNvbnRhaW5lcnNbU10pID09IG51bGwgPyB2b2lkIDAgOiB0LnBhcmVudElkKSA/PyBudWxsOwogIGZvciAoOyBzOyApIHsKICAgIGlmICgoaCA9IGUuY29udGFpbmVyc1tzXSkgIT0gbnVsbCAmJiBoLmNvbGxhcHNlZCkgcmV0dXJuICEwOwogICAgcyA9ICgodSA9IGUuY29udGFpbmVyc1tzXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IG51bGw7CiAgfQogIHJldHVybiAhMTsKfQpmdW5jdGlvbiBWdChTKSB7CiAgY29uc3QgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHMgPSAoaSwgdCkgPT4gewogICAgZS5oYXMoaSkgfHwgZS5zZXQoaSwgW10pLCBlLmdldChpKS5wdXNoKHQpOwogIH07CiAgZm9yIChjb25zdCBbaSwgdF0gb2YgT2JqZWN0LmVudHJpZXMoUy5ub2RlcykpIHModC5wYXJlbnRJZCA/PyBudWxsLCBpKTsKICBmb3IgKGNvbnN0IFtpLCB0XSBvZiBPYmplY3QuZW50cmllcyhTLmNvbnRhaW5lcnMpKSBzKHQucGFyZW50SWQgPz8gbnVsbCwgaSk7CiAgcmV0dXJuIGU7Cn0KZnVuY3Rpb24genQoUykgewogIGNvbnN0IGUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBzID0gKGkpID0+IHsKICAgIHZhciB1OwogICAgaWYgKGUuaGFzKGkpKSByZXR1cm4gZS5nZXQoaSk7CiAgICBjb25zdCB0ID0gKHUgPSBTLmNvbnRhaW5lcnNbaV0pID09IG51bGwgPyB2b2lkIDAgOiB1LnBhcmVudElkOwogICAgaWYgKCF0IHx8ICFTLmNvbnRhaW5lcnNbdF0pCiAgICAgIHJldHVybiBlLnNldChpLCAwKSwgMDsKICAgIGNvbnN0IGggPSAxICsgcyh0KTsKICAgIHJldHVybiBlLnNldChpLCBoKSwgaDsKICB9OwogIGZvciAoY29uc3QgaSBvZiBPYmplY3Qua2V5cyhTLmNvbnRhaW5lcnMpKQogICAgcyhpKTsKICByZXR1cm4gZTsKfQpmdW5jdGlvbiBaKFMsIGUsIHMpIHsKICB2YXIgaCwgdSwgYzsKICBjb25zdCBpID0gW107CiAgbGV0IHQgPSBzLmhhcyhTKSA/IHMuZ2V0KFMpIDogKChoID0gZS5ub2Rlc1tTXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGgucGFyZW50SWQpID8/ICgodSA9IGUuY29udGFpbmVyc1tTXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IG51bGw7CiAgZm9yICg7IHQ7ICkKICAgIGkucHVzaCh0KSwgdCA9ICgoYyA9IGUuY29udGFpbmVyc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IGMucGFyZW50SWQpID8/IG51bGw7CiAgcmV0dXJuIGkucmV2ZXJzZSgpOwp9CmZ1bmN0aW9uIEp0KFMsIGUsIHMsIGkpIHsKICBjb25zdCB0ID0gWihTLCBzLCBpKSwgaCA9IFooZSwgcywgaSksIHUgPSBbXTsKICBmb3IgKGxldCBjID0gMDsgYyA8IE1hdGgubWluKHQubGVuZ3RoLCBoLmxlbmd0aCkgJiYgdFtjXSA9PT0gaFtjXTsgYysrKQogICAgdS5wdXNoKHRbY10pOwogIHJldHVybiB1Owp9CmZ1bmN0aW9uIFJ0KFMsIGUsIHMpIHsKICB2YXIgaCwgdTsKICBsZXQgaSA9IFMsIHQgPSBudWxsOwogIGZvciAoOyBpOyApCiAgICBzLmhhcyhpKSAmJiAodCA9IGkpLCBpID0gKChoID0gZS5ub2Rlc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGgucGFyZW50SWQpID8/ICgodSA9IGUuY29udGFpbmVyc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IHZvaWQgMDsKICByZXR1cm4gdCA/PyBTOwp9CmNsYXNzIFF0IHsKICBhc3luYyBleGVjdXRlKGUsIHMsIGkpIHsKICAgIGNvbnN0IHQgPSBPYmplY3QudmFsdWVzKGUuY29udGFpbmVycyksIGggPSBuZXcgU2V0KAogICAgICB0LmZpbHRlcigoZCkgPT4gISFkLmNvbGxhcHNlZCkubWFwKChkKSA9PiBkLmlkKQogICAgKSwgdSA9IHt9OwogICAgZm9yIChjb25zdCBbZCwgZl0gb2YgT2JqZWN0LmVudHJpZXMoZS5lZGdlcykpIHsKICAgICAgY29uc3QgZyA9IFJ0KGYuc291cmNlSWQsIGUsIGgpLCBtID0gUnQoZi50YXJnZXRJZCwgZSwgaCk7CiAgICAgIGcgIT09IG0gJiYgKHVbZF0gPSB7CiAgICAgICAgLi4uZiwKICAgICAgICBzb3VyY2VJZDogZywKICAgICAgICB0YXJnZXRJZDogbQogICAgICB9KTsKICAgIH0KICAgIGNvbnN0IGMgPSB7CiAgICAgIC4uLmUsCiAgICAgIGVkZ2VzOiB1CiAgICB9LCByID0gT2JqZWN0LmtleXMoZS5jb250YWluZXJzKS5sZW5ndGg7CiAgICByZXR1cm4gKGkgIT0gbnVsbCAmJiBpLm1vZGUgJiYgaS5tb2RlICE9PSAiYXV0byIgPyBpLm1vZGUgOiByID4gMCA/ICJjb25jdXJyZW50IiA6ICJmbG93IikgPT09ICJjb25jdXJyZW50IiA/IHl0LmV4ZWN1dGUoCiAgICAgIGMsCiAgICAgIG5ldyBZdCgoaSA9PSBudWxsID8gdm9pZCAwIDogaS5hc3BlY3RSYXRpbykgPz8gMS41NSksCiAgICAgIHMKICAgICkgOiBVdC5leGVjdXRlKGMsIHMsIGkpOwogIH0KfQpjb25zdCBadCA9IG5ldyBRdCgpOwpzZWxmLm9ubWVzc2FnZSA9IGFzeW5jIChTKSA9PiB7CiAgY29uc3QgeyBpZDogZSwgZ3JhcGg6IHMsIG1lYXN1cmVtZW50czogaSwgb3B0aW9uczogdCB9ID0gUy5kYXRhOwogIHRyeSB7CiAgICBjb25zdCBoID0gbmV3IE1hcChpKSwgdSA9IGF3YWl0IFp0LmV4ZWN1dGUocywgaCwgdCk7CiAgICBzZWxmLnBvc3RNZXNzYWdlKHsgaWQ6IGUsIHN1Y2Nlc3M6ICEwLCBsYXlvdXQ6IHUgfSk7CiAgfSBjYXRjaCAoaCkgewogICAgc2VsZi5wb3N0TWVzc2FnZSh7IGlkOiBlLCBzdWNjZXNzOiAhMSwgZXJyb3I6IGgubWVzc2FnZSB9KTsKICB9Cn07Cg==", pg = (e) => Uint8Array.from(atob(e), (t) => t.charCodeAt(0)), ve = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", pg(Pe)], { type: "text/javascript;charset=utf-8" });
function Gg(e) {
  let t;
  try {
    if (t = ve && (self.URL || self.webkitURL).createObjectURL(ve), !t) throw "";
    const o = new Worker(t, {
      type: "module",
      name: e == null ? void 0 : e.name
    });
    return o.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(t);
    }), o;
  } catch {
    return new Worker(
      "data:text/javascript;base64," + Pe,
      {
        type: "module",
        name: e == null ? void 0 : e.name
      }
    );
  }
}
class Zg {
  constructor() {
    Ut(this, "worker", null);
    Ut(this, "pendingRequests", /* @__PURE__ */ new Map());
    Ut(this, "fallbackEngine", new Kg());
    if (typeof Worker < "u")
      try {
        this.worker = new Gg(), this.worker.onmessage = (t) => {
          const { id: o, success: r, layout: g, error: h } = t.data, l = this.pendingRequests.get(o);
          l && (this.pendingRequests.delete(o), r ? l.resolve(g) : l.reject(new Error(h)));
        }, this.worker.onerror = (t) => {
          console.warn("[SysFlow Worker] Error in worker, falling back to sync engine:", t);
        };
      } catch (t) {
        console.warn("[SysFlow Worker] Failed to instantiate worker. Falling back to sync engine:", t), this.worker = null;
      }
  }
  execute(t, o, r) {
    return this.worker ? new Promise((g, h) => {
      const l = `req_${Date.now()}_${Math.random()}`;
      this.pendingRequests.set(l, { resolve: g, reject: h });
      const I = Array.from(o.entries());
      this.worker.postMessage({
        id: l,
        graph: t,
        measurements: I,
        options: r
      });
    }) : this.fallbackEngine.execute(t, o, r);
  }
  dispose() {
    this.worker && (this.worker.terminate(), this.worker = null), this.pendingRequests.clear();
  }
}
class Lg {
  canDrag() {
    return !0;
  }
  onDragMove(t) {
    return t.cursorWorld;
  }
  isDescendantContainer(t, o, r) {
    var l, I;
    let g = (l = r.containers[t]) == null ? void 0 : l.parentId;
    const h = /* @__PURE__ */ new Set();
    for (; g; ) {
      if (g === o || h.has(g)) return !0;
      h.add(g), g = (I = r.containers[g]) == null ? void 0 : I.parentId;
    }
    return !1;
  }
  onDragEnd(t) {
    const { draggedEntity: o, hoveredEntity: r, graph: g } = t;
    return r && (r.id === o.id || this.isDescendantContainer(r.id, o.id, g)) ? null : r && g.containers[r.id] ? o.parentId === r.id ? null : {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: o.id,
        newParentId: r.id
      }
    } : !r && o.parentId !== null && o.parentId !== void 0 ? {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: o.id,
        newParentId: null
      }
    } : null;
  }
}
class Og {
  constructor() {
    Ut(this, "dragOffThreshold", 60);
  }
  canDrag() {
    return !0;
  }
  onDragMove(t) {
    return t.cursorWorld;
  }
  onDragEnd(t) {
    const {
      draggedEntity: o,
      selectedEntities: r,
      hoveredEdge: g,
      hoveredEntity: h,
      cursorWorld: l,
      startWorldPos: I,
      graph: C
    } = t, c = r && r.length > 1 ? r : [o], f = c.length > 1, B = Math.hypot(
      l.x - I.x,
      l.y - I.y
    );
    if (h && C.containers[h.id]) {
      const w = c.filter((D) => D.id !== h.id && D.parentId !== h.id).map((D) => D.id);
      return w.length === 0 ? null : f ? {
        type: "ENTITIES_REPARENT",
        payload: {
          entityIds: w,
          newParentId: h.id
        }
      } : {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: w[0],
          newParentId: h.id
        }
      };
    }
    if (!h && !g) {
      if (f) {
        if (B >= this.dragOffThreshold) {
          const W = c.filter((d) => d.parentId !== null && d.parentId !== void 0).map((d) => d.id);
          if (W.length > 0)
            return {
              type: "ENTITIES_REPARENT",
              payload: {
                entityIds: W,
                newParentId: null
              }
            };
        }
        return null;
      }
      const w = Object.values(C.edges).filter(
        (W) => W.targetId === o.id
      ), D = Object.values(C.edges).filter(
        (W) => W.sourceId === o.id
      );
      return w.length === 1 && D.length === 1 && w[0].sourceId !== D[0].targetId && C.nodes[o.id] && w.length === 1 && D.length === 1 && w[0].sourceId !== D[0].targetId ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: o.id,
          incomingEdgeId: w[0].id,
          outgoingEdgeId: D[0].id
        }
      } : B >= this.dragOffThreshold && o.parentId !== null && o.parentId !== void 0 ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: o.id,
          newParentId: null
        }
      } : null;
    }
    if (f || !C.nodes[o.id] || B <= 4)
      return null;
    const G = (w) => {
      const D = C.nodes[w.id] || w;
      if (!D.ports || D.ports.length === 0) return "";
      const W = Object.values(C.edges).find((y) => y.targetId === w.id);
      if (W) {
        const y = D.ports.find((s) => s.id === W.targetPortId);
        if (y) return y.id;
      }
      const d = new Set(
        Object.values(C.edges).filter((y) => y.sourceId === w.id).map((y) => y.sourcePortId)
      ), n = D.ports.find((y) => !d.has(y.id));
      return n ? n.id : D.ports[0].id;
    };
    if (g)
      return g.sourceId === o.id || g.targetId === o.id ? null : {
        type: "EDGE_REWIRE",
        payload: {
          edgeId: g.id,
          newSourceId: g.sourceId,
          newTargetId: o.id,
          newTargetPortId: G(o)
        }
      };
    if (h && h.id !== o.id && C.nodes[h.id]) {
      const w = Object.values(C.edges).find(
        (D) => D.targetId === h.id && D.sourceId !== o.id
      );
      if (w)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: w.id,
            newSourceId: w.sourceId,
            newTargetId: o.id,
            newTargetPortId: G(o)
          }
        };
    }
    return null;
  }
}
function kg(e, t = { min: 0.15, max: 3 }) {
  const [o, r] = bt({
    x: 80,
    y: 80,
    zoom: 1
  }), g = Bt(o), h = Bt(!1), l = Bt({ x: 0, y: 0 }), I = t.min, C = t.max, c = et(
    (p) => {
      const K = typeof p == "function" ? p(g.current) : p;
      g.current = K, r(K);
    },
    []
  ), f = et(
    (p, K) => {
      p === 0 && K === 0 || c((Y) => ({
        ...Y,
        x: Y.x + p,
        y: Y.y + K
      }));
    },
    [c]
  ), B = et(
    (p, K) => {
      if (!e.current) return { x: p, y: K };
      const Y = e.current.getBoundingClientRect(), u = g.current;
      return {
        x: (p - Y.left - u.x) / u.zoom,
        y: (K - Y.top - u.y) / u.zoom
      };
    },
    [e]
  ), G = et(
    (p) => {
      if (!e.current) return;
      const K = [
        ...Object.values(p.nodes),
        ...Object.values(p.containers)
      ];
      if (K.length === 0) {
        c({ x: 80, y: 80, zoom: 1 });
        return;
      }
      let Y = 1 / 0, u = 1 / 0, m = -1 / 0, A = -1 / 0;
      for (const _ of K)
        Y = Math.min(Y, _.x), u = Math.min(u, _.y), m = Math.max(m, _.x + _.width), A = Math.max(A, _.y + _.height);
      const S = e.current.getBoundingClientRect(), Q = 80, Z = Math.max(m - Y, 100), x = Math.max(A - u, 100), V = (S.width - Q * 2) / Z, H = (S.height - Q * 2) / x, j = Math.min(
        Math.max(Math.min(V, H), I),
        Math.min(C, 1.25)
      ), $ = (S.width - Z * j) / 2 - Y * j, T = (S.height - x * j) / 2 - u * j;
      c({
        x: $,
        y: T,
        zoom: j
      });
    },
    [e, I, C, c]
  );
  Pt(() => {
    const p = e.current;
    if (!p) return;
    const K = (Y) => {
      Y.preventDefault(), Y.stopPropagation();
      const u = Y.deltaMode === 1 ? 16 : Y.deltaMode === 2 ? 400 : 1, m = Y.deltaX * u, A = Y.deltaY * u;
      if (Y.ctrlKey || Y.metaKey) {
        const S = p.getBoundingClientRect(), Q = Y.clientX - S.left, Z = Y.clientY - S.top, x = g.current, V = Math.max(-100, Math.min(100, A)), H = Math.exp(-V * 0.01), j = Math.min(Math.max(x.zoom * H, I), C), $ = Q - (Q - x.x) * (j / x.zoom), T = Z - (Z - x.y) * (j / x.zoom);
        c({ x: $, y: T, zoom: j });
      } else
        c((S) => ({
          ...S,
          x: S.x - m,
          y: S.y - A
        }));
    };
    return p.addEventListener("wheel", K, { passive: !1 }), () => {
      p.removeEventListener("wheel", K);
    };
  }, [e, I, C, c]);
  const w = et((p) => {
  }, []), D = et((p, K) => {
    h.current = !0;
    const Y = g.current;
    l.current = { x: p - Y.x, y: K - Y.y };
  }, []), W = et(
    (p, K) => {
      h.current && c((Y) => ({
        ...Y,
        x: p - l.current.x,
        y: K - l.current.y
      }));
    },
    [c]
  ), d = et(() => {
    h.current = !1;
  }, []), n = et(
    (p, K, Y, u, m) => {
      if (!e.current) return;
      const A = e.current.getBoundingClientRect(), S = Math.min(Math.max(m, I), C);
      c({
        x: Y - A.left - p * S,
        y: u - A.top - K * S,
        zoom: S
      });
    },
    [e, I, C, c]
  ), y = et(() => {
    c({ x: 80, y: 80, zoom: 1 });
  }, [c]), s = et(
    (p) => {
      c((K) => {
        const Y = Math.min(Math.max(K.zoom * p, I), C);
        if (!e.current)
          return { ...K, zoom: Y };
        const u = e.current.getBoundingClientRect(), m = u.width / 2, A = u.height / 2, S = Y / K.zoom;
        return {
          x: m - (m - K.x) * S,
          y: A - (A - K.y) * S,
          zoom: Y
        };
      });
    },
    [e, I, C, c]
  ), a = et(() => s(1.2), [s]), b = et(() => s(1 / 1.2), [s]);
  return {
    transform: o,
    setTransform: c,
    panBy: f,
    screenToWorld: B,
    onWheel: w,
    startPan: D,
    updatePan: W,
    endPan: d,
    applyPinch: n,
    resetTransform: y,
    zoomIn: a,
    zoomOut: b,
    zoomToFit: G,
    isPanning: h
  };
}
function xg(e) {
  const [t, o] = bt(
    /* @__PURE__ */ new Map()
  );
  Bt(/* @__PURE__ */ new Map());
  const r = Bt(/* @__PURE__ */ new Map()), g = et((h, l) => {
    l ? r.current.set(h, l) : r.current.delete(h);
  }, []);
  return Pt(() => {
    const h = new ResizeObserver((l) => {
      let I = !1;
      const C = new Map(t);
      for (const c of l) {
        const f = c.target.getAttribute("data-sysflow-measure-id");
        if (!f) continue;
        const B = Math.ceil(c.contentRect.width), G = Math.ceil(c.contentRect.height), w = C.get(f);
        (!w || w.width !== B || w.height !== G) && (C.set(f, { width: B, height: G }), I = !0);
      }
      I && o(C);
    });
    return r.current.forEach((l) => h.observe(l)), () => {
      h.disconnect();
    };
  }, [e]), { measurements: t, registerMeasureElement: g };
}
function Hg(e, t, o, r, g, h = [], l = "LR", I) {
  const [C, c] = bt(null), f = Bt(C);
  f.current = C;
  const B = Bt(null), G = Bt(!1), w = Bt(!1), [D, W] = bt(null), d = Bt(null), n = Bt(null), y = et(
    (u, m) => {
      let A = null, S = 1 / 0;
      const Q = (Z, x) => {
        var j, $;
        let V = (j = e.containers[Z]) == null ? void 0 : j.parentId;
        const H = /* @__PURE__ */ new Set();
        for (; V; ) {
          if (V === x || H.has(V)) return !0;
          H.add(V), V = ($ = e.containers[V]) == null ? void 0 : $.parentId;
        }
        return !1;
      };
      for (const [Z, x] of Object.entries(t.containers))
        if (Z !== m && !(e.containers[m] && Q(Z, m)) && u.x >= x.x && u.x <= x.x + x.width && u.y >= x.y && u.y <= x.y + x.height) {
          const V = x.width * x.height;
          V < S && (S = V, A = e.containers[Z] || null);
        }
      if (A) return A;
      for (const [Z, x] of Object.entries(t.nodes))
        if (Z !== m && u.x >= x.x && u.x <= x.x + x.width && u.y >= x.y && u.y <= x.y + x.height)
          return e.nodes[Z] || null;
      return null;
    },
    [t, e]
  ), s = et(
    (u, m) => {
      if (e.containers[m]) return null;
      let A = null, S = 45;
      const Q = (Z, x) => {
        const V = e.nodes[Z], H = t.nodes[Z];
        if (V && H) {
          const T = Mt(
            V,
            H,
            l,
            e.edges,
            I
          ).get(x);
          return T ? { x: T.worldX, y: T.worldY } : { x: H.x + H.width / 2, y: H.y + H.height / 2 };
        }
        const j = t.containers[Z];
        return j ? { x: j.x + j.width / 2, y: j.y + j.height / 2 } : null;
      };
      for (const Z of Object.values(e.edges)) {
        if (Z.sourceId === m || Z.targetId === m) continue;
        const x = Q(Z.sourceId, Z.sourcePortId), V = Q(Z.targetId, Z.targetPortId);
        if (!x || !V) continue;
        const H = V.x - x.x, j = V.y - x.y, $ = H * H + j * j, T = $ === 0 ? 0 : Math.max(0, Math.min(1, ((u.x - x.x) * H + (u.y - x.y) * j) / $)), _ = x.x + T * H, v = x.y + T * j, M = Math.hypot(u.x - _, u.y - v);
        M < S && (S = M, A = Z);
      }
      return A;
    },
    [t, e, l, I]
  ), a = et(
    (u, m) => {
      if (m.stopPropagation(), o.canDrag && !o.canDrag(u, e))
        return;
      const S = h.length > 1 && h.includes(u.id) ? h.map(
        (Z) => e.nodes[Z] ?? e.containers[Z]
      ).filter((Z) => !!Z) : [u];
      B.current = { x: m.clientX, y: m.clientY }, G.current = !1, w.current = !1;
      const Q = r(m.clientX, m.clientY);
      c({
        draggedEntity: u,
        draggedEntities: S.length > 0 ? S : [u],
        ghostPosition: Q,
        startPosition: Q
      });
    },
    [e, o, r, h]
  ), b = et(
    (u, m) => {
      const A = f.current;
      if (!A) return;
      !G.current && B.current && Math.hypot(
        u - B.current.x,
        m - B.current.y
      ) > 4 && (G.current = !0);
      const S = r(u, m), Q = y(
        S,
        A.draggedEntity.id
      ), Z = s(
        S,
        A.draggedEntity.id
      );
      d.current = Q, n.current = Z, Q && e.containers[Q.id] ? W(Q.id) : W(null);
      const x = o.onDragMove ? o.onDragMove({
        draggedEntity: A.draggedEntity,
        selectedEntities: A.draggedEntities,
        cursorWorld: S,
        startWorldPos: A.startPosition,
        hoveredEntity: Q,
        hoveredEdge: Z,
        graph: e,
        layout: t
      }) : S;
      x && c((V) => V ? { ...V, ghostPosition: x } : null);
    },
    [r, o, e, t, y, s]
  ), p = et(
    (u) => {
      b(u.clientX, u.clientY);
    },
    [b]
  ), K = et(
    (u) => {
      const m = f.current;
      if (!m) return;
      const A = G.current;
      if (A && (w.current = !0, window.setTimeout(() => {
        w.current = !1;
      }, 0)), B.current = null, G.current = !1, !A) {
        c(null), W(null), d.current = null, n.current = null;
        return;
      }
      const S = r(u.clientX, u.clientY), Q = y(S, m.draggedEntity.id), Z = s(S, m.draggedEntity.id), x = o.onDragEnd({
        draggedEntity: m.draggedEntity,
        selectedEntities: m.draggedEntities,
        cursorWorld: S,
        startWorldPos: m.startPosition,
        hoveredEntity: Q,
        hoveredEdge: Z,
        graph: e,
        layout: t
      });
      try {
        x && g(x);
      } finally {
        c(null), W(null), d.current = null, n.current = null;
      }
    },
    [r, o, e, t, y, s, g]
  ), Y = et(() => w.current ? (w.current = !1, !0) : !1, []);
  return {
    dragState: C,
    hoveredContainerId: D,
    handlePointerDown: a,
    handlePointerMove: p,
    handlePointerUp: K,
    updateDragAtScreenPos: b,
    consumeSuppressClick: Y
  };
}
function Eg(e, t) {
  const o = [], r = [], g = [], h = [], l = [], I = [], C = [], c = [];
  for (const [f, B] of Object.entries(t.nodes))
    e.nodes[f] ? e.nodes[f] !== B && r.push(B) : o.push(B);
  for (const f of Object.keys(e.nodes))
    t.nodes[f] || g.push(f);
  for (const [f, B] of Object.entries(t.containers))
    e.containers[f] ? e.containers[f] !== B && l.push(B) : h.push(B);
  for (const f of Object.keys(e.containers))
    t.containers[f] || I.push(f);
  for (const [f, B] of Object.entries(t.edges))
    e.edges[f] || C.push(B);
  for (const [f, B] of Object.entries(e.edges))
    t.edges[f] || c.push(B);
  return {
    createdNodes: o,
    updatedNodes: r,
    deletedNodes: g,
    createdContainers: h,
    updatedContainers: l,
    deletedContainers: I,
    createdEdges: C,
    deletedEdges: c
  };
}
function Dg(e) {
  return e.createdNodes.length > 0 || e.updatedNodes.length > 0 || e.deletedNodes.length > 0 || e.deletedContainers && e.deletedContainers.length > 0 || e.createdEdges.length > 0 || e.deletedEdges.length > 0;
}
function zg(e, t) {
  const [o, r] = bt({
    history: [e],
    index: 0
  }), [g, h] = bt(null), l = Bt(t);
  l.current = t;
  const I = o.history[o.index] ?? o.history[0] ?? e, C = et((s) => {
    var b;
    const a = Se(s);
    if ((b = l.current) != null && b.onMutate) {
      const p = Eg(I, a);
      Dg(p) && l.current.onMutate(p);
    }
    r((p) => {
      const K = p.history.slice(0, p.index + 1);
      return {
        history: [...K, a],
        index: K.length
      };
    });
  }, [I]), c = et((s) => {
    const a = Se(s);
    r({
      history: [a],
      index: 0
    });
  }, []), f = et(() => {
    r((s) => ({
      ...s,
      index: Math.max(0, s.index - 1)
    }));
  }, []), B = et(() => {
    r((s) => ({
      ...s,
      index: Math.min(s.history.length - 1, s.index + 1)
    }));
  }, []), G = et(
    (s) => {
      var Y;
      if (!s || s.length === 0) return;
      let a = s;
      if ((Y = l.current) != null && Y.canDelete) {
        const u = l.current.canDelete(s);
        if (typeof u == "boolean") {
          if (!u) return;
        } else Array.isArray(u) && (a = u);
      }
      if (a.length === 0) return;
      const b = { ...I.nodes }, p = { ...I.containers }, K = { ...I.edges };
      for (const u of a)
        delete b[u], delete p[u], delete K[u];
      C({
        ...I,
        nodes: b,
        containers: p,
        edges: K
      });
    },
    [I, C]
  ), w = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (s) => {
    const a = Math.random() * 16 | 0;
    return (s === "x" ? a : a & 3 | 8).toString(16);
  }), D = et(
    (s) => {
      var p, K, Y;
      const a = I, b = l.current;
      if (s.type === "ENTITY_REPARENT") {
        const { entityId: u, newParentId: m } = s.payload, A = {
          ...a,
          nodes: { ...a.nodes },
          containers: { ...a.containers }
        };
        A.nodes[u] ? A.nodes[u] = { ...A.nodes[u], parentId: m } : A.containers[u] && (A.containers[u] = { ...A.containers[u], parentId: m }), C(A);
      } else if (s.type === "ENTITIES_REPARENT") {
        const { entityIds: u, newParentId: m } = s.payload;
        if (!u || u.length === 0) return;
        const A = { ...a.nodes }, S = { ...a.containers };
        let Q = !1;
        for (const Z of u)
          A[Z] && A[Z].parentId !== m ? (A[Z] = { ...A[Z], parentId: m }, Q = !0) : S[Z] && S[Z].parentId !== m && (S[Z] = {
            ...S[Z],
            parentId: m
          }, Q = !0);
        Q && C({
          ...a,
          nodes: A,
          containers: S
        });
      } else if (s.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: u, direction: m, suggestedNewNodeId: A, suggestedNewEdge1Id: S, suggestedNewEdge2Id: Q } = s.payload, Z = a.edges[u.id];
        if (!Z) return;
        const x = a.nodes[Z.sourceId];
        if (b != null && b.canConnect && (!b.canConnect(Z.sourceId, A) || !b.canConnect(A, Z.targetId)))
          return;
        const V = m === "BT", H = m === "TB", j = `p_in_${Date.now()}`, $ = `p_out_${Date.now() + 1}`;
        let T = "left", _ = "right";
        V ? (T = "bottom", _ = "top") : H ? (T = "top", _ = "bottom") : m === "RL" && (T = "right", _ = "left");
        const v = (p = b == null ? void 0 : b.createNodeEntity) == null ? void 0 : p.call(b, {
          edge: Z,
          direction: m,
          suggestedType: (x == null ? void 0 : x.type) || "FlowTask"
        }), M = {
          id: (v == null ? void 0 : v.id) || A,
          label: (v == null ? void 0 : v.label) || `Node ${Object.keys(a.nodes).length + 1}`,
          type: (v == null ? void 0 : v.type) || (x == null ? void 0 : x.type) || "FlowTask",
          parentId: (v == null ? void 0 : v.parentId) ?? (x == null ? void 0 : x.parentId) ?? null,
          ports: (v == null ? void 0 : v.ports) || [
            { id: j, label: "in", side: T },
            { id: $, label: "out", side: _ }
          ],
          data: (v == null ? void 0 : v.data) || {},
          ...v
        }, It = M.ports.find((dt) => dt.label.toLowerCase().includes("in")) || M.ports.find((dt) => dt.side === (V ? "bottom" : "top")) || M.ports[0], st = M.ports.find((dt) => dt.label.toLowerCase().includes("out")) || M.ports.find((dt) => dt.side === (V ? "top" : "bottom")) || M.ports[M.ports.length - 1], ft = It ? It.id : j, tt = st ? st.id : $, yt = {
          id: S,
          sourceId: Z.sourceId,
          sourcePortId: Z.sourcePortId,
          targetId: M.id,
          targetPortId: ft
        }, Kt = {
          id: Q,
          sourceId: M.id,
          sourcePortId: tt,
          targetId: Z.targetId,
          targetPortId: Z.targetPortId
        }, it = { ...a.edges };
        delete it[Z.id], it[S] = yt, it[Q] = Kt, C({
          ...a,
          nodes: { ...a.nodes, [M.id]: M },
          edges: it
        });
      } else if (s.type === "NODE_EXTRACT") {
        const { incomingEdgeId: u, outgoingEdgeId: m } = s.payload, A = a.edges[u], S = a.edges[m];
        if (!A || !S || b != null && b.canConnect && !b.canConnect(A.sourceId, S.targetId))
          return;
        const Q = { ...a.edges };
        delete Q[u], delete Q[m];
        const Z = w();
        Q[Z] = {
          id: Z,
          sourceId: A.sourceId,
          sourcePortId: A.sourcePortId,
          targetId: S.targetId,
          targetPortId: S.targetPortId
        }, C({
          ...a,
          edges: Q
        });
      } else if (s.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: u,
          position: m,
          portId: A,
          direction: S,
          suggestedNewNodeId: Q,
          suggestedNewEdgeId: Z
        } = s.payload, x = S === "BT", V = S === "TB", H = S === "RL", j = x ? "bottom" : V ? "top" : H ? "right" : "left", $ = x ? "top" : V ? "bottom" : H ? "left" : "right", T = `p_in_${Date.now()}`, _ = `p_out_${Date.now() + 1}`, v = A ? u.ports.find((N) => N.id === A) : void 0, M = ((K = v == null ? void 0 : v.label) == null ? void 0 : K.toLowerCase()) || "", It = M === "in" || M.startsWith("in_") || M.endsWith("_in"), st = M === "out" || M.startsWith("out_") || M.endsWith("_out"), tt = It ? !0 : st ? !1 : x && m === "bottom" || V && m === "top" || !x && !V && !H && m === "left" || H && m === "right", yt = tt ? Q : u.id, Kt = tt ? u.id : Q;
        if (b != null && b.canConnect && !b.canConnect(yt, Kt))
          return;
        const it = (Y = b == null ? void 0 : b.createNodeEntity) == null ? void 0 : Y.call(b, {
          sourceNode: u,
          position: m,
          direction: S,
          suggestedType: u.type
        }), dt = {
          id: (it == null ? void 0 : it.id) || Q,
          label: (it == null ? void 0 : it.label) || `Node ${Object.keys(a.nodes).length + 1}`,
          type: (it == null ? void 0 : it.type) || u.type,
          ports: (it == null ? void 0 : it.ports) || [
            { id: T, label: "in", side: j },
            { id: _, label: "out", side: $ }
          ],
          data: (it == null ? void 0 : it.data) || {},
          parentId: (it == null ? void 0 : it.parentId) ?? (u == null ? void 0 : u.parentId) ?? null,
          ...it
        }, E = dt.ports.find((N) => N.label.toLowerCase().includes("in")) || dt.ports.find((N) => N.side === j) || dt.ports[0], P = dt.ports.find((N) => N.label.toLowerCase().includes("out")) || dt.ports.find((N) => N.side === $) || dt.ports[dt.ports.length - 1], O = E ? E.id : T, R = P ? P.id : _, q = v || u.ports.find((N) => N.label.toLowerCase() === "in") || u.ports[0], F = v || u.ports.find((N) => N.label.toLowerCase() === "out") || u.ports[u.ports.length - 1], rt = tt ? {
          id: Z,
          sourceId: dt.id,
          sourcePortId: R,
          targetId: u.id,
          targetPortId: (q == null ? void 0 : q.id) || "in"
        } : {
          id: Z,
          sourceId: u.id,
          sourcePortId: (F == null ? void 0 : F.id) || "out",
          targetId: dt.id,
          targetPortId: O
        };
        C({
          ...a,
          nodes: { ...a.nodes, [dt.id]: dt },
          edges: { ...a.edges, [Z]: rt }
        });
      } else if (s.type === "CONTAINER_TOGGLE_COLLAPSE") {
        const { containerId: u, collapsed: m } = s.payload;
        a.containers[u] && C({
          ...a,
          containers: {
            ...a.containers,
            [u]: { ...a.containers[u], collapsed: m }
          }
        });
      } else if (s.type === "NODE_UPDATE") {
        const { id: u, updates: m } = s.payload;
        a.nodes[u] && C({
          ...a,
          nodes: {
            ...a.nodes,
            [u]: { ...a.nodes[u], ...m }
          }
        });
      } else if (s.type === "EDGE_CREATE") {
        const u = s.payload.edge, m = u.sourceId, A = u.targetId, S = u.sourcePortId, Q = u.targetPortId;
        if (b != null && b.canConnect && !b.canConnect(m, A, S, Q))
          return;
        const Z = s.payload.id || u.id || w();
        C({
          ...a,
          edges: {
            ...a.edges,
            [Z]: { id: Z, ...u }
          }
        });
      } else if (s.type === "EDGE_DELETE") {
        const u = s.payload.edgeId || s.payload.id, m = { ...a.edges };
        delete m[u], C({ ...a, edges: m });
      } else if (s.type === "EDGE_REWIRE") {
        const { edgeId: u, newTargetId: m, newTargetPortId: A } = s.payload;
        if (!m || !a.nodes[m] || !a.edges[u]) return;
        const S = m, Q = a.edges[u], Z = Q.sourceId, x = Q.targetId;
        if (S === Z || S === x) return;
        const V = Object.values(a.edges).find((tt) => tt.targetId === S), H = Object.values(a.edges).find((tt) => tt.sourceId === S), j = V && H && V.sourceId !== H.targetId;
        if (b != null && b.canConnect && (j && !b.canConnect(V.sourceId, H.targetId) || !b.canConnect(Z, S) || !b.canConnect(S, x)))
          return;
        const $ = { ...a.edges };
        if (j) {
          delete $[V.id], delete $[H.id];
          const tt = w();
          $[tt] = {
            id: tt,
            sourceId: V.sourceId,
            sourcePortId: V.sourcePortId,
            targetId: H.targetId,
            targetPortId: H.targetPortId
          };
        } else
          V && delete $[V.id], H && delete $[H.id];
        const T = a.nodes[S], _ = A && (T == null ? void 0 : T.ports.find((tt) => tt.id === A)) || (T == null ? void 0 : T.ports.find((tt) => {
          var yt;
          return (yt = tt.label) == null ? void 0 : yt.toLowerCase().includes("in");
        })) || (T == null ? void 0 : T.ports.find((tt) => tt.side === "bottom")) || (T == null ? void 0 : T.ports[0]), v = (T == null ? void 0 : T.ports.find((tt) => {
          var yt;
          return tt.id !== (_ == null ? void 0 : _.id) && ((yt = tt.label) == null ? void 0 : yt.toLowerCase().includes("out"));
        })) || (T == null ? void 0 : T.ports.find((tt) => tt.id !== (_ == null ? void 0 : _.id) && tt.side === "top")) || (T == null ? void 0 : T.ports.find((tt) => tt.id !== (_ == null ? void 0 : _.id))) || _, M = (_ == null ? void 0 : _.id) || "p_in", It = (v == null ? void 0 : v.id) || "p_out";
        delete $[u];
        const st = w();
        $[st] = {
          id: st,
          sourceId: Z,
          sourcePortId: Q.sourcePortId,
          targetId: S,
          targetPortId: M
        };
        const ft = w();
        $[ft] = {
          id: ft,
          sourceId: S,
          sourcePortId: It,
          targetId: x,
          targetPortId: Q.targetPortId
        }, C({ ...a, edges: $ });
      } else {
        const u = s;
        if (u.type === "NODE_DELETE" || u.type === "DELETE_SELECTION" || u.type === "SELECTION_DELETE") {
          const m = u.payload || {}, A = [];
          m.nodeId && A.push(m.nodeId), m.id && A.push(m.id), Array.isArray(m.selectedIds) && A.push(...m.selectedIds), Array.isArray(m.ids) && A.push(...m.ids), G(A);
        }
      }
    },
    [I, C, G]
  );
  function W(s, a) {
    const b = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set(), K = [];
    for (const A of a)
      s.containers[A] && !b.has(A) ? (b.add(A), K.push(A)) : s.nodes[A] && p.add(A);
    for (; K.length > 0; ) {
      const A = K.shift();
      for (const S of Object.values(s.containers))
        S.parentId === A && !b.has(S.id) && (b.add(S.id), K.push(S.id));
      for (const S of Object.values(s.nodes))
        S.parentId === A && p.add(S.id);
    }
    const Y = Array.from(b).map(
      (A) => JSON.parse(JSON.stringify(s.containers[A]))
    ), u = Array.from(p).map(
      (A) => JSON.parse(JSON.stringify(s.nodes[A]))
    ), m = Object.values(s.edges).filter((A) => p.has(A.sourceId) && p.has(A.targetId)).map((A) => JSON.parse(JSON.stringify(A)));
    return { nodes: u, containers: Y, edges: m, nodeIds: p, containerIds: b };
  }
  const d = et(
    (s) => {
      const a = Array.isArray(s) ? s : [s], { nodes: b, containers: p, edges: K } = W(I, a);
      b.length === 0 && p.length === 0 || h({
        nodes: b,
        containers: p,
        edges: K,
        isCut: !1
      });
    },
    [I]
  ), n = et(
    (s) => {
      var Z;
      const a = Array.isArray(s) ? s : [s], { nodes: b, containers: p, edges: K, nodeIds: Y, containerIds: u } = W(I, a);
      if (b.length === 0 && p.length === 0) return;
      const m = [...Y, ...u];
      if ((Z = l.current) != null && Z.canDelete) {
        const x = l.current.canDelete(m);
        if (x === !1 || Array.isArray(x) && x.length === 0) return;
      }
      h({
        nodes: b,
        containers: p,
        edges: K,
        isCut: !0
      });
      const A = { ...I.nodes }, S = { ...I.containers }, Q = { ...I.edges };
      for (const x of Y) delete A[x];
      for (const x of u) delete S[x];
      for (const x of K) delete Q[x.id];
      C({
        ...I,
        nodes: A,
        containers: S,
        edges: Q
      });
    },
    [I, C]
  ), y = et(() => {
    if (!g || g.nodes.length === 0 && g.containers.length === 0)
      return [];
    const s = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map();
    for (const A of g.containers)
      s.set(A.id, w());
    for (const A of g.nodes)
      a.set(A.id, w());
    const p = (A) => A && (s.has(A) ? s.get(A) : I.containers[A] ? A : null), K = { ...I.containers }, Y = { ...I.nodes }, u = { ...I.edges }, m = [];
    for (const A of g.containers) {
      const S = s.get(A.id), Q = !A.parentId || !s.has(A.parentId);
      K[S] = {
        ...JSON.parse(JSON.stringify(A)),
        id: S,
        parentId: p(A.parentId),
        label: A.label && Q ? `${A.label} (Copy)` : A.label || ""
      }, m.push(S);
    }
    for (const A of g.nodes) {
      const S = a.get(A.id), Q = !A.parentId || !s.has(A.parentId), Z = (A.ports || []).map((x) => {
        const V = w();
        return b.set(`${A.id}::${x.id}`, V), {
          ...JSON.parse(JSON.stringify(x)),
          id: V
        };
      });
      Y[S] = {
        ...JSON.parse(JSON.stringify(A)),
        id: S,
        parentId: p(A.parentId),
        label: A.label && Q ? `${A.label} (Copy)` : A.label || "",
        ports: Z
      }, m.push(S);
    }
    for (const A of g.edges) {
      const S = a.get(A.sourceId), Q = a.get(A.targetId), Z = b.get(
        `${A.sourceId}::${A.sourcePortId}`
      ), x = b.get(
        `${A.targetId}::${A.targetPortId}`
      );
      if (!S || !Q || !Z || !x)
        continue;
      const V = w();
      u[V] = {
        ...JSON.parse(JSON.stringify(A)),
        id: V,
        sourceId: S,
        sourcePortId: Z,
        targetId: Q,
        targetPortId: x
      };
    }
    return C({
      ...I,
      containers: K,
      nodes: Y,
      edges: u
    }), m;
  }, [g, I, C]);
  return {
    graph: I,
    setGraphDirect: c,
    applyAction: D,
    undo: f,
    redo: B,
    copyEntity: d,
    cutEntity: n,
    pasteEntity: y,
    deleteSelection: G,
    canUndo: o.index > 0,
    canRedo: o.index < o.history.length - 1
  };
}
const Yg = ({
  graph: e,
  registerMeasureElement: t,
  nodeTypes: o,
  containerTypes: r
}) => {
  const g = Object.values(e.nodes), h = Object.values(e.containers);
  return /* @__PURE__ */ at("div", { className: "sysflow-measure-layer", "aria-hidden": "true", children: [
    g.map((l) => {
      const I = l.type ? o == null ? void 0 : o[l.type] : null;
      return /* @__PURE__ */ U(
        "div",
        {
          ref: (C) => t(l.id, C),
          "data-sysflow-measure-id": l.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: I ? /* @__PURE__ */ U(I, { node: l, selected: !1 }) : /* @__PURE__ */ at("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ U("div", { style: { fontWeight: 600 }, children: l.label }),
            l.ports.length > 0 && /* @__PURE__ */ at("div", { style: { fontSize: "11px", marginTop: 4, opacity: 0.7 }, children: [
              "Ports: ",
              l.ports.map((C) => C.label).join(", ")
            ] })
          ] })
        },
        `measure-node-${l.id}`
      );
    }),
    h.map((l) => {
      const I = l.type ? r == null ? void 0 : r[l.type] : null;
      return /* @__PURE__ */ U(
        "div",
        {
          ref: (C) => t(l.id, C),
          "data-sysflow-measure-id": l.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: I ? /* @__PURE__ */ U(I, { container: l, selected: !1 }) : /* @__PURE__ */ U("div", { className: "sysflow-container-header", children: l.label })
        },
        `measure-container-${l.id}`
      );
    })
  ] });
}, Qg = ({
  graph: e,
  layout: t,
  selectedIds: o,
  direction: r = "TB",
  showArrows: g = !0,
  routing: h = "auto",
  portOptions: l,
  enableEdgeQuickAdd: I = !0,
  onEdgeClick: C,
  onInsertNodeOnEdge: c
}) => {
  const [f, B] = bt(null), G = h === "step" || h === "auto" && (r === "LR" || r === "RL"), w = (d, n, y) => {
    var Q, Z, x, V;
    let s = d, a = null;
    for ((Q = e.containers[d]) != null && Q.collapsed && (a = e.containers[d]); s; ) {
      const H = ((Z = e.nodes[s]) == null ? void 0 : Z.parentId) ?? ((x = e.containers[s]) == null ? void 0 : x.parentId) ?? null;
      H && ((V = e.containers[H]) != null && V.collapsed) && (a = e.containers[H]), s = H;
    }
    if (a) {
      const H = t.containers[a.id];
      if (!H)
        return { x: 0, y: 0, side: y ? "right" : "left", valid: !1, entityId: a.id };
      let j, $, T;
      return r === "TB" ? (j = y ? "bottom" : "top", $ = H.x + H.width / 2, T = y ? H.y + H.height : H.y) : r === "BT" ? (j = y ? "top" : "bottom", $ = H.x + H.width / 2, T = y ? H.y : H.y + H.height) : r === "RL" ? (j = y ? "left" : "right", $ = y ? H.x : H.x + H.width, T = H.y + H.height / 2) : (j = y ? "right" : "left", $ = y ? H.x + H.width : H.x, T = H.y + H.height / 2), { x: $, y: T, side: j, valid: !0, entityId: a.id };
    }
    if (!!e.containers[d]) {
      const H = t.containers[d];
      if (!H) return { x: 0, y: 0, side: y ? "right" : "left", valid: !1, entityId: d };
      let j, $, T;
      return r === "TB" ? (j = H.x + H.width / 2, $ = y ? H.y + H.height : H.y, T = y ? "bottom" : "top") : r === "BT" ? (j = H.x + H.width / 2, $ = y ? H.y : H.y + H.height, T = y ? "top" : "bottom") : r === "RL" ? (j = y ? H.x : H.x + H.width, $ = H.y + H.height / 2, T = y ? "left" : "right") : (j = y ? H.x + H.width : H.x, $ = H.y + H.height / 2, T = y ? "right" : "left"), { x: j, y: $, side: T, valid: !0, entityId: d };
    }
    const p = e.nodes[d], K = t.nodes[d];
    if (!p || !K)
      return { x: 0, y: 0, side: y ? "right" : "left", valid: !1, entityId: d };
    const u = Mt(
      p,
      K,
      r,
      e.edges,
      l
    ).get(n);
    if (u)
      return { x: u.worldX, y: u.worldY, side: u.side, valid: !0, entityId: d };
    let m, A, S;
    return r === "TB" ? (m = K.x + K.width / 2, A = y ? K.y + K.height : K.y, S = y ? "bottom" : "top") : r === "BT" ? (m = K.x + K.width / 2, A = y ? K.y : K.y + K.height, S = y ? "top" : "bottom") : r === "RL" ? (m = y ? K.x : K.x + K.width, A = K.y + K.height / 2, S = y ? "left" : "right") : (m = y ? K.x + K.width : K.x, A = K.y + K.height / 2, S = y ? "right" : "left"), { x: m, y: A, side: S, valid: !0, entityId: d };
  }, D = (d, n) => {
    const y = (d.x + n.x) / 2, s = (d.y + n.y) / 2;
    if (d.side === "right" && n.side === "left") {
      if (n.x >= d.x + 20)
        return {
          pathStr: `M ${d.x} ${d.y} L ${y} ${d.y} L ${y} ${n.y} L ${n.x} ${n.y}`,
          center: { x: y, y: s }
        };
      {
        const a = n.y >= d.y ? d.y - 40 : d.y + 40;
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x + 20} ${d.y} L ${d.x + 20} ${a} L ${n.x - 20} ${a} L ${n.x - 20} ${n.y} L ${n.x} ${n.y}`,
          center: { x: y, y: a }
        };
      }
    }
    if (d.side === "left" && n.side === "right") {
      if (n.x <= d.x - 20)
        return {
          pathStr: `M ${d.x} ${d.y} L ${y} ${d.y} L ${y} ${n.y} L ${n.x} ${n.y}`,
          center: { x: y, y: s }
        };
      {
        const a = n.y >= d.y ? d.y - 40 : d.y + 40;
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x - 20} ${d.y} L ${d.x - 20} ${a} L ${n.x + 20} ${a} L ${n.x + 20} ${n.y} L ${n.x} ${n.y}`,
          center: { x: y, y: a }
        };
      }
    }
    if (d.side === "bottom" && n.side === "top") {
      if (n.y >= d.y + 16)
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x} ${s} L ${n.x} ${s} L ${n.x} ${n.y}`,
          center: { x: y, y: s }
        };
      {
        const a = n.x >= d.x ? d.x + 50 : d.x - 50;
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x} ${d.y + 20} L ${a} ${d.y + 20} L ${a} ${n.y - 20} L ${n.x} ${n.y - 20} L ${n.x} ${n.y}`,
          center: { x: a, y: s }
        };
      }
    }
    if (d.side === "top" && n.side === "bottom") {
      if (n.y <= d.y - 16)
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x} ${s} L ${n.x} ${s} L ${n.x} ${n.y}`,
          center: { x: y, y: s }
        };
      {
        const a = n.x >= d.x ? d.x + 50 : d.x - 50;
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x} ${d.y - 20} L ${a} ${d.y - 20} L ${a} ${n.y + 20} L ${n.x} ${n.y + 20} L ${n.x} ${n.y}`,
          center: { x: a, y: s }
        };
      }
    }
    return {
      pathStr: `M ${d.x} ${d.y} L ${y} ${d.y} L ${y} ${n.y} L ${n.x} ${n.y}`,
      center: { x: y, y: s }
    };
  }, W = (d, n) => {
    const y = n.x - d.x, s = n.y - d.y;
    let a = d.x, b = d.y, p = n.x, K = n.y;
    if (d.side === "bottom" && n.side === "top")
      if (s > 0) {
        const m = Math.min(28, s * 0.4);
        b = d.y + Math.max(m, s * 0.5), K = n.y - Math.max(m, s * 0.5);
      } else {
        const m = y >= 0 ? 1 : -1, A = Math.max(40, Math.abs(y) * 0.2);
        a = d.x + A * m, b = d.y + 40, p = n.x + A * m, K = n.y - 40;
      }
    else if (d.side === "top" && n.side === "bottom")
      if (s < 0) {
        const m = Math.min(28, Math.abs(s) * 0.4);
        b = d.y - Math.max(m, Math.abs(s) * 0.5), K = n.y + Math.max(m, Math.abs(s) * 0.5);
      } else {
        const m = y >= 0 ? 1 : -1, A = Math.max(40, Math.abs(y) * 0.2);
        a = d.x + A * m, b = d.y - 40, p = n.x + A * m, K = n.y + 40;
      }
    else if (d.side === "right" && n.side === "left")
      y > 0 ? (a = d.x + y * 0.5, p = n.x - y * 0.5) : (a = d.x + 50, b = d.y - 50, p = n.x - 50, K = n.y - 50);
    else if (d.side === "left" && n.side === "right")
      y < 0 ? (a = d.x + y * 0.5, p = n.x - y * 0.5) : (a = d.x - 50, b = d.y - 50, p = n.x + 50, K = n.y - 50);
    else {
      const m = {
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 },
        top: { x: 0, y: -1 },
        bottom: { x: 0, y: 1 }
      }, A = m[d.side] || { x: 0, y: 1 }, S = m[n.side] || { x: 0, y: -1 }, Q = Math.min(60, Math.hypot(y, s) * 0.35);
      a = d.x + A.x * Q, b = d.y + A.y * Q, p = n.x + S.x * Q, K = n.y + S.y * Q;
    }
    const Y = 0.125 * d.x + 0.375 * a + 0.375 * p + 0.125 * n.x, u = 0.125 * d.y + 0.375 * b + 0.375 * K + 0.125 * n.y;
    return {
      pathStr: `M ${d.x} ${d.y} C ${a} ${b} ${p} ${K} ${n.x} ${n.y}`,
      center: { x: Y, y: u }
    };
  };
  return /* @__PURE__ */ at("svg", { className: "sysflow-edge-layer", children: [
    /* @__PURE__ */ at("defs", { children: [
      /* @__PURE__ */ U(
        "marker",
        {
          id: "sysflow-arrow",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ U("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-stroke)" })
        }
      ),
      /* @__PURE__ */ U(
        "marker",
        {
          id: "sysflow-arrow-selected",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ U("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-selected)" })
        }
      )
    ] }),
    Object.values(e.edges).map((d) => {
      const n = w(d.sourceId, d.sourcePortId, !0), y = w(d.targetId, d.targetPortId, !1);
      if (!n.valid || !y.valid || n.entityId === y.entityId) return null;
      const s = o.includes(d.id), a = f === d.id, { pathStr: b, center: p } = G ? D(n, y) : W(n, y);
      return /* @__PURE__ */ at(
        "g",
        {
          onMouseEnter: () => B(d.id),
          onMouseLeave: () => B(null),
          children: [
            /* @__PURE__ */ U(
              "path",
              {
                d: b,
                fill: "none",
                stroke: "transparent",
                strokeWidth: 24,
                style: { cursor: "pointer", pointerEvents: "stroke" },
                onClick: (K) => {
                  K.stopPropagation(), C == null || C(d.id);
                }
              }
            ),
            /* @__PURE__ */ U(
              "path",
              {
                d: b,
                fill: "none",
                stroke: s ? "var(--sysflow-edge-selected)" : a ? "var(--sysflow-edge-hover, #38bdf8)" : "var(--sysflow-edge-stroke)",
                strokeWidth: s ? 2.5 : a ? 2.25 : 1.75,
                strokeLinejoin: "round",
                strokeLinecap: "round",
                style: { pointerEvents: "none" },
                markerEnd: g ? s ? "url(#sysflow-arrow-selected)" : "url(#sysflow-arrow)" : void 0
              }
            ),
            I && a && c && /* @__PURE__ */ U("g", { transform: `translate(${p.x}, ${p.y})`, children: /* @__PURE__ */ at(
              "g",
              {
                className: "sysflow-edge-quick-add",
                style: { pointerEvents: "all", cursor: "pointer" },
                onClick: (K) => {
                  K.preventDefault(), K.stopPropagation(), c(d);
                },
                children: [
                  /* @__PURE__ */ U("circle", { r: 16, fill: "transparent" }),
                  /* @__PURE__ */ U(
                    "circle",
                    {
                      r: 10,
                      className: "sysflow-edge-add-circle",
                      fill: "#0ea5e9",
                      stroke: "#ffffff",
                      strokeWidth: 1.5
                    }
                  ),
                  /* @__PURE__ */ U(
                    "text",
                    {
                      x: 0,
                      y: 0,
                      textAnchor: "middle",
                      dominantBaseline: "central",
                      fill: "#ffffff",
                      fontSize: 14,
                      fontWeight: "bold",
                      style: { userSelect: "none", pointerEvents: "none" },
                      children: "+"
                    }
                  )
                ]
              }
            ) })
          ]
        },
        d.id
      );
    })
  ] });
}, vg = ({
  entity: e,
  layout: t,
  direction: o = "LR",
  edges: r,
  portOptions: g,
  enableQuickAdd: h = !1,
  onAddConnectedNode: l
}) => {
  const [I, C] = bt(null);
  if (!e.ports || e.ports.length === 0)
    return null;
  const c = Mt(
    e,
    t,
    o,
    r,
    g
  );
  return /* @__PURE__ */ U(re, { children: e.ports.map((f) => {
    const B = c.get(f.id);
    if (!B) return null;
    const G = I === f.id;
    return /* @__PURE__ */ at(
      "div",
      {
        className: "sysflow-port-hit-area",
        style: {
          left: `${B.localX}px`,
          top: `${B.localY}px`
        },
        title: `${f.label} (${B.side})`,
        onMouseEnter: () => C(f.id),
        onMouseLeave: () => C((w) => w === f.id ? null : w),
        children: [
          /* @__PURE__ */ U("div", { className: `sysflow-port-anchor sysflow-port-${B.side}` }),
          h && G && l && /* @__PURE__ */ U(
            "button",
            {
              type: "button",
              className: "sysflow-port-quick-add-btn",
              title: `Add connected node on "${f.label}"`,
              onPointerDown: (w) => w.stopPropagation(),
              onPointerUp: (w) => w.stopPropagation(),
              onClick: (w) => {
                w.preventDefault(), w.stopPropagation(), l(e, f.id, B.side);
              },
              children: "+"
            }
          )
        ]
      },
      f.id
    );
  }) });
}, Pg = ({
  node: e,
  layout: t,
  selected: o = !1,
  isDrawingEdge: r = !1,
  isDrawingSource: g = !1,
  direction: h = "LR",
  edges: l,
  portOptions: I,
  enableQuickAdd: C = !1,
  onAddConnectedNode: c,
  onPointerDown: f,
  onMouseEnter: B,
  onMouseLeave: G,
  onClick: w,
  customRenderer: D
}) => /* @__PURE__ */ at(
  "div",
  {
    className: `sysflow-node ${o ? "sysflow-selected" : ""} ${g ? "sysflow-drawing-source" : ""} ${e.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (W) => {
      if (r) {
        W.stopPropagation();
        return;
      }
      f == null || f(e, W);
    },
    onMouseEnter: () => B == null ? void 0 : B(e.id),
    onMouseLeave: () => G == null ? void 0 : G(e.id),
    onClick: w,
    children: [
      /* @__PURE__ */ U(
        vg,
        {
          entity: e,
          layout: t,
          direction: h,
          edges: l,
          portOptions: I,
          enableQuickAdd: C && !r,
          onAddConnectedNode: c
        }
      ),
      D ? /* @__PURE__ */ U(D, { node: e, selected: o }) : /* @__PURE__ */ at("div", { style: { padding: "10px 14px" }, children: [
        /* @__PURE__ */ U("div", { style: { fontWeight: 600, fontSize: "13px" }, children: e.label }),
        e.ports.length > 0 && /* @__PURE__ */ at("div", { style: { fontSize: "11px", opacity: 0.6, marginTop: "4px" }, children: [
          e.ports.length,
          " Port",
          e.ports.length > 1 ? "s" : ""
        ] })
      ] })
    ]
  }
), Xg = ({
  container: e,
  layout: t,
  selected: o,
  isHovered: r = !1,
  hasChildren: g = !1,
  onToggleCollapse: h,
  onPointerDown: l,
  onMouseEnter: I,
  onMouseLeave: C,
  onClick: c,
  customRenderer: f
}) => /* @__PURE__ */ U(
  "div",
  {
    className: `sysflow-container ${o ? "sysflow-selected" : ""} ${r ? "sysflow-hovered" : ""} ${e.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (B) => l(e, B),
    onMouseEnter: I,
    onMouseLeave: C,
    onClick: c,
    children: f ? /* @__PURE__ */ U(
      f,
      {
        container: e,
        selected: o,
        hasChildren: g,
        onToggleCollapse: h
      }
    ) : /* @__PURE__ */ at(re, { children: [
      /* @__PURE__ */ at("div", { className: "sysflow-container-header", children: [
        /* @__PURE__ */ U("span", { className: "sysflow-container-title", title: e.label, children: e.label }),
        /* @__PURE__ */ U(
          "button",
          {
            className: "sysflow-collapse-btn",
            onPointerDown: (B) => B.stopPropagation(),
            onPointerUp: (B) => B.stopPropagation(),
            onClick: (B) => {
              B.stopPropagation(), h(e.id, !e.collapsed);
            },
            children: e.collapsed ? "Expand ⊞" : "Collapse ⊟"
          }
        )
      ] }),
      !e.collapsed && !g && /* @__PURE__ */ U("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function te(e) {
  return Math.max(0, Math.min(1, e));
}
function Wg({
  containerRef: e,
  enabled: t,
  pointerRef: o,
  panBy: r,
  onScrollTick: g,
  edgeThreshold: h = 48,
  maxSpeed: l = 900
}) {
  const I = Bt(g);
  I.current = g, Pt(() => {
    if (!t) return;
    let C = 0, c = performance.now();
    const f = (B) => {
      var W;
      const G = Math.min((B - c) / 1e3, 0.05);
      c = B;
      const w = e.current, D = o.current;
      if (w && D) {
        const d = w.getBoundingClientRect();
        let n = 0, y = 0;
        const s = D.x - d.left, a = d.right - D.x, b = D.y - d.top, p = d.bottom - D.y;
        if (s < h ? n += te(1 - s / h) : a < h && (n -= te(1 - a / h)), b < h ? y += te(1 - b / h) : p < h && (y -= te(1 - p / h)), n !== 0 || y !== 0) {
          const K = Math.sign(n) * n * n * l * G, Y = Math.sign(y) * y * y * l * G;
          r(K, Y), (W = I.current) == null || W.call(I, D);
        }
      }
      C = requestAnimationFrame(f);
    };
    return C = requestAnimationFrame(f), () => cancelAnimationFrame(C);
  }, [t, e, o, r, h, l]);
}
const Ng = {
  bg: "--sysflow-bg",
  grid: "--sysflow-grid",
  nodeBg: "--sysflow-node-bg",
  nodeBorder: "--sysflow-node-border",
  nodeSelected: "--sysflow-node-selected",
  nodeText: "--sysflow-node-text",
  nodeSubtext: "--sysflow-node-subtext",
  containerBg: "--sysflow-container-bg",
  containerHeaderBg: "--sysflow-container-header-bg",
  containerBorder: "--sysflow-container-border",
  containerHover: "--sysflow-container-hover",
  edgeStroke: "--sysflow-edge-stroke",
  edgeSelected: "--sysflow-edge-selected",
  portBg: "--sysflow-port-bg",
  portHover: "--sysflow-port-hover",
  panelBg: "--sysflow-panel-bg",
  panelBorder: "--sysflow-panel-border",
  panelBtnBg: "--sysflow-panel-btn-bg",
  panelBtnHover: "--sysflow-panel-btn-hover",
  panelBtnText: "--sysflow-panel-btn-text",
  shadow: "--sysflow-shadow"
};
function Vg(e) {
  if (!e) return {};
  const t = {};
  for (const [o, r] of Object.entries(e))
    if (r !== void 0) {
      const g = Ng[o] || `--sysflow-${o.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
      t[g] = r;
    }
  return t;
}
const Mg = new Lg(), jg = ({
  graph: e,
  onChange: t,
  history: o,
  enableShortcuts: r = !0,
  onNodeClick: g,
  layoutEngine: h,
  interactionStrategy: l = Mg,
  direction: I = "TB",
  layoutOptions: C,
  portPlacementMode: c,
  routing: f,
  showEdgeArrows: B = !0,
  nodeTypes: G,
  containerTypes: w,
  zoomBounds: D,
  className: W = "",
  selectedIds: d = [],
  theme: n = "dark",
  themeTokens: y,
  style: s,
  enableQuickAdd: a,
  enableEdgeQuickAdd: b,
  isDrawingEdge: p,
  onDrawingEdgeChange: K,
  onNodeCreate: Y,
  onEdgeCreate: u,
  onNodeDelete: m,
  onContainerDelete: A,
  onEdgeDelete: S,
  edgeScrollMode: Q = "always",
  edgeScrollThreshold: Z = 15,
  edgeScrollSpeed: x = 900
}) => {
  var we, be, me;
  const V = Bt(null), H = Bt(null);
  !h && !H.current && (H.current = new Zg());
  const j = h || H.current, {
    transform: $,
    panBy: T,
    screenToWorld: _,
    startPan: v,
    updatePan: M,
    endPan: It,
    applyPinch: st,
    resetTransform: ft,
    zoomIn: tt,
    zoomOut: yt,
    zoomToFit: Kt,
    isPanning: it
  } = kg(V, D), { measurements: dt, registerMeasureElement: E } = xg(e), [P, O] = bt({ nodes: {}, containers: {} }), [R, q] = bt(!1), F = p ?? R, rt = et(
    (i) => {
      p === void 0 && q(i), K == null || K(i);
    },
    [p, K]
  ), [N, Ct] = bt(null), [ot, gt] = bt(null), [z, ut] = bt(null);
  Pt(() => {
    F || (Ct(null), gt(null), ut(null));
  }, [F]);
  const At = ie(
    () => ({
      direction: I,
      mode: c ?? (I === "TB" || I === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: P.nodes
    }),
    [I, c, P.nodes]
  ), Yt = (C == null ? void 0 : C.mode) === "flow" || c === "strict-flow", [ct, Ht] = bt(null), Et = Bt(null), [Tt, ue] = bt("select"), [Xe, ge] = bt(!1), [We, Ft] = bt(!1), Xt = Bt(!1), Zt = Bt(/* @__PURE__ */ new Map()), Lt = Bt(null), oe = et(
    (i, k) => !!(i.button === 1 || i.button === 2 || Xt.current || Tt === "pan" || i.pointerType === "touch" && k),
    [Tt]
  ), {
    dragState: mt,
    hoveredContainerId: Ne,
    handlePointerDown: he,
    handlePointerMove: Ve,
    handlePointerUp: ne,
    updateDragAtScreenPos: Ie,
    consumeSuppressClick: fe
  } = Hg(
    e,
    P,
    l,
    _,
    t,
    d,
    I,
    At
  ), Rt = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (i) => {
    const k = Math.random() * 16 | 0;
    return (i === "x" ? k : k & 3 | 8).toString(16);
  }), Wt = Bt(null), Nt = Bt(null), [Ot, _t] = bt(!1), Be = et((i, k) => {
    Wt.current = { x: i, y: k }, Nt.current = { x: i, y: k }, _t(!1);
  }, []), se = et(
    (i, k) => {
      Wt.current = { x: i, y: k }, !Ot && Nt.current && Math.hypot(
        i - Nt.current.x,
        k - Nt.current.y
      ) > 4 && _t(!0);
    },
    [Ot]
  ), Me = !!mt && Ot || !!ct && Ot || !!(F && N && !z) && Ot, Te = Q === "off" || it.current || Lt.current || z ? !1 : Q === "always" ? !0 : Me;
  Wg({
    containerRef: V,
    enabled: Te,
    pointerRef: Wt,
    panBy: T,
    edgeThreshold: Z,
    maxSpeed: x,
    onScrollTick: (i) => {
      const k = _(i.x, i.y);
      F && N && gt(k), ct && Ht(
        (X) => X ? { ...X, currentX: k.x, currentY: k.y } : null
      ), !F && mt && Ie(i.x, i.y);
    }
  }), Pt(() => {
    if (!mt) return;
    const i = (X) => {
      var L;
      se(X.clientX, X.clientY), (L = V.current) != null && L.contains(X.target) || Ie(X.clientX, X.clientY);
    }, k = (X) => {
      var L;
      (L = V.current) != null && L.contains(X.target) || ne(X), Nt.current = null, _t(!1);
    };
    return window.addEventListener("pointermove", i), window.addEventListener("pointerup", k), () => {
      window.removeEventListener("pointermove", i), window.removeEventListener("pointerup", k);
    };
  }, [mt, se, Ie, ne]);
  const qt = et(
    (i, k) => {
      if (!i.ports || i.ports.length === 0) return [];
      if (!Yt)
        return i.ports;
      const J = k === "source" ? I === "BT" ? "top" : I === "TB" ? "bottom" : I === "LR" ? "right" : "left" : I === "BT" ? "bottom" : I === "TB" ? "top" : I === "LR" ? "left" : "right", nt = P.nodes[i.id], lt = nt ? Mt(
        i,
        nt,
        I,
        e.edges,
        At
      ) : null;
      return i.ports.filter((St) => {
        var Gt;
        return (((Gt = lt == null ? void 0 : lt.get(St.id)) == null ? void 0 : Gt.side) ?? St.side) === J;
      });
    },
    [Yt, I, P.nodes, e.edges, At]
  ), Ce = et(
    (i, k, X, L, J) => {
      if (i === X) return;
      const nt = `${i}:${k}->${X}:${L}`;
      J != null && J.has(nt) || Object.values(e.edges).some(
        (St) => St.sourceId === i && St.sourcePortId === k && St.targetId === X && St.targetPortId === L
      ) || (J == null || J.add(nt), t({
        type: "EDGE_CREATE",
        payload: {
          edge: {
            sourceId: i,
            sourcePortId: k,
            targetId: X,
            targetPortId: L
          }
        }
      }));
    },
    [e.edges, t]
  ), Vt = et(() => {
    Ct(null), gt(null), ut(null), rt(!1);
  }, [rt]), zt = et(
    (i, k, X = /* @__PURE__ */ new Set()) => {
      for (let L = 0; L < k.length; L++) {
        const J = k[L];
        if (J === i.nodeId) continue;
        const nt = e.nodes[J];
        if (!nt) continue;
        const lt = qt(nt, "destination");
        if (lt.length !== 0)
          if (lt.length === 1)
            Ce(
              i.nodeId,
              i.portId,
              nt.id,
              lt[0].id,
              X
            );
          else {
            ut({
              role: "destination",
              node: nt,
              candidatePorts: lt,
              source: i,
              remainingDestNodeIds: k.slice(L + 1)
            });
            return;
          }
      }
      Vt();
    },
    [e.nodes, qt, Ce, Vt]
  ), jt = ie(() => {
    if (!N) return null;
    const i = e.nodes[N.nodeId], k = P.nodes[N.nodeId];
    if (!i || !k) return null;
    const L = Mt(
      i,
      k,
      I,
      e.edges,
      At
    ).get(N.portId);
    return L ? { x: L.worldX, y: L.worldY } : {
      x: k.x + k.width / 2,
      y: k.y + k.height / 2
    };
  }, [N, e.nodes, e.edges, P.nodes, I, At]), Fe = et(
    (i, k, X) => {
      if (!z) {
        if (!N) {
          const L = qt(i, "source");
          if (L.length === 0) return;
          L.length === 1 ? (Ct({ nodeId: i.id, portId: L[0].id }), gt(_(k, X)), Be(k, X)) : ut({
            role: "source",
            node: i,
            candidatePorts: L
          });
          return;
        }
        i.id !== N.nodeId && zt(N, [i.id]);
      }
    },
    [
      z,
      N,
      qt,
      _,
      zt
    ]
  ), Re = (i) => {
    if (z) {
      if (z.role === "source") {
        const k = {
          nodeId: z.node.id,
          portId: i.id
        }, X = P.nodes[z.node.id];
        if (X) {
          const J = Mt(
            z.node,
            X,
            I,
            e.edges,
            At
          ).get(i.id);
          J && gt({ x: J.worldX, y: J.worldY });
        }
        Ct(k), ut(null);
      } else if (z.role === "destination" && z.source) {
        const k = z.source, X = z.remainingDestNodeIds || [];
        Ce(k.nodeId, k.portId, z.node.id, i.id), ut(null), X.length > 0 ? zt(k, X) : Vt();
      }
    }
  };
  Pt(() => {
    const i = (L) => {
      var St, pt, Gt, ht;
      if (L.target instanceof HTMLInputElement || L.target instanceof HTMLTextAreaElement || L.target instanceof HTMLSelectElement || L.target instanceof HTMLElement && L.target.isContentEditable)
        return;
      const J = L.ctrlKey || L.metaKey, nt = L.key.toLowerCase();
      if (L.key === "Escape") {
        L.preventDefault(), Ht(null), Et.current = null, (F || z || N) && Vt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (r !== !1 && !J && !L.altKey) {
        if (nt === "v") {
          L.preventDefault(), ue("select");
          return;
        }
        if (nt === "h") {
          L.preventDefault(), ue("pan");
          return;
        }
      }
      if (L.key === "Delete" || L.key === "Backspace") {
        if (F) return;
        if (L.preventDefault(), d.length > 0) {
          if (m || S || A)
            for (const wt of d)
              e.nodes[wt] ? m == null || m(wt) : e.containers[wt] ? (St = A || m) == null || St(wt) : e.edges[wt] && (S == null || S(wt));
          o != null && o.deleteSelection && o.deleteSelection(d), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (r !== !1 && o) {
        if (J && nt === "z") {
          L.preventDefault(), L.shiftKey ? o.redo() : o.undo();
          return;
        }
        if (J && nt === "y") {
          L.preventDefault(), o.redo();
          return;
        }
        if (J && nt === "c" && d.length > 0) {
          L.preventDefault(), (pt = o.copyEntity) == null || pt.call(o, d);
          return;
        }
        if (J && nt === "x" && d.length > 0) {
          L.preventDefault(), (Gt = o.cutEntity) == null || Gt.call(o, d), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
          return;
        }
        if (J && nt === "v") {
          L.preventDefault();
          const wt = (ht = o.pasteEntity) == null ? void 0 : ht.call(o);
          Array.isArray(wt) && wt.length > 0 && t({
            type: "SELECTION_CHANGE",
            payload: { selectedIds: wt }
          });
          return;
        }
      }
      if (L.code === "Space" && (L.preventDefault(), Xt.current = !0, ge(!0)), nt === "f" && !J) {
        L.preventDefault(), Kt(P);
        return;
      }
      if (J && nt === "a" && !F) {
        L.preventDefault();
        const wt = [
          ...Object.keys(e.nodes),
          ...Object.keys(e.containers)
        ];
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: wt } });
        return;
      }
      const lt = Object.keys(e.nodes);
      if (!(lt.length === 0 || F) && L.key === "Tab") {
        L.preventDefault();
        const wt = d.length > 0 ? lt.indexOf(d[0]) : -1;
        let Jt;
        L.shiftKey ? Jt = wt <= 0 ? lt.length - 1 : wt - 1 : Jt = (wt + 1) % lt.length, t({ type: "SELECTION_CHANGE", payload: { selectedIds: [lt[Jt]] } });
      }
    }, k = (L) => {
      L.code === "Space" && (Xt.current = !1, ge(!1));
    }, X = () => {
      Xt.current = !1, ge(!1);
    };
    return window.addEventListener("keydown", i), window.addEventListener("keyup", k), window.addEventListener("blur", X), () => {
      window.removeEventListener("keydown", i), window.removeEventListener("keyup", k), window.removeEventListener("blur", X);
    };
  }, [
    e,
    P,
    d,
    Kt,
    t,
    o,
    r,
    m,
    A,
    S,
    F,
    z,
    N,
    rt,
    Vt
  ]);
  const Oe = et(
    (i, k, X) => {
      var wt;
      const L = Rt(), J = Rt(), nt = i.ports.find((Jt) => Jt.id === k), lt = ((wt = nt == null ? void 0 : nt.label) == null ? void 0 : wt.toLowerCase()) || "", St = lt === "in" || lt.startsWith("in_") || lt.endsWith("_in"), pt = lt === "out" || lt.startsWith("out_") || lt.endsWith("_out"), ht = St ? !0 : pt ? !1 : I === "BT" && X === "bottom" || I === "TB" && X === "top" || I === "LR" && X === "left" || I === "RL" && X === "right";
      Y && u ? (Y({
        id: L,
        type: i.type || "FlowTask",
        label: `New ${i.type || "Task"}`,
        parentId: i.parentId ?? null
      }), ht ? u(L, i.id, J) : u(i.id, L, J)) : t({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: i,
          position: X,
          portId: k,
          direction: I,
          suggestedNewNodeId: L,
          suggestedNewEdgeId: J
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [L] }
      });
    },
    [I, t, Y, u]
  ), ze = et(
    (i) => {
      const k = Rt(), X = Rt(), L = Rt(), J = e.nodes[i.sourceId], nt = (J == null ? void 0 : J.type) || "FlowTask";
      Y && u && S ? (S(i.id), Y({
        id: k,
        type: nt,
        label: `New ${nt}`,
        parentId: (J == null ? void 0 : J.parentId) ?? null
      }), u(i.sourceId, k, X), u(k, i.targetId, L)) : t({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: i,
          direction: I,
          suggestedNewNodeId: k,
          suggestedNewEdge1Id: X,
          suggestedNewEdge2Id: L
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [k] }
      });
    },
    [I, e.nodes, t, Y, u, S]
  );
  Pt(() => {
    let i = !1, k = 16 / 9;
    if (V.current) {
      const L = V.current.getBoundingClientRect();
      L.width > 0 && L.height > 0 && (k = L.width / L.height);
    }
    const X = {
      direction: I,
      aspectRatio: k,
      ...C
    };
    return j.execute(e, dt, X).then((L) => {
      i || O(L);
    }), () => {
      i = !0;
    };
  }, [e, dt, j, I, C]);
  const je = (i) => {
    const k = i.target;
    if (!(k.closest(".sysflow-controls-panel") || k.closest(".sysflow-port-modal-backdrop") || k.closest(".sysflow-drawing-banner")) && (Zt.current.set(i.pointerId, {
      x: i.clientX,
      y: i.clientY,
      pointerType: i.pointerType
    }), Zt.current.size === 2)) {
      It(), Ft(!1), Ht(null), Et.current = null;
      const X = Array.from(Zt.current.values()), L = Math.hypot(X[1].x - X[0].x, X[1].y - X[0].y) || 1, J = (X[0].x + X[1].x) / 2, nt = (X[0].y + X[1].y) / 2, lt = _(J, nt);
      Lt.current = {
        startDist: L,
        startZoom: $.zoom,
        worldMidX: lt.x,
        worldMidY: lt.y
      };
    }
  }, Je = (i) => {
    if (Zt.current.has(i.pointerId) && (Zt.current.set(i.pointerId, {
      x: i.clientX,
      y: i.clientY,
      pointerType: i.pointerType
    }), Lt.current && Zt.current.size === 2)) {
      i.stopPropagation();
      const k = Array.from(Zt.current.values()), X = Math.hypot(k[1].x - k[0].x, k[1].y - k[0].y) || 1, L = (k[0].x + k[1].x) / 2, J = (k[0].y + k[1].y) / 2, nt = Lt.current.startZoom * (X / Lt.current.startDist);
      st(
        Lt.current.worldMidX,
        Lt.current.worldMidY,
        L,
        J,
        nt
      );
    }
  }, ye = (i) => {
    if (Zt.current.delete(i.pointerId), Lt.current && Zt.current.size < 2)
      if (Lt.current = null, i.pointerType === "touch" && (Wt.current = null), Zt.current.size === 1) {
        const k = Array.from(Zt.current.values())[0];
        v(k.x, k.y), Ft(!0);
      } else
        It(), Ft(!1);
  }, Ue = (i) => {
    if (Lt.current) return;
    const k = i.target, X = k === V.current || k.classList.contains("sysflow-viewport") || k.classList.contains("sysflow-dom-layer") || k.tagName.toLowerCase() === "svg";
    if (oe(i, X)) {
      i.currentTarget.setPointerCapture(i.pointerId), v(i.clientX, i.clientY), Ft(!0);
      return;
    }
    if (i.button === 0 && X) {
      i.currentTarget.setPointerCapture(i.pointerId);
      const L = _(i.clientX, i.clientY);
      Et.current = { x: i.clientX, y: i.clientY }, Be(i.clientX, i.clientY), Ht({
        startX: L.x,
        startY: L.y,
        currentX: L.x,
        currentY: L.y
      }), F || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, $e = (i) => {
    if (!Lt.current)
      if (i.pointerType !== "touch" && se(i.clientX, i.clientY), F && N && gt(_(i.clientX, i.clientY)), it.current)
        M(i.clientX, i.clientY);
      else if (ct) {
        const k = _(i.clientX, i.clientY);
        Ht(
          (X) => X ? { ...X, currentX: k.x, currentY: k.y } : null
        );
      } else !F && mt && Ve(i);
  }, _e = (i) => {
    if (Nt.current = null, _t(!1), i.pointerType === "touch" && (Wt.current = null), i.currentTarget.hasPointerCapture(i.pointerId) && i.currentTarget.releasePointerCapture(i.pointerId), it.current && (It(), Ft(!1)), ct) {
      const k = Math.min(ct.startX, ct.currentX), X = Math.min(ct.startY, ct.currentY), L = Math.max(ct.startX, ct.currentX), J = Math.max(ct.startY, ct.currentY), nt = Et.current, St = (nt ? Math.hypot(i.clientX - nt.x, i.clientY - nt.y) : 0) > 5 || L - k > 4 || J - X > 4;
      if (F) {
        if (!St)
          Vt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (N) {
          const pt = [];
          for (const [Gt, ht] of Object.entries(P.nodes))
            Gt !== N.nodeId && ht.x < L && ht.x + ht.width > k && ht.y < J && ht.y + ht.height > X && pt.push(Gt);
          pt.length > 0 && zt(N, pt);
        }
      } else if (St) {
        const pt = [];
        for (const [Gt, ht] of Object.entries(P.nodes))
          ht.x < L && ht.x + ht.width > k && ht.y < J && ht.y + ht.height > X && pt.push(Gt);
        for (const [Gt, ht] of Object.entries(P.containers))
          ht.x < L && ht.x + ht.width > k && ht.y < J && ht.y + ht.height > X && pt.push(Gt);
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: pt } });
      }
      Ht(null), Et.current = null;
    }
    !F && mt && ne(i);
  }, qe = a ?? (C == null ? void 0 : C.mode) === "flow", tg = (b ?? a ?? (C == null ? void 0 : C.mode) === "flow") && !F, eg = Object.values(e.containers), gg = n === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", og = ie(() => ({
    outline: "none",
    ...Vg(y),
    ...s
  }), [y, s]);
  return /* @__PURE__ */ at(
    "div",
    {
      ref: V,
      className: `sysflow-canvas ${gg} ${F ? "sysflow-drawing-edge" : ""} ${Tt === "pan" || Xe ? "sysflow-tool-pan" : ""} ${We ? "sysflow-is-panning" : ""} ${W}`,
      "data-theme": n,
      style: og,
      onContextMenu: (i) => i.preventDefault(),
      onPointerDownCapture: je,
      onPointerMoveCapture: Je,
      onPointerUpCapture: ye,
      onPointerCancelCapture: ye,
      onPointerDown: Ue,
      onPointerMove: $e,
      onPointerUp: _e,
      onPointerLeave: () => {
        Q === "always" && !mt && !ct && !N && (Wt.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ U(
          Yg,
          {
            graph: e,
            registerMeasureElement: E,
            nodeTypes: G,
            containerTypes: w
          }
        ),
        F && /* @__PURE__ */ U(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (i) => i.stopPropagation(),
            children: /* @__PURE__ */ U("span", { children: N ? `Source: "${((we = e.nodes[N.nodeId]) == null ? void 0 : we.label) || N.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
          }
        ),
        /* @__PURE__ */ at(
          "div",
          {
            className: "sysflow-controls-panel",
            onPointerDown: (i) => i.stopPropagation(),
            children: [
              /* @__PURE__ */ U(
                "button",
                {
                  type: "button",
                  onClick: (i) => {
                    i.currentTarget.blur(), tt();
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom In (+)",
                  children: "+"
                }
              ),
              /* @__PURE__ */ U(
                "button",
                {
                  type: "button",
                  onClick: (i) => {
                    i.currentTarget.blur(), yt();
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom Out (-)",
                  children: "−"
                }
              ),
              /* @__PURE__ */ U(
                "button",
                {
                  type: "button",
                  onClick: (i) => {
                    i.currentTarget.blur(), Kt(P);
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom to Fit (F)",
                  children: "Fit"
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ at(
          "div",
          {
            className: "sysflow-viewport",
            style: {
              transform: `translate(${$.x}px, ${$.y}px) scale(${$.zoom})`
            },
            children: [
              ct && /* @__PURE__ */ U(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: `${Math.min(ct.startX, ct.currentX)}px`,
                    top: `${Math.min(ct.startY, ct.currentY)}px`,
                    width: `${Math.abs(ct.currentX - ct.startX)}px`,
                    height: `${Math.abs(ct.currentY - ct.startY)}px`,
                    backgroundColor: "color-mix(in srgb, var(--sysflow-node-selected, #aa9460) 15%, transparent)",
                    border: "1px dashed var(--sysflow-node-selected, #aa9460)",
                    borderRadius: "2px",
                    pointerEvents: "none",
                    zIndex: 90
                  }
                }
              ),
              F && jt && ot && /* @__PURE__ */ at("svg", { className: "sysflow-edge-layer", style: { pointerEvents: "none", zIndex: 80 }, children: [
                /* @__PURE__ */ U(
                  "line",
                  {
                    x1: jt.x,
                    y1: jt.y,
                    x2: ot.x,
                    y2: ot.y,
                    stroke: "var(--sysflow-edge-selected, #38bdf8)",
                    strokeWidth: 2,
                    strokeDasharray: "6 4"
                  }
                ),
                /* @__PURE__ */ U(
                  "circle",
                  {
                    cx: jt.x,
                    cy: jt.y,
                    r: 4,
                    fill: "var(--sysflow-edge-selected, #38bdf8)"
                  }
                )
              ] }),
              /* @__PURE__ */ U(
                "div",
                {
                  className: "sysflow-containers-layer",
                  style: { position: "absolute", zIndex: 1, pointerEvents: "none" },
                  children: eg.map((i) => {
                    const k = P.containers[i.id];
                    if (!k) return null;
                    const X = Object.values(e.nodes).some((L) => L.parentId === i.id) || Object.values(e.containers).some((L) => L.parentId === i.id);
                    return /* @__PURE__ */ U(
                      Xg,
                      {
                        container: i,
                        layout: k,
                        selected: d.includes(i.id),
                        isHovered: Ne === i.id,
                        hasChildren: X,
                        customRenderer: i.type ? w == null ? void 0 : w[i.type] : void 0,
                        onToggleCollapse: (L, J) => {
                          F || t({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: L, collapsed: J }
                          });
                        },
                        onPointerDown: (L, J) => {
                          if (!oe(J, !1)) {
                            if (F) {
                              J.stopPropagation();
                              return;
                            }
                            he(L, J);
                          }
                        },
                        onClick: (L) => {
                          L.stopPropagation(), !(F || Tt === "pan" || Xt.current) && (fe() || t({
                            type: "SELECTION_CHANGE",
                            payload: { selectedIds: [i.id] }
                          }));
                        }
                      },
                      i.id
                    );
                  })
                }
              ),
              /* @__PURE__ */ U(
                Qg,
                {
                  graph: e,
                  layout: P,
                  selectedIds: d,
                  direction: I,
                  showArrows: B,
                  routing: f,
                  portOptions: At,
                  enableEdgeQuickAdd: tg,
                  onInsertNodeOnEdge: ze,
                  onEdgeClick: (i) => {
                    F || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [i] } });
                  }
                }
              ),
              /* @__PURE__ */ U(
                "div",
                {
                  className: "sysflow-nodes-layer",
                  style: { position: "absolute", zIndex: 10, pointerEvents: "none" },
                  children: Object.values(e.nodes).map((i) => {
                    const k = P.nodes[i.id];
                    return k ? /* @__PURE__ */ U(
                      Pg,
                      {
                        node: i,
                        layout: k,
                        direction: I,
                        edges: e.edges,
                        portOptions: At,
                        selected: d.includes(i.id),
                        isDrawingEdge: F,
                        isDrawingSource: (N == null ? void 0 : N.nodeId) === i.id,
                        customRenderer: i.type ? G == null ? void 0 : G[i.type] : void 0,
                        enableQuickAdd: qe,
                        onAddConnectedNode: Oe,
                        onPointerDown: (X, L) => {
                          oe(L, !1) || he(X, L);
                        },
                        onClick: (X) => {
                          if (X.stopPropagation(), !(Tt === "pan" || Xt.current) && !fe()) {
                            if (F) {
                              Fe(i, X.clientX, X.clientY);
                              return;
                            }
                            t({
                              type: "SELECTION_CHANGE",
                              payload: { selectedIds: [i.id] }
                            }), g == null || g(i.id, i);
                          }
                        }
                      },
                      i.id
                    ) : null;
                  })
                }
              ),
              !F && mt && /* @__PURE__ */ U(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${mt.ghostPosition.x}px, ${mt.ghostPosition.y}px)`,
                    width: `${((be = dt.get(mt.draggedEntity.id)) == null ? void 0 : be.width) || 200}px`,
                    height: `${((me = dt.get(mt.draggedEntity.id)) == null ? void 0 : me.height) || 64}px`
                  },
                  children: /* @__PURE__ */ at("div", { style: { padding: "8px 12px", fontWeight: 600 }, children: [
                    mt.draggedEntity.label,
                    mt.draggedEntities.length > 1 && /* @__PURE__ */ at("span", { style: { marginLeft: 8, opacity: 0.75, fontSize: "0.85em" }, children: [
                      "+",
                      mt.draggedEntities.length - 1,
                      " more"
                    ] })
                  ] })
                }
              )
            ]
          }
        ),
        z && /* @__PURE__ */ U(
          "div",
          {
            className: "sysflow-port-modal-backdrop",
            onPointerDown: (i) => i.stopPropagation(),
            onClick: (i) => {
              i.stopPropagation(), ut(null);
            },
            children: /* @__PURE__ */ at(
              "div",
              {
                className: "sysflow-port-modal",
                onClick: (i) => i.stopPropagation(),
                children: [
                  /* @__PURE__ */ at("div", { className: "sysflow-port-modal-header", children: [
                    /* @__PURE__ */ U("h4", { style: { margin: 0, fontSize: 15 }, children: z.role === "source" ? "Select Source Port" : "Select Destination Port" }),
                    /* @__PURE__ */ at("span", { style: { fontSize: 12, color: "var(--sysflow-node-subtext)" }, children: [
                      "Node: ",
                      /* @__PURE__ */ U("strong", { children: z.node.label }),
                      z.remainingDestNodeIds && z.remainingDestNodeIds.length > 0 && /* @__PURE__ */ at(re, { children: [
                        " (",
                        z.remainingDestNodeIds.length,
                        " more queued)"
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ U("div", { className: "sysflow-port-modal-list", children: z.candidatePorts.map((i) => {
                    var k;
                    return /* @__PURE__ */ at(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-port-modal-option",
                        onClick: () => Re(i),
                        children: [
                          /* @__PURE__ */ U("span", { style: { fontWeight: 600 }, children: i.label }),
                          /* @__PURE__ */ at("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                            i.side ? `side: ${i.side}` : i.id,
                            (k = i.data) != null && k.busWidth ? ` • ${String(i.data.busWidth)}` : ""
                          ] })
                        ]
                      },
                      i.id
                    );
                  }) }),
                  /* @__PURE__ */ at("div", { className: "sysflow-port-modal-footer", children: [
                    z.role === "destination" && z.remainingDestNodeIds && z.remainingDestNodeIds.length > 0 && /* @__PURE__ */ U(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => {
                          const i = z.source, k = z.remainingDestNodeIds;
                          ut(null), zt(i, k);
                        },
                        children: "Skip Node"
                      }
                    ),
                    /* @__PURE__ */ U(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => ut(null),
                        children: "Cancel"
                      }
                    )
                  ] })
                ]
              }
            )
          }
        )
      ]
    }
  );
};
export {
  Og as EdgeRewireStrategy,
  Xg as GraphContainer,
  Qg as GraphEdgeLayer,
  Pg as GraphNode,
  vg as GraphPortLayer,
  Lg as ReparentStrategy,
  Kg as SugiyamaEngine,
  jg as SysFlowCanvas,
  Zg as WorkerBridge,
  Mt as computeEntityPortLocations,
  Se as pruneDanglingEdges,
  Qe as resolveEffectiveEntityId,
  Vg as themeTokensToStyle,
  kg as useCanvasTransform,
  Hg as useDragGesture,
  zg as useGraphHistory,
  xg as useMeasurement
};
