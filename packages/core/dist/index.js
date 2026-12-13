var Ig = Object.defineProperty;
var sg = (e, t, n) => t in e ? Ig(e, t, { enumerable: !0, configurable: !0, writable: !0, value: n }) : e[t] = n;
var Ot = (e, t, n) => sg(e, typeof t != "symbol" ? t + "" : t, n);
import { useState as ft, useRef as at, useCallback as et, useEffect as xt, useMemo as se } from "react";
import { jsxs as rt, jsx as j, Fragment as re } from "react/jsx-runtime";
function Cg(e, t, n, l) {
  const o = (f) => {
    const c = n.find(
      (u) => u.sourceId === t && u.sourcePortId === f || u.targetId === t && u.targetPortId === f
    );
    if (!c) return null;
    const C = c.sourceId === t ? c.targetId : c.sourceId, s = l[C];
    return s ? { x: s.x + s.width / 2, y: s.y + s.height / 2 } : null;
  };
  ["left", "right"].forEach((f) => {
    e[f].sort((c, C) => {
      var y, w;
      const s = ((y = o(c.id)) == null ? void 0 : y.y) ?? 0, u = ((w = o(C.id)) == null ? void 0 : w.y) ?? 0;
      return s - u;
    });
  }), ["top", "bottom"].forEach((f) => {
    e[f].sort((c, C) => {
      var y, w;
      const s = ((y = o(c.id)) == null ? void 0 : y.x) ?? 0, u = ((w = o(C.id)) == null ? void 0 : w.x) ?? 0;
      return s - u;
    });
  });
}
function ig(e, t, n, l, o, f) {
  if (!o || !f)
    return n ? "left" : "right";
  const c = l.find(
    (w) => n ? w.targetId === e && w.targetPortId === t : w.sourceId === e && w.sourcePortId === t
  );
  if (!c) return n ? "left" : "right";
  const C = n ? c.sourceId : c.targetId, s = o[C];
  if (!s) return n ? "left" : "right";
  const u = s.x + s.width / 2 - (f.x + f.width / 2), y = s.y + s.height / 2 - (f.y + f.height / 2);
  return Math.abs(u) > Math.abs(y) ? u > 0 ? "right" : "left" : y > 0 ? "bottom" : "top";
}
function zt(e, t, n = "LR", l, o) {
  const f = /* @__PURE__ */ new Map();
  if (!e || !t || !e.ports || e.ports.length === 0)
    return f;
  const c = (o == null ? void 0 : o.direction) || n, C = c === "TB" || c === "BT", s = (o == null ? void 0 : o.mode) || (C ? "strict-flow" : "perimeter-optimized"), u = l ? Array.isArray(l) ? l : Object.values(l) : [], y = {
    left: [],
    right: [],
    top: [],
    bottom: []
  }, w = new Set(
    u.filter((b) => b.targetId === e.id).map((b) => b.targetPortId)
  );
  new Set(
    u.filter((b) => b.sourceId === e.id).map((b) => b.sourcePortId)
  ), e.ports.forEach((b) => {
    let E = b.side || "auto";
    if (E !== "auto") {
      y[E].push(b);
      return;
    }
    if (s === "strict-flow") {
      const N = w.has(b.id) || b.label.toLowerCase().includes("in");
      switch (c) {
        case "BT":
          E = N ? "bottom" : "top";
          break;
        case "TB":
          E = N ? "top" : "bottom";
          break;
        case "RL":
          E = N ? "right" : "left";
          break;
        case "LR":
        default:
          E = N ? "left" : "right";
          break;
      }
    } else
      E = ig(
        e.id,
        b.id,
        w.has(b.id),
        u,
        o == null ? void 0 : o.nodeLayouts,
        t
      );
    y[E].push(b);
  }), s === "perimeter-optimized" && (o != null && o.nodeLayouts) && Cg(y, e.id, u, o.nodeLayouts);
  const Z = (b, E) => {
    const N = b.length;
    b.forEach((r, I) => {
      let S = 0, g = 0;
      E === "left" || E === "right" ? (g = t.height / (N + 1) * (I + 1), S = E === "left" ? 0 : t.width) : (S = t.width / (N + 1) * (I + 1), g = E === "top" ? 0 : t.height), f.set(r.id, {
        portId: r.id,
        side: E,
        localX: S,
        localY: g,
        worldX: t.x + S,
        worldY: t.y + g
      });
    });
  };
  return Z(y.left, "left"), Z(y.right, "right"), Z(y.top, "top"), Z(y.bottom, "bottom"), f;
}
function be(e) {
  const t = {}, n = (l) => {
    var f;
    const o = e.nodes[l];
    return new Set(((f = o == null ? void 0 : o.ports) == null ? void 0 : f.map((c) => c.id)) || []);
  };
  for (const [l, o] of Object.entries(e.edges)) {
    const f = n(o.sourceId), c = n(o.targetId), C = f.has(o.sourcePortId), s = c.has(o.targetPortId);
    C && s && (t[l] = o);
  }
  return {
    ...e,
    edges: t
  };
}
class ce {
  /**
   * Brandes-Kopf secondary-axis coordinate assignment.
   * Returns top-left secondary-axis coordinates for every node (including dummies).
   */
  static assignBrandesKopf(t) {
    const { layers: n, adjList: l, inAdjList: o, dummyIds: f, getBreadth: c, secondaryGap: C, getGap: s } = t, u = /* @__PURE__ */ new Map();
    if (n.length === 0) return u;
    const y = /* @__PURE__ */ new Map();
    n.forEach((g) => g.forEach((A, m) => y.set(A, m)));
    const w = (g, A) => f.has(g) && f.has(A), Z = /* @__PURE__ */ new Set();
    for (let g = 0; g < n.length - 1; g++) {
      const A = n[g], m = n[g + 1];
      let G = 0, a = 0;
      for (let p = 0; p < m.length; p++) {
        const h = m[p];
        let K = null;
        if (f.has(h)) {
          for (const i of o.get(h) || [])
            if (w(i, h)) {
              K = i;
              break;
            }
        }
        if (p === m.length - 1 || K !== null) {
          const i = K !== null ? y.get(K) : A.length - 1;
          for (let B = a; B <= p; B++) {
            const Y = m[B];
            for (const P of o.get(Y) || []) {
              const V = y.get(P);
              V !== void 0 && (V < G || V > i) && !w(P, Y) && Z.add(`${P}->${Y}`);
            }
          }
          a = p + 1, G = i;
        }
      }
    }
    const b = (g, A) => Z.has(`${g}->${A}`) || Z.has(`${A}->${g}`), E = (g, A) => {
      const m = s ? s(g, A) : C;
      return c(g) / 2 + m + c(A) / 2;
    }, N = (g, A) => {
      const m = g === "down" ? [...n] : [...n].reverse(), G = A === "left" ? m : m.map((H) => [...H].reverse()), a = g === "down" ? o : l, p = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map();
      G.forEach((H, W) => {
        H.forEach((x, Q) => {
          p.set(x, Q), h.set(x, W);
        });
      });
      const K = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
      for (const H of G)
        for (const W of H)
          K.set(W, W), i.set(W, W);
      for (let H = 1; H < G.length; H++) {
        const W = new Set(G[H - 1]);
        let x = -1;
        for (const Q of G[H]) {
          const J = Array.from(a.get(Q) || []).filter((T) => W.has(T)).sort((T, tt) => p.get(T) - p.get(tt)), v = J.length;
          if (v === 0) continue;
          const F = Math.floor((v - 1) / 2), st = Math.floor(v / 2), z = F === st ? [F] : [F, st];
          for (const T of z) {
            const tt = J[T], R = p.get(tt);
            if (i.get(Q) === Q && !b(tt, Q) && x < R) {
              i.set(tt, Q), K.set(Q, K.get(tt)), i.set(Q, K.get(Q)), x = R;
              break;
            }
          }
        }
      }
      const B = /* @__PURE__ */ new Map(), Y = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Map(), V = /* @__PURE__ */ new Map();
      for (const H of G)
        for (const W of H)
          B.set(W, W), Y.set(W, 1 / 0), K.get(W) === W && V.set(W, /* @__PURE__ */ new Set());
      const $ = (H) => {
        if (P.has(H)) return;
        P.set(H, 0);
        let W = H;
        do {
          const x = p.get(W);
          if (x > 0) {
            const Q = G[h.get(W)][x - 1], J = K.get(Q);
            $(J), B.get(H) === H && B.set(H, B.get(J));
            const v = E(Q, W);
            P.set(H, Math.max(P.get(H), P.get(J) + v)), J !== H && V.get(J).add(H);
          }
          W = i.get(W);
        } while (W !== H);
      };
      for (const H of G)
        for (const W of H)
          K.get(W) === W && $(W);
      const D = Array.from(V.keys()), _ = /* @__PURE__ */ new Set(), q = [], M = (H) => {
        if (!_.has(H)) {
          _.add(H);
          for (const W of V.get(H) || []) M(W);
          q.push(H);
        }
      };
      for (const H of D) M(H);
      for (const H of q) {
        if (V.get(H).size === 0) continue;
        let W = 1 / 0, x = H;
        do {
          const Q = G[h.get(x)], J = p.get(x);
          if (J < Q.length - 1) {
            const v = Q[J + 1], F = K.get(v);
            if (F !== H) {
              const st = P.get(F) - P.get(H) - E(x, v);
              W = Math.min(W, st);
            }
          }
          x = i.get(x);
        } while (x !== H);
        W > 0 && Number.isFinite(W) && (B.get(H) !== H || D.every((Q) => !V.get(Q).has(H))) && P.set(H, P.get(H) + W);
      }
      const U = /* @__PURE__ */ new Map();
      for (const H of G)
        for (const W of H) {
          const x = P.get(K.get(W));
          U.set(W, A === "left" ? x : -x);
        }
      return U;
    }, r = [
      { centers: N("down", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: N("down", "right"), hDir: "right", minL: 0, maxR: 0 },
      { centers: N("up", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: N("up", "right"), hDir: "right", minL: 0, maxR: 0 }
    ];
    let I = 1 / 0, S = r[0];
    for (const g of r) {
      let A = 1 / 0, m = -1 / 0;
      for (const [a, p] of g.centers.entries()) {
        const h = c(a) / 2;
        A = Math.min(A, p - h), m = Math.max(m, p + h);
      }
      g.minL = A, g.maxR = m;
      const G = m - A;
      G < I && (I = G, S = g);
    }
    for (const g of r) {
      const A = g.hDir === "left" ? S.minL - g.minL : S.maxR - g.maxR;
      if (A !== 0)
        for (const [m, G] of g.centers.entries())
          g.centers.set(m, G + A);
    }
    for (const g of n)
      for (const A of g) {
        const m = r.map((a) => a.centers.get(A)).sort((a, p) => a - p), G = (m[1] + m[2]) / 2;
        u.set(A, G - c(A) / 2);
      }
    return u;
  }
  static assignDynamicPortSides(t, n, l) {
    var f, c;
    const o = (C) => n[C] || l[C];
    for (const C of Object.values(t.edges)) {
      const s = o(C.sourceId), u = o(C.targetId);
      if (!s || !u) continue;
      const y = t.nodes[C.sourceId] || t.containers[C.sourceId], w = t.nodes[C.targetId] || t.containers[C.targetId], Z = u.x + u.width / 2 - (s.x + s.width / 2), b = u.y + u.height / 2 - (s.y + s.height / 2), E = Math.abs(Z) > Math.abs(b) * 1.25, N = (f = y == null ? void 0 : y.ports) == null ? void 0 : f.find((I) => I.id === C.sourcePortId);
      N && (!N.side || N.side === "auto") && (E ? N.side = Z >= 0 ? "right" : "left" : N.side = b >= 0 ? "bottom" : "top");
      const r = (c = w == null ? void 0 : w.ports) == null ? void 0 : c.find((I) => I.id === C.targetPortId);
      r && (!r.side || r.side === "auto") && (E ? r.side = Z >= 0 ? "left" : "right" : r.side = b >= 0 ? "top" : "bottom");
    }
  }
}
const Se = 22, Ke = 18, Ge = 38, Ce = 210, pe = 36, dg = 180, rg = 54, Ze = 260, Le = 160;
class le {
  static execute(t, n, l) {
    var r;
    const o = {}, f = {}, c = (I) => {
      var A, m, G, a, p;
      const S = !!t.containers[I], g = !!((A = t.containers[I]) != null && A.collapsed);
      return S && g ? { width: Ce, height: pe } : S && !g ? {
        width: ((m = l.get(I)) == null ? void 0 : m.width) || Ze,
        height: ((G = l.get(I)) == null ? void 0 : G.height) || Le
      } : {
        width: ((a = l.get(I)) == null ? void 0 : a.width) || dg,
        height: ((p = l.get(I)) == null ? void 0 : p.height) || rg
      };
    }, C = /* @__PURE__ */ new Map();
    for (const [I, S] of Object.entries(t.nodes)) {
      const g = S.parentId ?? null;
      C.has(g) || C.set(g, []), C.get(g).push(I);
    }
    for (const [I, S] of Object.entries(t.containers)) {
      const g = S.parentId ?? null;
      C.has(g) || C.set(g, []), C.get(g).push(I);
    }
    const s = le.getContainerDepths(t), u = Object.keys(t.containers).sort(
      (I, S) => (s.get(S) || 0) - (s.get(I) || 0)
    ), y = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Map(), Z = (I) => y.has(I) ? y.get(I) : c(I);
    for (const I of u) {
      if (!!((r = t.containers[I]) != null && r.collapsed)) {
        y.set(I, {
          width: Ce,
          height: pe
        });
        continue;
      }
      const g = C.get(I) || [];
      if (g.length === 0) {
        y.set(I, {
          width: Ze,
          height: Le
        });
        continue;
      }
      const A = n.arrange(I, g, t, Z);
      for (const a of A.boxes)
        w.set(a.id, a);
      const m = Math.max(A.width + Se * 2, Ce), G = A.height + Ge + Ke * 2;
      y.set(I, { width: m, height: G });
    }
    const b = C.get(null) || [];
    let E = [];
    b.length > 0 && (E = n.arrange(null, b, t, Z).boxes.map((S) => ({
      ...S,
      localX: S.localX + 60,
      localY: S.localY + 60
    })));
    const N = (I, S, g, A, m) => {
      var p;
      const G = !!t.containers[I], a = { id: I, x: S, y: g, width: A, height: m };
      if (G) {
        if (f[I] = a, (p = t.containers[I]) != null && p.collapsed) return;
        const h = S + Se, K = g + Ge + Ke, i = C.get(I) || [];
        for (const B of i) {
          const Y = w.get(B);
          Y && N(
            B,
            h + Y.localX,
            K + Y.localY,
            Y.width,
            Y.height
          );
        }
      } else
        o[I] = a;
    };
    for (const I of E)
      N(I.id, I.localX, I.localY, I.width, I.height);
    return ce.assignDynamicPortSides(t, o, f), { nodes: o, containers: f };
  }
  static getContainerDepths(t) {
    const n = /* @__PURE__ */ new Map(), l = (o) => {
      var C;
      if (n.has(o)) return n.get(o);
      const f = (C = t.containers[o]) == null ? void 0 : C.parentId;
      if (!f || !t.containers[f])
        return n.set(o, 0), 0;
      const c = 1 + l(f);
      return n.set(o, c), c;
    };
    for (const o of Object.keys(t.containers))
      l(o);
    return n;
  }
}
const Zt = 32, ke = 24;
class cg {
  constructor(t = 1.55) {
    this.targetAspect = t;
  }
  arrange(t, n, l, o) {
    if (n.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const f = n.map((C) => {
      const s = o(C);
      return { id: C, width: s.width, height: s.height };
    }), c = this.findBestTightPacking(f, this.targetAspect);
    return { width: c.width, height: c.height, boxes: c.boxes };
  }
  findBestTightPacking(t, n) {
    if (t.length === 1)
      return {
        width: t[0].width,
        height: t[0].height,
        boxes: [{ id: t[0].id, localX: 0, localY: 0, width: t[0].width, height: t[0].height }],
        score: 0
      };
    const l = t.reduce((w, Z) => w + Z.width * Z.height, 0), o = Math.max(...t.map((w) => w.width)), f = [...t].sort((w, Z) => Z.width - w.width), c = /* @__PURE__ */ new Set(), C = t.reduce((w, Z) => w + Z.width, 0) + (t.length - 1) * Zt;
    c.add(C), c.add(o);
    const s = Math.max(o, Math.sqrt(l * n));
    c.add(s), c.add(s * 0.85), c.add(s * 1.15);
    const u = Math.min(t.length, 6);
    for (let w = 2; w <= u; w++) {
      let Z = 0;
      for (let b = 0; b < w && b < f.length; b++)
        Z += f[b].width;
      Z += (w - 1) * Zt, Z >= o && c.add(Z);
    }
    let y = null;
    for (const w of c) {
      const Z = this.simulateSkylinePacking(t, w), b = Z.width * Z.height, E = Math.max(0, b - l), N = Z.width / Math.max(1, Z.height), r = Math.abs(Math.log(N / n)), I = E / l * 2 + r * 0.25;
      Z.score = I, (!y || I < y.score) && (y = Z);
    }
    return y;
  }
  simulateSkylinePacking(t, n) {
    const l = [...t].sort((s, u) => u.height - s.height), o = [{ x: 0, width: n, y: 0 }], f = [];
    for (const s of l) {
      let u = 1 / 0, y = -1;
      for (let I = 0; I < o.length; I++) {
        if (o[I].x + s.width > n) continue;
        let g = 0, A = 0;
        for (let m = I; m < o.length && A < s.width; m++)
          g = Math.max(g, o[m].y), A += o[m].width;
        g < u && (u = g, y = I);
      }
      if (y === -1) {
        const I = Math.max(...o.map((g) => g.y)), S = I === 0 ? 0 : I + ke;
        f.push({ id: s.id, localX: 0, localY: S, width: s.width, height: s.height }), o.length = 0, o.push({ x: 0, width: s.width + Zt, y: S + s.height }), n > s.width + Zt && o.push({
          x: s.width + Zt,
          width: n - (s.width + Zt),
          y: 0
        });
        continue;
      }
      const w = o[y].x, Z = u === 0 ? 0 : u + ke;
      f.push({ id: s.id, localX: w, localY: Z, width: s.width, height: s.height });
      const b = s.width + Zt, E = Z + s.height, N = { x: w, width: b, y: E }, r = [];
      for (const I of o)
        I.x + I.width <= w || I.x >= w + b ? r.push(I) : (I.x < w && r.push({ x: I.x, width: w - I.x, y: I.y }), I.x + I.width > w + b && r.push({
          x: w + b,
          width: I.x + I.width - (w + b),
          y: I.y
        }));
      r.push(N), r.sort((I, S) => I.x - S.x), o.length = 0, o.push(...r);
    }
    const c = Math.max(...f.map((s) => s.localX + s.width), 0), C = Math.max(...f.map((s) => s.localY + s.height), 0);
    return { width: c, height: C, boxes: f, score: 0 };
  }
}
class Ae {
  static decouple(t, n) {
    const l = Object.values(t.edges).filter(
      (o) => n.has(o.sourceId) && n.has(o.targetId)
    );
    return Ae.decoupleSubgraph(Array.from(n), l);
  }
  static decoupleSubgraph(t, n) {
    const l = new Set(t), o = /* @__PURE__ */ new Map();
    for (const u of t)
      o.set(u, /* @__PURE__ */ new Set());
    for (const u of n)
      u.sourceId !== u.targetId && l.has(u.sourceId) && l.has(u.targetId) && o.get(u.sourceId).add(u.targetId);
    const f = /* @__PURE__ */ new Set(), c = /* @__PURE__ */ new Set(), C = /* @__PURE__ */ new Set(), s = (u) => {
      f.add(u), c.add(u);
      const y = Array.from(o.get(u) || []);
      for (const w of y)
        f.has(w) ? c.has(w) && (o.get(u).delete(w), o.get(w).add(u), C.add(`${u}->${w}`)) : s(w);
      c.delete(u);
    };
    for (const u of t)
      f.has(u) || s(u);
    return {
      adjList: o,
      reversedEdges: C,
      allEntityIds: [...t]
    };
  }
}
class lg {
  static assignLayers(t, n, l = "asap") {
    var c;
    const o = /* @__PURE__ */ new Map();
    if (l === "alap") {
      const C = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map();
      for (const Z of t)
        C.set(Z, 0), s.set(Z, []);
      for (const [Z, b] of n.entries()) {
        C.set(Z, b.size);
        for (const E of b)
          (c = s.get(E)) == null || c.push(Z);
      }
      const u = /* @__PURE__ */ new Map(), y = t.filter((Z) => (C.get(Z) || 0) === 0);
      for (const Z of y) u.set(Z, 0);
      for (; y.length > 0; ) {
        const Z = y.shift(), b = u.get(Z) || 0;
        for (const E of s.get(Z) || []) {
          u.set(E, Math.max(u.get(E) || 0, b + 1));
          const N = (C.get(E) || 1) - 1;
          C.set(E, N), N === 0 && y.push(E);
        }
      }
      let w = 0;
      for (const Z of u.values()) w = Math.max(w, Z);
      for (const Z of t) {
        const b = u.get(Z) ?? w;
        o.set(Z, w - b);
      }
    } else {
      const C = /* @__PURE__ */ new Map();
      for (const u of t) C.set(u, 0);
      for (const u of n.values())
        for (const y of u)
          C.set(y, (C.get(y) || 0) + 1);
      const s = [];
      for (const u of t)
        (C.get(u) || 0) === 0 && (o.set(u, 0), s.push(u));
      for (; s.length > 0; ) {
        const u = s.shift(), y = o.get(u) || 0;
        for (const w of n.get(u) || []) {
          o.set(w, Math.max(o.get(w) ?? 0, y + 1));
          const Z = (C.get(w) || 1) - 1;
          C.set(w, Z), Z === 0 && s.push(w);
        }
      }
      for (const u of t)
        o.has(u) || o.set(u, 0);
    }
    const f = /* @__PURE__ */ new Map();
    for (const [C, s] of o.entries())
      f.has(s) || f.set(s, []), f.get(s).push(C);
    return f;
  }
}
const Ag = 70, Gt = 28, xe = 48, Ee = 60, Lt = 22, kt = 18, jt = 38, He = 210, ag = 36, ug = 260, fg = 160, hg = 180, yg = 54;
class Bg {
  static execute(t, n, l = {}) {
    const o = {}, f = {}, c = l.direction ?? "TB", C = c === "TB" || c === "BT", s = bg(t), u = [], y = /* @__PURE__ */ new Set();
    for (const g of Object.keys(t.nodes))
      de(g, t) || (u.push(g), y.add(g));
    for (const [g, A] of Object.entries(t.containers)) {
      if (de(g, t)) continue;
      const m = s.get(g) || [];
      (A.collapsed || m.length === 0) && (u.push(g), y.add(g));
    }
    if (u.length === 0)
      return { nodes: o, containers: f };
    const w = (g) => {
      var m, G, a, p;
      const A = t.containers[g];
      return A ? A.collapsed ? { width: He, height: ag } : {
        width: ((m = n.get(g)) == null ? void 0 : m.width) || ug,
        height: ((G = n.get(g)) == null ? void 0 : G.height) || fg
      } : {
        width: ((a = n.get(g)) == null ? void 0 : a.width) || hg,
        height: ((p = n.get(g)) == null ? void 0 : p.height) || yg
      };
    }, Z = [], b = /* @__PURE__ */ new Set();
    for (const g of Object.values(t.edges)) {
      const A = De(g.sourceId, y, s, t), m = De(g.targetId, y, s, t);
      if (A && m && A !== m) {
        const G = `${A}->${m}`;
        b.has(G) || (b.add(G), Z.push({ sourceId: A, targetId: m }));
      }
    }
    const E = mg(u, Z);
    let N = Ee, r = Ee;
    for (const g of E) {
      const A = new Set(g), m = Z.filter(
        (a) => A.has(a.sourceId) && A.has(a.targetId)
      ), G = wg(g, m, t, w, l);
      for (const a of G.boxes) {
        const p = {
          id: a.id,
          x: N + a.localX,
          y: r + a.localY,
          width: a.width,
          height: a.height
        };
        t.containers[a.id] ? f[a.id] = p : o[a.id] = p;
      }
      C ? N += G.width + xe : r += G.height + xe;
    }
    const I = Xe(t), S = Object.keys(t.containers).sort(
      (g, A) => (I.get(A) || 0) - (I.get(g) || 0)
    );
    for (const g of S) {
      const A = t.containers[g];
      if (!A || A.collapsed || de(g, t)) continue;
      const m = s.get(g) || [];
      if (m.length === 0) continue;
      let G = 1 / 0, a = 1 / 0, p = -1 / 0, h = -1 / 0;
      for (const K of m) {
        const i = o[K] || f[K];
        i && (G = Math.min(G, i.x), a = Math.min(a, i.y), p = Math.max(p, i.x + i.width), h = Math.max(h, i.y + i.height));
      }
      Number.isFinite(G) && (f[g] = {
        id: g,
        x: G - Lt,
        y: a - jt - kt,
        width: Math.max(p - G + Lt * 2, He),
        height: h - a + jt + kt * 2
      });
    }
    return ce.assignDynamicPortSides(t, o, f), { nodes: o, containers: f };
  }
}
function wg(e, t, n, l, o) {
  const f = o.direction ?? "TB", c = f === "TB" || f === "BT", C = f === "BT" || f === "RL", { adjList: s } = Ae.decoupleSubgraph(e, t), u = lg.assignLayers(
    e,
    s,
    C ? "alap" : "asap"
  ), y = /* @__PURE__ */ new Map();
  for (const [x, Q] of u.entries())
    for (const J of Q) y.set(J, x);
  const w = /* @__PURE__ */ new Set(), Z = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map(), E = /* @__PURE__ */ new Map(), N = (x) => {
    b.has(x) || b.set(x, /* @__PURE__ */ new Set()), E.has(x) || E.set(x, /* @__PURE__ */ new Set());
  };
  for (const x of e) N(x);
  let r = 0;
  for (const [x, Q] of s.entries()) {
    const J = y.get(x);
    for (const v of Q) {
      const F = y.get(v);
      if (F - J <= 1)
        b.get(x).add(v), E.get(v).add(x);
      else {
        const st = Sg(x, v, n, Z), z = st.length > 0 ? st[st.length - 1] : null;
        let T = x;
        const tt = r++;
        for (let R = J + 1; R < F; R++) {
          const ot = `__dummy_${tt}_${R}`;
          w.add(ot), Z.set(ot, z), N(ot), u.has(R) || u.set(R, []), u.get(R).push(ot), y.set(ot, R), b.get(T).add(ot), E.get(ot).add(T), T = ot;
        }
        b.get(T).add(v), E.get(v).add(T);
      }
    }
  }
  const I = Array.from(u.keys()).sort((x, Q) => x - Q), S = /* @__PURE__ */ new Map();
  for (const x of I) {
    const Q = u.get(x) || [], J = /* @__PURE__ */ new Map();
    Q.forEach((v, F) => J.set(v, F)), S.set(
      x,
      ie(Q, J, n, Z)
    );
  }
  for (let x = 0; x < 4; x++) {
    for (let Q = 1; Q < I.length; Q++) {
      const J = I[Q - 1], v = I[Q], F = /* @__PURE__ */ new Map();
      S.get(J).forEach((T, tt) => F.set(T, tt));
      const st = S.get(v), z = /* @__PURE__ */ new Map();
      st.forEach((T, tt) => {
        const R = Array.from(E.get(T) || []).filter((ot) => F.has(ot));
        if (R.length === 0)
          z.set(T, tt);
        else {
          const ot = R.reduce((lt, Ct) => lt + F.get(Ct), 0) / R.length;
          z.set(T, ot);
        }
      }), S.set(
        v,
        ie(st, z, n, Z)
      );
    }
    for (let Q = I.length - 2; Q >= 0; Q--) {
      const J = I[Q + 1], v = I[Q], F = /* @__PURE__ */ new Map();
      S.get(J).forEach((T, tt) => F.set(T, tt));
      const st = S.get(v), z = /* @__PURE__ */ new Map();
      st.forEach((T, tt) => {
        const R = Array.from(b.get(T) || []).filter((ot) => F.has(ot));
        if (R.length === 0)
          z.set(T, tt);
        else {
          const ot = R.reduce((lt, Ct) => lt + F.get(Ct), 0) / R.length;
          z.set(T, ot);
        }
      }), S.set(
        v,
        ie(st, z, n, Z)
      );
    }
  }
  const g = I.map((x) => S.get(x)), A = Math.max(0, (o.channelSpacing ?? Gt) - Gt), m = (x) => {
    if (w.has(x)) return A;
    const Q = l(x);
    return c ? Q.width : Q.height;
  }, G = c ? Lt : jt + kt, a = (x, Q) => {
    const J = Et(x, n, Z), v = Et(Q, n, Z);
    let F = 0;
    for (; F < J.length && F < v.length && J[F] === v[F]; )
      F++;
    const st = J.length - F + (v.length - F);
    return Gt + st * G;
  }, p = ce.assignBrandesKopf({
    layers: g,
    adjList: b,
    inAdjList: E,
    dummyIds: w,
    getBreadth: m,
    secondaryGap: Gt,
    getGap: a
  }), K = (C ? [...I].reverse() : I).filter(
    (x) => (S.get(x) || []).some((Q) => !w.has(Q))
  ), i = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map();
  for (let x = 0; x < K.length; x++) {
    const Q = K[x];
    for (const J of S.get(Q) || [])
      if (!w.has(J))
        for (const v of Et(J, n, Z)) {
          const F = i.get(v);
          F ? (F.minPIdx = Math.min(F.minPIdx, x), F.maxPIdx = Math.max(F.maxPIdx, x)) : i.set(v, { minPIdx: x, maxPIdx: x }), B.has(v) || B.set(v, []), B.get(v).push(J);
        }
  }
  const Y = K.map(
    (x) => (S.get(x) || []).filter((Q) => !w.has(Q))
  ), P = Xe(n), V = Array.from(i.keys()).sort(
    (x, Q) => (P.get(Q) || 0) - (P.get(x) || 0)
  ), $ = c ? Lt : jt + kt, D = c ? Lt : kt;
  for (let x = 0; x < 2; x++)
    for (const Q of V) {
      const J = i.get(Q), v = B.get(Q), F = new Set(v), st = () => {
        let tt = 1 / 0, R = -1 / 0;
        for (const ot of v) {
          const lt = p.get(ot) ?? 0;
          tt = Math.min(tt, lt), R = Math.max(R, lt + m(ot));
        }
        return { left: tt - $, right: R + D };
      };
      let z = 0, T = st();
      for (let tt = J.minPIdx; tt <= J.maxPIdx; tt++) {
        const R = Y[tt], ot = R.findIndex((lt) => F.has(lt));
        if (!(ot <= 0))
          for (let lt = 0; lt < ot; lt++) {
            const Ct = R[lt], nt = (p.get(Ct) ?? 0) + m(Ct);
            z = Math.max(z, nt + Gt - T.left);
          }
      }
      if (z > 0) {
        for (const tt of v)
          p.set(tt, (p.get(tt) ?? 0) + z);
        T = st();
      }
      for (let tt = J.minPIdx; tt <= J.maxPIdx; tt++) {
        const R = Y[tt];
        let ot = -1;
        for (let Ct = R.length - 1; Ct >= 0; Ct--)
          if (F.has(R[Ct])) {
            ot = Ct;
            break;
          }
        if (ot === -1 || ot === R.length - 1) continue;
        let lt = T.right + Gt;
        for (let Ct = ot + 1; Ct < R.length; Ct++) {
          const nt = R[Ct], Kt = p.get(nt) ?? 0;
          Kt < lt ? (p.set(nt, lt), lt += m(nt) + Gt) : lt = Kt + m(nt) + Gt;
        }
      }
    }
  let _ = 1 / 0;
  for (const x of e) {
    const Q = p.get(x);
    Q !== void 0 && (_ = Math.min(_, Q));
  }
  const q = Number.isFinite(_) && _ !== 0 ? -_ : 0, M = [];
  let U = 0;
  for (let x = 0; x < K.length; x++) {
    const Q = Y[x];
    let J = 0, v = 0;
    for (const T of Q) {
      const tt = Et(T, n, Z);
      let R = 0, ot = 0;
      for (const lt of tt) {
        const Ct = i.get(lt);
        (Ct == null ? void 0 : Ct.minPIdx) === x && R++, (Ct == null ? void 0 : Ct.maxPIdx) === x && ot++;
      }
      J = Math.max(J, R), v = Math.max(v, ot);
    }
    const F = c ? J * (jt + kt) : J * Lt, st = c ? v * kt : v * Lt;
    U += F;
    let z = 0;
    for (const T of Q) {
      const tt = l(T), R = c ? tt.height : tt.width, ot = (p.get(T) ?? 0) + q;
      M.push({
        id: T,
        localX: c ? ot : U,
        localY: c ? U : ot,
        width: tt.width,
        height: tt.height
      }), z = Math.max(z, R);
    }
    U += z + st + Ag;
  }
  const H = Math.max(...M.map((x) => x.localX + x.width), 0), W = Math.max(...M.map((x) => x.localY + x.height), 0);
  return { width: H, height: W, boxes: M };
}
function ie(e, t, n, l) {
  const o = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Set(), c = (s) => {
    var y;
    if (f.has(s)) return;
    f.add(s);
    const u = ((y = n.containers[s]) == null ? void 0 : y.parentId) ?? null;
    o.has(u) || o.set(u, []), o.get(u).push({ key: s, score: 0 });
  };
  for (const s of e) {
    const u = Et(s, n, l);
    for (const w of u) c(w);
    const y = u.length > 0 ? u[u.length - 1] : null;
    o.has(y) || o.set(y, []), o.get(y).push({
      key: s,
      leafId: s,
      score: t.get(s) ?? 0
    });
  }
  const C = (s) => {
    const y = (o.get(s) || []).map((b) => b.leafId ? { ids: [b.leafId], avgScore: b.score } : C(b.key));
    y.sort((b, E) => b.avgScore - E.avgScore);
    const w = y.flatMap((b) => b.ids), Z = y.length > 0 ? y.reduce((b, E) => b + E.avgScore, 0) / y.length : 0;
    return { ids: w, avgScore: Z };
  };
  return C(null).ids;
}
function mg(e, t) {
  const n = new Set(e), l = /* @__PURE__ */ new Map();
  for (const c of e) l.set(c, []);
  for (const c of t)
    !n.has(c.sourceId) || !n.has(c.targetId) || (l.get(c.sourceId).push(c.targetId), l.get(c.targetId).push(c.sourceId));
  const o = /* @__PURE__ */ new Set(), f = [];
  for (const c of e) {
    if (o.has(c)) continue;
    const C = [], s = [c];
    for (o.add(c); s.length > 0; ) {
      const u = s.shift();
      C.push(u);
      for (const y of l.get(u) || [])
        o.has(y) || (o.add(y), s.push(y));
    }
    f.push(C);
  }
  return f;
}
function De(e, t, n, l) {
  var f, c;
  let o = e;
  for (; o; ) {
    if (t.has(o)) return o;
    o = ((f = l.nodes[o]) == null ? void 0 : f.parentId) ?? ((c = l.containers[o]) == null ? void 0 : c.parentId) ?? null;
  }
  if (l.containers[e]) {
    const C = [...n.get(e) || []];
    for (; C.length > 0; ) {
      const s = C.shift();
      if (t.has(s)) return s;
      const u = n.get(s);
      u && C.push(...u);
    }
  }
  return null;
}
function de(e, t) {
  var l, o, f, c;
  let n = ((l = t.nodes[e]) == null ? void 0 : l.parentId) ?? ((o = t.containers[e]) == null ? void 0 : o.parentId) ?? null;
  for (; n; ) {
    if ((f = t.containers[n]) != null && f.collapsed) return !0;
    n = ((c = t.containers[n]) == null ? void 0 : c.parentId) ?? null;
  }
  return !1;
}
function bg(e) {
  const t = /* @__PURE__ */ new Map(), n = (l, o) => {
    t.has(l) || t.set(l, []), t.get(l).push(o);
  };
  for (const [l, o] of Object.entries(e.nodes)) n(o.parentId ?? null, l);
  for (const [l, o] of Object.entries(e.containers)) n(o.parentId ?? null, l);
  return t;
}
function Xe(e) {
  const t = /* @__PURE__ */ new Map(), n = (l) => {
    var c;
    if (t.has(l)) return t.get(l);
    const o = (c = e.containers[l]) == null ? void 0 : c.parentId;
    if (!o || !e.containers[o])
      return t.set(l, 0), 0;
    const f = 1 + n(o);
    return t.set(l, f), f;
  };
  for (const l of Object.keys(e.containers))
    n(l);
  return t;
}
function Et(e, t, n) {
  var f, c, C;
  const l = [];
  let o = n.has(e) ? n.get(e) : ((f = t.nodes[e]) == null ? void 0 : f.parentId) ?? ((c = t.containers[e]) == null ? void 0 : c.parentId) ?? null;
  for (; o; )
    l.push(o), o = ((C = t.containers[o]) == null ? void 0 : C.parentId) ?? null;
  return l.reverse();
}
function Sg(e, t, n, l) {
  const o = Et(e, n, l), f = Et(t, n, l), c = [];
  for (let C = 0; C < Math.min(o.length, f.length) && o[C] === f[C]; C++)
    c.push(o[C]);
  return c;
}
function Ye(e, t, n) {
  var f, c;
  let l = e, o = null;
  for (; l; )
    n.has(l) && (o = l), l = ((f = t.nodes[l]) == null ? void 0 : f.parentId) ?? ((c = t.containers[l]) == null ? void 0 : c.parentId) ?? void 0;
  return o ?? e;
}
class Kg {
  async execute(t, n, l) {
    const o = Object.values(t.containers), f = new Set(
      o.filter((y) => !!y.collapsed).map((y) => y.id)
    ), c = {};
    for (const [y, w] of Object.entries(t.edges)) {
      const Z = Ye(w.sourceId, t, f), b = Ye(w.targetId, t, f);
      Z !== b && (c[y] = {
        ...w,
        sourceId: Z,
        targetId: b
      });
    }
    const C = {
      ...t,
      edges: c
    }, s = Object.keys(t.containers).length;
    return (l != null && l.mode && l.mode !== "auto" ? l.mode : s > 0 ? "concurrent" : "flow") === "concurrent" ? le.execute(
      C,
      new cg((l == null ? void 0 : l.aspectRatio) ?? 1.55),
      n
    ) : Bg.execute(C, n, l);
  }
}
const ve = "Y2xhc3MgZHQgewogIC8qKgogICAqIEJyYW5kZXMtS29wZiBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlIGFzc2lnbm1lbnQuCiAgICogUmV0dXJucyB0b3AtbGVmdCBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlcyBmb3IgZXZlcnkgbm9kZSAoaW5jbHVkaW5nIGR1bW1pZXMpLgogICAqLwogIHN0YXRpYyBhc3NpZ25CcmFuZGVzS29wZih0KSB7CiAgICBjb25zdCB7IGxheWVyczogbywgYWRqTGlzdDogYywgaW5BZGpMaXN0OiBlLCBkdW1teUlkczogZiwgZ2V0QnJlYWR0aDogYSwgc2Vjb25kYXJ5R2FwOiBsLCBnZXRHYXA6IHMgfSA9IHQsIG4gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgaWYgKG8ubGVuZ3RoID09PSAwKSByZXR1cm4gbjsKICAgIGNvbnN0IHUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgby5mb3JFYWNoKChpKSA9PiBpLmZvckVhY2goKG0sIHApID0+IHUuc2V0KG0sIHApKSk7CiAgICBjb25zdCBnID0gKGksIG0pID0+IGYuaGFzKGkpICYmIGYuaGFzKG0pLCBoID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAobGV0IGkgPSAwOyBpIDwgby5sZW5ndGggLSAxOyBpKyspIHsKICAgICAgY29uc3QgbSA9IG9baV0sIHAgPSBvW2kgKyAxXTsKICAgICAgbGV0IHkgPSAwLCBBID0gMDsKICAgICAgZm9yIChsZXQgTSA9IDA7IE0gPCBwLmxlbmd0aDsgTSsrKSB7CiAgICAgICAgY29uc3QgVyA9IHBbTV07CiAgICAgICAgbGV0IEIgPSBudWxsOwogICAgICAgIGlmIChmLmhhcyhXKSkgewogICAgICAgICAgZm9yIChjb25zdCBfIG9mIGUuZ2V0KFcpIHx8IFtdKQogICAgICAgICAgICBpZiAoZyhfLCBXKSkgewogICAgICAgICAgICAgIEIgPSBfOwogICAgICAgICAgICAgIGJyZWFrOwogICAgICAgICAgICB9CiAgICAgICAgfQogICAgICAgIGlmIChNID09PSBwLmxlbmd0aCAtIDEgfHwgQiAhPT0gbnVsbCkgewogICAgICAgICAgY29uc3QgXyA9IEIgIT09IG51bGwgPyB1LmdldChCKSA6IG0ubGVuZ3RoIC0gMTsKICAgICAgICAgIGZvciAobGV0IFggPSBBOyBYIDw9IE07IFgrKykgewogICAgICAgICAgICBjb25zdCBGID0gcFtYXTsKICAgICAgICAgICAgZm9yIChjb25zdCAkIG9mIGUuZ2V0KEYpIHx8IFtdKSB7CiAgICAgICAgICAgICAgY29uc3QgVSA9IHUuZ2V0KCQpOwogICAgICAgICAgICAgIFUgIT09IHZvaWQgMCAmJiAoVSA8IHkgfHwgVSA+IF8pICYmICFnKCQsIEYpICYmIGguYWRkKGAkeyR9LT4ke0Z9YCk7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICAgIEEgPSBNICsgMSwgeSA9IF87CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICBjb25zdCB4ID0gKGksIG0pID0+IGguaGFzKGAke2l9LT4ke219YCkgfHwgaC5oYXMoYCR7bX0tPiR7aX1gKSwgVCA9IChpLCBtKSA9PiB7CiAgICAgIGNvbnN0IHAgPSBzID8gcyhpLCBtKSA6IGw7CiAgICAgIHJldHVybiBhKGkpIC8gMiArIHAgKyBhKG0pIC8gMjsKICAgIH0sIFIgPSAoaSwgbSkgPT4gewogICAgICBjb25zdCBwID0gaSA9PT0gImRvd24iID8gWy4uLm9dIDogWy4uLm9dLnJldmVyc2UoKSwgeSA9IG0gPT09ICJsZWZ0IiA/IHAgOiBwLm1hcCgoSSkgPT4gWy4uLkldLnJldmVyc2UoKSksIEEgPSBpID09PSAiZG93biIgPyBlIDogYywgTSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIFcgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICB5LmZvckVhY2goKEksIEUpID0+IHsKICAgICAgICBJLmZvckVhY2goKGQsIHcpID0+IHsKICAgICAgICAgIE0uc2V0KGQsIHcpLCBXLnNldChkLCBFKTsKICAgICAgICB9KTsKICAgICAgfSk7CiAgICAgIGNvbnN0IEIgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBfID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBJIG9mIHkpCiAgICAgICAgZm9yIChjb25zdCBFIG9mIEkpCiAgICAgICAgICBCLnNldChFLCBFKSwgXy5zZXQoRSwgRSk7CiAgICAgIGZvciAobGV0IEkgPSAxOyBJIDwgeS5sZW5ndGg7IEkrKykgewogICAgICAgIGNvbnN0IEUgPSBuZXcgU2V0KHlbSSAtIDFdKTsKICAgICAgICBsZXQgZCA9IC0xOwogICAgICAgIGZvciAoY29uc3QgdyBvZiB5W0ldKSB7CiAgICAgICAgICBjb25zdCBDID0gQXJyYXkuZnJvbShBLmdldCh3KSB8fCBbXSkuZmlsdGVyKCh2KSA9PiBFLmhhcyh2KSkuc29ydCgodiwgaykgPT4gTS5nZXQodikgLSBNLmdldChrKSksIFAgPSBDLmxlbmd0aDsKICAgICAgICAgIGlmIChQID09PSAwKSBjb250aW51ZTsKICAgICAgICAgIGNvbnN0IEQgPSBNYXRoLmZsb29yKChQIC0gMSkgLyAyKSwgWSA9IE1hdGguZmxvb3IoUCAvIDIpLCBqID0gRCA9PT0gWSA/IFtEXSA6IFtELCBZXTsKICAgICAgICAgIGZvciAoY29uc3QgdiBvZiBqKSB7CiAgICAgICAgICAgIGNvbnN0IGsgPSBDW3ZdLCBMID0gTS5nZXQoayk7CiAgICAgICAgICAgIGlmIChfLmdldCh3KSA9PT0gdyAmJiAheChrLCB3KSAmJiBkIDwgTCkgewogICAgICAgICAgICAgIF8uc2V0KGssIHcpLCBCLnNldCh3LCBCLmdldChrKSksIF8uc2V0KHcsIEIuZ2V0KHcpKSwgZCA9IEw7CiAgICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICB9CiAgICAgIH0KICAgICAgY29uc3QgWCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIEYgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCAkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgVSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgSSBvZiB5KQogICAgICAgIGZvciAoY29uc3QgRSBvZiBJKQogICAgICAgICAgWC5zZXQoRSwgRSksIEYuc2V0KEUsIDEgLyAwKSwgQi5nZXQoRSkgPT09IEUgJiYgVS5zZXQoRSwgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICAgIGNvbnN0IG90ID0gKEkpID0+IHsKICAgICAgICBpZiAoJC5oYXMoSSkpIHJldHVybjsKICAgICAgICAkLnNldChJLCAwKTsKICAgICAgICBsZXQgRSA9IEk7CiAgICAgICAgZG8gewogICAgICAgICAgY29uc3QgZCA9IE0uZ2V0KEUpOwogICAgICAgICAgaWYgKGQgPiAwKSB7CiAgICAgICAgICAgIGNvbnN0IHcgPSB5W1cuZ2V0KEUpXVtkIC0gMV0sIEMgPSBCLmdldCh3KTsKICAgICAgICAgICAgb3QoQyksIFguZ2V0KEkpID09PSBJICYmIFguc2V0KEksIFguZ2V0KEMpKTsKICAgICAgICAgICAgY29uc3QgUCA9IFQodywgRSk7CiAgICAgICAgICAgICQuc2V0KEksIE1hdGgubWF4KCQuZ2V0KEkpLCAkLmdldChDKSArIFApKSwgQyAhPT0gSSAmJiBVLmdldChDKS5hZGQoSSk7CiAgICAgICAgICB9CiAgICAgICAgICBFID0gXy5nZXQoRSk7CiAgICAgICAgfSB3aGlsZSAoRSAhPT0gSSk7CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgSSBvZiB5KQogICAgICAgIGZvciAoY29uc3QgRSBvZiBJKQogICAgICAgICAgQi5nZXQoRSkgPT09IEUgJiYgb3QoRSk7CiAgICAgIGNvbnN0IHN0ID0gQXJyYXkuZnJvbShVLmtleXMoKSksIHEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBjdCA9IFtdLCBWID0gKEkpID0+IHsKICAgICAgICBpZiAoIXEuaGFzKEkpKSB7CiAgICAgICAgICBxLmFkZChJKTsKICAgICAgICAgIGZvciAoY29uc3QgRSBvZiBVLmdldChJKSB8fCBbXSkgVihFKTsKICAgICAgICAgIGN0LnB1c2goSSk7CiAgICAgICAgfQogICAgICB9OwogICAgICBmb3IgKGNvbnN0IEkgb2Ygc3QpIFYoSSk7CiAgICAgIGZvciAoY29uc3QgSSBvZiBjdCkgewogICAgICAgIGlmIChVLmdldChJKS5zaXplID09PSAwKSBjb250aW51ZTsKICAgICAgICBsZXQgRSA9IDEgLyAwLCBkID0gSTsKICAgICAgICBkbyB7CiAgICAgICAgICBjb25zdCB3ID0geVtXLmdldChkKV0sIEMgPSBNLmdldChkKTsKICAgICAgICAgIGlmIChDIDwgdy5sZW5ndGggLSAxKSB7CiAgICAgICAgICAgIGNvbnN0IFAgPSB3W0MgKyAxXSwgRCA9IEIuZ2V0KFApOwogICAgICAgICAgICBpZiAoRCAhPT0gSSkgewogICAgICAgICAgICAgIGNvbnN0IFkgPSAkLmdldChEKSAtICQuZ2V0KEkpIC0gVChkLCBQKTsKICAgICAgICAgICAgICBFID0gTWF0aC5taW4oRSwgWSk7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICAgIGQgPSBfLmdldChkKTsKICAgICAgICB9IHdoaWxlIChkICE9PSBJKTsKICAgICAgICBFID4gMCAmJiBOdW1iZXIuaXNGaW5pdGUoRSkgJiYgKFguZ2V0KEkpICE9PSBJIHx8IHN0LmV2ZXJ5KCh3KSA9PiAhVS5nZXQodykuaGFzKEkpKSkgJiYgJC5zZXQoSSwgJC5nZXQoSSkgKyBFKTsKICAgICAgfQogICAgICBjb25zdCB6ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBJIG9mIHkpCiAgICAgICAgZm9yIChjb25zdCBFIG9mIEkpIHsKICAgICAgICAgIGNvbnN0IGQgPSAkLmdldChCLmdldChFKSk7CiAgICAgICAgICB6LnNldChFLCBtID09PSAibGVmdCIgPyBkIDogLWQpOwogICAgICAgIH0KICAgICAgcmV0dXJuIHo7CiAgICB9LCBOID0gWwogICAgICB7IGNlbnRlcnM6IFIoImRvd24iLCAibGVmdCIpLCBoRGlyOiAibGVmdCIsIG1pbkw6IDAsIG1heFI6IDAgfSwKICAgICAgeyBjZW50ZXJzOiBSKCJkb3duIiwgInJpZ2h0IiksIGhEaXI6ICJyaWdodCIsIG1pbkw6IDAsIG1heFI6IDAgfSwKICAgICAgeyBjZW50ZXJzOiBSKCJ1cCIsICJsZWZ0IiksIGhEaXI6ICJsZWZ0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IFIoInVwIiwgInJpZ2h0IiksIGhEaXI6ICJyaWdodCIsIG1pbkw6IDAsIG1heFI6IDAgfQogICAgXTsKICAgIGxldCByID0gMSAvIDAsIGIgPSBOWzBdOwogICAgZm9yIChjb25zdCBpIG9mIE4pIHsKICAgICAgbGV0IG0gPSAxIC8gMCwgcCA9IC0xIC8gMDsKICAgICAgZm9yIChjb25zdCBbQSwgTV0gb2YgaS5jZW50ZXJzLmVudHJpZXMoKSkgewogICAgICAgIGNvbnN0IFcgPSBhKEEpIC8gMjsKICAgICAgICBtID0gTWF0aC5taW4obSwgTSAtIFcpLCBwID0gTWF0aC5tYXgocCwgTSArIFcpOwogICAgICB9CiAgICAgIGkubWluTCA9IG0sIGkubWF4UiA9IHA7CiAgICAgIGNvbnN0IHkgPSBwIC0gbTsKICAgICAgeSA8IHIgJiYgKHIgPSB5LCBiID0gaSk7CiAgICB9CiAgICBmb3IgKGNvbnN0IGkgb2YgTikgewogICAgICBjb25zdCBtID0gaS5oRGlyID09PSAibGVmdCIgPyBiLm1pbkwgLSBpLm1pbkwgOiBiLm1heFIgLSBpLm1heFI7CiAgICAgIGlmIChtICE9PSAwKQogICAgICAgIGZvciAoY29uc3QgW3AsIHldIG9mIGkuY2VudGVycy5lbnRyaWVzKCkpCiAgICAgICAgICBpLmNlbnRlcnMuc2V0KHAsIHkgKyBtKTsKICAgIH0KICAgIGZvciAoY29uc3QgaSBvZiBvKQogICAgICBmb3IgKGNvbnN0IG0gb2YgaSkgewogICAgICAgIGNvbnN0IHAgPSBOLm1hcCgoQSkgPT4gQS5jZW50ZXJzLmdldChtKSkuc29ydCgoQSwgTSkgPT4gQSAtIE0pLCB5ID0gKHBbMV0gKyBwWzJdKSAvIDI7CiAgICAgICAgbi5zZXQobSwgeSAtIGEobSkgLyAyKTsKICAgICAgfQogICAgcmV0dXJuIG47CiAgfQogIHN0YXRpYyBhc3NpZ25EeW5hbWljUG9ydFNpZGVzKHQsIG8sIGMpIHsKICAgIHZhciBmLCBhOwogICAgY29uc3QgZSA9IChsKSA9PiBvW2xdIHx8IGNbbF07CiAgICBmb3IgKGNvbnN0IGwgb2YgT2JqZWN0LnZhbHVlcyh0LmVkZ2VzKSkgewogICAgICBjb25zdCBzID0gZShsLnNvdXJjZUlkKSwgbiA9IGUobC50YXJnZXRJZCk7CiAgICAgIGlmICghcyB8fCAhbikgY29udGludWU7CiAgICAgIGNvbnN0IHUgPSB0Lm5vZGVzW2wuc291cmNlSWRdIHx8IHQuY29udGFpbmVyc1tsLnNvdXJjZUlkXSwgZyA9IHQubm9kZXNbbC50YXJnZXRJZF0gfHwgdC5jb250YWluZXJzW2wudGFyZ2V0SWRdLCBoID0gbi54ICsgbi53aWR0aCAvIDIgLSAocy54ICsgcy53aWR0aCAvIDIpLCB4ID0gbi55ICsgbi5oZWlnaHQgLyAyIC0gKHMueSArIHMuaGVpZ2h0IC8gMiksIFQgPSBNYXRoLmFicyhoKSA+IE1hdGguYWJzKHgpICogMS4yNSwgUiA9IChmID0gdSA9PSBudWxsID8gdm9pZCAwIDogdS5wb3J0cykgPT0gbnVsbCA/IHZvaWQgMCA6IGYuZmluZCgocikgPT4gci5pZCA9PT0gbC5zb3VyY2VQb3J0SWQpOwogICAgICBSICYmICghUi5zaWRlIHx8IFIuc2lkZSA9PT0gImF1dG8iKSAmJiAoVCA/IFIuc2lkZSA9IGggPj0gMCA/ICJyaWdodCIgOiAibGVmdCIgOiBSLnNpZGUgPSB4ID49IDAgPyAiYm90dG9tIiA6ICJ0b3AiKTsKICAgICAgY29uc3QgTiA9IChhID0gZyA9PSBudWxsID8gdm9pZCAwIDogZy5wb3J0cykgPT0gbnVsbCA/IHZvaWQgMCA6IGEuZmluZCgocikgPT4gci5pZCA9PT0gbC50YXJnZXRQb3J0SWQpOwogICAgICBOICYmICghTi5zaWRlIHx8IE4uc2lkZSA9PT0gImF1dG8iKSAmJiAoVCA/IE4uc2lkZSA9IGggPj0gMCA/ICJsZWZ0IiA6ICJyaWdodCIgOiBOLnNpZGUgPSB4ID49IDAgPyAidG9wIiA6ICJib3R0b20iKTsKICAgIH0KICB9Cn0KY29uc3QgZ3QgPSAyMiwgdXQgPSAxOCwgd3QgPSAzOCwgcnQgPSAyMTAsIG10ID0gMzYsIGJ0ID0gMTgwLCBFdCA9IDU0LCBwdCA9IDI2MCwgeHQgPSAxNjA7CmNsYXNzIGx0IHsKICBzdGF0aWMgZXhlY3V0ZSh0LCBvLCBjKSB7CiAgICB2YXIgTjsKICAgIGNvbnN0IGUgPSB7fSwgZiA9IHt9LCBhID0gKHIpID0+IHsKICAgICAgdmFyIG0sIHAsIHksIEEsIE07CiAgICAgIGNvbnN0IGIgPSAhIXQuY29udGFpbmVyc1tyXSwgaSA9ICEhKChtID0gdC5jb250YWluZXJzW3JdKSAhPSBudWxsICYmIG0uY29sbGFwc2VkKTsKICAgICAgcmV0dXJuIGIgJiYgaSA/IHsgd2lkdGg6IHJ0LCBoZWlnaHQ6IG10IH0gOiBiICYmICFpID8gewogICAgICAgIHdpZHRoOiAoKHAgPSBjLmdldChyKSkgPT0gbnVsbCA/IHZvaWQgMCA6IHAud2lkdGgpIHx8IHB0LAogICAgICAgIGhlaWdodDogKCh5ID0gYy5nZXQocikpID09IG51bGwgPyB2b2lkIDAgOiB5LmhlaWdodCkgfHwgeHQKICAgICAgfSA6IHsKICAgICAgICB3aWR0aDogKChBID0gYy5nZXQocikpID09IG51bGwgPyB2b2lkIDAgOiBBLndpZHRoKSB8fCBidCwKICAgICAgICBoZWlnaHQ6ICgoTSA9IGMuZ2V0KHIpKSA9PSBudWxsID8gdm9pZCAwIDogTS5oZWlnaHQpIHx8IEV0CiAgICAgIH07CiAgICB9LCBsID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgW3IsIGJdIG9mIE9iamVjdC5lbnRyaWVzKHQubm9kZXMpKSB7CiAgICAgIGNvbnN0IGkgPSBiLnBhcmVudElkID8/IG51bGw7CiAgICAgIGwuaGFzKGkpIHx8IGwuc2V0KGksIFtdKSwgbC5nZXQoaSkucHVzaChyKTsKICAgIH0KICAgIGZvciAoY29uc3QgW3IsIGJdIG9mIE9iamVjdC5lbnRyaWVzKHQuY29udGFpbmVycykpIHsKICAgICAgY29uc3QgaSA9IGIucGFyZW50SWQgPz8gbnVsbDsKICAgICAgbC5oYXMoaSkgfHwgbC5zZXQoaSwgW10pLCBsLmdldChpKS5wdXNoKHIpOwogICAgfQogICAgY29uc3QgcyA9IGx0LmdldENvbnRhaW5lckRlcHRocyh0KSwgbiA9IE9iamVjdC5rZXlzKHQuY29udGFpbmVycykuc29ydCgKICAgICAgKHIsIGIpID0+IChzLmdldChiKSB8fCAwKSAtIChzLmdldChyKSB8fCAwKQogICAgKSwgdSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGcgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBoID0gKHIpID0+IHUuaGFzKHIpID8gdS5nZXQocikgOiBhKHIpOwogICAgZm9yIChjb25zdCByIG9mIG4pIHsKICAgICAgaWYgKCEhKChOID0gdC5jb250YWluZXJzW3JdKSAhPSBudWxsICYmIE4uY29sbGFwc2VkKSkgewogICAgICAgIHUuc2V0KHIsIHsKICAgICAgICAgIHdpZHRoOiBydCwKICAgICAgICAgIGhlaWdodDogbXQKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCBpID0gbC5nZXQocikgfHwgW107CiAgICAgIGlmIChpLmxlbmd0aCA9PT0gMCkgewogICAgICAgIHUuc2V0KHIsIHsKICAgICAgICAgIHdpZHRoOiBwdCwKICAgICAgICAgIGhlaWdodDogeHQKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCBtID0gby5hcnJhbmdlKHIsIGksIHQsIGgpOwogICAgICBmb3IgKGNvbnN0IEEgb2YgbS5ib3hlcykKICAgICAgICBnLnNldChBLmlkLCBBKTsKICAgICAgY29uc3QgcCA9IE1hdGgubWF4KG0ud2lkdGggKyBndCAqIDIsIHJ0KSwgeSA9IG0uaGVpZ2h0ICsgd3QgKyB1dCAqIDI7CiAgICAgIHUuc2V0KHIsIHsgd2lkdGg6IHAsIGhlaWdodDogeSB9KTsKICAgIH0KICAgIGNvbnN0IHggPSBsLmdldChudWxsKSB8fCBbXTsKICAgIGxldCBUID0gW107CiAgICB4Lmxlbmd0aCA+IDAgJiYgKFQgPSBvLmFycmFuZ2UobnVsbCwgeCwgdCwgaCkuYm94ZXMubWFwKChiKSA9PiAoewogICAgICAuLi5iLAogICAgICBsb2NhbFg6IGIubG9jYWxYICsgNjAsCiAgICAgIGxvY2FsWTogYi5sb2NhbFkgKyA2MAogICAgfSkpKTsKICAgIGNvbnN0IFIgPSAociwgYiwgaSwgbSwgcCkgPT4gewogICAgICB2YXIgTTsKICAgICAgY29uc3QgeSA9ICEhdC5jb250YWluZXJzW3JdLCBBID0geyBpZDogciwgeDogYiwgeTogaSwgd2lkdGg6IG0sIGhlaWdodDogcCB9OwogICAgICBpZiAoeSkgewogICAgICAgIGlmIChmW3JdID0gQSwgKE0gPSB0LmNvbnRhaW5lcnNbcl0pICE9IG51bGwgJiYgTS5jb2xsYXBzZWQpIHJldHVybjsKICAgICAgICBjb25zdCBXID0gYiArIGd0LCBCID0gaSArIHd0ICsgdXQsIF8gPSBsLmdldChyKSB8fCBbXTsKICAgICAgICBmb3IgKGNvbnN0IFggb2YgXykgewogICAgICAgICAgY29uc3QgRiA9IGcuZ2V0KFgpOwogICAgICAgICAgRiAmJiBSKAogICAgICAgICAgICBYLAogICAgICAgICAgICBXICsgRi5sb2NhbFgsCiAgICAgICAgICAgIEIgKyBGLmxvY2FsWSwKICAgICAgICAgICAgRi53aWR0aCwKICAgICAgICAgICAgRi5oZWlnaHQKICAgICAgICAgICk7CiAgICAgICAgfQogICAgICB9IGVsc2UKICAgICAgICBlW3JdID0gQTsKICAgIH07CiAgICBmb3IgKGNvbnN0IHIgb2YgVCkKICAgICAgUihyLmlkLCByLmxvY2FsWCwgci5sb2NhbFksIHIud2lkdGgsIHIuaGVpZ2h0KTsKICAgIHJldHVybiBkdC5hc3NpZ25EeW5hbWljUG9ydFNpZGVzKHQsIGUsIGYpLCB7IG5vZGVzOiBlLCBjb250YWluZXJzOiBmIH07CiAgfQogIHN0YXRpYyBnZXRDb250YWluZXJEZXB0aHModCkgewogICAgY29uc3QgbyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGMgPSAoZSkgPT4gewogICAgICB2YXIgbDsKICAgICAgaWYgKG8uaGFzKGUpKSByZXR1cm4gby5nZXQoZSk7CiAgICAgIGNvbnN0IGYgPSAobCA9IHQuY29udGFpbmVyc1tlXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGwucGFyZW50SWQ7CiAgICAgIGlmICghZiB8fCAhdC5jb250YWluZXJzW2ZdKQogICAgICAgIHJldHVybiBvLnNldChlLCAwKSwgMDsKICAgICAgY29uc3QgYSA9IDEgKyBjKGYpOwogICAgICByZXR1cm4gby5zZXQoZSwgYSksIGE7CiAgICB9OwogICAgZm9yIChjb25zdCBlIG9mIE9iamVjdC5rZXlzKHQuY29udGFpbmVycykpCiAgICAgIGMoZSk7CiAgICByZXR1cm4gbzsKICB9Cn0KY29uc3QgSiA9IDMyLCBJdCA9IDI0OwpjbGFzcyBEdCB7CiAgY29uc3RydWN0b3IodCA9IDEuNTUpIHsKICAgIHRoaXMudGFyZ2V0QXNwZWN0ID0gdDsKICB9CiAgYXJyYW5nZSh0LCBvLCBjLCBlKSB7CiAgICBpZiAoby5sZW5ndGggPT09IDApCiAgICAgIHJldHVybiB7IHdpZHRoOiAwLCBoZWlnaHQ6IDAsIGJveGVzOiBbXSB9OwogICAgY29uc3QgZiA9IG8ubWFwKChsKSA9PiB7CiAgICAgIGNvbnN0IHMgPSBlKGwpOwogICAgICByZXR1cm4geyBpZDogbCwgd2lkdGg6IHMud2lkdGgsIGhlaWdodDogcy5oZWlnaHQgfTsKICAgIH0pLCBhID0gdGhpcy5maW5kQmVzdFRpZ2h0UGFja2luZyhmLCB0aGlzLnRhcmdldEFzcGVjdCk7CiAgICByZXR1cm4geyB3aWR0aDogYS53aWR0aCwgaGVpZ2h0OiBhLmhlaWdodCwgYm94ZXM6IGEuYm94ZXMgfTsKICB9CiAgZmluZEJlc3RUaWdodFBhY2tpbmcodCwgbykgewogICAgaWYgKHQubGVuZ3RoID09PSAxKQogICAgICByZXR1cm4gewogICAgICAgIHdpZHRoOiB0WzBdLndpZHRoLAogICAgICAgIGhlaWdodDogdFswXS5oZWlnaHQsCiAgICAgICAgYm94ZXM6IFt7IGlkOiB0WzBdLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogMCwgd2lkdGg6IHRbMF0ud2lkdGgsIGhlaWdodDogdFswXS5oZWlnaHQgfV0sCiAgICAgICAgc2NvcmU6IDAKICAgICAgfTsKICAgIGNvbnN0IGMgPSB0LnJlZHVjZSgoZywgaCkgPT4gZyArIGgud2lkdGggKiBoLmhlaWdodCwgMCksIGUgPSBNYXRoLm1heCguLi50Lm1hcCgoZykgPT4gZy53aWR0aCkpLCBmID0gWy4uLnRdLnNvcnQoKGcsIGgpID0+IGgud2lkdGggLSBnLndpZHRoKSwgYSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIGwgPSB0LnJlZHVjZSgoZywgaCkgPT4gZyArIGgud2lkdGgsIDApICsgKHQubGVuZ3RoIC0gMSkgKiBKOwogICAgYS5hZGQobCksIGEuYWRkKGUpOwogICAgY29uc3QgcyA9IE1hdGgubWF4KGUsIE1hdGguc3FydChjICogbykpOwogICAgYS5hZGQocyksIGEuYWRkKHMgKiAwLjg1KSwgYS5hZGQocyAqIDEuMTUpOwogICAgY29uc3QgbiA9IE1hdGgubWluKHQubGVuZ3RoLCA2KTsKICAgIGZvciAobGV0IGcgPSAyOyBnIDw9IG47IGcrKykgewogICAgICBsZXQgaCA9IDA7CiAgICAgIGZvciAobGV0IHggPSAwOyB4IDwgZyAmJiB4IDwgZi5sZW5ndGg7IHgrKykKICAgICAgICBoICs9IGZbeF0ud2lkdGg7CiAgICAgIGggKz0gKGcgLSAxKSAqIEosIGggPj0gZSAmJiBhLmFkZChoKTsKICAgIH0KICAgIGxldCB1ID0gbnVsbDsKICAgIGZvciAoY29uc3QgZyBvZiBhKSB7CiAgICAgIGNvbnN0IGggPSB0aGlzLnNpbXVsYXRlU2t5bGluZVBhY2tpbmcodCwgZyksIHggPSBoLndpZHRoICogaC5oZWlnaHQsIFQgPSBNYXRoLm1heCgwLCB4IC0gYyksIFIgPSBoLndpZHRoIC8gTWF0aC5tYXgoMSwgaC5oZWlnaHQpLCBOID0gTWF0aC5hYnMoTWF0aC5sb2coUiAvIG8pKSwgciA9IFQgLyBjICogMiArIE4gKiAwLjI1OwogICAgICBoLnNjb3JlID0gciwgKCF1IHx8IHIgPCB1LnNjb3JlKSAmJiAodSA9IGgpOwogICAgfQogICAgcmV0dXJuIHU7CiAgfQogIHNpbXVsYXRlU2t5bGluZVBhY2tpbmcodCwgbykgewogICAgY29uc3QgYyA9IFsuLi50XS5zb3J0KChzLCBuKSA9PiBuLmhlaWdodCAtIHMuaGVpZ2h0KSwgZSA9IFt7IHg6IDAsIHdpZHRoOiBvLCB5OiAwIH1dLCBmID0gW107CiAgICBmb3IgKGNvbnN0IHMgb2YgYykgewogICAgICBsZXQgbiA9IDEgLyAwLCB1ID0gLTE7CiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgZS5sZW5ndGg7IHIrKykgewogICAgICAgIGlmIChlW3JdLnggKyBzLndpZHRoID4gbykgY29udGludWU7CiAgICAgICAgbGV0IGkgPSAwLCBtID0gMDsKICAgICAgICBmb3IgKGxldCBwID0gcjsgcCA8IGUubGVuZ3RoICYmIG0gPCBzLndpZHRoOyBwKyspCiAgICAgICAgICBpID0gTWF0aC5tYXgoaSwgZVtwXS55KSwgbSArPSBlW3BdLndpZHRoOwogICAgICAgIGkgPCBuICYmIChuID0gaSwgdSA9IHIpOwogICAgICB9CiAgICAgIGlmICh1ID09PSAtMSkgewogICAgICAgIGNvbnN0IHIgPSBNYXRoLm1heCguLi5lLm1hcCgoaSkgPT4gaS55KSksIGIgPSByID09PSAwID8gMCA6IHIgKyBJdDsKICAgICAgICBmLnB1c2goeyBpZDogcy5pZCwgbG9jYWxYOiAwLCBsb2NhbFk6IGIsIHdpZHRoOiBzLndpZHRoLCBoZWlnaHQ6IHMuaGVpZ2h0IH0pLCBlLmxlbmd0aCA9IDAsIGUucHVzaCh7IHg6IDAsIHdpZHRoOiBzLndpZHRoICsgSiwgeTogYiArIHMuaGVpZ2h0IH0pLCBvID4gcy53aWR0aCArIEogJiYgZS5wdXNoKHsKICAgICAgICAgIHg6IHMud2lkdGggKyBKLAogICAgICAgICAgd2lkdGg6IG8gLSAocy53aWR0aCArIEopLAogICAgICAgICAgeTogMAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGcgPSBlW3VdLngsIGggPSBuID09PSAwID8gMCA6IG4gKyBJdDsKICAgICAgZi5wdXNoKHsgaWQ6IHMuaWQsIGxvY2FsWDogZywgbG9jYWxZOiBoLCB3aWR0aDogcy53aWR0aCwgaGVpZ2h0OiBzLmhlaWdodCB9KTsKICAgICAgY29uc3QgeCA9IHMud2lkdGggKyBKLCBUID0gaCArIHMuaGVpZ2h0LCBSID0geyB4OiBnLCB3aWR0aDogeCwgeTogVCB9LCBOID0gW107CiAgICAgIGZvciAoY29uc3QgciBvZiBlKQogICAgICAgIHIueCArIHIud2lkdGggPD0gZyB8fCByLnggPj0gZyArIHggPyBOLnB1c2gocikgOiAoci54IDwgZyAmJiBOLnB1c2goeyB4OiByLngsIHdpZHRoOiBnIC0gci54LCB5OiByLnkgfSksIHIueCArIHIud2lkdGggPiBnICsgeCAmJiBOLnB1c2goewogICAgICAgICAgeDogZyArIHgsCiAgICAgICAgICB3aWR0aDogci54ICsgci53aWR0aCAtIChnICsgeCksCiAgICAgICAgICB5OiByLnkKICAgICAgICB9KSk7CiAgICAgIE4ucHVzaChSKSwgTi5zb3J0KChyLCBiKSA9PiByLnggLSBiLngpLCBlLmxlbmd0aCA9IDAsIGUucHVzaCguLi5OKTsKICAgIH0KICAgIGNvbnN0IGEgPSBNYXRoLm1heCguLi5mLm1hcCgocykgPT4gcy5sb2NhbFggKyBzLndpZHRoKSwgMCksIGwgPSBNYXRoLm1heCguLi5mLm1hcCgocykgPT4gcy5sb2NhbFkgKyBzLmhlaWdodCksIDApOwogICAgcmV0dXJuIHsgd2lkdGg6IGEsIGhlaWdodDogbCwgYm94ZXM6IGYsIHNjb3JlOiAwIH07CiAgfQp9CmNsYXNzIGZ0IHsKICBzdGF0aWMgZGVjb3VwbGUodCwgbykgewogICAgY29uc3QgYyA9IE9iamVjdC52YWx1ZXModC5lZGdlcykuZmlsdGVyKAogICAgICAoZSkgPT4gby5oYXMoZS5zb3VyY2VJZCkgJiYgby5oYXMoZS50YXJnZXRJZCkKICAgICk7CiAgICByZXR1cm4gZnQuZGVjb3VwbGVTdWJncmFwaChBcnJheS5mcm9tKG8pLCBjKTsKICB9CiAgc3RhdGljIGRlY291cGxlU3ViZ3JhcGgodCwgbykgewogICAgY29uc3QgYyA9IG5ldyBTZXQodCksIGUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBuIG9mIHQpCiAgICAgIGUuc2V0KG4sIC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCkpOwogICAgZm9yIChjb25zdCBuIG9mIG8pCiAgICAgIG4uc291cmNlSWQgIT09IG4udGFyZ2V0SWQgJiYgYy5oYXMobi5zb3VyY2VJZCkgJiYgYy5oYXMobi50YXJnZXRJZCkgJiYgZS5nZXQobi5zb3VyY2VJZCkuYWRkKG4udGFyZ2V0SWQpOwogICAgY29uc3QgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIGEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBsID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgcyA9IChuKSA9PiB7CiAgICAgIGYuYWRkKG4pLCBhLmFkZChuKTsKICAgICAgY29uc3QgdSA9IEFycmF5LmZyb20oZS5nZXQobikgfHwgW10pOwogICAgICBmb3IgKGNvbnN0IGcgb2YgdSkKICAgICAgICBmLmhhcyhnKSA/IGEuaGFzKGcpICYmIChlLmdldChuKS5kZWxldGUoZyksIGUuZ2V0KGcpLmFkZChuKSwgbC5hZGQoYCR7bn0tPiR7Z31gKSkgOiBzKGcpOwogICAgICBhLmRlbGV0ZShuKTsKICAgIH07CiAgICBmb3IgKGNvbnN0IG4gb2YgdCkKICAgICAgZi5oYXMobikgfHwgcyhuKTsKICAgIHJldHVybiB7CiAgICAgIGFkakxpc3Q6IGUsCiAgICAgIHJldmVyc2VkRWRnZXM6IGwsCiAgICAgIGFsbEVudGl0eUlkczogWy4uLnRdCiAgICB9OwogIH0KfQpjbGFzcyBrdCB7CiAgc3RhdGljIGFzc2lnbkxheWVycyh0LCBvLCBjID0gImFzYXAiKSB7CiAgICB2YXIgYTsKICAgIGNvbnN0IGUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgaWYgKGMgPT09ICJhbGFwIikgewogICAgICBjb25zdCBsID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgaCBvZiB0KQogICAgICAgIGwuc2V0KGgsIDApLCBzLnNldChoLCBbXSk7CiAgICAgIGZvciAoY29uc3QgW2gsIHhdIG9mIG8uZW50cmllcygpKSB7CiAgICAgICAgbC5zZXQoaCwgeC5zaXplKTsKICAgICAgICBmb3IgKGNvbnN0IFQgb2YgeCkKICAgICAgICAgIChhID0gcy5nZXQoVCkpID09IG51bGwgfHwgYS5wdXNoKGgpOwogICAgICB9CiAgICAgIGNvbnN0IG4gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCB1ID0gdC5maWx0ZXIoKGgpID0+IChsLmdldChoKSB8fCAwKSA9PT0gMCk7CiAgICAgIGZvciAoY29uc3QgaCBvZiB1KSBuLnNldChoLCAwKTsKICAgICAgZm9yICg7IHUubGVuZ3RoID4gMDsgKSB7CiAgICAgICAgY29uc3QgaCA9IHUuc2hpZnQoKSwgeCA9IG4uZ2V0KGgpIHx8IDA7CiAgICAgICAgZm9yIChjb25zdCBUIG9mIHMuZ2V0KGgpIHx8IFtdKSB7CiAgICAgICAgICBuLnNldChULCBNYXRoLm1heChuLmdldChUKSB8fCAwLCB4ICsgMSkpOwogICAgICAgICAgY29uc3QgUiA9IChsLmdldChUKSB8fCAxKSAtIDE7CiAgICAgICAgICBsLnNldChULCBSKSwgUiA9PT0gMCAmJiB1LnB1c2goVCk7CiAgICAgICAgfQogICAgICB9CiAgICAgIGxldCBnID0gMDsKICAgICAgZm9yIChjb25zdCBoIG9mIG4udmFsdWVzKCkpIGcgPSBNYXRoLm1heChnLCBoKTsKICAgICAgZm9yIChjb25zdCBoIG9mIHQpIHsKICAgICAgICBjb25zdCB4ID0gbi5nZXQoaCkgPz8gZzsKICAgICAgICBlLnNldChoLCBnIC0geCk7CiAgICAgIH0KICAgIH0gZWxzZSB7CiAgICAgIGNvbnN0IGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IG4gb2YgdCkgbC5zZXQobiwgMCk7CiAgICAgIGZvciAoY29uc3QgbiBvZiBvLnZhbHVlcygpKQogICAgICAgIGZvciAoY29uc3QgdSBvZiBuKQogICAgICAgICAgbC5zZXQodSwgKGwuZ2V0KHUpIHx8IDApICsgMSk7CiAgICAgIGNvbnN0IHMgPSBbXTsKICAgICAgZm9yIChjb25zdCBuIG9mIHQpCiAgICAgICAgKGwuZ2V0KG4pIHx8IDApID09PSAwICYmIChlLnNldChuLCAwKSwgcy5wdXNoKG4pKTsKICAgICAgZm9yICg7IHMubGVuZ3RoID4gMDsgKSB7CiAgICAgICAgY29uc3QgbiA9IHMuc2hpZnQoKSwgdSA9IGUuZ2V0KG4pIHx8IDA7CiAgICAgICAgZm9yIChjb25zdCBnIG9mIG8uZ2V0KG4pIHx8IFtdKSB7CiAgICAgICAgICBlLnNldChnLCBNYXRoLm1heChlLmdldChnKSA/PyAwLCB1ICsgMSkpOwogICAgICAgICAgY29uc3QgaCA9IChsLmdldChnKSB8fCAxKSAtIDE7CiAgICAgICAgICBsLnNldChnLCBoKSwgaCA9PT0gMCAmJiBzLnB1c2goZyk7CiAgICAgICAgfQogICAgICB9CiAgICAgIGZvciAoY29uc3QgbiBvZiB0KQogICAgICAgIGUuaGFzKG4pIHx8IGUuc2V0KG4sIDApOwogICAgfQogICAgY29uc3QgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IFtsLCBzXSBvZiBlLmVudHJpZXMoKSkKICAgICAgZi5oYXMocykgfHwgZi5zZXQocywgW10pLCBmLmdldChzKS5wdXNoKGwpOwogICAgcmV0dXJuIGY7CiAgfQp9CmNvbnN0IEx0ID0gNzAsIEsgPSAyOCwgeXQgPSA0OCwgTXQgPSA2MCwgUSA9IDIyLCBaID0gMTgsIG50ID0gMzgsIFB0ID0gMjEwLCBUdCA9IDM2LCB2dCA9IDI2MCwgT3QgPSAxNjAsIF90ID0gMTgwLCBOdCA9IDU0OwpjbGFzcyBSdCB7CiAgc3RhdGljIGV4ZWN1dGUodCwgbywgYyA9IHt9KSB7CiAgICBjb25zdCBlID0ge30sIGYgPSB7fSwgYSA9IGMuZGlyZWN0aW9uID8/ICJUQiIsIGwgPSBhID09PSAiVEIiIHx8IGEgPT09ICJCVCIsIHMgPSBZdCh0KSwgbiA9IFtdLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAoY29uc3QgaSBvZiBPYmplY3Qua2V5cyh0Lm5vZGVzKSkKICAgICAgYXQoaSwgdCkgfHwgKG4ucHVzaChpKSwgdS5hZGQoaSkpOwogICAgZm9yIChjb25zdCBbaSwgbV0gb2YgT2JqZWN0LmVudHJpZXModC5jb250YWluZXJzKSkgewogICAgICBpZiAoYXQoaSwgdCkpIGNvbnRpbnVlOwogICAgICBjb25zdCBwID0gcy5nZXQoaSkgfHwgW107CiAgICAgIChtLmNvbGxhcHNlZCB8fCBwLmxlbmd0aCA9PT0gMCkgJiYgKG4ucHVzaChpKSwgdS5hZGQoaSkpOwogICAgfQogICAgaWYgKG4ubGVuZ3RoID09PSAwKQogICAgICByZXR1cm4geyBub2RlczogZSwgY29udGFpbmVyczogZiB9OwogICAgY29uc3QgZyA9IChpKSA9PiB7CiAgICAgIHZhciBwLCB5LCBBLCBNOwogICAgICBjb25zdCBtID0gdC5jb250YWluZXJzW2ldOwogICAgICByZXR1cm4gbSA/IG0uY29sbGFwc2VkID8geyB3aWR0aDogUHQsIGhlaWdodDogVHQgfSA6IHsKICAgICAgICB3aWR0aDogKChwID0gby5nZXQoaSkpID09IG51bGwgPyB2b2lkIDAgOiBwLndpZHRoKSB8fCB2dCwKICAgICAgICBoZWlnaHQ6ICgoeSA9IG8uZ2V0KGkpKSA9PSBudWxsID8gdm9pZCAwIDogeS5oZWlnaHQpIHx8IE90CiAgICAgIH0gOiB7CiAgICAgICAgd2lkdGg6ICgoQSA9IG8uZ2V0KGkpKSA9PSBudWxsID8gdm9pZCAwIDogQS53aWR0aCkgfHwgX3QsCiAgICAgICAgaGVpZ2h0OiAoKE0gPSBvLmdldChpKSkgPT0gbnVsbCA/IHZvaWQgMCA6IE0uaGVpZ2h0KSB8fCBOdAogICAgICB9OwogICAgfSwgaCA9IFtdLCB4ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgIGZvciAoY29uc3QgaSBvZiBPYmplY3QudmFsdWVzKHQuZWRnZXMpKSB7CiAgICAgIGNvbnN0IG0gPSBTdChpLnNvdXJjZUlkLCB1LCBzLCB0KSwgcCA9IFN0KGkudGFyZ2V0SWQsIHUsIHMsIHQpOwogICAgICBpZiAobSAmJiBwICYmIG0gIT09IHApIHsKICAgICAgICBjb25zdCB5ID0gYCR7bX0tPiR7cH1gOwogICAgICAgIHguaGFzKHkpIHx8ICh4LmFkZCh5KSwgaC5wdXNoKHsgc291cmNlSWQ6IG0sIHRhcmdldElkOiBwIH0pKTsKICAgICAgfQogICAgfQogICAgY29uc3QgVCA9IEh0KG4sIGgpOwogICAgbGV0IFIgPSBNdCwgTiA9IE10OwogICAgZm9yIChjb25zdCBpIG9mIFQpIHsKICAgICAgY29uc3QgbSA9IG5ldyBTZXQoaSksIHAgPSBoLmZpbHRlcigKICAgICAgICAoQSkgPT4gbS5oYXMoQS5zb3VyY2VJZCkgJiYgbS5oYXMoQS50YXJnZXRJZCkKICAgICAgKSwgeSA9IEJ0KGksIHAsIHQsIGcsIGMpOwogICAgICBmb3IgKGNvbnN0IEEgb2YgeS5ib3hlcykgewogICAgICAgIGNvbnN0IE0gPSB7CiAgICAgICAgICBpZDogQS5pZCwKICAgICAgICAgIHg6IFIgKyBBLmxvY2FsWCwKICAgICAgICAgIHk6IE4gKyBBLmxvY2FsWSwKICAgICAgICAgIHdpZHRoOiBBLndpZHRoLAogICAgICAgICAgaGVpZ2h0OiBBLmhlaWdodAogICAgICAgIH07CiAgICAgICAgdC5jb250YWluZXJzW0EuaWRdID8gZltBLmlkXSA9IE0gOiBlW0EuaWRdID0gTTsKICAgICAgfQogICAgICBsID8gUiArPSB5LndpZHRoICsgeXQgOiBOICs9IHkuaGVpZ2h0ICsgeXQ7CiAgICB9CiAgICBjb25zdCByID0gQ3QodCksIGIgPSBPYmplY3Qua2V5cyh0LmNvbnRhaW5lcnMpLnNvcnQoCiAgICAgIChpLCBtKSA9PiAoci5nZXQobSkgfHwgMCkgLSAoci5nZXQoaSkgfHwgMCkKICAgICk7CiAgICBmb3IgKGNvbnN0IGkgb2YgYikgewogICAgICBjb25zdCBtID0gdC5jb250YWluZXJzW2ldOwogICAgICBpZiAoIW0gfHwgbS5jb2xsYXBzZWQgfHwgYXQoaSwgdCkpIGNvbnRpbnVlOwogICAgICBjb25zdCBwID0gcy5nZXQoaSkgfHwgW107CiAgICAgIGlmIChwLmxlbmd0aCA9PT0gMCkgY29udGludWU7CiAgICAgIGxldCB5ID0gMSAvIDAsIEEgPSAxIC8gMCwgTSA9IC0xIC8gMCwgVyA9IC0xIC8gMDsKICAgICAgZm9yIChjb25zdCBCIG9mIHApIHsKICAgICAgICBjb25zdCBfID0gZVtCXSB8fCBmW0JdOwogICAgICAgIF8gJiYgKHkgPSBNYXRoLm1pbih5LCBfLngpLCBBID0gTWF0aC5taW4oQSwgXy55KSwgTSA9IE1hdGgubWF4KE0sIF8ueCArIF8ud2lkdGgpLCBXID0gTWF0aC5tYXgoVywgXy55ICsgXy5oZWlnaHQpKTsKICAgICAgfQogICAgICBOdW1iZXIuaXNGaW5pdGUoeSkgJiYgKGZbaV0gPSB7CiAgICAgICAgaWQ6IGksCiAgICAgICAgeDogeSAtIFEsCiAgICAgICAgeTogQSAtIG50IC0gWiwKICAgICAgICB3aWR0aDogTWF0aC5tYXgoTSAtIHkgKyBRICogMiwgUHQpLAogICAgICAgIGhlaWdodDogVyAtIEEgKyBudCArIFogKiAyCiAgICAgIH0pOwogICAgfQogICAgcmV0dXJuIGR0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXModCwgZSwgZiksIHsgbm9kZXM6IGUsIGNvbnRhaW5lcnM6IGYgfTsKICB9Cn0KZnVuY3Rpb24gQnQoUywgdCwgbywgYywgZSkgewogIGNvbnN0IGYgPSBlLmRpcmVjdGlvbiA/PyAiVEIiLCBhID0gZiA9PT0gIlRCIiB8fCBmID09PSAiQlQiLCBsID0gZiA9PT0gIkJUIiB8fCBmID09PSAiUkwiLCB7IGFkakxpc3Q6IHMgfSA9IGZ0LmRlY291cGxlU3ViZ3JhcGgoUywgdCksIG4gPSBrdC5hc3NpZ25MYXllcnMoCiAgICBTLAogICAgcywKICAgIGwgPyAiYWxhcCIgOiAiYXNhcCIKICApLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IFtkLCB3XSBvZiBuLmVudHJpZXMoKSkKICAgIGZvciAoY29uc3QgQyBvZiB3KSB1LnNldChDLCBkKTsKICBjb25zdCBnID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgaCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHggPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBUID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgUiA9IChkKSA9PiB7CiAgICB4LmhhcyhkKSB8fCB4LnNldChkLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKSwgVC5oYXMoZCkgfHwgVC5zZXQoZCwgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgfTsKICBmb3IgKGNvbnN0IGQgb2YgUykgUihkKTsKICBsZXQgTiA9IDA7CiAgZm9yIChjb25zdCBbZCwgd10gb2Ygcy5lbnRyaWVzKCkpIHsKICAgIGNvbnN0IEMgPSB1LmdldChkKTsKICAgIGZvciAoY29uc3QgUCBvZiB3KSB7CiAgICAgIGNvbnN0IEQgPSB1LmdldChQKTsKICAgICAgaWYgKEQgLSBDIDw9IDEpCiAgICAgICAgeC5nZXQoZCkuYWRkKFApLCBULmdldChQKS5hZGQoZCk7CiAgICAgIGVsc2UgewogICAgICAgIGNvbnN0IFkgPSBqdChkLCBQLCBvLCBoKSwgaiA9IFkubGVuZ3RoID4gMCA/IFlbWS5sZW5ndGggLSAxXSA6IG51bGw7CiAgICAgICAgbGV0IHYgPSBkOwogICAgICAgIGNvbnN0IGsgPSBOKys7CiAgICAgICAgZm9yIChsZXQgTCA9IEMgKyAxOyBMIDwgRDsgTCsrKSB7CiAgICAgICAgICBjb25zdCBPID0gYF9fZHVtbXlfJHtrfV8ke0x9YDsKICAgICAgICAgIGcuYWRkKE8pLCBoLnNldChPLCBqKSwgUihPKSwgbi5oYXMoTCkgfHwgbi5zZXQoTCwgW10pLCBuLmdldChMKS5wdXNoKE8pLCB1LnNldChPLCBMKSwgeC5nZXQodikuYWRkKE8pLCBULmdldChPKS5hZGQodiksIHYgPSBPOwogICAgICAgIH0KICAgICAgICB4LmdldCh2KS5hZGQoUCksIFQuZ2V0KFApLmFkZCh2KTsKICAgICAgfQogICAgfQogIH0KICBjb25zdCByID0gQXJyYXkuZnJvbShuLmtleXMoKSkuc29ydCgoZCwgdykgPT4gZCAtIHcpLCBiID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IGQgb2YgcikgewogICAgY29uc3QgdyA9IG4uZ2V0KGQpIHx8IFtdLCBDID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIHcuZm9yRWFjaCgoUCwgRCkgPT4gQy5zZXQoUCwgRCkpLCBiLnNldCgKICAgICAgZCwKICAgICAgaXQodywgQywgbywgaCkKICAgICk7CiAgfQogIGZvciAobGV0IGQgPSAwOyBkIDwgNDsgZCsrKSB7CiAgICBmb3IgKGxldCB3ID0gMTsgdyA8IHIubGVuZ3RoOyB3KyspIHsKICAgICAgY29uc3QgQyA9IHJbdyAtIDFdLCBQID0gclt3XSwgRCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGIuZ2V0KEMpLmZvckVhY2goKHYsIGspID0+IEQuc2V0KHYsIGspKTsKICAgICAgY29uc3QgWSA9IGIuZ2V0KFApLCBqID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgWS5mb3JFYWNoKCh2LCBrKSA9PiB7CiAgICAgICAgY29uc3QgTCA9IEFycmF5LmZyb20oVC5nZXQodikgfHwgW10pLmZpbHRlcigoTykgPT4gRC5oYXMoTykpOwogICAgICAgIGlmIChMLmxlbmd0aCA9PT0gMCkKICAgICAgICAgIGouc2V0KHYsIGspOwogICAgICAgIGVsc2UgewogICAgICAgICAgY29uc3QgTyA9IEwucmVkdWNlKChHLCBIKSA9PiBHICsgRC5nZXQoSCksIDApIC8gTC5sZW5ndGg7CiAgICAgICAgICBqLnNldCh2LCBPKTsKICAgICAgICB9CiAgICAgIH0pLCBiLnNldCgKICAgICAgICBQLAogICAgICAgIGl0KFksIGosIG8sIGgpCiAgICAgICk7CiAgICB9CiAgICBmb3IgKGxldCB3ID0gci5sZW5ndGggLSAyOyB3ID49IDA7IHctLSkgewogICAgICBjb25zdCBDID0gclt3ICsgMV0sIFAgPSByW3ddLCBEID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgYi5nZXQoQykuZm9yRWFjaCgodiwgaykgPT4gRC5zZXQodiwgaykpOwogICAgICBjb25zdCBZID0gYi5nZXQoUCksIGogPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBZLmZvckVhY2goKHYsIGspID0+IHsKICAgICAgICBjb25zdCBMID0gQXJyYXkuZnJvbSh4LmdldCh2KSB8fCBbXSkuZmlsdGVyKChPKSA9PiBELmhhcyhPKSk7CiAgICAgICAgaWYgKEwubGVuZ3RoID09PSAwKQogICAgICAgICAgai5zZXQodiwgayk7CiAgICAgICAgZWxzZSB7CiAgICAgICAgICBjb25zdCBPID0gTC5yZWR1Y2UoKEcsIEgpID0+IEcgKyBELmdldChIKSwgMCkgLyBMLmxlbmd0aDsKICAgICAgICAgIGouc2V0KHYsIE8pOwogICAgICAgIH0KICAgICAgfSksIGIuc2V0KAogICAgICAgIFAsCiAgICAgICAgaXQoWSwgaiwgbywgaCkKICAgICAgKTsKICAgIH0KICB9CiAgY29uc3QgaSA9IHIubWFwKChkKSA9PiBiLmdldChkKSksIG0gPSBNYXRoLm1heCgwLCAoZS5jaGFubmVsU3BhY2luZyA/PyBLKSAtIEspLCBwID0gKGQpID0+IHsKICAgIGlmIChnLmhhcyhkKSkgcmV0dXJuIG07CiAgICBjb25zdCB3ID0gYyhkKTsKICAgIHJldHVybiBhID8gdy53aWR0aCA6IHcuaGVpZ2h0OwogIH0sIHkgPSBhID8gUSA6IG50ICsgWiwgQSA9IChkLCB3KSA9PiB7CiAgICBjb25zdCBDID0gdHQoZCwgbywgaCksIFAgPSB0dCh3LCBvLCBoKTsKICAgIGxldCBEID0gMDsKICAgIGZvciAoOyBEIDwgQy5sZW5ndGggJiYgRCA8IFAubGVuZ3RoICYmIENbRF0gPT09IFBbRF07ICkKICAgICAgRCsrOwogICAgY29uc3QgWSA9IEMubGVuZ3RoIC0gRCArIChQLmxlbmd0aCAtIEQpOwogICAgcmV0dXJuIEsgKyBZICogeTsKICB9LCBNID0gZHQuYXNzaWduQnJhbmRlc0tvcGYoewogICAgbGF5ZXJzOiBpLAogICAgYWRqTGlzdDogeCwKICAgIGluQWRqTGlzdDogVCwKICAgIGR1bW15SWRzOiBnLAogICAgZ2V0QnJlYWR0aDogcCwKICAgIHNlY29uZGFyeUdhcDogSywKICAgIGdldEdhcDogQQogIH0pLCBCID0gKGwgPyBbLi4ucl0ucmV2ZXJzZSgpIDogcikuZmlsdGVyKAogICAgKGQpID0+IChiLmdldChkKSB8fCBbXSkuc29tZSgodykgPT4gIWcuaGFzKHcpKQogICksIF8gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBYID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGxldCBkID0gMDsgZCA8IEIubGVuZ3RoOyBkKyspIHsKICAgIGNvbnN0IHcgPSBCW2RdOwogICAgZm9yIChjb25zdCBDIG9mIGIuZ2V0KHcpIHx8IFtdKQogICAgICBpZiAoIWcuaGFzKEMpKQogICAgICAgIGZvciAoY29uc3QgUCBvZiB0dChDLCBvLCBoKSkgewogICAgICAgICAgY29uc3QgRCA9IF8uZ2V0KFApOwogICAgICAgICAgRCA/IChELm1pblBJZHggPSBNYXRoLm1pbihELm1pblBJZHgsIGQpLCBELm1heFBJZHggPSBNYXRoLm1heChELm1heFBJZHgsIGQpKSA6IF8uc2V0KFAsIHsgbWluUElkeDogZCwgbWF4UElkeDogZCB9KSwgWC5oYXMoUCkgfHwgWC5zZXQoUCwgW10pLCBYLmdldChQKS5wdXNoKEMpOwogICAgICAgIH0KICB9CiAgY29uc3QgRiA9IEIubWFwKAogICAgKGQpID0+IChiLmdldChkKSB8fCBbXSkuZmlsdGVyKCh3KSA9PiAhZy5oYXModykpCiAgKSwgJCA9IEN0KG8pLCBVID0gQXJyYXkuZnJvbShfLmtleXMoKSkuc29ydCgKICAgIChkLCB3KSA9PiAoJC5nZXQodykgfHwgMCkgLSAoJC5nZXQoZCkgfHwgMCkKICApLCBvdCA9IGEgPyBRIDogbnQgKyBaLCBzdCA9IGEgPyBRIDogWjsKICBmb3IgKGxldCBkID0gMDsgZCA8IDI7IGQrKykKICAgIGZvciAoY29uc3QgdyBvZiBVKSB7CiAgICAgIGNvbnN0IEMgPSBfLmdldCh3KSwgUCA9IFguZ2V0KHcpLCBEID0gbmV3IFNldChQKSwgWSA9ICgpID0+IHsKICAgICAgICBsZXQgayA9IDEgLyAwLCBMID0gLTEgLyAwOwogICAgICAgIGZvciAoY29uc3QgTyBvZiBQKSB7CiAgICAgICAgICBjb25zdCBHID0gTS5nZXQoTykgPz8gMDsKICAgICAgICAgIGsgPSBNYXRoLm1pbihrLCBHKSwgTCA9IE1hdGgubWF4KEwsIEcgKyBwKE8pKTsKICAgICAgICB9CiAgICAgICAgcmV0dXJuIHsgbGVmdDogayAtIG90LCByaWdodDogTCArIHN0IH07CiAgICAgIH07CiAgICAgIGxldCBqID0gMCwgdiA9IFkoKTsKICAgICAgZm9yIChsZXQgayA9IEMubWluUElkeDsgayA8PSBDLm1heFBJZHg7IGsrKykgewogICAgICAgIGNvbnN0IEwgPSBGW2tdLCBPID0gTC5maW5kSW5kZXgoKEcpID0+IEQuaGFzKEcpKTsKICAgICAgICBpZiAoIShPIDw9IDApKQogICAgICAgICAgZm9yIChsZXQgRyA9IDA7IEcgPCBPOyBHKyspIHsKICAgICAgICAgICAgY29uc3QgSCA9IExbR10sIGV0ID0gKE0uZ2V0KEgpID8/IDApICsgcChIKTsKICAgICAgICAgICAgaiA9IE1hdGgubWF4KGosIGV0ICsgSyAtIHYubGVmdCk7CiAgICAgICAgICB9CiAgICAgIH0KICAgICAgaWYgKGogPiAwKSB7CiAgICAgICAgZm9yIChjb25zdCBrIG9mIFApCiAgICAgICAgICBNLnNldChrLCAoTS5nZXQoaykgPz8gMCkgKyBqKTsKICAgICAgICB2ID0gWSgpOwogICAgICB9CiAgICAgIGZvciAobGV0IGsgPSBDLm1pblBJZHg7IGsgPD0gQy5tYXhQSWR4OyBrKyspIHsKICAgICAgICBjb25zdCBMID0gRltrXTsKICAgICAgICBsZXQgTyA9IC0xOwogICAgICAgIGZvciAobGV0IEggPSBMLmxlbmd0aCAtIDE7IEggPj0gMDsgSC0tKQogICAgICAgICAgaWYgKEQuaGFzKExbSF0pKSB7CiAgICAgICAgICAgIE8gPSBIOwogICAgICAgICAgICBicmVhazsKICAgICAgICAgIH0KICAgICAgICBpZiAoTyA9PT0gLTEgfHwgTyA9PT0gTC5sZW5ndGggLSAxKSBjb250aW51ZTsKICAgICAgICBsZXQgRyA9IHYucmlnaHQgKyBLOwogICAgICAgIGZvciAobGV0IEggPSBPICsgMTsgSCA8IEwubGVuZ3RoOyBIKyspIHsKICAgICAgICAgIGNvbnN0IGV0ID0gTFtIXSwgaHQgPSBNLmdldChldCkgPz8gMDsKICAgICAgICAgIGh0IDwgRyA/IChNLnNldChldCwgRyksIEcgKz0gcChldCkgKyBLKSA6IEcgPSBodCArIHAoZXQpICsgSzsKICAgICAgICB9CiAgICAgIH0KICAgIH0KICBsZXQgcSA9IDEgLyAwOwogIGZvciAoY29uc3QgZCBvZiBTKSB7CiAgICBjb25zdCB3ID0gTS5nZXQoZCk7CiAgICB3ICE9PSB2b2lkIDAgJiYgKHEgPSBNYXRoLm1pbihxLCB3KSk7CiAgfQogIGNvbnN0IGN0ID0gTnVtYmVyLmlzRmluaXRlKHEpICYmIHEgIT09IDAgPyAtcSA6IDAsIFYgPSBbXTsKICBsZXQgeiA9IDA7CiAgZm9yIChsZXQgZCA9IDA7IGQgPCBCLmxlbmd0aDsgZCsrKSB7CiAgICBjb25zdCB3ID0gRltkXTsKICAgIGxldCBDID0gMCwgUCA9IDA7CiAgICBmb3IgKGNvbnN0IHYgb2YgdykgewogICAgICBjb25zdCBrID0gdHQodiwgbywgaCk7CiAgICAgIGxldCBMID0gMCwgTyA9IDA7CiAgICAgIGZvciAoY29uc3QgRyBvZiBrKSB7CiAgICAgICAgY29uc3QgSCA9IF8uZ2V0KEcpOwogICAgICAgIChIID09IG51bGwgPyB2b2lkIDAgOiBILm1pblBJZHgpID09PSBkICYmIEwrKywgKEggPT0gbnVsbCA/IHZvaWQgMCA6IEgubWF4UElkeCkgPT09IGQgJiYgTysrOwogICAgICB9CiAgICAgIEMgPSBNYXRoLm1heChDLCBMKSwgUCA9IE1hdGgubWF4KFAsIE8pOwogICAgfQogICAgY29uc3QgRCA9IGEgPyBDICogKG50ICsgWikgOiBDICogUSwgWSA9IGEgPyBQICogWiA6IFAgKiBROwogICAgeiArPSBEOwogICAgbGV0IGogPSAwOwogICAgZm9yIChjb25zdCB2IG9mIHcpIHsKICAgICAgY29uc3QgayA9IGModiksIEwgPSBhID8gay5oZWlnaHQgOiBrLndpZHRoLCBPID0gKE0uZ2V0KHYpID8/IDApICsgY3Q7CiAgICAgIFYucHVzaCh7CiAgICAgICAgaWQ6IHYsCiAgICAgICAgbG9jYWxYOiBhID8gTyA6IHosCiAgICAgICAgbG9jYWxZOiBhID8geiA6IE8sCiAgICAgICAgd2lkdGg6IGsud2lkdGgsCiAgICAgICAgaGVpZ2h0OiBrLmhlaWdodAogICAgICB9KSwgaiA9IE1hdGgubWF4KGosIEwpOwogICAgfQogICAgeiArPSBqICsgWSArIEx0OwogIH0KICBjb25zdCBJID0gTWF0aC5tYXgoLi4uVi5tYXAoKGQpID0+IGQubG9jYWxYICsgZC53aWR0aCksIDApLCBFID0gTWF0aC5tYXgoLi4uVi5tYXAoKGQpID0+IGQubG9jYWxZICsgZC5oZWlnaHQpLCAwKTsKICByZXR1cm4geyB3aWR0aDogSSwgaGVpZ2h0OiBFLCBib3hlczogViB9Owp9CmZ1bmN0aW9uIGl0KFMsIHQsIG8sIGMpIHsKICBjb25zdCBlID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIGEgPSAocykgPT4gewogICAgdmFyIHU7CiAgICBpZiAoZi5oYXMocykpIHJldHVybjsKICAgIGYuYWRkKHMpOwogICAgY29uc3QgbiA9ICgodSA9IG8uY29udGFpbmVyc1tzXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHUucGFyZW50SWQpID8/IG51bGw7CiAgICBlLmhhcyhuKSB8fCBlLnNldChuLCBbXSksIGUuZ2V0KG4pLnB1c2goeyBrZXk6IHMsIHNjb3JlOiAwIH0pOwogIH07CiAgZm9yIChjb25zdCBzIG9mIFMpIHsKICAgIGNvbnN0IG4gPSB0dChzLCBvLCBjKTsKICAgIGZvciAoY29uc3QgZyBvZiBuKSBhKGcpOwogICAgY29uc3QgdSA9IG4ubGVuZ3RoID4gMCA/IG5bbi5sZW5ndGggLSAxXSA6IG51bGw7CiAgICBlLmhhcyh1KSB8fCBlLnNldCh1LCBbXSksIGUuZ2V0KHUpLnB1c2goewogICAgICBrZXk6IHMsCiAgICAgIGxlYWZJZDogcywKICAgICAgc2NvcmU6IHQuZ2V0KHMpID8/IDAKICAgIH0pOwogIH0KICBjb25zdCBsID0gKHMpID0+IHsKICAgIGNvbnN0IHUgPSAoZS5nZXQocykgfHwgW10pLm1hcCgoeCkgPT4geC5sZWFmSWQgPyB7IGlkczogW3gubGVhZklkXSwgYXZnU2NvcmU6IHguc2NvcmUgfSA6IGwoeC5rZXkpKTsKICAgIHUuc29ydCgoeCwgVCkgPT4geC5hdmdTY29yZSAtIFQuYXZnU2NvcmUpOwogICAgY29uc3QgZyA9IHUuZmxhdE1hcCgoeCkgPT4geC5pZHMpLCBoID0gdS5sZW5ndGggPiAwID8gdS5yZWR1Y2UoKHgsIFQpID0+IHggKyBULmF2Z1Njb3JlLCAwKSAvIHUubGVuZ3RoIDogMDsKICAgIHJldHVybiB7IGlkczogZywgYXZnU2NvcmU6IGggfTsKICB9OwogIHJldHVybiBsKG51bGwpLmlkczsKfQpmdW5jdGlvbiBIdChTLCB0KSB7CiAgY29uc3QgbyA9IG5ldyBTZXQoUyksIGMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogIGZvciAoY29uc3QgYSBvZiBTKSBjLnNldChhLCBbXSk7CiAgZm9yIChjb25zdCBhIG9mIHQpCiAgICAhby5oYXMoYS5zb3VyY2VJZCkgfHwgIW8uaGFzKGEudGFyZ2V0SWQpIHx8IChjLmdldChhLnNvdXJjZUlkKS5wdXNoKGEudGFyZ2V0SWQpLCBjLmdldChhLnRhcmdldElkKS5wdXNoKGEuc291cmNlSWQpKTsKICBjb25zdCBlID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgZiA9IFtdOwogIGZvciAoY29uc3QgYSBvZiBTKSB7CiAgICBpZiAoZS5oYXMoYSkpIGNvbnRpbnVlOwogICAgY29uc3QgbCA9IFtdLCBzID0gW2FdOwogICAgZm9yIChlLmFkZChhKTsgcy5sZW5ndGggPiAwOyApIHsKICAgICAgY29uc3QgbiA9IHMuc2hpZnQoKTsKICAgICAgbC5wdXNoKG4pOwogICAgICBmb3IgKGNvbnN0IHUgb2YgYy5nZXQobikgfHwgW10pCiAgICAgICAgZS5oYXModSkgfHwgKGUuYWRkKHUpLCBzLnB1c2godSkpOwogICAgfQogICAgZi5wdXNoKGwpOwogIH0KICByZXR1cm4gZjsKfQpmdW5jdGlvbiBTdChTLCB0LCBvLCBjKSB7CiAgdmFyIGYsIGE7CiAgbGV0IGUgPSBTOwogIGZvciAoOyBlOyApIHsKICAgIGlmICh0LmhhcyhlKSkgcmV0dXJuIGU7CiAgICBlID0gKChmID0gYy5ub2Rlc1tlXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpID8/ICgoYSA9IGMuY29udGFpbmVyc1tlXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGEucGFyZW50SWQpID8/IG51bGw7CiAgfQogIGlmIChjLmNvbnRhaW5lcnNbU10pIHsKICAgIGNvbnN0IGwgPSBbLi4uby5nZXQoUykgfHwgW11dOwogICAgZm9yICg7IGwubGVuZ3RoID4gMDsgKSB7CiAgICAgIGNvbnN0IHMgPSBsLnNoaWZ0KCk7CiAgICAgIGlmICh0LmhhcyhzKSkgcmV0dXJuIHM7CiAgICAgIGNvbnN0IG4gPSBvLmdldChzKTsKICAgICAgbiAmJiBsLnB1c2goLi4ubik7CiAgICB9CiAgfQogIHJldHVybiBudWxsOwp9CmZ1bmN0aW9uIGF0KFMsIHQpIHsKICB2YXIgYywgZSwgZiwgYTsKICBsZXQgbyA9ICgoYyA9IHQubm9kZXNbU10pID09IG51bGwgPyB2b2lkIDAgOiBjLnBhcmVudElkKSA/PyAoKGUgPSB0LmNvbnRhaW5lcnNbU10pID09IG51bGwgPyB2b2lkIDAgOiBlLnBhcmVudElkKSA/PyBudWxsOwogIGZvciAoOyBvOyApIHsKICAgIGlmICgoZiA9IHQuY29udGFpbmVyc1tvXSkgIT0gbnVsbCAmJiBmLmNvbGxhcHNlZCkgcmV0dXJuICEwOwogICAgbyA9ICgoYSA9IHQuY29udGFpbmVyc1tvXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGEucGFyZW50SWQpID8/IG51bGw7CiAgfQogIHJldHVybiAhMTsKfQpmdW5jdGlvbiBZdChTKSB7CiAgY29uc3QgdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIG8gPSAoYywgZSkgPT4gewogICAgdC5oYXMoYykgfHwgdC5zZXQoYywgW10pLCB0LmdldChjKS5wdXNoKGUpOwogIH07CiAgZm9yIChjb25zdCBbYywgZV0gb2YgT2JqZWN0LmVudHJpZXMoUy5ub2RlcykpIG8oZS5wYXJlbnRJZCA/PyBudWxsLCBjKTsKICBmb3IgKGNvbnN0IFtjLCBlXSBvZiBPYmplY3QuZW50cmllcyhTLmNvbnRhaW5lcnMpKSBvKGUucGFyZW50SWQgPz8gbnVsbCwgYyk7CiAgcmV0dXJuIHQ7Cn0KZnVuY3Rpb24gQ3QoUykgewogIGNvbnN0IHQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBvID0gKGMpID0+IHsKICAgIHZhciBhOwogICAgaWYgKHQuaGFzKGMpKSByZXR1cm4gdC5nZXQoYyk7CiAgICBjb25zdCBlID0gKGEgPSBTLmNvbnRhaW5lcnNbY10pID09IG51bGwgPyB2b2lkIDAgOiBhLnBhcmVudElkOwogICAgaWYgKCFlIHx8ICFTLmNvbnRhaW5lcnNbZV0pCiAgICAgIHJldHVybiB0LnNldChjLCAwKSwgMDsKICAgIGNvbnN0IGYgPSAxICsgbyhlKTsKICAgIHJldHVybiB0LnNldChjLCBmKSwgZjsKICB9OwogIGZvciAoY29uc3QgYyBvZiBPYmplY3Qua2V5cyhTLmNvbnRhaW5lcnMpKQogICAgbyhjKTsKICByZXR1cm4gdDsKfQpmdW5jdGlvbiB0dChTLCB0LCBvKSB7CiAgdmFyIGYsIGEsIGw7CiAgY29uc3QgYyA9IFtdOwogIGxldCBlID0gby5oYXMoUykgPyBvLmdldChTKSA6ICgoZiA9IHQubm9kZXNbU10pID09IG51bGwgPyB2b2lkIDAgOiBmLnBhcmVudElkKSA/PyAoKGEgPSB0LmNvbnRhaW5lcnNbU10pID09IG51bGwgPyB2b2lkIDAgOiBhLnBhcmVudElkKSA/PyBudWxsOwogIGZvciAoOyBlOyApCiAgICBjLnB1c2goZSksIGUgPSAoKGwgPSB0LmNvbnRhaW5lcnNbZV0pID09IG51bGwgPyB2b2lkIDAgOiBsLnBhcmVudElkKSA/PyBudWxsOwogIHJldHVybiBjLnJldmVyc2UoKTsKfQpmdW5jdGlvbiBqdChTLCB0LCBvLCBjKSB7CiAgY29uc3QgZSA9IHR0KFMsIG8sIGMpLCBmID0gdHQodCwgbywgYyksIGEgPSBbXTsKICBmb3IgKGxldCBsID0gMDsgbCA8IE1hdGgubWluKGUubGVuZ3RoLCBmLmxlbmd0aCkgJiYgZVtsXSA9PT0gZltsXTsgbCsrKQogICAgYS5wdXNoKGVbbF0pOwogIHJldHVybiBhOwp9CmZ1bmN0aW9uIEF0KFMsIHQsIG8pIHsKICB2YXIgZiwgYTsKICBsZXQgYyA9IFMsIGUgPSBudWxsOwogIGZvciAoOyBjOyApCiAgICBvLmhhcyhjKSAmJiAoZSA9IGMpLCBjID0gKChmID0gdC5ub2Rlc1tjXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpID8/ICgoYSA9IHQuY29udGFpbmVyc1tjXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGEucGFyZW50SWQpID8/IHZvaWQgMDsKICByZXR1cm4gZSA/PyBTOwp9CmNsYXNzIEd0IHsKICBhc3luYyBleGVjdXRlKHQsIG8sIGMpIHsKICAgIGNvbnN0IGUgPSBPYmplY3QudmFsdWVzKHQuY29udGFpbmVycyksIGYgPSBuZXcgU2V0KAogICAgICBlLmZpbHRlcigodSkgPT4gISF1LmNvbGxhcHNlZCkubWFwKCh1KSA9PiB1LmlkKQogICAgKSwgYSA9IHt9OwogICAgZm9yIChjb25zdCBbdSwgZ10gb2YgT2JqZWN0LmVudHJpZXModC5lZGdlcykpIHsKICAgICAgY29uc3QgaCA9IEF0KGcuc291cmNlSWQsIHQsIGYpLCB4ID0gQXQoZy50YXJnZXRJZCwgdCwgZik7CiAgICAgIGggIT09IHggJiYgKGFbdV0gPSB7CiAgICAgICAgLi4uZywKICAgICAgICBzb3VyY2VJZDogaCwKICAgICAgICB0YXJnZXRJZDogeAogICAgICB9KTsKICAgIH0KICAgIGNvbnN0IGwgPSB7CiAgICAgIC4uLnQsCiAgICAgIGVkZ2VzOiBhCiAgICB9LCBzID0gT2JqZWN0LmtleXModC5jb250YWluZXJzKS5sZW5ndGg7CiAgICByZXR1cm4gKGMgIT0gbnVsbCAmJiBjLm1vZGUgJiYgYy5tb2RlICE9PSAiYXV0byIgPyBjLm1vZGUgOiBzID4gMCA/ICJjb25jdXJyZW50IiA6ICJmbG93IikgPT09ICJjb25jdXJyZW50IiA/IGx0LmV4ZWN1dGUoCiAgICAgIGwsCiAgICAgIG5ldyBEdCgoYyA9PSBudWxsID8gdm9pZCAwIDogYy5hc3BlY3RSYXRpbykgPz8gMS41NSksCiAgICAgIG8KICAgICkgOiBSdC5leGVjdXRlKGwsIG8sIGMpOwogIH0KfQpjb25zdCBXdCA9IG5ldyBHdCgpOwpzZWxmLm9ubWVzc2FnZSA9IGFzeW5jIChTKSA9PiB7CiAgY29uc3QgeyBpZDogdCwgZ3JhcGg6IG8sIG1lYXN1cmVtZW50czogYywgb3B0aW9uczogZSB9ID0gUy5kYXRhOwogIHRyeSB7CiAgICBjb25zdCBmID0gbmV3IE1hcChjKSwgYSA9IGF3YWl0IFd0LmV4ZWN1dGUobywgZiwgZSk7CiAgICBzZWxmLnBvc3RNZXNzYWdlKHsgaWQ6IHQsIHN1Y2Nlc3M6ICEwLCBsYXlvdXQ6IGEgfSk7CiAgfSBjYXRjaCAoZikgewogICAgc2VsZi5wb3N0TWVzc2FnZSh7IGlkOiB0LCBzdWNjZXNzOiAhMSwgZXJyb3I6IGYubWVzc2FnZSB9KTsKICB9Cn07Cg==", Gg = (e) => Uint8Array.from(atob(e), (t) => t.charCodeAt(0)), Pe = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", Gg(ve)], { type: "text/javascript;charset=utf-8" });
function pg(e) {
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
    Ot(this, "worker", null);
    Ot(this, "pendingRequests", /* @__PURE__ */ new Map());
    Ot(this, "fallbackEngine", new Kg());
    if (typeof Worker < "u")
      try {
        this.worker = new pg(), this.worker.onmessage = (t) => {
          const { id: n, success: l, layout: o, error: f } = t.data, c = this.pendingRequests.get(n);
          c && (this.pendingRequests.delete(n), l ? c.resolve(o) : c.reject(new Error(f)));
        }, this.worker.onerror = (t) => {
          console.warn("[SysFlow Worker] Error in worker, falling back to sync engine:", t);
        };
      } catch (t) {
        console.warn("[SysFlow Worker] Failed to instantiate worker. Falling back to sync engine:", t), this.worker = null;
      }
  }
  execute(t, n, l) {
    return this.worker ? new Promise((o, f) => {
      const c = `req_${Date.now()}_${Math.random()}`;
      this.pendingRequests.set(c, { resolve: o, reject: f });
      const C = Array.from(n.entries());
      this.worker.postMessage({
        id: c,
        graph: t,
        measurements: C,
        options: l
      });
    }) : this.fallbackEngine.execute(t, n, l);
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
    const { draggedEntity: n, hoveredEntity: l, graph: o } = t;
    return l && l.id === n.id ? null : l && o.containers[l.id] ? n.parentId === l.id ? null : {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: n.id,
        newParentId: l.id
      }
    } : !l && n.parentId !== null && n.parentId !== void 0 ? {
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
    Ot(this, "dragOffThreshold", 60);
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
      selectedEntities: l,
      hoveredEdge: o,
      hoveredEntity: f,
      cursorWorld: c,
      startWorldPos: C,
      graph: s
    } = t, u = l && l.length > 1 ? l : [n], y = u.length > 1, w = Math.hypot(
      c.x - C.x,
      c.y - C.y
    );
    if (f && s.containers[f.id]) {
      const b = u.filter((E) => E.id !== f.id && E.parentId !== f.id).map((E) => E.id);
      return b.length === 0 ? null : y ? {
        type: "ENTITIES_REPARENT",
        payload: {
          entityIds: b,
          newParentId: f.id
        }
      } : {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: b[0],
          newParentId: f.id
        }
      };
    }
    if (!f && !o) {
      if (y) {
        if (w >= this.dragOffThreshold) {
          const N = u.filter((r) => r.parentId !== null && r.parentId !== void 0).map((r) => r.id);
          if (N.length > 0)
            return {
              type: "ENTITIES_REPARENT",
              payload: {
                entityIds: N,
                newParentId: null
              }
            };
        }
        return null;
      }
      const b = Object.values(s.edges).filter(
        (N) => N.targetId === n.id
      ), E = Object.values(s.edges).filter(
        (N) => N.sourceId === n.id
      );
      return b.length === 1 && E.length === 1 && b[0].sourceId !== E[0].targetId && w >= this.dragOffThreshold ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: n.id,
          incomingEdgeId: b[0].id,
          outgoingEdgeId: E[0].id
        }
      } : w >= this.dragOffThreshold && n.parentId !== null && n.parentId !== void 0 ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: n.id,
          newParentId: null
        }
      } : null;
    }
    if (y)
      return null;
    const Z = (b) => {
      const E = s.nodes[b.id] || b;
      if (!E.ports || E.ports.length === 0) return "";
      const N = Object.values(s.edges).find((S) => S.targetId === b.id);
      if (N) {
        const S = E.ports.find((g) => g.id === N.targetPortId);
        if (S) return S.id;
      }
      const r = new Set(
        Object.values(s.edges).filter((S) => S.sourceId === b.id).map((S) => S.sourcePortId)
      ), I = E.ports.find((S) => !r.has(S.id));
      return I ? I.id : E.ports[0].id;
    };
    if (o)
      return o.sourceId === n.id || o.targetId === n.id ? null : {
        type: "EDGE_REWIRE",
        payload: {
          edgeId: o.id,
          newSourceId: o.sourceId,
          newTargetId: n.id,
          newTargetPortId: Z(n)
        }
      };
    if (f && f.id !== n.id && s.nodes[f.id]) {
      const b = Object.values(s.edges).find(
        (E) => E.targetId === f.id && E.sourceId !== n.id
      );
      if (b)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: b.id,
            newSourceId: b.sourceId,
            newTargetId: n.id,
            newTargetPortId: Z(n)
          }
        };
    }
    return null;
  }
}
function kg(e, t = { min: 0.15, max: 3 }) {
  const [n, l] = ft({
    x: 80,
    y: 80,
    zoom: 1
  }), o = at(n), f = at(!1), c = at({ x: 0, y: 0 }), C = t.min, s = t.max, u = et(
    (G) => {
      const a = typeof G == "function" ? G(o.current) : G;
      o.current = a, l(a);
    },
    []
  ), y = et(
    (G, a) => {
      G === 0 && a === 0 || u((p) => ({
        ...p,
        x: p.x + G,
        y: p.y + a
      }));
    },
    [u]
  ), w = et(
    (G, a) => {
      if (!e.current) return { x: G, y: a };
      const p = e.current.getBoundingClientRect(), h = o.current;
      return {
        x: (G - p.left - h.x) / h.zoom,
        y: (a - p.top - h.y) / h.zoom
      };
    },
    [e]
  ), Z = et(
    (G) => {
      if (!e.current) return;
      const a = [
        ...Object.values(G.nodes),
        ...Object.values(G.containers)
      ];
      if (a.length === 0) {
        u({ x: 80, y: 80, zoom: 1 });
        return;
      }
      let p = 1 / 0, h = 1 / 0, K = -1 / 0, i = -1 / 0;
      for (const U of a)
        p = Math.min(p, U.x), h = Math.min(h, U.y), K = Math.max(K, U.x + U.width), i = Math.max(i, U.y + U.height);
      const B = e.current.getBoundingClientRect(), Y = 80, P = Math.max(K - p, 100), V = Math.max(i - h, 100), $ = (B.width - Y * 2) / P, D = (B.height - Y * 2) / V, _ = Math.min(
        Math.max(Math.min($, D), C),
        Math.min(s, 1.25)
      ), q = (B.width - P * _) / 2 - p * _, M = (B.height - V * _) / 2 - h * _;
      u({
        x: q,
        y: M,
        zoom: _
      });
    },
    [e, C, s, u]
  );
  xt(() => {
    const G = e.current;
    if (!G) return;
    const a = (p) => {
      p.preventDefault(), p.stopPropagation();
      const h = p.deltaMode === 1 ? 16 : p.deltaMode === 2 ? 400 : 1, K = p.deltaX * h, i = p.deltaY * h;
      if (p.ctrlKey || p.metaKey) {
        const B = G.getBoundingClientRect(), Y = p.clientX - B.left, P = p.clientY - B.top, V = o.current, $ = Math.max(-100, Math.min(100, i)), D = Math.exp(-$ * 0.01), _ = Math.min(Math.max(V.zoom * D, C), s), q = Y - (Y - V.x) * (_ / V.zoom), M = P - (P - V.y) * (_ / V.zoom);
        u({ x: q, y: M, zoom: _ });
      } else
        u((B) => ({
          ...B,
          x: B.x - K,
          y: B.y - i
        }));
    };
    return G.addEventListener("wheel", a, { passive: !1 }), () => {
      G.removeEventListener("wheel", a);
    };
  }, [e, C, s, u]);
  const b = et((G) => {
  }, []), E = et((G, a) => {
    f.current = !0;
    const p = o.current;
    c.current = { x: G - p.x, y: a - p.y };
  }, []), N = et(
    (G, a) => {
      f.current && u((p) => ({
        ...p,
        x: G - c.current.x,
        y: a - c.current.y
      }));
    },
    [u]
  ), r = et(() => {
    f.current = !1;
  }, []), I = et(
    (G, a, p, h, K) => {
      if (!e.current) return;
      const i = e.current.getBoundingClientRect(), B = Math.min(Math.max(K, C), s);
      u({
        x: p - i.left - G * B,
        y: h - i.top - a * B,
        zoom: B
      });
    },
    [e, C, s, u]
  ), S = et(() => {
    u({ x: 80, y: 80, zoom: 1 });
  }, [u]), g = et(
    (G) => {
      u((a) => {
        const p = Math.min(Math.max(a.zoom * G, C), s);
        if (!e.current)
          return { ...a, zoom: p };
        const h = e.current.getBoundingClientRect(), K = h.width / 2, i = h.height / 2, B = p / a.zoom;
        return {
          x: K - (K - a.x) * B,
          y: i - (i - a.y) * B,
          zoom: p
        };
      });
    },
    [e, C, s, u]
  ), A = et(() => g(1.2), [g]), m = et(() => g(1 / 1.2), [g]);
  return {
    transform: n,
    setTransform: u,
    panBy: y,
    screenToWorld: w,
    onWheel: b,
    startPan: E,
    updatePan: N,
    endPan: r,
    applyPinch: I,
    resetTransform: S,
    zoomIn: A,
    zoomOut: m,
    zoomToFit: Z,
    isPanning: f
  };
}
function xg(e) {
  const [t, n] = ft(
    /* @__PURE__ */ new Map()
  );
  at(/* @__PURE__ */ new Map());
  const l = at(/* @__PURE__ */ new Map()), o = et((f, c) => {
    c ? l.current.set(f, c) : l.current.delete(f);
  }, []);
  return xt(() => {
    const f = new ResizeObserver((c) => {
      let C = !1;
      const s = new Map(t);
      for (const u of c) {
        const y = u.target.getAttribute("data-sysflow-measure-id");
        if (!y) continue;
        const w = Math.ceil(u.contentRect.width), Z = Math.ceil(u.contentRect.height), b = s.get(y);
        (!b || b.width !== w || b.height !== Z) && (s.set(y, { width: w, height: Z }), C = !0);
      }
      C && n(s);
    });
    return l.current.forEach((c) => f.observe(c)), () => {
      f.disconnect();
    };
  }, [e]), { measurements: t, registerMeasureElement: o };
}
function Eg(e, t, n, l, o, f = []) {
  const [c, C] = ft(null), s = at(c);
  s.current = c;
  const u = at(null), y = at(!1), w = at(!1), [Z, b] = ft(null), E = at(null), N = at(null), r = et(
    (a, p) => {
      let h = null, K = 1 / 0;
      for (const [i, B] of Object.entries(t.containers))
        if (i !== p && a.x >= B.x && a.x <= B.x + B.width && a.y >= B.y && a.y <= B.y + B.height) {
          const Y = B.width * B.height;
          Y < K && (K = Y, h = e.containers[i] || null);
        }
      if (h) return h;
      for (const [i, B] of Object.entries(t.nodes))
        if (i !== p && a.x >= B.x && a.x <= B.x + B.width && a.y >= B.y && a.y <= B.y + B.height)
          return e.nodes[i] || null;
      return null;
    },
    [t, e]
  ), I = et(
    (a, p) => {
      let h = null, K = 45;
      for (const i of Object.values(e.edges)) {
        if (i.sourceId === p || i.targetId === p) continue;
        const B = t.nodes[i.sourceId] || t.containers[i.sourceId], Y = t.nodes[i.targetId] || t.containers[i.targetId];
        if (!B || !Y) continue;
        const P = B.x + B.width, V = B.y + B.height / 2, $ = Y.x, D = Y.y + Y.height / 2;
        for (let _ = 0; _ <= 10; _++) {
          const q = _ / 10, M = (1 - q) * P + q * $, U = (1 - q) * V + q * D, H = Math.hypot(a.x - M, a.y - U);
          H < K && (K = H, h = i);
        }
      }
      return h;
    },
    [t, e]
  ), S = et(
    (a, p) => {
      if (p.stopPropagation(), n.canDrag && !n.canDrag(a, e))
        return;
      const K = f.length > 1 && f.includes(a.id) ? f.map(
        (B) => e.nodes[B] ?? e.containers[B]
      ).filter((B) => !!B) : [a];
      u.current = { x: p.clientX, y: p.clientY }, y.current = !1, w.current = !1;
      const i = l(p.clientX, p.clientY);
      C({
        draggedEntity: a,
        draggedEntities: K.length > 0 ? K : [a],
        ghostPosition: i,
        startPosition: i
      });
    },
    [e, n, l, f]
  ), g = et(
    (a, p) => {
      const h = s.current;
      if (!h) return;
      !y.current && u.current && Math.hypot(
        a - u.current.x,
        p - u.current.y
      ) > 4 && (y.current = !0);
      const K = l(a, p), i = r(
        K,
        h.draggedEntity.id
      ), B = I(
        K,
        h.draggedEntity.id
      );
      E.current = i, N.current = B, i && e.containers[i.id] ? b(i.id) : b(null);
      const Y = n.onDragMove ? n.onDragMove({
        draggedEntity: h.draggedEntity,
        selectedEntities: h.draggedEntities,
        cursorWorld: K,
        startWorldPos: h.startPosition,
        hoveredEntity: i,
        hoveredEdge: B,
        graph: e,
        layout: t
      }) : K;
      Y && C((P) => P ? { ...P, ghostPosition: Y } : null);
    },
    [l, n, e, t, r, I]
  ), A = et(
    (a) => {
      g(a.clientX, a.clientY);
    },
    [g]
  ), m = et(
    (a) => {
      const p = s.current;
      if (!p) return;
      y.current && (w.current = !0, window.setTimeout(() => {
        w.current = !1;
      }, 0)), u.current = null, y.current = !1;
      const h = l(a.clientX, a.clientY), K = r(h, p.draggedEntity.id), i = I(h, p.draggedEntity.id), B = n.onDragEnd({
        draggedEntity: p.draggedEntity,
        selectedEntities: p.draggedEntities,
        cursorWorld: h,
        startWorldPos: p.startPosition,
        hoveredEntity: K,
        hoveredEdge: i,
        graph: e,
        layout: t
      });
      try {
        B && o(B);
      } finally {
        C(null), b(null), E.current = null, N.current = null;
      }
      C(null), b(null), E.current = null, N.current = null;
    },
    [l, n, e, t, r, I, o]
  ), G = et(() => w.current ? (w.current = !1, !0) : !1, []);
  return {
    dragState: c,
    hoveredContainerId: Z,
    handlePointerDown: S,
    handlePointerMove: A,
    handlePointerUp: m,
    updateDragAtScreenPos: g,
    consumeSuppressClick: G
  };
}
function Hg(e, t) {
  const n = [], l = [], o = [], f = [], c = [], C = [], s = [], u = [];
  for (const [y, w] of Object.entries(t.nodes))
    e.nodes[y] ? e.nodes[y] !== w && l.push(w) : n.push(w);
  for (const y of Object.keys(e.nodes))
    t.nodes[y] || o.push(y);
  for (const [y, w] of Object.entries(t.containers))
    e.containers[y] ? e.containers[y] !== w && c.push(w) : f.push(w);
  for (const y of Object.keys(e.containers))
    t.containers[y] || C.push(y);
  for (const [y, w] of Object.entries(t.edges))
    e.edges[y] || s.push(w);
  for (const [y, w] of Object.entries(e.edges))
    t.edges[y] || u.push(w);
  return {
    createdNodes: n,
    updatedNodes: l,
    deletedNodes: o,
    createdContainers: f,
    updatedContainers: c,
    deletedContainers: C,
    createdEdges: s,
    deletedEdges: u
  };
}
function Dg(e) {
  return e.createdNodes.length > 0 || e.updatedNodes.length > 0 || e.deletedNodes.length > 0 || e.deletedContainers && e.deletedContainers.length > 0 || e.createdEdges.length > 0 || e.deletedEdges.length > 0;
}
function zg(e, t) {
  const [n, l] = ft({
    history: [e],
    index: 0
  }), [o, f] = ft(null), c = at(t);
  c.current = t;
  const C = n.history[n.index] ?? n.history[0] ?? e, s = et((g) => {
    var m;
    const A = be(g);
    if ((m = c.current) != null && m.onMutate) {
      const G = Hg(C, A);
      Dg(G) && c.current.onMutate(G);
    }
    l((G) => {
      const a = G.history.slice(0, G.index + 1);
      return {
        history: [...a, A],
        index: a.length
      };
    });
  }, [C]), u = et((g) => {
    const A = be(g);
    l({
      history: [A],
      index: 0
    });
  }, []), y = et(() => {
    l((g) => ({
      ...g,
      index: Math.max(0, g.index - 1)
    }));
  }, []), w = et(() => {
    l((g) => ({
      ...g,
      index: Math.min(g.history.length - 1, g.index + 1)
    }));
  }, []), Z = et(
    (g) => {
      var p;
      if (!g || g.length === 0) return;
      let A = g;
      if ((p = c.current) != null && p.canDelete) {
        const h = c.current.canDelete(g);
        if (typeof h == "boolean") {
          if (!h) return;
        } else Array.isArray(h) && (A = h);
      }
      if (A.length === 0) return;
      const m = { ...C.nodes }, G = { ...C.containers }, a = { ...C.edges };
      for (const h of A)
        delete m[h], delete G[h], delete a[h];
      s({
        ...C,
        nodes: m,
        containers: G,
        edges: a
      });
    },
    [C, s]
  ), b = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (g) => {
    const A = Math.random() * 16 | 0;
    return (g === "x" ? A : A & 3 | 8).toString(16);
  }), E = et(
    (g) => {
      var G, a, p;
      const A = C, m = c.current;
      if (g.type === "ENTITY_REPARENT") {
        const { entityId: h, newParentId: K } = g.payload, i = {
          ...A,
          nodes: { ...A.nodes },
          containers: { ...A.containers }
        };
        i.nodes[h] ? i.nodes[h] = { ...i.nodes[h], parentId: K } : i.containers[h] && (i.containers[h] = { ...i.containers[h], parentId: K }), s(i);
      } else if (g.type === "ENTITIES_REPARENT") {
        const { entityIds: h, newParentId: K } = g.payload;
        if (!h || h.length === 0) return;
        const i = { ...A.nodes }, B = { ...A.containers };
        let Y = !1;
        for (const P of h)
          i[P] && i[P].parentId !== K ? (i[P] = { ...i[P], parentId: K }, Y = !0) : B[P] && B[P].parentId !== K && (B[P] = {
            ...B[P],
            parentId: K
          }, Y = !0);
        Y && s({
          ...A,
          nodes: i,
          containers: B
        });
      } else if (g.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: h, direction: K, suggestedNewNodeId: i, suggestedNewEdge1Id: B, suggestedNewEdge2Id: Y } = g.payload, P = A.edges[h.id];
        if (!P) return;
        const V = A.nodes[P.sourceId];
        if (m != null && m.canConnect && (!m.canConnect(P.sourceId, i) || !m.canConnect(i, P.targetId)))
          return;
        const $ = K === "BT", D = K === "TB", _ = `p_in_${Date.now()}`, q = `p_out_${Date.now() + 1}`;
        let M = "left", U = "right";
        $ ? (M = "bottom", U = "top") : D ? (M = "top", U = "bottom") : K === "RL" && (M = "right", U = "left");
        const H = (G = m == null ? void 0 : m.createNodeEntity) == null ? void 0 : G.call(m, {
          edge: P,
          direction: K,
          suggestedType: (V == null ? void 0 : V.type) || "FlowTask"
        }), W = {
          id: (H == null ? void 0 : H.id) || i,
          label: (H == null ? void 0 : H.label) || `Node ${Object.keys(A.nodes).length + 1}`,
          type: (H == null ? void 0 : H.type) || (V == null ? void 0 : V.type) || "FlowTask",
          parentId: (H == null ? void 0 : H.parentId) ?? (V == null ? void 0 : V.parentId) ?? null,
          ports: (H == null ? void 0 : H.ports) || [
            { id: _, label: "in", side: M },
            { id: q, label: "out", side: U }
          ],
          data: (H == null ? void 0 : H.data) || {},
          ...H
        }, x = W.ports.find((T) => T.label.toLowerCase().includes("in")) || W.ports.find((T) => T.side === ($ ? "bottom" : "top")) || W.ports[0], Q = W.ports.find((T) => T.label.toLowerCase().includes("out")) || W.ports.find((T) => T.side === ($ ? "top" : "bottom")) || W.ports[W.ports.length - 1], J = x ? x.id : _, v = Q ? Q.id : q, F = {
          id: B,
          sourceId: P.sourceId,
          sourcePortId: P.sourcePortId,
          targetId: W.id,
          targetPortId: J
        }, st = {
          id: Y,
          sourceId: W.id,
          sourcePortId: v,
          targetId: P.targetId,
          targetPortId: P.targetPortId
        }, z = { ...A.edges };
        delete z[P.id], z[B] = F, z[Y] = st, s({
          ...A,
          nodes: { ...A.nodes, [W.id]: W },
          edges: z
        });
      } else if (g.type === "NODE_EXTRACT") {
        const { incomingEdgeId: h, outgoingEdgeId: K } = g.payload, i = A.edges[h], B = A.edges[K];
        if (!i || !B || m != null && m.canConnect && !m.canConnect(i.sourceId, B.targetId))
          return;
        const Y = { ...A.edges };
        delete Y[h], delete Y[K];
        const P = b();
        Y[P] = {
          id: P,
          sourceId: i.sourceId,
          sourcePortId: i.sourcePortId,
          targetId: B.targetId,
          targetPortId: B.targetPortId
        }, s({
          ...A,
          edges: Y
        });
      } else if (g.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: h,
          position: K,
          portId: i,
          direction: B,
          suggestedNewNodeId: Y,
          suggestedNewEdgeId: P
        } = g.payload, V = B === "BT", $ = B === "TB", D = B === "RL", _ = V ? "bottom" : $ ? "top" : D ? "right" : "left", q = V ? "top" : $ ? "bottom" : D ? "left" : "right", M = `p_in_${Date.now()}`, U = `p_out_${Date.now() + 1}`, H = i ? h.ports.find((gt) => gt.id === i) : void 0, W = ((a = H == null ? void 0 : H.label) == null ? void 0 : a.toLowerCase()) || "", x = W === "in" || W.startsWith("in_") || W.endsWith("_in"), Q = W === "out" || W.startsWith("out_") || W.endsWith("_out"), v = x ? !0 : Q ? !1 : V && K === "bottom" || $ && K === "top" || !V && !$ && !D && K === "left" || D && K === "right", F = v ? Y : h.id, st = v ? h.id : Y;
        if (m != null && m.canConnect && !m.canConnect(F, st))
          return;
        const z = (p = m == null ? void 0 : m.createNodeEntity) == null ? void 0 : p.call(m, {
          sourceNode: h,
          position: K,
          direction: B,
          suggestedType: h.type
        }), T = {
          id: (z == null ? void 0 : z.id) || Y,
          label: (z == null ? void 0 : z.label) || `Node ${Object.keys(A.nodes).length + 1}`,
          type: (z == null ? void 0 : z.type) || h.type,
          ports: (z == null ? void 0 : z.ports) || [
            { id: M, label: "in", side: _ },
            { id: U, label: "out", side: q }
          ],
          data: (z == null ? void 0 : z.data) || {},
          parentId: (z == null ? void 0 : z.parentId) ?? (h == null ? void 0 : h.parentId) ?? null,
          ...z
        }, tt = T.ports.find((gt) => gt.label.toLowerCase().includes("in")) || T.ports.find((gt) => gt.side === _) || T.ports[0], R = T.ports.find((gt) => gt.label.toLowerCase().includes("out")) || T.ports.find((gt) => gt.side === q) || T.ports[T.ports.length - 1], ot = tt ? tt.id : M, lt = R ? R.id : U, Ct = H || h.ports.find((gt) => gt.label.toLowerCase() === "in") || h.ports[0], nt = H || h.ports.find((gt) => gt.label.toLowerCase() === "out") || h.ports[h.ports.length - 1], Kt = v ? {
          id: P,
          sourceId: T.id,
          sourcePortId: lt,
          targetId: h.id,
          targetPortId: (Ct == null ? void 0 : Ct.id) || "in"
        } : {
          id: P,
          sourceId: h.id,
          sourcePortId: (nt == null ? void 0 : nt.id) || "out",
          targetId: T.id,
          targetPortId: ot
        };
        s({
          ...A,
          nodes: { ...A.nodes, [T.id]: T },
          edges: { ...A.edges, [P]: Kt }
        });
      } else if (g.type === "CONTAINER_TOGGLE_COLLAPSE") {
        const { containerId: h, collapsed: K } = g.payload;
        A.containers[h] && s({
          ...A,
          containers: {
            ...A.containers,
            [h]: { ...A.containers[h], collapsed: K }
          }
        });
      } else if (g.type === "NODE_UPDATE") {
        const { id: h, updates: K } = g.payload;
        A.nodes[h] && s({
          ...A,
          nodes: {
            ...A.nodes,
            [h]: { ...A.nodes[h], ...K }
          }
        });
      } else if (g.type === "EDGE_CREATE") {
        const h = g.payload.edge, K = h.sourceId, i = h.targetId, B = h.sourcePortId, Y = h.targetPortId;
        if (m != null && m.canConnect && !m.canConnect(K, i, B, Y))
          return;
        const P = g.payload.id || h.id || b();
        s({
          ...A,
          edges: {
            ...A.edges,
            [P]: { id: P, ...h }
          }
        });
      } else if (g.type === "EDGE_DELETE") {
        const h = g.payload.edgeId || g.payload.id, K = { ...A.edges };
        delete K[h], s({ ...A, edges: K });
      } else if (g.type === "EDGE_REWIRE") {
        const { edgeId: h, newTargetId: K, newTargetPortId: i } = g.payload;
        if (!K || !A.edges[h]) return;
        const B = K, Y = A.edges[h], P = Y.sourceId, V = Y.targetId;
        if (B === P || B === V) return;
        const $ = Object.values(A.edges).find((v) => v.targetId === B), D = Object.values(A.edges).find((v) => v.sourceId === B), _ = $ && D && $.sourceId !== D.targetId;
        if (m != null && m.canConnect && (_ && !m.canConnect($.sourceId, D.targetId) || !m.canConnect(P, B) || !m.canConnect(B, V)))
          return;
        const q = { ...A.edges };
        if (_) {
          delete q[$.id], delete q[D.id];
          const v = b();
          q[v] = {
            id: v,
            sourceId: $.sourceId,
            sourcePortId: $.sourcePortId,
            targetId: D.targetId,
            targetPortId: D.targetPortId
          };
        } else
          $ && delete q[$.id], D && delete q[D.id];
        const M = A.nodes[B], U = i && (M == null ? void 0 : M.ports.find((v) => v.id === i)) || (M == null ? void 0 : M.ports.find((v) => {
          var F;
          return (F = v.label) == null ? void 0 : F.toLowerCase().includes("in");
        })) || (M == null ? void 0 : M.ports.find((v) => v.side === "bottom")) || (M == null ? void 0 : M.ports[0]), H = (M == null ? void 0 : M.ports.find((v) => {
          var F;
          return v.id !== (U == null ? void 0 : U.id) && ((F = v.label) == null ? void 0 : F.toLowerCase().includes("out"));
        })) || (M == null ? void 0 : M.ports.find((v) => v.id !== (U == null ? void 0 : U.id) && v.side === "top")) || (M == null ? void 0 : M.ports.find((v) => v.id !== (U == null ? void 0 : U.id))) || U, W = (U == null ? void 0 : U.id) || "p_in", x = (H == null ? void 0 : H.id) || "p_out";
        delete q[h];
        const Q = b();
        q[Q] = {
          id: Q,
          sourceId: P,
          sourcePortId: Y.sourcePortId,
          targetId: B,
          targetPortId: W
        };
        const J = b();
        q[J] = {
          id: J,
          sourceId: B,
          sourcePortId: x,
          targetId: V,
          targetPortId: Y.targetPortId
        }, s({ ...A, edges: q });
      } else {
        const h = g;
        if (h.type === "NODE_DELETE" || h.type === "DELETE_SELECTION" || h.type === "SELECTION_DELETE") {
          const K = h.payload || {}, i = [];
          K.nodeId && i.push(K.nodeId), K.id && i.push(K.id), Array.isArray(K.selectedIds) && i.push(...K.selectedIds), Array.isArray(K.ids) && i.push(...K.ids), Z(i);
        }
      }
    },
    [C, s, Z]
  );
  function N(g, A) {
    const m = /* @__PURE__ */ new Set(), G = /* @__PURE__ */ new Set(), a = [];
    for (const i of A)
      g.containers[i] && !m.has(i) ? (m.add(i), a.push(i)) : g.nodes[i] && G.add(i);
    for (; a.length > 0; ) {
      const i = a.shift();
      for (const B of Object.values(g.containers))
        B.parentId === i && !m.has(B.id) && (m.add(B.id), a.push(B.id));
      for (const B of Object.values(g.nodes))
        B.parentId === i && G.add(B.id);
    }
    const p = Array.from(m).map(
      (i) => JSON.parse(JSON.stringify(g.containers[i]))
    ), h = Array.from(G).map(
      (i) => JSON.parse(JSON.stringify(g.nodes[i]))
    ), K = Object.values(g.edges).filter((i) => G.has(i.sourceId) && G.has(i.targetId)).map((i) => JSON.parse(JSON.stringify(i)));
    return { nodes: h, containers: p, edges: K, nodeIds: G, containerIds: m };
  }
  const r = et(
    (g) => {
      const A = Array.isArray(g) ? g : [g], { nodes: m, containers: G, edges: a } = N(C, A);
      m.length === 0 && G.length === 0 || f({
        nodes: m,
        containers: G,
        edges: a,
        isCut: !1
      });
    },
    [C]
  ), I = et(
    (g) => {
      var P;
      const A = Array.isArray(g) ? g : [g], { nodes: m, containers: G, edges: a, nodeIds: p, containerIds: h } = N(C, A);
      if (m.length === 0 && G.length === 0) return;
      const K = [...p, ...h];
      if ((P = c.current) != null && P.canDelete) {
        const V = c.current.canDelete(K);
        if (V === !1 || Array.isArray(V) && V.length === 0) return;
      }
      f({
        nodes: m,
        containers: G,
        edges: a,
        isCut: !0
      });
      const i = { ...C.nodes }, B = { ...C.containers }, Y = { ...C.edges };
      for (const V of p) delete i[V];
      for (const V of h) delete B[V];
      for (const V of a) delete Y[V.id];
      s({
        ...C,
        nodes: i,
        containers: B,
        edges: Y
      });
    },
    [C, s]
  ), S = et(() => {
    if (!o || o.nodes.length === 0 && o.containers.length === 0)
      return [];
    const g = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map();
    for (const i of o.containers)
      g.set(i.id, b());
    for (const i of o.nodes)
      A.set(i.id, b());
    const G = (i) => i && (g.has(i) ? g.get(i) : C.containers[i] ? i : null), a = { ...C.containers }, p = { ...C.nodes }, h = { ...C.edges }, K = [];
    for (const i of o.containers) {
      const B = g.get(i.id), Y = !i.parentId || !g.has(i.parentId);
      a[B] = {
        ...JSON.parse(JSON.stringify(i)),
        id: B,
        parentId: G(i.parentId),
        label: i.label && Y ? `${i.label} (Copy)` : i.label || ""
      }, K.push(B);
    }
    for (const i of o.nodes) {
      const B = A.get(i.id), Y = !i.parentId || !g.has(i.parentId), P = (i.ports || []).map((V) => {
        const $ = b();
        return m.set(`${i.id}::${V.id}`, $), {
          ...JSON.parse(JSON.stringify(V)),
          id: $
        };
      });
      p[B] = {
        ...JSON.parse(JSON.stringify(i)),
        id: B,
        parentId: G(i.parentId),
        label: i.label && Y ? `${i.label} (Copy)` : i.label || "",
        ports: P
      }, K.push(B);
    }
    for (const i of o.edges) {
      const B = A.get(i.sourceId), Y = A.get(i.targetId), P = m.get(
        `${i.sourceId}::${i.sourcePortId}`
      ), V = m.get(
        `${i.targetId}::${i.targetPortId}`
      );
      if (!B || !Y || !P || !V)
        continue;
      const $ = b();
      h[$] = {
        ...JSON.parse(JSON.stringify(i)),
        id: $,
        sourceId: B,
        sourcePortId: P,
        targetId: Y,
        targetPortId: V
      };
    }
    return s({
      ...C,
      containers: a,
      nodes: p,
      edges: h
    }), K;
  }, [o, C, s]);
  return {
    graph: C,
    setGraphDirect: u,
    applyAction: E,
    undo: y,
    redo: w,
    copyEntity: r,
    cutEntity: I,
    pasteEntity: S,
    deleteSelection: Z,
    canUndo: n.index > 0,
    canRedo: n.index < n.history.length - 1
  };
}
const Yg = ({
  graph: e,
  registerMeasureElement: t,
  nodeTypes: n,
  containerTypes: l
}) => {
  const o = Object.values(e.nodes), f = Object.values(e.containers);
  return /* @__PURE__ */ rt("div", { className: "sysflow-measure-layer", "aria-hidden": "true", children: [
    o.map((c) => {
      const C = c.type ? n == null ? void 0 : n[c.type] : null;
      return /* @__PURE__ */ j(
        "div",
        {
          ref: (s) => t(c.id, s),
          "data-sysflow-measure-id": c.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: C ? /* @__PURE__ */ j(C, { node: c, selected: !1 }) : /* @__PURE__ */ rt("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ j("div", { style: { fontWeight: 600 }, children: c.label }),
            c.ports.length > 0 && /* @__PURE__ */ rt("div", { style: { fontSize: "11px", marginTop: 4, opacity: 0.7 }, children: [
              "Ports: ",
              c.ports.map((s) => s.label).join(", ")
            ] })
          ] })
        },
        `measure-node-${c.id}`
      );
    }),
    f.map((c) => {
      const C = c.type ? l == null ? void 0 : l[c.type] : null;
      return /* @__PURE__ */ j(
        "div",
        {
          ref: (s) => t(c.id, s),
          "data-sysflow-measure-id": c.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: C ? /* @__PURE__ */ j(C, { container: c, selected: !1 }) : /* @__PURE__ */ j("div", { className: "sysflow-container-header", children: c.label })
        },
        `measure-container-${c.id}`
      );
    })
  ] });
}, Pg = ({
  graph: e,
  layout: t,
  selectedIds: n,
  direction: l = "TB",
  showArrows: o = !0,
  routing: f = "auto",
  portOptions: c,
  enableEdgeQuickAdd: C = !0,
  onEdgeClick: s,
  onInsertNodeOnEdge: u
}) => {
  const [y, w] = ft(null), Z = f === "step" || f === "auto" && (l === "LR" || l === "RL"), b = (r, I, S) => {
    var Y, P, V, $;
    let g = r, A = null;
    for ((Y = e.containers[r]) != null && Y.collapsed && (A = e.containers[r]); g; ) {
      const D = ((P = e.nodes[g]) == null ? void 0 : P.parentId) ?? ((V = e.containers[g]) == null ? void 0 : V.parentId) ?? null;
      D && (($ = e.containers[D]) != null && $.collapsed) && (A = e.containers[D]), g = D;
    }
    if (A) {
      const D = t.containers[A.id];
      if (!D)
        return { x: 0, y: 0, side: S ? "right" : "left", valid: !1, entityId: A.id };
      let _, q, M;
      return l === "TB" ? (_ = S ? "bottom" : "top", q = D.x + D.width / 2, M = S ? D.y + D.height : D.y) : l === "BT" ? (_ = S ? "top" : "bottom", q = D.x + D.width / 2, M = S ? D.y : D.y + D.height) : l === "RL" ? (_ = S ? "left" : "right", q = S ? D.x : D.x + D.width, M = D.y + D.height / 2) : (_ = S ? "right" : "left", q = S ? D.x + D.width : D.x, M = D.y + D.height / 2), { x: q, y: M, side: _, valid: !0, entityId: A.id };
    }
    if (!!e.containers[r]) {
      const D = t.containers[r];
      if (!D) return { x: 0, y: 0, side: S ? "right" : "left", valid: !1, entityId: r };
      let _, q, M;
      return l === "TB" ? (_ = D.x + D.width / 2, q = S ? D.y + D.height : D.y, M = S ? "bottom" : "top") : l === "BT" ? (_ = D.x + D.width / 2, q = S ? D.y : D.y + D.height, M = S ? "top" : "bottom") : l === "RL" ? (_ = S ? D.x : D.x + D.width, q = D.y + D.height / 2, M = S ? "left" : "right") : (_ = S ? D.x + D.width : D.x, q = D.y + D.height / 2, M = S ? "right" : "left"), { x: _, y: q, side: M, valid: !0, entityId: r };
    }
    const G = e.nodes[r], a = t.nodes[r];
    if (!G || !a)
      return { x: 0, y: 0, side: S ? "right" : "left", valid: !1, entityId: r };
    const h = zt(
      G,
      a,
      l,
      e.edges,
      c
    ).get(I);
    if (h)
      return { x: h.worldX, y: h.worldY, side: h.side, valid: !0, entityId: r };
    let K, i, B;
    return l === "TB" ? (K = a.x + a.width / 2, i = S ? a.y + a.height : a.y, B = S ? "bottom" : "top") : l === "BT" ? (K = a.x + a.width / 2, i = S ? a.y : a.y + a.height, B = S ? "top" : "bottom") : l === "RL" ? (K = S ? a.x : a.x + a.width, i = a.y + a.height / 2, B = S ? "left" : "right") : (K = S ? a.x + a.width : a.x, i = a.y + a.height / 2, B = S ? "right" : "left"), { x: K, y: i, side: B, valid: !0, entityId: r };
  }, E = (r, I) => {
    const S = (r.x + I.x) / 2, g = (r.y + I.y) / 2;
    if (r.side === "right" && I.side === "left") {
      if (I.x >= r.x + 20)
        return {
          pathStr: `M ${r.x} ${r.y} L ${S} ${r.y} L ${S} ${I.y} L ${I.x} ${I.y}`,
          center: { x: S, y: g }
        };
      {
        const A = I.y >= r.y ? r.y - 40 : r.y + 40;
        return {
          pathStr: `M ${r.x} ${r.y} L ${r.x + 20} ${r.y} L ${r.x + 20} ${A} L ${I.x - 20} ${A} L ${I.x - 20} ${I.y} L ${I.x} ${I.y}`,
          center: { x: S, y: A }
        };
      }
    }
    if (r.side === "left" && I.side === "right") {
      if (I.x <= r.x - 20)
        return {
          pathStr: `M ${r.x} ${r.y} L ${S} ${r.y} L ${S} ${I.y} L ${I.x} ${I.y}`,
          center: { x: S, y: g }
        };
      {
        const A = I.y >= r.y ? r.y - 40 : r.y + 40;
        return {
          pathStr: `M ${r.x} ${r.y} L ${r.x - 20} ${r.y} L ${r.x - 20} ${A} L ${I.x + 20} ${A} L ${I.x + 20} ${I.y} L ${I.x} ${I.y}`,
          center: { x: S, y: A }
        };
      }
    }
    if (r.side === "bottom" && I.side === "top") {
      if (I.y >= r.y + 16)
        return {
          pathStr: `M ${r.x} ${r.y} L ${r.x} ${g} L ${I.x} ${g} L ${I.x} ${I.y}`,
          center: { x: S, y: g }
        };
      {
        const A = I.x >= r.x ? r.x + 50 : r.x - 50;
        return {
          pathStr: `M ${r.x} ${r.y} L ${r.x} ${r.y + 20} L ${A} ${r.y + 20} L ${A} ${I.y - 20} L ${I.x} ${I.y - 20} L ${I.x} ${I.y}`,
          center: { x: A, y: g }
        };
      }
    }
    if (r.side === "top" && I.side === "bottom") {
      if (I.y <= r.y - 16)
        return {
          pathStr: `M ${r.x} ${r.y} L ${r.x} ${g} L ${I.x} ${g} L ${I.x} ${I.y}`,
          center: { x: S, y: g }
        };
      {
        const A = I.x >= r.x ? r.x + 50 : r.x - 50;
        return {
          pathStr: `M ${r.x} ${r.y} L ${r.x} ${r.y - 20} L ${A} ${r.y - 20} L ${A} ${I.y + 20} L ${I.x} ${I.y + 20} L ${I.x} ${I.y}`,
          center: { x: A, y: g }
        };
      }
    }
    return {
      pathStr: `M ${r.x} ${r.y} L ${S} ${r.y} L ${S} ${I.y} L ${I.x} ${I.y}`,
      center: { x: S, y: g }
    };
  }, N = (r, I) => {
    const S = I.x - r.x, g = I.y - r.y;
    let A = r.x, m = r.y, G = I.x, a = I.y;
    if (r.side === "bottom" && I.side === "top")
      if (g > 0) {
        const K = Math.min(28, g * 0.4);
        m = r.y + Math.max(K, g * 0.5), a = I.y - Math.max(K, g * 0.5);
      } else {
        const K = S >= 0 ? 1 : -1, i = Math.max(40, Math.abs(S) * 0.2);
        A = r.x + i * K, m = r.y + 40, G = I.x + i * K, a = I.y - 40;
      }
    else if (r.side === "top" && I.side === "bottom")
      if (g < 0) {
        const K = Math.min(28, Math.abs(g) * 0.4);
        m = r.y - Math.max(K, Math.abs(g) * 0.5), a = I.y + Math.max(K, Math.abs(g) * 0.5);
      } else {
        const K = S >= 0 ? 1 : -1, i = Math.max(40, Math.abs(S) * 0.2);
        A = r.x + i * K, m = r.y - 40, G = I.x + i * K, a = I.y + 40;
      }
    else if (r.side === "right" && I.side === "left")
      S > 0 ? (A = r.x + S * 0.5, G = I.x - S * 0.5) : (A = r.x + 50, m = r.y - 50, G = I.x - 50, a = I.y - 50);
    else if (r.side === "left" && I.side === "right")
      S < 0 ? (A = r.x + S * 0.5, G = I.x - S * 0.5) : (A = r.x - 50, m = r.y - 50, G = I.x + 50, a = I.y - 50);
    else {
      const K = {
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 },
        top: { x: 0, y: -1 },
        bottom: { x: 0, y: 1 }
      }, i = K[r.side] || { x: 0, y: 1 }, B = K[I.side] || { x: 0, y: -1 }, Y = Math.min(60, Math.hypot(S, g) * 0.35);
      A = r.x + i.x * Y, m = r.y + i.y * Y, G = I.x + B.x * Y, a = I.y + B.y * Y;
    }
    const p = 0.125 * r.x + 0.375 * A + 0.375 * G + 0.125 * I.x, h = 0.125 * r.y + 0.375 * m + 0.375 * a + 0.125 * I.y;
    return {
      pathStr: `M ${r.x} ${r.y} C ${A} ${m} ${G} ${a} ${I.x} ${I.y}`,
      center: { x: p, y: h }
    };
  };
  return /* @__PURE__ */ rt("svg", { className: "sysflow-edge-layer", children: [
    /* @__PURE__ */ rt("defs", { children: [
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
    Object.values(e.edges).map((r) => {
      const I = b(r.sourceId, r.sourcePortId, !0), S = b(r.targetId, r.targetPortId, !1);
      if (!I.valid || !S.valid || I.entityId === S.entityId) return null;
      const g = n.includes(r.id), A = y === r.id, { pathStr: m, center: G } = Z ? E(I, S) : N(I, S);
      return /* @__PURE__ */ rt(
        "g",
        {
          onMouseEnter: () => w(r.id),
          onMouseLeave: () => w(null),
          children: [
            /* @__PURE__ */ j(
              "path",
              {
                d: m,
                fill: "none",
                stroke: "transparent",
                strokeWidth: 24,
                style: { cursor: "pointer", pointerEvents: "stroke" },
                onClick: (a) => {
                  a.stopPropagation(), s == null || s(r.id);
                }
              }
            ),
            /* @__PURE__ */ j(
              "path",
              {
                d: m,
                fill: "none",
                stroke: g ? "var(--sysflow-edge-selected)" : A ? "var(--sysflow-edge-hover, #38bdf8)" : "var(--sysflow-edge-stroke)",
                strokeWidth: g ? 2.5 : A ? 2.25 : 1.75,
                strokeLinejoin: "round",
                strokeLinecap: "round",
                style: { pointerEvents: "none" },
                markerEnd: o ? g ? "url(#sysflow-arrow-selected)" : "url(#sysflow-arrow)" : void 0
              }
            ),
            C && A && u && /* @__PURE__ */ j("g", { transform: `translate(${G.x}, ${G.y})`, children: /* @__PURE__ */ rt(
              "g",
              {
                className: "sysflow-edge-quick-add",
                style: { pointerEvents: "all", cursor: "pointer" },
                onClick: (a) => {
                  a.preventDefault(), a.stopPropagation(), u(r);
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
        r.id
      );
    })
  ] });
}, Xg = ({
  entity: e,
  layout: t,
  direction: n = "LR",
  edges: l,
  portOptions: o,
  enableQuickAdd: f = !1,
  onAddConnectedNode: c
}) => {
  const [C, s] = ft(null);
  if (!e.ports || e.ports.length === 0)
    return null;
  const u = zt(
    e,
    t,
    n,
    l,
    o
  );
  return /* @__PURE__ */ j(re, { children: e.ports.map((y) => {
    const w = u.get(y.id);
    if (!w) return null;
    const Z = C === y.id;
    return /* @__PURE__ */ rt(
      "div",
      {
        className: "sysflow-port-hit-area",
        style: {
          left: `${w.localX}px`,
          top: `${w.localY}px`
        },
        title: `${y.label} (${w.side})`,
        onMouseEnter: () => s(y.id),
        onMouseLeave: () => s((b) => b === y.id ? null : b),
        children: [
          /* @__PURE__ */ j("div", { className: `sysflow-port-anchor sysflow-port-${w.side}` }),
          f && Z && c && /* @__PURE__ */ j(
            "button",
            {
              type: "button",
              className: "sysflow-port-quick-add-btn",
              title: `Add connected node on "${y.label}"`,
              onPointerDown: (b) => b.stopPropagation(),
              onPointerUp: (b) => b.stopPropagation(),
              onClick: (b) => {
                b.preventDefault(), b.stopPropagation(), c(e, y.id, w.side);
              },
              children: "+"
            }
          )
        ]
      },
      y.id
    );
  }) });
}, vg = ({
  node: e,
  layout: t,
  selected: n = !1,
  isDrawingEdge: l = !1,
  isDrawingSource: o = !1,
  direction: f = "LR",
  edges: c,
  portOptions: C,
  enableQuickAdd: s = !1,
  onAddConnectedNode: u,
  onPointerDown: y,
  onMouseEnter: w,
  onMouseLeave: Z,
  onClick: b,
  customRenderer: E
}) => /* @__PURE__ */ rt(
  "div",
  {
    className: `sysflow-node ${n ? "sysflow-selected" : ""} ${o ? "sysflow-drawing-source" : ""} ${e.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (N) => {
      if (l) {
        N.stopPropagation();
        return;
      }
      y == null || y(e, N);
    },
    onMouseEnter: () => w == null ? void 0 : w(e.id),
    onMouseLeave: () => Z == null ? void 0 : Z(e.id),
    onClick: b,
    children: [
      /* @__PURE__ */ j(
        Xg,
        {
          entity: e,
          layout: t,
          direction: f,
          edges: c,
          portOptions: C,
          enableQuickAdd: s && !l,
          onAddConnectedNode: u
        }
      ),
      E ? /* @__PURE__ */ j(E, { node: e, selected: n }) : /* @__PURE__ */ rt("div", { style: { padding: "10px 14px" }, children: [
        /* @__PURE__ */ j("div", { style: { fontWeight: 600, fontSize: "13px" }, children: e.label }),
        e.ports.length > 0 && /* @__PURE__ */ rt("div", { style: { fontSize: "11px", opacity: 0.6, marginTop: "4px" }, children: [
          e.ports.length,
          " Port",
          e.ports.length > 1 ? "s" : ""
        ] })
      ] })
    ]
  }
), Qg = ({
  container: e,
  layout: t,
  selected: n,
  isHovered: l = !1,
  hasChildren: o = !1,
  onToggleCollapse: f,
  onPointerDown: c,
  onMouseEnter: C,
  onMouseLeave: s,
  onClick: u,
  customRenderer: y
}) => /* @__PURE__ */ j(
  "div",
  {
    className: `sysflow-container ${n ? "sysflow-selected" : ""} ${l ? "sysflow-hovered" : ""} ${e.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (w) => c(e, w),
    onMouseEnter: C,
    onMouseLeave: s,
    onClick: u,
    children: y ? /* @__PURE__ */ j(
      y,
      {
        container: e,
        selected: n,
        hasChildren: o,
        onToggleCollapse: f
      }
    ) : /* @__PURE__ */ rt(re, { children: [
      /* @__PURE__ */ rt("div", { className: "sysflow-container-header", children: [
        /* @__PURE__ */ j("span", { className: "sysflow-container-title", title: e.label, children: e.label }),
        /* @__PURE__ */ j(
          "button",
          {
            className: "sysflow-collapse-btn",
            onPointerDown: (w) => w.stopPropagation(),
            onPointerUp: (w) => w.stopPropagation(),
            onClick: (w) => {
              w.stopPropagation(), f(e.id, !e.collapsed);
            },
            children: e.collapsed ? "Expand ⊞" : "Collapse ⊟"
          }
        )
      ] }),
      !e.collapsed && !o && /* @__PURE__ */ j("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function _t(e) {
  return Math.max(0, Math.min(1, e));
}
function Ng({
  containerRef: e,
  enabled: t,
  pointerRef: n,
  panBy: l,
  onScrollTick: o,
  edgeThreshold: f = 48,
  maxSpeed: c = 900
}) {
  const C = at(o);
  C.current = o, xt(() => {
    if (!t) return;
    let s = 0, u = performance.now();
    const y = (w) => {
      var N;
      const Z = Math.min((w - u) / 1e3, 0.05);
      u = w;
      const b = e.current, E = n.current;
      if (b && E) {
        const r = b.getBoundingClientRect();
        let I = 0, S = 0;
        const g = E.x - r.left, A = r.right - E.x, m = E.y - r.top, G = r.bottom - E.y;
        if (g < f ? I += _t(1 - g / f) : A < f && (I -= _t(1 - A / f)), m < f ? S += _t(1 - m / f) : G < f && (S -= _t(1 - G / f)), I !== 0 || S !== 0) {
          const a = Math.sign(I) * I * I * c * Z, p = Math.sign(S) * S * S * c * Z;
          l(a, p), (N = C.current) == null || N.call(C, E);
        }
      }
      s = requestAnimationFrame(y);
    };
    return s = requestAnimationFrame(y), () => cancelAnimationFrame(s);
  }, [t, e, n, l, f, c]);
}
const Vg = {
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
function Wg(e) {
  if (!e) return {};
  const t = {};
  for (const [n, l] of Object.entries(e))
    if (l !== void 0) {
      const o = Vg[n] || `--sysflow-${n.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
      t[o] = l;
    }
  return t;
}
const Tg = new Lg(), jg = ({
  graph: e,
  onChange: t,
  history: n,
  enableShortcuts: l = !0,
  onNodeClick: o,
  layoutEngine: f,
  interactionStrategy: c = Tg,
  direction: C = "TB",
  layoutOptions: s,
  portPlacementMode: u,
  routing: y,
  showEdgeArrows: w = !0,
  nodeTypes: Z,
  containerTypes: b,
  zoomBounds: E,
  className: N = "",
  selectedIds: r = [],
  theme: I = "dark",
  themeTokens: S,
  style: g,
  enableQuickAdd: A,
  enableEdgeQuickAdd: m,
  isDrawingEdge: G,
  onDrawingEdgeChange: a,
  onNodeCreate: p,
  onEdgeCreate: h,
  onNodeDelete: K,
  onContainerDelete: i,
  onEdgeDelete: B,
  edgeScrollMode: Y = "always",
  edgeScrollThreshold: P = 15,
  edgeScrollSpeed: V = 900
}) => {
  var Be, we, me;
  const $ = at(null), D = at(null);
  !f && !D.current && (D.current = new Zg());
  const _ = f || D.current, {
    transform: q,
    panBy: M,
    screenToWorld: U,
    startPan: H,
    updatePan: W,
    endPan: x,
    applyPinch: Q,
    resetTransform: J,
    zoomIn: v,
    zoomOut: F,
    zoomToFit: st,
    isPanning: z
  } = kg($, E), { measurements: T, registerMeasureElement: tt } = xg(e), [R, ot] = ft({ nodes: {}, containers: {} }), [lt, Ct] = ft(!1), nt = G ?? lt, Kt = et(
    (d) => {
      G === void 0 && Ct(d), a == null || a(d);
    },
    [G, a]
  ), [gt, Jt] = ft(null), [qt, Ht] = ft(null), [it, St] = ft(null);
  xt(() => {
    nt || (Jt(null), Ht(null), St(null));
  }, [nt]);
  const pt = se(
    () => ({
      direction: C,
      mode: u ?? (C === "TB" || C === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: R.nodes
    }),
    [C, u, R.nodes]
  ), ae = (s == null ? void 0 : s.mode) === "flow" || u === "strict-flow", [At, Dt] = ft(null), Qt = at(null), [Nt, ue] = ft("select"), [Qe, te] = ft(!1), [Ne, Vt] = ft(!1), Yt = at(!1), mt = at(/* @__PURE__ */ new Map()), bt = at(null), ee = et(
    (d, k) => !!(d.button === 1 || d.button === 2 || Yt.current || Nt === "pan" || d.pointerType === "touch" && k),
    [Nt]
  ), {
    dragState: ht,
    hoveredContainerId: Ve,
    handlePointerDown: fe,
    handlePointerMove: We,
    handlePointerUp: ge,
    updateDragAtScreenPos: oe,
    consumeSuppressClick: Te
  } = Eg(
    e,
    R,
    c,
    U,
    t,
    r
  ), Wt = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (d) => {
    const k = Math.random() * 16 | 0;
    return (d === "x" ? k : k & 3 | 8).toString(16);
  }), Pt = at(null), Xt = at(null), [Tt, Ut] = ft(!1), he = et((d, k) => {
    Pt.current = { x: d, y: k }, Xt.current = { x: d, y: k }, Ut(!1);
  }, []), ne = et(
    (d, k) => {
      Pt.current = { x: d, y: k }, !Tt && Xt.current && Math.hypot(
        d - Xt.current.x,
        k - Xt.current.y
      ) > 4 && Ut(!0);
    },
    [Tt]
  ), Me = !!ht && Tt || !!At && Tt || !!(nt && gt && !it) && Tt, Re = Y === "off" || z.current || bt.current || it ? !1 : Y === "always" ? !0 : Me;
  Ng({
    containerRef: $,
    enabled: Re,
    pointerRef: Pt,
    panBy: M,
    edgeThreshold: P,
    maxSpeed: V,
    onScrollTick: (d) => {
      const k = U(d.x, d.y);
      nt && gt && Ht(k), At && Dt(
        (X) => X ? { ...X, currentX: k.x, currentY: k.y } : null
      ), !nt && ht && oe(d.x, d.y);
    }
  }), xt(() => {
    if (!ht) return;
    const d = (X) => {
      var L;
      ne(X.clientX, X.clientY), (L = $.current) != null && L.contains(X.target) || oe(X.clientX, X.clientY);
    }, k = (X) => {
      var L;
      (L = $.current) != null && L.contains(X.target) || ge(X), Xt.current = null, Ut(!1);
    };
    return window.addEventListener("pointermove", d), window.addEventListener("pointerup", k), () => {
      window.removeEventListener("pointermove", d), window.removeEventListener("pointerup", k);
    };
  }, [ht, ne, oe, ge]);
  const $t = et(
    (d, k) => {
      if (!d.ports || d.ports.length === 0) return [];
      if (!ae)
        return d.ports;
      const O = k === "source" ? C === "BT" ? "top" : C === "TB" ? "bottom" : C === "LR" ? "right" : "left" : C === "BT" ? "bottom" : C === "TB" ? "top" : C === "LR" ? "left" : "right", It = R.nodes[d.id], dt = It ? zt(
        d,
        It,
        C,
        e.edges,
        pt
      ) : null;
      return d.ports.filter((yt) => {
        var wt;
        return (((wt = dt == null ? void 0 : dt.get(yt.id)) == null ? void 0 : wt.side) ?? yt.side) === O;
      });
    },
    [ae, C, R.nodes, e.edges, pt]
  ), Ie = et(
    (d, k, X, L, O) => {
      if (d === X) return;
      const It = `${d}:${k}->${X}:${L}`;
      O != null && O.has(It) || Object.values(e.edges).some(
        (yt) => yt.sourceId === d && yt.sourcePortId === k && yt.targetId === X && yt.targetPortId === L
      ) || (O == null || O.add(It), t({
        type: "EDGE_CREATE",
        payload: {
          edge: {
            sourceId: d,
            sourcePortId: k,
            targetId: X,
            targetPortId: L
          }
        }
      }));
    },
    [e.edges, t]
  ), vt = et(() => {
    Jt(null), Ht(null), St(null), Kt(!1);
  }, [Kt]), Mt = et(
    (d, k, X = /* @__PURE__ */ new Set()) => {
      for (let L = 0; L < k.length; L++) {
        const O = k[L];
        if (O === d.nodeId) continue;
        const It = e.nodes[O];
        if (!It) continue;
        const dt = $t(It, "destination");
        if (dt.length !== 0)
          if (dt.length === 1)
            Ie(
              d.nodeId,
              d.portId,
              It.id,
              dt[0].id,
              X
            );
          else {
            St({
              role: "destination",
              node: It,
              candidatePorts: dt,
              source: d,
              remainingDestNodeIds: k.slice(L + 1)
            });
            return;
          }
      }
      vt();
    },
    [e.nodes, $t, Ie, vt]
  ), Rt = se(() => {
    if (!gt) return null;
    const d = e.nodes[gt.nodeId], k = R.nodes[gt.nodeId];
    if (!d || !k) return null;
    const L = zt(
      d,
      k,
      C,
      e.edges,
      pt
    ).get(gt.portId);
    return L ? { x: L.worldX, y: L.worldY } : {
      x: k.x + k.width / 2,
      y: k.y + k.height / 2
    };
  }, [gt, e.nodes, e.edges, R.nodes, C, pt]), Fe = et(
    (d, k, X) => {
      if (!it) {
        if (!gt) {
          const L = $t(d, "source");
          if (L.length === 0) return;
          L.length === 1 ? (Jt({ nodeId: d.id, portId: L[0].id }), Ht(U(k, X)), he(k, X)) : St({
            role: "source",
            node: d,
            candidatePorts: L
          });
          return;
        }
        d.id !== gt.nodeId && Mt(gt, [d.id]);
      }
    },
    [
      it,
      gt,
      $t,
      U,
      Mt
    ]
  ), Oe = (d) => {
    if (it) {
      if (it.role === "source") {
        const k = {
          nodeId: it.node.id,
          portId: d.id
        }, X = R.nodes[it.node.id];
        if (X) {
          const O = zt(
            it.node,
            X,
            C,
            e.edges,
            pt
          ).get(d.id);
          O && Ht({ x: O.worldX, y: O.worldY });
        }
        Jt(k), St(null);
      } else if (it.role === "destination" && it.source) {
        const k = it.source, X = it.remainingDestNodeIds || [];
        Ie(k.nodeId, k.portId, it.node.id, d.id), St(null), X.length > 0 ? Mt(k, X) : vt();
      }
    }
  };
  xt(() => {
    const d = (L) => {
      var yt, Bt, wt, ct;
      if (L.target instanceof HTMLInputElement || L.target instanceof HTMLTextAreaElement || L.target instanceof HTMLSelectElement || L.target instanceof HTMLElement && L.target.isContentEditable)
        return;
      const O = L.ctrlKey || L.metaKey, It = L.key.toLowerCase();
      if (L.key === "Escape") {
        L.preventDefault(), Dt(null), Qt.current = null, (nt || it || gt) && vt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (l !== !1 && !O && !L.altKey) {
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
        if (nt) return;
        if (L.preventDefault(), r.length > 0) {
          if (K || B || i)
            for (const ut of r)
              e.nodes[ut] ? K == null || K(ut) : e.containers[ut] ? (yt = i || K) == null || yt(ut) : e.edges[ut] && (B == null || B(ut));
          n != null && n.deleteSelection && n.deleteSelection(r), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (l !== !1 && n) {
        if (O && It === "z") {
          L.preventDefault(), L.shiftKey ? n.redo() : n.undo();
          return;
        }
        if (O && It === "y") {
          L.preventDefault(), n.redo();
          return;
        }
        if (O && It === "c" && r.length > 0) {
          L.preventDefault(), (Bt = n.copyEntity) == null || Bt.call(n, r);
          return;
        }
        if (O && It === "x" && r.length > 0) {
          L.preventDefault(), (wt = n.cutEntity) == null || wt.call(n, r), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
          return;
        }
        if (O && It === "v") {
          L.preventDefault();
          const ut = (ct = n.pasteEntity) == null ? void 0 : ct.call(n);
          Array.isArray(ut) && ut.length > 0 && t({
            type: "SELECTION_CHANGE",
            payload: { selectedIds: ut }
          });
          return;
        }
      }
      if (L.code === "Space" && (L.preventDefault(), Yt.current = !0, te(!0)), It === "f" && !O) {
        L.preventDefault(), st(R);
        return;
      }
      if (O && It === "a" && !nt) {
        L.preventDefault();
        const ut = [
          ...Object.keys(e.nodes),
          ...Object.keys(e.containers)
        ];
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: ut } });
        return;
      }
      const dt = Object.keys(e.nodes);
      if (!(dt.length === 0 || nt) && L.key === "Tab") {
        L.preventDefault();
        const ut = r.length > 0 ? dt.indexOf(r[0]) : -1;
        let Ft;
        L.shiftKey ? Ft = ut <= 0 ? dt.length - 1 : ut - 1 : Ft = (ut + 1) % dt.length, t({ type: "SELECTION_CHANGE", payload: { selectedIds: [dt[Ft]] } });
      }
    }, k = (L) => {
      L.code === "Space" && (Yt.current = !1, te(!1));
    }, X = () => {
      Yt.current = !1, te(!1);
    };
    return window.addEventListener("keydown", d), window.addEventListener("keyup", k), window.addEventListener("blur", X), () => {
      window.removeEventListener("keydown", d), window.removeEventListener("keyup", k), window.removeEventListener("blur", X);
    };
  }, [
    e,
    R,
    r,
    st,
    t,
    n,
    l,
    K,
    i,
    B,
    nt,
    it,
    gt,
    Kt,
    vt
  ]);
  const ze = et(
    (d, k, X) => {
      var ut;
      const L = Wt(), O = Wt(), It = d.ports.find((Ft) => Ft.id === k), dt = ((ut = It == null ? void 0 : It.label) == null ? void 0 : ut.toLowerCase()) || "", yt = dt === "in" || dt.startsWith("in_") || dt.endsWith("_in"), Bt = dt === "out" || dt.startsWith("out_") || dt.endsWith("_out"), ct = yt ? !0 : Bt ? !1 : C === "BT" && X === "bottom" || C === "TB" && X === "top" || C === "LR" && X === "left" || C === "RL" && X === "right";
      p && h ? (p({
        id: L,
        type: d.type || "FlowTask",
        label: `New ${d.type || "Task"}`,
        parentId: d.parentId ?? null
      }), ct ? h(L, d.id, O) : h(d.id, L, O)) : t({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: d,
          position: X,
          portId: k,
          direction: C,
          suggestedNewNodeId: L,
          suggestedNewEdgeId: O
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [L] }
      });
    },
    [C, t, p, h]
  ), je = et(
    (d) => {
      const k = Wt(), X = Wt(), L = Wt(), O = e.nodes[d.sourceId], It = (O == null ? void 0 : O.type) || "FlowTask";
      p && h && B ? (B(d.id), p({
        id: k,
        type: It,
        label: `New ${It}`,
        parentId: (O == null ? void 0 : O.parentId) ?? null
      }), h(d.sourceId, k, X), h(k, d.targetId, L)) : t({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: d,
          direction: C,
          suggestedNewNodeId: k,
          suggestedNewEdge1Id: X,
          suggestedNewEdge2Id: L
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [k] }
      });
    },
    [C, e.nodes, t, p, h, B]
  );
  xt(() => {
    let d = !1, k = 16 / 9;
    if ($.current) {
      const L = $.current.getBoundingClientRect();
      L.width > 0 && L.height > 0 && (k = L.width / L.height);
    }
    const X = {
      direction: C,
      aspectRatio: k,
      ...s
    };
    return _.execute(e, T, X).then((L) => {
      d || ot(L);
    }), () => {
      d = !0;
    };
  }, [e, T, _, C, s]);
  const Je = (d) => {
    const k = d.target;
    if (!(k.closest(".sysflow-controls-panel") || k.closest(".sysflow-port-modal-backdrop") || k.closest(".sysflow-drawing-banner")) && (mt.current.set(d.pointerId, {
      x: d.clientX,
      y: d.clientY,
      pointerType: d.pointerType
    }), mt.current.size === 2)) {
      x(), Vt(!1), Dt(null), Qt.current = null;
      const X = Array.from(mt.current.values()), L = Math.hypot(X[1].x - X[0].x, X[1].y - X[0].y) || 1, O = (X[0].x + X[1].x) / 2, It = (X[0].y + X[1].y) / 2, dt = U(O, It);
      bt.current = {
        startDist: L,
        startZoom: q.zoom,
        worldMidX: dt.x,
        worldMidY: dt.y
      };
    }
  }, Ue = (d) => {
    if (mt.current.has(d.pointerId) && (mt.current.set(d.pointerId, {
      x: d.clientX,
      y: d.clientY,
      pointerType: d.pointerType
    }), bt.current && mt.current.size === 2)) {
      d.stopPropagation();
      const k = Array.from(mt.current.values()), X = Math.hypot(k[1].x - k[0].x, k[1].y - k[0].y) || 1, L = (k[0].x + k[1].x) / 2, O = (k[0].y + k[1].y) / 2, It = bt.current.startZoom * (X / bt.current.startDist);
      Q(
        bt.current.worldMidX,
        bt.current.worldMidY,
        L,
        O,
        It
      );
    }
  }, ye = (d) => {
    if (mt.current.delete(d.pointerId), bt.current && mt.current.size < 2)
      if (bt.current = null, d.pointerType === "touch" && (Pt.current = null), mt.current.size === 1) {
        const k = Array.from(mt.current.values())[0];
        H(k.x, k.y), Vt(!0);
      } else
        x(), Vt(!1);
  }, $e = (d) => {
    if (bt.current) return;
    const k = d.target, X = k === $.current || k.classList.contains("sysflow-viewport") || k.classList.contains("sysflow-dom-layer") || k.tagName.toLowerCase() === "svg";
    if (ee(d, X)) {
      d.currentTarget.setPointerCapture(d.pointerId), H(d.clientX, d.clientY), Vt(!0);
      return;
    }
    if (d.button === 0 && X) {
      d.currentTarget.setPointerCapture(d.pointerId);
      const L = U(d.clientX, d.clientY);
      Qt.current = { x: d.clientX, y: d.clientY }, he(d.clientX, d.clientY), Dt({
        startX: L.x,
        startY: L.y,
        currentX: L.x,
        currentY: L.y
      }), nt || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, _e = (d) => {
    if (!bt.current)
      if (d.pointerType !== "touch" && ne(d.clientX, d.clientY), nt && gt && Ht(U(d.clientX, d.clientY)), z.current)
        W(d.clientX, d.clientY);
      else if (At) {
        const k = U(d.clientX, d.clientY);
        Dt(
          (X) => X ? { ...X, currentX: k.x, currentY: k.y } : null
        );
      } else !nt && ht && We(d);
  }, qe = (d) => {
    if (Xt.current = null, Ut(!1), d.pointerType === "touch" && (Pt.current = null), d.currentTarget.hasPointerCapture(d.pointerId) && d.currentTarget.releasePointerCapture(d.pointerId), z.current && (x(), Vt(!1)), At) {
      const k = Math.min(At.startX, At.currentX), X = Math.min(At.startY, At.currentY), L = Math.max(At.startX, At.currentX), O = Math.max(At.startY, At.currentY), It = Qt.current, yt = (It ? Math.hypot(d.clientX - It.x, d.clientY - It.y) : 0) > 5 || L - k > 4 || O - X > 4;
      if (nt) {
        if (!yt)
          vt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (gt) {
          const Bt = [];
          for (const [wt, ct] of Object.entries(R.nodes))
            wt !== gt.nodeId && ct.x < L && ct.x + ct.width > k && ct.y < O && ct.y + ct.height > X && Bt.push(wt);
          Bt.length > 0 && Mt(gt, Bt);
        }
      } else if (yt) {
        const Bt = [];
        for (const [wt, ct] of Object.entries(R.nodes))
          ct.x < L && ct.x + ct.width > k && ct.y < O && ct.y + ct.height > X && Bt.push(wt);
        for (const [wt, ct] of Object.entries(R.containers))
          ct.x < L && ct.x + ct.width > k && ct.y < O && ct.y + ct.height > X && Bt.push(wt);
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: Bt } });
      }
      Dt(null), Qt.current = null;
    }
    !nt && ht && ge(d);
  }, tg = A ?? (s == null ? void 0 : s.mode) === "flow", eg = (m ?? A ?? (s == null ? void 0 : s.mode) === "flow") && !nt, gg = Object.values(e.containers), og = I === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", ng = se(() => ({
    outline: "none",
    ...Wg(S),
    ...g
  }), [S, g]);
  return /* @__PURE__ */ rt(
    "div",
    {
      ref: $,
      className: `sysflow-canvas ${og} ${nt ? "sysflow-drawing-edge" : ""} ${Nt === "pan" || Qe ? "sysflow-tool-pan" : ""} ${Ne ? "sysflow-is-panning" : ""} ${N}`,
      "data-theme": I,
      style: ng,
      onContextMenu: (d) => d.preventDefault(),
      onPointerDownCapture: Je,
      onPointerMoveCapture: Ue,
      onPointerUpCapture: ye,
      onPointerCancelCapture: ye,
      onPointerDown: $e,
      onPointerMove: _e,
      onPointerUp: qe,
      onPointerLeave: () => {
        Y === "always" && !ht && !At && !gt && (Pt.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ j(
          Yg,
          {
            graph: e,
            registerMeasureElement: tt,
            nodeTypes: Z,
            containerTypes: b
          }
        ),
        nt && /* @__PURE__ */ j(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (d) => d.stopPropagation(),
            children: /* @__PURE__ */ j("span", { children: gt ? `Source: "${((Be = e.nodes[gt.nodeId]) == null ? void 0 : Be.label) || gt.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
          }
        ),
        /* @__PURE__ */ rt(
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
                    d.currentTarget.blur(), v();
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
                    d.currentTarget.blur(), F();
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
                    d.currentTarget.blur(), st(R);
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom to Fit (F)",
                  children: "Fit"
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ rt(
          "div",
          {
            className: "sysflow-viewport",
            style: {
              transform: `translate(${q.x}px, ${q.y}px) scale(${q.zoom})`
            },
            children: [
              At && /* @__PURE__ */ j(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: `${Math.min(At.startX, At.currentX)}px`,
                    top: `${Math.min(At.startY, At.currentY)}px`,
                    width: `${Math.abs(At.currentX - At.startX)}px`,
                    height: `${Math.abs(At.currentY - At.startY)}px`,
                    backgroundColor: "color-mix(in srgb, var(--sysflow-node-selected, #aa9460) 15%, transparent)",
                    border: "1px dashed var(--sysflow-node-selected, #aa9460)",
                    borderRadius: "2px",
                    pointerEvents: "none",
                    zIndex: 90
                  }
                }
              ),
              nt && Rt && qt && /* @__PURE__ */ rt("svg", { className: "sysflow-edge-layer", style: { pointerEvents: "none", zIndex: 80 }, children: [
                /* @__PURE__ */ j(
                  "line",
                  {
                    x1: Rt.x,
                    y1: Rt.y,
                    x2: qt.x,
                    y2: qt.y,
                    stroke: "var(--sysflow-edge-selected, #38bdf8)",
                    strokeWidth: 2,
                    strokeDasharray: "6 4"
                  }
                ),
                /* @__PURE__ */ j(
                  "circle",
                  {
                    cx: Rt.x,
                    cy: Rt.y,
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
                  children: gg.map((d) => {
                    const k = R.containers[d.id];
                    if (!k) return null;
                    const X = Object.values(e.nodes).some((L) => L.parentId === d.id) || Object.values(e.containers).some((L) => L.parentId === d.id);
                    return /* @__PURE__ */ j(
                      Qg,
                      {
                        container: d,
                        layout: k,
                        selected: r.includes(d.id),
                        isHovered: Ve === d.id,
                        hasChildren: X,
                        customRenderer: d.type ? b == null ? void 0 : b[d.type] : void 0,
                        onToggleCollapse: (L, O) => {
                          nt || t({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: L, collapsed: O }
                          });
                        },
                        onPointerDown: (L, O) => {
                          if (!ee(O, !1)) {
                            if (nt) {
                              O.stopPropagation();
                              return;
                            }
                            fe(L, O);
                          }
                        },
                        onClick: (L) => {
                          L.stopPropagation(), !(nt || Nt === "pan" || Yt.current) && t({
                            type: "SELECTION_CHANGE",
                            payload: { selectedIds: [d.id] }
                          });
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
                  layout: R,
                  selectedIds: r,
                  direction: C,
                  showArrows: w,
                  routing: y,
                  portOptions: pt,
                  enableEdgeQuickAdd: eg,
                  onInsertNodeOnEdge: je,
                  onEdgeClick: (d) => {
                    nt || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [d] } });
                  }
                }
              ),
              /* @__PURE__ */ j(
                "div",
                {
                  className: "sysflow-nodes-layer",
                  style: { position: "absolute", zIndex: 10, pointerEvents: "none" },
                  children: Object.values(e.nodes).map((d) => {
                    const k = R.nodes[d.id];
                    return k ? /* @__PURE__ */ j(
                      vg,
                      {
                        node: d,
                        layout: k,
                        direction: C,
                        edges: e.edges,
                        portOptions: pt,
                        selected: r.includes(d.id),
                        isDrawingEdge: nt,
                        isDrawingSource: (gt == null ? void 0 : gt.nodeId) === d.id,
                        customRenderer: d.type ? Z == null ? void 0 : Z[d.type] : void 0,
                        enableQuickAdd: tg,
                        onAddConnectedNode: ze,
                        onPointerDown: (X, L) => {
                          ee(L, !1) || fe(X, L);
                        },
                        onClick: (X) => {
                          if (X.stopPropagation(), !(Nt === "pan" || Yt.current) && !Te()) {
                            if (nt) {
                              Fe(d, X.clientX, X.clientY);
                              return;
                            }
                            t({
                              type: "SELECTION_CHANGE",
                              payload: { selectedIds: [d.id] }
                            }), o == null || o(d.id, d);
                          }
                        }
                      },
                      d.id
                    ) : null;
                  })
                }
              ),
              !nt && ht && /* @__PURE__ */ j(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${ht.ghostPosition.x}px, ${ht.ghostPosition.y}px)`,
                    width: `${((we = T.get(ht.draggedEntity.id)) == null ? void 0 : we.width) || 200}px`,
                    height: `${((me = T.get(ht.draggedEntity.id)) == null ? void 0 : me.height) || 64}px`
                  },
                  children: /* @__PURE__ */ rt("div", { style: { padding: "8px 12px", fontWeight: 600 }, children: [
                    ht.draggedEntity.label,
                    ht.draggedEntities.length > 1 && /* @__PURE__ */ rt("span", { style: { marginLeft: 8, opacity: 0.75, fontSize: "0.85em" }, children: [
                      "+",
                      ht.draggedEntities.length - 1,
                      " more"
                    ] })
                  ] })
                }
              )
            ]
          }
        ),
        it && /* @__PURE__ */ j(
          "div",
          {
            className: "sysflow-port-modal-backdrop",
            onPointerDown: (d) => d.stopPropagation(),
            onClick: (d) => {
              d.stopPropagation(), St(null);
            },
            children: /* @__PURE__ */ rt(
              "div",
              {
                className: "sysflow-port-modal",
                onClick: (d) => d.stopPropagation(),
                children: [
                  /* @__PURE__ */ rt("div", { className: "sysflow-port-modal-header", children: [
                    /* @__PURE__ */ j("h4", { style: { margin: 0, fontSize: 15 }, children: it.role === "source" ? "Select Source Port" : "Select Destination Port" }),
                    /* @__PURE__ */ rt("span", { style: { fontSize: 12, color: "var(--sysflow-node-subtext)" }, children: [
                      "Node: ",
                      /* @__PURE__ */ j("strong", { children: it.node.label }),
                      it.remainingDestNodeIds && it.remainingDestNodeIds.length > 0 && /* @__PURE__ */ rt(re, { children: [
                        " (",
                        it.remainingDestNodeIds.length,
                        " more queued)"
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ j("div", { className: "sysflow-port-modal-list", children: it.candidatePorts.map((d) => {
                    var k;
                    return /* @__PURE__ */ rt(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-port-modal-option",
                        onClick: () => Oe(d),
                        children: [
                          /* @__PURE__ */ j("span", { style: { fontWeight: 600 }, children: d.label }),
                          /* @__PURE__ */ rt("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                            d.side ? `side: ${d.side}` : d.id,
                            (k = d.data) != null && k.busWidth ? ` • ${String(d.data.busWidth)}` : ""
                          ] })
                        ]
                      },
                      d.id
                    );
                  }) }),
                  /* @__PURE__ */ rt("div", { className: "sysflow-port-modal-footer", children: [
                    it.role === "destination" && it.remainingDestNodeIds && it.remainingDestNodeIds.length > 0 && /* @__PURE__ */ j(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => {
                          const d = it.source, k = it.remainingDestNodeIds;
                          St(null), Mt(d, k);
                        },
                        children: "Skip Node"
                      }
                    ),
                    /* @__PURE__ */ j(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => St(null),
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
  Qg as GraphContainer,
  Pg as GraphEdgeLayer,
  vg as GraphNode,
  Xg as GraphPortLayer,
  Lg as ReparentStrategy,
  Kg as SugiyamaEngine,
  jg as SysFlowCanvas,
  Zg as WorkerBridge,
  zt as computeEntityPortLocations,
  be as pruneDanglingEdges,
  Ye as resolveEffectiveEntityId,
  Wg as themeTokensToStyle,
  kg as useCanvasTransform,
  Eg as useDragGesture,
  zg as useGraphHistory,
  xg as useMeasurement
};
