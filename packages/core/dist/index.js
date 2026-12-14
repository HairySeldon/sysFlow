var ng = Object.defineProperty;
var Ig = (e, t, n) => t in e ? ng(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var $t = (e, t, n) => Ig(e, typeof t != "symbol" ? t + "" : t, n);
import { useState as mt, useRef as yt, useCallback as tt, useEffect as vt, useMemo as de } from "react";
import { jsxs as ut, jsx as j, Fragment as Ae } from "react/jsx-runtime";
function sg(e, t, n, c) {
  const g = (f) => {
    const u = n.find(
      (r) => r.sourceId === t && r.sourcePortId === f || r.targetId === t && r.targetPortId === f
    );
    if (!u) return null;
    const s = u.sourceId === t ? u.targetId : u.sourceId, C = c[s];
    return C ? { x: C.x + C.width / 2, y: C.y + C.height / 2 } : null;
  };
  ["left", "right"].forEach((f) => {
    e[f].sort((u, s) => {
      var h, B;
      const C = ((h = g(u.id)) == null ? void 0 : h.y) ?? 0, r = ((B = g(s.id)) == null ? void 0 : B.y) ?? 0;
      return C - r;
    });
  }), ["top", "bottom"].forEach((f) => {
    e[f].sort((u, s) => {
      var h, B;
      const C = ((h = g(u.id)) == null ? void 0 : h.x) ?? 0, r = ((B = g(s.id)) == null ? void 0 : B.x) ?? 0;
      return C - r;
    });
  });
}
function Cg(e, t, n, c, g, f) {
  if (!g || !f)
    return n ? "left" : "right";
  const u = c.find(
    (B) => n ? B.targetId === e && B.targetPortId === t : B.sourceId === e && B.sourcePortId === t
  );
  if (!u) return n ? "left" : "right";
  const s = n ? u.sourceId : u.targetId, C = g[s];
  if (!C) return n ? "left" : "right";
  const r = C.x + C.width / 2 - (f.x + f.width / 2), h = C.y + C.height / 2 - (f.y + f.height / 2);
  return Math.abs(r) > Math.abs(h) ? r > 0 ? "right" : "left" : h > 0 ? "bottom" : "top";
}
function Mt(e, t, n = "LR", c, g) {
  const f = /* @__PURE__ */ new Map();
  if (!e || !t || !e.ports || e.ports.length === 0)
    return f;
  const u = (g == null ? void 0 : g.direction) || n, s = u === "TB" || u === "BT", C = (g == null ? void 0 : g.mode) || (s ? "strict-flow" : "perimeter-optimized"), r = c ? Array.isArray(c) ? c : Object.values(c) : [], h = {
    left: [],
    right: [],
    top: [],
    bottom: []
  }, B = new Set(
    r.filter((S) => S.targetId === e.id).map((S) => S.targetPortId)
  );
  new Set(
    r.filter((S) => S.sourceId === e.id).map((S) => S.sourcePortId)
  ), e.ports.forEach((S) => {
    let P = S.side || "auto";
    if (P !== "auto") {
      h[P].push(S);
      return;
    }
    if (C === "strict-flow") {
      const v = B.has(S.id) || S.label.toLowerCase().includes("in");
      switch (u) {
        case "BT":
          P = v ? "bottom" : "top";
          break;
        case "TB":
          P = v ? "top" : "bottom";
          break;
        case "RL":
          P = v ? "right" : "left";
          break;
        case "LR":
        default:
          P = v ? "left" : "right";
          break;
      }
    } else
      P = Cg(
        e.id,
        S.id,
        B.has(S.id),
        r,
        g == null ? void 0 : g.nodeLayouts,
        t
      );
    h[P].push(S);
  }), C === "perimeter-optimized" && (g != null && g.nodeLayouts) && sg(h, e.id, r, g.nodeLayouts);
  const G = (S, P) => {
    const v = S.length;
    S.forEach((i, o) => {
      let w = 0, I = 0;
      P === "left" || P === "right" ? (I = t.height / (v + 1) * (o + 1), w = P === "left" ? 0 : t.width) : (w = t.width / (v + 1) * (o + 1), I = P === "top" ? 0 : t.height), f.set(i.id, {
        portId: i.id,
        side: P,
        localX: w,
        localY: I,
        worldX: t.x + w,
        worldY: t.y + I
      });
    });
  };
  return G(h.left, "left"), G(h.right, "right"), G(h.top, "top"), G(h.bottom, "bottom"), f;
}
function Se(e) {
  const t = {}, n = (c) => {
    var f;
    const g = e.nodes[c];
    return new Set(((f = g == null ? void 0 : g.ports) == null ? void 0 : f.map((u) => u.id)) || []);
  };
  for (const [c, g] of Object.entries(e.edges)) {
    const f = n(g.sourceId), u = n(g.targetId), s = f.has(g.sourcePortId), C = u.has(g.targetPortId);
    s && C && (t[c] = g);
  }
  return {
    ...e,
    edges: t
  };
}
class le {
  /**
   * Brandes-Kopf secondary-axis coordinate assignment.
   * Returns top-left secondary-axis coordinates for every node (including dummies).
   */
  static assignBrandesKopf(t) {
    const { layers: n, adjList: c, inAdjList: g, dummyIds: f, getBreadth: u, secondaryGap: s, getGap: C } = t, r = /* @__PURE__ */ new Map();
    if (n.length === 0) return r;
    const h = /* @__PURE__ */ new Map();
    n.forEach((I) => I.forEach((l, y) => h.set(l, y)));
    const B = (I, l) => f.has(I) && f.has(l), G = /* @__PURE__ */ new Set();
    for (let I = 0; I < n.length - 1; I++) {
      const l = n[I], y = n[I + 1];
      let p = 0, K = 0;
      for (let E = 0; E < y.length; E++) {
        const a = y[E];
        let m = null;
        if (f.has(a)) {
          for (const A of g.get(a) || [])
            if (B(A, a)) {
              m = A;
              break;
            }
        }
        if (E === y.length - 1 || m !== null) {
          const A = m !== null ? h.get(m) : l.length - 1;
          for (let b = K; b <= E; b++) {
            const X = y[b];
            for (const Z of g.get(X) || []) {
              const x = h.get(Z);
              x !== void 0 && (x < p || x > A) && !B(Z, X) && G.add(`${Z}->${X}`);
            }
          }
          K = E + 1, p = A;
        }
      }
    }
    const S = (I, l) => G.has(`${I}->${l}`) || G.has(`${l}->${I}`), P = (I, l) => {
      const y = C ? C(I, l) : s;
      return u(I) / 2 + y + u(l) / 2;
    }, v = (I, l) => {
      const y = I === "down" ? [...n] : [...n].reverse(), p = l === "left" ? y : y.map((L) => [...L].reverse()), K = I === "down" ? g : c, E = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
      p.forEach((L, W) => {
        L.forEach((nt, Ct) => {
          E.set(nt, Ct), a.set(nt, W);
        });
      });
      const m = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map();
      for (const L of p)
        for (const W of L)
          m.set(W, W), A.set(W, W);
      for (let L = 1; L < p.length; L++) {
        const W = new Set(p[L - 1]);
        let nt = -1;
        for (const Ct of p[L]) {
          const Bt = Array.from(K.get(Ct) || []).filter((it) => W.has(it)).sort((it, D) => E.get(it) - E.get(D)), ft = Bt.length;
          if (ft === 0) continue;
          const bt = Math.floor((ft - 1) / 2), st = Math.floor(ft / 2), et = bt === st ? [bt] : [bt, st];
          for (const it of et) {
            const D = Bt[it], Q = E.get(D);
            if (A.get(Ct) === Ct && !S(D, Ct) && nt < Q) {
              A.set(D, Ct), m.set(Ct, m.get(D)), A.set(Ct, m.get(Ct)), nt = Q;
              break;
            }
          }
        }
      }
      const b = /* @__PURE__ */ new Map(), X = /* @__PURE__ */ new Map(), Z = /* @__PURE__ */ new Map(), x = /* @__PURE__ */ new Map();
      for (const L of p)
        for (const W of L)
          b.set(W, W), X.set(W, 1 / 0), m.get(W) === W && x.set(W, /* @__PURE__ */ new Set());
      const T = (L) => {
        if (Z.has(L)) return;
        Z.set(L, 0);
        let W = L;
        do {
          const nt = E.get(W);
          if (nt > 0) {
            const Ct = p[a.get(W)][nt - 1], Bt = m.get(Ct);
            T(Bt), b.get(L) === L && b.set(L, b.get(Bt));
            const ft = P(Ct, W);
            Z.set(L, Math.max(Z.get(L), Z.get(Bt) + ft)), Bt !== L && x.get(Bt).add(L);
          }
          W = A.get(W);
        } while (W !== L);
      };
      for (const L of p)
        for (const W of L)
          m.get(W) === W && T(W);
      const H = Array.from(x.keys()), O = /* @__PURE__ */ new Set(), _ = [], J = (L) => {
        if (!O.has(L)) {
          O.add(L);
          for (const W of x.get(L) || []) J(W);
          _.push(L);
        }
      };
      for (const L of H) J(L);
      for (const L of _) {
        if (x.get(L).size === 0) continue;
        let W = 1 / 0, nt = L;
        do {
          const Ct = p[a.get(nt)], Bt = E.get(nt);
          if (Bt < Ct.length - 1) {
            const ft = Ct[Bt + 1], bt = m.get(ft);
            if (bt !== L) {
              const st = Z.get(bt) - Z.get(L) - P(nt, ft);
              W = Math.min(W, st);
            }
          }
          nt = A.get(nt);
        } while (nt !== L);
        W > 0 && Number.isFinite(W) && (b.get(L) !== L || H.every((Ct) => !x.get(Ct).has(L))) && Z.set(L, Z.get(L) + W);
      }
      const q = /* @__PURE__ */ new Map();
      for (const L of p)
        for (const W of L) {
          const nt = Z.get(m.get(W));
          q.set(W, l === "left" ? nt : -nt);
        }
      return q;
    }, i = [
      { centers: v("down", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: v("down", "right"), hDir: "right", minL: 0, maxR: 0 },
      { centers: v("up", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: v("up", "right"), hDir: "right", minL: 0, maxR: 0 }
    ];
    let o = 1 / 0, w = i[0];
    for (const I of i) {
      let l = 1 / 0, y = -1 / 0;
      for (const [K, E] of I.centers.entries()) {
        const a = u(K) / 2;
        l = Math.min(l, E - a), y = Math.max(y, E + a);
      }
      I.minL = l, I.maxR = y;
      const p = y - l;
      p < o && (o = p, w = I);
    }
    for (const I of i) {
      const l = I.hDir === "left" ? w.minL - I.minL : w.maxR - I.maxR;
      if (l !== 0)
        for (const [y, p] of I.centers.entries())
          I.centers.set(y, p + l);
    }
    for (const I of n)
      for (const l of I) {
        const y = i.map((K) => K.centers.get(l)).sort((K, E) => K - E), p = (y[1] + y[2]) / 2;
        r.set(l, p - u(l) / 2);
      }
    return r;
  }
  static assignDynamicPortSides(t, n, c) {
    var f, u;
    const g = (s) => n[s] || c[s];
    for (const s of Object.values(t.edges)) {
      const C = g(s.sourceId), r = g(s.targetId);
      if (!C || !r) continue;
      const h = t.nodes[s.sourceId] || t.containers[s.sourceId], B = t.nodes[s.targetId] || t.containers[s.targetId], G = r.x + r.width / 2 - (C.x + C.width / 2), S = r.y + r.height / 2 - (C.y + C.height / 2), P = Math.abs(G) > Math.abs(S) * 1.25, v = (f = h == null ? void 0 : h.ports) == null ? void 0 : f.find((o) => o.id === s.sourcePortId);
      v && (!v.side || v.side === "auto") && (P ? v.side = G >= 0 ? "right" : "left" : v.side = S >= 0 ? "bottom" : "top");
      const i = (u = B == null ? void 0 : B.ports) == null ? void 0 : u.find((o) => o.id === s.targetPortId);
      i && (!i.side || i.side === "auto") && (P ? i.side = G >= 0 ? "left" : "right" : i.side = S >= 0 ? "top" : "bottom");
    }
  }
}
const Ke = 22, pe = 18, Ge = 38, re = 210, Ze = 36, ig = 180, dg = 54, Le = 260, ke = 160;
class ae {
  static execute(t, n, c) {
    var i;
    const g = {}, f = {}, u = (o) => {
      var l, y, p, K, E;
      const w = !!t.containers[o], I = !!((l = t.containers[o]) != null && l.collapsed);
      return w && I ? { width: re, height: Ze } : w && !I ? {
        width: ((y = c.get(o)) == null ? void 0 : y.width) || Le,
        height: ((p = c.get(o)) == null ? void 0 : p.height) || ke
      } : {
        width: ((K = c.get(o)) == null ? void 0 : K.width) || ig,
        height: ((E = c.get(o)) == null ? void 0 : E.height) || dg
      };
    }, s = /* @__PURE__ */ new Map();
    for (const [o, w] of Object.entries(t.nodes)) {
      const I = w.parentId ?? null;
      s.has(I) || s.set(I, []), s.get(I).push(o);
    }
    for (const [o, w] of Object.entries(t.containers)) {
      const I = w.parentId ?? null;
      s.has(I) || s.set(I, []), s.get(I).push(o);
    }
    const C = ae.getContainerDepths(t), r = Object.keys(t.containers).sort(
      (o, w) => (C.get(w) || 0) - (C.get(o) || 0)
    ), h = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map(), G = (o) => h.has(o) ? h.get(o) : u(o);
    for (const o of r) {
      if (!!((i = t.containers[o]) != null && i.collapsed)) {
        h.set(o, {
          width: re,
          height: Ze
        });
        continue;
      }
      const I = s.get(o) || [];
      if (I.length === 0) {
        h.set(o, {
          width: Le,
          height: ke
        });
        continue;
      }
      const l = n.arrange(o, I, t, G);
      for (const K of l.boxes)
        B.set(K.id, K);
      const y = Math.max(l.width + Ke * 2, re), p = l.height + Ge + pe * 2;
      h.set(o, { width: y, height: p });
    }
    const S = s.get(null) || [];
    let P = [];
    S.length > 0 && (P = n.arrange(null, S, t, G).boxes.map((w) => ({
      ...w,
      localX: w.localX + 60,
      localY: w.localY + 60
    })));
    const v = (o, w, I, l, y) => {
      var E;
      const p = !!t.containers[o], K = { id: o, x: w, y: I, width: l, height: y };
      if (p) {
        if (f[o] = K, (E = t.containers[o]) != null && E.collapsed) return;
        const a = w + Ke, m = I + Ge + pe, A = s.get(o) || [];
        for (const b of A) {
          const X = B.get(b);
          X && v(
            b,
            a + X.localX,
            m + X.localY,
            X.width,
            X.height
          );
        }
      } else
        g[o] = K;
    };
    for (const o of P)
      v(o.id, o.localX, o.localY, o.width, o.height);
    return le.assignDynamicPortSides(t, g, f), { nodes: g, containers: f };
  }
  static getContainerDepths(t) {
    const n = /* @__PURE__ */ new Map(), c = (g) => {
      var s;
      if (n.has(g)) return n.get(g);
      const f = (s = t.containers[g]) == null ? void 0 : s.parentId;
      if (!f || !t.containers[f])
        return n.set(g, 0), 0;
      const u = 1 + c(f);
      return n.set(g, u), u;
    };
    for (const g of Object.keys(t.containers))
      c(g);
    return n;
  }
}
const Xt = 32, xe = 24;
class rg {
  constructor(t = 1.55) {
    this.targetAspect = t;
  }
  arrange(t, n, c, g) {
    if (n.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const f = n.map((s) => {
      const C = g(s);
      return { id: s, width: C.width, height: C.height };
    }), u = this.findBestTightPacking(f, this.targetAspect);
    return { width: u.width, height: u.height, boxes: u.boxes };
  }
  findBestTightPacking(t, n) {
    if (t.length === 1)
      return {
        width: t[0].width,
        height: t[0].height,
        boxes: [{ id: t[0].id, localX: 0, localY: 0, width: t[0].width, height: t[0].height }],
        score: 0
      };
    const c = t.reduce((B, G) => B + G.width * G.height, 0), g = Math.max(...t.map((B) => B.width)), f = [...t].sort((B, G) => G.width - B.width), u = /* @__PURE__ */ new Set(), s = t.reduce((B, G) => B + G.width, 0) + (t.length - 1) * Xt;
    u.add(s), u.add(g);
    const C = Math.max(g, Math.sqrt(c * n));
    u.add(C), u.add(C * 0.85), u.add(C * 1.15);
    const r = Math.min(t.length, 6);
    for (let B = 2; B <= r; B++) {
      let G = 0;
      for (let S = 0; S < B && S < f.length; S++)
        G += f[S].width;
      G += (B - 1) * Xt, G >= g && u.add(G);
    }
    let h = null;
    for (const B of u) {
      const G = this.simulateSkylinePacking(t, B), S = G.width * G.height, P = Math.max(0, S - c), v = G.width / Math.max(1, G.height), i = Math.abs(Math.log(v / n)), o = P / c * 2 + i * 0.25;
      G.score = o, (!h || o < h.score) && (h = G);
    }
    return h;
  }
  simulateSkylinePacking(t, n) {
    const c = [...t].sort((C, r) => r.height - C.height), g = [{ x: 0, width: n, y: 0 }], f = [];
    for (const C of c) {
      let r = 1 / 0, h = -1;
      for (let o = 0; o < g.length; o++) {
        if (g[o].x + C.width > n) continue;
        let I = 0, l = 0;
        for (let y = o; y < g.length && l < C.width; y++)
          I = Math.max(I, g[y].y), l += g[y].width;
        I < r && (r = I, h = o);
      }
      if (h === -1) {
        const o = Math.max(...g.map((I) => I.y)), w = o === 0 ? 0 : o + xe;
        f.push({ id: C.id, localX: 0, localY: w, width: C.width, height: C.height }), g.length = 0, g.push({ x: 0, width: C.width + Xt, y: w + C.height }), n > C.width + Xt && g.push({
          x: C.width + Xt,
          width: n - (C.width + Xt),
          y: 0
        });
        continue;
      }
      const B = g[h].x, G = r === 0 ? 0 : r + xe;
      f.push({ id: C.id, localX: B, localY: G, width: C.width, height: C.height });
      const S = C.width + Xt, P = G + C.height, v = { x: B, width: S, y: P }, i = [];
      for (const o of g)
        o.x + o.width <= B || o.x >= B + S ? i.push(o) : (o.x < B && i.push({ x: o.x, width: B - o.x, y: o.y }), o.x + o.width > B + S && i.push({
          x: B + S,
          width: o.x + o.width - (B + S),
          y: o.y
        }));
      i.push(v), i.sort((o, w) => o.x - w.x), g.length = 0, g.push(...i);
    }
    const u = Math.max(...f.map((C) => C.localX + C.width), 0), s = Math.max(...f.map((C) => C.localY + C.height), 0);
    return { width: u, height: s, boxes: f, score: 0 };
  }
}
class ue {
  static decouple(t, n) {
    const c = Object.values(t.edges).filter(
      (g) => n.has(g.sourceId) && n.has(g.targetId)
    );
    return ue.decoupleSubgraph(Array.from(n), c);
  }
  static decoupleSubgraph(t, n) {
    const c = new Set(t), g = /* @__PURE__ */ new Map();
    for (const r of t)
      g.set(r, /* @__PURE__ */ new Set());
    for (const r of n)
      r.sourceId !== r.targetId && c.has(r.sourceId) && c.has(r.targetId) && g.get(r.sourceId).add(r.targetId);
    const f = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set(), C = (r) => {
      f.add(r), u.add(r);
      const h = Array.from(g.get(r) || []);
      for (const B of h)
        f.has(B) ? u.has(B) && (g.get(r).delete(B), g.get(B).add(r), s.add(`${r}->${B}`)) : C(B);
      u.delete(r);
    };
    for (const r of t)
      f.has(r) || C(r);
    return {
      adjList: g,
      reversedEdges: s,
      allEntityIds: [...t]
    };
  }
}
class cg {
  static assignLayers(t, n, c = "asap") {
    var u;
    const g = /* @__PURE__ */ new Map();
    if (c === "alap") {
      const s = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map();
      for (const G of t)
        s.set(G, 0), C.set(G, []);
      for (const [G, S] of n.entries()) {
        s.set(G, S.size);
        for (const P of S)
          (u = C.get(P)) == null || u.push(G);
      }
      const r = /* @__PURE__ */ new Map(), h = t.filter((G) => (s.get(G) || 0) === 0);
      for (const G of h) r.set(G, 0);
      for (; h.length > 0; ) {
        const G = h.shift(), S = r.get(G) || 0;
        for (const P of C.get(G) || []) {
          r.set(P, Math.max(r.get(P) || 0, S + 1));
          const v = (s.get(P) || 1) - 1;
          s.set(P, v), v === 0 && h.push(P);
        }
      }
      let B = 0;
      for (const G of r.values()) B = Math.max(B, G);
      for (const G of t) {
        const S = r.get(G) ?? B;
        g.set(G, B - S);
      }
    } else {
      const s = /* @__PURE__ */ new Map();
      for (const r of t) s.set(r, 0);
      for (const r of n.values())
        for (const h of r)
          s.set(h, (s.get(h) || 0) + 1);
      const C = [];
      for (const r of t)
        (s.get(r) || 0) === 0 && (g.set(r, 0), C.push(r));
      for (; C.length > 0; ) {
        const r = C.shift(), h = g.get(r) || 0;
        for (const B of n.get(r) || []) {
          g.set(B, Math.max(g.get(B) ?? 0, h + 1));
          const G = (s.get(B) || 1) - 1;
          s.set(B, G), G === 0 && C.push(B);
        }
      }
      for (const r of t)
        g.has(r) || g.set(r, 0);
    }
    const f = /* @__PURE__ */ new Map();
    for (const [s, C] of g.entries())
      f.has(C) || f.set(C, []), f.get(C).push(s);
    return f;
  }
}
const Ag = 70, Ht = 28, Ye = 48, He = 60, Et = 22, Qt = 18, _t = 38, ge = 210, lg = 36, ag = 260, ug = 160, fg = 180, hg = 54;
class Bg {
  static execute(t, n, c = {}) {
    const g = {}, f = {}, u = c.direction ?? "TB", s = u === "TB" || u === "BT", C = mg(t), r = [], h = /* @__PURE__ */ new Set();
    for (const o of Object.keys(t.nodes))
      Ee(o, t) || (r.push(o), h.add(o));
    for (const [o, w] of Object.entries(t.containers)) {
      if (Ee(o, t)) continue;
      const I = C.get(o) || [];
      (w.collapsed || I.length === 0) && (r.push(o), h.add(o));
    }
    if (r.length === 0)
      return { nodes: g, containers: f };
    const B = (o) => {
      var I, l, y, p;
      const w = t.containers[o];
      return w ? w.collapsed ? { width: ge, height: lg } : {
        width: ((I = n.get(o)) == null ? void 0 : I.width) || ag,
        height: ((l = n.get(o)) == null ? void 0 : l.height) || ug
      } : {
        width: ((y = n.get(o)) == null ? void 0 : y.width) || fg,
        height: ((p = n.get(o)) == null ? void 0 : p.height) || hg
      };
    }, G = [], S = /* @__PURE__ */ new Set();
    for (const o of Object.values(t.edges)) {
      const w = De(o.sourceId, h, C, t), I = De(o.targetId, h, C, t);
      if (w && I && w !== I) {
        const l = `${w}->${I}`;
        S.has(l) || (S.add(l), G.push({ sourceId: w, targetId: I }));
      }
    }
    const P = wg(r, G, t);
    let v = He, i = He;
    for (const o of P) {
      const w = new Set(o), I = G.filter(
        (y) => w.has(y.sourceId) && w.has(y.targetId)
      ), l = yg(
        o,
        I,
        t,
        C,
        B,
        c
      );
      for (const y of l.nodeBoxes)
        g[y.id] = {
          id: y.id,
          x: v + y.localX,
          y: i + y.localY,
          width: y.width,
          height: y.height
        };
      for (const y of l.containerBoxes)
        f[y.id] = {
          id: y.id,
          x: v + y.localX,
          y: i + y.localY,
          width: y.width,
          height: y.height
        };
      s ? v += l.width + Ye : i += l.height + Ye;
    }
    return le.assignDynamicPortSides(t, g, f), { nodes: g, containers: f };
  }
}
function yg(e, t, n, c, g, f) {
  const u = f.direction ?? "TB", s = u === "TB" || u === "BT", C = u === "BT" || u === "RL", { adjList: r } = ue.decoupleSubgraph(e, t), h = cg.assignLayers(
    e,
    r,
    C ? "alap" : "asap"
  ), B = /* @__PURE__ */ new Map();
  for (const [D, Q] of h.entries())
    for (const R of Q) B.set(R, D);
  const G = /* @__PURE__ */ new Set(), S = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map(), i = (D) => {
    P.has(D) || P.set(D, /* @__PURE__ */ new Set()), v.has(D) || v.set(D, /* @__PURE__ */ new Set());
  };
  for (const D of e) i(D);
  let o = 0;
  for (const [D, Q] of r.entries()) {
    const R = B.get(D);
    for (const F of Q) {
      const $ = B.get(F);
      if ($ - R <= 1)
        P.get(D).add(F), v.get(F).add(D);
      else {
        const M = Sg(D, F, n, S), rt = M.length > 0 ? M[M.length - 1] : null;
        let V = D;
        const lt = o++;
        for (let gt = R + 1; gt < $; gt++) {
          const ot = `__dummy_${lt}_${gt}`;
          G.add(ot), S.set(ot, rt), i(ot), h.has(gt) || h.set(gt, []), h.get(gt).push(ot), B.set(ot, gt), P.get(V).add(ot), v.get(ot).add(V), V = ot;
        }
        P.get(V).add(F), v.get(F).add(V);
      }
    }
  }
  const w = Array.from(h.keys()).sort((D, Q) => D - Q), I = /* @__PURE__ */ new Map();
  for (const D of w) {
    const Q = h.get(D) || [], R = /* @__PURE__ */ new Map();
    Q.forEach((F, $) => R.set(F, $)), I.set(
      D,
      ce(Q, R, n, S)
    );
  }
  for (let D = 0; D < 4; D++) {
    for (let Q = 1; Q < w.length; Q++) {
      const R = w[Q - 1], F = w[Q], $ = /* @__PURE__ */ new Map();
      I.get(R).forEach((V, lt) => $.set(V, lt));
      const M = I.get(F), rt = /* @__PURE__ */ new Map();
      M.forEach((V, lt) => {
        const gt = Array.from(v.get(V) || []).filter((ot) => $.has(ot));
        rt.set(
          V,
          gt.length === 0 ? lt : gt.reduce((ot, U) => ot + $.get(U), 0) / gt.length
        );
      }), I.set(
        F,
        ce(M, rt, n, S)
      );
    }
    for (let Q = w.length - 2; Q >= 0; Q--) {
      const R = w[Q + 1], F = w[Q], $ = /* @__PURE__ */ new Map();
      I.get(R).forEach((V, lt) => $.set(V, lt));
      const M = I.get(F), rt = /* @__PURE__ */ new Map();
      M.forEach((V, lt) => {
        const gt = Array.from(P.get(V) || []).filter((ot) => $.has(ot));
        rt.set(
          V,
          gt.length === 0 ? lt : gt.reduce((ot, U) => ot + $.get(U), 0) / gt.length
        );
      }), I.set(
        F,
        ce(M, rt, n, S)
      );
    }
  }
  const l = w.map((D) => I.get(D)), y = Math.max(0, (f.channelSpacing ?? Ht) - Ht), p = (D) => {
    if (G.has(D)) return y;
    const Q = g(D);
    return s ? Q.width : Q.height;
  }, K = s ? Et : _t + Qt, E = (D, Q) => {
    const R = Yt(D, n, S), F = Yt(Q, n, S);
    let $ = 0;
    for (; $ < R.length && $ < F.length && R[$] === F[$]; )
      $++;
    const M = R.length - $ + (F.length - $);
    return Ht + M * K;
  }, a = le.assignBrandesKopf({
    layers: l,
    adjList: P,
    inAdjList: v,
    dummyIds: G,
    getBreadth: p,
    secondaryGap: Ht,
    getGap: E
  }), A = (C ? [...w].reverse() : w).filter(
    (D) => (I.get(D) || []).some((Q) => !G.has(Q))
  ), b = /* @__PURE__ */ new Map(), X = /* @__PURE__ */ new Map();
  for (let D = 0; D < A.length; D++) {
    const Q = A[D];
    for (const R of I.get(Q) || [])
      if (!G.has(R))
        for (const F of Yt(R, n, S)) {
          const $ = b.get(F);
          $ ? ($.minPIdx = Math.min($.minPIdx, D), $.maxPIdx = Math.max($.maxPIdx, D)) : b.set(F, { minPIdx: D, maxPIdx: D }), X.has(F) || X.set(F, []), X.get(F).push(R);
        }
  }
  const Z = A.map(
    (D) => (I.get(D) || []).filter((Q) => !G.has(Q))
  ), x = bg(n), T = Array.from(b.keys()).sort(
    (D, Q) => (x.get(Q) || 0) - (x.get(D) || 0)
  ), H = s ? Et : _t + Qt, O = s ? Et : Qt, _ = s ? ge : 0, J = (D) => {
    let Q = 1 / 0, R = -1 / 0;
    for (const M of c.get(D) || [])
      if (b.has(M)) {
        const rt = J(M);
        Q = Math.min(Q, rt.left), R = Math.max(R, rt.right);
      } else if (a.has(M)) {
        const rt = a.get(M);
        Q = Math.min(Q, rt), R = Math.max(R, rt + p(M));
      }
    const F = Q - H, $ = Math.max(R + O, F + _);
    return { left: F, right: $ };
  }, q = (D, Q) => {
    const R = Yt(D, n, S);
    let F = 0;
    for (; F < R.length && F < Q.length && R[F] === Q[F]; )
      F++;
    return F < R.length ? R[F] : null;
  }, L = (D, Q) => {
    const R = q(D, Q);
    if (R && b.has(R))
      return J(R);
    const F = a.get(D) ?? 0;
    return { left: F, right: F + p(D) };
  }, W = /* @__PURE__ */ new Map();
  for (let D = 0; D < 3; D++)
    for (const Q of T) {
      const R = b.get(Q), F = X.get(Q), $ = new Set(F), M = [...Yt(Q, n, W), Q];
      let rt = 0, V = J(Q);
      for (let gt = R.minPIdx; gt <= R.maxPIdx; gt++) {
        const ot = Z[gt], U = ot.findIndex((At) => $.has(At));
        if (!(U <= 0))
          for (let At = 0; At < U; At++) {
            const dt = ot[At], xt = L(dt, M);
            rt = Math.max(rt, xt.right + Ht - V.left);
          }
      }
      if (rt > 0) {
        for (const gt of F)
          a.set(gt, (a.get(gt) ?? 0) + rt);
        V = J(Q);
      }
      const lt = /* @__PURE__ */ new Set();
      for (let gt = R.minPIdx; gt <= R.maxPIdx; gt++) {
        const ot = Z[gt];
        let U = -1;
        for (let dt = ot.length - 1; dt >= 0; dt--)
          if ($.has(ot[dt])) {
            U = dt;
            break;
          }
        if (U === -1 || U === ot.length - 1) continue;
        let At = V.right + Ht;
        for (let dt = U + 1; dt < ot.length; dt++) {
          const xt = ot[dt], ct = q(xt, M);
          if (ct && b.has(ct)) {
            if (!lt.has(ct)) {
              lt.add(ct);
              const Dt = J(ct);
              if (Dt.left < At) {
                const Pt = At - Dt.left;
                for (const Ft of X.get(ct) || [])
                  a.set(Ft, (a.get(Ft) ?? 0) + Pt);
              }
            }
            const Zt = J(ct);
            At = Math.max(At, Zt.right + Ht);
          } else {
            const Zt = a.get(xt) ?? 0;
            Zt < At ? (a.set(xt, At), At += p(xt) + Ht) : At = Zt + p(xt) + Ht;
          }
        }
      }
    }
  const nt = /* @__PURE__ */ new Map(), Ct = /* @__PURE__ */ new Map();
  let Bt = 0;
  for (let D = 0; D < A.length; D++) {
    const Q = Z[D];
    let R = 0, F = 0, $ = !1;
    for (const lt of Q) {
      const gt = Yt(lt, n, S);
      let ot = 0, U = 0;
      for (const At of gt) {
        const dt = b.get(At);
        (dt == null ? void 0 : dt.minPIdx) === D && ot++, (dt == null ? void 0 : dt.maxPIdx) === D && U++, !s && (dt == null ? void 0 : dt.minPIdx) === D && (dt == null ? void 0 : dt.maxPIdx) === D && ($ = !0);
      }
      R = Math.max(R, ot), F = Math.max(F, U);
    }
    const M = s ? R * (_t + Qt) : R * Et, rt = s ? F * Qt : F * Et;
    Bt += M;
    let V = $ ? Math.max(0, ge - Et * 2) : 0;
    for (const lt of Q) {
      const gt = g(lt), ot = s ? gt.height : gt.width, U = a.get(lt) ?? 0, At = {
        id: lt,
        localX: s ? U : Bt,
        localY: s ? Bt : U,
        width: gt.width,
        height: gt.height
      };
      n.containers[lt] ? Ct.set(lt, At) : nt.set(lt, At), V = Math.max(V, ot);
    }
    Bt += V + rt + Ag;
  }
  for (const D of T) {
    const Q = c.get(D) || [];
    if (Q.length === 0) continue;
    let R = 1 / 0, F = 1 / 0, $ = -1 / 0, M = -1 / 0;
    for (const rt of Q) {
      const V = nt.get(rt) || Ct.get(rt);
      V && (R = Math.min(R, V.localX), F = Math.min(F, V.localY), $ = Math.max($, V.localX + V.width), M = Math.max(M, V.localY + V.height));
    }
    Number.isFinite(R) && Ct.set(D, {
      id: D,
      localX: R - Et,
      localY: F - _t - Qt,
      width: Math.max($ - R + Et * 2, ge),
      height: M - F + _t + Qt * 2
    });
  }
  const ft = [...nt.values(), ...Ct.values()], bt = Math.min(...ft.map((D) => D.localX), 0), st = Math.min(...ft.map((D) => D.localY), 0);
  for (const D of ft)
    D.localX -= bt, D.localY -= st;
  const et = Math.max(...ft.map((D) => D.localX + D.width), 0), it = Math.max(...ft.map((D) => D.localY + D.height), 0);
  return {
    width: et,
    height: it,
    nodeBoxes: Array.from(nt.values()),
    containerBoxes: Array.from(Ct.values())
  };
}
function ce(e, t, n, c) {
  const g = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Set(), u = (C) => {
    var h;
    if (f.has(C)) return;
    f.add(C);
    const r = ((h = n.containers[C]) == null ? void 0 : h.parentId) ?? null;
    g.has(r) || g.set(r, []), g.get(r).push({ key: C, score: 0 });
  };
  for (const C of e) {
    const r = Yt(C, n, c);
    for (const B of r) u(B);
    const h = r.length > 0 ? r[r.length - 1] : null;
    g.has(h) || g.set(h, []), g.get(h).push({
      key: C,
      leafId: C,
      score: t.get(C) ?? 0
    });
  }
  const s = (C) => {
    const h = (g.get(C) || []).map((S) => S.leafId ? { ids: [S.leafId], avgScore: S.score } : s(S.key));
    h.sort((S, P) => S.avgScore - P.avgScore);
    const B = h.flatMap((S) => S.ids), G = h.length > 0 ? h.reduce((S, P) => S + P.avgScore, 0) / h.length : 0;
    return { ids: B, avgScore: G };
  };
  return s(null).ids;
}
function wg(e, t, n) {
  const c = new Set(e), g = /* @__PURE__ */ new Map();
  for (const r of e) g.set(r, []);
  for (const r of t)
    !c.has(r.sourceId) || !c.has(r.targetId) || (g.get(r.sourceId).push(r.targetId), g.get(r.targetId).push(r.sourceId));
  const f = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
  for (const r of e) {
    const h = Yt(r, n, f);
    if (h.length > 0) {
      const B = h[0];
      u.has(B) || u.set(B, []), u.get(B).push(r);
    }
  }
  for (const r of u.values())
    for (let h = 1; h < r.length; h++)
      g.get(r[0]).push(r[h]), g.get(r[h]).push(r[0]);
  const s = /* @__PURE__ */ new Set(), C = [];
  for (const r of e) {
    if (s.has(r)) continue;
    const h = [], B = [r];
    for (s.add(r); B.length > 0; ) {
      const G = B.shift();
      h.push(G);
      for (const S of g.get(G) || [])
        s.has(S) || (s.add(S), B.push(S));
    }
    C.push(h);
  }
  return C;
}
function De(e, t, n, c) {
  var f, u;
  let g = e;
  for (; g; ) {
    if (t.has(g)) return g;
    g = ((f = c.nodes[g]) == null ? void 0 : f.parentId) ?? ((u = c.containers[g]) == null ? void 0 : u.parentId) ?? null;
  }
  if (c.containers[e]) {
    const s = [...n.get(e) || []];
    for (; s.length > 0; ) {
      const C = s.shift();
      if (t.has(C)) return C;
      const r = n.get(C);
      r && s.push(...r);
    }
  }
  return null;
}
function Ee(e, t) {
  var c, g, f, u;
  let n = ((c = t.nodes[e]) == null ? void 0 : c.parentId) ?? ((g = t.containers[e]) == null ? void 0 : g.parentId) ?? null;
  for (; n; ) {
    if ((f = t.containers[n]) != null && f.collapsed) return !0;
    n = ((u = t.containers[n]) == null ? void 0 : u.parentId) ?? null;
  }
  return !1;
}
function mg(e) {
  const t = /* @__PURE__ */ new Map(), n = (c, g) => {
    t.has(c) || t.set(c, []), t.get(c).push(g);
  };
  for (const [c, g] of Object.entries(e.nodes)) n(g.parentId ?? null, c);
  for (const [c, g] of Object.entries(e.containers)) n(g.parentId ?? null, c);
  return t;
}
function bg(e) {
  const t = /* @__PURE__ */ new Map(), n = (c) => {
    var u;
    if (t.has(c)) return t.get(c);
    const g = (u = e.containers[c]) == null ? void 0 : u.parentId;
    if (!g || !e.containers[g])
      return t.set(c, 0), 0;
    const f = 1 + n(g);
    return t.set(c, f), f;
  };
  for (const c of Object.keys(e.containers))
    n(c);
  return t;
}
function Yt(e, t, n) {
  var f, u, s;
  const c = [];
  let g = n.has(e) ? n.get(e) : ((f = t.nodes[e]) == null ? void 0 : f.parentId) ?? ((u = t.containers[e]) == null ? void 0 : u.parentId) ?? null;
  for (; g; )
    c.push(g), g = ((s = t.containers[g]) == null ? void 0 : s.parentId) ?? null;
  return c.reverse();
}
function Sg(e, t, n, c) {
  const g = Yt(e, n, c), f = Yt(t, n, c), u = [];
  for (let s = 0; s < Math.min(g.length, f.length) && g[s] === f[s]; s++)
    u.push(g[s]);
  return u;
}
function Pe(e, t, n) {
  var f, u;
  let c = e, g = null;
  for (; c; )
    n.has(c) && (g = c), c = ((f = t.nodes[c]) == null ? void 0 : f.parentId) ?? ((u = t.containers[c]) == null ? void 0 : u.parentId) ?? void 0;
  return g ?? e;
}
class Kg {
  async execute(t, n, c) {
    const g = Object.values(t.containers), f = new Set(
      g.filter((h) => !!h.collapsed).map((h) => h.id)
    ), u = {};
    for (const [h, B] of Object.entries(t.edges)) {
      const G = Pe(B.sourceId, t, f), S = Pe(B.targetId, t, f);
      G !== S && (u[h] = {
        ...B,
        sourceId: G,
        targetId: S
      });
    }
    const s = {
      ...t,
      edges: u
    }, C = Object.keys(t.containers).length;
    return (c != null && c.mode && c.mode !== "auto" ? c.mode : C > 0 ? "concurrent" : "flow") === "concurrent" ? ae.execute(
      s,
      new rg((c == null ? void 0 : c.aspectRatio) ?? 1.55),
      n
    ) : Bg.execute(s, n, c);
  }
}
const Qe = "Y2xhc3MgeXQgewogIC8qKgogICAqIEJyYW5kZXMtS29wZiBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlIGFzc2lnbm1lbnQuCiAgICogUmV0dXJucyB0b3AtbGVmdCBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlcyBmb3IgZXZlcnkgbm9kZSAoaW5jbHVkaW5nIGR1bW1pZXMpLgogICAqLwogIHN0YXRpYyBhc3NpZ25CcmFuZGVzS29wZihlKSB7CiAgICBjb25zdCB7IGxheWVyczogcywgYWRqTGlzdDogaSwgaW5BZGpMaXN0OiB0LCBkdW1teUlkczogaCwgZ2V0QnJlYWR0aDogdSwgc2Vjb25kYXJ5R2FwOiBjLCBnZXRHYXA6IHIgfSA9IGUsIG4gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgaWYgKHMubGVuZ3RoID09PSAwKSByZXR1cm4gbjsKICAgIGNvbnN0IGQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgcy5mb3JFYWNoKChsKSA9PiBsLmZvckVhY2goKHgsIHApID0+IGQuc2V0KHgsIHApKSk7CiAgICBjb25zdCBmID0gKGwsIHgpID0+IGguaGFzKGwpICYmIGguaGFzKHgpLCBnID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAobGV0IGwgPSAwOyBsIDwgcy5sZW5ndGggLSAxOyBsKyspIHsKICAgICAgY29uc3QgeCA9IHNbbF0sIHAgPSBzW2wgKyAxXTsKICAgICAgbGV0IGIgPSAwLCBYID0gMDsKICAgICAgZm9yIChsZXQgTyA9IDA7IE8gPCBwLmxlbmd0aDsgTysrKSB7CiAgICAgICAgY29uc3QgXyA9IHBbT107CiAgICAgICAgbGV0IFUgPSBudWxsOwogICAgICAgIGlmIChoLmhhcyhfKSkgewogICAgICAgICAgZm9yIChjb25zdCBXIG9mIHQuZ2V0KF8pIHx8IFtdKQogICAgICAgICAgICBpZiAoZihXLCBfKSkgewogICAgICAgICAgICAgIFUgPSBXOwogICAgICAgICAgICAgIGJyZWFrOwogICAgICAgICAgICB9CiAgICAgICAgfQogICAgICAgIGlmIChPID09PSBwLmxlbmd0aCAtIDEgfHwgVSAhPT0gbnVsbCkgewogICAgICAgICAgY29uc3QgVyA9IFUgIT09IG51bGwgPyBkLmdldChVKSA6IHgubGVuZ3RoIC0gMTsKICAgICAgICAgIGZvciAobGV0IGogPSBYOyBqIDw9IE87IGorKykgewogICAgICAgICAgICBjb25zdCBxID0gcFtqXTsKICAgICAgICAgICAgZm9yIChjb25zdCBGIG9mIHQuZ2V0KHEpIHx8IFtdKSB7CiAgICAgICAgICAgICAgY29uc3QgSiA9IGQuZ2V0KEYpOwogICAgICAgICAgICAgIEogIT09IHZvaWQgMCAmJiAoSiA8IGIgfHwgSiA+IFcpICYmICFmKEYsIHEpICYmIGcuYWRkKGAke0Z9LT4ke3F9YCk7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICAgIFggPSBPICsgMSwgYiA9IFc7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICBjb25zdCBtID0gKGwsIHgpID0+IGcuaGFzKGAke2x9LT4ke3h9YCkgfHwgZy5oYXMoYCR7eH0tPiR7bH1gKSwgRCA9IChsLCB4KSA9PiB7CiAgICAgIGNvbnN0IHAgPSByID8gcihsLCB4KSA6IGM7CiAgICAgIHJldHVybiB1KGwpIC8gMiArIHAgKyB1KHgpIC8gMjsKICAgIH0sIEwgPSAobCwgeCkgPT4gewogICAgICBjb25zdCBwID0gbCA9PT0gImRvd24iID8gWy4uLnNdIDogWy4uLnNdLnJldmVyc2UoKSwgYiA9IHggPT09ICJsZWZ0IiA/IHAgOiBwLm1hcCgoUCkgPT4gWy4uLlBdLnJldmVyc2UoKSksIFggPSBsID09PSAiZG93biIgPyB0IDogaSwgTyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIF8gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBiLmZvckVhY2goKFAsIEMpID0+IHsKICAgICAgICBQLmZvckVhY2goKE4sIFIpID0+IHsKICAgICAgICAgIE8uc2V0KE4sIFIpLCBfLnNldChOLCBDKTsKICAgICAgICB9KTsKICAgICAgfSk7CiAgICAgIGNvbnN0IFUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBXID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBQIG9mIGIpCiAgICAgICAgZm9yIChjb25zdCBDIG9mIFApCiAgICAgICAgICBVLnNldChDLCBDKSwgVy5zZXQoQywgQyk7CiAgICAgIGZvciAobGV0IFAgPSAxOyBQIDwgYi5sZW5ndGg7IFArKykgewogICAgICAgIGNvbnN0IEMgPSBuZXcgU2V0KGJbUCAtIDFdKTsKICAgICAgICBsZXQgTiA9IC0xOwogICAgICAgIGZvciAoY29uc3QgUiBvZiBiW1BdKSB7CiAgICAgICAgICBjb25zdCBWID0gQXJyYXkuZnJvbShYLmdldChSKSB8fCBbXSkuZmlsdGVyKChvdCkgPT4gQy5oYXMob3QpKS5zb3J0KChvdCwgYSkgPT4gTy5nZXQob3QpIC0gTy5nZXQoYSkpLCB6ID0gVi5sZW5ndGg7CiAgICAgICAgICBpZiAoeiA9PT0gMCkgY29udGludWU7CiAgICAgICAgICBjb25zdCBldCA9IE1hdGguZmxvb3IoKHogLSAxKSAvIDIpLCBpdCA9IE1hdGguZmxvb3IoeiAvIDIpLCBwdCA9IGV0ID09PSBpdCA/IFtldF0gOiBbZXQsIGl0XTsKICAgICAgICAgIGZvciAoY29uc3Qgb3Qgb2YgcHQpIHsKICAgICAgICAgICAgY29uc3QgYSA9IFZbb3RdLCB3ID0gTy5nZXQoYSk7CiAgICAgICAgICAgIGlmIChXLmdldChSKSA9PT0gUiAmJiAhbShhLCBSKSAmJiBOIDwgdykgewogICAgICAgICAgICAgIFcuc2V0KGEsIFIpLCBVLnNldChSLCBVLmdldChhKSksIFcuc2V0KFIsIFUuZ2V0KFIpKSwgTiA9IHc7CiAgICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICB9CiAgICAgIH0KICAgICAgY29uc3QgaiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHEgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBGID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgSiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgUCBvZiBiKQogICAgICAgIGZvciAoY29uc3QgQyBvZiBQKQogICAgICAgICAgai5zZXQoQywgQyksIHEuc2V0KEMsIDEgLyAwKSwgVS5nZXQoQykgPT09IEMgJiYgSi5zZXQoQywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICAgIGNvbnN0IGx0ID0gKFApID0+IHsKICAgICAgICBpZiAoRi5oYXMoUCkpIHJldHVybjsKICAgICAgICBGLnNldChQLCAwKTsKICAgICAgICBsZXQgQyA9IFA7CiAgICAgICAgZG8gewogICAgICAgICAgY29uc3QgTiA9IE8uZ2V0KEMpOwogICAgICAgICAgaWYgKE4gPiAwKSB7CiAgICAgICAgICAgIGNvbnN0IFIgPSBiW18uZ2V0KEMpXVtOIC0gMV0sIFYgPSBVLmdldChSKTsKICAgICAgICAgICAgbHQoViksIGouZ2V0KFApID09PSBQICYmIGouc2V0KFAsIGouZ2V0KFYpKTsKICAgICAgICAgICAgY29uc3QgeiA9IEQoUiwgQyk7CiAgICAgICAgICAgIEYuc2V0KFAsIE1hdGgubWF4KEYuZ2V0KFApLCBGLmdldChWKSArIHopKSwgViAhPT0gUCAmJiBKLmdldChWKS5hZGQoUCk7CiAgICAgICAgICB9CiAgICAgICAgICBDID0gVy5nZXQoQyk7CiAgICAgICAgfSB3aGlsZSAoQyAhPT0gUCk7CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgUCBvZiBiKQogICAgICAgIGZvciAoY29uc3QgQyBvZiBQKQogICAgICAgICAgVS5nZXQoQykgPT09IEMgJiYgbHQoQyk7CiAgICAgIGNvbnN0IGh0ID0gQXJyYXkuZnJvbShKLmtleXMoKSksIGd0ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgdXQgPSBbXSwgWiA9IChQKSA9PiB7CiAgICAgICAgaWYgKCFndC5oYXMoUCkpIHsKICAgICAgICAgIGd0LmFkZChQKTsKICAgICAgICAgIGZvciAoY29uc3QgQyBvZiBKLmdldChQKSB8fCBbXSkgWihDKTsKICAgICAgICAgIHV0LnB1c2goUCk7CiAgICAgICAgfQogICAgICB9OwogICAgICBmb3IgKGNvbnN0IFAgb2YgaHQpIFooUCk7CiAgICAgIGZvciAoY29uc3QgUCBvZiB1dCkgewogICAgICAgIGlmIChKLmdldChQKS5zaXplID09PSAwKSBjb250aW51ZTsKICAgICAgICBsZXQgQyA9IDEgLyAwLCBOID0gUDsKICAgICAgICBkbyB7CiAgICAgICAgICBjb25zdCBSID0gYltfLmdldChOKV0sIFYgPSBPLmdldChOKTsKICAgICAgICAgIGlmIChWIDwgUi5sZW5ndGggLSAxKSB7CiAgICAgICAgICAgIGNvbnN0IHogPSBSW1YgKyAxXSwgZXQgPSBVLmdldCh6KTsKICAgICAgICAgICAgaWYgKGV0ICE9PSBQKSB7CiAgICAgICAgICAgICAgY29uc3QgaXQgPSBGLmdldChldCkgLSBGLmdldChQKSAtIEQoTiwgeik7CiAgICAgICAgICAgICAgQyA9IE1hdGgubWluKEMsIGl0KTsKICAgICAgICAgICAgfQogICAgICAgICAgfQogICAgICAgICAgTiA9IFcuZ2V0KE4pOwogICAgICAgIH0gd2hpbGUgKE4gIT09IFApOwogICAgICAgIEMgPiAwICYmIE51bWJlci5pc0Zpbml0ZShDKSAmJiAoai5nZXQoUCkgIT09IFAgfHwgaHQuZXZlcnkoKFIpID0+ICFKLmdldChSKS5oYXMoUCkpKSAmJiBGLnNldChQLCBGLmdldChQKSArIEMpOwogICAgICB9CiAgICAgIGNvbnN0IGR0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBQIG9mIGIpCiAgICAgICAgZm9yIChjb25zdCBDIG9mIFApIHsKICAgICAgICAgIGNvbnN0IE4gPSBGLmdldChVLmdldChDKSk7CiAgICAgICAgICBkdC5zZXQoQywgeCA9PT0gImxlZnQiID8gTiA6IC1OKTsKICAgICAgICB9CiAgICAgIHJldHVybiBkdDsKICAgIH0sIFQgPSBbCiAgICAgIHsgY2VudGVyczogTCgiZG93biIsICJsZWZ0IiksIGhEaXI6ICJsZWZ0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IEwoImRvd24iLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IEwoInVwIiwgImxlZnQiKSwgaERpcjogImxlZnQiLCBtaW5MOiAwLCBtYXhSOiAwIH0sCiAgICAgIHsgY2VudGVyczogTCgidXAiLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9CiAgICBdOwogICAgbGV0IG8gPSAxIC8gMCwgeSA9IFRbMF07CiAgICBmb3IgKGNvbnN0IGwgb2YgVCkgewogICAgICBsZXQgeCA9IDEgLyAwLCBwID0gLTEgLyAwOwogICAgICBmb3IgKGNvbnN0IFtYLCBPXSBvZiBsLmNlbnRlcnMuZW50cmllcygpKSB7CiAgICAgICAgY29uc3QgXyA9IHUoWCkgLyAyOwogICAgICAgIHggPSBNYXRoLm1pbih4LCBPIC0gXyksIHAgPSBNYXRoLm1heChwLCBPICsgXyk7CiAgICAgIH0KICAgICAgbC5taW5MID0geCwgbC5tYXhSID0gcDsKICAgICAgY29uc3QgYiA9IHAgLSB4OwogICAgICBiIDwgbyAmJiAobyA9IGIsIHkgPSBsKTsKICAgIH0KICAgIGZvciAoY29uc3QgbCBvZiBUKSB7CiAgICAgIGNvbnN0IHggPSBsLmhEaXIgPT09ICJsZWZ0IiA/IHkubWluTCAtIGwubWluTCA6IHkubWF4UiAtIGwubWF4UjsKICAgICAgaWYgKHggIT09IDApCiAgICAgICAgZm9yIChjb25zdCBbcCwgYl0gb2YgbC5jZW50ZXJzLmVudHJpZXMoKSkKICAgICAgICAgIGwuY2VudGVycy5zZXQocCwgYiArIHgpOwogICAgfQogICAgZm9yIChjb25zdCBsIG9mIHMpCiAgICAgIGZvciAoY29uc3QgeCBvZiBsKSB7CiAgICAgICAgY29uc3QgcCA9IFQubWFwKChYKSA9PiBYLmNlbnRlcnMuZ2V0KHgpKS5zb3J0KChYLCBPKSA9PiBYIC0gTyksIGIgPSAocFsxXSArIHBbMl0pIC8gMjsKICAgICAgICBuLnNldCh4LCBiIC0gdSh4KSAvIDIpOwogICAgICB9CiAgICByZXR1cm4gbjsKICB9CiAgc3RhdGljIGFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgcywgaSkgewogICAgdmFyIGgsIHU7CiAgICBjb25zdCB0ID0gKGMpID0+IHNbY10gfHwgaVtjXTsKICAgIGZvciAoY29uc3QgYyBvZiBPYmplY3QudmFsdWVzKGUuZWRnZXMpKSB7CiAgICAgIGNvbnN0IHIgPSB0KGMuc291cmNlSWQpLCBuID0gdChjLnRhcmdldElkKTsKICAgICAgaWYgKCFyIHx8ICFuKSBjb250aW51ZTsKICAgICAgY29uc3QgZCA9IGUubm9kZXNbYy5zb3VyY2VJZF0gfHwgZS5jb250YWluZXJzW2Muc291cmNlSWRdLCBmID0gZS5ub2Rlc1tjLnRhcmdldElkXSB8fCBlLmNvbnRhaW5lcnNbYy50YXJnZXRJZF0sIGcgPSBuLnggKyBuLndpZHRoIC8gMiAtIChyLnggKyByLndpZHRoIC8gMiksIG0gPSBuLnkgKyBuLmhlaWdodCAvIDIgLSAoci55ICsgci5oZWlnaHQgLyAyKSwgRCA9IE1hdGguYWJzKGcpID4gTWF0aC5hYnMobSkgKiAxLjI1LCBMID0gKGggPSBkID09IG51bGwgPyB2b2lkIDAgOiBkLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogaC5maW5kKChvKSA9PiBvLmlkID09PSBjLnNvdXJjZVBvcnRJZCk7CiAgICAgIEwgJiYgKCFMLnNpZGUgfHwgTC5zaWRlID09PSAiYXV0byIpICYmIChEID8gTC5zaWRlID0gZyA+PSAwID8gInJpZ2h0IiA6ICJsZWZ0IiA6IEwuc2lkZSA9IG0gPj0gMCA/ICJib3R0b20iIDogInRvcCIpOwogICAgICBjb25zdCBUID0gKHUgPSBmID09IG51bGwgPyB2b2lkIDAgOiBmLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogdS5maW5kKChvKSA9PiBvLmlkID09PSBjLnRhcmdldFBvcnRJZCk7CiAgICAgIFQgJiYgKCFULnNpZGUgfHwgVC5zaWRlID09PSAiYXV0byIpICYmIChEID8gVC5zaWRlID0gZyA+PSAwID8gImxlZnQiIDogInJpZ2h0IiA6IFQuc2lkZSA9IG0gPj0gMCA/ICJ0b3AiIDogImJvdHRvbSIpOwogICAgfQogIH0KfQpjb25zdCBBdCA9IDIyLCBidCA9IDE4LCBEdCA9IDM4LCB4dCA9IDIxMCwgRXQgPSAzNiwgWXQgPSAxODAsIEh0ID0gNTQsIEx0ID0gMjYwLCBrdCA9IDE2MDsKY2xhc3MgTXQgewogIHN0YXRpYyBleGVjdXRlKGUsIHMsIGkpIHsKICAgIHZhciBUOwogICAgY29uc3QgdCA9IHt9LCBoID0ge30sIHUgPSAobykgPT4gewogICAgICB2YXIgeCwgcCwgYiwgWCwgTzsKICAgICAgY29uc3QgeSA9ICEhZS5jb250YWluZXJzW29dLCBsID0gISEoKHggPSBlLmNvbnRhaW5lcnNbb10pICE9IG51bGwgJiYgeC5jb2xsYXBzZWQpOwogICAgICByZXR1cm4geSAmJiBsID8geyB3aWR0aDogeHQsIGhlaWdodDogRXQgfSA6IHkgJiYgIWwgPyB7CiAgICAgICAgd2lkdGg6ICgocCA9IGkuZ2V0KG8pKSA9PSBudWxsID8gdm9pZCAwIDogcC53aWR0aCkgfHwgTHQsCiAgICAgICAgaGVpZ2h0OiAoKGIgPSBpLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGIuaGVpZ2h0KSB8fCBrdAogICAgICB9IDogewogICAgICAgIHdpZHRoOiAoKFggPSBpLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IFgud2lkdGgpIHx8IFl0LAogICAgICAgIGhlaWdodDogKChPID0gaS5nZXQobykpID09IG51bGwgPyB2b2lkIDAgOiBPLmhlaWdodCkgfHwgSHQKICAgICAgfTsKICAgIH0sIGMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbbywgeV0gb2YgT2JqZWN0LmVudHJpZXMoZS5ub2RlcykpIHsKICAgICAgY29uc3QgbCA9IHkucGFyZW50SWQgPz8gbnVsbDsKICAgICAgYy5oYXMobCkgfHwgYy5zZXQobCwgW10pLCBjLmdldChsKS5wdXNoKG8pOwogICAgfQogICAgZm9yIChjb25zdCBbbywgeV0gb2YgT2JqZWN0LmVudHJpZXMoZS5jb250YWluZXJzKSkgewogICAgICBjb25zdCBsID0geS5wYXJlbnRJZCA/PyBudWxsOwogICAgICBjLmhhcyhsKSB8fCBjLnNldChsLCBbXSksIGMuZ2V0KGwpLnB1c2gobyk7CiAgICB9CiAgICBjb25zdCByID0gTXQuZ2V0Q29udGFpbmVyRGVwdGhzKGUpLCBuID0gT2JqZWN0LmtleXMoZS5jb250YWluZXJzKS5zb3J0KAogICAgICAobywgeSkgPT4gKHIuZ2V0KHkpIHx8IDApIC0gKHIuZ2V0KG8pIHx8IDApCiAgICApLCBkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGcgPSAobykgPT4gZC5oYXMobykgPyBkLmdldChvKSA6IHUobyk7CiAgICBmb3IgKGNvbnN0IG8gb2YgbikgewogICAgICBpZiAoISEoKFQgPSBlLmNvbnRhaW5lcnNbb10pICE9IG51bGwgJiYgVC5jb2xsYXBzZWQpKSB7CiAgICAgICAgZC5zZXQobywgewogICAgICAgICAgd2lkdGg6IHh0LAogICAgICAgICAgaGVpZ2h0OiBFdAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGwgPSBjLmdldChvKSB8fCBbXTsKICAgICAgaWYgKGwubGVuZ3RoID09PSAwKSB7CiAgICAgICAgZC5zZXQobywgewogICAgICAgICAgd2lkdGg6IEx0LAogICAgICAgICAgaGVpZ2h0OiBrdAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IHggPSBzLmFycmFuZ2UobywgbCwgZSwgZyk7CiAgICAgIGZvciAoY29uc3QgWCBvZiB4LmJveGVzKQogICAgICAgIGYuc2V0KFguaWQsIFgpOwogICAgICBjb25zdCBwID0gTWF0aC5tYXgoeC53aWR0aCArIEF0ICogMiwgeHQpLCBiID0geC5oZWlnaHQgKyBEdCArIGJ0ICogMjsKICAgICAgZC5zZXQobywgeyB3aWR0aDogcCwgaGVpZ2h0OiBiIH0pOwogICAgfQogICAgY29uc3QgbSA9IGMuZ2V0KG51bGwpIHx8IFtdOwogICAgbGV0IEQgPSBbXTsKICAgIG0ubGVuZ3RoID4gMCAmJiAoRCA9IHMuYXJyYW5nZShudWxsLCBtLCBlLCBnKS5ib3hlcy5tYXAoKHkpID0+ICh7CiAgICAgIC4uLnksCiAgICAgIGxvY2FsWDogeS5sb2NhbFggKyA2MCwKICAgICAgbG9jYWxZOiB5LmxvY2FsWSArIDYwCiAgICB9KSkpOwogICAgY29uc3QgTCA9IChvLCB5LCBsLCB4LCBwKSA9PiB7CiAgICAgIHZhciBPOwogICAgICBjb25zdCBiID0gISFlLmNvbnRhaW5lcnNbb10sIFggPSB7IGlkOiBvLCB4OiB5LCB5OiBsLCB3aWR0aDogeCwgaGVpZ2h0OiBwIH07CiAgICAgIGlmIChiKSB7CiAgICAgICAgaWYgKGhbb10gPSBYLCAoTyA9IGUuY29udGFpbmVyc1tvXSkgIT0gbnVsbCAmJiBPLmNvbGxhcHNlZCkgcmV0dXJuOwogICAgICAgIGNvbnN0IF8gPSB5ICsgQXQsIFUgPSBsICsgRHQgKyBidCwgVyA9IGMuZ2V0KG8pIHx8IFtdOwogICAgICAgIGZvciAoY29uc3QgaiBvZiBXKSB7CiAgICAgICAgICBjb25zdCBxID0gZi5nZXQoaik7CiAgICAgICAgICBxICYmIEwoCiAgICAgICAgICAgIGosCiAgICAgICAgICAgIF8gKyBxLmxvY2FsWCwKICAgICAgICAgICAgVSArIHEubG9jYWxZLAogICAgICAgICAgICBxLndpZHRoLAogICAgICAgICAgICBxLmhlaWdodAogICAgICAgICAgKTsKICAgICAgICB9CiAgICAgIH0gZWxzZQogICAgICAgIHRbb10gPSBYOwogICAgfTsKICAgIGZvciAoY29uc3QgbyBvZiBEKQogICAgICBMKG8uaWQsIG8ubG9jYWxYLCBvLmxvY2FsWSwgby53aWR0aCwgby5oZWlnaHQpOwogICAgcmV0dXJuIHl0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgdCwgaCksIHsgbm9kZXM6IHQsIGNvbnRhaW5lcnM6IGggfTsKICB9CiAgc3RhdGljIGdldENvbnRhaW5lckRlcHRocyhlKSB7CiAgICBjb25zdCBzID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgaSA9ICh0KSA9PiB7CiAgICAgIHZhciBjOwogICAgICBpZiAocy5oYXModCkpIHJldHVybiBzLmdldCh0KTsKICAgICAgY29uc3QgaCA9IChjID0gZS5jb250YWluZXJzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogYy5wYXJlbnRJZDsKICAgICAgaWYgKCFoIHx8ICFlLmNvbnRhaW5lcnNbaF0pCiAgICAgICAgcmV0dXJuIHMuc2V0KHQsIDApLCAwOwogICAgICBjb25zdCB1ID0gMSArIGkoaCk7CiAgICAgIHJldHVybiBzLnNldCh0LCB1KSwgdTsKICAgIH07CiAgICBmb3IgKGNvbnN0IHQgb2YgT2JqZWN0LmtleXMoZS5jb250YWluZXJzKSkKICAgICAgaSh0KTsKICAgIHJldHVybiBzOwogIH0KfQpjb25zdCBydCA9IDMyLCB2dCA9IDI0OwpjbGFzcyBYdCB7CiAgY29uc3RydWN0b3IoZSA9IDEuNTUpIHsKICAgIHRoaXMudGFyZ2V0QXNwZWN0ID0gZTsKICB9CiAgYXJyYW5nZShlLCBzLCBpLCB0KSB7CiAgICBpZiAocy5sZW5ndGggPT09IDApCiAgICAgIHJldHVybiB7IHdpZHRoOiAwLCBoZWlnaHQ6IDAsIGJveGVzOiBbXSB9OwogICAgY29uc3QgaCA9IHMubWFwKChjKSA9PiB7CiAgICAgIGNvbnN0IHIgPSB0KGMpOwogICAgICByZXR1cm4geyBpZDogYywgd2lkdGg6IHIud2lkdGgsIGhlaWdodDogci5oZWlnaHQgfTsKICAgIH0pLCB1ID0gdGhpcy5maW5kQmVzdFRpZ2h0UGFja2luZyhoLCB0aGlzLnRhcmdldEFzcGVjdCk7CiAgICByZXR1cm4geyB3aWR0aDogdS53aWR0aCwgaGVpZ2h0OiB1LmhlaWdodCwgYm94ZXM6IHUuYm94ZXMgfTsKICB9CiAgZmluZEJlc3RUaWdodFBhY2tpbmcoZSwgcykgewogICAgaWYgKGUubGVuZ3RoID09PSAxKQogICAgICByZXR1cm4gewogICAgICAgIHdpZHRoOiBlWzBdLndpZHRoLAogICAgICAgIGhlaWdodDogZVswXS5oZWlnaHQsCiAgICAgICAgYm94ZXM6IFt7IGlkOiBlWzBdLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogMCwgd2lkdGg6IGVbMF0ud2lkdGgsIGhlaWdodDogZVswXS5oZWlnaHQgfV0sCiAgICAgICAgc2NvcmU6IDAKICAgICAgfTsKICAgIGNvbnN0IGkgPSBlLnJlZHVjZSgoZiwgZykgPT4gZiArIGcud2lkdGggKiBnLmhlaWdodCwgMCksIHQgPSBNYXRoLm1heCguLi5lLm1hcCgoZikgPT4gZi53aWR0aCkpLCBoID0gWy4uLmVdLnNvcnQoKGYsIGcpID0+IGcud2lkdGggLSBmLndpZHRoKSwgdSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIGMgPSBlLnJlZHVjZSgoZiwgZykgPT4gZiArIGcud2lkdGgsIDApICsgKGUubGVuZ3RoIC0gMSkgKiBydDsKICAgIHUuYWRkKGMpLCB1LmFkZCh0KTsKICAgIGNvbnN0IHIgPSBNYXRoLm1heCh0LCBNYXRoLnNxcnQoaSAqIHMpKTsKICAgIHUuYWRkKHIpLCB1LmFkZChyICogMC44NSksIHUuYWRkKHIgKiAxLjE1KTsKICAgIGNvbnN0IG4gPSBNYXRoLm1pbihlLmxlbmd0aCwgNik7CiAgICBmb3IgKGxldCBmID0gMjsgZiA8PSBuOyBmKyspIHsKICAgICAgbGV0IGcgPSAwOwogICAgICBmb3IgKGxldCBtID0gMDsgbSA8IGYgJiYgbSA8IGgubGVuZ3RoOyBtKyspCiAgICAgICAgZyArPSBoW21dLndpZHRoOwogICAgICBnICs9IChmIC0gMSkgKiBydCwgZyA+PSB0ICYmIHUuYWRkKGcpOwogICAgfQogICAgbGV0IGQgPSBudWxsOwogICAgZm9yIChjb25zdCBmIG9mIHUpIHsKICAgICAgY29uc3QgZyA9IHRoaXMuc2ltdWxhdGVTa3lsaW5lUGFja2luZyhlLCBmKSwgbSA9IGcud2lkdGggKiBnLmhlaWdodCwgRCA9IE1hdGgubWF4KDAsIG0gLSBpKSwgTCA9IGcud2lkdGggLyBNYXRoLm1heCgxLCBnLmhlaWdodCksIFQgPSBNYXRoLmFicyhNYXRoLmxvZyhMIC8gcykpLCBvID0gRCAvIGkgKiAyICsgVCAqIDAuMjU7CiAgICAgIGcuc2NvcmUgPSBvLCAoIWQgfHwgbyA8IGQuc2NvcmUpICYmIChkID0gZyk7CiAgICB9CiAgICByZXR1cm4gZDsKICB9CiAgc2ltdWxhdGVTa3lsaW5lUGFja2luZyhlLCBzKSB7CiAgICBjb25zdCBpID0gWy4uLmVdLnNvcnQoKHIsIG4pID0+IG4uaGVpZ2h0IC0gci5oZWlnaHQpLCB0ID0gW3sgeDogMCwgd2lkdGg6IHMsIHk6IDAgfV0sIGggPSBbXTsKICAgIGZvciAoY29uc3QgciBvZiBpKSB7CiAgICAgIGxldCBuID0gMSAvIDAsIGQgPSAtMTsKICAgICAgZm9yIChsZXQgbyA9IDA7IG8gPCB0Lmxlbmd0aDsgbysrKSB7CiAgICAgICAgaWYgKHRbb10ueCArIHIud2lkdGggPiBzKSBjb250aW51ZTsKICAgICAgICBsZXQgbCA9IDAsIHggPSAwOwogICAgICAgIGZvciAobGV0IHAgPSBvOyBwIDwgdC5sZW5ndGggJiYgeCA8IHIud2lkdGg7IHArKykKICAgICAgICAgIGwgPSBNYXRoLm1heChsLCB0W3BdLnkpLCB4ICs9IHRbcF0ud2lkdGg7CiAgICAgICAgbCA8IG4gJiYgKG4gPSBsLCBkID0gbyk7CiAgICAgIH0KICAgICAgaWYgKGQgPT09IC0xKSB7CiAgICAgICAgY29uc3QgbyA9IE1hdGgubWF4KC4uLnQubWFwKChsKSA9PiBsLnkpKSwgeSA9IG8gPT09IDAgPyAwIDogbyArIHZ0OwogICAgICAgIGgucHVzaCh7IGlkOiByLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogeSwgd2lkdGg6IHIud2lkdGgsIGhlaWdodDogci5oZWlnaHQgfSksIHQubGVuZ3RoID0gMCwgdC5wdXNoKHsgeDogMCwgd2lkdGg6IHIud2lkdGggKyBydCwgeTogeSArIHIuaGVpZ2h0IH0pLCBzID4gci53aWR0aCArIHJ0ICYmIHQucHVzaCh7CiAgICAgICAgICB4OiByLndpZHRoICsgcnQsCiAgICAgICAgICB3aWR0aDogcyAtIChyLndpZHRoICsgcnQpLAogICAgICAgICAgeTogMAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGYgPSB0W2RdLngsIGcgPSBuID09PSAwID8gMCA6IG4gKyB2dDsKICAgICAgaC5wdXNoKHsgaWQ6IHIuaWQsIGxvY2FsWDogZiwgbG9jYWxZOiBnLCB3aWR0aDogci53aWR0aCwgaGVpZ2h0OiByLmhlaWdodCB9KTsKICAgICAgY29uc3QgbSA9IHIud2lkdGggKyBydCwgRCA9IGcgKyByLmhlaWdodCwgTCA9IHsgeDogZiwgd2lkdGg6IG0sIHk6IEQgfSwgVCA9IFtdOwogICAgICBmb3IgKGNvbnN0IG8gb2YgdCkKICAgICAgICBvLnggKyBvLndpZHRoIDw9IGYgfHwgby54ID49IGYgKyBtID8gVC5wdXNoKG8pIDogKG8ueCA8IGYgJiYgVC5wdXNoKHsgeDogby54LCB3aWR0aDogZiAtIG8ueCwgeTogby55IH0pLCBvLnggKyBvLndpZHRoID4gZiArIG0gJiYgVC5wdXNoKHsKICAgICAgICAgIHg6IGYgKyBtLAogICAgICAgICAgd2lkdGg6IG8ueCArIG8ud2lkdGggLSAoZiArIG0pLAogICAgICAgICAgeTogby55CiAgICAgICAgfSkpOwogICAgICBULnB1c2goTCksIFQuc29ydCgobywgeSkgPT4gby54IC0geS54KSwgdC5sZW5ndGggPSAwLCB0LnB1c2goLi4uVCk7CiAgICB9CiAgICBjb25zdCB1ID0gTWF0aC5tYXgoLi4uaC5tYXAoKHIpID0+IHIubG9jYWxYICsgci53aWR0aCksIDApLCBjID0gTWF0aC5tYXgoLi4uaC5tYXAoKHIpID0+IHIubG9jYWxZICsgci5oZWlnaHQpLCAwKTsKICAgIHJldHVybiB7IHdpZHRoOiB1LCBoZWlnaHQ6IGMsIGJveGVzOiBoLCBzY29yZTogMCB9OwogIH0KfQpjbGFzcyBQdCB7CiAgc3RhdGljIGRlY291cGxlKGUsIHMpIHsKICAgIGNvbnN0IGkgPSBPYmplY3QudmFsdWVzKGUuZWRnZXMpLmZpbHRlcigKICAgICAgKHQpID0+IHMuaGFzKHQuc291cmNlSWQpICYmIHMuaGFzKHQudGFyZ2V0SWQpCiAgICApOwogICAgcmV0dXJuIFB0LmRlY291cGxlU3ViZ3JhcGgoQXJyYXkuZnJvbShzKSwgaSk7CiAgfQogIHN0YXRpYyBkZWNvdXBsZVN1YmdyYXBoKGUsIHMpIHsKICAgIGNvbnN0IGkgPSBuZXcgU2V0KGUpLCB0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbiBvZiBlKQogICAgICB0LnNldChuLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKTsKICAgIGZvciAoY29uc3QgbiBvZiBzKQogICAgICBuLnNvdXJjZUlkICE9PSBuLnRhcmdldElkICYmIGkuaGFzKG4uc291cmNlSWQpICYmIGkuaGFzKG4udGFyZ2V0SWQpICYmIHQuZ2V0KG4uc291cmNlSWQpLmFkZChuLnRhcmdldElkKTsKICAgIGNvbnN0IGggPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHIgPSAobikgPT4gewogICAgICBoLmFkZChuKSwgdS5hZGQobik7CiAgICAgIGNvbnN0IGQgPSBBcnJheS5mcm9tKHQuZ2V0KG4pIHx8IFtdKTsKICAgICAgZm9yIChjb25zdCBmIG9mIGQpCiAgICAgICAgaC5oYXMoZikgPyB1LmhhcyhmKSAmJiAodC5nZXQobikuZGVsZXRlKGYpLCB0LmdldChmKS5hZGQobiksIGMuYWRkKGAke259LT4ke2Z9YCkpIDogcihmKTsKICAgICAgdS5kZWxldGUobik7CiAgICB9OwogICAgZm9yIChjb25zdCBuIG9mIGUpCiAgICAgIGguaGFzKG4pIHx8IHIobik7CiAgICByZXR1cm4gewogICAgICBhZGpMaXN0OiB0LAogICAgICByZXZlcnNlZEVkZ2VzOiBjLAogICAgICBhbGxFbnRpdHlJZHM6IFsuLi5lXQogICAgfTsKICB9Cn0KY2xhc3MganQgewogIHN0YXRpYyBhc3NpZ25MYXllcnMoZSwgcywgaSA9ICJhc2FwIikgewogICAgdmFyIHU7CiAgICBjb25zdCB0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGlmIChpID09PSAiYWxhcCIpIHsKICAgICAgY29uc3QgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHIgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IGcgb2YgZSkKICAgICAgICBjLnNldChnLCAwKSwgci5zZXQoZywgW10pOwogICAgICBmb3IgKGNvbnN0IFtnLCBtXSBvZiBzLmVudHJpZXMoKSkgewogICAgICAgIGMuc2V0KGcsIG0uc2l6ZSk7CiAgICAgICAgZm9yIChjb25zdCBEIG9mIG0pCiAgICAgICAgICAodSA9IHIuZ2V0KEQpKSA9PSBudWxsIHx8IHUucHVzaChnKTsKICAgICAgfQogICAgICBjb25zdCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZCA9IGUuZmlsdGVyKChnKSA9PiAoYy5nZXQoZykgfHwgMCkgPT09IDApOwogICAgICBmb3IgKGNvbnN0IGcgb2YgZCkgbi5zZXQoZywgMCk7CiAgICAgIGZvciAoOyBkLmxlbmd0aCA+IDA7ICkgewogICAgICAgIGNvbnN0IGcgPSBkLnNoaWZ0KCksIG0gPSBuLmdldChnKSB8fCAwOwogICAgICAgIGZvciAoY29uc3QgRCBvZiByLmdldChnKSB8fCBbXSkgewogICAgICAgICAgbi5zZXQoRCwgTWF0aC5tYXgobi5nZXQoRCkgfHwgMCwgbSArIDEpKTsKICAgICAgICAgIGNvbnN0IEwgPSAoYy5nZXQoRCkgfHwgMSkgLSAxOwogICAgICAgICAgYy5zZXQoRCwgTCksIEwgPT09IDAgJiYgZC5wdXNoKEQpOwogICAgICAgIH0KICAgICAgfQogICAgICBsZXQgZiA9IDA7CiAgICAgIGZvciAoY29uc3QgZyBvZiBuLnZhbHVlcygpKSBmID0gTWF0aC5tYXgoZiwgZyk7CiAgICAgIGZvciAoY29uc3QgZyBvZiBlKSB7CiAgICAgICAgY29uc3QgbSA9IG4uZ2V0KGcpID8/IGY7CiAgICAgICAgdC5zZXQoZywgZiAtIG0pOwogICAgICB9CiAgICB9IGVsc2UgewogICAgICBjb25zdCBjID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBuIG9mIGUpIGMuc2V0KG4sIDApOwogICAgICBmb3IgKGNvbnN0IG4gb2Ygcy52YWx1ZXMoKSkKICAgICAgICBmb3IgKGNvbnN0IGQgb2YgbikKICAgICAgICAgIGMuc2V0KGQsIChjLmdldChkKSB8fCAwKSArIDEpOwogICAgICBjb25zdCByID0gW107CiAgICAgIGZvciAoY29uc3QgbiBvZiBlKQogICAgICAgIChjLmdldChuKSB8fCAwKSA9PT0gMCAmJiAodC5zZXQobiwgMCksIHIucHVzaChuKSk7CiAgICAgIGZvciAoOyByLmxlbmd0aCA+IDA7ICkgewogICAgICAgIGNvbnN0IG4gPSByLnNoaWZ0KCksIGQgPSB0LmdldChuKSB8fCAwOwogICAgICAgIGZvciAoY29uc3QgZiBvZiBzLmdldChuKSB8fCBbXSkgewogICAgICAgICAgdC5zZXQoZiwgTWF0aC5tYXgodC5nZXQoZikgPz8gMCwgZCArIDEpKTsKICAgICAgICAgIGNvbnN0IGcgPSAoYy5nZXQoZikgfHwgMSkgLSAxOwogICAgICAgICAgYy5zZXQoZiwgZyksIGcgPT09IDAgJiYgci5wdXNoKGYpOwogICAgICAgIH0KICAgICAgfQogICAgICBmb3IgKGNvbnN0IG4gb2YgZSkKICAgICAgICB0LmhhcyhuKSB8fCB0LnNldChuLCAwKTsKICAgIH0KICAgIGNvbnN0IGggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbYywgcl0gb2YgdC5lbnRyaWVzKCkpCiAgICAgIGguaGFzKHIpIHx8IGguc2V0KHIsIFtdKSwgaC5nZXQocikucHVzaChjKTsKICAgIHJldHVybiBoOwogIH0KfQpjb25zdCBHdCA9IDcwLCB0dCA9IDI4LCBUdCA9IDQ4LCBPdCA9IDYwLCBudCA9IDIyLCBhdCA9IDE4LCBmdCA9IDM4LCB3dCA9IDIxMCwgV3QgPSAzNiwgJHQgPSAyNjAsIEZ0ID0gMTYwLCBVdCA9IDE4MCwgcXQgPSA1NDsKY2xhc3MgS3QgewogIHN0YXRpYyBleGVjdXRlKGUsIHMsIGkgPSB7fSkgewogICAgY29uc3QgdCA9IHt9LCBoID0ge30sIHUgPSBpLmRpcmVjdGlvbiA/PyAiVEIiLCBjID0gdSA9PT0gIlRCIiB8fCB1ID09PSAiQlQiLCByID0gSnQoZSksIG4gPSBbXSwgZCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCk7CiAgICBmb3IgKGNvbnN0IG8gb2YgT2JqZWN0LmtleXMoZS5ub2RlcykpCiAgICAgIFJ0KG8sIGUpIHx8IChuLnB1c2gobyksIGQuYWRkKG8pKTsKICAgIGZvciAoY29uc3QgW28sIHldIG9mIE9iamVjdC5lbnRyaWVzKGUuY29udGFpbmVycykpIHsKICAgICAgaWYgKFJ0KG8sIGUpKSBjb250aW51ZTsKICAgICAgY29uc3QgbCA9IHIuZ2V0KG8pIHx8IFtdOwogICAgICAoeS5jb2xsYXBzZWQgfHwgbC5sZW5ndGggPT09IDApICYmIChuLnB1c2gobyksIGQuYWRkKG8pKTsKICAgIH0KICAgIGlmIChuLmxlbmd0aCA9PT0gMCkKICAgICAgcmV0dXJuIHsgbm9kZXM6IHQsIGNvbnRhaW5lcnM6IGggfTsKICAgIGNvbnN0IGYgPSAobykgPT4gewogICAgICB2YXIgbCwgeCwgcCwgYjsKICAgICAgY29uc3QgeSA9IGUuY29udGFpbmVyc1tvXTsKICAgICAgcmV0dXJuIHkgPyB5LmNvbGxhcHNlZCA/IHsgd2lkdGg6IHd0LCBoZWlnaHQ6IFd0IH0gOiB7CiAgICAgICAgd2lkdGg6ICgobCA9IHMuZ2V0KG8pKSA9PSBudWxsID8gdm9pZCAwIDogbC53aWR0aCkgfHwgJHQsCiAgICAgICAgaGVpZ2h0OiAoKHggPSBzLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IHguaGVpZ2h0KSB8fCBGdAogICAgICB9IDogewogICAgICAgIHdpZHRoOiAoKHAgPSBzLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IHAud2lkdGgpIHx8IFV0LAogICAgICAgIGhlaWdodDogKChiID0gcy5nZXQobykpID09IG51bGwgPyB2b2lkIDAgOiBiLmhlaWdodCkgfHwgcXQKICAgICAgfTsKICAgIH0sIGcgPSBbXSwgbSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCk7CiAgICBmb3IgKGNvbnN0IG8gb2YgT2JqZWN0LnZhbHVlcyhlLmVkZ2VzKSkgewogICAgICBjb25zdCB5ID0gQnQoby5zb3VyY2VJZCwgZCwgciwgZSksIGwgPSBCdChvLnRhcmdldElkLCBkLCByLCBlKTsKICAgICAgaWYgKHkgJiYgbCAmJiB5ICE9PSBsKSB7CiAgICAgICAgY29uc3QgeCA9IGAke3l9LT4ke2x9YDsKICAgICAgICBtLmhhcyh4KSB8fCAobS5hZGQoeCksIGcucHVzaCh7IHNvdXJjZUlkOiB5LCB0YXJnZXRJZDogbCB9KSk7CiAgICAgIH0KICAgIH0KICAgIGNvbnN0IEQgPSB6dChuLCBnLCBlKTsKICAgIGxldCBMID0gT3QsIFQgPSBPdDsKICAgIGZvciAoY29uc3QgbyBvZiBEKSB7CiAgICAgIGNvbnN0IHkgPSBuZXcgU2V0KG8pLCBsID0gZy5maWx0ZXIoCiAgICAgICAgKHApID0+IHkuaGFzKHAuc291cmNlSWQpICYmIHkuaGFzKHAudGFyZ2V0SWQpCiAgICAgICksIHggPSBWdCgKICAgICAgICBvLAogICAgICAgIGwsCiAgICAgICAgZSwKICAgICAgICByLAogICAgICAgIGYsCiAgICAgICAgaQogICAgICApOwogICAgICBmb3IgKGNvbnN0IHAgb2YgeC5ub2RlQm94ZXMpCiAgICAgICAgdFtwLmlkXSA9IHsKICAgICAgICAgIGlkOiBwLmlkLAogICAgICAgICAgeDogTCArIHAubG9jYWxYLAogICAgICAgICAgeTogVCArIHAubG9jYWxZLAogICAgICAgICAgd2lkdGg6IHAud2lkdGgsCiAgICAgICAgICBoZWlnaHQ6IHAuaGVpZ2h0CiAgICAgICAgfTsKICAgICAgZm9yIChjb25zdCBwIG9mIHguY29udGFpbmVyQm94ZXMpCiAgICAgICAgaFtwLmlkXSA9IHsKICAgICAgICAgIGlkOiBwLmlkLAogICAgICAgICAgeDogTCArIHAubG9jYWxYLAogICAgICAgICAgeTogVCArIHAubG9jYWxZLAogICAgICAgICAgd2lkdGg6IHAud2lkdGgsCiAgICAgICAgICBoZWlnaHQ6IHAuaGVpZ2h0CiAgICAgICAgfTsKICAgICAgYyA/IEwgKz0geC53aWR0aCArIFR0IDogVCArPSB4LmhlaWdodCArIFR0OwogICAgfQogICAgcmV0dXJuIHl0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgdCwgaCksIHsgbm9kZXM6IHQsIGNvbnRhaW5lcnM6IGggfTsKICB9Cn0KZnVuY3Rpb24gVnQoUywgZSwgcywgaSwgdCwgaCkgewogIGNvbnN0IHUgPSBoLmRpcmVjdGlvbiA/PyAiVEIiLCBjID0gdSA9PT0gIlRCIiB8fCB1ID09PSAiQlQiLCByID0gdSA9PT0gIkJUIiB8fCB1ID09PSAiUkwiLCB7IGFkakxpc3Q6IG4gfSA9IFB0LmRlY291cGxlU3ViZ3JhcGgoUywgZSksIGQgPSBqdC5hc3NpZ25MYXllcnMoCiAgICBTLAogICAgbiwKICAgIHIgPyAiYWxhcCIgOiAiYXNhcCIKICApLCBmID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IFthLCB3XSBvZiBkLmVudHJpZXMoKSkKICAgIGZvciAoY29uc3QgTSBvZiB3KSBmLnNldChNLCBhKTsKICBjb25zdCBnID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgbSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIEQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBMID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgVCA9IChhKSA9PiB7CiAgICBELmhhcyhhKSB8fCBELnNldChhLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKSwgTC5oYXMoYSkgfHwgTC5zZXQoYSwgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgfTsKICBmb3IgKGNvbnN0IGEgb2YgUykgVChhKTsKICBsZXQgbyA9IDA7CiAgZm9yIChjb25zdCBbYSwgd10gb2Ygbi5lbnRyaWVzKCkpIHsKICAgIGNvbnN0IE0gPSBmLmdldChhKTsKICAgIGZvciAoY29uc3QgSSBvZiB3KSB7CiAgICAgIGNvbnN0IEEgPSBmLmdldChJKTsKICAgICAgaWYgKEEgLSBNIDw9IDEpCiAgICAgICAgRC5nZXQoYSkuYWRkKEkpLCBMLmdldChJKS5hZGQoYSk7CiAgICAgIGVsc2UgewogICAgICAgIGNvbnN0IEIgPSBadChhLCBJLCBzLCBtKSwgWSA9IEIubGVuZ3RoID4gMCA/IEJbQi5sZW5ndGggLSAxXSA6IG51bGw7CiAgICAgICAgbGV0IGsgPSBhOwogICAgICAgIGNvbnN0IEcgPSBvKys7CiAgICAgICAgZm9yIChsZXQgRSA9IE0gKyAxOyBFIDwgQTsgRSsrKSB7CiAgICAgICAgICBjb25zdCB2ID0gYF9fZHVtbXlfJHtHfV8ke0V9YDsKICAgICAgICAgIGcuYWRkKHYpLCBtLnNldCh2LCBZKSwgVCh2KSwgZC5oYXMoRSkgfHwgZC5zZXQoRSwgW10pLCBkLmdldChFKS5wdXNoKHYpLCBmLnNldCh2LCBFKSwgRC5nZXQoaykuYWRkKHYpLCBMLmdldCh2KS5hZGQoayksIGsgPSB2OwogICAgICAgIH0KICAgICAgICBELmdldChrKS5hZGQoSSksIEwuZ2V0KEkpLmFkZChrKTsKICAgICAgfQogICAgfQogIH0KICBjb25zdCB5ID0gQXJyYXkuZnJvbShkLmtleXMoKSkuc29ydCgoYSwgdykgPT4gYSAtIHcpLCBsID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IGEgb2YgeSkgewogICAgY29uc3QgdyA9IGQuZ2V0KGEpIHx8IFtdLCBNID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIHcuZm9yRWFjaCgoSSwgQSkgPT4gTS5zZXQoSSwgQSkpLCBsLnNldCgKICAgICAgYSwKICAgICAgSXQodywgTSwgcywgbSkKICAgICk7CiAgfQogIGZvciAobGV0IGEgPSAwOyBhIDwgNDsgYSsrKSB7CiAgICBmb3IgKGxldCB3ID0gMTsgdyA8IHkubGVuZ3RoOyB3KyspIHsKICAgICAgY29uc3QgTSA9IHlbdyAtIDFdLCBJID0geVt3XSwgQSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGwuZ2V0KE0pLmZvckVhY2goKGssIEcpID0+IEEuc2V0KGssIEcpKTsKICAgICAgY29uc3QgQiA9IGwuZ2V0KEkpLCBZID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgQi5mb3JFYWNoKChrLCBHKSA9PiB7CiAgICAgICAgY29uc3QgRSA9IEFycmF5LmZyb20oTC5nZXQoaykgfHwgW10pLmZpbHRlcigodikgPT4gQS5oYXModikpOwogICAgICAgIFkuc2V0KAogICAgICAgICAgaywKICAgICAgICAgIEUubGVuZ3RoID09PSAwID8gRyA6IEUucmVkdWNlKCh2LCBLKSA9PiB2ICsgQS5nZXQoSyksIDApIC8gRS5sZW5ndGgKICAgICAgICApOwogICAgICB9KSwgbC5zZXQoCiAgICAgICAgSSwKICAgICAgICBJdChCLCBZLCBzLCBtKQogICAgICApOwogICAgfQogICAgZm9yIChsZXQgdyA9IHkubGVuZ3RoIC0gMjsgdyA+PSAwOyB3LS0pIHsKICAgICAgY29uc3QgTSA9IHlbdyArIDFdLCBJID0geVt3XSwgQSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGwuZ2V0KE0pLmZvckVhY2goKGssIEcpID0+IEEuc2V0KGssIEcpKTsKICAgICAgY29uc3QgQiA9IGwuZ2V0KEkpLCBZID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgQi5mb3JFYWNoKChrLCBHKSA9PiB7CiAgICAgICAgY29uc3QgRSA9IEFycmF5LmZyb20oRC5nZXQoaykgfHwgW10pLmZpbHRlcigodikgPT4gQS5oYXModikpOwogICAgICAgIFkuc2V0KAogICAgICAgICAgaywKICAgICAgICAgIEUubGVuZ3RoID09PSAwID8gRyA6IEUucmVkdWNlKCh2LCBLKSA9PiB2ICsgQS5nZXQoSyksIDApIC8gRS5sZW5ndGgKICAgICAgICApOwogICAgICB9KSwgbC5zZXQoCiAgICAgICAgSSwKICAgICAgICBJdChCLCBZLCBzLCBtKQogICAgICApOwogICAgfQogIH0KICBjb25zdCB4ID0geS5tYXAoKGEpID0+IGwuZ2V0KGEpKSwgcCA9IE1hdGgubWF4KDAsIChoLmNoYW5uZWxTcGFjaW5nID8/IHR0KSAtIHR0KSwgYiA9IChhKSA9PiB7CiAgICBpZiAoZy5oYXMoYSkpIHJldHVybiBwOwogICAgY29uc3QgdyA9IHQoYSk7CiAgICByZXR1cm4gYyA/IHcud2lkdGggOiB3LmhlaWdodDsKICB9LCBYID0gYyA/IG50IDogZnQgKyBhdCwgTyA9IChhLCB3KSA9PiB7CiAgICBjb25zdCBNID0gUShhLCBzLCBtKSwgSSA9IFEodywgcywgbSk7CiAgICBsZXQgQSA9IDA7CiAgICBmb3IgKDsgQSA8IE0ubGVuZ3RoICYmIEEgPCBJLmxlbmd0aCAmJiBNW0FdID09PSBJW0FdOyApCiAgICAgIEErKzsKICAgIGNvbnN0IEIgPSBNLmxlbmd0aCAtIEEgKyAoSS5sZW5ndGggLSBBKTsKICAgIHJldHVybiB0dCArIEIgKiBYOwogIH0sIF8gPSB5dC5hc3NpZ25CcmFuZGVzS29wZih7CiAgICBsYXllcnM6IHgsCiAgICBhZGpMaXN0OiBELAogICAgaW5BZGpMaXN0OiBMLAogICAgZHVtbXlJZHM6IGcsCiAgICBnZXRCcmVhZHRoOiBiLAogICAgc2Vjb25kYXJ5R2FwOiB0dCwKICAgIGdldEdhcDogTwogIH0pLCBXID0gKHIgPyBbLi4ueV0ucmV2ZXJzZSgpIDogeSkuZmlsdGVyKAogICAgKGEpID0+IChsLmdldChhKSB8fCBbXSkuc29tZSgodykgPT4gIWcuaGFzKHcpKQogICksIGogPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBxID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGxldCBhID0gMDsgYSA8IFcubGVuZ3RoOyBhKyspIHsKICAgIGNvbnN0IHcgPSBXW2FdOwogICAgZm9yIChjb25zdCBNIG9mIGwuZ2V0KHcpIHx8IFtdKQogICAgICBpZiAoIWcuaGFzKE0pKQogICAgICAgIGZvciAoY29uc3QgSSBvZiBRKE0sIHMsIG0pKSB7CiAgICAgICAgICBjb25zdCBBID0gai5nZXQoSSk7CiAgICAgICAgICBBID8gKEEubWluUElkeCA9IE1hdGgubWluKEEubWluUElkeCwgYSksIEEubWF4UElkeCA9IE1hdGgubWF4KEEubWF4UElkeCwgYSkpIDogai5zZXQoSSwgeyBtaW5QSWR4OiBhLCBtYXhQSWR4OiBhIH0pLCBxLmhhcyhJKSB8fCBxLnNldChJLCBbXSksIHEuZ2V0KEkpLnB1c2goTSk7CiAgICAgICAgfQogIH0KICBjb25zdCBGID0gVy5tYXAoCiAgICAoYSkgPT4gKGwuZ2V0KGEpIHx8IFtdKS5maWx0ZXIoKHcpID0+ICFnLmhhcyh3KSkKICApLCBKID0gUXQocyksIGx0ID0gQXJyYXkuZnJvbShqLmtleXMoKSkuc29ydCgKICAgIChhLCB3KSA9PiAoSi5nZXQodykgfHwgMCkgLSAoSi5nZXQoYSkgfHwgMCkKICApLCBodCA9IGMgPyBudCA6IGZ0ICsgYXQsIGd0ID0gYyA/IG50IDogYXQsIHV0ID0gYyA/IHd0IDogMCwgWiA9IChhKSA9PiB7CiAgICBsZXQgdyA9IDEgLyAwLCBNID0gLTEgLyAwOwogICAgZm9yIChjb25zdCBCIG9mIGkuZ2V0KGEpIHx8IFtdKQogICAgICBpZiAoai5oYXMoQikpIHsKICAgICAgICBjb25zdCBZID0gWihCKTsKICAgICAgICB3ID0gTWF0aC5taW4odywgWS5sZWZ0KSwgTSA9IE1hdGgubWF4KE0sIFkucmlnaHQpOwogICAgICB9IGVsc2UgaWYgKF8uaGFzKEIpKSB7CiAgICAgICAgY29uc3QgWSA9IF8uZ2V0KEIpOwogICAgICAgIHcgPSBNYXRoLm1pbih3LCBZKSwgTSA9IE1hdGgubWF4KE0sIFkgKyBiKEIpKTsKICAgICAgfQogICAgY29uc3QgSSA9IHcgLSBodCwgQSA9IE1hdGgubWF4KE0gKyBndCwgSSArIHV0KTsKICAgIHJldHVybiB7IGxlZnQ6IEksIHJpZ2h0OiBBIH07CiAgfSwgZHQgPSAoYSwgdykgPT4gewogICAgY29uc3QgTSA9IFEoYSwgcywgbSk7CiAgICBsZXQgSSA9IDA7CiAgICBmb3IgKDsgSSA8IE0ubGVuZ3RoICYmIEkgPCB3Lmxlbmd0aCAmJiBNW0ldID09PSB3W0ldOyApCiAgICAgIEkrKzsKICAgIHJldHVybiBJIDwgTS5sZW5ndGggPyBNW0ldIDogbnVsbDsKICB9LCBQID0gKGEsIHcpID0+IHsKICAgIGNvbnN0IE0gPSBkdChhLCB3KTsKICAgIGlmIChNICYmIGouaGFzKE0pKQogICAgICByZXR1cm4gWihNKTsKICAgIGNvbnN0IEkgPSBfLmdldChhKSA/PyAwOwogICAgcmV0dXJuIHsgbGVmdDogSSwgcmlnaHQ6IEkgKyBiKGEpIH07CiAgfSwgQyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChsZXQgYSA9IDA7IGEgPCAzOyBhKyspCiAgICBmb3IgKGNvbnN0IHcgb2YgbHQpIHsKICAgICAgY29uc3QgTSA9IGouZ2V0KHcpLCBJID0gcS5nZXQodyksIEEgPSBuZXcgU2V0KEkpLCBCID0gWy4uLlEodywgcywgQyksIHddOwogICAgICBsZXQgWSA9IDAsIGsgPSBaKHcpOwogICAgICBmb3IgKGxldCBFID0gTS5taW5QSWR4OyBFIDw9IE0ubWF4UElkeDsgRSsrKSB7CiAgICAgICAgY29uc3QgdiA9IEZbRV0sIEsgPSB2LmZpbmRJbmRleCgoJCkgPT4gQS5oYXMoJCkpOwogICAgICAgIGlmICghKEsgPD0gMCkpCiAgICAgICAgICBmb3IgKGxldCAkID0gMDsgJCA8IEs7ICQrKykgewogICAgICAgICAgICBjb25zdCBIID0gdlskXSwgc3QgPSBQKEgsIEIpOwogICAgICAgICAgICBZID0gTWF0aC5tYXgoWSwgc3QucmlnaHQgKyB0dCAtIGsubGVmdCk7CiAgICAgICAgICB9CiAgICAgIH0KICAgICAgaWYgKFkgPiAwKSB7CiAgICAgICAgZm9yIChjb25zdCBFIG9mIEkpCiAgICAgICAgICBfLnNldChFLCAoXy5nZXQoRSkgPz8gMCkgKyBZKTsKICAgICAgICBrID0gWih3KTsKICAgICAgfQogICAgICBjb25zdCBHID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgICAgZm9yIChsZXQgRSA9IE0ubWluUElkeDsgRSA8PSBNLm1heFBJZHg7IEUrKykgewogICAgICAgIGNvbnN0IHYgPSBGW0VdOwogICAgICAgIGxldCBLID0gLTE7CiAgICAgICAgZm9yIChsZXQgSCA9IHYubGVuZ3RoIC0gMTsgSCA+PSAwOyBILS0pCiAgICAgICAgICBpZiAoQS5oYXModltIXSkpIHsKICAgICAgICAgICAgSyA9IEg7CiAgICAgICAgICAgIGJyZWFrOwogICAgICAgICAgfQogICAgICAgIGlmIChLID09PSAtMSB8fCBLID09PSB2Lmxlbmd0aCAtIDEpIGNvbnRpbnVlOwogICAgICAgIGxldCAkID0gay5yaWdodCArIHR0OwogICAgICAgIGZvciAobGV0IEggPSBLICsgMTsgSCA8IHYubGVuZ3RoOyBIKyspIHsKICAgICAgICAgIGNvbnN0IHN0ID0gdltIXSwgY3QgPSBkdChzdCwgQik7CiAgICAgICAgICBpZiAoY3QgJiYgai5oYXMoY3QpKSB7CiAgICAgICAgICAgIGlmICghRy5oYXMoY3QpKSB7CiAgICAgICAgICAgICAgRy5hZGQoY3QpOwogICAgICAgICAgICAgIGNvbnN0IFN0ID0gWihjdCk7CiAgICAgICAgICAgICAgaWYgKFN0LmxlZnQgPCAkKSB7CiAgICAgICAgICAgICAgICBjb25zdCBOdCA9ICQgLSBTdC5sZWZ0OwogICAgICAgICAgICAgICAgZm9yIChjb25zdCBDdCBvZiBxLmdldChjdCkgfHwgW10pCiAgICAgICAgICAgICAgICAgIF8uc2V0KEN0LCAoXy5nZXQoQ3QpID8/IDApICsgTnQpOwogICAgICAgICAgICAgIH0KICAgICAgICAgICAgfQogICAgICAgICAgICBjb25zdCBtdCA9IFooY3QpOwogICAgICAgICAgICAkID0gTWF0aC5tYXgoJCwgbXQucmlnaHQgKyB0dCk7CiAgICAgICAgICB9IGVsc2UgewogICAgICAgICAgICBjb25zdCBtdCA9IF8uZ2V0KHN0KSA/PyAwOwogICAgICAgICAgICBtdCA8ICQgPyAoXy5zZXQoc3QsICQpLCAkICs9IGIoc3QpICsgdHQpIDogJCA9IG10ICsgYihzdCkgKyB0dDsKICAgICAgICAgIH0KICAgICAgICB9CiAgICAgIH0KICAgIH0KICBjb25zdCBOID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgUiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgbGV0IFYgPSAwOwogIGZvciAobGV0IGEgPSAwOyBhIDwgVy5sZW5ndGg7IGErKykgewogICAgY29uc3QgdyA9IEZbYV07CiAgICBsZXQgTSA9IDAsIEkgPSAwLCBBID0gITE7CiAgICBmb3IgKGNvbnN0IEcgb2YgdykgewogICAgICBjb25zdCBFID0gUShHLCBzLCBtKTsKICAgICAgbGV0IHYgPSAwLCBLID0gMDsKICAgICAgZm9yIChjb25zdCAkIG9mIEUpIHsKICAgICAgICBjb25zdCBIID0gai5nZXQoJCk7CiAgICAgICAgKEggPT0gbnVsbCA/IHZvaWQgMCA6IEgubWluUElkeCkgPT09IGEgJiYgdisrLCAoSCA9PSBudWxsID8gdm9pZCAwIDogSC5tYXhQSWR4KSA9PT0gYSAmJiBLKyssICFjICYmIChIID09IG51bGwgPyB2b2lkIDAgOiBILm1pblBJZHgpID09PSBhICYmIChIID09IG51bGwgPyB2b2lkIDAgOiBILm1heFBJZHgpID09PSBhICYmIChBID0gITApOwogICAgICB9CiAgICAgIE0gPSBNYXRoLm1heChNLCB2KSwgSSA9IE1hdGgubWF4KEksIEspOwogICAgfQogICAgY29uc3QgQiA9IGMgPyBNICogKGZ0ICsgYXQpIDogTSAqIG50LCBZID0gYyA/IEkgKiBhdCA6IEkgKiBudDsKICAgIFYgKz0gQjsKICAgIGxldCBrID0gQSA/IE1hdGgubWF4KDAsIHd0IC0gbnQgKiAyKSA6IDA7CiAgICBmb3IgKGNvbnN0IEcgb2YgdykgewogICAgICBjb25zdCBFID0gdChHKSwgdiA9IGMgPyBFLmhlaWdodCA6IEUud2lkdGgsIEsgPSBfLmdldChHKSA/PyAwLCAkID0gewogICAgICAgIGlkOiBHLAogICAgICAgIGxvY2FsWDogYyA/IEsgOiBWLAogICAgICAgIGxvY2FsWTogYyA/IFYgOiBLLAogICAgICAgIHdpZHRoOiBFLndpZHRoLAogICAgICAgIGhlaWdodDogRS5oZWlnaHQKICAgICAgfTsKICAgICAgcy5jb250YWluZXJzW0ddID8gUi5zZXQoRywgJCkgOiBOLnNldChHLCAkKSwgayA9IE1hdGgubWF4KGssIHYpOwogICAgfQogICAgViArPSBrICsgWSArIEd0OwogIH0KICBmb3IgKGNvbnN0IGEgb2YgbHQpIHsKICAgIGNvbnN0IHcgPSBpLmdldChhKSB8fCBbXTsKICAgIGlmICh3Lmxlbmd0aCA9PT0gMCkgY29udGludWU7CiAgICBsZXQgTSA9IDEgLyAwLCBJID0gMSAvIDAsIEEgPSAtMSAvIDAsIEIgPSAtMSAvIDA7CiAgICBmb3IgKGNvbnN0IFkgb2YgdykgewogICAgICBjb25zdCBrID0gTi5nZXQoWSkgfHwgUi5nZXQoWSk7CiAgICAgIGsgJiYgKE0gPSBNYXRoLm1pbihNLCBrLmxvY2FsWCksIEkgPSBNYXRoLm1pbihJLCBrLmxvY2FsWSksIEEgPSBNYXRoLm1heChBLCBrLmxvY2FsWCArIGsud2lkdGgpLCBCID0gTWF0aC5tYXgoQiwgay5sb2NhbFkgKyBrLmhlaWdodCkpOwogICAgfQogICAgTnVtYmVyLmlzRmluaXRlKE0pICYmIFIuc2V0KGEsIHsKICAgICAgaWQ6IGEsCiAgICAgIGxvY2FsWDogTSAtIG50LAogICAgICBsb2NhbFk6IEkgLSBmdCAtIGF0LAogICAgICB3aWR0aDogTWF0aC5tYXgoQSAtIE0gKyBudCAqIDIsIHd0KSwKICAgICAgaGVpZ2h0OiBCIC0gSSArIGZ0ICsgYXQgKiAyCiAgICB9KTsKICB9CiAgY29uc3QgeiA9IFsuLi5OLnZhbHVlcygpLCAuLi5SLnZhbHVlcygpXSwgZXQgPSBNYXRoLm1pbiguLi56Lm1hcCgoYSkgPT4gYS5sb2NhbFgpLCAwKSwgaXQgPSBNYXRoLm1pbiguLi56Lm1hcCgoYSkgPT4gYS5sb2NhbFkpLCAwKTsKICBmb3IgKGNvbnN0IGEgb2YgeikKICAgIGEubG9jYWxYIC09IGV0LCBhLmxvY2FsWSAtPSBpdDsKICBjb25zdCBwdCA9IE1hdGgubWF4KC4uLnoubWFwKChhKSA9PiBhLmxvY2FsWCArIGEud2lkdGgpLCAwKSwgb3QgPSBNYXRoLm1heCguLi56Lm1hcCgoYSkgPT4gYS5sb2NhbFkgKyBhLmhlaWdodCksIDApOwogIHJldHVybiB7CiAgICB3aWR0aDogcHQsCiAgICBoZWlnaHQ6IG90LAogICAgbm9kZUJveGVzOiBBcnJheS5mcm9tKE4udmFsdWVzKCkpLAogICAgY29udGFpbmVyQm94ZXM6IEFycmF5LmZyb20oUi52YWx1ZXMoKSkKICB9Owp9CmZ1bmN0aW9uIEl0KFMsIGUsIHMsIGkpIHsKICBjb25zdCB0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgaCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHUgPSAocikgPT4gewogICAgdmFyIGQ7CiAgICBpZiAoaC5oYXMocikpIHJldHVybjsKICAgIGguYWRkKHIpOwogICAgY29uc3QgbiA9ICgoZCA9IHMuY29udGFpbmVyc1tyXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGQucGFyZW50SWQpID8/IG51bGw7CiAgICB0LmhhcyhuKSB8fCB0LnNldChuLCBbXSksIHQuZ2V0KG4pLnB1c2goeyBrZXk6IHIsIHNjb3JlOiAwIH0pOwogIH07CiAgZm9yIChjb25zdCByIG9mIFMpIHsKICAgIGNvbnN0IG4gPSBRKHIsIHMsIGkpOwogICAgZm9yIChjb25zdCBmIG9mIG4pIHUoZik7CiAgICBjb25zdCBkID0gbi5sZW5ndGggPiAwID8gbltuLmxlbmd0aCAtIDFdIDogbnVsbDsKICAgIHQuaGFzKGQpIHx8IHQuc2V0KGQsIFtdKSwgdC5nZXQoZCkucHVzaCh7CiAgICAgIGtleTogciwKICAgICAgbGVhZklkOiByLAogICAgICBzY29yZTogZS5nZXQocikgPz8gMAogICAgfSk7CiAgfQogIGNvbnN0IGMgPSAocikgPT4gewogICAgY29uc3QgZCA9ICh0LmdldChyKSB8fCBbXSkubWFwKChtKSA9PiBtLmxlYWZJZCA/IHsgaWRzOiBbbS5sZWFmSWRdLCBhdmdTY29yZTogbS5zY29yZSB9IDogYyhtLmtleSkpOwogICAgZC5zb3J0KChtLCBEKSA9PiBtLmF2Z1Njb3JlIC0gRC5hdmdTY29yZSk7CiAgICBjb25zdCBmID0gZC5mbGF0TWFwKChtKSA9PiBtLmlkcyksIGcgPSBkLmxlbmd0aCA+IDAgPyBkLnJlZHVjZSgobSwgRCkgPT4gbSArIEQuYXZnU2NvcmUsIDApIC8gZC5sZW5ndGggOiAwOwogICAgcmV0dXJuIHsgaWRzOiBmLCBhdmdTY29yZTogZyB9OwogIH07CiAgcmV0dXJuIGMobnVsbCkuaWRzOwp9CmZ1bmN0aW9uIHp0KFMsIGUsIHMpIHsKICBjb25zdCBpID0gbmV3IFNldChTKSwgdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChjb25zdCBuIG9mIFMpIHQuc2V0KG4sIFtdKTsKICBmb3IgKGNvbnN0IG4gb2YgZSkKICAgICFpLmhhcyhuLnNvdXJjZUlkKSB8fCAhaS5oYXMobi50YXJnZXRJZCkgfHwgKHQuZ2V0KG4uc291cmNlSWQpLnB1c2gobi50YXJnZXRJZCksIHQuZ2V0KG4udGFyZ2V0SWQpLnB1c2gobi5zb3VyY2VJZCkpOwogIGNvbnN0IGggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IG4gb2YgUykgewogICAgY29uc3QgZCA9IFEobiwgcywgaCk7CiAgICBpZiAoZC5sZW5ndGggPiAwKSB7CiAgICAgIGNvbnN0IGYgPSBkWzBdOwogICAgICB1LmhhcyhmKSB8fCB1LnNldChmLCBbXSksIHUuZ2V0KGYpLnB1c2gobik7CiAgICB9CiAgfQogIGZvciAoY29uc3QgbiBvZiB1LnZhbHVlcygpKQogICAgZm9yIChsZXQgZCA9IDE7IGQgPCBuLmxlbmd0aDsgZCsrKQogICAgICB0LmdldChuWzBdKS5wdXNoKG5bZF0pLCB0LmdldChuW2RdKS5wdXNoKG5bMF0pOwogIGNvbnN0IGMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCByID0gW107CiAgZm9yIChjb25zdCBuIG9mIFMpIHsKICAgIGlmIChjLmhhcyhuKSkgY29udGludWU7CiAgICBjb25zdCBkID0gW10sIGYgPSBbbl07CiAgICBmb3IgKGMuYWRkKG4pOyBmLmxlbmd0aCA+IDA7ICkgewogICAgICBjb25zdCBnID0gZi5zaGlmdCgpOwogICAgICBkLnB1c2goZyk7CiAgICAgIGZvciAoY29uc3QgbSBvZiB0LmdldChnKSB8fCBbXSkKICAgICAgICBjLmhhcyhtKSB8fCAoYy5hZGQobSksIGYucHVzaChtKSk7CiAgICB9CiAgICByLnB1c2goZCk7CiAgfQogIHJldHVybiByOwp9CmZ1bmN0aW9uIEJ0KFMsIGUsIHMsIGkpIHsKICB2YXIgaCwgdTsKICBsZXQgdCA9IFM7CiAgZm9yICg7IHQ7ICkgewogICAgaWYgKGUuaGFzKHQpKSByZXR1cm4gdDsKICAgIHQgPSAoKGggPSBpLm5vZGVzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogaC5wYXJlbnRJZCkgPz8gKCh1ID0gaS5jb250YWluZXJzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogdS5wYXJlbnRJZCkgPz8gbnVsbDsKICB9CiAgaWYgKGkuY29udGFpbmVyc1tTXSkgewogICAgY29uc3QgYyA9IFsuLi5zLmdldChTKSB8fCBbXV07CiAgICBmb3IgKDsgYy5sZW5ndGggPiAwOyApIHsKICAgICAgY29uc3QgciA9IGMuc2hpZnQoKTsKICAgICAgaWYgKGUuaGFzKHIpKSByZXR1cm4gcjsKICAgICAgY29uc3QgbiA9IHMuZ2V0KHIpOwogICAgICBuICYmIGMucHVzaCguLi5uKTsKICAgIH0KICB9CiAgcmV0dXJuIG51bGw7Cn0KZnVuY3Rpb24gUnQoUywgZSkgewogIHZhciBpLCB0LCBoLCB1OwogIGxldCBzID0gKChpID0gZS5ub2Rlc1tTXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGkucGFyZW50SWQpID8/ICgodCA9IGUuY29udGFpbmVyc1tTXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHQucGFyZW50SWQpID8/IG51bGw7CiAgZm9yICg7IHM7ICkgewogICAgaWYgKChoID0gZS5jb250YWluZXJzW3NdKSAhPSBudWxsICYmIGguY29sbGFwc2VkKSByZXR1cm4gITA7CiAgICBzID0gKCh1ID0gZS5jb250YWluZXJzW3NdKSA9PSBudWxsID8gdm9pZCAwIDogdS5wYXJlbnRJZCkgPz8gbnVsbDsKICB9CiAgcmV0dXJuICExOwp9CmZ1bmN0aW9uIEp0KFMpIHsKICBjb25zdCBlID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgcyA9IChpLCB0KSA9PiB7CiAgICBlLmhhcyhpKSB8fCBlLnNldChpLCBbXSksIGUuZ2V0KGkpLnB1c2godCk7CiAgfTsKICBmb3IgKGNvbnN0IFtpLCB0XSBvZiBPYmplY3QuZW50cmllcyhTLm5vZGVzKSkgcyh0LnBhcmVudElkID8/IG51bGwsIGkpOwogIGZvciAoY29uc3QgW2ksIHRdIG9mIE9iamVjdC5lbnRyaWVzKFMuY29udGFpbmVycykpIHModC5wYXJlbnRJZCA/PyBudWxsLCBpKTsKICByZXR1cm4gZTsKfQpmdW5jdGlvbiBRdChTKSB7CiAgY29uc3QgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHMgPSAoaSkgPT4gewogICAgdmFyIHU7CiAgICBpZiAoZS5oYXMoaSkpIHJldHVybiBlLmdldChpKTsKICAgIGNvbnN0IHQgPSAodSA9IFMuY29udGFpbmVyc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQ7CiAgICBpZiAoIXQgfHwgIVMuY29udGFpbmVyc1t0XSkKICAgICAgcmV0dXJuIGUuc2V0KGksIDApLCAwOwogICAgY29uc3QgaCA9IDEgKyBzKHQpOwogICAgcmV0dXJuIGUuc2V0KGksIGgpLCBoOwogIH07CiAgZm9yIChjb25zdCBpIG9mIE9iamVjdC5rZXlzKFMuY29udGFpbmVycykpCiAgICBzKGkpOwogIHJldHVybiBlOwp9CmZ1bmN0aW9uIFEoUywgZSwgcykgewogIHZhciBoLCB1LCBjOwogIGNvbnN0IGkgPSBbXTsKICBsZXQgdCA9IHMuaGFzKFMpID8gcy5nZXQoUykgOiAoKGggPSBlLm5vZGVzW1NdKSA9PSBudWxsID8gdm9pZCAwIDogaC5wYXJlbnRJZCkgPz8gKCh1ID0gZS5jb250YWluZXJzW1NdKSA9PSBudWxsID8gdm9pZCAwIDogdS5wYXJlbnRJZCkgPz8gbnVsbDsKICBmb3IgKDsgdDsgKQogICAgaS5wdXNoKHQpLCB0ID0gKChjID0gZS5jb250YWluZXJzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogYy5wYXJlbnRJZCkgPz8gbnVsbDsKICByZXR1cm4gaS5yZXZlcnNlKCk7Cn0KZnVuY3Rpb24gWnQoUywgZSwgcywgaSkgewogIGNvbnN0IHQgPSBRKFMsIHMsIGkpLCBoID0gUShlLCBzLCBpKSwgdSA9IFtdOwogIGZvciAobGV0IGMgPSAwOyBjIDwgTWF0aC5taW4odC5sZW5ndGgsIGgubGVuZ3RoKSAmJiB0W2NdID09PSBoW2NdOyBjKyspCiAgICB1LnB1c2godFtjXSk7CiAgcmV0dXJuIHU7Cn0KZnVuY3Rpb24gX3QoUywgZSwgcykgewogIHZhciBoLCB1OwogIGxldCBpID0gUywgdCA9IG51bGw7CiAgZm9yICg7IGk7ICkKICAgIHMuaGFzKGkpICYmICh0ID0gaSksIGkgPSAoKGggPSBlLm5vZGVzW2ldKSA9PSBudWxsID8gdm9pZCAwIDogaC5wYXJlbnRJZCkgPz8gKCh1ID0gZS5jb250YWluZXJzW2ldKSA9PSBudWxsID8gdm9pZCAwIDogdS5wYXJlbnRJZCkgPz8gdm9pZCAwOwogIHJldHVybiB0ID8/IFM7Cn0KY2xhc3MgdGUgewogIGFzeW5jIGV4ZWN1dGUoZSwgcywgaSkgewogICAgY29uc3QgdCA9IE9iamVjdC52YWx1ZXMoZS5jb250YWluZXJzKSwgaCA9IG5ldyBTZXQoCiAgICAgIHQuZmlsdGVyKChkKSA9PiAhIWQuY29sbGFwc2VkKS5tYXAoKGQpID0+IGQuaWQpCiAgICApLCB1ID0ge307CiAgICBmb3IgKGNvbnN0IFtkLCBmXSBvZiBPYmplY3QuZW50cmllcyhlLmVkZ2VzKSkgewogICAgICBjb25zdCBnID0gX3QoZi5zb3VyY2VJZCwgZSwgaCksIG0gPSBfdChmLnRhcmdldElkLCBlLCBoKTsKICAgICAgZyAhPT0gbSAmJiAodVtkXSA9IHsKICAgICAgICAuLi5mLAogICAgICAgIHNvdXJjZUlkOiBnLAogICAgICAgIHRhcmdldElkOiBtCiAgICAgIH0pOwogICAgfQogICAgY29uc3QgYyA9IHsKICAgICAgLi4uZSwKICAgICAgZWRnZXM6IHUKICAgIH0sIHIgPSBPYmplY3Qua2V5cyhlLmNvbnRhaW5lcnMpLmxlbmd0aDsKICAgIHJldHVybiAoaSAhPSBudWxsICYmIGkubW9kZSAmJiBpLm1vZGUgIT09ICJhdXRvIiA/IGkubW9kZSA6IHIgPiAwID8gImNvbmN1cnJlbnQiIDogImZsb3ciKSA9PT0gImNvbmN1cnJlbnQiID8gTXQuZXhlY3V0ZSgKICAgICAgYywKICAgICAgbmV3IFh0KChpID09IG51bGwgPyB2b2lkIDAgOiBpLmFzcGVjdFJhdGlvKSA/PyAxLjU1KSwKICAgICAgcwogICAgKSA6IEt0LmV4ZWN1dGUoYywgcywgaSk7CiAgfQp9CmNvbnN0IGVlID0gbmV3IHRlKCk7CnNlbGYub25tZXNzYWdlID0gYXN5bmMgKFMpID0+IHsKICBjb25zdCB7IGlkOiBlLCBncmFwaDogcywgbWVhc3VyZW1lbnRzOiBpLCBvcHRpb25zOiB0IH0gPSBTLmRhdGE7CiAgdHJ5IHsKICAgIGNvbnN0IGggPSBuZXcgTWFwKGkpLCB1ID0gYXdhaXQgZWUuZXhlY3V0ZShzLCBoLCB0KTsKICAgIHNlbGYucG9zdE1lc3NhZ2UoeyBpZDogZSwgc3VjY2VzczogITAsIGxheW91dDogdSB9KTsKICB9IGNhdGNoIChoKSB7CiAgICBzZWxmLnBvc3RNZXNzYWdlKHsgaWQ6IGUsIHN1Y2Nlc3M6ICExLCBlcnJvcjogaC5tZXNzYWdlIH0pOwogIH0KfTsK", pg = (e) => Uint8Array.from(atob(e), (t) => t.charCodeAt(0)), Xe = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", pg(Qe)], { type: "text/javascript;charset=utf-8" });
function Gg(e) {
  let t;
  try {
    if (t = Xe && (self.URL || self.webkitURL).createObjectURL(Xe), !t) throw "";
    const n = new Worker(t, {
      type: "module",
      name: e == null ? void 0 : e.name
    });
    return n.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(t);
    }), n;
  } catch {
    return new Worker(
      "data:text/javascript;base64," + Qe,
      {
        type: "module",
        name: e == null ? void 0 : e.name
      }
    );
  }
}
class Zg {
  constructor() {
    $t(this, "worker", null);
    $t(this, "pendingRequests", /* @__PURE__ */ new Map());
    $t(this, "fallbackEngine", new Kg());
    if (typeof Worker < "u")
      try {
        this.worker = new Gg(), this.worker.onmessage = (t) => {
          const { id: n, success: c, layout: g, error: f } = t.data, u = this.pendingRequests.get(n);
          u && (this.pendingRequests.delete(n), c ? u.resolve(g) : u.reject(new Error(f)));
        }, this.worker.onerror = (t) => {
          console.warn("[SysFlow Worker] Error in worker, falling back to sync engine:", t);
        };
      } catch (t) {
        console.warn("[SysFlow Worker] Failed to instantiate worker. Falling back to sync engine:", t), this.worker = null;
      }
  }
  execute(t, n, c) {
    return this.worker ? new Promise((g, f) => {
      const u = `req_${Date.now()}_${Math.random()}`;
      this.pendingRequests.set(u, { resolve: g, reject: f });
      const s = Array.from(n.entries());
      this.worker.postMessage({
        id: u,
        graph: t,
        measurements: s,
        options: c
      });
    }) : this.fallbackEngine.execute(t, n, c);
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
  isDescendantContainer(t, n, c) {
    var u, s;
    let g = (u = c.containers[t]) == null ? void 0 : u.parentId;
    const f = /* @__PURE__ */ new Set();
    for (; g; ) {
      if (g === n || f.has(g)) return !0;
      f.add(g), g = (s = c.containers[g]) == null ? void 0 : s.parentId;
    }
    return !1;
  }
  onDragEnd(t) {
    const { draggedEntity: n, hoveredEntity: c, graph: g } = t;
    return c && (c.id === n.id || this.isDescendantContainer(c.id, n.id, g)) ? null : c && g.containers[c.id] ? n.parentId === c.id ? null : {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: n.id,
        newParentId: c.id
      }
    } : !c && n.parentId !== null && n.parentId !== void 0 ? {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: n.id,
        newParentId: null
      }
    } : null;
  }
}
class Og {
  constructor() {
    $t(this, "dragOffThreshold", 60);
  }
  canDrag() {
    return !0;
  }
  onDragMove(t) {
    return t.cursorWorld;
  }
  onDragEnd(t) {
    const {
      draggedEntity: n,
      selectedEntities: c,
      hoveredEdge: g,
      hoveredEntity: f,
      cursorWorld: u,
      startWorldPos: s,
      graph: C
    } = t, r = c && c.length > 1 ? c : [n], h = r.length > 1, B = Math.hypot(
      u.x - s.x,
      u.y - s.y
    ), G = (P) => {
      const v = C.nodes[P.id] || P;
      if (!v.ports || v.ports.length === 0) return "";
      const i = Object.values(C.edges).find((I) => I.targetId === P.id);
      if (i) {
        const I = v.ports.find((l) => l.id === i.targetPortId);
        if (I) return I.id;
      }
      const o = new Set(
        Object.values(C.edges).filter((I) => I.sourceId === P.id).map((I) => I.sourcePortId)
      ), w = v.ports.find((I) => !o.has(I.id));
      return w ? w.id : v.ports[0].id;
    }, S = !h && !!C.nodes[n.id] && B > 4;
    if (S && g && g.sourceId !== n.id && g.targetId !== n.id)
      return {
        type: "EDGE_REWIRE",
        payload: {
          edgeId: g.id,
          newSourceId: g.sourceId,
          newTargetId: n.id,
          newTargetPortId: G(n)
        }
      };
    if (S && f && f.id !== n.id && C.nodes[f.id]) {
      const P = Object.values(C.edges).find(
        (v) => v.targetId === f.id && v.sourceId !== n.id
      );
      if (P)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: P.id,
            newSourceId: P.sourceId,
            newTargetId: n.id,
            newTargetPortId: G(n)
          }
        };
    }
    if (f && C.containers[f.id]) {
      const P = r.filter((v) => v.id !== f.id && v.parentId !== f.id).map((v) => v.id);
      return P.length === 0 ? null : h ? {
        type: "ENTITIES_REPARENT",
        payload: {
          entityIds: P,
          newParentId: f.id
        }
      } : {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: P[0],
          newParentId: f.id
        }
      };
    }
    if (!f && !g) {
      if (h) {
        if (B >= this.dragOffThreshold) {
          const i = r.filter((o) => o.parentId !== null && o.parentId !== void 0).map((o) => o.id);
          if (i.length > 0)
            return {
              type: "ENTITIES_REPARENT",
              payload: {
                entityIds: i,
                newParentId: null
              }
            };
        }
        return null;
      }
      const P = Object.values(C.edges).filter(
        (i) => i.targetId === n.id
      ), v = Object.values(C.edges).filter(
        (i) => i.sourceId === n.id
      );
      return C.nodes[n.id] && P.length === 1 && v.length === 1 && P[0].sourceId !== v[0].targetId ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: n.id,
          incomingEdgeId: P[0].id,
          outgoingEdgeId: v[0].id
        }
      } : B >= this.dragOffThreshold && n.parentId !== null && n.parentId !== void 0 ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: n.id,
          newParentId: null
        }
      } : null;
    }
    return null;
  }
}
function kg(e, t = { min: 0.15, max: 3 }) {
  const [n, c] = mt({
    x: 80,
    y: 80,
    zoom: 1
  }), g = yt(n), f = yt(!1), u = yt({ x: 0, y: 0 }), s = t.min, C = t.max, r = tt(
    (p) => {
      const K = typeof p == "function" ? p(g.current) : p;
      g.current = K, c(K);
    },
    []
  ), h = tt(
    (p, K) => {
      p === 0 && K === 0 || r((E) => ({
        ...E,
        x: E.x + p,
        y: E.y + K
      }));
    },
    [r]
  ), B = tt(
    (p, K) => {
      if (!e.current) return { x: p, y: K };
      const E = e.current.getBoundingClientRect(), a = g.current;
      return {
        x: (p - E.left - a.x) / a.zoom,
        y: (K - E.top - a.y) / a.zoom
      };
    },
    [e]
  ), G = tt(
    (p) => {
      if (!e.current) return;
      const K = [
        ...Object.values(p.nodes),
        ...Object.values(p.containers)
      ];
      if (K.length === 0) {
        r({ x: 80, y: 80, zoom: 1 });
        return;
      }
      let E = 1 / 0, a = 1 / 0, m = -1 / 0, A = -1 / 0;
      for (const q of K)
        E = Math.min(E, q.x), a = Math.min(a, q.y), m = Math.max(m, q.x + q.width), A = Math.max(A, q.y + q.height);
      const b = e.current.getBoundingClientRect(), X = 80, Z = Math.max(m - E, 100), x = Math.max(A - a, 100), T = (b.width - X * 2) / Z, H = (b.height - X * 2) / x, O = Math.min(
        Math.max(Math.min(T, H), s),
        Math.min(C, 1.25)
      ), _ = (b.width - Z * O) / 2 - E * O, J = (b.height - x * O) / 2 - a * O;
      r({
        x: _,
        y: J,
        zoom: O
      });
    },
    [e, s, C, r]
  );
  vt(() => {
    const p = e.current;
    if (!p) return;
    const K = (E) => {
      E.preventDefault(), E.stopPropagation();
      const a = E.deltaMode === 1 ? 16 : E.deltaMode === 2 ? 400 : 1, m = E.deltaX * a, A = E.deltaY * a;
      if (E.ctrlKey || E.metaKey) {
        const b = p.getBoundingClientRect(), X = E.clientX - b.left, Z = E.clientY - b.top, x = g.current, T = Math.max(-100, Math.min(100, A)), H = Math.exp(-T * 0.01), O = Math.min(Math.max(x.zoom * H, s), C), _ = X - (X - x.x) * (O / x.zoom), J = Z - (Z - x.y) * (O / x.zoom);
        r({ x: _, y: J, zoom: O });
      } else
        r((b) => ({
          ...b,
          x: b.x - m,
          y: b.y - A
        }));
    };
    return p.addEventListener("wheel", K, { passive: !1 }), () => {
      p.removeEventListener("wheel", K);
    };
  }, [e, s, C, r]);
  const S = tt((p) => {
  }, []), P = tt((p, K) => {
    f.current = !0;
    const E = g.current;
    u.current = { x: p - E.x, y: K - E.y };
  }, []), v = tt(
    (p, K) => {
      f.current && r((E) => ({
        ...E,
        x: p - u.current.x,
        y: K - u.current.y
      }));
    },
    [r]
  ), i = tt(() => {
    f.current = !1;
  }, []), o = tt(
    (p, K, E, a, m) => {
      if (!e.current) return;
      const A = e.current.getBoundingClientRect(), b = Math.min(Math.max(m, s), C);
      r({
        x: E - A.left - p * b,
        y: a - A.top - K * b,
        zoom: b
      });
    },
    [e, s, C, r]
  ), w = tt(() => {
    r({ x: 80, y: 80, zoom: 1 });
  }, [r]), I = tt(
    (p) => {
      r((K) => {
        const E = Math.min(Math.max(K.zoom * p, s), C);
        if (!e.current)
          return { ...K, zoom: E };
        const a = e.current.getBoundingClientRect(), m = a.width / 2, A = a.height / 2, b = E / K.zoom;
        return {
          x: m - (m - K.x) * b,
          y: A - (A - K.y) * b,
          zoom: E
        };
      });
    },
    [e, s, C, r]
  ), l = tt(() => I(1.2), [I]), y = tt(() => I(1 / 1.2), [I]);
  return {
    transform: n,
    setTransform: r,
    panBy: h,
    screenToWorld: B,
    onWheel: S,
    startPan: P,
    updatePan: v,
    endPan: i,
    applyPinch: o,
    resetTransform: w,
    zoomIn: l,
    zoomOut: y,
    zoomToFit: G,
    isPanning: f
  };
}
function xg(e) {
  const [t, n] = mt(
    /* @__PURE__ */ new Map()
  );
  yt(/* @__PURE__ */ new Map());
  const c = yt(/* @__PURE__ */ new Map()), g = tt((f, u) => {
    u ? c.current.set(f, u) : c.current.delete(f);
  }, []);
  return vt(() => {
    const f = new ResizeObserver((u) => {
      let s = !1;
      const C = new Map(t);
      for (const r of u) {
        const h = r.target.getAttribute("data-sysflow-measure-id");
        if (!h) continue;
        const B = Math.ceil(r.contentRect.width), G = Math.ceil(r.contentRect.height), S = C.get(h);
        (!S || S.width !== B || S.height !== G) && (C.set(h, { width: B, height: G }), s = !0);
      }
      s && n(C);
    });
    return c.current.forEach((u) => f.observe(u)), () => {
      f.disconnect();
    };
  }, [e]), { measurements: t, registerMeasureElement: g };
}
function Yg(e, t, n, c, g, f = [], u = "LR", s) {
  const [C, r] = mt(null), h = yt(C);
  h.current = C;
  const B = yt(null), G = yt(!1), S = yt(!1), [P, v] = mt(null), i = yt(null), o = yt(null), w = tt(
    (a, m) => {
      for (const [Z, x] of Object.entries(t.nodes))
        if (Z !== m && a.x >= x.x && a.x <= x.x + x.width && a.y >= x.y && a.y <= x.y + x.height)
          return e.nodes[Z] || null;
      let A = null, b = 1 / 0;
      const X = (Z, x) => {
        var O, _;
        let T = (O = e.containers[Z]) == null ? void 0 : O.parentId;
        const H = /* @__PURE__ */ new Set();
        for (; T; ) {
          if (T === x || H.has(T)) return !0;
          H.add(T), T = (_ = e.containers[T]) == null ? void 0 : _.parentId;
        }
        return !1;
      };
      for (const [Z, x] of Object.entries(t.containers))
        if (Z !== m && !(e.containers[m] && X(Z, m)) && a.x >= x.x && a.x <= x.x + x.width && a.y >= x.y && a.y <= x.y + x.height) {
          const T = x.width * x.height;
          T < b && (b = T, A = e.containers[Z] || null);
        }
      return A;
    },
    [t, e]
  ), I = tt(
    (a, m) => {
      if (e.containers[m]) return null;
      let A = null, b = 45;
      const X = (Z, x) => {
        const T = e.nodes[Z], H = t.nodes[Z];
        if (T && H) {
          const J = Mt(
            T,
            H,
            u,
            e.edges,
            s
          ).get(x);
          return J ? { x: J.worldX, y: J.worldY } : { x: H.x + H.width / 2, y: H.y + H.height / 2 };
        }
        const O = t.containers[Z];
        return O ? { x: O.x + O.width / 2, y: O.y + O.height / 2 } : null;
      };
      for (const Z of Object.values(e.edges)) {
        if (Z.sourceId === m || Z.targetId === m) continue;
        const x = X(Z.sourceId, Z.sourcePortId), T = X(Z.targetId, Z.targetPortId);
        if (!x || !T) continue;
        const H = T.x - x.x, O = T.y - x.y, _ = H * H + O * O, J = _ === 0 ? 0 : Math.max(
          0,
          Math.min(1, ((a.x - x.x) * H + (a.y - x.y) * O) / _)
        ), q = x.x + J * H, L = x.y + J * O, W = Math.hypot(a.x - q, a.y - L);
        W < b && (b = W, A = Z);
      }
      return A;
    },
    [t, e, u, s]
  ), l = tt(
    (a, m) => {
      if (m.stopPropagation(), n.canDrag && !n.canDrag(a, e))
        return;
      const b = f.length > 1 && f.includes(a.id) ? f.map(
        (Z) => e.nodes[Z] ?? e.containers[Z]
      ).filter((Z) => !!Z) : [a];
      B.current = { x: m.clientX, y: m.clientY }, G.current = !1, S.current = !1;
      const X = c(m.clientX, m.clientY);
      r({
        draggedEntity: a,
        draggedEntities: b.length > 0 ? b : [a],
        ghostPosition: X,
        startPosition: X
      });
    },
    [e, n, c, f]
  ), y = tt(
    (a, m) => {
      const A = h.current;
      if (!A) return;
      !G.current && B.current && Math.hypot(
        a - B.current.x,
        m - B.current.y
      ) > 4 && (G.current = !0);
      const b = c(a, m), X = w(
        b,
        A.draggedEntity.id
      ), Z = I(
        b,
        A.draggedEntity.id
      );
      i.current = X, o.current = Z, X && e.containers[X.id] ? v(X.id) : v(null);
      const x = n.onDragMove ? n.onDragMove({
        draggedEntity: A.draggedEntity,
        selectedEntities: A.draggedEntities,
        cursorWorld: b,
        startWorldPos: A.startPosition,
        hoveredEntity: X,
        hoveredEdge: Z,
        graph: e,
        layout: t
      }) : b;
      x && r((T) => T ? { ...T, ghostPosition: x } : null);
    },
    [c, n, e, t, w, I]
  ), p = tt(
    (a) => {
      y(a.clientX, a.clientY);
    },
    [y]
  ), K = tt(
    (a) => {
      const m = h.current;
      if (!m) return;
      const A = G.current;
      if (A && (S.current = !0, window.setTimeout(() => {
        S.current = !1;
      }, 0)), B.current = null, G.current = !1, !A) {
        r(null), v(null), i.current = null, o.current = null;
        return;
      }
      const b = c(a.clientX, a.clientY), X = w(b, m.draggedEntity.id), Z = I(b, m.draggedEntity.id), x = n.onDragEnd({
        draggedEntity: m.draggedEntity,
        selectedEntities: m.draggedEntities,
        cursorWorld: b,
        startWorldPos: m.startPosition,
        hoveredEntity: X,
        hoveredEdge: Z,
        graph: e,
        layout: t
      });
      try {
        x && g(x);
      } finally {
        r(null), v(null), i.current = null, o.current = null;
      }
    },
    [c, n, e, t, w, I, g]
  ), E = tt(() => S.current ? (S.current = !1, !0) : !1, []);
  return {
    dragState: C,
    hoveredContainerId: P,
    handlePointerDown: l,
    handlePointerMove: p,
    handlePointerUp: K,
    updateDragAtScreenPos: y,
    consumeSuppressClick: E
  };
}
function Hg(e, t) {
  const n = [], c = [], g = [], f = [], u = [], s = [], C = [], r = [];
  for (const [h, B] of Object.entries(t.nodes))
    e.nodes[h] ? e.nodes[h] !== B && c.push(B) : n.push(B);
  for (const h of Object.keys(e.nodes))
    t.nodes[h] || g.push(h);
  for (const [h, B] of Object.entries(t.containers))
    e.containers[h] ? e.containers[h] !== B && u.push(B) : f.push(B);
  for (const h of Object.keys(e.containers))
    t.containers[h] || s.push(h);
  for (const [h, B] of Object.entries(t.edges))
    e.edges[h] || C.push(B);
  for (const [h, B] of Object.entries(e.edges))
    t.edges[h] || r.push(B);
  return {
    createdNodes: n,
    updatedNodes: c,
    deletedNodes: g,
    createdContainers: f,
    updatedContainers: u,
    deletedContainers: s,
    createdEdges: C,
    deletedEdges: r
  };
}
function Dg(e) {
  return e.createdNodes.length > 0 || e.updatedNodes.length > 0 || e.deletedNodes.length > 0 || e.deletedContainers && e.deletedContainers.length > 0 || e.createdEdges.length > 0 || e.deletedEdges.length > 0;
}
function zg(e, t) {
  const [n, c] = mt({
    history: [e],
    index: 0
  }), [g, f] = mt(null), u = yt(t);
  u.current = t;
  const s = n.history[n.index] ?? n.history[0] ?? e, C = tt((I) => {
    var y;
    const l = Se(I);
    if ((y = u.current) != null && y.onMutate) {
      const p = Hg(s, l);
      Dg(p) && u.current.onMutate(p);
    }
    c((p) => {
      const K = p.history.slice(0, p.index + 1);
      return {
        history: [...K, l],
        index: K.length
      };
    });
  }, [s]), r = tt((I) => {
    const l = Se(I);
    c({
      history: [l],
      index: 0
    });
  }, []), h = tt(() => {
    c((I) => ({
      ...I,
      index: Math.max(0, I.index - 1)
    }));
  }, []), B = tt(() => {
    c((I) => ({
      ...I,
      index: Math.min(I.history.length - 1, I.index + 1)
    }));
  }, []), G = tt(
    (I) => {
      var E;
      if (!I || I.length === 0) return;
      let l = I;
      if ((E = u.current) != null && E.canDelete) {
        const a = u.current.canDelete(I);
        if (typeof a == "boolean") {
          if (!a) return;
        } else Array.isArray(a) && (l = a);
      }
      if (l.length === 0) return;
      const y = { ...s.nodes }, p = { ...s.containers }, K = { ...s.edges };
      for (const a of l)
        delete y[a], delete p[a], delete K[a];
      C({
        ...s,
        nodes: y,
        containers: p,
        edges: K
      });
    },
    [s, C]
  ), S = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (I) => {
    const l = Math.random() * 16 | 0;
    return (I === "x" ? l : l & 3 | 8).toString(16);
  }), P = tt(
    (I) => {
      var p, K, E;
      const l = s, y = u.current;
      if (I.type === "ENTITY_REPARENT") {
        const { entityId: a, newParentId: m } = I.payload, A = {
          ...l,
          nodes: { ...l.nodes },
          containers: { ...l.containers }
        };
        A.nodes[a] ? A.nodes[a] = { ...A.nodes[a], parentId: m } : A.containers[a] && (A.containers[a] = { ...A.containers[a], parentId: m }), C(A);
      } else if (I.type === "ENTITIES_REPARENT") {
        const { entityIds: a, newParentId: m } = I.payload;
        if (!a || a.length === 0) return;
        const A = { ...l.nodes }, b = { ...l.containers };
        let X = !1;
        for (const Z of a)
          A[Z] && A[Z].parentId !== m ? (A[Z] = { ...A[Z], parentId: m }, X = !0) : b[Z] && b[Z].parentId !== m && (b[Z] = {
            ...b[Z],
            parentId: m
          }, X = !0);
        X && C({
          ...l,
          nodes: A,
          containers: b
        });
      } else if (I.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: a, direction: m, suggestedNewNodeId: A, suggestedNewEdge1Id: b, suggestedNewEdge2Id: X } = I.payload, Z = l.edges[a.id];
        if (!Z) return;
        const x = l.nodes[Z.sourceId];
        if (y != null && y.canConnect && (!y.canConnect(Z.sourceId, A) || !y.canConnect(A, Z.targetId)))
          return;
        const T = m === "BT", H = m === "TB", O = `p_in_${Date.now()}`, _ = `p_out_${Date.now() + 1}`;
        let J = "left", q = "right";
        T ? (J = "bottom", q = "top") : H ? (J = "top", q = "bottom") : m === "RL" && (J = "right", q = "left");
        const L = (p = y == null ? void 0 : y.createNodeEntity) == null ? void 0 : p.call(y, {
          edge: Z,
          direction: m,
          suggestedType: (x == null ? void 0 : x.type) || "FlowTask"
        }), W = {
          id: (L == null ? void 0 : L.id) || A,
          label: (L == null ? void 0 : L.label) || `Node ${Object.keys(l.nodes).length + 1}`,
          type: (L == null ? void 0 : L.type) || (x == null ? void 0 : x.type) || "FlowTask",
          parentId: (L == null ? void 0 : L.parentId) ?? (x == null ? void 0 : x.parentId) ?? null,
          ports: (L == null ? void 0 : L.ports) || [
            { id: O, label: "in", side: J },
            { id: _, label: "out", side: q }
          ],
          data: (L == null ? void 0 : L.data) || {},
          ...L
        }, nt = W.ports.find((it) => it.label.toLowerCase().includes("in")) || W.ports.find((it) => it.side === (T ? "bottom" : "top")) || W.ports[0], Ct = W.ports.find((it) => it.label.toLowerCase().includes("out")) || W.ports.find((it) => it.side === (T ? "top" : "bottom")) || W.ports[W.ports.length - 1], Bt = nt ? nt.id : O, ft = Ct ? Ct.id : _, bt = {
          id: b,
          sourceId: Z.sourceId,
          sourcePortId: Z.sourcePortId,
          targetId: W.id,
          targetPortId: Bt
        }, st = {
          id: X,
          sourceId: W.id,
          sourcePortId: ft,
          targetId: Z.targetId,
          targetPortId: Z.targetPortId
        }, et = { ...l.edges };
        delete et[Z.id], et[b] = bt, et[X] = st, C({
          ...l,
          nodes: { ...l.nodes, [W.id]: W },
          edges: et
        });
      } else if (I.type === "NODE_EXTRACT") {
        const { incomingEdgeId: a, outgoingEdgeId: m } = I.payload, A = l.edges[a], b = l.edges[m];
        if (!A || !b) return;
        const X = {
          ignoredEdgeIds: [a, m],
          actionType: "NODE_EXTRACT"
        };
        if (y != null && y.canConnect && !y.canConnect(
          A.sourceId,
          b.targetId,
          A.sourcePortId,
          b.targetPortId,
          X
        ))
          return;
        const Z = { ...l.edges };
        delete Z[a], delete Z[m];
        const x = S();
        Z[x] = {
          id: x,
          sourceId: A.sourceId,
          sourcePortId: A.sourcePortId,
          targetId: b.targetId,
          targetPortId: b.targetPortId
        }, C({
          ...l,
          edges: Z
        });
      } else if (I.type === "EDGE_REWIRE") {
        const { edgeId: a, newTargetId: m, newTargetPortId: A } = I.payload;
        if (!m || !l.nodes[m] || !l.edges[a]) return;
        const b = m, X = l.edges[a], Z = X.sourceId, x = X.targetId;
        if (b === Z || b === x) return;
        const T = Object.values(l.edges).find((st) => st.targetId === b), H = Object.values(l.edges).find((st) => st.sourceId === b), O = T && H && T.sourceId !== H.targetId, _ = [X.id];
        T && _.push(T.id), H && _.push(H.id);
        const J = {
          ignoredEdgeIds: _,
          actionType: "EDGE_REWIRE"
        };
        if (y != null && y.canConnect && (O && !y.canConnect(
          T.sourceId,
          H.targetId,
          T.sourcePortId,
          H.targetPortId,
          J
        ) || !y.canConnect(
          Z,
          b,
          X.sourcePortId,
          A,
          J
        ) || !y.canConnect(
          b,
          x,
          void 0,
          X.targetPortId,
          J
        )))
          return;
        const q = { ...l.edges };
        if (O) {
          delete q[T.id], delete q[H.id];
          const st = S();
          q[st] = {
            id: st,
            sourceId: T.sourceId,
            sourcePortId: T.sourcePortId,
            targetId: H.targetId,
            targetPortId: H.targetPortId
          };
        } else
          T && delete q[T.id], H && delete q[H.id];
        const L = l.nodes[b], W = A && (L == null ? void 0 : L.ports.find((st) => st.id === A)) || (L == null ? void 0 : L.ports.find((st) => {
          var et;
          return (et = st.label) == null ? void 0 : et.toLowerCase().includes("in");
        })) || (L == null ? void 0 : L.ports.find((st) => st.side === "bottom")) || (L == null ? void 0 : L.ports[0]), nt = (L == null ? void 0 : L.ports.find((st) => {
          var et;
          return st.id !== (W == null ? void 0 : W.id) && ((et = st.label) == null ? void 0 : et.toLowerCase().includes("out"));
        })) || (L == null ? void 0 : L.ports.find((st) => st.side === "top")) || (L == null ? void 0 : L.ports.find((st) => st.id !== (W == null ? void 0 : W.id))) || W, Ct = (W == null ? void 0 : W.id) || "p_in", Bt = (nt == null ? void 0 : nt.id) || "p_out";
        delete q[a];
        const ft = S();
        q[ft] = {
          id: ft,
          sourceId: Z,
          sourcePortId: X.sourcePortId,
          targetId: b,
          targetPortId: Ct
        };
        const bt = S();
        q[bt] = {
          id: bt,
          sourceId: b,
          sourcePortId: Bt,
          targetId: x,
          targetPortId: X.targetPortId
        }, C({ ...l, edges: q });
      } else if (I.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: a,
          position: m,
          portId: A,
          direction: b,
          suggestedNewNodeId: X,
          suggestedNewEdgeId: Z
        } = I.payload, x = b === "BT", T = b === "TB", H = b === "RL", O = x ? "bottom" : T ? "top" : H ? "right" : "left", _ = x ? "top" : T ? "bottom" : H ? "left" : "right", J = `p_in_${Date.now()}`, q = `p_out_${Date.now() + 1}`, L = A ? a.ports.find((V) => V.id === A) : void 0, W = ((K = L == null ? void 0 : L.label) == null ? void 0 : K.toLowerCase()) || "", nt = W === "in" || W.startsWith("in_") || W.endsWith("_in"), Ct = W === "out" || W.startsWith("out_") || W.endsWith("_out"), ft = nt ? !0 : Ct ? !1 : x && m === "bottom" || T && m === "top" || !x && !T && !H && m === "left" || H && m === "right", bt = ft ? X : a.id, st = ft ? a.id : X;
        if (y != null && y.canConnect && !y.canConnect(bt, st))
          return;
        const et = (E = y == null ? void 0 : y.createNodeEntity) == null ? void 0 : E.call(y, {
          sourceNode: a,
          position: m,
          direction: b,
          suggestedType: a.type
        }), it = {
          id: (et == null ? void 0 : et.id) || X,
          label: (et == null ? void 0 : et.label) || `Node ${Object.keys(l.nodes).length + 1}`,
          type: (et == null ? void 0 : et.type) || a.type,
          ports: (et == null ? void 0 : et.ports) || [
            { id: J, label: "in", side: O },
            { id: q, label: "out", side: _ }
          ],
          data: (et == null ? void 0 : et.data) || {},
          parentId: (et == null ? void 0 : et.parentId) ?? (a == null ? void 0 : a.parentId) ?? null,
          ...et
        }, D = it.ports.find((V) => V.label.toLowerCase().includes("in")) || it.ports.find((V) => V.side === O) || it.ports[0], Q = it.ports.find((V) => V.label.toLowerCase().includes("out")) || it.ports.find((V) => V.side === _) || it.ports[it.ports.length - 1], R = D ? D.id : J, F = Q ? Q.id : q, $ = L || a.ports.find((V) => V.label.toLowerCase() === "in") || a.ports[0], M = L || a.ports.find((V) => V.label.toLowerCase() === "out") || a.ports[a.ports.length - 1], rt = ft ? {
          id: Z,
          sourceId: it.id,
          sourcePortId: F,
          targetId: a.id,
          targetPortId: ($ == null ? void 0 : $.id) || "in"
        } : {
          id: Z,
          sourceId: a.id,
          sourcePortId: (M == null ? void 0 : M.id) || "out",
          targetId: it.id,
          targetPortId: R
        };
        C({
          ...l,
          nodes: { ...l.nodes, [it.id]: it },
          edges: { ...l.edges, [Z]: rt }
        });
      } else if (I.type === "CONTAINER_TOGGLE_COLLAPSE") {
        const { containerId: a, collapsed: m } = I.payload;
        l.containers[a] && C({
          ...l,
          containers: {
            ...l.containers,
            [a]: { ...l.containers[a], collapsed: m }
          }
        });
      } else if (I.type === "NODE_UPDATE") {
        const { id: a, updates: m } = I.payload;
        l.nodes[a] && C({
          ...l,
          nodes: {
            ...l.nodes,
            [a]: { ...l.nodes[a], ...m }
          }
        });
      } else if (I.type === "EDGE_CREATE") {
        const a = I.payload.edge, m = a.sourceId, A = a.targetId, b = a.sourcePortId, X = a.targetPortId;
        if (y != null && y.canConnect && !y.canConnect(m, A, b, X))
          return;
        const Z = I.payload.id || a.id || S();
        C({
          ...l,
          edges: {
            ...l.edges,
            [Z]: { id: Z, ...a }
          }
        });
      } else if (I.type === "EDGE_DELETE") {
        const a = I.payload.edgeId || I.payload.id, m = { ...l.edges };
        delete m[a], C({ ...l, edges: m });
      } else {
        const a = I;
        if (a.type === "NODE_DELETE" || a.type === "DELETE_SELECTION" || a.type === "SELECTION_DELETE") {
          const m = a.payload || {}, A = [];
          m.nodeId && A.push(m.nodeId), m.id && A.push(m.id), Array.isArray(m.selectedIds) && A.push(...m.selectedIds), Array.isArray(m.ids) && A.push(...m.ids), G(A);
        }
      }
    },
    [s, C, G]
  );
  function v(I, l) {
    const y = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set(), K = [];
    for (const A of l)
      I.containers[A] && !y.has(A) ? (y.add(A), K.push(A)) : I.nodes[A] && p.add(A);
    for (; K.length > 0; ) {
      const A = K.shift();
      for (const b of Object.values(I.containers))
        b.parentId === A && !y.has(b.id) && (y.add(b.id), K.push(b.id));
      for (const b of Object.values(I.nodes))
        b.parentId === A && p.add(b.id);
    }
    const E = Array.from(y).map(
      (A) => JSON.parse(JSON.stringify(I.containers[A]))
    ), a = Array.from(p).map(
      (A) => JSON.parse(JSON.stringify(I.nodes[A]))
    ), m = Object.values(I.edges).filter((A) => p.has(A.sourceId) && p.has(A.targetId)).map((A) => JSON.parse(JSON.stringify(A)));
    return { nodes: a, containers: E, edges: m, nodeIds: p, containerIds: y };
  }
  const i = tt(
    (I) => {
      const l = Array.isArray(I) ? I : [I], { nodes: y, containers: p, edges: K } = v(s, l);
      y.length === 0 && p.length === 0 || f({
        nodes: y,
        containers: p,
        edges: K,
        isCut: !1
      });
    },
    [s]
  ), o = tt(
    (I) => {
      var Z;
      const l = Array.isArray(I) ? I : [I], { nodes: y, containers: p, edges: K, nodeIds: E, containerIds: a } = v(s, l);
      if (y.length === 0 && p.length === 0) return;
      const m = [...E, ...a];
      if ((Z = u.current) != null && Z.canDelete) {
        const x = u.current.canDelete(m);
        if (x === !1 || Array.isArray(x) && x.length === 0) return;
      }
      f({
        nodes: y,
        containers: p,
        edges: K,
        isCut: !0
      });
      const A = { ...s.nodes }, b = { ...s.containers }, X = { ...s.edges };
      for (const x of E) delete A[x];
      for (const x of a) delete b[x];
      for (const x of K) delete X[x.id];
      C({
        ...s,
        nodes: A,
        containers: b,
        edges: X
      });
    },
    [s, C]
  ), w = tt(() => {
    if (!g || g.nodes.length === 0 && g.containers.length === 0)
      return [];
    const I = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map();
    for (const A of g.containers)
      I.set(A.id, S());
    for (const A of g.nodes)
      l.set(A.id, S());
    const p = (A) => A && (I.has(A) ? I.get(A) : s.containers[A] ? A : null), K = { ...s.containers }, E = { ...s.nodes }, a = { ...s.edges }, m = [];
    for (const A of g.containers) {
      const b = I.get(A.id), X = !A.parentId || !I.has(A.parentId);
      K[b] = {
        ...JSON.parse(JSON.stringify(A)),
        id: b,
        parentId: p(A.parentId),
        label: A.label && X ? `${A.label} (Copy)` : A.label || ""
      }, m.push(b);
    }
    for (const A of g.nodes) {
      const b = l.get(A.id), X = !A.parentId || !I.has(A.parentId), Z = (A.ports || []).map((x) => {
        const T = S();
        return y.set(`${A.id}::${x.id}`, T), {
          ...JSON.parse(JSON.stringify(x)),
          id: T
        };
      });
      E[b] = {
        ...JSON.parse(JSON.stringify(A)),
        id: b,
        parentId: p(A.parentId),
        label: A.label && X ? `${A.label} (Copy)` : A.label || "",
        ports: Z
      }, m.push(b);
    }
    for (const A of g.edges) {
      const b = l.get(A.sourceId), X = l.get(A.targetId), Z = y.get(
        `${A.sourceId}::${A.sourcePortId}`
      ), x = y.get(
        `${A.targetId}::${A.targetPortId}`
      );
      if (!b || !X || !Z || !x)
        continue;
      const T = S();
      a[T] = {
        ...JSON.parse(JSON.stringify(A)),
        id: T,
        sourceId: b,
        sourcePortId: Z,
        targetId: X,
        targetPortId: x
      };
    }
    return C({
      ...s,
      containers: K,
      nodes: E,
      edges: a
    }), m;
  }, [g, s, C]);
  return {
    graph: s,
    setGraphDirect: r,
    applyAction: P,
    undo: h,
    redo: B,
    copyEntity: i,
    cutEntity: o,
    pasteEntity: w,
    deleteSelection: G,
    canUndo: n.index > 0,
    canRedo: n.index < n.history.length - 1
  };
}
const Eg = ({
  graph: e,
  registerMeasureElement: t,
  nodeTypes: n,
  containerTypes: c
}) => {
  const g = Object.values(e.nodes), f = Object.values(e.containers);
  return /* @__PURE__ */ ut("div", { className: "sysflow-measure-layer", "aria-hidden": "true", children: [
    g.map((u) => {
      const s = u.type ? n == null ? void 0 : n[u.type] : null;
      return /* @__PURE__ */ j(
        "div",
        {
          ref: (C) => t(u.id, C),
          "data-sysflow-measure-id": u.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: s ? /* @__PURE__ */ j(s, { node: u, selected: !1 }) : /* @__PURE__ */ ut("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ j("div", { style: { fontWeight: 600 }, children: u.label }),
            u.ports.length > 0 && /* @__PURE__ */ ut("div", { style: { fontSize: "11px", marginTop: 4, opacity: 0.7 }, children: [
              "Ports: ",
              u.ports.map((C) => C.label).join(", ")
            ] })
          ] })
        },
        `measure-node-${u.id}`
      );
    }),
    f.map((u) => {
      const s = u.type ? c == null ? void 0 : c[u.type] : null;
      return /* @__PURE__ */ j(
        "div",
        {
          ref: (C) => t(u.id, C),
          "data-sysflow-measure-id": u.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: s ? /* @__PURE__ */ j(s, { container: u, selected: !1 }) : /* @__PURE__ */ j("div", { className: "sysflow-container-header", children: u.label })
        },
        `measure-container-${u.id}`
      );
    })
  ] });
}, Pg = ({
  graph: e,
  layout: t,
  selectedIds: n,
  direction: c = "TB",
  showArrows: g = !0,
  routing: f = "auto",
  portOptions: u,
  enableEdgeQuickAdd: s = !0,
  onEdgeClick: C,
  onInsertNodeOnEdge: r
}) => {
  const [h, B] = mt(null), G = f === "step" || f === "auto" && (c === "LR" || c === "RL"), S = (i, o, w) => {
    var X, Z, x, T;
    let I = i, l = null;
    for ((X = e.containers[i]) != null && X.collapsed && (l = e.containers[i]); I; ) {
      const H = ((Z = e.nodes[I]) == null ? void 0 : Z.parentId) ?? ((x = e.containers[I]) == null ? void 0 : x.parentId) ?? null;
      H && ((T = e.containers[H]) != null && T.collapsed) && (l = e.containers[H]), I = H;
    }
    if (l) {
      const H = t.containers[l.id];
      if (!H)
        return { x: 0, y: 0, side: w ? "right" : "left", valid: !1, entityId: l.id };
      let O, _, J;
      return c === "TB" ? (O = w ? "bottom" : "top", _ = H.x + H.width / 2, J = w ? H.y + H.height : H.y) : c === "BT" ? (O = w ? "top" : "bottom", _ = H.x + H.width / 2, J = w ? H.y : H.y + H.height) : c === "RL" ? (O = w ? "left" : "right", _ = w ? H.x : H.x + H.width, J = H.y + H.height / 2) : (O = w ? "right" : "left", _ = w ? H.x + H.width : H.x, J = H.y + H.height / 2), { x: _, y: J, side: O, valid: !0, entityId: l.id };
    }
    if (!!e.containers[i]) {
      const H = t.containers[i];
      if (!H) return { x: 0, y: 0, side: w ? "right" : "left", valid: !1, entityId: i };
      let O, _, J;
      return c === "TB" ? (O = H.x + H.width / 2, _ = w ? H.y + H.height : H.y, J = w ? "bottom" : "top") : c === "BT" ? (O = H.x + H.width / 2, _ = w ? H.y : H.y + H.height, J = w ? "top" : "bottom") : c === "RL" ? (O = w ? H.x : H.x + H.width, _ = H.y + H.height / 2, J = w ? "left" : "right") : (O = w ? H.x + H.width : H.x, _ = H.y + H.height / 2, J = w ? "right" : "left"), { x: O, y: _, side: J, valid: !0, entityId: i };
    }
    const p = e.nodes[i], K = t.nodes[i];
    if (!p || !K)
      return { x: 0, y: 0, side: w ? "right" : "left", valid: !1, entityId: i };
    const a = Mt(
      p,
      K,
      c,
      e.edges,
      u
    ).get(o);
    if (a)
      return { x: a.worldX, y: a.worldY, side: a.side, valid: !0, entityId: i };
    let m, A, b;
    return c === "TB" ? (m = K.x + K.width / 2, A = w ? K.y + K.height : K.y, b = w ? "bottom" : "top") : c === "BT" ? (m = K.x + K.width / 2, A = w ? K.y : K.y + K.height, b = w ? "top" : "bottom") : c === "RL" ? (m = w ? K.x : K.x + K.width, A = K.y + K.height / 2, b = w ? "left" : "right") : (m = w ? K.x + K.width : K.x, A = K.y + K.height / 2, b = w ? "right" : "left"), { x: m, y: A, side: b, valid: !0, entityId: i };
  }, P = (i, o) => {
    const w = (i.x + o.x) / 2, I = (i.y + o.y) / 2;
    if (i.side === "right" && o.side === "left") {
      if (o.x >= i.x + 20)
        return {
          pathStr: `M ${i.x} ${i.y} L ${w} ${i.y} L ${w} ${o.y} L ${o.x} ${o.y}`,
          center: { x: w, y: I }
        };
      {
        const l = o.y >= i.y ? i.y - 40 : i.y + 40;
        return {
          pathStr: `M ${i.x} ${i.y} L ${i.x + 20} ${i.y} L ${i.x + 20} ${l} L ${o.x - 20} ${l} L ${o.x - 20} ${o.y} L ${o.x} ${o.y}`,
          center: { x: w, y: l }
        };
      }
    }
    if (i.side === "left" && o.side === "right") {
      if (o.x <= i.x - 20)
        return {
          pathStr: `M ${i.x} ${i.y} L ${w} ${i.y} L ${w} ${o.y} L ${o.x} ${o.y}`,
          center: { x: w, y: I }
        };
      {
        const l = o.y >= i.y ? i.y - 40 : i.y + 40;
        return {
          pathStr: `M ${i.x} ${i.y} L ${i.x - 20} ${i.y} L ${i.x - 20} ${l} L ${o.x + 20} ${l} L ${o.x + 20} ${o.y} L ${o.x} ${o.y}`,
          center: { x: w, y: l }
        };
      }
    }
    if (i.side === "bottom" && o.side === "top") {
      if (o.y >= i.y + 16)
        return {
          pathStr: `M ${i.x} ${i.y} L ${i.x} ${I} L ${o.x} ${I} L ${o.x} ${o.y}`,
          center: { x: w, y: I }
        };
      {
        const l = o.x >= i.x ? i.x + 50 : i.x - 50;
        return {
          pathStr: `M ${i.x} ${i.y} L ${i.x} ${i.y + 20} L ${l} ${i.y + 20} L ${l} ${o.y - 20} L ${o.x} ${o.y - 20} L ${o.x} ${o.y}`,
          center: { x: l, y: I }
        };
      }
    }
    if (i.side === "top" && o.side === "bottom") {
      if (o.y <= i.y - 16)
        return {
          pathStr: `M ${i.x} ${i.y} L ${i.x} ${I} L ${o.x} ${I} L ${o.x} ${o.y}`,
          center: { x: w, y: I }
        };
      {
        const l = o.x >= i.x ? i.x + 50 : i.x - 50;
        return {
          pathStr: `M ${i.x} ${i.y} L ${i.x} ${i.y - 20} L ${l} ${i.y - 20} L ${l} ${o.y + 20} L ${o.x} ${o.y + 20} L ${o.x} ${o.y}`,
          center: { x: l, y: I }
        };
      }
    }
    return {
      pathStr: `M ${i.x} ${i.y} L ${w} ${i.y} L ${w} ${o.y} L ${o.x} ${o.y}`,
      center: { x: w, y: I }
    };
  }, v = (i, o) => {
    const w = o.x - i.x, I = o.y - i.y;
    let l = i.x, y = i.y, p = o.x, K = o.y;
    if (i.side === "bottom" && o.side === "top")
      if (I > 0) {
        const m = Math.min(28, I * 0.4);
        y = i.y + Math.max(m, I * 0.5), K = o.y - Math.max(m, I * 0.5);
      } else {
        const m = w >= 0 ? 1 : -1, A = Math.max(40, Math.abs(w) * 0.2);
        l = i.x + A * m, y = i.y + 40, p = o.x + A * m, K = o.y - 40;
      }
    else if (i.side === "top" && o.side === "bottom")
      if (I < 0) {
        const m = Math.min(28, Math.abs(I) * 0.4);
        y = i.y - Math.max(m, Math.abs(I) * 0.5), K = o.y + Math.max(m, Math.abs(I) * 0.5);
      } else {
        const m = w >= 0 ? 1 : -1, A = Math.max(40, Math.abs(w) * 0.2);
        l = i.x + A * m, y = i.y - 40, p = o.x + A * m, K = o.y + 40;
      }
    else if (i.side === "right" && o.side === "left")
      w > 0 ? (l = i.x + w * 0.5, p = o.x - w * 0.5) : (l = i.x + 50, y = i.y - 50, p = o.x - 50, K = o.y - 50);
    else if (i.side === "left" && o.side === "right")
      w < 0 ? (l = i.x + w * 0.5, p = o.x - w * 0.5) : (l = i.x - 50, y = i.y - 50, p = o.x + 50, K = o.y - 50);
    else {
      const m = {
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 },
        top: { x: 0, y: -1 },
        bottom: { x: 0, y: 1 }
      }, A = m[i.side] || { x: 0, y: 1 }, b = m[o.side] || { x: 0, y: -1 }, X = Math.min(60, Math.hypot(w, I) * 0.35);
      l = i.x + A.x * X, y = i.y + A.y * X, p = o.x + b.x * X, K = o.y + b.y * X;
    }
    const E = 0.125 * i.x + 0.375 * l + 0.375 * p + 0.125 * o.x, a = 0.125 * i.y + 0.375 * y + 0.375 * K + 0.125 * o.y;
    return {
      pathStr: `M ${i.x} ${i.y} C ${l} ${y} ${p} ${K} ${o.x} ${o.y}`,
      center: { x: E, y: a }
    };
  };
  return /* @__PURE__ */ ut("svg", { className: "sysflow-edge-layer", children: [
    /* @__PURE__ */ ut("defs", { children: [
      /* @__PURE__ */ j(
        "marker",
        {
          id: "sysflow-arrow",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ j("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-stroke)" })
        }
      ),
      /* @__PURE__ */ j(
        "marker",
        {
          id: "sysflow-arrow-selected",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ j("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-selected)" })
        }
      )
    ] }),
    Object.values(e.edges).map((i) => {
      const o = S(i.sourceId, i.sourcePortId, !0), w = S(i.targetId, i.targetPortId, !1);
      if (!o.valid || !w.valid || o.entityId === w.entityId) return null;
      const I = n.includes(i.id), l = h === i.id, { pathStr: y, center: p } = G ? P(o, w) : v(o, w);
      return /* @__PURE__ */ ut(
        "g",
        {
          onMouseEnter: () => B(i.id),
          onMouseLeave: () => B(null),
          children: [
            /* @__PURE__ */ j(
              "path",
              {
                d: y,
                fill: "none",
                stroke: "transparent",
                strokeWidth: 24,
                style: { cursor: "pointer", pointerEvents: "stroke" },
                onClick: (K) => {
                  K.stopPropagation(), C == null || C(i.id);
                }
              }
            ),
            /* @__PURE__ */ j(
              "path",
              {
                d: y,
                fill: "none",
                stroke: I ? "var(--sysflow-edge-selected)" : l ? "var(--sysflow-edge-hover, #38bdf8)" : "var(--sysflow-edge-stroke)",
                strokeWidth: I ? 2.5 : l ? 2.25 : 1.75,
                strokeLinejoin: "round",
                strokeLinecap: "round",
                style: { pointerEvents: "none" },
                markerEnd: g ? I ? "url(#sysflow-arrow-selected)" : "url(#sysflow-arrow)" : void 0
              }
            ),
            s && l && r && /* @__PURE__ */ j("g", { transform: `translate(${p.x}, ${p.y})`, children: /* @__PURE__ */ ut(
              "g",
              {
                className: "sysflow-edge-quick-add",
                style: { pointerEvents: "all", cursor: "pointer" },
                onClick: (K) => {
                  K.preventDefault(), K.stopPropagation(), r(i);
                },
                children: [
                  /* @__PURE__ */ j("circle", { r: 16, fill: "transparent" }),
                  /* @__PURE__ */ j(
                    "circle",
                    {
                      r: 10,
                      className: "sysflow-edge-add-circle",
                      fill: "#0ea5e9",
                      stroke: "#ffffff",
                      strokeWidth: 1.5
                    }
                  ),
                  /* @__PURE__ */ j(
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
        i.id
      );
    })
  ] });
}, Xg = ({
  entity: e,
  layout: t,
  direction: n = "LR",
  edges: c,
  portOptions: g,
  enableQuickAdd: f = !1,
  onAddConnectedNode: u
}) => {
  const [s, C] = mt(null);
  if (!e.ports || e.ports.length === 0)
    return null;
  const r = Mt(
    e,
    t,
    n,
    c,
    g
  );
  return /* @__PURE__ */ j(Ae, { children: e.ports.map((h) => {
    const B = r.get(h.id);
    if (!B) return null;
    const G = s === h.id;
    return /* @__PURE__ */ ut(
      "div",
      {
        className: "sysflow-port-hit-area",
        style: {
          left: `${B.localX}px`,
          top: `${B.localY}px`
        },
        title: `${h.label} (${B.side})`,
        onMouseEnter: () => C(h.id),
        onMouseLeave: () => C((S) => S === h.id ? null : S),
        children: [
          /* @__PURE__ */ j("div", { className: `sysflow-port-anchor sysflow-port-${B.side}` }),
          f && G && u && /* @__PURE__ */ j(
            "button",
            {
              type: "button",
              className: "sysflow-port-quick-add-btn",
              title: `Add connected node on "${h.label}"`,
              onPointerDown: (S) => S.stopPropagation(),
              onPointerUp: (S) => S.stopPropagation(),
              onClick: (S) => {
                S.preventDefault(), S.stopPropagation(), u(e, h.id, B.side);
              },
              children: "+"
            }
          )
        ]
      },
      h.id
    );
  }) });
}, Qg = ({
  node: e,
  layout: t,
  selected: n = !1,
  isDrawingEdge: c = !1,
  isDrawingSource: g = !1,
  direction: f = "LR",
  edges: u,
  portOptions: s,
  enableQuickAdd: C = !1,
  onAddConnectedNode: r,
  onPointerDown: h,
  onMouseEnter: B,
  onMouseLeave: G,
  onClick: S,
  customRenderer: P
}) => /* @__PURE__ */ ut(
  "div",
  {
    className: `sysflow-node ${n ? "sysflow-selected" : ""} ${g ? "sysflow-drawing-source" : ""} ${e.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (v) => {
      if (c) {
        v.stopPropagation();
        return;
      }
      h == null || h(e, v);
    },
    onMouseEnter: () => B == null ? void 0 : B(e.id),
    onMouseLeave: () => G == null ? void 0 : G(e.id),
    onClick: S,
    children: [
      /* @__PURE__ */ j(
        Xg,
        {
          entity: e,
          layout: t,
          direction: f,
          edges: u,
          portOptions: s,
          enableQuickAdd: C && !c,
          onAddConnectedNode: r
        }
      ),
      P ? /* @__PURE__ */ j(P, { node: e, selected: n }) : /* @__PURE__ */ ut("div", { style: { padding: "10px 14px" }, children: [
        /* @__PURE__ */ j("div", { style: { fontWeight: 600, fontSize: "13px" }, children: e.label }),
        e.ports.length > 0 && /* @__PURE__ */ ut("div", { style: { fontSize: "11px", opacity: 0.6, marginTop: "4px" }, children: [
          e.ports.length,
          " Port",
          e.ports.length > 1 ? "s" : ""
        ] })
      ] })
    ]
  }
), vg = ({
  container: e,
  layout: t,
  selected: n,
  isHovered: c = !1,
  hasChildren: g = !1,
  onToggleCollapse: f,
  onPointerDown: u,
  onMouseEnter: s,
  onMouseLeave: C,
  onClick: r,
  customRenderer: h
}) => /* @__PURE__ */ j(
  "div",
  {
    className: `sysflow-container ${n ? "sysflow-selected" : ""} ${c ? "sysflow-hovered" : ""} ${e.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (B) => u(e, B),
    onMouseEnter: s,
    onMouseLeave: C,
    onClick: r,
    children: h ? /* @__PURE__ */ j(
      h,
      {
        container: e,
        selected: n,
        hasChildren: g,
        onToggleCollapse: f
      }
    ) : /* @__PURE__ */ ut(Ae, { children: [
      /* @__PURE__ */ ut("div", { className: "sysflow-container-header", children: [
        /* @__PURE__ */ j("span", { className: "sysflow-container-title", title: e.label, children: e.label }),
        /* @__PURE__ */ j(
          "button",
          {
            className: "sysflow-collapse-btn",
            onPointerDown: (B) => B.stopPropagation(),
            onPointerUp: (B) => B.stopPropagation(),
            onClick: (B) => {
              B.stopPropagation(), f(e.id, !e.collapsed);
            },
            children: e.collapsed ? "Expand ⊞" : "Collapse ⊟"
          }
        )
      ] }),
      !e.collapsed && !g && /* @__PURE__ */ j("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function ee(e) {
  return Math.max(0, Math.min(1, e));
}
function Ng({
  containerRef: e,
  enabled: t,
  pointerRef: n,
  panBy: c,
  onScrollTick: g,
  edgeThreshold: f = 48,
  maxSpeed: u = 900
}) {
  const s = yt(g);
  s.current = g, vt(() => {
    if (!t) return;
    let C = 0, r = performance.now();
    const h = (B) => {
      var v;
      const G = Math.min((B - r) / 1e3, 0.05);
      r = B;
      const S = e.current, P = n.current;
      if (S && P) {
        const i = S.getBoundingClientRect();
        let o = 0, w = 0;
        const I = P.x - i.left, l = i.right - P.x, y = P.y - i.top, p = i.bottom - P.y;
        if (I < f ? o += ee(1 - I / f) : l < f && (o -= ee(1 - l / f)), y < f ? w += ee(1 - y / f) : p < f && (w -= ee(1 - p / f)), o !== 0 || w !== 0) {
          const K = Math.sign(o) * o * o * u * G, E = Math.sign(w) * w * w * u * G;
          c(K, E), (v = s.current) == null || v.call(s, P);
        }
      }
      C = requestAnimationFrame(h);
    };
    return C = requestAnimationFrame(h), () => cancelAnimationFrame(C);
  }, [t, e, n, c, f, u]);
}
const Wg = {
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
  for (const [n, c] of Object.entries(e))
    if (c !== void 0) {
      const g = Wg[n] || `--sysflow-${n.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
      t[g] = c;
    }
  return t;
}
const Tg = new Lg(), jg = ({
  graph: e,
  onChange: t,
  history: n,
  enableShortcuts: c = !0,
  onNodeClick: g,
  layoutEngine: f,
  interactionStrategy: u = Tg,
  direction: s = "TB",
  layoutOptions: C,
  portPlacementMode: r,
  routing: h,
  showEdgeArrows: B = !0,
  nodeTypes: G,
  containerTypes: S,
  zoomBounds: P,
  className: v = "",
  selectedIds: i = [],
  theme: o = "dark",
  themeTokens: w,
  style: I,
  enableQuickAdd: l,
  enableEdgeQuickAdd: y,
  isDrawingEdge: p,
  onDrawingEdgeChange: K,
  onNodeCreate: E,
  onEdgeCreate: a,
  onNodeDelete: m,
  onContainerDelete: A,
  onEdgeDelete: b,
  edgeScrollMode: X = "always",
  edgeScrollThreshold: Z = 15,
  edgeScrollSpeed: x = 900
}) => {
  var we, me, be;
  const T = yt(null), H = yt(null);
  !f && !H.current && (H.current = new Zg());
  const O = f || H.current, {
    transform: _,
    panBy: J,
    screenToWorld: q,
    startPan: L,
    updatePan: W,
    endPan: nt,
    applyPinch: Ct,
    resetTransform: Bt,
    zoomIn: ft,
    zoomOut: bt,
    zoomToFit: st,
    isPanning: et
  } = kg(T, P), { measurements: it, registerMeasureElement: D } = xg(e), [Q, R] = mt({ nodes: {}, containers: {} }), [F, $] = mt(!1), M = p ?? F, rt = tt(
    (d) => {
      p === void 0 && $(d), K == null || K(d);
    },
    [p, K]
  ), [V, lt] = mt(null), [gt, ot] = mt(null), [U, At] = mt(null);
  vt(() => {
    M || (lt(null), ot(null), At(null));
  }, [M]);
  const dt = de(
    () => ({
      direction: s,
      mode: r ?? (s === "TB" || s === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: Q.nodes
    }),
    [s, r, Q.nodes]
  ), xt = (C == null ? void 0 : C.mode) === "flow" || r === "strict-flow", [ct, Zt] = mt(null), Dt = yt(null), [Pt, Ft] = mt("select"), [ve, oe] = mt(!1), [Ne, Rt] = mt(!1), Nt = yt(!1), Lt = yt(/* @__PURE__ */ new Map()), kt = yt(null), ne = tt(
    (d, Y) => !!(d.button === 1 || d.button === 2 || Nt.current || Pt === "pan" || d.pointerType === "touch" && Y),
    [Pt]
  ), {
    dragState: St,
    hoveredContainerId: We,
    handlePointerDown: fe,
    handlePointerMove: Ve,
    handlePointerUp: Ie,
    updateDragAtScreenPos: se,
    consumeSuppressClick: he
  } = Yg(
    e,
    Q,
    u,
    q,
    t,
    i,
    s,
    dt
  ), Ot = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (d) => {
    const Y = Math.random() * 16 | 0;
    return (d === "x" ? Y : Y & 3 | 8).toString(16);
  }), Wt = yt(null), Vt = yt(null), [zt, qt] = mt(!1), Be = tt((d, Y) => {
    Wt.current = { x: d, y: Y }, Vt.current = { x: d, y: Y }, qt(!1);
  }, []), Ce = tt(
    (d, Y) => {
      Wt.current = { x: d, y: Y }, !zt && Vt.current && Math.hypot(
        d - Vt.current.x,
        Y - Vt.current.y
      ) > 4 && qt(!0);
    },
    [zt]
  ), Te = !!St && zt || !!ct && zt || !!(M && V && !U) && zt, Me = X === "off" || et.current || kt.current || U ? !1 : X === "always" ? !0 : Te;
  Ng({
    containerRef: T,
    enabled: Me,
    pointerRef: Wt,
    panBy: J,
    edgeThreshold: Z,
    maxSpeed: x,
    onScrollTick: (d) => {
      const Y = q(d.x, d.y);
      M && V && ot(Y), ct && Zt(
        (N) => N ? { ...N, currentX: Y.x, currentY: Y.y } : null
      ), !M && St && se(d.x, d.y);
    }
  }), vt(() => {
    if (!St) return;
    const d = (N) => {
      var k;
      Ce(N.clientX, N.clientY), (k = T.current) != null && k.contains(N.target) || se(N.clientX, N.clientY);
    }, Y = (N) => {
      var k;
      (k = T.current) != null && k.contains(N.target) || Ie(N), Vt.current = null, qt(!1);
    };
    return window.addEventListener("pointermove", d), window.addEventListener("pointerup", Y), () => {
      window.removeEventListener("pointermove", d), window.removeEventListener("pointerup", Y);
    };
  }, [St, Ce, se, Ie]);
  const te = tt(
    (d, Y) => {
      if (!d.ports || d.ports.length === 0) return [];
      if (!xt)
        return d.ports;
      const z = Y === "source" ? s === "BT" ? "top" : s === "TB" ? "bottom" : s === "LR" ? "right" : "left" : s === "BT" ? "bottom" : s === "TB" ? "top" : s === "LR" ? "left" : "right", It = Q.nodes[d.id], at = It ? Mt(
        d,
        It,
        s,
        e.edges,
        dt
      ) : null;
      return d.ports.filter((Kt) => {
        var Gt;
        return (((Gt = at == null ? void 0 : at.get(Kt.id)) == null ? void 0 : Gt.side) ?? Kt.side) === z;
      });
    },
    [xt, s, Q.nodes, e.edges, dt]
  ), ie = tt(
    (d, Y, N, k, z) => {
      if (d === N) return;
      const It = `${d}:${Y}->${N}:${k}`;
      z != null && z.has(It) || Object.values(e.edges).some(
        (Kt) => Kt.sourceId === d && Kt.sourcePortId === Y && Kt.targetId === N && Kt.targetPortId === k
      ) || (z == null || z.add(It), t({
        type: "EDGE_CREATE",
        payload: {
          edge: {
            sourceId: d,
            sourcePortId: Y,
            targetId: N,
            targetPortId: k
          }
        }
      }));
    },
    [e.edges, t]
  ), Tt = tt(() => {
    lt(null), ot(null), At(null), rt(!1);
  }, [rt]), jt = tt(
    (d, Y, N = /* @__PURE__ */ new Set()) => {
      for (let k = 0; k < Y.length; k++) {
        const z = Y[k];
        if (z === d.nodeId) continue;
        const It = e.nodes[z];
        if (!It) continue;
        const at = te(It, "destination");
        if (at.length !== 0)
          if (at.length === 1)
            ie(
              d.nodeId,
              d.portId,
              It.id,
              at[0].id,
              N
            );
          else {
            At({
              role: "destination",
              node: It,
              candidatePorts: at,
              source: d,
              remainingDestNodeIds: Y.slice(k + 1)
            });
            return;
          }
      }
      Tt();
    },
    [e.nodes, te, ie, Tt]
  ), Jt = de(() => {
    if (!V) return null;
    const d = e.nodes[V.nodeId], Y = Q.nodes[V.nodeId];
    if (!d || !Y) return null;
    const k = Mt(
      d,
      Y,
      s,
      e.edges,
      dt
    ).get(V.portId);
    return k ? { x: k.worldX, y: k.worldY } : {
      x: Y.x + Y.width / 2,
      y: Y.y + Y.height / 2
    };
  }, [V, e.nodes, e.edges, Q.nodes, s, dt]), Fe = tt(
    (d, Y, N) => {
      if (!U) {
        if (!V) {
          const k = te(d, "source");
          if (k.length === 0) return;
          k.length === 1 ? (lt({ nodeId: d.id, portId: k[0].id }), ot(q(Y, N)), Be(Y, N)) : At({
            role: "source",
            node: d,
            candidatePorts: k
          });
          return;
        }
        d.id !== V.nodeId && jt(V, [d.id]);
      }
    },
    [
      U,
      V,
      te,
      q,
      jt
    ]
  ), Re = (d) => {
    if (U) {
      if (U.role === "source") {
        const Y = {
          nodeId: U.node.id,
          portId: d.id
        }, N = Q.nodes[U.node.id];
        if (N) {
          const z = Mt(
            U.node,
            N,
            s,
            e.edges,
            dt
          ).get(d.id);
          z && ot({ x: z.worldX, y: z.worldY });
        }
        lt(Y), At(null);
      } else if (U.role === "destination" && U.source) {
        const Y = U.source, N = U.remainingDestNodeIds || [];
        ie(Y.nodeId, Y.portId, U.node.id, d.id), At(null), N.length > 0 ? jt(Y, N) : Tt();
      }
    }
  };
  vt(() => {
    const d = (k) => {
      var Kt, pt, Gt, ht;
      if (k.target instanceof HTMLInputElement || k.target instanceof HTMLTextAreaElement || k.target instanceof HTMLSelectElement || k.target instanceof HTMLElement && k.target.isContentEditable)
        return;
      const z = k.ctrlKey || k.metaKey, It = k.key.toLowerCase();
      if (k.key === "Escape") {
        k.preventDefault(), Zt(null), Dt.current = null, (M || U || V) && Tt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (c !== !1 && !z && !k.altKey) {
        if (It === "e") {
          k.preventDefault(), rt(!M);
          return;
        }
        if (It === "v") {
          k.preventDefault(), Ft("select");
          return;
        }
        if (It === "h") {
          k.preventDefault(), Ft("pan");
          return;
        }
      }
      if (k.key === "Delete" || k.key === "Backspace") {
        if (M) return;
        if (k.preventDefault(), i.length > 0) {
          if (m || b || A)
            for (const wt of i)
              e.nodes[wt] ? m == null || m(wt) : e.containers[wt] ? (Kt = A || m) == null || Kt(wt) : e.edges[wt] && (b == null || b(wt));
          n != null && n.deleteSelection && n.deleteSelection(i), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (c !== !1 && n) {
        if (z && It === "z") {
          k.preventDefault(), k.shiftKey ? n.redo() : n.undo();
          return;
        }
        if (z && It === "y") {
          k.preventDefault(), n.redo();
          return;
        }
        if (z && It === "c" && i.length > 0) {
          k.preventDefault(), (pt = n.copyEntity) == null || pt.call(n, i);
          return;
        }
        if (z && It === "x" && i.length > 0) {
          k.preventDefault(), (Gt = n.cutEntity) == null || Gt.call(n, i), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
          return;
        }
        if (z && It === "v") {
          k.preventDefault();
          const wt = (ht = n.pasteEntity) == null ? void 0 : ht.call(n);
          Array.isArray(wt) && wt.length > 0 && t({
            type: "SELECTION_CHANGE",
            payload: { selectedIds: wt }
          });
          return;
        }
      }
      if (k.code === "Space" && (k.preventDefault(), Nt.current = !0, oe(!0)), It === "f" && !z) {
        k.preventDefault(), st(Q);
        return;
      }
      if (z && It === "a" && !M) {
        k.preventDefault();
        const wt = [
          ...Object.keys(e.nodes),
          ...Object.keys(e.containers)
        ];
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: wt } });
        return;
      }
      const at = Object.keys(e.nodes);
      if (!(at.length === 0 || M) && k.key === "Tab") {
        k.preventDefault();
        const wt = i.length > 0 ? at.indexOf(i[0]) : -1;
        let Ut;
        k.shiftKey ? Ut = wt <= 0 ? at.length - 1 : wt - 1 : Ut = (wt + 1) % at.length, t({ type: "SELECTION_CHANGE", payload: { selectedIds: [at[Ut]] } });
      }
    }, Y = (k) => {
      k.code === "Space" && (Nt.current = !1, oe(!1));
    }, N = () => {
      Nt.current = !1, oe(!1);
    };
    return window.addEventListener("keydown", d), window.addEventListener("keyup", Y), window.addEventListener("blur", N), () => {
      window.removeEventListener("keydown", d), window.removeEventListener("keyup", Y), window.removeEventListener("blur", N);
    };
  }, [
    e,
    Q,
    i,
    st,
    t,
    n,
    c,
    m,
    A,
    b,
    M,
    U,
    V,
    rt,
    Tt
  ]);
  const Oe = tt(
    (d, Y, N) => {
      var wt;
      const k = Ot(), z = Ot(), It = d.ports.find((Ut) => Ut.id === Y), at = ((wt = It == null ? void 0 : It.label) == null ? void 0 : wt.toLowerCase()) || "", Kt = at === "in" || at.startsWith("in_") || at.endsWith("_in"), pt = at === "out" || at.startsWith("out_") || at.endsWith("_out"), ht = Kt ? !0 : pt ? !1 : s === "BT" && N === "bottom" || s === "TB" && N === "top" || s === "LR" && N === "left" || s === "RL" && N === "right";
      E && a ? (E({
        id: k,
        type: d.type || "FlowTask",
        label: `New ${d.type || "Task"}`,
        parentId: d.parentId ?? null
      }), ht ? a(k, d.id, z) : a(d.id, k, z)) : t({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: d,
          position: N,
          portId: Y,
          direction: s,
          suggestedNewNodeId: k,
          suggestedNewEdgeId: z
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [k] }
      });
    },
    [s, t, E, a]
  ), ze = tt(
    (d) => {
      const Y = Ot(), N = Ot(), k = Ot(), z = e.nodes[d.sourceId], It = (z == null ? void 0 : z.type) || "FlowTask";
      E && a && b ? (b(d.id), E({
        id: Y,
        type: It,
        label: `New ${It}`,
        parentId: (z == null ? void 0 : z.parentId) ?? null
      }), a(d.sourceId, Y, N), a(Y, d.targetId, k)) : t({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: d,
          direction: s,
          suggestedNewNodeId: Y,
          suggestedNewEdge1Id: N,
          suggestedNewEdge2Id: k
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [Y] }
      });
    },
    [s, e.nodes, t, E, a, b]
  );
  vt(() => {
    let d = !1, Y = 16 / 9;
    if (T.current) {
      const k = T.current.getBoundingClientRect();
      k.width > 0 && k.height > 0 && (Y = k.width / k.height);
    }
    const N = {
      direction: s,
      aspectRatio: Y,
      ...C
    };
    return O.execute(e, it, N).then((k) => {
      d || R(k);
    }), () => {
      d = !0;
    };
  }, [e, it, O, s, C]);
  const je = (d) => {
    const Y = d.target;
    if (!(Y.closest(".sysflow-controls-panel") || Y.closest(".sysflow-port-modal-backdrop") || Y.closest(".sysflow-drawing-banner")) && (Lt.current.set(d.pointerId, {
      x: d.clientX,
      y: d.clientY,
      pointerType: d.pointerType
    }), Lt.current.size === 2)) {
      nt(), Rt(!1), Zt(null), Dt.current = null;
      const N = Array.from(Lt.current.values()), k = Math.hypot(N[1].x - N[0].x, N[1].y - N[0].y) || 1, z = (N[0].x + N[1].x) / 2, It = (N[0].y + N[1].y) / 2, at = q(z, It);
      kt.current = {
        startDist: k,
        startZoom: _.zoom,
        worldMidX: at.x,
        worldMidY: at.y
      };
    }
  }, Je = (d) => {
    if (Lt.current.has(d.pointerId) && (Lt.current.set(d.pointerId, {
      x: d.clientX,
      y: d.clientY,
      pointerType: d.pointerType
    }), kt.current && Lt.current.size === 2)) {
      d.stopPropagation();
      const Y = Array.from(Lt.current.values()), N = Math.hypot(Y[1].x - Y[0].x, Y[1].y - Y[0].y) || 1, k = (Y[0].x + Y[1].x) / 2, z = (Y[0].y + Y[1].y) / 2, It = kt.current.startZoom * (N / kt.current.startDist);
      Ct(
        kt.current.worldMidX,
        kt.current.worldMidY,
        k,
        z,
        It
      );
    }
  }, ye = (d) => {
    if (Lt.current.delete(d.pointerId), kt.current && Lt.current.size < 2)
      if (kt.current = null, d.pointerType === "touch" && (Wt.current = null), Lt.current.size === 1) {
        const Y = Array.from(Lt.current.values())[0];
        L(Y.x, Y.y), Rt(!0);
      } else
        nt(), Rt(!1);
  }, Ue = (d) => {
    if (kt.current) return;
    const Y = d.target, N = Y === T.current || Y.classList.contains("sysflow-viewport") || Y.classList.contains("sysflow-dom-layer") || Y.tagName.toLowerCase() === "svg";
    if (ne(d, N)) {
      d.currentTarget.setPointerCapture(d.pointerId), L(d.clientX, d.clientY), Rt(!0);
      return;
    }
    if (d.button === 0 && N) {
      d.currentTarget.setPointerCapture(d.pointerId);
      const k = q(d.clientX, d.clientY);
      Dt.current = { x: d.clientX, y: d.clientY }, Be(d.clientX, d.clientY), Zt({
        startX: k.x,
        startY: k.y,
        currentX: k.x,
        currentY: k.y
      }), M || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, $e = (d) => {
    if (!kt.current)
      if (d.pointerType !== "touch" && Ce(d.clientX, d.clientY), M && V && ot(q(d.clientX, d.clientY)), et.current)
        W(d.clientX, d.clientY);
      else if (ct) {
        const Y = q(d.clientX, d.clientY);
        Zt(
          (N) => N ? { ...N, currentX: Y.x, currentY: Y.y } : null
        );
      } else !M && St && Ve(d);
  }, _e = (d) => {
    if (Vt.current = null, qt(!1), d.pointerType === "touch" && (Wt.current = null), d.currentTarget.hasPointerCapture(d.pointerId) && d.currentTarget.releasePointerCapture(d.pointerId), et.current && (nt(), Rt(!1)), ct) {
      const Y = Math.min(ct.startX, ct.currentX), N = Math.min(ct.startY, ct.currentY), k = Math.max(ct.startX, ct.currentX), z = Math.max(ct.startY, ct.currentY), It = Dt.current, Kt = (It ? Math.hypot(d.clientX - It.x, d.clientY - It.y) : 0) > 5 || k - Y > 4 || z - N > 4;
      if (M) {
        if (!Kt)
          Tt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (V) {
          const pt = [];
          for (const [Gt, ht] of Object.entries(Q.nodes))
            Gt !== V.nodeId && ht.x < k && ht.x + ht.width > Y && ht.y < z && ht.y + ht.height > N && pt.push(Gt);
          pt.length > 0 && jt(V, pt);
        }
      } else if (Kt) {
        const pt = [];
        for (const [Gt, ht] of Object.entries(Q.nodes))
          ht.x < k && ht.x + ht.width > Y && ht.y < z && ht.y + ht.height > N && pt.push(Gt);
        for (const [Gt, ht] of Object.entries(Q.containers))
          ht.x < k && ht.x + ht.width > Y && ht.y < z && ht.y + ht.height > N && pt.push(Gt);
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: pt } });
      }
      Zt(null), Dt.current = null;
    }
    !M && St && Ie(d);
  }, qe = l ?? (C == null ? void 0 : C.mode) === "flow", tg = (y ?? l ?? (C == null ? void 0 : C.mode) === "flow") && !M, eg = Object.values(e.containers), gg = o === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", og = de(() => ({
    outline: "none",
    ...Vg(w),
    ...I
  }), [w, I]);
  return /* @__PURE__ */ ut(
    "div",
    {
      ref: T,
      className: `sysflow-canvas ${gg} ${M ? "sysflow-drawing-edge" : ""} ${Pt === "pan" || ve ? "sysflow-tool-pan" : ""} ${Ne ? "sysflow-is-panning" : ""} ${v}`,
      "data-theme": o,
      style: og,
      onContextMenu: (d) => d.preventDefault(),
      onPointerDownCapture: je,
      onPointerMoveCapture: Je,
      onPointerUpCapture: ye,
      onPointerCancelCapture: ye,
      onPointerDown: Ue,
      onPointerMove: $e,
      onPointerUp: _e,
      onPointerLeave: () => {
        X === "always" && !St && !ct && !V && (Wt.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ j(
          Eg,
          {
            graph: e,
            registerMeasureElement: D,
            nodeTypes: G,
            containerTypes: S
          }
        ),
        M && /* @__PURE__ */ j(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (d) => d.stopPropagation(),
            children: /* @__PURE__ */ j("span", { children: V ? `Source: "${((we = e.nodes[V.nodeId]) == null ? void 0 : we.label) || V.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
          }
        ),
        /* @__PURE__ */ ut(
          "div",
          {
            className: "sysflow-controls-panel",
            onPointerDown: (d) => d.stopPropagation(),
            children: [
              /* @__PURE__ */ j(
                "button",
                {
                  type: "button",
                  onClick: (d) => {
                    d.currentTarget.blur(), ft();
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom In (+)",
                  children: "+"
                }
              ),
              /* @__PURE__ */ j(
                "button",
                {
                  type: "button",
                  onClick: (d) => {
                    d.currentTarget.blur(), bt();
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom Out (-)",
                  children: "−"
                }
              ),
              /* @__PURE__ */ j(
                "button",
                {
                  type: "button",
                  onClick: (d) => {
                    d.currentTarget.blur(), st(Q);
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom to Fit (F)",
                  children: "Fit"
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ ut(
          "div",
          {
            className: "sysflow-viewport",
            style: {
              transform: `translate(${_.x}px, ${_.y}px) scale(${_.zoom})`
            },
            children: [
              ct && /* @__PURE__ */ j(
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
              M && Jt && gt && /* @__PURE__ */ ut("svg", { className: "sysflow-edge-layer", style: { pointerEvents: "none", zIndex: 80 }, children: [
                /* @__PURE__ */ j(
                  "line",
                  {
                    x1: Jt.x,
                    y1: Jt.y,
                    x2: gt.x,
                    y2: gt.y,
                    stroke: "var(--sysflow-edge-selected, #38bdf8)",
                    strokeWidth: 2,
                    strokeDasharray: "6 4"
                  }
                ),
                /* @__PURE__ */ j(
                  "circle",
                  {
                    cx: Jt.x,
                    cy: Jt.y,
                    r: 4,
                    fill: "var(--sysflow-edge-selected, #38bdf8)"
                  }
                )
              ] }),
              /* @__PURE__ */ j(
                "div",
                {
                  className: "sysflow-containers-layer",
                  style: { position: "absolute", zIndex: 1, pointerEvents: "none" },
                  children: eg.map((d) => {
                    const Y = Q.containers[d.id];
                    if (!Y) return null;
                    const N = Object.values(e.nodes).some((k) => k.parentId === d.id) || Object.values(e.containers).some((k) => k.parentId === d.id);
                    return /* @__PURE__ */ j(
                      vg,
                      {
                        container: d,
                        layout: Y,
                        selected: i.includes(d.id),
                        isHovered: We === d.id,
                        hasChildren: N,
                        customRenderer: d.type ? S == null ? void 0 : S[d.type] : void 0,
                        onToggleCollapse: (k, z) => {
                          M || t({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: k, collapsed: z }
                          });
                        },
                        onPointerDown: (k, z) => {
                          if (!ne(z, !1)) {
                            if (M) {
                              z.stopPropagation();
                              return;
                            }
                            fe(k, z);
                          }
                        },
                        onClick: (k) => {
                          k.stopPropagation(), !(M || Pt === "pan" || Nt.current) && (he() || t({
                            type: "SELECTION_CHANGE",
                            payload: { selectedIds: [d.id] }
                          }));
                        }
                      },
                      d.id
                    );
                  })
                }
              ),
              /* @__PURE__ */ j(
                Pg,
                {
                  graph: e,
                  layout: Q,
                  selectedIds: i,
                  direction: s,
                  showArrows: B,
                  routing: h,
                  portOptions: dt,
                  enableEdgeQuickAdd: tg,
                  onInsertNodeOnEdge: ze,
                  onEdgeClick: (d) => {
                    M || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [d] } });
                  }
                }
              ),
              /* @__PURE__ */ j(
                "div",
                {
                  className: "sysflow-nodes-layer",
                  style: { position: "absolute", zIndex: 10, pointerEvents: "none" },
                  children: Object.values(e.nodes).map((d) => {
                    const Y = Q.nodes[d.id];
                    return Y ? /* @__PURE__ */ j(
                      Qg,
                      {
                        node: d,
                        layout: Y,
                        direction: s,
                        edges: e.edges,
                        portOptions: dt,
                        selected: i.includes(d.id),
                        isDrawingEdge: M,
                        isDrawingSource: (V == null ? void 0 : V.nodeId) === d.id,
                        customRenderer: d.type ? G == null ? void 0 : G[d.type] : void 0,
                        enableQuickAdd: qe,
                        onAddConnectedNode: Oe,
                        onPointerDown: (N, k) => {
                          ne(k, !1) || fe(N, k);
                        },
                        onClick: (N) => {
                          if (N.stopPropagation(), !(Pt === "pan" || Nt.current) && !he()) {
                            if (M) {
                              Fe(d, N.clientX, N.clientY);
                              return;
                            }
                            t({
                              type: "SELECTION_CHANGE",
                              payload: { selectedIds: [d.id] }
                            }), g == null || g(d.id, d);
                          }
                        }
                      },
                      d.id
                    ) : null;
                  })
                }
              ),
              !M && St && /* @__PURE__ */ j(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${St.ghostPosition.x}px, ${St.ghostPosition.y}px)`,
                    width: `${((me = it.get(St.draggedEntity.id)) == null ? void 0 : me.width) || 200}px`,
                    height: `${((be = it.get(St.draggedEntity.id)) == null ? void 0 : be.height) || 64}px`
                  },
                  children: /* @__PURE__ */ ut("div", { style: { padding: "8px 12px", fontWeight: 600 }, children: [
                    St.draggedEntity.label,
                    St.draggedEntities.length > 1 && /* @__PURE__ */ ut("span", { style: { marginLeft: 8, opacity: 0.75, fontSize: "0.85em" }, children: [
                      "+",
                      St.draggedEntities.length - 1,
                      " more"
                    ] })
                  ] })
                }
              )
            ]
          }
        ),
        U && /* @__PURE__ */ j(
          "div",
          {
            className: "sysflow-port-modal-backdrop",
            onPointerDown: (d) => d.stopPropagation(),
            onClick: (d) => {
              d.stopPropagation(), At(null);
            },
            children: /* @__PURE__ */ ut(
              "div",
              {
                className: "sysflow-port-modal",
                onClick: (d) => d.stopPropagation(),
                children: [
                  /* @__PURE__ */ ut("div", { className: "sysflow-port-modal-header", children: [
                    /* @__PURE__ */ j("h4", { style: { margin: 0, fontSize: 15 }, children: U.role === "source" ? "Select Source Port" : "Select Destination Port" }),
                    /* @__PURE__ */ ut("span", { style: { fontSize: 12, color: "var(--sysflow-node-subtext)" }, children: [
                      "Node: ",
                      /* @__PURE__ */ j("strong", { children: U.node.label }),
                      U.remainingDestNodeIds && U.remainingDestNodeIds.length > 0 && /* @__PURE__ */ ut(Ae, { children: [
                        " (",
                        U.remainingDestNodeIds.length,
                        " more queued)"
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ j("div", { className: "sysflow-port-modal-list", children: U.candidatePorts.map((d) => {
                    var Y;
                    return /* @__PURE__ */ ut(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-port-modal-option",
                        onClick: () => Re(d),
                        children: [
                          /* @__PURE__ */ j("span", { style: { fontWeight: 600 }, children: d.label }),
                          /* @__PURE__ */ ut("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                            d.side ? `side: ${d.side}` : d.id,
                            (Y = d.data) != null && Y.busWidth ? ` • ${String(d.data.busWidth)}` : ""
                          ] })
                        ]
                      },
                      d.id
                    );
                  }) }),
                  /* @__PURE__ */ ut("div", { className: "sysflow-port-modal-footer", children: [
                    U.role === "destination" && U.remainingDestNodeIds && U.remainingDestNodeIds.length > 0 && /* @__PURE__ */ j(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => {
                          const d = U.source, Y = U.remainingDestNodeIds;
                          At(null), jt(d, Y);
                        },
                        children: "Skip Node"
                      }
                    ),
                    /* @__PURE__ */ j(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => At(null),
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
  vg as GraphContainer,
  Pg as GraphEdgeLayer,
  Qg as GraphNode,
  Xg as GraphPortLayer,
  Lg as ReparentStrategy,
  Kg as SugiyamaEngine,
  jg as SysFlowCanvas,
  Zg as WorkerBridge,
  Mt as computeEntityPortLocations,
  Se as pruneDanglingEdges,
  Pe as resolveEffectiveEntityId,
  Vg as themeTokensToStyle,
  kg as useCanvasTransform,
  Yg as useDragGesture,
  zg as useGraphHistory,
  xg as useMeasurement
};
