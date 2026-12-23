var oI = Object.defineProperty;
var nI = (t, g, e) => g in t ? oI(t, g, { enumerable: !0, configurable: !0, writable: !0, value: e }) : t[g] = e;
var Ct = (t, g, e) => nI(t, typeof g != "symbol" ? g + "" : g, e);
import { useState as xg, useRef as Gg, useCallback as ig, useEffect as Jg, useMemo as ut } from "react";
import { jsxs as yg, jsx as eg, Fragment as ft } from "react/jsx-runtime";
function sI(t, g, e, A) {
  const o = (B) => {
    const a = e.find(
      (d) => d.sourceId === g && d.sourcePortId === B || d.targetId === g && d.targetPortId === B
    );
    if (!a) return null;
    const n = a.sourceId === g ? a.targetId : a.sourceId, C = A[n];
    return C ? { x: C.x + C.width / 2, y: C.y + C.height / 2 } : null;
  };
  ["left", "right"].forEach((B) => {
    t[B].sort((a, n) => {
      var h, f;
      const C = ((h = o(a.id)) == null ? void 0 : h.y) ?? 0, d = ((f = o(n.id)) == null ? void 0 : f.y) ?? 0;
      return C - d;
    });
  }), ["top", "bottom"].forEach((B) => {
    t[B].sort((a, n) => {
      var h, f;
      const C = ((h = o(a.id)) == null ? void 0 : h.x) ?? 0, d = ((f = o(n.id)) == null ? void 0 : f.x) ?? 0;
      return C - d;
    });
  });
}
function CI(t, g, e, A, o, B) {
  if (!o || !B)
    return e ? "left" : "right";
  const a = A.find(
    (f) => e ? f.targetId === t && f.targetPortId === g : f.sourceId === t && f.sourcePortId === g
  );
  if (!a) return e ? "left" : "right";
  const n = e ? a.sourceId : a.targetId, C = o[n];
  if (!C) return e ? "left" : "right";
  const d = C.x + C.width / 2 - (B.x + B.width / 2), h = C.y + C.height / 2 - (B.y + B.height / 2);
  return Math.abs(d) > Math.abs(h) ? d > 0 ? "right" : "left" : h > 0 ? "bottom" : "top";
}
function tt(t, g, e = "LR", A, o) {
  const B = /* @__PURE__ */ new Map();
  if (!t || !g || !t.ports || t.ports.length === 0)
    return B;
  const a = (o == null ? void 0 : o.direction) || e, n = a === "TB" || a === "BT", C = (o == null ? void 0 : o.mode) || (n ? "strict-flow" : "perimeter-optimized"), d = A ? Array.isArray(A) ? A : Object.values(A) : [], h = {
    left: [],
    right: [],
    top: [],
    bottom: []
  }, f = new Set(
    d.filter((Z) => Z.targetId === t.id).map((Z) => Z.targetPortId)
  );
  new Set(
    d.filter((Z) => Z.sourceId === t.id).map((Z) => Z.sourcePortId)
  ), t.ports.forEach((Z) => {
    let N = Z.side || "auto";
    if (N !== "auto") {
      h[N].push(Z);
      return;
    }
    if (C === "strict-flow") {
      const v = f.has(Z.id) || Z.label.toLowerCase().includes("in");
      switch (a) {
        case "BT":
          N = v ? "bottom" : "top";
          break;
        case "TB":
          N = v ? "top" : "bottom";
          break;
        case "RL":
          N = v ? "right" : "left";
          break;
        case "LR":
        default:
          N = v ? "left" : "right";
          break;
      }
    } else
      N = CI(
        t.id,
        Z.id,
        f.has(Z.id),
        d,
        o == null ? void 0 : o.nodeLayouts,
        g
      );
    h[N].push(Z);
  }), C === "perimeter-optimized" && (o != null && o.nodeLayouts) && sI(h, t.id, d, o.nodeLayouts);
  const H = (Z, N) => {
    const v = Z.length;
    Z.forEach((s, I) => {
      let K = 0, c = 0;
      N === "left" || N === "right" ? (c = g.height / (v + 1) * (I + 1), K = N === "left" ? 0 : g.width) : (K = g.width / (v + 1) * (I + 1), c = N === "top" ? 0 : g.height), B.set(s.id, {
        portId: s.id,
        side: N,
        localX: K,
        localY: c,
        worldX: g.x + K,
        worldY: g.y + c
      });
    });
  };
  return H(h.left, "left"), H(h.right, "right"), H(h.top, "top"), H(h.bottom, "bottom"), B;
}
function Zt(t) {
  const g = {}, e = (A) => {
    var B;
    const o = t.nodes[A];
    return new Set(((B = o == null ? void 0 : o.ports) == null ? void 0 : B.map((a) => a.id)) || []);
  };
  for (const [A, o] of Object.entries(t.edges)) {
    const B = e(o.sourceId), a = e(o.targetId), n = B.has(o.sourcePortId), C = a.has(o.targetPortId);
    n && C && (g[A] = o);
  }
  return {
    ...t,
    edges: g
  };
}
class yt {
  /**
   * Brandes-Kopf secondary-axis coordinate assignment.
   * Returns top-left secondary-axis coordinates for every node (including dummies).
   */
  static assignBrandesKopf(g) {
    const { layers: e, adjList: A, inAdjList: o, dummyIds: B, getBreadth: a, secondaryGap: n, getGap: C, sameGroup: d } = g, h = /* @__PURE__ */ new Map();
    if (e.length === 0) return h;
    const f = /* @__PURE__ */ new Map();
    e.forEach((l) => l.forEach((w, S) => f.set(w, S)));
    const H = (l, w) => B.has(l) && B.has(w), Z = /* @__PURE__ */ new Set();
    for (let l = 0; l < e.length - 1; l++) {
      const w = e[l], S = e[l + 1];
      let P = 0, r = 0;
      for (let b = 0; b < S.length; b++) {
        const u = S[b];
        let G = null;
        if (B.has(u)) {
          for (const x of o.get(u) || [])
            if (H(x, u)) {
              G = x;
              break;
            }
        }
        if (b === S.length - 1 || G !== null) {
          const x = G !== null ? f.get(G) : w.length - 1;
          for (let Y = r; Y <= b; Y++) {
            const Q = S[Y];
            for (const W of o.get(Q) || []) {
              const p = f.get(W);
              p !== void 0 && (p < P || p > x) && !H(W, Q) && Z.add(`${W}->${Q}`);
            }
          }
          r = b + 1, P = x;
        }
      }
    }
    const N = (l, w) => Z.has(`${l}->${w}`) || Z.has(`${w}->${l}`), v = (l, w) => {
      const S = C ? C(l, w) : n;
      return a(l) / 2 + S + a(w) / 2;
    }, s = (l, w) => {
      const S = l === "down" ? [...e] : [...e].reverse(), P = w === "left" ? S : S.map((p) => [...p].reverse()), r = l === "down" ? o : A, b = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
      P.forEach((p, T) => {
        p.forEach((J, j) => {
          b.set(J, j), u.set(J, T);
        });
      });
      const G = /* @__PURE__ */ new Map(), x = /* @__PURE__ */ new Map();
      for (const p of P)
        for (const T of p)
          G.set(T, T), x.set(T, T);
      for (let p = 1; p < P.length; p++) {
        const T = new Set(P[p - 1]);
        let J = -1;
        for (const j of P[p]) {
          const tg = Array.from(r.get(j) || []).filter((Dg) => T.has(Dg)).sort((Dg, Kg) => b.get(Dg) - b.get(Kg)), U = tg.length;
          if (U === 0) continue;
          const dg = Math.floor((U - 1) / 2), Eg = Math.floor(U / 2), mg = dg === Eg ? [dg] : [dg, Eg];
          if (d && mg.length === 2) {
            const Dg = tg[mg[0]], Kg = tg[mg[1]];
            d(j, Kg) && !d(j, Dg) && mg.reverse();
          }
          for (const Dg of mg) {
            const Kg = tg[Dg], Xg = b.get(Kg);
            if (x.get(j) === j && !N(Kg, j) && J < Xg) {
              x.set(Kg, j), G.set(j, G.get(Kg)), x.set(j, G.get(j)), J = Xg;
              break;
            }
          }
        }
      }
      const Y = /* @__PURE__ */ new Map(), Q = (p) => {
        if (Y.has(p)) return;
        Y.set(p, 0);
        let T = p;
        do {
          const J = b.get(T);
          if (J > 0) {
            const j = P[u.get(T)][J - 1], tg = G.get(j);
            Q(tg);
            const U = v(j, T);
            Y.set(p, Math.max(Y.get(p), Y.get(tg) + U));
          }
          T = x.get(T);
        } while (T !== p);
      };
      for (const p of P)
        for (const T of p)
          G.get(T) === T && Q(T);
      const W = /* @__PURE__ */ new Map();
      for (const p of P)
        for (const T of p) {
          const J = Y.get(G.get(T));
          W.set(T, w === "left" ? J : -J);
        }
      return W;
    }, I = [
      { centers: s("down", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: s("down", "right"), hDir: "right", minL: 0, maxR: 0 },
      { centers: s("up", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: s("up", "right"), hDir: "right", minL: 0, maxR: 0 }
    ];
    let K = 1 / 0, c = I[0];
    for (const l of I) {
      let w = 1 / 0, S = -1 / 0;
      for (const [r, b] of l.centers.entries()) {
        const u = a(r) / 2;
        w = Math.min(w, b - u), S = Math.max(S, b + u);
      }
      l.minL = w, l.maxR = S;
      const P = S - w;
      P < K && (K = P, c = l);
    }
    const m = (c.minL + c.maxR) / 2;
    for (const l of I) {
      const S = l.maxR - l.minL <= K + 1 ? l.hDir === "left" ? c.minL - l.minL : c.maxR - l.maxR : m - (l.minL + l.maxR) / 2;
      if (S !== 0)
        for (const [P, r] of l.centers.entries())
          l.centers.set(P, r + S);
    }
    for (const l of e)
      for (const w of l) {
        const S = I.map((r) => r.centers.get(w)).sort((r, b) => r - b), P = (S[1] + S[2]) / 2;
        h.set(w, P - a(w) / 2);
      }
    return h;
  }
  static assignDynamicPortSides(g, e, A) {
    var B, a;
    const o = (n) => e[n] || A[n];
    for (const n of Object.values(g.edges)) {
      const C = o(n.sourceId), d = o(n.targetId);
      if (!C || !d) continue;
      const h = g.nodes[n.sourceId] || g.containers[n.sourceId], f = g.nodes[n.targetId] || g.containers[n.targetId], H = d.x + d.width / 2 - (C.x + C.width / 2), Z = d.y + d.height / 2 - (C.y + C.height / 2), N = Math.abs(H) > Math.abs(Z) * 1.25, v = (B = h == null ? void 0 : h.ports) == null ? void 0 : B.find((I) => I.id === n.sourcePortId);
      v && (!v.side || v.side === "auto") && (N ? v.side = H >= 0 ? "right" : "left" : v.side = Z >= 0 ? "bottom" : "top");
      const s = (a = f == null ? void 0 : f.ports) == null ? void 0 : a.find((I) => I.id === n.targetPortId);
      s && (!s.side || s.side === "auto") && (N ? s.side = H >= 0 ? "left" : "right" : s.side = Z >= 0 ? "top" : "bottom");
    }
  }
}
const Lt = 22, kt = 18, Ht = 38, Bt = 210, xt = 36, iI = 180, dI = 54, Et = 260, Dt = 160;
class mt {
  static execute(g, e, A) {
    var s;
    const o = {}, B = {}, a = (I) => {
      var m, l, w, S, P;
      const K = !!g.containers[I], c = !!((m = g.containers[I]) != null && m.collapsed);
      return K && c ? { width: Bt, height: xt } : K && !c ? {
        width: ((l = A.get(I)) == null ? void 0 : l.width) || Et,
        height: ((w = A.get(I)) == null ? void 0 : w.height) || Dt
      } : {
        width: ((S = A.get(I)) == null ? void 0 : S.width) || iI,
        height: ((P = A.get(I)) == null ? void 0 : P.height) || dI
      };
    }, n = /* @__PURE__ */ new Map();
    for (const [I, K] of Object.entries(g.nodes)) {
      const c = K.parentId ?? null;
      n.has(c) || n.set(c, []), n.get(c).push(I);
    }
    for (const [I, K] of Object.entries(g.containers)) {
      const c = K.parentId ?? null;
      n.has(c) || n.set(c, []), n.get(c).push(I);
    }
    const C = mt.getContainerDepths(g), d = Object.keys(g.containers).sort(
      (I, K) => (C.get(K) || 0) - (C.get(I) || 0)
    ), h = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), H = (I) => h.has(I) ? h.get(I) : a(I);
    for (const I of d) {
      if (!!((s = g.containers[I]) != null && s.collapsed)) {
        h.set(I, {
          width: Bt,
          height: xt
        });
        continue;
      }
      const c = n.get(I) || [];
      if (c.length === 0) {
        h.set(I, {
          width: Et,
          height: Dt
        });
        continue;
      }
      const m = e.arrange(I, c, g, H);
      for (const S of m.boxes)
        f.set(S.id, S);
      const l = Math.max(m.width + Lt * 2, Bt), w = m.height + Ht + kt * 2;
      h.set(I, { width: l, height: w });
    }
    const Z = n.get(null) || [];
    let N = [];
    Z.length > 0 && (N = e.arrange(null, Z, g, H).boxes.map((K) => ({
      ...K,
      localX: K.localX + 60,
      localY: K.localY + 60
    })));
    const v = (I, K, c, m, l) => {
      var P;
      const w = !!g.containers[I], S = { id: I, x: K, y: c, width: m, height: l };
      if (w) {
        if (B[I] = S, (P = g.containers[I]) != null && P.collapsed) return;
        const r = K + Lt, b = c + Ht + kt, u = n.get(I) || [];
        for (const G of u) {
          const x = f.get(G);
          x && v(
            G,
            r + x.localX,
            b + x.localY,
            x.width,
            x.height
          );
        }
      } else
        o[I] = S;
    };
    for (const I of N)
      v(I.id, I.localX, I.localY, I.width, I.height);
    return yt.assignDynamicPortSides(g, o, B), { nodes: o, containers: B };
  }
  static getContainerDepths(g) {
    const e = /* @__PURE__ */ new Map(), A = (o) => {
      var n;
      if (e.has(o)) return e.get(o);
      const B = (n = g.containers[o]) == null ? void 0 : n.parentId;
      if (!B || !g.containers[B])
        return e.set(o, 0), 0;
      const a = 1 + A(B);
      return e.set(o, a), a;
    };
    for (const o of Object.keys(g.containers))
      A(o);
    return e;
  }
}
const zg = 32, Yt = 24;
class AI {
  constructor(g = 1.55) {
    this.targetAspect = g;
  }
  arrange(g, e, A, o) {
    if (e.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const B = e.map((n) => {
      const C = o(n);
      return { id: n, width: C.width, height: C.height };
    }), a = this.findBestTightPacking(B, this.targetAspect);
    return { width: a.width, height: a.height, boxes: a.boxes };
  }
  findBestTightPacking(g, e) {
    if (g.length === 1)
      return {
        width: g[0].width,
        height: g[0].height,
        boxes: [{ id: g[0].id, localX: 0, localY: 0, width: g[0].width, height: g[0].height }],
        score: 0
      };
    const A = g.reduce((f, H) => f + H.width * H.height, 0), o = Math.max(...g.map((f) => f.width)), B = [...g].sort((f, H) => H.width - f.width), a = /* @__PURE__ */ new Set(), n = g.reduce((f, H) => f + H.width, 0) + (g.length - 1) * zg;
    a.add(n), a.add(o);
    const C = Math.max(o, Math.sqrt(A * e));
    a.add(C), a.add(C * 0.85), a.add(C * 1.15);
    const d = Math.min(g.length, 6);
    for (let f = 2; f <= d; f++) {
      let H = 0;
      for (let Z = 0; Z < f && Z < B.length; Z++)
        H += B[Z].width;
      H += (f - 1) * zg, H >= o && a.add(H);
    }
    let h = null;
    for (const f of a) {
      const H = this.simulateSkylinePacking(g, f), Z = H.width * H.height, N = Math.max(0, Z - A), v = H.width / Math.max(1, H.height), s = Math.abs(Math.log(v / e)), I = N / A * 2 + s * 0.25;
      H.score = I, (!h || I < h.score) && (h = H);
    }
    return h;
  }
  simulateSkylinePacking(g, e) {
    const A = [...g].sort((C, d) => d.height - C.height), o = [{ x: 0, width: e, y: 0 }], B = [];
    for (const C of A) {
      let d = 1 / 0, h = -1;
      for (let I = 0; I < o.length; I++) {
        if (o[I].x + C.width > e) continue;
        let c = 0, m = 0;
        for (let l = I; l < o.length && m < C.width; l++)
          c = Math.max(c, o[l].y), m += o[l].width;
        c < d && (d = c, h = I);
      }
      if (h === -1) {
        const I = Math.max(...o.map((c) => c.y)), K = I === 0 ? 0 : I + Yt;
        B.push({ id: C.id, localX: 0, localY: K, width: C.width, height: C.height }), o.length = 0, o.push({ x: 0, width: C.width + zg, y: K + C.height }), e > C.width + zg && o.push({
          x: C.width + zg,
          width: e - (C.width + zg),
          y: 0
        });
        continue;
      }
      const f = o[h].x, H = d === 0 ? 0 : d + Yt;
      B.push({ id: C.id, localX: f, localY: H, width: C.width, height: C.height });
      const Z = C.width + zg, N = H + C.height, v = { x: f, width: Z, y: N }, s = [];
      for (const I of o)
        I.x + I.width <= f || I.x >= f + Z ? s.push(I) : (I.x < f && s.push({ x: I.x, width: f - I.x, y: I.y }), I.x + I.width > f + Z && s.push({
          x: f + Z,
          width: I.x + I.width - (f + Z),
          y: I.y
        }));
      s.push(v), s.sort((I, K) => I.x - K.x), o.length = 0, o.push(...s);
    }
    const a = Math.max(...B.map((C) => C.localX + C.width), 0), n = Math.max(...B.map((C) => C.localY + C.height), 0);
    return { width: a, height: n, boxes: B, score: 0 };
  }
}
class bt {
  static decouple(g, e) {
    const A = Object.values(g.edges).filter(
      (o) => e.has(o.sourceId) && e.has(o.targetId)
    );
    return bt.decoupleSubgraph(Array.from(e), A);
  }
  static decoupleSubgraph(g, e) {
    const A = new Set(g), o = /* @__PURE__ */ new Map();
    for (const d of g)
      o.set(d, /* @__PURE__ */ new Set());
    for (const d of e)
      d.sourceId !== d.targetId && A.has(d.sourceId) && A.has(d.targetId) && o.get(d.sourceId).add(d.targetId);
    const B = /* @__PURE__ */ new Set(), a = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), C = (d) => {
      B.add(d), a.add(d);
      const h = Array.from(o.get(d) || []);
      for (const f of h)
        B.has(f) ? a.has(f) && (o.get(d).delete(f), o.get(f).add(d), n.add(`${d}->${f}`)) : C(f);
      a.delete(d);
    };
    for (const d of g)
      B.has(d) || C(d);
    return {
      adjList: o,
      reversedEdges: n,
      allEntityIds: [...g]
    };
  }
}
class cI {
  static assignLayers(g, e, A = "asap") {
    var a;
    const o = /* @__PURE__ */ new Map();
    if (A === "alap") {
      const n = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map();
      for (const H of g)
        n.set(H, 0), C.set(H, []);
      for (const [H, Z] of e.entries()) {
        n.set(H, Z.size);
        for (const N of Z)
          (a = C.get(N)) == null || a.push(H);
      }
      const d = /* @__PURE__ */ new Map(), h = g.filter((H) => (n.get(H) || 0) === 0);
      for (const H of h) d.set(H, 0);
      for (; h.length > 0; ) {
        const H = h.shift(), Z = d.get(H) || 0;
        for (const N of C.get(H) || []) {
          d.set(N, Math.max(d.get(N) || 0, Z + 1));
          const v = (n.get(N) || 1) - 1;
          n.set(N, v), v === 0 && h.push(N);
        }
      }
      let f = 0;
      for (const H of d.values()) f = Math.max(f, H);
      for (const H of g) {
        const Z = d.get(H) ?? f;
        o.set(H, f - Z);
      }
    } else {
      const n = /* @__PURE__ */ new Map();
      for (const d of g) n.set(d, 0);
      for (const d of e.values())
        for (const h of d)
          n.set(h, (n.get(h) || 0) + 1);
      const C = [];
      for (const d of g)
        (n.get(d) || 0) === 0 && (o.set(d, 0), C.push(d));
      for (; C.length > 0; ) {
        const d = C.shift(), h = o.get(d) || 0;
        for (const f of e.get(d) || []) {
          o.set(f, Math.max(o.get(f) ?? 0, h + 1));
          const H = (n.get(f) || 1) - 1;
          n.set(f, H), H === 0 && C.push(f);
        }
      }
      for (const d of g)
        o.has(d) || o.set(d, 0);
    }
    const B = /* @__PURE__ */ new Map();
    for (const [n, C] of o.entries())
      B.has(C) || B.set(C, []), B.get(C).push(n);
    return B;
  }
}
const rI = 70, kg = 28, Qt = 48, Xt = 60, Og = 22, Ug = 18, it = 38, rt = 210, lI = 36, aI = 260, uI = 160, BI = 180, hI = 54;
class fI {
  static execute(g, e, A = {}) {
    const o = {}, B = {}, a = A.direction ?? "TB", n = a === "TB" || a === "BT", C = bI(g), d = [], h = /* @__PURE__ */ new Set();
    for (const I of Object.keys(g.nodes))
      Wt(I, g) || (d.push(I), h.add(I));
    for (const [I, K] of Object.entries(g.containers)) {
      if (Wt(I, g)) continue;
      const c = C.get(I) || [];
      (K.collapsed || c.length === 0) && (d.push(I), h.add(I));
    }
    if (d.length === 0)
      return { nodes: o, containers: B };
    const f = (I) => {
      var c, m, l, w;
      const K = g.containers[I];
      return K ? K.collapsed ? { width: rt, height: lI } : {
        width: ((c = e.get(I)) == null ? void 0 : c.width) || aI,
        height: ((m = e.get(I)) == null ? void 0 : m.height) || uI
      } : {
        width: ((l = e.get(I)) == null ? void 0 : l.width) || BI,
        height: ((w = e.get(I)) == null ? void 0 : w.height) || hI
      };
    }, H = [], Z = /* @__PURE__ */ new Set();
    for (const I of Object.values(g.edges)) {
      const K = Pt(I.sourceId, h, C, g), c = Pt(I.targetId, h, C, g);
      if (K && c && K !== c) {
        const m = `${K}->${c}`;
        Z.has(m) || (Z.add(m), H.push({ sourceId: K, targetId: c }));
      }
    }
    const N = mI(d, H, g);
    let v = Xt, s = Xt;
    for (const I of N) {
      const K = new Set(I), c = H.filter(
        (l) => K.has(l.sourceId) && K.has(l.targetId)
      ), m = yI(
        I,
        c,
        g,
        C,
        f,
        A
      );
      for (const l of m.nodeBoxes)
        o[l.id] = {
          id: l.id,
          x: v + l.localX,
          y: s + l.localY,
          width: l.width,
          height: l.height
        };
      for (const l of m.containerBoxes)
        B[l.id] = {
          id: l.id,
          x: v + l.localX,
          y: s + l.localY,
          width: l.width,
          height: l.height
        };
      n ? v += m.width + Qt : s += m.height + Qt;
    }
    return yt.assignDynamicPortSides(g, o, B), { nodes: o, containers: B };
  }
}
function yI(t, g, e, A, o, B) {
  const a = B.direction ?? "TB", n = a === "TB" || a === "BT", C = a === "BT" || a === "RL", { adjList: d } = bt.decoupleSubgraph(t, g), h = cI.assignLayers(
    t,
    d,
    C ? "alap" : "asap"
  ), f = /* @__PURE__ */ new Map();
  for (const [y, L] of h.entries())
    for (const X of L) f.set(X, y);
  const H = /* @__PURE__ */ new Set();
  for (const y of g)
    H.add(y.sourceId), H.add(y.targetId);
  const Z = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Map();
  for (const y of t) {
    if (!H.has(y)) continue;
    const L = f.get(y);
    for (const X of Yg(y, e, Z)) {
      const k = N.get(X);
      k ? (k.minR = Math.min(k.minR, L), k.maxR = Math.max(k.maxR, L)) : N.set(X, { minR: L, maxR: L });
    }
  }
  for (const y of t) {
    if (H.has(y)) continue;
    const L = Yg(y, e, Z);
    if (L.length === 0) continue;
    let X = null;
    for (let R = L.length - 1; R >= 0; R--) {
      const F = N.get(L[R]);
      if (F) {
        X = C ? F.maxR : F.minR;
        break;
      }
    }
    const k = f.get(y);
    if (X !== null && X !== k) {
      const R = h.get(k);
      if (R) {
        const F = R.indexOf(y);
        F !== -1 && R.splice(F, 1), R.length === 0 && h.delete(k);
      }
      h.has(X) || h.set(X, []), h.get(X).push(y), f.set(y, X);
    }
  }
  const v = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map(), I = /* @__PURE__ */ new Map(), K = /* @__PURE__ */ new Map(), c = (y) => {
    I.has(y) || I.set(y, /* @__PURE__ */ new Set()), K.has(y) || K.set(y, /* @__PURE__ */ new Set());
  };
  for (const y of t) c(y);
  let m = 0;
  for (const [y, L] of d.entries()) {
    const X = f.get(y);
    for (const k of L) {
      const R = f.get(k);
      if (R - X <= 1)
        I.get(y).add(k), K.get(k).add(y);
      else {
        const F = SI(y, k, e, s), _ = F.length > 0 ? F[F.length - 1] : null;
        let z = y;
        const sg = m++;
        for (let $ = X + 1; $ < R; $++) {
          const og = `__dummy_${sg}_${$}`;
          v.add(og), s.set(og, _), c(og), h.has($) || h.set($, []), h.get($).push(og), f.set(og, $), I.get(z).add(og), K.get(og).add(z), z = og;
        }
        I.get(z).add(k), K.get(k).add(z);
      }
    }
  }
  const l = Array.from(h.keys()).sort((y, L) => y - L), w = /* @__PURE__ */ new Map();
  for (const y of l) {
    const L = h.get(y) || [], X = /* @__PURE__ */ new Map();
    L.forEach((k, R) => X.set(k, R)), w.set(
      y,
      ht(L, X, e, s)
    );
  }
  for (let y = 0; y < 4; y++) {
    for (let L = 1; L < l.length; L++) {
      const X = l[L - 1], k = l[L], R = /* @__PURE__ */ new Map();
      w.get(X).forEach((sg, $) => R.set(sg, $));
      const F = /* @__PURE__ */ new Map();
      L + 1 < l.length && w.get(l[L + 1]).forEach((sg, $) => F.set(sg, $));
      const _ = w.get(k), z = /* @__PURE__ */ new Map();
      _.forEach((sg, $) => {
        const og = Array.from(K.get(sg) || []).filter((q) => R.has(q)), Cg = Array.from(I.get(sg) || []).filter((q) => F.has(q));
        if (og.length > 0 && Cg.length > 0) {
          const q = og.reduce((O, Ig) => O + R.get(Ig), 0) / og.length, V = Cg.reduce((O, Ig) => O + F.get(Ig), 0) / Cg.length;
          z.set(sg, q * 0.8 + V * 0.2);
        } else og.length > 0 ? z.set(
          sg,
          og.reduce((q, V) => q + R.get(V), 0) / og.length
        ) : Cg.length > 0 ? z.set(
          sg,
          Cg.reduce((q, V) => q + F.get(V), 0) / Cg.length
        ) : z.set(sg, $);
      }), w.set(
        k,
        ht(_, z, e, s)
      );
    }
    for (let L = l.length - 2; L >= 0; L--) {
      const X = l[L + 1], k = l[L], R = /* @__PURE__ */ new Map();
      w.get(X).forEach((sg, $) => R.set(sg, $));
      const F = /* @__PURE__ */ new Map();
      L - 1 >= 0 && w.get(l[L - 1]).forEach((sg, $) => F.set(sg, $));
      const _ = w.get(k), z = /* @__PURE__ */ new Map();
      _.forEach((sg, $) => {
        const og = Array.from(I.get(sg) || []).filter((q) => R.has(q)), Cg = Array.from(K.get(sg) || []).filter((q) => F.has(q));
        if (og.length > 0 && Cg.length > 0) {
          const q = og.reduce((O, Ig) => O + R.get(Ig), 0) / og.length, V = Cg.reduce((O, Ig) => O + F.get(Ig), 0) / Cg.length;
          z.set(sg, q * 0.8 + V * 0.2);
        } else og.length > 0 ? z.set(
          sg,
          og.reduce((q, V) => q + R.get(V), 0) / og.length
        ) : Cg.length > 0 ? z.set(
          sg,
          Cg.reduce((q, V) => q + F.get(V), 0) / Cg.length
        ) : z.set(sg, $);
      }), w.set(
        k,
        ht(_, z, e, s)
      );
    }
  }
  const S = l.map((y) => w.get(y)), P = Math.max(0, (B.channelSpacing ?? kg) - kg), r = (y) => {
    if (v.has(y)) return P;
    const L = o(y);
    return n ? L.width : L.height;
  }, b = n ? Og : it + Ug, u = (y, L) => {
    const X = Yg(y, e, s), k = Yg(L, e, s);
    let R = 0;
    for (; R < X.length && R < k.length && X[R] === k[R]; )
      R++;
    const F = X.length - R + (k.length - R);
    return (v.has(y) || v.has(L) ? kg / 2 : kg) + F * b;
  }, G = (y, L) => {
    const X = Yg(y, e, s), k = Yg(L, e, s);
    return X.length > 0 && k.length > 0 && X[0] === k[0];
  }, x = yt.assignBrandesKopf({
    layers: S,
    adjList: I,
    inAdjList: K,
    dummyIds: v,
    getBreadth: r,
    secondaryGap: kg,
    getGap: u,
    sameGroup: G
  }), Q = (C ? [...l].reverse() : l).filter(
    (y) => (w.get(y) || []).some((L) => !v.has(L))
  ), W = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), T = /* @__PURE__ */ new Map();
  for (let y = 0; y < Q.length; y++) {
    const L = Q[y];
    for (const X of w.get(L) || [])
      if (!v.has(X)) {
        T.set(X, y);
        for (const k of Yg(X, e, s)) {
          const R = W.get(k);
          R ? (R.minPIdx = Math.min(R.minPIdx, y), R.maxPIdx = Math.max(R.maxPIdx, y)) : W.set(k, { minPIdx: y, maxPIdx: y }), p.has(k) || p.set(k, []), p.get(k).push(X);
        }
      }
  }
  const J = Q.map(
    (y) => (w.get(y) || []).filter((L) => !v.has(L))
  ), j = KI(e), tg = Array.from(W.keys()).sort(
    (y, L) => (j.get(L) || 0) - (j.get(y) || 0)
  ), U = n ? Og : it + Ug, dg = n ? Og : Ug, Eg = n ? rt : 0, mg = (y) => {
    let L = 1 / 0, X = -1 / 0;
    for (const F of A.get(y) || [])
      if (W.has(F)) {
        const _ = mg(F);
        L = Math.min(L, _.left), X = Math.max(X, _.right);
      } else if (x.has(F)) {
        const _ = x.get(F);
        L = Math.min(L, _), X = Math.max(X, _ + r(F));
      }
    const k = L - U, R = Math.max(X + dg, k + Eg);
    return { left: k, right: R };
  }, Dg = (y, L) => {
    const X = Yg(y, e, s);
    let k = 0;
    for (; k < X.length && k < L.length && X[k] === L[k]; )
      k++;
    return k < X.length ? X[k] : null;
  }, Kg = (y, L) => {
    const X = Dg(y, L);
    if (X && W.has(X))
      return mg(X);
    const k = x.get(y) ?? 0;
    return { left: k, right: k + r(y) };
  }, Xg = /* @__PURE__ */ new Map();
  for (let y = 0; y < 3; y++)
    for (const L of tg) {
      const X = W.get(L), k = p.get(L), R = new Set(k), F = [...Yg(L, e, Xg), L];
      let _ = 0, z = mg(L);
      for (let $ = X.minPIdx; $ <= X.maxPIdx; $++) {
        const og = J[$], Cg = og.findIndex((q) => R.has(q));
        if (!(Cg <= 0))
          for (let q = 0; q < Cg; q++) {
            const V = og[q], O = Kg(V, F);
            _ = Math.max(_, O.right + kg - z.left);
          }
      }
      if (_ > 0) {
        for (const $ of k)
          x.set($, (x.get($) ?? 0) + _);
        z = mg(L);
      }
      const sg = /* @__PURE__ */ new Set();
      for (let $ = X.minPIdx; $ <= X.maxPIdx; $++) {
        const og = J[$];
        let Cg = -1;
        for (let V = og.length - 1; V >= 0; V--)
          if (R.has(og[V])) {
            Cg = V;
            break;
          }
        if (Cg === -1 || Cg === og.length - 1) continue;
        let q = z.right + kg;
        for (let V = Cg + 1; V < og.length; V++) {
          const O = og[V], Ig = Dg(O, F);
          if (Ig && W.has(Ig)) {
            if (!sg.has(Ig)) {
              sg.add(Ig);
              const pg = mg(Ig);
              if (pg.left < q) {
                const wg = q - pg.left;
                for (const Sg of p.get(Ig) || [])
                  x.set(Sg, (x.get(Sg) ?? 0) + wg);
              }
            }
            const rg = mg(Ig);
            q = Math.max(q, rg.right + kg);
          } else {
            const rg = x.get(O) ?? 0;
            rg < q ? (x.set(O, q), q += r(O) + kg) : q = rg + r(O) + kg;
          }
        }
      }
    }
  for (const y of tg) {
    const L = (A.get(y) || []).filter(
      (V) => W.has(V) || x.has(V)
    );
    if (L.length <= 1) continue;
    const X = (V) => {
      if (W.has(V)) return mg(V);
      const O = x.get(V);
      return { left: O, right: O + r(V) };
    }, k = (V) => {
      if (W.has(V)) return W.get(V);
      const O = T.get(V);
      return { minPIdx: O, maxPIdx: O };
    }, R = (V, O) => {
      if (!(Math.abs(O) < 1e-6))
        if (W.has(V))
          for (const Ig of p.get(V) || [])
            x.set(Ig, (x.get(Ig) ?? 0) + O);
        else
          x.set(V, (x.get(V) ?? 0) + O);
    };
    let F = 1 / 0, _ = -1 / 0;
    for (const V of L) {
      const O = X(V);
      F = Math.min(F, O.left), _ = Math.max(_, O.right);
    }
    const z = (V) => {
      let O = -1 / 0, Ig = 1 / 0;
      for (const rg of V) {
        const pg = X(rg), wg = k(rg);
        O = Math.max(O, F - pg.left), Ig = Math.min(Ig, _ - pg.right);
        for (const Sg of L) {
          if (V.has(Sg)) continue;
          const Zg = k(Sg);
          if (Zg.maxPIdx < wg.minPIdx || Zg.minPIdx > wg.maxPIdx) continue;
          const Hg = X(Sg);
          Hg.right <= pg.left + 1e-6 ? O = Math.max(O, Hg.right + kg - pg.left) : Hg.left >= pg.right - 1e-6 && (Ig = Math.min(Ig, Hg.left - kg - pg.right));
        }
      }
      return { minDelta: O, maxDelta: Ig };
    }, sg = new Set(L), $ = (V) => {
      var Ig, rg;
      let O = V;
      for (; O; ) {
        if (sg.has(O)) return O;
        O = ((Ig = e.nodes[O]) == null ? void 0 : Ig.parentId) ?? ((rg = e.containers[O]) == null ? void 0 : rg.parentId) ?? null;
      }
      return null;
    }, og = /* @__PURE__ */ new Map();
    for (const V of L) og.set(V, /* @__PURE__ */ new Set());
    for (const V of g) {
      const O = $(V.sourceId), Ig = $(V.targetId);
      O && Ig && O !== Ig && (og.get(O).add(Ig), og.get(Ig).add(O));
    }
    for (let V = 0; V < 2; V++)
      for (const O of L) {
        const Ig = Array.from(og.get(O) || []);
        if (Ig.length === 0) continue;
        const rg = Ig.reduce((Hg, vg) => {
          const Ng = X(vg);
          return Hg + (Ng.left + Ng.right) / 2;
        }, 0) / Ig.length, pg = X(O), wg = rg - (pg.left + pg.right) / 2, { minDelta: Sg, maxDelta: Zg } = z(/* @__PURE__ */ new Set([O]));
        Sg <= Zg && R(O, Math.max(Sg, Math.min(Zg, wg)));
      }
    const Cg = /* @__PURE__ */ new Set(), q = [];
    for (const V of L) {
      if (Cg.has(V)) continue;
      const O = [], Ig = [V];
      for (Cg.add(V); Ig.length > 0; ) {
        const rg = Ig.shift();
        O.push(rg);
        for (const pg of og.get(rg) || [])
          Cg.has(pg) || (Cg.add(pg), Ig.push(pg));
      }
      q.push(O);
    }
    if (q.length > 1) {
      const V = (wg) => wg.reduce(
        (Sg, Zg) => {
          var Hg;
          return Sg + (W.has(Zg) && ((Hg = p.get(Zg)) == null ? void 0 : Hg.length) || 1);
        },
        0
      );
      q.sort((wg, Sg) => V(Sg) - V(wg));
      const O = q[0], Ig = (wg) => {
        let Sg = 1 / 0, Zg = -1 / 0;
        for (const Hg of wg) {
          const vg = X(Hg);
          Sg = Math.min(Sg, vg.left), Zg = Math.max(Zg, vg.right);
        }
        return (Sg + Zg) / 2;
      }, rg = Ig(O), pg = q.slice(1).sort(
        (wg, Sg) => Math.abs(Ig(wg) - rg) - Math.abs(Ig(Sg) - rg)
      );
      for (const wg of pg) {
        const Sg = rg - Ig(wg), { minDelta: Zg, maxDelta: Hg } = z(new Set(wg));
        if (Zg <= Hg) {
          const vg = Math.max(Zg, Math.min(Hg, Sg));
          for (const Ng of wg)
            R(Ng, vg);
        }
      }
    }
  }
  const lg = /* @__PURE__ */ new Map();
  for (const y of J)
    for (const L of y) lg.set(L, /* @__PURE__ */ new Set());
  for (const y of g)
    lg.has(y.sourceId) && lg.has(y.targetId) && (lg.get(y.sourceId).add(y.targetId), lg.get(y.targetId).add(y.sourceId));
  for (let y = 0; y < 2; y++)
    for (let L = 0; L < J.length; L++) {
      const X = J[L];
      for (let k = 0; k < X.length; k++) {
        const R = X[k];
        if (Yg(R, e, s).length > 0) continue;
        const F = Array.from(lg.get(R) || []);
        if (F.length === 0) continue;
        const _ = x.get(R), z = r(R), sg = F.reduce((Cg, q) => {
          const V = x.get(q);
          return Cg + V + r(q) / 2;
        }, 0) / F.length;
        let $ = -1 / 0, og = 1 / 0;
        if (k > 0) {
          const Cg = Kg(X[k - 1], []);
          $ = Math.max($, Cg.right + kg);
        }
        if (k < X.length - 1) {
          const Cg = Kg(X[k + 1], []);
          og = Math.min(og, Cg.left - kg);
        }
        for (const Cg of tg) {
          const q = W.get(Cg);
          if (L < q.minPIdx || L > q.maxPIdx) continue;
          const V = mg(Cg);
          V.right <= _ + 1e-6 ? $ = Math.max($, V.right + kg) : V.left >= _ + z - 1e-6 && (og = Math.min(og, V.left - kg));
        }
        if ($ <= og - z) {
          const Cg = sg - z / 2;
          x.set(R, Math.max($, Math.min(og - z, Cg)));
        }
      }
    }
  const Ag = kg * 2, ug = [];
  for (const y of J)
    for (const L of y) {
      const X = x.get(L);
      ug.push({ left: X, right: X + r(L) });
    }
  for (const y of tg)
    ug.push(mg(y));
  if (ug.length > 0) {
    ug.sort((L, X) => L.left - X.left);
    const y = [{ ...ug[0] }];
    for (let L = 1; L < ug.length; L++) {
      const X = ug[L], k = y[y.length - 1];
      X.left <= k.right + Ag ? k.right = Math.max(k.right, X.right) : y.push({ ...X });
    }
    if (y.length > 1) {
      const L = [0];
      let X = 0;
      for (let k = 1; k < y.length; k++)
        X += y[k].left - y[k - 1].right - Ag, L.push(X);
      for (const k of J)
        for (const R of k) {
          const F = x.get(R);
          let _ = y.length - 1;
          for (let z = 0; z < y.length; z++)
            if (F >= y[z].left - 1e-6 && F <= y[z].right + 1e-6) {
              _ = z;
              break;
            }
          L[_] > 0 && x.set(R, F - L[_]);
        }
    }
  }
  const Vg = /* @__PURE__ */ new Map(), hg = /* @__PURE__ */ new Map();
  let Mg = 0, jg = 0;
  const Tg = (y, L) => {
    const X = [], k = L ? n ? it + Ug : Og : n ? Ug : Og;
    for (const R of J[y]) {
      const F = Yg(R, e, s);
      let _ = 0, z = null;
      for (const sg of F) {
        const $ = W.get(sg);
        (L ? ($ == null ? void 0 : $.minPIdx) === y : ($ == null ? void 0 : $.maxPIdx) === y) && (_++, z || (z = sg));
      }
      if (z) {
        const sg = mg(z);
        X.push({ left: sg.left, right: sg.right, extra: _ * k });
      } else {
        const sg = x.get(R) ?? 0;
        X.push({ left: sg, right: sg + r(R), extra: 0 });
      }
    }
    return X;
  };
  let ag = [];
  const Rg = 24;
  for (let y = 0; y < Q.length; y++) {
    const L = J[y], X = Tg(y, !0);
    if (y > 0) {
      let F = rI;
      for (const _ of ag)
        for (const z of X)
          _.left < z.right + kg && _.right + kg > z.left && (F = Math.max(
            F,
            _.extra + z.extra + Rg
          ));
      Mg = jg + F;
    }
    let k = !1;
    for (const F of L)
      for (const _ of Yg(F, e, s)) {
        const z = W.get(_);
        !n && (z == null ? void 0 : z.minPIdx) === y && (z == null ? void 0 : z.maxPIdx) === y && (k = !0);
      }
    let R = k ? Math.max(0, rt - Og * 2) : 0;
    for (const F of L) {
      const _ = o(F), z = n ? _.height : _.width, sg = x.get(F) ?? 0, $ = {
        id: F,
        localX: n ? sg : Mg,
        localY: n ? Mg : sg,
        width: _.width,
        height: _.height
      };
      e.containers[F] ? hg.set(F, $) : Vg.set(F, $), R = Math.max(R, z);
    }
    jg = Mg + R, ag = Tg(y, !1);
  }
  for (const y of tg) {
    const L = A.get(y) || [];
    if (L.length === 0) continue;
    let X = 1 / 0, k = 1 / 0, R = -1 / 0, F = -1 / 0;
    for (const _ of L) {
      const z = Vg.get(_) || hg.get(_);
      z && (X = Math.min(X, z.localX), k = Math.min(k, z.localY), R = Math.max(R, z.localX + z.width), F = Math.max(F, z.localY + z.height));
    }
    Number.isFinite(X) && hg.set(y, {
      id: y,
      localX: X - Og,
      localY: k - it - Ug,
      width: Math.max(R - X + Og * 2, rt),
      height: F - k + it + Ug * 2
    });
  }
  const ng = [...Vg.values(), ...hg.values()], $g = Math.min(...ng.map((y) => y.localX), 0), It = Math.min(...ng.map((y) => y.localY), 0);
  for (const y of ng)
    y.localX -= $g, y.localY -= It;
  const Fg = Math.max(...ng.map((y) => y.localX + y.width), 0), Bg = Math.max(...ng.map((y) => y.localY + y.height), 0);
  return {
    width: Fg,
    height: Bg,
    nodeBoxes: Array.from(Vg.values()),
    containerBoxes: Array.from(hg.values())
  };
}
function ht(t, g, e, A) {
  const o = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Set(), a = (C) => {
    var h;
    if (B.has(C)) return;
    B.add(C);
    const d = ((h = e.containers[C]) == null ? void 0 : h.parentId) ?? null;
    o.has(d) || o.set(d, []), o.get(d).push({ key: C, score: 0 });
  };
  for (const C of t) {
    const d = Yg(C, e, A);
    for (const f of d) a(f);
    const h = d.length > 0 ? d[d.length - 1] : null;
    o.has(h) || o.set(h, []), o.get(h).push({
      key: C,
      leafId: C,
      score: g.get(C) ?? 0
    });
  }
  const n = (C) => {
    const h = (o.get(C) || []).map((Z) => Z.leafId ? { ids: [Z.leafId], avgScore: Z.score } : n(Z.key));
    h.sort((Z, N) => Z.avgScore - N.avgScore);
    const f = h.flatMap((Z) => Z.ids), H = h.length > 0 ? h.reduce((Z, N) => Z + N.avgScore, 0) / h.length : 0;
    return { ids: f, avgScore: H };
  };
  return n(null).ids;
}
function mI(t, g, e) {
  const A = new Set(t), o = /* @__PURE__ */ new Map();
  for (const d of t) o.set(d, []);
  for (const d of g)
    !A.has(d.sourceId) || !A.has(d.targetId) || (o.get(d.sourceId).push(d.targetId), o.get(d.targetId).push(d.sourceId));
  const B = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map();
  for (const d of t) {
    const h = Yg(d, e, B);
    if (h.length > 0) {
      const f = h[0];
      a.has(f) || a.set(f, []), a.get(f).push(d);
    }
  }
  for (const d of a.values())
    for (let h = 1; h < d.length; h++)
      o.get(d[0]).push(d[h]), o.get(d[h]).push(d[0]);
  const n = /* @__PURE__ */ new Set(), C = [];
  for (const d of t) {
    if (n.has(d)) continue;
    const h = [], f = [d];
    for (n.add(d); f.length > 0; ) {
      const H = f.shift();
      h.push(H);
      for (const Z of o.get(H) || [])
        n.has(Z) || (n.add(Z), f.push(Z));
    }
    C.push(h);
  }
  return C;
}
function Pt(t, g, e, A) {
  var B, a;
  let o = t;
  for (; o; ) {
    if (g.has(o)) return o;
    o = ((B = A.nodes[o]) == null ? void 0 : B.parentId) ?? ((a = A.containers[o]) == null ? void 0 : a.parentId) ?? null;
  }
  if (A.containers[t]) {
    const n = [...e.get(t) || []];
    for (; n.length > 0; ) {
      const C = n.shift();
      if (g.has(C)) return C;
      const d = e.get(C);
      d && n.push(...d);
    }
  }
  return null;
}
function Wt(t, g) {
  var A, o, B, a;
  let e = ((A = g.nodes[t]) == null ? void 0 : A.parentId) ?? ((o = g.containers[t]) == null ? void 0 : o.parentId) ?? null;
  for (; e; ) {
    if ((B = g.containers[e]) != null && B.collapsed) return !0;
    e = ((a = g.containers[e]) == null ? void 0 : a.parentId) ?? null;
  }
  return !1;
}
function bI(t) {
  const g = /* @__PURE__ */ new Map(), e = (A, o) => {
    g.has(A) || g.set(A, []), g.get(A).push(o);
  };
  for (const [A, o] of Object.entries(t.nodes)) e(o.parentId ?? null, A);
  for (const [A, o] of Object.entries(t.containers)) e(o.parentId ?? null, A);
  return g;
}
function KI(t) {
  const g = /* @__PURE__ */ new Map(), e = (A) => {
    var a;
    if (g.has(A)) return g.get(A);
    const o = (a = t.containers[A]) == null ? void 0 : a.parentId;
    if (!o || !t.containers[o])
      return g.set(A, 0), 0;
    const B = 1 + e(o);
    return g.set(A, B), B;
  };
  for (const A of Object.keys(t.containers))
    e(A);
  return g;
}
function Yg(t, g, e) {
  var B, a, n;
  const A = [];
  let o = e.has(t) ? e.get(t) : ((B = g.nodes[t]) == null ? void 0 : B.parentId) ?? ((a = g.containers[t]) == null ? void 0 : a.parentId) ?? null;
  for (; o; )
    A.push(o), o = ((n = g.containers[o]) == null ? void 0 : n.parentId) ?? null;
  return A.reverse();
}
function SI(t, g, e, A) {
  const o = Yg(t, e, A), B = Yg(g, e, A), a = [];
  for (let n = 0; n < Math.min(o.length, B.length) && o[n] === B[n]; n++)
    a.push(o[n]);
  return a;
}
function Nt(t, g, e) {
  var B, a;
  let A = t, o = null;
  for (; A; )
    e.has(A) && (o = A), A = ((B = g.nodes[A]) == null ? void 0 : B.parentId) ?? ((a = g.containers[A]) == null ? void 0 : a.parentId) ?? void 0;
  return o ?? t;
}
class wI {
  async execute(g, e, A) {
    const o = Object.values(g.containers), B = new Set(
      o.filter((h) => !!h.collapsed).map((h) => h.id)
    ), a = {};
    for (const [h, f] of Object.entries(g.edges)) {
      const H = Nt(f.sourceId, g, B), Z = Nt(f.targetId, g, B);
      H !== Z && (a[h] = {
        ...f,
        sourceId: H,
        targetId: Z
      });
    }
    const n = {
      ...g,
      edges: a
    }, C = Object.keys(g.containers).length;
    return (A != null && A.mode && A.mode !== "auto" ? A.mode : C > 0 ? "concurrent" : "flow") === "concurrent" ? mt.execute(
      n,
      new AI((A == null ? void 0 : A.aspectRatio) ?? 1.55),
      e
    ) : fI.execute(n, e, A);
  }
}
const vt = "Y2xhc3MgTHQgewogIC8qKgogICAqIEJyYW5kZXMtS29wZiBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlIGFzc2lnbm1lbnQuCiAgICogUmV0dXJucyB0b3AtbGVmdCBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlcyBmb3IgZXZlcnkgbm9kZSAoaW5jbHVkaW5nIGR1bW1pZXMpLgogICAqLwogIHN0YXRpYyBhc3NpZ25CcmFuZGVzS29wZihlKSB7CiAgICBjb25zdCB7IGxheWVyczogciwgYWRqTGlzdDogaCwgaW5BZGpMaXN0OiBuLCBkdW1teUlkczogbSwgZ2V0QnJlYWR0aDogcCwgc2Vjb25kYXJ5R2FwOiBhLCBnZXRHYXA6IGYsIHNhbWVHcm91cDogbyB9ID0gZSwgZCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAoci5sZW5ndGggPT09IDApIHJldHVybiBkOwogICAgY29uc3QgdSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICByLmZvckVhY2goKGcpID0+IGcuZm9yRWFjaCgoUywgTikgPT4gdS5zZXQoUywgTikpKTsKICAgIGNvbnN0IHggPSAoZywgUykgPT4gbS5oYXMoZykgJiYgbS5oYXMoUyksIFAgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpOwogICAgZm9yIChsZXQgZyA9IDA7IGcgPCByLmxlbmd0aCAtIDE7IGcrKykgewogICAgICBjb25zdCBTID0gcltnXSwgTiA9IHJbZyArIDFdOwogICAgICBsZXQgaiA9IDAsIFcgPSAwOwogICAgICBmb3IgKGxldCBxID0gMDsgcSA8IE4ubGVuZ3RoOyBxKyspIHsKICAgICAgICBjb25zdCBjdCA9IE5bcV07CiAgICAgICAgbGV0IHR0ID0gbnVsbDsKICAgICAgICBpZiAobS5oYXMoY3QpKSB7CiAgICAgICAgICBmb3IgKGNvbnN0IFQgb2Ygbi5nZXQoY3QpIHx8IFtdKQogICAgICAgICAgICBpZiAoeChULCBjdCkpIHsKICAgICAgICAgICAgICB0dCA9IFQ7CiAgICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICAgIH0KICAgICAgICB9CiAgICAgICAgaWYgKHEgPT09IE4ubGVuZ3RoIC0gMSB8fCB0dCAhPT0gbnVsbCkgewogICAgICAgICAgY29uc3QgVCA9IHR0ICE9PSBudWxsID8gdS5nZXQodHQpIDogUy5sZW5ndGggLSAxOwogICAgICAgICAgZm9yIChsZXQgYXQgPSBXOyBhdCA8PSBxOyBhdCsrKSB7CiAgICAgICAgICAgIGNvbnN0IGZ0ID0gTlthdF07CiAgICAgICAgICAgIGZvciAoY29uc3QgRiBvZiBuLmdldChmdCkgfHwgW10pIHsKICAgICAgICAgICAgICBjb25zdCBZID0gdS5nZXQoRik7CiAgICAgICAgICAgICAgWSAhPT0gdm9pZCAwICYmIChZIDwgaiB8fCBZID4gVCkgJiYgIXgoRiwgZnQpICYmIFAuYWRkKGAke0Z9LT4ke2Z0fWApOwogICAgICAgICAgICB9CiAgICAgICAgICB9CiAgICAgICAgICBXID0gcSArIDEsIGogPSBUOwogICAgICAgIH0KICAgICAgfQogICAgfQogICAgY29uc3QgSCA9IChnLCBTKSA9PiBQLmhhcyhgJHtnfS0+JHtTfWApIHx8IFAuaGFzKGAke1N9LT4ke2d9YCksIEcgPSAoZywgUykgPT4gewogICAgICBjb25zdCBOID0gZiA/IGYoZywgUykgOiBhOwogICAgICByZXR1cm4gcChnKSAvIDIgKyBOICsgcChTKSAvIDI7CiAgICB9LCBPID0gKGcsIFMpID0+IHsKICAgICAgY29uc3QgTiA9IGcgPT09ICJkb3duIiA/IFsuLi5yXSA6IFsuLi5yXS5yZXZlcnNlKCksIGogPSBTID09PSAibGVmdCIgPyBOIDogTi5tYXAoKFkpID0+IFsuLi5ZXS5yZXZlcnNlKCkpLCBXID0gZyA9PT0gImRvd24iID8gbiA6IGgsIHEgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBjdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGouZm9yRWFjaCgoWSwgJCkgPT4gewogICAgICAgIFkuZm9yRWFjaCgoVSwgSikgPT4gewogICAgICAgICAgcS5zZXQoVSwgSiksIGN0LnNldChVLCAkKTsKICAgICAgICB9KTsKICAgICAgfSk7CiAgICAgIGNvbnN0IHR0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgVCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgWSBvZiBqKQogICAgICAgIGZvciAoY29uc3QgJCBvZiBZKQogICAgICAgICAgdHQuc2V0KCQsICQpLCBULnNldCgkLCAkKTsKICAgICAgZm9yIChsZXQgWSA9IDE7IFkgPCBqLmxlbmd0aDsgWSsrKSB7CiAgICAgICAgY29uc3QgJCA9IG5ldyBTZXQoaltZIC0gMV0pOwogICAgICAgIGxldCBVID0gLTE7CiAgICAgICAgZm9yIChjb25zdCBKIG9mIGpbWV0pIHsKICAgICAgICAgIGNvbnN0IHJ0ID0gQXJyYXkuZnJvbShXLmdldChKKSB8fCBbXSkuZmlsdGVyKChsdCkgPT4gJC5oYXMobHQpKS5zb3J0KChsdCwgaXQpID0+IHEuZ2V0KGx0KSAtIHEuZ2V0KGl0KSksIGR0ID0gcnQubGVuZ3RoOwogICAgICAgICAgaWYgKGR0ID09PSAwKSBjb250aW51ZTsKICAgICAgICAgIGNvbnN0IHd0ID0gTWF0aC5mbG9vcigoZHQgLSAxKSAvIDIpLCBidCA9IE1hdGguZmxvb3IoZHQgLyAyKSwgZXQgPSB3dCA9PT0gYnQgPyBbd3RdIDogW3d0LCBidF07CiAgICAgICAgICBpZiAobyAmJiBldC5sZW5ndGggPT09IDIpIHsKICAgICAgICAgICAgY29uc3QgbHQgPSBydFtldFswXV0sIGl0ID0gcnRbZXRbMV1dOwogICAgICAgICAgICBvKEosIGl0KSAmJiAhbyhKLCBsdCkgJiYgZXQucmV2ZXJzZSgpOwogICAgICAgICAgfQogICAgICAgICAgZm9yIChjb25zdCBsdCBvZiBldCkgewogICAgICAgICAgICBjb25zdCBpdCA9IHJ0W2x0XSwgUHQgPSBxLmdldChpdCk7CiAgICAgICAgICAgIGlmIChULmdldChKKSA9PT0gSiAmJiAhSChpdCwgSikgJiYgVSA8IFB0KSB7CiAgICAgICAgICAgICAgVC5zZXQoaXQsIEopLCB0dC5zZXQoSiwgdHQuZ2V0KGl0KSksIFQuc2V0KEosIHR0LmdldChKKSksIFUgPSBQdDsKICAgICAgICAgICAgICBicmVhazsKICAgICAgICAgICAgfQogICAgICAgICAgfQogICAgICAgIH0KICAgICAgfQogICAgICBjb25zdCBhdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGZ0ID0gKFkpID0+IHsKICAgICAgICBpZiAoYXQuaGFzKFkpKSByZXR1cm47CiAgICAgICAgYXQuc2V0KFksIDApOwogICAgICAgIGxldCAkID0gWTsKICAgICAgICBkbyB7CiAgICAgICAgICBjb25zdCBVID0gcS5nZXQoJCk7CiAgICAgICAgICBpZiAoVSA+IDApIHsKICAgICAgICAgICAgY29uc3QgSiA9IGpbY3QuZ2V0KCQpXVtVIC0gMV0sIHJ0ID0gdHQuZ2V0KEopOwogICAgICAgICAgICBmdChydCk7CiAgICAgICAgICAgIGNvbnN0IGR0ID0gRyhKLCAkKTsKICAgICAgICAgICAgYXQuc2V0KFksIE1hdGgubWF4KGF0LmdldChZKSwgYXQuZ2V0KHJ0KSArIGR0KSk7CiAgICAgICAgICB9CiAgICAgICAgICAkID0gVC5nZXQoJCk7CiAgICAgICAgfSB3aGlsZSAoJCAhPT0gWSk7CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgWSBvZiBqKQogICAgICAgIGZvciAoY29uc3QgJCBvZiBZKQogICAgICAgICAgdHQuZ2V0KCQpID09PSAkICYmIGZ0KCQpOwogICAgICBjb25zdCBGID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBZIG9mIGopCiAgICAgICAgZm9yIChjb25zdCAkIG9mIFkpIHsKICAgICAgICAgIGNvbnN0IFUgPSBhdC5nZXQodHQuZ2V0KCQpKTsKICAgICAgICAgIEYuc2V0KCQsIFMgPT09ICJsZWZ0IiA/IFUgOiAtVSk7CiAgICAgICAgfQogICAgICByZXR1cm4gRjsKICAgIH0sIHMgPSBbCiAgICAgIHsgY2VudGVyczogTygiZG93biIsICJsZWZ0IiksIGhEaXI6ICJsZWZ0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IE8oImRvd24iLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IE8oInVwIiwgImxlZnQiKSwgaERpcjogImxlZnQiLCBtaW5MOiAwLCBtYXhSOiAwIH0sCiAgICAgIHsgY2VudGVyczogTygidXAiLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9CiAgICBdOwogICAgbGV0IEEgPSAxIC8gMCwgRSA9IHNbMF07CiAgICBmb3IgKGNvbnN0IGcgb2YgcykgewogICAgICBsZXQgUyA9IDEgLyAwLCBOID0gLTEgLyAwOwogICAgICBmb3IgKGNvbnN0IFtXLCBxXSBvZiBnLmNlbnRlcnMuZW50cmllcygpKSB7CiAgICAgICAgY29uc3QgY3QgPSBwKFcpIC8gMjsKICAgICAgICBTID0gTWF0aC5taW4oUywgcSAtIGN0KSwgTiA9IE1hdGgubWF4KE4sIHEgKyBjdCk7CiAgICAgIH0KICAgICAgZy5taW5MID0gUywgZy5tYXhSID0gTjsKICAgICAgY29uc3QgaiA9IE4gLSBTOwogICAgICBqIDwgQSAmJiAoQSA9IGosIEUgPSBnKTsKICAgIH0KICAgIGNvbnN0IFggPSAoRS5taW5MICsgRS5tYXhSKSAvIDI7CiAgICBmb3IgKGNvbnN0IGcgb2YgcykgewogICAgICBjb25zdCBOID0gZy5tYXhSIC0gZy5taW5MIDw9IEEgKyAxID8gZy5oRGlyID09PSAibGVmdCIgPyBFLm1pbkwgLSBnLm1pbkwgOiBFLm1heFIgLSBnLm1heFIgOiBYIC0gKGcubWluTCArIGcubWF4UikgLyAyOwogICAgICBpZiAoTiAhPT0gMCkKICAgICAgICBmb3IgKGNvbnN0IFtqLCBXXSBvZiBnLmNlbnRlcnMuZW50cmllcygpKQogICAgICAgICAgZy5jZW50ZXJzLnNldChqLCBXICsgTik7CiAgICB9CiAgICBmb3IgKGNvbnN0IGcgb2YgcikKICAgICAgZm9yIChjb25zdCBTIG9mIGcpIHsKICAgICAgICBjb25zdCBOID0gcy5tYXAoKFcpID0+IFcuY2VudGVycy5nZXQoUykpLnNvcnQoKFcsIHEpID0+IFcgLSBxKSwgaiA9IChOWzFdICsgTlsyXSkgLyAyOwogICAgICAgIGQuc2V0KFMsIGogLSBwKFMpIC8gMik7CiAgICAgIH0KICAgIHJldHVybiBkOwogIH0KICBzdGF0aWMgYXNzaWduRHluYW1pY1BvcnRTaWRlcyhlLCByLCBoKSB7CiAgICB2YXIgbSwgcDsKICAgIGNvbnN0IG4gPSAoYSkgPT4gclthXSB8fCBoW2FdOwogICAgZm9yIChjb25zdCBhIG9mIE9iamVjdC52YWx1ZXMoZS5lZGdlcykpIHsKICAgICAgY29uc3QgZiA9IG4oYS5zb3VyY2VJZCksIG8gPSBuKGEudGFyZ2V0SWQpOwogICAgICBpZiAoIWYgfHwgIW8pIGNvbnRpbnVlOwogICAgICBjb25zdCBkID0gZS5ub2Rlc1thLnNvdXJjZUlkXSB8fCBlLmNvbnRhaW5lcnNbYS5zb3VyY2VJZF0sIHUgPSBlLm5vZGVzW2EudGFyZ2V0SWRdIHx8IGUuY29udGFpbmVyc1thLnRhcmdldElkXSwgeCA9IG8ueCArIG8ud2lkdGggLyAyIC0gKGYueCArIGYud2lkdGggLyAyKSwgUCA9IG8ueSArIG8uaGVpZ2h0IC8gMiAtIChmLnkgKyBmLmhlaWdodCAvIDIpLCBIID0gTWF0aC5hYnMoeCkgPiBNYXRoLmFicyhQKSAqIDEuMjUsIEcgPSAobSA9IGQgPT0gbnVsbCA/IHZvaWQgMCA6IGQucG9ydHMpID09IG51bGwgPyB2b2lkIDAgOiBtLmZpbmQoKHMpID0+IHMuaWQgPT09IGEuc291cmNlUG9ydElkKTsKICAgICAgRyAmJiAoIUcuc2lkZSB8fCBHLnNpZGUgPT09ICJhdXRvIikgJiYgKEggPyBHLnNpZGUgPSB4ID49IDAgPyAicmlnaHQiIDogImxlZnQiIDogRy5zaWRlID0gUCA+PSAwID8gImJvdHRvbSIgOiAidG9wIik7CiAgICAgIGNvbnN0IE8gPSAocCA9IHUgPT0gbnVsbCA/IHZvaWQgMCA6IHUucG9ydHMpID09IG51bGwgPyB2b2lkIDAgOiBwLmZpbmQoKHMpID0+IHMuaWQgPT09IGEudGFyZ2V0UG9ydElkKTsKICAgICAgTyAmJiAoIU8uc2lkZSB8fCBPLnNpZGUgPT09ICJhdXRvIikgJiYgKEggPyBPLnNpZGUgPSB4ID49IDAgPyAibGVmdCIgOiAicmlnaHQiIDogTy5zaWRlID0gUCA+PSAwID8gInRvcCIgOiAiYm90dG9tIik7CiAgICB9CiAgfQp9CmNvbnN0IE50ID0gMjIsIFl0ID0gMTgsIEd0ID0gMzgsIHZ0ID0gMjEwLCBIdCA9IDM2LCB0ZSA9IDE4MCwgZWUgPSA1NCwgWHQgPSAyNjAsIGp0ID0gMTYwOwpjbGFzcyBFdCB7CiAgc3RhdGljIGV4ZWN1dGUoZSwgciwgaCkgewogICAgdmFyIE87CiAgICBjb25zdCBuID0ge30sIG0gPSB7fSwgcCA9IChzKSA9PiB7CiAgICAgIHZhciBYLCBnLCBTLCBOLCBqOwogICAgICBjb25zdCBBID0gISFlLmNvbnRhaW5lcnNbc10sIEUgPSAhISgoWCA9IGUuY29udGFpbmVyc1tzXSkgIT0gbnVsbCAmJiBYLmNvbGxhcHNlZCk7CiAgICAgIHJldHVybiBBICYmIEUgPyB7IHdpZHRoOiB2dCwgaGVpZ2h0OiBIdCB9IDogQSAmJiAhRSA/IHsKICAgICAgICB3aWR0aDogKChnID0gaC5nZXQocykpID09IG51bGwgPyB2b2lkIDAgOiBnLndpZHRoKSB8fCBYdCwKICAgICAgICBoZWlnaHQ6ICgoUyA9IGguZ2V0KHMpKSA9PSBudWxsID8gdm9pZCAwIDogUy5oZWlnaHQpIHx8IGp0CiAgICAgIH0gOiB7CiAgICAgICAgd2lkdGg6ICgoTiA9IGguZ2V0KHMpKSA9PSBudWxsID8gdm9pZCAwIDogTi53aWR0aCkgfHwgdGUsCiAgICAgICAgaGVpZ2h0OiAoKGogPSBoLmdldChzKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGouaGVpZ2h0KSB8fCBlZQogICAgICB9OwogICAgfSwgYSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IFtzLCBBXSBvZiBPYmplY3QuZW50cmllcyhlLm5vZGVzKSkgewogICAgICBjb25zdCBFID0gQS5wYXJlbnRJZCA/PyBudWxsOwogICAgICBhLmhhcyhFKSB8fCBhLnNldChFLCBbXSksIGEuZ2V0KEUpLnB1c2gocyk7CiAgICB9CiAgICBmb3IgKGNvbnN0IFtzLCBBXSBvZiBPYmplY3QuZW50cmllcyhlLmNvbnRhaW5lcnMpKSB7CiAgICAgIGNvbnN0IEUgPSBBLnBhcmVudElkID8/IG51bGw7CiAgICAgIGEuaGFzKEUpIHx8IGEuc2V0KEUsIFtdKSwgYS5nZXQoRSkucHVzaChzKTsKICAgIH0KICAgIGNvbnN0IGYgPSBFdC5nZXRDb250YWluZXJEZXB0aHMoZSksIG8gPSBPYmplY3Qua2V5cyhlLmNvbnRhaW5lcnMpLnNvcnQoCiAgICAgIChzLCBBKSA9PiAoZi5nZXQoQSkgfHwgMCkgLSAoZi5nZXQocykgfHwgMCkKICAgICksIGQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgeCA9IChzKSA9PiBkLmhhcyhzKSA/IGQuZ2V0KHMpIDogcChzKTsKICAgIGZvciAoY29uc3QgcyBvZiBvKSB7CiAgICAgIGlmICghISgoTyA9IGUuY29udGFpbmVyc1tzXSkgIT0gbnVsbCAmJiBPLmNvbGxhcHNlZCkpIHsKICAgICAgICBkLnNldChzLCB7CiAgICAgICAgICB3aWR0aDogdnQsCiAgICAgICAgICBoZWlnaHQ6IEh0CiAgICAgICAgfSk7CiAgICAgICAgY29udGludWU7CiAgICAgIH0KICAgICAgY29uc3QgRSA9IGEuZ2V0KHMpIHx8IFtdOwogICAgICBpZiAoRS5sZW5ndGggPT09IDApIHsKICAgICAgICBkLnNldChzLCB7CiAgICAgICAgICB3aWR0aDogWHQsCiAgICAgICAgICBoZWlnaHQ6IGp0CiAgICAgICAgfSk7CiAgICAgICAgY29udGludWU7CiAgICAgIH0KICAgICAgY29uc3QgWCA9IHIuYXJyYW5nZShzLCBFLCBlLCB4KTsKICAgICAgZm9yIChjb25zdCBOIG9mIFguYm94ZXMpCiAgICAgICAgdS5zZXQoTi5pZCwgTik7CiAgICAgIGNvbnN0IGcgPSBNYXRoLm1heChYLndpZHRoICsgTnQgKiAyLCB2dCksIFMgPSBYLmhlaWdodCArIEd0ICsgWXQgKiAyOwogICAgICBkLnNldChzLCB7IHdpZHRoOiBnLCBoZWlnaHQ6IFMgfSk7CiAgICB9CiAgICBjb25zdCBQID0gYS5nZXQobnVsbCkgfHwgW107CiAgICBsZXQgSCA9IFtdOwogICAgUC5sZW5ndGggPiAwICYmIChIID0gci5hcnJhbmdlKG51bGwsIFAsIGUsIHgpLmJveGVzLm1hcCgoQSkgPT4gKHsKICAgICAgLi4uQSwKICAgICAgbG9jYWxYOiBBLmxvY2FsWCArIDYwLAogICAgICBsb2NhbFk6IEEubG9jYWxZICsgNjAKICAgIH0pKSk7CiAgICBjb25zdCBHID0gKHMsIEEsIEUsIFgsIGcpID0+IHsKICAgICAgdmFyIGo7CiAgICAgIGNvbnN0IFMgPSAhIWUuY29udGFpbmVyc1tzXSwgTiA9IHsgaWQ6IHMsIHg6IEEsIHk6IEUsIHdpZHRoOiBYLCBoZWlnaHQ6IGcgfTsKICAgICAgaWYgKFMpIHsKICAgICAgICBpZiAobVtzXSA9IE4sIChqID0gZS5jb250YWluZXJzW3NdKSAhPSBudWxsICYmIGouY29sbGFwc2VkKSByZXR1cm47CiAgICAgICAgY29uc3QgVyA9IEEgKyBOdCwgcSA9IEUgKyBHdCArIFl0LCBjdCA9IGEuZ2V0KHMpIHx8IFtdOwogICAgICAgIGZvciAoY29uc3QgdHQgb2YgY3QpIHsKICAgICAgICAgIGNvbnN0IFQgPSB1LmdldCh0dCk7CiAgICAgICAgICBUICYmIEcoCiAgICAgICAgICAgIHR0LAogICAgICAgICAgICBXICsgVC5sb2NhbFgsCiAgICAgICAgICAgIHEgKyBULmxvY2FsWSwKICAgICAgICAgICAgVC53aWR0aCwKICAgICAgICAgICAgVC5oZWlnaHQKICAgICAgICAgICk7CiAgICAgICAgfQogICAgICB9IGVsc2UKICAgICAgICBuW3NdID0gTjsKICAgIH07CiAgICBmb3IgKGNvbnN0IHMgb2YgSCkKICAgICAgRyhzLmlkLCBzLmxvY2FsWCwgcy5sb2NhbFksIHMud2lkdGgsIHMuaGVpZ2h0KTsKICAgIHJldHVybiBMdC5hc3NpZ25EeW5hbWljUG9ydFNpZGVzKGUsIG4sIG0pLCB7IG5vZGVzOiBuLCBjb250YWluZXJzOiBtIH07CiAgfQogIHN0YXRpYyBnZXRDb250YWluZXJEZXB0aHMoZSkgewogICAgY29uc3QgciA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGggPSAobikgPT4gewogICAgICB2YXIgYTsKICAgICAgaWYgKHIuaGFzKG4pKSByZXR1cm4gci5nZXQobik7CiAgICAgIGNvbnN0IG0gPSAoYSA9IGUuY29udGFpbmVyc1tuXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGEucGFyZW50SWQ7CiAgICAgIGlmICghbSB8fCAhZS5jb250YWluZXJzW21dKQogICAgICAgIHJldHVybiByLnNldChuLCAwKSwgMDsKICAgICAgY29uc3QgcCA9IDEgKyBoKG0pOwogICAgICByZXR1cm4gci5zZXQobiwgcCksIHA7CiAgICB9OwogICAgZm9yIChjb25zdCBuIG9mIE9iamVjdC5rZXlzKGUuY29udGFpbmVycykpCiAgICAgIGgobik7CiAgICByZXR1cm4gcjsKICB9Cn0KY29uc3QgdXQgPSAzMiwgV3QgPSAyNDsKY2xhc3MgbmUgewogIGNvbnN0cnVjdG9yKGUgPSAxLjU1KSB7CiAgICB0aGlzLnRhcmdldEFzcGVjdCA9IGU7CiAgfQogIGFycmFuZ2UoZSwgciwgaCwgbikgewogICAgaWYgKHIubGVuZ3RoID09PSAwKQogICAgICByZXR1cm4geyB3aWR0aDogMCwgaGVpZ2h0OiAwLCBib3hlczogW10gfTsKICAgIGNvbnN0IG0gPSByLm1hcCgoYSkgPT4gewogICAgICBjb25zdCBmID0gbihhKTsKICAgICAgcmV0dXJuIHsgaWQ6IGEsIHdpZHRoOiBmLndpZHRoLCBoZWlnaHQ6IGYuaGVpZ2h0IH07CiAgICB9KSwgcCA9IHRoaXMuZmluZEJlc3RUaWdodFBhY2tpbmcobSwgdGhpcy50YXJnZXRBc3BlY3QpOwogICAgcmV0dXJuIHsgd2lkdGg6IHAud2lkdGgsIGhlaWdodDogcC5oZWlnaHQsIGJveGVzOiBwLmJveGVzIH07CiAgfQogIGZpbmRCZXN0VGlnaHRQYWNraW5nKGUsIHIpIHsKICAgIGlmIChlLmxlbmd0aCA9PT0gMSkKICAgICAgcmV0dXJuIHsKICAgICAgICB3aWR0aDogZVswXS53aWR0aCwKICAgICAgICBoZWlnaHQ6IGVbMF0uaGVpZ2h0LAogICAgICAgIGJveGVzOiBbeyBpZDogZVswXS5pZCwgbG9jYWxYOiAwLCBsb2NhbFk6IDAsIHdpZHRoOiBlWzBdLndpZHRoLCBoZWlnaHQ6IGVbMF0uaGVpZ2h0IH1dLAogICAgICAgIHNjb3JlOiAwCiAgICAgIH07CiAgICBjb25zdCBoID0gZS5yZWR1Y2UoKHUsIHgpID0+IHUgKyB4LndpZHRoICogeC5oZWlnaHQsIDApLCBuID0gTWF0aC5tYXgoLi4uZS5tYXAoKHUpID0+IHUud2lkdGgpKSwgbSA9IFsuLi5lXS5zb3J0KCh1LCB4KSA9PiB4LndpZHRoIC0gdS53aWR0aCksIHAgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBhID0gZS5yZWR1Y2UoKHUsIHgpID0+IHUgKyB4LndpZHRoLCAwKSArIChlLmxlbmd0aCAtIDEpICogdXQ7CiAgICBwLmFkZChhKSwgcC5hZGQobik7CiAgICBjb25zdCBmID0gTWF0aC5tYXgobiwgTWF0aC5zcXJ0KGggKiByKSk7CiAgICBwLmFkZChmKSwgcC5hZGQoZiAqIDAuODUpLCBwLmFkZChmICogMS4xNSk7CiAgICBjb25zdCBvID0gTWF0aC5taW4oZS5sZW5ndGgsIDYpOwogICAgZm9yIChsZXQgdSA9IDI7IHUgPD0gbzsgdSsrKSB7CiAgICAgIGxldCB4ID0gMDsKICAgICAgZm9yIChsZXQgUCA9IDA7IFAgPCB1ICYmIFAgPCBtLmxlbmd0aDsgUCsrKQogICAgICAgIHggKz0gbVtQXS53aWR0aDsKICAgICAgeCArPSAodSAtIDEpICogdXQsIHggPj0gbiAmJiBwLmFkZCh4KTsKICAgIH0KICAgIGxldCBkID0gbnVsbDsKICAgIGZvciAoY29uc3QgdSBvZiBwKSB7CiAgICAgIGNvbnN0IHggPSB0aGlzLnNpbXVsYXRlU2t5bGluZVBhY2tpbmcoZSwgdSksIFAgPSB4LndpZHRoICogeC5oZWlnaHQsIEggPSBNYXRoLm1heCgwLCBQIC0gaCksIEcgPSB4LndpZHRoIC8gTWF0aC5tYXgoMSwgeC5oZWlnaHQpLCBPID0gTWF0aC5hYnMoTWF0aC5sb2coRyAvIHIpKSwgcyA9IEggLyBoICogMiArIE8gKiAwLjI1OwogICAgICB4LnNjb3JlID0gcywgKCFkIHx8IHMgPCBkLnNjb3JlKSAmJiAoZCA9IHgpOwogICAgfQogICAgcmV0dXJuIGQ7CiAgfQogIHNpbXVsYXRlU2t5bGluZVBhY2tpbmcoZSwgcikgewogICAgY29uc3QgaCA9IFsuLi5lXS5zb3J0KChmLCBvKSA9PiBvLmhlaWdodCAtIGYuaGVpZ2h0KSwgbiA9IFt7IHg6IDAsIHdpZHRoOiByLCB5OiAwIH1dLCBtID0gW107CiAgICBmb3IgKGNvbnN0IGYgb2YgaCkgewogICAgICBsZXQgbyA9IDEgLyAwLCBkID0gLTE7CiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgbi5sZW5ndGg7IHMrKykgewogICAgICAgIGlmIChuW3NdLnggKyBmLndpZHRoID4gcikgY29udGludWU7CiAgICAgICAgbGV0IEUgPSAwLCBYID0gMDsKICAgICAgICBmb3IgKGxldCBnID0gczsgZyA8IG4ubGVuZ3RoICYmIFggPCBmLndpZHRoOyBnKyspCiAgICAgICAgICBFID0gTWF0aC5tYXgoRSwgbltnXS55KSwgWCArPSBuW2ddLndpZHRoOwogICAgICAgIEUgPCBvICYmIChvID0gRSwgZCA9IHMpOwogICAgICB9CiAgICAgIGlmIChkID09PSAtMSkgewogICAgICAgIGNvbnN0IHMgPSBNYXRoLm1heCguLi5uLm1hcCgoRSkgPT4gRS55KSksIEEgPSBzID09PSAwID8gMCA6IHMgKyBXdDsKICAgICAgICBtLnB1c2goeyBpZDogZi5pZCwgbG9jYWxYOiAwLCBsb2NhbFk6IEEsIHdpZHRoOiBmLndpZHRoLCBoZWlnaHQ6IGYuaGVpZ2h0IH0pLCBuLmxlbmd0aCA9IDAsIG4ucHVzaCh7IHg6IDAsIHdpZHRoOiBmLndpZHRoICsgdXQsIHk6IEEgKyBmLmhlaWdodCB9KSwgciA+IGYud2lkdGggKyB1dCAmJiBuLnB1c2goewogICAgICAgICAgeDogZi53aWR0aCArIHV0LAogICAgICAgICAgd2lkdGg6IHIgLSAoZi53aWR0aCArIHV0KSwKICAgICAgICAgIHk6IDAKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCB1ID0gbltkXS54LCB4ID0gbyA9PT0gMCA/IDAgOiBvICsgV3Q7CiAgICAgIG0ucHVzaCh7IGlkOiBmLmlkLCBsb2NhbFg6IHUsIGxvY2FsWTogeCwgd2lkdGg6IGYud2lkdGgsIGhlaWdodDogZi5oZWlnaHQgfSk7CiAgICAgIGNvbnN0IFAgPSBmLndpZHRoICsgdXQsIEggPSB4ICsgZi5oZWlnaHQsIEcgPSB7IHg6IHUsIHdpZHRoOiBQLCB5OiBIIH0sIE8gPSBbXTsKICAgICAgZm9yIChjb25zdCBzIG9mIG4pCiAgICAgICAgcy54ICsgcy53aWR0aCA8PSB1IHx8IHMueCA+PSB1ICsgUCA/IE8ucHVzaChzKSA6IChzLnggPCB1ICYmIE8ucHVzaCh7IHg6IHMueCwgd2lkdGg6IHUgLSBzLngsIHk6IHMueSB9KSwgcy54ICsgcy53aWR0aCA+IHUgKyBQICYmIE8ucHVzaCh7CiAgICAgICAgICB4OiB1ICsgUCwKICAgICAgICAgIHdpZHRoOiBzLnggKyBzLndpZHRoIC0gKHUgKyBQKSwKICAgICAgICAgIHk6IHMueQogICAgICAgIH0pKTsKICAgICAgTy5wdXNoKEcpLCBPLnNvcnQoKHMsIEEpID0+IHMueCAtIEEueCksIG4ubGVuZ3RoID0gMCwgbi5wdXNoKC4uLk8pOwogICAgfQogICAgY29uc3QgcCA9IE1hdGgubWF4KC4uLm0ubWFwKChmKSA9PiBmLmxvY2FsWCArIGYud2lkdGgpLCAwKSwgYSA9IE1hdGgubWF4KC4uLm0ubWFwKChmKSA9PiBmLmxvY2FsWSArIGYuaGVpZ2h0KSwgMCk7CiAgICByZXR1cm4geyB3aWR0aDogcCwgaGVpZ2h0OiBhLCBib3hlczogbSwgc2NvcmU6IDAgfTsKICB9Cn0KY2xhc3Mga3QgewogIHN0YXRpYyBkZWNvdXBsZShlLCByKSB7CiAgICBjb25zdCBoID0gT2JqZWN0LnZhbHVlcyhlLmVkZ2VzKS5maWx0ZXIoCiAgICAgIChuKSA9PiByLmhhcyhuLnNvdXJjZUlkKSAmJiByLmhhcyhuLnRhcmdldElkKQogICAgKTsKICAgIHJldHVybiBrdC5kZWNvdXBsZVN1YmdyYXBoKEFycmF5LmZyb20ociksIGgpOwogIH0KICBzdGF0aWMgZGVjb3VwbGVTdWJncmFwaChlLCByKSB7CiAgICBjb25zdCBoID0gbmV3IFNldChlKSwgbiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IG8gb2YgZSkKICAgICAgbi5zZXQobywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICBmb3IgKGNvbnN0IG8gb2YgcikKICAgICAgby5zb3VyY2VJZCAhPT0gby50YXJnZXRJZCAmJiBoLmhhcyhvLnNvdXJjZUlkKSAmJiBoLmhhcyhvLnRhcmdldElkKSAmJiBuLmdldChvLnNvdXJjZUlkKS5hZGQoby50YXJnZXRJZCk7CiAgICBjb25zdCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgcCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIGEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBmID0gKG8pID0+IHsKICAgICAgbS5hZGQobyksIHAuYWRkKG8pOwogICAgICBjb25zdCBkID0gQXJyYXkuZnJvbShuLmdldChvKSB8fCBbXSk7CiAgICAgIGZvciAoY29uc3QgdSBvZiBkKQogICAgICAgIG0uaGFzKHUpID8gcC5oYXModSkgJiYgKG4uZ2V0KG8pLmRlbGV0ZSh1KSwgbi5nZXQodSkuYWRkKG8pLCBhLmFkZChgJHtvfS0+JHt1fWApKSA6IGYodSk7CiAgICAgIHAuZGVsZXRlKG8pOwogICAgfTsKICAgIGZvciAoY29uc3QgbyBvZiBlKQogICAgICBtLmhhcyhvKSB8fCBmKG8pOwogICAgcmV0dXJuIHsKICAgICAgYWRqTGlzdDogbiwKICAgICAgcmV2ZXJzZWRFZGdlczogYSwKICAgICAgYWxsRW50aXR5SWRzOiBbLi4uZV0KICAgIH07CiAgfQp9CmNsYXNzIG9lIHsKICBzdGF0aWMgYXNzaWduTGF5ZXJzKGUsIHIsIGggPSAiYXNhcCIpIHsKICAgIHZhciBwOwogICAgY29uc3QgbiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAoaCA9PT0gImFsYXAiKSB7CiAgICAgIGNvbnN0IGEgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBmID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCB4IG9mIGUpCiAgICAgICAgYS5zZXQoeCwgMCksIGYuc2V0KHgsIFtdKTsKICAgICAgZm9yIChjb25zdCBbeCwgUF0gb2Ygci5lbnRyaWVzKCkpIHsKICAgICAgICBhLnNldCh4LCBQLnNpemUpOwogICAgICAgIGZvciAoY29uc3QgSCBvZiBQKQogICAgICAgICAgKHAgPSBmLmdldChIKSkgPT0gbnVsbCB8fCBwLnB1c2goeCk7CiAgICAgIH0KICAgICAgY29uc3QgbyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGQgPSBlLmZpbHRlcigoeCkgPT4gKGEuZ2V0KHgpIHx8IDApID09PSAwKTsKICAgICAgZm9yIChjb25zdCB4IG9mIGQpIG8uc2V0KHgsIDApOwogICAgICBmb3IgKDsgZC5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCB4ID0gZC5zaGlmdCgpLCBQID0gby5nZXQoeCkgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IEggb2YgZi5nZXQoeCkgfHwgW10pIHsKICAgICAgICAgIG8uc2V0KEgsIE1hdGgubWF4KG8uZ2V0KEgpIHx8IDAsIFAgKyAxKSk7CiAgICAgICAgICBjb25zdCBHID0gKGEuZ2V0KEgpIHx8IDEpIC0gMTsKICAgICAgICAgIGEuc2V0KEgsIEcpLCBHID09PSAwICYmIGQucHVzaChIKTsKICAgICAgICB9CiAgICAgIH0KICAgICAgbGV0IHUgPSAwOwogICAgICBmb3IgKGNvbnN0IHggb2Ygby52YWx1ZXMoKSkgdSA9IE1hdGgubWF4KHUsIHgpOwogICAgICBmb3IgKGNvbnN0IHggb2YgZSkgewogICAgICAgIGNvbnN0IFAgPSBvLmdldCh4KSA/PyB1OwogICAgICAgIG4uc2V0KHgsIHUgLSBQKTsKICAgICAgfQogICAgfSBlbHNlIHsKICAgICAgY29uc3QgYSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgbyBvZiBlKSBhLnNldChvLCAwKTsKICAgICAgZm9yIChjb25zdCBvIG9mIHIudmFsdWVzKCkpCiAgICAgICAgZm9yIChjb25zdCBkIG9mIG8pCiAgICAgICAgICBhLnNldChkLCAoYS5nZXQoZCkgfHwgMCkgKyAxKTsKICAgICAgY29uc3QgZiA9IFtdOwogICAgICBmb3IgKGNvbnN0IG8gb2YgZSkKICAgICAgICAoYS5nZXQobykgfHwgMCkgPT09IDAgJiYgKG4uc2V0KG8sIDApLCBmLnB1c2gobykpOwogICAgICBmb3IgKDsgZi5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCBvID0gZi5zaGlmdCgpLCBkID0gbi5nZXQobykgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IHUgb2Ygci5nZXQobykgfHwgW10pIHsKICAgICAgICAgIG4uc2V0KHUsIE1hdGgubWF4KG4uZ2V0KHUpID8/IDAsIGQgKyAxKSk7CiAgICAgICAgICBjb25zdCB4ID0gKGEuZ2V0KHUpIHx8IDEpIC0gMTsKICAgICAgICAgIGEuc2V0KHUsIHgpLCB4ID09PSAwICYmIGYucHVzaCh1KTsKICAgICAgICB9CiAgICAgIH0KICAgICAgZm9yIChjb25zdCBvIG9mIGUpCiAgICAgICAgbi5oYXMobykgfHwgbi5zZXQobywgMCk7CiAgICB9CiAgICBjb25zdCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgW2EsIGZdIG9mIG4uZW50cmllcygpKQogICAgICBtLmhhcyhmKSB8fCBtLnNldChmLCBbXSksIG0uZ2V0KGYpLnB1c2goYSk7CiAgICByZXR1cm4gbTsKICB9Cn0KY29uc3Qgc2UgPSA3MCwgeiA9IDI4LCAkdCA9IDQ4LCBGdCA9IDYwLCBodCA9IDIyLCBtdCA9IDE4LCB5dCA9IDM4LCBEdCA9IDIxMCwgY2UgPSAzNiwgcmUgPSAyNjAsIGllID0gMTYwLCBhZSA9IDE4MCwgZmUgPSA1NDsKY2xhc3MgbGUgewogIHN0YXRpYyBleGVjdXRlKGUsIHIsIGggPSB7fSkgewogICAgY29uc3QgbiA9IHt9LCBtID0ge30sIHAgPSBoLmRpcmVjdGlvbiA/PyAiVEIiLCBhID0gcCA9PT0gIlRCIiB8fCBwID09PSAiQlQiLCBmID0gZ2UoZSksIG8gPSBbXSwgZCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCk7CiAgICBmb3IgKGNvbnN0IHMgb2YgT2JqZWN0LmtleXMoZS5ub2RlcykpCiAgICAgIFV0KHMsIGUpIHx8IChvLnB1c2gocyksIGQuYWRkKHMpKTsKICAgIGZvciAoY29uc3QgW3MsIEFdIG9mIE9iamVjdC5lbnRyaWVzKGUuY29udGFpbmVycykpIHsKICAgICAgaWYgKFV0KHMsIGUpKSBjb250aW51ZTsKICAgICAgY29uc3QgRSA9IGYuZ2V0KHMpIHx8IFtdOwogICAgICAoQS5jb2xsYXBzZWQgfHwgRS5sZW5ndGggPT09IDApICYmIChvLnB1c2gocyksIGQuYWRkKHMpKTsKICAgIH0KICAgIGlmIChvLmxlbmd0aCA9PT0gMCkKICAgICAgcmV0dXJuIHsgbm9kZXM6IG4sIGNvbnRhaW5lcnM6IG0gfTsKICAgIGNvbnN0IHUgPSAocykgPT4gewogICAgICB2YXIgRSwgWCwgZywgUzsKICAgICAgY29uc3QgQSA9IGUuY29udGFpbmVyc1tzXTsKICAgICAgcmV0dXJuIEEgPyBBLmNvbGxhcHNlZCA/IHsgd2lkdGg6IER0LCBoZWlnaHQ6IGNlIH0gOiB7CiAgICAgICAgd2lkdGg6ICgoRSA9IHIuZ2V0KHMpKSA9PSBudWxsID8gdm9pZCAwIDogRS53aWR0aCkgfHwgcmUsCiAgICAgICAgaGVpZ2h0OiAoKFggPSByLmdldChzKSkgPT0gbnVsbCA/IHZvaWQgMCA6IFguaGVpZ2h0KSB8fCBpZQogICAgICB9IDogewogICAgICAgIHdpZHRoOiAoKGcgPSByLmdldChzKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGcud2lkdGgpIHx8IGFlLAogICAgICAgIGhlaWdodDogKChTID0gci5nZXQocykpID09IG51bGwgPyB2b2lkIDAgOiBTLmhlaWdodCkgfHwgZmUKICAgICAgfTsKICAgIH0sIHggPSBbXSwgUCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCk7CiAgICBmb3IgKGNvbnN0IHMgb2YgT2JqZWN0LnZhbHVlcyhlLmVkZ2VzKSkgewogICAgICBjb25zdCBBID0gcXQocy5zb3VyY2VJZCwgZCwgZiwgZSksIEUgPSBxdChzLnRhcmdldElkLCBkLCBmLCBlKTsKICAgICAgaWYgKEEgJiYgRSAmJiBBICE9PSBFKSB7CiAgICAgICAgY29uc3QgWCA9IGAke0F9LT4ke0V9YDsKICAgICAgICBQLmhhcyhYKSB8fCAoUC5hZGQoWCksIHgucHVzaCh7IHNvdXJjZUlkOiBBLCB0YXJnZXRJZDogRSB9KSk7CiAgICAgIH0KICAgIH0KICAgIGNvbnN0IEggPSBkZShvLCB4LCBlKTsKICAgIGxldCBHID0gRnQsIE8gPSBGdDsKICAgIGZvciAoY29uc3QgcyBvZiBIKSB7CiAgICAgIGNvbnN0IEEgPSBuZXcgU2V0KHMpLCBFID0geC5maWx0ZXIoCiAgICAgICAgKGcpID0+IEEuaGFzKGcuc291cmNlSWQpICYmIEEuaGFzKGcudGFyZ2V0SWQpCiAgICAgICksIFggPSBoZSgKICAgICAgICBzLAogICAgICAgIEUsCiAgICAgICAgZSwKICAgICAgICBmLAogICAgICAgIHUsCiAgICAgICAgaAogICAgICApOwogICAgICBmb3IgKGNvbnN0IGcgb2YgWC5ub2RlQm94ZXMpCiAgICAgICAgbltnLmlkXSA9IHsKICAgICAgICAgIGlkOiBnLmlkLAogICAgICAgICAgeDogRyArIGcubG9jYWxYLAogICAgICAgICAgeTogTyArIGcubG9jYWxZLAogICAgICAgICAgd2lkdGg6IGcud2lkdGgsCiAgICAgICAgICBoZWlnaHQ6IGcuaGVpZ2h0CiAgICAgICAgfTsKICAgICAgZm9yIChjb25zdCBnIG9mIFguY29udGFpbmVyQm94ZXMpCiAgICAgICAgbVtnLmlkXSA9IHsKICAgICAgICAgIGlkOiBnLmlkLAogICAgICAgICAgeDogRyArIGcubG9jYWxYLAogICAgICAgICAgeTogTyArIGcubG9jYWxZLAogICAgICAgICAgd2lkdGg6IGcud2lkdGgsCiAgICAgICAgICBoZWlnaHQ6IGcuaGVpZ2h0CiAgICAgICAgfTsKICAgICAgYSA/IEcgKz0gWC53aWR0aCArICR0IDogTyArPSBYLmhlaWdodCArICR0OwogICAgfQogICAgcmV0dXJuIEx0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgbiwgbSksIHsgbm9kZXM6IG4sIGNvbnRhaW5lcnM6IG0gfTsKICB9Cn0KZnVuY3Rpb24gaGUoaywgZSwgciwgaCwgbiwgbSkgewogIGNvbnN0IHAgPSBtLmRpcmVjdGlvbiA/PyAiVEIiLCBhID0gcCA9PT0gIlRCIiB8fCBwID09PSAiQlQiLCBmID0gcCA9PT0gIkJUIiB8fCBwID09PSAiUkwiLCB7IGFkakxpc3Q6IG8gfSA9IGt0LmRlY291cGxlU3ViZ3JhcGgoaywgZSksIGQgPSBvZS5hc3NpZ25MYXllcnMoCiAgICBrLAogICAgbywKICAgIGYgPyAiYWxhcCIgOiAiYXNhcCIKICApLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IFt0LCBjXSBvZiBkLmVudHJpZXMoKSkKICAgIGZvciAoY29uc3QgaSBvZiBjKSB1LnNldChpLCB0KTsKICBjb25zdCB4ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICBmb3IgKGNvbnN0IHQgb2YgZSkKICAgIHguYWRkKHQuc291cmNlSWQpLCB4LmFkZCh0LnRhcmdldElkKTsKICBjb25zdCBQID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgSCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChjb25zdCB0IG9mIGspIHsKICAgIGlmICgheC5oYXModCkpIGNvbnRpbnVlOwogICAgY29uc3QgYyA9IHUuZ2V0KHQpOwogICAgZm9yIChjb25zdCBpIG9mIG50KHQsIHIsIFApKSB7CiAgICAgIGNvbnN0IGwgPSBILmdldChpKTsKICAgICAgbCA/IChsLm1pblIgPSBNYXRoLm1pbihsLm1pblIsIGMpLCBsLm1heFIgPSBNYXRoLm1heChsLm1heFIsIGMpKSA6IEguc2V0KGksIHsgbWluUjogYywgbWF4UjogYyB9KTsKICAgIH0KICB9CiAgZm9yIChjb25zdCB0IG9mIGspIHsKICAgIGlmICh4Lmhhcyh0KSkgY29udGludWU7CiAgICBjb25zdCBjID0gbnQodCwgciwgUCk7CiAgICBpZiAoYy5sZW5ndGggPT09IDApIGNvbnRpbnVlOwogICAgbGV0IGkgPSBudWxsOwogICAgZm9yIChsZXQgSSA9IGMubGVuZ3RoIC0gMTsgSSA+PSAwOyBJLS0pIHsKICAgICAgY29uc3QgTSA9IEguZ2V0KGNbSV0pOwogICAgICBpZiAoTSkgewogICAgICAgIGkgPSBmID8gTS5tYXhSIDogTS5taW5SOwogICAgICAgIGJyZWFrOwogICAgICB9CiAgICB9CiAgICBjb25zdCBsID0gdS5nZXQodCk7CiAgICBpZiAoaSAhPT0gbnVsbCAmJiBpICE9PSBsKSB7CiAgICAgIGNvbnN0IEkgPSBkLmdldChsKTsKICAgICAgaWYgKEkpIHsKICAgICAgICBjb25zdCBNID0gSS5pbmRleE9mKHQpOwogICAgICAgIE0gIT09IC0xICYmIEkuc3BsaWNlKE0sIDEpLCBJLmxlbmd0aCA9PT0gMCAmJiBkLmRlbGV0ZShsKTsKICAgICAgfQogICAgICBkLmhhcyhpKSB8fCBkLnNldChpLCBbXSksIGQuZ2V0KGkpLnB1c2godCksIHUuc2V0KHQsIGkpOwogICAgfQogIH0KICBjb25zdCBHID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgTyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBBID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgRSA9ICh0KSA9PiB7CiAgICBzLmhhcyh0KSB8fCBzLnNldCh0LCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKSwgQS5oYXModCkgfHwgQS5zZXQodCwgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgfTsKICBmb3IgKGNvbnN0IHQgb2YgaykgRSh0KTsKICBsZXQgWCA9IDA7CiAgZm9yIChjb25zdCBbdCwgY10gb2Ygby5lbnRyaWVzKCkpIHsKICAgIGNvbnN0IGkgPSB1LmdldCh0KTsKICAgIGZvciAoY29uc3QgbCBvZiBjKSB7CiAgICAgIGNvbnN0IEkgPSB1LmdldChsKTsKICAgICAgaWYgKEkgLSBpIDw9IDEpCiAgICAgICAgcy5nZXQodCkuYWRkKGwpLCBBLmdldChsKS5hZGQodCk7CiAgICAgIGVsc2UgewogICAgICAgIGNvbnN0IE0gPSBtZSh0LCBsLCByLCBPKSwgRCA9IE0ubGVuZ3RoID4gMCA/IE1bTS5sZW5ndGggLSAxXSA6IG51bGw7CiAgICAgICAgbGV0IHkgPSB0OwogICAgICAgIGNvbnN0IEIgPSBYKys7CiAgICAgICAgZm9yIChsZXQgQyA9IGkgKyAxOyBDIDwgSTsgQysrKSB7CiAgICAgICAgICBjb25zdCBSID0gYF9fZHVtbXlfJHtCfV8ke0N9YDsKICAgICAgICAgIEcuYWRkKFIpLCBPLnNldChSLCBEKSwgRShSKSwgZC5oYXMoQykgfHwgZC5zZXQoQywgW10pLCBkLmdldChDKS5wdXNoKFIpLCB1LnNldChSLCBDKSwgcy5nZXQoeSkuYWRkKFIpLCBBLmdldChSKS5hZGQoeSksIHkgPSBSOwogICAgICAgIH0KICAgICAgICBzLmdldCh5KS5hZGQobCksIEEuZ2V0KGwpLmFkZCh5KTsKICAgICAgfQogICAgfQogIH0KICBjb25zdCBnID0gQXJyYXkuZnJvbShkLmtleXMoKSkuc29ydCgodCwgYykgPT4gdCAtIGMpLCBTID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IHQgb2YgZykgewogICAgY29uc3QgYyA9IGQuZ2V0KHQpIHx8IFtdLCBpID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGMuZm9yRWFjaCgobCwgSSkgPT4gaS5zZXQobCwgSSkpLCBTLnNldCgKICAgICAgdCwKICAgICAgUnQoYywgaSwgciwgTykKICAgICk7CiAgfQogIGZvciAobGV0IHQgPSAwOyB0IDwgNDsgdCsrKSB7CiAgICBmb3IgKGxldCBjID0gMTsgYyA8IGcubGVuZ3RoOyBjKyspIHsKICAgICAgY29uc3QgaSA9IGdbYyAtIDFdLCBsID0gZ1tjXSwgSSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIFMuZ2V0KGkpLmZvckVhY2goKEIsIEMpID0+IEkuc2V0KEIsIEMpKTsKICAgICAgY29uc3QgTSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGMgKyAxIDwgZy5sZW5ndGggJiYgUy5nZXQoZ1tjICsgMV0pLmZvckVhY2goKEIsIEMpID0+IE0uc2V0KEIsIEMpKTsKICAgICAgY29uc3QgRCA9IFMuZ2V0KGwpLCB5ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgRC5mb3JFYWNoKChCLCBDKSA9PiB7CiAgICAgICAgY29uc3QgUiA9IEFycmF5LmZyb20oQS5nZXQoQikgfHwgW10pLmZpbHRlcigodikgPT4gSS5oYXModikpLCBfID0gQXJyYXkuZnJvbShzLmdldChCKSB8fCBbXSkuZmlsdGVyKCh2KSA9PiBNLmhhcyh2KSk7CiAgICAgICAgaWYgKFIubGVuZ3RoID4gMCAmJiBfLmxlbmd0aCA+IDApIHsKICAgICAgICAgIGNvbnN0IHYgPSBSLnJlZHVjZSgoYiwgTCkgPT4gYiArIEkuZ2V0KEwpLCAwKSAvIFIubGVuZ3RoLCB3ID0gXy5yZWR1Y2UoKGIsIEwpID0+IGIgKyBNLmdldChMKSwgMCkgLyBfLmxlbmd0aDsKICAgICAgICAgIHkuc2V0KEIsIHYgKiAwLjggKyB3ICogMC4yKTsKICAgICAgICB9IGVsc2UgUi5sZW5ndGggPiAwID8geS5zZXQoCiAgICAgICAgICBCLAogICAgICAgICAgUi5yZWR1Y2UoKHYsIHcpID0+IHYgKyBJLmdldCh3KSwgMCkgLyBSLmxlbmd0aAogICAgICAgICkgOiBfLmxlbmd0aCA+IDAgPyB5LnNldCgKICAgICAgICAgIEIsCiAgICAgICAgICBfLnJlZHVjZSgodiwgdykgPT4gdiArIE0uZ2V0KHcpLCAwKSAvIF8ubGVuZ3RoCiAgICAgICAgKSA6IHkuc2V0KEIsIEMpOwogICAgICB9KSwgUy5zZXQoCiAgICAgICAgbCwKICAgICAgICBSdChELCB5LCByLCBPKQogICAgICApOwogICAgfQogICAgZm9yIChsZXQgYyA9IGcubGVuZ3RoIC0gMjsgYyA+PSAwOyBjLS0pIHsKICAgICAgY29uc3QgaSA9IGdbYyArIDFdLCBsID0gZ1tjXSwgSSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIFMuZ2V0KGkpLmZvckVhY2goKEIsIEMpID0+IEkuc2V0KEIsIEMpKTsKICAgICAgY29uc3QgTSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGMgLSAxID49IDAgJiYgUy5nZXQoZ1tjIC0gMV0pLmZvckVhY2goKEIsIEMpID0+IE0uc2V0KEIsIEMpKTsKICAgICAgY29uc3QgRCA9IFMuZ2V0KGwpLCB5ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgRC5mb3JFYWNoKChCLCBDKSA9PiB7CiAgICAgICAgY29uc3QgUiA9IEFycmF5LmZyb20ocy5nZXQoQikgfHwgW10pLmZpbHRlcigodikgPT4gSS5oYXModikpLCBfID0gQXJyYXkuZnJvbShBLmdldChCKSB8fCBbXSkuZmlsdGVyKCh2KSA9PiBNLmhhcyh2KSk7CiAgICAgICAgaWYgKFIubGVuZ3RoID4gMCAmJiBfLmxlbmd0aCA+IDApIHsKICAgICAgICAgIGNvbnN0IHYgPSBSLnJlZHVjZSgoYiwgTCkgPT4gYiArIEkuZ2V0KEwpLCAwKSAvIFIubGVuZ3RoLCB3ID0gXy5yZWR1Y2UoKGIsIEwpID0+IGIgKyBNLmdldChMKSwgMCkgLyBfLmxlbmd0aDsKICAgICAgICAgIHkuc2V0KEIsIHYgKiAwLjggKyB3ICogMC4yKTsKICAgICAgICB9IGVsc2UgUi5sZW5ndGggPiAwID8geS5zZXQoCiAgICAgICAgICBCLAogICAgICAgICAgUi5yZWR1Y2UoKHYsIHcpID0+IHYgKyBJLmdldCh3KSwgMCkgLyBSLmxlbmd0aAogICAgICAgICkgOiBfLmxlbmd0aCA+IDAgPyB5LnNldCgKICAgICAgICAgIEIsCiAgICAgICAgICBfLnJlZHVjZSgodiwgdykgPT4gdiArIE0uZ2V0KHcpLCAwKSAvIF8ubGVuZ3RoCiAgICAgICAgKSA6IHkuc2V0KEIsIEMpOwogICAgICB9KSwgUy5zZXQoCiAgICAgICAgbCwKICAgICAgICBSdChELCB5LCByLCBPKQogICAgICApOwogICAgfQogIH0KICBjb25zdCBOID0gZy5tYXAoKHQpID0+IFMuZ2V0KHQpKSwgaiA9IE1hdGgubWF4KDAsIChtLmNoYW5uZWxTcGFjaW5nID8/IHopIC0geiksIFcgPSAodCkgPT4gewogICAgaWYgKEcuaGFzKHQpKSByZXR1cm4gajsKICAgIGNvbnN0IGMgPSBuKHQpOwogICAgcmV0dXJuIGEgPyBjLndpZHRoIDogYy5oZWlnaHQ7CiAgfSwgcSA9IGEgPyBodCA6IHl0ICsgbXQsIGN0ID0gKHQsIGMpID0+IHsKICAgIGNvbnN0IGkgPSBudCh0LCByLCBPKSwgbCA9IG50KGMsIHIsIE8pOwogICAgbGV0IEkgPSAwOwogICAgZm9yICg7IEkgPCBpLmxlbmd0aCAmJiBJIDwgbC5sZW5ndGggJiYgaVtJXSA9PT0gbFtJXTsgKQogICAgICBJKys7CiAgICBjb25zdCBNID0gaS5sZW5ndGggLSBJICsgKGwubGVuZ3RoIC0gSSk7CiAgICByZXR1cm4gKEcuaGFzKHQpIHx8IEcuaGFzKGMpID8geiAvIDIgOiB6KSArIE0gKiBxOwogIH0sIHR0ID0gKHQsIGMpID0+IHsKICAgIGNvbnN0IGkgPSBudCh0LCByLCBPKSwgbCA9IG50KGMsIHIsIE8pOwogICAgcmV0dXJuIGkubGVuZ3RoID4gMCAmJiBsLmxlbmd0aCA+IDAgJiYgaVswXSA9PT0gbFswXTsKICB9LCBUID0gTHQuYXNzaWduQnJhbmRlc0tvcGYoewogICAgbGF5ZXJzOiBOLAogICAgYWRqTGlzdDogcywKICAgIGluQWRqTGlzdDogQSwKICAgIGR1bW15SWRzOiBHLAogICAgZ2V0QnJlYWR0aDogVywKICAgIHNlY29uZGFyeUdhcDogeiwKICAgIGdldEdhcDogY3QsCiAgICBzYW1lR3JvdXA6IHR0CiAgfSksIGZ0ID0gKGYgPyBbLi4uZ10ucmV2ZXJzZSgpIDogZykuZmlsdGVyKAogICAgKHQpID0+IChTLmdldCh0KSB8fCBbXSkuc29tZSgoYykgPT4gIUcuaGFzKGMpKQogICksIEYgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBZID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgJCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChsZXQgdCA9IDA7IHQgPCBmdC5sZW5ndGg7IHQrKykgewogICAgY29uc3QgYyA9IGZ0W3RdOwogICAgZm9yIChjb25zdCBpIG9mIFMuZ2V0KGMpIHx8IFtdKQogICAgICBpZiAoIUcuaGFzKGkpKSB7CiAgICAgICAgJC5zZXQoaSwgdCk7CiAgICAgICAgZm9yIChjb25zdCBsIG9mIG50KGksIHIsIE8pKSB7CiAgICAgICAgICBjb25zdCBJID0gRi5nZXQobCk7CiAgICAgICAgICBJID8gKEkubWluUElkeCA9IE1hdGgubWluKEkubWluUElkeCwgdCksIEkubWF4UElkeCA9IE1hdGgubWF4KEkubWF4UElkeCwgdCkpIDogRi5zZXQobCwgeyBtaW5QSWR4OiB0LCBtYXhQSWR4OiB0IH0pLCBZLmhhcyhsKSB8fCBZLnNldChsLCBbXSksIFkuZ2V0KGwpLnB1c2goaSk7CiAgICAgICAgfQogICAgICB9CiAgfQogIGNvbnN0IFUgPSBmdC5tYXAoCiAgICAodCkgPT4gKFMuZ2V0KHQpIHx8IFtdKS5maWx0ZXIoKGMpID0+ICFHLmhhcyhjKSkKICApLCBKID0gdWUociksIHJ0ID0gQXJyYXkuZnJvbShGLmtleXMoKSkuc29ydCgKICAgICh0LCBjKSA9PiAoSi5nZXQoYykgfHwgMCkgLSAoSi5nZXQodCkgfHwgMCkKICApLCBkdCA9IGEgPyBodCA6IHl0ICsgbXQsIHd0ID0gYSA/IGh0IDogbXQsIGJ0ID0gYSA/IER0IDogMCwgZXQgPSAodCkgPT4gewogICAgbGV0IGMgPSAxIC8gMCwgaSA9IC0xIC8gMDsKICAgIGZvciAoY29uc3QgTSBvZiBoLmdldCh0KSB8fCBbXSkKICAgICAgaWYgKEYuaGFzKE0pKSB7CiAgICAgICAgY29uc3QgRCA9IGV0KE0pOwogICAgICAgIGMgPSBNYXRoLm1pbihjLCBELmxlZnQpLCBpID0gTWF0aC5tYXgoaSwgRC5yaWdodCk7CiAgICAgIH0gZWxzZSBpZiAoVC5oYXMoTSkpIHsKICAgICAgICBjb25zdCBEID0gVC5nZXQoTSk7CiAgICAgICAgYyA9IE1hdGgubWluKGMsIEQpLCBpID0gTWF0aC5tYXgoaSwgRCArIFcoTSkpOwogICAgICB9CiAgICBjb25zdCBsID0gYyAtIGR0LCBJID0gTWF0aC5tYXgoaSArIHd0LCBsICsgYnQpOwogICAgcmV0dXJuIHsgbGVmdDogbCwgcmlnaHQ6IEkgfTsKICB9LCBsdCA9ICh0LCBjKSA9PiB7CiAgICBjb25zdCBpID0gbnQodCwgciwgTyk7CiAgICBsZXQgbCA9IDA7CiAgICBmb3IgKDsgbCA8IGkubGVuZ3RoICYmIGwgPCBjLmxlbmd0aCAmJiBpW2xdID09PSBjW2xdOyApCiAgICAgIGwrKzsKICAgIHJldHVybiBsIDwgaS5sZW5ndGggPyBpW2xdIDogbnVsbDsKICB9LCBpdCA9ICh0LCBjKSA9PiB7CiAgICBjb25zdCBpID0gbHQodCwgYyk7CiAgICBpZiAoaSAmJiBGLmhhcyhpKSkKICAgICAgcmV0dXJuIGV0KGkpOwogICAgY29uc3QgbCA9IFQuZ2V0KHQpID8/IDA7CiAgICByZXR1cm4geyBsZWZ0OiBsLCByaWdodDogbCArIFcodCkgfTsKICB9LCBQdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChsZXQgdCA9IDA7IHQgPCAzOyB0KyspCiAgICBmb3IgKGNvbnN0IGMgb2YgcnQpIHsKICAgICAgY29uc3QgaSA9IEYuZ2V0KGMpLCBsID0gWS5nZXQoYyksIEkgPSBuZXcgU2V0KGwpLCBNID0gWy4uLm50KGMsIHIsIFB0KSwgY107CiAgICAgIGxldCBEID0gMCwgeSA9IGV0KGMpOwogICAgICBmb3IgKGxldCBDID0gaS5taW5QSWR4OyBDIDw9IGkubWF4UElkeDsgQysrKSB7CiAgICAgICAgY29uc3QgUiA9IFVbQ10sIF8gPSBSLmZpbmRJbmRleCgodikgPT4gSS5oYXModikpOwogICAgICAgIGlmICghKF8gPD0gMCkpCiAgICAgICAgICBmb3IgKGxldCB2ID0gMDsgdiA8IF87IHYrKykgewogICAgICAgICAgICBjb25zdCB3ID0gUlt2XSwgYiA9IGl0KHcsIE0pOwogICAgICAgICAgICBEID0gTWF0aC5tYXgoRCwgYi5yaWdodCArIHogLSB5LmxlZnQpOwogICAgICAgICAgfQogICAgICB9CiAgICAgIGlmIChEID4gMCkgewogICAgICAgIGZvciAoY29uc3QgQyBvZiBsKQogICAgICAgICAgVC5zZXQoQywgKFQuZ2V0KEMpID8/IDApICsgRCk7CiAgICAgICAgeSA9IGV0KGMpOwogICAgICB9CiAgICAgIGNvbnN0IEIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpOwogICAgICBmb3IgKGxldCBDID0gaS5taW5QSWR4OyBDIDw9IGkubWF4UElkeDsgQysrKSB7CiAgICAgICAgY29uc3QgUiA9IFVbQ107CiAgICAgICAgbGV0IF8gPSAtMTsKICAgICAgICBmb3IgKGxldCB3ID0gUi5sZW5ndGggLSAxOyB3ID49IDA7IHctLSkKICAgICAgICAgIGlmIChJLmhhcyhSW3ddKSkgewogICAgICAgICAgICBfID0gdzsKICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICB9CiAgICAgICAgaWYgKF8gPT09IC0xIHx8IF8gPT09IFIubGVuZ3RoIC0gMSkgY29udGludWU7CiAgICAgICAgbGV0IHYgPSB5LnJpZ2h0ICsgejsKICAgICAgICBmb3IgKGxldCB3ID0gXyArIDE7IHcgPCBSLmxlbmd0aDsgdysrKSB7CiAgICAgICAgICBjb25zdCBiID0gUlt3XSwgTCA9IGx0KGIsIE0pOwogICAgICAgICAgaWYgKEwgJiYgRi5oYXMoTCkpIHsKICAgICAgICAgICAgaWYgKCFCLmhhcyhMKSkgewogICAgICAgICAgICAgIEIuYWRkKEwpOwogICAgICAgICAgICAgIGNvbnN0IFEgPSBldChMKTsKICAgICAgICAgICAgICBpZiAoUS5sZWZ0IDwgdikgewogICAgICAgICAgICAgICAgY29uc3QgWiA9IHYgLSBRLmxlZnQ7CiAgICAgICAgICAgICAgICBmb3IgKGNvbnN0IEsgb2YgWS5nZXQoTCkgfHwgW10pCiAgICAgICAgICAgICAgICAgIFQuc2V0KEssIChULmdldChLKSA/PyAwKSArIFopOwogICAgICAgICAgICAgIH0KICAgICAgICAgICAgfQogICAgICAgICAgICBjb25zdCBWID0gZXQoTCk7CiAgICAgICAgICAgIHYgPSBNYXRoLm1heCh2LCBWLnJpZ2h0ICsgeik7CiAgICAgICAgICB9IGVsc2UgewogICAgICAgICAgICBjb25zdCBWID0gVC5nZXQoYikgPz8gMDsKICAgICAgICAgICAgViA8IHYgPyAoVC5zZXQoYiwgdiksIHYgKz0gVyhiKSArIHopIDogdiA9IFYgKyBXKGIpICsgejsKICAgICAgICAgIH0KICAgICAgICB9CiAgICAgIH0KICAgIH0KICBmb3IgKGNvbnN0IHQgb2YgcnQpIHsKICAgIGNvbnN0IGMgPSAoaC5nZXQodCkgfHwgW10pLmZpbHRlcigKICAgICAgKHcpID0+IEYuaGFzKHcpIHx8IFQuaGFzKHcpCiAgICApOwogICAgaWYgKGMubGVuZ3RoIDw9IDEpIGNvbnRpbnVlOwogICAgY29uc3QgaSA9ICh3KSA9PiB7CiAgICAgIGlmIChGLmhhcyh3KSkgcmV0dXJuIGV0KHcpOwogICAgICBjb25zdCBiID0gVC5nZXQodyk7CiAgICAgIHJldHVybiB7IGxlZnQ6IGIsIHJpZ2h0OiBiICsgVyh3KSB9OwogICAgfSwgbCA9ICh3KSA9PiB7CiAgICAgIGlmIChGLmhhcyh3KSkgcmV0dXJuIEYuZ2V0KHcpOwogICAgICBjb25zdCBiID0gJC5nZXQodyk7CiAgICAgIHJldHVybiB7IG1pblBJZHg6IGIsIG1heFBJZHg6IGIgfTsKICAgIH0sIEkgPSAodywgYikgPT4gewogICAgICBpZiAoIShNYXRoLmFicyhiKSA8IDFlLTYpKQogICAgICAgIGlmIChGLmhhcyh3KSkKICAgICAgICAgIGZvciAoY29uc3QgTCBvZiBZLmdldCh3KSB8fCBbXSkKICAgICAgICAgICAgVC5zZXQoTCwgKFQuZ2V0KEwpID8/IDApICsgYik7CiAgICAgICAgZWxzZQogICAgICAgICAgVC5zZXQodywgKFQuZ2V0KHcpID8/IDApICsgYik7CiAgICB9OwogICAgbGV0IE0gPSAxIC8gMCwgRCA9IC0xIC8gMDsKICAgIGZvciAoY29uc3QgdyBvZiBjKSB7CiAgICAgIGNvbnN0IGIgPSBpKHcpOwogICAgICBNID0gTWF0aC5taW4oTSwgYi5sZWZ0KSwgRCA9IE1hdGgubWF4KEQsIGIucmlnaHQpOwogICAgfQogICAgY29uc3QgeSA9ICh3KSA9PiB7CiAgICAgIGxldCBiID0gLTEgLyAwLCBMID0gMSAvIDA7CiAgICAgIGZvciAoY29uc3QgViBvZiB3KSB7CiAgICAgICAgY29uc3QgUSA9IGkoViksIFogPSBsKFYpOwogICAgICAgIGIgPSBNYXRoLm1heChiLCBNIC0gUS5sZWZ0KSwgTCA9IE1hdGgubWluKEwsIEQgLSBRLnJpZ2h0KTsKICAgICAgICBmb3IgKGNvbnN0IEsgb2YgYykgewogICAgICAgICAgaWYgKHcuaGFzKEspKSBjb250aW51ZTsKICAgICAgICAgIGNvbnN0IG90ID0gbChLKTsKICAgICAgICAgIGlmIChvdC5tYXhQSWR4IDwgWi5taW5QSWR4IHx8IG90Lm1pblBJZHggPiBaLm1heFBJZHgpIGNvbnRpbnVlOwogICAgICAgICAgY29uc3Qgc3QgPSBpKEspOwogICAgICAgICAgc3QucmlnaHQgPD0gUS5sZWZ0ICsgMWUtNiA/IGIgPSBNYXRoLm1heChiLCBzdC5yaWdodCArIHogLSBRLmxlZnQpIDogc3QubGVmdCA+PSBRLnJpZ2h0IC0gMWUtNiAmJiAoTCA9IE1hdGgubWluKEwsIHN0LmxlZnQgLSB6IC0gUS5yaWdodCkpOwogICAgICAgIH0KICAgICAgfQogICAgICByZXR1cm4geyBtaW5EZWx0YTogYiwgbWF4RGVsdGE6IEwgfTsKICAgIH0sIEIgPSBuZXcgU2V0KGMpLCBDID0gKHcpID0+IHsKICAgICAgdmFyIEwsIFY7CiAgICAgIGxldCBiID0gdzsKICAgICAgZm9yICg7IGI7ICkgewogICAgICAgIGlmIChCLmhhcyhiKSkgcmV0dXJuIGI7CiAgICAgICAgYiA9ICgoTCA9IHIubm9kZXNbYl0pID09IG51bGwgPyB2b2lkIDAgOiBMLnBhcmVudElkKSA/PyAoKFYgPSByLmNvbnRhaW5lcnNbYl0pID09IG51bGwgPyB2b2lkIDAgOiBWLnBhcmVudElkKSA/PyBudWxsOwogICAgICB9CiAgICAgIHJldHVybiBudWxsOwogICAgfSwgUiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IHcgb2YgYykgUi5zZXQodywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICBmb3IgKGNvbnN0IHcgb2YgZSkgewogICAgICBjb25zdCBiID0gQyh3LnNvdXJjZUlkKSwgTCA9IEMody50YXJnZXRJZCk7CiAgICAgIGIgJiYgTCAmJiBiICE9PSBMICYmIChSLmdldChiKS5hZGQoTCksIFIuZ2V0KEwpLmFkZChiKSk7CiAgICB9CiAgICBmb3IgKGxldCB3ID0gMDsgdyA8IDI7IHcrKykKICAgICAgZm9yIChjb25zdCBiIG9mIGMpIHsKICAgICAgICBjb25zdCBMID0gQXJyYXkuZnJvbShSLmdldChiKSB8fCBbXSk7CiAgICAgICAgaWYgKEwubGVuZ3RoID09PSAwKSBjb250aW51ZTsKICAgICAgICBjb25zdCBWID0gTC5yZWR1Y2UoKHN0LCB4dCkgPT4gewogICAgICAgICAgY29uc3QgU3QgPSBpKHh0KTsKICAgICAgICAgIHJldHVybiBzdCArIChTdC5sZWZ0ICsgU3QucmlnaHQpIC8gMjsKICAgICAgICB9LCAwKSAvIEwubGVuZ3RoLCBRID0gaShiKSwgWiA9IFYgLSAoUS5sZWZ0ICsgUS5yaWdodCkgLyAyLCB7IG1pbkRlbHRhOiBLLCBtYXhEZWx0YTogb3QgfSA9IHkoLyogQF9fUFVSRV9fICovIG5ldyBTZXQoW2JdKSk7CiAgICAgICAgSyA8PSBvdCAmJiBJKGIsIE1hdGgubWF4KEssIE1hdGgubWluKG90LCBaKSkpOwogICAgICB9CiAgICBjb25zdCBfID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgdiA9IFtdOwogICAgZm9yIChjb25zdCB3IG9mIGMpIHsKICAgICAgaWYgKF8uaGFzKHcpKSBjb250aW51ZTsKICAgICAgY29uc3QgYiA9IFtdLCBMID0gW3ddOwogICAgICBmb3IgKF8uYWRkKHcpOyBMLmxlbmd0aCA+IDA7ICkgewogICAgICAgIGNvbnN0IFYgPSBMLnNoaWZ0KCk7CiAgICAgICAgYi5wdXNoKFYpOwogICAgICAgIGZvciAoY29uc3QgUSBvZiBSLmdldChWKSB8fCBbXSkKICAgICAgICAgIF8uaGFzKFEpIHx8IChfLmFkZChRKSwgTC5wdXNoKFEpKTsKICAgICAgfQogICAgICB2LnB1c2goYik7CiAgICB9CiAgICBpZiAodi5sZW5ndGggPiAxKSB7CiAgICAgIGNvbnN0IHcgPSAoWikgPT4gWi5yZWR1Y2UoCiAgICAgICAgKEssIG90KSA9PiB7CiAgICAgICAgICB2YXIgc3Q7CiAgICAgICAgICByZXR1cm4gSyArIChGLmhhcyhvdCkgJiYgKChzdCA9IFkuZ2V0KG90KSkgPT0gbnVsbCA/IHZvaWQgMCA6IHN0Lmxlbmd0aCkgfHwgMSk7CiAgICAgICAgfSwKICAgICAgICAwCiAgICAgICk7CiAgICAgIHYuc29ydCgoWiwgSykgPT4gdyhLKSAtIHcoWikpOwogICAgICBjb25zdCBiID0gdlswXSwgTCA9IChaKSA9PiB7CiAgICAgICAgbGV0IEsgPSAxIC8gMCwgb3QgPSAtMSAvIDA7CiAgICAgICAgZm9yIChjb25zdCBzdCBvZiBaKSB7CiAgICAgICAgICBjb25zdCB4dCA9IGkoc3QpOwogICAgICAgICAgSyA9IE1hdGgubWluKEssIHh0LmxlZnQpLCBvdCA9IE1hdGgubWF4KG90LCB4dC5yaWdodCk7CiAgICAgICAgfQogICAgICAgIHJldHVybiAoSyArIG90KSAvIDI7CiAgICAgIH0sIFYgPSBMKGIpLCBRID0gdi5zbGljZSgxKS5zb3J0KAogICAgICAgIChaLCBLKSA9PiBNYXRoLmFicyhMKFopIC0gVikgLSBNYXRoLmFicyhMKEspIC0gVikKICAgICAgKTsKICAgICAgZm9yIChjb25zdCBaIG9mIFEpIHsKICAgICAgICBjb25zdCBLID0gViAtIEwoWiksIHsgbWluRGVsdGE6IG90LCBtYXhEZWx0YTogc3QgfSA9IHkobmV3IFNldChaKSk7CiAgICAgICAgaWYgKG90IDw9IHN0KSB7CiAgICAgICAgICBjb25zdCB4dCA9IE1hdGgubWF4KG90LCBNYXRoLm1pbihzdCwgSykpOwogICAgICAgICAgZm9yIChjb25zdCBTdCBvZiBaKQogICAgICAgICAgICBJKFN0LCB4dCk7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgfQogIGNvbnN0IHB0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IHQgb2YgVSkKICAgIGZvciAoY29uc3QgYyBvZiB0KSBwdC5zZXQoYywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgZm9yIChjb25zdCB0IG9mIGUpCiAgICBwdC5oYXModC5zb3VyY2VJZCkgJiYgcHQuaGFzKHQudGFyZ2V0SWQpICYmIChwdC5nZXQodC5zb3VyY2VJZCkuYWRkKHQudGFyZ2V0SWQpLCBwdC5nZXQodC50YXJnZXRJZCkuYWRkKHQuc291cmNlSWQpKTsKICBmb3IgKGxldCB0ID0gMDsgdCA8IDI7IHQrKykKICAgIGZvciAobGV0IGMgPSAwOyBjIDwgVS5sZW5ndGg7IGMrKykgewogICAgICBjb25zdCBpID0gVVtjXTsKICAgICAgZm9yIChsZXQgbCA9IDA7IGwgPCBpLmxlbmd0aDsgbCsrKSB7CiAgICAgICAgY29uc3QgSSA9IGlbbF07CiAgICAgICAgaWYgKG50KEksIHIsIE8pLmxlbmd0aCA+IDApIGNvbnRpbnVlOwogICAgICAgIGNvbnN0IE0gPSBBcnJheS5mcm9tKHB0LmdldChJKSB8fCBbXSk7CiAgICAgICAgaWYgKE0ubGVuZ3RoID09PSAwKSBjb250aW51ZTsKICAgICAgICBjb25zdCBEID0gVC5nZXQoSSksIHkgPSBXKEkpLCBCID0gTS5yZWR1Y2UoKF8sIHYpID0+IHsKICAgICAgICAgIGNvbnN0IHcgPSBULmdldCh2KTsKICAgICAgICAgIHJldHVybiBfICsgdyArIFcodikgLyAyOwogICAgICAgIH0sIDApIC8gTS5sZW5ndGg7CiAgICAgICAgbGV0IEMgPSAtMSAvIDAsIFIgPSAxIC8gMDsKICAgICAgICBpZiAobCA+IDApIHsKICAgICAgICAgIGNvbnN0IF8gPSBpdChpW2wgLSAxXSwgW10pOwogICAgICAgICAgQyA9IE1hdGgubWF4KEMsIF8ucmlnaHQgKyB6KTsKICAgICAgICB9CiAgICAgICAgaWYgKGwgPCBpLmxlbmd0aCAtIDEpIHsKICAgICAgICAgIGNvbnN0IF8gPSBpdChpW2wgKyAxXSwgW10pOwogICAgICAgICAgUiA9IE1hdGgubWluKFIsIF8ubGVmdCAtIHopOwogICAgICAgIH0KICAgICAgICBmb3IgKGNvbnN0IF8gb2YgcnQpIHsKICAgICAgICAgIGNvbnN0IHYgPSBGLmdldChfKTsKICAgICAgICAgIGlmIChjIDwgdi5taW5QSWR4IHx8IGMgPiB2Lm1heFBJZHgpIGNvbnRpbnVlOwogICAgICAgICAgY29uc3QgdyA9IGV0KF8pOwogICAgICAgICAgdy5yaWdodCA8PSBEICsgMWUtNiA/IEMgPSBNYXRoLm1heChDLCB3LnJpZ2h0ICsgeikgOiB3LmxlZnQgPj0gRCArIHkgLSAxZS02ICYmIChSID0gTWF0aC5taW4oUiwgdy5sZWZ0IC0geikpOwogICAgICAgIH0KICAgICAgICBpZiAoQyA8PSBSIC0geSkgewogICAgICAgICAgY29uc3QgXyA9IEIgLSB5IC8gMjsKICAgICAgICAgIFQuc2V0KEksIE1hdGgubWF4KEMsIE1hdGgubWluKFIgLSB5LCBfKSkpOwogICAgICAgIH0KICAgICAgfQogICAgfQogIGNvbnN0IEJ0ID0geiAqIDIsIGd0ID0gW107CiAgZm9yIChjb25zdCB0IG9mIFUpCiAgICBmb3IgKGNvbnN0IGMgb2YgdCkgewogICAgICBjb25zdCBpID0gVC5nZXQoYyk7CiAgICAgIGd0LnB1c2goeyBsZWZ0OiBpLCByaWdodDogaSArIFcoYykgfSk7CiAgICB9CiAgZm9yIChjb25zdCB0IG9mIHJ0KQogICAgZ3QucHVzaChldCh0KSk7CiAgaWYgKGd0Lmxlbmd0aCA+IDApIHsKICAgIGd0LnNvcnQoKGMsIGkpID0+IGMubGVmdCAtIGkubGVmdCk7CiAgICBjb25zdCB0ID0gW3sgLi4uZ3RbMF0gfV07CiAgICBmb3IgKGxldCBjID0gMTsgYyA8IGd0Lmxlbmd0aDsgYysrKSB7CiAgICAgIGNvbnN0IGkgPSBndFtjXSwgbCA9IHRbdC5sZW5ndGggLSAxXTsKICAgICAgaS5sZWZ0IDw9IGwucmlnaHQgKyBCdCA/IGwucmlnaHQgPSBNYXRoLm1heChsLnJpZ2h0LCBpLnJpZ2h0KSA6IHQucHVzaCh7IC4uLmkgfSk7CiAgICB9CiAgICBpZiAodC5sZW5ndGggPiAxKSB7CiAgICAgIGNvbnN0IGMgPSBbMF07CiAgICAgIGxldCBpID0gMDsKICAgICAgZm9yIChsZXQgbCA9IDE7IGwgPCB0Lmxlbmd0aDsgbCsrKQogICAgICAgIGkgKz0gdFtsXS5sZWZ0IC0gdFtsIC0gMV0ucmlnaHQgLSBCdCwgYy5wdXNoKGkpOwogICAgICBmb3IgKGNvbnN0IGwgb2YgVSkKICAgICAgICBmb3IgKGNvbnN0IEkgb2YgbCkgewogICAgICAgICAgY29uc3QgTSA9IFQuZ2V0KEkpOwogICAgICAgICAgbGV0IEQgPSB0Lmxlbmd0aCAtIDE7CiAgICAgICAgICBmb3IgKGxldCB5ID0gMDsgeSA8IHQubGVuZ3RoOyB5KyspCiAgICAgICAgICAgIGlmIChNID49IHRbeV0ubGVmdCAtIDFlLTYgJiYgTSA8PSB0W3ldLnJpZ2h0ICsgMWUtNikgewogICAgICAgICAgICAgIEQgPSB5OwogICAgICAgICAgICAgIGJyZWFrOwogICAgICAgICAgICB9CiAgICAgICAgICBjW0RdID4gMCAmJiBULnNldChJLCBNIC0gY1tEXSk7CiAgICAgICAgfQogICAgfQogIH0KICBjb25zdCBDdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIEl0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBsZXQgQXQgPSAwLCBPdCA9IDA7CiAgY29uc3QgVHQgPSAodCwgYykgPT4gewogICAgY29uc3QgaSA9IFtdLCBsID0gYyA/IGEgPyB5dCArIG10IDogaHQgOiBhID8gbXQgOiBodDsKICAgIGZvciAoY29uc3QgSSBvZiBVW3RdKSB7CiAgICAgIGNvbnN0IE0gPSBudChJLCByLCBPKTsKICAgICAgbGV0IEQgPSAwLCB5ID0gbnVsbDsKICAgICAgZm9yIChjb25zdCBCIG9mIE0pIHsKICAgICAgICBjb25zdCBDID0gRi5nZXQoQik7CiAgICAgICAgKGMgPyAoQyA9PSBudWxsID8gdm9pZCAwIDogQy5taW5QSWR4KSA9PT0gdCA6IChDID09IG51bGwgPyB2b2lkIDAgOiBDLm1heFBJZHgpID09PSB0KSAmJiAoRCsrLCB5IHx8ICh5ID0gQikpOwogICAgICB9CiAgICAgIGlmICh5KSB7CiAgICAgICAgY29uc3QgQiA9IGV0KHkpOwogICAgICAgIGkucHVzaCh7IGxlZnQ6IEIubGVmdCwgcmlnaHQ6IEIucmlnaHQsIGV4dHJhOiBEICogbCB9KTsKICAgICAgfSBlbHNlIHsKICAgICAgICBjb25zdCBCID0gVC5nZXQoSSkgPz8gMDsKICAgICAgICBpLnB1c2goeyBsZWZ0OiBCLCByaWdodDogQiArIFcoSSksIGV4dHJhOiAwIH0pOwogICAgICB9CiAgICB9CiAgICByZXR1cm4gaTsKICB9OwogIGxldCBfdCA9IFtdOwogIGNvbnN0IFZ0ID0gMjQ7CiAgZm9yIChsZXQgdCA9IDA7IHQgPCBmdC5sZW5ndGg7IHQrKykgewogICAgY29uc3QgYyA9IFVbdF0sIGkgPSBUdCh0LCAhMCk7CiAgICBpZiAodCA+IDApIHsKICAgICAgbGV0IE0gPSBzZTsKICAgICAgZm9yIChjb25zdCBEIG9mIF90KQogICAgICAgIGZvciAoY29uc3QgeSBvZiBpKQogICAgICAgICAgRC5sZWZ0IDwgeS5yaWdodCArIHogJiYgRC5yaWdodCArIHogPiB5LmxlZnQgJiYgKE0gPSBNYXRoLm1heCgKICAgICAgICAgICAgTSwKICAgICAgICAgICAgRC5leHRyYSArIHkuZXh0cmEgKyBWdAogICAgICAgICAgKSk7CiAgICAgIEF0ID0gT3QgKyBNOwogICAgfQogICAgbGV0IGwgPSAhMTsKICAgIGZvciAoY29uc3QgTSBvZiBjKQogICAgICBmb3IgKGNvbnN0IEQgb2YgbnQoTSwgciwgTykpIHsKICAgICAgICBjb25zdCB5ID0gRi5nZXQoRCk7CiAgICAgICAgIWEgJiYgKHkgPT0gbnVsbCA/IHZvaWQgMCA6IHkubWluUElkeCkgPT09IHQgJiYgKHkgPT0gbnVsbCA/IHZvaWQgMCA6IHkubWF4UElkeCkgPT09IHQgJiYgKGwgPSAhMCk7CiAgICAgIH0KICAgIGxldCBJID0gbCA/IE1hdGgubWF4KDAsIER0IC0gaHQgKiAyKSA6IDA7CiAgICBmb3IgKGNvbnN0IE0gb2YgYykgewogICAgICBjb25zdCBEID0gbihNKSwgeSA9IGEgPyBELmhlaWdodCA6IEQud2lkdGgsIEIgPSBULmdldChNKSA/PyAwLCBDID0gewogICAgICAgIGlkOiBNLAogICAgICAgIGxvY2FsWDogYSA/IEIgOiBBdCwKICAgICAgICBsb2NhbFk6IGEgPyBBdCA6IEIsCiAgICAgICAgd2lkdGg6IEQud2lkdGgsCiAgICAgICAgaGVpZ2h0OiBELmhlaWdodAogICAgICB9OwogICAgICByLmNvbnRhaW5lcnNbTV0gPyBJdC5zZXQoTSwgQykgOiBDdC5zZXQoTSwgQyksIEkgPSBNYXRoLm1heChJLCB5KTsKICAgIH0KICAgIE90ID0gQXQgKyBJLCBfdCA9IFR0KHQsICExKTsKICB9CiAgZm9yIChjb25zdCB0IG9mIHJ0KSB7CiAgICBjb25zdCBjID0gaC5nZXQodCkgfHwgW107CiAgICBpZiAoYy5sZW5ndGggPT09IDApIGNvbnRpbnVlOwogICAgbGV0IGkgPSAxIC8gMCwgbCA9IDEgLyAwLCBJID0gLTEgLyAwLCBNID0gLTEgLyAwOwogICAgZm9yIChjb25zdCBEIG9mIGMpIHsKICAgICAgY29uc3QgeSA9IEN0LmdldChEKSB8fCBJdC5nZXQoRCk7CiAgICAgIHkgJiYgKGkgPSBNYXRoLm1pbihpLCB5LmxvY2FsWCksIGwgPSBNYXRoLm1pbihsLCB5LmxvY2FsWSksIEkgPSBNYXRoLm1heChJLCB5LmxvY2FsWCArIHkud2lkdGgpLCBNID0gTWF0aC5tYXgoTSwgeS5sb2NhbFkgKyB5LmhlaWdodCkpOwogICAgfQogICAgTnVtYmVyLmlzRmluaXRlKGkpICYmIEl0LnNldCh0LCB7CiAgICAgIGlkOiB0LAogICAgICBsb2NhbFg6IGkgLSBodCwKICAgICAgbG9jYWxZOiBsIC0geXQgLSBtdCwKICAgICAgd2lkdGg6IE1hdGgubWF4KEkgLSBpICsgaHQgKiAyLCBEdCksCiAgICAgIGhlaWdodDogTSAtIGwgKyB5dCArIG10ICogMgogICAgfSk7CiAgfQogIGNvbnN0IE10ID0gWy4uLkN0LnZhbHVlcygpLCAuLi5JdC52YWx1ZXMoKV0sIHp0ID0gTWF0aC5taW4oLi4uTXQubWFwKCh0KSA9PiB0LmxvY2FsWCksIDApLCBKdCA9IE1hdGgubWluKC4uLk10Lm1hcCgodCkgPT4gdC5sb2NhbFkpLCAwKTsKICBmb3IgKGNvbnN0IHQgb2YgTXQpCiAgICB0LmxvY2FsWCAtPSB6dCwgdC5sb2NhbFkgLT0gSnQ7CiAgY29uc3QgUXQgPSBNYXRoLm1heCguLi5NdC5tYXAoKHQpID0+IHQubG9jYWxYICsgdC53aWR0aCksIDApLCBadCA9IE1hdGgubWF4KC4uLk10Lm1hcCgodCkgPT4gdC5sb2NhbFkgKyB0LmhlaWdodCksIDApOwogIHJldHVybiB7CiAgICB3aWR0aDogUXQsCiAgICBoZWlnaHQ6IFp0LAogICAgbm9kZUJveGVzOiBBcnJheS5mcm9tKEN0LnZhbHVlcygpKSwKICAgIGNvbnRhaW5lckJveGVzOiBBcnJheS5mcm9tKEl0LnZhbHVlcygpKQogIH07Cn0KZnVuY3Rpb24gUnQoaywgZSwgciwgaCkgewogIGNvbnN0IG4gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgcCA9IChmKSA9PiB7CiAgICB2YXIgZDsKICAgIGlmIChtLmhhcyhmKSkgcmV0dXJuOwogICAgbS5hZGQoZik7CiAgICBjb25zdCBvID0gKChkID0gci5jb250YWluZXJzW2ZdKSA9PSBudWxsID8gdm9pZCAwIDogZC5wYXJlbnRJZCkgPz8gbnVsbDsKICAgIG4uaGFzKG8pIHx8IG4uc2V0KG8sIFtdKSwgbi5nZXQobykucHVzaCh7IGtleTogZiwgc2NvcmU6IDAgfSk7CiAgfTsKICBmb3IgKGNvbnN0IGYgb2YgaykgewogICAgY29uc3QgbyA9IG50KGYsIHIsIGgpOwogICAgZm9yIChjb25zdCB1IG9mIG8pIHAodSk7CiAgICBjb25zdCBkID0gby5sZW5ndGggPiAwID8gb1tvLmxlbmd0aCAtIDFdIDogbnVsbDsKICAgIG4uaGFzKGQpIHx8IG4uc2V0KGQsIFtdKSwgbi5nZXQoZCkucHVzaCh7CiAgICAgIGtleTogZiwKICAgICAgbGVhZklkOiBmLAogICAgICBzY29yZTogZS5nZXQoZikgPz8gMAogICAgfSk7CiAgfQogIGNvbnN0IGEgPSAoZikgPT4gewogICAgY29uc3QgZCA9IChuLmdldChmKSB8fCBbXSkubWFwKChQKSA9PiBQLmxlYWZJZCA/IHsgaWRzOiBbUC5sZWFmSWRdLCBhdmdTY29yZTogUC5zY29yZSB9IDogYShQLmtleSkpOwogICAgZC5zb3J0KChQLCBIKSA9PiBQLmF2Z1Njb3JlIC0gSC5hdmdTY29yZSk7CiAgICBjb25zdCB1ID0gZC5mbGF0TWFwKChQKSA9PiBQLmlkcyksIHggPSBkLmxlbmd0aCA+IDAgPyBkLnJlZHVjZSgoUCwgSCkgPT4gUCArIEguYXZnU2NvcmUsIDApIC8gZC5sZW5ndGggOiAwOwogICAgcmV0dXJuIHsgaWRzOiB1LCBhdmdTY29yZTogeCB9OwogIH07CiAgcmV0dXJuIGEobnVsbCkuaWRzOwp9CmZ1bmN0aW9uIGRlKGssIGUsIHIpIHsKICBjb25zdCBoID0gbmV3IFNldChrKSwgbiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChjb25zdCBvIG9mIGspIG4uc2V0KG8sIFtdKTsKICBmb3IgKGNvbnN0IG8gb2YgZSkKICAgICFoLmhhcyhvLnNvdXJjZUlkKSB8fCAhaC5oYXMoby50YXJnZXRJZCkgfHwgKG4uZ2V0KG8uc291cmNlSWQpLnB1c2goby50YXJnZXRJZCksIG4uZ2V0KG8udGFyZ2V0SWQpLnB1c2goby5zb3VyY2VJZCkpOwogIGNvbnN0IG0gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBwID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IG8gb2YgaykgewogICAgY29uc3QgZCA9IG50KG8sIHIsIG0pOwogICAgaWYgKGQubGVuZ3RoID4gMCkgewogICAgICBjb25zdCB1ID0gZFswXTsKICAgICAgcC5oYXModSkgfHwgcC5zZXQodSwgW10pLCBwLmdldCh1KS5wdXNoKG8pOwogICAgfQogIH0KICBmb3IgKGNvbnN0IG8gb2YgcC52YWx1ZXMoKSkKICAgIGZvciAobGV0IGQgPSAxOyBkIDwgby5sZW5ndGg7IGQrKykKICAgICAgbi5nZXQob1swXSkucHVzaChvW2RdKSwgbi5nZXQob1tkXSkucHVzaChvWzBdKTsKICBjb25zdCBhID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgZiA9IFtdOwogIGZvciAoY29uc3QgbyBvZiBrKSB7CiAgICBpZiAoYS5oYXMobykpIGNvbnRpbnVlOwogICAgY29uc3QgZCA9IFtdLCB1ID0gW29dOwogICAgZm9yIChhLmFkZChvKTsgdS5sZW5ndGggPiAwOyApIHsKICAgICAgY29uc3QgeCA9IHUuc2hpZnQoKTsKICAgICAgZC5wdXNoKHgpOwogICAgICBmb3IgKGNvbnN0IFAgb2Ygbi5nZXQoeCkgfHwgW10pCiAgICAgICAgYS5oYXMoUCkgfHwgKGEuYWRkKFApLCB1LnB1c2goUCkpOwogICAgfQogICAgZi5wdXNoKGQpOwogIH0KICByZXR1cm4gZjsKfQpmdW5jdGlvbiBxdChrLCBlLCByLCBoKSB7CiAgdmFyIG0sIHA7CiAgbGV0IG4gPSBrOwogIGZvciAoOyBuOyApIHsKICAgIGlmIChlLmhhcyhuKSkgcmV0dXJuIG47CiAgICBuID0gKChtID0gaC5ub2Rlc1tuXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG0ucGFyZW50SWQpID8/ICgocCA9IGguY29udGFpbmVyc1tuXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHAucGFyZW50SWQpID8/IG51bGw7CiAgfQogIGlmIChoLmNvbnRhaW5lcnNba10pIHsKICAgIGNvbnN0IGEgPSBbLi4uci5nZXQoaykgfHwgW11dOwogICAgZm9yICg7IGEubGVuZ3RoID4gMDsgKSB7CiAgICAgIGNvbnN0IGYgPSBhLnNoaWZ0KCk7CiAgICAgIGlmIChlLmhhcyhmKSkgcmV0dXJuIGY7CiAgICAgIGNvbnN0IG8gPSByLmdldChmKTsKICAgICAgbyAmJiBhLnB1c2goLi4ubyk7CiAgICB9CiAgfQogIHJldHVybiBudWxsOwp9CmZ1bmN0aW9uIFV0KGssIGUpIHsKICB2YXIgaCwgbiwgbSwgcDsKICBsZXQgciA9ICgoaCA9IGUubm9kZXNba10pID09IG51bGwgPyB2b2lkIDAgOiBoLnBhcmVudElkKSA/PyAoKG4gPSBlLmNvbnRhaW5lcnNba10pID09IG51bGwgPyB2b2lkIDAgOiBuLnBhcmVudElkKSA/PyBudWxsOwogIGZvciAoOyByOyApIHsKICAgIGlmICgobSA9IGUuY29udGFpbmVyc1tyXSkgIT0gbnVsbCAmJiBtLmNvbGxhcHNlZCkgcmV0dXJuICEwOwogICAgciA9ICgocCA9IGUuY29udGFpbmVyc1tyXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHAucGFyZW50SWQpID8/IG51bGw7CiAgfQogIHJldHVybiAhMTsKfQpmdW5jdGlvbiBnZShrKSB7CiAgY29uc3QgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHIgPSAoaCwgbikgPT4gewogICAgZS5oYXMoaCkgfHwgZS5zZXQoaCwgW10pLCBlLmdldChoKS5wdXNoKG4pOwogIH07CiAgZm9yIChjb25zdCBbaCwgbl0gb2YgT2JqZWN0LmVudHJpZXMoay5ub2RlcykpIHIobi5wYXJlbnRJZCA/PyBudWxsLCBoKTsKICBmb3IgKGNvbnN0IFtoLCBuXSBvZiBPYmplY3QuZW50cmllcyhrLmNvbnRhaW5lcnMpKSByKG4ucGFyZW50SWQgPz8gbnVsbCwgaCk7CiAgcmV0dXJuIGU7Cn0KZnVuY3Rpb24gdWUoaykgewogIGNvbnN0IGUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCByID0gKGgpID0+IHsKICAgIHZhciBwOwogICAgaWYgKGUuaGFzKGgpKSByZXR1cm4gZS5nZXQoaCk7CiAgICBjb25zdCBuID0gKHAgPSBrLmNvbnRhaW5lcnNbaF0pID09IG51bGwgPyB2b2lkIDAgOiBwLnBhcmVudElkOwogICAgaWYgKCFuIHx8ICFrLmNvbnRhaW5lcnNbbl0pCiAgICAgIHJldHVybiBlLnNldChoLCAwKSwgMDsKICAgIGNvbnN0IG0gPSAxICsgcihuKTsKICAgIHJldHVybiBlLnNldChoLCBtKSwgbTsKICB9OwogIGZvciAoY29uc3QgaCBvZiBPYmplY3Qua2V5cyhrLmNvbnRhaW5lcnMpKQogICAgcihoKTsKICByZXR1cm4gZTsKfQpmdW5jdGlvbiBudChrLCBlLCByKSB7CiAgdmFyIG0sIHAsIGE7CiAgY29uc3QgaCA9IFtdOwogIGxldCBuID0gci5oYXMoaykgPyByLmdldChrKSA6ICgobSA9IGUubm9kZXNba10pID09IG51bGwgPyB2b2lkIDAgOiBtLnBhcmVudElkKSA/PyAoKHAgPSBlLmNvbnRhaW5lcnNba10pID09IG51bGwgPyB2b2lkIDAgOiBwLnBhcmVudElkKSA/PyBudWxsOwogIGZvciAoOyBuOyApCiAgICBoLnB1c2gobiksIG4gPSAoKGEgPSBlLmNvbnRhaW5lcnNbbl0pID09IG51bGwgPyB2b2lkIDAgOiBhLnBhcmVudElkKSA/PyBudWxsOwogIHJldHVybiBoLnJldmVyc2UoKTsKfQpmdW5jdGlvbiBtZShrLCBlLCByLCBoKSB7CiAgY29uc3QgbiA9IG50KGssIHIsIGgpLCBtID0gbnQoZSwgciwgaCksIHAgPSBbXTsKICBmb3IgKGxldCBhID0gMDsgYSA8IE1hdGgubWluKG4ubGVuZ3RoLCBtLmxlbmd0aCkgJiYgblthXSA9PT0gbVthXTsgYSsrKQogICAgcC5wdXNoKG5bYV0pOwogIHJldHVybiBwOwp9CmZ1bmN0aW9uIEt0KGssIGUsIHIpIHsKICB2YXIgbSwgcDsKICBsZXQgaCA9IGssIG4gPSBudWxsOwogIGZvciAoOyBoOyApCiAgICByLmhhcyhoKSAmJiAobiA9IGgpLCBoID0gKChtID0gZS5ub2Rlc1toXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG0ucGFyZW50SWQpID8/ICgocCA9IGUuY29udGFpbmVyc1toXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHAucGFyZW50SWQpID8/IHZvaWQgMDsKICByZXR1cm4gbiA/PyBrOwp9CmNsYXNzIHBlIHsKICBhc3luYyBleGVjdXRlKGUsIHIsIGgpIHsKICAgIGNvbnN0IG4gPSBPYmplY3QudmFsdWVzKGUuY29udGFpbmVycyksIG0gPSBuZXcgU2V0KAogICAgICBuLmZpbHRlcigoZCkgPT4gISFkLmNvbGxhcHNlZCkubWFwKChkKSA9PiBkLmlkKQogICAgKSwgcCA9IHt9OwogICAgZm9yIChjb25zdCBbZCwgdV0gb2YgT2JqZWN0LmVudHJpZXMoZS5lZGdlcykpIHsKICAgICAgY29uc3QgeCA9IEt0KHUuc291cmNlSWQsIGUsIG0pLCBQID0gS3QodS50YXJnZXRJZCwgZSwgbSk7CiAgICAgIHggIT09IFAgJiYgKHBbZF0gPSB7CiAgICAgICAgLi4udSwKICAgICAgICBzb3VyY2VJZDogeCwKICAgICAgICB0YXJnZXRJZDogUAogICAgICB9KTsKICAgIH0KICAgIGNvbnN0IGEgPSB7CiAgICAgIC4uLmUsCiAgICAgIGVkZ2VzOiBwCiAgICB9LCBmID0gT2JqZWN0LmtleXMoZS5jb250YWluZXJzKS5sZW5ndGg7CiAgICByZXR1cm4gKGggIT0gbnVsbCAmJiBoLm1vZGUgJiYgaC5tb2RlICE9PSAiYXV0byIgPyBoLm1vZGUgOiBmID4gMCA/ICJjb25jdXJyZW50IiA6ICJmbG93IikgPT09ICJjb25jdXJyZW50IiA/IEV0LmV4ZWN1dGUoCiAgICAgIGEsCiAgICAgIG5ldyBuZSgoaCA9PSBudWxsID8gdm9pZCAwIDogaC5hc3BlY3RSYXRpbykgPz8gMS41NSksCiAgICAgIHIKICAgICkgOiBsZS5leGVjdXRlKGEsIHIsIGgpOwogIH0KfQpjb25zdCB4ZSA9IG5ldyBwZSgpOwpzZWxmLm9ubWVzc2FnZSA9IGFzeW5jIChrKSA9PiB7CiAgY29uc3QgeyBpZDogZSwgZ3JhcGg6IHIsIG1lYXN1cmVtZW50czogaCwgb3B0aW9uczogbiB9ID0gay5kYXRhOwogIHRyeSB7CiAgICBjb25zdCBtID0gbmV3IE1hcChoKSwgcCA9IGF3YWl0IHhlLmV4ZWN1dGUociwgbSwgbik7CiAgICBzZWxmLnBvc3RNZXNzYWdlKHsgaWQ6IGUsIHN1Y2Nlc3M6ICEwLCBsYXlvdXQ6IHAgfSk7CiAgfSBjYXRjaCAobSkgewogICAgc2VsZi5wb3N0TWVzc2FnZSh7IGlkOiBlLCBzdWNjZXNzOiAhMSwgZXJyb3I6IG0ubWVzc2FnZSB9KTsKICB9Cn07Cg==", GI = (t) => Uint8Array.from(atob(t), (g) => g.charCodeAt(0)), Vt = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", GI(vt)], { type: "text/javascript;charset=utf-8" });
function pI(t) {
  let g;
  try {
    if (g = Vt && (self.URL || self.webkitURL).createObjectURL(Vt), !g) throw "";
    const e = new Worker(g, {
      type: "module",
      name: t == null ? void 0 : t.name
    });
    return e.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(g);
    }), e;
  } catch {
    return new Worker(
      "data:text/javascript;base64," + vt,
      {
        type: "module",
        name: t == null ? void 0 : t.name
      }
    );
  }
}
class ZI {
  constructor() {
    Ct(this, "worker", null);
    Ct(this, "pendingRequests", /* @__PURE__ */ new Map());
    Ct(this, "fallbackEngine", new wI());
    if (typeof Worker < "u")
      try {
        this.worker = new pI(), this.worker.onmessage = (g) => {
          const { id: e, success: A, layout: o, error: B } = g.data, a = this.pendingRequests.get(e);
          a && (this.pendingRequests.delete(e), A ? a.resolve(o) : a.reject(new Error(B)));
        }, this.worker.onerror = (g) => {
          console.warn("[SysFlow Worker] Error in worker, falling back to sync engine:", g);
        };
      } catch (g) {
        console.warn("[SysFlow Worker] Failed to instantiate worker. Falling back to sync engine:", g), this.worker = null;
      }
  }
  execute(g, e, A) {
    return this.worker ? new Promise((o, B) => {
      const a = `req_${Date.now()}_${Math.random()}`;
      this.pendingRequests.set(a, { resolve: o, reject: B });
      const n = Array.from(e.entries());
      this.worker.postMessage({
        id: a,
        graph: g,
        measurements: n,
        options: A
      });
    }) : this.fallbackEngine.execute(g, e, A);
  }
  dispose() {
    this.worker && (this.worker.terminate(), this.worker = null), this.pendingRequests.clear();
  }
}
class LI {
  canDrag() {
    return !0;
  }
  onDragMove(g) {
    return g.cursorWorld;
  }
  isDescendantContainer(g, e, A) {
    var a, n;
    let o = (a = A.containers[g]) == null ? void 0 : a.parentId;
    const B = /* @__PURE__ */ new Set();
    for (; o; ) {
      if (o === e || B.has(o)) return !0;
      B.add(o), o = (n = A.containers[o]) == null ? void 0 : n.parentId;
    }
    return !1;
  }
  onDragEnd(g) {
    const { draggedEntity: e, hoveredEntity: A, graph: o } = g;
    return A && (A.id === e.id || this.isDescendantContainer(A.id, e.id, o)) ? null : A && o.containers[A.id] ? e.parentId === A.id ? null : {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: e.id,
        newParentId: A.id
      }
    } : !A && e.parentId !== null && e.parentId !== void 0 ? {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: e.id,
        newParentId: null
      }
    } : null;
  }
}
class OI {
  constructor() {
    Ct(this, "dragOffThreshold", 60);
  }
  canDrag() {
    return !0;
  }
  onDragMove(g) {
    return g.cursorWorld;
  }
  onDragEnd(g) {
    const {
      draggedEntity: e,
      selectedEntities: A,
      hoveredEdge: o,
      hoveredEntity: B,
      cursorWorld: a,
      startWorldPos: n,
      graph: C
    } = g, d = A && A.length > 1 ? A : [e], h = d.length > 1, f = Math.hypot(
      a.x - n.x,
      a.y - n.y
    ), H = (N) => {
      const v = C.nodes[N.id] || N;
      if (!v.ports || v.ports.length === 0) return "";
      const s = Object.values(C.edges).find((c) => c.targetId === N.id);
      if (s) {
        const c = v.ports.find((m) => m.id === s.targetPortId);
        if (c) return c.id;
      }
      const I = new Set(
        Object.values(C.edges).filter((c) => c.sourceId === N.id).map((c) => c.sourcePortId)
      ), K = v.ports.find((c) => !I.has(c.id));
      return K ? K.id : v.ports[0].id;
    }, Z = !h && !!C.nodes[e.id] && f > 4;
    if (Z && o && o.sourceId !== e.id && o.targetId !== e.id)
      return {
        type: "EDGE_REWIRE",
        payload: {
          edgeId: o.id,
          newSourceId: o.sourceId,
          newTargetId: e.id,
          newTargetPortId: H(e)
        }
      };
    if (Z && B && B.id !== e.id && C.nodes[B.id]) {
      const N = Object.values(C.edges).find(
        (v) => v.targetId === B.id && v.sourceId !== e.id
      );
      if (N)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: N.id,
            newSourceId: N.sourceId,
            newTargetId: e.id,
            newTargetPortId: H(e)
          }
        };
    }
    if (B && C.containers[B.id]) {
      const N = d.filter((v) => v.id !== B.id && v.parentId !== B.id).map((v) => v.id);
      return N.length === 0 ? null : h ? {
        type: "ENTITIES_REPARENT",
        payload: {
          entityIds: N,
          newParentId: B.id
        }
      } : {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: N[0],
          newParentId: B.id
        }
      };
    }
    if (!B && !o) {
      if (h) {
        if (f >= this.dragOffThreshold) {
          const s = d.filter((I) => I.parentId !== null && I.parentId !== void 0).map((I) => I.id);
          if (s.length > 0)
            return {
              type: "ENTITIES_REPARENT",
              payload: {
                entityIds: s,
                newParentId: null
              }
            };
        }
        return null;
      }
      const N = Object.values(C.edges).filter(
        (s) => s.targetId === e.id
      ), v = Object.values(C.edges).filter(
        (s) => s.sourceId === e.id
      );
      return C.nodes[e.id] && N.length === 1 && v.length === 1 && N[0].sourceId !== v[0].targetId ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: e.id,
          incomingEdgeId: N[0].id,
          outgoingEdgeId: v[0].id
        }
      } : f >= this.dragOffThreshold && e.parentId !== null && e.parentId !== void 0 ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: e.id,
          newParentId: null
        }
      } : null;
    }
    return null;
  }
}
function kI(t, g = { min: 0.15, max: 3 }) {
  const [e, A] = xg({
    x: 80,
    y: 80,
    zoom: 1
  }), o = Gg(e), B = Gg(!1), a = Gg({ x: 0, y: 0 }), n = g.min, C = g.max, d = ig(
    (w) => {
      const S = typeof w == "function" ? w(o.current) : w;
      o.current = S, A(S);
    },
    []
  ), h = ig(
    (w, S) => {
      w === 0 && S === 0 || d((P) => ({
        ...P,
        x: P.x + w,
        y: P.y + S
      }));
    },
    [d]
  ), f = ig(
    (w, S) => {
      if (!t.current) return { x: w, y: S };
      const P = t.current.getBoundingClientRect(), r = o.current;
      return {
        x: (w - P.left - r.x) / r.zoom,
        y: (S - P.top - r.y) / r.zoom
      };
    },
    [t]
  ), H = ig(
    (w) => {
      if (!t.current) return;
      const S = [
        ...Object.values(w.nodes),
        ...Object.values(w.containers)
      ];
      if (S.length === 0) {
        d({ x: 80, y: 80, zoom: 1 });
        return;
      }
      let P = 1 / 0, r = 1 / 0, b = -1 / 0, u = -1 / 0;
      for (const tg of S)
        P = Math.min(P, tg.x), r = Math.min(r, tg.y), b = Math.max(b, tg.x + tg.width), u = Math.max(u, tg.y + tg.height);
      const G = t.current.getBoundingClientRect(), x = 80, Y = Math.max(b - P, 100), Q = Math.max(u - r, 100), W = (G.width - x * 2) / Y, p = (G.height - x * 2) / Q, T = Math.min(
        Math.max(Math.min(W, p), n),
        Math.min(C, 1.25)
      ), J = (G.width - Y * T) / 2 - P * T, j = (G.height - Q * T) / 2 - r * T;
      d({
        x: J,
        y: j,
        zoom: T
      });
    },
    [t, n, C, d]
  );
  Jg(() => {
    const w = t.current;
    if (!w) return;
    const S = (P) => {
      P.preventDefault(), P.stopPropagation();
      const r = P.deltaMode === 1 ? 16 : P.deltaMode === 2 ? 400 : 1, b = P.deltaX * r, u = P.deltaY * r;
      if (P.ctrlKey || P.metaKey) {
        const G = w.getBoundingClientRect(), x = P.clientX - G.left, Y = P.clientY - G.top, Q = o.current, W = Math.max(-100, Math.min(100, u)), p = Math.exp(-W * 0.01), T = Math.min(Math.max(Q.zoom * p, n), C), J = x - (x - Q.x) * (T / Q.zoom), j = Y - (Y - Q.y) * (T / Q.zoom);
        d({ x: J, y: j, zoom: T });
      } else
        d((G) => ({
          ...G,
          x: G.x - b,
          y: G.y - u
        }));
    };
    return w.addEventListener("wheel", S, { passive: !1 }), () => {
      w.removeEventListener("wheel", S);
    };
  }, [t, n, C, d]);
  const Z = ig((w) => {
  }, []), N = ig((w, S) => {
    B.current = !0;
    const P = o.current;
    a.current = { x: w - P.x, y: S - P.y };
  }, []), v = ig(
    (w, S) => {
      B.current && d((P) => ({
        ...P,
        x: w - a.current.x,
        y: S - a.current.y
      }));
    },
    [d]
  ), s = ig(() => {
    B.current = !1;
  }, []), I = ig(
    (w, S, P, r, b) => {
      if (!t.current) return;
      const u = t.current.getBoundingClientRect(), G = Math.min(Math.max(b, n), C);
      d({
        x: P - u.left - w * G,
        y: r - u.top - S * G,
        zoom: G
      });
    },
    [t, n, C, d]
  ), K = ig(() => {
    d({ x: 80, y: 80, zoom: 1 });
  }, [d]), c = ig(
    (w) => {
      d((S) => {
        const P = Math.min(Math.max(S.zoom * w, n), C);
        if (!t.current)
          return { ...S, zoom: P };
        const r = t.current.getBoundingClientRect(), b = r.width / 2, u = r.height / 2, G = P / S.zoom;
        return {
          x: b - (b - S.x) * G,
          y: u - (u - S.y) * G,
          zoom: P
        };
      });
    },
    [t, n, C, d]
  ), m = ig(() => c(1.2), [c]), l = ig(() => c(1 / 1.2), [c]);
  return {
    transform: e,
    setTransform: d,
    panBy: h,
    screenToWorld: f,
    onWheel: Z,
    startPan: N,
    updatePan: v,
    endPan: s,
    applyPinch: I,
    resetTransform: K,
    zoomIn: m,
    zoomOut: l,
    zoomToFit: H,
    isPanning: B
  };
}
function HI(t) {
  const [g, e] = xg(
    /* @__PURE__ */ new Map()
  );
  Gg(/* @__PURE__ */ new Map());
  const A = Gg(/* @__PURE__ */ new Map()), o = ig((B, a) => {
    a ? A.current.set(B, a) : A.current.delete(B);
  }, []);
  return Jg(() => {
    const B = new ResizeObserver((a) => {
      let n = !1;
      const C = new Map(g);
      for (const d of a) {
        const h = d.target.getAttribute("data-sysflow-measure-id");
        if (!h) continue;
        const f = Math.ceil(d.contentRect.width), H = Math.ceil(d.contentRect.height), Z = C.get(h);
        (!Z || Z.width !== f || Z.height !== H) && (C.set(h, { width: f, height: H }), n = !0);
      }
      n && e(C);
    });
    return A.current.forEach((a) => B.observe(a)), () => {
      B.disconnect();
    };
  }, [t]), { measurements: g, registerMeasureElement: o };
}
function xI(t, g, e, A, o, B = [], a = "LR", n) {
  const [C, d] = xg(null), h = Gg(C);
  h.current = C;
  const f = Gg(null), H = Gg(!1), Z = Gg(!1), [N, v] = xg(null), s = Gg(null), I = Gg(null), K = ig(
    (r, b) => {
      for (const [Y, Q] of Object.entries(g.nodes))
        if (Y !== b && r.x >= Q.x && r.x <= Q.x + Q.width && r.y >= Q.y && r.y <= Q.y + Q.height)
          return t.nodes[Y] || null;
      let u = null, G = 1 / 0;
      const x = (Y, Q) => {
        var T, J;
        let W = (T = t.containers[Y]) == null ? void 0 : T.parentId;
        const p = /* @__PURE__ */ new Set();
        for (; W; ) {
          if (W === Q || p.has(W)) return !0;
          p.add(W), W = (J = t.containers[W]) == null ? void 0 : J.parentId;
        }
        return !1;
      };
      for (const [Y, Q] of Object.entries(g.containers))
        if (Y !== b && !(t.containers[b] && x(Y, b)) && r.x >= Q.x && r.x <= Q.x + Q.width && r.y >= Q.y && r.y <= Q.y + Q.height) {
          const W = Q.width * Q.height;
          W < G && (G = W, u = t.containers[Y] || null);
        }
      return u;
    },
    [g, t]
  ), c = ig(
    (r, b) => {
      if (t.containers[b]) return null;
      let u = null, G = 45;
      const x = (Y, Q) => {
        const W = t.nodes[Y], p = g.nodes[Y];
        if (W && p) {
          const j = tt(
            W,
            p,
            a,
            t.edges,
            n
          ).get(Q);
          return j ? { x: j.worldX, y: j.worldY } : { x: p.x + p.width / 2, y: p.y + p.height / 2 };
        }
        const T = g.containers[Y];
        return T ? { x: T.x + T.width / 2, y: T.y + T.height / 2 } : null;
      };
      for (const Y of Object.values(t.edges)) {
        if (Y.sourceId === b || Y.targetId === b) continue;
        const Q = x(Y.sourceId, Y.sourcePortId), W = x(Y.targetId, Y.targetPortId);
        if (!Q || !W) continue;
        const p = W.x - Q.x, T = W.y - Q.y, J = p * p + T * T, j = J === 0 ? 0 : Math.max(
          0,
          Math.min(1, ((r.x - Q.x) * p + (r.y - Q.y) * T) / J)
        ), tg = Q.x + j * p, U = Q.y + j * T, dg = Math.hypot(r.x - tg, r.y - U);
        dg < G && (G = dg, u = Y);
      }
      return u;
    },
    [g, t, a, n]
  ), m = ig(
    (r, b) => {
      if (b.stopPropagation(), e.canDrag && !e.canDrag(r, t))
        return;
      const G = B.length > 1 && B.includes(r.id) ? B.map(
        (Y) => t.nodes[Y] ?? t.containers[Y]
      ).filter((Y) => !!Y) : [r];
      f.current = { x: b.clientX, y: b.clientY }, H.current = !1, Z.current = !1;
      const x = A(b.clientX, b.clientY);
      d({
        draggedEntity: r,
        draggedEntities: G.length > 0 ? G : [r],
        ghostPosition: x,
        startPosition: x
      });
    },
    [t, e, A, B]
  ), l = ig(
    (r, b) => {
      const u = h.current;
      if (!u) return;
      !H.current && f.current && Math.hypot(
        r - f.current.x,
        b - f.current.y
      ) > 4 && (H.current = !0);
      const G = A(r, b), x = K(
        G,
        u.draggedEntity.id
      ), Y = c(
        G,
        u.draggedEntity.id
      );
      s.current = x, I.current = Y, x && t.containers[x.id] ? v(x.id) : v(null);
      const Q = e.onDragMove ? e.onDragMove({
        draggedEntity: u.draggedEntity,
        selectedEntities: u.draggedEntities,
        cursorWorld: G,
        startWorldPos: u.startPosition,
        hoveredEntity: x,
        hoveredEdge: Y,
        graph: t,
        layout: g
      }) : G;
      Q && d((W) => W ? { ...W, ghostPosition: Q } : null);
    },
    [A, e, t, g, K, c]
  ), w = ig(
    (r) => {
      l(r.clientX, r.clientY);
    },
    [l]
  ), S = ig(
    (r) => {
      const b = h.current;
      if (!b) return;
      const u = H.current;
      if (u && (Z.current = !0, window.setTimeout(() => {
        Z.current = !1;
      }, 0)), f.current = null, H.current = !1, !u) {
        d(null), v(null), s.current = null, I.current = null;
        return;
      }
      const G = A(r.clientX, r.clientY), x = K(G, b.draggedEntity.id), Y = c(G, b.draggedEntity.id), Q = e.onDragEnd({
        draggedEntity: b.draggedEntity,
        selectedEntities: b.draggedEntities,
        cursorWorld: G,
        startWorldPos: b.startPosition,
        hoveredEntity: x,
        hoveredEdge: Y,
        graph: t,
        layout: g
      });
      try {
        Q && o(Q);
      } finally {
        d(null), v(null), s.current = null, I.current = null;
      }
    },
    [A, e, t, g, K, c, o]
  ), P = ig(() => Z.current ? (Z.current = !1, !0) : !1, []);
  return {
    dragState: C,
    hoveredContainerId: N,
    handlePointerDown: m,
    handlePointerMove: w,
    handlePointerUp: S,
    updateDragAtScreenPos: l,
    consumeSuppressClick: P
  };
}
function EI(t, g) {
  const e = [], A = [], o = [], B = [], a = [], n = [], C = [], d = [];
  for (const [h, f] of Object.entries(g.nodes))
    t.nodes[h] ? t.nodes[h] !== f && A.push(f) : e.push(f);
  for (const h of Object.keys(t.nodes))
    g.nodes[h] || o.push(h);
  for (const [h, f] of Object.entries(g.containers))
    t.containers[h] ? t.containers[h] !== f && a.push(f) : B.push(f);
  for (const h of Object.keys(t.containers))
    g.containers[h] || n.push(h);
  for (const [h, f] of Object.entries(g.edges))
    t.edges[h] || C.push(f);
  for (const [h, f] of Object.entries(t.edges))
    g.edges[h] || d.push(f);
  return {
    createdNodes: e,
    updatedNodes: A,
    deletedNodes: o,
    createdContainers: B,
    updatedContainers: a,
    deletedContainers: n,
    createdEdges: C,
    deletedEdges: d
  };
}
function DI(t) {
  return t.createdNodes.length > 0 || t.updatedNodes.length > 0 || t.deletedNodes.length > 0 || t.deletedContainers && t.deletedContainers.length > 0 || t.createdEdges.length > 0 || t.deletedEdges.length > 0;
}
function zI(t, g) {
  const [e, A] = xg({
    history: [t],
    index: 0
  }), [o, B] = xg(null), a = Gg(g);
  a.current = g;
  const n = e.history[e.index] ?? e.history[0] ?? t, C = ig((c) => {
    var l;
    const m = Zt(c);
    if ((l = a.current) != null && l.onMutate) {
      const w = EI(n, m);
      DI(w) && a.current.onMutate(w);
    }
    A((w) => {
      const S = w.history.slice(0, w.index + 1);
      return {
        history: [...S, m],
        index: S.length
      };
    });
  }, [n]), d = ig((c) => {
    const m = Zt(c);
    A({
      history: [m],
      index: 0
    });
  }, []), h = ig(() => {
    A((c) => ({
      ...c,
      index: Math.max(0, c.index - 1)
    }));
  }, []), f = ig(() => {
    A((c) => ({
      ...c,
      index: Math.min(c.history.length - 1, c.index + 1)
    }));
  }, []), H = ig(
    (c) => {
      var P;
      if (!c || c.length === 0) return;
      let m = c;
      if ((P = a.current) != null && P.canDelete) {
        const r = a.current.canDelete(c);
        if (typeof r == "boolean") {
          if (!r) return;
        } else Array.isArray(r) && (m = r);
      }
      if (m.length === 0) return;
      const l = { ...n.nodes }, w = { ...n.containers }, S = { ...n.edges };
      for (const r of m)
        delete l[r], delete w[r], delete S[r];
      C({
        ...n,
        nodes: l,
        containers: w,
        edges: S
      });
    },
    [n, C]
  ), Z = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const m = Math.random() * 16 | 0;
    return (c === "x" ? m : m & 3 | 8).toString(16);
  }), N = ig(
    (c) => {
      var w, S, P;
      const m = n, l = a.current;
      if (c.type === "ENTITY_REPARENT") {
        const { entityId: r, newParentId: b } = c.payload, u = {
          ...m,
          nodes: { ...m.nodes },
          containers: { ...m.containers }
        };
        u.nodes[r] ? u.nodes[r] = { ...u.nodes[r], parentId: b } : u.containers[r] && (u.containers[r] = { ...u.containers[r], parentId: b }), C(u);
      } else if (c.type === "ENTITIES_REPARENT") {
        const { entityIds: r, newParentId: b } = c.payload;
        if (!r || r.length === 0) return;
        const u = { ...m.nodes }, G = { ...m.containers };
        let x = !1;
        for (const Y of r)
          u[Y] && u[Y].parentId !== b ? (u[Y] = { ...u[Y], parentId: b }, x = !0) : G[Y] && G[Y].parentId !== b && (G[Y] = {
            ...G[Y],
            parentId: b
          }, x = !0);
        x && C({
          ...m,
          nodes: u,
          containers: G
        });
      } else if (c.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: r, direction: b, suggestedNewNodeId: u, suggestedNewEdge1Id: G, suggestedNewEdge2Id: x } = c.payload, Y = m.edges[r.id];
        if (!Y) return;
        const Q = m.nodes[Y.sourceId];
        if (l != null && l.canConnect && (!l.canConnect(Y.sourceId, u) || !l.canConnect(u, Y.targetId)))
          return;
        const W = b === "BT", p = b === "TB", T = `p_in_${Date.now()}`, J = `p_out_${Date.now() + 1}`;
        let j = "left", tg = "right";
        W ? (j = "bottom", tg = "top") : p ? (j = "top", tg = "bottom") : b === "RL" && (j = "right", tg = "left");
        const U = (w = l == null ? void 0 : l.createNodeEntity) == null ? void 0 : w.call(l, {
          edge: Y,
          direction: b,
          suggestedType: (Q == null ? void 0 : Q.type) || "FlowTask"
        }), dg = {
          id: (U == null ? void 0 : U.id) || u,
          label: (U == null ? void 0 : U.label) || `Node ${Object.keys(m.nodes).length + 1}`,
          type: (U == null ? void 0 : U.type) || (Q == null ? void 0 : Q.type) || "FlowTask",
          parentId: (U == null ? void 0 : U.parentId) ?? (Q == null ? void 0 : Q.parentId) ?? null,
          ports: (U == null ? void 0 : U.ports) || [
            { id: T, label: "in", side: j },
            { id: J, label: "out", side: tg }
          ],
          data: (U == null ? void 0 : U.data) || {},
          ...U
        }, Eg = dg.ports.find((ug) => ug.label.toLowerCase().includes("in")) || dg.ports.find((ug) => ug.side === (W ? "bottom" : "top")) || dg.ports[0], mg = dg.ports.find((ug) => ug.label.toLowerCase().includes("out")) || dg.ports.find((ug) => ug.side === (W ? "top" : "bottom")) || dg.ports[dg.ports.length - 1], Dg = Eg ? Eg.id : T, Kg = mg ? mg.id : J, Xg = {
          id: G,
          sourceId: Y.sourceId,
          sourcePortId: Y.sourcePortId,
          targetId: dg.id,
          targetPortId: Dg
        }, lg = {
          id: x,
          sourceId: dg.id,
          sourcePortId: Kg,
          targetId: Y.targetId,
          targetPortId: Y.targetPortId
        }, Ag = { ...m.edges };
        delete Ag[Y.id], Ag[G] = Xg, Ag[x] = lg, C({
          ...m,
          nodes: { ...m.nodes, [dg.id]: dg },
          edges: Ag
        });
      } else if (c.type === "NODE_EXTRACT") {
        const { incomingEdgeId: r, outgoingEdgeId: b } = c.payload, u = m.edges[r], G = m.edges[b];
        if (!u || !G) return;
        const x = {
          ignoredEdgeIds: [r, b],
          actionType: "NODE_EXTRACT"
        };
        if (l != null && l.canConnect && !l.canConnect(
          u.sourceId,
          G.targetId,
          u.sourcePortId,
          G.targetPortId,
          x
        ))
          return;
        const Y = { ...m.edges };
        delete Y[r], delete Y[b];
        const Q = Z();
        Y[Q] = {
          id: Q,
          sourceId: u.sourceId,
          sourcePortId: u.sourcePortId,
          targetId: G.targetId,
          targetPortId: G.targetPortId
        }, C({
          ...m,
          edges: Y
        });
      } else if (c.type === "EDGE_REWIRE") {
        const { edgeId: r, newTargetId: b, newTargetPortId: u } = c.payload;
        if (!b || !m.nodes[b] || !m.edges[r]) return;
        const G = b, x = m.edges[r], Y = x.sourceId, Q = x.targetId;
        if (G === Y || G === Q) return;
        const W = Object.values(m.edges).find((lg) => lg.targetId === G), p = Object.values(m.edges).find((lg) => lg.sourceId === G), T = W && p && W.sourceId !== p.targetId, J = [x.id];
        W && J.push(W.id), p && J.push(p.id);
        const j = {
          ignoredEdgeIds: J,
          actionType: "EDGE_REWIRE"
        };
        if (l != null && l.canConnect && (T && !l.canConnect(
          W.sourceId,
          p.targetId,
          W.sourcePortId,
          p.targetPortId,
          j
        ) || !l.canConnect(
          Y,
          G,
          x.sourcePortId,
          u,
          j
        ) || !l.canConnect(
          G,
          Q,
          void 0,
          x.targetPortId,
          j
        )))
          return;
        const tg = { ...m.edges };
        if (T) {
          delete tg[W.id], delete tg[p.id];
          const lg = Z();
          tg[lg] = {
            id: lg,
            sourceId: W.sourceId,
            sourcePortId: W.sourcePortId,
            targetId: p.targetId,
            targetPortId: p.targetPortId
          };
        } else
          W && delete tg[W.id], p && delete tg[p.id];
        const U = m.nodes[G], dg = u && (U == null ? void 0 : U.ports.find((lg) => lg.id === u)) || (U == null ? void 0 : U.ports.find((lg) => {
          var Ag;
          return (Ag = lg.label) == null ? void 0 : Ag.toLowerCase().includes("in");
        })) || (U == null ? void 0 : U.ports.find((lg) => lg.side === "bottom")) || (U == null ? void 0 : U.ports[0]), Eg = (U == null ? void 0 : U.ports.find((lg) => {
          var Ag;
          return lg.id !== (dg == null ? void 0 : dg.id) && ((Ag = lg.label) == null ? void 0 : Ag.toLowerCase().includes("out"));
        })) || (U == null ? void 0 : U.ports.find((lg) => lg.side === "top")) || (U == null ? void 0 : U.ports.find((lg) => lg.id !== (dg == null ? void 0 : dg.id))) || dg, mg = (dg == null ? void 0 : dg.id) || "p_in", Dg = (Eg == null ? void 0 : Eg.id) || "p_out";
        delete tg[r];
        const Kg = Z();
        tg[Kg] = {
          id: Kg,
          sourceId: Y,
          sourcePortId: x.sourcePortId,
          targetId: G,
          targetPortId: mg
        };
        const Xg = Z();
        tg[Xg] = {
          id: Xg,
          sourceId: G,
          sourcePortId: Dg,
          targetId: Q,
          targetPortId: x.targetPortId
        }, C({ ...m, edges: tg });
      } else if (c.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: r,
          position: b,
          portId: u,
          direction: G,
          suggestedNewNodeId: x,
          suggestedNewEdgeId: Y
        } = c.payload, Q = G === "BT", W = G === "TB", p = G === "RL", T = Q ? "bottom" : W ? "top" : p ? "right" : "left", J = Q ? "top" : W ? "bottom" : p ? "left" : "right", j = `p_in_${Date.now()}`, tg = `p_out_${Date.now() + 1}`, U = u ? r.ports.find((ng) => ng.id === u) : void 0, dg = ((S = U == null ? void 0 : U.label) == null ? void 0 : S.toLowerCase()) || "", Eg = dg === "in" || dg.startsWith("in_") || dg.endsWith("_in"), mg = dg === "out" || dg.startsWith("out_") || dg.endsWith("_out"), Kg = Eg ? !0 : mg ? !1 : Q && b === "bottom" || W && b === "top" || !Q && !W && !p && b === "left" || p && b === "right", Xg = Kg ? x : r.id, lg = Kg ? r.id : x;
        if (l != null && l.canConnect && !l.canConnect(Xg, lg))
          return;
        const Ag = (P = l == null ? void 0 : l.createNodeEntity) == null ? void 0 : P.call(l, {
          sourceNode: r,
          position: b,
          direction: G,
          suggestedType: r.type
        }), ug = {
          id: (Ag == null ? void 0 : Ag.id) || x,
          label: (Ag == null ? void 0 : Ag.label) || `Node ${Object.keys(m.nodes).length + 1}`,
          type: (Ag == null ? void 0 : Ag.type) || r.type,
          ports: (Ag == null ? void 0 : Ag.ports) || [
            { id: j, label: "in", side: T },
            { id: tg, label: "out", side: J }
          ],
          data: (Ag == null ? void 0 : Ag.data) || {},
          parentId: (Ag == null ? void 0 : Ag.parentId) ?? (r == null ? void 0 : r.parentId) ?? null,
          ...Ag
        }, Vg = ug.ports.find((ng) => ng.label.toLowerCase().includes("in")) || ug.ports.find((ng) => ng.side === T) || ug.ports[0], hg = ug.ports.find((ng) => ng.label.toLowerCase().includes("out")) || ug.ports.find((ng) => ng.side === J) || ug.ports[ug.ports.length - 1], Mg = Vg ? Vg.id : j, jg = hg ? hg.id : tg, Tg = U || r.ports.find((ng) => ng.label.toLowerCase() === "in") || r.ports[0], ag = U || r.ports.find((ng) => ng.label.toLowerCase() === "out") || r.ports[r.ports.length - 1], Rg = Kg ? {
          id: Y,
          sourceId: ug.id,
          sourcePortId: jg,
          targetId: r.id,
          targetPortId: (Tg == null ? void 0 : Tg.id) || "in"
        } : {
          id: Y,
          sourceId: r.id,
          sourcePortId: (ag == null ? void 0 : ag.id) || "out",
          targetId: ug.id,
          targetPortId: Mg
        };
        C({
          ...m,
          nodes: { ...m.nodes, [ug.id]: ug },
          edges: { ...m.edges, [Y]: Rg }
        });
      } else if (c.type === "CONTAINER_TOGGLE_COLLAPSE") {
        const { containerId: r, collapsed: b } = c.payload;
        m.containers[r] && C({
          ...m,
          containers: {
            ...m.containers,
            [r]: { ...m.containers[r], collapsed: b }
          }
        });
      } else if (c.type === "NODE_UPDATE") {
        const { id: r, updates: b } = c.payload;
        m.nodes[r] && C({
          ...m,
          nodes: {
            ...m.nodes,
            [r]: { ...m.nodes[r], ...b }
          }
        });
      } else if (c.type === "EDGE_CREATE") {
        const r = c.payload.edge, b = r.sourceId, u = r.targetId, G = r.sourcePortId, x = r.targetPortId;
        if (l != null && l.canConnect && !l.canConnect(b, u, G, x))
          return;
        const Y = c.payload.id || r.id || Z();
        C({
          ...m,
          edges: {
            ...m.edges,
            [Y]: { id: Y, ...r }
          }
        });
      } else if (c.type === "EDGE_DELETE") {
        const r = c.payload.edgeId || c.payload.id, b = { ...m.edges };
        delete b[r], C({ ...m, edges: b });
      } else {
        const r = c;
        if (r.type === "NODE_DELETE" || r.type === "DELETE_SELECTION" || r.type === "SELECTION_DELETE") {
          const b = r.payload || {}, u = [];
          b.nodeId && u.push(b.nodeId), b.id && u.push(b.id), Array.isArray(b.selectedIds) && u.push(...b.selectedIds), Array.isArray(b.ids) && u.push(...b.ids), H(u);
        }
      }
    },
    [n, C, H]
  );
  function v(c, m) {
    const l = /* @__PURE__ */ new Set(), w = /* @__PURE__ */ new Set(), S = [];
    for (const u of m)
      c.containers[u] && !l.has(u) ? (l.add(u), S.push(u)) : c.nodes[u] && w.add(u);
    for (; S.length > 0; ) {
      const u = S.shift();
      for (const G of Object.values(c.containers))
        G.parentId === u && !l.has(G.id) && (l.add(G.id), S.push(G.id));
      for (const G of Object.values(c.nodes))
        G.parentId === u && w.add(G.id);
    }
    const P = Array.from(l).map(
      (u) => JSON.parse(JSON.stringify(c.containers[u]))
    ), r = Array.from(w).map(
      (u) => JSON.parse(JSON.stringify(c.nodes[u]))
    ), b = Object.values(c.edges).filter((u) => w.has(u.sourceId) && w.has(u.targetId)).map((u) => JSON.parse(JSON.stringify(u)));
    return { nodes: r, containers: P, edges: b, nodeIds: w, containerIds: l };
  }
  const s = ig(
    (c) => {
      const m = Array.isArray(c) ? c : [c], { nodes: l, containers: w, edges: S } = v(n, m);
      l.length === 0 && w.length === 0 || B({
        nodes: l,
        containers: w,
        edges: S,
        isCut: !1
      });
    },
    [n]
  ), I = ig(
    (c) => {
      var Y;
      const m = Array.isArray(c) ? c : [c], { nodes: l, containers: w, edges: S, nodeIds: P, containerIds: r } = v(n, m);
      if (l.length === 0 && w.length === 0) return;
      const b = [...P, ...r];
      if ((Y = a.current) != null && Y.canDelete) {
        const Q = a.current.canDelete(b);
        if (Q === !1 || Array.isArray(Q) && Q.length === 0) return;
      }
      B({
        nodes: l,
        containers: w,
        edges: S,
        isCut: !0
      });
      const u = { ...n.nodes }, G = { ...n.containers }, x = { ...n.edges };
      for (const Q of P) delete u[Q];
      for (const Q of r) delete G[Q];
      for (const Q of S) delete x[Q.id];
      C({
        ...n,
        nodes: u,
        containers: G,
        edges: x
      });
    },
    [n, C]
  ), K = ig(() => {
    if (!o || o.nodes.length === 0 && o.containers.length === 0)
      return [];
    const c = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map();
    for (const u of o.containers)
      c.set(u.id, Z());
    for (const u of o.nodes)
      m.set(u.id, Z());
    const w = (u) => u && (c.has(u) ? c.get(u) : n.containers[u] ? u : null), S = { ...n.containers }, P = { ...n.nodes }, r = { ...n.edges }, b = [];
    for (const u of o.containers) {
      const G = c.get(u.id), x = !u.parentId || !c.has(u.parentId);
      S[G] = {
        ...JSON.parse(JSON.stringify(u)),
        id: G,
        parentId: w(u.parentId),
        label: u.label && x ? `${u.label} (Copy)` : u.label || ""
      }, b.push(G);
    }
    for (const u of o.nodes) {
      const G = m.get(u.id), x = !u.parentId || !c.has(u.parentId), Y = (u.ports || []).map((Q) => {
        const W = Z();
        return l.set(`${u.id}::${Q.id}`, W), {
          ...JSON.parse(JSON.stringify(Q)),
          id: W
        };
      });
      P[G] = {
        ...JSON.parse(JSON.stringify(u)),
        id: G,
        parentId: w(u.parentId),
        label: u.label && x ? `${u.label} (Copy)` : u.label || "",
        ports: Y
      }, b.push(G);
    }
    for (const u of o.edges) {
      const G = m.get(u.sourceId), x = m.get(u.targetId), Y = l.get(
        `${u.sourceId}::${u.sourcePortId}`
      ), Q = l.get(
        `${u.targetId}::${u.targetPortId}`
      );
      if (!G || !x || !Y || !Q)
        continue;
      const W = Z();
      r[W] = {
        ...JSON.parse(JSON.stringify(u)),
        id: W,
        sourceId: G,
        sourcePortId: Y,
        targetId: x,
        targetPortId: Q
      };
    }
    return C({
      ...n,
      containers: S,
      nodes: P,
      edges: r
    }), b;
  }, [o, n, C]);
  return {
    graph: n,
    setGraphDirect: d,
    applyAction: N,
    undo: h,
    redo: f,
    copyEntity: s,
    cutEntity: I,
    pasteEntity: K,
    deleteSelection: H,
    canUndo: e.index > 0,
    canRedo: e.index < e.history.length - 1
  };
}
const YI = ({
  graph: t,
  registerMeasureElement: g,
  nodeTypes: e,
  containerTypes: A
}) => {
  const o = Object.values(t.nodes), B = Object.values(t.containers);
  return /* @__PURE__ */ yg("div", { className: "sysflow-measure-layer", "aria-hidden": "true", children: [
    o.map((a) => {
      const n = a.type ? e == null ? void 0 : e[a.type] : null;
      return /* @__PURE__ */ eg(
        "div",
        {
          ref: (C) => g(a.id, C),
          "data-sysflow-measure-id": a.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: n ? /* @__PURE__ */ eg(n, { node: a, selected: !1 }) : /* @__PURE__ */ yg("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ eg("div", { style: { fontWeight: 600 }, children: a.label }),
            a.ports.length > 0 && /* @__PURE__ */ yg("div", { style: { fontSize: "11px", marginTop: 4, opacity: 0.7 }, children: [
              "Ports: ",
              a.ports.map((C) => C.label).join(", ")
            ] })
          ] })
        },
        `measure-node-${a.id}`
      );
    }),
    B.map((a) => {
      const n = a.type ? A == null ? void 0 : A[a.type] : null;
      return /* @__PURE__ */ eg(
        "div",
        {
          ref: (C) => g(a.id, C),
          "data-sysflow-measure-id": a.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: n ? /* @__PURE__ */ eg(n, { container: a, selected: !1 }) : /* @__PURE__ */ eg("div", { className: "sysflow-container-header", children: a.label })
        },
        `measure-container-${a.id}`
      );
    })
  ] });
}, QI = ({
  graph: t,
  layout: g,
  selectedIds: e,
  direction: A = "TB",
  showArrows: o = !0,
  routing: B = "auto",
  portOptions: a,
  enableEdgeQuickAdd: n = !0,
  onEdgeClick: C,
  onInsertNodeOnEdge: d
}) => {
  const [h, f] = xg(null), H = B === "step" || B === "auto" && (A === "LR" || A === "RL"), Z = (s, I, K) => {
    var x, Y, Q, W;
    let c = s, m = null;
    for ((x = t.containers[s]) != null && x.collapsed && (m = t.containers[s]); c; ) {
      const p = ((Y = t.nodes[c]) == null ? void 0 : Y.parentId) ?? ((Q = t.containers[c]) == null ? void 0 : Q.parentId) ?? null;
      p && ((W = t.containers[p]) != null && W.collapsed) && (m = t.containers[p]), c = p;
    }
    if (m) {
      const p = g.containers[m.id];
      if (!p)
        return { x: 0, y: 0, side: K ? "right" : "left", valid: !1, entityId: m.id };
      let T, J, j;
      return A === "TB" ? (T = K ? "bottom" : "top", J = p.x + p.width / 2, j = K ? p.y + p.height : p.y) : A === "BT" ? (T = K ? "top" : "bottom", J = p.x + p.width / 2, j = K ? p.y : p.y + p.height) : A === "RL" ? (T = K ? "left" : "right", J = K ? p.x : p.x + p.width, j = p.y + p.height / 2) : (T = K ? "right" : "left", J = K ? p.x + p.width : p.x, j = p.y + p.height / 2), { x: J, y: j, side: T, valid: !0, entityId: m.id };
    }
    if (!!t.containers[s]) {
      const p = g.containers[s];
      if (!p) return { x: 0, y: 0, side: K ? "right" : "left", valid: !1, entityId: s };
      let T, J, j;
      return A === "TB" ? (T = p.x + p.width / 2, J = K ? p.y + p.height : p.y, j = K ? "bottom" : "top") : A === "BT" ? (T = p.x + p.width / 2, J = K ? p.y : p.y + p.height, j = K ? "top" : "bottom") : A === "RL" ? (T = K ? p.x : p.x + p.width, J = p.y + p.height / 2, j = K ? "left" : "right") : (T = K ? p.x + p.width : p.x, J = p.y + p.height / 2, j = K ? "right" : "left"), { x: T, y: J, side: j, valid: !0, entityId: s };
    }
    const w = t.nodes[s], S = g.nodes[s];
    if (!w || !S)
      return { x: 0, y: 0, side: K ? "right" : "left", valid: !1, entityId: s };
    const r = tt(
      w,
      S,
      A,
      t.edges,
      a
    ).get(I);
    if (r)
      return { x: r.worldX, y: r.worldY, side: r.side, valid: !0, entityId: s };
    let b, u, G;
    return A === "TB" ? (b = S.x + S.width / 2, u = K ? S.y + S.height : S.y, G = K ? "bottom" : "top") : A === "BT" ? (b = S.x + S.width / 2, u = K ? S.y : S.y + S.height, G = K ? "top" : "bottom") : A === "RL" ? (b = K ? S.x : S.x + S.width, u = S.y + S.height / 2, G = K ? "left" : "right") : (b = K ? S.x + S.width : S.x, u = S.y + S.height / 2, G = K ? "right" : "left"), { x: b, y: u, side: G, valid: !0, entityId: s };
  }, N = (s, I) => {
    const K = (s.x + I.x) / 2, c = (s.y + I.y) / 2;
    if (s.side === "right" && I.side === "left") {
      if (I.x >= s.x + 20)
        return {
          pathStr: `M ${s.x} ${s.y} L ${K} ${s.y} L ${K} ${I.y} L ${I.x} ${I.y}`,
          center: { x: K, y: c }
        };
      {
        const m = I.y >= s.y ? s.y - 40 : s.y + 40;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x + 20} ${s.y} L ${s.x + 20} ${m} L ${I.x - 20} ${m} L ${I.x - 20} ${I.y} L ${I.x} ${I.y}`,
          center: { x: K, y: m }
        };
      }
    }
    if (s.side === "left" && I.side === "right") {
      if (I.x <= s.x - 20)
        return {
          pathStr: `M ${s.x} ${s.y} L ${K} ${s.y} L ${K} ${I.y} L ${I.x} ${I.y}`,
          center: { x: K, y: c }
        };
      {
        const m = I.y >= s.y ? s.y - 40 : s.y + 40;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x - 20} ${s.y} L ${s.x - 20} ${m} L ${I.x + 20} ${m} L ${I.x + 20} ${I.y} L ${I.x} ${I.y}`,
          center: { x: K, y: m }
        };
      }
    }
    if (s.side === "bottom" && I.side === "top") {
      if (I.y >= s.y + 16)
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${c} L ${I.x} ${c} L ${I.x} ${I.y}`,
          center: { x: K, y: c }
        };
      {
        const m = I.x >= s.x ? s.x + 50 : s.x - 50;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${s.y + 20} L ${m} ${s.y + 20} L ${m} ${I.y - 20} L ${I.x} ${I.y - 20} L ${I.x} ${I.y}`,
          center: { x: m, y: c }
        };
      }
    }
    if (s.side === "top" && I.side === "bottom") {
      if (I.y <= s.y - 16)
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${c} L ${I.x} ${c} L ${I.x} ${I.y}`,
          center: { x: K, y: c }
        };
      {
        const m = I.x >= s.x ? s.x + 50 : s.x - 50;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${s.y - 20} L ${m} ${s.y - 20} L ${m} ${I.y + 20} L ${I.x} ${I.y + 20} L ${I.x} ${I.y}`,
          center: { x: m, y: c }
        };
      }
    }
    return {
      pathStr: `M ${s.x} ${s.y} L ${K} ${s.y} L ${K} ${I.y} L ${I.x} ${I.y}`,
      center: { x: K, y: c }
    };
  }, v = (s, I) => {
    const K = I.x - s.x, c = I.y - s.y;
    let m = s.x, l = s.y, w = I.x, S = I.y;
    if (s.side === "bottom" && I.side === "top")
      if (c > 0) {
        const b = Math.min(28, c * 0.4);
        l = s.y + Math.max(b, c * 0.5), S = I.y - Math.max(b, c * 0.5);
      } else {
        const b = K >= 0 ? 1 : -1, u = Math.max(40, Math.abs(K) * 0.2);
        m = s.x + u * b, l = s.y + 40, w = I.x + u * b, S = I.y - 40;
      }
    else if (s.side === "top" && I.side === "bottom")
      if (c < 0) {
        const b = Math.min(28, Math.abs(c) * 0.4);
        l = s.y - Math.max(b, Math.abs(c) * 0.5), S = I.y + Math.max(b, Math.abs(c) * 0.5);
      } else {
        const b = K >= 0 ? 1 : -1, u = Math.max(40, Math.abs(K) * 0.2);
        m = s.x + u * b, l = s.y - 40, w = I.x + u * b, S = I.y + 40;
      }
    else if (s.side === "right" && I.side === "left")
      K > 0 ? (m = s.x + K * 0.5, w = I.x - K * 0.5) : (m = s.x + 50, l = s.y - 50, w = I.x - 50, S = I.y - 50);
    else if (s.side === "left" && I.side === "right")
      K < 0 ? (m = s.x + K * 0.5, w = I.x - K * 0.5) : (m = s.x - 50, l = s.y - 50, w = I.x + 50, S = I.y - 50);
    else {
      const b = {
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 },
        top: { x: 0, y: -1 },
        bottom: { x: 0, y: 1 }
      }, u = b[s.side] || { x: 0, y: 1 }, G = b[I.side] || { x: 0, y: -1 }, x = Math.min(60, Math.hypot(K, c) * 0.35);
      m = s.x + u.x * x, l = s.y + u.y * x, w = I.x + G.x * x, S = I.y + G.y * x;
    }
    const P = 0.125 * s.x + 0.375 * m + 0.375 * w + 0.125 * I.x, r = 0.125 * s.y + 0.375 * l + 0.375 * S + 0.125 * I.y;
    return {
      pathStr: `M ${s.x} ${s.y} C ${m} ${l} ${w} ${S} ${I.x} ${I.y}`,
      center: { x: P, y: r }
    };
  };
  return /* @__PURE__ */ yg("svg", { className: "sysflow-edge-layer", children: [
    /* @__PURE__ */ yg("defs", { children: [
      /* @__PURE__ */ eg(
        "marker",
        {
          id: "sysflow-arrow",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ eg("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-stroke)" })
        }
      ),
      /* @__PURE__ */ eg(
        "marker",
        {
          id: "sysflow-arrow-selected",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ eg("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-selected)" })
        }
      )
    ] }),
    Object.values(t.edges).map((s) => {
      const I = Z(s.sourceId, s.sourcePortId, !0), K = Z(s.targetId, s.targetPortId, !1);
      if (!I.valid || !K.valid || I.entityId === K.entityId) return null;
      const c = e.includes(s.id), m = h === s.id, { pathStr: l, center: w } = H ? N(I, K) : v(I, K);
      return /* @__PURE__ */ yg(
        "g",
        {
          onMouseEnter: () => f(s.id),
          onMouseLeave: () => f(null),
          children: [
            /* @__PURE__ */ eg(
              "path",
              {
                d: l,
                fill: "none",
                stroke: "transparent",
                strokeWidth: 24,
                style: { cursor: "pointer", pointerEvents: "stroke" },
                onClick: (S) => {
                  S.stopPropagation(), C == null || C(s.id);
                }
              }
            ),
            /* @__PURE__ */ eg(
              "path",
              {
                d: l,
                fill: "none",
                stroke: c ? "var(--sysflow-edge-selected)" : m ? "var(--sysflow-edge-hover, #38bdf8)" : "var(--sysflow-edge-stroke)",
                strokeWidth: c ? 2.5 : m ? 2.25 : 1.75,
                strokeLinejoin: "round",
                strokeLinecap: "round",
                style: { pointerEvents: "none" },
                markerEnd: o ? c ? "url(#sysflow-arrow-selected)" : "url(#sysflow-arrow)" : void 0
              }
            ),
            n && m && d && /* @__PURE__ */ eg("g", { transform: `translate(${w.x}, ${w.y})`, children: /* @__PURE__ */ yg(
              "g",
              {
                className: "sysflow-edge-quick-add",
                style: { pointerEvents: "all", cursor: "pointer" },
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), d(s);
                },
                children: [
                  /* @__PURE__ */ eg("circle", { r: 16, fill: "transparent" }),
                  /* @__PURE__ */ eg(
                    "circle",
                    {
                      r: 10,
                      className: "sysflow-edge-add-circle",
                      fill: "#0ea5e9",
                      stroke: "#ffffff",
                      strokeWidth: 1.5
                    }
                  ),
                  /* @__PURE__ */ eg(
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
        s.id
      );
    })
  ] });
}, XI = ({
  entity: t,
  layout: g,
  direction: e = "LR",
  edges: A,
  portOptions: o,
  enableQuickAdd: B = !1,
  onAddConnectedNode: a
}) => {
  const [n, C] = xg(null);
  if (!t.ports || t.ports.length === 0)
    return null;
  const d = tt(
    t,
    g,
    e,
    A,
    o
  );
  return /* @__PURE__ */ eg(ft, { children: t.ports.map((h) => {
    const f = d.get(h.id);
    if (!f) return null;
    const H = n === h.id;
    return /* @__PURE__ */ yg(
      "div",
      {
        className: "sysflow-port-hit-area",
        style: {
          left: `${f.localX}px`,
          top: `${f.localY}px`
        },
        title: `${h.label} (${f.side})`,
        onMouseEnter: () => C(h.id),
        onMouseLeave: () => C((Z) => Z === h.id ? null : Z),
        children: [
          /* @__PURE__ */ eg("div", { className: `sysflow-port-anchor sysflow-port-${f.side}` }),
          B && H && a && /* @__PURE__ */ eg(
            "button",
            {
              type: "button",
              className: "sysflow-port-quick-add-btn",
              title: `Add connected node on "${h.label}"`,
              onPointerDown: (Z) => Z.stopPropagation(),
              onPointerUp: (Z) => Z.stopPropagation(),
              onClick: (Z) => {
                Z.preventDefault(), Z.stopPropagation(), a(t, h.id, f.side);
              },
              children: "+"
            }
          )
        ]
      },
      h.id
    );
  }) });
}, PI = ({
  node: t,
  layout: g,
  selected: e = !1,
  isDrawingEdge: A = !1,
  isDrawingSource: o = !1,
  direction: B = "LR",
  edges: a,
  portOptions: n,
  enableQuickAdd: C = !1,
  onAddConnectedNode: d,
  onPointerDown: h,
  onMouseEnter: f,
  onMouseLeave: H,
  onClick: Z,
  customRenderer: N
}) => /* @__PURE__ */ yg(
  "div",
  {
    className: `sysflow-node ${e ? "sysflow-selected" : ""} ${o ? "sysflow-drawing-source" : ""} ${t.className || ""}`,
    style: {
      transform: `translate(${g.x}px, ${g.y}px)`,
      width: `${g.width}px`,
      height: `${g.height}px`
    },
    onPointerDown: (v) => {
      if (A) {
        v.stopPropagation();
        return;
      }
      h == null || h(t, v);
    },
    onMouseEnter: () => f == null ? void 0 : f(t.id),
    onMouseLeave: () => H == null ? void 0 : H(t.id),
    onClick: Z,
    children: [
      /* @__PURE__ */ eg(
        XI,
        {
          entity: t,
          layout: g,
          direction: B,
          edges: a,
          portOptions: n,
          enableQuickAdd: C && !A,
          onAddConnectedNode: d
        }
      ),
      N ? /* @__PURE__ */ eg(N, { node: t, selected: e }) : /* @__PURE__ */ yg("div", { style: { padding: "10px 14px" }, children: [
        /* @__PURE__ */ eg("div", { style: { fontWeight: 600, fontSize: "13px" }, children: t.label }),
        t.ports.length > 0 && /* @__PURE__ */ yg("div", { style: { fontSize: "11px", opacity: 0.6, marginTop: "4px" }, children: [
          t.ports.length,
          " Port",
          t.ports.length > 1 ? "s" : ""
        ] })
      ] })
    ]
  }
), WI = ({
  container: t,
  layout: g,
  selected: e,
  isHovered: A = !1,
  hasChildren: o = !1,
  onToggleCollapse: B,
  onPointerDown: a,
  onMouseEnter: n,
  onMouseLeave: C,
  onClick: d,
  customRenderer: h
}) => /* @__PURE__ */ eg(
  "div",
  {
    className: `sysflow-container ${e ? "sysflow-selected" : ""} ${A ? "sysflow-hovered" : ""} ${t.className || ""}`,
    style: {
      transform: `translate(${g.x}px, ${g.y}px)`,
      width: `${g.width}px`,
      height: `${g.height}px`
    },
    onPointerDown: (f) => a(t, f),
    onMouseEnter: n,
    onMouseLeave: C,
    onClick: d,
    children: h ? /* @__PURE__ */ eg(
      h,
      {
        container: t,
        selected: e,
        hasChildren: o,
        onToggleCollapse: B
      }
    ) : /* @__PURE__ */ yg(ft, { children: [
      /* @__PURE__ */ yg("div", { className: "sysflow-container-header", children: [
        /* @__PURE__ */ eg("span", { className: "sysflow-container-title", title: t.label, children: t.label }),
        /* @__PURE__ */ eg(
          "button",
          {
            className: "sysflow-collapse-btn",
            onPointerDown: (f) => f.stopPropagation(),
            onPointerUp: (f) => f.stopPropagation(),
            onClick: (f) => {
              f.stopPropagation(), B(t.id, !t.collapsed);
            },
            children: t.collapsed ? "Expand ⊞" : "Collapse ⊟"
          }
        )
      ] }),
      !t.collapsed && !o && /* @__PURE__ */ eg("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function ct(t) {
  return Math.max(0, Math.min(1, t));
}
function NI({
  containerRef: t,
  enabled: g,
  pointerRef: e,
  panBy: A,
  onScrollTick: o,
  edgeThreshold: B = 48,
  maxSpeed: a = 900
}) {
  const n = Gg(o);
  n.current = o, Jg(() => {
    if (!g) return;
    let C = 0, d = performance.now();
    const h = (f) => {
      var v;
      const H = Math.min((f - d) / 1e3, 0.05);
      d = f;
      const Z = t.current, N = e.current;
      if (Z && N) {
        const s = Z.getBoundingClientRect();
        let I = 0, K = 0;
        const c = N.x - s.left, m = s.right - N.x, l = N.y - s.top, w = s.bottom - N.y;
        if (c < B ? I += ct(1 - c / B) : m < B && (I -= ct(1 - m / B)), l < B ? K += ct(1 - l / B) : w < B && (K -= ct(1 - w / B)), I !== 0 || K !== 0) {
          const S = Math.sign(I) * I * I * a * H, P = Math.sign(K) * K * K * a * H;
          A(S, P), (v = n.current) == null || v.call(n, N);
        }
      }
      C = requestAnimationFrame(h);
    };
    return C = requestAnimationFrame(h), () => cancelAnimationFrame(C);
  }, [g, t, e, A, B, a]);
}
const VI = {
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
function vI(t) {
  if (!t) return {};
  const g = {};
  for (const [e, A] of Object.entries(t))
    if (A !== void 0) {
      const o = VI[e] || `--sysflow-${e.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
      g[o] = A;
    }
  return g;
}
const MI = new LI(), UI = ({
  graph: t,
  onChange: g,
  history: e,
  enableShortcuts: A = !0,
  onNodeClick: o,
  layoutEngine: B,
  interactionStrategy: a = MI,
  direction: n = "TB",
  layoutOptions: C,
  portPlacementMode: d,
  routing: h,
  showEdgeArrows: f = !0,
  nodeTypes: H,
  containerTypes: Z,
  zoomBounds: N,
  className: v = "",
  selectedIds: s = [],
  theme: I = "dark",
  themeTokens: K,
  style: c,
  enableQuickAdd: m,
  enableEdgeQuickAdd: l,
  isDrawingEdge: w,
  onDrawingEdgeChange: S,
  onNodeCreate: P,
  onEdgeCreate: r,
  onNodeDelete: b,
  onContainerDelete: u,
  onEdgeDelete: G,
  edgeScrollMode: x = "always",
  edgeScrollThreshold: Y = 15,
  edgeScrollSpeed: Q = 900
}) => {
  var wt, Gt, pt;
  const W = Gg(null), p = Gg(null);
  !B && !p.current && (p.current = new ZI());
  const T = B || p.current, {
    transform: J,
    panBy: j,
    screenToWorld: tg,
    startPan: U,
    updatePan: dg,
    endPan: Eg,
    applyPinch: mg,
    resetTransform: Dg,
    zoomIn: Kg,
    zoomOut: Xg,
    zoomToFit: lg,
    isPanning: Ag
  } = kI(W, N), { measurements: ug, registerMeasureElement: Vg } = HI(t), [hg, Mg] = xg({ nodes: {}, containers: {} }), [jg, Tg] = xg(!1), ag = w ?? jg, Rg = ig(
    (i) => {
      w === void 0 && Tg(i), S == null || S(i);
    },
    [w, S]
  ), [ng, $g] = xg(null), [It, Fg] = xg(null), [Bg, y] = xg(null);
  Jg(() => {
    ag || ($g(null), Fg(null), y(null));
  }, [ag]);
  const L = ut(
    () => ({
      direction: n,
      mode: d ?? (n === "TB" || n === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: hg.nodes
    }),
    [n, d, hg.nodes]
  ), X = (C == null ? void 0 : C.mode) === "flow" || d === "strict-flow", [k, R] = xg(null), F = Gg(null), [_, z] = xg("select"), [sg, $] = xg(!1), [og, Cg] = xg(!1), q = Gg(!1), V = Gg(/* @__PURE__ */ new Map()), O = Gg(null), Ig = ig(
    (i, D) => !!(i.button === 1 || i.button === 2 || q.current || _ === "pan" || i.pointerType === "touch" && D),
    [_]
  ), {
    dragState: rg,
    hoveredContainerId: pg,
    handlePointerDown: wg,
    handlePointerMove: Sg,
    handlePointerUp: Zg,
    updateDragAtScreenPos: Hg,
    consumeSuppressClick: vg
  } = xI(
    t,
    hg,
    a,
    tg,
    g,
    s,
    n,
    L
  ), Ng = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (i) => {
    const D = Math.random() * 16 | 0;
    return (i === "x" ? D : D & 3 | 8).toString(16);
  }), _g = Gg(null), qg = Gg(null), [et, dt] = xg(!1), Kt = ig((i, D) => {
    _g.current = { x: i, y: D }, qg.current = { x: i, y: D }, dt(!1);
  }, []), lt = ig(
    (i, D) => {
      _g.current = { x: i, y: D }, !et && qg.current && Math.hypot(
        i - qg.current.x,
        D - qg.current.y
      ) > 4 && dt(!0);
    },
    [et]
  ), Mt = !!rg && et || !!k && et || !!(ag && ng && !Bg) && et, Tt = x === "off" || Ag.current || O.current || Bg ? !1 : x === "always" ? !0 : Mt;
  NI({
    containerRef: W,
    enabled: Tt,
    pointerRef: _g,
    panBy: j,
    edgeThreshold: Y,
    maxSpeed: Q,
    onScrollTick: (i) => {
      const D = tg(i.x, i.y);
      ag && ng && Fg(D), k && R(
        (M) => M ? { ...M, currentX: D.x, currentY: D.y } : null
      ), !ag && rg && Hg(i.x, i.y);
    }
  }), Jg(() => {
    if (!rg) return;
    const i = (M) => {
      var E;
      lt(M.clientX, M.clientY), (E = W.current) != null && E.contains(M.target) || Hg(M.clientX, M.clientY);
    }, D = (M) => {
      var E;
      (E = W.current) != null && E.contains(M.target) || Zg(M), qg.current = null, dt(!1);
    };
    return window.addEventListener("pointermove", i), window.addEventListener("pointerup", D), () => {
      window.removeEventListener("pointermove", i), window.removeEventListener("pointerup", D);
    };
  }, [rg, lt, Hg, Zg]);
  const At = ig(
    (i, D) => {
      if (!i.ports || i.ports.length === 0) return [];
      if (!X)
        return i.ports;
      const gg = D === "source" ? n === "BT" ? "top" : n === "TB" ? "bottom" : n === "LR" ? "right" : "left" : n === "BT" ? "bottom" : n === "TB" ? "top" : n === "LR" ? "left" : "right", cg = hg.nodes[i.id], fg = cg ? tt(
        i,
        cg,
        n,
        t.edges,
        L
      ) : null;
      return i.ports.filter((Qg) => {
        var Wg;
        return (((Wg = fg == null ? void 0 : fg.get(Qg.id)) == null ? void 0 : Wg.side) ?? Qg.side) === gg;
      });
    },
    [X, n, hg.nodes, t.edges, L]
  ), at = ig(
    (i, D, M, E, gg) => {
      if (i === M) return;
      const cg = `${i}:${D}->${M}:${E}`;
      gg != null && gg.has(cg) || Object.values(t.edges).some(
        (Qg) => Qg.sourceId === i && Qg.sourcePortId === D && Qg.targetId === M && Qg.targetPortId === E
      ) || (gg == null || gg.add(cg), g({
        type: "EDGE_CREATE",
        payload: {
          edge: {
            sourceId: i,
            sourcePortId: D,
            targetId: M,
            targetPortId: E
          }
        }
      }));
    },
    [t.edges, g]
  ), gt = ig(() => {
    $g(null), Fg(null), y(null), Rg(!1);
  }, [Rg]), ot = ig(
    (i, D, M = /* @__PURE__ */ new Set()) => {
      for (let E = 0; E < D.length; E++) {
        const gg = D[E];
        if (gg === i.nodeId) continue;
        const cg = t.nodes[gg];
        if (!cg) continue;
        const fg = At(cg, "destination");
        if (fg.length !== 0)
          if (fg.length === 1)
            at(
              i.nodeId,
              i.portId,
              cg.id,
              fg[0].id,
              M
            );
          else {
            y({
              role: "destination",
              node: cg,
              candidatePorts: fg,
              source: i,
              remainingDestNodeIds: D.slice(E + 1)
            });
            return;
          }
      }
      gt();
    },
    [t.nodes, At, at, gt]
  ), nt = ut(() => {
    if (!ng) return null;
    const i = t.nodes[ng.nodeId], D = hg.nodes[ng.nodeId];
    if (!i || !D) return null;
    const E = tt(
      i,
      D,
      n,
      t.edges,
      L
    ).get(ng.portId);
    return E ? { x: E.worldX, y: E.worldY } : {
      x: D.x + D.width / 2,
      y: D.y + D.height / 2
    };
  }, [ng, t.nodes, t.edges, hg.nodes, n, L]), Rt = ig(
    (i, D, M) => {
      if (!Bg) {
        if (!ng) {
          const E = At(i, "source");
          if (E.length === 0) return;
          E.length === 1 ? ($g({ nodeId: i.id, portId: E[0].id }), Fg(tg(D, M)), Kt(D, M)) : y({
            role: "source",
            node: i,
            candidatePorts: E
          });
          return;
        }
        i.id !== ng.nodeId && ot(ng, [i.id]);
      }
    },
    [
      Bg,
      ng,
      At,
      tg,
      ot
    ]
  ), Ft = (i) => {
    if (Bg) {
      if (Bg.role === "source") {
        const D = {
          nodeId: Bg.node.id,
          portId: i.id
        }, M = hg.nodes[Bg.node.id];
        if (M) {
          const gg = tt(
            Bg.node,
            M,
            n,
            t.edges,
            L
          ).get(i.id);
          gg && Fg({ x: gg.worldX, y: gg.worldY });
        }
        $g(D), y(null);
      } else if (Bg.role === "destination" && Bg.source) {
        const D = Bg.source, M = Bg.remainingDestNodeIds || [];
        at(D.nodeId, D.portId, Bg.node.id, i.id), y(null), M.length > 0 ? ot(D, M) : gt();
      }
    }
  };
  Jg(() => {
    const i = (E) => {
      var Qg, Pg, Wg, bg;
      if (E.target instanceof HTMLInputElement || E.target instanceof HTMLTextAreaElement || E.target instanceof HTMLSelectElement || E.target instanceof HTMLElement && E.target.isContentEditable)
        return;
      const gg = E.ctrlKey || E.metaKey, cg = E.key.toLowerCase();
      if (E.key === "Escape") {
        E.preventDefault(), R(null), F.current = null, (ag || Bg || ng) && gt(), g({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (A !== !1 && !gg && !E.altKey) {
        if (cg === "e") {
          E.preventDefault(), Rg(!ag);
          return;
        }
        if (cg === "v") {
          E.preventDefault(), z("select");
          return;
        }
        if (cg === "h") {
          E.preventDefault(), z("pan");
          return;
        }
      }
      if (E.key === "Delete" || E.key === "Backspace") {
        if (ag) return;
        if (E.preventDefault(), s.length > 0) {
          if (b || G || u)
            for (const Lg of s)
              t.nodes[Lg] ? b == null || b(Lg) : t.containers[Lg] ? (Qg = u || b) == null || Qg(Lg) : t.edges[Lg] && (G == null || G(Lg));
          e != null && e.deleteSelection && e.deleteSelection(s), g({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (A !== !1 && e) {
        if (gg && cg === "z") {
          E.preventDefault(), E.shiftKey ? e.redo() : e.undo();
          return;
        }
        if (gg && cg === "y") {
          E.preventDefault(), e.redo();
          return;
        }
        if (gg && cg === "c" && s.length > 0) {
          E.preventDefault(), (Pg = e.copyEntity) == null || Pg.call(e, s);
          return;
        }
        if (gg && cg === "x" && s.length > 0) {
          E.preventDefault(), (Wg = e.cutEntity) == null || Wg.call(e, s), g({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
          return;
        }
        if (gg && cg === "v") {
          E.preventDefault();
          const Lg = (bg = e.pasteEntity) == null ? void 0 : bg.call(e);
          Array.isArray(Lg) && Lg.length > 0 && g({
            type: "SELECTION_CHANGE",
            payload: { selectedIds: Lg }
          });
          return;
        }
      }
      if (E.code === "Space" && (E.preventDefault(), q.current = !0, $(!0)), cg === "f" && !gg) {
        E.preventDefault(), lg(hg);
        return;
      }
      if (gg && cg === "a" && !ag) {
        E.preventDefault();
        const Lg = [
          ...Object.keys(t.nodes),
          ...Object.keys(t.containers)
        ];
        g({ type: "SELECTION_CHANGE", payload: { selectedIds: Lg } });
        return;
      }
      const fg = Object.keys(t.nodes);
      if (!(fg.length === 0 || ag) && E.key === "Tab") {
        E.preventDefault();
        const Lg = s.length > 0 ? fg.indexOf(s[0]) : -1;
        let st;
        E.shiftKey ? st = Lg <= 0 ? fg.length - 1 : Lg - 1 : st = (Lg + 1) % fg.length, g({ type: "SELECTION_CHANGE", payload: { selectedIds: [fg[st]] } });
      }
    }, D = (E) => {
      E.code === "Space" && (q.current = !1, $(!1));
    }, M = () => {
      q.current = !1, $(!1);
    };
    return window.addEventListener("keydown", i), window.addEventListener("keyup", D), window.addEventListener("blur", M), () => {
      window.removeEventListener("keydown", i), window.removeEventListener("keyup", D), window.removeEventListener("blur", M);
    };
  }, [
    t,
    hg,
    s,
    lg,
    g,
    e,
    A,
    b,
    u,
    G,
    ag,
    Bg,
    ng,
    Rg,
    gt
  ]);
  const Ot = ig(
    (i, D, M) => {
      var Lg;
      const E = Ng(), gg = Ng(), cg = i.ports.find((st) => st.id === D), fg = ((Lg = cg == null ? void 0 : cg.label) == null ? void 0 : Lg.toLowerCase()) || "", Qg = fg === "in" || fg.startsWith("in_") || fg.endsWith("_in"), Pg = fg === "out" || fg.startsWith("out_") || fg.endsWith("_out"), bg = Qg ? !0 : Pg ? !1 : n === "BT" && M === "bottom" || n === "TB" && M === "top" || n === "LR" && M === "left" || n === "RL" && M === "right";
      P && r ? (P({
        id: E,
        type: i.type || "FlowTask",
        label: `New ${i.type || "Task"}`,
        parentId: i.parentId ?? null
      }), bg ? r(E, i.id, gg) : r(i.id, E, gg)) : g({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: i,
          position: M,
          portId: D,
          direction: n,
          suggestedNewNodeId: E,
          suggestedNewEdgeId: gg
        }
      }), g({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [E] }
      });
    },
    [n, g, P, r]
  ), zt = ig(
    (i) => {
      const D = Ng(), M = Ng(), E = Ng(), gg = t.nodes[i.sourceId], cg = (gg == null ? void 0 : gg.type) || "FlowTask";
      P && r && G ? (G(i.id), P({
        id: D,
        type: cg,
        label: `New ${cg}`,
        parentId: (gg == null ? void 0 : gg.parentId) ?? null
      }), r(i.sourceId, D, M), r(D, i.targetId, E)) : g({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: i,
          direction: n,
          suggestedNewNodeId: D,
          suggestedNewEdge1Id: M,
          suggestedNewEdge2Id: E
        }
      }), g({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [D] }
      });
    },
    [n, t.nodes, g, P, r, G]
  );
  Jg(() => {
    let i = !1, D = 16 / 9;
    if (W.current) {
      const E = W.current.getBoundingClientRect();
      E.width > 0 && E.height > 0 && (D = E.width / E.height);
    }
    const M = {
      direction: n,
      aspectRatio: D,
      ...C
    };
    return T.execute(t, ug, M).then((E) => {
      i || Mg(E);
    }), () => {
      i = !0;
    };
  }, [t, ug, T, n, C]);
  const Ut = (i) => {
    const D = i.target;
    if (!(D.closest(".sysflow-controls-panel") || D.closest(".sysflow-port-modal-backdrop") || D.closest(".sysflow-drawing-banner")) && (V.current.set(i.pointerId, {
      x: i.clientX,
      y: i.clientY,
      pointerType: i.pointerType
    }), V.current.size === 2)) {
      Eg(), Cg(!1), R(null), F.current = null;
      const M = Array.from(V.current.values()), E = Math.hypot(M[1].x - M[0].x, M[1].y - M[0].y) || 1, gg = (M[0].x + M[1].x) / 2, cg = (M[0].y + M[1].y) / 2, fg = tg(gg, cg);
      O.current = {
        startDist: E,
        startZoom: J.zoom,
        worldMidX: fg.x,
        worldMidY: fg.y
      };
    }
  }, Jt = (i) => {
    if (V.current.has(i.pointerId) && (V.current.set(i.pointerId, {
      x: i.clientX,
      y: i.clientY,
      pointerType: i.pointerType
    }), O.current && V.current.size === 2)) {
      i.stopPropagation();
      const D = Array.from(V.current.values()), M = Math.hypot(D[1].x - D[0].x, D[1].y - D[0].y) || 1, E = (D[0].x + D[1].x) / 2, gg = (D[0].y + D[1].y) / 2, cg = O.current.startZoom * (M / O.current.startDist);
      mg(
        O.current.worldMidX,
        O.current.worldMidY,
        E,
        gg,
        cg
      );
    }
  }, St = (i) => {
    if (V.current.delete(i.pointerId), O.current && V.current.size < 2)
      if (O.current = null, i.pointerType === "touch" && (_g.current = null), V.current.size === 1) {
        const D = Array.from(V.current.values())[0];
        U(D.x, D.y), Cg(!0);
      } else
        Eg(), Cg(!1);
  }, jt = (i) => {
    if (O.current) return;
    const D = i.target, M = D === W.current || D.classList.contains("sysflow-viewport") || D.classList.contains("sysflow-dom-layer") || D.tagName.toLowerCase() === "svg";
    if (Ig(i, M)) {
      i.currentTarget.setPointerCapture(i.pointerId), U(i.clientX, i.clientY), Cg(!0);
      return;
    }
    if (i.button === 0 && M) {
      i.currentTarget.setPointerCapture(i.pointerId);
      const E = tg(i.clientX, i.clientY);
      F.current = { x: i.clientX, y: i.clientY }, Kt(i.clientX, i.clientY), R({
        startX: E.x,
        startY: E.y,
        currentX: E.x,
        currentY: E.y
      }), ag || g({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, $t = (i) => {
    if (!O.current)
      if (i.pointerType !== "touch" && lt(i.clientX, i.clientY), ag && ng && Fg(tg(i.clientX, i.clientY)), Ag.current)
        dg(i.clientX, i.clientY);
      else if (k) {
        const D = tg(i.clientX, i.clientY);
        R(
          (M) => M ? { ...M, currentX: D.x, currentY: D.y } : null
        );
      } else !ag && rg && Sg(i);
  }, _t = (i) => {
    if (qg.current = null, dt(!1), i.pointerType === "touch" && (_g.current = null), i.currentTarget.hasPointerCapture(i.pointerId) && i.currentTarget.releasePointerCapture(i.pointerId), Ag.current && (Eg(), Cg(!1)), k) {
      const D = Math.min(k.startX, k.currentX), M = Math.min(k.startY, k.currentY), E = Math.max(k.startX, k.currentX), gg = Math.max(k.startY, k.currentY), cg = F.current, Qg = (cg ? Math.hypot(i.clientX - cg.x, i.clientY - cg.y) : 0) > 5 || E - D > 4 || gg - M > 4;
      if (ag) {
        if (!Qg)
          gt(), g({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (ng) {
          const Pg = [];
          for (const [Wg, bg] of Object.entries(hg.nodes))
            Wg !== ng.nodeId && bg.x < E && bg.x + bg.width > D && bg.y < gg && bg.y + bg.height > M && Pg.push(Wg);
          Pg.length > 0 && ot(ng, Pg);
        }
      } else if (Qg) {
        const Pg = [];
        for (const [Wg, bg] of Object.entries(hg.nodes))
          bg.x < E && bg.x + bg.width > D && bg.y < gg && bg.y + bg.height > M && Pg.push(Wg);
        for (const [Wg, bg] of Object.entries(hg.containers))
          bg.x < E && bg.x + bg.width > D && bg.y < gg && bg.y + bg.height > M && Pg.push(Wg);
        g({ type: "SELECTION_CHANGE", payload: { selectedIds: Pg } });
      }
      R(null), F.current = null;
    }
    !ag && rg && Zg(i);
  }, qt = m ?? (C == null ? void 0 : C.mode) === "flow", gI = (l ?? m ?? (C == null ? void 0 : C.mode) === "flow") && !ag, tI = Object.values(t.containers), II = I === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", eI = ut(() => ({
    outline: "none",
    ...vI(K),
    ...c
  }), [K, c]);
  return /* @__PURE__ */ yg(
    "div",
    {
      ref: W,
      className: `sysflow-canvas ${II} ${ag ? "sysflow-drawing-edge" : ""} ${_ === "pan" || sg ? "sysflow-tool-pan" : ""} ${og ? "sysflow-is-panning" : ""} ${v}`,
      "data-theme": I,
      style: eI,
      onContextMenu: (i) => i.preventDefault(),
      onPointerDownCapture: Ut,
      onPointerMoveCapture: Jt,
      onPointerUpCapture: St,
      onPointerCancelCapture: St,
      onPointerDown: jt,
      onPointerMove: $t,
      onPointerUp: _t,
      onPointerLeave: () => {
        x === "always" && !rg && !k && !ng && (_g.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ eg(
          YI,
          {
            graph: t,
            registerMeasureElement: Vg,
            nodeTypes: H,
            containerTypes: Z
          }
        ),
        ag && /* @__PURE__ */ eg(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (i) => i.stopPropagation(),
            children: /* @__PURE__ */ eg("span", { children: ng ? `Source: "${((wt = t.nodes[ng.nodeId]) == null ? void 0 : wt.label) || ng.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
          }
        ),
        /* @__PURE__ */ yg(
          "div",
          {
            className: "sysflow-controls-panel",
            onPointerDown: (i) => i.stopPropagation(),
            children: [
              /* @__PURE__ */ eg(
                "button",
                {
                  type: "button",
                  onClick: (i) => {
                    i.currentTarget.blur(), Kg();
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom In (+)",
                  children: "+"
                }
              ),
              /* @__PURE__ */ eg(
                "button",
                {
                  type: "button",
                  onClick: (i) => {
                    i.currentTarget.blur(), Xg();
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom Out (-)",
                  children: "−"
                }
              ),
              /* @__PURE__ */ eg(
                "button",
                {
                  type: "button",
                  onClick: (i) => {
                    i.currentTarget.blur(), lg(hg);
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom to Fit (F)",
                  children: "Fit"
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ yg(
          "div",
          {
            className: "sysflow-viewport",
            style: {
              transform: `translate(${J.x}px, ${J.y}px) scale(${J.zoom})`
            },
            children: [
              k && /* @__PURE__ */ eg(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: `${Math.min(k.startX, k.currentX)}px`,
                    top: `${Math.min(k.startY, k.currentY)}px`,
                    width: `${Math.abs(k.currentX - k.startX)}px`,
                    height: `${Math.abs(k.currentY - k.startY)}px`,
                    backgroundColor: "color-mix(in srgb, var(--sysflow-node-selected, #aa9460) 15%, transparent)",
                    border: "1px dashed var(--sysflow-node-selected, #aa9460)",
                    borderRadius: "2px",
                    pointerEvents: "none",
                    zIndex: 90
                  }
                }
              ),
              ag && nt && It && /* @__PURE__ */ yg("svg", { className: "sysflow-edge-layer", style: { pointerEvents: "none", zIndex: 80 }, children: [
                /* @__PURE__ */ eg(
                  "line",
                  {
                    x1: nt.x,
                    y1: nt.y,
                    x2: It.x,
                    y2: It.y,
                    stroke: "var(--sysflow-edge-selected, #38bdf8)",
                    strokeWidth: 2,
                    strokeDasharray: "6 4"
                  }
                ),
                /* @__PURE__ */ eg(
                  "circle",
                  {
                    cx: nt.x,
                    cy: nt.y,
                    r: 4,
                    fill: "var(--sysflow-edge-selected, #38bdf8)"
                  }
                )
              ] }),
              /* @__PURE__ */ eg(
                "div",
                {
                  className: "sysflow-containers-layer",
                  style: { position: "absolute", zIndex: 1, pointerEvents: "none" },
                  children: tI.map((i) => {
                    const D = hg.containers[i.id];
                    if (!D) return null;
                    const M = Object.values(t.nodes).some((E) => E.parentId === i.id) || Object.values(t.containers).some((E) => E.parentId === i.id);
                    return /* @__PURE__ */ eg(
                      WI,
                      {
                        container: i,
                        layout: D,
                        selected: s.includes(i.id),
                        isHovered: pg === i.id,
                        hasChildren: M,
                        customRenderer: i.type ? Z == null ? void 0 : Z[i.type] : void 0,
                        onToggleCollapse: (E, gg) => {
                          ag || g({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: E, collapsed: gg }
                          });
                        },
                        onPointerDown: (E, gg) => {
                          if (!Ig(gg, !1)) {
                            if (ag) {
                              gg.stopPropagation();
                              return;
                            }
                            wg(E, gg);
                          }
                        },
                        onClick: (E) => {
                          E.stopPropagation(), !(ag || _ === "pan" || q.current) && (vg() || g({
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
              /* @__PURE__ */ eg(
                QI,
                {
                  graph: t,
                  layout: hg,
                  selectedIds: s,
                  direction: n,
                  showArrows: f,
                  routing: h,
                  portOptions: L,
                  enableEdgeQuickAdd: gI,
                  onInsertNodeOnEdge: zt,
                  onEdgeClick: (i) => {
                    ag || g({ type: "SELECTION_CHANGE", payload: { selectedIds: [i] } });
                  }
                }
              ),
              /* @__PURE__ */ eg(
                "div",
                {
                  className: "sysflow-nodes-layer",
                  style: { position: "absolute", zIndex: 10, pointerEvents: "none" },
                  children: Object.values(t.nodes).map((i) => {
                    const D = hg.nodes[i.id];
                    return D ? /* @__PURE__ */ eg(
                      PI,
                      {
                        node: i,
                        layout: D,
                        direction: n,
                        edges: t.edges,
                        portOptions: L,
                        selected: s.includes(i.id),
                        isDrawingEdge: ag,
                        isDrawingSource: (ng == null ? void 0 : ng.nodeId) === i.id,
                        customRenderer: i.type ? H == null ? void 0 : H[i.type] : void 0,
                        enableQuickAdd: qt,
                        onAddConnectedNode: Ot,
                        onPointerDown: (M, E) => {
                          Ig(E, !1) || wg(M, E);
                        },
                        onClick: (M) => {
                          if (M.stopPropagation(), !(_ === "pan" || q.current) && !vg()) {
                            if (ag) {
                              Rt(i, M.clientX, M.clientY);
                              return;
                            }
                            g({
                              type: "SELECTION_CHANGE",
                              payload: { selectedIds: [i.id] }
                            }), o == null || o(i.id, i);
                          }
                        }
                      },
                      i.id
                    ) : null;
                  })
                }
              ),
              !ag && rg && /* @__PURE__ */ eg(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${rg.ghostPosition.x}px, ${rg.ghostPosition.y}px)`,
                    width: `${((Gt = ug.get(rg.draggedEntity.id)) == null ? void 0 : Gt.width) || 200}px`,
                    height: `${((pt = ug.get(rg.draggedEntity.id)) == null ? void 0 : pt.height) || 64}px`
                  },
                  children: /* @__PURE__ */ yg("div", { style: { padding: "8px 12px", fontWeight: 600 }, children: [
                    rg.draggedEntity.label,
                    rg.draggedEntities.length > 1 && /* @__PURE__ */ yg("span", { style: { marginLeft: 8, opacity: 0.75, fontSize: "0.85em" }, children: [
                      "+",
                      rg.draggedEntities.length - 1,
                      " more"
                    ] })
                  ] })
                }
              )
            ]
          }
        ),
        Bg && /* @__PURE__ */ eg(
          "div",
          {
            className: "sysflow-port-modal-backdrop",
            onPointerDown: (i) => i.stopPropagation(),
            onClick: (i) => {
              i.stopPropagation(), y(null);
            },
            children: /* @__PURE__ */ yg(
              "div",
              {
                className: "sysflow-port-modal",
                onClick: (i) => i.stopPropagation(),
                children: [
                  /* @__PURE__ */ yg("div", { className: "sysflow-port-modal-header", children: [
                    /* @__PURE__ */ eg("h4", { style: { margin: 0, fontSize: 15 }, children: Bg.role === "source" ? "Select Source Port" : "Select Destination Port" }),
                    /* @__PURE__ */ yg("span", { style: { fontSize: 12, color: "var(--sysflow-node-subtext)" }, children: [
                      "Node: ",
                      /* @__PURE__ */ eg("strong", { children: Bg.node.label }),
                      Bg.remainingDestNodeIds && Bg.remainingDestNodeIds.length > 0 && /* @__PURE__ */ yg(ft, { children: [
                        " (",
                        Bg.remainingDestNodeIds.length,
                        " more queued)"
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ eg("div", { className: "sysflow-port-modal-list", children: Bg.candidatePorts.map((i) => {
                    var D;
                    return /* @__PURE__ */ yg(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-port-modal-option",
                        onClick: () => Ft(i),
                        children: [
                          /* @__PURE__ */ eg("span", { style: { fontWeight: 600 }, children: i.label }),
                          /* @__PURE__ */ yg("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                            i.side ? `side: ${i.side}` : i.id,
                            (D = i.data) != null && D.busWidth ? ` • ${String(i.data.busWidth)}` : ""
                          ] })
                        ]
                      },
                      i.id
                    );
                  }) }),
                  /* @__PURE__ */ yg("div", { className: "sysflow-port-modal-footer", children: [
                    Bg.role === "destination" && Bg.remainingDestNodeIds && Bg.remainingDestNodeIds.length > 0 && /* @__PURE__ */ eg(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => {
                          const i = Bg.source, D = Bg.remainingDestNodeIds;
                          y(null), ot(i, D);
                        },
                        children: "Skip Node"
                      }
                    ),
                    /* @__PURE__ */ eg(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => y(null),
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
  OI as EdgeRewireStrategy,
  WI as GraphContainer,
  QI as GraphEdgeLayer,
  PI as GraphNode,
  XI as GraphPortLayer,
  LI as ReparentStrategy,
  wI as SugiyamaEngine,
  UI as SysFlowCanvas,
  ZI as WorkerBridge,
  tt as computeEntityPortLocations,
  Zt as pruneDanglingEdges,
  Nt as resolveEffectiveEntityId,
  vI as themeTokensToStyle,
  kI as useCanvasTransform,
  xI as useDragGesture,
  zI as useGraphHistory,
  HI as useMeasurement
};
