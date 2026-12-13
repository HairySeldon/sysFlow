var Ig = Object.defineProperty;
var ng = (e, t, g) => t in e ? Ig(e, t, { enumerable: !0, configurable: !0, writable: !0, value: g }) : e[t] = g;
var Ut = (e, t, g) => ng(e, typeof t != "symbol" ? t + "" : t, g);
import { useState as bt, useRef as Bt, useCallback as et, useEffect as Pt, useMemo as ie } from "react";
import { jsxs as at, jsx as U, Fragment as re } from "react/jsx-runtime";
function sg(e, t, g, r) {
  const I = (h) => {
    const u = g.find(
      (c) => c.sourceId === t && c.sourcePortId === h || c.targetId === t && c.targetPortId === h
    );
    if (!u) return null;
    const n = u.sourceId === t ? u.targetId : u.sourceId, C = r[n];
    return C ? { x: C.x + C.width / 2, y: C.y + C.height / 2 } : null;
  };
  ["left", "right"].forEach((h) => {
    e[h].sort((u, n) => {
      var f, B;
      const C = ((f = I(u.id)) == null ? void 0 : f.y) ?? 0, c = ((B = I(n.id)) == null ? void 0 : B.y) ?? 0;
      return C - c;
    });
  }), ["top", "bottom"].forEach((h) => {
    e[h].sort((u, n) => {
      var f, B;
      const C = ((f = I(u.id)) == null ? void 0 : f.x) ?? 0, c = ((B = I(n.id)) == null ? void 0 : B.x) ?? 0;
      return C - c;
    });
  });
}
function Cg(e, t, g, r, I, h) {
  if (!I || !h)
    return g ? "left" : "right";
  const u = r.find(
    (B) => g ? B.targetId === e && B.targetPortId === t : B.sourceId === e && B.sourcePortId === t
  );
  if (!u) return g ? "left" : "right";
  const n = g ? u.sourceId : u.targetId, C = I[n];
  if (!C) return g ? "left" : "right";
  const c = C.x + C.width / 2 - (h.x + h.width / 2), f = C.y + C.height / 2 - (h.y + h.height / 2);
  return Math.abs(c) > Math.abs(f) ? c > 0 ? "right" : "left" : f > 0 ? "bottom" : "top";
}
function Mt(e, t, g = "LR", r, I) {
  const h = /* @__PURE__ */ new Map();
  if (!e || !t || !e.ports || e.ports.length === 0)
    return h;
  const u = (I == null ? void 0 : I.direction) || g, n = u === "TB" || u === "BT", C = (I == null ? void 0 : I.mode) || (n ? "strict-flow" : "perimeter-optimized"), c = r ? Array.isArray(r) ? r : Object.values(r) : [], f = {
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
    let H = w.side || "auto";
    if (H !== "auto") {
      f[H].push(w);
      return;
    }
    if (C === "strict-flow") {
      const W = B.has(w.id) || w.label.toLowerCase().includes("in");
      switch (u) {
        case "BT":
          H = W ? "bottom" : "top";
          break;
        case "TB":
          H = W ? "top" : "bottom";
          break;
        case "RL":
          H = W ? "right" : "left";
          break;
        case "LR":
        default:
          H = W ? "left" : "right";
          break;
      }
    } else
      H = Cg(
        e.id,
        w.id,
        B.has(w.id),
        c,
        I == null ? void 0 : I.nodeLayouts,
        t
      );
    f[H].push(w);
  }), C === "perimeter-optimized" && (I != null && I.nodeLayouts) && sg(f, e.id, c, I.nodeLayouts);
  const G = (w, H) => {
    const W = w.length;
    w.forEach((d, o) => {
      let y = 0, s = 0;
      H === "left" || H === "right" ? (s = t.height / (W + 1) * (o + 1), y = H === "left" ? 0 : t.width) : (y = t.width / (W + 1) * (o + 1), s = H === "top" ? 0 : t.height), h.set(d.id, {
        portId: d.id,
        side: H,
        localX: y,
        localY: s,
        worldX: t.x + y,
        worldY: t.y + s
      });
    });
  };
  return G(f.left, "left"), G(f.right, "right"), G(f.top, "top"), G(f.bottom, "bottom"), h;
}
function me(e) {
  const t = {}, g = (r) => {
    var h;
    const I = e.nodes[r];
    return new Set(((h = I == null ? void 0 : I.ports) == null ? void 0 : h.map((u) => u.id)) || []);
  };
  for (const [r, I] of Object.entries(e.edges)) {
    const h = g(I.sourceId), u = g(I.targetId), n = h.has(I.sourcePortId), C = u.has(I.targetPortId);
    n && C && (t[r] = I);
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
    const { layers: g, adjList: r, inAdjList: I, dummyIds: h, getBreadth: u, secondaryGap: n, getGap: C } = t, c = /* @__PURE__ */ new Map();
    if (g.length === 0) return c;
    const f = /* @__PURE__ */ new Map();
    g.forEach((s) => s.forEach((l, b) => f.set(l, b)));
    const B = (s, l) => h.has(s) && h.has(l), G = /* @__PURE__ */ new Set();
    for (let s = 0; s < g.length - 1; s++) {
      const l = g[s], b = g[s + 1];
      let p = 0, K = 0;
      for (let Y = 0; Y < b.length; Y++) {
        const a = b[Y];
        let m = null;
        if (h.has(a)) {
          for (const A of I.get(a) || [])
            if (B(A, a)) {
              m = A;
              break;
            }
        }
        if (Y === b.length - 1 || m !== null) {
          const A = m !== null ? f.get(m) : l.length - 1;
          for (let S = K; S <= Y; S++) {
            const D = b[S];
            for (const Z of I.get(D) || []) {
              const v = f.get(Z);
              v !== void 0 && (v < p || v > A) && !B(Z, D) && G.add(`${Z}->${D}`);
            }
          }
          K = Y + 1, p = A;
        }
      }
    }
    const w = (s, l) => G.has(`${s}->${l}`) || G.has(`${l}->${s}`), H = (s, l) => {
      const b = C ? C(s, l) : n;
      return u(s) / 2 + b + u(l) / 2;
    }, W = (s, l) => {
      const b = s === "down" ? [...g] : [...g].reverse(), p = l === "left" ? b : b.map((Q) => [...Q].reverse()), K = s === "down" ? I : r, Y = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
      p.forEach((Q, V) => {
        Q.forEach((nt, st) => {
          Y.set(nt, st), a.set(nt, V);
        });
      });
      const m = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map();
      for (const Q of p)
        for (const V of Q)
          m.set(V, V), A.set(V, V);
      for (let Q = 1; Q < p.length; Q++) {
        const V = new Set(p[Q - 1]);
        let nt = -1;
        for (const st of p[Q]) {
          const ft = Array.from(K.get(st) || []).filter((dt) => V.has(dt)).sort((dt, x) => Y.get(dt) - Y.get(x)), tt = ft.length;
          if (tt === 0) continue;
          const yt = Math.floor((tt - 1) / 2), Kt = Math.floor(tt / 2), it = yt === Kt ? [yt] : [yt, Kt];
          for (const dt of it) {
            const x = ft[dt], P = Y.get(x);
            if (A.get(st) === st && !w(x, st) && nt < P) {
              A.set(x, st), m.set(st, m.get(x)), A.set(st, m.get(st)), nt = P;
              break;
            }
          }
        }
      }
      const S = /* @__PURE__ */ new Map(), D = /* @__PURE__ */ new Map(), Z = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map();
      for (const Q of p)
        for (const V of Q)
          S.set(V, V), D.set(V, 1 / 0), m.get(V) === V && v.set(V, /* @__PURE__ */ new Set());
      const F = (Q) => {
        if (Z.has(Q)) return;
        Z.set(Q, 0);
        let V = Q;
        do {
          const nt = Y.get(V);
          if (nt > 0) {
            const st = p[a.get(V)][nt - 1], ft = m.get(st);
            F(ft), S.get(Q) === Q && S.set(Q, S.get(ft));
            const tt = H(st, V);
            Z.set(Q, Math.max(Z.get(Q), Z.get(ft) + tt)), ft !== Q && v.get(ft).add(Q);
          }
          V = A.get(V);
        } while (V !== Q);
      };
      for (const Q of p)
        for (const V of Q)
          m.get(V) === V && F(V);
      const E = Array.from(v.keys()), J = /* @__PURE__ */ new Set(), $ = [], M = (Q) => {
        if (!J.has(Q)) {
          J.add(Q);
          for (const V of v.get(Q) || []) M(V);
          $.push(Q);
        }
      };
      for (const Q of E) M(Q);
      for (const Q of $) {
        if (v.get(Q).size === 0) continue;
        let V = 1 / 0, nt = Q;
        do {
          const st = p[a.get(nt)], ft = Y.get(nt);
          if (ft < st.length - 1) {
            const tt = st[ft + 1], yt = m.get(tt);
            if (yt !== Q) {
              const Kt = Z.get(yt) - Z.get(Q) - H(nt, tt);
              V = Math.min(V, Kt);
            }
          }
          nt = A.get(nt);
        } while (nt !== Q);
        V > 0 && Number.isFinite(V) && (S.get(Q) !== Q || E.every((st) => !v.get(st).has(Q))) && Z.set(Q, Z.get(Q) + V);
      }
      const _ = /* @__PURE__ */ new Map();
      for (const Q of p)
        for (const V of Q) {
          const nt = Z.get(m.get(V));
          _.set(V, l === "left" ? nt : -nt);
        }
      return _;
    }, d = [
      { centers: W("down", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: W("down", "right"), hDir: "right", minL: 0, maxR: 0 },
      { centers: W("up", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: W("up", "right"), hDir: "right", minL: 0, maxR: 0 }
    ];
    let o = 1 / 0, y = d[0];
    for (const s of d) {
      let l = 1 / 0, b = -1 / 0;
      for (const [K, Y] of s.centers.entries()) {
        const a = u(K) / 2;
        l = Math.min(l, Y - a), b = Math.max(b, Y + a);
      }
      s.minL = l, s.maxR = b;
      const p = b - l;
      p < o && (o = p, y = s);
    }
    for (const s of d) {
      const l = s.hDir === "left" ? y.minL - s.minL : y.maxR - s.maxR;
      if (l !== 0)
        for (const [b, p] of s.centers.entries())
          s.centers.set(b, p + l);
    }
    for (const s of g)
      for (const l of s) {
        const b = d.map((K) => K.centers.get(l)).sort((K, Y) => K - Y), p = (b[1] + b[2]) / 2;
        c.set(l, p - u(l) / 2);
      }
    return c;
  }
  static assignDynamicPortSides(t, g, r) {
    var h, u;
    const I = (n) => g[n] || r[n];
    for (const n of Object.values(t.edges)) {
      const C = I(n.sourceId), c = I(n.targetId);
      if (!C || !c) continue;
      const f = t.nodes[n.sourceId] || t.containers[n.sourceId], B = t.nodes[n.targetId] || t.containers[n.targetId], G = c.x + c.width / 2 - (C.x + C.width / 2), w = c.y + c.height / 2 - (C.y + C.height / 2), H = Math.abs(G) > Math.abs(w) * 1.25, W = (h = f == null ? void 0 : f.ports) == null ? void 0 : h.find((o) => o.id === n.sourcePortId);
      W && (!W.side || W.side === "auto") && (H ? W.side = G >= 0 ? "right" : "left" : W.side = w >= 0 ? "bottom" : "top");
      const d = (u = B == null ? void 0 : B.ports) == null ? void 0 : u.find((o) => o.id === n.targetPortId);
      d && (!d.side || d.side === "auto") && (H ? d.side = G >= 0 ? "left" : "right" : d.side = w >= 0 ? "top" : "bottom");
    }
  }
}
const Se = 22, Ke = 18, pe = 38, de = 210, Ge = 36, ig = 180, dg = 54, Ze = 260, Le = 160;
class le {
  static execute(t, g, r) {
    var d;
    const I = {}, h = {}, u = (o) => {
      var l, b, p, K, Y;
      const y = !!t.containers[o], s = !!((l = t.containers[o]) != null && l.collapsed);
      return y && s ? { width: de, height: Ge } : y && !s ? {
        width: ((b = r.get(o)) == null ? void 0 : b.width) || Ze,
        height: ((p = r.get(o)) == null ? void 0 : p.height) || Le
      } : {
        width: ((K = r.get(o)) == null ? void 0 : K.width) || ig,
        height: ((Y = r.get(o)) == null ? void 0 : Y.height) || dg
      };
    }, n = /* @__PURE__ */ new Map();
    for (const [o, y] of Object.entries(t.nodes)) {
      const s = y.parentId ?? null;
      n.has(s) || n.set(s, []), n.get(s).push(o);
    }
    for (const [o, y] of Object.entries(t.containers)) {
      const s = y.parentId ?? null;
      n.has(s) || n.set(s, []), n.get(s).push(o);
    }
    const C = le.getContainerDepths(t), c = Object.keys(t.containers).sort(
      (o, y) => (C.get(y) || 0) - (C.get(o) || 0)
    ), f = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map(), G = (o) => f.has(o) ? f.get(o) : u(o);
    for (const o of c) {
      if (!!((d = t.containers[o]) != null && d.collapsed)) {
        f.set(o, {
          width: de,
          height: Ge
        });
        continue;
      }
      const s = n.get(o) || [];
      if (s.length === 0) {
        f.set(o, {
          width: Ze,
          height: Le
        });
        continue;
      }
      const l = g.arrange(o, s, t, G);
      for (const K of l.boxes)
        B.set(K.id, K);
      const b = Math.max(l.width + Se * 2, de), p = l.height + pe + Ke * 2;
      f.set(o, { width: b, height: p });
    }
    const w = n.get(null) || [];
    let H = [];
    w.length > 0 && (H = g.arrange(null, w, t, G).boxes.map((y) => ({
      ...y,
      localX: y.localX + 60,
      localY: y.localY + 60
    })));
    const W = (o, y, s, l, b) => {
      var Y;
      const p = !!t.containers[o], K = { id: o, x: y, y: s, width: l, height: b };
      if (p) {
        if (h[o] = K, (Y = t.containers[o]) != null && Y.collapsed) return;
        const a = y + Se, m = s + pe + Ke, A = n.get(o) || [];
        for (const S of A) {
          const D = B.get(S);
          D && W(
            S,
            a + D.localX,
            m + D.localY,
            D.width,
            D.height
          );
        }
      } else
        I[o] = K;
    };
    for (const o of H)
      W(o.id, o.localX, o.localY, o.width, o.height);
    return Ae.assignDynamicPortSides(t, I, h), { nodes: I, containers: h };
  }
  static getContainerDepths(t) {
    const g = /* @__PURE__ */ new Map(), r = (I) => {
      var n;
      if (g.has(I)) return g.get(I);
      const h = (n = t.containers[I]) == null ? void 0 : n.parentId;
      if (!h || !t.containers[h])
        return g.set(I, 0), 0;
      const u = 1 + r(h);
      return g.set(I, u), u;
    };
    for (const I of Object.keys(t.containers))
      r(I);
    return g;
  }
}
const Qt = 32, ke = 24;
class cg {
  constructor(t = 1.55) {
    this.targetAspect = t;
  }
  arrange(t, g, r, I) {
    if (g.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const h = g.map((n) => {
      const C = I(n);
      return { id: n, width: C.width, height: C.height };
    }), u = this.findBestTightPacking(h, this.targetAspect);
    return { width: u.width, height: u.height, boxes: u.boxes };
  }
  findBestTightPacking(t, g) {
    if (t.length === 1)
      return {
        width: t[0].width,
        height: t[0].height,
        boxes: [{ id: t[0].id, localX: 0, localY: 0, width: t[0].width, height: t[0].height }],
        score: 0
      };
    const r = t.reduce((B, G) => B + G.width * G.height, 0), I = Math.max(...t.map((B) => B.width)), h = [...t].sort((B, G) => G.width - B.width), u = /* @__PURE__ */ new Set(), n = t.reduce((B, G) => B + G.width, 0) + (t.length - 1) * Qt;
    u.add(n), u.add(I);
    const C = Math.max(I, Math.sqrt(r * g));
    u.add(C), u.add(C * 0.85), u.add(C * 1.15);
    const c = Math.min(t.length, 6);
    for (let B = 2; B <= c; B++) {
      let G = 0;
      for (let w = 0; w < B && w < h.length; w++)
        G += h[w].width;
      G += (B - 1) * Qt, G >= I && u.add(G);
    }
    let f = null;
    for (const B of u) {
      const G = this.simulateSkylinePacking(t, B), w = G.width * G.height, H = Math.max(0, w - r), W = G.width / Math.max(1, G.height), d = Math.abs(Math.log(W / g)), o = H / r * 2 + d * 0.25;
      G.score = o, (!f || o < f.score) && (f = G);
    }
    return f;
  }
  simulateSkylinePacking(t, g) {
    const r = [...t].sort((C, c) => c.height - C.height), I = [{ x: 0, width: g, y: 0 }], h = [];
    for (const C of r) {
      let c = 1 / 0, f = -1;
      for (let o = 0; o < I.length; o++) {
        if (I[o].x + C.width > g) continue;
        let s = 0, l = 0;
        for (let b = o; b < I.length && l < C.width; b++)
          s = Math.max(s, I[b].y), l += I[b].width;
        s < c && (c = s, f = o);
      }
      if (f === -1) {
        const o = Math.max(...I.map((s) => s.y)), y = o === 0 ? 0 : o + ke;
        h.push({ id: C.id, localX: 0, localY: y, width: C.width, height: C.height }), I.length = 0, I.push({ x: 0, width: C.width + Qt, y: y + C.height }), g > C.width + Qt && I.push({
          x: C.width + Qt,
          width: g - (C.width + Qt),
          y: 0
        });
        continue;
      }
      const B = I[f].x, G = c === 0 ? 0 : c + ke;
      h.push({ id: C.id, localX: B, localY: G, width: C.width, height: C.height });
      const w = C.width + Qt, H = G + C.height, W = { x: B, width: w, y: H }, d = [];
      for (const o of I)
        o.x + o.width <= B || o.x >= B + w ? d.push(o) : (o.x < B && d.push({ x: o.x, width: B - o.x, y: o.y }), o.x + o.width > B + w && d.push({
          x: B + w,
          width: o.x + o.width - (B + w),
          y: o.y
        }));
      d.push(W), d.sort((o, y) => o.x - y.x), I.length = 0, I.push(...d);
    }
    const u = Math.max(...h.map((C) => C.localX + C.width), 0), n = Math.max(...h.map((C) => C.localY + C.height), 0);
    return { width: u, height: n, boxes: h, score: 0 };
  }
}
class ae {
  static decouple(t, g) {
    const r = Object.values(t.edges).filter(
      (I) => g.has(I.sourceId) && g.has(I.targetId)
    );
    return ae.decoupleSubgraph(Array.from(g), r);
  }
  static decoupleSubgraph(t, g) {
    const r = new Set(t), I = /* @__PURE__ */ new Map();
    for (const c of t)
      I.set(c, /* @__PURE__ */ new Set());
    for (const c of g)
      c.sourceId !== c.targetId && r.has(c.sourceId) && r.has(c.targetId) && I.get(c.sourceId).add(c.targetId);
    const h = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), C = (c) => {
      h.add(c), u.add(c);
      const f = Array.from(I.get(c) || []);
      for (const B of f)
        h.has(B) ? u.has(B) && (I.get(c).delete(B), I.get(B).add(c), n.add(`${c}->${B}`)) : C(B);
      u.delete(c);
    };
    for (const c of t)
      h.has(c) || C(c);
    return {
      adjList: I,
      reversedEdges: n,
      allEntityIds: [...t]
    };
  }
}
class rg {
  static assignLayers(t, g, r = "asap") {
    var u;
    const I = /* @__PURE__ */ new Map();
    if (r === "alap") {
      const n = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map();
      for (const G of t)
        n.set(G, 0), C.set(G, []);
      for (const [G, w] of g.entries()) {
        n.set(G, w.size);
        for (const H of w)
          (u = C.get(H)) == null || u.push(G);
      }
      const c = /* @__PURE__ */ new Map(), f = t.filter((G) => (n.get(G) || 0) === 0);
      for (const G of f) c.set(G, 0);
      for (; f.length > 0; ) {
        const G = f.shift(), w = c.get(G) || 0;
        for (const H of C.get(G) || []) {
          c.set(H, Math.max(c.get(H) || 0, w + 1));
          const W = (n.get(H) || 1) - 1;
          n.set(H, W), W === 0 && f.push(H);
        }
      }
      let B = 0;
      for (const G of c.values()) B = Math.max(B, G);
      for (const G of t) {
        const w = c.get(G) ?? B;
        I.set(G, B - w);
      }
    } else {
      const n = /* @__PURE__ */ new Map();
      for (const c of t) n.set(c, 0);
      for (const c of g.values())
        for (const f of c)
          n.set(f, (n.get(f) || 0) + 1);
      const C = [];
      for (const c of t)
        (n.get(c) || 0) === 0 && (I.set(c, 0), C.push(c));
      for (; C.length > 0; ) {
        const c = C.shift(), f = I.get(c) || 0;
        for (const B of g.get(c) || []) {
          I.set(B, Math.max(I.get(B) ?? 0, f + 1));
          const G = (n.get(B) || 1) - 1;
          n.set(B, G), G === 0 && C.push(B);
        }
      }
      for (const c of t)
        I.has(c) || I.set(c, 0);
    }
    const h = /* @__PURE__ */ new Map();
    for (const [n, C] of I.entries())
      h.has(C) || h.set(C, []), h.get(C).push(n);
    return h;
  }
}
const Ag = 70, kt = 28, xe = 48, He = 60, Yt = 22, vt = 18, $t = 38, ee = 210, lg = 36, ag = 260, ug = 160, hg = 180, fg = 54;
class Bg {
  static execute(t, g, r = {}) {
    const I = {}, h = {}, u = r.direction ?? "TB", n = u === "TB" || u === "BT", C = bg(t), c = [], f = /* @__PURE__ */ new Set();
    for (const o of Object.keys(t.nodes))
      Ye(o, t) || (c.push(o), f.add(o));
    for (const [o, y] of Object.entries(t.containers)) {
      if (Ye(o, t)) continue;
      const s = C.get(o) || [];
      (y.collapsed || s.length === 0) && (c.push(o), f.add(o));
    }
    if (c.length === 0)
      return { nodes: I, containers: h };
    const B = (o) => {
      var s, l, b, p;
      const y = t.containers[o];
      return y ? y.collapsed ? { width: ee, height: lg } : {
        width: ((s = g.get(o)) == null ? void 0 : s.width) || ag,
        height: ((l = g.get(o)) == null ? void 0 : l.height) || ug
      } : {
        width: ((b = g.get(o)) == null ? void 0 : b.width) || hg,
        height: ((p = g.get(o)) == null ? void 0 : p.height) || fg
      };
    }, G = [], w = /* @__PURE__ */ new Set();
    for (const o of Object.values(t.edges)) {
      const y = Ee(o.sourceId, f, C, t), s = Ee(o.targetId, f, C, t);
      if (y && s && y !== s) {
        const l = `${y}->${s}`;
        w.has(l) || (w.add(l), G.push({ sourceId: y, targetId: s }));
      }
    }
    const H = wg(c, G, t);
    let W = He, d = He;
    for (const o of H) {
      const y = new Set(o), s = G.filter(
        (b) => y.has(b.sourceId) && y.has(b.targetId)
      ), l = yg(
        o,
        s,
        t,
        C,
        B,
        r
      );
      for (const b of l.nodeBoxes)
        I[b.id] = {
          id: b.id,
          x: W + b.localX,
          y: d + b.localY,
          width: b.width,
          height: b.height
        };
      for (const b of l.containerBoxes)
        h[b.id] = {
          id: b.id,
          x: W + b.localX,
          y: d + b.localY,
          width: b.width,
          height: b.height
        };
      n ? W += l.width + xe : d += l.height + xe;
    }
    return Ae.assignDynamicPortSides(t, I, h), { nodes: I, containers: h };
  }
}
function yg(e, t, g, r, I, h) {
  const u = h.direction ?? "TB", n = u === "TB" || u === "BT", C = u === "BT" || u === "RL", { adjList: c } = ae.decoupleSubgraph(e, t), f = rg.assignLayers(
    e,
    c,
    C ? "alap" : "asap"
  ), B = /* @__PURE__ */ new Map();
  for (const [x, P] of f.entries())
    for (const O of P) B.set(O, x);
  const G = /* @__PURE__ */ new Set(), w = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new Map(), W = /* @__PURE__ */ new Map(), d = (x) => {
    H.has(x) || H.set(x, /* @__PURE__ */ new Set()), W.has(x) || W.set(x, /* @__PURE__ */ new Set());
  };
  for (const x of e) d(x);
  let o = 0;
  for (const [x, P] of c.entries()) {
    const O = B.get(x);
    for (const R of P) {
      const q = B.get(R);
      if (q - O <= 1)
        H.get(x).add(R), W.get(R).add(x);
      else {
        const T = Sg(x, R, g, w), rt = T.length > 0 ? T[T.length - 1] : null;
        let N = x;
        const Ct = o++;
        for (let ot = O + 1; ot < q; ot++) {
          const gt = `__dummy_${Ct}_${ot}`;
          G.add(gt), w.set(gt, rt), d(gt), f.has(ot) || f.set(ot, []), f.get(ot).push(gt), B.set(gt, ot), H.get(N).add(gt), W.get(gt).add(N), N = gt;
        }
        H.get(N).add(R), W.get(R).add(N);
      }
    }
  }
  const y = Array.from(f.keys()).sort((x, P) => x - P), s = /* @__PURE__ */ new Map();
  for (const x of y) {
    const P = f.get(x) || [], O = /* @__PURE__ */ new Map();
    P.forEach((R, q) => O.set(R, q)), s.set(
      x,
      ce(P, O, g, w)
    );
  }
  for (let x = 0; x < 4; x++) {
    for (let P = 1; P < y.length; P++) {
      const O = y[P - 1], R = y[P], q = /* @__PURE__ */ new Map();
      s.get(O).forEach((N, Ct) => q.set(N, Ct));
      const T = s.get(R), rt = /* @__PURE__ */ new Map();
      T.forEach((N, Ct) => {
        const ot = Array.from(W.get(N) || []).filter((gt) => q.has(gt));
        rt.set(
          N,
          ot.length === 0 ? Ct : ot.reduce((gt, z) => gt + q.get(z), 0) / ot.length
        );
      }), s.set(
        R,
        ce(T, rt, g, w)
      );
    }
    for (let P = y.length - 2; P >= 0; P--) {
      const O = y[P + 1], R = y[P], q = /* @__PURE__ */ new Map();
      s.get(O).forEach((N, Ct) => q.set(N, Ct));
      const T = s.get(R), rt = /* @__PURE__ */ new Map();
      T.forEach((N, Ct) => {
        const ot = Array.from(H.get(N) || []).filter((gt) => q.has(gt));
        rt.set(
          N,
          ot.length === 0 ? Ct : ot.reduce((gt, z) => gt + q.get(z), 0) / ot.length
        );
      }), s.set(
        R,
        ce(T, rt, g, w)
      );
    }
  }
  const l = y.map((x) => s.get(x)), b = Math.max(0, (h.channelSpacing ?? kt) - kt), p = (x) => {
    if (G.has(x)) return b;
    const P = I(x);
    return n ? P.width : P.height;
  }, K = n ? Yt : $t + vt, Y = (x, P) => {
    const O = xt(x, g, w), R = xt(P, g, w);
    let q = 0;
    for (; q < O.length && q < R.length && O[q] === R[q]; )
      q++;
    const T = O.length - q + (R.length - q);
    return kt + T * K;
  }, a = Ae.assignBrandesKopf({
    layers: l,
    adjList: H,
    inAdjList: W,
    dummyIds: G,
    getBreadth: p,
    secondaryGap: kt,
    getGap: Y
  }), A = (C ? [...y].reverse() : y).filter(
    (x) => (s.get(x) || []).some((P) => !G.has(P))
  ), S = /* @__PURE__ */ new Map(), D = /* @__PURE__ */ new Map();
  for (let x = 0; x < A.length; x++) {
    const P = A[x];
    for (const O of s.get(P) || [])
      if (!G.has(O))
        for (const R of xt(O, g, w)) {
          const q = S.get(R);
          q ? (q.minPIdx = Math.min(q.minPIdx, x), q.maxPIdx = Math.max(q.maxPIdx, x)) : S.set(R, { minPIdx: x, maxPIdx: x }), D.has(R) || D.set(R, []), D.get(R).push(O);
        }
  }
  const Z = A.map(
    (x) => (s.get(x) || []).filter((P) => !G.has(P))
  ), v = mg(g), F = Array.from(S.keys()).sort(
    (x, P) => (v.get(P) || 0) - (v.get(x) || 0)
  ), E = n ? Yt : $t + vt, J = n ? Yt : vt, $ = n ? ee : 0, M = (x) => {
    let P = 1 / 0, O = -1 / 0;
    for (const T of r.get(x) || [])
      if (S.has(T)) {
        const rt = M(T);
        P = Math.min(P, rt.left), O = Math.max(O, rt.right);
      } else if (a.has(T)) {
        const rt = a.get(T);
        P = Math.min(P, rt), O = Math.max(O, rt + p(T));
      }
    const R = P - E, q = Math.max(O + J, R + $);
    return { left: R, right: q };
  }, _ = (x, P) => {
    const O = xt(x, g, w);
    let R = 0;
    for (; R < O.length && R < P.length && O[R] === P[R]; )
      R++;
    return R < O.length ? O[R] : null;
  }, Q = (x, P) => {
    const O = _(x, P);
    if (O && S.has(O))
      return M(O);
    const R = a.get(x) ?? 0;
    return { left: R, right: R + p(x) };
  }, V = /* @__PURE__ */ new Map();
  for (let x = 0; x < 3; x++)
    for (const P of F) {
      const O = S.get(P), R = D.get(P), q = new Set(R), T = [...xt(P, g, V), P];
      let rt = 0, N = M(P);
      for (let Ct = O.minPIdx; Ct <= O.maxPIdx; Ct++) {
        const ot = Z[Ct], gt = ot.findIndex((z) => q.has(z));
        if (!(gt <= 0))
          for (let z = 0; z < gt; z++) {
            const ut = ot[z], At = Q(ut, T);
            rt = Math.max(rt, At.right + kt - N.left);
          }
      }
      if (rt > 0) {
        for (const Ct of R)
          a.set(Ct, (a.get(Ct) ?? 0) + rt);
        N = M(P);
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
          const At = ot[ut], Dt = _(At, T);
          if (Dt && S.has(Dt)) {
            const ct = M(Dt);
            if (ct.left < z) {
              const Ht = z - ct.left;
              for (const Et of D.get(Dt) || [])
                a.set(Et, (a.get(Et) ?? 0) + Ht);
              z = ct.right + Ht + kt;
            } else
              z = Math.max(z, ct.right + kt);
          } else {
            const ct = a.get(At) ?? 0;
            ct < z ? (a.set(At, z), z += p(At) + kt) : z = ct + p(At) + kt;
          }
        }
      }
    }
  const nt = /* @__PURE__ */ new Map(), st = /* @__PURE__ */ new Map();
  let ft = 0;
  for (let x = 0; x < A.length; x++) {
    const P = Z[x];
    let O = 0, R = 0, q = !1;
    for (const Ct of P) {
      const ot = xt(Ct, g, w);
      let gt = 0, z = 0;
      for (const ut of ot) {
        const At = S.get(ut);
        (At == null ? void 0 : At.minPIdx) === x && gt++, (At == null ? void 0 : At.maxPIdx) === x && z++, !n && (At == null ? void 0 : At.minPIdx) === x && (At == null ? void 0 : At.maxPIdx) === x && (q = !0);
      }
      O = Math.max(O, gt), R = Math.max(R, z);
    }
    const T = n ? O * ($t + vt) : O * Yt, rt = n ? R * vt : R * Yt;
    ft += T;
    let N = q ? Math.max(0, ee - Yt * 2) : 0;
    for (const Ct of P) {
      const ot = I(Ct), gt = n ? ot.height : ot.width, z = a.get(Ct) ?? 0, ut = {
        id: Ct,
        localX: n ? z : ft,
        localY: n ? ft : z,
        width: ot.width,
        height: ot.height
      };
      g.containers[Ct] ? st.set(Ct, ut) : nt.set(Ct, ut), N = Math.max(N, gt);
    }
    ft += N + rt + Ag;
  }
  for (const x of F) {
    const P = r.get(x) || [];
    if (P.length === 0) continue;
    let O = 1 / 0, R = 1 / 0, q = -1 / 0, T = -1 / 0;
    for (const rt of P) {
      const N = nt.get(rt) || st.get(rt);
      N && (O = Math.min(O, N.localX), R = Math.min(R, N.localY), q = Math.max(q, N.localX + N.width), T = Math.max(T, N.localY + N.height));
    }
    Number.isFinite(O) && st.set(x, {
      id: x,
      localX: O - Yt,
      localY: R - $t - vt,
      width: Math.max(q - O + Yt * 2, ee),
      height: T - R + $t + vt * 2
    });
  }
  const tt = [...nt.values(), ...st.values()], yt = Math.min(...tt.map((x) => x.localX), 0), Kt = Math.min(...tt.map((x) => x.localY), 0);
  for (const x of tt)
    x.localX -= yt, x.localY -= Kt;
  const it = Math.max(...tt.map((x) => x.localX + x.width), 0), dt = Math.max(...tt.map((x) => x.localY + x.height), 0);
  return {
    width: it,
    height: dt,
    nodeBoxes: Array.from(nt.values()),
    containerBoxes: Array.from(st.values())
  };
}
function ce(e, t, g, r) {
  const I = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Set(), u = (C) => {
    var f;
    if (h.has(C)) return;
    h.add(C);
    const c = ((f = g.containers[C]) == null ? void 0 : f.parentId) ?? null;
    I.has(c) || I.set(c, []), I.get(c).push({ key: C, score: 0 });
  };
  for (const C of e) {
    const c = xt(C, g, r);
    for (const B of c) u(B);
    const f = c.length > 0 ? c[c.length - 1] : null;
    I.has(f) || I.set(f, []), I.get(f).push({
      key: C,
      leafId: C,
      score: t.get(C) ?? 0
    });
  }
  const n = (C) => {
    const f = (I.get(C) || []).map((w) => w.leafId ? { ids: [w.leafId], avgScore: w.score } : n(w.key));
    f.sort((w, H) => w.avgScore - H.avgScore);
    const B = f.flatMap((w) => w.ids), G = f.length > 0 ? f.reduce((w, H) => w + H.avgScore, 0) / f.length : 0;
    return { ids: B, avgScore: G };
  };
  return n(null).ids;
}
function wg(e, t, g) {
  const r = new Set(e), I = /* @__PURE__ */ new Map();
  for (const c of e) I.set(c, []);
  for (const c of t)
    !r.has(c.sourceId) || !r.has(c.targetId) || (I.get(c.sourceId).push(c.targetId), I.get(c.targetId).push(c.sourceId));
  const h = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
  for (const c of e) {
    const f = xt(c, g, h);
    if (f.length > 0) {
      const B = f[0];
      u.has(B) || u.set(B, []), u.get(B).push(c);
    }
  }
  for (const c of u.values())
    for (let f = 1; f < c.length; f++)
      I.get(c[0]).push(c[f]), I.get(c[f]).push(c[0]);
  const n = /* @__PURE__ */ new Set(), C = [];
  for (const c of e) {
    if (n.has(c)) continue;
    const f = [], B = [c];
    for (n.add(c); B.length > 0; ) {
      const G = B.shift();
      f.push(G);
      for (const w of I.get(G) || [])
        n.has(w) || (n.add(w), B.push(w));
    }
    C.push(f);
  }
  return C;
}
function Ee(e, t, g, r) {
  var h, u;
  let I = e;
  for (; I; ) {
    if (t.has(I)) return I;
    I = ((h = r.nodes[I]) == null ? void 0 : h.parentId) ?? ((u = r.containers[I]) == null ? void 0 : u.parentId) ?? null;
  }
  if (r.containers[e]) {
    const n = [...g.get(e) || []];
    for (; n.length > 0; ) {
      const C = n.shift();
      if (t.has(C)) return C;
      const c = g.get(C);
      c && n.push(...c);
    }
  }
  return null;
}
function Ye(e, t) {
  var r, I, h, u;
  let g = ((r = t.nodes[e]) == null ? void 0 : r.parentId) ?? ((I = t.containers[e]) == null ? void 0 : I.parentId) ?? null;
  for (; g; ) {
    if ((h = t.containers[g]) != null && h.collapsed) return !0;
    g = ((u = t.containers[g]) == null ? void 0 : u.parentId) ?? null;
  }
  return !1;
}
function bg(e) {
  const t = /* @__PURE__ */ new Map(), g = (r, I) => {
    t.has(r) || t.set(r, []), t.get(r).push(I);
  };
  for (const [r, I] of Object.entries(e.nodes)) g(I.parentId ?? null, r);
  for (const [r, I] of Object.entries(e.containers)) g(I.parentId ?? null, r);
  return t;
}
function mg(e) {
  const t = /* @__PURE__ */ new Map(), g = (r) => {
    var u;
    if (t.has(r)) return t.get(r);
    const I = (u = e.containers[r]) == null ? void 0 : u.parentId;
    if (!I || !e.containers[I])
      return t.set(r, 0), 0;
    const h = 1 + g(I);
    return t.set(r, h), h;
  };
  for (const r of Object.keys(e.containers))
    g(r);
  return t;
}
function xt(e, t, g) {
  var h, u, n;
  const r = [];
  let I = g.has(e) ? g.get(e) : ((h = t.nodes[e]) == null ? void 0 : h.parentId) ?? ((u = t.containers[e]) == null ? void 0 : u.parentId) ?? null;
  for (; I; )
    r.push(I), I = ((n = t.containers[I]) == null ? void 0 : n.parentId) ?? null;
  return r.reverse();
}
function Sg(e, t, g, r) {
  const I = xt(e, g, r), h = xt(t, g, r), u = [];
  for (let n = 0; n < Math.min(I.length, h.length) && I[n] === h[n]; n++)
    u.push(I[n]);
  return u;
}
function De(e, t, g) {
  var h, u;
  let r = e, I = null;
  for (; r; )
    g.has(r) && (I = r), r = ((h = t.nodes[r]) == null ? void 0 : h.parentId) ?? ((u = t.containers[r]) == null ? void 0 : u.parentId) ?? void 0;
  return I ?? e;
}
class Kg {
  async execute(t, g, r) {
    const I = Object.values(t.containers), h = new Set(
      I.filter((f) => !!f.collapsed).map((f) => f.id)
    ), u = {};
    for (const [f, B] of Object.entries(t.edges)) {
      const G = De(B.sourceId, t, h), w = De(B.targetId, t, h);
      G !== w && (u[f] = {
        ...B,
        sourceId: G,
        targetId: w
      });
    }
    const n = {
      ...t,
      edges: u
    }, C = Object.keys(t.containers).length;
    return (r != null && r.mode && r.mode !== "auto" ? r.mode : C > 0 ? "concurrent" : "flow") === "concurrent" ? le.execute(
      n,
      new cg((r == null ? void 0 : r.aspectRatio) ?? 1.55),
      g
    ) : Bg.execute(n, g, r);
  }
}
const ve = "Y2xhc3MgSXQgewogIC8qKgogICAqIEJyYW5kZXMtS29wZiBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlIGFzc2lnbm1lbnQuCiAgICogUmV0dXJucyB0b3AtbGVmdCBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlcyBmb3IgZXZlcnkgbm9kZSAoaW5jbHVkaW5nIGR1bW1pZXMpLgogICAqLwogIHN0YXRpYyBhc3NpZ25CcmFuZGVzS29wZihlKSB7CiAgICBjb25zdCB7IGxheWVyczogcywgYWRqTGlzdDogaSwgaW5BZGpMaXN0OiB0LCBkdW1teUlkczogaCwgZ2V0QnJlYWR0aDogdSwgc2Vjb25kYXJ5R2FwOiBjLCBnZXRHYXA6IHIgfSA9IGUsIG4gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgaWYgKHMubGVuZ3RoID09PSAwKSByZXR1cm4gbjsKICAgIGNvbnN0IGQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgcy5mb3JFYWNoKChsKSA9PiBsLmZvckVhY2goKHgsIHApID0+IGQuc2V0KHgsIHApKSk7CiAgICBjb25zdCBmID0gKGwsIHgpID0+IGguaGFzKGwpICYmIGguaGFzKHgpLCBnID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAobGV0IGwgPSAwOyBsIDwgcy5sZW5ndGggLSAxOyBsKyspIHsKICAgICAgY29uc3QgeCA9IHNbbF0sIHAgPSBzW2wgKyAxXTsKICAgICAgbGV0IGIgPSAwLCBqID0gMDsKICAgICAgZm9yIChsZXQgQiA9IDA7IEIgPCBwLmxlbmd0aDsgQisrKSB7CiAgICAgICAgY29uc3QgWSA9IHBbQl07CiAgICAgICAgbGV0IFUgPSBudWxsOwogICAgICAgIGlmIChoLmhhcyhZKSkgewogICAgICAgICAgZm9yIChjb25zdCAkIG9mIHQuZ2V0KFkpIHx8IFtdKQogICAgICAgICAgICBpZiAoZigkLCBZKSkgewogICAgICAgICAgICAgIFUgPSAkOwogICAgICAgICAgICAgIGJyZWFrOwogICAgICAgICAgICB9CiAgICAgICAgfQogICAgICAgIGlmIChCID09PSBwLmxlbmd0aCAtIDEgfHwgVSAhPT0gbnVsbCkgewogICAgICAgICAgY29uc3QgJCA9IFUgIT09IG51bGwgPyBkLmdldChVKSA6IHgubGVuZ3RoIC0gMTsKICAgICAgICAgIGZvciAobGV0IEcgPSBqOyBHIDw9IEI7IEcrKykgewogICAgICAgICAgICBjb25zdCBxID0gcFtHXTsKICAgICAgICAgICAgZm9yIChjb25zdCBGIG9mIHQuZ2V0KHEpIHx8IFtdKSB7CiAgICAgICAgICAgICAgY29uc3QgSiA9IGQuZ2V0KEYpOwogICAgICAgICAgICAgIEogIT09IHZvaWQgMCAmJiAoSiA8IGIgfHwgSiA+ICQpICYmICFmKEYsIHEpICYmIGcuYWRkKGAke0Z9LT4ke3F9YCk7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICAgIGogPSBCICsgMSwgYiA9ICQ7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICBjb25zdCBtID0gKGwsIHgpID0+IGcuaGFzKGAke2x9LT4ke3h9YCkgfHwgZy5oYXMoYCR7eH0tPiR7bH1gKSwgRCA9IChsLCB4KSA9PiB7CiAgICAgIGNvbnN0IHAgPSByID8gcihsLCB4KSA6IGM7CiAgICAgIHJldHVybiB1KGwpIC8gMiArIHAgKyB1KHgpIC8gMjsKICAgIH0sIEUgPSAobCwgeCkgPT4gewogICAgICBjb25zdCBwID0gbCA9PT0gImRvd24iID8gWy4uLnNdIDogWy4uLnNdLnJldmVyc2UoKSwgYiA9IHggPT09ICJsZWZ0IiA/IHAgOiBwLm1hcCgoUCkgPT4gWy4uLlBdLnJldmVyc2UoKSksIGogPSBsID09PSAiZG93biIgPyB0IDogaSwgQiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIFkgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBiLmZvckVhY2goKFAsIEMpID0+IHsKICAgICAgICBQLmZvckVhY2goKEgsIE4pID0+IHsKICAgICAgICAgIEIuc2V0KEgsIE4pLCBZLnNldChILCBDKTsKICAgICAgICB9KTsKICAgICAgfSk7CiAgICAgIGNvbnN0IFUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCAkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBQIG9mIGIpCiAgICAgICAgZm9yIChjb25zdCBDIG9mIFApCiAgICAgICAgICBVLnNldChDLCBDKSwgJC5zZXQoQywgQyk7CiAgICAgIGZvciAobGV0IFAgPSAxOyBQIDwgYi5sZW5ndGg7IFArKykgewogICAgICAgIGNvbnN0IEMgPSBuZXcgU2V0KGJbUCAtIDFdKTsKICAgICAgICBsZXQgSCA9IC0xOwogICAgICAgIGZvciAoY29uc3QgTiBvZiBiW1BdKSB7CiAgICAgICAgICBjb25zdCBLID0gQXJyYXkuZnJvbShqLmdldChOKSB8fCBbXSkuZmlsdGVyKChvdCkgPT4gQy5oYXMob3QpKS5zb3J0KChvdCwgYSkgPT4gQi5nZXQob3QpIC0gQi5nZXQoYSkpLCB6ID0gSy5sZW5ndGg7CiAgICAgICAgICBpZiAoeiA9PT0gMCkgY29udGludWU7CiAgICAgICAgICBjb25zdCBldCA9IE1hdGguZmxvb3IoKHogLSAxKSAvIDIpLCBhdCA9IE1hdGguZmxvb3IoeiAvIDIpLCB3dCA9IGV0ID09PSBhdCA/IFtldF0gOiBbZXQsIGF0XTsKICAgICAgICAgIGZvciAoY29uc3Qgb3Qgb2Ygd3QpIHsKICAgICAgICAgICAgY29uc3QgYSA9IEtbb3RdLCB3ID0gQi5nZXQoYSk7CiAgICAgICAgICAgIGlmICgkLmdldChOKSA9PT0gTiAmJiAhbShhLCBOKSAmJiBIIDwgdykgewogICAgICAgICAgICAgICQuc2V0KGEsIE4pLCBVLnNldChOLCBVLmdldChhKSksICQuc2V0KE4sIFUuZ2V0KE4pKSwgSCA9IHc7CiAgICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICB9CiAgICAgIH0KICAgICAgY29uc3QgRyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHEgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBGID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgSiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgUCBvZiBiKQogICAgICAgIGZvciAoY29uc3QgQyBvZiBQKQogICAgICAgICAgRy5zZXQoQywgQyksIHEuc2V0KEMsIDEgLyAwKSwgVS5nZXQoQykgPT09IEMgJiYgSi5zZXQoQywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICAgIGNvbnN0IGl0ID0gKFApID0+IHsKICAgICAgICBpZiAoRi5oYXMoUCkpIHJldHVybjsKICAgICAgICBGLnNldChQLCAwKTsKICAgICAgICBsZXQgQyA9IFA7CiAgICAgICAgZG8gewogICAgICAgICAgY29uc3QgSCA9IEIuZ2V0KEMpOwogICAgICAgICAgaWYgKEggPiAwKSB7CiAgICAgICAgICAgIGNvbnN0IE4gPSBiW1kuZ2V0KEMpXVtIIC0gMV0sIEsgPSBVLmdldChOKTsKICAgICAgICAgICAgaXQoSyksIEcuZ2V0KFApID09PSBQICYmIEcuc2V0KFAsIEcuZ2V0KEspKTsKICAgICAgICAgICAgY29uc3QgeiA9IEQoTiwgQyk7CiAgICAgICAgICAgIEYuc2V0KFAsIE1hdGgubWF4KEYuZ2V0KFApLCBGLmdldChLKSArIHopKSwgSyAhPT0gUCAmJiBKLmdldChLKS5hZGQoUCk7CiAgICAgICAgICB9CiAgICAgICAgICBDID0gJC5nZXQoQyk7CiAgICAgICAgfSB3aGlsZSAoQyAhPT0gUCk7CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgUCBvZiBiKQogICAgICAgIGZvciAoY29uc3QgQyBvZiBQKQogICAgICAgICAgVS5nZXQoQykgPT09IEMgJiYgaXQoQyk7CiAgICAgIGNvbnN0IGZ0ID0gQXJyYXkuZnJvbShKLmtleXMoKSksIGh0ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgZ3QgPSBbXSwgdHQgPSAoUCkgPT4gewogICAgICAgIGlmICghaHQuaGFzKFApKSB7CiAgICAgICAgICBodC5hZGQoUCk7CiAgICAgICAgICBmb3IgKGNvbnN0IEMgb2YgSi5nZXQoUCkgfHwgW10pIHR0KEMpOwogICAgICAgICAgZ3QucHVzaChQKTsKICAgICAgICB9CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgUCBvZiBmdCkgdHQoUCk7CiAgICAgIGZvciAoY29uc3QgUCBvZiBndCkgewogICAgICAgIGlmIChKLmdldChQKS5zaXplID09PSAwKSBjb250aW51ZTsKICAgICAgICBsZXQgQyA9IDEgLyAwLCBIID0gUDsKICAgICAgICBkbyB7CiAgICAgICAgICBjb25zdCBOID0gYltZLmdldChIKV0sIEsgPSBCLmdldChIKTsKICAgICAgICAgIGlmIChLIDwgTi5sZW5ndGggLSAxKSB7CiAgICAgICAgICAgIGNvbnN0IHogPSBOW0sgKyAxXSwgZXQgPSBVLmdldCh6KTsKICAgICAgICAgICAgaWYgKGV0ICE9PSBQKSB7CiAgICAgICAgICAgICAgY29uc3QgYXQgPSBGLmdldChldCkgLSBGLmdldChQKSAtIEQoSCwgeik7CiAgICAgICAgICAgICAgQyA9IE1hdGgubWluKEMsIGF0KTsKICAgICAgICAgICAgfQogICAgICAgICAgfQogICAgICAgICAgSCA9ICQuZ2V0KEgpOwogICAgICAgIH0gd2hpbGUgKEggIT09IFApOwogICAgICAgIEMgPiAwICYmIE51bWJlci5pc0Zpbml0ZShDKSAmJiAoRy5nZXQoUCkgIT09IFAgfHwgZnQuZXZlcnkoKE4pID0+ICFKLmdldChOKS5oYXMoUCkpKSAmJiBGLnNldChQLCBGLmdldChQKSArIEMpOwogICAgICB9CiAgICAgIGNvbnN0IGx0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBQIG9mIGIpCiAgICAgICAgZm9yIChjb25zdCBDIG9mIFApIHsKICAgICAgICAgIGNvbnN0IEggPSBGLmdldChVLmdldChDKSk7CiAgICAgICAgICBsdC5zZXQoQywgeCA9PT0gImxlZnQiID8gSCA6IC1IKTsKICAgICAgICB9CiAgICAgIHJldHVybiBsdDsKICAgIH0sIHYgPSBbCiAgICAgIHsgY2VudGVyczogRSgiZG93biIsICJsZWZ0IiksIGhEaXI6ICJsZWZ0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IEUoImRvd24iLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IEUoInVwIiwgImxlZnQiKSwgaERpcjogImxlZnQiLCBtaW5MOiAwLCBtYXhSOiAwIH0sCiAgICAgIHsgY2VudGVyczogRSgidXAiLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9CiAgICBdOwogICAgbGV0IG8gPSAxIC8gMCwgeSA9IHZbMF07CiAgICBmb3IgKGNvbnN0IGwgb2YgdikgewogICAgICBsZXQgeCA9IDEgLyAwLCBwID0gLTEgLyAwOwogICAgICBmb3IgKGNvbnN0IFtqLCBCXSBvZiBsLmNlbnRlcnMuZW50cmllcygpKSB7CiAgICAgICAgY29uc3QgWSA9IHUoaikgLyAyOwogICAgICAgIHggPSBNYXRoLm1pbih4LCBCIC0gWSksIHAgPSBNYXRoLm1heChwLCBCICsgWSk7CiAgICAgIH0KICAgICAgbC5taW5MID0geCwgbC5tYXhSID0gcDsKICAgICAgY29uc3QgYiA9IHAgLSB4OwogICAgICBiIDwgbyAmJiAobyA9IGIsIHkgPSBsKTsKICAgIH0KICAgIGZvciAoY29uc3QgbCBvZiB2KSB7CiAgICAgIGNvbnN0IHggPSBsLmhEaXIgPT09ICJsZWZ0IiA/IHkubWluTCAtIGwubWluTCA6IHkubWF4UiAtIGwubWF4UjsKICAgICAgaWYgKHggIT09IDApCiAgICAgICAgZm9yIChjb25zdCBbcCwgYl0gb2YgbC5jZW50ZXJzLmVudHJpZXMoKSkKICAgICAgICAgIGwuY2VudGVycy5zZXQocCwgYiArIHgpOwogICAgfQogICAgZm9yIChjb25zdCBsIG9mIHMpCiAgICAgIGZvciAoY29uc3QgeCBvZiBsKSB7CiAgICAgICAgY29uc3QgcCA9IHYubWFwKChqKSA9PiBqLmNlbnRlcnMuZ2V0KHgpKS5zb3J0KChqLCBCKSA9PiBqIC0gQiksIGIgPSAocFsxXSArIHBbMl0pIC8gMjsKICAgICAgICBuLnNldCh4LCBiIC0gdSh4KSAvIDIpOwogICAgICB9CiAgICByZXR1cm4gbjsKICB9CiAgc3RhdGljIGFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgcywgaSkgewogICAgdmFyIGgsIHU7CiAgICBjb25zdCB0ID0gKGMpID0+IHNbY10gfHwgaVtjXTsKICAgIGZvciAoY29uc3QgYyBvZiBPYmplY3QudmFsdWVzKGUuZWRnZXMpKSB7CiAgICAgIGNvbnN0IHIgPSB0KGMuc291cmNlSWQpLCBuID0gdChjLnRhcmdldElkKTsKICAgICAgaWYgKCFyIHx8ICFuKSBjb250aW51ZTsKICAgICAgY29uc3QgZCA9IGUubm9kZXNbYy5zb3VyY2VJZF0gfHwgZS5jb250YWluZXJzW2Muc291cmNlSWRdLCBmID0gZS5ub2Rlc1tjLnRhcmdldElkXSB8fCBlLmNvbnRhaW5lcnNbYy50YXJnZXRJZF0sIGcgPSBuLnggKyBuLndpZHRoIC8gMiAtIChyLnggKyByLndpZHRoIC8gMiksIG0gPSBuLnkgKyBuLmhlaWdodCAvIDIgLSAoci55ICsgci5oZWlnaHQgLyAyKSwgRCA9IE1hdGguYWJzKGcpID4gTWF0aC5hYnMobSkgKiAxLjI1LCBFID0gKGggPSBkID09IG51bGwgPyB2b2lkIDAgOiBkLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogaC5maW5kKChvKSA9PiBvLmlkID09PSBjLnNvdXJjZVBvcnRJZCk7CiAgICAgIEUgJiYgKCFFLnNpZGUgfHwgRS5zaWRlID09PSAiYXV0byIpICYmIChEID8gRS5zaWRlID0gZyA+PSAwID8gInJpZ2h0IiA6ICJsZWZ0IiA6IEUuc2lkZSA9IG0gPj0gMCA/ICJib3R0b20iIDogInRvcCIpOwogICAgICBjb25zdCB2ID0gKHUgPSBmID09IG51bGwgPyB2b2lkIDAgOiBmLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogdS5maW5kKChvKSA9PiBvLmlkID09PSBjLnRhcmdldFBvcnRJZCk7CiAgICAgIHYgJiYgKCF2LnNpZGUgfHwgdi5zaWRlID09PSAiYXV0byIpICYmIChEID8gdi5zaWRlID0gZyA+PSAwID8gImxlZnQiIDogInJpZ2h0IiA6IHYuc2lkZSA9IG0gPj0gMCA/ICJ0b3AiIDogImJvdHRvbSIpOwogICAgfQogIH0KfQpjb25zdCBDdCA9IDIyLCBBdCA9IDE4LCBidCA9IDM4LCBwdCA9IDIxMCwgRHQgPSAzNiwgX3QgPSAxODAsIE50ID0gNTQsIEV0ID0gMjYwLCBMdCA9IDE2MDsKY2xhc3MgeXQgewogIHN0YXRpYyBleGVjdXRlKGUsIHMsIGkpIHsKICAgIHZhciB2OwogICAgY29uc3QgdCA9IHt9LCBoID0ge30sIHUgPSAobykgPT4gewogICAgICB2YXIgeCwgcCwgYiwgaiwgQjsKICAgICAgY29uc3QgeSA9ICEhZS5jb250YWluZXJzW29dLCBsID0gISEoKHggPSBlLmNvbnRhaW5lcnNbb10pICE9IG51bGwgJiYgeC5jb2xsYXBzZWQpOwogICAgICByZXR1cm4geSAmJiBsID8geyB3aWR0aDogcHQsIGhlaWdodDogRHQgfSA6IHkgJiYgIWwgPyB7CiAgICAgICAgd2lkdGg6ICgocCA9IGkuZ2V0KG8pKSA9PSBudWxsID8gdm9pZCAwIDogcC53aWR0aCkgfHwgRXQsCiAgICAgICAgaGVpZ2h0OiAoKGIgPSBpLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGIuaGVpZ2h0KSB8fCBMdAogICAgICB9IDogewogICAgICAgIHdpZHRoOiAoKGogPSBpLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGoud2lkdGgpIHx8IF90LAogICAgICAgIGhlaWdodDogKChCID0gaS5nZXQobykpID09IG51bGwgPyB2b2lkIDAgOiBCLmhlaWdodCkgfHwgTnQKICAgICAgfTsKICAgIH0sIGMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbbywgeV0gb2YgT2JqZWN0LmVudHJpZXMoZS5ub2RlcykpIHsKICAgICAgY29uc3QgbCA9IHkucGFyZW50SWQgPz8gbnVsbDsKICAgICAgYy5oYXMobCkgfHwgYy5zZXQobCwgW10pLCBjLmdldChsKS5wdXNoKG8pOwogICAgfQogICAgZm9yIChjb25zdCBbbywgeV0gb2YgT2JqZWN0LmVudHJpZXMoZS5jb250YWluZXJzKSkgewogICAgICBjb25zdCBsID0geS5wYXJlbnRJZCA/PyBudWxsOwogICAgICBjLmhhcyhsKSB8fCBjLnNldChsLCBbXSksIGMuZ2V0KGwpLnB1c2gobyk7CiAgICB9CiAgICBjb25zdCByID0geXQuZ2V0Q29udGFpbmVyRGVwdGhzKGUpLCBuID0gT2JqZWN0LmtleXMoZS5jb250YWluZXJzKS5zb3J0KAogICAgICAobywgeSkgPT4gKHIuZ2V0KHkpIHx8IDApIC0gKHIuZ2V0KG8pIHx8IDApCiAgICApLCBkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGcgPSAobykgPT4gZC5oYXMobykgPyBkLmdldChvKSA6IHUobyk7CiAgICBmb3IgKGNvbnN0IG8gb2YgbikgewogICAgICBpZiAoISEoKHYgPSBlLmNvbnRhaW5lcnNbb10pICE9IG51bGwgJiYgdi5jb2xsYXBzZWQpKSB7CiAgICAgICAgZC5zZXQobywgewogICAgICAgICAgd2lkdGg6IHB0LAogICAgICAgICAgaGVpZ2h0OiBEdAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGwgPSBjLmdldChvKSB8fCBbXTsKICAgICAgaWYgKGwubGVuZ3RoID09PSAwKSB7CiAgICAgICAgZC5zZXQobywgewogICAgICAgICAgd2lkdGg6IEV0LAogICAgICAgICAgaGVpZ2h0OiBMdAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IHggPSBzLmFycmFuZ2UobywgbCwgZSwgZyk7CiAgICAgIGZvciAoY29uc3QgaiBvZiB4LmJveGVzKQogICAgICAgIGYuc2V0KGouaWQsIGopOwogICAgICBjb25zdCBwID0gTWF0aC5tYXgoeC53aWR0aCArIEN0ICogMiwgcHQpLCBiID0geC5oZWlnaHQgKyBidCArIEF0ICogMjsKICAgICAgZC5zZXQobywgeyB3aWR0aDogcCwgaGVpZ2h0OiBiIH0pOwogICAgfQogICAgY29uc3QgbSA9IGMuZ2V0KG51bGwpIHx8IFtdOwogICAgbGV0IEQgPSBbXTsKICAgIG0ubGVuZ3RoID4gMCAmJiAoRCA9IHMuYXJyYW5nZShudWxsLCBtLCBlLCBnKS5ib3hlcy5tYXAoKHkpID0+ICh7CiAgICAgIC4uLnksCiAgICAgIGxvY2FsWDogeS5sb2NhbFggKyA2MCwKICAgICAgbG9jYWxZOiB5LmxvY2FsWSArIDYwCiAgICB9KSkpOwogICAgY29uc3QgRSA9IChvLCB5LCBsLCB4LCBwKSA9PiB7CiAgICAgIHZhciBCOwogICAgICBjb25zdCBiID0gISFlLmNvbnRhaW5lcnNbb10sIGogPSB7IGlkOiBvLCB4OiB5LCB5OiBsLCB3aWR0aDogeCwgaGVpZ2h0OiBwIH07CiAgICAgIGlmIChiKSB7CiAgICAgICAgaWYgKGhbb10gPSBqLCAoQiA9IGUuY29udGFpbmVyc1tvXSkgIT0gbnVsbCAmJiBCLmNvbGxhcHNlZCkgcmV0dXJuOwogICAgICAgIGNvbnN0IFkgPSB5ICsgQ3QsIFUgPSBsICsgYnQgKyBBdCwgJCA9IGMuZ2V0KG8pIHx8IFtdOwogICAgICAgIGZvciAoY29uc3QgRyBvZiAkKSB7CiAgICAgICAgICBjb25zdCBxID0gZi5nZXQoRyk7CiAgICAgICAgICBxICYmIEUoCiAgICAgICAgICAgIEcsCiAgICAgICAgICAgIFkgKyBxLmxvY2FsWCwKICAgICAgICAgICAgVSArIHEubG9jYWxZLAogICAgICAgICAgICBxLndpZHRoLAogICAgICAgICAgICBxLmhlaWdodAogICAgICAgICAgKTsKICAgICAgICB9CiAgICAgIH0gZWxzZQogICAgICAgIHRbb10gPSBqOwogICAgfTsKICAgIGZvciAoY29uc3QgbyBvZiBEKQogICAgICBFKG8uaWQsIG8ubG9jYWxYLCBvLmxvY2FsWSwgby53aWR0aCwgby5oZWlnaHQpOwogICAgcmV0dXJuIEl0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgdCwgaCksIHsgbm9kZXM6IHQsIGNvbnRhaW5lcnM6IGggfTsKICB9CiAgc3RhdGljIGdldENvbnRhaW5lckRlcHRocyhlKSB7CiAgICBjb25zdCBzID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgaSA9ICh0KSA9PiB7CiAgICAgIHZhciBjOwogICAgICBpZiAocy5oYXModCkpIHJldHVybiBzLmdldCh0KTsKICAgICAgY29uc3QgaCA9IChjID0gZS5jb250YWluZXJzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogYy5wYXJlbnRJZDsKICAgICAgaWYgKCFoIHx8ICFlLmNvbnRhaW5lcnNbaF0pCiAgICAgICAgcmV0dXJuIHMuc2V0KHQsIDApLCAwOwogICAgICBjb25zdCB1ID0gMSArIGkoaCk7CiAgICAgIHJldHVybiBzLnNldCh0LCB1KSwgdTsKICAgIH07CiAgICBmb3IgKGNvbnN0IHQgb2YgT2JqZWN0LmtleXMoZS5jb250YWluZXJzKSkKICAgICAgaSh0KTsKICAgIHJldHVybiBzOwogIH0KfQpjb25zdCBjdCA9IDMyLCBrdCA9IDI0OwpjbGFzcyBZdCB7CiAgY29uc3RydWN0b3IoZSA9IDEuNTUpIHsKICAgIHRoaXMudGFyZ2V0QXNwZWN0ID0gZTsKICB9CiAgYXJyYW5nZShlLCBzLCBpLCB0KSB7CiAgICBpZiAocy5sZW5ndGggPT09IDApCiAgICAgIHJldHVybiB7IHdpZHRoOiAwLCBoZWlnaHQ6IDAsIGJveGVzOiBbXSB9OwogICAgY29uc3QgaCA9IHMubWFwKChjKSA9PiB7CiAgICAgIGNvbnN0IHIgPSB0KGMpOwogICAgICByZXR1cm4geyBpZDogYywgd2lkdGg6IHIud2lkdGgsIGhlaWdodDogci5oZWlnaHQgfTsKICAgIH0pLCB1ID0gdGhpcy5maW5kQmVzdFRpZ2h0UGFja2luZyhoLCB0aGlzLnRhcmdldEFzcGVjdCk7CiAgICByZXR1cm4geyB3aWR0aDogdS53aWR0aCwgaGVpZ2h0OiB1LmhlaWdodCwgYm94ZXM6IHUuYm94ZXMgfTsKICB9CiAgZmluZEJlc3RUaWdodFBhY2tpbmcoZSwgcykgewogICAgaWYgKGUubGVuZ3RoID09PSAxKQogICAgICByZXR1cm4gewogICAgICAgIHdpZHRoOiBlWzBdLndpZHRoLAogICAgICAgIGhlaWdodDogZVswXS5oZWlnaHQsCiAgICAgICAgYm94ZXM6IFt7IGlkOiBlWzBdLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogMCwgd2lkdGg6IGVbMF0ud2lkdGgsIGhlaWdodDogZVswXS5oZWlnaHQgfV0sCiAgICAgICAgc2NvcmU6IDAKICAgICAgfTsKICAgIGNvbnN0IGkgPSBlLnJlZHVjZSgoZiwgZykgPT4gZiArIGcud2lkdGggKiBnLmhlaWdodCwgMCksIHQgPSBNYXRoLm1heCguLi5lLm1hcCgoZikgPT4gZi53aWR0aCkpLCBoID0gWy4uLmVdLnNvcnQoKGYsIGcpID0+IGcud2lkdGggLSBmLndpZHRoKSwgdSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIGMgPSBlLnJlZHVjZSgoZiwgZykgPT4gZiArIGcud2lkdGgsIDApICsgKGUubGVuZ3RoIC0gMSkgKiBjdDsKICAgIHUuYWRkKGMpLCB1LmFkZCh0KTsKICAgIGNvbnN0IHIgPSBNYXRoLm1heCh0LCBNYXRoLnNxcnQoaSAqIHMpKTsKICAgIHUuYWRkKHIpLCB1LmFkZChyICogMC44NSksIHUuYWRkKHIgKiAxLjE1KTsKICAgIGNvbnN0IG4gPSBNYXRoLm1pbihlLmxlbmd0aCwgNik7CiAgICBmb3IgKGxldCBmID0gMjsgZiA8PSBuOyBmKyspIHsKICAgICAgbGV0IGcgPSAwOwogICAgICBmb3IgKGxldCBtID0gMDsgbSA8IGYgJiYgbSA8IGgubGVuZ3RoOyBtKyspCiAgICAgICAgZyArPSBoW21dLndpZHRoOwogICAgICBnICs9IChmIC0gMSkgKiBjdCwgZyA+PSB0ICYmIHUuYWRkKGcpOwogICAgfQogICAgbGV0IGQgPSBudWxsOwogICAgZm9yIChjb25zdCBmIG9mIHUpIHsKICAgICAgY29uc3QgZyA9IHRoaXMuc2ltdWxhdGVTa3lsaW5lUGFja2luZyhlLCBmKSwgbSA9IGcud2lkdGggKiBnLmhlaWdodCwgRCA9IE1hdGgubWF4KDAsIG0gLSBpKSwgRSA9IGcud2lkdGggLyBNYXRoLm1heCgxLCBnLmhlaWdodCksIHYgPSBNYXRoLmFicyhNYXRoLmxvZyhFIC8gcykpLCBvID0gRCAvIGkgKiAyICsgdiAqIDAuMjU7CiAgICAgIGcuc2NvcmUgPSBvLCAoIWQgfHwgbyA8IGQuc2NvcmUpICYmIChkID0gZyk7CiAgICB9CiAgICByZXR1cm4gZDsKICB9CiAgc2ltdWxhdGVTa3lsaW5lUGFja2luZyhlLCBzKSB7CiAgICBjb25zdCBpID0gWy4uLmVdLnNvcnQoKHIsIG4pID0+IG4uaGVpZ2h0IC0gci5oZWlnaHQpLCB0ID0gW3sgeDogMCwgd2lkdGg6IHMsIHk6IDAgfV0sIGggPSBbXTsKICAgIGZvciAoY29uc3QgciBvZiBpKSB7CiAgICAgIGxldCBuID0gMSAvIDAsIGQgPSAtMTsKICAgICAgZm9yIChsZXQgbyA9IDA7IG8gPCB0Lmxlbmd0aDsgbysrKSB7CiAgICAgICAgaWYgKHRbb10ueCArIHIud2lkdGggPiBzKSBjb250aW51ZTsKICAgICAgICBsZXQgbCA9IDAsIHggPSAwOwogICAgICAgIGZvciAobGV0IHAgPSBvOyBwIDwgdC5sZW5ndGggJiYgeCA8IHIud2lkdGg7IHArKykKICAgICAgICAgIGwgPSBNYXRoLm1heChsLCB0W3BdLnkpLCB4ICs9IHRbcF0ud2lkdGg7CiAgICAgICAgbCA8IG4gJiYgKG4gPSBsLCBkID0gbyk7CiAgICAgIH0KICAgICAgaWYgKGQgPT09IC0xKSB7CiAgICAgICAgY29uc3QgbyA9IE1hdGgubWF4KC4uLnQubWFwKChsKSA9PiBsLnkpKSwgeSA9IG8gPT09IDAgPyAwIDogbyArIGt0OwogICAgICAgIGgucHVzaCh7IGlkOiByLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogeSwgd2lkdGg6IHIud2lkdGgsIGhlaWdodDogci5oZWlnaHQgfSksIHQubGVuZ3RoID0gMCwgdC5wdXNoKHsgeDogMCwgd2lkdGg6IHIud2lkdGggKyBjdCwgeTogeSArIHIuaGVpZ2h0IH0pLCBzID4gci53aWR0aCArIGN0ICYmIHQucHVzaCh7CiAgICAgICAgICB4OiByLndpZHRoICsgY3QsCiAgICAgICAgICB3aWR0aDogcyAtIChyLndpZHRoICsgY3QpLAogICAgICAgICAgeTogMAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGYgPSB0W2RdLngsIGcgPSBuID09PSAwID8gMCA6IG4gKyBrdDsKICAgICAgaC5wdXNoKHsgaWQ6IHIuaWQsIGxvY2FsWDogZiwgbG9jYWxZOiBnLCB3aWR0aDogci53aWR0aCwgaGVpZ2h0OiByLmhlaWdodCB9KTsKICAgICAgY29uc3QgbSA9IHIud2lkdGggKyBjdCwgRCA9IGcgKyByLmhlaWdodCwgRSA9IHsgeDogZiwgd2lkdGg6IG0sIHk6IEQgfSwgdiA9IFtdOwogICAgICBmb3IgKGNvbnN0IG8gb2YgdCkKICAgICAgICBvLnggKyBvLndpZHRoIDw9IGYgfHwgby54ID49IGYgKyBtID8gdi5wdXNoKG8pIDogKG8ueCA8IGYgJiYgdi5wdXNoKHsgeDogby54LCB3aWR0aDogZiAtIG8ueCwgeTogby55IH0pLCBvLnggKyBvLndpZHRoID4gZiArIG0gJiYgdi5wdXNoKHsKICAgICAgICAgIHg6IGYgKyBtLAogICAgICAgICAgd2lkdGg6IG8ueCArIG8ud2lkdGggLSAoZiArIG0pLAogICAgICAgICAgeTogby55CiAgICAgICAgfSkpOwogICAgICB2LnB1c2goRSksIHYuc29ydCgobywgeSkgPT4gby54IC0geS54KSwgdC5sZW5ndGggPSAwLCB0LnB1c2goLi4udik7CiAgICB9CiAgICBjb25zdCB1ID0gTWF0aC5tYXgoLi4uaC5tYXAoKHIpID0+IHIubG9jYWxYICsgci53aWR0aCksIDApLCBjID0gTWF0aC5tYXgoLi4uaC5tYXAoKHIpID0+IHIubG9jYWxZICsgci5oZWlnaHQpLCAwKTsKICAgIHJldHVybiB7IHdpZHRoOiB1LCBoZWlnaHQ6IGMsIGJveGVzOiBoLCBzY29yZTogMCB9OwogIH0KfQpjbGFzcyBNdCB7CiAgc3RhdGljIGRlY291cGxlKGUsIHMpIHsKICAgIGNvbnN0IGkgPSBPYmplY3QudmFsdWVzKGUuZWRnZXMpLmZpbHRlcigKICAgICAgKHQpID0+IHMuaGFzKHQuc291cmNlSWQpICYmIHMuaGFzKHQudGFyZ2V0SWQpCiAgICApOwogICAgcmV0dXJuIE10LmRlY291cGxlU3ViZ3JhcGgoQXJyYXkuZnJvbShzKSwgaSk7CiAgfQogIHN0YXRpYyBkZWNvdXBsZVN1YmdyYXBoKGUsIHMpIHsKICAgIGNvbnN0IGkgPSBuZXcgU2V0KGUpLCB0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbiBvZiBlKQogICAgICB0LnNldChuLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKTsKICAgIGZvciAoY29uc3QgbiBvZiBzKQogICAgICBuLnNvdXJjZUlkICE9PSBuLnRhcmdldElkICYmIGkuaGFzKG4uc291cmNlSWQpICYmIGkuaGFzKG4udGFyZ2V0SWQpICYmIHQuZ2V0KG4uc291cmNlSWQpLmFkZChuLnRhcmdldElkKTsKICAgIGNvbnN0IGggPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHIgPSAobikgPT4gewogICAgICBoLmFkZChuKSwgdS5hZGQobik7CiAgICAgIGNvbnN0IGQgPSBBcnJheS5mcm9tKHQuZ2V0KG4pIHx8IFtdKTsKICAgICAgZm9yIChjb25zdCBmIG9mIGQpCiAgICAgICAgaC5oYXMoZikgPyB1LmhhcyhmKSAmJiAodC5nZXQobikuZGVsZXRlKGYpLCB0LmdldChmKS5hZGQobiksIGMuYWRkKGAke259LT4ke2Z9YCkpIDogcihmKTsKICAgICAgdS5kZWxldGUobik7CiAgICB9OwogICAgZm9yIChjb25zdCBuIG9mIGUpCiAgICAgIGguaGFzKG4pIHx8IHIobik7CiAgICByZXR1cm4gewogICAgICBhZGpMaXN0OiB0LAogICAgICByZXZlcnNlZEVkZ2VzOiBjLAogICAgICBhbGxFbnRpdHlJZHM6IFsuLi5lXQogICAgfTsKICB9Cn0KY2xhc3MgSHQgewogIHN0YXRpYyBhc3NpZ25MYXllcnMoZSwgcywgaSA9ICJhc2FwIikgewogICAgdmFyIHU7CiAgICBjb25zdCB0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGlmIChpID09PSAiYWxhcCIpIHsKICAgICAgY29uc3QgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHIgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IGcgb2YgZSkKICAgICAgICBjLnNldChnLCAwKSwgci5zZXQoZywgW10pOwogICAgICBmb3IgKGNvbnN0IFtnLCBtXSBvZiBzLmVudHJpZXMoKSkgewogICAgICAgIGMuc2V0KGcsIG0uc2l6ZSk7CiAgICAgICAgZm9yIChjb25zdCBEIG9mIG0pCiAgICAgICAgICAodSA9IHIuZ2V0KEQpKSA9PSBudWxsIHx8IHUucHVzaChnKTsKICAgICAgfQogICAgICBjb25zdCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZCA9IGUuZmlsdGVyKChnKSA9PiAoYy5nZXQoZykgfHwgMCkgPT09IDApOwogICAgICBmb3IgKGNvbnN0IGcgb2YgZCkgbi5zZXQoZywgMCk7CiAgICAgIGZvciAoOyBkLmxlbmd0aCA+IDA7ICkgewogICAgICAgIGNvbnN0IGcgPSBkLnNoaWZ0KCksIG0gPSBuLmdldChnKSB8fCAwOwogICAgICAgIGZvciAoY29uc3QgRCBvZiByLmdldChnKSB8fCBbXSkgewogICAgICAgICAgbi5zZXQoRCwgTWF0aC5tYXgobi5nZXQoRCkgfHwgMCwgbSArIDEpKTsKICAgICAgICAgIGNvbnN0IEUgPSAoYy5nZXQoRCkgfHwgMSkgLSAxOwogICAgICAgICAgYy5zZXQoRCwgRSksIEUgPT09IDAgJiYgZC5wdXNoKEQpOwogICAgICAgIH0KICAgICAgfQogICAgICBsZXQgZiA9IDA7CiAgICAgIGZvciAoY29uc3QgZyBvZiBuLnZhbHVlcygpKSBmID0gTWF0aC5tYXgoZiwgZyk7CiAgICAgIGZvciAoY29uc3QgZyBvZiBlKSB7CiAgICAgICAgY29uc3QgbSA9IG4uZ2V0KGcpID8/IGY7CiAgICAgICAgdC5zZXQoZywgZiAtIG0pOwogICAgICB9CiAgICB9IGVsc2UgewogICAgICBjb25zdCBjID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBuIG9mIGUpIGMuc2V0KG4sIDApOwogICAgICBmb3IgKGNvbnN0IG4gb2Ygcy52YWx1ZXMoKSkKICAgICAgICBmb3IgKGNvbnN0IGQgb2YgbikKICAgICAgICAgIGMuc2V0KGQsIChjLmdldChkKSB8fCAwKSArIDEpOwogICAgICBjb25zdCByID0gW107CiAgICAgIGZvciAoY29uc3QgbiBvZiBlKQogICAgICAgIChjLmdldChuKSB8fCAwKSA9PT0gMCAmJiAodC5zZXQobiwgMCksIHIucHVzaChuKSk7CiAgICAgIGZvciAoOyByLmxlbmd0aCA+IDA7ICkgewogICAgICAgIGNvbnN0IG4gPSByLnNoaWZ0KCksIGQgPSB0LmdldChuKSB8fCAwOwogICAgICAgIGZvciAoY29uc3QgZiBvZiBzLmdldChuKSB8fCBbXSkgewogICAgICAgICAgdC5zZXQoZiwgTWF0aC5tYXgodC5nZXQoZikgPz8gMCwgZCArIDEpKTsKICAgICAgICAgIGNvbnN0IGcgPSAoYy5nZXQoZikgfHwgMSkgLSAxOwogICAgICAgICAgYy5zZXQoZiwgZyksIGcgPT09IDAgJiYgci5wdXNoKGYpOwogICAgICAgIH0KICAgICAgfQogICAgICBmb3IgKGNvbnN0IG4gb2YgZSkKICAgICAgICB0LmhhcyhuKSB8fCB0LnNldChuLCAwKTsKICAgIH0KICAgIGNvbnN0IGggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbYywgcl0gb2YgdC5lbnRyaWVzKCkpCiAgICAgIGguaGFzKHIpIHx8IGguc2V0KHIsIFtdKSwgaC5nZXQocikucHVzaChjKTsKICAgIHJldHVybiBoOwogIH0KfQpjb25zdCBYdCA9IDcwLCBRID0gMjgsIHZ0ID0gNDgsIFR0ID0gNjAsIG50ID0gMjIsIHJ0ID0gMTgsIGR0ID0gMzgsIG10ID0gMjEwLCBqdCA9IDM2LCBHdCA9IDI2MCwgV3QgPSAxNjAsICR0ID0gMTgwLCBGdCA9IDU0OwpjbGFzcyBVdCB7CiAgc3RhdGljIGV4ZWN1dGUoZSwgcywgaSA9IHt9KSB7CiAgICBjb25zdCB0ID0ge30sIGggPSB7fSwgdSA9IGkuZGlyZWN0aW9uID8/ICJUQiIsIGMgPSB1ID09PSAiVEIiIHx8IHUgPT09ICJCVCIsIHIgPSBWdChlKSwgbiA9IFtdLCBkID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAoY29uc3QgbyBvZiBPYmplY3Qua2V5cyhlLm5vZGVzKSkKICAgICAgQnQobywgZSkgfHwgKG4ucHVzaChvKSwgZC5hZGQobykpOwogICAgZm9yIChjb25zdCBbbywgeV0gb2YgT2JqZWN0LmVudHJpZXMoZS5jb250YWluZXJzKSkgewogICAgICBpZiAoQnQobywgZSkpIGNvbnRpbnVlOwogICAgICBjb25zdCBsID0gci5nZXQobykgfHwgW107CiAgICAgICh5LmNvbGxhcHNlZCB8fCBsLmxlbmd0aCA9PT0gMCkgJiYgKG4ucHVzaChvKSwgZC5hZGQobykpOwogICAgfQogICAgaWYgKG4ubGVuZ3RoID09PSAwKQogICAgICByZXR1cm4geyBub2RlczogdCwgY29udGFpbmVyczogaCB9OwogICAgY29uc3QgZiA9IChvKSA9PiB7CiAgICAgIHZhciBsLCB4LCBwLCBiOwogICAgICBjb25zdCB5ID0gZS5jb250YWluZXJzW29dOwogICAgICByZXR1cm4geSA/IHkuY29sbGFwc2VkID8geyB3aWR0aDogbXQsIGhlaWdodDoganQgfSA6IHsKICAgICAgICB3aWR0aDogKChsID0gcy5nZXQobykpID09IG51bGwgPyB2b2lkIDAgOiBsLndpZHRoKSB8fCBHdCwKICAgICAgICBoZWlnaHQ6ICgoeCA9IHMuZ2V0KG8pKSA9PSBudWxsID8gdm9pZCAwIDogeC5oZWlnaHQpIHx8IFd0CiAgICAgIH0gOiB7CiAgICAgICAgd2lkdGg6ICgocCA9IHMuZ2V0KG8pKSA9PSBudWxsID8gdm9pZCAwIDogcC53aWR0aCkgfHwgJHQsCiAgICAgICAgaGVpZ2h0OiAoKGIgPSBzLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGIuaGVpZ2h0KSB8fCBGdAogICAgICB9OwogICAgfSwgZyA9IFtdLCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAoY29uc3QgbyBvZiBPYmplY3QudmFsdWVzKGUuZWRnZXMpKSB7CiAgICAgIGNvbnN0IHkgPSBPdChvLnNvdXJjZUlkLCBkLCByLCBlKSwgbCA9IE90KG8udGFyZ2V0SWQsIGQsIHIsIGUpOwogICAgICBpZiAoeSAmJiBsICYmIHkgIT09IGwpIHsKICAgICAgICBjb25zdCB4ID0gYCR7eX0tPiR7bH1gOwogICAgICAgIG0uaGFzKHgpIHx8IChtLmFkZCh4KSwgZy5wdXNoKHsgc291cmNlSWQ6IHksIHRhcmdldElkOiBsIH0pKTsKICAgICAgfQogICAgfQogICAgY29uc3QgRCA9IEt0KG4sIGcsIGUpOwogICAgbGV0IEUgPSBUdCwgdiA9IFR0OwogICAgZm9yIChjb25zdCBvIG9mIEQpIHsKICAgICAgY29uc3QgeSA9IG5ldyBTZXQobyksIGwgPSBnLmZpbHRlcigKICAgICAgICAocCkgPT4geS5oYXMocC5zb3VyY2VJZCkgJiYgeS5oYXMocC50YXJnZXRJZCkKICAgICAgKSwgeCA9IHF0KAogICAgICAgIG8sCiAgICAgICAgbCwKICAgICAgICBlLAogICAgICAgIHIsCiAgICAgICAgZiwKICAgICAgICBpCiAgICAgICk7CiAgICAgIGZvciAoY29uc3QgcCBvZiB4Lm5vZGVCb3hlcykKICAgICAgICB0W3AuaWRdID0gewogICAgICAgICAgaWQ6IHAuaWQsCiAgICAgICAgICB4OiBFICsgcC5sb2NhbFgsCiAgICAgICAgICB5OiB2ICsgcC5sb2NhbFksCiAgICAgICAgICB3aWR0aDogcC53aWR0aCwKICAgICAgICAgIGhlaWdodDogcC5oZWlnaHQKICAgICAgICB9OwogICAgICBmb3IgKGNvbnN0IHAgb2YgeC5jb250YWluZXJCb3hlcykKICAgICAgICBoW3AuaWRdID0gewogICAgICAgICAgaWQ6IHAuaWQsCiAgICAgICAgICB4OiBFICsgcC5sb2NhbFgsCiAgICAgICAgICB5OiB2ICsgcC5sb2NhbFksCiAgICAgICAgICB3aWR0aDogcC53aWR0aCwKICAgICAgICAgIGhlaWdodDogcC5oZWlnaHQKICAgICAgICB9OwogICAgICBjID8gRSArPSB4LndpZHRoICsgdnQgOiB2ICs9IHguaGVpZ2h0ICsgdnQ7CiAgICB9CiAgICByZXR1cm4gSXQuYXNzaWduRHluYW1pY1BvcnRTaWRlcyhlLCB0LCBoKSwgeyBub2RlczogdCwgY29udGFpbmVyczogaCB9OwogIH0KfQpmdW5jdGlvbiBxdChTLCBlLCBzLCBpLCB0LCBoKSB7CiAgY29uc3QgdSA9IGguZGlyZWN0aW9uID8/ICJUQiIsIGMgPSB1ID09PSAiVEIiIHx8IHUgPT09ICJCVCIsIHIgPSB1ID09PSAiQlQiIHx8IHUgPT09ICJSTCIsIHsgYWRqTGlzdDogbiB9ID0gTXQuZGVjb3VwbGVTdWJncmFwaChTLCBlKSwgZCA9IEh0LmFzc2lnbkxheWVycygKICAgIFMsCiAgICBuLAogICAgciA/ICJhbGFwIiA6ICJhc2FwIgogICksIGYgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAoY29uc3QgW2EsIHddIG9mIGQuZW50cmllcygpKQogICAgZm9yIChjb25zdCBNIG9mIHcpIGYuc2V0KE0sIGEpOwogIGNvbnN0IGcgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgRCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIEUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCB2ID0gKGEpID0+IHsKICAgIEQuaGFzKGEpIHx8IEQuc2V0KGEsIC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCkpLCBFLmhhcyhhKSB8fCBFLnNldChhLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKTsKICB9OwogIGZvciAoY29uc3QgYSBvZiBTKSB2KGEpOwogIGxldCBvID0gMDsKICBmb3IgKGNvbnN0IFthLCB3XSBvZiBuLmVudHJpZXMoKSkgewogICAgY29uc3QgTSA9IGYuZ2V0KGEpOwogICAgZm9yIChjb25zdCBJIG9mIHcpIHsKICAgICAgY29uc3QgQSA9IGYuZ2V0KEkpOwogICAgICBpZiAoQSAtIE0gPD0gMSkKICAgICAgICBELmdldChhKS5hZGQoSSksIEUuZ2V0KEkpLmFkZChhKTsKICAgICAgZWxzZSB7CiAgICAgICAgY29uc3QgUiA9IEp0KGEsIEksIHMsIG0pLCBYID0gUi5sZW5ndGggPiAwID8gUltSLmxlbmd0aCAtIDFdIDogbnVsbDsKICAgICAgICBsZXQgTCA9IGE7CiAgICAgICAgY29uc3QgVCA9IG8rKzsKICAgICAgICBmb3IgKGxldCBrID0gTSArIDE7IGsgPCBBOyBrKyspIHsKICAgICAgICAgIGNvbnN0IE8gPSBgX19kdW1teV8ke1R9XyR7a31gOwogICAgICAgICAgZy5hZGQoTyksIG0uc2V0KE8sIFgpLCB2KE8pLCBkLmhhcyhrKSB8fCBkLnNldChrLCBbXSksIGQuZ2V0KGspLnB1c2goTyksIGYuc2V0KE8sIGspLCBELmdldChMKS5hZGQoTyksIEUuZ2V0KE8pLmFkZChMKSwgTCA9IE87CiAgICAgICAgfQogICAgICAgIEQuZ2V0KEwpLmFkZChJKSwgRS5nZXQoSSkuYWRkKEwpOwogICAgICB9CiAgICB9CiAgfQogIGNvbnN0IHkgPSBBcnJheS5mcm9tKGQua2V5cygpKS5zb3J0KChhLCB3KSA9PiBhIC0gdyksIGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAoY29uc3QgYSBvZiB5KSB7CiAgICBjb25zdCB3ID0gZC5nZXQoYSkgfHwgW10sIE0gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgdy5mb3JFYWNoKChJLCBBKSA9PiBNLnNldChJLCBBKSksIGwuc2V0KAogICAgICBhLAogICAgICB4dCh3LCBNLCBzLCBtKQogICAgKTsKICB9CiAgZm9yIChsZXQgYSA9IDA7IGEgPCA0OyBhKyspIHsKICAgIGZvciAobGV0IHcgPSAxOyB3IDwgeS5sZW5ndGg7IHcrKykgewogICAgICBjb25zdCBNID0geVt3IC0gMV0sIEkgPSB5W3ddLCBBID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgbC5nZXQoTSkuZm9yRWFjaCgoTCwgVCkgPT4gQS5zZXQoTCwgVCkpOwogICAgICBjb25zdCBSID0gbC5nZXQoSSksIFggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBSLmZvckVhY2goKEwsIFQpID0+IHsKICAgICAgICBjb25zdCBrID0gQXJyYXkuZnJvbShFLmdldChMKSB8fCBbXSkuZmlsdGVyKChPKSA9PiBBLmhhcyhPKSk7CiAgICAgICAgWC5zZXQoCiAgICAgICAgICBMLAogICAgICAgICAgay5sZW5ndGggPT09IDAgPyBUIDogay5yZWR1Y2UoKE8sIF8pID0+IE8gKyBBLmdldChfKSwgMCkgLyBrLmxlbmd0aAogICAgICAgICk7CiAgICAgIH0pLCBsLnNldCgKICAgICAgICBJLAogICAgICAgIHh0KFIsIFgsIHMsIG0pCiAgICAgICk7CiAgICB9CiAgICBmb3IgKGxldCB3ID0geS5sZW5ndGggLSAyOyB3ID49IDA7IHctLSkgewogICAgICBjb25zdCBNID0geVt3ICsgMV0sIEkgPSB5W3ddLCBBID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgbC5nZXQoTSkuZm9yRWFjaCgoTCwgVCkgPT4gQS5zZXQoTCwgVCkpOwogICAgICBjb25zdCBSID0gbC5nZXQoSSksIFggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBSLmZvckVhY2goKEwsIFQpID0+IHsKICAgICAgICBjb25zdCBrID0gQXJyYXkuZnJvbShELmdldChMKSB8fCBbXSkuZmlsdGVyKChPKSA9PiBBLmhhcyhPKSk7CiAgICAgICAgWC5zZXQoCiAgICAgICAgICBMLAogICAgICAgICAgay5sZW5ndGggPT09IDAgPyBUIDogay5yZWR1Y2UoKE8sIF8pID0+IE8gKyBBLmdldChfKSwgMCkgLyBrLmxlbmd0aAogICAgICAgICk7CiAgICAgIH0pLCBsLnNldCgKICAgICAgICBJLAogICAgICAgIHh0KFIsIFgsIHMsIG0pCiAgICAgICk7CiAgICB9CiAgfQogIGNvbnN0IHggPSB5Lm1hcCgoYSkgPT4gbC5nZXQoYSkpLCBwID0gTWF0aC5tYXgoMCwgKGguY2hhbm5lbFNwYWNpbmcgPz8gUSkgLSBRKSwgYiA9IChhKSA9PiB7CiAgICBpZiAoZy5oYXMoYSkpIHJldHVybiBwOwogICAgY29uc3QgdyA9IHQoYSk7CiAgICByZXR1cm4gYyA/IHcud2lkdGggOiB3LmhlaWdodDsKICB9LCBqID0gYyA/IG50IDogZHQgKyBydCwgQiA9IChhLCB3KSA9PiB7CiAgICBjb25zdCBNID0gWihhLCBzLCBtKSwgSSA9IFoodywgcywgbSk7CiAgICBsZXQgQSA9IDA7CiAgICBmb3IgKDsgQSA8IE0ubGVuZ3RoICYmIEEgPCBJLmxlbmd0aCAmJiBNW0FdID09PSBJW0FdOyApCiAgICAgIEErKzsKICAgIGNvbnN0IFIgPSBNLmxlbmd0aCAtIEEgKyAoSS5sZW5ndGggLSBBKTsKICAgIHJldHVybiBRICsgUiAqIGo7CiAgfSwgWSA9IEl0LmFzc2lnbkJyYW5kZXNLb3BmKHsKICAgIGxheWVyczogeCwKICAgIGFkakxpc3Q6IEQsCiAgICBpbkFkakxpc3Q6IEUsCiAgICBkdW1teUlkczogZywKICAgIGdldEJyZWFkdGg6IGIsCiAgICBzZWNvbmRhcnlHYXA6IFEsCiAgICBnZXRHYXA6IEIKICB9KSwgJCA9IChyID8gWy4uLnldLnJldmVyc2UoKSA6IHkpLmZpbHRlcigKICAgIChhKSA9PiAobC5nZXQoYSkgfHwgW10pLnNvbWUoKHcpID0+ICFnLmhhcyh3KSkKICApLCBHID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgcSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChsZXQgYSA9IDA7IGEgPCAkLmxlbmd0aDsgYSsrKSB7CiAgICBjb25zdCB3ID0gJFthXTsKICAgIGZvciAoY29uc3QgTSBvZiBsLmdldCh3KSB8fCBbXSkKICAgICAgaWYgKCFnLmhhcyhNKSkKICAgICAgICBmb3IgKGNvbnN0IEkgb2YgWihNLCBzLCBtKSkgewogICAgICAgICAgY29uc3QgQSA9IEcuZ2V0KEkpOwogICAgICAgICAgQSA/IChBLm1pblBJZHggPSBNYXRoLm1pbihBLm1pblBJZHgsIGEpLCBBLm1heFBJZHggPSBNYXRoLm1heChBLm1heFBJZHgsIGEpKSA6IEcuc2V0KEksIHsgbWluUElkeDogYSwgbWF4UElkeDogYSB9KSwgcS5oYXMoSSkgfHwgcS5zZXQoSSwgW10pLCBxLmdldChJKS5wdXNoKE0pOwogICAgICAgIH0KICB9CiAgY29uc3QgRiA9ICQubWFwKAogICAgKGEpID0+IChsLmdldChhKSB8fCBbXSkuZmlsdGVyKCh3KSA9PiAhZy5oYXModykpCiAgKSwgSiA9IHp0KHMpLCBpdCA9IEFycmF5LmZyb20oRy5rZXlzKCkpLnNvcnQoCiAgICAoYSwgdykgPT4gKEouZ2V0KHcpIHx8IDApIC0gKEouZ2V0KGEpIHx8IDApCiAgKSwgZnQgPSBjID8gbnQgOiBkdCArIHJ0LCBodCA9IGMgPyBudCA6IHJ0LCBndCA9IGMgPyBtdCA6IDAsIHR0ID0gKGEpID0+IHsKICAgIGxldCB3ID0gMSAvIDAsIE0gPSAtMSAvIDA7CiAgICBmb3IgKGNvbnN0IFIgb2YgaS5nZXQoYSkgfHwgW10pCiAgICAgIGlmIChHLmhhcyhSKSkgewogICAgICAgIGNvbnN0IFggPSB0dChSKTsKICAgICAgICB3ID0gTWF0aC5taW4odywgWC5sZWZ0KSwgTSA9IE1hdGgubWF4KE0sIFgucmlnaHQpOwogICAgICB9IGVsc2UgaWYgKFkuaGFzKFIpKSB7CiAgICAgICAgY29uc3QgWCA9IFkuZ2V0KFIpOwogICAgICAgIHcgPSBNYXRoLm1pbih3LCBYKSwgTSA9IE1hdGgubWF4KE0sIFggKyBiKFIpKTsKICAgICAgfQogICAgY29uc3QgSSA9IHcgLSBmdCwgQSA9IE1hdGgubWF4KE0gKyBodCwgSSArIGd0KTsKICAgIHJldHVybiB7IGxlZnQ6IEksIHJpZ2h0OiBBIH07CiAgfSwgbHQgPSAoYSwgdykgPT4gewogICAgY29uc3QgTSA9IFooYSwgcywgbSk7CiAgICBsZXQgSSA9IDA7CiAgICBmb3IgKDsgSSA8IE0ubGVuZ3RoICYmIEkgPCB3Lmxlbmd0aCAmJiBNW0ldID09PSB3W0ldOyApCiAgICAgIEkrKzsKICAgIHJldHVybiBJIDwgTS5sZW5ndGggPyBNW0ldIDogbnVsbDsKICB9LCBQID0gKGEsIHcpID0+IHsKICAgIGNvbnN0IE0gPSBsdChhLCB3KTsKICAgIGlmIChNICYmIEcuaGFzKE0pKQogICAgICByZXR1cm4gdHQoTSk7CiAgICBjb25zdCBJID0gWS5nZXQoYSkgPz8gMDsKICAgIHJldHVybiB7IGxlZnQ6IEksIHJpZ2h0OiBJICsgYihhKSB9OwogIH0sIEMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAobGV0IGEgPSAwOyBhIDwgMzsgYSsrKQogICAgZm9yIChjb25zdCB3IG9mIGl0KSB7CiAgICAgIGNvbnN0IE0gPSBHLmdldCh3KSwgSSA9IHEuZ2V0KHcpLCBBID0gbmV3IFNldChJKSwgUiA9IFsuLi5aKHcsIHMsIEMpLCB3XTsKICAgICAgbGV0IFggPSAwLCBMID0gdHQodyk7CiAgICAgIGZvciAobGV0IFQgPSBNLm1pblBJZHg7IFQgPD0gTS5tYXhQSWR4OyBUKyspIHsKICAgICAgICBjb25zdCBrID0gRltUXSwgTyA9IGsuZmluZEluZGV4KChfKSA9PiBBLmhhcyhfKSk7CiAgICAgICAgaWYgKCEoTyA8PSAwKSkKICAgICAgICAgIGZvciAobGV0IF8gPSAwOyBfIDwgTzsgXysrKSB7CiAgICAgICAgICAgIGNvbnN0IFYgPSBrW19dLCBXID0gUChWLCBSKTsKICAgICAgICAgICAgWCA9IE1hdGgubWF4KFgsIFcucmlnaHQgKyBRIC0gTC5sZWZ0KTsKICAgICAgICAgIH0KICAgICAgfQogICAgICBpZiAoWCA+IDApIHsKICAgICAgICBmb3IgKGNvbnN0IFQgb2YgSSkKICAgICAgICAgIFkuc2V0KFQsIChZLmdldChUKSA/PyAwKSArIFgpOwogICAgICAgIEwgPSB0dCh3KTsKICAgICAgfQogICAgICBmb3IgKGxldCBUID0gTS5taW5QSWR4OyBUIDw9IE0ubWF4UElkeDsgVCsrKSB7CiAgICAgICAgY29uc3QgayA9IEZbVF07CiAgICAgICAgbGV0IE8gPSAtMTsKICAgICAgICBmb3IgKGxldCBWID0gay5sZW5ndGggLSAxOyBWID49IDA7IFYtLSkKICAgICAgICAgIGlmIChBLmhhcyhrW1ZdKSkgewogICAgICAgICAgICBPID0gVjsKICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICB9CiAgICAgICAgaWYgKE8gPT09IC0xIHx8IE8gPT09IGsubGVuZ3RoIC0gMSkgY29udGludWU7CiAgICAgICAgbGV0IF8gPSBMLnJpZ2h0ICsgUTsKICAgICAgICBmb3IgKGxldCBWID0gTyArIDE7IFYgPCBrLmxlbmd0aDsgVisrKSB7CiAgICAgICAgICBjb25zdCBXID0ga1tWXSwgdXQgPSBsdChXLCBSKTsKICAgICAgICAgIGlmICh1dCAmJiBHLmhhcyh1dCkpIHsKICAgICAgICAgICAgY29uc3Qgc3QgPSB0dCh1dCk7CiAgICAgICAgICAgIGlmIChzdC5sZWZ0IDwgXykgewogICAgICAgICAgICAgIGNvbnN0IFB0ID0gXyAtIHN0LmxlZnQ7CiAgICAgICAgICAgICAgZm9yIChjb25zdCBTdCBvZiBxLmdldCh1dCkgfHwgW10pCiAgICAgICAgICAgICAgICBZLnNldChTdCwgKFkuZ2V0KFN0KSA/PyAwKSArIFB0KTsKICAgICAgICAgICAgICBfID0gc3QucmlnaHQgKyBQdCArIFE7CiAgICAgICAgICAgIH0gZWxzZQogICAgICAgICAgICAgIF8gPSBNYXRoLm1heChfLCBzdC5yaWdodCArIFEpOwogICAgICAgICAgfSBlbHNlIHsKICAgICAgICAgICAgY29uc3Qgc3QgPSBZLmdldChXKSA/PyAwOwogICAgICAgICAgICBzdCA8IF8gPyAoWS5zZXQoVywgXyksIF8gKz0gYihXKSArIFEpIDogXyA9IHN0ICsgYihXKSArIFE7CiAgICAgICAgICB9CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgY29uc3QgSCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIE4gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGxldCBLID0gMDsKICBmb3IgKGxldCBhID0gMDsgYSA8ICQubGVuZ3RoOyBhKyspIHsKICAgIGNvbnN0IHcgPSBGW2FdOwogICAgbGV0IE0gPSAwLCBJID0gMCwgQSA9ICExOwogICAgZm9yIChjb25zdCBUIG9mIHcpIHsKICAgICAgY29uc3QgayA9IFooVCwgcywgbSk7CiAgICAgIGxldCBPID0gMCwgXyA9IDA7CiAgICAgIGZvciAoY29uc3QgViBvZiBrKSB7CiAgICAgICAgY29uc3QgVyA9IEcuZ2V0KFYpOwogICAgICAgIChXID09IG51bGwgPyB2b2lkIDAgOiBXLm1pblBJZHgpID09PSBhICYmIE8rKywgKFcgPT0gbnVsbCA/IHZvaWQgMCA6IFcubWF4UElkeCkgPT09IGEgJiYgXysrLCAhYyAmJiAoVyA9PSBudWxsID8gdm9pZCAwIDogVy5taW5QSWR4KSA9PT0gYSAmJiAoVyA9PSBudWxsID8gdm9pZCAwIDogVy5tYXhQSWR4KSA9PT0gYSAmJiAoQSA9ICEwKTsKICAgICAgfQogICAgICBNID0gTWF0aC5tYXgoTSwgTyksIEkgPSBNYXRoLm1heChJLCBfKTsKICAgIH0KICAgIGNvbnN0IFIgPSBjID8gTSAqIChkdCArIHJ0KSA6IE0gKiBudCwgWCA9IGMgPyBJICogcnQgOiBJICogbnQ7CiAgICBLICs9IFI7CiAgICBsZXQgTCA9IEEgPyBNYXRoLm1heCgwLCBtdCAtIG50ICogMikgOiAwOwogICAgZm9yIChjb25zdCBUIG9mIHcpIHsKICAgICAgY29uc3QgayA9IHQoVCksIE8gPSBjID8gay5oZWlnaHQgOiBrLndpZHRoLCBfID0gWS5nZXQoVCkgPz8gMCwgViA9IHsKICAgICAgICBpZDogVCwKICAgICAgICBsb2NhbFg6IGMgPyBfIDogSywKICAgICAgICBsb2NhbFk6IGMgPyBLIDogXywKICAgICAgICB3aWR0aDogay53aWR0aCwKICAgICAgICBoZWlnaHQ6IGsuaGVpZ2h0CiAgICAgIH07CiAgICAgIHMuY29udGFpbmVyc1tUXSA/IE4uc2V0KFQsIFYpIDogSC5zZXQoVCwgViksIEwgPSBNYXRoLm1heChMLCBPKTsKICAgIH0KICAgIEsgKz0gTCArIFggKyBYdDsKICB9CiAgZm9yIChjb25zdCBhIG9mIGl0KSB7CiAgICBjb25zdCB3ID0gaS5nZXQoYSkgfHwgW107CiAgICBpZiAody5sZW5ndGggPT09IDApIGNvbnRpbnVlOwogICAgbGV0IE0gPSAxIC8gMCwgSSA9IDEgLyAwLCBBID0gLTEgLyAwLCBSID0gLTEgLyAwOwogICAgZm9yIChjb25zdCBYIG9mIHcpIHsKICAgICAgY29uc3QgTCA9IEguZ2V0KFgpIHx8IE4uZ2V0KFgpOwogICAgICBMICYmIChNID0gTWF0aC5taW4oTSwgTC5sb2NhbFgpLCBJID0gTWF0aC5taW4oSSwgTC5sb2NhbFkpLCBBID0gTWF0aC5tYXgoQSwgTC5sb2NhbFggKyBMLndpZHRoKSwgUiA9IE1hdGgubWF4KFIsIEwubG9jYWxZICsgTC5oZWlnaHQpKTsKICAgIH0KICAgIE51bWJlci5pc0Zpbml0ZShNKSAmJiBOLnNldChhLCB7CiAgICAgIGlkOiBhLAogICAgICBsb2NhbFg6IE0gLSBudCwKICAgICAgbG9jYWxZOiBJIC0gZHQgLSBydCwKICAgICAgd2lkdGg6IE1hdGgubWF4KEEgLSBNICsgbnQgKiAyLCBtdCksCiAgICAgIGhlaWdodDogUiAtIEkgKyBkdCArIHJ0ICogMgogICAgfSk7CiAgfQogIGNvbnN0IHogPSBbLi4uSC52YWx1ZXMoKSwgLi4uTi52YWx1ZXMoKV0sIGV0ID0gTWF0aC5taW4oLi4uei5tYXAoKGEpID0+IGEubG9jYWxYKSwgMCksIGF0ID0gTWF0aC5taW4oLi4uei5tYXAoKGEpID0+IGEubG9jYWxZKSwgMCk7CiAgZm9yIChjb25zdCBhIG9mIHopCiAgICBhLmxvY2FsWCAtPSBldCwgYS5sb2NhbFkgLT0gYXQ7CiAgY29uc3Qgd3QgPSBNYXRoLm1heCguLi56Lm1hcCgoYSkgPT4gYS5sb2NhbFggKyBhLndpZHRoKSwgMCksIG90ID0gTWF0aC5tYXgoLi4uei5tYXAoKGEpID0+IGEubG9jYWxZICsgYS5oZWlnaHQpLCAwKTsKICByZXR1cm4gewogICAgd2lkdGg6IHd0LAogICAgaGVpZ2h0OiBvdCwKICAgIG5vZGVCb3hlczogQXJyYXkuZnJvbShILnZhbHVlcygpKSwKICAgIGNvbnRhaW5lckJveGVzOiBBcnJheS5mcm9tKE4udmFsdWVzKCkpCiAgfTsKfQpmdW5jdGlvbiB4dChTLCBlLCBzLCBpKSB7CiAgY29uc3QgdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGggPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCB1ID0gKHIpID0+IHsKICAgIHZhciBkOwogICAgaWYgKGguaGFzKHIpKSByZXR1cm47CiAgICBoLmFkZChyKTsKICAgIGNvbnN0IG4gPSAoKGQgPSBzLmNvbnRhaW5lcnNbcl0pID09IG51bGwgPyB2b2lkIDAgOiBkLnBhcmVudElkKSA/PyBudWxsOwogICAgdC5oYXMobikgfHwgdC5zZXQobiwgW10pLCB0LmdldChuKS5wdXNoKHsga2V5OiByLCBzY29yZTogMCB9KTsKICB9OwogIGZvciAoY29uc3QgciBvZiBTKSB7CiAgICBjb25zdCBuID0gWihyLCBzLCBpKTsKICAgIGZvciAoY29uc3QgZiBvZiBuKSB1KGYpOwogICAgY29uc3QgZCA9IG4ubGVuZ3RoID4gMCA/IG5bbi5sZW5ndGggLSAxXSA6IG51bGw7CiAgICB0LmhhcyhkKSB8fCB0LnNldChkLCBbXSksIHQuZ2V0KGQpLnB1c2goewogICAgICBrZXk6IHIsCiAgICAgIGxlYWZJZDogciwKICAgICAgc2NvcmU6IGUuZ2V0KHIpID8/IDAKICAgIH0pOwogIH0KICBjb25zdCBjID0gKHIpID0+IHsKICAgIGNvbnN0IGQgPSAodC5nZXQocikgfHwgW10pLm1hcCgobSkgPT4gbS5sZWFmSWQgPyB7IGlkczogW20ubGVhZklkXSwgYXZnU2NvcmU6IG0uc2NvcmUgfSA6IGMobS5rZXkpKTsKICAgIGQuc29ydCgobSwgRCkgPT4gbS5hdmdTY29yZSAtIEQuYXZnU2NvcmUpOwogICAgY29uc3QgZiA9IGQuZmxhdE1hcCgobSkgPT4gbS5pZHMpLCBnID0gZC5sZW5ndGggPiAwID8gZC5yZWR1Y2UoKG0sIEQpID0+IG0gKyBELmF2Z1Njb3JlLCAwKSAvIGQubGVuZ3RoIDogMDsKICAgIHJldHVybiB7IGlkczogZiwgYXZnU2NvcmU6IGcgfTsKICB9OwogIHJldHVybiBjKG51bGwpLmlkczsKfQpmdW5jdGlvbiBLdChTLCBlLCBzKSB7CiAgY29uc3QgaSA9IG5ldyBTZXQoUyksIHQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAoY29uc3QgbiBvZiBTKSB0LnNldChuLCBbXSk7CiAgZm9yIChjb25zdCBuIG9mIGUpCiAgICAhaS5oYXMobi5zb3VyY2VJZCkgfHwgIWkuaGFzKG4udGFyZ2V0SWQpIHx8ICh0LmdldChuLnNvdXJjZUlkKS5wdXNoKG4udGFyZ2V0SWQpLCB0LmdldChuLnRhcmdldElkKS5wdXNoKG4uc291cmNlSWQpKTsKICBjb25zdCBoID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgdSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChjb25zdCBuIG9mIFMpIHsKICAgIGNvbnN0IGQgPSBaKG4sIHMsIGgpOwogICAgaWYgKGQubGVuZ3RoID4gMCkgewogICAgICBjb25zdCBmID0gZFswXTsKICAgICAgdS5oYXMoZikgfHwgdS5zZXQoZiwgW10pLCB1LmdldChmKS5wdXNoKG4pOwogICAgfQogIH0KICBmb3IgKGNvbnN0IG4gb2YgdS52YWx1ZXMoKSkKICAgIGZvciAobGV0IGQgPSAxOyBkIDwgbi5sZW5ndGg7IGQrKykKICAgICAgdC5nZXQoblswXSkucHVzaChuW2RdKSwgdC5nZXQobltkXSkucHVzaChuWzBdKTsKICBjb25zdCBjID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgciA9IFtdOwogIGZvciAoY29uc3QgbiBvZiBTKSB7CiAgICBpZiAoYy5oYXMobikpIGNvbnRpbnVlOwogICAgY29uc3QgZCA9IFtdLCBmID0gW25dOwogICAgZm9yIChjLmFkZChuKTsgZi5sZW5ndGggPiAwOyApIHsKICAgICAgY29uc3QgZyA9IGYuc2hpZnQoKTsKICAgICAgZC5wdXNoKGcpOwogICAgICBmb3IgKGNvbnN0IG0gb2YgdC5nZXQoZykgfHwgW10pCiAgICAgICAgYy5oYXMobSkgfHwgKGMuYWRkKG0pLCBmLnB1c2gobSkpOwogICAgfQogICAgci5wdXNoKGQpOwogIH0KICByZXR1cm4gcjsKfQpmdW5jdGlvbiBPdChTLCBlLCBzLCBpKSB7CiAgdmFyIGgsIHU7CiAgbGV0IHQgPSBTOwogIGZvciAoOyB0OyApIHsKICAgIGlmIChlLmhhcyh0KSkgcmV0dXJuIHQ7CiAgICB0ID0gKChoID0gaS5ub2Rlc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IGgucGFyZW50SWQpID8/ICgodSA9IGkuY29udGFpbmVyc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IG51bGw7CiAgfQogIGlmIChpLmNvbnRhaW5lcnNbU10pIHsKICAgIGNvbnN0IGMgPSBbLi4ucy5nZXQoUykgfHwgW11dOwogICAgZm9yICg7IGMubGVuZ3RoID4gMDsgKSB7CiAgICAgIGNvbnN0IHIgPSBjLnNoaWZ0KCk7CiAgICAgIGlmIChlLmhhcyhyKSkgcmV0dXJuIHI7CiAgICAgIGNvbnN0IG4gPSBzLmdldChyKTsKICAgICAgbiAmJiBjLnB1c2goLi4ubik7CiAgICB9CiAgfQogIHJldHVybiBudWxsOwp9CmZ1bmN0aW9uIEJ0KFMsIGUpIHsKICB2YXIgaSwgdCwgaCwgdTsKICBsZXQgcyA9ICgoaSA9IGUubm9kZXNbU10pID09IG51bGwgPyB2b2lkIDAgOiBpLnBhcmVudElkKSA/PyAoKHQgPSBlLmNvbnRhaW5lcnNbU10pID09IG51bGwgPyB2b2lkIDAgOiB0LnBhcmVudElkKSA/PyBudWxsOwogIGZvciAoOyBzOyApIHsKICAgIGlmICgoaCA9IGUuY29udGFpbmVyc1tzXSkgIT0gbnVsbCAmJiBoLmNvbGxhcHNlZCkgcmV0dXJuICEwOwogICAgcyA9ICgodSA9IGUuY29udGFpbmVyc1tzXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IG51bGw7CiAgfQogIHJldHVybiAhMTsKfQpmdW5jdGlvbiBWdChTKSB7CiAgY29uc3QgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHMgPSAoaSwgdCkgPT4gewogICAgZS5oYXMoaSkgfHwgZS5zZXQoaSwgW10pLCBlLmdldChpKS5wdXNoKHQpOwogIH07CiAgZm9yIChjb25zdCBbaSwgdF0gb2YgT2JqZWN0LmVudHJpZXMoUy5ub2RlcykpIHModC5wYXJlbnRJZCA/PyBudWxsLCBpKTsKICBmb3IgKGNvbnN0IFtpLCB0XSBvZiBPYmplY3QuZW50cmllcyhTLmNvbnRhaW5lcnMpKSBzKHQucGFyZW50SWQgPz8gbnVsbCwgaSk7CiAgcmV0dXJuIGU7Cn0KZnVuY3Rpb24genQoUykgewogIGNvbnN0IGUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBzID0gKGkpID0+IHsKICAgIHZhciB1OwogICAgaWYgKGUuaGFzKGkpKSByZXR1cm4gZS5nZXQoaSk7CiAgICBjb25zdCB0ID0gKHUgPSBTLmNvbnRhaW5lcnNbaV0pID09IG51bGwgPyB2b2lkIDAgOiB1LnBhcmVudElkOwogICAgaWYgKCF0IHx8ICFTLmNvbnRhaW5lcnNbdF0pCiAgICAgIHJldHVybiBlLnNldChpLCAwKSwgMDsKICAgIGNvbnN0IGggPSAxICsgcyh0KTsKICAgIHJldHVybiBlLnNldChpLCBoKSwgaDsKICB9OwogIGZvciAoY29uc3QgaSBvZiBPYmplY3Qua2V5cyhTLmNvbnRhaW5lcnMpKQogICAgcyhpKTsKICByZXR1cm4gZTsKfQpmdW5jdGlvbiBaKFMsIGUsIHMpIHsKICB2YXIgaCwgdSwgYzsKICBjb25zdCBpID0gW107CiAgbGV0IHQgPSBzLmhhcyhTKSA/IHMuZ2V0KFMpIDogKChoID0gZS5ub2Rlc1tTXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGgucGFyZW50SWQpID8/ICgodSA9IGUuY29udGFpbmVyc1tTXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IG51bGw7CiAgZm9yICg7IHQ7ICkKICAgIGkucHVzaCh0KSwgdCA9ICgoYyA9IGUuY29udGFpbmVyc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IGMucGFyZW50SWQpID8/IG51bGw7CiAgcmV0dXJuIGkucmV2ZXJzZSgpOwp9CmZ1bmN0aW9uIEp0KFMsIGUsIHMsIGkpIHsKICBjb25zdCB0ID0gWihTLCBzLCBpKSwgaCA9IFooZSwgcywgaSksIHUgPSBbXTsKICBmb3IgKGxldCBjID0gMDsgYyA8IE1hdGgubWluKHQubGVuZ3RoLCBoLmxlbmd0aCkgJiYgdFtjXSA9PT0gaFtjXTsgYysrKQogICAgdS5wdXNoKHRbY10pOwogIHJldHVybiB1Owp9CmZ1bmN0aW9uIFJ0KFMsIGUsIHMpIHsKICB2YXIgaCwgdTsKICBsZXQgaSA9IFMsIHQgPSBudWxsOwogIGZvciAoOyBpOyApCiAgICBzLmhhcyhpKSAmJiAodCA9IGkpLCBpID0gKChoID0gZS5ub2Rlc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGgucGFyZW50SWQpID8/ICgodSA9IGUuY29udGFpbmVyc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IHZvaWQgMDsKICByZXR1cm4gdCA/PyBTOwp9CmNsYXNzIFF0IHsKICBhc3luYyBleGVjdXRlKGUsIHMsIGkpIHsKICAgIGNvbnN0IHQgPSBPYmplY3QudmFsdWVzKGUuY29udGFpbmVycyksIGggPSBuZXcgU2V0KAogICAgICB0LmZpbHRlcigoZCkgPT4gISFkLmNvbGxhcHNlZCkubWFwKChkKSA9PiBkLmlkKQogICAgKSwgdSA9IHt9OwogICAgZm9yIChjb25zdCBbZCwgZl0gb2YgT2JqZWN0LmVudHJpZXMoZS5lZGdlcykpIHsKICAgICAgY29uc3QgZyA9IFJ0KGYuc291cmNlSWQsIGUsIGgpLCBtID0gUnQoZi50YXJnZXRJZCwgZSwgaCk7CiAgICAgIGcgIT09IG0gJiYgKHVbZF0gPSB7CiAgICAgICAgLi4uZiwKICAgICAgICBzb3VyY2VJZDogZywKICAgICAgICB0YXJnZXRJZDogbQogICAgICB9KTsKICAgIH0KICAgIGNvbnN0IGMgPSB7CiAgICAgIC4uLmUsCiAgICAgIGVkZ2VzOiB1CiAgICB9LCByID0gT2JqZWN0LmtleXMoZS5jb250YWluZXJzKS5sZW5ndGg7CiAgICByZXR1cm4gKGkgIT0gbnVsbCAmJiBpLm1vZGUgJiYgaS5tb2RlICE9PSAiYXV0byIgPyBpLm1vZGUgOiByID4gMCA/ICJjb25jdXJyZW50IiA6ICJmbG93IikgPT09ICJjb25jdXJyZW50IiA/IHl0LmV4ZWN1dGUoCiAgICAgIGMsCiAgICAgIG5ldyBZdCgoaSA9PSBudWxsID8gdm9pZCAwIDogaS5hc3BlY3RSYXRpbykgPz8gMS41NSksCiAgICAgIHMKICAgICkgOiBVdC5leGVjdXRlKGMsIHMsIGkpOwogIH0KfQpjb25zdCBadCA9IG5ldyBRdCgpOwpzZWxmLm9ubWVzc2FnZSA9IGFzeW5jIChTKSA9PiB7CiAgY29uc3QgeyBpZDogZSwgZ3JhcGg6IHMsIG1lYXN1cmVtZW50czogaSwgb3B0aW9uczogdCB9ID0gUy5kYXRhOwogIHRyeSB7CiAgICBjb25zdCBoID0gbmV3IE1hcChpKSwgdSA9IGF3YWl0IFp0LmV4ZWN1dGUocywgaCwgdCk7CiAgICBzZWxmLnBvc3RNZXNzYWdlKHsgaWQ6IGUsIHN1Y2Nlc3M6ICEwLCBsYXlvdXQ6IHUgfSk7CiAgfSBjYXRjaCAoaCkgewogICAgc2VsZi5wb3N0TWVzc2FnZSh7IGlkOiBlLCBzdWNjZXNzOiAhMSwgZXJyb3I6IGgubWVzc2FnZSB9KTsKICB9Cn07Cg==", pg = (e) => Uint8Array.from(atob(e), (t) => t.charCodeAt(0)), Qe = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", pg(ve)], { type: "text/javascript;charset=utf-8" });
function Gg(e) {
  let t;
  try {
    if (t = Qe && (self.URL || self.webkitURL).createObjectURL(Qe), !t) throw "";
    const g = new Worker(t, {
      type: "module",
      name: e == null ? void 0 : e.name
    });
    return g.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(t);
    }), g;
  } catch {
    return new Worker(
      "data:text/javascript;base64," + ve,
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
          const { id: g, success: r, layout: I, error: h } = t.data, u = this.pendingRequests.get(g);
          u && (this.pendingRequests.delete(g), r ? u.resolve(I) : u.reject(new Error(h)));
        }, this.worker.onerror = (t) => {
          console.warn("[SysFlow Worker] Error in worker, falling back to sync engine:", t);
        };
      } catch (t) {
        console.warn("[SysFlow Worker] Failed to instantiate worker. Falling back to sync engine:", t), this.worker = null;
      }
  }
  execute(t, g, r) {
    return this.worker ? new Promise((I, h) => {
      const u = `req_${Date.now()}_${Math.random()}`;
      this.pendingRequests.set(u, { resolve: I, reject: h });
      const n = Array.from(g.entries());
      this.worker.postMessage({
        id: u,
        graph: t,
        measurements: n,
        options: r
      });
    }) : this.fallbackEngine.execute(t, g, r);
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
  onDragEnd(t) {
    const { draggedEntity: g, hoveredEntity: r, graph: I } = t;
    return r && r.id === g.id ? null : r && I.containers[r.id] ? g.parentId === r.id ? null : {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: g.id,
        newParentId: r.id
      }
    } : !r && g.parentId !== null && g.parentId !== void 0 ? {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: g.id,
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
      draggedEntity: g,
      selectedEntities: r,
      hoveredEdge: I,
      hoveredEntity: h,
      cursorWorld: u,
      startWorldPos: n,
      graph: C
    } = t, c = r && r.length > 1 ? r : [g], f = c.length > 1, B = Math.hypot(
      u.x - n.x,
      u.y - n.y
    );
    if (h && C.containers[h.id]) {
      const w = c.filter((H) => H.id !== h.id && H.parentId !== h.id).map((H) => H.id);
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
    if (!h && !I) {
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
        (W) => W.targetId === g.id
      ), H = Object.values(C.edges).filter(
        (W) => W.sourceId === g.id
      );
      return w.length === 1 && H.length === 1 && w[0].sourceId !== H[0].targetId && C.nodes[g.id] && w.length === 1 && H.length === 1 && w[0].sourceId !== H[0].targetId ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: g.id,
          incomingEdgeId: w[0].id,
          outgoingEdgeId: H[0].id
        }
      } : B >= this.dragOffThreshold && g.parentId !== null && g.parentId !== void 0 ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: g.id,
          newParentId: null
        }
      } : null;
    }
    if (f || !C.nodes[g.id] || B <= 4)
      return null;
    const G = (w) => {
      const H = C.nodes[w.id] || w;
      if (!H.ports || H.ports.length === 0) return "";
      const W = Object.values(C.edges).find((y) => y.targetId === w.id);
      if (W) {
        const y = H.ports.find((s) => s.id === W.targetPortId);
        if (y) return y.id;
      }
      const d = new Set(
        Object.values(C.edges).filter((y) => y.sourceId === w.id).map((y) => y.sourcePortId)
      ), o = H.ports.find((y) => !d.has(y.id));
      return o ? o.id : H.ports[0].id;
    };
    if (I)
      return I.sourceId === g.id || I.targetId === g.id ? null : {
        type: "EDGE_REWIRE",
        payload: {
          edgeId: I.id,
          newSourceId: I.sourceId,
          newTargetId: g.id,
          newTargetPortId: G(g)
        }
      };
    if (h && h.id !== g.id && C.nodes[h.id]) {
      const w = Object.values(C.edges).find(
        (H) => H.targetId === h.id && H.sourceId !== g.id
      );
      if (w)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: w.id,
            newSourceId: w.sourceId,
            newTargetId: g.id,
            newTargetPortId: G(g)
          }
        };
    }
    return null;
  }
}
function kg(e, t = { min: 0.15, max: 3 }) {
  const [g, r] = bt({
    x: 80,
    y: 80,
    zoom: 1
  }), I = Bt(g), h = Bt(!1), u = Bt({ x: 0, y: 0 }), n = t.min, C = t.max, c = et(
    (p) => {
      const K = typeof p == "function" ? p(I.current) : p;
      I.current = K, r(K);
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
      const Y = e.current.getBoundingClientRect(), a = I.current;
      return {
        x: (p - Y.left - a.x) / a.zoom,
        y: (K - Y.top - a.y) / a.zoom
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
      let Y = 1 / 0, a = 1 / 0, m = -1 / 0, A = -1 / 0;
      for (const _ of K)
        Y = Math.min(Y, _.x), a = Math.min(a, _.y), m = Math.max(m, _.x + _.width), A = Math.max(A, _.y + _.height);
      const S = e.current.getBoundingClientRect(), D = 80, Z = Math.max(m - Y, 100), v = Math.max(A - a, 100), F = (S.width - D * 2) / Z, E = (S.height - D * 2) / v, J = Math.min(
        Math.max(Math.min(F, E), n),
        Math.min(C, 1.25)
      ), $ = (S.width - Z * J) / 2 - Y * J, M = (S.height - v * J) / 2 - a * J;
      c({
        x: $,
        y: M,
        zoom: J
      });
    },
    [e, n, C, c]
  );
  Pt(() => {
    const p = e.current;
    if (!p) return;
    const K = (Y) => {
      Y.preventDefault(), Y.stopPropagation();
      const a = Y.deltaMode === 1 ? 16 : Y.deltaMode === 2 ? 400 : 1, m = Y.deltaX * a, A = Y.deltaY * a;
      if (Y.ctrlKey || Y.metaKey) {
        const S = p.getBoundingClientRect(), D = Y.clientX - S.left, Z = Y.clientY - S.top, v = I.current, F = Math.max(-100, Math.min(100, A)), E = Math.exp(-F * 0.01), J = Math.min(Math.max(v.zoom * E, n), C), $ = D - (D - v.x) * (J / v.zoom), M = Z - (Z - v.y) * (J / v.zoom);
        c({ x: $, y: M, zoom: J });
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
  }, [e, n, C, c]);
  const w = et((p) => {
  }, []), H = et((p, K) => {
    h.current = !0;
    const Y = I.current;
    u.current = { x: p - Y.x, y: K - Y.y };
  }, []), W = et(
    (p, K) => {
      h.current && c((Y) => ({
        ...Y,
        x: p - u.current.x,
        y: K - u.current.y
      }));
    },
    [c]
  ), d = et(() => {
    h.current = !1;
  }, []), o = et(
    (p, K, Y, a, m) => {
      if (!e.current) return;
      const A = e.current.getBoundingClientRect(), S = Math.min(Math.max(m, n), C);
      c({
        x: Y - A.left - p * S,
        y: a - A.top - K * S,
        zoom: S
      });
    },
    [e, n, C, c]
  ), y = et(() => {
    c({ x: 80, y: 80, zoom: 1 });
  }, [c]), s = et(
    (p) => {
      c((K) => {
        const Y = Math.min(Math.max(K.zoom * p, n), C);
        if (!e.current)
          return { ...K, zoom: Y };
        const a = e.current.getBoundingClientRect(), m = a.width / 2, A = a.height / 2, S = Y / K.zoom;
        return {
          x: m - (m - K.x) * S,
          y: A - (A - K.y) * S,
          zoom: Y
        };
      });
    },
    [e, n, C, c]
  ), l = et(() => s(1.2), [s]), b = et(() => s(1 / 1.2), [s]);
  return {
    transform: g,
    setTransform: c,
    panBy: f,
    screenToWorld: B,
    onWheel: w,
    startPan: H,
    updatePan: W,
    endPan: d,
    applyPinch: o,
    resetTransform: y,
    zoomIn: l,
    zoomOut: b,
    zoomToFit: G,
    isPanning: h
  };
}
function xg(e) {
  const [t, g] = bt(
    /* @__PURE__ */ new Map()
  );
  Bt(/* @__PURE__ */ new Map());
  const r = Bt(/* @__PURE__ */ new Map()), I = et((h, u) => {
    u ? r.current.set(h, u) : r.current.delete(h);
  }, []);
  return Pt(() => {
    const h = new ResizeObserver((u) => {
      let n = !1;
      const C = new Map(t);
      for (const c of u) {
        const f = c.target.getAttribute("data-sysflow-measure-id");
        if (!f) continue;
        const B = Math.ceil(c.contentRect.width), G = Math.ceil(c.contentRect.height), w = C.get(f);
        (!w || w.width !== B || w.height !== G) && (C.set(f, { width: B, height: G }), n = !0);
      }
      n && g(C);
    });
    return r.current.forEach((u) => h.observe(u)), () => {
      h.disconnect();
    };
  }, [e]), { measurements: t, registerMeasureElement: I };
}
function Hg(e, t, g, r, I, h = [], u = "LR", n) {
  const [C, c] = bt(null), f = Bt(C);
  f.current = C;
  const B = Bt(null), G = Bt(!1), w = Bt(!1), [H, W] = bt(null), d = Bt(null), o = Bt(null), y = et(
    (a, m) => {
      let A = null, S = 1 / 0;
      for (const [D, Z] of Object.entries(t.containers))
        if (D !== m && a.x >= Z.x && a.x <= Z.x + Z.width && a.y >= Z.y && a.y <= Z.y + Z.height) {
          const v = Z.width * Z.height;
          v < S && (S = v, A = e.containers[D] || null);
        }
      if (A) return A;
      for (const [D, Z] of Object.entries(t.nodes))
        if (D !== m && a.x >= Z.x && a.x <= Z.x + Z.width && a.y >= Z.y && a.y <= Z.y + Z.height)
          return e.nodes[D] || null;
      return null;
    },
    [t, e]
  ), s = et(
    (a, m) => {
      if (e.containers[m]) return null;
      let A = null, S = 45;
      const D = (Z, v) => {
        const F = e.nodes[Z], E = t.nodes[Z];
        if (F && E) {
          const M = Mt(
            F,
            E,
            u,
            e.edges,
            n
          ).get(v);
          return M ? { x: M.worldX, y: M.worldY } : { x: E.x + E.width / 2, y: E.y + E.height / 2 };
        }
        const J = t.containers[Z];
        return J ? { x: J.x + J.width / 2, y: J.y + J.height / 2 } : null;
      };
      for (const Z of Object.values(e.edges)) {
        if (Z.sourceId === m || Z.targetId === m) continue;
        const v = D(Z.sourceId, Z.sourcePortId), F = D(Z.targetId, Z.targetPortId);
        if (!v || !F) continue;
        const E = F.x - v.x, J = F.y - v.y, $ = E * E + J * J, M = $ === 0 ? 0 : Math.max(0, Math.min(1, ((a.x - v.x) * E + (a.y - v.y) * J) / $)), _ = v.x + M * E, Q = v.y + M * J, V = Math.hypot(a.x - _, a.y - Q);
        V < S && (S = V, A = Z);
      }
      return A;
    },
    [t, e, u, n]
  ), l = et(
    (a, m) => {
      if (m.stopPropagation(), g.canDrag && !g.canDrag(a, e))
        return;
      const S = h.length > 1 && h.includes(a.id) ? h.map(
        (Z) => e.nodes[Z] ?? e.containers[Z]
      ).filter((Z) => !!Z) : [a];
      B.current = { x: m.clientX, y: m.clientY }, G.current = !1, w.current = !1;
      const D = r(m.clientX, m.clientY);
      c({
        draggedEntity: a,
        draggedEntities: S.length > 0 ? S : [a],
        ghostPosition: D,
        startPosition: D
      });
    },
    [e, g, r, h]
  ), b = et(
    (a, m) => {
      const A = f.current;
      if (!A) return;
      !G.current && B.current && Math.hypot(
        a - B.current.x,
        m - B.current.y
      ) > 4 && (G.current = !0);
      const S = r(a, m), D = y(
        S,
        A.draggedEntity.id
      ), Z = s(
        S,
        A.draggedEntity.id
      );
      d.current = D, o.current = Z, D && e.containers[D.id] ? W(D.id) : W(null);
      const v = g.onDragMove ? g.onDragMove({
        draggedEntity: A.draggedEntity,
        selectedEntities: A.draggedEntities,
        cursorWorld: S,
        startWorldPos: A.startPosition,
        hoveredEntity: D,
        hoveredEdge: Z,
        graph: e,
        layout: t
      }) : S;
      v && c((F) => F ? { ...F, ghostPosition: v } : null);
    },
    [r, g, e, t, y, s]
  ), p = et(
    (a) => {
      b(a.clientX, a.clientY);
    },
    [b]
  ), K = et(
    (a) => {
      const m = f.current;
      if (!m) return;
      const A = G.current;
      if (A && (w.current = !0, window.setTimeout(() => {
        w.current = !1;
      }, 0)), B.current = null, G.current = !1, !A) {
        c(null), W(null), d.current = null, o.current = null;
        return;
      }
      const S = r(a.clientX, a.clientY), D = y(S, m.draggedEntity.id), Z = s(S, m.draggedEntity.id), v = g.onDragEnd({
        draggedEntity: m.draggedEntity,
        selectedEntities: m.draggedEntities,
        cursorWorld: S,
        startWorldPos: m.startPosition,
        hoveredEntity: D,
        hoveredEdge: Z,
        graph: e,
        layout: t
      });
      try {
        v && I(v);
      } finally {
        c(null), W(null), d.current = null, o.current = null;
      }
    },
    [r, g, e, t, y, s, I]
  ), Y = et(() => w.current ? (w.current = !1, !0) : !1, []);
  return {
    dragState: C,
    hoveredContainerId: H,
    handlePointerDown: l,
    handlePointerMove: p,
    handlePointerUp: K,
    updateDragAtScreenPos: b,
    consumeSuppressClick: Y
  };
}
function Eg(e, t) {
  const g = [], r = [], I = [], h = [], u = [], n = [], C = [], c = [];
  for (const [f, B] of Object.entries(t.nodes))
    e.nodes[f] ? e.nodes[f] !== B && r.push(B) : g.push(B);
  for (const f of Object.keys(e.nodes))
    t.nodes[f] || I.push(f);
  for (const [f, B] of Object.entries(t.containers))
    e.containers[f] ? e.containers[f] !== B && u.push(B) : h.push(B);
  for (const f of Object.keys(e.containers))
    t.containers[f] || n.push(f);
  for (const [f, B] of Object.entries(t.edges))
    e.edges[f] || C.push(B);
  for (const [f, B] of Object.entries(e.edges))
    t.edges[f] || c.push(B);
  return {
    createdNodes: g,
    updatedNodes: r,
    deletedNodes: I,
    createdContainers: h,
    updatedContainers: u,
    deletedContainers: n,
    createdEdges: C,
    deletedEdges: c
  };
}
function Yg(e) {
  return e.createdNodes.length > 0 || e.updatedNodes.length > 0 || e.deletedNodes.length > 0 || e.deletedContainers && e.deletedContainers.length > 0 || e.createdEdges.length > 0 || e.deletedEdges.length > 0;
}
function zg(e, t) {
  const [g, r] = bt({
    history: [e],
    index: 0
  }), [I, h] = bt(null), u = Bt(t);
  u.current = t;
  const n = g.history[g.index] ?? g.history[0] ?? e, C = et((s) => {
    var b;
    const l = me(s);
    if ((b = u.current) != null && b.onMutate) {
      const p = Eg(n, l);
      Yg(p) && u.current.onMutate(p);
    }
    r((p) => {
      const K = p.history.slice(0, p.index + 1);
      return {
        history: [...K, l],
        index: K.length
      };
    });
  }, [n]), c = et((s) => {
    const l = me(s);
    r({
      history: [l],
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
      let l = s;
      if ((Y = u.current) != null && Y.canDelete) {
        const a = u.current.canDelete(s);
        if (typeof a == "boolean") {
          if (!a) return;
        } else Array.isArray(a) && (l = a);
      }
      if (l.length === 0) return;
      const b = { ...n.nodes }, p = { ...n.containers }, K = { ...n.edges };
      for (const a of l)
        delete b[a], delete p[a], delete K[a];
      C({
        ...n,
        nodes: b,
        containers: p,
        edges: K
      });
    },
    [n, C]
  ), w = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (s) => {
    const l = Math.random() * 16 | 0;
    return (s === "x" ? l : l & 3 | 8).toString(16);
  }), H = et(
    (s) => {
      var p, K, Y;
      const l = n, b = u.current;
      if (s.type === "ENTITY_REPARENT") {
        const { entityId: a, newParentId: m } = s.payload, A = {
          ...l,
          nodes: { ...l.nodes },
          containers: { ...l.containers }
        };
        A.nodes[a] ? A.nodes[a] = { ...A.nodes[a], parentId: m } : A.containers[a] && (A.containers[a] = { ...A.containers[a], parentId: m }), C(A);
      } else if (s.type === "ENTITIES_REPARENT") {
        const { entityIds: a, newParentId: m } = s.payload;
        if (!a || a.length === 0) return;
        const A = { ...l.nodes }, S = { ...l.containers };
        let D = !1;
        for (const Z of a)
          A[Z] && A[Z].parentId !== m ? (A[Z] = { ...A[Z], parentId: m }, D = !0) : S[Z] && S[Z].parentId !== m && (S[Z] = {
            ...S[Z],
            parentId: m
          }, D = !0);
        D && C({
          ...l,
          nodes: A,
          containers: S
        });
      } else if (s.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: a, direction: m, suggestedNewNodeId: A, suggestedNewEdge1Id: S, suggestedNewEdge2Id: D } = s.payload, Z = l.edges[a.id];
        if (!Z) return;
        const v = l.nodes[Z.sourceId];
        if (b != null && b.canConnect && (!b.canConnect(Z.sourceId, A) || !b.canConnect(A, Z.targetId)))
          return;
        const F = m === "BT", E = m === "TB", J = `p_in_${Date.now()}`, $ = `p_out_${Date.now() + 1}`;
        let M = "left", _ = "right";
        F ? (M = "bottom", _ = "top") : E ? (M = "top", _ = "bottom") : m === "RL" && (M = "right", _ = "left");
        const Q = (p = b == null ? void 0 : b.createNodeEntity) == null ? void 0 : p.call(b, {
          edge: Z,
          direction: m,
          suggestedType: (v == null ? void 0 : v.type) || "FlowTask"
        }), V = {
          id: (Q == null ? void 0 : Q.id) || A,
          label: (Q == null ? void 0 : Q.label) || `Node ${Object.keys(l.nodes).length + 1}`,
          type: (Q == null ? void 0 : Q.type) || (v == null ? void 0 : v.type) || "FlowTask",
          parentId: (Q == null ? void 0 : Q.parentId) ?? (v == null ? void 0 : v.parentId) ?? null,
          ports: (Q == null ? void 0 : Q.ports) || [
            { id: J, label: "in", side: M },
            { id: $, label: "out", side: _ }
          ],
          data: (Q == null ? void 0 : Q.data) || {},
          ...Q
        }, nt = V.ports.find((dt) => dt.label.toLowerCase().includes("in")) || V.ports.find((dt) => dt.side === (F ? "bottom" : "top")) || V.ports[0], st = V.ports.find((dt) => dt.label.toLowerCase().includes("out")) || V.ports.find((dt) => dt.side === (F ? "top" : "bottom")) || V.ports[V.ports.length - 1], ft = nt ? nt.id : J, tt = st ? st.id : $, yt = {
          id: S,
          sourceId: Z.sourceId,
          sourcePortId: Z.sourcePortId,
          targetId: V.id,
          targetPortId: ft
        }, Kt = {
          id: D,
          sourceId: V.id,
          sourcePortId: tt,
          targetId: Z.targetId,
          targetPortId: Z.targetPortId
        }, it = { ...l.edges };
        delete it[Z.id], it[S] = yt, it[D] = Kt, C({
          ...l,
          nodes: { ...l.nodes, [V.id]: V },
          edges: it
        });
      } else if (s.type === "NODE_EXTRACT") {
        const { incomingEdgeId: a, outgoingEdgeId: m } = s.payload, A = l.edges[a], S = l.edges[m];
        if (!A || !S || b != null && b.canConnect && !b.canConnect(A.sourceId, S.targetId))
          return;
        const D = { ...l.edges };
        delete D[a], delete D[m];
        const Z = w();
        D[Z] = {
          id: Z,
          sourceId: A.sourceId,
          sourcePortId: A.sourcePortId,
          targetId: S.targetId,
          targetPortId: S.targetPortId
        }, C({
          ...l,
          edges: D
        });
      } else if (s.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: a,
          position: m,
          portId: A,
          direction: S,
          suggestedNewNodeId: D,
          suggestedNewEdgeId: Z
        } = s.payload, v = S === "BT", F = S === "TB", E = S === "RL", J = v ? "bottom" : F ? "top" : E ? "right" : "left", $ = v ? "top" : F ? "bottom" : E ? "left" : "right", M = `p_in_${Date.now()}`, _ = `p_out_${Date.now() + 1}`, Q = A ? a.ports.find((N) => N.id === A) : void 0, V = ((K = Q == null ? void 0 : Q.label) == null ? void 0 : K.toLowerCase()) || "", nt = V === "in" || V.startsWith("in_") || V.endsWith("_in"), st = V === "out" || V.startsWith("out_") || V.endsWith("_out"), tt = nt ? !0 : st ? !1 : v && m === "bottom" || F && m === "top" || !v && !F && !E && m === "left" || E && m === "right", yt = tt ? D : a.id, Kt = tt ? a.id : D;
        if (b != null && b.canConnect && !b.canConnect(yt, Kt))
          return;
        const it = (Y = b == null ? void 0 : b.createNodeEntity) == null ? void 0 : Y.call(b, {
          sourceNode: a,
          position: m,
          direction: S,
          suggestedType: a.type
        }), dt = {
          id: (it == null ? void 0 : it.id) || D,
          label: (it == null ? void 0 : it.label) || `Node ${Object.keys(l.nodes).length + 1}`,
          type: (it == null ? void 0 : it.type) || a.type,
          ports: (it == null ? void 0 : it.ports) || [
            { id: M, label: "in", side: J },
            { id: _, label: "out", side: $ }
          ],
          data: (it == null ? void 0 : it.data) || {},
          parentId: (it == null ? void 0 : it.parentId) ?? (a == null ? void 0 : a.parentId) ?? null,
          ...it
        }, x = dt.ports.find((N) => N.label.toLowerCase().includes("in")) || dt.ports.find((N) => N.side === J) || dt.ports[0], P = dt.ports.find((N) => N.label.toLowerCase().includes("out")) || dt.ports.find((N) => N.side === $) || dt.ports[dt.ports.length - 1], O = x ? x.id : M, R = P ? P.id : _, q = Q || a.ports.find((N) => N.label.toLowerCase() === "in") || a.ports[0], T = Q || a.ports.find((N) => N.label.toLowerCase() === "out") || a.ports[a.ports.length - 1], rt = tt ? {
          id: Z,
          sourceId: dt.id,
          sourcePortId: R,
          targetId: a.id,
          targetPortId: (q == null ? void 0 : q.id) || "in"
        } : {
          id: Z,
          sourceId: a.id,
          sourcePortId: (T == null ? void 0 : T.id) || "out",
          targetId: dt.id,
          targetPortId: O
        };
        C({
          ...l,
          nodes: { ...l.nodes, [dt.id]: dt },
          edges: { ...l.edges, [Z]: rt }
        });
      } else if (s.type === "CONTAINER_TOGGLE_COLLAPSE") {
        const { containerId: a, collapsed: m } = s.payload;
        l.containers[a] && C({
          ...l,
          containers: {
            ...l.containers,
            [a]: { ...l.containers[a], collapsed: m }
          }
        });
      } else if (s.type === "NODE_UPDATE") {
        const { id: a, updates: m } = s.payload;
        l.nodes[a] && C({
          ...l,
          nodes: {
            ...l.nodes,
            [a]: { ...l.nodes[a], ...m }
          }
        });
      } else if (s.type === "EDGE_CREATE") {
        const a = s.payload.edge, m = a.sourceId, A = a.targetId, S = a.sourcePortId, D = a.targetPortId;
        if (b != null && b.canConnect && !b.canConnect(m, A, S, D))
          return;
        const Z = s.payload.id || a.id || w();
        C({
          ...l,
          edges: {
            ...l.edges,
            [Z]: { id: Z, ...a }
          }
        });
      } else if (s.type === "EDGE_DELETE") {
        const a = s.payload.edgeId || s.payload.id, m = { ...l.edges };
        delete m[a], C({ ...l, edges: m });
      } else if (s.type === "EDGE_REWIRE") {
        const { edgeId: a, newTargetId: m, newTargetPortId: A } = s.payload;
        if (!m || !l.nodes[m] || !l.edges[a]) return;
        const S = m, D = l.edges[a], Z = D.sourceId, v = D.targetId;
        if (S === Z || S === v) return;
        const F = Object.values(l.edges).find((tt) => tt.targetId === S), E = Object.values(l.edges).find((tt) => tt.sourceId === S), J = F && E && F.sourceId !== E.targetId;
        if (b != null && b.canConnect && (J && !b.canConnect(F.sourceId, E.targetId) || !b.canConnect(Z, S) || !b.canConnect(S, v)))
          return;
        const $ = { ...l.edges };
        if (J) {
          delete $[F.id], delete $[E.id];
          const tt = w();
          $[tt] = {
            id: tt,
            sourceId: F.sourceId,
            sourcePortId: F.sourcePortId,
            targetId: E.targetId,
            targetPortId: E.targetPortId
          };
        } else
          F && delete $[F.id], E && delete $[E.id];
        const M = l.nodes[S], _ = A && (M == null ? void 0 : M.ports.find((tt) => tt.id === A)) || (M == null ? void 0 : M.ports.find((tt) => {
          var yt;
          return (yt = tt.label) == null ? void 0 : yt.toLowerCase().includes("in");
        })) || (M == null ? void 0 : M.ports.find((tt) => tt.side === "bottom")) || (M == null ? void 0 : M.ports[0]), Q = (M == null ? void 0 : M.ports.find((tt) => {
          var yt;
          return tt.id !== (_ == null ? void 0 : _.id) && ((yt = tt.label) == null ? void 0 : yt.toLowerCase().includes("out"));
        })) || (M == null ? void 0 : M.ports.find((tt) => tt.id !== (_ == null ? void 0 : _.id) && tt.side === "top")) || (M == null ? void 0 : M.ports.find((tt) => tt.id !== (_ == null ? void 0 : _.id))) || _, V = (_ == null ? void 0 : _.id) || "p_in", nt = (Q == null ? void 0 : Q.id) || "p_out";
        delete $[a];
        const st = w();
        $[st] = {
          id: st,
          sourceId: Z,
          sourcePortId: D.sourcePortId,
          targetId: S,
          targetPortId: V
        };
        const ft = w();
        $[ft] = {
          id: ft,
          sourceId: S,
          sourcePortId: nt,
          targetId: v,
          targetPortId: D.targetPortId
        }, C({ ...l, edges: $ });
      } else {
        const a = s;
        if (a.type === "NODE_DELETE" || a.type === "DELETE_SELECTION" || a.type === "SELECTION_DELETE") {
          const m = a.payload || {}, A = [];
          m.nodeId && A.push(m.nodeId), m.id && A.push(m.id), Array.isArray(m.selectedIds) && A.push(...m.selectedIds), Array.isArray(m.ids) && A.push(...m.ids), G(A);
        }
      }
    },
    [n, C, G]
  );
  function W(s, l) {
    const b = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set(), K = [];
    for (const A of l)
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
    ), a = Array.from(p).map(
      (A) => JSON.parse(JSON.stringify(s.nodes[A]))
    ), m = Object.values(s.edges).filter((A) => p.has(A.sourceId) && p.has(A.targetId)).map((A) => JSON.parse(JSON.stringify(A)));
    return { nodes: a, containers: Y, edges: m, nodeIds: p, containerIds: b };
  }
  const d = et(
    (s) => {
      const l = Array.isArray(s) ? s : [s], { nodes: b, containers: p, edges: K } = W(n, l);
      b.length === 0 && p.length === 0 || h({
        nodes: b,
        containers: p,
        edges: K,
        isCut: !1
      });
    },
    [n]
  ), o = et(
    (s) => {
      var Z;
      const l = Array.isArray(s) ? s : [s], { nodes: b, containers: p, edges: K, nodeIds: Y, containerIds: a } = W(n, l);
      if (b.length === 0 && p.length === 0) return;
      const m = [...Y, ...a];
      if ((Z = u.current) != null && Z.canDelete) {
        const v = u.current.canDelete(m);
        if (v === !1 || Array.isArray(v) && v.length === 0) return;
      }
      h({
        nodes: b,
        containers: p,
        edges: K,
        isCut: !0
      });
      const A = { ...n.nodes }, S = { ...n.containers }, D = { ...n.edges };
      for (const v of Y) delete A[v];
      for (const v of a) delete S[v];
      for (const v of K) delete D[v.id];
      C({
        ...n,
        nodes: A,
        containers: S,
        edges: D
      });
    },
    [n, C]
  ), y = et(() => {
    if (!I || I.nodes.length === 0 && I.containers.length === 0)
      return [];
    const s = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map();
    for (const A of I.containers)
      s.set(A.id, w());
    for (const A of I.nodes)
      l.set(A.id, w());
    const p = (A) => A && (s.has(A) ? s.get(A) : n.containers[A] ? A : null), K = { ...n.containers }, Y = { ...n.nodes }, a = { ...n.edges }, m = [];
    for (const A of I.containers) {
      const S = s.get(A.id), D = !A.parentId || !s.has(A.parentId);
      K[S] = {
        ...JSON.parse(JSON.stringify(A)),
        id: S,
        parentId: p(A.parentId),
        label: A.label && D ? `${A.label} (Copy)` : A.label || ""
      }, m.push(S);
    }
    for (const A of I.nodes) {
      const S = l.get(A.id), D = !A.parentId || !s.has(A.parentId), Z = (A.ports || []).map((v) => {
        const F = w();
        return b.set(`${A.id}::${v.id}`, F), {
          ...JSON.parse(JSON.stringify(v)),
          id: F
        };
      });
      Y[S] = {
        ...JSON.parse(JSON.stringify(A)),
        id: S,
        parentId: p(A.parentId),
        label: A.label && D ? `${A.label} (Copy)` : A.label || "",
        ports: Z
      }, m.push(S);
    }
    for (const A of I.edges) {
      const S = l.get(A.sourceId), D = l.get(A.targetId), Z = b.get(
        `${A.sourceId}::${A.sourcePortId}`
      ), v = b.get(
        `${A.targetId}::${A.targetPortId}`
      );
      if (!S || !D || !Z || !v)
        continue;
      const F = w();
      a[F] = {
        ...JSON.parse(JSON.stringify(A)),
        id: F,
        sourceId: S,
        sourcePortId: Z,
        targetId: D,
        targetPortId: v
      };
    }
    return C({
      ...n,
      containers: K,
      nodes: Y,
      edges: a
    }), m;
  }, [I, n, C]);
  return {
    graph: n,
    setGraphDirect: c,
    applyAction: H,
    undo: f,
    redo: B,
    copyEntity: d,
    cutEntity: o,
    pasteEntity: y,
    deleteSelection: G,
    canUndo: g.index > 0,
    canRedo: g.index < g.history.length - 1
  };
}
const Dg = ({
  graph: e,
  registerMeasureElement: t,
  nodeTypes: g,
  containerTypes: r
}) => {
  const I = Object.values(e.nodes), h = Object.values(e.containers);
  return /* @__PURE__ */ at("div", { className: "sysflow-measure-layer", "aria-hidden": "true", children: [
    I.map((u) => {
      const n = u.type ? g == null ? void 0 : g[u.type] : null;
      return /* @__PURE__ */ U(
        "div",
        {
          ref: (C) => t(u.id, C),
          "data-sysflow-measure-id": u.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: n ? /* @__PURE__ */ U(n, { node: u, selected: !1 }) : /* @__PURE__ */ at("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ U("div", { style: { fontWeight: 600 }, children: u.label }),
            u.ports.length > 0 && /* @__PURE__ */ at("div", { style: { fontSize: "11px", marginTop: 4, opacity: 0.7 }, children: [
              "Ports: ",
              u.ports.map((C) => C.label).join(", ")
            ] })
          ] })
        },
        `measure-node-${u.id}`
      );
    }),
    h.map((u) => {
      const n = u.type ? r == null ? void 0 : r[u.type] : null;
      return /* @__PURE__ */ U(
        "div",
        {
          ref: (C) => t(u.id, C),
          "data-sysflow-measure-id": u.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: n ? /* @__PURE__ */ U(n, { container: u, selected: !1 }) : /* @__PURE__ */ U("div", { className: "sysflow-container-header", children: u.label })
        },
        `measure-container-${u.id}`
      );
    })
  ] });
}, Qg = ({
  graph: e,
  layout: t,
  selectedIds: g,
  direction: r = "TB",
  showArrows: I = !0,
  routing: h = "auto",
  portOptions: u,
  enableEdgeQuickAdd: n = !0,
  onEdgeClick: C,
  onInsertNodeOnEdge: c
}) => {
  const [f, B] = bt(null), G = h === "step" || h === "auto" && (r === "LR" || r === "RL"), w = (d, o, y) => {
    var D, Z, v, F;
    let s = d, l = null;
    for ((D = e.containers[d]) != null && D.collapsed && (l = e.containers[d]); s; ) {
      const E = ((Z = e.nodes[s]) == null ? void 0 : Z.parentId) ?? ((v = e.containers[s]) == null ? void 0 : v.parentId) ?? null;
      E && ((F = e.containers[E]) != null && F.collapsed) && (l = e.containers[E]), s = E;
    }
    if (l) {
      const E = t.containers[l.id];
      if (!E)
        return { x: 0, y: 0, side: y ? "right" : "left", valid: !1, entityId: l.id };
      let J, $, M;
      return r === "TB" ? (J = y ? "bottom" : "top", $ = E.x + E.width / 2, M = y ? E.y + E.height : E.y) : r === "BT" ? (J = y ? "top" : "bottom", $ = E.x + E.width / 2, M = y ? E.y : E.y + E.height) : r === "RL" ? (J = y ? "left" : "right", $ = y ? E.x : E.x + E.width, M = E.y + E.height / 2) : (J = y ? "right" : "left", $ = y ? E.x + E.width : E.x, M = E.y + E.height / 2), { x: $, y: M, side: J, valid: !0, entityId: l.id };
    }
    if (!!e.containers[d]) {
      const E = t.containers[d];
      if (!E) return { x: 0, y: 0, side: y ? "right" : "left", valid: !1, entityId: d };
      let J, $, M;
      return r === "TB" ? (J = E.x + E.width / 2, $ = y ? E.y + E.height : E.y, M = y ? "bottom" : "top") : r === "BT" ? (J = E.x + E.width / 2, $ = y ? E.y : E.y + E.height, M = y ? "top" : "bottom") : r === "RL" ? (J = y ? E.x : E.x + E.width, $ = E.y + E.height / 2, M = y ? "left" : "right") : (J = y ? E.x + E.width : E.x, $ = E.y + E.height / 2, M = y ? "right" : "left"), { x: J, y: $, side: M, valid: !0, entityId: d };
    }
    const p = e.nodes[d], K = t.nodes[d];
    if (!p || !K)
      return { x: 0, y: 0, side: y ? "right" : "left", valid: !1, entityId: d };
    const a = Mt(
      p,
      K,
      r,
      e.edges,
      u
    ).get(o);
    if (a)
      return { x: a.worldX, y: a.worldY, side: a.side, valid: !0, entityId: d };
    let m, A, S;
    return r === "TB" ? (m = K.x + K.width / 2, A = y ? K.y + K.height : K.y, S = y ? "bottom" : "top") : r === "BT" ? (m = K.x + K.width / 2, A = y ? K.y : K.y + K.height, S = y ? "top" : "bottom") : r === "RL" ? (m = y ? K.x : K.x + K.width, A = K.y + K.height / 2, S = y ? "left" : "right") : (m = y ? K.x + K.width : K.x, A = K.y + K.height / 2, S = y ? "right" : "left"), { x: m, y: A, side: S, valid: !0, entityId: d };
  }, H = (d, o) => {
    const y = (d.x + o.x) / 2, s = (d.y + o.y) / 2;
    if (d.side === "right" && o.side === "left") {
      if (o.x >= d.x + 20)
        return {
          pathStr: `M ${d.x} ${d.y} L ${y} ${d.y} L ${y} ${o.y} L ${o.x} ${o.y}`,
          center: { x: y, y: s }
        };
      {
        const l = o.y >= d.y ? d.y - 40 : d.y + 40;
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x + 20} ${d.y} L ${d.x + 20} ${l} L ${o.x - 20} ${l} L ${o.x - 20} ${o.y} L ${o.x} ${o.y}`,
          center: { x: y, y: l }
        };
      }
    }
    if (d.side === "left" && o.side === "right") {
      if (o.x <= d.x - 20)
        return {
          pathStr: `M ${d.x} ${d.y} L ${y} ${d.y} L ${y} ${o.y} L ${o.x} ${o.y}`,
          center: { x: y, y: s }
        };
      {
        const l = o.y >= d.y ? d.y - 40 : d.y + 40;
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x - 20} ${d.y} L ${d.x - 20} ${l} L ${o.x + 20} ${l} L ${o.x + 20} ${o.y} L ${o.x} ${o.y}`,
          center: { x: y, y: l }
        };
      }
    }
    if (d.side === "bottom" && o.side === "top") {
      if (o.y >= d.y + 16)
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x} ${s} L ${o.x} ${s} L ${o.x} ${o.y}`,
          center: { x: y, y: s }
        };
      {
        const l = o.x >= d.x ? d.x + 50 : d.x - 50;
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x} ${d.y + 20} L ${l} ${d.y + 20} L ${l} ${o.y - 20} L ${o.x} ${o.y - 20} L ${o.x} ${o.y}`,
          center: { x: l, y: s }
        };
      }
    }
    if (d.side === "top" && o.side === "bottom") {
      if (o.y <= d.y - 16)
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x} ${s} L ${o.x} ${s} L ${o.x} ${o.y}`,
          center: { x: y, y: s }
        };
      {
        const l = o.x >= d.x ? d.x + 50 : d.x - 50;
        return {
          pathStr: `M ${d.x} ${d.y} L ${d.x} ${d.y - 20} L ${l} ${d.y - 20} L ${l} ${o.y + 20} L ${o.x} ${o.y + 20} L ${o.x} ${o.y}`,
          center: { x: l, y: s }
        };
      }
    }
    return {
      pathStr: `M ${d.x} ${d.y} L ${y} ${d.y} L ${y} ${o.y} L ${o.x} ${o.y}`,
      center: { x: y, y: s }
    };
  }, W = (d, o) => {
    const y = o.x - d.x, s = o.y - d.y;
    let l = d.x, b = d.y, p = o.x, K = o.y;
    if (d.side === "bottom" && o.side === "top")
      if (s > 0) {
        const m = Math.min(28, s * 0.4);
        b = d.y + Math.max(m, s * 0.5), K = o.y - Math.max(m, s * 0.5);
      } else {
        const m = y >= 0 ? 1 : -1, A = Math.max(40, Math.abs(y) * 0.2);
        l = d.x + A * m, b = d.y + 40, p = o.x + A * m, K = o.y - 40;
      }
    else if (d.side === "top" && o.side === "bottom")
      if (s < 0) {
        const m = Math.min(28, Math.abs(s) * 0.4);
        b = d.y - Math.max(m, Math.abs(s) * 0.5), K = o.y + Math.max(m, Math.abs(s) * 0.5);
      } else {
        const m = y >= 0 ? 1 : -1, A = Math.max(40, Math.abs(y) * 0.2);
        l = d.x + A * m, b = d.y - 40, p = o.x + A * m, K = o.y + 40;
      }
    else if (d.side === "right" && o.side === "left")
      y > 0 ? (l = d.x + y * 0.5, p = o.x - y * 0.5) : (l = d.x + 50, b = d.y - 50, p = o.x - 50, K = o.y - 50);
    else if (d.side === "left" && o.side === "right")
      y < 0 ? (l = d.x + y * 0.5, p = o.x - y * 0.5) : (l = d.x - 50, b = d.y - 50, p = o.x + 50, K = o.y - 50);
    else {
      const m = {
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 },
        top: { x: 0, y: -1 },
        bottom: { x: 0, y: 1 }
      }, A = m[d.side] || { x: 0, y: 1 }, S = m[o.side] || { x: 0, y: -1 }, D = Math.min(60, Math.hypot(y, s) * 0.35);
      l = d.x + A.x * D, b = d.y + A.y * D, p = o.x + S.x * D, K = o.y + S.y * D;
    }
    const Y = 0.125 * d.x + 0.375 * l + 0.375 * p + 0.125 * o.x, a = 0.125 * d.y + 0.375 * b + 0.375 * K + 0.125 * o.y;
    return {
      pathStr: `M ${d.x} ${d.y} C ${l} ${b} ${p} ${K} ${o.x} ${o.y}`,
      center: { x: Y, y: a }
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
      const o = w(d.sourceId, d.sourcePortId, !0), y = w(d.targetId, d.targetPortId, !1);
      if (!o.valid || !y.valid || o.entityId === y.entityId) return null;
      const s = g.includes(d.id), l = f === d.id, { pathStr: b, center: p } = G ? H(o, y) : W(o, y);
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
                stroke: s ? "var(--sysflow-edge-selected)" : l ? "var(--sysflow-edge-hover, #38bdf8)" : "var(--sysflow-edge-stroke)",
                strokeWidth: s ? 2.5 : l ? 2.25 : 1.75,
                strokeLinejoin: "round",
                strokeLinecap: "round",
                style: { pointerEvents: "none" },
                markerEnd: I ? s ? "url(#sysflow-arrow-selected)" : "url(#sysflow-arrow)" : void 0
              }
            ),
            n && l && c && /* @__PURE__ */ U("g", { transform: `translate(${p.x}, ${p.y})`, children: /* @__PURE__ */ at(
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
  direction: g = "LR",
  edges: r,
  portOptions: I,
  enableQuickAdd: h = !1,
  onAddConnectedNode: u
}) => {
  const [n, C] = bt(null);
  if (!e.ports || e.ports.length === 0)
    return null;
  const c = Mt(
    e,
    t,
    g,
    r,
    I
  );
  return /* @__PURE__ */ U(re, { children: e.ports.map((f) => {
    const B = c.get(f.id);
    if (!B) return null;
    const G = n === f.id;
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
          h && G && u && /* @__PURE__ */ U(
            "button",
            {
              type: "button",
              className: "sysflow-port-quick-add-btn",
              title: `Add connected node on "${f.label}"`,
              onPointerDown: (w) => w.stopPropagation(),
              onPointerUp: (w) => w.stopPropagation(),
              onClick: (w) => {
                w.preventDefault(), w.stopPropagation(), u(e, f.id, B.side);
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
  selected: g = !1,
  isDrawingEdge: r = !1,
  isDrawingSource: I = !1,
  direction: h = "LR",
  edges: u,
  portOptions: n,
  enableQuickAdd: C = !1,
  onAddConnectedNode: c,
  onPointerDown: f,
  onMouseEnter: B,
  onMouseLeave: G,
  onClick: w,
  customRenderer: H
}) => /* @__PURE__ */ at(
  "div",
  {
    className: `sysflow-node ${g ? "sysflow-selected" : ""} ${I ? "sysflow-drawing-source" : ""} ${e.className || ""}`,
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
          edges: u,
          portOptions: n,
          enableQuickAdd: C && !r,
          onAddConnectedNode: c
        }
      ),
      H ? /* @__PURE__ */ U(H, { node: e, selected: g }) : /* @__PURE__ */ at("div", { style: { padding: "10px 14px" }, children: [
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
  selected: g,
  isHovered: r = !1,
  hasChildren: I = !1,
  onToggleCollapse: h,
  onPointerDown: u,
  onMouseEnter: n,
  onMouseLeave: C,
  onClick: c,
  customRenderer: f
}) => /* @__PURE__ */ U(
  "div",
  {
    className: `sysflow-container ${g ? "sysflow-selected" : ""} ${r ? "sysflow-hovered" : ""} ${e.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (B) => u(e, B),
    onMouseEnter: n,
    onMouseLeave: C,
    onClick: c,
    children: f ? /* @__PURE__ */ U(
      f,
      {
        container: e,
        selected: g,
        hasChildren: I,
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
      !e.collapsed && !I && /* @__PURE__ */ U("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function te(e) {
  return Math.max(0, Math.min(1, e));
}
function Wg({
  containerRef: e,
  enabled: t,
  pointerRef: g,
  panBy: r,
  onScrollTick: I,
  edgeThreshold: h = 48,
  maxSpeed: u = 900
}) {
  const n = Bt(I);
  n.current = I, Pt(() => {
    if (!t) return;
    let C = 0, c = performance.now();
    const f = (B) => {
      var W;
      const G = Math.min((B - c) / 1e3, 0.05);
      c = B;
      const w = e.current, H = g.current;
      if (w && H) {
        const d = w.getBoundingClientRect();
        let o = 0, y = 0;
        const s = H.x - d.left, l = d.right - H.x, b = H.y - d.top, p = d.bottom - H.y;
        if (s < h ? o += te(1 - s / h) : l < h && (o -= te(1 - l / h)), b < h ? y += te(1 - b / h) : p < h && (y -= te(1 - p / h)), o !== 0 || y !== 0) {
          const K = Math.sign(o) * o * o * u * G, Y = Math.sign(y) * y * y * u * G;
          r(K, Y), (W = n.current) == null || W.call(n, H);
        }
      }
      C = requestAnimationFrame(f);
    };
    return C = requestAnimationFrame(f), () => cancelAnimationFrame(C);
  }, [t, e, g, r, h, u]);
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
  for (const [g, r] of Object.entries(e))
    if (r !== void 0) {
      const I = Ng[g] || `--sysflow-${g.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
      t[I] = r;
    }
  return t;
}
const Mg = new Lg(), jg = ({
  graph: e,
  onChange: t,
  history: g,
  enableShortcuts: r = !0,
  onNodeClick: I,
  layoutEngine: h,
  interactionStrategy: u = Mg,
  direction: n = "TB",
  layoutOptions: C,
  portPlacementMode: c,
  routing: f,
  showEdgeArrows: B = !0,
  nodeTypes: G,
  containerTypes: w,
  zoomBounds: H,
  className: W = "",
  selectedIds: d = [],
  theme: o = "dark",
  themeTokens: y,
  style: s,
  enableQuickAdd: l,
  enableEdgeQuickAdd: b,
  isDrawingEdge: p,
  onDrawingEdgeChange: K,
  onNodeCreate: Y,
  onEdgeCreate: a,
  onNodeDelete: m,
  onContainerDelete: A,
  onEdgeDelete: S,
  edgeScrollMode: D = "always",
  edgeScrollThreshold: Z = 15,
  edgeScrollSpeed: v = 900
}) => {
  var ye, we, be;
  const F = Bt(null), E = Bt(null);
  !h && !E.current && (E.current = new Zg());
  const J = h || E.current, {
    transform: $,
    panBy: M,
    screenToWorld: _,
    startPan: Q,
    updatePan: V,
    endPan: nt,
    applyPinch: st,
    resetTransform: ft,
    zoomIn: tt,
    zoomOut: yt,
    zoomToFit: Kt,
    isPanning: it
  } = kg(F, H), { measurements: dt, registerMeasureElement: x } = xg(e), [P, O] = bt({ nodes: {}, containers: {} }), [R, q] = bt(!1), T = p ?? R, rt = et(
    (i) => {
      p === void 0 && q(i), K == null || K(i);
    },
    [p, K]
  ), [N, Ct] = bt(null), [ot, gt] = bt(null), [z, ut] = bt(null);
  Pt(() => {
    T || (Ct(null), gt(null), ut(null));
  }, [T]);
  const At = ie(
    () => ({
      direction: n,
      mode: c ?? (n === "TB" || n === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: P.nodes
    }),
    [n, c, P.nodes]
  ), Dt = (C == null ? void 0 : C.mode) === "flow" || c === "strict-flow", [ct, Ht] = bt(null), Et = Bt(null), [Tt, ue] = bt("select"), [Pe, ge] = bt(!1), [Xe, Ft] = bt(!1), Xt = Bt(!1), Zt = Bt(/* @__PURE__ */ new Map()), Lt = Bt(null), oe = et(
    (i, k) => !!(i.button === 1 || i.button === 2 || Xt.current || Tt === "pan" || i.pointerType === "touch" && k),
    [Tt]
  ), {
    dragState: mt,
    hoveredContainerId: We,
    handlePointerDown: he,
    handlePointerMove: Ne,
    handlePointerUp: Ie,
    updateDragAtScreenPos: ne,
    consumeSuppressClick: Ve
  } = Hg(
    e,
    P,
    u,
    _,
    t,
    d,
    n,
    At
  ), Rt = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (i) => {
    const k = Math.random() * 16 | 0;
    return (i === "x" ? k : k & 3 | 8).toString(16);
  }), Wt = Bt(null), Nt = Bt(null), [Ot, _t] = bt(!1), fe = et((i, k) => {
    Wt.current = { x: i, y: k }, Nt.current = { x: i, y: k }, _t(!1);
  }, []), se = et(
    (i, k) => {
      Wt.current = { x: i, y: k }, !Ot && Nt.current && Math.hypot(
        i - Nt.current.x,
        k - Nt.current.y
      ) > 4 && _t(!0);
    },
    [Ot]
  ), Me = !!mt && Ot || !!ct && Ot || !!(T && N && !z) && Ot, Te = D === "off" || it.current || Lt.current || z ? !1 : D === "always" ? !0 : Me;
  Wg({
    containerRef: F,
    enabled: Te,
    pointerRef: Wt,
    panBy: M,
    edgeThreshold: Z,
    maxSpeed: v,
    onScrollTick: (i) => {
      const k = _(i.x, i.y);
      T && N && gt(k), ct && Ht(
        (X) => X ? { ...X, currentX: k.x, currentY: k.y } : null
      ), !T && mt && ne(i.x, i.y);
    }
  }), Pt(() => {
    if (!mt) return;
    const i = (X) => {
      var L;
      se(X.clientX, X.clientY), (L = F.current) != null && L.contains(X.target) || ne(X.clientX, X.clientY);
    }, k = (X) => {
      var L;
      (L = F.current) != null && L.contains(X.target) || Ie(X), Nt.current = null, _t(!1);
    };
    return window.addEventListener("pointermove", i), window.addEventListener("pointerup", k), () => {
      window.removeEventListener("pointermove", i), window.removeEventListener("pointerup", k);
    };
  }, [mt, se, ne, Ie]);
  const qt = et(
    (i, k) => {
      if (!i.ports || i.ports.length === 0) return [];
      if (!Dt)
        return i.ports;
      const j = k === "source" ? n === "BT" ? "top" : n === "TB" ? "bottom" : n === "LR" ? "right" : "left" : n === "BT" ? "bottom" : n === "TB" ? "top" : n === "LR" ? "left" : "right", It = P.nodes[i.id], lt = It ? Mt(
        i,
        It,
        n,
        e.edges,
        At
      ) : null;
      return i.ports.filter((St) => {
        var Gt;
        return (((Gt = lt == null ? void 0 : lt.get(St.id)) == null ? void 0 : Gt.side) ?? St.side) === j;
      });
    },
    [Dt, n, P.nodes, e.edges, At]
  ), Ce = et(
    (i, k, X, L, j) => {
      if (i === X) return;
      const It = `${i}:${k}->${X}:${L}`;
      j != null && j.has(It) || Object.values(e.edges).some(
        (St) => St.sourceId === i && St.sourcePortId === k && St.targetId === X && St.targetPortId === L
      ) || (j == null || j.add(It), t({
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
        const j = k[L];
        if (j === i.nodeId) continue;
        const It = e.nodes[j];
        if (!It) continue;
        const lt = qt(It, "destination");
        if (lt.length !== 0)
          if (lt.length === 1)
            Ce(
              i.nodeId,
              i.portId,
              It.id,
              lt[0].id,
              X
            );
          else {
            ut({
              role: "destination",
              node: It,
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
      n,
      e.edges,
      At
    ).get(N.portId);
    return L ? { x: L.worldX, y: L.worldY } : {
      x: k.x + k.width / 2,
      y: k.y + k.height / 2
    };
  }, [N, e.nodes, e.edges, P.nodes, n, At]), Fe = et(
    (i, k, X) => {
      if (!z) {
        if (!N) {
          const L = qt(i, "source");
          if (L.length === 0) return;
          L.length === 1 ? (Ct({ nodeId: i.id, portId: L[0].id }), gt(_(k, X)), fe(k, X)) : ut({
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
          const j = Mt(
            z.node,
            X,
            n,
            e.edges,
            At
          ).get(i.id);
          j && gt({ x: j.worldX, y: j.worldY });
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
      const j = L.ctrlKey || L.metaKey, It = L.key.toLowerCase();
      if (L.key === "Escape") {
        L.preventDefault(), Ht(null), Et.current = null, (T || z || N) && Vt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (r !== !1 && !j && !L.altKey) {
        if (It === "v") {
          L.preventDefault(), ue("select");
          return;
        }
        if (It === "h") {
          L.preventDefault(), ue("pan");
          return;
        }
      }
      if (L.key === "Delete" || L.key === "Backspace") {
        if (T) return;
        if (L.preventDefault(), d.length > 0) {
          if (m || S || A)
            for (const wt of d)
              e.nodes[wt] ? m == null || m(wt) : e.containers[wt] ? (St = A || m) == null || St(wt) : e.edges[wt] && (S == null || S(wt));
          g != null && g.deleteSelection && g.deleteSelection(d), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (r !== !1 && g) {
        if (j && It === "z") {
          L.preventDefault(), L.shiftKey ? g.redo() : g.undo();
          return;
        }
        if (j && It === "y") {
          L.preventDefault(), g.redo();
          return;
        }
        if (j && It === "c" && d.length > 0) {
          L.preventDefault(), (pt = g.copyEntity) == null || pt.call(g, d);
          return;
        }
        if (j && It === "x" && d.length > 0) {
          L.preventDefault(), (Gt = g.cutEntity) == null || Gt.call(g, d), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
          return;
        }
        if (j && It === "v") {
          L.preventDefault();
          const wt = (ht = g.pasteEntity) == null ? void 0 : ht.call(g);
          Array.isArray(wt) && wt.length > 0 && t({
            type: "SELECTION_CHANGE",
            payload: { selectedIds: wt }
          });
          return;
        }
      }
      if (L.code === "Space" && (L.preventDefault(), Xt.current = !0, ge(!0)), It === "f" && !j) {
        L.preventDefault(), Kt(P);
        return;
      }
      if (j && It === "a" && !T) {
        L.preventDefault();
        const wt = [
          ...Object.keys(e.nodes),
          ...Object.keys(e.containers)
        ];
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: wt } });
        return;
      }
      const lt = Object.keys(e.nodes);
      if (!(lt.length === 0 || T) && L.key === "Tab") {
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
    g,
    r,
    m,
    A,
    S,
    T,
    z,
    N,
    rt,
    Vt
  ]);
  const Oe = et(
    (i, k, X) => {
      var wt;
      const L = Rt(), j = Rt(), It = i.ports.find((Jt) => Jt.id === k), lt = ((wt = It == null ? void 0 : It.label) == null ? void 0 : wt.toLowerCase()) || "", St = lt === "in" || lt.startsWith("in_") || lt.endsWith("_in"), pt = lt === "out" || lt.startsWith("out_") || lt.endsWith("_out"), ht = St ? !0 : pt ? !1 : n === "BT" && X === "bottom" || n === "TB" && X === "top" || n === "LR" && X === "left" || n === "RL" && X === "right";
      Y && a ? (Y({
        id: L,
        type: i.type || "FlowTask",
        label: `New ${i.type || "Task"}`,
        parentId: i.parentId ?? null
      }), ht ? a(L, i.id, j) : a(i.id, L, j)) : t({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: i,
          position: X,
          portId: k,
          direction: n,
          suggestedNewNodeId: L,
          suggestedNewEdgeId: j
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [L] }
      });
    },
    [n, t, Y, a]
  ), ze = et(
    (i) => {
      const k = Rt(), X = Rt(), L = Rt(), j = e.nodes[i.sourceId], It = (j == null ? void 0 : j.type) || "FlowTask";
      Y && a && S ? (S(i.id), Y({
        id: k,
        type: It,
        label: `New ${It}`,
        parentId: (j == null ? void 0 : j.parentId) ?? null
      }), a(i.sourceId, k, X), a(k, i.targetId, L)) : t({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: i,
          direction: n,
          suggestedNewNodeId: k,
          suggestedNewEdge1Id: X,
          suggestedNewEdge2Id: L
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [k] }
      });
    },
    [n, e.nodes, t, Y, a, S]
  );
  Pt(() => {
    let i = !1, k = 16 / 9;
    if (F.current) {
      const L = F.current.getBoundingClientRect();
      L.width > 0 && L.height > 0 && (k = L.width / L.height);
    }
    const X = {
      direction: n,
      aspectRatio: k,
      ...C
    };
    return J.execute(e, dt, X).then((L) => {
      i || O(L);
    }), () => {
      i = !0;
    };
  }, [e, dt, J, n, C]);
  const je = (i) => {
    const k = i.target;
    if (!(k.closest(".sysflow-controls-panel") || k.closest(".sysflow-port-modal-backdrop") || k.closest(".sysflow-drawing-banner")) && (Zt.current.set(i.pointerId, {
      x: i.clientX,
      y: i.clientY,
      pointerType: i.pointerType
    }), Zt.current.size === 2)) {
      nt(), Ft(!1), Ht(null), Et.current = null;
      const X = Array.from(Zt.current.values()), L = Math.hypot(X[1].x - X[0].x, X[1].y - X[0].y) || 1, j = (X[0].x + X[1].x) / 2, It = (X[0].y + X[1].y) / 2, lt = _(j, It);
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
      const k = Array.from(Zt.current.values()), X = Math.hypot(k[1].x - k[0].x, k[1].y - k[0].y) || 1, L = (k[0].x + k[1].x) / 2, j = (k[0].y + k[1].y) / 2, It = Lt.current.startZoom * (X / Lt.current.startDist);
      st(
        Lt.current.worldMidX,
        Lt.current.worldMidY,
        L,
        j,
        It
      );
    }
  }, Be = (i) => {
    if (Zt.current.delete(i.pointerId), Lt.current && Zt.current.size < 2)
      if (Lt.current = null, i.pointerType === "touch" && (Wt.current = null), Zt.current.size === 1) {
        const k = Array.from(Zt.current.values())[0];
        Q(k.x, k.y), Ft(!0);
      } else
        nt(), Ft(!1);
  }, Ue = (i) => {
    if (Lt.current) return;
    const k = i.target, X = k === F.current || k.classList.contains("sysflow-viewport") || k.classList.contains("sysflow-dom-layer") || k.tagName.toLowerCase() === "svg";
    if (oe(i, X)) {
      i.currentTarget.setPointerCapture(i.pointerId), Q(i.clientX, i.clientY), Ft(!0);
      return;
    }
    if (i.button === 0 && X) {
      i.currentTarget.setPointerCapture(i.pointerId);
      const L = _(i.clientX, i.clientY);
      Et.current = { x: i.clientX, y: i.clientY }, fe(i.clientX, i.clientY), Ht({
        startX: L.x,
        startY: L.y,
        currentX: L.x,
        currentY: L.y
      }), T || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, $e = (i) => {
    if (!Lt.current)
      if (i.pointerType !== "touch" && se(i.clientX, i.clientY), T && N && gt(_(i.clientX, i.clientY)), it.current)
        V(i.clientX, i.clientY);
      else if (ct) {
        const k = _(i.clientX, i.clientY);
        Ht(
          (X) => X ? { ...X, currentX: k.x, currentY: k.y } : null
        );
      } else !T && mt && Ne(i);
  }, _e = (i) => {
    if (Nt.current = null, _t(!1), i.pointerType === "touch" && (Wt.current = null), i.currentTarget.hasPointerCapture(i.pointerId) && i.currentTarget.releasePointerCapture(i.pointerId), it.current && (nt(), Ft(!1)), ct) {
      const k = Math.min(ct.startX, ct.currentX), X = Math.min(ct.startY, ct.currentY), L = Math.max(ct.startX, ct.currentX), j = Math.max(ct.startY, ct.currentY), It = Et.current, St = (It ? Math.hypot(i.clientX - It.x, i.clientY - It.y) : 0) > 5 || L - k > 4 || j - X > 4;
      if (T) {
        if (!St)
          Vt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (N) {
          const pt = [];
          for (const [Gt, ht] of Object.entries(P.nodes))
            Gt !== N.nodeId && ht.x < L && ht.x + ht.width > k && ht.y < j && ht.y + ht.height > X && pt.push(Gt);
          pt.length > 0 && zt(N, pt);
        }
      } else if (St) {
        const pt = [];
        for (const [Gt, ht] of Object.entries(P.nodes))
          ht.x < L && ht.x + ht.width > k && ht.y < j && ht.y + ht.height > X && pt.push(Gt);
        for (const [Gt, ht] of Object.entries(P.containers))
          ht.x < L && ht.x + ht.width > k && ht.y < j && ht.y + ht.height > X && pt.push(Gt);
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: pt } });
      }
      Ht(null), Et.current = null;
    }
    !T && mt && Ie(i);
  }, qe = l ?? (C == null ? void 0 : C.mode) === "flow", tg = (b ?? l ?? (C == null ? void 0 : C.mode) === "flow") && !T, eg = Object.values(e.containers), gg = o === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", og = ie(() => ({
    outline: "none",
    ...Vg(y),
    ...s
  }), [y, s]);
  return /* @__PURE__ */ at(
    "div",
    {
      ref: F,
      className: `sysflow-canvas ${gg} ${T ? "sysflow-drawing-edge" : ""} ${Tt === "pan" || Pe ? "sysflow-tool-pan" : ""} ${Xe ? "sysflow-is-panning" : ""} ${W}`,
      "data-theme": o,
      style: og,
      onContextMenu: (i) => i.preventDefault(),
      onPointerDownCapture: je,
      onPointerMoveCapture: Je,
      onPointerUpCapture: Be,
      onPointerCancelCapture: Be,
      onPointerDown: Ue,
      onPointerMove: $e,
      onPointerUp: _e,
      onPointerLeave: () => {
        D === "always" && !mt && !ct && !N && (Wt.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ U(
          Dg,
          {
            graph: e,
            registerMeasureElement: x,
            nodeTypes: G,
            containerTypes: w
          }
        ),
        T && /* @__PURE__ */ U(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (i) => i.stopPropagation(),
            children: /* @__PURE__ */ U("span", { children: N ? `Source: "${((ye = e.nodes[N.nodeId]) == null ? void 0 : ye.label) || N.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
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
              T && jt && ot && /* @__PURE__ */ at("svg", { className: "sysflow-edge-layer", style: { pointerEvents: "none", zIndex: 80 }, children: [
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
                        isHovered: We === i.id,
                        hasChildren: X,
                        customRenderer: i.type ? w == null ? void 0 : w[i.type] : void 0,
                        onToggleCollapse: (L, j) => {
                          T || t({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: L, collapsed: j }
                          });
                        },
                        onPointerDown: (L, j) => {
                          if (!oe(j, !1)) {
                            if (T) {
                              j.stopPropagation();
                              return;
                            }
                            he(L, j);
                          }
                        },
                        onClick: (L) => {
                          L.stopPropagation(), !(T || Tt === "pan" || Xt.current) && t({
                            type: "SELECTION_CHANGE",
                            payload: { selectedIds: [i.id] }
                          });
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
                  direction: n,
                  showArrows: B,
                  routing: f,
                  portOptions: At,
                  enableEdgeQuickAdd: tg,
                  onInsertNodeOnEdge: ze,
                  onEdgeClick: (i) => {
                    T || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [i] } });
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
                        direction: n,
                        edges: e.edges,
                        portOptions: At,
                        selected: d.includes(i.id),
                        isDrawingEdge: T,
                        isDrawingSource: (N == null ? void 0 : N.nodeId) === i.id,
                        customRenderer: i.type ? G == null ? void 0 : G[i.type] : void 0,
                        enableQuickAdd: qe,
                        onAddConnectedNode: Oe,
                        onPointerDown: (X, L) => {
                          oe(L, !1) || he(X, L);
                        },
                        onClick: (X) => {
                          if (X.stopPropagation(), !(Tt === "pan" || Xt.current) && !Ve()) {
                            if (T) {
                              Fe(i, X.clientX, X.clientY);
                              return;
                            }
                            t({
                              type: "SELECTION_CHANGE",
                              payload: { selectedIds: [i.id] }
                            }), I == null || I(i.id, i);
                          }
                        }
                      },
                      i.id
                    ) : null;
                  })
                }
              ),
              !T && mt && /* @__PURE__ */ U(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${mt.ghostPosition.x}px, ${mt.ghostPosition.y}px)`,
                    width: `${((we = dt.get(mt.draggedEntity.id)) == null ? void 0 : we.width) || 200}px`,
                    height: `${((be = dt.get(mt.draggedEntity.id)) == null ? void 0 : be.height) || 64}px`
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
  me as pruneDanglingEdges,
  De as resolveEffectiveEntityId,
  Vg as themeTokensToStyle,
  kg as useCanvasTransform,
  Hg as useDragGesture,
  zg as useGraphHistory,
  xg as useMeasurement
};
