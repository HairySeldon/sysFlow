var Ee = Object.defineProperty;
var Xe = (A, e, o) => e in A ? Ee(A, e, { enumerable: !0, configurable: !0, writable: !0, value: o }) : A[e] = o;
var vt = (A, e, o) => Xe(A, typeof e != "symbol" ? e + "" : e, o);
import { useState as At, useRef as ct, useCallback as F, useEffect as pt, useMemo as Jt } from "react";
import { jsxs as et, jsx as W, Fragment as _t } from "react/jsx-runtime";
function Pe(A, e, o, c) {
  const s = (d) => {
    const l = o.find(
      (a) => a.sourceId === e && a.sourcePortId === d || a.targetId === e && a.targetPortId === d
    );
    if (!l) return null;
    const g = l.sourceId === e ? l.targetId : l.sourceId, i = c[g];
    return i ? { x: i.x + i.width / 2, y: i.y + i.height / 2 } : null;
  };
  ["left", "right"].forEach((d) => {
    A[d].sort((l, g) => {
      var h, u;
      const i = ((h = s(l.id)) == null ? void 0 : h.y) ?? 0, a = ((u = s(g.id)) == null ? void 0 : u.y) ?? 0;
      return i - a;
    });
  }), ["top", "bottom"].forEach((d) => {
    A[d].sort((l, g) => {
      var h, u;
      const i = ((h = s(l.id)) == null ? void 0 : h.x) ?? 0, a = ((u = s(g.id)) == null ? void 0 : u.x) ?? 0;
      return i - a;
    });
  });
}
function We(A, e, o, c, s, d) {
  if (!s || !d)
    return o ? "left" : "right";
  const l = c.find(
    (u) => o ? u.targetId === A && u.targetPortId === e : u.sourceId === A && u.sourcePortId === e
  );
  if (!l) return o ? "left" : "right";
  const g = o ? l.sourceId : l.targetId, i = s[g];
  if (!i) return o ? "left" : "right";
  const a = i.x + i.width / 2 - (d.x + d.width / 2), h = i.y + i.height / 2 - (d.y + d.height / 2);
  return Math.abs(a) > Math.abs(h) ? a > 0 ? "right" : "left" : h > 0 ? "bottom" : "top";
}
function Nt(A, e, o = "LR", c, s) {
  const d = /* @__PURE__ */ new Map();
  if (!A || !e || !A.ports || A.ports.length === 0)
    return d;
  const l = (s == null ? void 0 : s.direction) || o, g = l === "TB" || l === "BT", i = (s == null ? void 0 : s.mode) || (g ? "strict-flow" : "perimeter-optimized"), a = c ? Array.isArray(c) ? c : Object.values(c) : [], h = {
    left: [],
    right: [],
    top: [],
    bottom: []
  }, u = new Set(
    a.filter((f) => f.targetId === A.id).map((f) => f.targetPortId)
  );
  new Set(
    a.filter((f) => f.sourceId === A.id).map((f) => f.sourcePortId)
  ), A.ports.forEach((f) => {
    let S = f.side || "auto";
    if (S !== "auto") {
      h[S].push(f);
      return;
    }
    if (i === "strict-flow") {
      const G = u.has(f.id) || f.label.toLowerCase().includes("in");
      switch (l) {
        case "BT":
          S = G ? "bottom" : "top";
          break;
        case "TB":
          S = G ? "top" : "bottom";
          break;
        case "RL":
          S = G ? "right" : "left";
          break;
        case "LR":
        default:
          S = G ? "left" : "right";
          break;
      }
    } else
      S = We(
        A.id,
        f.id,
        u.has(f.id),
        a,
        s == null ? void 0 : s.nodeLayouts,
        e
      );
    h[S].push(f);
  }), i === "perimeter-optimized" && (s != null && s.nodeLayouts) && Pe(h, A.id, a, s.nodeLayouts);
  const w = (f, S) => {
    const G = f.length;
    f.forEach((C, n) => {
      let t = 0, I = 0;
      S === "left" || S === "right" ? (I = e.height / (G + 1) * (n + 1), t = S === "left" ? 0 : e.width) : (t = e.width / (G + 1) * (n + 1), I = S === "top" ? 0 : e.height), d.set(C.id, {
        portId: C.id,
        side: S,
        localX: t,
        localY: I,
        worldX: e.x + t,
        worldY: e.y + I
      });
    });
  };
  return w(h.left, "left"), w(h.right, "right"), w(h.top, "top"), w(h.bottom, "bottom"), d;
}
function Ce(A) {
  const e = {}, o = (c) => {
    var d;
    const s = A.nodes[c];
    return new Set(((d = s == null ? void 0 : s.ports) == null ? void 0 : d.map((l) => l.id)) || []);
  };
  for (const [c, s] of Object.entries(A.edges)) {
    const d = o(s.sourceId), l = o(s.targetId), g = d.has(s.sourcePortId), i = l.has(s.targetPortId);
    g && i && (e[c] = s);
  }
  return {
    ...A,
    edges: e
  };
}
class fe {
  /**
   * Brandes-Kopf secondary-axis coordinate assignment.
   * Returns top-left secondary-axis coordinates for every node (including dummies).
   */
  static assignBrandesKopf(e) {
    const { layers: o, adjList: c, inAdjList: s, dummyIds: d, getBreadth: l, secondaryGap: g } = e, i = /* @__PURE__ */ new Map();
    if (o.length === 0) return i;
    const a = /* @__PURE__ */ new Map();
    o.forEach((t) => t.forEach((I, r) => a.set(I, r)));
    const h = (t, I) => d.has(t) && d.has(I), u = /* @__PURE__ */ new Set();
    for (let t = 0; t < o.length - 1; t++) {
      const I = o[t], r = o[t + 1];
      let m = 0, Z = 0;
      for (let b = 0; b < r.length; b++) {
        const y = r[b];
        let k = null;
        if (d.has(y)) {
          for (const x of s.get(y) || [])
            if (h(x, y)) {
              k = x;
              break;
            }
        }
        if (b === r.length - 1 || k !== null) {
          const x = k !== null ? a.get(k) : I.length - 1;
          for (let X = Z; X <= b; X++) {
            const P = r[X];
            for (const v of s.get(P) || []) {
              const V = a.get(v);
              V !== void 0 && (V < m || V > x) && !h(v, P) && u.add(`${v}->${P}`);
            }
          }
          Z = b + 1, m = x;
        }
      }
    }
    const w = (t, I) => u.has(`${t}->${I}`) || u.has(`${I}->${t}`), f = (t, I) => l(t) / 2 + g + l(I) / 2, S = (t, I) => {
      const r = t === "down" ? [...o] : [...o].reverse(), m = I === "left" ? r : r.map((p) => [...p].reverse()), Z = t === "down" ? s : c, b = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map();
      m.forEach((p, N) => {
        p.forEach((z, O) => {
          b.set(z, O), y.set(z, N);
        });
      });
      const k = /* @__PURE__ */ new Map(), x = /* @__PURE__ */ new Map();
      for (const p of m)
        for (const N of p)
          k.set(N, N), x.set(N, N);
      for (let p = 1; p < m.length; p++) {
        const N = new Set(m[p - 1]);
        let z = -1;
        for (const O of m[p]) {
          const st = Array.from(Z.get(O) || []).filter(($) => N.has($)).sort(($, lt) => b.get($) - b.get(lt)), R = st.length;
          if (R === 0) continue;
          const Ct = Math.floor((R - 1) / 2), ft = Math.floor(R / 2), U = Ct === ft ? [Ct] : [Ct, ft];
          for (const $ of U) {
            const lt = st[$], yt = b.get(lt);
            if (x.get(O) === O && !w(lt, O) && z < yt) {
              x.set(lt, O), k.set(O, k.get(lt)), x.set(O, k.get(O)), z = yt;
              break;
            }
          }
        }
      }
      const X = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Map(), v = /* @__PURE__ */ new Map(), V = /* @__PURE__ */ new Map();
      for (const p of m)
        for (const N of p)
          X.set(N, N), P.set(N, 1 / 0), k.get(N) === N && V.set(N, /* @__PURE__ */ new Set());
      const J = (p) => {
        if (v.has(p)) return;
        v.set(p, 0);
        let N = p;
        do {
          const z = b.get(N);
          if (z > 0) {
            const O = m[y.get(N)][z - 1], st = k.get(O);
            J(st), X.get(p) === p && X.set(p, X.get(st));
            const R = f(O, N);
            v.set(p, Math.max(v.get(p), v.get(st) + R)), st !== p && V.get(st).add(p);
          }
          N = x.get(N);
        } while (N !== p);
      };
      for (const p of m)
        for (const N of p)
          k.get(N) === N && J(N);
      const D = Array.from(V.keys()), K = /* @__PURE__ */ new Set(), Q = [], E = (p) => {
        if (!K.has(p)) {
          K.add(p);
          for (const N of V.get(p) || []) E(N);
          Q.push(p);
        }
      };
      for (const p of D) E(p);
      for (const p of Q) {
        if (V.get(p).size === 0) continue;
        let N = 1 / 0, z = p;
        do {
          const O = m[y.get(z)], st = b.get(z);
          if (st < O.length - 1) {
            const R = O[st + 1], Ct = k.get(R);
            if (Ct !== p) {
              const ft = v.get(Ct) - v.get(p) - f(z, R);
              N = Math.min(N, ft);
            }
          }
          z = x.get(z);
        } while (z !== p);
        N > 0 && Number.isFinite(N) && (X.get(p) !== p || D.every((O) => !V.get(O).has(p))) && v.set(p, v.get(p) + N);
      }
      const M = /* @__PURE__ */ new Map();
      for (const p of m)
        for (const N of p) {
          const z = v.get(k.get(N));
          M.set(N, I === "left" ? z : -z);
        }
      return M;
    }, G = [
      { centers: S("down", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: S("down", "right"), hDir: "right", minL: 0, maxR: 0 },
      { centers: S("up", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: S("up", "right"), hDir: "right", minL: 0, maxR: 0 }
    ];
    let C = 1 / 0, n = G[0];
    for (const t of G) {
      let I = 1 / 0, r = -1 / 0;
      for (const [Z, b] of t.centers.entries()) {
        const y = l(Z) / 2;
        I = Math.min(I, b - y), r = Math.max(r, b + y);
      }
      t.minL = I, t.maxR = r;
      const m = r - I;
      m < C && (C = m, n = t);
    }
    for (const t of G) {
      const I = t.hDir === "left" ? n.minL - t.minL : n.maxR - t.maxR;
      if (I !== 0)
        for (const [r, m] of t.centers.entries())
          t.centers.set(r, m + I);
    }
    for (const t of o)
      for (const I of t) {
        const r = G.map((Z) => Z.centers.get(I)).sort((Z, b) => Z - b), m = (r[1] + r[2]) / 2;
        i.set(I, m - l(I) / 2);
      }
    return i;
  }
  static assignDynamicPortSides(e, o, c) {
    var d, l;
    const s = (g) => o[g] || c[g];
    for (const g of Object.values(e.edges)) {
      const i = s(g.sourceId), a = s(g.targetId);
      if (!i || !a) continue;
      const h = e.nodes[g.sourceId] || e.containers[g.sourceId], u = e.nodes[g.targetId] || e.containers[g.targetId], w = a.x + a.width / 2 - (i.x + i.width / 2), f = a.y + a.height / 2 - (i.y + i.height / 2), S = Math.abs(w) > Math.abs(f) * 1.25, G = (d = h == null ? void 0 : h.ports) == null ? void 0 : d.find((n) => n.id === g.sourcePortId);
      G && (!G.side || G.side === "auto") && (S ? G.side = w >= 0 ? "right" : "left" : G.side = f >= 0 ? "bottom" : "top");
      const C = (l = u == null ? void 0 : u.ports) == null ? void 0 : l.find((n) => n.id === g.targetPortId);
      C && (!C.side || C.side === "auto") && (S ? C.side = w >= 0 ? "left" : "right" : C.side = f >= 0 ? "top" : "bottom");
    }
  }
}
const ie = 22, de = 18, ce = 38, Ut = 210, re = 36, Ve = 180, Qe = 54, Ae = 260, le = 160;
class qt {
  static execute(e, o, c) {
    var C;
    const s = {}, d = {}, l = (n) => {
      var r, m, Z, b, y;
      const t = !!e.containers[n], I = !!((r = e.containers[n]) != null && r.collapsed);
      return t && I ? { width: Ut, height: re } : t && !I ? {
        width: ((m = c.get(n)) == null ? void 0 : m.width) || Ae,
        height: ((Z = c.get(n)) == null ? void 0 : Z.height) || le
      } : {
        width: ((b = c.get(n)) == null ? void 0 : b.width) || Ve,
        height: ((y = c.get(n)) == null ? void 0 : y.height) || Qe
      };
    }, g = /* @__PURE__ */ new Map();
    for (const [n, t] of Object.entries(e.nodes)) {
      const I = t.parentId ?? null;
      g.has(I) || g.set(I, []), g.get(I).push(n);
    }
    for (const [n, t] of Object.entries(e.containers)) {
      const I = t.parentId ?? null;
      g.has(I) || g.set(I, []), g.get(I).push(n);
    }
    const i = qt.getContainerDepths(e), a = Object.keys(e.containers).sort(
      (n, t) => (i.get(t) || 0) - (i.get(n) || 0)
    ), h = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), w = (n) => h.has(n) ? h.get(n) : l(n);
    for (const n of a) {
      if (!!((C = e.containers[n]) != null && C.collapsed)) {
        h.set(n, {
          width: Ut,
          height: re
        });
        continue;
      }
      const I = g.get(n) || [];
      if (I.length === 0) {
        h.set(n, {
          width: Ae,
          height: le
        });
        continue;
      }
      const r = o.arrange(n, I, e, w);
      for (const b of r.boxes)
        u.set(b.id, b);
      const m = Math.max(r.width + ie * 2, Ut), Z = r.height + ce + de * 2;
      h.set(n, { width: m, height: Z });
    }
    const f = g.get(null) || [];
    let S = [];
    f.length > 0 && (S = o.arrange(null, f, e, w).boxes.map((t) => ({
      ...t,
      localX: t.localX + 60,
      localY: t.localY + 60
    })));
    const G = (n, t, I, r, m) => {
      var y;
      const Z = !!e.containers[n], b = { id: n, x: t, y: I, width: r, height: m };
      if (Z) {
        if (d[n] = b, (y = e.containers[n]) != null && y.collapsed) return;
        const k = t + ie, x = I + ce + de, X = g.get(n) || [];
        for (const P of X) {
          const v = u.get(P);
          v && G(
            P,
            k + v.localX,
            x + v.localY,
            v.width,
            v.height
          );
        }
      } else
        s[n] = b;
    };
    for (const n of S)
      G(n.id, n.localX, n.localY, n.width, n.height);
    return fe.assignDynamicPortSides(e, s, d), { nodes: s, containers: d };
  }
  static getContainerDepths(e) {
    const o = /* @__PURE__ */ new Map(), c = (s) => {
      var g;
      if (o.has(s)) return o.get(s);
      const d = (g = e.containers[s]) == null ? void 0 : g.parentId;
      if (!d || !e.containers[d])
        return o.set(s, 0), 0;
      const l = 1 + c(d);
      return o.set(s, l), l;
    };
    for (const s of Object.keys(e.containers))
      c(s);
    return o;
  }
}
class te {
  static decouple(e, o) {
    const c = Object.values(e.edges).filter(
      (s) => o.has(s.sourceId) && o.has(s.targetId)
    );
    return te.decoupleSubgraph(Array.from(o), c);
  }
  static decoupleSubgraph(e, o) {
    const c = new Set(e), s = /* @__PURE__ */ new Map();
    for (const a of e)
      s.set(a, /* @__PURE__ */ new Set());
    for (const a of o)
      a.sourceId !== a.targetId && c.has(a.sourceId) && c.has(a.targetId) && s.get(a.sourceId).add(a.targetId);
    const d = /* @__PURE__ */ new Set(), l = /* @__PURE__ */ new Set(), g = /* @__PURE__ */ new Set(), i = (a) => {
      d.add(a), l.add(a);
      const h = Array.from(s.get(a) || []);
      for (const u of h)
        d.has(u) ? l.has(u) && (s.get(a).delete(u), s.get(u).add(a), g.add(`${a}->${u}`)) : i(u);
      l.delete(a);
    };
    for (const a of e)
      d.has(a) || i(a);
    return {
      adjList: s,
      reversedEdges: g,
      allEntityIds: [...e]
    };
  }
}
class Me {
  static assignLayers(e, o, c = "asap") {
    var l;
    const s = /* @__PURE__ */ new Map();
    if (c === "alap") {
      const g = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
      for (const w of e)
        g.set(w, 0), i.set(w, []);
      for (const [w, f] of o.entries()) {
        g.set(w, f.size);
        for (const S of f)
          (l = i.get(S)) == null || l.push(w);
      }
      const a = /* @__PURE__ */ new Map(), h = e.filter((w) => (g.get(w) || 0) === 0);
      for (const w of h) a.set(w, 0);
      for (; h.length > 0; ) {
        const w = h.shift(), f = a.get(w) || 0;
        for (const S of i.get(w) || []) {
          a.set(S, Math.max(a.get(S) || 0, f + 1));
          const G = (g.get(S) || 1) - 1;
          g.set(S, G), G === 0 && h.push(S);
        }
      }
      let u = 0;
      for (const w of a.values()) u = Math.max(u, w);
      for (const w of e) {
        const f = a.get(w) ?? u;
        s.set(w, u - f);
      }
    } else {
      const g = /* @__PURE__ */ new Map();
      for (const a of e) g.set(a, 0);
      for (const a of o.values())
        for (const h of a)
          g.set(h, (g.get(h) || 0) + 1);
      const i = [];
      for (const a of e)
        (g.get(a) || 0) === 0 && (s.set(a, 0), i.push(a));
      for (; i.length > 0; ) {
        const a = i.shift(), h = s.get(a) || 0;
        for (const u of o.get(a) || []) {
          s.set(u, Math.max(s.get(u) ?? 0, h + 1));
          const w = (g.get(u) || 1) - 1;
          g.set(u, w), w === 0 && i.push(u);
        }
      }
      for (const a of e)
        s.has(a) || s.set(a, 0);
    }
    const d = /* @__PURE__ */ new Map();
    for (const [g, i] of s.entries())
      d.has(i) || d.set(i, []), d.get(i).push(g);
    return d;
  }
}
class ot {
  static minimizeCrossings(e, o, c = 6, s) {
    const d = Array.from(e.keys()).sort((f, S) => f - S);
    if (d.length <= 1) return e;
    const l = /* @__PURE__ */ new Map();
    for (const [f, S] of o.entries())
      for (const G of S)
        l.has(G) || l.set(G, /* @__PURE__ */ new Set()), l.get(G).add(f);
    const g = (f) => {
      const S = /* @__PURE__ */ new Map();
      for (const [G, C] of f.entries()) S.set(G, [...C]);
      return S;
    }, i = (f, S) => {
      for (let G = 0; G < S; G++) {
        for (let C = 1; C < d.length; C++) {
          const n = f.get(d[C - 1]), t = f.get(d[C]), I = /* @__PURE__ */ new Map();
          n.forEach((r, m) => I.set(r, m)), ot.sortLayerNodes(t, l, I, s), ot.transposeLayer(t, I, l, !0, s);
        }
        for (let C = d.length - 2; C >= 0; C--) {
          const n = f.get(d[C + 1]), t = f.get(d[C]), I = /* @__PURE__ */ new Map();
          n.forEach((r, m) => I.set(r, m)), ot.sortLayerNodes(t, o, I, s), ot.transposeLayer(t, I, o, !1, s);
        }
      }
    };
    let a = g(e), h = ot.countTotalCrossings(a, d, o);
    if (h === 0) return a;
    const u = g(a);
    i(u, c);
    const w = ot.countTotalCrossings(u, d, o);
    if (w < h && (a = g(u), h = w), h === 0) return a;
    for (let f = 0; f < d.length && h > 0; f++) {
      const S = d[f], G = a.get(S);
      for (let C = 0; C < G.length - 1 && h > 0; C++) {
        if (!ot.canSwap(G[C], G[C + 1], s)) continue;
        const n = g(a), t = n.get(S);
        [t[C], t[C + 1]] = [t[C + 1], t[C]];
        const I = ot.countLocalCrossings(a, d, f, o, l);
        if (ot.countLocalCrossings(n, d, f, o, l) > I) continue;
        i(n, 4);
        const m = ot.countTotalCrossings(n, d, o);
        if (m < h) {
          a = g(n), h = m, f = -1;
          break;
        }
      }
    }
    return a;
  }
  static canSwap(e, o, c) {
    var l, g, i, a;
    if (!c || Object.keys(c.containers).length === 0) return !0;
    const s = ((l = c.nodes[e]) == null ? void 0 : l.parentId) ?? ((g = c.containers[e]) == null ? void 0 : g.parentId) ?? null, d = ((i = c.nodes[o]) == null ? void 0 : i.parentId) ?? ((a = c.containers[o]) == null ? void 0 : a.parentId) ?? null;
    return s === d;
  }
  static transposeLayer(e, o, c, s, d) {
    let l = !0;
    for (; l; ) {
      l = !1;
      for (let g = 0; g < e.length - 1; g++) {
        const i = e[g], a = e[g + 1];
        if (!ot.canSwap(i, a, d)) continue;
        const h = ot.pairCrossings(i, a, c, o);
        ot.pairCrossings(a, i, c, o) < h && (e[g] = a, e[g + 1] = i, l = !0);
      }
    }
  }
  static pairCrossings(e, o, c, s) {
    const d = [];
    for (const i of c.get(e) || []) {
      const a = s.get(i);
      a !== void 0 && d.push(a);
    }
    const l = [];
    for (const i of c.get(o) || []) {
      const a = s.get(i);
      a !== void 0 && l.push(a);
    }
    let g = 0;
    for (const i of d)
      for (const a of l)
        i > a && g++;
    return g;
  }
  static countLocalCrossings(e, o, c, s, d) {
    let l = 0;
    return c > 0 && (l += ot.countBilayerCrossings(
      e.get(o[c - 1]),
      e.get(o[c]),
      s
    )), c < o.length - 1 && (l += ot.countBilayerCrossings(
      e.get(o[c]),
      e.get(o[c + 1]),
      s
    )), l;
  }
  static countTotalCrossings(e, o, c) {
    let s = 0;
    for (let d = 0; d < o.length - 1; d++)
      s += ot.countBilayerCrossings(
        e.get(o[d]),
        e.get(o[d + 1]),
        c
      );
    return s;
  }
  static countBilayerCrossings(e, o, c) {
    const s = /* @__PURE__ */ new Map();
    o.forEach((g, i) => s.set(g, i));
    const d = [];
    e.forEach((g, i) => {
      for (const a of c.get(g) || []) {
        const h = s.get(a);
        h !== void 0 && d.push([i, h]);
      }
    }), d.sort((g, i) => g[0] !== i[0] ? g[0] - i[0] : g[1] - i[1]);
    let l = 0;
    for (let g = 0; g < d.length; g++)
      for (let i = g + 1; i < d.length; i++)
        d[i][1] < d[g][1] && l++;
    return l;
  }
  static sortLayerNodes(e, o, c, s) {
    var h, u, w;
    const d = /* @__PURE__ */ new Map();
    if (e.forEach((f, S) => d.set(f, S)), !s || Object.keys(s.containers).length === 0) {
      const f = /* @__PURE__ */ new Map();
      for (const S of e)
        f.set(S, ot.getBarycenter(S, o, c, d.get(S)));
      e.sort((S, G) => f.get(S) - f.get(G) || d.get(S) - d.get(G));
      return;
    }
    const l = /* @__PURE__ */ new Map();
    for (const f of e)
      l.set(
        f,
        ot.getBarycenter(f, o, c, d.get(f))
      );
    const g = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
    for (const f of e) {
      const S = l.get(f) ?? 0;
      let G = ((h = s.nodes[f]) == null ? void 0 : h.parentId) ?? ((u = s.containers[f]) == null ? void 0 : u.parentId);
      for (; G; )
        g.set(G, (g.get(G) || 0) + S), i.set(G, (i.get(G) || 0) + 1), G = (w = s.containers[G]) == null ? void 0 : w.parentId;
    }
    const a = (f) => {
      if (s.containers[f]) {
        const S = i.get(f) || 0;
        return S === 0 ? 0 : (g.get(f) || 0) / S;
      }
      return l.get(f) ?? 0;
    };
    e.sort((f, S) => {
      const G = ot.getAncestorPath(f, s), C = ot.getAncestorPath(S, s);
      let n = 0;
      for (; n < G.length && n < C.length && G[n] === C[n]; )
        n++;
      const t = G[n] ?? f, I = C[n] ?? S, r = a(t) - a(I);
      return Math.abs(r) > 1e-5 ? r : d.get(f) - d.get(S) || t.localeCompare(I);
    });
  }
  static getAncestorPath(e, o) {
    var d, l, g;
    const c = [e];
    let s = ((d = o.nodes[e]) == null ? void 0 : d.parentId) ?? ((l = o.containers[e]) == null ? void 0 : l.parentId);
    for (; s; )
      c.unshift(s), s = (g = o.containers[s]) == null ? void 0 : g.parentId;
    return c;
  }
  static getBarycenter(e, o, c, s) {
    const d = o.get(e);
    if (!d || d.size === 0) return s;
    let l = 0, g = 0;
    for (const i of d)
      c.has(i) && (l += c.get(i), g++);
    return g === 0 ? s : l / g;
  }
}
const Te = 70, $t = 28;
class Re {
  constructor(e = {}) {
    this.options = e;
  }
  arrange(e, o, c, s) {
    if (o.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const d = this.options.direction ?? "TB", l = d === "TB" || d === "BT", g = d === "BT" || d === "RL", i = new Set(o), a = [], h = /* @__PURE__ */ new Set();
    for (const D of Object.values(c.edges)) {
      const K = this.resolveToDirectChild(D.sourceId, i, c), Q = this.resolveToDirectChild(D.targetId, i, c);
      if (K && Q && K !== Q) {
        const E = `${K}->${Q}`;
        h.has(E) || (h.add(E), a.push({ sourceId: K, targetId: Q }));
      }
    }
    const { adjList: u } = te.decoupleSubgraph(o, a), w = Me.assignLayers(o, u, g ? "alap" : "asap"), f = /* @__PURE__ */ new Map();
    for (const [D, K] of w.entries())
      for (const Q of K) f.set(Q, D);
    const S = /* @__PURE__ */ new Set(), G = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map(), n = (D) => {
      G.has(D) || G.set(D, /* @__PURE__ */ new Set()), C.has(D) || C.set(D, /* @__PURE__ */ new Set());
    };
    for (const D of o) n(D);
    let t = 0;
    for (const [D, K] of u.entries()) {
      const Q = f.get(D);
      for (const E of K) {
        const M = f.get(E);
        if (M - Q <= 1)
          G.get(D).add(E), C.get(E).add(D);
        else {
          let p = D;
          const N = t++;
          for (let z = Q + 1; z < M; z++) {
            const O = `__dummy_${N}_${z}`;
            S.add(O), n(O), w.has(z) || w.set(z, []), w.get(z).push(O), f.set(O, z), G.get(p).add(O), C.get(O).add(p), p = O;
          }
          G.get(p).add(E), C.get(E).add(p);
        }
      }
    }
    const I = ot.minimizeCrossings(w, G, 6), r = Array.from(I.keys()).sort((D, K) => D - K), m = r.map((D) => I.get(D)), Z = Math.max(0, (this.options.channelSpacing ?? $t) - $t), b = (D) => {
      if (S.has(D)) return Z;
      const K = s(D);
      return l ? K.width : K.height;
    }, y = fe.assignBrandesKopf({
      layers: m,
      adjList: G,
      inAdjList: C,
      dummyIds: S,
      getBreadth: b,
      secondaryGap: $t
    });
    let k = 1 / 0;
    for (const D of o) {
      const K = y.get(D);
      K !== void 0 && (k = Math.min(k, K));
    }
    const x = Number.isFinite(k) && k !== 0 ? -k : 0, X = g ? [...r].reverse() : r, P = [];
    let v = 0;
    for (const D of X) {
      const K = (I.get(D) || []).filter((E) => !S.has(E));
      if (K.length === 0) continue;
      let Q = 0;
      for (const E of K) {
        const M = s(E), p = l ? M.height : M.width, N = (y.get(E) ?? 0) + x;
        P.push({
          id: E,
          localX: l ? N : v,
          localY: l ? v : N,
          width: M.width,
          height: M.height
        }), Q = Math.max(Q, p);
      }
      v += Q + Te;
    }
    const V = Math.max(...P.map((D) => D.localX + D.width), 0), J = Math.max(...P.map((D) => D.localY + D.height), 0);
    return { width: V, height: J, boxes: P };
  }
  resolveToDirectChild(e, o, c) {
    var d, l;
    let s = e;
    for (; s; ) {
      if (o.has(s)) return s;
      s = ((d = c.nodes[s]) == null ? void 0 : d.parentId) ?? ((l = c.containers[s]) == null ? void 0 : l.parentId) ?? null;
    }
    return null;
  }
}
const mt = 32, ae = 24;
class Fe {
  constructor(e = 1.55) {
    this.targetAspect = e;
  }
  arrange(e, o, c, s) {
    if (o.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const d = o.map((g) => {
      const i = s(g);
      return { id: g, width: i.width, height: i.height };
    }), l = this.findBestTightPacking(d, this.targetAspect);
    return { width: l.width, height: l.height, boxes: l.boxes };
  }
  findBestTightPacking(e, o) {
    if (e.length === 1)
      return {
        width: e[0].width,
        height: e[0].height,
        boxes: [{ id: e[0].id, localX: 0, localY: 0, width: e[0].width, height: e[0].height }],
        score: 0
      };
    const c = e.reduce((u, w) => u + w.width * w.height, 0), s = Math.max(...e.map((u) => u.width)), d = [...e].sort((u, w) => w.width - u.width), l = /* @__PURE__ */ new Set(), g = e.reduce((u, w) => u + w.width, 0) + (e.length - 1) * mt;
    l.add(g), l.add(s);
    const i = Math.max(s, Math.sqrt(c * o));
    l.add(i), l.add(i * 0.85), l.add(i * 1.15);
    const a = Math.min(e.length, 6);
    for (let u = 2; u <= a; u++) {
      let w = 0;
      for (let f = 0; f < u && f < d.length; f++)
        w += d[f].width;
      w += (u - 1) * mt, w >= s && l.add(w);
    }
    let h = null;
    for (const u of l) {
      const w = this.simulateSkylinePacking(e, u), f = w.width * w.height, S = Math.max(0, f - c), G = w.width / Math.max(1, w.height), C = Math.abs(Math.log(G / o)), n = S / c * 2 + C * 0.25;
      w.score = n, (!h || n < h.score) && (h = w);
    }
    return h;
  }
  simulateSkylinePacking(e, o) {
    const c = [...e].sort((i, a) => a.height - i.height), s = [{ x: 0, width: o, y: 0 }], d = [];
    for (const i of c) {
      let a = 1 / 0, h = -1;
      for (let n = 0; n < s.length; n++) {
        if (s[n].x + i.width > o) continue;
        let I = 0, r = 0;
        for (let m = n; m < s.length && r < i.width; m++)
          I = Math.max(I, s[m].y), r += s[m].width;
        I < a && (a = I, h = n);
      }
      if (h === -1) {
        const n = Math.max(...s.map((I) => I.y)), t = n === 0 ? 0 : n + ae;
        d.push({ id: i.id, localX: 0, localY: t, width: i.width, height: i.height }), s.length = 0, s.push({ x: 0, width: i.width + mt, y: t + i.height }), o > i.width + mt && s.push({
          x: i.width + mt,
          width: o - (i.width + mt),
          y: 0
        });
        continue;
      }
      const u = s[h].x, w = a === 0 ? 0 : a + ae;
      d.push({ id: i.id, localX: u, localY: w, width: i.width, height: i.height });
      const f = i.width + mt, S = w + i.height, G = { x: u, width: f, y: S }, C = [];
      for (const n of s)
        n.x + n.width <= u || n.x >= u + f ? C.push(n) : (n.x < u && C.push({ x: n.x, width: u - n.x, y: n.y }), n.x + n.width > u + f && C.push({
          x: u + f,
          width: n.x + n.width - (u + f),
          y: n.y
        }));
      C.push(G), C.sort((n, t) => n.x - t.x), s.length = 0, s.push(...C);
    }
    const l = Math.max(...d.map((i) => i.localX + i.width), 0), g = Math.max(...d.map((i) => i.localY + i.height), 0);
    return { width: l, height: g, boxes: d, score: 0 };
  }
}
function ue(A, e, o) {
  var d, l;
  let c = A, s = null;
  for (; c; )
    o.has(c) && (s = c), c = ((d = e.nodes[c]) == null ? void 0 : d.parentId) ?? ((l = e.containers[c]) == null ? void 0 : l.parentId) ?? void 0;
  return s ?? A;
}
class Oe {
  async execute(e, o, c) {
    const s = Object.values(e.containers), d = new Set(
      s.filter((u) => !!u.collapsed).map((u) => u.id)
    ), l = {};
    for (const [u, w] of Object.entries(e.edges)) {
      const f = ue(w.sourceId, e, d), S = ue(w.targetId, e, d);
      f !== S && (l[u] = {
        ...w,
        sourceId: f,
        targetId: S
      });
    }
    const g = {
      ...e,
      edges: l
    }, i = Object.keys(e.containers).length, h = (c != null && c.mode && c.mode !== "auto" ? c.mode : i > 0 ? "concurrent" : "flow") === "concurrent" ? new Fe((c == null ? void 0 : c.aspectRatio) ?? 1.55) : new Re(c);
    return qt.execute(g, h, o);
  }
}
const he = "Y2xhc3MgaXQgewogIC8qKgogICAqIEJyYW5kZXMtS29wZiBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlIGFzc2lnbm1lbnQuCiAgICogUmV0dXJucyB0b3AtbGVmdCBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlcyBmb3IgZXZlcnkgbm9kZSAoaW5jbHVkaW5nIGR1bW1pZXMpLgogICAqLwogIHN0YXRpYyBhc3NpZ25CcmFuZGVzS29wZih0KSB7CiAgICBjb25zdCB7IGxheWVyczogYSwgYWRqTGlzdDogaSwgaW5BZGpMaXN0OiBlLCBkdW1teUlkczogbywgZ2V0QnJlYWR0aDogZiwgc2Vjb25kYXJ5R2FwOiBzIH0gPSB0LCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGlmIChhLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG47CiAgICBjb25zdCBjID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGEuZm9yRWFjaCgoaCkgPT4gaC5mb3JFYWNoKCh1LCBJKSA9PiBjLnNldCh1LCBJKSkpOwogICAgY29uc3QgbSA9IChoLCB1KSA9PiBvLmhhcyhoKSAmJiBvLmhhcyh1KSwgZCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCk7CiAgICBmb3IgKGxldCBoID0gMDsgaCA8IGEubGVuZ3RoIC0gMTsgaCsrKSB7CiAgICAgIGNvbnN0IHUgPSBhW2hdLCBJID0gYVtoICsgMV07CiAgICAgIGxldCBBID0gMCwgTCA9IDA7CiAgICAgIGZvciAobGV0IHYgPSAwOyB2IDwgSS5sZW5ndGg7IHYrKykgewogICAgICAgIGNvbnN0IFQgPSBJW3ZdOwogICAgICAgIGxldCBrID0gbnVsbDsKICAgICAgICBpZiAoby5oYXMoVCkpIHsKICAgICAgICAgIGZvciAoY29uc3QgTyBvZiBlLmdldChUKSB8fCBbXSkKICAgICAgICAgICAgaWYgKG0oTywgVCkpIHsKICAgICAgICAgICAgICBrID0gTzsKICAgICAgICAgICAgICBicmVhazsKICAgICAgICAgICAgfQogICAgICAgIH0KICAgICAgICBpZiAodiA9PT0gSS5sZW5ndGggLSAxIHx8IGsgIT09IG51bGwpIHsKICAgICAgICAgIGNvbnN0IE8gPSBrICE9PSBudWxsID8gYy5nZXQoaykgOiB1Lmxlbmd0aCAtIDE7CiAgICAgICAgICBmb3IgKGxldCBOID0gTDsgTiA8PSB2OyBOKyspIHsKICAgICAgICAgICAgY29uc3QgWSA9IElbTl07CiAgICAgICAgICAgIGZvciAoY29uc3QgQyBvZiBlLmdldChZKSB8fCBbXSkgewogICAgICAgICAgICAgIGNvbnN0IEggPSBjLmdldChDKTsKICAgICAgICAgICAgICBIICE9PSB2b2lkIDAgJiYgKEggPCBBIHx8IEggPiBPKSAmJiAhbShDLCBZKSAmJiBkLmFkZChgJHtDfS0+JHtZfWApOwogICAgICAgICAgICB9CiAgICAgICAgICB9CiAgICAgICAgICBMID0gdiArIDEsIEEgPSBPOwogICAgICAgIH0KICAgICAgfQogICAgfQogICAgY29uc3QgZyA9IChoLCB1KSA9PiBkLmhhcyhgJHtofS0+JHt1fWApIHx8IGQuaGFzKGAke3V9LT4ke2h9YCksIGwgPSAoaCwgdSkgPT4gZihoKSAvIDIgKyBzICsgZih1KSAvIDIsIHcgPSAoaCwgdSkgPT4gewogICAgICBjb25zdCBJID0gaCA9PT0gImRvd24iID8gWy4uLmFdIDogWy4uLmFdLnJldmVyc2UoKSwgQSA9IHUgPT09ICJsZWZ0IiA/IEkgOiBJLm1hcCgoeSkgPT4gWy4uLnldLnJldmVyc2UoKSksIEwgPSBoID09PSAiZG93biIgPyBlIDogaSwgdiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIFQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBBLmZvckVhY2goKHksIE0pID0+IHsKICAgICAgICB5LmZvckVhY2goKGIsIEIpID0+IHsKICAgICAgICAgIHYuc2V0KGIsIEIpLCBULnNldChiLCBNKTsKICAgICAgICB9KTsKICAgICAgfSk7CiAgICAgIGNvbnN0IGsgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBPID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCB5IG9mIEEpCiAgICAgICAgZm9yIChjb25zdCBNIG9mIHkpCiAgICAgICAgICBrLnNldChNLCBNKSwgTy5zZXQoTSwgTSk7CiAgICAgIGZvciAobGV0IHkgPSAxOyB5IDwgQS5sZW5ndGg7IHkrKykgewogICAgICAgIGNvbnN0IE0gPSBuZXcgU2V0KEFbeSAtIDFdKTsKICAgICAgICBsZXQgYiA9IC0xOwogICAgICAgIGZvciAoY29uc3QgQiBvZiBBW3ldKSB7CiAgICAgICAgICBjb25zdCBqID0gQXJyYXkuZnJvbShMLmdldChCKSB8fCBbXSkuZmlsdGVyKChVKSA9PiBNLmhhcyhVKSkuc29ydCgoVSwgXykgPT4gdi5nZXQoVSkgLSB2LmdldChfKSksIFggPSBqLmxlbmd0aDsKICAgICAgICAgIGlmIChYID09PSAwKSBjb250aW51ZTsKICAgICAgICAgIGNvbnN0IEYgPSBNYXRoLmZsb29yKChYIC0gMSkgLyAyKSwgSyA9IE1hdGguZmxvb3IoWCAvIDIpLCBmdCA9IEYgPT09IEsgPyBbRl0gOiBbRiwgS107CiAgICAgICAgICBmb3IgKGNvbnN0IFUgb2YgZnQpIHsKICAgICAgICAgICAgY29uc3QgXyA9IGpbVV0sIHogPSB2LmdldChfKTsKICAgICAgICAgICAgaWYgKE8uZ2V0KEIpID09PSBCICYmICFnKF8sIEIpICYmIGIgPCB6KSB7CiAgICAgICAgICAgICAgTy5zZXQoXywgQiksIGsuc2V0KEIsIGsuZ2V0KF8pKSwgTy5zZXQoQiwgay5nZXQoQikpLCBiID0gejsKICAgICAgICAgICAgICBicmVhazsKICAgICAgICAgICAgfQogICAgICAgICAgfQogICAgICAgIH0KICAgICAgfQogICAgICBjb25zdCBOID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgWSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIEMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBIID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCB5IG9mIEEpCiAgICAgICAgZm9yIChjb25zdCBNIG9mIHkpCiAgICAgICAgICBOLnNldChNLCBNKSwgWS5zZXQoTSwgMSAvIDApLCBrLmdldChNKSA9PT0gTSAmJiBILnNldChNLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKTsKICAgICAgY29uc3QgcSA9ICh5KSA9PiB7CiAgICAgICAgaWYgKEMuaGFzKHkpKSByZXR1cm47CiAgICAgICAgQy5zZXQoeSwgMCk7CiAgICAgICAgbGV0IE0gPSB5OwogICAgICAgIGRvIHsKICAgICAgICAgIGNvbnN0IGIgPSB2LmdldChNKTsKICAgICAgICAgIGlmIChiID4gMCkgewogICAgICAgICAgICBjb25zdCBCID0gQVtULmdldChNKV1bYiAtIDFdLCBqID0gay5nZXQoQik7CiAgICAgICAgICAgIHEoaiksIE4uZ2V0KHkpID09PSB5ICYmIE4uc2V0KHksIE4uZ2V0KGopKTsKICAgICAgICAgICAgY29uc3QgWCA9IGwoQiwgTSk7CiAgICAgICAgICAgIEMuc2V0KHksIE1hdGgubWF4KEMuZ2V0KHkpLCBDLmdldChqKSArIFgpKSwgaiAhPT0geSAmJiBILmdldChqKS5hZGQoeSk7CiAgICAgICAgICB9CiAgICAgICAgICBNID0gTy5nZXQoTSk7CiAgICAgICAgfSB3aGlsZSAoTSAhPT0geSk7CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgeSBvZiBBKQogICAgICAgIGZvciAoY29uc3QgTSBvZiB5KQogICAgICAgICAgay5nZXQoTSkgPT09IE0gJiYgcShNKTsKICAgICAgY29uc3QgUyA9IEFycmF5LmZyb20oSC5rZXlzKCkpLCBQID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgUiA9IFtdLCBFID0gKHkpID0+IHsKICAgICAgICBpZiAoIVAuaGFzKHkpKSB7CiAgICAgICAgICBQLmFkZCh5KTsKICAgICAgICAgIGZvciAoY29uc3QgTSBvZiBILmdldCh5KSB8fCBbXSkgRShNKTsKICAgICAgICAgIFIucHVzaCh5KTsKICAgICAgICB9CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgeSBvZiBTKSBFKHkpOwogICAgICBmb3IgKGNvbnN0IHkgb2YgUikgewogICAgICAgIGlmIChILmdldCh5KS5zaXplID09PSAwKSBjb250aW51ZTsKICAgICAgICBsZXQgTSA9IDEgLyAwLCBiID0geTsKICAgICAgICBkbyB7CiAgICAgICAgICBjb25zdCBCID0gQVtULmdldChiKV0sIGogPSB2LmdldChiKTsKICAgICAgICAgIGlmIChqIDwgQi5sZW5ndGggLSAxKSB7CiAgICAgICAgICAgIGNvbnN0IFggPSBCW2ogKyAxXSwgRiA9IGsuZ2V0KFgpOwogICAgICAgICAgICBpZiAoRiAhPT0geSkgewogICAgICAgICAgICAgIGNvbnN0IEsgPSBDLmdldChGKSAtIEMuZ2V0KHkpIC0gbChiLCBYKTsKICAgICAgICAgICAgICBNID0gTWF0aC5taW4oTSwgSyk7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICAgIGIgPSBPLmdldChiKTsKICAgICAgICB9IHdoaWxlIChiICE9PSB5KTsKICAgICAgICBNID4gMCAmJiBOdW1iZXIuaXNGaW5pdGUoTSkgJiYgKE4uZ2V0KHkpICE9PSB5IHx8IFMuZXZlcnkoKEIpID0+ICFILmdldChCKS5oYXMoeSkpKSAmJiBDLnNldCh5LCBDLmdldCh5KSArIE0pOwogICAgICB9CiAgICAgIGNvbnN0IFcgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IHkgb2YgQSkKICAgICAgICBmb3IgKGNvbnN0IE0gb2YgeSkgewogICAgICAgICAgY29uc3QgYiA9IEMuZ2V0KGsuZ2V0KE0pKTsKICAgICAgICAgIFcuc2V0KE0sIHUgPT09ICJsZWZ0IiA/IGIgOiAtYik7CiAgICAgICAgfQogICAgICByZXR1cm4gVzsKICAgIH0sIHAgPSBbCiAgICAgIHsgY2VudGVyczogdygiZG93biIsICJsZWZ0IiksIGhEaXI6ICJsZWZ0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IHcoImRvd24iLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IHcoInVwIiwgImxlZnQiKSwgaERpcjogImxlZnQiLCBtaW5MOiAwLCBtYXhSOiAwIH0sCiAgICAgIHsgY2VudGVyczogdygidXAiLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9CiAgICBdOwogICAgbGV0IHggPSAxIC8gMCwgciA9IHBbMF07CiAgICBmb3IgKGNvbnN0IGggb2YgcCkgewogICAgICBsZXQgdSA9IDEgLyAwLCBJID0gLTEgLyAwOwogICAgICBmb3IgKGNvbnN0IFtMLCB2XSBvZiBoLmNlbnRlcnMuZW50cmllcygpKSB7CiAgICAgICAgY29uc3QgVCA9IGYoTCkgLyAyOwogICAgICAgIHUgPSBNYXRoLm1pbih1LCB2IC0gVCksIEkgPSBNYXRoLm1heChJLCB2ICsgVCk7CiAgICAgIH0KICAgICAgaC5taW5MID0gdSwgaC5tYXhSID0gSTsKICAgICAgY29uc3QgQSA9IEkgLSB1OwogICAgICBBIDwgeCAmJiAoeCA9IEEsIHIgPSBoKTsKICAgIH0KICAgIGZvciAoY29uc3QgaCBvZiBwKSB7CiAgICAgIGNvbnN0IHUgPSBoLmhEaXIgPT09ICJsZWZ0IiA/IHIubWluTCAtIGgubWluTCA6IHIubWF4UiAtIGgubWF4UjsKICAgICAgaWYgKHUgIT09IDApCiAgICAgICAgZm9yIChjb25zdCBbSSwgQV0gb2YgaC5jZW50ZXJzLmVudHJpZXMoKSkKICAgICAgICAgIGguY2VudGVycy5zZXQoSSwgQSArIHUpOwogICAgfQogICAgZm9yIChjb25zdCBoIG9mIGEpCiAgICAgIGZvciAoY29uc3QgdSBvZiBoKSB7CiAgICAgICAgY29uc3QgSSA9IHAubWFwKChMKSA9PiBMLmNlbnRlcnMuZ2V0KHUpKS5zb3J0KChMLCB2KSA9PiBMIC0gdiksIEEgPSAoSVsxXSArIElbMl0pIC8gMjsKICAgICAgICBuLnNldCh1LCBBIC0gZih1KSAvIDIpOwogICAgICB9CiAgICByZXR1cm4gbjsKICB9CiAgc3RhdGljIGFzc2lnbkR5bmFtaWNQb3J0U2lkZXModCwgYSwgaSkgewogICAgdmFyIG8sIGY7CiAgICBjb25zdCBlID0gKHMpID0+IGFbc10gfHwgaVtzXTsKICAgIGZvciAoY29uc3QgcyBvZiBPYmplY3QudmFsdWVzKHQuZWRnZXMpKSB7CiAgICAgIGNvbnN0IG4gPSBlKHMuc291cmNlSWQpLCBjID0gZShzLnRhcmdldElkKTsKICAgICAgaWYgKCFuIHx8ICFjKSBjb250aW51ZTsKICAgICAgY29uc3QgbSA9IHQubm9kZXNbcy5zb3VyY2VJZF0gfHwgdC5jb250YWluZXJzW3Muc291cmNlSWRdLCBkID0gdC5ub2Rlc1tzLnRhcmdldElkXSB8fCB0LmNvbnRhaW5lcnNbcy50YXJnZXRJZF0sIGcgPSBjLnggKyBjLndpZHRoIC8gMiAtIChuLnggKyBuLndpZHRoIC8gMiksIGwgPSBjLnkgKyBjLmhlaWdodCAvIDIgLSAobi55ICsgbi5oZWlnaHQgLyAyKSwgdyA9IE1hdGguYWJzKGcpID4gTWF0aC5hYnMobCkgKiAxLjI1LCBwID0gKG8gPSBtID09IG51bGwgPyB2b2lkIDAgOiBtLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogby5maW5kKChyKSA9PiByLmlkID09PSBzLnNvdXJjZVBvcnRJZCk7CiAgICAgIHAgJiYgKCFwLnNpZGUgfHwgcC5zaWRlID09PSAiYXV0byIpICYmICh3ID8gcC5zaWRlID0gZyA+PSAwID8gInJpZ2h0IiA6ICJsZWZ0IiA6IHAuc2lkZSA9IGwgPj0gMCA/ICJib3R0b20iIDogInRvcCIpOwogICAgICBjb25zdCB4ID0gKGYgPSBkID09IG51bGwgPyB2b2lkIDAgOiBkLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogZi5maW5kKChyKSA9PiByLmlkID09PSBzLnRhcmdldFBvcnRJZCk7CiAgICAgIHggJiYgKCF4LnNpZGUgfHwgeC5zaWRlID09PSAiYXV0byIpICYmICh3ID8geC5zaWRlID0gZyA+PSAwID8gImxlZnQiIDogInJpZ2h0IiA6IHguc2lkZSA9IGwgPj0gMCA/ICJ0b3AiIDogImJvdHRvbSIpOwogICAgfQogIH0KfQpjb25zdCB0dCA9IDIyLCBldCA9IDE4LCBvdCA9IDM4LCBWID0gMjEwLCBudCA9IDM2LCBsdCA9IDE4MCwgZHQgPSA1NCwgc3QgPSAyNjAsIGN0ID0gMTYwOwpjbGFzcyBRIHsKICBzdGF0aWMgZXhlY3V0ZSh0LCBhLCBpKSB7CiAgICB2YXIgeDsKICAgIGNvbnN0IGUgPSB7fSwgbyA9IHt9LCBmID0gKHIpID0+IHsKICAgICAgdmFyIEksIEEsIEwsIHYsIFQ7CiAgICAgIGNvbnN0IGggPSAhIXQuY29udGFpbmVyc1tyXSwgdSA9ICEhKChJID0gdC5jb250YWluZXJzW3JdKSAhPSBudWxsICYmIEkuY29sbGFwc2VkKTsKICAgICAgcmV0dXJuIGggJiYgdSA/IHsgd2lkdGg6IFYsIGhlaWdodDogbnQgfSA6IGggJiYgIXUgPyB7CiAgICAgICAgd2lkdGg6ICgoQSA9IGkuZ2V0KHIpKSA9PSBudWxsID8gdm9pZCAwIDogQS53aWR0aCkgfHwgc3QsCiAgICAgICAgaGVpZ2h0OiAoKEwgPSBpLmdldChyKSkgPT0gbnVsbCA/IHZvaWQgMCA6IEwuaGVpZ2h0KSB8fCBjdAogICAgICB9IDogewogICAgICAgIHdpZHRoOiAoKHYgPSBpLmdldChyKSkgPT0gbnVsbCA/IHZvaWQgMCA6IHYud2lkdGgpIHx8IGx0LAogICAgICAgIGhlaWdodDogKChUID0gaS5nZXQocikpID09IG51bGwgPyB2b2lkIDAgOiBULmhlaWdodCkgfHwgZHQKICAgICAgfTsKICAgIH0sIHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbciwgaF0gb2YgT2JqZWN0LmVudHJpZXModC5ub2RlcykpIHsKICAgICAgY29uc3QgdSA9IGgucGFyZW50SWQgPz8gbnVsbDsKICAgICAgcy5oYXModSkgfHwgcy5zZXQodSwgW10pLCBzLmdldCh1KS5wdXNoKHIpOwogICAgfQogICAgZm9yIChjb25zdCBbciwgaF0gb2YgT2JqZWN0LmVudHJpZXModC5jb250YWluZXJzKSkgewogICAgICBjb25zdCB1ID0gaC5wYXJlbnRJZCA/PyBudWxsOwogICAgICBzLmhhcyh1KSB8fCBzLnNldCh1LCBbXSksIHMuZ2V0KHUpLnB1c2gocik7CiAgICB9CiAgICBjb25zdCBuID0gUS5nZXRDb250YWluZXJEZXB0aHModCksIGMgPSBPYmplY3Qua2V5cyh0LmNvbnRhaW5lcnMpLnNvcnQoCiAgICAgIChyLCBoKSA9PiAobi5nZXQoaCkgfHwgMCkgLSAobi5nZXQocikgfHwgMCkKICAgICksIG0gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZyA9IChyKSA9PiBtLmhhcyhyKSA/IG0uZ2V0KHIpIDogZihyKTsKICAgIGZvciAoY29uc3QgciBvZiBjKSB7CiAgICAgIGlmICghISgoeCA9IHQuY29udGFpbmVyc1tyXSkgIT0gbnVsbCAmJiB4LmNvbGxhcHNlZCkpIHsKICAgICAgICBtLnNldChyLCB7CiAgICAgICAgICB3aWR0aDogViwKICAgICAgICAgIGhlaWdodDogbnQKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCB1ID0gcy5nZXQocikgfHwgW107CiAgICAgIGlmICh1Lmxlbmd0aCA9PT0gMCkgewogICAgICAgIG0uc2V0KHIsIHsKICAgICAgICAgIHdpZHRoOiBzdCwKICAgICAgICAgIGhlaWdodDogY3QKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCBJID0gYS5hcnJhbmdlKHIsIHUsIHQsIGcpOwogICAgICBmb3IgKGNvbnN0IHYgb2YgSS5ib3hlcykKICAgICAgICBkLnNldCh2LmlkLCB2KTsKICAgICAgY29uc3QgQSA9IE1hdGgubWF4KEkud2lkdGggKyB0dCAqIDIsIFYpLCBMID0gSS5oZWlnaHQgKyBvdCArIGV0ICogMjsKICAgICAgbS5zZXQociwgeyB3aWR0aDogQSwgaGVpZ2h0OiBMIH0pOwogICAgfQogICAgY29uc3QgbCA9IHMuZ2V0KG51bGwpIHx8IFtdOwogICAgbGV0IHcgPSBbXTsKICAgIGwubGVuZ3RoID4gMCAmJiAodyA9IGEuYXJyYW5nZShudWxsLCBsLCB0LCBnKS5ib3hlcy5tYXAoKGgpID0+ICh7CiAgICAgIC4uLmgsCiAgICAgIGxvY2FsWDogaC5sb2NhbFggKyA2MCwKICAgICAgbG9jYWxZOiBoLmxvY2FsWSArIDYwCiAgICB9KSkpOwogICAgY29uc3QgcCA9IChyLCBoLCB1LCBJLCBBKSA9PiB7CiAgICAgIHZhciBUOwogICAgICBjb25zdCBMID0gISF0LmNvbnRhaW5lcnNbcl0sIHYgPSB7IGlkOiByLCB4OiBoLCB5OiB1LCB3aWR0aDogSSwgaGVpZ2h0OiBBIH07CiAgICAgIGlmIChMKSB7CiAgICAgICAgaWYgKG9bcl0gPSB2LCAoVCA9IHQuY29udGFpbmVyc1tyXSkgIT0gbnVsbCAmJiBULmNvbGxhcHNlZCkgcmV0dXJuOwogICAgICAgIGNvbnN0IGsgPSBoICsgdHQsIE8gPSB1ICsgb3QgKyBldCwgTiA9IHMuZ2V0KHIpIHx8IFtdOwogICAgICAgIGZvciAoY29uc3QgWSBvZiBOKSB7CiAgICAgICAgICBjb25zdCBDID0gZC5nZXQoWSk7CiAgICAgICAgICBDICYmIHAoCiAgICAgICAgICAgIFksCiAgICAgICAgICAgIGsgKyBDLmxvY2FsWCwKICAgICAgICAgICAgTyArIEMubG9jYWxZLAogICAgICAgICAgICBDLndpZHRoLAogICAgICAgICAgICBDLmhlaWdodAogICAgICAgICAgKTsKICAgICAgICB9CiAgICAgIH0gZWxzZQogICAgICAgIGVbcl0gPSB2OwogICAgfTsKICAgIGZvciAoY29uc3QgciBvZiB3KQogICAgICBwKHIuaWQsIHIubG9jYWxYLCByLmxvY2FsWSwgci53aWR0aCwgci5oZWlnaHQpOwogICAgcmV0dXJuIGl0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXModCwgZSwgbyksIHsgbm9kZXM6IGUsIGNvbnRhaW5lcnM6IG8gfTsKICB9CiAgc3RhdGljIGdldENvbnRhaW5lckRlcHRocyh0KSB7CiAgICBjb25zdCBhID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgaSA9IChlKSA9PiB7CiAgICAgIHZhciBzOwogICAgICBpZiAoYS5oYXMoZSkpIHJldHVybiBhLmdldChlKTsKICAgICAgY29uc3QgbyA9IChzID0gdC5jb250YWluZXJzW2VdKSA9PSBudWxsID8gdm9pZCAwIDogcy5wYXJlbnRJZDsKICAgICAgaWYgKCFvIHx8ICF0LmNvbnRhaW5lcnNbb10pCiAgICAgICAgcmV0dXJuIGEuc2V0KGUsIDApLCAwOwogICAgICBjb25zdCBmID0gMSArIGkobyk7CiAgICAgIHJldHVybiBhLnNldChlLCBmKSwgZjsKICAgIH07CiAgICBmb3IgKGNvbnN0IGUgb2YgT2JqZWN0LmtleXModC5jb250YWluZXJzKSkKICAgICAgaShlKTsKICAgIHJldHVybiBhOwogIH0KfQpjbGFzcyBaIHsKICBzdGF0aWMgZGVjb3VwbGUodCwgYSkgewogICAgY29uc3QgaSA9IE9iamVjdC52YWx1ZXModC5lZGdlcykuZmlsdGVyKAogICAgICAoZSkgPT4gYS5oYXMoZS5zb3VyY2VJZCkgJiYgYS5oYXMoZS50YXJnZXRJZCkKICAgICk7CiAgICByZXR1cm4gWi5kZWNvdXBsZVN1YmdyYXBoKEFycmF5LmZyb20oYSksIGkpOwogIH0KICBzdGF0aWMgZGVjb3VwbGVTdWJncmFwaCh0LCBhKSB7CiAgICBjb25zdCBpID0gbmV3IFNldCh0KSwgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IGMgb2YgdCkKICAgICAgZS5zZXQoYywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICBmb3IgKGNvbnN0IGMgb2YgYSkKICAgICAgYy5zb3VyY2VJZCAhPT0gYy50YXJnZXRJZCAmJiBpLmhhcyhjLnNvdXJjZUlkKSAmJiBpLmhhcyhjLnRhcmdldElkKSAmJiBlLmdldChjLnNvdXJjZUlkKS5hZGQoYy50YXJnZXRJZCk7CiAgICBjb25zdCBvID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBuID0gKGMpID0+IHsKICAgICAgby5hZGQoYyksIGYuYWRkKGMpOwogICAgICBjb25zdCBtID0gQXJyYXkuZnJvbShlLmdldChjKSB8fCBbXSk7CiAgICAgIGZvciAoY29uc3QgZCBvZiBtKQogICAgICAgIG8uaGFzKGQpID8gZi5oYXMoZCkgJiYgKGUuZ2V0KGMpLmRlbGV0ZShkKSwgZS5nZXQoZCkuYWRkKGMpLCBzLmFkZChgJHtjfS0+JHtkfWApKSA6IG4oZCk7CiAgICAgIGYuZGVsZXRlKGMpOwogICAgfTsKICAgIGZvciAoY29uc3QgYyBvZiB0KQogICAgICBvLmhhcyhjKSB8fCBuKGMpOwogICAgcmV0dXJuIHsKICAgICAgYWRqTGlzdDogZSwKICAgICAgcmV2ZXJzZWRFZGdlczogcywKICAgICAgYWxsRW50aXR5SWRzOiBbLi4udF0KICAgIH07CiAgfQp9CmNsYXNzIGh0IHsKICBzdGF0aWMgYXNzaWduTGF5ZXJzKHQsIGEsIGkgPSAiYXNhcCIpIHsKICAgIHZhciBmOwogICAgY29uc3QgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAoaSA9PT0gImFsYXAiKSB7CiAgICAgIGNvbnN0IHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBnIG9mIHQpCiAgICAgICAgcy5zZXQoZywgMCksIG4uc2V0KGcsIFtdKTsKICAgICAgZm9yIChjb25zdCBbZywgbF0gb2YgYS5lbnRyaWVzKCkpIHsKICAgICAgICBzLnNldChnLCBsLnNpemUpOwogICAgICAgIGZvciAoY29uc3QgdyBvZiBsKQogICAgICAgICAgKGYgPSBuLmdldCh3KSkgPT0gbnVsbCB8fCBmLnB1c2goZyk7CiAgICAgIH0KICAgICAgY29uc3QgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIG0gPSB0LmZpbHRlcigoZykgPT4gKHMuZ2V0KGcpIHx8IDApID09PSAwKTsKICAgICAgZm9yIChjb25zdCBnIG9mIG0pIGMuc2V0KGcsIDApOwogICAgICBmb3IgKDsgbS5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCBnID0gbS5zaGlmdCgpLCBsID0gYy5nZXQoZykgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IHcgb2Ygbi5nZXQoZykgfHwgW10pIHsKICAgICAgICAgIGMuc2V0KHcsIE1hdGgubWF4KGMuZ2V0KHcpIHx8IDAsIGwgKyAxKSk7CiAgICAgICAgICBjb25zdCBwID0gKHMuZ2V0KHcpIHx8IDEpIC0gMTsKICAgICAgICAgIHMuc2V0KHcsIHApLCBwID09PSAwICYmIG0ucHVzaCh3KTsKICAgICAgICB9CiAgICAgIH0KICAgICAgbGV0IGQgPSAwOwogICAgICBmb3IgKGNvbnN0IGcgb2YgYy52YWx1ZXMoKSkgZCA9IE1hdGgubWF4KGQsIGcpOwogICAgICBmb3IgKGNvbnN0IGcgb2YgdCkgewogICAgICAgIGNvbnN0IGwgPSBjLmdldChnKSA/PyBkOwogICAgICAgIGUuc2V0KGcsIGQgLSBsKTsKICAgICAgfQogICAgfSBlbHNlIHsKICAgICAgY29uc3QgcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgYyBvZiB0KSBzLnNldChjLCAwKTsKICAgICAgZm9yIChjb25zdCBjIG9mIGEudmFsdWVzKCkpCiAgICAgICAgZm9yIChjb25zdCBtIG9mIGMpCiAgICAgICAgICBzLnNldChtLCAocy5nZXQobSkgfHwgMCkgKyAxKTsKICAgICAgY29uc3QgbiA9IFtdOwogICAgICBmb3IgKGNvbnN0IGMgb2YgdCkKICAgICAgICAocy5nZXQoYykgfHwgMCkgPT09IDAgJiYgKGUuc2V0KGMsIDApLCBuLnB1c2goYykpOwogICAgICBmb3IgKDsgbi5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCBjID0gbi5zaGlmdCgpLCBtID0gZS5nZXQoYykgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IGQgb2YgYS5nZXQoYykgfHwgW10pIHsKICAgICAgICAgIGUuc2V0KGQsIE1hdGgubWF4KGUuZ2V0KGQpID8/IDAsIG0gKyAxKSk7CiAgICAgICAgICBjb25zdCBnID0gKHMuZ2V0KGQpIHx8IDEpIC0gMTsKICAgICAgICAgIHMuc2V0KGQsIGcpLCBnID09PSAwICYmIG4ucHVzaChkKTsKICAgICAgICB9CiAgICAgIH0KICAgICAgZm9yIChjb25zdCBjIG9mIHQpCiAgICAgICAgZS5oYXMoYykgfHwgZS5zZXQoYywgMCk7CiAgICB9CiAgICBjb25zdCBvID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgW3MsIG5dIG9mIGUuZW50cmllcygpKQogICAgICBvLmhhcyhuKSB8fCBvLnNldChuLCBbXSksIG8uZ2V0KG4pLnB1c2gocyk7CiAgICByZXR1cm4gbzsKICB9Cn0KY2xhc3MgRCB7CiAgc3RhdGljIG1pbmltaXplQ3Jvc3NpbmdzKHQsIGEsIGkgPSA2LCBlKSB7CiAgICBjb25zdCBvID0gQXJyYXkuZnJvbSh0LmtleXMoKSkuc29ydCgobCwgdykgPT4gbCAtIHcpOwogICAgaWYgKG8ubGVuZ3RoIDw9IDEpIHJldHVybiB0OwogICAgY29uc3QgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IFtsLCB3XSBvZiBhLmVudHJpZXMoKSkKICAgICAgZm9yIChjb25zdCBwIG9mIHcpCiAgICAgICAgZi5oYXMocCkgfHwgZi5zZXQocCwgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSksIGYuZ2V0KHApLmFkZChsKTsKICAgIGNvbnN0IHMgPSAobCkgPT4gewogICAgICBjb25zdCB3ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBbcCwgeF0gb2YgbC5lbnRyaWVzKCkpIHcuc2V0KHAsIFsuLi54XSk7CiAgICAgIHJldHVybiB3OwogICAgfSwgbiA9IChsLCB3KSA9PiB7CiAgICAgIGZvciAobGV0IHAgPSAwOyBwIDwgdzsgcCsrKSB7CiAgICAgICAgZm9yIChsZXQgeCA9IDE7IHggPCBvLmxlbmd0aDsgeCsrKSB7CiAgICAgICAgICBjb25zdCByID0gbC5nZXQob1t4IC0gMV0pLCBoID0gbC5nZXQob1t4XSksIHUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICAgICAgci5mb3JFYWNoKChJLCBBKSA9PiB1LnNldChJLCBBKSksIEQuc29ydExheWVyTm9kZXMoaCwgZiwgdSwgZSksIEQudHJhbnNwb3NlTGF5ZXIoaCwgdSwgZiwgITAsIGUpOwogICAgICAgIH0KICAgICAgICBmb3IgKGxldCB4ID0gby5sZW5ndGggLSAyOyB4ID49IDA7IHgtLSkgewogICAgICAgICAgY29uc3QgciA9IGwuZ2V0KG9beCArIDFdKSwgaCA9IGwuZ2V0KG9beF0pLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgICAgIHIuZm9yRWFjaCgoSSwgQSkgPT4gdS5zZXQoSSwgQSkpLCBELnNvcnRMYXllck5vZGVzKGgsIGEsIHUsIGUpLCBELnRyYW5zcG9zZUxheWVyKGgsIHUsIGEsICExLCBlKTsKICAgICAgICB9CiAgICAgIH0KICAgIH07CiAgICBsZXQgYyA9IHModCksIG0gPSBELmNvdW50VG90YWxDcm9zc2luZ3MoYywgbywgYSk7CiAgICBpZiAobSA9PT0gMCkgcmV0dXJuIGM7CiAgICBjb25zdCBkID0gcyhjKTsKICAgIG4oZCwgaSk7CiAgICBjb25zdCBnID0gRC5jb3VudFRvdGFsQ3Jvc3NpbmdzKGQsIG8sIGEpOwogICAgaWYgKGcgPCBtICYmIChjID0gcyhkKSwgbSA9IGcpLCBtID09PSAwKSByZXR1cm4gYzsKICAgIGZvciAobGV0IGwgPSAwOyBsIDwgby5sZW5ndGggJiYgbSA+IDA7IGwrKykgewogICAgICBjb25zdCB3ID0gb1tsXSwgcCA9IGMuZ2V0KHcpOwogICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHAubGVuZ3RoIC0gMSAmJiBtID4gMDsgeCsrKSB7CiAgICAgICAgaWYgKCFELmNhblN3YXAocFt4XSwgcFt4ICsgMV0sIGUpKSBjb250aW51ZTsKICAgICAgICBjb25zdCByID0gcyhjKSwgaCA9IHIuZ2V0KHcpOwogICAgICAgIFtoW3hdLCBoW3ggKyAxXV0gPSBbaFt4ICsgMV0sIGhbeF1dOwogICAgICAgIGNvbnN0IHUgPSBELmNvdW50TG9jYWxDcm9zc2luZ3MoYywgbywgbCwgYSwgZik7CiAgICAgICAgaWYgKEQuY291bnRMb2NhbENyb3NzaW5ncyhyLCBvLCBsLCBhLCBmKSA+IHUpIGNvbnRpbnVlOwogICAgICAgIG4ociwgNCk7CiAgICAgICAgY29uc3QgQSA9IEQuY291bnRUb3RhbENyb3NzaW5ncyhyLCBvLCBhKTsKICAgICAgICBpZiAoQSA8IG0pIHsKICAgICAgICAgIGMgPSBzKHIpLCBtID0gQSwgbCA9IC0xOwogICAgICAgICAgYnJlYWs7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICByZXR1cm4gYzsKICB9CiAgc3RhdGljIGNhblN3YXAodCwgYSwgaSkgewogICAgdmFyIGYsIHMsIG4sIGM7CiAgICBpZiAoIWkgfHwgT2JqZWN0LmtleXMoaS5jb250YWluZXJzKS5sZW5ndGggPT09IDApIHJldHVybiAhMDsKICAgIGNvbnN0IGUgPSAoKGYgPSBpLm5vZGVzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogZi5wYXJlbnRJZCkgPz8gKChzID0gaS5jb250YWluZXJzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogcy5wYXJlbnRJZCkgPz8gbnVsbCwgbyA9ICgobiA9IGkubm9kZXNbYV0pID09IG51bGwgPyB2b2lkIDAgOiBuLnBhcmVudElkKSA/PyAoKGMgPSBpLmNvbnRhaW5lcnNbYV0pID09IG51bGwgPyB2b2lkIDAgOiBjLnBhcmVudElkKSA/PyBudWxsOwogICAgcmV0dXJuIGUgPT09IG87CiAgfQogIHN0YXRpYyB0cmFuc3Bvc2VMYXllcih0LCBhLCBpLCBlLCBvKSB7CiAgICBsZXQgZiA9ICEwOwogICAgZm9yICg7IGY7ICkgewogICAgICBmID0gITE7CiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgdC5sZW5ndGggLSAxOyBzKyspIHsKICAgICAgICBjb25zdCBuID0gdFtzXSwgYyA9IHRbcyArIDFdOwogICAgICAgIGlmICghRC5jYW5Td2FwKG4sIGMsIG8pKSBjb250aW51ZTsKICAgICAgICBjb25zdCBtID0gRC5wYWlyQ3Jvc3NpbmdzKG4sIGMsIGksIGEpOwogICAgICAgIEQucGFpckNyb3NzaW5ncyhjLCBuLCBpLCBhKSA8IG0gJiYgKHRbc10gPSBjLCB0W3MgKyAxXSA9IG4sIGYgPSAhMCk7CiAgICAgIH0KICAgIH0KICB9CiAgc3RhdGljIHBhaXJDcm9zc2luZ3ModCwgYSwgaSwgZSkgewogICAgY29uc3QgbyA9IFtdOwogICAgZm9yIChjb25zdCBuIG9mIGkuZ2V0KHQpIHx8IFtdKSB7CiAgICAgIGNvbnN0IGMgPSBlLmdldChuKTsKICAgICAgYyAhPT0gdm9pZCAwICYmIG8ucHVzaChjKTsKICAgIH0KICAgIGNvbnN0IGYgPSBbXTsKICAgIGZvciAoY29uc3QgbiBvZiBpLmdldChhKSB8fCBbXSkgewogICAgICBjb25zdCBjID0gZS5nZXQobik7CiAgICAgIGMgIT09IHZvaWQgMCAmJiBmLnB1c2goYyk7CiAgICB9CiAgICBsZXQgcyA9IDA7CiAgICBmb3IgKGNvbnN0IG4gb2YgbykKICAgICAgZm9yIChjb25zdCBjIG9mIGYpCiAgICAgICAgbiA+IGMgJiYgcysrOwogICAgcmV0dXJuIHM7CiAgfQogIHN0YXRpYyBjb3VudExvY2FsQ3Jvc3NpbmdzKHQsIGEsIGksIGUsIG8pIHsKICAgIGxldCBmID0gMDsKICAgIHJldHVybiBpID4gMCAmJiAoZiArPSBELmNvdW50QmlsYXllckNyb3NzaW5ncygKICAgICAgdC5nZXQoYVtpIC0gMV0pLAogICAgICB0LmdldChhW2ldKSwKICAgICAgZQogICAgKSksIGkgPCBhLmxlbmd0aCAtIDEgJiYgKGYgKz0gRC5jb3VudEJpbGF5ZXJDcm9zc2luZ3MoCiAgICAgIHQuZ2V0KGFbaV0pLAogICAgICB0LmdldChhW2kgKyAxXSksCiAgICAgIGUKICAgICkpLCBmOwogIH0KICBzdGF0aWMgY291bnRUb3RhbENyb3NzaW5ncyh0LCBhLCBpKSB7CiAgICBsZXQgZSA9IDA7CiAgICBmb3IgKGxldCBvID0gMDsgbyA8IGEubGVuZ3RoIC0gMTsgbysrKQogICAgICBlICs9IEQuY291bnRCaWxheWVyQ3Jvc3NpbmdzKAogICAgICAgIHQuZ2V0KGFbb10pLAogICAgICAgIHQuZ2V0KGFbbyArIDFdKSwKICAgICAgICBpCiAgICAgICk7CiAgICByZXR1cm4gZTsKICB9CiAgc3RhdGljIGNvdW50QmlsYXllckNyb3NzaW5ncyh0LCBhLCBpKSB7CiAgICBjb25zdCBlID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGEuZm9yRWFjaCgocywgbikgPT4gZS5zZXQocywgbikpOwogICAgY29uc3QgbyA9IFtdOwogICAgdC5mb3JFYWNoKChzLCBuKSA9PiB7CiAgICAgIGZvciAoY29uc3QgYyBvZiBpLmdldChzKSB8fCBbXSkgewogICAgICAgIGNvbnN0IG0gPSBlLmdldChjKTsKICAgICAgICBtICE9PSB2b2lkIDAgJiYgby5wdXNoKFtuLCBtXSk7CiAgICAgIH0KICAgIH0pLCBvLnNvcnQoKHMsIG4pID0+IHNbMF0gIT09IG5bMF0gPyBzWzBdIC0gblswXSA6IHNbMV0gLSBuWzFdKTsKICAgIGxldCBmID0gMDsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgby5sZW5ndGg7IHMrKykKICAgICAgZm9yIChsZXQgbiA9IHMgKyAxOyBuIDwgby5sZW5ndGg7IG4rKykKICAgICAgICBvW25dWzFdIDwgb1tzXVsxXSAmJiBmKys7CiAgICByZXR1cm4gZjsKICB9CiAgc3RhdGljIHNvcnRMYXllck5vZGVzKHQsIGEsIGksIGUpIHsKICAgIHZhciBtLCBkLCBnOwogICAgY29uc3QgbyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAodC5mb3JFYWNoKChsLCB3KSA9PiBvLnNldChsLCB3KSksICFlIHx8IE9iamVjdC5rZXlzKGUuY29udGFpbmVycykubGVuZ3RoID09PSAwKSB7CiAgICAgIGNvbnN0IGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IHcgb2YgdCkKICAgICAgICBsLnNldCh3LCBELmdldEJhcnljZW50ZXIodywgYSwgaSwgby5nZXQodykpKTsKICAgICAgdC5zb3J0KCh3LCBwKSA9PiBsLmdldCh3KSAtIGwuZ2V0KHApIHx8IG8uZ2V0KHcpIC0gby5nZXQocCkpOwogICAgICByZXR1cm47CiAgICB9CiAgICBjb25zdCBmID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbCBvZiB0KQogICAgICBmLnNldCgKICAgICAgICBsLAogICAgICAgIEQuZ2V0QmFyeWNlbnRlcihsLCBhLCBpLCBvLmdldChsKSkKICAgICAgKTsKICAgIGNvbnN0IHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbCBvZiB0KSB7CiAgICAgIGNvbnN0IHcgPSBmLmdldChsKSA/PyAwOwogICAgICBsZXQgcCA9ICgobSA9IGUubm9kZXNbbF0pID09IG51bGwgPyB2b2lkIDAgOiBtLnBhcmVudElkKSA/PyAoKGQgPSBlLmNvbnRhaW5lcnNbbF0pID09IG51bGwgPyB2b2lkIDAgOiBkLnBhcmVudElkKTsKICAgICAgZm9yICg7IHA7ICkKICAgICAgICBzLnNldChwLCAocy5nZXQocCkgfHwgMCkgKyB3KSwgbi5zZXQocCwgKG4uZ2V0KHApIHx8IDApICsgMSksIHAgPSAoZyA9IGUuY29udGFpbmVyc1twXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGcucGFyZW50SWQ7CiAgICB9CiAgICBjb25zdCBjID0gKGwpID0+IHsKICAgICAgaWYgKGUuY29udGFpbmVyc1tsXSkgewogICAgICAgIGNvbnN0IHcgPSBuLmdldChsKSB8fCAwOwogICAgICAgIHJldHVybiB3ID09PSAwID8gMCA6IChzLmdldChsKSB8fCAwKSAvIHc7CiAgICAgIH0KICAgICAgcmV0dXJuIGYuZ2V0KGwpID8/IDA7CiAgICB9OwogICAgdC5zb3J0KChsLCB3KSA9PiB7CiAgICAgIGNvbnN0IHAgPSBELmdldEFuY2VzdG9yUGF0aChsLCBlKSwgeCA9IEQuZ2V0QW5jZXN0b3JQYXRoKHcsIGUpOwogICAgICBsZXQgciA9IDA7CiAgICAgIGZvciAoOyByIDwgcC5sZW5ndGggJiYgciA8IHgubGVuZ3RoICYmIHBbcl0gPT09IHhbcl07ICkKICAgICAgICByKys7CiAgICAgIGNvbnN0IGggPSBwW3JdID8/IGwsIHUgPSB4W3JdID8/IHcsIEkgPSBjKGgpIC0gYyh1KTsKICAgICAgcmV0dXJuIE1hdGguYWJzKEkpID4gMWUtNSA/IEkgOiBvLmdldChsKSAtIG8uZ2V0KHcpIHx8IGgubG9jYWxlQ29tcGFyZSh1KTsKICAgIH0pOwogIH0KICBzdGF0aWMgZ2V0QW5jZXN0b3JQYXRoKHQsIGEpIHsKICAgIHZhciBvLCBmLCBzOwogICAgY29uc3QgaSA9IFt0XTsKICAgIGxldCBlID0gKChvID0gYS5ub2Rlc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IGEuY29udGFpbmVyc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpOwogICAgZm9yICg7IGU7ICkKICAgICAgaS51bnNoaWZ0KGUpLCBlID0gKHMgPSBhLmNvbnRhaW5lcnNbZV0pID09IG51bGwgPyB2b2lkIDAgOiBzLnBhcmVudElkOwogICAgcmV0dXJuIGk7CiAgfQogIHN0YXRpYyBnZXRCYXJ5Y2VudGVyKHQsIGEsIGksIGUpIHsKICAgIGNvbnN0IG8gPSBhLmdldCh0KTsKICAgIGlmICghbyB8fCBvLnNpemUgPT09IDApIHJldHVybiBlOwogICAgbGV0IGYgPSAwLCBzID0gMDsKICAgIGZvciAoY29uc3QgbiBvZiBvKQogICAgICBpLmhhcyhuKSAmJiAoZiArPSBpLmdldChuKSwgcysrKTsKICAgIHJldHVybiBzID09PSAwID8gZSA6IGYgLyBzOwogIH0KfQpjb25zdCBndCA9IDcwLCBKID0gMjg7CmNsYXNzIHV0IHsKICBjb25zdHJ1Y3Rvcih0ID0ge30pIHsKICAgIHRoaXMub3B0aW9ucyA9IHQ7CiAgfQogIGFycmFuZ2UodCwgYSwgaSwgZSkgewogICAgaWYgKGEubGVuZ3RoID09PSAwKQogICAgICByZXR1cm4geyB3aWR0aDogMCwgaGVpZ2h0OiAwLCBib3hlczogW10gfTsKICAgIGNvbnN0IG8gPSB0aGlzLm9wdGlvbnMuZGlyZWN0aW9uID8/ICJUQiIsIGYgPSBvID09PSAiVEIiIHx8IG8gPT09ICJCVCIsIHMgPSBvID09PSAiQlQiIHx8IG8gPT09ICJSTCIsIG4gPSBuZXcgU2V0KGEpLCBjID0gW10sIG0gPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpOwogICAgZm9yIChjb25zdCBTIG9mIE9iamVjdC52YWx1ZXMoaS5lZGdlcykpIHsKICAgICAgY29uc3QgUCA9IHRoaXMucmVzb2x2ZVRvRGlyZWN0Q2hpbGQoUy5zb3VyY2VJZCwgbiwgaSksIFIgPSB0aGlzLnJlc29sdmVUb0RpcmVjdENoaWxkKFMudGFyZ2V0SWQsIG4sIGkpOwogICAgICBpZiAoUCAmJiBSICYmIFAgIT09IFIpIHsKICAgICAgICBjb25zdCBFID0gYCR7UH0tPiR7Un1gOwogICAgICAgIG0uaGFzKEUpIHx8IChtLmFkZChFKSwgYy5wdXNoKHsgc291cmNlSWQ6IFAsIHRhcmdldElkOiBSIH0pKTsKICAgICAgfQogICAgfQogICAgY29uc3QgeyBhZGpMaXN0OiBkIH0gPSBaLmRlY291cGxlU3ViZ3JhcGgoYSwgYyksIGcgPSBodC5hc3NpZ25MYXllcnMoYSwgZCwgcyA/ICJhbGFwIiA6ICJhc2FwIiksIGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbUywgUF0gb2YgZy5lbnRyaWVzKCkpCiAgICAgIGZvciAoY29uc3QgUiBvZiBQKSBsLnNldChSLCBTKTsKICAgIGNvbnN0IHcgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBwID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHIgPSAoUykgPT4gewogICAgICBwLmhhcyhTKSB8fCBwLnNldChTLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKSwgeC5oYXMoUykgfHwgeC5zZXQoUywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICB9OwogICAgZm9yIChjb25zdCBTIG9mIGEpIHIoUyk7CiAgICBsZXQgaCA9IDA7CiAgICBmb3IgKGNvbnN0IFtTLCBQXSBvZiBkLmVudHJpZXMoKSkgewogICAgICBjb25zdCBSID0gbC5nZXQoUyk7CiAgICAgIGZvciAoY29uc3QgRSBvZiBQKSB7CiAgICAgICAgY29uc3QgVyA9IGwuZ2V0KEUpOwogICAgICAgIGlmIChXIC0gUiA8PSAxKQogICAgICAgICAgcC5nZXQoUykuYWRkKEUpLCB4LmdldChFKS5hZGQoUyk7CiAgICAgICAgZWxzZSB7CiAgICAgICAgICBsZXQgeSA9IFM7CiAgICAgICAgICBjb25zdCBNID0gaCsrOwogICAgICAgICAgZm9yIChsZXQgYiA9IFIgKyAxOyBiIDwgVzsgYisrKSB7CiAgICAgICAgICAgIGNvbnN0IEIgPSBgX19kdW1teV8ke019XyR7Yn1gOwogICAgICAgICAgICB3LmFkZChCKSwgcihCKSwgZy5oYXMoYikgfHwgZy5zZXQoYiwgW10pLCBnLmdldChiKS5wdXNoKEIpLCBsLnNldChCLCBiKSwgcC5nZXQoeSkuYWRkKEIpLCB4LmdldChCKS5hZGQoeSksIHkgPSBCOwogICAgICAgICAgfQogICAgICAgICAgcC5nZXQoeSkuYWRkKEUpLCB4LmdldChFKS5hZGQoeSk7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICBjb25zdCB1ID0gRC5taW5pbWl6ZUNyb3NzaW5ncyhnLCBwLCA2KSwgSSA9IEFycmF5LmZyb20odS5rZXlzKCkpLnNvcnQoKFMsIFApID0+IFMgLSBQKSwgQSA9IEkubWFwKChTKSA9PiB1LmdldChTKSksIEwgPSBNYXRoLm1heCgwLCAodGhpcy5vcHRpb25zLmNoYW5uZWxTcGFjaW5nID8/IEopIC0gSiksIHYgPSAoUykgPT4gewogICAgICBpZiAody5oYXMoUykpIHJldHVybiBMOwogICAgICBjb25zdCBQID0gZShTKTsKICAgICAgcmV0dXJuIGYgPyBQLndpZHRoIDogUC5oZWlnaHQ7CiAgICB9LCBUID0gaXQuYXNzaWduQnJhbmRlc0tvcGYoewogICAgICBsYXllcnM6IEEsCiAgICAgIGFkakxpc3Q6IHAsCiAgICAgIGluQWRqTGlzdDogeCwKICAgICAgZHVtbXlJZHM6IHcsCiAgICAgIGdldEJyZWFkdGg6IHYsCiAgICAgIHNlY29uZGFyeUdhcDogSgogICAgfSk7CiAgICBsZXQgayA9IDEgLyAwOwogICAgZm9yIChjb25zdCBTIG9mIGEpIHsKICAgICAgY29uc3QgUCA9IFQuZ2V0KFMpOwogICAgICBQICE9PSB2b2lkIDAgJiYgKGsgPSBNYXRoLm1pbihrLCBQKSk7CiAgICB9CiAgICBjb25zdCBPID0gTnVtYmVyLmlzRmluaXRlKGspICYmIGsgIT09IDAgPyAtayA6IDAsIE4gPSBzID8gWy4uLkldLnJldmVyc2UoKSA6IEksIFkgPSBbXTsKICAgIGxldCBDID0gMDsKICAgIGZvciAoY29uc3QgUyBvZiBOKSB7CiAgICAgIGNvbnN0IFAgPSAodS5nZXQoUykgfHwgW10pLmZpbHRlcigoRSkgPT4gIXcuaGFzKEUpKTsKICAgICAgaWYgKFAubGVuZ3RoID09PSAwKSBjb250aW51ZTsKICAgICAgbGV0IFIgPSAwOwogICAgICBmb3IgKGNvbnN0IEUgb2YgUCkgewogICAgICAgIGNvbnN0IFcgPSBlKEUpLCB5ID0gZiA/IFcuaGVpZ2h0IDogVy53aWR0aCwgTSA9IChULmdldChFKSA/PyAwKSArIE87CiAgICAgICAgWS5wdXNoKHsKICAgICAgICAgIGlkOiBFLAogICAgICAgICAgbG9jYWxYOiBmID8gTSA6IEMsCiAgICAgICAgICBsb2NhbFk6IGYgPyBDIDogTSwKICAgICAgICAgIHdpZHRoOiBXLndpZHRoLAogICAgICAgICAgaGVpZ2h0OiBXLmhlaWdodAogICAgICAgIH0pLCBSID0gTWF0aC5tYXgoUiwgeSk7CiAgICAgIH0KICAgICAgQyArPSBSICsgZ3Q7CiAgICB9CiAgICBjb25zdCBIID0gTWF0aC5tYXgoLi4uWS5tYXAoKFMpID0+IFMubG9jYWxYICsgUy53aWR0aCksIDApLCBxID0gTWF0aC5tYXgoLi4uWS5tYXAoKFMpID0+IFMubG9jYWxZICsgUy5oZWlnaHQpLCAwKTsKICAgIHJldHVybiB7IHdpZHRoOiBILCBoZWlnaHQ6IHEsIGJveGVzOiBZIH07CiAgfQogIHJlc29sdmVUb0RpcmVjdENoaWxkKHQsIGEsIGkpIHsKICAgIHZhciBvLCBmOwogICAgbGV0IGUgPSB0OwogICAgZm9yICg7IGU7ICkgewogICAgICBpZiAoYS5oYXMoZSkpIHJldHVybiBlOwogICAgICBlID0gKChvID0gaS5ub2Rlc1tlXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IGkuY29udGFpbmVyc1tlXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpID8/IG51bGw7CiAgICB9CiAgICByZXR1cm4gbnVsbDsKICB9Cn0KY29uc3QgJCA9IDMyLCBydCA9IDI0OwpjbGFzcyB3dCB7CiAgY29uc3RydWN0b3IodCA9IDEuNTUpIHsKICAgIHRoaXMudGFyZ2V0QXNwZWN0ID0gdDsKICB9CiAgYXJyYW5nZSh0LCBhLCBpLCBlKSB7CiAgICBpZiAoYS5sZW5ndGggPT09IDApCiAgICAgIHJldHVybiB7IHdpZHRoOiAwLCBoZWlnaHQ6IDAsIGJveGVzOiBbXSB9OwogICAgY29uc3QgbyA9IGEubWFwKChzKSA9PiB7CiAgICAgIGNvbnN0IG4gPSBlKHMpOwogICAgICByZXR1cm4geyBpZDogcywgd2lkdGg6IG4ud2lkdGgsIGhlaWdodDogbi5oZWlnaHQgfTsKICAgIH0pLCBmID0gdGhpcy5maW5kQmVzdFRpZ2h0UGFja2luZyhvLCB0aGlzLnRhcmdldEFzcGVjdCk7CiAgICByZXR1cm4geyB3aWR0aDogZi53aWR0aCwgaGVpZ2h0OiBmLmhlaWdodCwgYm94ZXM6IGYuYm94ZXMgfTsKICB9CiAgZmluZEJlc3RUaWdodFBhY2tpbmcodCwgYSkgewogICAgaWYgKHQubGVuZ3RoID09PSAxKQogICAgICByZXR1cm4gewogICAgICAgIHdpZHRoOiB0WzBdLndpZHRoLAogICAgICAgIGhlaWdodDogdFswXS5oZWlnaHQsCiAgICAgICAgYm94ZXM6IFt7IGlkOiB0WzBdLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogMCwgd2lkdGg6IHRbMF0ud2lkdGgsIGhlaWdodDogdFswXS5oZWlnaHQgfV0sCiAgICAgICAgc2NvcmU6IDAKICAgICAgfTsKICAgIGNvbnN0IGkgPSB0LnJlZHVjZSgoZCwgZykgPT4gZCArIGcud2lkdGggKiBnLmhlaWdodCwgMCksIGUgPSBNYXRoLm1heCguLi50Lm1hcCgoZCkgPT4gZC53aWR0aCkpLCBvID0gWy4uLnRdLnNvcnQoKGQsIGcpID0+IGcud2lkdGggLSBkLndpZHRoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHMgPSB0LnJlZHVjZSgoZCwgZykgPT4gZCArIGcud2lkdGgsIDApICsgKHQubGVuZ3RoIC0gMSkgKiAkOwogICAgZi5hZGQocyksIGYuYWRkKGUpOwogICAgY29uc3QgbiA9IE1hdGgubWF4KGUsIE1hdGguc3FydChpICogYSkpOwogICAgZi5hZGQobiksIGYuYWRkKG4gKiAwLjg1KSwgZi5hZGQobiAqIDEuMTUpOwogICAgY29uc3QgYyA9IE1hdGgubWluKHQubGVuZ3RoLCA2KTsKICAgIGZvciAobGV0IGQgPSAyOyBkIDw9IGM7IGQrKykgewogICAgICBsZXQgZyA9IDA7CiAgICAgIGZvciAobGV0IGwgPSAwOyBsIDwgZCAmJiBsIDwgby5sZW5ndGg7IGwrKykKICAgICAgICBnICs9IG9bbF0ud2lkdGg7CiAgICAgIGcgKz0gKGQgLSAxKSAqICQsIGcgPj0gZSAmJiBmLmFkZChnKTsKICAgIH0KICAgIGxldCBtID0gbnVsbDsKICAgIGZvciAoY29uc3QgZCBvZiBmKSB7CiAgICAgIGNvbnN0IGcgPSB0aGlzLnNpbXVsYXRlU2t5bGluZVBhY2tpbmcodCwgZCksIGwgPSBnLndpZHRoICogZy5oZWlnaHQsIHcgPSBNYXRoLm1heCgwLCBsIC0gaSksIHAgPSBnLndpZHRoIC8gTWF0aC5tYXgoMSwgZy5oZWlnaHQpLCB4ID0gTWF0aC5hYnMoTWF0aC5sb2cocCAvIGEpKSwgciA9IHcgLyBpICogMiArIHggKiAwLjI1OwogICAgICBnLnNjb3JlID0gciwgKCFtIHx8IHIgPCBtLnNjb3JlKSAmJiAobSA9IGcpOwogICAgfQogICAgcmV0dXJuIG07CiAgfQogIHNpbXVsYXRlU2t5bGluZVBhY2tpbmcodCwgYSkgewogICAgY29uc3QgaSA9IFsuLi50XS5zb3J0KChuLCBjKSA9PiBjLmhlaWdodCAtIG4uaGVpZ2h0KSwgZSA9IFt7IHg6IDAsIHdpZHRoOiBhLCB5OiAwIH1dLCBvID0gW107CiAgICBmb3IgKGNvbnN0IG4gb2YgaSkgewogICAgICBsZXQgYyA9IDEgLyAwLCBtID0gLTE7CiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgZS5sZW5ndGg7IHIrKykgewogICAgICAgIGlmIChlW3JdLnggKyBuLndpZHRoID4gYSkgY29udGludWU7CiAgICAgICAgbGV0IHUgPSAwLCBJID0gMDsKICAgICAgICBmb3IgKGxldCBBID0gcjsgQSA8IGUubGVuZ3RoICYmIEkgPCBuLndpZHRoOyBBKyspCiAgICAgICAgICB1ID0gTWF0aC5tYXgodSwgZVtBXS55KSwgSSArPSBlW0FdLndpZHRoOwogICAgICAgIHUgPCBjICYmIChjID0gdSwgbSA9IHIpOwogICAgICB9CiAgICAgIGlmIChtID09PSAtMSkgewogICAgICAgIGNvbnN0IHIgPSBNYXRoLm1heCguLi5lLm1hcCgodSkgPT4gdS55KSksIGggPSByID09PSAwID8gMCA6IHIgKyBydDsKICAgICAgICBvLnB1c2goeyBpZDogbi5pZCwgbG9jYWxYOiAwLCBsb2NhbFk6IGgsIHdpZHRoOiBuLndpZHRoLCBoZWlnaHQ6IG4uaGVpZ2h0IH0pLCBlLmxlbmd0aCA9IDAsIGUucHVzaCh7IHg6IDAsIHdpZHRoOiBuLndpZHRoICsgJCwgeTogaCArIG4uaGVpZ2h0IH0pLCBhID4gbi53aWR0aCArICQgJiYgZS5wdXNoKHsKICAgICAgICAgIHg6IG4ud2lkdGggKyAkLAogICAgICAgICAgd2lkdGg6IGEgLSAobi53aWR0aCArICQpLAogICAgICAgICAgeTogMAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGQgPSBlW21dLngsIGcgPSBjID09PSAwID8gMCA6IGMgKyBydDsKICAgICAgby5wdXNoKHsgaWQ6IG4uaWQsIGxvY2FsWDogZCwgbG9jYWxZOiBnLCB3aWR0aDogbi53aWR0aCwgaGVpZ2h0OiBuLmhlaWdodCB9KTsKICAgICAgY29uc3QgbCA9IG4ud2lkdGggKyAkLCB3ID0gZyArIG4uaGVpZ2h0LCBwID0geyB4OiBkLCB3aWR0aDogbCwgeTogdyB9LCB4ID0gW107CiAgICAgIGZvciAoY29uc3QgciBvZiBlKQogICAgICAgIHIueCArIHIud2lkdGggPD0gZCB8fCByLnggPj0gZCArIGwgPyB4LnB1c2gocikgOiAoci54IDwgZCAmJiB4LnB1c2goeyB4OiByLngsIHdpZHRoOiBkIC0gci54LCB5OiByLnkgfSksIHIueCArIHIud2lkdGggPiBkICsgbCAmJiB4LnB1c2goewogICAgICAgICAgeDogZCArIGwsCiAgICAgICAgICB3aWR0aDogci54ICsgci53aWR0aCAtIChkICsgbCksCiAgICAgICAgICB5OiByLnkKICAgICAgICB9KSk7CiAgICAgIHgucHVzaChwKSwgeC5zb3J0KChyLCBoKSA9PiByLnggLSBoLngpLCBlLmxlbmd0aCA9IDAsIGUucHVzaCguLi54KTsKICAgIH0KICAgIGNvbnN0IGYgPSBNYXRoLm1heCguLi5vLm1hcCgobikgPT4gbi5sb2NhbFggKyBuLndpZHRoKSwgMCksIHMgPSBNYXRoLm1heCguLi5vLm1hcCgobikgPT4gbi5sb2NhbFkgKyBuLmhlaWdodCksIDApOwogICAgcmV0dXJuIHsgd2lkdGg6IGYsIGhlaWdodDogcywgYm94ZXM6IG8sIHNjb3JlOiAwIH07CiAgfQp9CmZ1bmN0aW9uIGF0KEcsIHQsIGEpIHsKICB2YXIgbywgZjsKICBsZXQgaSA9IEcsIGUgPSBudWxsOwogIGZvciAoOyBpOyApCiAgICBhLmhhcyhpKSAmJiAoZSA9IGkpLCBpID0gKChvID0gdC5ub2Rlc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IHQuY29udGFpbmVyc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpID8/IHZvaWQgMDsKICByZXR1cm4gZSA/PyBHOwp9CmNsYXNzIHB0IHsKICBhc3luYyBleGVjdXRlKHQsIGEsIGkpIHsKICAgIGNvbnN0IGUgPSBPYmplY3QudmFsdWVzKHQuY29udGFpbmVycyksIG8gPSBuZXcgU2V0KAogICAgICBlLmZpbHRlcigoZCkgPT4gISFkLmNvbGxhcHNlZCkubWFwKChkKSA9PiBkLmlkKQogICAgKSwgZiA9IHt9OwogICAgZm9yIChjb25zdCBbZCwgZ10gb2YgT2JqZWN0LmVudHJpZXModC5lZGdlcykpIHsKICAgICAgY29uc3QgbCA9IGF0KGcuc291cmNlSWQsIHQsIG8pLCB3ID0gYXQoZy50YXJnZXRJZCwgdCwgbyk7CiAgICAgIGwgIT09IHcgJiYgKGZbZF0gPSB7CiAgICAgICAgLi4uZywKICAgICAgICBzb3VyY2VJZDogbCwKICAgICAgICB0YXJnZXRJZDogdwogICAgICB9KTsKICAgIH0KICAgIGNvbnN0IHMgPSB7CiAgICAgIC4uLnQsCiAgICAgIGVkZ2VzOiBmCiAgICB9LCBuID0gT2JqZWN0LmtleXModC5jb250YWluZXJzKS5sZW5ndGgsIG0gPSAoaSAhPSBudWxsICYmIGkubW9kZSAmJiBpLm1vZGUgIT09ICJhdXRvIiA/IGkubW9kZSA6IG4gPiAwID8gImNvbmN1cnJlbnQiIDogImZsb3ciKSA9PT0gImNvbmN1cnJlbnQiID8gbmV3IHd0KChpID09IG51bGwgPyB2b2lkIDAgOiBpLmFzcGVjdFJhdGlvKSA/PyAxLjU1KSA6IG5ldyB1dChpKTsKICAgIHJldHVybiBRLmV4ZWN1dGUocywgbSwgYSk7CiAgfQp9CmNvbnN0IG10ID0gbmV3IHB0KCk7CnNlbGYub25tZXNzYWdlID0gYXN5bmMgKEcpID0+IHsKICBjb25zdCB7IGlkOiB0LCBncmFwaDogYSwgbWVhc3VyZW1lbnRzOiBpLCBvcHRpb25zOiBlIH0gPSBHLmRhdGE7CiAgdHJ5IHsKICAgIGNvbnN0IG8gPSBuZXcgTWFwKGkpLCBmID0gYXdhaXQgbXQuZXhlY3V0ZShhLCBvLCBlKTsKICAgIHNlbGYucG9zdE1lc3NhZ2UoeyBpZDogdCwgc3VjY2VzczogITAsIGxheW91dDogZiB9KTsKICB9IGNhdGNoIChvKSB7CiAgICBzZWxmLnBvc3RNZXNzYWdlKHsgaWQ6IHQsIHN1Y2Nlc3M6ICExLCBlcnJvcjogby5tZXNzYWdlIH0pOwogIH0KfTsK", ze = (A) => Uint8Array.from(atob(A), (e) => e.charCodeAt(0)), Be = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", ze(he)], { type: "text/javascript;charset=utf-8" });
function je(A) {
  let e;
  try {
    if (e = Be && (self.URL || self.webkitURL).createObjectURL(Be), !e) throw "";
    const o = new Worker(e, {
      type: "module",
      name: A == null ? void 0 : A.name
    });
    return o.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(e);
    }), o;
  } catch {
    return new Worker(
      "data:text/javascript;base64," + he,
      {
        type: "module",
        name: A == null ? void 0 : A.name
      }
    );
  }
}
class Je {
  constructor() {
    vt(this, "worker", null);
    vt(this, "pendingRequests", /* @__PURE__ */ new Map());
    vt(this, "fallbackEngine", new Oe());
    if (typeof Worker < "u")
      try {
        this.worker = new je(), this.worker.onmessage = (e) => {
          const { id: o, success: c, layout: s, error: d } = e.data, l = this.pendingRequests.get(o);
          l && (this.pendingRequests.delete(o), c ? l.resolve(s) : l.reject(new Error(d)));
        }, this.worker.onerror = (e) => {
          console.warn("[SysFlow Worker] Error in worker, falling back to sync engine:", e);
        };
      } catch (e) {
        console.warn("[SysFlow Worker] Failed to instantiate worker. Falling back to sync engine:", e), this.worker = null;
      }
  }
  execute(e, o, c) {
    return this.worker ? new Promise((s, d) => {
      const l = `req_${Date.now()}_${Math.random()}`;
      this.pendingRequests.set(l, { resolve: s, reject: d });
      const g = Array.from(o.entries());
      this.worker.postMessage({
        id: l,
        graph: e,
        measurements: g,
        options: c
      });
    }) : this.fallbackEngine.execute(e, o, c);
  }
  dispose() {
    this.worker && (this.worker.terminate(), this.worker = null), this.pendingRequests.clear();
  }
}
class Ue {
  canDrag() {
    return !0;
  }
  onDragMove(e) {
    return e.cursorWorld;
  }
  onDragEnd(e) {
    const { draggedEntity: o, hoveredEntity: c, graph: s } = e;
    return c && c.id === o.id ? null : c && s.containers[c.id] ? o.parentId === c.id ? null : {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: o.id,
        newParentId: c.id
      }
    } : !c && o.parentId !== null && o.parentId !== void 0 ? {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: o.id,
        newParentId: null
      }
    } : null;
  }
}
class ag {
  constructor() {
    vt(this, "dragOffThreshold", 60);
  }
  canDrag() {
    return !0;
  }
  onDragMove(e) {
    return e.cursorWorld;
  }
  onDragEnd(e) {
    const { draggedEntity: o, hoveredEdge: c, hoveredEntity: s, cursorWorld: d, startWorldPos: l, graph: g } = e, i = Math.hypot(
      d.x - l.x,
      d.y - l.y
    );
    if (s && g.containers[s.id])
      return s.id !== o.id && o.parentId !== s.id ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: o.id,
          newParentId: s.id
        }
      } : null;
    if (!s && !c) {
      const h = Object.values(g.edges).filter(
        (w) => w.targetId === o.id
      ), u = Object.values(g.edges).filter(
        (w) => w.sourceId === o.id
      );
      return h.length === 1 && u.length === 1 && h[0].sourceId !== u[0].targetId && i >= this.dragOffThreshold ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: o.id,
          incomingEdgeId: h[0].id,
          outgoingEdgeId: u[0].id
        }
      } : i >= this.dragOffThreshold && o.parentId !== null && o.parentId !== void 0 ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: o.id,
          newParentId: null
        }
      } : null;
    }
    const a = (h) => {
      const u = g.nodes[h.id] || h;
      if (!u.ports || u.ports.length === 0) return "";
      const w = Object.values(g.edges).find((G) => G.targetId === h.id);
      if (w) {
        const G = u.ports.find((C) => C.id === w.targetPortId);
        if (G) return G.id;
      }
      const f = new Set(
        Object.values(g.edges).filter((G) => G.sourceId === h.id).map((G) => G.sourcePortId)
      ), S = u.ports.find((G) => !f.has(G.id));
      return S ? S.id : u.ports[0].id;
    };
    if (c)
      return c.sourceId === o.id || c.targetId === o.id ? null : {
        type: "EDGE_REWIRE",
        payload: {
          edgeId: c.id,
          newSourceId: c.sourceId,
          newTargetId: o.id,
          newTargetPortId: a(o)
        }
      };
    if (s && s.id !== o.id && g.nodes[s.id]) {
      const h = Object.values(g.edges).find(
        (u) => u.targetId === s.id && u.sourceId !== o.id
      );
      if (h)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: h.id,
            newSourceId: h.sourceId,
            newTargetId: o.id,
            newTargetPortId: a(o)
          }
        };
    }
    return null;
  }
}
function $e(A, e = { min: 0.15, max: 3 }) {
  const [o, c] = At({
    x: 80,
    y: 80,
    zoom: 1
  }), s = ct(o), d = ct(!1), l = ct({ x: 0, y: 0 }), g = F(
    (t) => {
      const I = typeof t == "function" ? t(s.current) : t;
      s.current = I, c(I);
    },
    []
  ), i = F(
    (t, I) => {
      t === 0 && I === 0 || g((r) => ({
        ...r,
        x: r.x + t,
        y: r.y + I
      }));
    },
    [g]
  ), a = F(
    (t, I) => {
      if (!A.current) return { x: t, y: I };
      const r = A.current.getBoundingClientRect(), m = s.current;
      return {
        x: (t - r.left - m.x) / m.zoom,
        y: (I - r.top - m.y) / m.zoom
      };
    },
    [A]
  ), h = F(
    (t) => {
      if (!A.current) return;
      const I = [
        ...Object.values(t.nodes),
        ...Object.values(t.containers)
      ];
      if (I.length === 0) {
        g({ x: 80, y: 80, zoom: 1 });
        return;
      }
      let r = 1 / 0, m = 1 / 0, Z = -1 / 0, b = -1 / 0;
      for (const K of I)
        r = Math.min(r, K.x), m = Math.min(m, K.y), Z = Math.max(Z, K.x + K.width), b = Math.max(b, K.y + K.height);
      const y = A.current.getBoundingClientRect(), k = 80, x = Math.max(Z - r, 100), X = Math.max(b - m, 100), P = (y.width - k * 2) / x, v = (y.height - k * 2) / X, V = Math.min(
        Math.max(Math.min(P, v), e.min),
        Math.min(e.max, 1.25)
      ), J = (y.width - x * V) / 2 - r * V, D = (y.height - X * V) / 2 - m * V;
      g({
        x: J,
        y: D,
        zoom: V
      });
    },
    [A, e, g]
  ), u = F(
    (t) => {
      if (t.preventDefault(), !!A.current)
        if (t.ctrlKey || t.metaKey) {
          const I = A.current.getBoundingClientRect(), r = t.clientX - I.left, m = t.clientY - I.top, Z = s.current, b = t.deltaY < 0 ? 1.08 : 0.92, y = Math.min(
            Math.max(Z.zoom * b, e.min),
            e.max
          ), k = r - (r - Z.x) * (y / Z.zoom), x = m - (m - Z.y) * (y / Z.zoom);
          g({ x: k, y: x, zoom: y });
        } else
          g((I) => ({
            ...I,
            x: I.x - t.deltaX,
            y: I.y - t.deltaY
          }));
    },
    [e, A, g]
  ), w = F((t, I) => {
    d.current = !0;
    const r = s.current;
    l.current = { x: t - r.x, y: I - r.y };
  }, []), f = F(
    (t, I) => {
      d.current && g((r) => ({
        ...r,
        x: t - l.current.x,
        y: I - l.current.y
      }));
    },
    [g]
  ), S = F(() => {
    d.current = !1;
  }, []), G = F(() => {
    g({ x: 80, y: 80, zoom: 1 });
  }, [g]), C = F(() => {
    g((t) => ({
      ...t,
      zoom: Math.min(t.zoom * 1.2, e.max)
    }));
  }, [e, g]), n = F(() => {
    g((t) => ({
      ...t,
      zoom: Math.max(t.zoom / 1.2, e.min)
    }));
  }, [e, g]);
  return {
    transform: o,
    setTransform: g,
    panBy: i,
    screenToWorld: a,
    onWheel: u,
    startPan: w,
    updatePan: f,
    endPan: S,
    resetTransform: G,
    zoomIn: C,
    zoomOut: n,
    zoomToFit: h,
    isPanning: d
  };
}
function _e(A) {
  const [e, o] = At(
    /* @__PURE__ */ new Map()
  );
  ct(/* @__PURE__ */ new Map());
  const c = ct(/* @__PURE__ */ new Map()), s = F((d, l) => {
    l ? c.current.set(d, l) : c.current.delete(d);
  }, []);
  return pt(() => {
    const d = new ResizeObserver((l) => {
      let g = !1;
      const i = new Map(e);
      for (const a of l) {
        const h = a.target.getAttribute("data-sysflow-measure-id");
        if (!h) continue;
        const u = Math.ceil(a.contentRect.width), w = Math.ceil(a.contentRect.height), f = i.get(h);
        (!f || f.width !== u || f.height !== w) && (i.set(h, { width: u, height: w }), g = !0);
      }
      g && o(i);
    });
    return c.current.forEach((l) => d.observe(l)), () => {
      d.disconnect();
    };
  }, [A]), { measurements: e, registerMeasureElement: s };
}
function qe(A, e, o, c, s) {
  const [d, l] = At(null), g = ct(d);
  g.current = d;
  const [i, a] = At(null), h = ct(null), u = ct(null), w = F(
    (t, I) => {
      let r = null, m = 1 / 0;
      for (const [Z, b] of Object.entries(e.containers))
        if (Z !== I && t.x >= b.x && t.x <= b.x + b.width && t.y >= b.y && t.y <= b.y + b.height) {
          const y = b.width * b.height;
          y < m && (m = y, r = A.containers[Z] || null);
        }
      if (r) return r;
      for (const [Z, b] of Object.entries(e.nodes))
        if (Z !== I && t.x >= b.x && t.x <= b.x + b.width && t.y >= b.y && t.y <= b.y + b.height)
          return A.nodes[Z] || null;
      return null;
    },
    [e, A]
  ), f = F(
    (t, I) => {
      let r = null, m = 45;
      for (const Z of Object.values(A.edges)) {
        if (Z.sourceId === I || Z.targetId === I) continue;
        const b = e.nodes[Z.sourceId] || e.containers[Z.sourceId], y = e.nodes[Z.targetId] || e.containers[Z.targetId];
        if (!b || !y) continue;
        const k = b.x + b.width, x = b.y + b.height / 2, X = y.x, P = y.y + y.height / 2;
        for (let v = 0; v <= 10; v++) {
          const V = v / 10, J = (1 - V) * k + V * X, D = (1 - V) * x + V * P, K = Math.hypot(t.x - J, t.y - D);
          K < m && (m = K, r = Z);
        }
      }
      return r;
    },
    [e, A]
  ), S = F(
    (t, I) => {
      if (I.stopPropagation(), o.canDrag && !o.canDrag(t, A))
        return;
      const r = c(I.clientX, I.clientY);
      l({
        draggedEntity: t,
        ghostPosition: r,
        startPosition: r
      });
    },
    [A, o, c]
  ), G = F(
    (t, I) => {
      const r = g.current;
      if (!r) return;
      const m = c(t, I), Z = w(
        m,
        r.draggedEntity.id
      ), b = f(
        m,
        r.draggedEntity.id
      );
      h.current = Z, u.current = b, Z && A.containers[Z.id] ? a(Z.id) : a(null);
      const y = o.onDragMove ? o.onDragMove({
        draggedEntity: r.draggedEntity,
        cursorWorld: m,
        startWorldPos: r.startPosition,
        hoveredEntity: Z,
        hoveredEdge: b,
        graph: A,
        layout: e
      }) : m;
      y && l((k) => k ? { ...k, ghostPosition: y } : null);
    },
    [c, o, A, e, w, f]
  ), C = F(
    (t) => {
      G(t.clientX, t.clientY);
    },
    [G]
  ), n = F(
    (t) => {
      if (!d) return;
      const I = c(t.clientX, t.clientY), r = w(I, d.draggedEntity.id), m = f(I, d.draggedEntity.id), Z = o.onDragEnd({
        draggedEntity: d.draggedEntity,
        cursorWorld: I,
        startWorldPos: d.startPosition,
        hoveredEntity: r,
        hoveredEdge: m,
        graph: A,
        layout: e
      });
      Z && s(Z), l(null), a(null), h.current = null, u.current = null;
    },
    [d, c, o, A, e, w, f, s]
  );
  return {
    dragState: d,
    hoveredContainerId: i,
    handlePointerDown: S,
    handlePointerMove: C,
    handlePointerUp: n,
    updateDragAtScreenPos: G
  };
}
function tg(A, e) {
  const o = [], c = [], s = [], d = [], l = [], g = [], i = [], a = [];
  for (const [h, u] of Object.entries(e.nodes))
    A.nodes[h] ? A.nodes[h] !== u && c.push(u) : o.push(u);
  for (const h of Object.keys(A.nodes))
    e.nodes[h] || s.push(h);
  for (const [h, u] of Object.entries(e.containers))
    A.containers[h] ? A.containers[h] !== u && l.push(u) : d.push(u);
  for (const h of Object.keys(A.containers))
    e.containers[h] || g.push(h);
  for (const [h, u] of Object.entries(e.edges))
    A.edges[h] || i.push(u);
  for (const [h, u] of Object.entries(A.edges))
    e.edges[h] || a.push(u);
  return {
    createdNodes: o,
    updatedNodes: c,
    deletedNodes: s,
    createdContainers: d,
    updatedContainers: l,
    deletedContainers: g,
    createdEdges: i,
    deletedEdges: a
  };
}
function eg(A) {
  return A.createdNodes.length > 0 || A.updatedNodes.length > 0 || A.deletedNodes.length > 0 || A.deletedContainers && A.deletedContainers.length > 0 || A.createdEdges.length > 0 || A.deletedEdges.length > 0;
}
function ug(A, e) {
  const [o, c] = At({
    history: [A],
    index: 0
  }), [s, d] = At(null), l = ct(e);
  l.current = e;
  const g = o.history[o.index] ?? o.history[0] ?? A, i = F((t) => {
    var r;
    const I = Ce(t);
    if ((r = l.current) != null && r.onMutate) {
      const m = tg(g, I);
      eg(m) && l.current.onMutate(m);
    }
    c((m) => {
      const Z = m.history.slice(0, m.index + 1);
      return {
        history: [...Z, I],
        index: Z.length
      };
    });
  }, [g]), a = F((t) => {
    const I = Ce(t);
    c({
      history: [I],
      index: 0
    });
  }, []), h = F(() => {
    c((t) => ({
      ...t,
      index: Math.max(0, t.index - 1)
    }));
  }, []), u = F(() => {
    c((t) => ({
      ...t,
      index: Math.min(t.history.length - 1, t.index + 1)
    }));
  }, []), w = F(
    (t) => {
      var b;
      if (!t || t.length === 0) return;
      let I = t;
      if ((b = l.current) != null && b.canDelete) {
        const y = l.current.canDelete(t);
        if (typeof y == "boolean") {
          if (!y) return;
        } else Array.isArray(y) && (I = y);
      }
      if (I.length === 0) return;
      const r = { ...g.nodes }, m = { ...g.containers }, Z = { ...g.edges };
      for (const y of I)
        delete r[y], delete m[y], delete Z[y];
      i({
        ...g,
        nodes: r,
        containers: m,
        edges: Z
      });
    },
    [g, i]
  ), f = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const I = Math.random() * 16 | 0;
    return (t === "x" ? I : I & 3 | 8).toString(16);
  }), S = F(
    (t) => {
      var m, Z, b;
      const I = g, r = l.current;
      if (t.type === "ENTITY_REPARENT") {
        const { entityId: y, newParentId: k } = t.payload, x = {
          ...I,
          nodes: { ...I.nodes },
          containers: { ...I.containers }
        };
        x.nodes[y] ? x.nodes[y] = { ...x.nodes[y], parentId: k } : x.containers[y] && (x.containers[y] = { ...x.containers[y], parentId: k }), i(x);
      } else if (t.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: y, direction: k, suggestedNewNodeId: x, suggestedNewEdge1Id: X, suggestedNewEdge2Id: P } = t.payload, v = I.edges[y.id];
        if (!v) return;
        const V = I.nodes[v.sourceId];
        if (r != null && r.canConnect && (!r.canConnect(v.sourceId, x) || !r.canConnect(x, v.targetId)))
          return;
        const J = k === "BT", D = k === "TB", K = `p_in_${Date.now()}`, Q = `p_out_${Date.now() + 1}`;
        let E = "left", M = "right";
        J ? (E = "bottom", M = "top") : D ? (E = "top", M = "bottom") : k === "RL" && (E = "right", M = "left");
        const p = (m = r == null ? void 0 : r.createNodeEntity) == null ? void 0 : m.call(r, {
          edge: v,
          direction: k,
          suggestedType: (V == null ? void 0 : V.type) || "FlowTask"
        }), N = {
          id: (p == null ? void 0 : p.id) || x,
          label: (p == null ? void 0 : p.label) || `Node ${Object.keys(I.nodes).length + 1}`,
          type: (p == null ? void 0 : p.type) || (V == null ? void 0 : V.type) || "FlowTask",
          parentId: (p == null ? void 0 : p.parentId) ?? (V == null ? void 0 : V.parentId) ?? null,
          ports: (p == null ? void 0 : p.ports) || [
            { id: K, label: "in", side: E },
            { id: Q, label: "out", side: M }
          ],
          data: (p == null ? void 0 : p.data) || {},
          ...p
        }, z = N.ports.find(($) => $.label.toLowerCase().includes("in")) || N.ports.find(($) => $.side === (J ? "bottom" : "top")) || N.ports[0], O = N.ports.find(($) => $.label.toLowerCase().includes("out")) || N.ports.find(($) => $.side === (J ? "top" : "bottom")) || N.ports[N.ports.length - 1], st = z ? z.id : K, R = O ? O.id : Q, Ct = {
          id: X,
          sourceId: v.sourceId,
          sourcePortId: v.sourcePortId,
          targetId: N.id,
          targetPortId: st
        }, ft = {
          id: P,
          sourceId: N.id,
          sourcePortId: R,
          targetId: v.targetId,
          targetPortId: v.targetPortId
        }, U = { ...I.edges };
        delete U[v.id], U[X] = Ct, U[P] = ft, i({
          ...I,
          nodes: { ...I.nodes, [N.id]: N },
          edges: U
        });
      } else if (t.type === "NODE_EXTRACT") {
        const { incomingEdgeId: y, outgoingEdgeId: k } = t.payload, x = I.edges[y], X = I.edges[k];
        if (!x || !X || r != null && r.canConnect && !r.canConnect(x.sourceId, X.targetId))
          return;
        const P = { ...I.edges };
        delete P[y], delete P[k];
        const v = f();
        P[v] = {
          id: v,
          sourceId: x.sourceId,
          sourcePortId: x.sourcePortId,
          targetId: X.targetId,
          targetPortId: X.targetPortId
        }, i({
          ...I,
          edges: P
        });
      } else if (t.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: y,
          position: k,
          portId: x,
          direction: X,
          suggestedNewNodeId: P,
          suggestedNewEdgeId: v
        } = t.payload, V = X === "BT", J = X === "TB", D = X === "RL", K = V ? "bottom" : J ? "top" : D ? "right" : "left", Q = V ? "top" : J ? "bottom" : D ? "left" : "right", E = `p_in_${Date.now()}`, M = `p_out_${Date.now() + 1}`, p = x ? y.ports.find((dt) => dt.id === x) : void 0, N = ((Z = p == null ? void 0 : p.label) == null ? void 0 : Z.toLowerCase()) || "", z = N === "in" || N.startsWith("in_") || N.endsWith("_in"), O = N === "out" || N.startsWith("out_") || N.endsWith("_out"), R = z ? !0 : O ? !1 : V && k === "bottom" || J && k === "top" || !V && !J && !D && k === "left" || D && k === "right", Ct = R ? P : y.id, ft = R ? y.id : P;
        if (r != null && r.canConnect && !r.canConnect(Ct, ft))
          return;
        const U = (b = r == null ? void 0 : r.createNodeEntity) == null ? void 0 : b.call(r, {
          sourceNode: y,
          position: k,
          direction: X,
          suggestedType: y.type
        }), $ = {
          id: (U == null ? void 0 : U.id) || P,
          label: (U == null ? void 0 : U.label) || `Node ${Object.keys(I.nodes).length + 1}`,
          type: (U == null ? void 0 : U.type) || y.type,
          ports: (U == null ? void 0 : U.ports) || [
            { id: E, label: "in", side: K },
            { id: M, label: "out", side: Q }
          ],
          data: (U == null ? void 0 : U.data) || {},
          parentId: (U == null ? void 0 : U.parentId) ?? (y == null ? void 0 : y.parentId) ?? null,
          ...U
        }, lt = $.ports.find((dt) => dt.label.toLowerCase().includes("in")) || $.ports.find((dt) => dt.side === K) || $.ports[0], yt = $.ports.find((dt) => dt.label.toLowerCase().includes("out")) || $.ports.find((dt) => dt.side === Q) || $.ports[$.ports.length - 1], it = lt ? lt.id : E, Mt = yt ? yt.id : M, Zt = p || y.ports.find((dt) => dt.label.toLowerCase() === "in") || y.ports[0], Lt = p || y.ports.find((dt) => dt.label.toLowerCase() === "out") || y.ports[y.ports.length - 1], _ = R ? {
          id: v,
          sourceId: $.id,
          sourcePortId: Mt,
          targetId: y.id,
          targetPortId: (Zt == null ? void 0 : Zt.id) || "in"
        } : {
          id: v,
          sourceId: y.id,
          sourcePortId: (Lt == null ? void 0 : Lt.id) || "out",
          targetId: $.id,
          targetPortId: it
        };
        i({
          ...I,
          nodes: { ...I.nodes, [$.id]: $ },
          edges: { ...I.edges, [v]: _ }
        });
      } else if (t.type === "CONTAINER_TOGGLE_COLLAPSE") {
        const { containerId: y, collapsed: k } = t.payload;
        I.containers[y] && i({
          ...I,
          containers: {
            ...I.containers,
            [y]: { ...I.containers[y], collapsed: k }
          }
        });
      } else if (t.type === "NODE_UPDATE") {
        const { id: y, updates: k } = t.payload;
        I.nodes[y] && i({
          ...I,
          nodes: {
            ...I.nodes,
            [y]: { ...I.nodes[y], ...k }
          }
        });
      } else if (t.type === "EDGE_CREATE") {
        const y = t.payload.edge, k = y.sourceId, x = y.targetId, X = y.sourcePortId, P = y.targetPortId;
        if (r != null && r.canConnect && !r.canConnect(k, x, X, P))
          return;
        const v = t.payload.id || y.id || f();
        i({
          ...I,
          edges: {
            ...I.edges,
            [v]: { id: v, ...y }
          }
        });
      } else if (t.type === "EDGE_DELETE") {
        const y = t.payload.edgeId || t.payload.id, k = { ...I.edges };
        delete k[y], i({ ...I, edges: k });
      } else if (t.type === "EDGE_REWIRE") {
        const { edgeId: y, newTargetId: k, newTargetPortId: x } = t.payload;
        if (!k || !I.edges[y]) return;
        const X = k, P = I.edges[y], v = P.sourceId, V = P.targetId;
        if (X === v || X === V) return;
        const J = Object.values(I.edges).find((R) => R.targetId === X), D = Object.values(I.edges).find((R) => R.sourceId === X), K = J && D && J.sourceId !== D.targetId;
        if (r != null && r.canConnect && (K && !r.canConnect(J.sourceId, D.targetId) || !r.canConnect(v, X) || !r.canConnect(X, V)))
          return;
        const Q = { ...I.edges };
        if (K) {
          delete Q[J.id], delete Q[D.id];
          const R = f();
          Q[R] = {
            id: R,
            sourceId: J.sourceId,
            sourcePortId: J.sourcePortId,
            targetId: D.targetId,
            targetPortId: D.targetPortId
          };
        } else
          J && delete Q[J.id], D && delete Q[D.id];
        const E = I.nodes[X], M = x && (E == null ? void 0 : E.ports.find((R) => R.id === x)) || (E == null ? void 0 : E.ports.find((R) => {
          var Ct;
          return (Ct = R.label) == null ? void 0 : Ct.toLowerCase().includes("in");
        })) || (E == null ? void 0 : E.ports.find((R) => R.side === "bottom")) || (E == null ? void 0 : E.ports[0]), p = (E == null ? void 0 : E.ports.find((R) => {
          var Ct;
          return R.id !== (M == null ? void 0 : M.id) && ((Ct = R.label) == null ? void 0 : Ct.toLowerCase().includes("out"));
        })) || (E == null ? void 0 : E.ports.find((R) => R.id !== (M == null ? void 0 : M.id) && R.side === "top")) || (E == null ? void 0 : E.ports.find((R) => R.id !== (M == null ? void 0 : M.id))) || M, N = (M == null ? void 0 : M.id) || "p_in", z = (p == null ? void 0 : p.id) || "p_out";
        delete Q[y];
        const O = f();
        Q[O] = {
          id: O,
          sourceId: v,
          sourcePortId: P.sourcePortId,
          targetId: X,
          targetPortId: N
        };
        const st = f();
        Q[st] = {
          id: st,
          sourceId: X,
          sourcePortId: z,
          targetId: V,
          targetPortId: P.targetPortId
        }, i({ ...I, edges: Q });
      } else {
        const y = t;
        if (y.type === "NODE_DELETE" || y.type === "DELETE_SELECTION" || y.type === "SELECTION_DELETE") {
          const k = y.payload || {}, x = [];
          k.nodeId && x.push(k.nodeId), k.id && x.push(k.id), Array.isArray(k.selectedIds) && x.push(...k.selectedIds), Array.isArray(k.ids) && x.push(...k.ids), w(x);
        }
      }
    },
    [g, i, w]
  ), G = F(
    (t) => {
      const I = g.nodes[t] || g.containers[t];
      I && d({ entity: JSON.parse(JSON.stringify(I)), isCut: !1 });
    },
    [g]
  ), C = F(
    (t) => {
      const I = g.nodes[t] || g.containers[t];
      if (I) {
        d({ entity: JSON.parse(JSON.stringify(I)), isCut: !0 });
        const r = { ...g.nodes }, m = { ...g.containers };
        delete r[t], delete m[t], i({ ...g, nodes: r, containers: m });
      }
    },
    [g, i]
  ), n = F(() => {
    if (!s) return;
    const t = s.entity, I = f();
    if ("ports" in t) {
      const r = (t.ports || []).map((Z) => ({
        ...Z,
        id: Z.id.includes("_") ? `${I}_${Z.id.split("_").slice(1).join("_")}` : `${I}_${Z.id}`
      })), m = {
        ...t,
        id: I,
        label: t.label ? `${t.label} (Copy)` : "",
        ports: r
      };
      i({
        ...g,
        nodes: { ...g.nodes, [I]: m }
      });
    } else {
      const r = {
        ...t,
        id: I,
        label: t.label ? `${t.label} (Copy)` : ""
      };
      i({
        ...g,
        containers: { ...g.containers, [I]: r }
      });
    }
  }, [s, g, i]);
  return {
    graph: g,
    setGraphDirect: a,
    applyAction: S,
    undo: h,
    redo: u,
    copyEntity: G,
    cutEntity: C,
    pasteEntity: n,
    deleteSelection: w,
    canUndo: o.index > 0,
    canRedo: o.index < o.history.length - 1
  };
}
const gg = ({
  graph: A,
  registerMeasureElement: e,
  nodeTypes: o,
  containerTypes: c
}) => {
  const s = Object.values(A.nodes), d = Object.values(A.containers);
  return /* @__PURE__ */ et("div", { className: "sysflow-measure-layer", "aria-hidden": "true", children: [
    s.map((l) => {
      const g = l.type ? o == null ? void 0 : o[l.type] : null;
      return /* @__PURE__ */ W(
        "div",
        {
          ref: (i) => e(l.id, i),
          "data-sysflow-measure-id": l.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: g ? /* @__PURE__ */ W(g, { node: l, selected: !1 }) : /* @__PURE__ */ et("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ W("div", { style: { fontWeight: 600 }, children: l.label }),
            l.ports.length > 0 && /* @__PURE__ */ et("div", { style: { fontSize: "11px", marginTop: 4, opacity: 0.7 }, children: [
              "Ports: ",
              l.ports.map((i) => i.label).join(", ")
            ] })
          ] })
        },
        `measure-node-${l.id}`
      );
    }),
    d.map((l) => {
      const g = l.type ? c == null ? void 0 : c[l.type] : null;
      return /* @__PURE__ */ W(
        "div",
        {
          ref: (i) => e(l.id, i),
          "data-sysflow-measure-id": l.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: g ? /* @__PURE__ */ W(g, { container: l, selected: !1 }) : /* @__PURE__ */ W("div", { className: "sysflow-container-header", children: l.label })
        },
        `measure-container-${l.id}`
      );
    })
  ] });
}, Ig = ({
  graph: A,
  layout: e,
  selectedIds: o,
  direction: c = "TB",
  showArrows: s = !0,
  routing: d = "auto",
  portOptions: l,
  enableEdgeQuickAdd: g = !0,
  onEdgeClick: i,
  onInsertNodeOnEdge: a
}) => {
  const [h, u] = At(null), w = d === "step" || d === "auto" && (c === "LR" || c === "RL"), f = (C, n, t) => {
    var v, V, J, D;
    let I = C, r = null;
    for ((v = A.containers[C]) != null && v.collapsed && (r = A.containers[C]); I; ) {
      const K = ((V = A.nodes[I]) == null ? void 0 : V.parentId) ?? ((J = A.containers[I]) == null ? void 0 : J.parentId) ?? null;
      K && ((D = A.containers[K]) != null && D.collapsed) && (r = A.containers[K]), I = K;
    }
    if (r) {
      const K = e.containers[r.id];
      if (!K)
        return { x: 0, y: 0, side: t ? "right" : "left", valid: !1, entityId: r.id };
      let Q, E, M;
      return c === "TB" ? (Q = t ? "bottom" : "top", E = K.x + K.width / 2, M = t ? K.y + K.height : K.y) : c === "BT" ? (Q = t ? "top" : "bottom", E = K.x + K.width / 2, M = t ? K.y : K.y + K.height) : c === "RL" ? (Q = t ? "left" : "right", E = t ? K.x : K.x + K.width, M = K.y + K.height / 2) : (Q = t ? "right" : "left", E = t ? K.x + K.width : K.x, M = K.y + K.height / 2), { x: E, y: M, side: Q, valid: !0, entityId: r.id };
    }
    if (!!A.containers[C]) {
      const K = e.containers[C];
      if (!K) return { x: 0, y: 0, side: t ? "right" : "left", valid: !1, entityId: C };
      let Q, E, M;
      return c === "TB" ? (Q = K.x + K.width / 2, E = t ? K.y + K.height : K.y, M = t ? "bottom" : "top") : c === "BT" ? (Q = K.x + K.width / 2, E = t ? K.y : K.y + K.height, M = t ? "top" : "bottom") : c === "RL" ? (Q = t ? K.x : K.x + K.width, E = K.y + K.height / 2, M = t ? "left" : "right") : (Q = t ? K.x + K.width : K.x, E = K.y + K.height / 2, M = t ? "right" : "left"), { x: Q, y: E, side: M, valid: !0, entityId: C };
    }
    const Z = A.nodes[C], b = e.nodes[C];
    if (!Z || !b)
      return { x: 0, y: 0, side: t ? "right" : "left", valid: !1, entityId: C };
    const k = Nt(
      Z,
      b,
      c,
      A.edges,
      l
    ).get(n);
    if (k)
      return { x: k.worldX, y: k.worldY, side: k.side, valid: !0, entityId: C };
    let x, X, P;
    return c === "TB" ? (x = b.x + b.width / 2, X = t ? b.y + b.height : b.y, P = t ? "bottom" : "top") : c === "BT" ? (x = b.x + b.width / 2, X = t ? b.y : b.y + b.height, P = t ? "top" : "bottom") : c === "RL" ? (x = t ? b.x : b.x + b.width, X = b.y + b.height / 2, P = t ? "left" : "right") : (x = t ? b.x + b.width : b.x, X = b.y + b.height / 2, P = t ? "right" : "left"), { x, y: X, side: P, valid: !0, entityId: C };
  }, S = (C, n) => {
    const t = (C.x + n.x) / 2, I = (C.y + n.y) / 2;
    if (C.side === "right" && n.side === "left") {
      if (n.x >= C.x + 20)
        return {
          pathStr: `M ${C.x} ${C.y} L ${t} ${C.y} L ${t} ${n.y} L ${n.x} ${n.y}`,
          center: { x: t, y: I }
        };
      {
        const r = n.y >= C.y ? C.y - 40 : C.y + 40;
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x + 20} ${C.y} L ${C.x + 20} ${r} L ${n.x - 20} ${r} L ${n.x - 20} ${n.y} L ${n.x} ${n.y}`,
          center: { x: t, y: r }
        };
      }
    }
    if (C.side === "left" && n.side === "right") {
      if (n.x <= C.x - 20)
        return {
          pathStr: `M ${C.x} ${C.y} L ${t} ${C.y} L ${t} ${n.y} L ${n.x} ${n.y}`,
          center: { x: t, y: I }
        };
      {
        const r = n.y >= C.y ? C.y - 40 : C.y + 40;
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x - 20} ${C.y} L ${C.x - 20} ${r} L ${n.x + 20} ${r} L ${n.x + 20} ${n.y} L ${n.x} ${n.y}`,
          center: { x: t, y: r }
        };
      }
    }
    if (C.side === "bottom" && n.side === "top") {
      if (n.y >= C.y + 16)
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x} ${I} L ${n.x} ${I} L ${n.x} ${n.y}`,
          center: { x: t, y: I }
        };
      {
        const r = n.x >= C.x ? C.x + 50 : C.x - 50;
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x} ${C.y + 20} L ${r} ${C.y + 20} L ${r} ${n.y - 20} L ${n.x} ${n.y - 20} L ${n.x} ${n.y}`,
          center: { x: r, y: I }
        };
      }
    }
    if (C.side === "top" && n.side === "bottom") {
      if (n.y <= C.y - 16)
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x} ${I} L ${n.x} ${I} L ${n.x} ${n.y}`,
          center: { x: t, y: I }
        };
      {
        const r = n.x >= C.x ? C.x + 50 : C.x - 50;
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x} ${C.y - 20} L ${r} ${C.y - 20} L ${r} ${n.y + 20} L ${n.x} ${n.y + 20} L ${n.x} ${n.y}`,
          center: { x: r, y: I }
        };
      }
    }
    return {
      pathStr: `M ${C.x} ${C.y} L ${t} ${C.y} L ${t} ${n.y} L ${n.x} ${n.y}`,
      center: { x: t, y: I }
    };
  }, G = (C, n) => {
    const t = n.x - C.x, I = n.y - C.y;
    let r = C.x, m = C.y, Z = n.x, b = n.y;
    if (C.side === "bottom" && n.side === "top")
      if (I > 0) {
        const x = Math.min(28, I * 0.4);
        m = C.y + Math.max(x, I * 0.5), b = n.y - Math.max(x, I * 0.5);
      } else {
        const x = t >= 0 ? 1 : -1, X = Math.max(40, Math.abs(t) * 0.2);
        r = C.x + X * x, m = C.y + 40, Z = n.x + X * x, b = n.y - 40;
      }
    else if (C.side === "top" && n.side === "bottom")
      if (I < 0) {
        const x = Math.min(28, Math.abs(I) * 0.4);
        m = C.y - Math.max(x, Math.abs(I) * 0.5), b = n.y + Math.max(x, Math.abs(I) * 0.5);
      } else {
        const x = t >= 0 ? 1 : -1, X = Math.max(40, Math.abs(t) * 0.2);
        r = C.x + X * x, m = C.y - 40, Z = n.x + X * x, b = n.y + 40;
      }
    else if (C.side === "right" && n.side === "left")
      t > 0 ? (r = C.x + t * 0.5, Z = n.x - t * 0.5) : (r = C.x + 50, m = C.y - 50, Z = n.x - 50, b = n.y - 50);
    else if (C.side === "left" && n.side === "right")
      t < 0 ? (r = C.x + t * 0.5, Z = n.x - t * 0.5) : (r = C.x - 50, m = C.y - 50, Z = n.x + 50, b = n.y - 50);
    else {
      const x = {
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 },
        top: { x: 0, y: -1 },
        bottom: { x: 0, y: 1 }
      }, X = x[C.side] || { x: 0, y: 1 }, P = x[n.side] || { x: 0, y: -1 }, v = Math.min(60, Math.hypot(t, I) * 0.35);
      r = C.x + X.x * v, m = C.y + X.y * v, Z = n.x + P.x * v, b = n.y + P.y * v;
    }
    const y = 0.125 * C.x + 0.375 * r + 0.375 * Z + 0.125 * n.x, k = 0.125 * C.y + 0.375 * m + 0.375 * b + 0.125 * n.y;
    return {
      pathStr: `M ${C.x} ${C.y} C ${r} ${m} ${Z} ${b} ${n.x} ${n.y}`,
      center: { x: y, y: k }
    };
  };
  return /* @__PURE__ */ et("svg", { className: "sysflow-edge-layer", children: [
    /* @__PURE__ */ et("defs", { children: [
      /* @__PURE__ */ W(
        "marker",
        {
          id: "sysflow-arrow",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ W("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-stroke)" })
        }
      ),
      /* @__PURE__ */ W(
        "marker",
        {
          id: "sysflow-arrow-selected",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ W("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-selected)" })
        }
      )
    ] }),
    Object.values(A.edges).map((C) => {
      const n = f(C.sourceId, C.sourcePortId, !0), t = f(C.targetId, C.targetPortId, !1);
      if (!n.valid || !t.valid || n.entityId === t.entityId) return null;
      const I = o.includes(C.id), r = h === C.id, { pathStr: m, center: Z } = w ? S(n, t) : G(n, t);
      return /* @__PURE__ */ et(
        "g",
        {
          onMouseEnter: () => u(C.id),
          onMouseLeave: () => u(null),
          children: [
            /* @__PURE__ */ W(
              "path",
              {
                d: m,
                fill: "none",
                stroke: "transparent",
                strokeWidth: 24,
                style: { cursor: "pointer", pointerEvents: "stroke" },
                onClick: (b) => {
                  b.stopPropagation(), i == null || i(C.id);
                }
              }
            ),
            /* @__PURE__ */ W(
              "path",
              {
                d: m,
                fill: "none",
                stroke: I ? "var(--sysflow-edge-selected)" : r ? "var(--sysflow-edge-hover, #38bdf8)" : "var(--sysflow-edge-stroke)",
                strokeWidth: I ? 2.5 : r ? 2.25 : 1.75,
                strokeLinejoin: "round",
                strokeLinecap: "round",
                style: { pointerEvents: "none" },
                markerEnd: s ? I ? "url(#sysflow-arrow-selected)" : "url(#sysflow-arrow)" : void 0
              }
            ),
            g && r && a && /* @__PURE__ */ W("g", { transform: `translate(${Z.x}, ${Z.y})`, children: /* @__PURE__ */ et(
              "g",
              {
                className: "sysflow-edge-quick-add",
                style: { pointerEvents: "all", cursor: "pointer" },
                onClick: (b) => {
                  b.preventDefault(), b.stopPropagation(), a(C);
                },
                children: [
                  /* @__PURE__ */ W("circle", { r: 16, fill: "transparent" }),
                  /* @__PURE__ */ W(
                    "circle",
                    {
                      r: 10,
                      className: "sysflow-edge-add-circle",
                      fill: "#0ea5e9",
                      stroke: "#ffffff",
                      strokeWidth: 1.5
                    }
                  ),
                  /* @__PURE__ */ W(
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
        C.id
      );
    })
  ] });
}, og = ({
  entity: A,
  layout: e,
  direction: o = "LR",
  edges: c,
  portOptions: s,
  enableQuickAdd: d = !1,
  onAddConnectedNode: l
}) => {
  const [g, i] = At(null);
  if (!A.ports || A.ports.length === 0)
    return null;
  const a = Nt(
    A,
    e,
    o,
    c,
    s
  );
  return /* @__PURE__ */ W(_t, { children: A.ports.map((h) => {
    const u = a.get(h.id);
    if (!u) return null;
    const w = g === h.id;
    return /* @__PURE__ */ et(
      "div",
      {
        className: "sysflow-port-hit-area",
        style: {
          left: `${u.localX}px`,
          top: `${u.localY}px`
        },
        title: `${h.label} (${u.side})`,
        onMouseEnter: () => i(h.id),
        onMouseLeave: () => i((f) => f === h.id ? null : f),
        children: [
          /* @__PURE__ */ W("div", { className: `sysflow-port-anchor sysflow-port-${u.side}` }),
          d && w && l && /* @__PURE__ */ W(
            "button",
            {
              type: "button",
              className: "sysflow-port-quick-add-btn",
              title: `Add connected node on "${h.label}"`,
              onPointerDown: (f) => f.stopPropagation(),
              onPointerUp: (f) => f.stopPropagation(),
              onClick: (f) => {
                f.preventDefault(), f.stopPropagation(), l(A, h.id, u.side);
              },
              children: "+"
            }
          )
        ]
      },
      h.id
    );
  }) });
}, ng = ({
  node: A,
  layout: e,
  selected: o = !1,
  isDrawingEdge: c = !1,
  isDrawingSource: s = !1,
  direction: d = "LR",
  edges: l,
  portOptions: g,
  enableQuickAdd: i = !1,
  onAddConnectedNode: a,
  onPointerDown: h,
  onMouseEnter: u,
  onMouseLeave: w,
  onClick: f,
  customRenderer: S
}) => /* @__PURE__ */ et(
  "div",
  {
    className: `sysflow-node ${o ? "sysflow-selected" : ""} ${s ? "sysflow-drawing-source" : ""} ${A.className || ""}`,
    style: {
      transform: `translate(${e.x}px, ${e.y}px)`,
      width: `${e.width}px`,
      height: `${e.height}px`
    },
    onPointerDown: (G) => {
      if (c) {
        G.stopPropagation();
        return;
      }
      h == null || h(A, G);
    },
    onMouseEnter: () => u == null ? void 0 : u(A.id),
    onMouseLeave: () => w == null ? void 0 : w(A.id),
    onClick: f,
    children: [
      /* @__PURE__ */ W(
        og,
        {
          entity: A,
          layout: e,
          direction: d,
          edges: l,
          portOptions: g,
          enableQuickAdd: i && !c,
          onAddConnectedNode: a
        }
      ),
      S ? /* @__PURE__ */ W(S, { node: A, selected: o }) : /* @__PURE__ */ et("div", { style: { padding: "10px 14px" }, children: [
        /* @__PURE__ */ W("div", { style: { fontWeight: 600, fontSize: "13px" }, children: A.label }),
        A.ports.length > 0 && /* @__PURE__ */ et("div", { style: { fontSize: "11px", opacity: 0.6, marginTop: "4px" }, children: [
          A.ports.length,
          " Port",
          A.ports.length > 1 ? "s" : ""
        ] })
      ] })
    ]
  }
), sg = ({
  container: A,
  layout: e,
  selected: o,
  isHovered: c = !1,
  hasChildren: s = !1,
  onToggleCollapse: d,
  onPointerDown: l,
  onMouseEnter: g,
  onMouseLeave: i,
  onClick: a,
  customRenderer: h
}) => /* @__PURE__ */ W(
  "div",
  {
    className: `sysflow-container ${o ? "sysflow-selected" : ""} ${c ? "sysflow-hovered" : ""} ${A.className || ""}`,
    style: {
      transform: `translate(${e.x}px, ${e.y}px)`,
      width: `${e.width}px`,
      height: `${e.height}px`
    },
    onPointerDown: (u) => l(A, u),
    onMouseEnter: g,
    onMouseLeave: i,
    onClick: a,
    children: h ? /* @__PURE__ */ W(
      h,
      {
        container: A,
        selected: o,
        hasChildren: s,
        onToggleCollapse: d
      }
    ) : /* @__PURE__ */ et(_t, { children: [
      /* @__PURE__ */ et("div", { className: "sysflow-container-header", children: [
        /* @__PURE__ */ W("span", { className: "sysflow-container-title", title: A.label, children: A.label }),
        /* @__PURE__ */ W(
          "button",
          {
            className: "sysflow-collapse-btn",
            onPointerDown: (u) => u.stopPropagation(),
            onPointerUp: (u) => u.stopPropagation(),
            onClick: (u) => {
              u.stopPropagation(), d(A.id, !A.collapsed);
            },
            children: A.collapsed ? "Expand ⊞" : "Collapse ⊟"
          }
        )
      ] }),
      !A.collapsed && !s && /* @__PURE__ */ W("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function Qt(A) {
  return Math.max(0, Math.min(1, A));
}
function Cg({
  containerRef: A,
  enabled: e,
  pointerRef: o,
  panBy: c,
  onScrollTick: s,
  edgeThreshold: d = 48,
  maxSpeed: l = 900
}) {
  const g = ct(s);
  g.current = s, pt(() => {
    if (!e) return;
    let i = 0, a = performance.now();
    const h = (u) => {
      var G;
      const w = Math.min((u - a) / 1e3, 0.05);
      a = u;
      const f = A.current, S = o.current;
      if (f && S) {
        const C = f.getBoundingClientRect();
        let n = 0, t = 0;
        const I = S.x - C.left, r = C.right - S.x, m = S.y - C.top, Z = C.bottom - S.y;
        if (I < d ? n += Qt(1 - I / d) : r < d && (n -= Qt(1 - r / d)), m < d ? t += Qt(1 - m / d) : Z < d && (t -= Qt(1 - Z / d)), n !== 0 || t !== 0) {
          const b = Math.sign(n) * n * n * l * w, y = Math.sign(t) * t * t * l * w;
          c(b, y), (G = g.current) == null || G.call(g, S);
        }
      }
      i = requestAnimationFrame(h);
    };
    return i = requestAnimationFrame(h), () => cancelAnimationFrame(i);
  }, [e, A, o, c, d, l]);
}
const ig = {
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
function dg(A) {
  if (!A) return {};
  const e = {};
  for (const [o, c] of Object.entries(A))
    if (c !== void 0) {
      const s = ig[o] || `--sysflow-${o.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
      e[s] = c;
    }
  return e;
}
const cg = new Ue(), Bg = ({
  graph: A,
  onChange: e,
  history: o,
  enableShortcuts: c = !0,
  onNodeClick: s,
  layoutEngine: d,
  interactionStrategy: l = cg,
  direction: g = "TB",
  layoutOptions: i,
  portPlacementMode: a,
  routing: h,
  showEdgeArrows: u = !0,
  nodeTypes: w,
  containerTypes: f,
  zoomBounds: S,
  className: G = "",
  selectedIds: C = [],
  theme: n = "dark",
  themeTokens: t,
  style: I,
  enableQuickAdd: r,
  enableEdgeQuickAdd: m,
  isDrawingEdge: Z,
  onDrawingEdgeChange: b,
  onNodeCreate: y,
  onEdgeCreate: k,
  onNodeDelete: x,
  onContainerDelete: X,
  onEdgeDelete: P,
  edgeScrollMode: v = "always",
  edgeScrollThreshold: V = 15,
  edgeScrollSpeed: J = 900
}) => {
  var oe, ne, se;
  const D = ct(null), K = ct(null);
  !d && !K.current && (K.current = new Je());
  const Q = d || K.current, {
    transform: E,
    panBy: M,
    screenToWorld: p,
    onWheel: N,
    startPan: z,
    updatePan: O,
    endPan: st,
    resetTransform: R,
    zoomIn: Ct,
    zoomOut: ft,
    zoomToFit: U,
    isPanning: $
  } = $e(D, S), { measurements: lt, registerMeasureElement: yt } = _e(A), [it, Mt] = At({ nodes: {}, containers: {} }), [Zt, Lt] = At(!1), _ = Z ?? Zt, dt = F(
    (B) => {
      Z === void 0 && Lt(B), b == null || b(B);
    },
    [Z, b]
  ), [gt, Et] = At(null), [Tt, St] = At(null), [q, ht] = At(null);
  pt(() => {
    _ || (Et(null), St(null), ht(null));
  }, [_]);
  const bt = Jt(
    () => ({
      direction: g,
      mode: a ?? (g === "TB" || g === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: it.nodes
    }),
    [g, a, it.nodes]
  ), ee = (i == null ? void 0 : i.mode) === "flow" || a === "strict-flow", [It, kt] = At(null), Xt = ct(null), Rt = ct(!1), {
    dragState: at,
    hoveredContainerId: ye,
    handlePointerDown: ge,
    handlePointerMove: be,
    handlePointerUp: Ft,
    updateDragAtScreenPos: Ot
  } = qe(A, it, l, p, e), xt = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (B) => {
    const H = Math.random() * 16 | 0;
    return (B === "x" ? H : H & 3 | 8).toString(16);
  }), Pt = ct(null), Kt = ct(null), [Ht, Wt] = At(!1), Ie = F((B, H) => {
    Pt.current = { x: B, y: H }, Kt.current = { x: B, y: H }, Wt(!1);
  }, []), zt = F(
    (B, H) => {
      Pt.current = { x: B, y: H }, !Ht && Kt.current && Math.hypot(
        B - Kt.current.x,
        H - Kt.current.y
      ) > 4 && Wt(!0);
    },
    [Ht]
  ), we = !!at && Ht || !!It && Ht || !!(_ && gt && !q) && Ht, me = v === "off" || $.current || q ? !1 : v === "always" ? !0 : we;
  Cg({
    containerRef: D,
    enabled: me,
    pointerRef: Pt,
    panBy: M,
    edgeThreshold: V,
    maxSpeed: J,
    onScrollTick: (B) => {
      const H = p(B.x, B.y);
      _ && gt && St(H), It && kt(
        (L) => L ? { ...L, currentX: H.x, currentY: H.y } : null
      ), !_ && at && Ot(B.x, B.y);
    }
  }), pt(() => {
    if (!at) return;
    const B = (L) => {
      var Y;
      zt(L.clientX, L.clientY), (Y = D.current) != null && Y.contains(L.target) || Ot(L.clientX, L.clientY);
    }, H = (L) => {
      var Y;
      (Y = D.current) != null && Y.contains(L.target) || Ft(L), Kt.current = null, Wt(!1);
    };
    return window.addEventListener("pointermove", B), window.addEventListener("pointerup", H), () => {
      window.removeEventListener("pointermove", B), window.removeEventListener("pointerup", H);
    };
  }, [at, zt, Ot, Ft]);
  const Vt = F(
    (B, H) => {
      if (!B.ports || B.ports.length === 0) return [];
      if (!ee)
        return B.ports;
      const T = H === "source" ? g === "BT" ? "top" : g === "TB" ? "bottom" : g === "LR" ? "right" : "left" : g === "BT" ? "bottom" : g === "TB" ? "top" : g === "LR" ? "left" : "right", tt = it.nodes[B.id], nt = tt ? Nt(
        B,
        tt,
        g,
        A.edges,
        bt
      ) : null;
      return B.ports.filter((rt) => {
        var Bt;
        return (((Bt = nt == null ? void 0 : nt.get(rt.id)) == null ? void 0 : Bt.side) ?? rt.side) === T;
      });
    },
    [ee, g, it.nodes, A.edges, bt]
  ), jt = F(
    (B, H, L, Y, T) => {
      if (B === L) return;
      const tt = `${B}:${H}->${L}:${Y}`;
      T != null && T.has(tt) || Object.values(A.edges).some(
        (rt) => rt.sourceId === B && rt.sourcePortId === H && rt.targetId === L && rt.targetPortId === Y
      ) || (T == null || T.add(tt), e({
        type: "EDGE_CREATE",
        payload: {
          edge: {
            sourceId: B,
            sourcePortId: H,
            targetId: L,
            targetPortId: Y
          }
        }
      }));
    },
    [A.edges, e]
  ), wt = F(() => {
    Et(null), St(null), ht(null), dt(!1);
  }, [dt]), Yt = F(
    (B, H, L = /* @__PURE__ */ new Set()) => {
      for (let Y = 0; Y < H.length; Y++) {
        const T = H[Y];
        if (T === B.nodeId) continue;
        const tt = A.nodes[T];
        if (!tt) continue;
        const nt = Vt(tt, "destination");
        if (nt.length !== 0)
          if (nt.length === 1)
            jt(
              B.nodeId,
              B.portId,
              tt.id,
              nt[0].id,
              L
            );
          else {
            ht({
              role: "destination",
              node: tt,
              candidatePorts: nt,
              source: B,
              remainingDestNodeIds: H.slice(Y + 1)
            });
            return;
          }
      }
      wt();
    },
    [A.nodes, Vt, jt, wt]
  ), Dt = Jt(() => {
    if (!gt) return null;
    const B = A.nodes[gt.nodeId], H = it.nodes[gt.nodeId];
    if (!B || !H) return null;
    const Y = Nt(
      B,
      H,
      g,
      A.edges,
      bt
    ).get(gt.portId);
    return Y ? { x: Y.worldX, y: Y.worldY } : {
      x: H.x + H.width / 2,
      y: H.y + H.height / 2
    };
  }, [gt, A.nodes, A.edges, it.nodes, g, bt]), Se = F(
    (B, H, L) => {
      if (!q) {
        if (!gt) {
          const Y = Vt(B, "source");
          if (Y.length === 0) return;
          Y.length === 1 ? (Et({ nodeId: B.id, portId: Y[0].id }), St(p(H, L)), Ie(H, L)) : ht({
            role: "source",
            node: B,
            candidatePorts: Y
          });
          return;
        }
        B.id !== gt.nodeId && Yt(gt, [B.id]);
      }
    },
    [
      q,
      gt,
      Vt,
      p,
      Yt
    ]
  ), Ke = (B) => {
    if (q) {
      if (q.role === "source") {
        const H = {
          nodeId: q.node.id,
          portId: B.id
        }, L = it.nodes[q.node.id];
        if (L) {
          const T = Nt(
            q.node,
            L,
            g,
            A.edges,
            bt
          ).get(B.id);
          T && St({ x: T.worldX, y: T.worldY });
        }
        Et(H), ht(null);
      } else if (q.role === "destination" && q.source) {
        const H = q.source, L = q.remainingDestNodeIds || [];
        jt(H.nodeId, H.portId, q.node.id, B.id), ht(null), L.length > 0 ? Yt(H, L) : wt();
      }
    }
  };
  pt(() => {
    const B = (L) => {
      var nt, rt, ut, Bt;
      if (L.target instanceof HTMLInputElement || L.target instanceof HTMLTextAreaElement || L.target instanceof HTMLSelectElement || L.target instanceof HTMLElement && L.target.isContentEditable)
        return;
      const Y = L.ctrlKey || L.metaKey, T = L.key.toLowerCase();
      if (L.key === "Escape") {
        L.preventDefault(), kt(null), Xt.current = null, (_ || q || gt) && wt(), e({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (c !== !1 && !Y && !L.altKey && T === "e") {
        L.preventDefault(), _ ? wt() : dt(!0);
        return;
      }
      if (L.key === "Delete" || L.key === "Backspace") {
        if (_) return;
        if (L.preventDefault(), C.length > 0) {
          if (x || P || X)
            for (const j of C)
              A.nodes[j] ? x == null || x(j) : A.containers[j] ? (nt = X || x) == null || nt(j) : A.edges[j] && (P == null || P(j));
          o != null && o.deleteSelection && o.deleteSelection(C), e({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (c !== !1 && o) {
        if (Y && T === "z") {
          L.preventDefault(), L.shiftKey ? o.redo() : o.undo();
          return;
        }
        if (Y && T === "y") {
          L.preventDefault(), o.redo();
          return;
        }
        if (Y && T === "c" && C[0]) {
          L.preventDefault(), (rt = o.copyEntity) == null || rt.call(o, C[0]);
          return;
        }
        if (Y && T === "x" && C[0]) {
          L.preventDefault(), (ut = o.cutEntity) == null || ut.call(o, C[0]);
          return;
        }
        if (Y && T === "v") {
          L.preventDefault(), (Bt = o.pasteEntity) == null || Bt.call(o);
          return;
        }
      }
      if (L.code === "Space" && (Rt.current = !0), T === "f" && !Y) {
        L.preventDefault(), U(it);
        return;
      }
      if (Y && T === "a" && !_) {
        L.preventDefault();
        const j = [
          ...Object.keys(A.nodes),
          ...Object.keys(A.containers)
        ];
        e({ type: "SELECTION_CHANGE", payload: { selectedIds: j } });
        return;
      }
      const tt = Object.keys(A.nodes);
      if (!(tt.length === 0 || _) && L.key === "Tab") {
        L.preventDefault();
        const j = C.length > 0 ? tt.indexOf(C[0]) : -1;
        let Gt;
        L.shiftKey ? Gt = j <= 0 ? tt.length - 1 : j - 1 : Gt = (j + 1) % tt.length, e({ type: "SELECTION_CHANGE", payload: { selectedIds: [tt[Gt]] } });
      }
    }, H = (L) => {
      L.code === "Space" && (Rt.current = !1);
    };
    return window.addEventListener("keydown", B), window.addEventListener("keyup", H), () => {
      window.removeEventListener("keydown", B), window.removeEventListener("keyup", H);
    };
  }, [
    A,
    it,
    C,
    U,
    e,
    o,
    c,
    x,
    X,
    P,
    _,
    q,
    gt,
    dt,
    wt
  ]);
  const Ge = F(
    (B, H, L) => {
      var Gt;
      const Y = xt(), T = xt(), tt = B.ports.find((Ne) => Ne.id === H), nt = ((Gt = tt == null ? void 0 : tt.label) == null ? void 0 : Gt.toLowerCase()) || "", rt = nt === "in" || nt.startsWith("in_") || nt.endsWith("_in"), ut = nt === "out" || nt.startsWith("out_") || nt.endsWith("_out"), j = rt ? !0 : ut ? !1 : g === "BT" && L === "bottom" || g === "TB" && L === "top" || g === "LR" && L === "left" || g === "RL" && L === "right";
      y && k ? (y({
        id: Y,
        type: B.type || "FlowTask",
        label: `New ${B.type || "Task"}`,
        parentId: B.parentId ?? null
      }), j ? k(Y, B.id, T) : k(B.id, Y, T)) : e({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: B,
          position: L,
          portId: H,
          direction: g,
          suggestedNewNodeId: Y,
          suggestedNewEdgeId: T
        }
      }), e({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [Y] }
      });
    },
    [g, e, y, k]
  ), pe = F(
    (B) => {
      const H = xt(), L = xt(), Y = xt(), T = A.nodes[B.sourceId], tt = (T == null ? void 0 : T.type) || "FlowTask";
      y && k && P ? (P(B.id), y({
        id: H,
        type: tt,
        label: `New ${tt}`,
        parentId: (T == null ? void 0 : T.parentId) ?? null
      }), k(B.sourceId, H, L), k(H, B.targetId, Y)) : e({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: B,
          direction: g,
          suggestedNewNodeId: H,
          suggestedNewEdge1Id: L,
          suggestedNewEdge2Id: Y
        }
      }), e({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [H] }
      });
    },
    [g, A.nodes, e, y, k, P]
  );
  pt(() => {
    let B = !1, H = 16 / 9;
    if (D.current) {
      const Y = D.current.getBoundingClientRect();
      Y.width > 0 && Y.height > 0 && (H = Y.width / Y.height);
    }
    const L = {
      direction: g,
      aspectRatio: H,
      ...i
    };
    return Q.execute(A, lt, L).then((Y) => {
      B || Mt(Y);
    }), () => {
      B = !0;
    };
  }, [A, lt, Q, g, i]);
  const Ze = (B) => {
    if (B.button === 1 || Rt.current) {
      z(B.clientX, B.clientY);
      return;
    }
    const H = B.target, L = H === D.current || H.classList.contains("sysflow-viewport") || H.classList.contains("sysflow-dom-layer") || H.tagName.toLowerCase() === "svg";
    if (B.button === 0 && L) {
      B.currentTarget.setPointerCapture(B.pointerId);
      const Y = p(B.clientX, B.clientY);
      Xt.current = { x: B.clientX, y: B.clientY }, Ie(B.clientX, B.clientY), kt({
        startX: Y.x,
        startY: Y.y,
        currentX: Y.x,
        currentY: Y.y
      }), _ || e({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, Le = (B) => {
    if (zt(B.clientX, B.clientY), _ && gt && St(p(B.clientX, B.clientY)), $.current)
      O(B.clientX, B.clientY);
    else if (It) {
      const H = p(B.clientX, B.clientY);
      kt(
        (L) => L ? { ...L, currentX: H.x, currentY: H.y } : null
      );
    } else !_ && at && be(B);
  }, ke = (B) => {
    if (Kt.current = null, Wt(!1), B.currentTarget.hasPointerCapture(B.pointerId) && B.currentTarget.releasePointerCapture(B.pointerId), $.current && st(), It) {
      const H = Math.min(It.startX, It.currentX), L = Math.min(It.startY, It.currentY), Y = Math.max(It.startX, It.currentX), T = Math.max(It.startY, It.currentY), tt = Xt.current, rt = (tt ? Math.hypot(B.clientX - tt.x, B.clientY - tt.y) : 0) > 5 || Y - H > 4 || T - L > 4;
      if (_) {
        if (!rt)
          wt(), e({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (gt) {
          const ut = [];
          for (const [Bt, j] of Object.entries(it.nodes))
            Bt !== gt.nodeId && j.x < Y && j.x + j.width > H && j.y < T && j.y + j.height > L && ut.push(Bt);
          ut.length > 0 && Yt(gt, ut);
        }
      } else if (rt) {
        const ut = [];
        for (const [Bt, j] of Object.entries(it.nodes))
          j.x < Y && j.x + j.width > H && j.y < T && j.y + j.height > L && ut.push(Bt);
        for (const [Bt, j] of Object.entries(it.containers))
          j.x < Y && j.x + j.width > H && j.y < T && j.y + j.height > L && ut.push(Bt);
        e({ type: "SELECTION_CHANGE", payload: { selectedIds: ut } });
      }
      kt(null), Xt.current = null;
    }
    !_ && at && Ft(B);
  }, xe = r ?? (i == null ? void 0 : i.mode) === "flow", He = (m ?? r ?? (i == null ? void 0 : i.mode) === "flow") && !_, Ye = Object.values(A.containers), De = n === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", ve = Jt(() => ({
    outline: "none",
    ...dg(t),
    ...I
  }), [t, I]);
  return /* @__PURE__ */ et(
    "div",
    {
      ref: D,
      className: `sysflow-canvas ${De} ${_ ? "sysflow-drawing-edge" : ""} ${G}`,
      "data-theme": n,
      style: ve,
      onWheel: N,
      onPointerDown: Ze,
      onPointerMove: Le,
      onPointerUp: ke,
      onPointerLeave: () => {
        v === "always" && !at && !It && !gt && (Pt.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ W(
          gg,
          {
            graph: A,
            registerMeasureElement: yt,
            nodeTypes: w,
            containerTypes: f
          }
        ),
        _ && /* @__PURE__ */ W(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (B) => B.stopPropagation(),
            children: /* @__PURE__ */ W("span", { children: gt ? `Source: "${((oe = A.nodes[gt.nodeId]) == null ? void 0 : oe.label) || gt.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
          }
        ),
        /* @__PURE__ */ et(
          "div",
          {
            className: "sysflow-controls-panel",
            onPointerDown: (B) => B.stopPropagation(),
            children: [
              /* @__PURE__ */ W("button", { onClick: Ct, className: "sysflow-control-btn", title: "Zoom In (+)", children: "+" }),
              /* @__PURE__ */ W("button", { onClick: ft, className: "sysflow-control-btn", title: "Zoom Out (-)", children: "−" }),
              /* @__PURE__ */ et(
                "button",
                {
                  onClick: R,
                  className: "sysflow-control-btn",
                  title: "Reset Zoom (0)",
                  children: [
                    Math.round(E.zoom * 100),
                    "%"
                  ]
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ et(
          "div",
          {
            className: "sysflow-viewport",
            style: {
              transform: `translate(${E.x}px, ${E.y}px) scale(${E.zoom})`
            },
            children: [
              It && /* @__PURE__ */ W(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: `${Math.min(It.startX, It.currentX)}px`,
                    top: `${Math.min(It.startY, It.currentY)}px`,
                    width: `${Math.abs(It.currentX - It.startX)}px`,
                    height: `${Math.abs(It.currentY - It.startY)}px`,
                    backgroundColor: "color-mix(in srgb, var(--sysflow-node-selected, #aa9460) 15%, transparent)",
                    border: "1px dashed var(--sysflow-node-selected, #aa9460)",
                    borderRadius: "2px",
                    pointerEvents: "none",
                    zIndex: 90
                  }
                }
              ),
              _ && Dt && Tt && /* @__PURE__ */ et("svg", { className: "sysflow-edge-layer", style: { pointerEvents: "none", zIndex: 80 }, children: [
                /* @__PURE__ */ W(
                  "line",
                  {
                    x1: Dt.x,
                    y1: Dt.y,
                    x2: Tt.x,
                    y2: Tt.y,
                    stroke: "var(--sysflow-edge-selected, #38bdf8)",
                    strokeWidth: 2,
                    strokeDasharray: "6 4"
                  }
                ),
                /* @__PURE__ */ W(
                  "circle",
                  {
                    cx: Dt.x,
                    cy: Dt.y,
                    r: 4,
                    fill: "var(--sysflow-edge-selected, #38bdf8)"
                  }
                )
              ] }),
              /* @__PURE__ */ W(
                "div",
                {
                  className: "sysflow-containers-layer",
                  style: { position: "absolute", zIndex: 1, pointerEvents: "none" },
                  children: Ye.map((B) => {
                    const H = it.containers[B.id];
                    if (!H) return null;
                    const L = Object.values(A.nodes).some((Y) => Y.parentId === B.id) || Object.values(A.containers).some((Y) => Y.parentId === B.id);
                    return /* @__PURE__ */ W(
                      sg,
                      {
                        container: B,
                        layout: H,
                        selected: C.includes(B.id),
                        isHovered: ye === B.id,
                        hasChildren: L,
                        customRenderer: B.type ? f == null ? void 0 : f[B.type] : void 0,
                        onToggleCollapse: (Y, T) => {
                          _ || e({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: Y, collapsed: T }
                          });
                        },
                        onPointerDown: (Y, T) => {
                          if (_) {
                            T.stopPropagation();
                            return;
                          }
                          ge(Y, T);
                        },
                        onMouseEnter: () => {
                        },
                        onMouseLeave: () => {
                        },
                        onClick: (Y) => {
                          Y.stopPropagation(), !_ && e({
                            type: "SELECTION_CHANGE",
                            payload: { selectedIds: [B.id] }
                          });
                        }
                      },
                      B.id
                    );
                  })
                }
              ),
              /* @__PURE__ */ W(
                Ig,
                {
                  graph: A,
                  layout: it,
                  selectedIds: C,
                  direction: g,
                  showArrows: u,
                  routing: h,
                  portOptions: bt,
                  enableEdgeQuickAdd: He,
                  onInsertNodeOnEdge: pe,
                  onEdgeClick: (B) => {
                    _ || e({ type: "SELECTION_CHANGE", payload: { selectedIds: [B] } });
                  }
                }
              ),
              /* @__PURE__ */ W(
                "div",
                {
                  className: "sysflow-nodes-layer",
                  style: { position: "absolute", zIndex: 10, pointerEvents: "none" },
                  children: Object.values(A.nodes).map((B) => {
                    const H = it.nodes[B.id];
                    return H ? /* @__PURE__ */ W(
                      ng,
                      {
                        node: B,
                        layout: H,
                        direction: g,
                        edges: A.edges,
                        portOptions: bt,
                        selected: C.includes(B.id),
                        isDrawingEdge: _,
                        isDrawingSource: (gt == null ? void 0 : gt.nodeId) === B.id,
                        customRenderer: B.type ? w == null ? void 0 : w[B.type] : void 0,
                        enableQuickAdd: xe,
                        onAddConnectedNode: Ge,
                        onPointerDown: ge,
                        onMouseEnter: () => {
                        },
                        onMouseLeave: () => {
                        },
                        onClick: (L) => {
                          if (L.stopPropagation(), _) {
                            Se(B, L.clientX, L.clientY);
                            return;
                          }
                          e({
                            type: "SELECTION_CHANGE",
                            payload: { selectedIds: [B.id] }
                          }), s == null || s(B.id, B);
                        }
                      },
                      B.id
                    ) : null;
                  })
                }
              ),
              !_ && at && /* @__PURE__ */ W(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${at.ghostPosition.x}px, ${at.ghostPosition.y}px)`,
                    width: `${((ne = lt.get(at.draggedEntity.id)) == null ? void 0 : ne.width) || 200}px`,
                    height: `${((se = lt.get(at.draggedEntity.id)) == null ? void 0 : se.height) || 64}px`
                  },
                  children: /* @__PURE__ */ W("div", { style: { padding: "8px 12px", fontWeight: 600 }, children: at.draggedEntity.label })
                }
              )
            ]
          }
        ),
        q && /* @__PURE__ */ W(
          "div",
          {
            className: "sysflow-port-modal-backdrop",
            onPointerDown: (B) => B.stopPropagation(),
            onClick: (B) => {
              B.stopPropagation(), ht(null);
            },
            children: /* @__PURE__ */ et(
              "div",
              {
                className: "sysflow-port-modal",
                onClick: (B) => B.stopPropagation(),
                children: [
                  /* @__PURE__ */ et("div", { className: "sysflow-port-modal-header", children: [
                    /* @__PURE__ */ W("h4", { style: { margin: 0, fontSize: 15 }, children: q.role === "source" ? "Select Source Port" : "Select Destination Port" }),
                    /* @__PURE__ */ et("span", { style: { fontSize: 12, color: "var(--sysflow-node-subtext)" }, children: [
                      "Node: ",
                      /* @__PURE__ */ W("strong", { children: q.node.label }),
                      q.remainingDestNodeIds && q.remainingDestNodeIds.length > 0 && /* @__PURE__ */ et(_t, { children: [
                        " (",
                        q.remainingDestNodeIds.length,
                        " more queued)"
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ W("div", { className: "sysflow-port-modal-list", children: q.candidatePorts.map((B) => {
                    var H;
                    return /* @__PURE__ */ et(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-port-modal-option",
                        onClick: () => Ke(B),
                        children: [
                          /* @__PURE__ */ W("span", { style: { fontWeight: 600 }, children: B.label }),
                          /* @__PURE__ */ et("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                            B.side ? `side: ${B.side}` : B.id,
                            (H = B.data) != null && H.busWidth ? ` • ${String(B.data.busWidth)}` : ""
                          ] })
                        ]
                      },
                      B.id
                    );
                  }) }),
                  /* @__PURE__ */ et("div", { className: "sysflow-port-modal-footer", children: [
                    q.role === "destination" && q.remainingDestNodeIds && q.remainingDestNodeIds.length > 0 && /* @__PURE__ */ W(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => {
                          const B = q.source, H = q.remainingDestNodeIds;
                          ht(null), Yt(B, H);
                        },
                        children: "Skip Node"
                      }
                    ),
                    /* @__PURE__ */ W(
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
  ag as EdgeRewireStrategy,
  sg as GraphContainer,
  Ig as GraphEdgeLayer,
  ng as GraphNode,
  og as GraphPortLayer,
  Ue as ReparentStrategy,
  Oe as SugiyamaEngine,
  Bg as SysFlowCanvas,
  Je as WorkerBridge,
  Nt as computeEntityPortLocations,
  Ce as pruneDanglingEdges,
  ue as resolveEffectiveEntityId,
  dg as themeTokensToStyle,
  $e as useCanvasTransform,
  qe as useDragGesture,
  ug as useGraphHistory,
  _e as useMeasurement
};
