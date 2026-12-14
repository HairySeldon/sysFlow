var ng = Object.defineProperty;
var Ig = (e, t, n) => t in e ? ng(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Ut = (e, t, n) => Ig(e, typeof t != "symbol" ? t + "" : t, n);
import { useState as bt, useRef as yt, useCallback as tt, useEffect as vt, useMemo as ie } from "react";
import { jsxs as at, jsx as J, Fragment as re } from "react/jsx-runtime";
function sg(e, t, n, r) {
  const g = (h) => {
    const u = n.find(
      (c) => c.sourceId === t && c.sourcePortId === h || c.targetId === t && c.targetPortId === h
    );
    if (!u) return null;
    const s = u.sourceId === t ? u.targetId : u.sourceId, C = r[s];
    return C ? { x: C.x + C.width / 2, y: C.y + C.height / 2 } : null;
  };
  ["left", "right"].forEach((h) => {
    e[h].sort((u, s) => {
      var f, B;
      const C = ((f = g(u.id)) == null ? void 0 : f.y) ?? 0, c = ((B = g(s.id)) == null ? void 0 : B.y) ?? 0;
      return C - c;
    });
  }), ["top", "bottom"].forEach((h) => {
    e[h].sort((u, s) => {
      var f, B;
      const C = ((f = g(u.id)) == null ? void 0 : f.x) ?? 0, c = ((B = g(s.id)) == null ? void 0 : B.x) ?? 0;
      return C - c;
    });
  });
}
function Cg(e, t, n, r, g, h) {
  if (!g || !h)
    return n ? "left" : "right";
  const u = r.find(
    (B) => n ? B.targetId === e && B.targetPortId === t : B.sourceId === e && B.sourcePortId === t
  );
  if (!u) return n ? "left" : "right";
  const s = n ? u.sourceId : u.targetId, C = g[s];
  if (!C) return n ? "left" : "right";
  const c = C.x + C.width / 2 - (h.x + h.width / 2), f = C.y + C.height / 2 - (h.y + h.height / 2);
  return Math.abs(c) > Math.abs(f) ? c > 0 ? "right" : "left" : f > 0 ? "bottom" : "top";
}
function Mt(e, t, n = "LR", r, g) {
  const h = /* @__PURE__ */ new Map();
  if (!e || !t || !e.ports || e.ports.length === 0)
    return h;
  const u = (g == null ? void 0 : g.direction) || n, s = u === "TB" || u === "BT", C = (g == null ? void 0 : g.mode) || (s ? "strict-flow" : "perimeter-optimized"), c = r ? Array.isArray(r) ? r : Object.values(r) : [], f = {
    left: [],
    right: [],
    top: [],
    bottom: []
  }, B = new Set(
    c.filter((S) => S.targetId === e.id).map((S) => S.targetPortId)
  );
  new Set(
    c.filter((S) => S.sourceId === e.id).map((S) => S.sourcePortId)
  ), e.ports.forEach((S) => {
    let Q = S.side || "auto";
    if (Q !== "auto") {
      f[Q].push(S);
      return;
    }
    if (C === "strict-flow") {
      const X = B.has(S.id) || S.label.toLowerCase().includes("in");
      switch (u) {
        case "BT":
          Q = X ? "bottom" : "top";
          break;
        case "TB":
          Q = X ? "top" : "bottom";
          break;
        case "RL":
          Q = X ? "right" : "left";
          break;
        case "LR":
        default:
          Q = X ? "left" : "right";
          break;
      }
    } else
      Q = Cg(
        e.id,
        S.id,
        B.has(S.id),
        c,
        g == null ? void 0 : g.nodeLayouts,
        t
      );
    f[Q].push(S);
  }), C === "perimeter-optimized" && (g != null && g.nodeLayouts) && sg(f, e.id, c, g.nodeLayouts);
  const G = (S, Q) => {
    const X = S.length;
    S.forEach((i, o) => {
      let w = 0, I = 0;
      Q === "left" || Q === "right" ? (I = t.height / (X + 1) * (o + 1), w = Q === "left" ? 0 : t.width) : (w = t.width / (X + 1) * (o + 1), I = Q === "top" ? 0 : t.height), h.set(i.id, {
        portId: i.id,
        side: Q,
        localX: w,
        localY: I,
        worldX: t.x + w,
        worldY: t.y + I
      });
    });
  };
  return G(f.left, "left"), G(f.right, "right"), G(f.top, "top"), G(f.bottom, "bottom"), h;
}
function Se(e) {
  const t = {}, n = (r) => {
    var h;
    const g = e.nodes[r];
    return new Set(((h = g == null ? void 0 : g.ports) == null ? void 0 : h.map((u) => u.id)) || []);
  };
  for (const [r, g] of Object.entries(e.edges)) {
    const h = n(g.sourceId), u = n(g.targetId), s = h.has(g.sourcePortId), C = u.has(g.targetPortId);
    s && C && (t[r] = g);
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
    const { layers: n, adjList: r, inAdjList: g, dummyIds: h, getBreadth: u, secondaryGap: s, getGap: C } = t, c = /* @__PURE__ */ new Map();
    if (n.length === 0) return c;
    const f = /* @__PURE__ */ new Map();
    n.forEach((I) => I.forEach((l, y) => f.set(l, y)));
    const B = (I, l) => h.has(I) && h.has(l), G = /* @__PURE__ */ new Set();
    for (let I = 0; I < n.length - 1; I++) {
      const l = n[I], y = n[I + 1];
      let p = 0, K = 0;
      for (let Y = 0; Y < y.length; Y++) {
        const a = y[Y];
        let b = null;
        if (h.has(a)) {
          for (const A of g.get(a) || [])
            if (B(A, a)) {
              b = A;
              break;
            }
        }
        if (Y === y.length - 1 || b !== null) {
          const A = b !== null ? f.get(b) : l.length - 1;
          for (let m = K; m <= Y; m++) {
            const P = y[m];
            for (const Z of g.get(P) || []) {
              const x = f.get(Z);
              x !== void 0 && (x < p || x > A) && !B(Z, P) && G.add(`${Z}->${P}`);
            }
          }
          K = Y + 1, p = A;
        }
      }
    }
    const S = (I, l) => G.has(`${I}->${l}`) || G.has(`${l}->${I}`), Q = (I, l) => {
      const y = C ? C(I, l) : s;
      return u(I) / 2 + y + u(l) / 2;
    }, X = (I, l) => {
      const y = I === "down" ? [...n] : [...n].reverse(), p = l === "left" ? y : y.map((L) => [...L].reverse()), K = I === "down" ? g : r, Y = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
      p.forEach((L, N) => {
        L.forEach((gt, it) => {
          Y.set(gt, it), a.set(gt, N);
        });
      });
      const b = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map();
      for (const L of p)
        for (const N of L)
          b.set(N, N), A.set(N, N);
      for (let L = 1; L < p.length; L++) {
        const N = new Set(p[L - 1]);
        let gt = -1;
        for (const it of p[L]) {
          const Bt = Array.from(K.get(it) || []).filter((dt) => N.has(dt)).sort((dt, D) => Y.get(dt) - Y.get(D)), ut = Bt.length;
          if (ut === 0) continue;
          const mt = Math.floor((ut - 1) / 2), st = Math.floor(ut / 2), et = mt === st ? [mt] : [mt, st];
          for (const dt of et) {
            const D = Bt[dt], v = Y.get(D);
            if (A.get(it) === it && !S(D, it) && gt < v) {
              A.set(D, it), b.set(it, b.get(D)), A.set(it, b.get(it)), gt = v;
              break;
            }
          }
        }
      }
      const m = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Map(), Z = /* @__PURE__ */ new Map(), x = /* @__PURE__ */ new Map();
      for (const L of p)
        for (const N of L)
          m.set(N, N), P.set(N, 1 / 0), b.get(N) === N && x.set(N, /* @__PURE__ */ new Set());
      const M = (L) => {
        if (Z.has(L)) return;
        Z.set(L, 0);
        let N = L;
        do {
          const gt = Y.get(N);
          if (gt > 0) {
            const it = p[a.get(N)][gt - 1], Bt = b.get(it);
            M(Bt), m.get(L) === L && m.set(L, m.get(Bt));
            const ut = Q(it, N);
            Z.set(L, Math.max(Z.get(L), Z.get(Bt) + ut)), Bt !== L && x.get(Bt).add(L);
          }
          N = A.get(N);
        } while (N !== L);
      };
      for (const L of p)
        for (const N of L)
          b.get(N) === N && M(N);
      const E = Array.from(x.keys()), z = /* @__PURE__ */ new Set(), _ = [], U = (L) => {
        if (!z.has(L)) {
          z.add(L);
          for (const N of x.get(L) || []) U(N);
          _.push(L);
        }
      };
      for (const L of E) U(L);
      for (const L of _) {
        if (x.get(L).size === 0) continue;
        let N = 1 / 0, gt = L;
        do {
          const it = p[a.get(gt)], Bt = Y.get(gt);
          if (Bt < it.length - 1) {
            const ut = it[Bt + 1], mt = b.get(ut);
            if (mt !== L) {
              const st = Z.get(mt) - Z.get(L) - Q(gt, ut);
              N = Math.min(N, st);
            }
          }
          gt = A.get(gt);
        } while (gt !== L);
        N > 0 && Number.isFinite(N) && (m.get(L) !== L || E.every((it) => !x.get(it).has(L))) && Z.set(L, Z.get(L) + N);
      }
      const q = /* @__PURE__ */ new Map();
      for (const L of p)
        for (const N of L) {
          const gt = Z.get(b.get(N));
          q.set(N, l === "left" ? gt : -gt);
        }
      return q;
    }, i = [
      { centers: X("down", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: X("down", "right"), hDir: "right", minL: 0, maxR: 0 },
      { centers: X("up", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: X("up", "right"), hDir: "right", minL: 0, maxR: 0 }
    ];
    let o = 1 / 0, w = i[0];
    for (const I of i) {
      let l = 1 / 0, y = -1 / 0;
      for (const [K, Y] of I.centers.entries()) {
        const a = u(K) / 2;
        l = Math.min(l, Y - a), y = Math.max(y, Y + a);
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
        const y = i.map((K) => K.centers.get(l)).sort((K, Y) => K - Y), p = (y[1] + y[2]) / 2;
        c.set(l, p - u(l) / 2);
      }
    return c;
  }
  static assignDynamicPortSides(t, n, r) {
    var h, u;
    const g = (s) => n[s] || r[s];
    for (const s of Object.values(t.edges)) {
      const C = g(s.sourceId), c = g(s.targetId);
      if (!C || !c) continue;
      const f = t.nodes[s.sourceId] || t.containers[s.sourceId], B = t.nodes[s.targetId] || t.containers[s.targetId], G = c.x + c.width / 2 - (C.x + C.width / 2), S = c.y + c.height / 2 - (C.y + C.height / 2), Q = Math.abs(G) > Math.abs(S) * 1.25, X = (h = f == null ? void 0 : f.ports) == null ? void 0 : h.find((o) => o.id === s.sourcePortId);
      X && (!X.side || X.side === "auto") && (Q ? X.side = G >= 0 ? "right" : "left" : X.side = S >= 0 ? "bottom" : "top");
      const i = (u = B == null ? void 0 : B.ports) == null ? void 0 : u.find((o) => o.id === s.targetPortId);
      i && (!i.side || i.side === "auto") && (Q ? i.side = G >= 0 ? "left" : "right" : i.side = S >= 0 ? "top" : "bottom");
    }
  }
}
const Ke = 22, pe = 18, Ge = 38, de = 210, Ze = 36, ig = 180, dg = 54, Le = 260, ke = 160;
class le {
  static execute(t, n, r) {
    var i;
    const g = {}, h = {}, u = (o) => {
      var l, y, p, K, Y;
      const w = !!t.containers[o], I = !!((l = t.containers[o]) != null && l.collapsed);
      return w && I ? { width: de, height: Ze } : w && !I ? {
        width: ((y = r.get(o)) == null ? void 0 : y.width) || Le,
        height: ((p = r.get(o)) == null ? void 0 : p.height) || ke
      } : {
        width: ((K = r.get(o)) == null ? void 0 : K.width) || ig,
        height: ((Y = r.get(o)) == null ? void 0 : Y.height) || dg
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
    const C = le.getContainerDepths(t), c = Object.keys(t.containers).sort(
      (o, w) => (C.get(w) || 0) - (C.get(o) || 0)
    ), f = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map(), G = (o) => f.has(o) ? f.get(o) : u(o);
    for (const o of c) {
      if (!!((i = t.containers[o]) != null && i.collapsed)) {
        f.set(o, {
          width: de,
          height: Ze
        });
        continue;
      }
      const I = s.get(o) || [];
      if (I.length === 0) {
        f.set(o, {
          width: Le,
          height: ke
        });
        continue;
      }
      const l = n.arrange(o, I, t, G);
      for (const K of l.boxes)
        B.set(K.id, K);
      const y = Math.max(l.width + Ke * 2, de), p = l.height + Ge + pe * 2;
      f.set(o, { width: y, height: p });
    }
    const S = s.get(null) || [];
    let Q = [];
    S.length > 0 && (Q = n.arrange(null, S, t, G).boxes.map((w) => ({
      ...w,
      localX: w.localX + 60,
      localY: w.localY + 60
    })));
    const X = (o, w, I, l, y) => {
      var Y;
      const p = !!t.containers[o], K = { id: o, x: w, y: I, width: l, height: y };
      if (p) {
        if (h[o] = K, (Y = t.containers[o]) != null && Y.collapsed) return;
        const a = w + Ke, b = I + Ge + pe, A = s.get(o) || [];
        for (const m of A) {
          const P = B.get(m);
          P && X(
            m,
            a + P.localX,
            b + P.localY,
            P.width,
            P.height
          );
        }
      } else
        g[o] = K;
    };
    for (const o of Q)
      X(o.id, o.localX, o.localY, o.width, o.height);
    return Ae.assignDynamicPortSides(t, g, h), { nodes: g, containers: h };
  }
  static getContainerDepths(t) {
    const n = /* @__PURE__ */ new Map(), r = (g) => {
      var s;
      if (n.has(g)) return n.get(g);
      const h = (s = t.containers[g]) == null ? void 0 : s.parentId;
      if (!h || !t.containers[h])
        return n.set(g, 0), 0;
      const u = 1 + r(h);
      return n.set(g, u), u;
    };
    for (const g of Object.keys(t.containers))
      r(g);
    return n;
  }
}
const Qt = 32, xe = 24;
class cg {
  constructor(t = 1.55) {
    this.targetAspect = t;
  }
  arrange(t, n, r, g) {
    if (n.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const h = n.map((s) => {
      const C = g(s);
      return { id: s, width: C.width, height: C.height };
    }), u = this.findBestTightPacking(h, this.targetAspect);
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
    const r = t.reduce((B, G) => B + G.width * G.height, 0), g = Math.max(...t.map((B) => B.width)), h = [...t].sort((B, G) => G.width - B.width), u = /* @__PURE__ */ new Set(), s = t.reduce((B, G) => B + G.width, 0) + (t.length - 1) * Qt;
    u.add(s), u.add(g);
    const C = Math.max(g, Math.sqrt(r * n));
    u.add(C), u.add(C * 0.85), u.add(C * 1.15);
    const c = Math.min(t.length, 6);
    for (let B = 2; B <= c; B++) {
      let G = 0;
      for (let S = 0; S < B && S < h.length; S++)
        G += h[S].width;
      G += (B - 1) * Qt, G >= g && u.add(G);
    }
    let f = null;
    for (const B of u) {
      const G = this.simulateSkylinePacking(t, B), S = G.width * G.height, Q = Math.max(0, S - r), X = G.width / Math.max(1, G.height), i = Math.abs(Math.log(X / n)), o = Q / r * 2 + i * 0.25;
      G.score = o, (!f || o < f.score) && (f = G);
    }
    return f;
  }
  simulateSkylinePacking(t, n) {
    const r = [...t].sort((C, c) => c.height - C.height), g = [{ x: 0, width: n, y: 0 }], h = [];
    for (const C of r) {
      let c = 1 / 0, f = -1;
      for (let o = 0; o < g.length; o++) {
        if (g[o].x + C.width > n) continue;
        let I = 0, l = 0;
        for (let y = o; y < g.length && l < C.width; y++)
          I = Math.max(I, g[y].y), l += g[y].width;
        I < c && (c = I, f = o);
      }
      if (f === -1) {
        const o = Math.max(...g.map((I) => I.y)), w = o === 0 ? 0 : o + xe;
        h.push({ id: C.id, localX: 0, localY: w, width: C.width, height: C.height }), g.length = 0, g.push({ x: 0, width: C.width + Qt, y: w + C.height }), n > C.width + Qt && g.push({
          x: C.width + Qt,
          width: n - (C.width + Qt),
          y: 0
        });
        continue;
      }
      const B = g[f].x, G = c === 0 ? 0 : c + xe;
      h.push({ id: C.id, localX: B, localY: G, width: C.width, height: C.height });
      const S = C.width + Qt, Q = G + C.height, X = { x: B, width: S, y: Q }, i = [];
      for (const o of g)
        o.x + o.width <= B || o.x >= B + S ? i.push(o) : (o.x < B && i.push({ x: o.x, width: B - o.x, y: o.y }), o.x + o.width > B + S && i.push({
          x: B + S,
          width: o.x + o.width - (B + S),
          y: o.y
        }));
      i.push(X), i.sort((o, w) => o.x - w.x), g.length = 0, g.push(...i);
    }
    const u = Math.max(...h.map((C) => C.localX + C.width), 0), s = Math.max(...h.map((C) => C.localY + C.height), 0);
    return { width: u, height: s, boxes: h, score: 0 };
  }
}
class ae {
  static decouple(t, n) {
    const r = Object.values(t.edges).filter(
      (g) => n.has(g.sourceId) && n.has(g.targetId)
    );
    return ae.decoupleSubgraph(Array.from(n), r);
  }
  static decoupleSubgraph(t, n) {
    const r = new Set(t), g = /* @__PURE__ */ new Map();
    for (const c of t)
      g.set(c, /* @__PURE__ */ new Set());
    for (const c of n)
      c.sourceId !== c.targetId && r.has(c.sourceId) && r.has(c.targetId) && g.get(c.sourceId).add(c.targetId);
    const h = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Set(), C = (c) => {
      h.add(c), u.add(c);
      const f = Array.from(g.get(c) || []);
      for (const B of f)
        h.has(B) ? u.has(B) && (g.get(c).delete(B), g.get(B).add(c), s.add(`${c}->${B}`)) : C(B);
      u.delete(c);
    };
    for (const c of t)
      h.has(c) || C(c);
    return {
      adjList: g,
      reversedEdges: s,
      allEntityIds: [...t]
    };
  }
}
class rg {
  static assignLayers(t, n, r = "asap") {
    var u;
    const g = /* @__PURE__ */ new Map();
    if (r === "alap") {
      const s = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map();
      for (const G of t)
        s.set(G, 0), C.set(G, []);
      for (const [G, S] of n.entries()) {
        s.set(G, S.size);
        for (const Q of S)
          (u = C.get(Q)) == null || u.push(G);
      }
      const c = /* @__PURE__ */ new Map(), f = t.filter((G) => (s.get(G) || 0) === 0);
      for (const G of f) c.set(G, 0);
      for (; f.length > 0; ) {
        const G = f.shift(), S = c.get(G) || 0;
        for (const Q of C.get(G) || []) {
          c.set(Q, Math.max(c.get(Q) || 0, S + 1));
          const X = (s.get(Q) || 1) - 1;
          s.set(Q, X), X === 0 && f.push(Q);
        }
      }
      let B = 0;
      for (const G of c.values()) B = Math.max(B, G);
      for (const G of t) {
        const S = c.get(G) ?? B;
        g.set(G, B - S);
      }
    } else {
      const s = /* @__PURE__ */ new Map();
      for (const c of t) s.set(c, 0);
      for (const c of n.values())
        for (const f of c)
          s.set(f, (s.get(f) || 0) + 1);
      const C = [];
      for (const c of t)
        (s.get(c) || 0) === 0 && (g.set(c, 0), C.push(c));
      for (; C.length > 0; ) {
        const c = C.shift(), f = g.get(c) || 0;
        for (const B of n.get(c) || []) {
          g.set(B, Math.max(g.get(B) ?? 0, f + 1));
          const G = (s.get(B) || 1) - 1;
          s.set(B, G), G === 0 && C.push(B);
        }
      }
      for (const c of t)
        g.has(c) || g.set(c, 0);
    }
    const h = /* @__PURE__ */ new Map();
    for (const [s, C] of g.entries())
      h.has(C) || h.set(C, []), h.get(C).push(s);
    return h;
  }
}
const Ag = 70, kt = 28, He = 48, Ee = 60, Dt = 22, Pt = 18, $t = 38, ee = 210, lg = 36, ag = 260, ug = 160, hg = 180, fg = 54;
class Bg {
  static execute(t, n, r = {}) {
    const g = {}, h = {}, u = r.direction ?? "TB", s = u === "TB" || u === "BT", C = bg(t), c = [], f = /* @__PURE__ */ new Set();
    for (const o of Object.keys(t.nodes))
      Ye(o, t) || (c.push(o), f.add(o));
    for (const [o, w] of Object.entries(t.containers)) {
      if (Ye(o, t)) continue;
      const I = C.get(o) || [];
      (w.collapsed || I.length === 0) && (c.push(o), f.add(o));
    }
    if (c.length === 0)
      return { nodes: g, containers: h };
    const B = (o) => {
      var I, l, y, p;
      const w = t.containers[o];
      return w ? w.collapsed ? { width: ee, height: lg } : {
        width: ((I = n.get(o)) == null ? void 0 : I.width) || ag,
        height: ((l = n.get(o)) == null ? void 0 : l.height) || ug
      } : {
        width: ((y = n.get(o)) == null ? void 0 : y.width) || hg,
        height: ((p = n.get(o)) == null ? void 0 : p.height) || fg
      };
    }, G = [], S = /* @__PURE__ */ new Set();
    for (const o of Object.values(t.edges)) {
      const w = De(o.sourceId, f, C, t), I = De(o.targetId, f, C, t);
      if (w && I && w !== I) {
        const l = `${w}->${I}`;
        S.has(l) || (S.add(l), G.push({ sourceId: w, targetId: I }));
      }
    }
    const Q = wg(c, G, t);
    let X = Ee, i = Ee;
    for (const o of Q) {
      const w = new Set(o), I = G.filter(
        (y) => w.has(y.sourceId) && w.has(y.targetId)
      ), l = yg(
        o,
        I,
        t,
        C,
        B,
        r
      );
      for (const y of l.nodeBoxes)
        g[y.id] = {
          id: y.id,
          x: X + y.localX,
          y: i + y.localY,
          width: y.width,
          height: y.height
        };
      for (const y of l.containerBoxes)
        h[y.id] = {
          id: y.id,
          x: X + y.localX,
          y: i + y.localY,
          width: y.width,
          height: y.height
        };
      s ? X += l.width + He : i += l.height + He;
    }
    return Ae.assignDynamicPortSides(t, g, h), { nodes: g, containers: h };
  }
}
function yg(e, t, n, r, g, h) {
  const u = h.direction ?? "TB", s = u === "TB" || u === "BT", C = u === "BT" || u === "RL", { adjList: c } = ae.decoupleSubgraph(e, t), f = rg.assignLayers(
    e,
    c,
    C ? "alap" : "asap"
  ), B = /* @__PURE__ */ new Map();
  for (const [D, v] of f.entries())
    for (const R of v) B.set(R, D);
  const G = /* @__PURE__ */ new Set(), S = /* @__PURE__ */ new Map(), Q = /* @__PURE__ */ new Map(), X = /* @__PURE__ */ new Map(), i = (D) => {
    Q.has(D) || Q.set(D, /* @__PURE__ */ new Set()), X.has(D) || X.set(D, /* @__PURE__ */ new Set());
  };
  for (const D of e) i(D);
  let o = 0;
  for (const [D, v] of c.entries()) {
    const R = B.get(D);
    for (const F of v) {
      const $ = B.get(F);
      if ($ - R <= 1)
        Q.get(D).add(F), X.get(F).add(D);
      else {
        const T = Sg(D, F, n, S), ct = T.length > 0 ? T[T.length - 1] : null;
        let V = D;
        const Ct = o++;
        for (let It = R + 1; It < $; It++) {
          const ot = `__dummy_${Ct}_${It}`;
          G.add(ot), S.set(ot, ct), i(ot), f.has(It) || f.set(It, []), f.get(It).push(ot), B.set(ot, It), Q.get(V).add(ot), X.get(ot).add(V), V = ot;
        }
        Q.get(V).add(F), X.get(F).add(V);
      }
    }
  }
  const w = Array.from(f.keys()).sort((D, v) => D - v), I = /* @__PURE__ */ new Map();
  for (const D of w) {
    const v = f.get(D) || [], R = /* @__PURE__ */ new Map();
    v.forEach((F, $) => R.set(F, $)), I.set(
      D,
      ce(v, R, n, S)
    );
  }
  for (let D = 0; D < 4; D++) {
    for (let v = 1; v < w.length; v++) {
      const R = w[v - 1], F = w[v], $ = /* @__PURE__ */ new Map();
      I.get(R).forEach((V, Ct) => $.set(V, Ct));
      const T = I.get(F), ct = /* @__PURE__ */ new Map();
      T.forEach((V, Ct) => {
        const It = Array.from(X.get(V) || []).filter((ot) => $.has(ot));
        ct.set(
          V,
          It.length === 0 ? Ct : It.reduce((ot, O) => ot + $.get(O), 0) / It.length
        );
      }), I.set(
        F,
        ce(T, ct, n, S)
      );
    }
    for (let v = w.length - 2; v >= 0; v--) {
      const R = w[v + 1], F = w[v], $ = /* @__PURE__ */ new Map();
      I.get(R).forEach((V, Ct) => $.set(V, Ct));
      const T = I.get(F), ct = /* @__PURE__ */ new Map();
      T.forEach((V, Ct) => {
        const It = Array.from(Q.get(V) || []).filter((ot) => $.has(ot));
        ct.set(
          V,
          It.length === 0 ? Ct : It.reduce((ot, O) => ot + $.get(O), 0) / It.length
        );
      }), I.set(
        F,
        ce(T, ct, n, S)
      );
    }
  }
  const l = w.map((D) => I.get(D)), y = Math.max(0, (h.channelSpacing ?? kt) - kt), p = (D) => {
    if (G.has(D)) return y;
    const v = g(D);
    return s ? v.width : v.height;
  }, K = s ? Dt : $t + Pt, Y = (D, v) => {
    const R = xt(D, n, S), F = xt(v, n, S);
    let $ = 0;
    for (; $ < R.length && $ < F.length && R[$] === F[$]; )
      $++;
    const T = R.length - $ + (F.length - $);
    return kt + T * K;
  }, a = Ae.assignBrandesKopf({
    layers: l,
    adjList: Q,
    inAdjList: X,
    dummyIds: G,
    getBreadth: p,
    secondaryGap: kt,
    getGap: Y
  }), A = (C ? [...w].reverse() : w).filter(
    (D) => (I.get(D) || []).some((v) => !G.has(v))
  ), m = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Map();
  for (let D = 0; D < A.length; D++) {
    const v = A[D];
    for (const R of I.get(v) || [])
      if (!G.has(R))
        for (const F of xt(R, n, S)) {
          const $ = m.get(F);
          $ ? ($.minPIdx = Math.min($.minPIdx, D), $.maxPIdx = Math.max($.maxPIdx, D)) : m.set(F, { minPIdx: D, maxPIdx: D }), P.has(F) || P.set(F, []), P.get(F).push(R);
        }
  }
  const Z = A.map(
    (D) => (I.get(D) || []).filter((v) => !G.has(v))
  ), x = mg(n), M = Array.from(m.keys()).sort(
    (D, v) => (x.get(v) || 0) - (x.get(D) || 0)
  ), E = s ? Dt : $t + Pt, z = s ? Dt : Pt, _ = s ? ee : 0, U = (D) => {
    let v = 1 / 0, R = -1 / 0;
    for (const T of r.get(D) || [])
      if (m.has(T)) {
        const ct = U(T);
        v = Math.min(v, ct.left), R = Math.max(R, ct.right);
      } else if (a.has(T)) {
        const ct = a.get(T);
        v = Math.min(v, ct), R = Math.max(R, ct + p(T));
      }
    const F = v - E, $ = Math.max(R + z, F + _);
    return { left: F, right: $ };
  }, q = (D, v) => {
    const R = xt(D, n, S);
    let F = 0;
    for (; F < R.length && F < v.length && R[F] === v[F]; )
      F++;
    return F < R.length ? R[F] : null;
  }, L = (D, v) => {
    const R = q(D, v);
    if (R && m.has(R))
      return U(R);
    const F = a.get(D) ?? 0;
    return { left: F, right: F + p(D) };
  }, N = /* @__PURE__ */ new Map();
  for (let D = 0; D < 3; D++)
    for (const v of M) {
      const R = m.get(v), F = P.get(v), $ = new Set(F), T = [...xt(v, n, N), v];
      let ct = 0, V = U(v);
      for (let Ct = R.minPIdx; Ct <= R.maxPIdx; Ct++) {
        const It = Z[Ct], ot = It.findIndex((O) => $.has(O));
        if (!(ot <= 0))
          for (let O = 0; O < ot; O++) {
            const ht = It[O], At = L(ht, T);
            ct = Math.max(ct, At.right + kt - V.left);
          }
      }
      if (ct > 0) {
        for (const Ct of F)
          a.set(Ct, (a.get(Ct) ?? 0) + ct);
        V = U(v);
      }
      for (let Ct = R.minPIdx; Ct <= R.maxPIdx; Ct++) {
        const It = Z[Ct];
        let ot = -1;
        for (let ht = It.length - 1; ht >= 0; ht--)
          if ($.has(It[ht])) {
            ot = ht;
            break;
          }
        if (ot === -1 || ot === It.length - 1) continue;
        let O = V.right + kt;
        for (let ht = ot + 1; ht < It.length; ht++) {
          const At = It[ht], Yt = q(At, T);
          if (Yt && m.has(Yt)) {
            const rt = U(Yt);
            if (rt.left < O) {
              const Ht = O - rt.left;
              for (const Et of P.get(Yt) || [])
                a.set(Et, (a.get(Et) ?? 0) + Ht);
              O = rt.right + Ht + kt;
            } else
              O = Math.max(O, rt.right + kt);
          } else {
            const rt = a.get(At) ?? 0;
            rt < O ? (a.set(At, O), O += p(At) + kt) : O = rt + p(At) + kt;
          }
        }
      }
    }
  const gt = /* @__PURE__ */ new Map(), it = /* @__PURE__ */ new Map();
  let Bt = 0;
  for (let D = 0; D < A.length; D++) {
    const v = Z[D];
    let R = 0, F = 0, $ = !1;
    for (const Ct of v) {
      const It = xt(Ct, n, S);
      let ot = 0, O = 0;
      for (const ht of It) {
        const At = m.get(ht);
        (At == null ? void 0 : At.minPIdx) === D && ot++, (At == null ? void 0 : At.maxPIdx) === D && O++, !s && (At == null ? void 0 : At.minPIdx) === D && (At == null ? void 0 : At.maxPIdx) === D && ($ = !0);
      }
      R = Math.max(R, ot), F = Math.max(F, O);
    }
    const T = s ? R * ($t + Pt) : R * Dt, ct = s ? F * Pt : F * Dt;
    Bt += T;
    let V = $ ? Math.max(0, ee - Dt * 2) : 0;
    for (const Ct of v) {
      const It = g(Ct), ot = s ? It.height : It.width, O = a.get(Ct) ?? 0, ht = {
        id: Ct,
        localX: s ? O : Bt,
        localY: s ? Bt : O,
        width: It.width,
        height: It.height
      };
      n.containers[Ct] ? it.set(Ct, ht) : gt.set(Ct, ht), V = Math.max(V, ot);
    }
    Bt += V + ct + Ag;
  }
  for (const D of M) {
    const v = r.get(D) || [];
    if (v.length === 0) continue;
    let R = 1 / 0, F = 1 / 0, $ = -1 / 0, T = -1 / 0;
    for (const ct of v) {
      const V = gt.get(ct) || it.get(ct);
      V && (R = Math.min(R, V.localX), F = Math.min(F, V.localY), $ = Math.max($, V.localX + V.width), T = Math.max(T, V.localY + V.height));
    }
    Number.isFinite(R) && it.set(D, {
      id: D,
      localX: R - Dt,
      localY: F - $t - Pt,
      width: Math.max($ - R + Dt * 2, ee),
      height: T - F + $t + Pt * 2
    });
  }
  const ut = [...gt.values(), ...it.values()], mt = Math.min(...ut.map((D) => D.localX), 0), st = Math.min(...ut.map((D) => D.localY), 0);
  for (const D of ut)
    D.localX -= mt, D.localY -= st;
  const et = Math.max(...ut.map((D) => D.localX + D.width), 0), dt = Math.max(...ut.map((D) => D.localY + D.height), 0);
  return {
    width: et,
    height: dt,
    nodeBoxes: Array.from(gt.values()),
    containerBoxes: Array.from(it.values())
  };
}
function ce(e, t, n, r) {
  const g = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Set(), u = (C) => {
    var f;
    if (h.has(C)) return;
    h.add(C);
    const c = ((f = n.containers[C]) == null ? void 0 : f.parentId) ?? null;
    g.has(c) || g.set(c, []), g.get(c).push({ key: C, score: 0 });
  };
  for (const C of e) {
    const c = xt(C, n, r);
    for (const B of c) u(B);
    const f = c.length > 0 ? c[c.length - 1] : null;
    g.has(f) || g.set(f, []), g.get(f).push({
      key: C,
      leafId: C,
      score: t.get(C) ?? 0
    });
  }
  const s = (C) => {
    const f = (g.get(C) || []).map((S) => S.leafId ? { ids: [S.leafId], avgScore: S.score } : s(S.key));
    f.sort((S, Q) => S.avgScore - Q.avgScore);
    const B = f.flatMap((S) => S.ids), G = f.length > 0 ? f.reduce((S, Q) => S + Q.avgScore, 0) / f.length : 0;
    return { ids: B, avgScore: G };
  };
  return s(null).ids;
}
function wg(e, t, n) {
  const r = new Set(e), g = /* @__PURE__ */ new Map();
  for (const c of e) g.set(c, []);
  for (const c of t)
    !r.has(c.sourceId) || !r.has(c.targetId) || (g.get(c.sourceId).push(c.targetId), g.get(c.targetId).push(c.sourceId));
  const h = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
  for (const c of e) {
    const f = xt(c, n, h);
    if (f.length > 0) {
      const B = f[0];
      u.has(B) || u.set(B, []), u.get(B).push(c);
    }
  }
  for (const c of u.values())
    for (let f = 1; f < c.length; f++)
      g.get(c[0]).push(c[f]), g.get(c[f]).push(c[0]);
  const s = /* @__PURE__ */ new Set(), C = [];
  for (const c of e) {
    if (s.has(c)) continue;
    const f = [], B = [c];
    for (s.add(c); B.length > 0; ) {
      const G = B.shift();
      f.push(G);
      for (const S of g.get(G) || [])
        s.has(S) || (s.add(S), B.push(S));
    }
    C.push(f);
  }
  return C;
}
function De(e, t, n, r) {
  var h, u;
  let g = e;
  for (; g; ) {
    if (t.has(g)) return g;
    g = ((h = r.nodes[g]) == null ? void 0 : h.parentId) ?? ((u = r.containers[g]) == null ? void 0 : u.parentId) ?? null;
  }
  if (r.containers[e]) {
    const s = [...n.get(e) || []];
    for (; s.length > 0; ) {
      const C = s.shift();
      if (t.has(C)) return C;
      const c = n.get(C);
      c && s.push(...c);
    }
  }
  return null;
}
function Ye(e, t) {
  var r, g, h, u;
  let n = ((r = t.nodes[e]) == null ? void 0 : r.parentId) ?? ((g = t.containers[e]) == null ? void 0 : g.parentId) ?? null;
  for (; n; ) {
    if ((h = t.containers[n]) != null && h.collapsed) return !0;
    n = ((u = t.containers[n]) == null ? void 0 : u.parentId) ?? null;
  }
  return !1;
}
function bg(e) {
  const t = /* @__PURE__ */ new Map(), n = (r, g) => {
    t.has(r) || t.set(r, []), t.get(r).push(g);
  };
  for (const [r, g] of Object.entries(e.nodes)) n(g.parentId ?? null, r);
  for (const [r, g] of Object.entries(e.containers)) n(g.parentId ?? null, r);
  return t;
}
function mg(e) {
  const t = /* @__PURE__ */ new Map(), n = (r) => {
    var u;
    if (t.has(r)) return t.get(r);
    const g = (u = e.containers[r]) == null ? void 0 : u.parentId;
    if (!g || !e.containers[g])
      return t.set(r, 0), 0;
    const h = 1 + n(g);
    return t.set(r, h), h;
  };
  for (const r of Object.keys(e.containers))
    n(r);
  return t;
}
function xt(e, t, n) {
  var h, u, s;
  const r = [];
  let g = n.has(e) ? n.get(e) : ((h = t.nodes[e]) == null ? void 0 : h.parentId) ?? ((u = t.containers[e]) == null ? void 0 : u.parentId) ?? null;
  for (; g; )
    r.push(g), g = ((s = t.containers[g]) == null ? void 0 : s.parentId) ?? null;
  return r.reverse();
}
function Sg(e, t, n, r) {
  const g = xt(e, n, r), h = xt(t, n, r), u = [];
  for (let s = 0; s < Math.min(g.length, h.length) && g[s] === h[s]; s++)
    u.push(g[s]);
  return u;
}
function Qe(e, t, n) {
  var h, u;
  let r = e, g = null;
  for (; r; )
    n.has(r) && (g = r), r = ((h = t.nodes[r]) == null ? void 0 : h.parentId) ?? ((u = t.containers[r]) == null ? void 0 : u.parentId) ?? void 0;
  return g ?? e;
}
class Kg {
  async execute(t, n, r) {
    const g = Object.values(t.containers), h = new Set(
      g.filter((f) => !!f.collapsed).map((f) => f.id)
    ), u = {};
    for (const [f, B] of Object.entries(t.edges)) {
      const G = Qe(B.sourceId, t, h), S = Qe(B.targetId, t, h);
      G !== S && (u[f] = {
        ...B,
        sourceId: G,
        targetId: S
      });
    }
    const s = {
      ...t,
      edges: u
    }, C = Object.keys(t.containers).length;
    return (r != null && r.mode && r.mode !== "auto" ? r.mode : C > 0 ? "concurrent" : "flow") === "concurrent" ? le.execute(
      s,
      new cg((r == null ? void 0 : r.aspectRatio) ?? 1.55),
      n
    ) : Bg.execute(s, n, r);
  }
}
const ve = "Y2xhc3MgSXQgewogIC8qKgogICAqIEJyYW5kZXMtS29wZiBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlIGFzc2lnbm1lbnQuCiAgICogUmV0dXJucyB0b3AtbGVmdCBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlcyBmb3IgZXZlcnkgbm9kZSAoaW5jbHVkaW5nIGR1bW1pZXMpLgogICAqLwogIHN0YXRpYyBhc3NpZ25CcmFuZGVzS29wZihlKSB7CiAgICBjb25zdCB7IGxheWVyczogcywgYWRqTGlzdDogaSwgaW5BZGpMaXN0OiB0LCBkdW1teUlkczogaCwgZ2V0QnJlYWR0aDogdSwgc2Vjb25kYXJ5R2FwOiBjLCBnZXRHYXA6IHIgfSA9IGUsIG4gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgaWYgKHMubGVuZ3RoID09PSAwKSByZXR1cm4gbjsKICAgIGNvbnN0IGQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgcy5mb3JFYWNoKChsKSA9PiBsLmZvckVhY2goKHgsIHApID0+IGQuc2V0KHgsIHApKSk7CiAgICBjb25zdCBmID0gKGwsIHgpID0+IGguaGFzKGwpICYmIGguaGFzKHgpLCBnID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAobGV0IGwgPSAwOyBsIDwgcy5sZW5ndGggLSAxOyBsKyspIHsKICAgICAgY29uc3QgeCA9IHNbbF0sIHAgPSBzW2wgKyAxXTsKICAgICAgbGV0IGIgPSAwLCBqID0gMDsKICAgICAgZm9yIChsZXQgQiA9IDA7IEIgPCBwLmxlbmd0aDsgQisrKSB7CiAgICAgICAgY29uc3QgWSA9IHBbQl07CiAgICAgICAgbGV0IFUgPSBudWxsOwogICAgICAgIGlmIChoLmhhcyhZKSkgewogICAgICAgICAgZm9yIChjb25zdCAkIG9mIHQuZ2V0KFkpIHx8IFtdKQogICAgICAgICAgICBpZiAoZigkLCBZKSkgewogICAgICAgICAgICAgIFUgPSAkOwogICAgICAgICAgICAgIGJyZWFrOwogICAgICAgICAgICB9CiAgICAgICAgfQogICAgICAgIGlmIChCID09PSBwLmxlbmd0aCAtIDEgfHwgVSAhPT0gbnVsbCkgewogICAgICAgICAgY29uc3QgJCA9IFUgIT09IG51bGwgPyBkLmdldChVKSA6IHgubGVuZ3RoIC0gMTsKICAgICAgICAgIGZvciAobGV0IEcgPSBqOyBHIDw9IEI7IEcrKykgewogICAgICAgICAgICBjb25zdCBxID0gcFtHXTsKICAgICAgICAgICAgZm9yIChjb25zdCBGIG9mIHQuZ2V0KHEpIHx8IFtdKSB7CiAgICAgICAgICAgICAgY29uc3QgSiA9IGQuZ2V0KEYpOwogICAgICAgICAgICAgIEogIT09IHZvaWQgMCAmJiAoSiA8IGIgfHwgSiA+ICQpICYmICFmKEYsIHEpICYmIGcuYWRkKGAke0Z9LT4ke3F9YCk7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICAgIGogPSBCICsgMSwgYiA9ICQ7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICBjb25zdCBtID0gKGwsIHgpID0+IGcuaGFzKGAke2x9LT4ke3h9YCkgfHwgZy5oYXMoYCR7eH0tPiR7bH1gKSwgRCA9IChsLCB4KSA9PiB7CiAgICAgIGNvbnN0IHAgPSByID8gcihsLCB4KSA6IGM7CiAgICAgIHJldHVybiB1KGwpIC8gMiArIHAgKyB1KHgpIC8gMjsKICAgIH0sIEUgPSAobCwgeCkgPT4gewogICAgICBjb25zdCBwID0gbCA9PT0gImRvd24iID8gWy4uLnNdIDogWy4uLnNdLnJldmVyc2UoKSwgYiA9IHggPT09ICJsZWZ0IiA/IHAgOiBwLm1hcCgoUCkgPT4gWy4uLlBdLnJldmVyc2UoKSksIGogPSBsID09PSAiZG93biIgPyB0IDogaSwgQiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIFkgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBiLmZvckVhY2goKFAsIEMpID0+IHsKICAgICAgICBQLmZvckVhY2goKEgsIE4pID0+IHsKICAgICAgICAgIEIuc2V0KEgsIE4pLCBZLnNldChILCBDKTsKICAgICAgICB9KTsKICAgICAgfSk7CiAgICAgIGNvbnN0IFUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCAkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBQIG9mIGIpCiAgICAgICAgZm9yIChjb25zdCBDIG9mIFApCiAgICAgICAgICBVLnNldChDLCBDKSwgJC5zZXQoQywgQyk7CiAgICAgIGZvciAobGV0IFAgPSAxOyBQIDwgYi5sZW5ndGg7IFArKykgewogICAgICAgIGNvbnN0IEMgPSBuZXcgU2V0KGJbUCAtIDFdKTsKICAgICAgICBsZXQgSCA9IC0xOwogICAgICAgIGZvciAoY29uc3QgTiBvZiBiW1BdKSB7CiAgICAgICAgICBjb25zdCBLID0gQXJyYXkuZnJvbShqLmdldChOKSB8fCBbXSkuZmlsdGVyKChvdCkgPT4gQy5oYXMob3QpKS5zb3J0KChvdCwgYSkgPT4gQi5nZXQob3QpIC0gQi5nZXQoYSkpLCB6ID0gSy5sZW5ndGg7CiAgICAgICAgICBpZiAoeiA9PT0gMCkgY29udGludWU7CiAgICAgICAgICBjb25zdCBldCA9IE1hdGguZmxvb3IoKHogLSAxKSAvIDIpLCBhdCA9IE1hdGguZmxvb3IoeiAvIDIpLCB3dCA9IGV0ID09PSBhdCA/IFtldF0gOiBbZXQsIGF0XTsKICAgICAgICAgIGZvciAoY29uc3Qgb3Qgb2Ygd3QpIHsKICAgICAgICAgICAgY29uc3QgYSA9IEtbb3RdLCB3ID0gQi5nZXQoYSk7CiAgICAgICAgICAgIGlmICgkLmdldChOKSA9PT0gTiAmJiAhbShhLCBOKSAmJiBIIDwgdykgewogICAgICAgICAgICAgICQuc2V0KGEsIE4pLCBVLnNldChOLCBVLmdldChhKSksICQuc2V0KE4sIFUuZ2V0KE4pKSwgSCA9IHc7CiAgICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICB9CiAgICAgIH0KICAgICAgY29uc3QgRyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHEgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBGID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgSiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgUCBvZiBiKQogICAgICAgIGZvciAoY29uc3QgQyBvZiBQKQogICAgICAgICAgRy5zZXQoQywgQyksIHEuc2V0KEMsIDEgLyAwKSwgVS5nZXQoQykgPT09IEMgJiYgSi5zZXQoQywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICAgIGNvbnN0IGl0ID0gKFApID0+IHsKICAgICAgICBpZiAoRi5oYXMoUCkpIHJldHVybjsKICAgICAgICBGLnNldChQLCAwKTsKICAgICAgICBsZXQgQyA9IFA7CiAgICAgICAgZG8gewogICAgICAgICAgY29uc3QgSCA9IEIuZ2V0KEMpOwogICAgICAgICAgaWYgKEggPiAwKSB7CiAgICAgICAgICAgIGNvbnN0IE4gPSBiW1kuZ2V0KEMpXVtIIC0gMV0sIEsgPSBVLmdldChOKTsKICAgICAgICAgICAgaXQoSyksIEcuZ2V0KFApID09PSBQICYmIEcuc2V0KFAsIEcuZ2V0KEspKTsKICAgICAgICAgICAgY29uc3QgeiA9IEQoTiwgQyk7CiAgICAgICAgICAgIEYuc2V0KFAsIE1hdGgubWF4KEYuZ2V0KFApLCBGLmdldChLKSArIHopKSwgSyAhPT0gUCAmJiBKLmdldChLKS5hZGQoUCk7CiAgICAgICAgICB9CiAgICAgICAgICBDID0gJC5nZXQoQyk7CiAgICAgICAgfSB3aGlsZSAoQyAhPT0gUCk7CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgUCBvZiBiKQogICAgICAgIGZvciAoY29uc3QgQyBvZiBQKQogICAgICAgICAgVS5nZXQoQykgPT09IEMgJiYgaXQoQyk7CiAgICAgIGNvbnN0IGZ0ID0gQXJyYXkuZnJvbShKLmtleXMoKSksIGh0ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgZ3QgPSBbXSwgdHQgPSAoUCkgPT4gewogICAgICAgIGlmICghaHQuaGFzKFApKSB7CiAgICAgICAgICBodC5hZGQoUCk7CiAgICAgICAgICBmb3IgKGNvbnN0IEMgb2YgSi5nZXQoUCkgfHwgW10pIHR0KEMpOwogICAgICAgICAgZ3QucHVzaChQKTsKICAgICAgICB9CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgUCBvZiBmdCkgdHQoUCk7CiAgICAgIGZvciAoY29uc3QgUCBvZiBndCkgewogICAgICAgIGlmIChKLmdldChQKS5zaXplID09PSAwKSBjb250aW51ZTsKICAgICAgICBsZXQgQyA9IDEgLyAwLCBIID0gUDsKICAgICAgICBkbyB7CiAgICAgICAgICBjb25zdCBOID0gYltZLmdldChIKV0sIEsgPSBCLmdldChIKTsKICAgICAgICAgIGlmIChLIDwgTi5sZW5ndGggLSAxKSB7CiAgICAgICAgICAgIGNvbnN0IHogPSBOW0sgKyAxXSwgZXQgPSBVLmdldCh6KTsKICAgICAgICAgICAgaWYgKGV0ICE9PSBQKSB7CiAgICAgICAgICAgICAgY29uc3QgYXQgPSBGLmdldChldCkgLSBGLmdldChQKSAtIEQoSCwgeik7CiAgICAgICAgICAgICAgQyA9IE1hdGgubWluKEMsIGF0KTsKICAgICAgICAgICAgfQogICAgICAgICAgfQogICAgICAgICAgSCA9ICQuZ2V0KEgpOwogICAgICAgIH0gd2hpbGUgKEggIT09IFApOwogICAgICAgIEMgPiAwICYmIE51bWJlci5pc0Zpbml0ZShDKSAmJiAoRy5nZXQoUCkgIT09IFAgfHwgZnQuZXZlcnkoKE4pID0+ICFKLmdldChOKS5oYXMoUCkpKSAmJiBGLnNldChQLCBGLmdldChQKSArIEMpOwogICAgICB9CiAgICAgIGNvbnN0IGx0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBQIG9mIGIpCiAgICAgICAgZm9yIChjb25zdCBDIG9mIFApIHsKICAgICAgICAgIGNvbnN0IEggPSBGLmdldChVLmdldChDKSk7CiAgICAgICAgICBsdC5zZXQoQywgeCA9PT0gImxlZnQiID8gSCA6IC1IKTsKICAgICAgICB9CiAgICAgIHJldHVybiBsdDsKICAgIH0sIHYgPSBbCiAgICAgIHsgY2VudGVyczogRSgiZG93biIsICJsZWZ0IiksIGhEaXI6ICJsZWZ0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IEUoImRvd24iLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IEUoInVwIiwgImxlZnQiKSwgaERpcjogImxlZnQiLCBtaW5MOiAwLCBtYXhSOiAwIH0sCiAgICAgIHsgY2VudGVyczogRSgidXAiLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9CiAgICBdOwogICAgbGV0IG8gPSAxIC8gMCwgeSA9IHZbMF07CiAgICBmb3IgKGNvbnN0IGwgb2YgdikgewogICAgICBsZXQgeCA9IDEgLyAwLCBwID0gLTEgLyAwOwogICAgICBmb3IgKGNvbnN0IFtqLCBCXSBvZiBsLmNlbnRlcnMuZW50cmllcygpKSB7CiAgICAgICAgY29uc3QgWSA9IHUoaikgLyAyOwogICAgICAgIHggPSBNYXRoLm1pbih4LCBCIC0gWSksIHAgPSBNYXRoLm1heChwLCBCICsgWSk7CiAgICAgIH0KICAgICAgbC5taW5MID0geCwgbC5tYXhSID0gcDsKICAgICAgY29uc3QgYiA9IHAgLSB4OwogICAgICBiIDwgbyAmJiAobyA9IGIsIHkgPSBsKTsKICAgIH0KICAgIGZvciAoY29uc3QgbCBvZiB2KSB7CiAgICAgIGNvbnN0IHggPSBsLmhEaXIgPT09ICJsZWZ0IiA/IHkubWluTCAtIGwubWluTCA6IHkubWF4UiAtIGwubWF4UjsKICAgICAgaWYgKHggIT09IDApCiAgICAgICAgZm9yIChjb25zdCBbcCwgYl0gb2YgbC5jZW50ZXJzLmVudHJpZXMoKSkKICAgICAgICAgIGwuY2VudGVycy5zZXQocCwgYiArIHgpOwogICAgfQogICAgZm9yIChjb25zdCBsIG9mIHMpCiAgICAgIGZvciAoY29uc3QgeCBvZiBsKSB7CiAgICAgICAgY29uc3QgcCA9IHYubWFwKChqKSA9PiBqLmNlbnRlcnMuZ2V0KHgpKS5zb3J0KChqLCBCKSA9PiBqIC0gQiksIGIgPSAocFsxXSArIHBbMl0pIC8gMjsKICAgICAgICBuLnNldCh4LCBiIC0gdSh4KSAvIDIpOwogICAgICB9CiAgICByZXR1cm4gbjsKICB9CiAgc3RhdGljIGFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgcywgaSkgewogICAgdmFyIGgsIHU7CiAgICBjb25zdCB0ID0gKGMpID0+IHNbY10gfHwgaVtjXTsKICAgIGZvciAoY29uc3QgYyBvZiBPYmplY3QudmFsdWVzKGUuZWRnZXMpKSB7CiAgICAgIGNvbnN0IHIgPSB0KGMuc291cmNlSWQpLCBuID0gdChjLnRhcmdldElkKTsKICAgICAgaWYgKCFyIHx8ICFuKSBjb250aW51ZTsKICAgICAgY29uc3QgZCA9IGUubm9kZXNbYy5zb3VyY2VJZF0gfHwgZS5jb250YWluZXJzW2Muc291cmNlSWRdLCBmID0gZS5ub2Rlc1tjLnRhcmdldElkXSB8fCBlLmNvbnRhaW5lcnNbYy50YXJnZXRJZF0sIGcgPSBuLnggKyBuLndpZHRoIC8gMiAtIChyLnggKyByLndpZHRoIC8gMiksIG0gPSBuLnkgKyBuLmhlaWdodCAvIDIgLSAoci55ICsgci5oZWlnaHQgLyAyKSwgRCA9IE1hdGguYWJzKGcpID4gTWF0aC5hYnMobSkgKiAxLjI1LCBFID0gKGggPSBkID09IG51bGwgPyB2b2lkIDAgOiBkLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogaC5maW5kKChvKSA9PiBvLmlkID09PSBjLnNvdXJjZVBvcnRJZCk7CiAgICAgIEUgJiYgKCFFLnNpZGUgfHwgRS5zaWRlID09PSAiYXV0byIpICYmIChEID8gRS5zaWRlID0gZyA+PSAwID8gInJpZ2h0IiA6ICJsZWZ0IiA6IEUuc2lkZSA9IG0gPj0gMCA/ICJib3R0b20iIDogInRvcCIpOwogICAgICBjb25zdCB2ID0gKHUgPSBmID09IG51bGwgPyB2b2lkIDAgOiBmLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogdS5maW5kKChvKSA9PiBvLmlkID09PSBjLnRhcmdldFBvcnRJZCk7CiAgICAgIHYgJiYgKCF2LnNpZGUgfHwgdi5zaWRlID09PSAiYXV0byIpICYmIChEID8gdi5zaWRlID0gZyA+PSAwID8gImxlZnQiIDogInJpZ2h0IiA6IHYuc2lkZSA9IG0gPj0gMCA/ICJ0b3AiIDogImJvdHRvbSIpOwogICAgfQogIH0KfQpjb25zdCBDdCA9IDIyLCBBdCA9IDE4LCBidCA9IDM4LCBwdCA9IDIxMCwgRHQgPSAzNiwgX3QgPSAxODAsIE50ID0gNTQsIEV0ID0gMjYwLCBMdCA9IDE2MDsKY2xhc3MgeXQgewogIHN0YXRpYyBleGVjdXRlKGUsIHMsIGkpIHsKICAgIHZhciB2OwogICAgY29uc3QgdCA9IHt9LCBoID0ge30sIHUgPSAobykgPT4gewogICAgICB2YXIgeCwgcCwgYiwgaiwgQjsKICAgICAgY29uc3QgeSA9ICEhZS5jb250YWluZXJzW29dLCBsID0gISEoKHggPSBlLmNvbnRhaW5lcnNbb10pICE9IG51bGwgJiYgeC5jb2xsYXBzZWQpOwogICAgICByZXR1cm4geSAmJiBsID8geyB3aWR0aDogcHQsIGhlaWdodDogRHQgfSA6IHkgJiYgIWwgPyB7CiAgICAgICAgd2lkdGg6ICgocCA9IGkuZ2V0KG8pKSA9PSBudWxsID8gdm9pZCAwIDogcC53aWR0aCkgfHwgRXQsCiAgICAgICAgaGVpZ2h0OiAoKGIgPSBpLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGIuaGVpZ2h0KSB8fCBMdAogICAgICB9IDogewogICAgICAgIHdpZHRoOiAoKGogPSBpLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGoud2lkdGgpIHx8IF90LAogICAgICAgIGhlaWdodDogKChCID0gaS5nZXQobykpID09IG51bGwgPyB2b2lkIDAgOiBCLmhlaWdodCkgfHwgTnQKICAgICAgfTsKICAgIH0sIGMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbbywgeV0gb2YgT2JqZWN0LmVudHJpZXMoZS5ub2RlcykpIHsKICAgICAgY29uc3QgbCA9IHkucGFyZW50SWQgPz8gbnVsbDsKICAgICAgYy5oYXMobCkgfHwgYy5zZXQobCwgW10pLCBjLmdldChsKS5wdXNoKG8pOwogICAgfQogICAgZm9yIChjb25zdCBbbywgeV0gb2YgT2JqZWN0LmVudHJpZXMoZS5jb250YWluZXJzKSkgewogICAgICBjb25zdCBsID0geS5wYXJlbnRJZCA/PyBudWxsOwogICAgICBjLmhhcyhsKSB8fCBjLnNldChsLCBbXSksIGMuZ2V0KGwpLnB1c2gobyk7CiAgICB9CiAgICBjb25zdCByID0geXQuZ2V0Q29udGFpbmVyRGVwdGhzKGUpLCBuID0gT2JqZWN0LmtleXMoZS5jb250YWluZXJzKS5zb3J0KAogICAgICAobywgeSkgPT4gKHIuZ2V0KHkpIHx8IDApIC0gKHIuZ2V0KG8pIHx8IDApCiAgICApLCBkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGcgPSAobykgPT4gZC5oYXMobykgPyBkLmdldChvKSA6IHUobyk7CiAgICBmb3IgKGNvbnN0IG8gb2YgbikgewogICAgICBpZiAoISEoKHYgPSBlLmNvbnRhaW5lcnNbb10pICE9IG51bGwgJiYgdi5jb2xsYXBzZWQpKSB7CiAgICAgICAgZC5zZXQobywgewogICAgICAgICAgd2lkdGg6IHB0LAogICAgICAgICAgaGVpZ2h0OiBEdAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGwgPSBjLmdldChvKSB8fCBbXTsKICAgICAgaWYgKGwubGVuZ3RoID09PSAwKSB7CiAgICAgICAgZC5zZXQobywgewogICAgICAgICAgd2lkdGg6IEV0LAogICAgICAgICAgaGVpZ2h0OiBMdAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IHggPSBzLmFycmFuZ2UobywgbCwgZSwgZyk7CiAgICAgIGZvciAoY29uc3QgaiBvZiB4LmJveGVzKQogICAgICAgIGYuc2V0KGouaWQsIGopOwogICAgICBjb25zdCBwID0gTWF0aC5tYXgoeC53aWR0aCArIEN0ICogMiwgcHQpLCBiID0geC5oZWlnaHQgKyBidCArIEF0ICogMjsKICAgICAgZC5zZXQobywgeyB3aWR0aDogcCwgaGVpZ2h0OiBiIH0pOwogICAgfQogICAgY29uc3QgbSA9IGMuZ2V0KG51bGwpIHx8IFtdOwogICAgbGV0IEQgPSBbXTsKICAgIG0ubGVuZ3RoID4gMCAmJiAoRCA9IHMuYXJyYW5nZShudWxsLCBtLCBlLCBnKS5ib3hlcy5tYXAoKHkpID0+ICh7CiAgICAgIC4uLnksCiAgICAgIGxvY2FsWDogeS5sb2NhbFggKyA2MCwKICAgICAgbG9jYWxZOiB5LmxvY2FsWSArIDYwCiAgICB9KSkpOwogICAgY29uc3QgRSA9IChvLCB5LCBsLCB4LCBwKSA9PiB7CiAgICAgIHZhciBCOwogICAgICBjb25zdCBiID0gISFlLmNvbnRhaW5lcnNbb10sIGogPSB7IGlkOiBvLCB4OiB5LCB5OiBsLCB3aWR0aDogeCwgaGVpZ2h0OiBwIH07CiAgICAgIGlmIChiKSB7CiAgICAgICAgaWYgKGhbb10gPSBqLCAoQiA9IGUuY29udGFpbmVyc1tvXSkgIT0gbnVsbCAmJiBCLmNvbGxhcHNlZCkgcmV0dXJuOwogICAgICAgIGNvbnN0IFkgPSB5ICsgQ3QsIFUgPSBsICsgYnQgKyBBdCwgJCA9IGMuZ2V0KG8pIHx8IFtdOwogICAgICAgIGZvciAoY29uc3QgRyBvZiAkKSB7CiAgICAgICAgICBjb25zdCBxID0gZi5nZXQoRyk7CiAgICAgICAgICBxICYmIEUoCiAgICAgICAgICAgIEcsCiAgICAgICAgICAgIFkgKyBxLmxvY2FsWCwKICAgICAgICAgICAgVSArIHEubG9jYWxZLAogICAgICAgICAgICBxLndpZHRoLAogICAgICAgICAgICBxLmhlaWdodAogICAgICAgICAgKTsKICAgICAgICB9CiAgICAgIH0gZWxzZQogICAgICAgIHRbb10gPSBqOwogICAgfTsKICAgIGZvciAoY29uc3QgbyBvZiBEKQogICAgICBFKG8uaWQsIG8ubG9jYWxYLCBvLmxvY2FsWSwgby53aWR0aCwgby5oZWlnaHQpOwogICAgcmV0dXJuIEl0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgdCwgaCksIHsgbm9kZXM6IHQsIGNvbnRhaW5lcnM6IGggfTsKICB9CiAgc3RhdGljIGdldENvbnRhaW5lckRlcHRocyhlKSB7CiAgICBjb25zdCBzID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgaSA9ICh0KSA9PiB7CiAgICAgIHZhciBjOwogICAgICBpZiAocy5oYXModCkpIHJldHVybiBzLmdldCh0KTsKICAgICAgY29uc3QgaCA9IChjID0gZS5jb250YWluZXJzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogYy5wYXJlbnRJZDsKICAgICAgaWYgKCFoIHx8ICFlLmNvbnRhaW5lcnNbaF0pCiAgICAgICAgcmV0dXJuIHMuc2V0KHQsIDApLCAwOwogICAgICBjb25zdCB1ID0gMSArIGkoaCk7CiAgICAgIHJldHVybiBzLnNldCh0LCB1KSwgdTsKICAgIH07CiAgICBmb3IgKGNvbnN0IHQgb2YgT2JqZWN0LmtleXMoZS5jb250YWluZXJzKSkKICAgICAgaSh0KTsKICAgIHJldHVybiBzOwogIH0KfQpjb25zdCBjdCA9IDMyLCBrdCA9IDI0OwpjbGFzcyBZdCB7CiAgY29uc3RydWN0b3IoZSA9IDEuNTUpIHsKICAgIHRoaXMudGFyZ2V0QXNwZWN0ID0gZTsKICB9CiAgYXJyYW5nZShlLCBzLCBpLCB0KSB7CiAgICBpZiAocy5sZW5ndGggPT09IDApCiAgICAgIHJldHVybiB7IHdpZHRoOiAwLCBoZWlnaHQ6IDAsIGJveGVzOiBbXSB9OwogICAgY29uc3QgaCA9IHMubWFwKChjKSA9PiB7CiAgICAgIGNvbnN0IHIgPSB0KGMpOwogICAgICByZXR1cm4geyBpZDogYywgd2lkdGg6IHIud2lkdGgsIGhlaWdodDogci5oZWlnaHQgfTsKICAgIH0pLCB1ID0gdGhpcy5maW5kQmVzdFRpZ2h0UGFja2luZyhoLCB0aGlzLnRhcmdldEFzcGVjdCk7CiAgICByZXR1cm4geyB3aWR0aDogdS53aWR0aCwgaGVpZ2h0OiB1LmhlaWdodCwgYm94ZXM6IHUuYm94ZXMgfTsKICB9CiAgZmluZEJlc3RUaWdodFBhY2tpbmcoZSwgcykgewogICAgaWYgKGUubGVuZ3RoID09PSAxKQogICAgICByZXR1cm4gewogICAgICAgIHdpZHRoOiBlWzBdLndpZHRoLAogICAgICAgIGhlaWdodDogZVswXS5oZWlnaHQsCiAgICAgICAgYm94ZXM6IFt7IGlkOiBlWzBdLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogMCwgd2lkdGg6IGVbMF0ud2lkdGgsIGhlaWdodDogZVswXS5oZWlnaHQgfV0sCiAgICAgICAgc2NvcmU6IDAKICAgICAgfTsKICAgIGNvbnN0IGkgPSBlLnJlZHVjZSgoZiwgZykgPT4gZiArIGcud2lkdGggKiBnLmhlaWdodCwgMCksIHQgPSBNYXRoLm1heCguLi5lLm1hcCgoZikgPT4gZi53aWR0aCkpLCBoID0gWy4uLmVdLnNvcnQoKGYsIGcpID0+IGcud2lkdGggLSBmLndpZHRoKSwgdSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIGMgPSBlLnJlZHVjZSgoZiwgZykgPT4gZiArIGcud2lkdGgsIDApICsgKGUubGVuZ3RoIC0gMSkgKiBjdDsKICAgIHUuYWRkKGMpLCB1LmFkZCh0KTsKICAgIGNvbnN0IHIgPSBNYXRoLm1heCh0LCBNYXRoLnNxcnQoaSAqIHMpKTsKICAgIHUuYWRkKHIpLCB1LmFkZChyICogMC44NSksIHUuYWRkKHIgKiAxLjE1KTsKICAgIGNvbnN0IG4gPSBNYXRoLm1pbihlLmxlbmd0aCwgNik7CiAgICBmb3IgKGxldCBmID0gMjsgZiA8PSBuOyBmKyspIHsKICAgICAgbGV0IGcgPSAwOwogICAgICBmb3IgKGxldCBtID0gMDsgbSA8IGYgJiYgbSA8IGgubGVuZ3RoOyBtKyspCiAgICAgICAgZyArPSBoW21dLndpZHRoOwogICAgICBnICs9IChmIC0gMSkgKiBjdCwgZyA+PSB0ICYmIHUuYWRkKGcpOwogICAgfQogICAgbGV0IGQgPSBudWxsOwogICAgZm9yIChjb25zdCBmIG9mIHUpIHsKICAgICAgY29uc3QgZyA9IHRoaXMuc2ltdWxhdGVTa3lsaW5lUGFja2luZyhlLCBmKSwgbSA9IGcud2lkdGggKiBnLmhlaWdodCwgRCA9IE1hdGgubWF4KDAsIG0gLSBpKSwgRSA9IGcud2lkdGggLyBNYXRoLm1heCgxLCBnLmhlaWdodCksIHYgPSBNYXRoLmFicyhNYXRoLmxvZyhFIC8gcykpLCBvID0gRCAvIGkgKiAyICsgdiAqIDAuMjU7CiAgICAgIGcuc2NvcmUgPSBvLCAoIWQgfHwgbyA8IGQuc2NvcmUpICYmIChkID0gZyk7CiAgICB9CiAgICByZXR1cm4gZDsKICB9CiAgc2ltdWxhdGVTa3lsaW5lUGFja2luZyhlLCBzKSB7CiAgICBjb25zdCBpID0gWy4uLmVdLnNvcnQoKHIsIG4pID0+IG4uaGVpZ2h0IC0gci5oZWlnaHQpLCB0ID0gW3sgeDogMCwgd2lkdGg6IHMsIHk6IDAgfV0sIGggPSBbXTsKICAgIGZvciAoY29uc3QgciBvZiBpKSB7CiAgICAgIGxldCBuID0gMSAvIDAsIGQgPSAtMTsKICAgICAgZm9yIChsZXQgbyA9IDA7IG8gPCB0Lmxlbmd0aDsgbysrKSB7CiAgICAgICAgaWYgKHRbb10ueCArIHIud2lkdGggPiBzKSBjb250aW51ZTsKICAgICAgICBsZXQgbCA9IDAsIHggPSAwOwogICAgICAgIGZvciAobGV0IHAgPSBvOyBwIDwgdC5sZW5ndGggJiYgeCA8IHIud2lkdGg7IHArKykKICAgICAgICAgIGwgPSBNYXRoLm1heChsLCB0W3BdLnkpLCB4ICs9IHRbcF0ud2lkdGg7CiAgICAgICAgbCA8IG4gJiYgKG4gPSBsLCBkID0gbyk7CiAgICAgIH0KICAgICAgaWYgKGQgPT09IC0xKSB7CiAgICAgICAgY29uc3QgbyA9IE1hdGgubWF4KC4uLnQubWFwKChsKSA9PiBsLnkpKSwgeSA9IG8gPT09IDAgPyAwIDogbyArIGt0OwogICAgICAgIGgucHVzaCh7IGlkOiByLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogeSwgd2lkdGg6IHIud2lkdGgsIGhlaWdodDogci5oZWlnaHQgfSksIHQubGVuZ3RoID0gMCwgdC5wdXNoKHsgeDogMCwgd2lkdGg6IHIud2lkdGggKyBjdCwgeTogeSArIHIuaGVpZ2h0IH0pLCBzID4gci53aWR0aCArIGN0ICYmIHQucHVzaCh7CiAgICAgICAgICB4OiByLndpZHRoICsgY3QsCiAgICAgICAgICB3aWR0aDogcyAtIChyLndpZHRoICsgY3QpLAogICAgICAgICAgeTogMAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGYgPSB0W2RdLngsIGcgPSBuID09PSAwID8gMCA6IG4gKyBrdDsKICAgICAgaC5wdXNoKHsgaWQ6IHIuaWQsIGxvY2FsWDogZiwgbG9jYWxZOiBnLCB3aWR0aDogci53aWR0aCwgaGVpZ2h0OiByLmhlaWdodCB9KTsKICAgICAgY29uc3QgbSA9IHIud2lkdGggKyBjdCwgRCA9IGcgKyByLmhlaWdodCwgRSA9IHsgeDogZiwgd2lkdGg6IG0sIHk6IEQgfSwgdiA9IFtdOwogICAgICBmb3IgKGNvbnN0IG8gb2YgdCkKICAgICAgICBvLnggKyBvLndpZHRoIDw9IGYgfHwgby54ID49IGYgKyBtID8gdi5wdXNoKG8pIDogKG8ueCA8IGYgJiYgdi5wdXNoKHsgeDogby54LCB3aWR0aDogZiAtIG8ueCwgeTogby55IH0pLCBvLnggKyBvLndpZHRoID4gZiArIG0gJiYgdi5wdXNoKHsKICAgICAgICAgIHg6IGYgKyBtLAogICAgICAgICAgd2lkdGg6IG8ueCArIG8ud2lkdGggLSAoZiArIG0pLAogICAgICAgICAgeTogby55CiAgICAgICAgfSkpOwogICAgICB2LnB1c2goRSksIHYuc29ydCgobywgeSkgPT4gby54IC0geS54KSwgdC5sZW5ndGggPSAwLCB0LnB1c2goLi4udik7CiAgICB9CiAgICBjb25zdCB1ID0gTWF0aC5tYXgoLi4uaC5tYXAoKHIpID0+IHIubG9jYWxYICsgci53aWR0aCksIDApLCBjID0gTWF0aC5tYXgoLi4uaC5tYXAoKHIpID0+IHIubG9jYWxZICsgci5oZWlnaHQpLCAwKTsKICAgIHJldHVybiB7IHdpZHRoOiB1LCBoZWlnaHQ6IGMsIGJveGVzOiBoLCBzY29yZTogMCB9OwogIH0KfQpjbGFzcyBNdCB7CiAgc3RhdGljIGRlY291cGxlKGUsIHMpIHsKICAgIGNvbnN0IGkgPSBPYmplY3QudmFsdWVzKGUuZWRnZXMpLmZpbHRlcigKICAgICAgKHQpID0+IHMuaGFzKHQuc291cmNlSWQpICYmIHMuaGFzKHQudGFyZ2V0SWQpCiAgICApOwogICAgcmV0dXJuIE10LmRlY291cGxlU3ViZ3JhcGgoQXJyYXkuZnJvbShzKSwgaSk7CiAgfQogIHN0YXRpYyBkZWNvdXBsZVN1YmdyYXBoKGUsIHMpIHsKICAgIGNvbnN0IGkgPSBuZXcgU2V0KGUpLCB0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbiBvZiBlKQogICAgICB0LnNldChuLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKTsKICAgIGZvciAoY29uc3QgbiBvZiBzKQogICAgICBuLnNvdXJjZUlkICE9PSBuLnRhcmdldElkICYmIGkuaGFzKG4uc291cmNlSWQpICYmIGkuaGFzKG4udGFyZ2V0SWQpICYmIHQuZ2V0KG4uc291cmNlSWQpLmFkZChuLnRhcmdldElkKTsKICAgIGNvbnN0IGggPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHIgPSAobikgPT4gewogICAgICBoLmFkZChuKSwgdS5hZGQobik7CiAgICAgIGNvbnN0IGQgPSBBcnJheS5mcm9tKHQuZ2V0KG4pIHx8IFtdKTsKICAgICAgZm9yIChjb25zdCBmIG9mIGQpCiAgICAgICAgaC5oYXMoZikgPyB1LmhhcyhmKSAmJiAodC5nZXQobikuZGVsZXRlKGYpLCB0LmdldChmKS5hZGQobiksIGMuYWRkKGAke259LT4ke2Z9YCkpIDogcihmKTsKICAgICAgdS5kZWxldGUobik7CiAgICB9OwogICAgZm9yIChjb25zdCBuIG9mIGUpCiAgICAgIGguaGFzKG4pIHx8IHIobik7CiAgICByZXR1cm4gewogICAgICBhZGpMaXN0OiB0LAogICAgICByZXZlcnNlZEVkZ2VzOiBjLAogICAgICBhbGxFbnRpdHlJZHM6IFsuLi5lXQogICAgfTsKICB9Cn0KY2xhc3MgSHQgewogIHN0YXRpYyBhc3NpZ25MYXllcnMoZSwgcywgaSA9ICJhc2FwIikgewogICAgdmFyIHU7CiAgICBjb25zdCB0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGlmIChpID09PSAiYWxhcCIpIHsKICAgICAgY29uc3QgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHIgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IGcgb2YgZSkKICAgICAgICBjLnNldChnLCAwKSwgci5zZXQoZywgW10pOwogICAgICBmb3IgKGNvbnN0IFtnLCBtXSBvZiBzLmVudHJpZXMoKSkgewogICAgICAgIGMuc2V0KGcsIG0uc2l6ZSk7CiAgICAgICAgZm9yIChjb25zdCBEIG9mIG0pCiAgICAgICAgICAodSA9IHIuZ2V0KEQpKSA9PSBudWxsIHx8IHUucHVzaChnKTsKICAgICAgfQogICAgICBjb25zdCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZCA9IGUuZmlsdGVyKChnKSA9PiAoYy5nZXQoZykgfHwgMCkgPT09IDApOwogICAgICBmb3IgKGNvbnN0IGcgb2YgZCkgbi5zZXQoZywgMCk7CiAgICAgIGZvciAoOyBkLmxlbmd0aCA+IDA7ICkgewogICAgICAgIGNvbnN0IGcgPSBkLnNoaWZ0KCksIG0gPSBuLmdldChnKSB8fCAwOwogICAgICAgIGZvciAoY29uc3QgRCBvZiByLmdldChnKSB8fCBbXSkgewogICAgICAgICAgbi5zZXQoRCwgTWF0aC5tYXgobi5nZXQoRCkgfHwgMCwgbSArIDEpKTsKICAgICAgICAgIGNvbnN0IEUgPSAoYy5nZXQoRCkgfHwgMSkgLSAxOwogICAgICAgICAgYy5zZXQoRCwgRSksIEUgPT09IDAgJiYgZC5wdXNoKEQpOwogICAgICAgIH0KICAgICAgfQogICAgICBsZXQgZiA9IDA7CiAgICAgIGZvciAoY29uc3QgZyBvZiBuLnZhbHVlcygpKSBmID0gTWF0aC5tYXgoZiwgZyk7CiAgICAgIGZvciAoY29uc3QgZyBvZiBlKSB7CiAgICAgICAgY29uc3QgbSA9IG4uZ2V0KGcpID8/IGY7CiAgICAgICAgdC5zZXQoZywgZiAtIG0pOwogICAgICB9CiAgICB9IGVsc2UgewogICAgICBjb25zdCBjID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBuIG9mIGUpIGMuc2V0KG4sIDApOwogICAgICBmb3IgKGNvbnN0IG4gb2Ygcy52YWx1ZXMoKSkKICAgICAgICBmb3IgKGNvbnN0IGQgb2YgbikKICAgICAgICAgIGMuc2V0KGQsIChjLmdldChkKSB8fCAwKSArIDEpOwogICAgICBjb25zdCByID0gW107CiAgICAgIGZvciAoY29uc3QgbiBvZiBlKQogICAgICAgIChjLmdldChuKSB8fCAwKSA9PT0gMCAmJiAodC5zZXQobiwgMCksIHIucHVzaChuKSk7CiAgICAgIGZvciAoOyByLmxlbmd0aCA+IDA7ICkgewogICAgICAgIGNvbnN0IG4gPSByLnNoaWZ0KCksIGQgPSB0LmdldChuKSB8fCAwOwogICAgICAgIGZvciAoY29uc3QgZiBvZiBzLmdldChuKSB8fCBbXSkgewogICAgICAgICAgdC5zZXQoZiwgTWF0aC5tYXgodC5nZXQoZikgPz8gMCwgZCArIDEpKTsKICAgICAgICAgIGNvbnN0IGcgPSAoYy5nZXQoZikgfHwgMSkgLSAxOwogICAgICAgICAgYy5zZXQoZiwgZyksIGcgPT09IDAgJiYgci5wdXNoKGYpOwogICAgICAgIH0KICAgICAgfQogICAgICBmb3IgKGNvbnN0IG4gb2YgZSkKICAgICAgICB0LmhhcyhuKSB8fCB0LnNldChuLCAwKTsKICAgIH0KICAgIGNvbnN0IGggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbYywgcl0gb2YgdC5lbnRyaWVzKCkpCiAgICAgIGguaGFzKHIpIHx8IGguc2V0KHIsIFtdKSwgaC5nZXQocikucHVzaChjKTsKICAgIHJldHVybiBoOwogIH0KfQpjb25zdCBYdCA9IDcwLCBRID0gMjgsIHZ0ID0gNDgsIFR0ID0gNjAsIG50ID0gMjIsIHJ0ID0gMTgsIGR0ID0gMzgsIG10ID0gMjEwLCBqdCA9IDM2LCBHdCA9IDI2MCwgV3QgPSAxNjAsICR0ID0gMTgwLCBGdCA9IDU0OwpjbGFzcyBVdCB7CiAgc3RhdGljIGV4ZWN1dGUoZSwgcywgaSA9IHt9KSB7CiAgICBjb25zdCB0ID0ge30sIGggPSB7fSwgdSA9IGkuZGlyZWN0aW9uID8/ICJUQiIsIGMgPSB1ID09PSAiVEIiIHx8IHUgPT09ICJCVCIsIHIgPSBWdChlKSwgbiA9IFtdLCBkID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAoY29uc3QgbyBvZiBPYmplY3Qua2V5cyhlLm5vZGVzKSkKICAgICAgQnQobywgZSkgfHwgKG4ucHVzaChvKSwgZC5hZGQobykpOwogICAgZm9yIChjb25zdCBbbywgeV0gb2YgT2JqZWN0LmVudHJpZXMoZS5jb250YWluZXJzKSkgewogICAgICBpZiAoQnQobywgZSkpIGNvbnRpbnVlOwogICAgICBjb25zdCBsID0gci5nZXQobykgfHwgW107CiAgICAgICh5LmNvbGxhcHNlZCB8fCBsLmxlbmd0aCA9PT0gMCkgJiYgKG4ucHVzaChvKSwgZC5hZGQobykpOwogICAgfQogICAgaWYgKG4ubGVuZ3RoID09PSAwKQogICAgICByZXR1cm4geyBub2RlczogdCwgY29udGFpbmVyczogaCB9OwogICAgY29uc3QgZiA9IChvKSA9PiB7CiAgICAgIHZhciBsLCB4LCBwLCBiOwogICAgICBjb25zdCB5ID0gZS5jb250YWluZXJzW29dOwogICAgICByZXR1cm4geSA/IHkuY29sbGFwc2VkID8geyB3aWR0aDogbXQsIGhlaWdodDoganQgfSA6IHsKICAgICAgICB3aWR0aDogKChsID0gcy5nZXQobykpID09IG51bGwgPyB2b2lkIDAgOiBsLndpZHRoKSB8fCBHdCwKICAgICAgICBoZWlnaHQ6ICgoeCA9IHMuZ2V0KG8pKSA9PSBudWxsID8gdm9pZCAwIDogeC5oZWlnaHQpIHx8IFd0CiAgICAgIH0gOiB7CiAgICAgICAgd2lkdGg6ICgocCA9IHMuZ2V0KG8pKSA9PSBudWxsID8gdm9pZCAwIDogcC53aWR0aCkgfHwgJHQsCiAgICAgICAgaGVpZ2h0OiAoKGIgPSBzLmdldChvKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGIuaGVpZ2h0KSB8fCBGdAogICAgICB9OwogICAgfSwgZyA9IFtdLCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAoY29uc3QgbyBvZiBPYmplY3QudmFsdWVzKGUuZWRnZXMpKSB7CiAgICAgIGNvbnN0IHkgPSBPdChvLnNvdXJjZUlkLCBkLCByLCBlKSwgbCA9IE90KG8udGFyZ2V0SWQsIGQsIHIsIGUpOwogICAgICBpZiAoeSAmJiBsICYmIHkgIT09IGwpIHsKICAgICAgICBjb25zdCB4ID0gYCR7eX0tPiR7bH1gOwogICAgICAgIG0uaGFzKHgpIHx8IChtLmFkZCh4KSwgZy5wdXNoKHsgc291cmNlSWQ6IHksIHRhcmdldElkOiBsIH0pKTsKICAgICAgfQogICAgfQogICAgY29uc3QgRCA9IEt0KG4sIGcsIGUpOwogICAgbGV0IEUgPSBUdCwgdiA9IFR0OwogICAgZm9yIChjb25zdCBvIG9mIEQpIHsKICAgICAgY29uc3QgeSA9IG5ldyBTZXQobyksIGwgPSBnLmZpbHRlcigKICAgICAgICAocCkgPT4geS5oYXMocC5zb3VyY2VJZCkgJiYgeS5oYXMocC50YXJnZXRJZCkKICAgICAgKSwgeCA9IHF0KAogICAgICAgIG8sCiAgICAgICAgbCwKICAgICAgICBlLAogICAgICAgIHIsCiAgICAgICAgZiwKICAgICAgICBpCiAgICAgICk7CiAgICAgIGZvciAoY29uc3QgcCBvZiB4Lm5vZGVCb3hlcykKICAgICAgICB0W3AuaWRdID0gewogICAgICAgICAgaWQ6IHAuaWQsCiAgICAgICAgICB4OiBFICsgcC5sb2NhbFgsCiAgICAgICAgICB5OiB2ICsgcC5sb2NhbFksCiAgICAgICAgICB3aWR0aDogcC53aWR0aCwKICAgICAgICAgIGhlaWdodDogcC5oZWlnaHQKICAgICAgICB9OwogICAgICBmb3IgKGNvbnN0IHAgb2YgeC5jb250YWluZXJCb3hlcykKICAgICAgICBoW3AuaWRdID0gewogICAgICAgICAgaWQ6IHAuaWQsCiAgICAgICAgICB4OiBFICsgcC5sb2NhbFgsCiAgICAgICAgICB5OiB2ICsgcC5sb2NhbFksCiAgICAgICAgICB3aWR0aDogcC53aWR0aCwKICAgICAgICAgIGhlaWdodDogcC5oZWlnaHQKICAgICAgICB9OwogICAgICBjID8gRSArPSB4LndpZHRoICsgdnQgOiB2ICs9IHguaGVpZ2h0ICsgdnQ7CiAgICB9CiAgICByZXR1cm4gSXQuYXNzaWduRHluYW1pY1BvcnRTaWRlcyhlLCB0LCBoKSwgeyBub2RlczogdCwgY29udGFpbmVyczogaCB9OwogIH0KfQpmdW5jdGlvbiBxdChTLCBlLCBzLCBpLCB0LCBoKSB7CiAgY29uc3QgdSA9IGguZGlyZWN0aW9uID8/ICJUQiIsIGMgPSB1ID09PSAiVEIiIHx8IHUgPT09ICJCVCIsIHIgPSB1ID09PSAiQlQiIHx8IHUgPT09ICJSTCIsIHsgYWRqTGlzdDogbiB9ID0gTXQuZGVjb3VwbGVTdWJncmFwaChTLCBlKSwgZCA9IEh0LmFzc2lnbkxheWVycygKICAgIFMsCiAgICBuLAogICAgciA/ICJhbGFwIiA6ICJhc2FwIgogICksIGYgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAoY29uc3QgW2EsIHddIG9mIGQuZW50cmllcygpKQogICAgZm9yIChjb25zdCBNIG9mIHcpIGYuc2V0KE0sIGEpOwogIGNvbnN0IGcgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgRCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIEUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCB2ID0gKGEpID0+IHsKICAgIEQuaGFzKGEpIHx8IEQuc2V0KGEsIC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCkpLCBFLmhhcyhhKSB8fCBFLnNldChhLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKTsKICB9OwogIGZvciAoY29uc3QgYSBvZiBTKSB2KGEpOwogIGxldCBvID0gMDsKICBmb3IgKGNvbnN0IFthLCB3XSBvZiBuLmVudHJpZXMoKSkgewogICAgY29uc3QgTSA9IGYuZ2V0KGEpOwogICAgZm9yIChjb25zdCBJIG9mIHcpIHsKICAgICAgY29uc3QgQSA9IGYuZ2V0KEkpOwogICAgICBpZiAoQSAtIE0gPD0gMSkKICAgICAgICBELmdldChhKS5hZGQoSSksIEUuZ2V0KEkpLmFkZChhKTsKICAgICAgZWxzZSB7CiAgICAgICAgY29uc3QgUiA9IEp0KGEsIEksIHMsIG0pLCBYID0gUi5sZW5ndGggPiAwID8gUltSLmxlbmd0aCAtIDFdIDogbnVsbDsKICAgICAgICBsZXQgTCA9IGE7CiAgICAgICAgY29uc3QgVCA9IG8rKzsKICAgICAgICBmb3IgKGxldCBrID0gTSArIDE7IGsgPCBBOyBrKyspIHsKICAgICAgICAgIGNvbnN0IE8gPSBgX19kdW1teV8ke1R9XyR7a31gOwogICAgICAgICAgZy5hZGQoTyksIG0uc2V0KE8sIFgpLCB2KE8pLCBkLmhhcyhrKSB8fCBkLnNldChrLCBbXSksIGQuZ2V0KGspLnB1c2goTyksIGYuc2V0KE8sIGspLCBELmdldChMKS5hZGQoTyksIEUuZ2V0KE8pLmFkZChMKSwgTCA9IE87CiAgICAgICAgfQogICAgICAgIEQuZ2V0KEwpLmFkZChJKSwgRS5nZXQoSSkuYWRkKEwpOwogICAgICB9CiAgICB9CiAgfQogIGNvbnN0IHkgPSBBcnJheS5mcm9tKGQua2V5cygpKS5zb3J0KChhLCB3KSA9PiBhIC0gdyksIGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAoY29uc3QgYSBvZiB5KSB7CiAgICBjb25zdCB3ID0gZC5nZXQoYSkgfHwgW10sIE0gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgdy5mb3JFYWNoKChJLCBBKSA9PiBNLnNldChJLCBBKSksIGwuc2V0KAogICAgICBhLAogICAgICB4dCh3LCBNLCBzLCBtKQogICAgKTsKICB9CiAgZm9yIChsZXQgYSA9IDA7IGEgPCA0OyBhKyspIHsKICAgIGZvciAobGV0IHcgPSAxOyB3IDwgeS5sZW5ndGg7IHcrKykgewogICAgICBjb25zdCBNID0geVt3IC0gMV0sIEkgPSB5W3ddLCBBID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgbC5nZXQoTSkuZm9yRWFjaCgoTCwgVCkgPT4gQS5zZXQoTCwgVCkpOwogICAgICBjb25zdCBSID0gbC5nZXQoSSksIFggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBSLmZvckVhY2goKEwsIFQpID0+IHsKICAgICAgICBjb25zdCBrID0gQXJyYXkuZnJvbShFLmdldChMKSB8fCBbXSkuZmlsdGVyKChPKSA9PiBBLmhhcyhPKSk7CiAgICAgICAgWC5zZXQoCiAgICAgICAgICBMLAogICAgICAgICAgay5sZW5ndGggPT09IDAgPyBUIDogay5yZWR1Y2UoKE8sIF8pID0+IE8gKyBBLmdldChfKSwgMCkgLyBrLmxlbmd0aAogICAgICAgICk7CiAgICAgIH0pLCBsLnNldCgKICAgICAgICBJLAogICAgICAgIHh0KFIsIFgsIHMsIG0pCiAgICAgICk7CiAgICB9CiAgICBmb3IgKGxldCB3ID0geS5sZW5ndGggLSAyOyB3ID49IDA7IHctLSkgewogICAgICBjb25zdCBNID0geVt3ICsgMV0sIEkgPSB5W3ddLCBBID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgbC5nZXQoTSkuZm9yRWFjaCgoTCwgVCkgPT4gQS5zZXQoTCwgVCkpOwogICAgICBjb25zdCBSID0gbC5nZXQoSSksIFggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBSLmZvckVhY2goKEwsIFQpID0+IHsKICAgICAgICBjb25zdCBrID0gQXJyYXkuZnJvbShELmdldChMKSB8fCBbXSkuZmlsdGVyKChPKSA9PiBBLmhhcyhPKSk7CiAgICAgICAgWC5zZXQoCiAgICAgICAgICBMLAogICAgICAgICAgay5sZW5ndGggPT09IDAgPyBUIDogay5yZWR1Y2UoKE8sIF8pID0+IE8gKyBBLmdldChfKSwgMCkgLyBrLmxlbmd0aAogICAgICAgICk7CiAgICAgIH0pLCBsLnNldCgKICAgICAgICBJLAogICAgICAgIHh0KFIsIFgsIHMsIG0pCiAgICAgICk7CiAgICB9CiAgfQogIGNvbnN0IHggPSB5Lm1hcCgoYSkgPT4gbC5nZXQoYSkpLCBwID0gTWF0aC5tYXgoMCwgKGguY2hhbm5lbFNwYWNpbmcgPz8gUSkgLSBRKSwgYiA9IChhKSA9PiB7CiAgICBpZiAoZy5oYXMoYSkpIHJldHVybiBwOwogICAgY29uc3QgdyA9IHQoYSk7CiAgICByZXR1cm4gYyA/IHcud2lkdGggOiB3LmhlaWdodDsKICB9LCBqID0gYyA/IG50IDogZHQgKyBydCwgQiA9IChhLCB3KSA9PiB7CiAgICBjb25zdCBNID0gWihhLCBzLCBtKSwgSSA9IFoodywgcywgbSk7CiAgICBsZXQgQSA9IDA7CiAgICBmb3IgKDsgQSA8IE0ubGVuZ3RoICYmIEEgPCBJLmxlbmd0aCAmJiBNW0FdID09PSBJW0FdOyApCiAgICAgIEErKzsKICAgIGNvbnN0IFIgPSBNLmxlbmd0aCAtIEEgKyAoSS5sZW5ndGggLSBBKTsKICAgIHJldHVybiBRICsgUiAqIGo7CiAgfSwgWSA9IEl0LmFzc2lnbkJyYW5kZXNLb3BmKHsKICAgIGxheWVyczogeCwKICAgIGFkakxpc3Q6IEQsCiAgICBpbkFkakxpc3Q6IEUsCiAgICBkdW1teUlkczogZywKICAgIGdldEJyZWFkdGg6IGIsCiAgICBzZWNvbmRhcnlHYXA6IFEsCiAgICBnZXRHYXA6IEIKICB9KSwgJCA9IChyID8gWy4uLnldLnJldmVyc2UoKSA6IHkpLmZpbHRlcigKICAgIChhKSA9PiAobC5nZXQoYSkgfHwgW10pLnNvbWUoKHcpID0+ICFnLmhhcyh3KSkKICApLCBHID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgcSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChsZXQgYSA9IDA7IGEgPCAkLmxlbmd0aDsgYSsrKSB7CiAgICBjb25zdCB3ID0gJFthXTsKICAgIGZvciAoY29uc3QgTSBvZiBsLmdldCh3KSB8fCBbXSkKICAgICAgaWYgKCFnLmhhcyhNKSkKICAgICAgICBmb3IgKGNvbnN0IEkgb2YgWihNLCBzLCBtKSkgewogICAgICAgICAgY29uc3QgQSA9IEcuZ2V0KEkpOwogICAgICAgICAgQSA/IChBLm1pblBJZHggPSBNYXRoLm1pbihBLm1pblBJZHgsIGEpLCBBLm1heFBJZHggPSBNYXRoLm1heChBLm1heFBJZHgsIGEpKSA6IEcuc2V0KEksIHsgbWluUElkeDogYSwgbWF4UElkeDogYSB9KSwgcS5oYXMoSSkgfHwgcS5zZXQoSSwgW10pLCBxLmdldChJKS5wdXNoKE0pOwogICAgICAgIH0KICB9CiAgY29uc3QgRiA9ICQubWFwKAogICAgKGEpID0+IChsLmdldChhKSB8fCBbXSkuZmlsdGVyKCh3KSA9PiAhZy5oYXModykpCiAgKSwgSiA9IHp0KHMpLCBpdCA9IEFycmF5LmZyb20oRy5rZXlzKCkpLnNvcnQoCiAgICAoYSwgdykgPT4gKEouZ2V0KHcpIHx8IDApIC0gKEouZ2V0KGEpIHx8IDApCiAgKSwgZnQgPSBjID8gbnQgOiBkdCArIHJ0LCBodCA9IGMgPyBudCA6IHJ0LCBndCA9IGMgPyBtdCA6IDAsIHR0ID0gKGEpID0+IHsKICAgIGxldCB3ID0gMSAvIDAsIE0gPSAtMSAvIDA7CiAgICBmb3IgKGNvbnN0IFIgb2YgaS5nZXQoYSkgfHwgW10pCiAgICAgIGlmIChHLmhhcyhSKSkgewogICAgICAgIGNvbnN0IFggPSB0dChSKTsKICAgICAgICB3ID0gTWF0aC5taW4odywgWC5sZWZ0KSwgTSA9IE1hdGgubWF4KE0sIFgucmlnaHQpOwogICAgICB9IGVsc2UgaWYgKFkuaGFzKFIpKSB7CiAgICAgICAgY29uc3QgWCA9IFkuZ2V0KFIpOwogICAgICAgIHcgPSBNYXRoLm1pbih3LCBYKSwgTSA9IE1hdGgubWF4KE0sIFggKyBiKFIpKTsKICAgICAgfQogICAgY29uc3QgSSA9IHcgLSBmdCwgQSA9IE1hdGgubWF4KE0gKyBodCwgSSArIGd0KTsKICAgIHJldHVybiB7IGxlZnQ6IEksIHJpZ2h0OiBBIH07CiAgfSwgbHQgPSAoYSwgdykgPT4gewogICAgY29uc3QgTSA9IFooYSwgcywgbSk7CiAgICBsZXQgSSA9IDA7CiAgICBmb3IgKDsgSSA8IE0ubGVuZ3RoICYmIEkgPCB3Lmxlbmd0aCAmJiBNW0ldID09PSB3W0ldOyApCiAgICAgIEkrKzsKICAgIHJldHVybiBJIDwgTS5sZW5ndGggPyBNW0ldIDogbnVsbDsKICB9LCBQID0gKGEsIHcpID0+IHsKICAgIGNvbnN0IE0gPSBsdChhLCB3KTsKICAgIGlmIChNICYmIEcuaGFzKE0pKQogICAgICByZXR1cm4gdHQoTSk7CiAgICBjb25zdCBJID0gWS5nZXQoYSkgPz8gMDsKICAgIHJldHVybiB7IGxlZnQ6IEksIHJpZ2h0OiBJICsgYihhKSB9OwogIH0sIEMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAobGV0IGEgPSAwOyBhIDwgMzsgYSsrKQogICAgZm9yIChjb25zdCB3IG9mIGl0KSB7CiAgICAgIGNvbnN0IE0gPSBHLmdldCh3KSwgSSA9IHEuZ2V0KHcpLCBBID0gbmV3IFNldChJKSwgUiA9IFsuLi5aKHcsIHMsIEMpLCB3XTsKICAgICAgbGV0IFggPSAwLCBMID0gdHQodyk7CiAgICAgIGZvciAobGV0IFQgPSBNLm1pblBJZHg7IFQgPD0gTS5tYXhQSWR4OyBUKyspIHsKICAgICAgICBjb25zdCBrID0gRltUXSwgTyA9IGsuZmluZEluZGV4KChfKSA9PiBBLmhhcyhfKSk7CiAgICAgICAgaWYgKCEoTyA8PSAwKSkKICAgICAgICAgIGZvciAobGV0IF8gPSAwOyBfIDwgTzsgXysrKSB7CiAgICAgICAgICAgIGNvbnN0IFYgPSBrW19dLCBXID0gUChWLCBSKTsKICAgICAgICAgICAgWCA9IE1hdGgubWF4KFgsIFcucmlnaHQgKyBRIC0gTC5sZWZ0KTsKICAgICAgICAgIH0KICAgICAgfQogICAgICBpZiAoWCA+IDApIHsKICAgICAgICBmb3IgKGNvbnN0IFQgb2YgSSkKICAgICAgICAgIFkuc2V0KFQsIChZLmdldChUKSA/PyAwKSArIFgpOwogICAgICAgIEwgPSB0dCh3KTsKICAgICAgfQogICAgICBmb3IgKGxldCBUID0gTS5taW5QSWR4OyBUIDw9IE0ubWF4UElkeDsgVCsrKSB7CiAgICAgICAgY29uc3QgayA9IEZbVF07CiAgICAgICAgbGV0IE8gPSAtMTsKICAgICAgICBmb3IgKGxldCBWID0gay5sZW5ndGggLSAxOyBWID49IDA7IFYtLSkKICAgICAgICAgIGlmIChBLmhhcyhrW1ZdKSkgewogICAgICAgICAgICBPID0gVjsKICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICB9CiAgICAgICAgaWYgKE8gPT09IC0xIHx8IE8gPT09IGsubGVuZ3RoIC0gMSkgY29udGludWU7CiAgICAgICAgbGV0IF8gPSBMLnJpZ2h0ICsgUTsKICAgICAgICBmb3IgKGxldCBWID0gTyArIDE7IFYgPCBrLmxlbmd0aDsgVisrKSB7CiAgICAgICAgICBjb25zdCBXID0ga1tWXSwgdXQgPSBsdChXLCBSKTsKICAgICAgICAgIGlmICh1dCAmJiBHLmhhcyh1dCkpIHsKICAgICAgICAgICAgY29uc3Qgc3QgPSB0dCh1dCk7CiAgICAgICAgICAgIGlmIChzdC5sZWZ0IDwgXykgewogICAgICAgICAgICAgIGNvbnN0IFB0ID0gXyAtIHN0LmxlZnQ7CiAgICAgICAgICAgICAgZm9yIChjb25zdCBTdCBvZiBxLmdldCh1dCkgfHwgW10pCiAgICAgICAgICAgICAgICBZLnNldChTdCwgKFkuZ2V0KFN0KSA/PyAwKSArIFB0KTsKICAgICAgICAgICAgICBfID0gc3QucmlnaHQgKyBQdCArIFE7CiAgICAgICAgICAgIH0gZWxzZQogICAgICAgICAgICAgIF8gPSBNYXRoLm1heChfLCBzdC5yaWdodCArIFEpOwogICAgICAgICAgfSBlbHNlIHsKICAgICAgICAgICAgY29uc3Qgc3QgPSBZLmdldChXKSA/PyAwOwogICAgICAgICAgICBzdCA8IF8gPyAoWS5zZXQoVywgXyksIF8gKz0gYihXKSArIFEpIDogXyA9IHN0ICsgYihXKSArIFE7CiAgICAgICAgICB9CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgY29uc3QgSCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIE4gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGxldCBLID0gMDsKICBmb3IgKGxldCBhID0gMDsgYSA8ICQubGVuZ3RoOyBhKyspIHsKICAgIGNvbnN0IHcgPSBGW2FdOwogICAgbGV0IE0gPSAwLCBJID0gMCwgQSA9ICExOwogICAgZm9yIChjb25zdCBUIG9mIHcpIHsKICAgICAgY29uc3QgayA9IFooVCwgcywgbSk7CiAgICAgIGxldCBPID0gMCwgXyA9IDA7CiAgICAgIGZvciAoY29uc3QgViBvZiBrKSB7CiAgICAgICAgY29uc3QgVyA9IEcuZ2V0KFYpOwogICAgICAgIChXID09IG51bGwgPyB2b2lkIDAgOiBXLm1pblBJZHgpID09PSBhICYmIE8rKywgKFcgPT0gbnVsbCA/IHZvaWQgMCA6IFcubWF4UElkeCkgPT09IGEgJiYgXysrLCAhYyAmJiAoVyA9PSBudWxsID8gdm9pZCAwIDogVy5taW5QSWR4KSA9PT0gYSAmJiAoVyA9PSBudWxsID8gdm9pZCAwIDogVy5tYXhQSWR4KSA9PT0gYSAmJiAoQSA9ICEwKTsKICAgICAgfQogICAgICBNID0gTWF0aC5tYXgoTSwgTyksIEkgPSBNYXRoLm1heChJLCBfKTsKICAgIH0KICAgIGNvbnN0IFIgPSBjID8gTSAqIChkdCArIHJ0KSA6IE0gKiBudCwgWCA9IGMgPyBJICogcnQgOiBJICogbnQ7CiAgICBLICs9IFI7CiAgICBsZXQgTCA9IEEgPyBNYXRoLm1heCgwLCBtdCAtIG50ICogMikgOiAwOwogICAgZm9yIChjb25zdCBUIG9mIHcpIHsKICAgICAgY29uc3QgayA9IHQoVCksIE8gPSBjID8gay5oZWlnaHQgOiBrLndpZHRoLCBfID0gWS5nZXQoVCkgPz8gMCwgViA9IHsKICAgICAgICBpZDogVCwKICAgICAgICBsb2NhbFg6IGMgPyBfIDogSywKICAgICAgICBsb2NhbFk6IGMgPyBLIDogXywKICAgICAgICB3aWR0aDogay53aWR0aCwKICAgICAgICBoZWlnaHQ6IGsuaGVpZ2h0CiAgICAgIH07CiAgICAgIHMuY29udGFpbmVyc1tUXSA/IE4uc2V0KFQsIFYpIDogSC5zZXQoVCwgViksIEwgPSBNYXRoLm1heChMLCBPKTsKICAgIH0KICAgIEsgKz0gTCArIFggKyBYdDsKICB9CiAgZm9yIChjb25zdCBhIG9mIGl0KSB7CiAgICBjb25zdCB3ID0gaS5nZXQoYSkgfHwgW107CiAgICBpZiAody5sZW5ndGggPT09IDApIGNvbnRpbnVlOwogICAgbGV0IE0gPSAxIC8gMCwgSSA9IDEgLyAwLCBBID0gLTEgLyAwLCBSID0gLTEgLyAwOwogICAgZm9yIChjb25zdCBYIG9mIHcpIHsKICAgICAgY29uc3QgTCA9IEguZ2V0KFgpIHx8IE4uZ2V0KFgpOwogICAgICBMICYmIChNID0gTWF0aC5taW4oTSwgTC5sb2NhbFgpLCBJID0gTWF0aC5taW4oSSwgTC5sb2NhbFkpLCBBID0gTWF0aC5tYXgoQSwgTC5sb2NhbFggKyBMLndpZHRoKSwgUiA9IE1hdGgubWF4KFIsIEwubG9jYWxZICsgTC5oZWlnaHQpKTsKICAgIH0KICAgIE51bWJlci5pc0Zpbml0ZShNKSAmJiBOLnNldChhLCB7CiAgICAgIGlkOiBhLAogICAgICBsb2NhbFg6IE0gLSBudCwKICAgICAgbG9jYWxZOiBJIC0gZHQgLSBydCwKICAgICAgd2lkdGg6IE1hdGgubWF4KEEgLSBNICsgbnQgKiAyLCBtdCksCiAgICAgIGhlaWdodDogUiAtIEkgKyBkdCArIHJ0ICogMgogICAgfSk7CiAgfQogIGNvbnN0IHogPSBbLi4uSC52YWx1ZXMoKSwgLi4uTi52YWx1ZXMoKV0sIGV0ID0gTWF0aC5taW4oLi4uei5tYXAoKGEpID0+IGEubG9jYWxYKSwgMCksIGF0ID0gTWF0aC5taW4oLi4uei5tYXAoKGEpID0+IGEubG9jYWxZKSwgMCk7CiAgZm9yIChjb25zdCBhIG9mIHopCiAgICBhLmxvY2FsWCAtPSBldCwgYS5sb2NhbFkgLT0gYXQ7CiAgY29uc3Qgd3QgPSBNYXRoLm1heCguLi56Lm1hcCgoYSkgPT4gYS5sb2NhbFggKyBhLndpZHRoKSwgMCksIG90ID0gTWF0aC5tYXgoLi4uei5tYXAoKGEpID0+IGEubG9jYWxZICsgYS5oZWlnaHQpLCAwKTsKICByZXR1cm4gewogICAgd2lkdGg6IHd0LAogICAgaGVpZ2h0OiBvdCwKICAgIG5vZGVCb3hlczogQXJyYXkuZnJvbShILnZhbHVlcygpKSwKICAgIGNvbnRhaW5lckJveGVzOiBBcnJheS5mcm9tKE4udmFsdWVzKCkpCiAgfTsKfQpmdW5jdGlvbiB4dChTLCBlLCBzLCBpKSB7CiAgY29uc3QgdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGggPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCB1ID0gKHIpID0+IHsKICAgIHZhciBkOwogICAgaWYgKGguaGFzKHIpKSByZXR1cm47CiAgICBoLmFkZChyKTsKICAgIGNvbnN0IG4gPSAoKGQgPSBzLmNvbnRhaW5lcnNbcl0pID09IG51bGwgPyB2b2lkIDAgOiBkLnBhcmVudElkKSA/PyBudWxsOwogICAgdC5oYXMobikgfHwgdC5zZXQobiwgW10pLCB0LmdldChuKS5wdXNoKHsga2V5OiByLCBzY29yZTogMCB9KTsKICB9OwogIGZvciAoY29uc3QgciBvZiBTKSB7CiAgICBjb25zdCBuID0gWihyLCBzLCBpKTsKICAgIGZvciAoY29uc3QgZiBvZiBuKSB1KGYpOwogICAgY29uc3QgZCA9IG4ubGVuZ3RoID4gMCA/IG5bbi5sZW5ndGggLSAxXSA6IG51bGw7CiAgICB0LmhhcyhkKSB8fCB0LnNldChkLCBbXSksIHQuZ2V0KGQpLnB1c2goewogICAgICBrZXk6IHIsCiAgICAgIGxlYWZJZDogciwKICAgICAgc2NvcmU6IGUuZ2V0KHIpID8/IDAKICAgIH0pOwogIH0KICBjb25zdCBjID0gKHIpID0+IHsKICAgIGNvbnN0IGQgPSAodC5nZXQocikgfHwgW10pLm1hcCgobSkgPT4gbS5sZWFmSWQgPyB7IGlkczogW20ubGVhZklkXSwgYXZnU2NvcmU6IG0uc2NvcmUgfSA6IGMobS5rZXkpKTsKICAgIGQuc29ydCgobSwgRCkgPT4gbS5hdmdTY29yZSAtIEQuYXZnU2NvcmUpOwogICAgY29uc3QgZiA9IGQuZmxhdE1hcCgobSkgPT4gbS5pZHMpLCBnID0gZC5sZW5ndGggPiAwID8gZC5yZWR1Y2UoKG0sIEQpID0+IG0gKyBELmF2Z1Njb3JlLCAwKSAvIGQubGVuZ3RoIDogMDsKICAgIHJldHVybiB7IGlkczogZiwgYXZnU2NvcmU6IGcgfTsKICB9OwogIHJldHVybiBjKG51bGwpLmlkczsKfQpmdW5jdGlvbiBLdChTLCBlLCBzKSB7CiAgY29uc3QgaSA9IG5ldyBTZXQoUyksIHQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAoY29uc3QgbiBvZiBTKSB0LnNldChuLCBbXSk7CiAgZm9yIChjb25zdCBuIG9mIGUpCiAgICAhaS5oYXMobi5zb3VyY2VJZCkgfHwgIWkuaGFzKG4udGFyZ2V0SWQpIHx8ICh0LmdldChuLnNvdXJjZUlkKS5wdXNoKG4udGFyZ2V0SWQpLCB0LmdldChuLnRhcmdldElkKS5wdXNoKG4uc291cmNlSWQpKTsKICBjb25zdCBoID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgdSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChjb25zdCBuIG9mIFMpIHsKICAgIGNvbnN0IGQgPSBaKG4sIHMsIGgpOwogICAgaWYgKGQubGVuZ3RoID4gMCkgewogICAgICBjb25zdCBmID0gZFswXTsKICAgICAgdS5oYXMoZikgfHwgdS5zZXQoZiwgW10pLCB1LmdldChmKS5wdXNoKG4pOwogICAgfQogIH0KICBmb3IgKGNvbnN0IG4gb2YgdS52YWx1ZXMoKSkKICAgIGZvciAobGV0IGQgPSAxOyBkIDwgbi5sZW5ndGg7IGQrKykKICAgICAgdC5nZXQoblswXSkucHVzaChuW2RdKSwgdC5nZXQobltkXSkucHVzaChuWzBdKTsKICBjb25zdCBjID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgciA9IFtdOwogIGZvciAoY29uc3QgbiBvZiBTKSB7CiAgICBpZiAoYy5oYXMobikpIGNvbnRpbnVlOwogICAgY29uc3QgZCA9IFtdLCBmID0gW25dOwogICAgZm9yIChjLmFkZChuKTsgZi5sZW5ndGggPiAwOyApIHsKICAgICAgY29uc3QgZyA9IGYuc2hpZnQoKTsKICAgICAgZC5wdXNoKGcpOwogICAgICBmb3IgKGNvbnN0IG0gb2YgdC5nZXQoZykgfHwgW10pCiAgICAgICAgYy5oYXMobSkgfHwgKGMuYWRkKG0pLCBmLnB1c2gobSkpOwogICAgfQogICAgci5wdXNoKGQpOwogIH0KICByZXR1cm4gcjsKfQpmdW5jdGlvbiBPdChTLCBlLCBzLCBpKSB7CiAgdmFyIGgsIHU7CiAgbGV0IHQgPSBTOwogIGZvciAoOyB0OyApIHsKICAgIGlmIChlLmhhcyh0KSkgcmV0dXJuIHQ7CiAgICB0ID0gKChoID0gaS5ub2Rlc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IGgucGFyZW50SWQpID8/ICgodSA9IGkuY29udGFpbmVyc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IG51bGw7CiAgfQogIGlmIChpLmNvbnRhaW5lcnNbU10pIHsKICAgIGNvbnN0IGMgPSBbLi4ucy5nZXQoUykgfHwgW11dOwogICAgZm9yICg7IGMubGVuZ3RoID4gMDsgKSB7CiAgICAgIGNvbnN0IHIgPSBjLnNoaWZ0KCk7CiAgICAgIGlmIChlLmhhcyhyKSkgcmV0dXJuIHI7CiAgICAgIGNvbnN0IG4gPSBzLmdldChyKTsKICAgICAgbiAmJiBjLnB1c2goLi4ubik7CiAgICB9CiAgfQogIHJldHVybiBudWxsOwp9CmZ1bmN0aW9uIEJ0KFMsIGUpIHsKICB2YXIgaSwgdCwgaCwgdTsKICBsZXQgcyA9ICgoaSA9IGUubm9kZXNbU10pID09IG51bGwgPyB2b2lkIDAgOiBpLnBhcmVudElkKSA/PyAoKHQgPSBlLmNvbnRhaW5lcnNbU10pID09IG51bGwgPyB2b2lkIDAgOiB0LnBhcmVudElkKSA/PyBudWxsOwogIGZvciAoOyBzOyApIHsKICAgIGlmICgoaCA9IGUuY29udGFpbmVyc1tzXSkgIT0gbnVsbCAmJiBoLmNvbGxhcHNlZCkgcmV0dXJuICEwOwogICAgcyA9ICgodSA9IGUuY29udGFpbmVyc1tzXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IG51bGw7CiAgfQogIHJldHVybiAhMTsKfQpmdW5jdGlvbiBWdChTKSB7CiAgY29uc3QgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHMgPSAoaSwgdCkgPT4gewogICAgZS5oYXMoaSkgfHwgZS5zZXQoaSwgW10pLCBlLmdldChpKS5wdXNoKHQpOwogIH07CiAgZm9yIChjb25zdCBbaSwgdF0gb2YgT2JqZWN0LmVudHJpZXMoUy5ub2RlcykpIHModC5wYXJlbnRJZCA/PyBudWxsLCBpKTsKICBmb3IgKGNvbnN0IFtpLCB0XSBvZiBPYmplY3QuZW50cmllcyhTLmNvbnRhaW5lcnMpKSBzKHQucGFyZW50SWQgPz8gbnVsbCwgaSk7CiAgcmV0dXJuIGU7Cn0KZnVuY3Rpb24genQoUykgewogIGNvbnN0IGUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBzID0gKGkpID0+IHsKICAgIHZhciB1OwogICAgaWYgKGUuaGFzKGkpKSByZXR1cm4gZS5nZXQoaSk7CiAgICBjb25zdCB0ID0gKHUgPSBTLmNvbnRhaW5lcnNbaV0pID09IG51bGwgPyB2b2lkIDAgOiB1LnBhcmVudElkOwogICAgaWYgKCF0IHx8ICFTLmNvbnRhaW5lcnNbdF0pCiAgICAgIHJldHVybiBlLnNldChpLCAwKSwgMDsKICAgIGNvbnN0IGggPSAxICsgcyh0KTsKICAgIHJldHVybiBlLnNldChpLCBoKSwgaDsKICB9OwogIGZvciAoY29uc3QgaSBvZiBPYmplY3Qua2V5cyhTLmNvbnRhaW5lcnMpKQogICAgcyhpKTsKICByZXR1cm4gZTsKfQpmdW5jdGlvbiBaKFMsIGUsIHMpIHsKICB2YXIgaCwgdSwgYzsKICBjb25zdCBpID0gW107CiAgbGV0IHQgPSBzLmhhcyhTKSA/IHMuZ2V0KFMpIDogKChoID0gZS5ub2Rlc1tTXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGgucGFyZW50SWQpID8/ICgodSA9IGUuY29udGFpbmVyc1tTXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IG51bGw7CiAgZm9yICg7IHQ7ICkKICAgIGkucHVzaCh0KSwgdCA9ICgoYyA9IGUuY29udGFpbmVyc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IGMucGFyZW50SWQpID8/IG51bGw7CiAgcmV0dXJuIGkucmV2ZXJzZSgpOwp9CmZ1bmN0aW9uIEp0KFMsIGUsIHMsIGkpIHsKICBjb25zdCB0ID0gWihTLCBzLCBpKSwgaCA9IFooZSwgcywgaSksIHUgPSBbXTsKICBmb3IgKGxldCBjID0gMDsgYyA8IE1hdGgubWluKHQubGVuZ3RoLCBoLmxlbmd0aCkgJiYgdFtjXSA9PT0gaFtjXTsgYysrKQogICAgdS5wdXNoKHRbY10pOwogIHJldHVybiB1Owp9CmZ1bmN0aW9uIFJ0KFMsIGUsIHMpIHsKICB2YXIgaCwgdTsKICBsZXQgaSA9IFMsIHQgPSBudWxsOwogIGZvciAoOyBpOyApCiAgICBzLmhhcyhpKSAmJiAodCA9IGkpLCBpID0gKChoID0gZS5ub2Rlc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGgucGFyZW50SWQpID8/ICgodSA9IGUuY29udGFpbmVyc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IHZvaWQgMDsKICByZXR1cm4gdCA/PyBTOwp9CmNsYXNzIFF0IHsKICBhc3luYyBleGVjdXRlKGUsIHMsIGkpIHsKICAgIGNvbnN0IHQgPSBPYmplY3QudmFsdWVzKGUuY29udGFpbmVycyksIGggPSBuZXcgU2V0KAogICAgICB0LmZpbHRlcigoZCkgPT4gISFkLmNvbGxhcHNlZCkubWFwKChkKSA9PiBkLmlkKQogICAgKSwgdSA9IHt9OwogICAgZm9yIChjb25zdCBbZCwgZl0gb2YgT2JqZWN0LmVudHJpZXMoZS5lZGdlcykpIHsKICAgICAgY29uc3QgZyA9IFJ0KGYuc291cmNlSWQsIGUsIGgpLCBtID0gUnQoZi50YXJnZXRJZCwgZSwgaCk7CiAgICAgIGcgIT09IG0gJiYgKHVbZF0gPSB7CiAgICAgICAgLi4uZiwKICAgICAgICBzb3VyY2VJZDogZywKICAgICAgICB0YXJnZXRJZDogbQogICAgICB9KTsKICAgIH0KICAgIGNvbnN0IGMgPSB7CiAgICAgIC4uLmUsCiAgICAgIGVkZ2VzOiB1CiAgICB9LCByID0gT2JqZWN0LmtleXMoZS5jb250YWluZXJzKS5sZW5ndGg7CiAgICByZXR1cm4gKGkgIT0gbnVsbCAmJiBpLm1vZGUgJiYgaS5tb2RlICE9PSAiYXV0byIgPyBpLm1vZGUgOiByID4gMCA/ICJjb25jdXJyZW50IiA6ICJmbG93IikgPT09ICJjb25jdXJyZW50IiA/IHl0LmV4ZWN1dGUoCiAgICAgIGMsCiAgICAgIG5ldyBZdCgoaSA9PSBudWxsID8gdm9pZCAwIDogaS5hc3BlY3RSYXRpbykgPz8gMS41NSksCiAgICAgIHMKICAgICkgOiBVdC5leGVjdXRlKGMsIHMsIGkpOwogIH0KfQpjb25zdCBadCA9IG5ldyBRdCgpOwpzZWxmLm9ubWVzc2FnZSA9IGFzeW5jIChTKSA9PiB7CiAgY29uc3QgeyBpZDogZSwgZ3JhcGg6IHMsIG1lYXN1cmVtZW50czogaSwgb3B0aW9uczogdCB9ID0gUy5kYXRhOwogIHRyeSB7CiAgICBjb25zdCBoID0gbmV3IE1hcChpKSwgdSA9IGF3YWl0IFp0LmV4ZWN1dGUocywgaCwgdCk7CiAgICBzZWxmLnBvc3RNZXNzYWdlKHsgaWQ6IGUsIHN1Y2Nlc3M6ICEwLCBsYXlvdXQ6IHUgfSk7CiAgfSBjYXRjaCAoaCkgewogICAgc2VsZi5wb3N0TWVzc2FnZSh7IGlkOiBlLCBzdWNjZXNzOiAhMSwgZXJyb3I6IGgubWVzc2FnZSB9KTsKICB9Cn07Cg==", pg = (e) => Uint8Array.from(atob(e), (t) => t.charCodeAt(0)), Pe = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", pg(ve)], { type: "text/javascript;charset=utf-8" });
function Gg(e) {
  let t;
  try {
    if (t = Pe && (self.URL || self.webkitURL).createObjectURL(Pe), !t) throw "";
    const n = new Worker(t, {
      type: "module",
      name: e == null ? void 0 : e.name
    });
    return n.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(t);
    }), n;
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
          const { id: n, success: r, layout: g, error: h } = t.data, u = this.pendingRequests.get(n);
          u && (this.pendingRequests.delete(n), r ? u.resolve(g) : u.reject(new Error(h)));
        }, this.worker.onerror = (t) => {
          console.warn("[SysFlow Worker] Error in worker, falling back to sync engine:", t);
        };
      } catch (t) {
        console.warn("[SysFlow Worker] Failed to instantiate worker. Falling back to sync engine:", t), this.worker = null;
      }
  }
  execute(t, n, r) {
    return this.worker ? new Promise((g, h) => {
      const u = `req_${Date.now()}_${Math.random()}`;
      this.pendingRequests.set(u, { resolve: g, reject: h });
      const s = Array.from(n.entries());
      this.worker.postMessage({
        id: u,
        graph: t,
        measurements: s,
        options: r
      });
    }) : this.fallbackEngine.execute(t, n, r);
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
  isDescendantContainer(t, n, r) {
    var u, s;
    let g = (u = r.containers[t]) == null ? void 0 : u.parentId;
    const h = /* @__PURE__ */ new Set();
    for (; g; ) {
      if (g === n || h.has(g)) return !0;
      h.add(g), g = (s = r.containers[g]) == null ? void 0 : s.parentId;
    }
    return !1;
  }
  onDragEnd(t) {
    const { draggedEntity: n, hoveredEntity: r, graph: g } = t;
    return r && (r.id === n.id || this.isDescendantContainer(r.id, n.id, g)) ? null : r && g.containers[r.id] ? n.parentId === r.id ? null : {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: n.id,
        newParentId: r.id
      }
    } : !r && n.parentId !== null && n.parentId !== void 0 ? {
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
      draggedEntity: n,
      selectedEntities: r,
      hoveredEdge: g,
      hoveredEntity: h,
      cursorWorld: u,
      startWorldPos: s,
      graph: C
    } = t, c = r && r.length > 1 ? r : [n], f = c.length > 1, B = Math.hypot(
      u.x - s.x,
      u.y - s.y
    ), G = (Q) => {
      const X = C.nodes[Q.id] || Q;
      if (!X.ports || X.ports.length === 0) return "";
      const i = Object.values(C.edges).find((I) => I.targetId === Q.id);
      if (i) {
        const I = X.ports.find((l) => l.id === i.targetPortId);
        if (I) return I.id;
      }
      const o = new Set(
        Object.values(C.edges).filter((I) => I.sourceId === Q.id).map((I) => I.sourcePortId)
      ), w = X.ports.find((I) => !o.has(I.id));
      return w ? w.id : X.ports[0].id;
    }, S = !f && !!C.nodes[n.id] && B > 4;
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
    if (S && h && h.id !== n.id && C.nodes[h.id]) {
      const Q = Object.values(C.edges).find(
        (X) => X.targetId === h.id && X.sourceId !== n.id
      );
      if (Q)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: Q.id,
            newSourceId: Q.sourceId,
            newTargetId: n.id,
            newTargetPortId: G(n)
          }
        };
    }
    if (h && C.containers[h.id]) {
      const Q = c.filter((X) => X.id !== h.id && X.parentId !== h.id).map((X) => X.id);
      return Q.length === 0 ? null : f ? {
        type: "ENTITIES_REPARENT",
        payload: {
          entityIds: Q,
          newParentId: h.id
        }
      } : {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: Q[0],
          newParentId: h.id
        }
      };
    }
    if (!h && !g) {
      if (f) {
        if (B >= this.dragOffThreshold) {
          const i = c.filter((o) => o.parentId !== null && o.parentId !== void 0).map((o) => o.id);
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
      const Q = Object.values(C.edges).filter(
        (i) => i.targetId === n.id
      ), X = Object.values(C.edges).filter(
        (i) => i.sourceId === n.id
      );
      return C.nodes[n.id] && Q.length === 1 && X.length === 1 && Q[0].sourceId !== X[0].targetId ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: n.id,
          incomingEdgeId: Q[0].id,
          outgoingEdgeId: X[0].id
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
  const [n, r] = bt({
    x: 80,
    y: 80,
    zoom: 1
  }), g = yt(n), h = yt(!1), u = yt({ x: 0, y: 0 }), s = t.min, C = t.max, c = tt(
    (p) => {
      const K = typeof p == "function" ? p(g.current) : p;
      g.current = K, r(K);
    },
    []
  ), f = tt(
    (p, K) => {
      p === 0 && K === 0 || c((Y) => ({
        ...Y,
        x: Y.x + p,
        y: Y.y + K
      }));
    },
    [c]
  ), B = tt(
    (p, K) => {
      if (!e.current) return { x: p, y: K };
      const Y = e.current.getBoundingClientRect(), a = g.current;
      return {
        x: (p - Y.left - a.x) / a.zoom,
        y: (K - Y.top - a.y) / a.zoom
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
        c({ x: 80, y: 80, zoom: 1 });
        return;
      }
      let Y = 1 / 0, a = 1 / 0, b = -1 / 0, A = -1 / 0;
      for (const q of K)
        Y = Math.min(Y, q.x), a = Math.min(a, q.y), b = Math.max(b, q.x + q.width), A = Math.max(A, q.y + q.height);
      const m = e.current.getBoundingClientRect(), P = 80, Z = Math.max(b - Y, 100), x = Math.max(A - a, 100), M = (m.width - P * 2) / Z, E = (m.height - P * 2) / x, z = Math.min(
        Math.max(Math.min(M, E), s),
        Math.min(C, 1.25)
      ), _ = (m.width - Z * z) / 2 - Y * z, U = (m.height - x * z) / 2 - a * z;
      c({
        x: _,
        y: U,
        zoom: z
      });
    },
    [e, s, C, c]
  );
  vt(() => {
    const p = e.current;
    if (!p) return;
    const K = (Y) => {
      Y.preventDefault(), Y.stopPropagation();
      const a = Y.deltaMode === 1 ? 16 : Y.deltaMode === 2 ? 400 : 1, b = Y.deltaX * a, A = Y.deltaY * a;
      if (Y.ctrlKey || Y.metaKey) {
        const m = p.getBoundingClientRect(), P = Y.clientX - m.left, Z = Y.clientY - m.top, x = g.current, M = Math.max(-100, Math.min(100, A)), E = Math.exp(-M * 0.01), z = Math.min(Math.max(x.zoom * E, s), C), _ = P - (P - x.x) * (z / x.zoom), U = Z - (Z - x.y) * (z / x.zoom);
        c({ x: _, y: U, zoom: z });
      } else
        c((m) => ({
          ...m,
          x: m.x - b,
          y: m.y - A
        }));
    };
    return p.addEventListener("wheel", K, { passive: !1 }), () => {
      p.removeEventListener("wheel", K);
    };
  }, [e, s, C, c]);
  const S = tt((p) => {
  }, []), Q = tt((p, K) => {
    h.current = !0;
    const Y = g.current;
    u.current = { x: p - Y.x, y: K - Y.y };
  }, []), X = tt(
    (p, K) => {
      h.current && c((Y) => ({
        ...Y,
        x: p - u.current.x,
        y: K - u.current.y
      }));
    },
    [c]
  ), i = tt(() => {
    h.current = !1;
  }, []), o = tt(
    (p, K, Y, a, b) => {
      if (!e.current) return;
      const A = e.current.getBoundingClientRect(), m = Math.min(Math.max(b, s), C);
      c({
        x: Y - A.left - p * m,
        y: a - A.top - K * m,
        zoom: m
      });
    },
    [e, s, C, c]
  ), w = tt(() => {
    c({ x: 80, y: 80, zoom: 1 });
  }, [c]), I = tt(
    (p) => {
      c((K) => {
        const Y = Math.min(Math.max(K.zoom * p, s), C);
        if (!e.current)
          return { ...K, zoom: Y };
        const a = e.current.getBoundingClientRect(), b = a.width / 2, A = a.height / 2, m = Y / K.zoom;
        return {
          x: b - (b - K.x) * m,
          y: A - (A - K.y) * m,
          zoom: Y
        };
      });
    },
    [e, s, C, c]
  ), l = tt(() => I(1.2), [I]), y = tt(() => I(1 / 1.2), [I]);
  return {
    transform: n,
    setTransform: c,
    panBy: f,
    screenToWorld: B,
    onWheel: S,
    startPan: Q,
    updatePan: X,
    endPan: i,
    applyPinch: o,
    resetTransform: w,
    zoomIn: l,
    zoomOut: y,
    zoomToFit: G,
    isPanning: h
  };
}
function xg(e) {
  const [t, n] = bt(
    /* @__PURE__ */ new Map()
  );
  yt(/* @__PURE__ */ new Map());
  const r = yt(/* @__PURE__ */ new Map()), g = tt((h, u) => {
    u ? r.current.set(h, u) : r.current.delete(h);
  }, []);
  return vt(() => {
    const h = new ResizeObserver((u) => {
      let s = !1;
      const C = new Map(t);
      for (const c of u) {
        const f = c.target.getAttribute("data-sysflow-measure-id");
        if (!f) continue;
        const B = Math.ceil(c.contentRect.width), G = Math.ceil(c.contentRect.height), S = C.get(f);
        (!S || S.width !== B || S.height !== G) && (C.set(f, { width: B, height: G }), s = !0);
      }
      s && n(C);
    });
    return r.current.forEach((u) => h.observe(u)), () => {
      h.disconnect();
    };
  }, [e]), { measurements: t, registerMeasureElement: g };
}
function Hg(e, t, n, r, g, h = [], u = "LR", s) {
  const [C, c] = bt(null), f = yt(C);
  f.current = C;
  const B = yt(null), G = yt(!1), S = yt(!1), [Q, X] = bt(null), i = yt(null), o = yt(null), w = tt(
    (a, b) => {
      for (const [Z, x] of Object.entries(t.nodes))
        if (Z !== b && a.x >= x.x && a.x <= x.x + x.width && a.y >= x.y && a.y <= x.y + x.height)
          return e.nodes[Z] || null;
      let A = null, m = 1 / 0;
      const P = (Z, x) => {
        var z, _;
        let M = (z = e.containers[Z]) == null ? void 0 : z.parentId;
        const E = /* @__PURE__ */ new Set();
        for (; M; ) {
          if (M === x || E.has(M)) return !0;
          E.add(M), M = (_ = e.containers[M]) == null ? void 0 : _.parentId;
        }
        return !1;
      };
      for (const [Z, x] of Object.entries(t.containers))
        if (Z !== b && !(e.containers[b] && P(Z, b)) && a.x >= x.x && a.x <= x.x + x.width && a.y >= x.y && a.y <= x.y + x.height) {
          const M = x.width * x.height;
          M < m && (m = M, A = e.containers[Z] || null);
        }
      return A;
    },
    [t, e]
  ), I = tt(
    (a, b) => {
      if (e.containers[b]) return null;
      let A = null, m = 45;
      const P = (Z, x) => {
        const M = e.nodes[Z], E = t.nodes[Z];
        if (M && E) {
          const U = Mt(
            M,
            E,
            u,
            e.edges,
            s
          ).get(x);
          return U ? { x: U.worldX, y: U.worldY } : { x: E.x + E.width / 2, y: E.y + E.height / 2 };
        }
        const z = t.containers[Z];
        return z ? { x: z.x + z.width / 2, y: z.y + z.height / 2 } : null;
      };
      for (const Z of Object.values(e.edges)) {
        if (Z.sourceId === b || Z.targetId === b) continue;
        const x = P(Z.sourceId, Z.sourcePortId), M = P(Z.targetId, Z.targetPortId);
        if (!x || !M) continue;
        const E = M.x - x.x, z = M.y - x.y, _ = E * E + z * z, U = _ === 0 ? 0 : Math.max(
          0,
          Math.min(1, ((a.x - x.x) * E + (a.y - x.y) * z) / _)
        ), q = x.x + U * E, L = x.y + U * z, N = Math.hypot(a.x - q, a.y - L);
        N < m && (m = N, A = Z);
      }
      return A;
    },
    [t, e, u, s]
  ), l = tt(
    (a, b) => {
      if (b.stopPropagation(), n.canDrag && !n.canDrag(a, e))
        return;
      const m = h.length > 1 && h.includes(a.id) ? h.map(
        (Z) => e.nodes[Z] ?? e.containers[Z]
      ).filter((Z) => !!Z) : [a];
      B.current = { x: b.clientX, y: b.clientY }, G.current = !1, S.current = !1;
      const P = r(b.clientX, b.clientY);
      c({
        draggedEntity: a,
        draggedEntities: m.length > 0 ? m : [a],
        ghostPosition: P,
        startPosition: P
      });
    },
    [e, n, r, h]
  ), y = tt(
    (a, b) => {
      const A = f.current;
      if (!A) return;
      !G.current && B.current && Math.hypot(
        a - B.current.x,
        b - B.current.y
      ) > 4 && (G.current = !0);
      const m = r(a, b), P = w(
        m,
        A.draggedEntity.id
      ), Z = I(
        m,
        A.draggedEntity.id
      );
      i.current = P, o.current = Z, P && e.containers[P.id] ? X(P.id) : X(null);
      const x = n.onDragMove ? n.onDragMove({
        draggedEntity: A.draggedEntity,
        selectedEntities: A.draggedEntities,
        cursorWorld: m,
        startWorldPos: A.startPosition,
        hoveredEntity: P,
        hoveredEdge: Z,
        graph: e,
        layout: t
      }) : m;
      x && c((M) => M ? { ...M, ghostPosition: x } : null);
    },
    [r, n, e, t, w, I]
  ), p = tt(
    (a) => {
      y(a.clientX, a.clientY);
    },
    [y]
  ), K = tt(
    (a) => {
      const b = f.current;
      if (!b) return;
      const A = G.current;
      if (A && (S.current = !0, window.setTimeout(() => {
        S.current = !1;
      }, 0)), B.current = null, G.current = !1, !A) {
        c(null), X(null), i.current = null, o.current = null;
        return;
      }
      const m = r(a.clientX, a.clientY), P = w(m, b.draggedEntity.id), Z = I(m, b.draggedEntity.id), x = n.onDragEnd({
        draggedEntity: b.draggedEntity,
        selectedEntities: b.draggedEntities,
        cursorWorld: m,
        startWorldPos: b.startPosition,
        hoveredEntity: P,
        hoveredEdge: Z,
        graph: e,
        layout: t
      });
      try {
        x && g(x);
      } finally {
        c(null), X(null), i.current = null, o.current = null;
      }
    },
    [r, n, e, t, w, I, g]
  ), Y = tt(() => S.current ? (S.current = !1, !0) : !1, []);
  return {
    dragState: C,
    hoveredContainerId: Q,
    handlePointerDown: l,
    handlePointerMove: p,
    handlePointerUp: K,
    updateDragAtScreenPos: y,
    consumeSuppressClick: Y
  };
}
function Eg(e, t) {
  const n = [], r = [], g = [], h = [], u = [], s = [], C = [], c = [];
  for (const [f, B] of Object.entries(t.nodes))
    e.nodes[f] ? e.nodes[f] !== B && r.push(B) : n.push(B);
  for (const f of Object.keys(e.nodes))
    t.nodes[f] || g.push(f);
  for (const [f, B] of Object.entries(t.containers))
    e.containers[f] ? e.containers[f] !== B && u.push(B) : h.push(B);
  for (const f of Object.keys(e.containers))
    t.containers[f] || s.push(f);
  for (const [f, B] of Object.entries(t.edges))
    e.edges[f] || C.push(B);
  for (const [f, B] of Object.entries(e.edges))
    t.edges[f] || c.push(B);
  return {
    createdNodes: n,
    updatedNodes: r,
    deletedNodes: g,
    createdContainers: h,
    updatedContainers: u,
    deletedContainers: s,
    createdEdges: C,
    deletedEdges: c
  };
}
function Dg(e) {
  return e.createdNodes.length > 0 || e.updatedNodes.length > 0 || e.deletedNodes.length > 0 || e.deletedContainers && e.deletedContainers.length > 0 || e.createdEdges.length > 0 || e.deletedEdges.length > 0;
}
function zg(e, t) {
  const [n, r] = bt({
    history: [e],
    index: 0
  }), [g, h] = bt(null), u = yt(t);
  u.current = t;
  const s = n.history[n.index] ?? n.history[0] ?? e, C = tt((I) => {
    var y;
    const l = Se(I);
    if ((y = u.current) != null && y.onMutate) {
      const p = Eg(s, l);
      Dg(p) && u.current.onMutate(p);
    }
    r((p) => {
      const K = p.history.slice(0, p.index + 1);
      return {
        history: [...K, l],
        index: K.length
      };
    });
  }, [s]), c = tt((I) => {
    const l = Se(I);
    r({
      history: [l],
      index: 0
    });
  }, []), f = tt(() => {
    r((I) => ({
      ...I,
      index: Math.max(0, I.index - 1)
    }));
  }, []), B = tt(() => {
    r((I) => ({
      ...I,
      index: Math.min(I.history.length - 1, I.index + 1)
    }));
  }, []), G = tt(
    (I) => {
      var Y;
      if (!I || I.length === 0) return;
      let l = I;
      if ((Y = u.current) != null && Y.canDelete) {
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
  }), Q = tt(
    (I) => {
      var p, K, Y;
      const l = s, y = u.current;
      if (I.type === "ENTITY_REPARENT") {
        const { entityId: a, newParentId: b } = I.payload, A = {
          ...l,
          nodes: { ...l.nodes },
          containers: { ...l.containers }
        };
        A.nodes[a] ? A.nodes[a] = { ...A.nodes[a], parentId: b } : A.containers[a] && (A.containers[a] = { ...A.containers[a], parentId: b }), C(A);
      } else if (I.type === "ENTITIES_REPARENT") {
        const { entityIds: a, newParentId: b } = I.payload;
        if (!a || a.length === 0) return;
        const A = { ...l.nodes }, m = { ...l.containers };
        let P = !1;
        for (const Z of a)
          A[Z] && A[Z].parentId !== b ? (A[Z] = { ...A[Z], parentId: b }, P = !0) : m[Z] && m[Z].parentId !== b && (m[Z] = {
            ...m[Z],
            parentId: b
          }, P = !0);
        P && C({
          ...l,
          nodes: A,
          containers: m
        });
      } else if (I.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: a, direction: b, suggestedNewNodeId: A, suggestedNewEdge1Id: m, suggestedNewEdge2Id: P } = I.payload, Z = l.edges[a.id];
        if (!Z) return;
        const x = l.nodes[Z.sourceId];
        if (y != null && y.canConnect && (!y.canConnect(Z.sourceId, A) || !y.canConnect(A, Z.targetId)))
          return;
        const M = b === "BT", E = b === "TB", z = `p_in_${Date.now()}`, _ = `p_out_${Date.now() + 1}`;
        let U = "left", q = "right";
        M ? (U = "bottom", q = "top") : E ? (U = "top", q = "bottom") : b === "RL" && (U = "right", q = "left");
        const L = (p = y == null ? void 0 : y.createNodeEntity) == null ? void 0 : p.call(y, {
          edge: Z,
          direction: b,
          suggestedType: (x == null ? void 0 : x.type) || "FlowTask"
        }), N = {
          id: (L == null ? void 0 : L.id) || A,
          label: (L == null ? void 0 : L.label) || `Node ${Object.keys(l.nodes).length + 1}`,
          type: (L == null ? void 0 : L.type) || (x == null ? void 0 : x.type) || "FlowTask",
          parentId: (L == null ? void 0 : L.parentId) ?? (x == null ? void 0 : x.parentId) ?? null,
          ports: (L == null ? void 0 : L.ports) || [
            { id: z, label: "in", side: U },
            { id: _, label: "out", side: q }
          ],
          data: (L == null ? void 0 : L.data) || {},
          ...L
        }, gt = N.ports.find((dt) => dt.label.toLowerCase().includes("in")) || N.ports.find((dt) => dt.side === (M ? "bottom" : "top")) || N.ports[0], it = N.ports.find((dt) => dt.label.toLowerCase().includes("out")) || N.ports.find((dt) => dt.side === (M ? "top" : "bottom")) || N.ports[N.ports.length - 1], Bt = gt ? gt.id : z, ut = it ? it.id : _, mt = {
          id: m,
          sourceId: Z.sourceId,
          sourcePortId: Z.sourcePortId,
          targetId: N.id,
          targetPortId: Bt
        }, st = {
          id: P,
          sourceId: N.id,
          sourcePortId: ut,
          targetId: Z.targetId,
          targetPortId: Z.targetPortId
        }, et = { ...l.edges };
        delete et[Z.id], et[m] = mt, et[P] = st, C({
          ...l,
          nodes: { ...l.nodes, [N.id]: N },
          edges: et
        });
      } else if (I.type === "NODE_EXTRACT") {
        const { incomingEdgeId: a, outgoingEdgeId: b } = I.payload, A = l.edges[a], m = l.edges[b];
        if (!A || !m) return;
        const P = {
          ignoredEdgeIds: [a, b],
          actionType: "NODE_EXTRACT"
        };
        if (y != null && y.canConnect && !y.canConnect(
          A.sourceId,
          m.targetId,
          A.sourcePortId,
          m.targetPortId,
          P
        ))
          return;
        const Z = { ...l.edges };
        delete Z[a], delete Z[b];
        const x = S();
        Z[x] = {
          id: x,
          sourceId: A.sourceId,
          sourcePortId: A.sourcePortId,
          targetId: m.targetId,
          targetPortId: m.targetPortId
        }, C({
          ...l,
          edges: Z
        });
      } else if (I.type === "EDGE_REWIRE") {
        const { edgeId: a, newTargetId: b, newTargetPortId: A } = I.payload;
        if (!b || !l.nodes[b] || !l.edges[a]) return;
        const m = b, P = l.edges[a], Z = P.sourceId, x = P.targetId;
        if (m === Z || m === x) return;
        const M = Object.values(l.edges).find((st) => st.targetId === m), E = Object.values(l.edges).find((st) => st.sourceId === m), z = M && E && M.sourceId !== E.targetId, _ = [P.id];
        M && _.push(M.id), E && _.push(E.id);
        const U = {
          ignoredEdgeIds: _,
          actionType: "EDGE_REWIRE"
        };
        if (y != null && y.canConnect && (z && !y.canConnect(
          M.sourceId,
          E.targetId,
          M.sourcePortId,
          E.targetPortId,
          U
        ) || !y.canConnect(
          Z,
          m,
          P.sourcePortId,
          A,
          U
        ) || !y.canConnect(
          m,
          x,
          void 0,
          P.targetPortId,
          U
        )))
          return;
        const q = { ...l.edges };
        if (z) {
          delete q[M.id], delete q[E.id];
          const st = S();
          q[st] = {
            id: st,
            sourceId: M.sourceId,
            sourcePortId: M.sourcePortId,
            targetId: E.targetId,
            targetPortId: E.targetPortId
          };
        } else
          M && delete q[M.id], E && delete q[E.id];
        const L = l.nodes[m], N = A && (L == null ? void 0 : L.ports.find((st) => st.id === A)) || (L == null ? void 0 : L.ports.find((st) => {
          var et;
          return (et = st.label) == null ? void 0 : et.toLowerCase().includes("in");
        })) || (L == null ? void 0 : L.ports.find((st) => st.side === "bottom")) || (L == null ? void 0 : L.ports[0]), gt = (L == null ? void 0 : L.ports.find((st) => {
          var et;
          return st.id !== (N == null ? void 0 : N.id) && ((et = st.label) == null ? void 0 : et.toLowerCase().includes("out"));
        })) || (L == null ? void 0 : L.ports.find((st) => st.side === "top")) || (L == null ? void 0 : L.ports.find((st) => st.id !== (N == null ? void 0 : N.id))) || N, it = (N == null ? void 0 : N.id) || "p_in", Bt = (gt == null ? void 0 : gt.id) || "p_out";
        delete q[a];
        const ut = S();
        q[ut] = {
          id: ut,
          sourceId: Z,
          sourcePortId: P.sourcePortId,
          targetId: m,
          targetPortId: it
        };
        const mt = S();
        q[mt] = {
          id: mt,
          sourceId: m,
          sourcePortId: Bt,
          targetId: x,
          targetPortId: P.targetPortId
        }, C({ ...l, edges: q });
      } else if (I.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: a,
          position: b,
          portId: A,
          direction: m,
          suggestedNewNodeId: P,
          suggestedNewEdgeId: Z
        } = I.payload, x = m === "BT", M = m === "TB", E = m === "RL", z = x ? "bottom" : M ? "top" : E ? "right" : "left", _ = x ? "top" : M ? "bottom" : E ? "left" : "right", U = `p_in_${Date.now()}`, q = `p_out_${Date.now() + 1}`, L = A ? a.ports.find((V) => V.id === A) : void 0, N = ((K = L == null ? void 0 : L.label) == null ? void 0 : K.toLowerCase()) || "", gt = N === "in" || N.startsWith("in_") || N.endsWith("_in"), it = N === "out" || N.startsWith("out_") || N.endsWith("_out"), ut = gt ? !0 : it ? !1 : x && b === "bottom" || M && b === "top" || !x && !M && !E && b === "left" || E && b === "right", mt = ut ? P : a.id, st = ut ? a.id : P;
        if (y != null && y.canConnect && !y.canConnect(mt, st))
          return;
        const et = (Y = y == null ? void 0 : y.createNodeEntity) == null ? void 0 : Y.call(y, {
          sourceNode: a,
          position: b,
          direction: m,
          suggestedType: a.type
        }), dt = {
          id: (et == null ? void 0 : et.id) || P,
          label: (et == null ? void 0 : et.label) || `Node ${Object.keys(l.nodes).length + 1}`,
          type: (et == null ? void 0 : et.type) || a.type,
          ports: (et == null ? void 0 : et.ports) || [
            { id: U, label: "in", side: z },
            { id: q, label: "out", side: _ }
          ],
          data: (et == null ? void 0 : et.data) || {},
          parentId: (et == null ? void 0 : et.parentId) ?? (a == null ? void 0 : a.parentId) ?? null,
          ...et
        }, D = dt.ports.find((V) => V.label.toLowerCase().includes("in")) || dt.ports.find((V) => V.side === z) || dt.ports[0], v = dt.ports.find((V) => V.label.toLowerCase().includes("out")) || dt.ports.find((V) => V.side === _) || dt.ports[dt.ports.length - 1], R = D ? D.id : U, F = v ? v.id : q, $ = L || a.ports.find((V) => V.label.toLowerCase() === "in") || a.ports[0], T = L || a.ports.find((V) => V.label.toLowerCase() === "out") || a.ports[a.ports.length - 1], ct = ut ? {
          id: Z,
          sourceId: dt.id,
          sourcePortId: F,
          targetId: a.id,
          targetPortId: ($ == null ? void 0 : $.id) || "in"
        } : {
          id: Z,
          sourceId: a.id,
          sourcePortId: (T == null ? void 0 : T.id) || "out",
          targetId: dt.id,
          targetPortId: R
        };
        C({
          ...l,
          nodes: { ...l.nodes, [dt.id]: dt },
          edges: { ...l.edges, [Z]: ct }
        });
      } else if (I.type === "CONTAINER_TOGGLE_COLLAPSE") {
        const { containerId: a, collapsed: b } = I.payload;
        l.containers[a] && C({
          ...l,
          containers: {
            ...l.containers,
            [a]: { ...l.containers[a], collapsed: b }
          }
        });
      } else if (I.type === "NODE_UPDATE") {
        const { id: a, updates: b } = I.payload;
        l.nodes[a] && C({
          ...l,
          nodes: {
            ...l.nodes,
            [a]: { ...l.nodes[a], ...b }
          }
        });
      } else if (I.type === "EDGE_CREATE") {
        const a = I.payload.edge, b = a.sourceId, A = a.targetId, m = a.sourcePortId, P = a.targetPortId;
        if (y != null && y.canConnect && !y.canConnect(b, A, m, P))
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
        const a = I.payload.edgeId || I.payload.id, b = { ...l.edges };
        delete b[a], C({ ...l, edges: b });
      } else {
        const a = I;
        if (a.type === "NODE_DELETE" || a.type === "DELETE_SELECTION" || a.type === "SELECTION_DELETE") {
          const b = a.payload || {}, A = [];
          b.nodeId && A.push(b.nodeId), b.id && A.push(b.id), Array.isArray(b.selectedIds) && A.push(...b.selectedIds), Array.isArray(b.ids) && A.push(...b.ids), G(A);
        }
      }
    },
    [s, C, G]
  );
  function X(I, l) {
    const y = /* @__PURE__ */ new Set(), p = /* @__PURE__ */ new Set(), K = [];
    for (const A of l)
      I.containers[A] && !y.has(A) ? (y.add(A), K.push(A)) : I.nodes[A] && p.add(A);
    for (; K.length > 0; ) {
      const A = K.shift();
      for (const m of Object.values(I.containers))
        m.parentId === A && !y.has(m.id) && (y.add(m.id), K.push(m.id));
      for (const m of Object.values(I.nodes))
        m.parentId === A && p.add(m.id);
    }
    const Y = Array.from(y).map(
      (A) => JSON.parse(JSON.stringify(I.containers[A]))
    ), a = Array.from(p).map(
      (A) => JSON.parse(JSON.stringify(I.nodes[A]))
    ), b = Object.values(I.edges).filter((A) => p.has(A.sourceId) && p.has(A.targetId)).map((A) => JSON.parse(JSON.stringify(A)));
    return { nodes: a, containers: Y, edges: b, nodeIds: p, containerIds: y };
  }
  const i = tt(
    (I) => {
      const l = Array.isArray(I) ? I : [I], { nodes: y, containers: p, edges: K } = X(s, l);
      y.length === 0 && p.length === 0 || h({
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
      const l = Array.isArray(I) ? I : [I], { nodes: y, containers: p, edges: K, nodeIds: Y, containerIds: a } = X(s, l);
      if (y.length === 0 && p.length === 0) return;
      const b = [...Y, ...a];
      if ((Z = u.current) != null && Z.canDelete) {
        const x = u.current.canDelete(b);
        if (x === !1 || Array.isArray(x) && x.length === 0) return;
      }
      h({
        nodes: y,
        containers: p,
        edges: K,
        isCut: !0
      });
      const A = { ...s.nodes }, m = { ...s.containers }, P = { ...s.edges };
      for (const x of Y) delete A[x];
      for (const x of a) delete m[x];
      for (const x of K) delete P[x.id];
      C({
        ...s,
        nodes: A,
        containers: m,
        edges: P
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
    const p = (A) => A && (I.has(A) ? I.get(A) : s.containers[A] ? A : null), K = { ...s.containers }, Y = { ...s.nodes }, a = { ...s.edges }, b = [];
    for (const A of g.containers) {
      const m = I.get(A.id), P = !A.parentId || !I.has(A.parentId);
      K[m] = {
        ...JSON.parse(JSON.stringify(A)),
        id: m,
        parentId: p(A.parentId),
        label: A.label && P ? `${A.label} (Copy)` : A.label || ""
      }, b.push(m);
    }
    for (const A of g.nodes) {
      const m = l.get(A.id), P = !A.parentId || !I.has(A.parentId), Z = (A.ports || []).map((x) => {
        const M = S();
        return y.set(`${A.id}::${x.id}`, M), {
          ...JSON.parse(JSON.stringify(x)),
          id: M
        };
      });
      Y[m] = {
        ...JSON.parse(JSON.stringify(A)),
        id: m,
        parentId: p(A.parentId),
        label: A.label && P ? `${A.label} (Copy)` : A.label || "",
        ports: Z
      }, b.push(m);
    }
    for (const A of g.edges) {
      const m = l.get(A.sourceId), P = l.get(A.targetId), Z = y.get(
        `${A.sourceId}::${A.sourcePortId}`
      ), x = y.get(
        `${A.targetId}::${A.targetPortId}`
      );
      if (!m || !P || !Z || !x)
        continue;
      const M = S();
      a[M] = {
        ...JSON.parse(JSON.stringify(A)),
        id: M,
        sourceId: m,
        sourcePortId: Z,
        targetId: P,
        targetPortId: x
      };
    }
    return C({
      ...s,
      containers: K,
      nodes: Y,
      edges: a
    }), b;
  }, [g, s, C]);
  return {
    graph: s,
    setGraphDirect: c,
    applyAction: Q,
    undo: f,
    redo: B,
    copyEntity: i,
    cutEntity: o,
    pasteEntity: w,
    deleteSelection: G,
    canUndo: n.index > 0,
    canRedo: n.index < n.history.length - 1
  };
}
const Yg = ({
  graph: e,
  registerMeasureElement: t,
  nodeTypes: n,
  containerTypes: r
}) => {
  const g = Object.values(e.nodes), h = Object.values(e.containers);
  return /* @__PURE__ */ at("div", { className: "sysflow-measure-layer", "aria-hidden": "true", children: [
    g.map((u) => {
      const s = u.type ? n == null ? void 0 : n[u.type] : null;
      return /* @__PURE__ */ J(
        "div",
        {
          ref: (C) => t(u.id, C),
          "data-sysflow-measure-id": u.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: s ? /* @__PURE__ */ J(s, { node: u, selected: !1 }) : /* @__PURE__ */ at("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ J("div", { style: { fontWeight: 600 }, children: u.label }),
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
      const s = u.type ? r == null ? void 0 : r[u.type] : null;
      return /* @__PURE__ */ J(
        "div",
        {
          ref: (C) => t(u.id, C),
          "data-sysflow-measure-id": u.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: s ? /* @__PURE__ */ J(s, { container: u, selected: !1 }) : /* @__PURE__ */ J("div", { className: "sysflow-container-header", children: u.label })
        },
        `measure-container-${u.id}`
      );
    })
  ] });
}, Qg = ({
  graph: e,
  layout: t,
  selectedIds: n,
  direction: r = "TB",
  showArrows: g = !0,
  routing: h = "auto",
  portOptions: u,
  enableEdgeQuickAdd: s = !0,
  onEdgeClick: C,
  onInsertNodeOnEdge: c
}) => {
  const [f, B] = bt(null), G = h === "step" || h === "auto" && (r === "LR" || r === "RL"), S = (i, o, w) => {
    var P, Z, x, M;
    let I = i, l = null;
    for ((P = e.containers[i]) != null && P.collapsed && (l = e.containers[i]); I; ) {
      const E = ((Z = e.nodes[I]) == null ? void 0 : Z.parentId) ?? ((x = e.containers[I]) == null ? void 0 : x.parentId) ?? null;
      E && ((M = e.containers[E]) != null && M.collapsed) && (l = e.containers[E]), I = E;
    }
    if (l) {
      const E = t.containers[l.id];
      if (!E)
        return { x: 0, y: 0, side: w ? "right" : "left", valid: !1, entityId: l.id };
      let z, _, U;
      return r === "TB" ? (z = w ? "bottom" : "top", _ = E.x + E.width / 2, U = w ? E.y + E.height : E.y) : r === "BT" ? (z = w ? "top" : "bottom", _ = E.x + E.width / 2, U = w ? E.y : E.y + E.height) : r === "RL" ? (z = w ? "left" : "right", _ = w ? E.x : E.x + E.width, U = E.y + E.height / 2) : (z = w ? "right" : "left", _ = w ? E.x + E.width : E.x, U = E.y + E.height / 2), { x: _, y: U, side: z, valid: !0, entityId: l.id };
    }
    if (!!e.containers[i]) {
      const E = t.containers[i];
      if (!E) return { x: 0, y: 0, side: w ? "right" : "left", valid: !1, entityId: i };
      let z, _, U;
      return r === "TB" ? (z = E.x + E.width / 2, _ = w ? E.y + E.height : E.y, U = w ? "bottom" : "top") : r === "BT" ? (z = E.x + E.width / 2, _ = w ? E.y : E.y + E.height, U = w ? "top" : "bottom") : r === "RL" ? (z = w ? E.x : E.x + E.width, _ = E.y + E.height / 2, U = w ? "left" : "right") : (z = w ? E.x + E.width : E.x, _ = E.y + E.height / 2, U = w ? "right" : "left"), { x: z, y: _, side: U, valid: !0, entityId: i };
    }
    const p = e.nodes[i], K = t.nodes[i];
    if (!p || !K)
      return { x: 0, y: 0, side: w ? "right" : "left", valid: !1, entityId: i };
    const a = Mt(
      p,
      K,
      r,
      e.edges,
      u
    ).get(o);
    if (a)
      return { x: a.worldX, y: a.worldY, side: a.side, valid: !0, entityId: i };
    let b, A, m;
    return r === "TB" ? (b = K.x + K.width / 2, A = w ? K.y + K.height : K.y, m = w ? "bottom" : "top") : r === "BT" ? (b = K.x + K.width / 2, A = w ? K.y : K.y + K.height, m = w ? "top" : "bottom") : r === "RL" ? (b = w ? K.x : K.x + K.width, A = K.y + K.height / 2, m = w ? "left" : "right") : (b = w ? K.x + K.width : K.x, A = K.y + K.height / 2, m = w ? "right" : "left"), { x: b, y: A, side: m, valid: !0, entityId: i };
  }, Q = (i, o) => {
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
  }, X = (i, o) => {
    const w = o.x - i.x, I = o.y - i.y;
    let l = i.x, y = i.y, p = o.x, K = o.y;
    if (i.side === "bottom" && o.side === "top")
      if (I > 0) {
        const b = Math.min(28, I * 0.4);
        y = i.y + Math.max(b, I * 0.5), K = o.y - Math.max(b, I * 0.5);
      } else {
        const b = w >= 0 ? 1 : -1, A = Math.max(40, Math.abs(w) * 0.2);
        l = i.x + A * b, y = i.y + 40, p = o.x + A * b, K = o.y - 40;
      }
    else if (i.side === "top" && o.side === "bottom")
      if (I < 0) {
        const b = Math.min(28, Math.abs(I) * 0.4);
        y = i.y - Math.max(b, Math.abs(I) * 0.5), K = o.y + Math.max(b, Math.abs(I) * 0.5);
      } else {
        const b = w >= 0 ? 1 : -1, A = Math.max(40, Math.abs(w) * 0.2);
        l = i.x + A * b, y = i.y - 40, p = o.x + A * b, K = o.y + 40;
      }
    else if (i.side === "right" && o.side === "left")
      w > 0 ? (l = i.x + w * 0.5, p = o.x - w * 0.5) : (l = i.x + 50, y = i.y - 50, p = o.x - 50, K = o.y - 50);
    else if (i.side === "left" && o.side === "right")
      w < 0 ? (l = i.x + w * 0.5, p = o.x - w * 0.5) : (l = i.x - 50, y = i.y - 50, p = o.x + 50, K = o.y - 50);
    else {
      const b = {
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 },
        top: { x: 0, y: -1 },
        bottom: { x: 0, y: 1 }
      }, A = b[i.side] || { x: 0, y: 1 }, m = b[o.side] || { x: 0, y: -1 }, P = Math.min(60, Math.hypot(w, I) * 0.35);
      l = i.x + A.x * P, y = i.y + A.y * P, p = o.x + m.x * P, K = o.y + m.y * P;
    }
    const Y = 0.125 * i.x + 0.375 * l + 0.375 * p + 0.125 * o.x, a = 0.125 * i.y + 0.375 * y + 0.375 * K + 0.125 * o.y;
    return {
      pathStr: `M ${i.x} ${i.y} C ${l} ${y} ${p} ${K} ${o.x} ${o.y}`,
      center: { x: Y, y: a }
    };
  };
  return /* @__PURE__ */ at("svg", { className: "sysflow-edge-layer", children: [
    /* @__PURE__ */ at("defs", { children: [
      /* @__PURE__ */ J(
        "marker",
        {
          id: "sysflow-arrow",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ J("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-stroke)" })
        }
      ),
      /* @__PURE__ */ J(
        "marker",
        {
          id: "sysflow-arrow-selected",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ J("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-selected)" })
        }
      )
    ] }),
    Object.values(e.edges).map((i) => {
      const o = S(i.sourceId, i.sourcePortId, !0), w = S(i.targetId, i.targetPortId, !1);
      if (!o.valid || !w.valid || o.entityId === w.entityId) return null;
      const I = n.includes(i.id), l = f === i.id, { pathStr: y, center: p } = G ? Q(o, w) : X(o, w);
      return /* @__PURE__ */ at(
        "g",
        {
          onMouseEnter: () => B(i.id),
          onMouseLeave: () => B(null),
          children: [
            /* @__PURE__ */ J(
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
            /* @__PURE__ */ J(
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
            s && l && c && /* @__PURE__ */ J("g", { transform: `translate(${p.x}, ${p.y})`, children: /* @__PURE__ */ at(
              "g",
              {
                className: "sysflow-edge-quick-add",
                style: { pointerEvents: "all", cursor: "pointer" },
                onClick: (K) => {
                  K.preventDefault(), K.stopPropagation(), c(i);
                },
                children: [
                  /* @__PURE__ */ J("circle", { r: 16, fill: "transparent" }),
                  /* @__PURE__ */ J(
                    "circle",
                    {
                      r: 10,
                      className: "sysflow-edge-add-circle",
                      fill: "#0ea5e9",
                      stroke: "#ffffff",
                      strokeWidth: 1.5
                    }
                  ),
                  /* @__PURE__ */ J(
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
}, Pg = ({
  entity: e,
  layout: t,
  direction: n = "LR",
  edges: r,
  portOptions: g,
  enableQuickAdd: h = !1,
  onAddConnectedNode: u
}) => {
  const [s, C] = bt(null);
  if (!e.ports || e.ports.length === 0)
    return null;
  const c = Mt(
    e,
    t,
    n,
    r,
    g
  );
  return /* @__PURE__ */ J(re, { children: e.ports.map((f) => {
    const B = c.get(f.id);
    if (!B) return null;
    const G = s === f.id;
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
        onMouseLeave: () => C((S) => S === f.id ? null : S),
        children: [
          /* @__PURE__ */ J("div", { className: `sysflow-port-anchor sysflow-port-${B.side}` }),
          h && G && u && /* @__PURE__ */ J(
            "button",
            {
              type: "button",
              className: "sysflow-port-quick-add-btn",
              title: `Add connected node on "${f.label}"`,
              onPointerDown: (S) => S.stopPropagation(),
              onPointerUp: (S) => S.stopPropagation(),
              onClick: (S) => {
                S.preventDefault(), S.stopPropagation(), u(e, f.id, B.side);
              },
              children: "+"
            }
          )
        ]
      },
      f.id
    );
  }) });
}, vg = ({
  node: e,
  layout: t,
  selected: n = !1,
  isDrawingEdge: r = !1,
  isDrawingSource: g = !1,
  direction: h = "LR",
  edges: u,
  portOptions: s,
  enableQuickAdd: C = !1,
  onAddConnectedNode: c,
  onPointerDown: f,
  onMouseEnter: B,
  onMouseLeave: G,
  onClick: S,
  customRenderer: Q
}) => /* @__PURE__ */ at(
  "div",
  {
    className: `sysflow-node ${n ? "sysflow-selected" : ""} ${g ? "sysflow-drawing-source" : ""} ${e.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (X) => {
      if (r) {
        X.stopPropagation();
        return;
      }
      f == null || f(e, X);
    },
    onMouseEnter: () => B == null ? void 0 : B(e.id),
    onMouseLeave: () => G == null ? void 0 : G(e.id),
    onClick: S,
    children: [
      /* @__PURE__ */ J(
        Pg,
        {
          entity: e,
          layout: t,
          direction: h,
          edges: u,
          portOptions: s,
          enableQuickAdd: C && !r,
          onAddConnectedNode: c
        }
      ),
      Q ? /* @__PURE__ */ J(Q, { node: e, selected: n }) : /* @__PURE__ */ at("div", { style: { padding: "10px 14px" }, children: [
        /* @__PURE__ */ J("div", { style: { fontWeight: 600, fontSize: "13px" }, children: e.label }),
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
  selected: n,
  isHovered: r = !1,
  hasChildren: g = !1,
  onToggleCollapse: h,
  onPointerDown: u,
  onMouseEnter: s,
  onMouseLeave: C,
  onClick: c,
  customRenderer: f
}) => /* @__PURE__ */ J(
  "div",
  {
    className: `sysflow-container ${n ? "sysflow-selected" : ""} ${r ? "sysflow-hovered" : ""} ${e.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (B) => u(e, B),
    onMouseEnter: s,
    onMouseLeave: C,
    onClick: c,
    children: f ? /* @__PURE__ */ J(
      f,
      {
        container: e,
        selected: n,
        hasChildren: g,
        onToggleCollapse: h
      }
    ) : /* @__PURE__ */ at(re, { children: [
      /* @__PURE__ */ at("div", { className: "sysflow-container-header", children: [
        /* @__PURE__ */ J("span", { className: "sysflow-container-title", title: e.label, children: e.label }),
        /* @__PURE__ */ J(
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
      !e.collapsed && !g && /* @__PURE__ */ J("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function te(e) {
  return Math.max(0, Math.min(1, e));
}
function Wg({
  containerRef: e,
  enabled: t,
  pointerRef: n,
  panBy: r,
  onScrollTick: g,
  edgeThreshold: h = 48,
  maxSpeed: u = 900
}) {
  const s = yt(g);
  s.current = g, vt(() => {
    if (!t) return;
    let C = 0, c = performance.now();
    const f = (B) => {
      var X;
      const G = Math.min((B - c) / 1e3, 0.05);
      c = B;
      const S = e.current, Q = n.current;
      if (S && Q) {
        const i = S.getBoundingClientRect();
        let o = 0, w = 0;
        const I = Q.x - i.left, l = i.right - Q.x, y = Q.y - i.top, p = i.bottom - Q.y;
        if (I < h ? o += te(1 - I / h) : l < h && (o -= te(1 - l / h)), y < h ? w += te(1 - y / h) : p < h && (w -= te(1 - p / h)), o !== 0 || w !== 0) {
          const K = Math.sign(o) * o * o * u * G, Y = Math.sign(w) * w * w * u * G;
          r(K, Y), (X = s.current) == null || X.call(s, Q);
        }
      }
      C = requestAnimationFrame(f);
    };
    return C = requestAnimationFrame(f), () => cancelAnimationFrame(C);
  }, [t, e, n, r, h, u]);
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
  for (const [n, r] of Object.entries(e))
    if (r !== void 0) {
      const g = Ng[n] || `--sysflow-${n.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
      t[g] = r;
    }
  return t;
}
const Mg = new Lg(), jg = ({
  graph: e,
  onChange: t,
  history: n,
  enableShortcuts: r = !0,
  onNodeClick: g,
  layoutEngine: h,
  interactionStrategy: u = Mg,
  direction: s = "TB",
  layoutOptions: C,
  portPlacementMode: c,
  routing: f,
  showEdgeArrows: B = !0,
  nodeTypes: G,
  containerTypes: S,
  zoomBounds: Q,
  className: X = "",
  selectedIds: i = [],
  theme: o = "dark",
  themeTokens: w,
  style: I,
  enableQuickAdd: l,
  enableEdgeQuickAdd: y,
  isDrawingEdge: p,
  onDrawingEdgeChange: K,
  onNodeCreate: Y,
  onEdgeCreate: a,
  onNodeDelete: b,
  onContainerDelete: A,
  onEdgeDelete: m,
  edgeScrollMode: P = "always",
  edgeScrollThreshold: Z = 15,
  edgeScrollSpeed: x = 900
}) => {
  var we, be, me;
  const M = yt(null), E = yt(null);
  !h && !E.current && (E.current = new Zg());
  const z = h || E.current, {
    transform: _,
    panBy: U,
    screenToWorld: q,
    startPan: L,
    updatePan: N,
    endPan: gt,
    applyPinch: it,
    resetTransform: Bt,
    zoomIn: ut,
    zoomOut: mt,
    zoomToFit: st,
    isPanning: et
  } = kg(M, Q), { measurements: dt, registerMeasureElement: D } = xg(e), [v, R] = bt({ nodes: {}, containers: {} }), [F, $] = bt(!1), T = p ?? F, ct = tt(
    (d) => {
      p === void 0 && $(d), K == null || K(d);
    },
    [p, K]
  ), [V, Ct] = bt(null), [It, ot] = bt(null), [O, ht] = bt(null);
  vt(() => {
    T || (Ct(null), ot(null), ht(null));
  }, [T]);
  const At = ie(
    () => ({
      direction: s,
      mode: c ?? (s === "TB" || s === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: v.nodes
    }),
    [s, c, v.nodes]
  ), Yt = (C == null ? void 0 : C.mode) === "flow" || c === "strict-flow", [rt, Ht] = bt(null), Et = yt(null), [Tt, ue] = bt("select"), [Xe, ge] = bt(!1), [We, Ft] = bt(!1), Xt = yt(!1), Zt = yt(/* @__PURE__ */ new Map()), Lt = yt(null), oe = tt(
    (d, H) => !!(d.button === 1 || d.button === 2 || Xt.current || Tt === "pan" || d.pointerType === "touch" && H),
    [Tt]
  ), {
    dragState: St,
    hoveredContainerId: Ne,
    handlePointerDown: he,
    handlePointerMove: Ve,
    handlePointerUp: ne,
    updateDragAtScreenPos: Ie,
    consumeSuppressClick: fe
  } = Hg(
    e,
    v,
    u,
    q,
    t,
    i,
    s,
    At
  ), Rt = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (d) => {
    const H = Math.random() * 16 | 0;
    return (d === "x" ? H : H & 3 | 8).toString(16);
  }), Wt = yt(null), Nt = yt(null), [Ot, _t] = bt(!1), Be = tt((d, H) => {
    Wt.current = { x: d, y: H }, Nt.current = { x: d, y: H }, _t(!1);
  }, []), se = tt(
    (d, H) => {
      Wt.current = { x: d, y: H }, !Ot && Nt.current && Math.hypot(
        d - Nt.current.x,
        H - Nt.current.y
      ) > 4 && _t(!0);
    },
    [Ot]
  ), Me = !!St && Ot || !!rt && Ot || !!(T && V && !O) && Ot, Te = P === "off" || et.current || Lt.current || O ? !1 : P === "always" ? !0 : Me;
  Wg({
    containerRef: M,
    enabled: Te,
    pointerRef: Wt,
    panBy: U,
    edgeThreshold: Z,
    maxSpeed: x,
    onScrollTick: (d) => {
      const H = q(d.x, d.y);
      T && V && ot(H), rt && Ht(
        (W) => W ? { ...W, currentX: H.x, currentY: H.y } : null
      ), !T && St && Ie(d.x, d.y);
    }
  }), vt(() => {
    if (!St) return;
    const d = (W) => {
      var k;
      se(W.clientX, W.clientY), (k = M.current) != null && k.contains(W.target) || Ie(W.clientX, W.clientY);
    }, H = (W) => {
      var k;
      (k = M.current) != null && k.contains(W.target) || ne(W), Nt.current = null, _t(!1);
    };
    return window.addEventListener("pointermove", d), window.addEventListener("pointerup", H), () => {
      window.removeEventListener("pointermove", d), window.removeEventListener("pointerup", H);
    };
  }, [St, se, Ie, ne]);
  const qt = tt(
    (d, H) => {
      if (!d.ports || d.ports.length === 0) return [];
      if (!Yt)
        return d.ports;
      const j = H === "source" ? s === "BT" ? "top" : s === "TB" ? "bottom" : s === "LR" ? "right" : "left" : s === "BT" ? "bottom" : s === "TB" ? "top" : s === "LR" ? "left" : "right", nt = v.nodes[d.id], lt = nt ? Mt(
        d,
        nt,
        s,
        e.edges,
        At
      ) : null;
      return d.ports.filter((Kt) => {
        var Gt;
        return (((Gt = lt == null ? void 0 : lt.get(Kt.id)) == null ? void 0 : Gt.side) ?? Kt.side) === j;
      });
    },
    [Yt, s, v.nodes, e.edges, At]
  ), Ce = tt(
    (d, H, W, k, j) => {
      if (d === W) return;
      const nt = `${d}:${H}->${W}:${k}`;
      j != null && j.has(nt) || Object.values(e.edges).some(
        (Kt) => Kt.sourceId === d && Kt.sourcePortId === H && Kt.targetId === W && Kt.targetPortId === k
      ) || (j == null || j.add(nt), t({
        type: "EDGE_CREATE",
        payload: {
          edge: {
            sourceId: d,
            sourcePortId: H,
            targetId: W,
            targetPortId: k
          }
        }
      }));
    },
    [e.edges, t]
  ), Vt = tt(() => {
    Ct(null), ot(null), ht(null), ct(!1);
  }, [ct]), zt = tt(
    (d, H, W = /* @__PURE__ */ new Set()) => {
      for (let k = 0; k < H.length; k++) {
        const j = H[k];
        if (j === d.nodeId) continue;
        const nt = e.nodes[j];
        if (!nt) continue;
        const lt = qt(nt, "destination");
        if (lt.length !== 0)
          if (lt.length === 1)
            Ce(
              d.nodeId,
              d.portId,
              nt.id,
              lt[0].id,
              W
            );
          else {
            ht({
              role: "destination",
              node: nt,
              candidatePorts: lt,
              source: d,
              remainingDestNodeIds: H.slice(k + 1)
            });
            return;
          }
      }
      Vt();
    },
    [e.nodes, qt, Ce, Vt]
  ), jt = ie(() => {
    if (!V) return null;
    const d = e.nodes[V.nodeId], H = v.nodes[V.nodeId];
    if (!d || !H) return null;
    const k = Mt(
      d,
      H,
      s,
      e.edges,
      At
    ).get(V.portId);
    return k ? { x: k.worldX, y: k.worldY } : {
      x: H.x + H.width / 2,
      y: H.y + H.height / 2
    };
  }, [V, e.nodes, e.edges, v.nodes, s, At]), Fe = tt(
    (d, H, W) => {
      if (!O) {
        if (!V) {
          const k = qt(d, "source");
          if (k.length === 0) return;
          k.length === 1 ? (Ct({ nodeId: d.id, portId: k[0].id }), ot(q(H, W)), Be(H, W)) : ht({
            role: "source",
            node: d,
            candidatePorts: k
          });
          return;
        }
        d.id !== V.nodeId && zt(V, [d.id]);
      }
    },
    [
      O,
      V,
      qt,
      q,
      zt
    ]
  ), Re = (d) => {
    if (O) {
      if (O.role === "source") {
        const H = {
          nodeId: O.node.id,
          portId: d.id
        }, W = v.nodes[O.node.id];
        if (W) {
          const j = Mt(
            O.node,
            W,
            s,
            e.edges,
            At
          ).get(d.id);
          j && ot({ x: j.worldX, y: j.worldY });
        }
        Ct(H), ht(null);
      } else if (O.role === "destination" && O.source) {
        const H = O.source, W = O.remainingDestNodeIds || [];
        Ce(H.nodeId, H.portId, O.node.id, d.id), ht(null), W.length > 0 ? zt(H, W) : Vt();
      }
    }
  };
  vt(() => {
    const d = (k) => {
      var Kt, pt, Gt, ft;
      if (k.target instanceof HTMLInputElement || k.target instanceof HTMLTextAreaElement || k.target instanceof HTMLSelectElement || k.target instanceof HTMLElement && k.target.isContentEditable)
        return;
      const j = k.ctrlKey || k.metaKey, nt = k.key.toLowerCase();
      if (k.key === "Escape") {
        k.preventDefault(), Ht(null), Et.current = null, (T || O || V) && Vt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (r !== !1 && !j && !k.altKey) {
        if (nt === "e") {
          k.preventDefault(), ct(!T);
          return;
        }
        if (nt === "v") {
          k.preventDefault(), ue("select");
          return;
        }
        if (nt === "h") {
          k.preventDefault(), ue("pan");
          return;
        }
      }
      if (k.key === "Delete" || k.key === "Backspace") {
        if (T) return;
        if (k.preventDefault(), i.length > 0) {
          if (b || m || A)
            for (const wt of i)
              e.nodes[wt] ? b == null || b(wt) : e.containers[wt] ? (Kt = A || b) == null || Kt(wt) : e.edges[wt] && (m == null || m(wt));
          n != null && n.deleteSelection && n.deleteSelection(i), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (r !== !1 && n) {
        if (j && nt === "z") {
          k.preventDefault(), k.shiftKey ? n.redo() : n.undo();
          return;
        }
        if (j && nt === "y") {
          k.preventDefault(), n.redo();
          return;
        }
        if (j && nt === "c" && i.length > 0) {
          k.preventDefault(), (pt = n.copyEntity) == null || pt.call(n, i);
          return;
        }
        if (j && nt === "x" && i.length > 0) {
          k.preventDefault(), (Gt = n.cutEntity) == null || Gt.call(n, i), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
          return;
        }
        if (j && nt === "v") {
          k.preventDefault();
          const wt = (ft = n.pasteEntity) == null ? void 0 : ft.call(n);
          Array.isArray(wt) && wt.length > 0 && t({
            type: "SELECTION_CHANGE",
            payload: { selectedIds: wt }
          });
          return;
        }
      }
      if (k.code === "Space" && (k.preventDefault(), Xt.current = !0, ge(!0)), nt === "f" && !j) {
        k.preventDefault(), st(v);
        return;
      }
      if (j && nt === "a" && !T) {
        k.preventDefault();
        const wt = [
          ...Object.keys(e.nodes),
          ...Object.keys(e.containers)
        ];
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: wt } });
        return;
      }
      const lt = Object.keys(e.nodes);
      if (!(lt.length === 0 || T) && k.key === "Tab") {
        k.preventDefault();
        const wt = i.length > 0 ? lt.indexOf(i[0]) : -1;
        let Jt;
        k.shiftKey ? Jt = wt <= 0 ? lt.length - 1 : wt - 1 : Jt = (wt + 1) % lt.length, t({ type: "SELECTION_CHANGE", payload: { selectedIds: [lt[Jt]] } });
      }
    }, H = (k) => {
      k.code === "Space" && (Xt.current = !1, ge(!1));
    }, W = () => {
      Xt.current = !1, ge(!1);
    };
    return window.addEventListener("keydown", d), window.addEventListener("keyup", H), window.addEventListener("blur", W), () => {
      window.removeEventListener("keydown", d), window.removeEventListener("keyup", H), window.removeEventListener("blur", W);
    };
  }, [
    e,
    v,
    i,
    st,
    t,
    n,
    r,
    b,
    A,
    m,
    T,
    O,
    V,
    ct,
    Vt
  ]);
  const Oe = tt(
    (d, H, W) => {
      var wt;
      const k = Rt(), j = Rt(), nt = d.ports.find((Jt) => Jt.id === H), lt = ((wt = nt == null ? void 0 : nt.label) == null ? void 0 : wt.toLowerCase()) || "", Kt = lt === "in" || lt.startsWith("in_") || lt.endsWith("_in"), pt = lt === "out" || lt.startsWith("out_") || lt.endsWith("_out"), ft = Kt ? !0 : pt ? !1 : s === "BT" && W === "bottom" || s === "TB" && W === "top" || s === "LR" && W === "left" || s === "RL" && W === "right";
      Y && a ? (Y({
        id: k,
        type: d.type || "FlowTask",
        label: `New ${d.type || "Task"}`,
        parentId: d.parentId ?? null
      }), ft ? a(k, d.id, j) : a(d.id, k, j)) : t({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: d,
          position: W,
          portId: H,
          direction: s,
          suggestedNewNodeId: k,
          suggestedNewEdgeId: j
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [k] }
      });
    },
    [s, t, Y, a]
  ), ze = tt(
    (d) => {
      const H = Rt(), W = Rt(), k = Rt(), j = e.nodes[d.sourceId], nt = (j == null ? void 0 : j.type) || "FlowTask";
      Y && a && m ? (m(d.id), Y({
        id: H,
        type: nt,
        label: `New ${nt}`,
        parentId: (j == null ? void 0 : j.parentId) ?? null
      }), a(d.sourceId, H, W), a(H, d.targetId, k)) : t({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: d,
          direction: s,
          suggestedNewNodeId: H,
          suggestedNewEdge1Id: W,
          suggestedNewEdge2Id: k
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [H] }
      });
    },
    [s, e.nodes, t, Y, a, m]
  );
  vt(() => {
    let d = !1, H = 16 / 9;
    if (M.current) {
      const k = M.current.getBoundingClientRect();
      k.width > 0 && k.height > 0 && (H = k.width / k.height);
    }
    const W = {
      direction: s,
      aspectRatio: H,
      ...C
    };
    return z.execute(e, dt, W).then((k) => {
      d || R(k);
    }), () => {
      d = !0;
    };
  }, [e, dt, z, s, C]);
  const je = (d) => {
    const H = d.target;
    if (!(H.closest(".sysflow-controls-panel") || H.closest(".sysflow-port-modal-backdrop") || H.closest(".sysflow-drawing-banner")) && (Zt.current.set(d.pointerId, {
      x: d.clientX,
      y: d.clientY,
      pointerType: d.pointerType
    }), Zt.current.size === 2)) {
      gt(), Ft(!1), Ht(null), Et.current = null;
      const W = Array.from(Zt.current.values()), k = Math.hypot(W[1].x - W[0].x, W[1].y - W[0].y) || 1, j = (W[0].x + W[1].x) / 2, nt = (W[0].y + W[1].y) / 2, lt = q(j, nt);
      Lt.current = {
        startDist: k,
        startZoom: _.zoom,
        worldMidX: lt.x,
        worldMidY: lt.y
      };
    }
  }, Je = (d) => {
    if (Zt.current.has(d.pointerId) && (Zt.current.set(d.pointerId, {
      x: d.clientX,
      y: d.clientY,
      pointerType: d.pointerType
    }), Lt.current && Zt.current.size === 2)) {
      d.stopPropagation();
      const H = Array.from(Zt.current.values()), W = Math.hypot(H[1].x - H[0].x, H[1].y - H[0].y) || 1, k = (H[0].x + H[1].x) / 2, j = (H[0].y + H[1].y) / 2, nt = Lt.current.startZoom * (W / Lt.current.startDist);
      it(
        Lt.current.worldMidX,
        Lt.current.worldMidY,
        k,
        j,
        nt
      );
    }
  }, ye = (d) => {
    if (Zt.current.delete(d.pointerId), Lt.current && Zt.current.size < 2)
      if (Lt.current = null, d.pointerType === "touch" && (Wt.current = null), Zt.current.size === 1) {
        const H = Array.from(Zt.current.values())[0];
        L(H.x, H.y), Ft(!0);
      } else
        gt(), Ft(!1);
  }, Ue = (d) => {
    if (Lt.current) return;
    const H = d.target, W = H === M.current || H.classList.contains("sysflow-viewport") || H.classList.contains("sysflow-dom-layer") || H.tagName.toLowerCase() === "svg";
    if (oe(d, W)) {
      d.currentTarget.setPointerCapture(d.pointerId), L(d.clientX, d.clientY), Ft(!0);
      return;
    }
    if (d.button === 0 && W) {
      d.currentTarget.setPointerCapture(d.pointerId);
      const k = q(d.clientX, d.clientY);
      Et.current = { x: d.clientX, y: d.clientY }, Be(d.clientX, d.clientY), Ht({
        startX: k.x,
        startY: k.y,
        currentX: k.x,
        currentY: k.y
      }), T || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, $e = (d) => {
    if (!Lt.current)
      if (d.pointerType !== "touch" && se(d.clientX, d.clientY), T && V && ot(q(d.clientX, d.clientY)), et.current)
        N(d.clientX, d.clientY);
      else if (rt) {
        const H = q(d.clientX, d.clientY);
        Ht(
          (W) => W ? { ...W, currentX: H.x, currentY: H.y } : null
        );
      } else !T && St && Ve(d);
  }, _e = (d) => {
    if (Nt.current = null, _t(!1), d.pointerType === "touch" && (Wt.current = null), d.currentTarget.hasPointerCapture(d.pointerId) && d.currentTarget.releasePointerCapture(d.pointerId), et.current && (gt(), Ft(!1)), rt) {
      const H = Math.min(rt.startX, rt.currentX), W = Math.min(rt.startY, rt.currentY), k = Math.max(rt.startX, rt.currentX), j = Math.max(rt.startY, rt.currentY), nt = Et.current, Kt = (nt ? Math.hypot(d.clientX - nt.x, d.clientY - nt.y) : 0) > 5 || k - H > 4 || j - W > 4;
      if (T) {
        if (!Kt)
          Vt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (V) {
          const pt = [];
          for (const [Gt, ft] of Object.entries(v.nodes))
            Gt !== V.nodeId && ft.x < k && ft.x + ft.width > H && ft.y < j && ft.y + ft.height > W && pt.push(Gt);
          pt.length > 0 && zt(V, pt);
        }
      } else if (Kt) {
        const pt = [];
        for (const [Gt, ft] of Object.entries(v.nodes))
          ft.x < k && ft.x + ft.width > H && ft.y < j && ft.y + ft.height > W && pt.push(Gt);
        for (const [Gt, ft] of Object.entries(v.containers))
          ft.x < k && ft.x + ft.width > H && ft.y < j && ft.y + ft.height > W && pt.push(Gt);
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: pt } });
      }
      Ht(null), Et.current = null;
    }
    !T && St && ne(d);
  }, qe = l ?? (C == null ? void 0 : C.mode) === "flow", tg = (y ?? l ?? (C == null ? void 0 : C.mode) === "flow") && !T, eg = Object.values(e.containers), gg = o === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", og = ie(() => ({
    outline: "none",
    ...Vg(w),
    ...I
  }), [w, I]);
  return /* @__PURE__ */ at(
    "div",
    {
      ref: M,
      className: `sysflow-canvas ${gg} ${T ? "sysflow-drawing-edge" : ""} ${Tt === "pan" || Xe ? "sysflow-tool-pan" : ""} ${We ? "sysflow-is-panning" : ""} ${X}`,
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
        P === "always" && !St && !rt && !V && (Wt.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ J(
          Yg,
          {
            graph: e,
            registerMeasureElement: D,
            nodeTypes: G,
            containerTypes: S
          }
        ),
        T && /* @__PURE__ */ J(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (d) => d.stopPropagation(),
            children: /* @__PURE__ */ J("span", { children: V ? `Source: "${((we = e.nodes[V.nodeId]) == null ? void 0 : we.label) || V.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
          }
        ),
        /* @__PURE__ */ at(
          "div",
          {
            className: "sysflow-controls-panel",
            onPointerDown: (d) => d.stopPropagation(),
            children: [
              /* @__PURE__ */ J(
                "button",
                {
                  type: "button",
                  onClick: (d) => {
                    d.currentTarget.blur(), ut();
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom In (+)",
                  children: "+"
                }
              ),
              /* @__PURE__ */ J(
                "button",
                {
                  type: "button",
                  onClick: (d) => {
                    d.currentTarget.blur(), mt();
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom Out (-)",
                  children: "−"
                }
              ),
              /* @__PURE__ */ J(
                "button",
                {
                  type: "button",
                  onClick: (d) => {
                    d.currentTarget.blur(), st(v);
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
              transform: `translate(${_.x}px, ${_.y}px) scale(${_.zoom})`
            },
            children: [
              rt && /* @__PURE__ */ J(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: `${Math.min(rt.startX, rt.currentX)}px`,
                    top: `${Math.min(rt.startY, rt.currentY)}px`,
                    width: `${Math.abs(rt.currentX - rt.startX)}px`,
                    height: `${Math.abs(rt.currentY - rt.startY)}px`,
                    backgroundColor: "color-mix(in srgb, var(--sysflow-node-selected, #aa9460) 15%, transparent)",
                    border: "1px dashed var(--sysflow-node-selected, #aa9460)",
                    borderRadius: "2px",
                    pointerEvents: "none",
                    zIndex: 90
                  }
                }
              ),
              T && jt && It && /* @__PURE__ */ at("svg", { className: "sysflow-edge-layer", style: { pointerEvents: "none", zIndex: 80 }, children: [
                /* @__PURE__ */ J(
                  "line",
                  {
                    x1: jt.x,
                    y1: jt.y,
                    x2: It.x,
                    y2: It.y,
                    stroke: "var(--sysflow-edge-selected, #38bdf8)",
                    strokeWidth: 2,
                    strokeDasharray: "6 4"
                  }
                ),
                /* @__PURE__ */ J(
                  "circle",
                  {
                    cx: jt.x,
                    cy: jt.y,
                    r: 4,
                    fill: "var(--sysflow-edge-selected, #38bdf8)"
                  }
                )
              ] }),
              /* @__PURE__ */ J(
                "div",
                {
                  className: "sysflow-containers-layer",
                  style: { position: "absolute", zIndex: 1, pointerEvents: "none" },
                  children: eg.map((d) => {
                    const H = v.containers[d.id];
                    if (!H) return null;
                    const W = Object.values(e.nodes).some((k) => k.parentId === d.id) || Object.values(e.containers).some((k) => k.parentId === d.id);
                    return /* @__PURE__ */ J(
                      Xg,
                      {
                        container: d,
                        layout: H,
                        selected: i.includes(d.id),
                        isHovered: Ne === d.id,
                        hasChildren: W,
                        customRenderer: d.type ? S == null ? void 0 : S[d.type] : void 0,
                        onToggleCollapse: (k, j) => {
                          T || t({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: k, collapsed: j }
                          });
                        },
                        onPointerDown: (k, j) => {
                          if (!oe(j, !1)) {
                            if (T) {
                              j.stopPropagation();
                              return;
                            }
                            he(k, j);
                          }
                        },
                        onClick: (k) => {
                          k.stopPropagation(), !(T || Tt === "pan" || Xt.current) && (fe() || t({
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
              /* @__PURE__ */ J(
                Qg,
                {
                  graph: e,
                  layout: v,
                  selectedIds: i,
                  direction: s,
                  showArrows: B,
                  routing: f,
                  portOptions: At,
                  enableEdgeQuickAdd: tg,
                  onInsertNodeOnEdge: ze,
                  onEdgeClick: (d) => {
                    T || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [d] } });
                  }
                }
              ),
              /* @__PURE__ */ J(
                "div",
                {
                  className: "sysflow-nodes-layer",
                  style: { position: "absolute", zIndex: 10, pointerEvents: "none" },
                  children: Object.values(e.nodes).map((d) => {
                    const H = v.nodes[d.id];
                    return H ? /* @__PURE__ */ J(
                      vg,
                      {
                        node: d,
                        layout: H,
                        direction: s,
                        edges: e.edges,
                        portOptions: At,
                        selected: i.includes(d.id),
                        isDrawingEdge: T,
                        isDrawingSource: (V == null ? void 0 : V.nodeId) === d.id,
                        customRenderer: d.type ? G == null ? void 0 : G[d.type] : void 0,
                        enableQuickAdd: qe,
                        onAddConnectedNode: Oe,
                        onPointerDown: (W, k) => {
                          oe(k, !1) || he(W, k);
                        },
                        onClick: (W) => {
                          if (W.stopPropagation(), !(Tt === "pan" || Xt.current) && !fe()) {
                            if (T) {
                              Fe(d, W.clientX, W.clientY);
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
              !T && St && /* @__PURE__ */ J(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${St.ghostPosition.x}px, ${St.ghostPosition.y}px)`,
                    width: `${((be = dt.get(St.draggedEntity.id)) == null ? void 0 : be.width) || 200}px`,
                    height: `${((me = dt.get(St.draggedEntity.id)) == null ? void 0 : me.height) || 64}px`
                  },
                  children: /* @__PURE__ */ at("div", { style: { padding: "8px 12px", fontWeight: 600 }, children: [
                    St.draggedEntity.label,
                    St.draggedEntities.length > 1 && /* @__PURE__ */ at("span", { style: { marginLeft: 8, opacity: 0.75, fontSize: "0.85em" }, children: [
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
        O && /* @__PURE__ */ J(
          "div",
          {
            className: "sysflow-port-modal-backdrop",
            onPointerDown: (d) => d.stopPropagation(),
            onClick: (d) => {
              d.stopPropagation(), ht(null);
            },
            children: /* @__PURE__ */ at(
              "div",
              {
                className: "sysflow-port-modal",
                onClick: (d) => d.stopPropagation(),
                children: [
                  /* @__PURE__ */ at("div", { className: "sysflow-port-modal-header", children: [
                    /* @__PURE__ */ J("h4", { style: { margin: 0, fontSize: 15 }, children: O.role === "source" ? "Select Source Port" : "Select Destination Port" }),
                    /* @__PURE__ */ at("span", { style: { fontSize: 12, color: "var(--sysflow-node-subtext)" }, children: [
                      "Node: ",
                      /* @__PURE__ */ J("strong", { children: O.node.label }),
                      O.remainingDestNodeIds && O.remainingDestNodeIds.length > 0 && /* @__PURE__ */ at(re, { children: [
                        " (",
                        O.remainingDestNodeIds.length,
                        " more queued)"
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ J("div", { className: "sysflow-port-modal-list", children: O.candidatePorts.map((d) => {
                    var H;
                    return /* @__PURE__ */ at(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-port-modal-option",
                        onClick: () => Re(d),
                        children: [
                          /* @__PURE__ */ J("span", { style: { fontWeight: 600 }, children: d.label }),
                          /* @__PURE__ */ at("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                            d.side ? `side: ${d.side}` : d.id,
                            (H = d.data) != null && H.busWidth ? ` • ${String(d.data.busWidth)}` : ""
                          ] })
                        ]
                      },
                      d.id
                    );
                  }) }),
                  /* @__PURE__ */ at("div", { className: "sysflow-port-modal-footer", children: [
                    O.role === "destination" && O.remainingDestNodeIds && O.remainingDestNodeIds.length > 0 && /* @__PURE__ */ J(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => {
                          const d = O.source, H = O.remainingDestNodeIds;
                          ht(null), zt(d, H);
                        },
                        children: "Skip Node"
                      }
                    ),
                    /* @__PURE__ */ J(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => ht(null),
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
  vg as GraphNode,
  Pg as GraphPortLayer,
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
