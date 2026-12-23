var oI = Object.defineProperty;
var nI = (t, g, e) => g in t ? oI(t, g, { enumerable: !0, configurable: !0, writable: !0, value: e }) : t[g] = e;
var it = (t, g, e) => nI(t, typeof g != "symbol" ? g + "" : g, e);
import { useState as xg, useRef as Gg, useCallback as ig, useEffect as Jg, useMemo as rt } from "react";
import { jsxs as yg, jsx as og, Fragment as yt } from "react/jsx-runtime";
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
    let v = Z.side || "auto";
    if (v !== "auto") {
      h[v].push(Z);
      return;
    }
    if (C === "strict-flow") {
      const M = f.has(Z.id) || Z.label.toLowerCase().includes("in");
      switch (a) {
        case "BT":
          v = M ? "bottom" : "top";
          break;
        case "TB":
          v = M ? "top" : "bottom";
          break;
        case "RL":
          v = M ? "right" : "left";
          break;
        case "LR":
        default:
          v = M ? "left" : "right";
          break;
      }
    } else
      v = CI(
        t.id,
        Z.id,
        f.has(Z.id),
        d,
        o == null ? void 0 : o.nodeLayouts,
        g
      );
    h[v].push(Z);
  }), C === "perimeter-optimized" && (o != null && o.nodeLayouts) && sI(h, t.id, d, o.nodeLayouts);
  const L = (Z, v) => {
    const M = Z.length;
    Z.forEach((s, I) => {
      let K = 0, c = 0;
      v === "left" || v === "right" ? (c = g.height / (M + 1) * (I + 1), K = v === "left" ? 0 : g.width) : (K = g.width / (M + 1) * (I + 1), c = v === "top" ? 0 : g.height), B.set(s.id, {
        portId: s.id,
        side: v,
        localX: K,
        localY: c,
        worldX: g.x + K,
        worldY: g.y + c
      });
    });
  };
  return L(h.left, "left"), L(h.right, "right"), L(h.top, "top"), L(h.bottom, "bottom"), B;
}
function Lt(t) {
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
class mt {
  /**
   * Brandes-Kopf secondary-axis coordinate assignment.
   * Returns top-left secondary-axis coordinates for every node (including dummies).
   */
  static assignBrandesKopf(g) {
    const { layers: e, adjList: A, inAdjList: o, dummyIds: B, getBreadth: a, secondaryGap: n, getGap: C, sameGroup: d } = g, h = /* @__PURE__ */ new Map();
    if (e.length === 0) return h;
    const f = /* @__PURE__ */ new Map();
    e.forEach((l) => l.forEach((w, S) => f.set(w, S)));
    const L = (l, w) => B.has(l) && B.has(w), Z = /* @__PURE__ */ new Set();
    for (let l = 0; l < e.length - 1; l++) {
      const w = e[l], S = e[l + 1];
      let N = 0, r = 0;
      for (let b = 0; b < S.length; b++) {
        const u = S[b];
        let G = null;
        if (B.has(u)) {
          for (const k of o.get(u) || [])
            if (L(k, u)) {
              G = k;
              break;
            }
        }
        if (b === S.length - 1 || G !== null) {
          const k = G !== null ? f.get(G) : w.length - 1;
          for (let Y = r; Y <= b; Y++) {
            const Q = S[Y];
            for (const V of o.get(Q) || []) {
              const p = f.get(V);
              p !== void 0 && (p < N || p > k) && !L(V, Q) && Z.add(`${V}->${Q}`);
            }
          }
          r = b + 1, N = k;
        }
      }
    }
    const v = (l, w) => Z.has(`${l}->${w}`) || Z.has(`${w}->${l}`), M = (l, w) => {
      const S = C ? C(l, w) : n;
      return a(l) / 2 + S + a(w) / 2;
    }, s = (l, w) => {
      const S = l === "down" ? [...e] : [...e].reverse(), N = w === "left" ? S : S.map((p) => [...p].reverse()), r = l === "down" ? o : A, b = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map();
      N.forEach((p, R) => {
        p.forEach((J, _) => {
          b.set(J, _), u.set(J, R);
        });
      });
      const G = /* @__PURE__ */ new Map(), k = /* @__PURE__ */ new Map();
      for (const p of N)
        for (const R of p)
          G.set(R, R), k.set(R, R);
      for (let p = 1; p < N.length; p++) {
        const R = new Set(N[p - 1]);
        let J = -1;
        for (const _ of N[p]) {
          const Ig = Array.from(r.get(_) || []).filter((Dg) => R.has(Dg)).sort((Dg, Sg) => b.get(Dg) - b.get(Sg)), U = Ig.length;
          if (U === 0) continue;
          const dg = Math.floor((U - 1) / 2), Hg = Math.floor(U / 2), mg = dg === Hg ? [dg] : [dg, Hg];
          if (d && mg.length === 2) {
            const Dg = Ig[mg[0]], Sg = Ig[mg[1]];
            d(_, Sg) && !d(_, Dg) && mg.reverse();
          }
          for (const Dg of mg) {
            const Sg = Ig[Dg], Xg = b.get(Sg);
            if (k.get(_) === _ && !v(Sg, _) && J < Xg) {
              k.set(Sg, _), G.set(_, G.get(Sg)), k.set(_, G.get(_)), J = Xg;
              break;
            }
          }
        }
      }
      const Y = /* @__PURE__ */ new Map(), Q = (p) => {
        if (Y.has(p)) return;
        Y.set(p, 0);
        let R = p;
        do {
          const J = b.get(R);
          if (J > 0) {
            const _ = N[u.get(R)][J - 1], Ig = G.get(_);
            Q(Ig);
            const U = M(_, R);
            Y.set(p, Math.max(Y.get(p), Y.get(Ig) + U));
          }
          R = k.get(R);
        } while (R !== p);
      };
      for (const p of N)
        for (const R of p)
          G.get(R) === R && Q(R);
      const V = /* @__PURE__ */ new Map();
      for (const p of N)
        for (const R of p) {
          const J = Y.get(G.get(R));
          V.set(R, w === "left" ? J : -J);
        }
      return V;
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
      const N = S - w;
      N < K && (K = N, c = l);
    }
    const m = (c.minL + c.maxR) / 2;
    for (const l of I) {
      const S = l.maxR - l.minL <= K + 1 ? l.hDir === "left" ? c.minL - l.minL : c.maxR - l.maxR : m - (l.minL + l.maxR) / 2;
      if (S !== 0)
        for (const [N, r] of l.centers.entries())
          l.centers.set(N, r + S);
    }
    for (const l of e)
      for (const w of l) {
        const S = I.map((r) => r.centers.get(w)).sort((r, b) => r - b), N = (S[1] + S[2]) / 2;
        h.set(w, N - a(w) / 2);
      }
    return h;
  }
  static assignDynamicPortSides(g, e, A) {
    var B, a;
    const o = (n) => e[n] || A[n];
    for (const n of Object.values(g.edges)) {
      const C = o(n.sourceId), d = o(n.targetId);
      if (!C || !d) continue;
      const h = g.nodes[n.sourceId] || g.containers[n.sourceId], f = g.nodes[n.targetId] || g.containers[n.targetId], L = d.x + d.width / 2 - (C.x + C.width / 2), Z = d.y + d.height / 2 - (C.y + C.height / 2), v = Math.abs(L) > Math.abs(Z) * 1.25, M = (B = h == null ? void 0 : h.ports) == null ? void 0 : B.find((I) => I.id === n.sourcePortId);
      M && (!M.side || M.side === "auto") && (v ? M.side = L >= 0 ? "right" : "left" : M.side = Z >= 0 ? "bottom" : "top");
      const s = (a = f == null ? void 0 : f.ports) == null ? void 0 : a.find((I) => I.id === n.targetPortId);
      s && (!s.side || s.side === "auto") && (v ? s.side = L >= 0 ? "left" : "right" : s.side = Z >= 0 ? "top" : "bottom");
    }
  }
}
const kt = 22, xt = 18, Ht = 38, ht = 210, Et = 36, iI = 180, dI = 54, Dt = 260, Yt = 160;
class bt {
  static execute(g, e, A) {
    var s;
    const o = {}, B = {}, a = (I) => {
      var m, l, w, S, N;
      const K = !!g.containers[I], c = !!((m = g.containers[I]) != null && m.collapsed);
      return K && c ? { width: ht, height: Et } : K && !c ? {
        width: ((l = A.get(I)) == null ? void 0 : l.width) || Dt,
        height: ((w = A.get(I)) == null ? void 0 : w.height) || Yt
      } : {
        width: ((S = A.get(I)) == null ? void 0 : S.width) || iI,
        height: ((N = A.get(I)) == null ? void 0 : N.height) || dI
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
    const C = bt.getContainerDepths(g), d = Object.keys(g.containers).sort(
      (I, K) => (C.get(K) || 0) - (C.get(I) || 0)
    ), h = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map(), L = (I) => h.has(I) ? h.get(I) : a(I);
    for (const I of d) {
      if (!!((s = g.containers[I]) != null && s.collapsed)) {
        h.set(I, {
          width: ht,
          height: Et
        });
        continue;
      }
      const c = n.get(I) || [];
      if (c.length === 0) {
        h.set(I, {
          width: Dt,
          height: Yt
        });
        continue;
      }
      const m = e.arrange(I, c, g, L);
      for (const S of m.boxes)
        f.set(S.id, S);
      const l = Math.max(m.width + kt * 2, ht), w = m.height + Ht + xt * 2;
      h.set(I, { width: l, height: w });
    }
    const Z = n.get(null) || [];
    let v = [];
    Z.length > 0 && (v = e.arrange(null, Z, g, L).boxes.map((K) => ({
      ...K,
      localX: K.localX + 60,
      localY: K.localY + 60
    })));
    const M = (I, K, c, m, l) => {
      var N;
      const w = !!g.containers[I], S = { id: I, x: K, y: c, width: m, height: l };
      if (w) {
        if (B[I] = S, (N = g.containers[I]) != null && N.collapsed) return;
        const r = K + kt, b = c + Ht + xt, u = n.get(I) || [];
        for (const G of u) {
          const k = f.get(G);
          k && M(
            G,
            r + k.localX,
            b + k.localY,
            k.width,
            k.height
          );
        }
      } else
        o[I] = S;
    };
    for (const I of v)
      M(I.id, I.localX, I.localY, I.width, I.height);
    return mt.assignDynamicPortSides(g, o, B), { nodes: o, containers: B };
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
const zg = 32, Qt = 24;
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
    const A = g.reduce((f, L) => f + L.width * L.height, 0), o = Math.max(...g.map((f) => f.width)), B = [...g].sort((f, L) => L.width - f.width), a = /* @__PURE__ */ new Set(), n = g.reduce((f, L) => f + L.width, 0) + (g.length - 1) * zg;
    a.add(n), a.add(o);
    const C = Math.max(o, Math.sqrt(A * e));
    a.add(C), a.add(C * 0.85), a.add(C * 1.15);
    const d = Math.min(g.length, 6);
    for (let f = 2; f <= d; f++) {
      let L = 0;
      for (let Z = 0; Z < f && Z < B.length; Z++)
        L += B[Z].width;
      L += (f - 1) * zg, L >= o && a.add(L);
    }
    let h = null;
    for (const f of a) {
      const L = this.simulateSkylinePacking(g, f), Z = L.width * L.height, v = Math.max(0, Z - A), M = L.width / Math.max(1, L.height), s = Math.abs(Math.log(M / e)), I = v / A * 2 + s * 0.25;
      L.score = I, (!h || I < h.score) && (h = L);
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
        const I = Math.max(...o.map((c) => c.y)), K = I === 0 ? 0 : I + Qt;
        B.push({ id: C.id, localX: 0, localY: K, width: C.width, height: C.height }), o.length = 0, o.push({ x: 0, width: C.width + zg, y: K + C.height }), e > C.width + zg && o.push({
          x: C.width + zg,
          width: e - (C.width + zg),
          y: 0
        });
        continue;
      }
      const f = o[h].x, L = d === 0 ? 0 : d + Qt;
      B.push({ id: C.id, localX: f, localY: L, width: C.width, height: C.height });
      const Z = C.width + zg, v = L + C.height, M = { x: f, width: Z, y: v }, s = [];
      for (const I of o)
        I.x + I.width <= f || I.x >= f + Z ? s.push(I) : (I.x < f && s.push({ x: I.x, width: f - I.x, y: I.y }), I.x + I.width > f + Z && s.push({
          x: f + Z,
          width: I.x + I.width - (f + Z),
          y: I.y
        }));
      s.push(M), s.sort((I, K) => I.x - K.x), o.length = 0, o.push(...s);
    }
    const a = Math.max(...B.map((C) => C.localX + C.width), 0), n = Math.max(...B.map((C) => C.localY + C.height), 0);
    return { width: a, height: n, boxes: B, score: 0 };
  }
}
class Kt {
  static decouple(g, e) {
    const A = Object.values(g.edges).filter(
      (o) => e.has(o.sourceId) && e.has(o.targetId)
    );
    return Kt.decoupleSubgraph(Array.from(e), A);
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
      for (const L of g)
        n.set(L, 0), C.set(L, []);
      for (const [L, Z] of e.entries()) {
        n.set(L, Z.size);
        for (const v of Z)
          (a = C.get(v)) == null || a.push(L);
      }
      const d = /* @__PURE__ */ new Map(), h = g.filter((L) => (n.get(L) || 0) === 0);
      for (const L of h) d.set(L, 0);
      for (; h.length > 0; ) {
        const L = h.shift(), Z = d.get(L) || 0;
        for (const v of C.get(L) || []) {
          d.set(v, Math.max(d.get(v) || 0, Z + 1));
          const M = (n.get(v) || 1) - 1;
          n.set(v, M), M === 0 && h.push(v);
        }
      }
      let f = 0;
      for (const L of d.values()) f = Math.max(f, L);
      for (const L of g) {
        const Z = d.get(L) ?? f;
        o.set(L, f - Z);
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
          const L = (n.get(f) || 1) - 1;
          n.set(f, L), L === 0 && C.push(f);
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
const rI = 70, Lg = 28, Xt = 48, Pt = 60, Fg = 22, Ug = 18, dt = 38, at = 210, lI = 36, aI = 260, uI = 160, BI = 180, hI = 54;
class fI {
  static execute(g, e, A = {}) {
    const o = {}, B = {}, a = A.direction ?? "TB", n = a === "TB" || a === "BT", C = bI(g), d = [], h = /* @__PURE__ */ new Set();
    for (const I of Object.keys(g.nodes))
      Nt(I, g) || (d.push(I), h.add(I));
    for (const [I, K] of Object.entries(g.containers)) {
      if (Nt(I, g)) continue;
      const c = C.get(I) || [];
      (K.collapsed || c.length === 0) && (d.push(I), h.add(I));
    }
    if (d.length === 0)
      return { nodes: o, containers: B };
    const f = (I) => {
      var c, m, l, w;
      const K = g.containers[I];
      return K ? K.collapsed ? { width: at, height: lI } : {
        width: ((c = e.get(I)) == null ? void 0 : c.width) || aI,
        height: ((m = e.get(I)) == null ? void 0 : m.height) || uI
      } : {
        width: ((l = e.get(I)) == null ? void 0 : l.width) || BI,
        height: ((w = e.get(I)) == null ? void 0 : w.height) || hI
      };
    }, L = [], Z = /* @__PURE__ */ new Set();
    for (const I of Object.values(g.edges)) {
      const K = Wt(I.sourceId, h, C, g), c = Wt(I.targetId, h, C, g);
      if (K && c && K !== c) {
        const m = `${K}->${c}`;
        Z.has(m) || (Z.add(m), L.push({ sourceId: K, targetId: c }));
      }
    }
    const v = mI(d, L, g);
    let M = Pt, s = Pt;
    for (const I of v) {
      const K = new Set(I), c = L.filter(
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
          x: M + l.localX,
          y: s + l.localY,
          width: l.width,
          height: l.height
        };
      for (const l of m.containerBoxes)
        B[l.id] = {
          id: l.id,
          x: M + l.localX,
          y: s + l.localY,
          width: l.width,
          height: l.height
        };
      n ? M += m.width + Xt : s += m.height + Xt;
    }
    return mt.assignDynamicPortSides(g, o, B), { nodes: o, containers: B };
  }
}
function yI(t, g, e, A, o, B) {
  const a = B.direction ?? "TB", n = a === "TB" || a === "BT", C = a === "BT" || a === "RL", { adjList: d } = Kt.decoupleSubgraph(t, g), h = cI.assignLayers(
    t,
    d,
    C ? "alap" : "asap"
  ), f = /* @__PURE__ */ new Map();
  for (const [y, x] of h.entries())
    for (const E of x) f.set(E, y);
  const L = /* @__PURE__ */ new Set();
  for (const y of g)
    L.add(y.sourceId), L.add(y.targetId);
  const Z = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map();
  for (const y of t) {
    if (!L.has(y)) continue;
    const x = f.get(y);
    for (const E of Yg(y, e, Z)) {
      const X = v.get(E);
      X ? (X.minR = Math.min(X.minR, x), X.maxR = Math.max(X.maxR, x)) : v.set(E, { minR: x, maxR: x });
    }
  }
  for (const y of t) {
    if (L.has(y)) continue;
    const x = Yg(y, e, Z);
    if (x.length === 0) continue;
    let E = null;
    for (let P = x.length - 1; P >= 0; P--) {
      const F = v.get(x[P]);
      if (F) {
        E = C ? F.maxR : F.minR;
        break;
      }
    }
    const X = f.get(y);
    if (E !== null && E !== X) {
      const P = h.get(X);
      if (P) {
        const F = P.indexOf(y);
        F !== -1 && P.splice(F, 1), P.length === 0 && h.delete(X);
      }
      h.has(E) || h.set(E, []), h.get(E).push(y), f.set(y, E);
    }
  }
  const M = /* @__PURE__ */ new Set(), s = /* @__PURE__ */ new Map(), I = /* @__PURE__ */ new Map(), K = /* @__PURE__ */ new Map(), c = (y) => {
    I.has(y) || I.set(y, /* @__PURE__ */ new Set()), K.has(y) || K.set(y, /* @__PURE__ */ new Set());
  };
  for (const y of t) c(y);
  let m = 0;
  for (const [y, x] of d.entries()) {
    const E = f.get(y);
    for (const X of x) {
      const P = f.get(X);
      if (P - E <= 1)
        I.get(y).add(X), K.get(X).add(y);
      else {
        const F = SI(y, X, e, s), q = F.length > 0 ? F[F.length - 1] : null;
        let O = y;
        const ng = m++;
        for (let gg = E + 1; gg < P; gg++) {
          const eg = `__dummy_${ng}_${gg}`;
          M.add(eg), s.set(eg, q), c(eg), h.has(gg) || h.set(gg, []), h.get(gg).push(eg), f.set(eg, gg), I.get(O).add(eg), K.get(eg).add(O), O = eg;
        }
        I.get(O).add(X), K.get(X).add(O);
      }
    }
  }
  const l = Array.from(h.keys()).sort((y, x) => y - x), w = /* @__PURE__ */ new Map();
  for (const y of l) {
    const x = h.get(y) || [], E = /* @__PURE__ */ new Map();
    x.forEach((X, P) => E.set(X, P)), w.set(
      y,
      ft(x, E, e, s)
    );
  }
  for (let y = 0; y < 4; y++) {
    for (let x = 1; x < l.length; x++) {
      const E = l[x - 1], X = l[x], P = /* @__PURE__ */ new Map();
      w.get(E).forEach((ng, gg) => P.set(ng, gg));
      const F = /* @__PURE__ */ new Map();
      x + 1 < l.length && w.get(l[x + 1]).forEach((ng, gg) => F.set(ng, gg));
      const q = w.get(X), O = /* @__PURE__ */ new Map();
      q.forEach((ng, gg) => {
        const eg = Array.from(K.get(ng) || []).filter((tg) => P.has(tg)), Ag = Array.from(I.get(ng) || []).filter((tg) => F.has(tg));
        if (eg.length > 0 && Ag.length > 0) {
          const tg = eg.reduce((z, $) => z + P.get($), 0) / eg.length, T = Ag.reduce((z, $) => z + F.get($), 0) / Ag.length;
          O.set(ng, tg * 0.8 + T * 0.2);
        } else eg.length > 0 ? O.set(
          ng,
          eg.reduce((tg, T) => tg + P.get(T), 0) / eg.length
        ) : Ag.length > 0 ? O.set(
          ng,
          Ag.reduce((tg, T) => tg + F.get(T), 0) / Ag.length
        ) : O.set(ng, gg);
      }), w.set(
        X,
        ft(q, O, e, s)
      );
    }
    for (let x = l.length - 2; x >= 0; x--) {
      const E = l[x + 1], X = l[x], P = /* @__PURE__ */ new Map();
      w.get(E).forEach((ng, gg) => P.set(ng, gg));
      const F = /* @__PURE__ */ new Map();
      x - 1 >= 0 && w.get(l[x - 1]).forEach((ng, gg) => F.set(ng, gg));
      const q = w.get(X), O = /* @__PURE__ */ new Map();
      q.forEach((ng, gg) => {
        const eg = Array.from(I.get(ng) || []).filter((tg) => P.has(tg)), Ag = Array.from(K.get(ng) || []).filter((tg) => F.has(tg));
        if (eg.length > 0 && Ag.length > 0) {
          const tg = eg.reduce((z, $) => z + P.get($), 0) / eg.length, T = Ag.reduce((z, $) => z + F.get($), 0) / Ag.length;
          O.set(ng, tg * 0.8 + T * 0.2);
        } else eg.length > 0 ? O.set(
          ng,
          eg.reduce((tg, T) => tg + P.get(T), 0) / eg.length
        ) : Ag.length > 0 ? O.set(
          ng,
          Ag.reduce((tg, T) => tg + F.get(T), 0) / Ag.length
        ) : O.set(ng, gg);
      }), w.set(
        X,
        ft(q, O, e, s)
      );
    }
  }
  const S = l.map((y) => w.get(y)), N = Math.max(0, (B.channelSpacing ?? Lg) - Lg), r = (y) => {
    if (M.has(y)) return N;
    const x = o(y);
    return n ? x.width : x.height;
  }, b = n ? Fg : dt + Ug, u = (y, x) => {
    const E = Yg(y, e, s), X = Yg(x, e, s);
    let P = 0;
    for (; P < E.length && P < X.length && E[P] === X[P]; )
      P++;
    const F = E.length - P + (X.length - P);
    return (M.has(y) || M.has(x) ? Lg / 2 : Lg) + F * b;
  }, G = (y, x) => {
    const E = Yg(y, e, s), X = Yg(x, e, s);
    return E.length > 0 && X.length > 0 && E[0] === X[0];
  }, k = mt.assignBrandesKopf({
    layers: S,
    adjList: I,
    inAdjList: K,
    dummyIds: M,
    getBreadth: r,
    secondaryGap: Lg,
    getGap: u,
    sameGroup: G
  }), Q = (C ? [...l].reverse() : l).filter(
    (y) => (w.get(y) || []).some((x) => !M.has(x))
  ), V = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map(), R = /* @__PURE__ */ new Map();
  for (let y = 0; y < Q.length; y++) {
    const x = Q[y];
    for (const E of w.get(x) || [])
      if (!M.has(E)) {
        R.set(E, y);
        for (const X of Yg(E, e, s)) {
          const P = V.get(X);
          P ? (P.minPIdx = Math.min(P.minPIdx, y), P.maxPIdx = Math.max(P.maxPIdx, y)) : V.set(X, { minPIdx: y, maxPIdx: y }), p.has(X) || p.set(X, []), p.get(X).push(E);
        }
      }
  }
  const J = Q.map(
    (y) => (w.get(y) || []).filter((x) => !M.has(x))
  ), _ = KI(e), Ig = Array.from(V.keys()).sort(
    (y, x) => (_.get(x) || 0) - (_.get(y) || 0)
  ), U = n ? Fg : dt + Ug, dg = n ? Fg : Ug, Hg = n ? at : 0, mg = (y) => {
    let x = 1 / 0, E = -1 / 0;
    for (const F of A.get(y) || [])
      if (V.has(F)) {
        const q = mg(F);
        x = Math.min(x, q.left), E = Math.max(E, q.right);
      } else if (k.has(F)) {
        const q = k.get(F);
        x = Math.min(x, q), E = Math.max(E, q + r(F));
      }
    const X = x - U, P = Math.max(E + dg, X + Hg);
    return { left: X, right: P };
  }, Dg = (y, x) => {
    const E = Yg(y, e, s);
    let X = 0;
    for (; X < E.length && X < x.length && E[X] === x[X]; )
      X++;
    return X < E.length ? E[X] : null;
  }, Sg = (y, x) => {
    const E = Dg(y, x);
    if (E && V.has(E))
      return mg(E);
    const X = k.get(y) ?? 0;
    return { left: X, right: X + r(y) };
  }, Xg = /* @__PURE__ */ new Map();
  for (let y = 0; y < 3; y++)
    for (const x of Ig) {
      const E = V.get(x), X = p.get(x), P = new Set(X), F = [...Yg(x, e, Xg), x];
      let q = 0, O = mg(x);
      for (let gg = E.minPIdx; gg <= E.maxPIdx; gg++) {
        const eg = J[gg], Ag = eg.findIndex((tg) => P.has(tg));
        if (!(Ag <= 0))
          for (let tg = 0; tg < Ag; tg++) {
            const T = eg[tg], z = Sg(T, F);
            q = Math.max(q, z.right + Lg - O.left);
          }
      }
      if (q > 0) {
        for (const gg of X)
          k.set(gg, (k.get(gg) ?? 0) + q);
        O = mg(x);
      }
      const ng = /* @__PURE__ */ new Set();
      for (let gg = E.minPIdx; gg <= E.maxPIdx; gg++) {
        const eg = J[gg];
        let Ag = -1;
        for (let T = eg.length - 1; T >= 0; T--)
          if (P.has(eg[T])) {
            Ag = T;
            break;
          }
        if (Ag === -1 || Ag === eg.length - 1) continue;
        let tg = O.right + Lg;
        for (let T = Ag + 1; T < eg.length; T++) {
          const z = eg[T], $ = Dg(z, F);
          if ($ && V.has($)) {
            if (!ng.has($)) {
              ng.add($);
              const ag = mg($);
              if (ag.left < tg) {
                const pg = tg - ag.left;
                for (const Kg of p.get($) || [])
                  k.set(Kg, (k.get(Kg) ?? 0) + pg);
              }
            }
            const wg = mg($);
            tg = Math.max(tg, wg.right + Lg);
          } else {
            const wg = k.get(z) ?? 0;
            wg < tg ? (k.set(z, tg), tg += r(z) + Lg) : tg = wg + r(z) + Lg;
          }
        }
      }
    }
  for (const y of Ig) {
    const x = (A.get(y) || []).filter(
      (T) => V.has(T) || k.has(T)
    );
    if (x.length <= 1) continue;
    const E = (T) => {
      if (V.has(T)) return mg(T);
      const z = k.get(T);
      return { left: z, right: z + r(T) };
    }, X = (T) => {
      if (V.has(T)) return V.get(T);
      const z = R.get(T);
      return { minPIdx: z, maxPIdx: z };
    }, P = (T, z) => {
      if (!(Math.abs(z) < 1e-6))
        if (V.has(T))
          for (const $ of p.get(T) || [])
            k.set($, (k.get($) ?? 0) + z);
        else
          k.set(T, (k.get(T) ?? 0) + z);
    };
    let F = 1 / 0, q = -1 / 0;
    for (const T of x) {
      const z = E(T);
      F = Math.min(F, z.left), q = Math.max(q, z.right);
    }
    const O = (T) => {
      let z = -1 / 0, $ = 1 / 0;
      for (const wg of T) {
        const ag = E(wg), pg = X(wg);
        z = Math.max(z, F - ag.left), $ = Math.min($, q - ag.right);
        for (const Kg of x) {
          if (T.has(Kg)) continue;
          const Eg = X(Kg);
          if (Eg.maxPIdx < pg.minPIdx || Eg.minPIdx > pg.maxPIdx) continue;
          const kg = E(Kg);
          kg.right <= ag.left + 1e-6 ? z = Math.max(z, kg.right + Lg - ag.left) : kg.left >= ag.right - 1e-6 && ($ = Math.min($, kg.left - Lg - ag.right));
        }
      }
      return { minDelta: z, maxDelta: $ };
    }, ng = new Set(x), gg = (T) => {
      var $, wg;
      let z = T;
      for (; z; ) {
        if (ng.has(z)) return z;
        z = (($ = e.nodes[z]) == null ? void 0 : $.parentId) ?? ((wg = e.containers[z]) == null ? void 0 : wg.parentId) ?? null;
      }
      return null;
    }, eg = /* @__PURE__ */ new Map();
    for (const T of x) eg.set(T, /* @__PURE__ */ new Set());
    for (const T of g) {
      const z = gg(T.sourceId), $ = gg(T.targetId);
      z && $ && z !== $ && (eg.get(z).add($), eg.get($).add(z));
    }
    for (let T = 0; T < 2; T++)
      for (const z of x) {
        const $ = Array.from(eg.get(z) || []);
        if ($.length === 0) continue;
        const wg = $.reduce((kg, Ng) => {
          const Og = E(Ng);
          return kg + (Og.left + Og.right) / 2;
        }, 0) / $.length, ag = E(z), pg = wg - (ag.left + ag.right) / 2, { minDelta: Kg, maxDelta: Eg } = O(/* @__PURE__ */ new Set([z]));
        Kg <= Eg && P(z, Math.max(Kg, Math.min(Eg, pg)));
      }
    const Ag = /* @__PURE__ */ new Set(), tg = [];
    for (const T of x) {
      if (Ag.has(T)) continue;
      const z = [], $ = [T];
      for (Ag.add(T); $.length > 0; ) {
        const wg = $.shift();
        z.push(wg);
        for (const ag of eg.get(wg) || [])
          Ag.has(ag) || (Ag.add(ag), $.push(ag));
      }
      tg.push(z);
    }
    if (tg.length > 1) {
      const T = (pg) => pg.reduce(
        (Kg, Eg) => {
          var kg;
          return Kg + (V.has(Eg) && ((kg = p.get(Eg)) == null ? void 0 : kg.length) || 1);
        },
        0
      );
      tg.sort((pg, Kg) => T(Kg) - T(pg));
      const z = tg[0], $ = (pg) => {
        let Kg = 1 / 0, Eg = -1 / 0;
        for (const kg of pg) {
          const Ng = E(kg);
          Kg = Math.min(Kg, Ng.left), Eg = Math.max(Eg, Ng.right);
        }
        return (Kg + Eg) / 2;
      }, wg = $(z), ag = tg.slice(1).sort(
        (pg, Kg) => Math.abs($(pg) - wg) - Math.abs($(Kg) - wg)
      );
      for (const pg of ag) {
        const Kg = wg - $(pg), { minDelta: Eg, maxDelta: kg } = O(new Set(pg));
        if (Eg <= kg) {
          const Ng = Math.max(Eg, Math.min(kg, Kg));
          for (const Og of pg)
            P(Og, Ng);
        }
      }
    }
  }
  const rg = /* @__PURE__ */ new Map();
  for (const y of J)
    for (const x of y) rg.set(x, /* @__PURE__ */ new Set());
  for (const y of g)
    rg.has(y.sourceId) && rg.has(y.targetId) && (rg.get(y.sourceId).add(y.targetId), rg.get(y.targetId).add(y.sourceId));
  for (let y = 0; y < 2; y++)
    for (let x = 0; x < J.length; x++) {
      const E = J[x];
      for (let X = 0; X < E.length; X++) {
        const P = E[X];
        if (Yg(P, e, s).length > 0) continue;
        const F = Array.from(rg.get(P) || []);
        if (F.length === 0) continue;
        const q = k.get(P), O = r(P), ng = F.reduce((Ag, tg) => {
          const T = k.get(tg);
          return Ag + T + r(tg) / 2;
        }, 0) / F.length;
        let gg = -1 / 0, eg = 1 / 0;
        if (X > 0) {
          const Ag = Sg(E[X - 1], []);
          gg = Math.max(gg, Ag.right + Lg);
        }
        if (X < E.length - 1) {
          const Ag = Sg(E[X + 1], []);
          eg = Math.min(eg, Ag.left - Lg);
        }
        for (const Ag of Ig) {
          const tg = V.get(Ag);
          if (x < tg.minPIdx || x > tg.maxPIdx) continue;
          const T = mg(Ag);
          T.right <= q + 1e-6 ? gg = Math.max(gg, T.right + Lg) : T.left >= q + O - 1e-6 && (eg = Math.min(eg, T.left - Lg));
        }
        if (gg <= eg - O) {
          const Ag = ng - O / 2;
          k.set(P, Math.max(gg, Math.min(eg - O, Ag)));
        }
      }
    }
  const cg = Lg * 2, ug = [];
  for (const y of J)
    for (const x of y) {
      const E = k.get(x);
      ug.push({ left: E, right: E + r(x) });
    }
  for (const y of Ig)
    ug.push(mg(y));
  if (ug.length > 0) {
    ug.sort((x, E) => x.left - E.left);
    const y = [{ ...ug[0] }];
    for (let x = 1; x < ug.length; x++) {
      const E = ug[x], X = y[y.length - 1];
      E.left <= X.right + cg ? X.right = Math.max(X.right, E.right) : y.push({ ...E });
    }
    if (y.length > 1) {
      const x = [0];
      let E = 0;
      for (let X = 1; X < y.length; X++)
        E += y[X].left - y[X - 1].right - cg, x.push(E);
      for (const X of J)
        for (const P of X) {
          const F = k.get(P);
          let q = y.length - 1;
          for (let O = 0; O < y.length; O++)
            if (F >= y[O].left - 1e-6 && F <= y[O].right + 1e-6) {
              q = O;
              break;
            }
          x[q] > 0 && k.set(P, F - x[q]);
        }
    }
  }
  const Vg = /* @__PURE__ */ new Map(), fg = /* @__PURE__ */ new Map();
  let vg = 0, jg = 0;
  const Mg = (y, x) => {
    const E = [], X = x ? n ? dt + Ug : Fg : n ? Ug : Fg;
    for (const P of J[y]) {
      const F = Yg(P, e, s);
      let q = 0, O = null;
      for (const ng of F) {
        const gg = V.get(ng);
        (x ? (gg == null ? void 0 : gg.minPIdx) === y : (gg == null ? void 0 : gg.maxPIdx) === y) && (q++, O || (O = ng));
      }
      if (O) {
        const ng = mg(O);
        E.push({ left: ng.left, right: ng.right, extra: q * X });
      } else {
        const ng = k.get(P) ?? 0;
        E.push({ left: ng, right: ng + r(P), extra: 0 });
      }
    }
    return E;
  };
  let lg = [];
  const Tg = 24;
  for (let y = 0; y < Q.length; y++) {
    const x = J[y], E = Mg(y, !0);
    if (y > 0) {
      let F = rI;
      for (const q of lg)
        for (const O of E)
          q.left < O.right + Lg && q.right + Lg > O.left && (F = Math.max(
            F,
            q.extra + O.extra + Tg
          ));
      vg = jg + F;
    }
    let X = !1;
    for (const F of x)
      for (const q of Yg(F, e, s)) {
        const O = V.get(q);
        !n && (O == null ? void 0 : O.minPIdx) === y && (O == null ? void 0 : O.maxPIdx) === y && (X = !0);
      }
    let P = X ? Math.max(0, at - Fg * 2) : 0;
    for (const F of x) {
      const q = o(F), O = n ? q.height : q.width, ng = k.get(F) ?? 0, gg = {
        id: F,
        localX: n ? ng : vg,
        localY: n ? vg : ng,
        width: q.width,
        height: q.height
      };
      e.containers[F] ? fg.set(F, gg) : Vg.set(F, gg), P = Math.max(P, O);
    }
    jg = vg + P, lg = Mg(y, !1);
  }
  for (const y of Ig) {
    const x = A.get(y) || [];
    if (x.length === 0) continue;
    let E = 1 / 0, X = 1 / 0, P = -1 / 0, F = -1 / 0;
    for (const q of x) {
      const O = Vg.get(q) || fg.get(q);
      O && (E = Math.min(E, O.localX), X = Math.min(X, O.localY), P = Math.max(P, O.localX + O.width), F = Math.max(F, O.localY + O.height));
    }
    Number.isFinite(E) && fg.set(y, {
      id: y,
      localX: E - Fg,
      localY: X - dt - Ug,
      width: Math.max(P - E + Fg * 2, at),
      height: F - X + dt + Ug * 2
    });
  }
  const Cg = [...Vg.values(), ...fg.values()], $g = Math.min(...Cg.map((y) => y.localX), 0), It = Math.min(...Cg.map((y) => y.localY), 0);
  for (const y of Cg)
    y.localX -= $g, y.localY -= It;
  const Rg = Math.max(...Cg.map((y) => y.localX + y.width), 0), Bg = Math.max(...Cg.map((y) => y.localY + y.height), 0);
  return {
    width: Rg,
    height: Bg,
    nodeBoxes: Array.from(Vg.values()),
    containerBoxes: Array.from(fg.values())
  };
}
function ft(t, g, e, A) {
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
    h.sort((Z, v) => Z.avgScore - v.avgScore);
    const f = h.flatMap((Z) => Z.ids), L = h.length > 0 ? h.reduce((Z, v) => Z + v.avgScore, 0) / h.length : 0;
    return { ids: f, avgScore: L };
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
      const L = f.shift();
      h.push(L);
      for (const Z of o.get(L) || [])
        n.has(Z) || (n.add(Z), f.push(Z));
    }
    C.push(h);
  }
  return C;
}
function Wt(t, g, e, A) {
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
function Nt(t, g) {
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
function Vt(t, g, e) {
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
      const L = Vt(f.sourceId, g, B), Z = Vt(f.targetId, g, B);
      L !== Z && (a[h] = {
        ...f,
        sourceId: L,
        targetId: Z
      });
    }
    const n = {
      ...g,
      edges: a
    }, C = Object.keys(g.containers).length;
    return (A != null && A.mode && A.mode !== "auto" ? A.mode : C > 0 ? "concurrent" : "flow") === "concurrent" ? bt.execute(
      n,
      new AI((A == null ? void 0 : A.aspectRatio) ?? 1.55),
      e
    ) : fI.execute(n, e, A);
  }
}
const Mt = "Y2xhc3MgTHQgewogIC8qKgogICAqIEJyYW5kZXMtS29wZiBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlIGFzc2lnbm1lbnQuCiAgICogUmV0dXJucyB0b3AtbGVmdCBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlcyBmb3IgZXZlcnkgbm9kZSAoaW5jbHVkaW5nIGR1bW1pZXMpLgogICAqLwogIHN0YXRpYyBhc3NpZ25CcmFuZGVzS29wZihlKSB7CiAgICBjb25zdCB7IGxheWVyczogciwgYWRqTGlzdDogaCwgaW5BZGpMaXN0OiBuLCBkdW1teUlkczogbSwgZ2V0QnJlYWR0aDogcCwgc2Vjb25kYXJ5R2FwOiBhLCBnZXRHYXA6IGYsIHNhbWVHcm91cDogbyB9ID0gZSwgZCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAoci5sZW5ndGggPT09IDApIHJldHVybiBkOwogICAgY29uc3QgdSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICByLmZvckVhY2goKGcpID0+IGcuZm9yRWFjaCgoUywgTikgPT4gdS5zZXQoUywgTikpKTsKICAgIGNvbnN0IHggPSAoZywgUykgPT4gbS5oYXMoZykgJiYgbS5oYXMoUyksIFAgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpOwogICAgZm9yIChsZXQgZyA9IDA7IGcgPCByLmxlbmd0aCAtIDE7IGcrKykgewogICAgICBjb25zdCBTID0gcltnXSwgTiA9IHJbZyArIDFdOwogICAgICBsZXQgaiA9IDAsIFcgPSAwOwogICAgICBmb3IgKGxldCBxID0gMDsgcSA8IE4ubGVuZ3RoOyBxKyspIHsKICAgICAgICBjb25zdCBjdCA9IE5bcV07CiAgICAgICAgbGV0IHR0ID0gbnVsbDsKICAgICAgICBpZiAobS5oYXMoY3QpKSB7CiAgICAgICAgICBmb3IgKGNvbnN0IFQgb2Ygbi5nZXQoY3QpIHx8IFtdKQogICAgICAgICAgICBpZiAoeChULCBjdCkpIHsKICAgICAgICAgICAgICB0dCA9IFQ7CiAgICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICAgIH0KICAgICAgICB9CiAgICAgICAgaWYgKHEgPT09IE4ubGVuZ3RoIC0gMSB8fCB0dCAhPT0gbnVsbCkgewogICAgICAgICAgY29uc3QgVCA9IHR0ICE9PSBudWxsID8gdS5nZXQodHQpIDogUy5sZW5ndGggLSAxOwogICAgICAgICAgZm9yIChsZXQgYXQgPSBXOyBhdCA8PSBxOyBhdCsrKSB7CiAgICAgICAgICAgIGNvbnN0IGZ0ID0gTlthdF07CiAgICAgICAgICAgIGZvciAoY29uc3QgRiBvZiBuLmdldChmdCkgfHwgW10pIHsKICAgICAgICAgICAgICBjb25zdCBZID0gdS5nZXQoRik7CiAgICAgICAgICAgICAgWSAhPT0gdm9pZCAwICYmIChZIDwgaiB8fCBZID4gVCkgJiYgIXgoRiwgZnQpICYmIFAuYWRkKGAke0Z9LT4ke2Z0fWApOwogICAgICAgICAgICB9CiAgICAgICAgICB9CiAgICAgICAgICBXID0gcSArIDEsIGogPSBUOwogICAgICAgIH0KICAgICAgfQogICAgfQogICAgY29uc3QgSCA9IChnLCBTKSA9PiBQLmhhcyhgJHtnfS0+JHtTfWApIHx8IFAuaGFzKGAke1N9LT4ke2d9YCksIEcgPSAoZywgUykgPT4gewogICAgICBjb25zdCBOID0gZiA/IGYoZywgUykgOiBhOwogICAgICByZXR1cm4gcChnKSAvIDIgKyBOICsgcChTKSAvIDI7CiAgICB9LCBPID0gKGcsIFMpID0+IHsKICAgICAgY29uc3QgTiA9IGcgPT09ICJkb3duIiA/IFsuLi5yXSA6IFsuLi5yXS5yZXZlcnNlKCksIGogPSBTID09PSAibGVmdCIgPyBOIDogTi5tYXAoKFkpID0+IFsuLi5ZXS5yZXZlcnNlKCkpLCBXID0gZyA9PT0gImRvd24iID8gbiA6IGgsIHEgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBjdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGouZm9yRWFjaCgoWSwgJCkgPT4gewogICAgICAgIFkuZm9yRWFjaCgoVSwgSikgPT4gewogICAgICAgICAgcS5zZXQoVSwgSiksIGN0LnNldChVLCAkKTsKICAgICAgICB9KTsKICAgICAgfSk7CiAgICAgIGNvbnN0IHR0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgVCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgWSBvZiBqKQogICAgICAgIGZvciAoY29uc3QgJCBvZiBZKQogICAgICAgICAgdHQuc2V0KCQsICQpLCBULnNldCgkLCAkKTsKICAgICAgZm9yIChsZXQgWSA9IDE7IFkgPCBqLmxlbmd0aDsgWSsrKSB7CiAgICAgICAgY29uc3QgJCA9IG5ldyBTZXQoaltZIC0gMV0pOwogICAgICAgIGxldCBVID0gLTE7CiAgICAgICAgZm9yIChjb25zdCBKIG9mIGpbWV0pIHsKICAgICAgICAgIGNvbnN0IHJ0ID0gQXJyYXkuZnJvbShXLmdldChKKSB8fCBbXSkuZmlsdGVyKChsdCkgPT4gJC5oYXMobHQpKS5zb3J0KChsdCwgaXQpID0+IHEuZ2V0KGx0KSAtIHEuZ2V0KGl0KSksIGR0ID0gcnQubGVuZ3RoOwogICAgICAgICAgaWYgKGR0ID09PSAwKSBjb250aW51ZTsKICAgICAgICAgIGNvbnN0IHd0ID0gTWF0aC5mbG9vcigoZHQgLSAxKSAvIDIpLCBidCA9IE1hdGguZmxvb3IoZHQgLyAyKSwgZXQgPSB3dCA9PT0gYnQgPyBbd3RdIDogW3d0LCBidF07CiAgICAgICAgICBpZiAobyAmJiBldC5sZW5ndGggPT09IDIpIHsKICAgICAgICAgICAgY29uc3QgbHQgPSBydFtldFswXV0sIGl0ID0gcnRbZXRbMV1dOwogICAgICAgICAgICBvKEosIGl0KSAmJiAhbyhKLCBsdCkgJiYgZXQucmV2ZXJzZSgpOwogICAgICAgICAgfQogICAgICAgICAgZm9yIChjb25zdCBsdCBvZiBldCkgewogICAgICAgICAgICBjb25zdCBpdCA9IHJ0W2x0XSwgUHQgPSBxLmdldChpdCk7CiAgICAgICAgICAgIGlmIChULmdldChKKSA9PT0gSiAmJiAhSChpdCwgSikgJiYgVSA8IFB0KSB7CiAgICAgICAgICAgICAgVC5zZXQoaXQsIEopLCB0dC5zZXQoSiwgdHQuZ2V0KGl0KSksIFQuc2V0KEosIHR0LmdldChKKSksIFUgPSBQdDsKICAgICAgICAgICAgICBicmVhazsKICAgICAgICAgICAgfQogICAgICAgICAgfQogICAgICAgIH0KICAgICAgfQogICAgICBjb25zdCBhdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGZ0ID0gKFkpID0+IHsKICAgICAgICBpZiAoYXQuaGFzKFkpKSByZXR1cm47CiAgICAgICAgYXQuc2V0KFksIDApOwogICAgICAgIGxldCAkID0gWTsKICAgICAgICBkbyB7CiAgICAgICAgICBjb25zdCBVID0gcS5nZXQoJCk7CiAgICAgICAgICBpZiAoVSA+IDApIHsKICAgICAgICAgICAgY29uc3QgSiA9IGpbY3QuZ2V0KCQpXVtVIC0gMV0sIHJ0ID0gdHQuZ2V0KEopOwogICAgICAgICAgICBmdChydCk7CiAgICAgICAgICAgIGNvbnN0IGR0ID0gRyhKLCAkKTsKICAgICAgICAgICAgYXQuc2V0KFksIE1hdGgubWF4KGF0LmdldChZKSwgYXQuZ2V0KHJ0KSArIGR0KSk7CiAgICAgICAgICB9CiAgICAgICAgICAkID0gVC5nZXQoJCk7CiAgICAgICAgfSB3aGlsZSAoJCAhPT0gWSk7CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgWSBvZiBqKQogICAgICAgIGZvciAoY29uc3QgJCBvZiBZKQogICAgICAgICAgdHQuZ2V0KCQpID09PSAkICYmIGZ0KCQpOwogICAgICBjb25zdCBGID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBZIG9mIGopCiAgICAgICAgZm9yIChjb25zdCAkIG9mIFkpIHsKICAgICAgICAgIGNvbnN0IFUgPSBhdC5nZXQodHQuZ2V0KCQpKTsKICAgICAgICAgIEYuc2V0KCQsIFMgPT09ICJsZWZ0IiA/IFUgOiAtVSk7CiAgICAgICAgfQogICAgICByZXR1cm4gRjsKICAgIH0sIHMgPSBbCiAgICAgIHsgY2VudGVyczogTygiZG93biIsICJsZWZ0IiksIGhEaXI6ICJsZWZ0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IE8oImRvd24iLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IE8oInVwIiwgImxlZnQiKSwgaERpcjogImxlZnQiLCBtaW5MOiAwLCBtYXhSOiAwIH0sCiAgICAgIHsgY2VudGVyczogTygidXAiLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9CiAgICBdOwogICAgbGV0IEEgPSAxIC8gMCwgRSA9IHNbMF07CiAgICBmb3IgKGNvbnN0IGcgb2YgcykgewogICAgICBsZXQgUyA9IDEgLyAwLCBOID0gLTEgLyAwOwogICAgICBmb3IgKGNvbnN0IFtXLCBxXSBvZiBnLmNlbnRlcnMuZW50cmllcygpKSB7CiAgICAgICAgY29uc3QgY3QgPSBwKFcpIC8gMjsKICAgICAgICBTID0gTWF0aC5taW4oUywgcSAtIGN0KSwgTiA9IE1hdGgubWF4KE4sIHEgKyBjdCk7CiAgICAgIH0KICAgICAgZy5taW5MID0gUywgZy5tYXhSID0gTjsKICAgICAgY29uc3QgaiA9IE4gLSBTOwogICAgICBqIDwgQSAmJiAoQSA9IGosIEUgPSBnKTsKICAgIH0KICAgIGNvbnN0IFggPSAoRS5taW5MICsgRS5tYXhSKSAvIDI7CiAgICBmb3IgKGNvbnN0IGcgb2YgcykgewogICAgICBjb25zdCBOID0gZy5tYXhSIC0gZy5taW5MIDw9IEEgKyAxID8gZy5oRGlyID09PSAibGVmdCIgPyBFLm1pbkwgLSBnLm1pbkwgOiBFLm1heFIgLSBnLm1heFIgOiBYIC0gKGcubWluTCArIGcubWF4UikgLyAyOwogICAgICBpZiAoTiAhPT0gMCkKICAgICAgICBmb3IgKGNvbnN0IFtqLCBXXSBvZiBnLmNlbnRlcnMuZW50cmllcygpKQogICAgICAgICAgZy5jZW50ZXJzLnNldChqLCBXICsgTik7CiAgICB9CiAgICBmb3IgKGNvbnN0IGcgb2YgcikKICAgICAgZm9yIChjb25zdCBTIG9mIGcpIHsKICAgICAgICBjb25zdCBOID0gcy5tYXAoKFcpID0+IFcuY2VudGVycy5nZXQoUykpLnNvcnQoKFcsIHEpID0+IFcgLSBxKSwgaiA9IChOWzFdICsgTlsyXSkgLyAyOwogICAgICAgIGQuc2V0KFMsIGogLSBwKFMpIC8gMik7CiAgICAgIH0KICAgIHJldHVybiBkOwogIH0KICBzdGF0aWMgYXNzaWduRHluYW1pY1BvcnRTaWRlcyhlLCByLCBoKSB7CiAgICB2YXIgbSwgcDsKICAgIGNvbnN0IG4gPSAoYSkgPT4gclthXSB8fCBoW2FdOwogICAgZm9yIChjb25zdCBhIG9mIE9iamVjdC52YWx1ZXMoZS5lZGdlcykpIHsKICAgICAgY29uc3QgZiA9IG4oYS5zb3VyY2VJZCksIG8gPSBuKGEudGFyZ2V0SWQpOwogICAgICBpZiAoIWYgfHwgIW8pIGNvbnRpbnVlOwogICAgICBjb25zdCBkID0gZS5ub2Rlc1thLnNvdXJjZUlkXSB8fCBlLmNvbnRhaW5lcnNbYS5zb3VyY2VJZF0sIHUgPSBlLm5vZGVzW2EudGFyZ2V0SWRdIHx8IGUuY29udGFpbmVyc1thLnRhcmdldElkXSwgeCA9IG8ueCArIG8ud2lkdGggLyAyIC0gKGYueCArIGYud2lkdGggLyAyKSwgUCA9IG8ueSArIG8uaGVpZ2h0IC8gMiAtIChmLnkgKyBmLmhlaWdodCAvIDIpLCBIID0gTWF0aC5hYnMoeCkgPiBNYXRoLmFicyhQKSAqIDEuMjUsIEcgPSAobSA9IGQgPT0gbnVsbCA/IHZvaWQgMCA6IGQucG9ydHMpID09IG51bGwgPyB2b2lkIDAgOiBtLmZpbmQoKHMpID0+IHMuaWQgPT09IGEuc291cmNlUG9ydElkKTsKICAgICAgRyAmJiAoIUcuc2lkZSB8fCBHLnNpZGUgPT09ICJhdXRvIikgJiYgKEggPyBHLnNpZGUgPSB4ID49IDAgPyAicmlnaHQiIDogImxlZnQiIDogRy5zaWRlID0gUCA+PSAwID8gImJvdHRvbSIgOiAidG9wIik7CiAgICAgIGNvbnN0IE8gPSAocCA9IHUgPT0gbnVsbCA/IHZvaWQgMCA6IHUucG9ydHMpID09IG51bGwgPyB2b2lkIDAgOiBwLmZpbmQoKHMpID0+IHMuaWQgPT09IGEudGFyZ2V0UG9ydElkKTsKICAgICAgTyAmJiAoIU8uc2lkZSB8fCBPLnNpZGUgPT09ICJhdXRvIikgJiYgKEggPyBPLnNpZGUgPSB4ID49IDAgPyAibGVmdCIgOiAicmlnaHQiIDogTy5zaWRlID0gUCA+PSAwID8gInRvcCIgOiAiYm90dG9tIik7CiAgICB9CiAgfQp9CmNvbnN0IE50ID0gMjIsIFl0ID0gMTgsIEd0ID0gMzgsIHZ0ID0gMjEwLCBIdCA9IDM2LCB0ZSA9IDE4MCwgZWUgPSA1NCwgWHQgPSAyNjAsIGp0ID0gMTYwOwpjbGFzcyBFdCB7CiAgc3RhdGljIGV4ZWN1dGUoZSwgciwgaCkgewogICAgdmFyIE87CiAgICBjb25zdCBuID0ge30sIG0gPSB7fSwgcCA9IChzKSA9PiB7CiAgICAgIHZhciBYLCBnLCBTLCBOLCBqOwogICAgICBjb25zdCBBID0gISFlLmNvbnRhaW5lcnNbc10sIEUgPSAhISgoWCA9IGUuY29udGFpbmVyc1tzXSkgIT0gbnVsbCAmJiBYLmNvbGxhcHNlZCk7CiAgICAgIHJldHVybiBBICYmIEUgPyB7IHdpZHRoOiB2dCwgaGVpZ2h0OiBIdCB9IDogQSAmJiAhRSA/IHsKICAgICAgICB3aWR0aDogKChnID0gaC5nZXQocykpID09IG51bGwgPyB2b2lkIDAgOiBnLndpZHRoKSB8fCBYdCwKICAgICAgICBoZWlnaHQ6ICgoUyA9IGguZ2V0KHMpKSA9PSBudWxsID8gdm9pZCAwIDogUy5oZWlnaHQpIHx8IGp0CiAgICAgIH0gOiB7CiAgICAgICAgd2lkdGg6ICgoTiA9IGguZ2V0KHMpKSA9PSBudWxsID8gdm9pZCAwIDogTi53aWR0aCkgfHwgdGUsCiAgICAgICAgaGVpZ2h0OiAoKGogPSBoLmdldChzKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGouaGVpZ2h0KSB8fCBlZQogICAgICB9OwogICAgfSwgYSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IFtzLCBBXSBvZiBPYmplY3QuZW50cmllcyhlLm5vZGVzKSkgewogICAgICBjb25zdCBFID0gQS5wYXJlbnRJZCA/PyBudWxsOwogICAgICBhLmhhcyhFKSB8fCBhLnNldChFLCBbXSksIGEuZ2V0KEUpLnB1c2gocyk7CiAgICB9CiAgICBmb3IgKGNvbnN0IFtzLCBBXSBvZiBPYmplY3QuZW50cmllcyhlLmNvbnRhaW5lcnMpKSB7CiAgICAgIGNvbnN0IEUgPSBBLnBhcmVudElkID8/IG51bGw7CiAgICAgIGEuaGFzKEUpIHx8IGEuc2V0KEUsIFtdKSwgYS5nZXQoRSkucHVzaChzKTsKICAgIH0KICAgIGNvbnN0IGYgPSBFdC5nZXRDb250YWluZXJEZXB0aHMoZSksIG8gPSBPYmplY3Qua2V5cyhlLmNvbnRhaW5lcnMpLnNvcnQoCiAgICAgIChzLCBBKSA9PiAoZi5nZXQoQSkgfHwgMCkgLSAoZi5nZXQocykgfHwgMCkKICAgICksIGQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgeCA9IChzKSA9PiBkLmhhcyhzKSA/IGQuZ2V0KHMpIDogcChzKTsKICAgIGZvciAoY29uc3QgcyBvZiBvKSB7CiAgICAgIGlmICghISgoTyA9IGUuY29udGFpbmVyc1tzXSkgIT0gbnVsbCAmJiBPLmNvbGxhcHNlZCkpIHsKICAgICAgICBkLnNldChzLCB7CiAgICAgICAgICB3aWR0aDogdnQsCiAgICAgICAgICBoZWlnaHQ6IEh0CiAgICAgICAgfSk7CiAgICAgICAgY29udGludWU7CiAgICAgIH0KICAgICAgY29uc3QgRSA9IGEuZ2V0KHMpIHx8IFtdOwogICAgICBpZiAoRS5sZW5ndGggPT09IDApIHsKICAgICAgICBkLnNldChzLCB7CiAgICAgICAgICB3aWR0aDogWHQsCiAgICAgICAgICBoZWlnaHQ6IGp0CiAgICAgICAgfSk7CiAgICAgICAgY29udGludWU7CiAgICAgIH0KICAgICAgY29uc3QgWCA9IHIuYXJyYW5nZShzLCBFLCBlLCB4KTsKICAgICAgZm9yIChjb25zdCBOIG9mIFguYm94ZXMpCiAgICAgICAgdS5zZXQoTi5pZCwgTik7CiAgICAgIGNvbnN0IGcgPSBNYXRoLm1heChYLndpZHRoICsgTnQgKiAyLCB2dCksIFMgPSBYLmhlaWdodCArIEd0ICsgWXQgKiAyOwogICAgICBkLnNldChzLCB7IHdpZHRoOiBnLCBoZWlnaHQ6IFMgfSk7CiAgICB9CiAgICBjb25zdCBQID0gYS5nZXQobnVsbCkgfHwgW107CiAgICBsZXQgSCA9IFtdOwogICAgUC5sZW5ndGggPiAwICYmIChIID0gci5hcnJhbmdlKG51bGwsIFAsIGUsIHgpLmJveGVzLm1hcCgoQSkgPT4gKHsKICAgICAgLi4uQSwKICAgICAgbG9jYWxYOiBBLmxvY2FsWCArIDYwLAogICAgICBsb2NhbFk6IEEubG9jYWxZICsgNjAKICAgIH0pKSk7CiAgICBjb25zdCBHID0gKHMsIEEsIEUsIFgsIGcpID0+IHsKICAgICAgdmFyIGo7CiAgICAgIGNvbnN0IFMgPSAhIWUuY29udGFpbmVyc1tzXSwgTiA9IHsgaWQ6IHMsIHg6IEEsIHk6IEUsIHdpZHRoOiBYLCBoZWlnaHQ6IGcgfTsKICAgICAgaWYgKFMpIHsKICAgICAgICBpZiAobVtzXSA9IE4sIChqID0gZS5jb250YWluZXJzW3NdKSAhPSBudWxsICYmIGouY29sbGFwc2VkKSByZXR1cm47CiAgICAgICAgY29uc3QgVyA9IEEgKyBOdCwgcSA9IEUgKyBHdCArIFl0LCBjdCA9IGEuZ2V0KHMpIHx8IFtdOwogICAgICAgIGZvciAoY29uc3QgdHQgb2YgY3QpIHsKICAgICAgICAgIGNvbnN0IFQgPSB1LmdldCh0dCk7CiAgICAgICAgICBUICYmIEcoCiAgICAgICAgICAgIHR0LAogICAgICAgICAgICBXICsgVC5sb2NhbFgsCiAgICAgICAgICAgIHEgKyBULmxvY2FsWSwKICAgICAgICAgICAgVC53aWR0aCwKICAgICAgICAgICAgVC5oZWlnaHQKICAgICAgICAgICk7CiAgICAgICAgfQogICAgICB9IGVsc2UKICAgICAgICBuW3NdID0gTjsKICAgIH07CiAgICBmb3IgKGNvbnN0IHMgb2YgSCkKICAgICAgRyhzLmlkLCBzLmxvY2FsWCwgcy5sb2NhbFksIHMud2lkdGgsIHMuaGVpZ2h0KTsKICAgIHJldHVybiBMdC5hc3NpZ25EeW5hbWljUG9ydFNpZGVzKGUsIG4sIG0pLCB7IG5vZGVzOiBuLCBjb250YWluZXJzOiBtIH07CiAgfQogIHN0YXRpYyBnZXRDb250YWluZXJEZXB0aHMoZSkgewogICAgY29uc3QgciA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGggPSAobikgPT4gewogICAgICB2YXIgYTsKICAgICAgaWYgKHIuaGFzKG4pKSByZXR1cm4gci5nZXQobik7CiAgICAgIGNvbnN0IG0gPSAoYSA9IGUuY29udGFpbmVyc1tuXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGEucGFyZW50SWQ7CiAgICAgIGlmICghbSB8fCAhZS5jb250YWluZXJzW21dKQogICAgICAgIHJldHVybiByLnNldChuLCAwKSwgMDsKICAgICAgY29uc3QgcCA9IDEgKyBoKG0pOwogICAgICByZXR1cm4gci5zZXQobiwgcCksIHA7CiAgICB9OwogICAgZm9yIChjb25zdCBuIG9mIE9iamVjdC5rZXlzKGUuY29udGFpbmVycykpCiAgICAgIGgobik7CiAgICByZXR1cm4gcjsKICB9Cn0KY29uc3QgdXQgPSAzMiwgV3QgPSAyNDsKY2xhc3MgbmUgewogIGNvbnN0cnVjdG9yKGUgPSAxLjU1KSB7CiAgICB0aGlzLnRhcmdldEFzcGVjdCA9IGU7CiAgfQogIGFycmFuZ2UoZSwgciwgaCwgbikgewogICAgaWYgKHIubGVuZ3RoID09PSAwKQogICAgICByZXR1cm4geyB3aWR0aDogMCwgaGVpZ2h0OiAwLCBib3hlczogW10gfTsKICAgIGNvbnN0IG0gPSByLm1hcCgoYSkgPT4gewogICAgICBjb25zdCBmID0gbihhKTsKICAgICAgcmV0dXJuIHsgaWQ6IGEsIHdpZHRoOiBmLndpZHRoLCBoZWlnaHQ6IGYuaGVpZ2h0IH07CiAgICB9KSwgcCA9IHRoaXMuZmluZEJlc3RUaWdodFBhY2tpbmcobSwgdGhpcy50YXJnZXRBc3BlY3QpOwogICAgcmV0dXJuIHsgd2lkdGg6IHAud2lkdGgsIGhlaWdodDogcC5oZWlnaHQsIGJveGVzOiBwLmJveGVzIH07CiAgfQogIGZpbmRCZXN0VGlnaHRQYWNraW5nKGUsIHIpIHsKICAgIGlmIChlLmxlbmd0aCA9PT0gMSkKICAgICAgcmV0dXJuIHsKICAgICAgICB3aWR0aDogZVswXS53aWR0aCwKICAgICAgICBoZWlnaHQ6IGVbMF0uaGVpZ2h0LAogICAgICAgIGJveGVzOiBbeyBpZDogZVswXS5pZCwgbG9jYWxYOiAwLCBsb2NhbFk6IDAsIHdpZHRoOiBlWzBdLndpZHRoLCBoZWlnaHQ6IGVbMF0uaGVpZ2h0IH1dLAogICAgICAgIHNjb3JlOiAwCiAgICAgIH07CiAgICBjb25zdCBoID0gZS5yZWR1Y2UoKHUsIHgpID0+IHUgKyB4LndpZHRoICogeC5oZWlnaHQsIDApLCBuID0gTWF0aC5tYXgoLi4uZS5tYXAoKHUpID0+IHUud2lkdGgpKSwgbSA9IFsuLi5lXS5zb3J0KCh1LCB4KSA9PiB4LndpZHRoIC0gdS53aWR0aCksIHAgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBhID0gZS5yZWR1Y2UoKHUsIHgpID0+IHUgKyB4LndpZHRoLCAwKSArIChlLmxlbmd0aCAtIDEpICogdXQ7CiAgICBwLmFkZChhKSwgcC5hZGQobik7CiAgICBjb25zdCBmID0gTWF0aC5tYXgobiwgTWF0aC5zcXJ0KGggKiByKSk7CiAgICBwLmFkZChmKSwgcC5hZGQoZiAqIDAuODUpLCBwLmFkZChmICogMS4xNSk7CiAgICBjb25zdCBvID0gTWF0aC5taW4oZS5sZW5ndGgsIDYpOwogICAgZm9yIChsZXQgdSA9IDI7IHUgPD0gbzsgdSsrKSB7CiAgICAgIGxldCB4ID0gMDsKICAgICAgZm9yIChsZXQgUCA9IDA7IFAgPCB1ICYmIFAgPCBtLmxlbmd0aDsgUCsrKQogICAgICAgIHggKz0gbVtQXS53aWR0aDsKICAgICAgeCArPSAodSAtIDEpICogdXQsIHggPj0gbiAmJiBwLmFkZCh4KTsKICAgIH0KICAgIGxldCBkID0gbnVsbDsKICAgIGZvciAoY29uc3QgdSBvZiBwKSB7CiAgICAgIGNvbnN0IHggPSB0aGlzLnNpbXVsYXRlU2t5bGluZVBhY2tpbmcoZSwgdSksIFAgPSB4LndpZHRoICogeC5oZWlnaHQsIEggPSBNYXRoLm1heCgwLCBQIC0gaCksIEcgPSB4LndpZHRoIC8gTWF0aC5tYXgoMSwgeC5oZWlnaHQpLCBPID0gTWF0aC5hYnMoTWF0aC5sb2coRyAvIHIpKSwgcyA9IEggLyBoICogMiArIE8gKiAwLjI1OwogICAgICB4LnNjb3JlID0gcywgKCFkIHx8IHMgPCBkLnNjb3JlKSAmJiAoZCA9IHgpOwogICAgfQogICAgcmV0dXJuIGQ7CiAgfQogIHNpbXVsYXRlU2t5bGluZVBhY2tpbmcoZSwgcikgewogICAgY29uc3QgaCA9IFsuLi5lXS5zb3J0KChmLCBvKSA9PiBvLmhlaWdodCAtIGYuaGVpZ2h0KSwgbiA9IFt7IHg6IDAsIHdpZHRoOiByLCB5OiAwIH1dLCBtID0gW107CiAgICBmb3IgKGNvbnN0IGYgb2YgaCkgewogICAgICBsZXQgbyA9IDEgLyAwLCBkID0gLTE7CiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgbi5sZW5ndGg7IHMrKykgewogICAgICAgIGlmIChuW3NdLnggKyBmLndpZHRoID4gcikgY29udGludWU7CiAgICAgICAgbGV0IEUgPSAwLCBYID0gMDsKICAgICAgICBmb3IgKGxldCBnID0gczsgZyA8IG4ubGVuZ3RoICYmIFggPCBmLndpZHRoOyBnKyspCiAgICAgICAgICBFID0gTWF0aC5tYXgoRSwgbltnXS55KSwgWCArPSBuW2ddLndpZHRoOwogICAgICAgIEUgPCBvICYmIChvID0gRSwgZCA9IHMpOwogICAgICB9CiAgICAgIGlmIChkID09PSAtMSkgewogICAgICAgIGNvbnN0IHMgPSBNYXRoLm1heCguLi5uLm1hcCgoRSkgPT4gRS55KSksIEEgPSBzID09PSAwID8gMCA6IHMgKyBXdDsKICAgICAgICBtLnB1c2goeyBpZDogZi5pZCwgbG9jYWxYOiAwLCBsb2NhbFk6IEEsIHdpZHRoOiBmLndpZHRoLCBoZWlnaHQ6IGYuaGVpZ2h0IH0pLCBuLmxlbmd0aCA9IDAsIG4ucHVzaCh7IHg6IDAsIHdpZHRoOiBmLndpZHRoICsgdXQsIHk6IEEgKyBmLmhlaWdodCB9KSwgciA+IGYud2lkdGggKyB1dCAmJiBuLnB1c2goewogICAgICAgICAgeDogZi53aWR0aCArIHV0LAogICAgICAgICAgd2lkdGg6IHIgLSAoZi53aWR0aCArIHV0KSwKICAgICAgICAgIHk6IDAKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCB1ID0gbltkXS54LCB4ID0gbyA9PT0gMCA/IDAgOiBvICsgV3Q7CiAgICAgIG0ucHVzaCh7IGlkOiBmLmlkLCBsb2NhbFg6IHUsIGxvY2FsWTogeCwgd2lkdGg6IGYud2lkdGgsIGhlaWdodDogZi5oZWlnaHQgfSk7CiAgICAgIGNvbnN0IFAgPSBmLndpZHRoICsgdXQsIEggPSB4ICsgZi5oZWlnaHQsIEcgPSB7IHg6IHUsIHdpZHRoOiBQLCB5OiBIIH0sIE8gPSBbXTsKICAgICAgZm9yIChjb25zdCBzIG9mIG4pCiAgICAgICAgcy54ICsgcy53aWR0aCA8PSB1IHx8IHMueCA+PSB1ICsgUCA/IE8ucHVzaChzKSA6IChzLnggPCB1ICYmIE8ucHVzaCh7IHg6IHMueCwgd2lkdGg6IHUgLSBzLngsIHk6IHMueSB9KSwgcy54ICsgcy53aWR0aCA+IHUgKyBQICYmIE8ucHVzaCh7CiAgICAgICAgICB4OiB1ICsgUCwKICAgICAgICAgIHdpZHRoOiBzLnggKyBzLndpZHRoIC0gKHUgKyBQKSwKICAgICAgICAgIHk6IHMueQogICAgICAgIH0pKTsKICAgICAgTy5wdXNoKEcpLCBPLnNvcnQoKHMsIEEpID0+IHMueCAtIEEueCksIG4ubGVuZ3RoID0gMCwgbi5wdXNoKC4uLk8pOwogICAgfQogICAgY29uc3QgcCA9IE1hdGgubWF4KC4uLm0ubWFwKChmKSA9PiBmLmxvY2FsWCArIGYud2lkdGgpLCAwKSwgYSA9IE1hdGgubWF4KC4uLm0ubWFwKChmKSA9PiBmLmxvY2FsWSArIGYuaGVpZ2h0KSwgMCk7CiAgICByZXR1cm4geyB3aWR0aDogcCwgaGVpZ2h0OiBhLCBib3hlczogbSwgc2NvcmU6IDAgfTsKICB9Cn0KY2xhc3Mga3QgewogIHN0YXRpYyBkZWNvdXBsZShlLCByKSB7CiAgICBjb25zdCBoID0gT2JqZWN0LnZhbHVlcyhlLmVkZ2VzKS5maWx0ZXIoCiAgICAgIChuKSA9PiByLmhhcyhuLnNvdXJjZUlkKSAmJiByLmhhcyhuLnRhcmdldElkKQogICAgKTsKICAgIHJldHVybiBrdC5kZWNvdXBsZVN1YmdyYXBoKEFycmF5LmZyb20ociksIGgpOwogIH0KICBzdGF0aWMgZGVjb3VwbGVTdWJncmFwaChlLCByKSB7CiAgICBjb25zdCBoID0gbmV3IFNldChlKSwgbiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IG8gb2YgZSkKICAgICAgbi5zZXQobywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICBmb3IgKGNvbnN0IG8gb2YgcikKICAgICAgby5zb3VyY2VJZCAhPT0gby50YXJnZXRJZCAmJiBoLmhhcyhvLnNvdXJjZUlkKSAmJiBoLmhhcyhvLnRhcmdldElkKSAmJiBuLmdldChvLnNvdXJjZUlkKS5hZGQoby50YXJnZXRJZCk7CiAgICBjb25zdCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgcCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIGEgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBmID0gKG8pID0+IHsKICAgICAgbS5hZGQobyksIHAuYWRkKG8pOwogICAgICBjb25zdCBkID0gQXJyYXkuZnJvbShuLmdldChvKSB8fCBbXSk7CiAgICAgIGZvciAoY29uc3QgdSBvZiBkKQogICAgICAgIG0uaGFzKHUpID8gcC5oYXModSkgJiYgKG4uZ2V0KG8pLmRlbGV0ZSh1KSwgbi5nZXQodSkuYWRkKG8pLCBhLmFkZChgJHtvfS0+JHt1fWApKSA6IGYodSk7CiAgICAgIHAuZGVsZXRlKG8pOwogICAgfTsKICAgIGZvciAoY29uc3QgbyBvZiBlKQogICAgICBtLmhhcyhvKSB8fCBmKG8pOwogICAgcmV0dXJuIHsKICAgICAgYWRqTGlzdDogbiwKICAgICAgcmV2ZXJzZWRFZGdlczogYSwKICAgICAgYWxsRW50aXR5SWRzOiBbLi4uZV0KICAgIH07CiAgfQp9CmNsYXNzIG9lIHsKICBzdGF0aWMgYXNzaWduTGF5ZXJzKGUsIHIsIGggPSAiYXNhcCIpIHsKICAgIHZhciBwOwogICAgY29uc3QgbiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAoaCA9PT0gImFsYXAiKSB7CiAgICAgIGNvbnN0IGEgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBmID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCB4IG9mIGUpCiAgICAgICAgYS5zZXQoeCwgMCksIGYuc2V0KHgsIFtdKTsKICAgICAgZm9yIChjb25zdCBbeCwgUF0gb2Ygci5lbnRyaWVzKCkpIHsKICAgICAgICBhLnNldCh4LCBQLnNpemUpOwogICAgICAgIGZvciAoY29uc3QgSCBvZiBQKQogICAgICAgICAgKHAgPSBmLmdldChIKSkgPT0gbnVsbCB8fCBwLnB1c2goeCk7CiAgICAgIH0KICAgICAgY29uc3QgbyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGQgPSBlLmZpbHRlcigoeCkgPT4gKGEuZ2V0KHgpIHx8IDApID09PSAwKTsKICAgICAgZm9yIChjb25zdCB4IG9mIGQpIG8uc2V0KHgsIDApOwogICAgICBmb3IgKDsgZC5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCB4ID0gZC5zaGlmdCgpLCBQID0gby5nZXQoeCkgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IEggb2YgZi5nZXQoeCkgfHwgW10pIHsKICAgICAgICAgIG8uc2V0KEgsIE1hdGgubWF4KG8uZ2V0KEgpIHx8IDAsIFAgKyAxKSk7CiAgICAgICAgICBjb25zdCBHID0gKGEuZ2V0KEgpIHx8IDEpIC0gMTsKICAgICAgICAgIGEuc2V0KEgsIEcpLCBHID09PSAwICYmIGQucHVzaChIKTsKICAgICAgICB9CiAgICAgIH0KICAgICAgbGV0IHUgPSAwOwogICAgICBmb3IgKGNvbnN0IHggb2Ygby52YWx1ZXMoKSkgdSA9IE1hdGgubWF4KHUsIHgpOwogICAgICBmb3IgKGNvbnN0IHggb2YgZSkgewogICAgICAgIGNvbnN0IFAgPSBvLmdldCh4KSA/PyB1OwogICAgICAgIG4uc2V0KHgsIHUgLSBQKTsKICAgICAgfQogICAgfSBlbHNlIHsKICAgICAgY29uc3QgYSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgbyBvZiBlKSBhLnNldChvLCAwKTsKICAgICAgZm9yIChjb25zdCBvIG9mIHIudmFsdWVzKCkpCiAgICAgICAgZm9yIChjb25zdCBkIG9mIG8pCiAgICAgICAgICBhLnNldChkLCAoYS5nZXQoZCkgfHwgMCkgKyAxKTsKICAgICAgY29uc3QgZiA9IFtdOwogICAgICBmb3IgKGNvbnN0IG8gb2YgZSkKICAgICAgICAoYS5nZXQobykgfHwgMCkgPT09IDAgJiYgKG4uc2V0KG8sIDApLCBmLnB1c2gobykpOwogICAgICBmb3IgKDsgZi5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCBvID0gZi5zaGlmdCgpLCBkID0gbi5nZXQobykgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IHUgb2Ygci5nZXQobykgfHwgW10pIHsKICAgICAgICAgIG4uc2V0KHUsIE1hdGgubWF4KG4uZ2V0KHUpID8/IDAsIGQgKyAxKSk7CiAgICAgICAgICBjb25zdCB4ID0gKGEuZ2V0KHUpIHx8IDEpIC0gMTsKICAgICAgICAgIGEuc2V0KHUsIHgpLCB4ID09PSAwICYmIGYucHVzaCh1KTsKICAgICAgICB9CiAgICAgIH0KICAgICAgZm9yIChjb25zdCBvIG9mIGUpCiAgICAgICAgbi5oYXMobykgfHwgbi5zZXQobywgMCk7CiAgICB9CiAgICBjb25zdCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgW2EsIGZdIG9mIG4uZW50cmllcygpKQogICAgICBtLmhhcyhmKSB8fCBtLnNldChmLCBbXSksIG0uZ2V0KGYpLnB1c2goYSk7CiAgICByZXR1cm4gbTsKICB9Cn0KY29uc3Qgc2UgPSA3MCwgeiA9IDI4LCAkdCA9IDQ4LCBGdCA9IDYwLCBodCA9IDIyLCBtdCA9IDE4LCB5dCA9IDM4LCBEdCA9IDIxMCwgY2UgPSAzNiwgcmUgPSAyNjAsIGllID0gMTYwLCBhZSA9IDE4MCwgZmUgPSA1NDsKY2xhc3MgbGUgewogIHN0YXRpYyBleGVjdXRlKGUsIHIsIGggPSB7fSkgewogICAgY29uc3QgbiA9IHt9LCBtID0ge30sIHAgPSBoLmRpcmVjdGlvbiA/PyAiVEIiLCBhID0gcCA9PT0gIlRCIiB8fCBwID09PSAiQlQiLCBmID0gZ2UoZSksIG8gPSBbXSwgZCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCk7CiAgICBmb3IgKGNvbnN0IHMgb2YgT2JqZWN0LmtleXMoZS5ub2RlcykpCiAgICAgIFV0KHMsIGUpIHx8IChvLnB1c2gocyksIGQuYWRkKHMpKTsKICAgIGZvciAoY29uc3QgW3MsIEFdIG9mIE9iamVjdC5lbnRyaWVzKGUuY29udGFpbmVycykpIHsKICAgICAgaWYgKFV0KHMsIGUpKSBjb250aW51ZTsKICAgICAgY29uc3QgRSA9IGYuZ2V0KHMpIHx8IFtdOwogICAgICAoQS5jb2xsYXBzZWQgfHwgRS5sZW5ndGggPT09IDApICYmIChvLnB1c2gocyksIGQuYWRkKHMpKTsKICAgIH0KICAgIGlmIChvLmxlbmd0aCA9PT0gMCkKICAgICAgcmV0dXJuIHsgbm9kZXM6IG4sIGNvbnRhaW5lcnM6IG0gfTsKICAgIGNvbnN0IHUgPSAocykgPT4gewogICAgICB2YXIgRSwgWCwgZywgUzsKICAgICAgY29uc3QgQSA9IGUuY29udGFpbmVyc1tzXTsKICAgICAgcmV0dXJuIEEgPyBBLmNvbGxhcHNlZCA/IHsgd2lkdGg6IER0LCBoZWlnaHQ6IGNlIH0gOiB7CiAgICAgICAgd2lkdGg6ICgoRSA9IHIuZ2V0KHMpKSA9PSBudWxsID8gdm9pZCAwIDogRS53aWR0aCkgfHwgcmUsCiAgICAgICAgaGVpZ2h0OiAoKFggPSByLmdldChzKSkgPT0gbnVsbCA/IHZvaWQgMCA6IFguaGVpZ2h0KSB8fCBpZQogICAgICB9IDogewogICAgICAgIHdpZHRoOiAoKGcgPSByLmdldChzKSkgPT0gbnVsbCA/IHZvaWQgMCA6IGcud2lkdGgpIHx8IGFlLAogICAgICAgIGhlaWdodDogKChTID0gci5nZXQocykpID09IG51bGwgPyB2b2lkIDAgOiBTLmhlaWdodCkgfHwgZmUKICAgICAgfTsKICAgIH0sIHggPSBbXSwgUCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCk7CiAgICBmb3IgKGNvbnN0IHMgb2YgT2JqZWN0LnZhbHVlcyhlLmVkZ2VzKSkgewogICAgICBjb25zdCBBID0gcXQocy5zb3VyY2VJZCwgZCwgZiwgZSksIEUgPSBxdChzLnRhcmdldElkLCBkLCBmLCBlKTsKICAgICAgaWYgKEEgJiYgRSAmJiBBICE9PSBFKSB7CiAgICAgICAgY29uc3QgWCA9IGAke0F9LT4ke0V9YDsKICAgICAgICBQLmhhcyhYKSB8fCAoUC5hZGQoWCksIHgucHVzaCh7IHNvdXJjZUlkOiBBLCB0YXJnZXRJZDogRSB9KSk7CiAgICAgIH0KICAgIH0KICAgIGNvbnN0IEggPSBkZShvLCB4LCBlKTsKICAgIGxldCBHID0gRnQsIE8gPSBGdDsKICAgIGZvciAoY29uc3QgcyBvZiBIKSB7CiAgICAgIGNvbnN0IEEgPSBuZXcgU2V0KHMpLCBFID0geC5maWx0ZXIoCiAgICAgICAgKGcpID0+IEEuaGFzKGcuc291cmNlSWQpICYmIEEuaGFzKGcudGFyZ2V0SWQpCiAgICAgICksIFggPSBoZSgKICAgICAgICBzLAogICAgICAgIEUsCiAgICAgICAgZSwKICAgICAgICBmLAogICAgICAgIHUsCiAgICAgICAgaAogICAgICApOwogICAgICBmb3IgKGNvbnN0IGcgb2YgWC5ub2RlQm94ZXMpCiAgICAgICAgbltnLmlkXSA9IHsKICAgICAgICAgIGlkOiBnLmlkLAogICAgICAgICAgeDogRyArIGcubG9jYWxYLAogICAgICAgICAgeTogTyArIGcubG9jYWxZLAogICAgICAgICAgd2lkdGg6IGcud2lkdGgsCiAgICAgICAgICBoZWlnaHQ6IGcuaGVpZ2h0CiAgICAgICAgfTsKICAgICAgZm9yIChjb25zdCBnIG9mIFguY29udGFpbmVyQm94ZXMpCiAgICAgICAgbVtnLmlkXSA9IHsKICAgICAgICAgIGlkOiBnLmlkLAogICAgICAgICAgeDogRyArIGcubG9jYWxYLAogICAgICAgICAgeTogTyArIGcubG9jYWxZLAogICAgICAgICAgd2lkdGg6IGcud2lkdGgsCiAgICAgICAgICBoZWlnaHQ6IGcuaGVpZ2h0CiAgICAgICAgfTsKICAgICAgYSA/IEcgKz0gWC53aWR0aCArICR0IDogTyArPSBYLmhlaWdodCArICR0OwogICAgfQogICAgcmV0dXJuIEx0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgbiwgbSksIHsgbm9kZXM6IG4sIGNvbnRhaW5lcnM6IG0gfTsKICB9Cn0KZnVuY3Rpb24gaGUoaywgZSwgciwgaCwgbiwgbSkgewogIGNvbnN0IHAgPSBtLmRpcmVjdGlvbiA/PyAiVEIiLCBhID0gcCA9PT0gIlRCIiB8fCBwID09PSAiQlQiLCBmID0gcCA9PT0gIkJUIiB8fCBwID09PSAiUkwiLCB7IGFkakxpc3Q6IG8gfSA9IGt0LmRlY291cGxlU3ViZ3JhcGgoaywgZSksIGQgPSBvZS5hc3NpZ25MYXllcnMoCiAgICBrLAogICAgbywKICAgIGYgPyAiYWxhcCIgOiAiYXNhcCIKICApLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IFt0LCBjXSBvZiBkLmVudHJpZXMoKSkKICAgIGZvciAoY29uc3QgaSBvZiBjKSB1LnNldChpLCB0KTsKICBjb25zdCB4ID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICBmb3IgKGNvbnN0IHQgb2YgZSkKICAgIHguYWRkKHQuc291cmNlSWQpLCB4LmFkZCh0LnRhcmdldElkKTsKICBjb25zdCBQID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgSCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChjb25zdCB0IG9mIGspIHsKICAgIGlmICgheC5oYXModCkpIGNvbnRpbnVlOwogICAgY29uc3QgYyA9IHUuZ2V0KHQpOwogICAgZm9yIChjb25zdCBpIG9mIG50KHQsIHIsIFApKSB7CiAgICAgIGNvbnN0IGwgPSBILmdldChpKTsKICAgICAgbCA/IChsLm1pblIgPSBNYXRoLm1pbihsLm1pblIsIGMpLCBsLm1heFIgPSBNYXRoLm1heChsLm1heFIsIGMpKSA6IEguc2V0KGksIHsgbWluUjogYywgbWF4UjogYyB9KTsKICAgIH0KICB9CiAgZm9yIChjb25zdCB0IG9mIGspIHsKICAgIGlmICh4Lmhhcyh0KSkgY29udGludWU7CiAgICBjb25zdCBjID0gbnQodCwgciwgUCk7CiAgICBpZiAoYy5sZW5ndGggPT09IDApIGNvbnRpbnVlOwogICAgbGV0IGkgPSBudWxsOwogICAgZm9yIChsZXQgSSA9IGMubGVuZ3RoIC0gMTsgSSA+PSAwOyBJLS0pIHsKICAgICAgY29uc3QgTSA9IEguZ2V0KGNbSV0pOwogICAgICBpZiAoTSkgewogICAgICAgIGkgPSBmID8gTS5tYXhSIDogTS5taW5SOwogICAgICAgIGJyZWFrOwogICAgICB9CiAgICB9CiAgICBjb25zdCBsID0gdS5nZXQodCk7CiAgICBpZiAoaSAhPT0gbnVsbCAmJiBpICE9PSBsKSB7CiAgICAgIGNvbnN0IEkgPSBkLmdldChsKTsKICAgICAgaWYgKEkpIHsKICAgICAgICBjb25zdCBNID0gSS5pbmRleE9mKHQpOwogICAgICAgIE0gIT09IC0xICYmIEkuc3BsaWNlKE0sIDEpLCBJLmxlbmd0aCA9PT0gMCAmJiBkLmRlbGV0ZShsKTsKICAgICAgfQogICAgICBkLmhhcyhpKSB8fCBkLnNldChpLCBbXSksIGQuZ2V0KGkpLnB1c2godCksIHUuc2V0KHQsIGkpOwogICAgfQogIH0KICBjb25zdCBHID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgTyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBBID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgRSA9ICh0KSA9PiB7CiAgICBzLmhhcyh0KSB8fCBzLnNldCh0LCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKSwgQS5oYXModCkgfHwgQS5zZXQodCwgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgfTsKICBmb3IgKGNvbnN0IHQgb2YgaykgRSh0KTsKICBsZXQgWCA9IDA7CiAgZm9yIChjb25zdCBbdCwgY10gb2Ygby5lbnRyaWVzKCkpIHsKICAgIGNvbnN0IGkgPSB1LmdldCh0KTsKICAgIGZvciAoY29uc3QgbCBvZiBjKSB7CiAgICAgIGNvbnN0IEkgPSB1LmdldChsKTsKICAgICAgaWYgKEkgLSBpIDw9IDEpCiAgICAgICAgcy5nZXQodCkuYWRkKGwpLCBBLmdldChsKS5hZGQodCk7CiAgICAgIGVsc2UgewogICAgICAgIGNvbnN0IE0gPSBtZSh0LCBsLCByLCBPKSwgRCA9IE0ubGVuZ3RoID4gMCA/IE1bTS5sZW5ndGggLSAxXSA6IG51bGw7CiAgICAgICAgbGV0IHkgPSB0OwogICAgICAgIGNvbnN0IEIgPSBYKys7CiAgICAgICAgZm9yIChsZXQgQyA9IGkgKyAxOyBDIDwgSTsgQysrKSB7CiAgICAgICAgICBjb25zdCBSID0gYF9fZHVtbXlfJHtCfV8ke0N9YDsKICAgICAgICAgIEcuYWRkKFIpLCBPLnNldChSLCBEKSwgRShSKSwgZC5oYXMoQykgfHwgZC5zZXQoQywgW10pLCBkLmdldChDKS5wdXNoKFIpLCB1LnNldChSLCBDKSwgcy5nZXQoeSkuYWRkKFIpLCBBLmdldChSKS5hZGQoeSksIHkgPSBSOwogICAgICAgIH0KICAgICAgICBzLmdldCh5KS5hZGQobCksIEEuZ2V0KGwpLmFkZCh5KTsKICAgICAgfQogICAgfQogIH0KICBjb25zdCBnID0gQXJyYXkuZnJvbShkLmtleXMoKSkuc29ydCgodCwgYykgPT4gdCAtIGMpLCBTID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IHQgb2YgZykgewogICAgY29uc3QgYyA9IGQuZ2V0KHQpIHx8IFtdLCBpID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGMuZm9yRWFjaCgobCwgSSkgPT4gaS5zZXQobCwgSSkpLCBTLnNldCgKICAgICAgdCwKICAgICAgUnQoYywgaSwgciwgTykKICAgICk7CiAgfQogIGZvciAobGV0IHQgPSAwOyB0IDwgNDsgdCsrKSB7CiAgICBmb3IgKGxldCBjID0gMTsgYyA8IGcubGVuZ3RoOyBjKyspIHsKICAgICAgY29uc3QgaSA9IGdbYyAtIDFdLCBsID0gZ1tjXSwgSSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIFMuZ2V0KGkpLmZvckVhY2goKEIsIEMpID0+IEkuc2V0KEIsIEMpKTsKICAgICAgY29uc3QgTSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGMgKyAxIDwgZy5sZW5ndGggJiYgUy5nZXQoZ1tjICsgMV0pLmZvckVhY2goKEIsIEMpID0+IE0uc2V0KEIsIEMpKTsKICAgICAgY29uc3QgRCA9IFMuZ2V0KGwpLCB5ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgRC5mb3JFYWNoKChCLCBDKSA9PiB7CiAgICAgICAgY29uc3QgUiA9IEFycmF5LmZyb20oQS5nZXQoQikgfHwgW10pLmZpbHRlcigodikgPT4gSS5oYXModikpLCBfID0gQXJyYXkuZnJvbShzLmdldChCKSB8fCBbXSkuZmlsdGVyKCh2KSA9PiBNLmhhcyh2KSk7CiAgICAgICAgaWYgKFIubGVuZ3RoID4gMCAmJiBfLmxlbmd0aCA+IDApIHsKICAgICAgICAgIGNvbnN0IHYgPSBSLnJlZHVjZSgoYiwgTCkgPT4gYiArIEkuZ2V0KEwpLCAwKSAvIFIubGVuZ3RoLCB3ID0gXy5yZWR1Y2UoKGIsIEwpID0+IGIgKyBNLmdldChMKSwgMCkgLyBfLmxlbmd0aDsKICAgICAgICAgIHkuc2V0KEIsIHYgKiAwLjggKyB3ICogMC4yKTsKICAgICAgICB9IGVsc2UgUi5sZW5ndGggPiAwID8geS5zZXQoCiAgICAgICAgICBCLAogICAgICAgICAgUi5yZWR1Y2UoKHYsIHcpID0+IHYgKyBJLmdldCh3KSwgMCkgLyBSLmxlbmd0aAogICAgICAgICkgOiBfLmxlbmd0aCA+IDAgPyB5LnNldCgKICAgICAgICAgIEIsCiAgICAgICAgICBfLnJlZHVjZSgodiwgdykgPT4gdiArIE0uZ2V0KHcpLCAwKSAvIF8ubGVuZ3RoCiAgICAgICAgKSA6IHkuc2V0KEIsIEMpOwogICAgICB9KSwgUy5zZXQoCiAgICAgICAgbCwKICAgICAgICBSdChELCB5LCByLCBPKQogICAgICApOwogICAgfQogICAgZm9yIChsZXQgYyA9IGcubGVuZ3RoIC0gMjsgYyA+PSAwOyBjLS0pIHsKICAgICAgY29uc3QgaSA9IGdbYyArIDFdLCBsID0gZ1tjXSwgSSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIFMuZ2V0KGkpLmZvckVhY2goKEIsIEMpID0+IEkuc2V0KEIsIEMpKTsKICAgICAgY29uc3QgTSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGMgLSAxID49IDAgJiYgUy5nZXQoZ1tjIC0gMV0pLmZvckVhY2goKEIsIEMpID0+IE0uc2V0KEIsIEMpKTsKICAgICAgY29uc3QgRCA9IFMuZ2V0KGwpLCB5ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgRC5mb3JFYWNoKChCLCBDKSA9PiB7CiAgICAgICAgY29uc3QgUiA9IEFycmF5LmZyb20ocy5nZXQoQikgfHwgW10pLmZpbHRlcigodikgPT4gSS5oYXModikpLCBfID0gQXJyYXkuZnJvbShBLmdldChCKSB8fCBbXSkuZmlsdGVyKCh2KSA9PiBNLmhhcyh2KSk7CiAgICAgICAgaWYgKFIubGVuZ3RoID4gMCAmJiBfLmxlbmd0aCA+IDApIHsKICAgICAgICAgIGNvbnN0IHYgPSBSLnJlZHVjZSgoYiwgTCkgPT4gYiArIEkuZ2V0KEwpLCAwKSAvIFIubGVuZ3RoLCB3ID0gXy5yZWR1Y2UoKGIsIEwpID0+IGIgKyBNLmdldChMKSwgMCkgLyBfLmxlbmd0aDsKICAgICAgICAgIHkuc2V0KEIsIHYgKiAwLjggKyB3ICogMC4yKTsKICAgICAgICB9IGVsc2UgUi5sZW5ndGggPiAwID8geS5zZXQoCiAgICAgICAgICBCLAogICAgICAgICAgUi5yZWR1Y2UoKHYsIHcpID0+IHYgKyBJLmdldCh3KSwgMCkgLyBSLmxlbmd0aAogICAgICAgICkgOiBfLmxlbmd0aCA+IDAgPyB5LnNldCgKICAgICAgICAgIEIsCiAgICAgICAgICBfLnJlZHVjZSgodiwgdykgPT4gdiArIE0uZ2V0KHcpLCAwKSAvIF8ubGVuZ3RoCiAgICAgICAgKSA6IHkuc2V0KEIsIEMpOwogICAgICB9KSwgUy5zZXQoCiAgICAgICAgbCwKICAgICAgICBSdChELCB5LCByLCBPKQogICAgICApOwogICAgfQogIH0KICBjb25zdCBOID0gZy5tYXAoKHQpID0+IFMuZ2V0KHQpKSwgaiA9IE1hdGgubWF4KDAsIChtLmNoYW5uZWxTcGFjaW5nID8/IHopIC0geiksIFcgPSAodCkgPT4gewogICAgaWYgKEcuaGFzKHQpKSByZXR1cm4gajsKICAgIGNvbnN0IGMgPSBuKHQpOwogICAgcmV0dXJuIGEgPyBjLndpZHRoIDogYy5oZWlnaHQ7CiAgfSwgcSA9IGEgPyBodCA6IHl0ICsgbXQsIGN0ID0gKHQsIGMpID0+IHsKICAgIGNvbnN0IGkgPSBudCh0LCByLCBPKSwgbCA9IG50KGMsIHIsIE8pOwogICAgbGV0IEkgPSAwOwogICAgZm9yICg7IEkgPCBpLmxlbmd0aCAmJiBJIDwgbC5sZW5ndGggJiYgaVtJXSA9PT0gbFtJXTsgKQogICAgICBJKys7CiAgICBjb25zdCBNID0gaS5sZW5ndGggLSBJICsgKGwubGVuZ3RoIC0gSSk7CiAgICByZXR1cm4gKEcuaGFzKHQpIHx8IEcuaGFzKGMpID8geiAvIDIgOiB6KSArIE0gKiBxOwogIH0sIHR0ID0gKHQsIGMpID0+IHsKICAgIGNvbnN0IGkgPSBudCh0LCByLCBPKSwgbCA9IG50KGMsIHIsIE8pOwogICAgcmV0dXJuIGkubGVuZ3RoID4gMCAmJiBsLmxlbmd0aCA+IDAgJiYgaVswXSA9PT0gbFswXTsKICB9LCBUID0gTHQuYXNzaWduQnJhbmRlc0tvcGYoewogICAgbGF5ZXJzOiBOLAogICAgYWRqTGlzdDogcywKICAgIGluQWRqTGlzdDogQSwKICAgIGR1bW15SWRzOiBHLAogICAgZ2V0QnJlYWR0aDogVywKICAgIHNlY29uZGFyeUdhcDogeiwKICAgIGdldEdhcDogY3QsCiAgICBzYW1lR3JvdXA6IHR0CiAgfSksIGZ0ID0gKGYgPyBbLi4uZ10ucmV2ZXJzZSgpIDogZykuZmlsdGVyKAogICAgKHQpID0+IChTLmdldCh0KSB8fCBbXSkuc29tZSgoYykgPT4gIUcuaGFzKGMpKQogICksIEYgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBZID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgJCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChsZXQgdCA9IDA7IHQgPCBmdC5sZW5ndGg7IHQrKykgewogICAgY29uc3QgYyA9IGZ0W3RdOwogICAgZm9yIChjb25zdCBpIG9mIFMuZ2V0KGMpIHx8IFtdKQogICAgICBpZiAoIUcuaGFzKGkpKSB7CiAgICAgICAgJC5zZXQoaSwgdCk7CiAgICAgICAgZm9yIChjb25zdCBsIG9mIG50KGksIHIsIE8pKSB7CiAgICAgICAgICBjb25zdCBJID0gRi5nZXQobCk7CiAgICAgICAgICBJID8gKEkubWluUElkeCA9IE1hdGgubWluKEkubWluUElkeCwgdCksIEkubWF4UElkeCA9IE1hdGgubWF4KEkubWF4UElkeCwgdCkpIDogRi5zZXQobCwgeyBtaW5QSWR4OiB0LCBtYXhQSWR4OiB0IH0pLCBZLmhhcyhsKSB8fCBZLnNldChsLCBbXSksIFkuZ2V0KGwpLnB1c2goaSk7CiAgICAgICAgfQogICAgICB9CiAgfQogIGNvbnN0IFUgPSBmdC5tYXAoCiAgICAodCkgPT4gKFMuZ2V0KHQpIHx8IFtdKS5maWx0ZXIoKGMpID0+ICFHLmhhcyhjKSkKICApLCBKID0gdWUociksIHJ0ID0gQXJyYXkuZnJvbShGLmtleXMoKSkuc29ydCgKICAgICh0LCBjKSA9PiAoSi5nZXQoYykgfHwgMCkgLSAoSi5nZXQodCkgfHwgMCkKICApLCBkdCA9IGEgPyBodCA6IHl0ICsgbXQsIHd0ID0gYSA/IGh0IDogbXQsIGJ0ID0gYSA/IER0IDogMCwgZXQgPSAodCkgPT4gewogICAgbGV0IGMgPSAxIC8gMCwgaSA9IC0xIC8gMDsKICAgIGZvciAoY29uc3QgTSBvZiBoLmdldCh0KSB8fCBbXSkKICAgICAgaWYgKEYuaGFzKE0pKSB7CiAgICAgICAgY29uc3QgRCA9IGV0KE0pOwogICAgICAgIGMgPSBNYXRoLm1pbihjLCBELmxlZnQpLCBpID0gTWF0aC5tYXgoaSwgRC5yaWdodCk7CiAgICAgIH0gZWxzZSBpZiAoVC5oYXMoTSkpIHsKICAgICAgICBjb25zdCBEID0gVC5nZXQoTSk7CiAgICAgICAgYyA9IE1hdGgubWluKGMsIEQpLCBpID0gTWF0aC5tYXgoaSwgRCArIFcoTSkpOwogICAgICB9CiAgICBjb25zdCBsID0gYyAtIGR0LCBJID0gTWF0aC5tYXgoaSArIHd0LCBsICsgYnQpOwogICAgcmV0dXJuIHsgbGVmdDogbCwgcmlnaHQ6IEkgfTsKICB9LCBsdCA9ICh0LCBjKSA9PiB7CiAgICBjb25zdCBpID0gbnQodCwgciwgTyk7CiAgICBsZXQgbCA9IDA7CiAgICBmb3IgKDsgbCA8IGkubGVuZ3RoICYmIGwgPCBjLmxlbmd0aCAmJiBpW2xdID09PSBjW2xdOyApCiAgICAgIGwrKzsKICAgIHJldHVybiBsIDwgaS5sZW5ndGggPyBpW2xdIDogbnVsbDsKICB9LCBpdCA9ICh0LCBjKSA9PiB7CiAgICBjb25zdCBpID0gbHQodCwgYyk7CiAgICBpZiAoaSAmJiBGLmhhcyhpKSkKICAgICAgcmV0dXJuIGV0KGkpOwogICAgY29uc3QgbCA9IFQuZ2V0KHQpID8/IDA7CiAgICByZXR1cm4geyBsZWZ0OiBsLCByaWdodDogbCArIFcodCkgfTsKICB9LCBQdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChsZXQgdCA9IDA7IHQgPCAzOyB0KyspCiAgICBmb3IgKGNvbnN0IGMgb2YgcnQpIHsKICAgICAgY29uc3QgaSA9IEYuZ2V0KGMpLCBsID0gWS5nZXQoYyksIEkgPSBuZXcgU2V0KGwpLCBNID0gWy4uLm50KGMsIHIsIFB0KSwgY107CiAgICAgIGxldCBEID0gMCwgeSA9IGV0KGMpOwogICAgICBmb3IgKGxldCBDID0gaS5taW5QSWR4OyBDIDw9IGkubWF4UElkeDsgQysrKSB7CiAgICAgICAgY29uc3QgUiA9IFVbQ10sIF8gPSBSLmZpbmRJbmRleCgodikgPT4gSS5oYXModikpOwogICAgICAgIGlmICghKF8gPD0gMCkpCiAgICAgICAgICBmb3IgKGxldCB2ID0gMDsgdiA8IF87IHYrKykgewogICAgICAgICAgICBjb25zdCB3ID0gUlt2XSwgYiA9IGl0KHcsIE0pOwogICAgICAgICAgICBEID0gTWF0aC5tYXgoRCwgYi5yaWdodCArIHogLSB5LmxlZnQpOwogICAgICAgICAgfQogICAgICB9CiAgICAgIGlmIChEID4gMCkgewogICAgICAgIGZvciAoY29uc3QgQyBvZiBsKQogICAgICAgICAgVC5zZXQoQywgKFQuZ2V0KEMpID8/IDApICsgRCk7CiAgICAgICAgeSA9IGV0KGMpOwogICAgICB9CiAgICAgIGNvbnN0IEIgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpOwogICAgICBmb3IgKGxldCBDID0gaS5taW5QSWR4OyBDIDw9IGkubWF4UElkeDsgQysrKSB7CiAgICAgICAgY29uc3QgUiA9IFVbQ107CiAgICAgICAgbGV0IF8gPSAtMTsKICAgICAgICBmb3IgKGxldCB3ID0gUi5sZW5ndGggLSAxOyB3ID49IDA7IHctLSkKICAgICAgICAgIGlmIChJLmhhcyhSW3ddKSkgewogICAgICAgICAgICBfID0gdzsKICAgICAgICAgICAgYnJlYWs7CiAgICAgICAgICB9CiAgICAgICAgaWYgKF8gPT09IC0xIHx8IF8gPT09IFIubGVuZ3RoIC0gMSkgY29udGludWU7CiAgICAgICAgbGV0IHYgPSB5LnJpZ2h0ICsgejsKICAgICAgICBmb3IgKGxldCB3ID0gXyArIDE7IHcgPCBSLmxlbmd0aDsgdysrKSB7CiAgICAgICAgICBjb25zdCBiID0gUlt3XSwgTCA9IGx0KGIsIE0pOwogICAgICAgICAgaWYgKEwgJiYgRi5oYXMoTCkpIHsKICAgICAgICAgICAgaWYgKCFCLmhhcyhMKSkgewogICAgICAgICAgICAgIEIuYWRkKEwpOwogICAgICAgICAgICAgIGNvbnN0IFEgPSBldChMKTsKICAgICAgICAgICAgICBpZiAoUS5sZWZ0IDwgdikgewogICAgICAgICAgICAgICAgY29uc3QgWiA9IHYgLSBRLmxlZnQ7CiAgICAgICAgICAgICAgICBmb3IgKGNvbnN0IEsgb2YgWS5nZXQoTCkgfHwgW10pCiAgICAgICAgICAgICAgICAgIFQuc2V0KEssIChULmdldChLKSA/PyAwKSArIFopOwogICAgICAgICAgICAgIH0KICAgICAgICAgICAgfQogICAgICAgICAgICBjb25zdCBWID0gZXQoTCk7CiAgICAgICAgICAgIHYgPSBNYXRoLm1heCh2LCBWLnJpZ2h0ICsgeik7CiAgICAgICAgICB9IGVsc2UgewogICAgICAgICAgICBjb25zdCBWID0gVC5nZXQoYikgPz8gMDsKICAgICAgICAgICAgViA8IHYgPyAoVC5zZXQoYiwgdiksIHYgKz0gVyhiKSArIHopIDogdiA9IFYgKyBXKGIpICsgejsKICAgICAgICAgIH0KICAgICAgICB9CiAgICAgIH0KICAgIH0KICBmb3IgKGNvbnN0IHQgb2YgcnQpIHsKICAgIGNvbnN0IGMgPSAoaC5nZXQodCkgfHwgW10pLmZpbHRlcigKICAgICAgKHcpID0+IEYuaGFzKHcpIHx8IFQuaGFzKHcpCiAgICApOwogICAgaWYgKGMubGVuZ3RoIDw9IDEpIGNvbnRpbnVlOwogICAgY29uc3QgaSA9ICh3KSA9PiB7CiAgICAgIGlmIChGLmhhcyh3KSkgcmV0dXJuIGV0KHcpOwogICAgICBjb25zdCBiID0gVC5nZXQodyk7CiAgICAgIHJldHVybiB7IGxlZnQ6IGIsIHJpZ2h0OiBiICsgVyh3KSB9OwogICAgfSwgbCA9ICh3KSA9PiB7CiAgICAgIGlmIChGLmhhcyh3KSkgcmV0dXJuIEYuZ2V0KHcpOwogICAgICBjb25zdCBiID0gJC5nZXQodyk7CiAgICAgIHJldHVybiB7IG1pblBJZHg6IGIsIG1heFBJZHg6IGIgfTsKICAgIH0sIEkgPSAodywgYikgPT4gewogICAgICBpZiAoIShNYXRoLmFicyhiKSA8IDFlLTYpKQogICAgICAgIGlmIChGLmhhcyh3KSkKICAgICAgICAgIGZvciAoY29uc3QgTCBvZiBZLmdldCh3KSB8fCBbXSkKICAgICAgICAgICAgVC5zZXQoTCwgKFQuZ2V0KEwpID8/IDApICsgYik7CiAgICAgICAgZWxzZQogICAgICAgICAgVC5zZXQodywgKFQuZ2V0KHcpID8/IDApICsgYik7CiAgICB9OwogICAgbGV0IE0gPSAxIC8gMCwgRCA9IC0xIC8gMDsKICAgIGZvciAoY29uc3QgdyBvZiBjKSB7CiAgICAgIGNvbnN0IGIgPSBpKHcpOwogICAgICBNID0gTWF0aC5taW4oTSwgYi5sZWZ0KSwgRCA9IE1hdGgubWF4KEQsIGIucmlnaHQpOwogICAgfQogICAgY29uc3QgeSA9ICh3KSA9PiB7CiAgICAgIGxldCBiID0gLTEgLyAwLCBMID0gMSAvIDA7CiAgICAgIGZvciAoY29uc3QgViBvZiB3KSB7CiAgICAgICAgY29uc3QgUSA9IGkoViksIFogPSBsKFYpOwogICAgICAgIGIgPSBNYXRoLm1heChiLCBNIC0gUS5sZWZ0KSwgTCA9IE1hdGgubWluKEwsIEQgLSBRLnJpZ2h0KTsKICAgICAgICBmb3IgKGNvbnN0IEsgb2YgYykgewogICAgICAgICAgaWYgKHcuaGFzKEspKSBjb250aW51ZTsKICAgICAgICAgIGNvbnN0IG90ID0gbChLKTsKICAgICAgICAgIGlmIChvdC5tYXhQSWR4IDwgWi5taW5QSWR4IHx8IG90Lm1pblBJZHggPiBaLm1heFBJZHgpIGNvbnRpbnVlOwogICAgICAgICAgY29uc3Qgc3QgPSBpKEspOwogICAgICAgICAgc3QucmlnaHQgPD0gUS5sZWZ0ICsgMWUtNiA/IGIgPSBNYXRoLm1heChiLCBzdC5yaWdodCArIHogLSBRLmxlZnQpIDogc3QubGVmdCA+PSBRLnJpZ2h0IC0gMWUtNiAmJiAoTCA9IE1hdGgubWluKEwsIHN0LmxlZnQgLSB6IC0gUS5yaWdodCkpOwogICAgICAgIH0KICAgICAgfQogICAgICByZXR1cm4geyBtaW5EZWx0YTogYiwgbWF4RGVsdGE6IEwgfTsKICAgIH0sIEIgPSBuZXcgU2V0KGMpLCBDID0gKHcpID0+IHsKICAgICAgdmFyIEwsIFY7CiAgICAgIGxldCBiID0gdzsKICAgICAgZm9yICg7IGI7ICkgewogICAgICAgIGlmIChCLmhhcyhiKSkgcmV0dXJuIGI7CiAgICAgICAgYiA9ICgoTCA9IHIubm9kZXNbYl0pID09IG51bGwgPyB2b2lkIDAgOiBMLnBhcmVudElkKSA/PyAoKFYgPSByLmNvbnRhaW5lcnNbYl0pID09IG51bGwgPyB2b2lkIDAgOiBWLnBhcmVudElkKSA/PyBudWxsOwogICAgICB9CiAgICAgIHJldHVybiBudWxsOwogICAgfSwgUiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IHcgb2YgYykgUi5zZXQodywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICBmb3IgKGNvbnN0IHcgb2YgZSkgewogICAgICBjb25zdCBiID0gQyh3LnNvdXJjZUlkKSwgTCA9IEMody50YXJnZXRJZCk7CiAgICAgIGIgJiYgTCAmJiBiICE9PSBMICYmIChSLmdldChiKS5hZGQoTCksIFIuZ2V0KEwpLmFkZChiKSk7CiAgICB9CiAgICBmb3IgKGxldCB3ID0gMDsgdyA8IDI7IHcrKykKICAgICAgZm9yIChjb25zdCBiIG9mIGMpIHsKICAgICAgICBjb25zdCBMID0gQXJyYXkuZnJvbShSLmdldChiKSB8fCBbXSk7CiAgICAgICAgaWYgKEwubGVuZ3RoID09PSAwKSBjb250aW51ZTsKICAgICAgICBjb25zdCBWID0gTC5yZWR1Y2UoKHN0LCB4dCkgPT4gewogICAgICAgICAgY29uc3QgU3QgPSBpKHh0KTsKICAgICAgICAgIHJldHVybiBzdCArIChTdC5sZWZ0ICsgU3QucmlnaHQpIC8gMjsKICAgICAgICB9LCAwKSAvIEwubGVuZ3RoLCBRID0gaShiKSwgWiA9IFYgLSAoUS5sZWZ0ICsgUS5yaWdodCkgLyAyLCB7IG1pbkRlbHRhOiBLLCBtYXhEZWx0YTogb3QgfSA9IHkoLyogQF9fUFVSRV9fICovIG5ldyBTZXQoW2JdKSk7CiAgICAgICAgSyA8PSBvdCAmJiBJKGIsIE1hdGgubWF4KEssIE1hdGgubWluKG90LCBaKSkpOwogICAgICB9CiAgICBjb25zdCBfID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgdiA9IFtdOwogICAgZm9yIChjb25zdCB3IG9mIGMpIHsKICAgICAgaWYgKF8uaGFzKHcpKSBjb250aW51ZTsKICAgICAgY29uc3QgYiA9IFtdLCBMID0gW3ddOwogICAgICBmb3IgKF8uYWRkKHcpOyBMLmxlbmd0aCA+IDA7ICkgewogICAgICAgIGNvbnN0IFYgPSBMLnNoaWZ0KCk7CiAgICAgICAgYi5wdXNoKFYpOwogICAgICAgIGZvciAoY29uc3QgUSBvZiBSLmdldChWKSB8fCBbXSkKICAgICAgICAgIF8uaGFzKFEpIHx8IChfLmFkZChRKSwgTC5wdXNoKFEpKTsKICAgICAgfQogICAgICB2LnB1c2goYik7CiAgICB9CiAgICBpZiAodi5sZW5ndGggPiAxKSB7CiAgICAgIGNvbnN0IHcgPSAoWikgPT4gWi5yZWR1Y2UoCiAgICAgICAgKEssIG90KSA9PiB7CiAgICAgICAgICB2YXIgc3Q7CiAgICAgICAgICByZXR1cm4gSyArIChGLmhhcyhvdCkgJiYgKChzdCA9IFkuZ2V0KG90KSkgPT0gbnVsbCA/IHZvaWQgMCA6IHN0Lmxlbmd0aCkgfHwgMSk7CiAgICAgICAgfSwKICAgICAgICAwCiAgICAgICk7CiAgICAgIHYuc29ydCgoWiwgSykgPT4gdyhLKSAtIHcoWikpOwogICAgICBjb25zdCBiID0gdlswXSwgTCA9IChaKSA9PiB7CiAgICAgICAgbGV0IEsgPSAxIC8gMCwgb3QgPSAtMSAvIDA7CiAgICAgICAgZm9yIChjb25zdCBzdCBvZiBaKSB7CiAgICAgICAgICBjb25zdCB4dCA9IGkoc3QpOwogICAgICAgICAgSyA9IE1hdGgubWluKEssIHh0LmxlZnQpLCBvdCA9IE1hdGgubWF4KG90LCB4dC5yaWdodCk7CiAgICAgICAgfQogICAgICAgIHJldHVybiAoSyArIG90KSAvIDI7CiAgICAgIH0sIFYgPSBMKGIpLCBRID0gdi5zbGljZSgxKS5zb3J0KAogICAgICAgIChaLCBLKSA9PiBNYXRoLmFicyhMKFopIC0gVikgLSBNYXRoLmFicyhMKEspIC0gVikKICAgICAgKTsKICAgICAgZm9yIChjb25zdCBaIG9mIFEpIHsKICAgICAgICBjb25zdCBLID0gViAtIEwoWiksIHsgbWluRGVsdGE6IG90LCBtYXhEZWx0YTogc3QgfSA9IHkobmV3IFNldChaKSk7CiAgICAgICAgaWYgKG90IDw9IHN0KSB7CiAgICAgICAgICBjb25zdCB4dCA9IE1hdGgubWF4KG90LCBNYXRoLm1pbihzdCwgSykpOwogICAgICAgICAgZm9yIChjb25zdCBTdCBvZiBaKQogICAgICAgICAgICBJKFN0LCB4dCk7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgfQogIGNvbnN0IHB0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IHQgb2YgVSkKICAgIGZvciAoY29uc3QgYyBvZiB0KSBwdC5zZXQoYywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgZm9yIChjb25zdCB0IG9mIGUpCiAgICBwdC5oYXModC5zb3VyY2VJZCkgJiYgcHQuaGFzKHQudGFyZ2V0SWQpICYmIChwdC5nZXQodC5zb3VyY2VJZCkuYWRkKHQudGFyZ2V0SWQpLCBwdC5nZXQodC50YXJnZXRJZCkuYWRkKHQuc291cmNlSWQpKTsKICBmb3IgKGxldCB0ID0gMDsgdCA8IDI7IHQrKykKICAgIGZvciAobGV0IGMgPSAwOyBjIDwgVS5sZW5ndGg7IGMrKykgewogICAgICBjb25zdCBpID0gVVtjXTsKICAgICAgZm9yIChsZXQgbCA9IDA7IGwgPCBpLmxlbmd0aDsgbCsrKSB7CiAgICAgICAgY29uc3QgSSA9IGlbbF07CiAgICAgICAgaWYgKG50KEksIHIsIE8pLmxlbmd0aCA+IDApIGNvbnRpbnVlOwogICAgICAgIGNvbnN0IE0gPSBBcnJheS5mcm9tKHB0LmdldChJKSB8fCBbXSk7CiAgICAgICAgaWYgKE0ubGVuZ3RoID09PSAwKSBjb250aW51ZTsKICAgICAgICBjb25zdCBEID0gVC5nZXQoSSksIHkgPSBXKEkpLCBCID0gTS5yZWR1Y2UoKF8sIHYpID0+IHsKICAgICAgICAgIGNvbnN0IHcgPSBULmdldCh2KTsKICAgICAgICAgIHJldHVybiBfICsgdyArIFcodikgLyAyOwogICAgICAgIH0sIDApIC8gTS5sZW5ndGg7CiAgICAgICAgbGV0IEMgPSAtMSAvIDAsIFIgPSAxIC8gMDsKICAgICAgICBpZiAobCA+IDApIHsKICAgICAgICAgIGNvbnN0IF8gPSBpdChpW2wgLSAxXSwgW10pOwogICAgICAgICAgQyA9IE1hdGgubWF4KEMsIF8ucmlnaHQgKyB6KTsKICAgICAgICB9CiAgICAgICAgaWYgKGwgPCBpLmxlbmd0aCAtIDEpIHsKICAgICAgICAgIGNvbnN0IF8gPSBpdChpW2wgKyAxXSwgW10pOwogICAgICAgICAgUiA9IE1hdGgubWluKFIsIF8ubGVmdCAtIHopOwogICAgICAgIH0KICAgICAgICBmb3IgKGNvbnN0IF8gb2YgcnQpIHsKICAgICAgICAgIGNvbnN0IHYgPSBGLmdldChfKTsKICAgICAgICAgIGlmIChjIDwgdi5taW5QSWR4IHx8IGMgPiB2Lm1heFBJZHgpIGNvbnRpbnVlOwogICAgICAgICAgY29uc3QgdyA9IGV0KF8pOwogICAgICAgICAgdy5yaWdodCA8PSBEICsgMWUtNiA/IEMgPSBNYXRoLm1heChDLCB3LnJpZ2h0ICsgeikgOiB3LmxlZnQgPj0gRCArIHkgLSAxZS02ICYmIChSID0gTWF0aC5taW4oUiwgdy5sZWZ0IC0geikpOwogICAgICAgIH0KICAgICAgICBpZiAoQyA8PSBSIC0geSkgewogICAgICAgICAgY29uc3QgXyA9IEIgLSB5IC8gMjsKICAgICAgICAgIFQuc2V0KEksIE1hdGgubWF4KEMsIE1hdGgubWluKFIgLSB5LCBfKSkpOwogICAgICAgIH0KICAgICAgfQogICAgfQogIGNvbnN0IEJ0ID0geiAqIDIsIGd0ID0gW107CiAgZm9yIChjb25zdCB0IG9mIFUpCiAgICBmb3IgKGNvbnN0IGMgb2YgdCkgewogICAgICBjb25zdCBpID0gVC5nZXQoYyk7CiAgICAgIGd0LnB1c2goeyBsZWZ0OiBpLCByaWdodDogaSArIFcoYykgfSk7CiAgICB9CiAgZm9yIChjb25zdCB0IG9mIHJ0KQogICAgZ3QucHVzaChldCh0KSk7CiAgaWYgKGd0Lmxlbmd0aCA+IDApIHsKICAgIGd0LnNvcnQoKGMsIGkpID0+IGMubGVmdCAtIGkubGVmdCk7CiAgICBjb25zdCB0ID0gW3sgLi4uZ3RbMF0gfV07CiAgICBmb3IgKGxldCBjID0gMTsgYyA8IGd0Lmxlbmd0aDsgYysrKSB7CiAgICAgIGNvbnN0IGkgPSBndFtjXSwgbCA9IHRbdC5sZW5ndGggLSAxXTsKICAgICAgaS5sZWZ0IDw9IGwucmlnaHQgKyBCdCA/IGwucmlnaHQgPSBNYXRoLm1heChsLnJpZ2h0LCBpLnJpZ2h0KSA6IHQucHVzaCh7IC4uLmkgfSk7CiAgICB9CiAgICBpZiAodC5sZW5ndGggPiAxKSB7CiAgICAgIGNvbnN0IGMgPSBbMF07CiAgICAgIGxldCBpID0gMDsKICAgICAgZm9yIChsZXQgbCA9IDE7IGwgPCB0Lmxlbmd0aDsgbCsrKQogICAgICAgIGkgKz0gdFtsXS5sZWZ0IC0gdFtsIC0gMV0ucmlnaHQgLSBCdCwgYy5wdXNoKGkpOwogICAgICBmb3IgKGNvbnN0IGwgb2YgVSkKICAgICAgICBmb3IgKGNvbnN0IEkgb2YgbCkgewogICAgICAgICAgY29uc3QgTSA9IFQuZ2V0KEkpOwogICAgICAgICAgbGV0IEQgPSB0Lmxlbmd0aCAtIDE7CiAgICAgICAgICBmb3IgKGxldCB5ID0gMDsgeSA8IHQubGVuZ3RoOyB5KyspCiAgICAgICAgICAgIGlmIChNID49IHRbeV0ubGVmdCAtIDFlLTYgJiYgTSA8PSB0W3ldLnJpZ2h0ICsgMWUtNikgewogICAgICAgICAgICAgIEQgPSB5OwogICAgICAgICAgICAgIGJyZWFrOwogICAgICAgICAgICB9CiAgICAgICAgICBjW0RdID4gMCAmJiBULnNldChJLCBNIC0gY1tEXSk7CiAgICAgICAgfQogICAgfQogIH0KICBjb25zdCBDdCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIEl0ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBsZXQgQXQgPSAwLCBPdCA9IDA7CiAgY29uc3QgVHQgPSAodCwgYykgPT4gewogICAgY29uc3QgaSA9IFtdLCBsID0gYyA/IGEgPyB5dCArIG10IDogaHQgOiBhID8gbXQgOiBodDsKICAgIGZvciAoY29uc3QgSSBvZiBVW3RdKSB7CiAgICAgIGNvbnN0IE0gPSBudChJLCByLCBPKTsKICAgICAgbGV0IEQgPSAwLCB5ID0gbnVsbDsKICAgICAgZm9yIChjb25zdCBCIG9mIE0pIHsKICAgICAgICBjb25zdCBDID0gRi5nZXQoQik7CiAgICAgICAgKGMgPyAoQyA9PSBudWxsID8gdm9pZCAwIDogQy5taW5QSWR4KSA9PT0gdCA6IChDID09IG51bGwgPyB2b2lkIDAgOiBDLm1heFBJZHgpID09PSB0KSAmJiAoRCsrLCB5IHx8ICh5ID0gQikpOwogICAgICB9CiAgICAgIGlmICh5KSB7CiAgICAgICAgY29uc3QgQiA9IGV0KHkpOwogICAgICAgIGkucHVzaCh7IGxlZnQ6IEIubGVmdCwgcmlnaHQ6IEIucmlnaHQsIGV4dHJhOiBEICogbCB9KTsKICAgICAgfSBlbHNlIHsKICAgICAgICBjb25zdCBCID0gVC5nZXQoSSkgPz8gMDsKICAgICAgICBpLnB1c2goeyBsZWZ0OiBCLCByaWdodDogQiArIFcoSSksIGV4dHJhOiAwIH0pOwogICAgICB9CiAgICB9CiAgICByZXR1cm4gaTsKICB9OwogIGxldCBfdCA9IFtdOwogIGNvbnN0IFZ0ID0gMjQ7CiAgZm9yIChsZXQgdCA9IDA7IHQgPCBmdC5sZW5ndGg7IHQrKykgewogICAgY29uc3QgYyA9IFVbdF0sIGkgPSBUdCh0LCAhMCk7CiAgICBpZiAodCA+IDApIHsKICAgICAgbGV0IE0gPSBzZTsKICAgICAgZm9yIChjb25zdCBEIG9mIF90KQogICAgICAgIGZvciAoY29uc3QgeSBvZiBpKQogICAgICAgICAgRC5sZWZ0IDwgeS5yaWdodCArIHogJiYgRC5yaWdodCArIHogPiB5LmxlZnQgJiYgKE0gPSBNYXRoLm1heCgKICAgICAgICAgICAgTSwKICAgICAgICAgICAgRC5leHRyYSArIHkuZXh0cmEgKyBWdAogICAgICAgICAgKSk7CiAgICAgIEF0ID0gT3QgKyBNOwogICAgfQogICAgbGV0IGwgPSAhMTsKICAgIGZvciAoY29uc3QgTSBvZiBjKQogICAgICBmb3IgKGNvbnN0IEQgb2YgbnQoTSwgciwgTykpIHsKICAgICAgICBjb25zdCB5ID0gRi5nZXQoRCk7CiAgICAgICAgIWEgJiYgKHkgPT0gbnVsbCA/IHZvaWQgMCA6IHkubWluUElkeCkgPT09IHQgJiYgKHkgPT0gbnVsbCA/IHZvaWQgMCA6IHkubWF4UElkeCkgPT09IHQgJiYgKGwgPSAhMCk7CiAgICAgIH0KICAgIGxldCBJID0gbCA/IE1hdGgubWF4KDAsIER0IC0gaHQgKiAyKSA6IDA7CiAgICBmb3IgKGNvbnN0IE0gb2YgYykgewogICAgICBjb25zdCBEID0gbihNKSwgeSA9IGEgPyBELmhlaWdodCA6IEQud2lkdGgsIEIgPSBULmdldChNKSA/PyAwLCBDID0gewogICAgICAgIGlkOiBNLAogICAgICAgIGxvY2FsWDogYSA/IEIgOiBBdCwKICAgICAgICBsb2NhbFk6IGEgPyBBdCA6IEIsCiAgICAgICAgd2lkdGg6IEQud2lkdGgsCiAgICAgICAgaGVpZ2h0OiBELmhlaWdodAogICAgICB9OwogICAgICByLmNvbnRhaW5lcnNbTV0gPyBJdC5zZXQoTSwgQykgOiBDdC5zZXQoTSwgQyksIEkgPSBNYXRoLm1heChJLCB5KTsKICAgIH0KICAgIE90ID0gQXQgKyBJLCBfdCA9IFR0KHQsICExKTsKICB9CiAgZm9yIChjb25zdCB0IG9mIHJ0KSB7CiAgICBjb25zdCBjID0gaC5nZXQodCkgfHwgW107CiAgICBpZiAoYy5sZW5ndGggPT09IDApIGNvbnRpbnVlOwogICAgbGV0IGkgPSAxIC8gMCwgbCA9IDEgLyAwLCBJID0gLTEgLyAwLCBNID0gLTEgLyAwOwogICAgZm9yIChjb25zdCBEIG9mIGMpIHsKICAgICAgY29uc3QgeSA9IEN0LmdldChEKSB8fCBJdC5nZXQoRCk7CiAgICAgIHkgJiYgKGkgPSBNYXRoLm1pbihpLCB5LmxvY2FsWCksIGwgPSBNYXRoLm1pbihsLCB5LmxvY2FsWSksIEkgPSBNYXRoLm1heChJLCB5LmxvY2FsWCArIHkud2lkdGgpLCBNID0gTWF0aC5tYXgoTSwgeS5sb2NhbFkgKyB5LmhlaWdodCkpOwogICAgfQogICAgTnVtYmVyLmlzRmluaXRlKGkpICYmIEl0LnNldCh0LCB7CiAgICAgIGlkOiB0LAogICAgICBsb2NhbFg6IGkgLSBodCwKICAgICAgbG9jYWxZOiBsIC0geXQgLSBtdCwKICAgICAgd2lkdGg6IE1hdGgubWF4KEkgLSBpICsgaHQgKiAyLCBEdCksCiAgICAgIGhlaWdodDogTSAtIGwgKyB5dCArIG10ICogMgogICAgfSk7CiAgfQogIGNvbnN0IE10ID0gWy4uLkN0LnZhbHVlcygpLCAuLi5JdC52YWx1ZXMoKV0sIHp0ID0gTWF0aC5taW4oLi4uTXQubWFwKCh0KSA9PiB0LmxvY2FsWCksIDApLCBKdCA9IE1hdGgubWluKC4uLk10Lm1hcCgodCkgPT4gdC5sb2NhbFkpLCAwKTsKICBmb3IgKGNvbnN0IHQgb2YgTXQpCiAgICB0LmxvY2FsWCAtPSB6dCwgdC5sb2NhbFkgLT0gSnQ7CiAgY29uc3QgUXQgPSBNYXRoLm1heCguLi5NdC5tYXAoKHQpID0+IHQubG9jYWxYICsgdC53aWR0aCksIDApLCBadCA9IE1hdGgubWF4KC4uLk10Lm1hcCgodCkgPT4gdC5sb2NhbFkgKyB0LmhlaWdodCksIDApOwogIHJldHVybiB7CiAgICB3aWR0aDogUXQsCiAgICBoZWlnaHQ6IFp0LAogICAgbm9kZUJveGVzOiBBcnJheS5mcm9tKEN0LnZhbHVlcygpKSwKICAgIGNvbnRhaW5lckJveGVzOiBBcnJheS5mcm9tKEl0LnZhbHVlcygpKQogIH07Cn0KZnVuY3Rpb24gUnQoaywgZSwgciwgaCkgewogIGNvbnN0IG4gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBtID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgcCA9IChmKSA9PiB7CiAgICB2YXIgZDsKICAgIGlmIChtLmhhcyhmKSkgcmV0dXJuOwogICAgbS5hZGQoZik7CiAgICBjb25zdCBvID0gKChkID0gci5jb250YWluZXJzW2ZdKSA9PSBudWxsID8gdm9pZCAwIDogZC5wYXJlbnRJZCkgPz8gbnVsbDsKICAgIG4uaGFzKG8pIHx8IG4uc2V0KG8sIFtdKSwgbi5nZXQobykucHVzaCh7IGtleTogZiwgc2NvcmU6IDAgfSk7CiAgfTsKICBmb3IgKGNvbnN0IGYgb2YgaykgewogICAgY29uc3QgbyA9IG50KGYsIHIsIGgpOwogICAgZm9yIChjb25zdCB1IG9mIG8pIHAodSk7CiAgICBjb25zdCBkID0gby5sZW5ndGggPiAwID8gb1tvLmxlbmd0aCAtIDFdIDogbnVsbDsKICAgIG4uaGFzKGQpIHx8IG4uc2V0KGQsIFtdKSwgbi5nZXQoZCkucHVzaCh7CiAgICAgIGtleTogZiwKICAgICAgbGVhZklkOiBmLAogICAgICBzY29yZTogZS5nZXQoZikgPz8gMAogICAgfSk7CiAgfQogIGNvbnN0IGEgPSAoZikgPT4gewogICAgY29uc3QgZCA9IChuLmdldChmKSB8fCBbXSkubWFwKChQKSA9PiBQLmxlYWZJZCA/IHsgaWRzOiBbUC5sZWFmSWRdLCBhdmdTY29yZTogUC5zY29yZSB9IDogYShQLmtleSkpOwogICAgZC5zb3J0KChQLCBIKSA9PiBQLmF2Z1Njb3JlIC0gSC5hdmdTY29yZSk7CiAgICBjb25zdCB1ID0gZC5mbGF0TWFwKChQKSA9PiBQLmlkcyksIHggPSBkLmxlbmd0aCA+IDAgPyBkLnJlZHVjZSgoUCwgSCkgPT4gUCArIEguYXZnU2NvcmUsIDApIC8gZC5sZW5ndGggOiAwOwogICAgcmV0dXJuIHsgaWRzOiB1LCBhdmdTY29yZTogeCB9OwogIH07CiAgcmV0dXJuIGEobnVsbCkuaWRzOwp9CmZ1bmN0aW9uIGRlKGssIGUsIHIpIHsKICBjb25zdCBoID0gbmV3IFNldChrKSwgbiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgZm9yIChjb25zdCBvIG9mIGspIG4uc2V0KG8sIFtdKTsKICBmb3IgKGNvbnN0IG8gb2YgZSkKICAgICFoLmhhcyhvLnNvdXJjZUlkKSB8fCAhaC5oYXMoby50YXJnZXRJZCkgfHwgKG4uZ2V0KG8uc291cmNlSWQpLnB1c2goby50YXJnZXRJZCksIG4uZ2V0KG8udGFyZ2V0SWQpLnB1c2goby5zb3VyY2VJZCkpOwogIGNvbnN0IG0gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBwID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICBmb3IgKGNvbnN0IG8gb2YgaykgewogICAgY29uc3QgZCA9IG50KG8sIHIsIG0pOwogICAgaWYgKGQubGVuZ3RoID4gMCkgewogICAgICBjb25zdCB1ID0gZFswXTsKICAgICAgcC5oYXModSkgfHwgcC5zZXQodSwgW10pLCBwLmdldCh1KS5wdXNoKG8pOwogICAgfQogIH0KICBmb3IgKGNvbnN0IG8gb2YgcC52YWx1ZXMoKSkKICAgIGZvciAobGV0IGQgPSAxOyBkIDwgby5sZW5ndGg7IGQrKykKICAgICAgbi5nZXQob1swXSkucHVzaChvW2RdKSwgbi5nZXQob1tkXSkucHVzaChvWzBdKTsKICBjb25zdCBhID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgZiA9IFtdOwogIGZvciAoY29uc3QgbyBvZiBrKSB7CiAgICBpZiAoYS5oYXMobykpIGNvbnRpbnVlOwogICAgY29uc3QgZCA9IFtdLCB1ID0gW29dOwogICAgZm9yIChhLmFkZChvKTsgdS5sZW5ndGggPiAwOyApIHsKICAgICAgY29uc3QgeCA9IHUuc2hpZnQoKTsKICAgICAgZC5wdXNoKHgpOwogICAgICBmb3IgKGNvbnN0IFAgb2Ygbi5nZXQoeCkgfHwgW10pCiAgICAgICAgYS5oYXMoUCkgfHwgKGEuYWRkKFApLCB1LnB1c2goUCkpOwogICAgfQogICAgZi5wdXNoKGQpOwogIH0KICByZXR1cm4gZjsKfQpmdW5jdGlvbiBxdChrLCBlLCByLCBoKSB7CiAgdmFyIG0sIHA7CiAgbGV0IG4gPSBrOwogIGZvciAoOyBuOyApIHsKICAgIGlmIChlLmhhcyhuKSkgcmV0dXJuIG47CiAgICBuID0gKChtID0gaC5ub2Rlc1tuXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG0ucGFyZW50SWQpID8/ICgocCA9IGguY29udGFpbmVyc1tuXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHAucGFyZW50SWQpID8/IG51bGw7CiAgfQogIGlmIChoLmNvbnRhaW5lcnNba10pIHsKICAgIGNvbnN0IGEgPSBbLi4uci5nZXQoaykgfHwgW11dOwogICAgZm9yICg7IGEubGVuZ3RoID4gMDsgKSB7CiAgICAgIGNvbnN0IGYgPSBhLnNoaWZ0KCk7CiAgICAgIGlmIChlLmhhcyhmKSkgcmV0dXJuIGY7CiAgICAgIGNvbnN0IG8gPSByLmdldChmKTsKICAgICAgbyAmJiBhLnB1c2goLi4ubyk7CiAgICB9CiAgfQogIHJldHVybiBudWxsOwp9CmZ1bmN0aW9uIFV0KGssIGUpIHsKICB2YXIgaCwgbiwgbSwgcDsKICBsZXQgciA9ICgoaCA9IGUubm9kZXNba10pID09IG51bGwgPyB2b2lkIDAgOiBoLnBhcmVudElkKSA/PyAoKG4gPSBlLmNvbnRhaW5lcnNba10pID09IG51bGwgPyB2b2lkIDAgOiBuLnBhcmVudElkKSA/PyBudWxsOwogIGZvciAoOyByOyApIHsKICAgIGlmICgobSA9IGUuY29udGFpbmVyc1tyXSkgIT0gbnVsbCAmJiBtLmNvbGxhcHNlZCkgcmV0dXJuICEwOwogICAgciA9ICgocCA9IGUuY29udGFpbmVyc1tyXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHAucGFyZW50SWQpID8/IG51bGw7CiAgfQogIHJldHVybiAhMTsKfQpmdW5jdGlvbiBnZShrKSB7CiAgY29uc3QgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHIgPSAoaCwgbikgPT4gewogICAgZS5oYXMoaCkgfHwgZS5zZXQoaCwgW10pLCBlLmdldChoKS5wdXNoKG4pOwogIH07CiAgZm9yIChjb25zdCBbaCwgbl0gb2YgT2JqZWN0LmVudHJpZXMoay5ub2RlcykpIHIobi5wYXJlbnRJZCA/PyBudWxsLCBoKTsKICBmb3IgKGNvbnN0IFtoLCBuXSBvZiBPYmplY3QuZW50cmllcyhrLmNvbnRhaW5lcnMpKSByKG4ucGFyZW50SWQgPz8gbnVsbCwgaCk7CiAgcmV0dXJuIGU7Cn0KZnVuY3Rpb24gdWUoaykgewogIGNvbnN0IGUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCByID0gKGgpID0+IHsKICAgIHZhciBwOwogICAgaWYgKGUuaGFzKGgpKSByZXR1cm4gZS5nZXQoaCk7CiAgICBjb25zdCBuID0gKHAgPSBrLmNvbnRhaW5lcnNbaF0pID09IG51bGwgPyB2b2lkIDAgOiBwLnBhcmVudElkOwogICAgaWYgKCFuIHx8ICFrLmNvbnRhaW5lcnNbbl0pCiAgICAgIHJldHVybiBlLnNldChoLCAwKSwgMDsKICAgIGNvbnN0IG0gPSAxICsgcihuKTsKICAgIHJldHVybiBlLnNldChoLCBtKSwgbTsKICB9OwogIGZvciAoY29uc3QgaCBvZiBPYmplY3Qua2V5cyhrLmNvbnRhaW5lcnMpKQogICAgcihoKTsKICByZXR1cm4gZTsKfQpmdW5jdGlvbiBudChrLCBlLCByKSB7CiAgdmFyIG0sIHAsIGE7CiAgY29uc3QgaCA9IFtdOwogIGxldCBuID0gci5oYXMoaykgPyByLmdldChrKSA6ICgobSA9IGUubm9kZXNba10pID09IG51bGwgPyB2b2lkIDAgOiBtLnBhcmVudElkKSA/PyAoKHAgPSBlLmNvbnRhaW5lcnNba10pID09IG51bGwgPyB2b2lkIDAgOiBwLnBhcmVudElkKSA/PyBudWxsOwogIGZvciAoOyBuOyApCiAgICBoLnB1c2gobiksIG4gPSAoKGEgPSBlLmNvbnRhaW5lcnNbbl0pID09IG51bGwgPyB2b2lkIDAgOiBhLnBhcmVudElkKSA/PyBudWxsOwogIHJldHVybiBoLnJldmVyc2UoKTsKfQpmdW5jdGlvbiBtZShrLCBlLCByLCBoKSB7CiAgY29uc3QgbiA9IG50KGssIHIsIGgpLCBtID0gbnQoZSwgciwgaCksIHAgPSBbXTsKICBmb3IgKGxldCBhID0gMDsgYSA8IE1hdGgubWluKG4ubGVuZ3RoLCBtLmxlbmd0aCkgJiYgblthXSA9PT0gbVthXTsgYSsrKQogICAgcC5wdXNoKG5bYV0pOwogIHJldHVybiBwOwp9CmZ1bmN0aW9uIEt0KGssIGUsIHIpIHsKICB2YXIgbSwgcDsKICBsZXQgaCA9IGssIG4gPSBudWxsOwogIGZvciAoOyBoOyApCiAgICByLmhhcyhoKSAmJiAobiA9IGgpLCBoID0gKChtID0gZS5ub2Rlc1toXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG0ucGFyZW50SWQpID8/ICgocCA9IGUuY29udGFpbmVyc1toXSkgPT0gbnVsbCA/IHZvaWQgMCA6IHAucGFyZW50SWQpID8/IHZvaWQgMDsKICByZXR1cm4gbiA/PyBrOwp9CmNsYXNzIHBlIHsKICBhc3luYyBleGVjdXRlKGUsIHIsIGgpIHsKICAgIGNvbnN0IG4gPSBPYmplY3QudmFsdWVzKGUuY29udGFpbmVycyksIG0gPSBuZXcgU2V0KAogICAgICBuLmZpbHRlcigoZCkgPT4gISFkLmNvbGxhcHNlZCkubWFwKChkKSA9PiBkLmlkKQogICAgKSwgcCA9IHt9OwogICAgZm9yIChjb25zdCBbZCwgdV0gb2YgT2JqZWN0LmVudHJpZXMoZS5lZGdlcykpIHsKICAgICAgY29uc3QgeCA9IEt0KHUuc291cmNlSWQsIGUsIG0pLCBQID0gS3QodS50YXJnZXRJZCwgZSwgbSk7CiAgICAgIHggIT09IFAgJiYgKHBbZF0gPSB7CiAgICAgICAgLi4udSwKICAgICAgICBzb3VyY2VJZDogeCwKICAgICAgICB0YXJnZXRJZDogUAogICAgICB9KTsKICAgIH0KICAgIGNvbnN0IGEgPSB7CiAgICAgIC4uLmUsCiAgICAgIGVkZ2VzOiBwCiAgICB9LCBmID0gT2JqZWN0LmtleXMoZS5jb250YWluZXJzKS5sZW5ndGg7CiAgICByZXR1cm4gKGggIT0gbnVsbCAmJiBoLm1vZGUgJiYgaC5tb2RlICE9PSAiYXV0byIgPyBoLm1vZGUgOiBmID4gMCA/ICJjb25jdXJyZW50IiA6ICJmbG93IikgPT09ICJjb25jdXJyZW50IiA/IEV0LmV4ZWN1dGUoCiAgICAgIGEsCiAgICAgIG5ldyBuZSgoaCA9PSBudWxsID8gdm9pZCAwIDogaC5hc3BlY3RSYXRpbykgPz8gMS41NSksCiAgICAgIHIKICAgICkgOiBsZS5leGVjdXRlKGEsIHIsIGgpOwogIH0KfQpjb25zdCB4ZSA9IG5ldyBwZSgpOwpzZWxmLm9ubWVzc2FnZSA9IGFzeW5jIChrKSA9PiB7CiAgY29uc3QgeyBpZDogZSwgZ3JhcGg6IHIsIG1lYXN1cmVtZW50czogaCwgb3B0aW9uczogbiB9ID0gay5kYXRhOwogIHRyeSB7CiAgICBjb25zdCBtID0gbmV3IE1hcChoKSwgcCA9IGF3YWl0IHhlLmV4ZWN1dGUociwgbSwgbik7CiAgICBzZWxmLnBvc3RNZXNzYWdlKHsgaWQ6IGUsIHN1Y2Nlc3M6ICEwLCBsYXlvdXQ6IHAgfSk7CiAgfSBjYXRjaCAobSkgewogICAgc2VsZi5wb3N0TWVzc2FnZSh7IGlkOiBlLCBzdWNjZXNzOiAhMSwgZXJyb3I6IG0ubWVzc2FnZSB9KTsKICB9Cn07Cg==", GI = (t) => Uint8Array.from(atob(t), (g) => g.charCodeAt(0)), vt = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", GI(Mt)], { type: "text/javascript;charset=utf-8" });
function pI(t) {
  let g;
  try {
    if (g = vt && (self.URL || self.webkitURL).createObjectURL(vt), !g) throw "";
    const e = new Worker(g, {
      type: "module",
      name: t == null ? void 0 : t.name
    });
    return e.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(g);
    }), e;
  } catch {
    return new Worker(
      "data:text/javascript;base64," + Mt,
      {
        type: "module",
        name: t == null ? void 0 : t.name
      }
    );
  }
}
class ZI {
  constructor() {
    it(this, "worker", null);
    it(this, "pendingRequests", /* @__PURE__ */ new Map());
    it(this, "fallbackEngine", new wI());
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
    it(this, "dragOffThreshold", 60);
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
    ), L = (v) => {
      const M = C.nodes[v.id] || v;
      if (!M.ports || M.ports.length === 0) return "";
      const s = Object.values(C.edges).find((c) => c.targetId === v.id);
      if (s) {
        const c = M.ports.find((m) => m.id === s.targetPortId);
        if (c) return c.id;
      }
      const I = new Set(
        Object.values(C.edges).filter((c) => c.sourceId === v.id).map((c) => c.sourcePortId)
      ), K = M.ports.find((c) => !I.has(c.id));
      return K ? K.id : M.ports[0].id;
    }, Z = !h && !!C.nodes[e.id] && f > 4;
    if (Z && o && o.sourceId !== e.id && o.targetId !== e.id)
      return {
        type: "EDGE_REWIRE",
        payload: {
          edgeId: o.id,
          newSourceId: o.sourceId,
          newTargetId: e.id,
          newTargetPortId: L(e)
        }
      };
    if (Z && B && B.id !== e.id && C.nodes[B.id]) {
      const v = Object.values(C.edges).find(
        (M) => M.targetId === B.id && M.sourceId !== e.id
      );
      if (v)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: v.id,
            newSourceId: v.sourceId,
            newTargetId: e.id,
            newTargetPortId: L(e)
          }
        };
    }
    if (B && C.containers[B.id]) {
      const v = d.filter((M) => M.id !== B.id && M.parentId !== B.id).map((M) => M.id);
      return v.length === 0 ? null : h ? {
        type: "ENTITIES_REPARENT",
        payload: {
          entityIds: v,
          newParentId: B.id
        }
      } : {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: v[0],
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
      const v = Object.values(C.edges).filter(
        (s) => s.targetId === e.id
      ), M = Object.values(C.edges).filter(
        (s) => s.sourceId === e.id
      );
      return C.nodes[e.id] && v.length === 1 && M.length === 1 && v[0].sourceId !== M[0].targetId ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: e.id,
          incomingEdgeId: v[0].id,
          outgoingEdgeId: M[0].id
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
      w === 0 && S === 0 || d((N) => ({
        ...N,
        x: N.x + w,
        y: N.y + S
      }));
    },
    [d]
  ), f = ig(
    (w, S) => {
      if (!t.current) return { x: w, y: S };
      const N = t.current.getBoundingClientRect(), r = o.current;
      return {
        x: (w - N.left - r.x) / r.zoom,
        y: (S - N.top - r.y) / r.zoom
      };
    },
    [t]
  ), L = ig(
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
      let N = 1 / 0, r = 1 / 0, b = -1 / 0, u = -1 / 0;
      for (const Ig of S)
        N = Math.min(N, Ig.x), r = Math.min(r, Ig.y), b = Math.max(b, Ig.x + Ig.width), u = Math.max(u, Ig.y + Ig.height);
      const G = t.current.getBoundingClientRect(), k = 80, Y = Math.max(b - N, 100), Q = Math.max(u - r, 100), V = (G.width - k * 2) / Y, p = (G.height - k * 2) / Q, R = Math.min(
        Math.max(Math.min(V, p), n),
        Math.min(C, 1.25)
      ), J = (G.width - Y * R) / 2 - N * R, _ = (G.height - Q * R) / 2 - r * R;
      d({
        x: J,
        y: _,
        zoom: R
      });
    },
    [t, n, C, d]
  );
  Jg(() => {
    const w = t.current;
    if (!w) return;
    const S = (N) => {
      N.preventDefault(), N.stopPropagation();
      const r = N.deltaMode === 1 ? 16 : N.deltaMode === 2 ? 400 : 1, b = N.deltaX * r, u = N.deltaY * r;
      if (N.ctrlKey || N.metaKey) {
        const G = w.getBoundingClientRect(), k = N.clientX - G.left, Y = N.clientY - G.top, Q = o.current, V = Math.max(-100, Math.min(100, u)), p = Math.exp(-V * 0.01), R = Math.min(Math.max(Q.zoom * p, n), C), J = k - (k - Q.x) * (R / Q.zoom), _ = Y - (Y - Q.y) * (R / Q.zoom);
        d({ x: J, y: _, zoom: R });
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
  }, []), v = ig((w, S) => {
    B.current = !0;
    const N = o.current;
    a.current = { x: w - N.x, y: S - N.y };
  }, []), M = ig(
    (w, S) => {
      B.current && d((N) => ({
        ...N,
        x: w - a.current.x,
        y: S - a.current.y
      }));
    },
    [d]
  ), s = ig(() => {
    B.current = !1;
  }, []), I = ig(
    (w, S, N, r, b) => {
      if (!t.current) return;
      const u = t.current.getBoundingClientRect(), G = Math.min(Math.max(b, n), C);
      d({
        x: N - u.left - w * G,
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
        const N = Math.min(Math.max(S.zoom * w, n), C);
        if (!t.current)
          return { ...S, zoom: N };
        const r = t.current.getBoundingClientRect(), b = r.width / 2, u = r.height / 2, G = N / S.zoom;
        return {
          x: b - (b - S.x) * G,
          y: u - (u - S.y) * G,
          zoom: N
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
    startPan: v,
    updatePan: M,
    endPan: s,
    applyPinch: I,
    resetTransform: K,
    zoomIn: m,
    zoomOut: l,
    zoomToFit: L,
    isPanning: B
  };
}
function xI(t) {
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
        const f = Math.ceil(d.contentRect.width), L = Math.ceil(d.contentRect.height), Z = C.get(h);
        (!Z || Z.width !== f || Z.height !== L) && (C.set(h, { width: f, height: L }), n = !0);
      }
      n && e(C);
    });
    return A.current.forEach((a) => B.observe(a)), () => {
      B.disconnect();
    };
  }, [t]), { measurements: g, registerMeasureElement: o };
}
function HI(t, g, e, A, o, B = [], a = "LR", n) {
  const [C, d] = xg(null), h = Gg(C);
  h.current = C;
  const f = Gg(null), L = Gg(!1), Z = Gg(!1), [v, M] = xg(null), s = Gg(null), I = Gg(null), K = ig(
    (r, b) => {
      for (const [Y, Q] of Object.entries(g.nodes))
        if (Y !== b && r.x >= Q.x && r.x <= Q.x + Q.width && r.y >= Q.y && r.y <= Q.y + Q.height)
          return t.nodes[Y] || null;
      let u = null, G = 1 / 0;
      const k = (Y, Q) => {
        var R, J;
        let V = (R = t.containers[Y]) == null ? void 0 : R.parentId;
        const p = /* @__PURE__ */ new Set();
        for (; V; ) {
          if (V === Q || p.has(V)) return !0;
          p.add(V), V = (J = t.containers[V]) == null ? void 0 : J.parentId;
        }
        return !1;
      };
      for (const [Y, Q] of Object.entries(g.containers))
        if (Y !== b && !(t.containers[b] && k(Y, b)) && r.x >= Q.x && r.x <= Q.x + Q.width && r.y >= Q.y && r.y <= Q.y + Q.height) {
          const V = Q.width * Q.height;
          V < G && (G = V, u = t.containers[Y] || null);
        }
      return u;
    },
    [g, t]
  ), c = ig(
    (r, b) => {
      if (t.containers[b]) return null;
      let u = null, G = 45;
      const k = (Y, Q) => {
        const V = t.nodes[Y], p = g.nodes[Y];
        if (V && p) {
          const _ = tt(
            V,
            p,
            a,
            t.edges,
            n
          ).get(Q);
          return _ ? { x: _.worldX, y: _.worldY } : { x: p.x + p.width / 2, y: p.y + p.height / 2 };
        }
        const R = g.containers[Y];
        return R ? { x: R.x + R.width / 2, y: R.y + R.height / 2 } : null;
      };
      for (const Y of Object.values(t.edges)) {
        if (Y.sourceId === b || Y.targetId === b) continue;
        const Q = k(Y.sourceId, Y.sourcePortId), V = k(Y.targetId, Y.targetPortId);
        if (!Q || !V) continue;
        const p = V.x - Q.x, R = V.y - Q.y, J = p * p + R * R, _ = J === 0 ? 0 : Math.max(
          0,
          Math.min(1, ((r.x - Q.x) * p + (r.y - Q.y) * R) / J)
        ), Ig = Q.x + _ * p, U = Q.y + _ * R, dg = Math.hypot(r.x - Ig, r.y - U);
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
      f.current = { x: b.clientX, y: b.clientY }, L.current = !1, Z.current = !1;
      const k = A(b.clientX, b.clientY);
      d({
        draggedEntity: r,
        draggedEntities: G.length > 0 ? G : [r],
        ghostPosition: k,
        startPosition: k
      });
    },
    [t, e, A, B]
  ), l = ig(
    (r, b) => {
      const u = h.current;
      if (!u) return;
      !L.current && f.current && Math.hypot(
        r - f.current.x,
        b - f.current.y
      ) > 4 && (L.current = !0);
      const G = A(r, b), k = K(
        G,
        u.draggedEntity.id
      ), Y = c(
        G,
        u.draggedEntity.id
      );
      s.current = k, I.current = Y, k && t.containers[k.id] ? M(k.id) : M(null);
      const Q = e.onDragMove ? e.onDragMove({
        draggedEntity: u.draggedEntity,
        selectedEntities: u.draggedEntities,
        cursorWorld: G,
        startWorldPos: u.startPosition,
        hoveredEntity: k,
        hoveredEdge: Y,
        graph: t,
        layout: g
      }) : G;
      Q && d((V) => V ? { ...V, ghostPosition: Q } : null);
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
      const u = L.current;
      if (u && (Z.current = !0, window.setTimeout(() => {
        Z.current = !1;
      }, 0)), f.current = null, L.current = !1, !u) {
        d(null), M(null), s.current = null, I.current = null;
        return;
      }
      const G = A(r.clientX, r.clientY), k = K(G, b.draggedEntity.id), Y = c(G, b.draggedEntity.id), Q = e.onDragEnd({
        draggedEntity: b.draggedEntity,
        selectedEntities: b.draggedEntities,
        cursorWorld: G,
        startWorldPos: b.startPosition,
        hoveredEntity: k,
        hoveredEdge: Y,
        graph: t,
        layout: g
      });
      try {
        Q && o(Q);
      } finally {
        d(null), M(null), s.current = null, I.current = null;
      }
    },
    [A, e, t, g, K, c, o]
  ), N = ig(() => Z.current ? (Z.current = !1, !0) : !1, []);
  return {
    dragState: C,
    hoveredContainerId: v,
    handlePointerDown: m,
    handlePointerMove: w,
    handlePointerUp: S,
    updateDragAtScreenPos: l,
    consumeSuppressClick: N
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
    const m = Lt(c);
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
    const m = Lt(c);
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
  }, []), L = ig(
    (c) => {
      var N;
      if (!c || c.length === 0) return;
      let m = c;
      if ((N = a.current) != null && N.canDelete) {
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
  }), v = ig(
    (c) => {
      var w, S, N;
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
        let k = !1;
        for (const Y of r)
          u[Y] && u[Y].parentId !== b ? (u[Y] = { ...u[Y], parentId: b }, k = !0) : G[Y] && G[Y].parentId !== b && (G[Y] = {
            ...G[Y],
            parentId: b
          }, k = !0);
        k && C({
          ...m,
          nodes: u,
          containers: G
        });
      } else if (c.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: r, direction: b, suggestedNewNodeId: u, suggestedNewEdge1Id: G, suggestedNewEdge2Id: k } = c.payload, Y = m.edges[r.id];
        if (!Y) return;
        const Q = m.nodes[Y.sourceId];
        if (l != null && l.canConnect && (!l.canConnect(Y.sourceId, u) || !l.canConnect(u, Y.targetId)))
          return;
        const V = b === "BT", p = b === "TB", R = `p_in_${Date.now()}`, J = `p_out_${Date.now() + 1}`;
        let _ = "left", Ig = "right";
        V ? (_ = "bottom", Ig = "top") : p ? (_ = "top", Ig = "bottom") : b === "RL" && (_ = "right", Ig = "left");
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
            { id: R, label: "in", side: _ },
            { id: J, label: "out", side: Ig }
          ],
          data: (U == null ? void 0 : U.data) || {},
          ...U
        }, Hg = dg.ports.find((ug) => ug.label.toLowerCase().includes("in")) || dg.ports.find((ug) => ug.side === (V ? "bottom" : "top")) || dg.ports[0], mg = dg.ports.find((ug) => ug.label.toLowerCase().includes("out")) || dg.ports.find((ug) => ug.side === (V ? "top" : "bottom")) || dg.ports[dg.ports.length - 1], Dg = Hg ? Hg.id : R, Sg = mg ? mg.id : J, Xg = {
          id: G,
          sourceId: Y.sourceId,
          sourcePortId: Y.sourcePortId,
          targetId: dg.id,
          targetPortId: Dg
        }, rg = {
          id: k,
          sourceId: dg.id,
          sourcePortId: Sg,
          targetId: Y.targetId,
          targetPortId: Y.targetPortId
        }, cg = { ...m.edges };
        delete cg[Y.id], cg[G] = Xg, cg[k] = rg, C({
          ...m,
          nodes: { ...m.nodes, [dg.id]: dg },
          edges: cg
        });
      } else if (c.type === "NODE_EXTRACT") {
        const { incomingEdgeId: r, outgoingEdgeId: b } = c.payload, u = m.edges[r], G = m.edges[b];
        if (!u || !G) return;
        const k = {
          ignoredEdgeIds: [r, b],
          actionType: "NODE_EXTRACT"
        };
        if (l != null && l.canConnect && !l.canConnect(
          u.sourceId,
          G.targetId,
          u.sourcePortId,
          G.targetPortId,
          k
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
        const G = b, k = m.edges[r], Y = k.sourceId, Q = k.targetId;
        if (G === Y || G === Q) return;
        const V = Object.values(m.edges).find((rg) => rg.targetId === G), p = Object.values(m.edges).find((rg) => rg.sourceId === G), R = V && p && V.sourceId !== p.targetId, J = [k.id];
        V && J.push(V.id), p && J.push(p.id);
        const _ = {
          ignoredEdgeIds: J,
          actionType: "EDGE_REWIRE"
        };
        if (l != null && l.canConnect && (R && !l.canConnect(
          V.sourceId,
          p.targetId,
          V.sourcePortId,
          p.targetPortId,
          _
        ) || !l.canConnect(
          Y,
          G,
          k.sourcePortId,
          u,
          _
        ) || !l.canConnect(
          G,
          Q,
          void 0,
          k.targetPortId,
          _
        )))
          return;
        const Ig = { ...m.edges };
        if (R) {
          delete Ig[V.id], delete Ig[p.id];
          const rg = Z();
          Ig[rg] = {
            id: rg,
            sourceId: V.sourceId,
            sourcePortId: V.sourcePortId,
            targetId: p.targetId,
            targetPortId: p.targetPortId
          };
        } else
          V && delete Ig[V.id], p && delete Ig[p.id];
        const U = m.nodes[G], dg = u && (U == null ? void 0 : U.ports.find((rg) => rg.id === u)) || (U == null ? void 0 : U.ports.find((rg) => {
          var cg;
          return (cg = rg.label) == null ? void 0 : cg.toLowerCase().includes("in");
        })) || (U == null ? void 0 : U.ports.find((rg) => rg.side === "bottom")) || (U == null ? void 0 : U.ports[0]), Hg = (U == null ? void 0 : U.ports.find((rg) => {
          var cg;
          return rg.id !== (dg == null ? void 0 : dg.id) && ((cg = rg.label) == null ? void 0 : cg.toLowerCase().includes("out"));
        })) || (U == null ? void 0 : U.ports.find((rg) => rg.side === "top")) || (U == null ? void 0 : U.ports.find((rg) => rg.id !== (dg == null ? void 0 : dg.id))) || dg, mg = (dg == null ? void 0 : dg.id) || "p_in", Dg = (Hg == null ? void 0 : Hg.id) || "p_out";
        delete Ig[r];
        const Sg = Z();
        Ig[Sg] = {
          id: Sg,
          sourceId: Y,
          sourcePortId: k.sourcePortId,
          targetId: G,
          targetPortId: mg
        };
        const Xg = Z();
        Ig[Xg] = {
          id: Xg,
          sourceId: G,
          sourcePortId: Dg,
          targetId: Q,
          targetPortId: k.targetPortId
        }, C({ ...m, edges: Ig });
      } else if (c.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: r,
          position: b,
          portId: u,
          direction: G,
          suggestedNewNodeId: k,
          suggestedNewEdgeId: Y
        } = c.payload, Q = G === "BT", V = G === "TB", p = G === "RL", R = Q ? "bottom" : V ? "top" : p ? "right" : "left", J = Q ? "top" : V ? "bottom" : p ? "left" : "right", _ = `p_in_${Date.now()}`, Ig = `p_out_${Date.now() + 1}`, U = u ? r.ports.find((Cg) => Cg.id === u) : void 0, dg = ((S = U == null ? void 0 : U.label) == null ? void 0 : S.toLowerCase()) || "", Hg = dg === "in" || dg.startsWith("in_") || dg.endsWith("_in"), mg = dg === "out" || dg.startsWith("out_") || dg.endsWith("_out"), Sg = Hg ? !0 : mg ? !1 : Q && b === "bottom" || V && b === "top" || !Q && !V && !p && b === "left" || p && b === "right", Xg = Sg ? k : r.id, rg = Sg ? r.id : k;
        if (l != null && l.canConnect && !l.canConnect(Xg, rg))
          return;
        const cg = (N = l == null ? void 0 : l.createNodeEntity) == null ? void 0 : N.call(l, {
          sourceNode: r,
          position: b,
          direction: G,
          suggestedType: r.type
        }), ug = {
          id: (cg == null ? void 0 : cg.id) || k,
          label: (cg == null ? void 0 : cg.label) || `Node ${Object.keys(m.nodes).length + 1}`,
          type: (cg == null ? void 0 : cg.type) || r.type,
          ports: (cg == null ? void 0 : cg.ports) || [
            { id: _, label: "in", side: R },
            { id: Ig, label: "out", side: J }
          ],
          data: (cg == null ? void 0 : cg.data) || {},
          parentId: (cg == null ? void 0 : cg.parentId) ?? (r == null ? void 0 : r.parentId) ?? null,
          ...cg
        }, Vg = ug.ports.find((Cg) => Cg.label.toLowerCase().includes("in")) || ug.ports.find((Cg) => Cg.side === R) || ug.ports[0], fg = ug.ports.find((Cg) => Cg.label.toLowerCase().includes("out")) || ug.ports.find((Cg) => Cg.side === J) || ug.ports[ug.ports.length - 1], vg = Vg ? Vg.id : _, jg = fg ? fg.id : Ig, Mg = U || r.ports.find((Cg) => Cg.label.toLowerCase() === "in") || r.ports[0], lg = U || r.ports.find((Cg) => Cg.label.toLowerCase() === "out") || r.ports[r.ports.length - 1], Tg = Sg ? {
          id: Y,
          sourceId: ug.id,
          sourcePortId: jg,
          targetId: r.id,
          targetPortId: (Mg == null ? void 0 : Mg.id) || "in"
        } : {
          id: Y,
          sourceId: r.id,
          sourcePortId: (lg == null ? void 0 : lg.id) || "out",
          targetId: ug.id,
          targetPortId: vg
        };
        C({
          ...m,
          nodes: { ...m.nodes, [ug.id]: ug },
          edges: { ...m.edges, [Y]: Tg }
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
        const r = c.payload.edge, b = r.sourceId, u = r.targetId, G = r.sourcePortId, k = r.targetPortId;
        if (l != null && l.canConnect && !l.canConnect(b, u, G, k))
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
          b.nodeId && u.push(b.nodeId), b.id && u.push(b.id), Array.isArray(b.selectedIds) && u.push(...b.selectedIds), Array.isArray(b.ids) && u.push(...b.ids), L(u);
        }
      }
    },
    [n, C, L]
  );
  function M(c, m) {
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
    const N = Array.from(l).map(
      (u) => JSON.parse(JSON.stringify(c.containers[u]))
    ), r = Array.from(w).map(
      (u) => JSON.parse(JSON.stringify(c.nodes[u]))
    ), b = Object.values(c.edges).filter((u) => w.has(u.sourceId) && w.has(u.targetId)).map((u) => JSON.parse(JSON.stringify(u)));
    return { nodes: r, containers: N, edges: b, nodeIds: w, containerIds: l };
  }
  const s = ig(
    (c) => {
      const m = Array.isArray(c) ? c : [c], { nodes: l, containers: w, edges: S } = M(n, m);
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
      const m = Array.isArray(c) ? c : [c], { nodes: l, containers: w, edges: S, nodeIds: N, containerIds: r } = M(n, m);
      if (l.length === 0 && w.length === 0) return;
      const b = [...N, ...r];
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
      const u = { ...n.nodes }, G = { ...n.containers }, k = { ...n.edges };
      for (const Q of N) delete u[Q];
      for (const Q of r) delete G[Q];
      for (const Q of S) delete k[Q.id];
      C({
        ...n,
        nodes: u,
        containers: G,
        edges: k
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
    const w = (u) => u && (c.has(u) ? c.get(u) : n.containers[u] ? u : null), S = { ...n.containers }, N = { ...n.nodes }, r = { ...n.edges }, b = [];
    for (const u of o.containers) {
      const G = c.get(u.id), k = !u.parentId || !c.has(u.parentId);
      S[G] = {
        ...JSON.parse(JSON.stringify(u)),
        id: G,
        parentId: w(u.parentId),
        label: u.label && k ? `${u.label} (Copy)` : u.label || ""
      }, b.push(G);
    }
    for (const u of o.nodes) {
      const G = m.get(u.id), k = !u.parentId || !c.has(u.parentId), Y = (u.ports || []).map((Q) => {
        const V = Z();
        return l.set(`${u.id}::${Q.id}`, V), {
          ...JSON.parse(JSON.stringify(Q)),
          id: V
        };
      });
      N[G] = {
        ...JSON.parse(JSON.stringify(u)),
        id: G,
        parentId: w(u.parentId),
        label: u.label && k ? `${u.label} (Copy)` : u.label || "",
        ports: Y
      }, b.push(G);
    }
    for (const u of o.edges) {
      const G = m.get(u.sourceId), k = m.get(u.targetId), Y = l.get(
        `${u.sourceId}::${u.sourcePortId}`
      ), Q = l.get(
        `${u.targetId}::${u.targetPortId}`
      );
      if (!G || !k || !Y || !Q)
        continue;
      const V = Z();
      r[V] = {
        ...JSON.parse(JSON.stringify(u)),
        id: V,
        sourceId: G,
        sourcePortId: Y,
        targetId: k,
        targetPortId: Q
      };
    }
    return C({
      ...n,
      containers: S,
      nodes: N,
      edges: r
    }), b;
  }, [o, n, C]);
  return {
    graph: n,
    setGraphDirect: d,
    applyAction: v,
    undo: h,
    redo: f,
    copyEntity: s,
    cutEntity: I,
    pasteEntity: K,
    deleteSelection: L,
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
      return /* @__PURE__ */ og(
        "div",
        {
          ref: (C) => g(a.id, C),
          "data-sysflow-measure-id": a.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: n ? /* @__PURE__ */ og(n, { node: a, selected: !1 }) : /* @__PURE__ */ yg("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ og("div", { style: { fontWeight: 600 }, children: a.label }),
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
      return /* @__PURE__ */ og(
        "div",
        {
          ref: (C) => g(a.id, C),
          "data-sysflow-measure-id": a.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: n ? /* @__PURE__ */ og(n, { container: a, selected: !1 }) : /* @__PURE__ */ og("div", { className: "sysflow-container-header", children: a.label })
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
  const [h, f] = xg(null), L = B === "step" || B === "auto" && (A === "LR" || A === "RL"), Z = (s, I, K) => {
    var k, Y, Q, V;
    let c = s, m = null;
    for ((k = t.containers[s]) != null && k.collapsed && (m = t.containers[s]); c; ) {
      const p = ((Y = t.nodes[c]) == null ? void 0 : Y.parentId) ?? ((Q = t.containers[c]) == null ? void 0 : Q.parentId) ?? null;
      p && ((V = t.containers[p]) != null && V.collapsed) && (m = t.containers[p]), c = p;
    }
    if (m) {
      const p = g.containers[m.id];
      if (!p)
        return { x: 0, y: 0, side: K ? "right" : "left", valid: !1, entityId: m.id };
      let R, J, _;
      return A === "TB" ? (R = K ? "bottom" : "top", J = p.x + p.width / 2, _ = K ? p.y + p.height : p.y) : A === "BT" ? (R = K ? "top" : "bottom", J = p.x + p.width / 2, _ = K ? p.y : p.y + p.height) : A === "RL" ? (R = K ? "left" : "right", J = K ? p.x : p.x + p.width, _ = p.y + p.height / 2) : (R = K ? "right" : "left", J = K ? p.x + p.width : p.x, _ = p.y + p.height / 2), { x: J, y: _, side: R, valid: !0, entityId: m.id };
    }
    if (!!t.containers[s]) {
      const p = g.containers[s];
      if (!p) return { x: 0, y: 0, side: K ? "right" : "left", valid: !1, entityId: s };
      let R, J, _;
      return A === "TB" ? (R = p.x + p.width / 2, J = K ? p.y + p.height : p.y, _ = K ? "bottom" : "top") : A === "BT" ? (R = p.x + p.width / 2, J = K ? p.y : p.y + p.height, _ = K ? "top" : "bottom") : A === "RL" ? (R = K ? p.x : p.x + p.width, J = p.y + p.height / 2, _ = K ? "left" : "right") : (R = K ? p.x + p.width : p.x, J = p.y + p.height / 2, _ = K ? "right" : "left"), { x: R, y: J, side: _, valid: !0, entityId: s };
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
  }, v = (s, I) => {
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
  }, M = (s, I) => {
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
      }, u = b[s.side] || { x: 0, y: 1 }, G = b[I.side] || { x: 0, y: -1 }, k = Math.min(60, Math.hypot(K, c) * 0.35);
      m = s.x + u.x * k, l = s.y + u.y * k, w = I.x + G.x * k, S = I.y + G.y * k;
    }
    const N = 0.125 * s.x + 0.375 * m + 0.375 * w + 0.125 * I.x, r = 0.125 * s.y + 0.375 * l + 0.375 * S + 0.125 * I.y;
    return {
      pathStr: `M ${s.x} ${s.y} C ${m} ${l} ${w} ${S} ${I.x} ${I.y}`,
      center: { x: N, y: r }
    };
  };
  return /* @__PURE__ */ yg("svg", { className: "sysflow-edge-layer", children: [
    /* @__PURE__ */ yg("defs", { children: [
      /* @__PURE__ */ og(
        "marker",
        {
          id: "sysflow-arrow",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ og("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-stroke)" })
        }
      ),
      /* @__PURE__ */ og(
        "marker",
        {
          id: "sysflow-arrow-selected",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ og("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-selected)" })
        }
      )
    ] }),
    Object.values(t.edges).map((s) => {
      const I = Z(s.sourceId, s.sourcePortId, !0), K = Z(s.targetId, s.targetPortId, !1);
      if (!I.valid || !K.valid || I.entityId === K.entityId) return null;
      const c = e.includes(s.id), m = h === s.id, { pathStr: l, center: w } = L ? v(I, K) : M(I, K);
      return /* @__PURE__ */ yg(
        "g",
        {
          onMouseEnter: () => f(s.id),
          onMouseLeave: () => f(null),
          children: [
            /* @__PURE__ */ og(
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
            /* @__PURE__ */ og(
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
            n && m && d && /* @__PURE__ */ og("g", { transform: `translate(${w.x}, ${w.y})`, children: /* @__PURE__ */ yg(
              "g",
              {
                className: "sysflow-edge-quick-add",
                style: { pointerEvents: "all", cursor: "pointer" },
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), d(s);
                },
                children: [
                  /* @__PURE__ */ og("circle", { r: 16, fill: "transparent" }),
                  /* @__PURE__ */ og(
                    "circle",
                    {
                      r: 10,
                      className: "sysflow-edge-add-circle",
                      fill: "#0ea5e9",
                      stroke: "#ffffff",
                      strokeWidth: 1.5
                    }
                  ),
                  /* @__PURE__ */ og(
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
  return /* @__PURE__ */ og(yt, { children: t.ports.map((h) => {
    const f = d.get(h.id);
    if (!f) return null;
    const L = n === h.id;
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
          /* @__PURE__ */ og("div", { className: `sysflow-port-anchor sysflow-port-${f.side}` }),
          B && L && a && /* @__PURE__ */ og(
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
  onMouseLeave: L,
  onClick: Z,
  customRenderer: v
}) => /* @__PURE__ */ yg(
  "div",
  {
    className: `sysflow-node ${e ? "sysflow-selected" : ""} ${o ? "sysflow-drawing-source" : ""} ${t.className || ""}`,
    style: {
      transform: `translate(${g.x}px, ${g.y}px)`,
      width: `${g.width}px`,
      height: `${g.height}px`
    },
    onPointerDown: (M) => {
      if (A) {
        M.stopPropagation();
        return;
      }
      h == null || h(t, M);
    },
    onMouseEnter: () => f == null ? void 0 : f(t.id),
    onMouseLeave: () => L == null ? void 0 : L(t.id),
    onClick: Z,
    children: [
      /* @__PURE__ */ og(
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
      v ? /* @__PURE__ */ og(v, { node: t, selected: e }) : /* @__PURE__ */ yg("div", { style: { padding: "10px 14px" }, children: [
        /* @__PURE__ */ og("div", { style: { fontWeight: 600, fontSize: "13px" }, children: t.label }),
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
}) => /* @__PURE__ */ og(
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
    children: h ? /* @__PURE__ */ og(
      h,
      {
        container: t,
        selected: e,
        hasChildren: o,
        onToggleCollapse: B
      }
    ) : /* @__PURE__ */ yg(yt, { children: [
      /* @__PURE__ */ yg("div", { className: "sysflow-container-header", children: [
        /* @__PURE__ */ og("span", { className: "sysflow-container-title", title: t.label, children: t.label }),
        /* @__PURE__ */ og(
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
      !t.collapsed && !o && /* @__PURE__ */ og("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function lt(t) {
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
      var M;
      const L = Math.min((f - d) / 1e3, 0.05);
      d = f;
      const Z = t.current, v = e.current;
      if (Z && v) {
        const s = Z.getBoundingClientRect();
        let I = 0, K = 0;
        const c = v.x - s.left, m = s.right - v.x, l = v.y - s.top, w = s.bottom - v.y;
        if (c < B ? I += lt(1 - c / B) : m < B && (I -= lt(1 - m / B)), l < B ? K += lt(1 - l / B) : w < B && (K -= lt(1 - w / B)), I !== 0 || K !== 0) {
          const S = Math.sign(I) * I * I * a * L, N = Math.sign(K) * K * K * a * L;
          A(S, N), (M = n.current) == null || M.call(n, v);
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
  nodeTypes: L,
  containerTypes: Z,
  zoomBounds: v,
  className: M = "",
  selectedIds: s = [],
  theme: I = "dark",
  themeTokens: K,
  style: c,
  enableQuickAdd: m,
  enableEdgeQuickAdd: l,
  isDrawingEdge: w,
  onDrawingEdgeChange: S,
  onNodeCreate: N,
  onEdgeCreate: r,
  onNodeDelete: b,
  onContainerDelete: u,
  onEdgeDelete: G,
  edgeScrollMode: k = "always",
  edgeScrollThreshold: Y = 15,
  edgeScrollSpeed: Q = 900
}) => {
  var Gt, pt, Zt;
  const V = Gg(null), p = Gg(null);
  !B && !p.current && (p.current = new ZI());
  const R = B || p.current, {
    transform: J,
    panBy: _,
    screenToWorld: Ig,
    startPan: U,
    updatePan: dg,
    endPan: Hg,
    applyPinch: mg,
    resetTransform: Dg,
    zoomIn: Sg,
    zoomOut: Xg,
    zoomToFit: rg,
    isPanning: cg
  } = kI(V, v), { measurements: ug, registerMeasureElement: Vg } = xI(t), [fg, vg] = xg({ nodes: {}, containers: {} }), [jg, Mg] = xg(!1), lg = w ?? jg, Tg = ig(
    (i) => {
      w === void 0 && Mg(i), S == null || S(i);
    },
    [w, S]
  ), [Cg, $g] = xg(null), [It, Rg] = xg(null), [Bg, y] = xg(null);
  Jg(() => {
    lg || ($g(null), Rg(null), y(null));
  }, [lg]);
  const x = rt(() => {
    const i = /* @__PURE__ */ new Map(), D = (W, H = /* @__PURE__ */ new Set()) => {
      var hg;
      if (i.has(W)) return i.get(W);
      if (H.has(W)) return 0;
      H.add(W);
      const j = (hg = t.containers[W]) == null ? void 0 : hg.parentId, sg = j && t.containers[j] ? D(j, H) + 1 : 0;
      return i.set(W, sg), sg;
    };
    return Object.values(t.containers).map((W, H) => ({
      container: W,
      depth: D(W.id),
      index: H
    })).sort((W, H) => W.depth - H.depth || W.index - H.index);
  }, [t.containers]), E = rt(
    () => ({
      direction: n,
      mode: d ?? (n === "TB" || n === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: fg.nodes
    }),
    [n, d, fg.nodes]
  ), X = (C == null ? void 0 : C.mode) === "flow" || d === "strict-flow", [P, F] = xg(null), q = Gg(null), [O, ng] = xg("select"), [gg, eg] = xg(!1), [Ag, tg] = xg(!1), T = Gg(!1), z = Gg(/* @__PURE__ */ new Map()), $ = Gg(null), wg = ig(
    (i, D) => !!(i.button === 1 || i.button === 2 || T.current || O === "pan" || i.pointerType === "touch" && D),
    [O]
  ), {
    dragState: ag,
    hoveredContainerId: pg,
    handlePointerDown: Kg,
    handlePointerMove: Eg,
    handlePointerUp: kg,
    updateDragAtScreenPos: Ng,
    consumeSuppressClick: Og
  } = HI(
    t,
    fg,
    a,
    Ig,
    g,
    s,
    n,
    E
  ), et = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (i) => {
    const D = Math.random() * 16 | 0;
    return (i === "x" ? D : D & 3 | 8).toString(16);
  }), _g = Gg(null), qg = Gg(null), [ot, At] = xg(!1), St = ig((i, D) => {
    _g.current = { x: i, y: D }, qg.current = { x: i, y: D }, At(!1);
  }, []), ut = ig(
    (i, D) => {
      _g.current = { x: i, y: D }, !ot && qg.current && Math.hypot(
        i - qg.current.x,
        D - qg.current.y
      ) > 4 && At(!0);
    },
    [ot]
  ), Tt = !!ag && ot || !!P && ot || !!(lg && Cg && !Bg) && ot, Rt = k === "off" || cg.current || $.current || Bg ? !1 : k === "always" ? !0 : Tt;
  NI({
    containerRef: V,
    enabled: Rt,
    pointerRef: _g,
    panBy: _,
    edgeThreshold: Y,
    maxSpeed: Q,
    onScrollTick: (i) => {
      const D = Ig(i.x, i.y);
      lg && Cg && Rg(D), P && F(
        (W) => W ? { ...W, currentX: D.x, currentY: D.y } : null
      ), !lg && ag && Ng(i.x, i.y);
    }
  }), Jg(() => {
    if (!ag) return;
    const i = (W) => {
      var H;
      ut(W.clientX, W.clientY), (H = V.current) != null && H.contains(W.target) || Ng(W.clientX, W.clientY);
    }, D = (W) => {
      var H;
      (H = V.current) != null && H.contains(W.target) || kg(W), qg.current = null, At(!1);
    };
    return window.addEventListener("pointermove", i), window.addEventListener("pointerup", D), () => {
      window.removeEventListener("pointermove", i), window.removeEventListener("pointerup", D);
    };
  }, [ag, ut, Ng, kg]);
  const ct = ig(
    (i, D) => {
      if (!i.ports || i.ports.length === 0) return [];
      if (!X)
        return i.ports;
      const j = D === "source" ? n === "BT" ? "top" : n === "TB" ? "bottom" : n === "LR" ? "right" : "left" : n === "BT" ? "bottom" : n === "TB" ? "top" : n === "LR" ? "left" : "right", sg = fg.nodes[i.id], hg = sg ? tt(
        i,
        sg,
        n,
        t.edges,
        E
      ) : null;
      return i.ports.filter((Qg) => {
        var Wg;
        return (((Wg = hg == null ? void 0 : hg.get(Qg.id)) == null ? void 0 : Wg.side) ?? Qg.side) === j;
      });
    },
    [X, n, fg.nodes, t.edges, E]
  ), Bt = ig(
    (i, D, W, H, j) => {
      if (i === W) return;
      const sg = `${i}:${D}->${W}:${H}`;
      j != null && j.has(sg) || Object.values(t.edges).some(
        (Qg) => Qg.sourceId === i && Qg.sourcePortId === D && Qg.targetId === W && Qg.targetPortId === H
      ) || (j == null || j.add(sg), g({
        type: "EDGE_CREATE",
        payload: {
          edge: {
            sourceId: i,
            sourcePortId: D,
            targetId: W,
            targetPortId: H
          }
        }
      }));
    },
    [t.edges, g]
  ), gt = ig(() => {
    $g(null), Rg(null), y(null), Tg(!1);
  }, [Tg]), nt = ig(
    (i, D, W = /* @__PURE__ */ new Set()) => {
      for (let H = 0; H < D.length; H++) {
        const j = D[H];
        if (j === i.nodeId) continue;
        const sg = t.nodes[j];
        if (!sg) continue;
        const hg = ct(sg, "destination");
        if (hg.length !== 0)
          if (hg.length === 1)
            Bt(
              i.nodeId,
              i.portId,
              sg.id,
              hg[0].id,
              W
            );
          else {
            y({
              role: "destination",
              node: sg,
              candidatePorts: hg,
              source: i,
              remainingDestNodeIds: D.slice(H + 1)
            });
            return;
          }
      }
      gt();
    },
    [t.nodes, ct, Bt, gt]
  ), st = rt(() => {
    if (!Cg) return null;
    const i = t.nodes[Cg.nodeId], D = fg.nodes[Cg.nodeId];
    if (!i || !D) return null;
    const H = tt(
      i,
      D,
      n,
      t.edges,
      E
    ).get(Cg.portId);
    return H ? { x: H.worldX, y: H.worldY } : {
      x: D.x + D.width / 2,
      y: D.y + D.height / 2
    };
  }, [Cg, t.nodes, t.edges, fg.nodes, n, E]), Ft = ig(
    (i, D, W) => {
      if (!Bg) {
        if (!Cg) {
          const H = ct(i, "source");
          if (H.length === 0) return;
          H.length === 1 ? ($g({ nodeId: i.id, portId: H[0].id }), Rg(Ig(D, W)), St(D, W)) : y({
            role: "source",
            node: i,
            candidatePorts: H
          });
          return;
        }
        i.id !== Cg.nodeId && nt(Cg, [i.id]);
      }
    },
    [
      Bg,
      Cg,
      ct,
      Ig,
      nt
    ]
  ), Ot = (i) => {
    if (Bg) {
      if (Bg.role === "source") {
        const D = {
          nodeId: Bg.node.id,
          portId: i.id
        }, W = fg.nodes[Bg.node.id];
        if (W) {
          const j = tt(
            Bg.node,
            W,
            n,
            t.edges,
            E
          ).get(i.id);
          j && Rg({ x: j.worldX, y: j.worldY });
        }
        $g(D), y(null);
      } else if (Bg.role === "destination" && Bg.source) {
        const D = Bg.source, W = Bg.remainingDestNodeIds || [];
        Bt(D.nodeId, D.portId, Bg.node.id, i.id), y(null), W.length > 0 ? nt(D, W) : gt();
      }
    }
  };
  Jg(() => {
    const i = (H) => {
      var Qg, Pg, Wg, bg;
      if (H.target instanceof HTMLInputElement || H.target instanceof HTMLTextAreaElement || H.target instanceof HTMLSelectElement || H.target instanceof HTMLElement && H.target.isContentEditable)
        return;
      const j = H.ctrlKey || H.metaKey, sg = H.key.toLowerCase();
      if (H.key === "Escape") {
        H.preventDefault(), F(null), q.current = null, (lg || Bg || Cg) && gt(), g({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (A !== !1 && !j && !H.altKey) {
        if (sg === "e") {
          H.preventDefault(), Tg(!lg);
          return;
        }
        if (sg === "v") {
          H.preventDefault(), ng("select");
          return;
        }
        if (sg === "h") {
          H.preventDefault(), ng("pan");
          return;
        }
      }
      if (H.key === "Delete" || H.key === "Backspace") {
        if (lg) return;
        if (H.preventDefault(), s.length > 0) {
          if (b || G || u)
            for (const Zg of s)
              t.nodes[Zg] ? b == null || b(Zg) : t.containers[Zg] ? (Qg = u || b) == null || Qg(Zg) : t.edges[Zg] && (G == null || G(Zg));
          e != null && e.deleteSelection && e.deleteSelection(s), g({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (A !== !1 && e) {
        if (j && sg === "z") {
          H.preventDefault(), H.shiftKey ? e.redo() : e.undo();
          return;
        }
        if (j && sg === "y") {
          H.preventDefault(), e.redo();
          return;
        }
        if (j && sg === "c" && s.length > 0) {
          H.preventDefault(), (Pg = e.copyEntity) == null || Pg.call(e, s);
          return;
        }
        if (j && sg === "x" && s.length > 0) {
          H.preventDefault(), (Wg = e.cutEntity) == null || Wg.call(e, s), g({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
          return;
        }
        if (j && sg === "v") {
          H.preventDefault();
          const Zg = (bg = e.pasteEntity) == null ? void 0 : bg.call(e);
          Array.isArray(Zg) && Zg.length > 0 && g({
            type: "SELECTION_CHANGE",
            payload: { selectedIds: Zg }
          });
          return;
        }
      }
      if (H.code === "Space" && (H.preventDefault(), T.current = !0, eg(!0)), sg === "f" && !j) {
        H.preventDefault(), rg(fg);
        return;
      }
      if (j && sg === "a" && !lg) {
        H.preventDefault();
        const Zg = [
          ...Object.keys(t.nodes),
          ...Object.keys(t.containers)
        ];
        g({ type: "SELECTION_CHANGE", payload: { selectedIds: Zg } });
        return;
      }
      const hg = Object.keys(t.nodes);
      if (!(hg.length === 0 || lg) && H.key === "Tab") {
        H.preventDefault();
        const Zg = s.length > 0 ? hg.indexOf(s[0]) : -1;
        let Ct;
        H.shiftKey ? Ct = Zg <= 0 ? hg.length - 1 : Zg - 1 : Ct = (Zg + 1) % hg.length, g({ type: "SELECTION_CHANGE", payload: { selectedIds: [hg[Ct]] } });
      }
    }, D = (H) => {
      H.code === "Space" && (T.current = !1, eg(!1));
    }, W = () => {
      T.current = !1, eg(!1);
    };
    return window.addEventListener("keydown", i), window.addEventListener("keyup", D), window.addEventListener("blur", W), () => {
      window.removeEventListener("keydown", i), window.removeEventListener("keyup", D), window.removeEventListener("blur", W);
    };
  }, [
    t,
    fg,
    s,
    rg,
    g,
    e,
    A,
    b,
    u,
    G,
    lg,
    Bg,
    Cg,
    Tg,
    gt
  ]);
  const zt = ig(
    (i, D, W) => {
      var Zg;
      const H = et(), j = et(), sg = i.ports.find((Ct) => Ct.id === D), hg = ((Zg = sg == null ? void 0 : sg.label) == null ? void 0 : Zg.toLowerCase()) || "", Qg = hg === "in" || hg.startsWith("in_") || hg.endsWith("_in"), Pg = hg === "out" || hg.startsWith("out_") || hg.endsWith("_out"), bg = Qg ? !0 : Pg ? !1 : n === "BT" && W === "bottom" || n === "TB" && W === "top" || n === "LR" && W === "left" || n === "RL" && W === "right";
      N && r ? (N({
        id: H,
        type: i.type || "FlowTask",
        label: `New ${i.type || "Task"}`,
        parentId: i.parentId ?? null
      }), bg ? r(H, i.id, j) : r(i.id, H, j)) : g({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: i,
          position: W,
          portId: D,
          direction: n,
          suggestedNewNodeId: H,
          suggestedNewEdgeId: j
        }
      }), g({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [H] }
      });
    },
    [n, g, N, r]
  ), Ut = ig(
    (i) => {
      const D = et(), W = et(), H = et(), j = t.nodes[i.sourceId], sg = (j == null ? void 0 : j.type) || "FlowTask";
      N && r && G ? (G(i.id), N({
        id: D,
        type: sg,
        label: `New ${sg}`,
        parentId: (j == null ? void 0 : j.parentId) ?? null
      }), r(i.sourceId, D, W), r(D, i.targetId, H)) : g({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: i,
          direction: n,
          suggestedNewNodeId: D,
          suggestedNewEdge1Id: W,
          suggestedNewEdge2Id: H
        }
      }), g({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [D] }
      });
    },
    [n, t.nodes, g, N, r, G]
  );
  Jg(() => {
    let i = !1, D = 16 / 9;
    if (V.current) {
      const H = V.current.getBoundingClientRect();
      H.width > 0 && H.height > 0 && (D = H.width / H.height);
    }
    const W = {
      direction: n,
      aspectRatio: D,
      ...C
    };
    return R.execute(t, ug, W).then((H) => {
      i || vg(H);
    }), () => {
      i = !0;
    };
  }, [t, ug, R, n, C]);
  const Jt = (i) => {
    const D = i.target;
    if (!(D.closest(".sysflow-controls-panel") || D.closest(".sysflow-port-modal-backdrop") || D.closest(".sysflow-drawing-banner")) && (z.current.set(i.pointerId, {
      x: i.clientX,
      y: i.clientY,
      pointerType: i.pointerType
    }), z.current.size === 2)) {
      Hg(), tg(!1), F(null), q.current = null;
      const W = Array.from(z.current.values()), H = Math.hypot(W[1].x - W[0].x, W[1].y - W[0].y) || 1, j = (W[0].x + W[1].x) / 2, sg = (W[0].y + W[1].y) / 2, hg = Ig(j, sg);
      $.current = {
        startDist: H,
        startZoom: J.zoom,
        worldMidX: hg.x,
        worldMidY: hg.y
      };
    }
  }, jt = (i) => {
    if (z.current.has(i.pointerId) && (z.current.set(i.pointerId, {
      x: i.clientX,
      y: i.clientY,
      pointerType: i.pointerType
    }), $.current && z.current.size === 2)) {
      i.stopPropagation();
      const D = Array.from(z.current.values()), W = Math.hypot(D[1].x - D[0].x, D[1].y - D[0].y) || 1, H = (D[0].x + D[1].x) / 2, j = (D[0].y + D[1].y) / 2, sg = $.current.startZoom * (W / $.current.startDist);
      mg(
        $.current.worldMidX,
        $.current.worldMidY,
        H,
        j,
        sg
      );
    }
  }, wt = (i) => {
    if (z.current.delete(i.pointerId), $.current && z.current.size < 2)
      if ($.current = null, i.pointerType === "touch" && (_g.current = null), z.current.size === 1) {
        const D = Array.from(z.current.values())[0];
        U(D.x, D.y), tg(!0);
      } else
        Hg(), tg(!1);
  }, $t = (i) => {
    if ($.current) return;
    const D = i.target, W = D === V.current || D.classList.contains("sysflow-viewport") || D.classList.contains("sysflow-dom-layer") || D.tagName.toLowerCase() === "svg";
    if (wg(i, W)) {
      i.currentTarget.setPointerCapture(i.pointerId), U(i.clientX, i.clientY), tg(!0);
      return;
    }
    if (i.button === 0 && W) {
      i.currentTarget.setPointerCapture(i.pointerId);
      const H = Ig(i.clientX, i.clientY);
      q.current = { x: i.clientX, y: i.clientY }, St(i.clientX, i.clientY), F({
        startX: H.x,
        startY: H.y,
        currentX: H.x,
        currentY: H.y
      }), lg || g({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, _t = (i) => {
    if (!$.current)
      if (i.pointerType !== "touch" && ut(i.clientX, i.clientY), lg && Cg && Rg(Ig(i.clientX, i.clientY)), cg.current)
        dg(i.clientX, i.clientY);
      else if (P) {
        const D = Ig(i.clientX, i.clientY);
        F(
          (W) => W ? { ...W, currentX: D.x, currentY: D.y } : null
        );
      } else !lg && ag && Eg(i);
  }, qt = (i) => {
    if (qg.current = null, At(!1), i.pointerType === "touch" && (_g.current = null), i.currentTarget.hasPointerCapture(i.pointerId) && i.currentTarget.releasePointerCapture(i.pointerId), cg.current && (Hg(), tg(!1)), P) {
      const D = Math.min(P.startX, P.currentX), W = Math.min(P.startY, P.currentY), H = Math.max(P.startX, P.currentX), j = Math.max(P.startY, P.currentY), sg = q.current, Qg = (sg ? Math.hypot(i.clientX - sg.x, i.clientY - sg.y) : 0) > 5 || H - D > 4 || j - W > 4;
      if (lg) {
        if (!Qg)
          gt(), g({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (Cg) {
          const Pg = [];
          for (const [Wg, bg] of Object.entries(fg.nodes))
            Wg !== Cg.nodeId && bg.x < H && bg.x + bg.width > D && bg.y < j && bg.y + bg.height > W && Pg.push(Wg);
          Pg.length > 0 && nt(Cg, Pg);
        }
      } else if (Qg) {
        const Pg = [];
        for (const [Wg, bg] of Object.entries(fg.nodes))
          bg.x < H && bg.x + bg.width > D && bg.y < j && bg.y + bg.height > W && Pg.push(Wg);
        for (const [Wg, bg] of Object.entries(fg.containers))
          bg.x < H && bg.x + bg.width > D && bg.y < j && bg.y + bg.height > W && Pg.push(Wg);
        g({ type: "SELECTION_CHANGE", payload: { selectedIds: Pg } });
      }
      F(null), q.current = null;
    }
    !lg && ag && kg(i);
  }, gI = m ?? (C == null ? void 0 : C.mode) === "flow", tI = (l ?? m ?? (C == null ? void 0 : C.mode) === "flow") && !lg;
  Object.values(t.containers);
  const II = I === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", eI = rt(() => ({
    outline: "none",
    ...vI(K),
    ...c
  }), [K, c]);
  return /* @__PURE__ */ yg(
    "div",
    {
      ref: V,
      className: `sysflow-canvas ${II} ${lg ? "sysflow-drawing-edge" : ""} ${O === "pan" || gg ? "sysflow-tool-pan" : ""} ${Ag ? "sysflow-is-panning" : ""} ${M}`,
      "data-theme": I,
      style: eI,
      onContextMenu: (i) => i.preventDefault(),
      onPointerDownCapture: Jt,
      onPointerMoveCapture: jt,
      onPointerUpCapture: wt,
      onPointerCancelCapture: wt,
      onPointerDown: $t,
      onPointerMove: _t,
      onPointerUp: qt,
      onPointerLeave: () => {
        k === "always" && !ag && !P && !Cg && (_g.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ og(
          YI,
          {
            graph: t,
            registerMeasureElement: Vg,
            nodeTypes: L,
            containerTypes: Z
          }
        ),
        lg && /* @__PURE__ */ og(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (i) => i.stopPropagation(),
            children: /* @__PURE__ */ og("span", { children: Cg ? `Source: "${((Gt = t.nodes[Cg.nodeId]) == null ? void 0 : Gt.label) || Cg.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
          }
        ),
        /* @__PURE__ */ yg(
          "div",
          {
            className: "sysflow-controls-panel",
            onPointerDown: (i) => i.stopPropagation(),
            children: [
              /* @__PURE__ */ og(
                "button",
                {
                  type: "button",
                  onClick: (i) => {
                    i.currentTarget.blur(), Sg();
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom In (+)",
                  children: "+"
                }
              ),
              /* @__PURE__ */ og(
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
              /* @__PURE__ */ og(
                "button",
                {
                  type: "button",
                  onClick: (i) => {
                    i.currentTarget.blur(), rg(fg);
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
              P && /* @__PURE__ */ og(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: `${Math.min(P.startX, P.currentX)}px`,
                    top: `${Math.min(P.startY, P.currentY)}px`,
                    width: `${Math.abs(P.currentX - P.startX)}px`,
                    height: `${Math.abs(P.currentY - P.startY)}px`,
                    backgroundColor: "color-mix(in srgb, var(--sysflow-node-selected, #aa9460) 15%, transparent)",
                    border: "1px dashed var(--sysflow-node-selected, #aa9460)",
                    borderRadius: "2px",
                    pointerEvents: "none",
                    zIndex: 90
                  }
                }
              ),
              lg && st && It && /* @__PURE__ */ yg("svg", { className: "sysflow-edge-layer", style: { pointerEvents: "none", zIndex: 80 }, children: [
                /* @__PURE__ */ og(
                  "line",
                  {
                    x1: st.x,
                    y1: st.y,
                    x2: It.x,
                    y2: It.y,
                    stroke: "var(--sysflow-edge-selected, #38bdf8)",
                    strokeWidth: 2,
                    strokeDasharray: "6 4"
                  }
                ),
                /* @__PURE__ */ og(
                  "circle",
                  {
                    cx: st.x,
                    cy: st.y,
                    r: 4,
                    fill: "var(--sysflow-edge-selected, #38bdf8)"
                  }
                )
              ] }),
              /* @__PURE__ */ og(
                "div",
                {
                  className: "sysflow-containers-layer",
                  style: { position: "absolute", zIndex: 1, pointerEvents: "none" },
                  children: x.map(({ container: i, depth: D }) => {
                    const W = fg.containers[i.id];
                    if (!W) return null;
                    const H = Object.values(t.nodes).some((j) => j.parentId === i.id) || Object.values(t.containers).some((j) => j.parentId === i.id);
                    return /* @__PURE__ */ og(
                      WI,
                      {
                        container: i,
                        layout: W,
                        selected: s.includes(i.id),
                        isHovered: pg === i.id,
                        hasChildren: H,
                        customRenderer: i.type ? Z == null ? void 0 : Z[i.type] : void 0,
                        onToggleCollapse: (j, sg) => {
                          lg || g({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: j, collapsed: sg }
                          });
                        },
                        onPointerDown: (j, sg) => {
                          if (!wg(sg, !1)) {
                            if (lg) {
                              sg.stopPropagation();
                              return;
                            }
                            Kg(j, sg);
                          }
                        },
                        onClick: (j) => {
                          j.stopPropagation(), !(lg || O === "pan" || T.current) && (Og() || g({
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
              /* @__PURE__ */ og(
                QI,
                {
                  graph: t,
                  layout: fg,
                  selectedIds: s,
                  direction: n,
                  showArrows: f,
                  routing: h,
                  portOptions: E,
                  enableEdgeQuickAdd: tI,
                  onInsertNodeOnEdge: Ut,
                  onEdgeClick: (i) => {
                    lg || g({ type: "SELECTION_CHANGE", payload: { selectedIds: [i] } });
                  }
                }
              ),
              /* @__PURE__ */ og(
                "div",
                {
                  className: "sysflow-nodes-layer",
                  style: { position: "absolute", zIndex: 10, pointerEvents: "none" },
                  children: Object.values(t.nodes).map((i) => {
                    const D = fg.nodes[i.id];
                    return D ? /* @__PURE__ */ og(
                      PI,
                      {
                        node: i,
                        layout: D,
                        direction: n,
                        edges: t.edges,
                        portOptions: E,
                        selected: s.includes(i.id),
                        isDrawingEdge: lg,
                        isDrawingSource: (Cg == null ? void 0 : Cg.nodeId) === i.id,
                        customRenderer: i.type ? L == null ? void 0 : L[i.type] : void 0,
                        enableQuickAdd: gI,
                        onAddConnectedNode: zt,
                        onPointerDown: (W, H) => {
                          wg(H, !1) || Kg(W, H);
                        },
                        onClick: (W) => {
                          if (W.stopPropagation(), !(O === "pan" || T.current) && !Og()) {
                            if (lg) {
                              Ft(i, W.clientX, W.clientY);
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
              !lg && ag && /* @__PURE__ */ og(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${ag.ghostPosition.x}px, ${ag.ghostPosition.y}px)`,
                    width: `${((pt = ug.get(ag.draggedEntity.id)) == null ? void 0 : pt.width) || 200}px`,
                    height: `${((Zt = ug.get(ag.draggedEntity.id)) == null ? void 0 : Zt.height) || 64}px`
                  },
                  children: /* @__PURE__ */ yg("div", { style: { padding: "8px 12px", fontWeight: 600 }, children: [
                    ag.draggedEntity.label,
                    ag.draggedEntities.length > 1 && /* @__PURE__ */ yg("span", { style: { marginLeft: 8, opacity: 0.75, fontSize: "0.85em" }, children: [
                      "+",
                      ag.draggedEntities.length - 1,
                      " more"
                    ] })
                  ] })
                }
              )
            ]
          }
        ),
        Bg && /* @__PURE__ */ og(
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
                    /* @__PURE__ */ og("h4", { style: { margin: 0, fontSize: 15 }, children: Bg.role === "source" ? "Select Source Port" : "Select Destination Port" }),
                    /* @__PURE__ */ yg("span", { style: { fontSize: 12, color: "var(--sysflow-node-subtext)" }, children: [
                      "Node: ",
                      /* @__PURE__ */ og("strong", { children: Bg.node.label }),
                      Bg.remainingDestNodeIds && Bg.remainingDestNodeIds.length > 0 && /* @__PURE__ */ yg(yt, { children: [
                        " (",
                        Bg.remainingDestNodeIds.length,
                        " more queued)"
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ og("div", { className: "sysflow-port-modal-list", children: Bg.candidatePorts.map((i) => {
                    var D;
                    return /* @__PURE__ */ yg(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-port-modal-option",
                        onClick: () => Ot(i),
                        children: [
                          /* @__PURE__ */ og("span", { style: { fontWeight: 600 }, children: i.label }),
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
                    Bg.role === "destination" && Bg.remainingDestNodeIds && Bg.remainingDestNodeIds.length > 0 && /* @__PURE__ */ og(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => {
                          const i = Bg.source, D = Bg.remainingDestNodeIds;
                          y(null), nt(i, D);
                        },
                        children: "Skip Node"
                      }
                    ),
                    /* @__PURE__ */ og(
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
  Lt as pruneDanglingEdges,
  Vt as resolveEffectiveEntityId,
  vI as themeTokensToStyle,
  kI as useCanvasTransform,
  HI as useDragGesture,
  zI as useGraphHistory,
  xI as useMeasurement
};
