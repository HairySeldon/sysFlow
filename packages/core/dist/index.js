var Je = Object.defineProperty;
var Ue = (c, t, g) => t in c ? Je(c, t, { enumerable: !0, configurable: !0, writable: !0, value: g }) : c[t] = g;
var Mt = (c, t, g) => Ue(c, typeof t != "symbol" ? t + "" : t, g);
import { useState as ct, useRef as it, useCallback as O, useEffect as Kt, useMemo as ne } from "react";
import { jsxs as et, jsx as Q, Fragment as Ie } from "react/jsx-runtime";
function $e(c, t, g, l) {
  const I = (r) => {
    const d = g.find(
      (A) => A.sourceId === t && A.sourcePortId === r || A.targetId === t && A.targetPortId === r
    );
    if (!d) return null;
    const e = d.sourceId === t ? d.targetId : d.sourceId, o = l[e];
    return o ? { x: o.x + o.width / 2, y: o.y + o.height / 2 } : null;
  };
  ["left", "right"].forEach((r) => {
    c[r].sort((d, e) => {
      var m, w;
      const o = ((m = I(d.id)) == null ? void 0 : m.y) ?? 0, A = ((w = I(e.id)) == null ? void 0 : w.y) ?? 0;
      return o - A;
    });
  }), ["top", "bottom"].forEach((r) => {
    c[r].sort((d, e) => {
      var m, w;
      const o = ((m = I(d.id)) == null ? void 0 : m.x) ?? 0, A = ((w = I(e.id)) == null ? void 0 : w.x) ?? 0;
      return o - A;
    });
  });
}
function _e(c, t, g, l, I, r) {
  if (!I || !r)
    return g ? "left" : "right";
  const d = l.find(
    (w) => g ? w.targetId === c && w.targetPortId === t : w.sourceId === c && w.sourcePortId === t
  );
  if (!d) return g ? "left" : "right";
  const e = g ? d.sourceId : d.targetId, o = I[e];
  if (!o) return g ? "left" : "right";
  const A = o.x + o.width / 2 - (r.x + r.width / 2), m = o.y + o.height / 2 - (r.y + r.height / 2);
  return Math.abs(A) > Math.abs(m) ? A > 0 ? "right" : "left" : m > 0 ? "bottom" : "top";
}
function Tt(c, t, g = "LR", l, I) {
  const r = /* @__PURE__ */ new Map();
  if (!c || !t || !c.ports || c.ports.length === 0)
    return r;
  const d = (I == null ? void 0 : I.direction) || g, e = d === "TB" || d === "BT", o = (I == null ? void 0 : I.mode) || (e ? "strict-flow" : "perimeter-optimized"), A = l ? Array.isArray(l) ? l : Object.values(l) : [], m = {
    left: [],
    right: [],
    top: [],
    bottom: []
  }, w = new Set(
    A.filter((f) => f.targetId === c.id).map((f) => f.targetPortId)
  );
  new Set(
    A.filter((f) => f.sourceId === c.id).map((f) => f.sourcePortId)
  ), c.ports.forEach((f) => {
    let K = f.side || "auto";
    if (K !== "auto") {
      m[K].push(f);
      return;
    }
    if (o === "strict-flow") {
      const v = w.has(f.id) || f.label.toLowerCase().includes("in");
      switch (d) {
        case "BT":
          K = v ? "bottom" : "top";
          break;
        case "TB":
          K = v ? "top" : "bottom";
          break;
        case "RL":
          K = v ? "right" : "left";
          break;
        case "LR":
        default:
          K = v ? "left" : "right";
          break;
      }
    } else
      K = _e(
        c.id,
        f.id,
        w.has(f.id),
        A,
        I == null ? void 0 : I.nodeLayouts,
        t
      );
    m[K].push(f);
  }), o === "perimeter-optimized" && (I != null && I.nodeLayouts) && $e(m, c.id, A, I.nodeLayouts);
  const G = (f, K) => {
    const v = f.length;
    f.forEach((s, n) => {
      let u = 0, i = 0;
      K === "left" || K === "right" ? (i = t.height / (v + 1) * (n + 1), u = K === "left" ? 0 : t.width) : (u = t.width / (v + 1) * (n + 1), i = K === "top" ? 0 : t.height), r.set(s.id, {
        portId: s.id,
        side: K,
        localX: u,
        localY: i,
        worldX: t.x + u,
        worldY: t.y + i
      });
    });
  };
  return G(m.left, "left"), G(m.right, "right"), G(m.top, "top"), G(m.bottom, "bottom"), r;
}
function fe(c) {
  const t = {}, g = (l) => {
    var r;
    const I = c.nodes[l];
    return new Set(((r = I == null ? void 0 : I.ports) == null ? void 0 : r.map((d) => d.id)) || []);
  };
  for (const [l, I] of Object.entries(c.edges)) {
    const r = g(I.sourceId), d = g(I.targetId), e = r.has(I.sourcePortId), o = d.has(I.targetPortId);
    e && o && (t[l] = I);
  }
  return {
    ...c,
    edges: t
  };
}
class Ge {
  /**
   * Brandes-Kopf secondary-axis coordinate assignment.
   * Returns top-left secondary-axis coordinates for every node (including dummies).
   */
  static assignBrandesKopf(t) {
    const { layers: g, adjList: l, inAdjList: I, dummyIds: r, getBreadth: d, secondaryGap: e } = t, o = /* @__PURE__ */ new Map();
    if (g.length === 0) return o;
    const A = /* @__PURE__ */ new Map();
    g.forEach((u) => u.forEach((i, y) => A.set(i, y)));
    const m = (u, i) => r.has(u) && r.has(i), w = /* @__PURE__ */ new Set();
    for (let u = 0; u < g.length - 1; u++) {
      const i = g[u], y = g[u + 1];
      let S = 0, k = 0;
      for (let B = 0; B < y.length; B++) {
        const Z = y[B];
        let h = null;
        if (r.has(Z)) {
          for (const p of I.get(Z) || [])
            if (m(p, Z)) {
              h = p;
              break;
            }
        }
        if (B === y.length - 1 || h !== null) {
          const p = h !== null ? A.get(h) : i.length - 1;
          for (let a = k; a <= B; a++) {
            const b = y[a];
            for (const D of I.get(b) || []) {
              const X = A.get(D);
              X !== void 0 && (X < S || X > p) && !m(D, b) && w.add(`${D}->${b}`);
            }
          }
          k = B + 1, S = p;
        }
      }
    }
    const G = (u, i) => w.has(`${u}->${i}`) || w.has(`${i}->${u}`), f = (u, i) => d(u) / 2 + e + d(i) / 2, K = (u, i) => {
      const y = u === "down" ? [...g] : [...g].reverse(), S = i === "left" ? y : y.map((Y) => [...Y].reverse()), k = u === "down" ? I : l, B = /* @__PURE__ */ new Map(), Z = /* @__PURE__ */ new Map();
      S.forEach((Y, N) => {
        Y.forEach((F, j) => {
          B.set(F, j), Z.set(F, N);
        });
      });
      const h = /* @__PURE__ */ new Map(), p = /* @__PURE__ */ new Map();
      for (const Y of S)
        for (const N of Y)
          h.set(N, N), p.set(N, N);
      for (let Y = 1; Y < S.length; Y++) {
        const N = new Set(S[Y - 1]);
        let F = -1;
        for (const j of S[Y]) {
          const It = Array.from(k.get(j) || []).filter(($) => N.has($)).sort(($, _) => B.get($) - B.get(_)), dt = It.length;
          if (dt === 0) continue;
          const J = Math.floor((dt - 1) / 2), lt = Math.floor(dt / 2), Bt = J === lt ? [J] : [J, lt];
          for (const $ of Bt) {
            const _ = It[$], bt = B.get(_);
            if (p.get(j) === j && !G(_, j) && F < bt) {
              p.set(_, j), h.set(j, h.get(_)), p.set(j, h.get(j)), F = bt;
              break;
            }
          }
        }
      }
      const a = /* @__PURE__ */ new Map(), b = /* @__PURE__ */ new Map(), D = /* @__PURE__ */ new Map(), X = /* @__PURE__ */ new Map();
      for (const Y of S)
        for (const N of Y)
          a.set(N, N), b.set(N, 1 / 0), h.get(N) === N && X.set(N, /* @__PURE__ */ new Set());
      const M = (Y) => {
        if (D.has(Y)) return;
        D.set(Y, 0);
        let N = Y;
        do {
          const F = B.get(N);
          if (F > 0) {
            const j = S[Z.get(N)][F - 1], It = h.get(j);
            M(It), a.get(Y) === Y && a.set(Y, a.get(It));
            const dt = f(j, N);
            D.set(Y, Math.max(D.get(Y), D.get(It) + dt)), It !== Y && X.get(It).add(Y);
          }
          N = p.get(N);
        } while (N !== Y);
      };
      for (const Y of S)
        for (const N of Y)
          h.get(N) === N && M(N);
      const E = Array.from(X.keys()), H = /* @__PURE__ */ new Set(), T = [], W = (Y) => {
        if (!H.has(Y)) {
          H.add(Y);
          for (const N of X.get(Y) || []) W(N);
          T.push(Y);
        }
      };
      for (const Y of E) W(Y);
      for (const Y of T) {
        if (X.get(Y).size === 0) continue;
        let N = 1 / 0, F = Y;
        do {
          const j = S[Z.get(F)], It = B.get(F);
          if (It < j.length - 1) {
            const dt = j[It + 1], J = h.get(dt);
            if (J !== Y) {
              const lt = D.get(J) - D.get(Y) - f(F, dt);
              N = Math.min(N, lt);
            }
          }
          F = p.get(F);
        } while (F !== Y);
        N > 0 && Number.isFinite(N) && (a.get(Y) !== Y || E.every((j) => !X.get(j).has(Y))) && D.set(Y, D.get(Y) + N);
      }
      const V = /* @__PURE__ */ new Map();
      for (const Y of S)
        for (const N of Y) {
          const F = D.get(h.get(N));
          V.set(N, i === "left" ? F : -F);
        }
      return V;
    }, v = [
      { centers: K("down", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: K("down", "right"), hDir: "right", minL: 0, maxR: 0 },
      { centers: K("up", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: K("up", "right"), hDir: "right", minL: 0, maxR: 0 }
    ];
    let s = 1 / 0, n = v[0];
    for (const u of v) {
      let i = 1 / 0, y = -1 / 0;
      for (const [k, B] of u.centers.entries()) {
        const Z = d(k) / 2;
        i = Math.min(i, B - Z), y = Math.max(y, B + Z);
      }
      u.minL = i, u.maxR = y;
      const S = y - i;
      S < s && (s = S, n = u);
    }
    for (const u of v) {
      const i = u.hDir === "left" ? n.minL - u.minL : n.maxR - u.maxR;
      if (i !== 0)
        for (const [y, S] of u.centers.entries())
          u.centers.set(y, S + i);
    }
    for (const u of g)
      for (const i of u) {
        const y = v.map((k) => k.centers.get(i)).sort((k, B) => k - B), S = (y[1] + y[2]) / 2;
        o.set(i, S - d(i) / 2);
      }
    return o;
  }
  static assignDynamicPortSides(t, g, l) {
    var r, d;
    const I = (e) => g[e] || l[e];
    for (const e of Object.values(t.edges)) {
      const o = I(e.sourceId), A = I(e.targetId);
      if (!o || !A) continue;
      const m = t.nodes[e.sourceId] || t.containers[e.sourceId], w = t.nodes[e.targetId] || t.containers[e.targetId], G = A.x + A.width / 2 - (o.x + o.width / 2), f = A.y + A.height / 2 - (o.y + o.height / 2), K = Math.abs(G) > Math.abs(f) * 1.25, v = (r = m == null ? void 0 : m.ports) == null ? void 0 : r.find((n) => n.id === e.sourcePortId);
      v && (!v.side || v.side === "auto") && (K ? v.side = G >= 0 ? "right" : "left" : v.side = f >= 0 ? "bottom" : "top");
      const s = (d = w == null ? void 0 : w.ports) == null ? void 0 : d.find((n) => n.id === e.targetPortId);
      s && (!s.side || s.side === "auto") && (K ? s.side = G >= 0 ? "left" : "right" : s.side = f >= 0 ? "top" : "bottom");
    }
  }
}
const ye = 22, he = 18, Be = 38, oe = 210, we = 36, qe = 180, tg = 54, be = 260, me = 160;
class ie {
  static execute(t, g, l) {
    var s;
    const I = {}, r = {}, d = (n) => {
      var y, S, k, B, Z;
      const u = !!t.containers[n], i = !!((y = t.containers[n]) != null && y.collapsed);
      return u && i ? { width: oe, height: we } : u && !i ? {
        width: ((S = l.get(n)) == null ? void 0 : S.width) || be,
        height: ((k = l.get(n)) == null ? void 0 : k.height) || me
      } : {
        width: ((B = l.get(n)) == null ? void 0 : B.width) || qe,
        height: ((Z = l.get(n)) == null ? void 0 : Z.height) || tg
      };
    }, e = /* @__PURE__ */ new Map();
    for (const [n, u] of Object.entries(t.nodes)) {
      const i = u.parentId ?? null;
      e.has(i) || e.set(i, []), e.get(i).push(n);
    }
    for (const [n, u] of Object.entries(t.containers)) {
      const i = u.parentId ?? null;
      e.has(i) || e.set(i, []), e.get(i).push(n);
    }
    const o = ie.getContainerDepths(t), A = Object.keys(t.containers).sort(
      (n, u) => (o.get(u) || 0) - (o.get(n) || 0)
    ), m = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Map(), G = (n) => m.has(n) ? m.get(n) : d(n);
    for (const n of A) {
      if (!!((s = t.containers[n]) != null && s.collapsed)) {
        m.set(n, {
          width: oe,
          height: we
        });
        continue;
      }
      const i = e.get(n) || [];
      if (i.length === 0) {
        m.set(n, {
          width: be,
          height: me
        });
        continue;
      }
      const y = g.arrange(n, i, t, G);
      for (const B of y.boxes)
        w.set(B.id, B);
      const S = Math.max(y.width + ye * 2, oe), k = y.height + Be + he * 2;
      m.set(n, { width: S, height: k });
    }
    const f = e.get(null) || [];
    let K = [];
    f.length > 0 && (K = g.arrange(null, f, t, G).boxes.map((u) => ({
      ...u,
      localX: u.localX + 60,
      localY: u.localY + 60
    })));
    const v = (n, u, i, y, S) => {
      var Z;
      const k = !!t.containers[n], B = { id: n, x: u, y: i, width: y, height: S };
      if (k) {
        if (r[n] = B, (Z = t.containers[n]) != null && Z.collapsed) return;
        const h = u + ye, p = i + Be + he, a = e.get(n) || [];
        for (const b of a) {
          const D = w.get(b);
          D && v(
            b,
            h + D.localX,
            p + D.localY,
            D.width,
            D.height
          );
        }
      } else
        I[n] = B;
    };
    for (const n of K)
      v(n.id, n.localX, n.localY, n.width, n.height);
    return Ge.assignDynamicPortSides(t, I, r), { nodes: I, containers: r };
  }
  static getContainerDepths(t) {
    const g = /* @__PURE__ */ new Map(), l = (I) => {
      var e;
      if (g.has(I)) return g.get(I);
      const r = (e = t.containers[I]) == null ? void 0 : e.parentId;
      if (!r || !t.containers[r])
        return g.set(I, 0), 0;
      const d = 1 + l(r);
      return g.set(I, d), d;
    };
    for (const I of Object.keys(t.containers))
      l(I);
    return g;
  }
}
class Ce {
  static decouple(t, g) {
    const l = Object.values(t.edges).filter(
      (I) => g.has(I.sourceId) && g.has(I.targetId)
    );
    return Ce.decoupleSubgraph(Array.from(g), l);
  }
  static decoupleSubgraph(t, g) {
    const l = new Set(t), I = /* @__PURE__ */ new Map();
    for (const A of t)
      I.set(A, /* @__PURE__ */ new Set());
    for (const A of g)
      A.sourceId !== A.targetId && l.has(A.sourceId) && l.has(A.targetId) && I.get(A.sourceId).add(A.targetId);
    const r = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set(), o = (A) => {
      r.add(A), d.add(A);
      const m = Array.from(I.get(A) || []);
      for (const w of m)
        r.has(w) ? d.has(w) && (I.get(A).delete(w), I.get(w).add(A), e.add(`${A}->${w}`)) : o(w);
      d.delete(A);
    };
    for (const A of t)
      r.has(A) || o(A);
    return {
      adjList: I,
      reversedEdges: e,
      allEntityIds: [...t]
    };
  }
}
class eg {
  static assignLayers(t, g, l = "asap") {
    var d;
    const I = /* @__PURE__ */ new Map();
    if (l === "alap") {
      const e = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
      for (const G of t)
        e.set(G, 0), o.set(G, []);
      for (const [G, f] of g.entries()) {
        e.set(G, f.size);
        for (const K of f)
          (d = o.get(K)) == null || d.push(G);
      }
      const A = /* @__PURE__ */ new Map(), m = t.filter((G) => (e.get(G) || 0) === 0);
      for (const G of m) A.set(G, 0);
      for (; m.length > 0; ) {
        const G = m.shift(), f = A.get(G) || 0;
        for (const K of o.get(G) || []) {
          A.set(K, Math.max(A.get(K) || 0, f + 1));
          const v = (e.get(K) || 1) - 1;
          e.set(K, v), v === 0 && m.push(K);
        }
      }
      let w = 0;
      for (const G of A.values()) w = Math.max(w, G);
      for (const G of t) {
        const f = A.get(G) ?? w;
        I.set(G, w - f);
      }
    } else {
      const e = /* @__PURE__ */ new Map();
      for (const A of t) e.set(A, 0);
      for (const A of g.values())
        for (const m of A)
          e.set(m, (e.get(m) || 0) + 1);
      const o = [];
      for (const A of t)
        (e.get(A) || 0) === 0 && (I.set(A, 0), o.push(A));
      for (; o.length > 0; ) {
        const A = o.shift(), m = I.get(A) || 0;
        for (const w of g.get(A) || []) {
          I.set(w, Math.max(I.get(w) ?? 0, m + 1));
          const G = (e.get(w) || 1) - 1;
          e.set(w, G), G === 0 && o.push(w);
        }
      }
      for (const A of t)
        I.has(A) || I.set(A, 0);
    }
    const r = /* @__PURE__ */ new Map();
    for (const [e, o] of I.entries())
      r.has(o) || r.set(o, []), r.get(o).push(e);
    return r;
  }
}
class st {
  static minimizeCrossings(t, g, l = 6, I) {
    const r = Array.from(t.keys()).sort((f, K) => f - K);
    if (r.length <= 1) return t;
    const d = /* @__PURE__ */ new Map();
    for (const [f, K] of g.entries())
      for (const v of K)
        d.has(v) || d.set(v, /* @__PURE__ */ new Set()), d.get(v).add(f);
    const e = (f) => {
      const K = /* @__PURE__ */ new Map();
      for (const [v, s] of f.entries()) K.set(v, [...s]);
      return K;
    }, o = (f, K) => {
      for (let v = 0; v < K; v++) {
        for (let s = 1; s < r.length; s++) {
          const n = f.get(r[s - 1]), u = f.get(r[s]), i = /* @__PURE__ */ new Map();
          n.forEach((y, S) => i.set(y, S)), st.sortLayerNodes(u, d, i, I), st.transposeLayer(u, i, d, !0, I);
        }
        for (let s = r.length - 2; s >= 0; s--) {
          const n = f.get(r[s + 1]), u = f.get(r[s]), i = /* @__PURE__ */ new Map();
          n.forEach((y, S) => i.set(y, S)), st.sortLayerNodes(u, g, i, I), st.transposeLayer(u, i, g, !1, I);
        }
      }
    };
    let A = e(t), m = st.countTotalCrossings(A, r, g);
    if (m === 0) return A;
    const w = e(A);
    o(w, l);
    const G = st.countTotalCrossings(w, r, g);
    if (G < m && (A = e(w), m = G), m === 0) return A;
    for (let f = 0; f < r.length && m > 0; f++) {
      const K = r[f], v = A.get(K);
      for (let s = 0; s < v.length - 1 && m > 0; s++) {
        if (!st.canSwap(v[s], v[s + 1], I)) continue;
        const n = e(A), u = n.get(K);
        [u[s], u[s + 1]] = [u[s + 1], u[s]];
        const i = st.countLocalCrossings(A, r, f, g, d);
        if (st.countLocalCrossings(n, r, f, g, d) > i) continue;
        o(n, 4);
        const S = st.countTotalCrossings(n, r, g);
        if (S < m) {
          A = e(n), m = S, f = -1;
          break;
        }
      }
    }
    return A;
  }
  static canSwap(t, g, l) {
    var d, e, o, A;
    if (!l || Object.keys(l.containers).length === 0) return !0;
    const I = ((d = l.nodes[t]) == null ? void 0 : d.parentId) ?? ((e = l.containers[t]) == null ? void 0 : e.parentId) ?? null, r = ((o = l.nodes[g]) == null ? void 0 : o.parentId) ?? ((A = l.containers[g]) == null ? void 0 : A.parentId) ?? null;
    return I === r;
  }
  static transposeLayer(t, g, l, I, r) {
    let d = !0;
    for (; d; ) {
      d = !1;
      for (let e = 0; e < t.length - 1; e++) {
        const o = t[e], A = t[e + 1];
        if (!st.canSwap(o, A, r)) continue;
        const m = st.pairCrossings(o, A, l, g);
        st.pairCrossings(A, o, l, g) < m && (t[e] = A, t[e + 1] = o, d = !0);
      }
    }
  }
  static pairCrossings(t, g, l, I) {
    const r = [];
    for (const o of l.get(t) || []) {
      const A = I.get(o);
      A !== void 0 && r.push(A);
    }
    const d = [];
    for (const o of l.get(g) || []) {
      const A = I.get(o);
      A !== void 0 && d.push(A);
    }
    let e = 0;
    for (const o of r)
      for (const A of d)
        o > A && e++;
    return e;
  }
  static countLocalCrossings(t, g, l, I, r) {
    let d = 0;
    return l > 0 && (d += st.countBilayerCrossings(
      t.get(g[l - 1]),
      t.get(g[l]),
      I
    )), l < g.length - 1 && (d += st.countBilayerCrossings(
      t.get(g[l]),
      t.get(g[l + 1]),
      I
    )), d;
  }
  static countTotalCrossings(t, g, l) {
    let I = 0;
    for (let r = 0; r < g.length - 1; r++)
      I += st.countBilayerCrossings(
        t.get(g[r]),
        t.get(g[r + 1]),
        l
      );
    return I;
  }
  static countBilayerCrossings(t, g, l) {
    const I = /* @__PURE__ */ new Map();
    g.forEach((e, o) => I.set(e, o));
    const r = [];
    t.forEach((e, o) => {
      for (const A of l.get(e) || []) {
        const m = I.get(A);
        m !== void 0 && r.push([o, m]);
      }
    }), r.sort((e, o) => e[0] !== o[0] ? e[0] - o[0] : e[1] - o[1]);
    let d = 0;
    for (let e = 0; e < r.length; e++)
      for (let o = e + 1; o < r.length; o++)
        r[o][1] < r[e][1] && d++;
    return d;
  }
  static sortLayerNodes(t, g, l, I) {
    var m, w, G;
    const r = /* @__PURE__ */ new Map();
    if (t.forEach((f, K) => r.set(f, K)), !I || Object.keys(I.containers).length === 0) {
      const f = /* @__PURE__ */ new Map();
      for (const K of t)
        f.set(K, st.getBarycenter(K, g, l, r.get(K)));
      t.sort((K, v) => f.get(K) - f.get(v) || r.get(K) - r.get(v));
      return;
    }
    const d = /* @__PURE__ */ new Map();
    for (const f of t)
      d.set(
        f,
        st.getBarycenter(f, g, l, r.get(f))
      );
    const e = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map();
    for (const f of t) {
      const K = d.get(f) ?? 0;
      let v = ((m = I.nodes[f]) == null ? void 0 : m.parentId) ?? ((w = I.containers[f]) == null ? void 0 : w.parentId);
      for (; v; )
        e.set(v, (e.get(v) || 0) + K), o.set(v, (o.get(v) || 0) + 1), v = (G = I.containers[v]) == null ? void 0 : G.parentId;
    }
    const A = (f) => {
      if (I.containers[f]) {
        const K = o.get(f) || 0;
        return K === 0 ? 0 : (e.get(f) || 0) / K;
      }
      return d.get(f) ?? 0;
    };
    t.sort((f, K) => {
      const v = st.getAncestorPath(f, I), s = st.getAncestorPath(K, I);
      let n = 0;
      for (; n < v.length && n < s.length && v[n] === s[n]; )
        n++;
      const u = v[n] ?? f, i = s[n] ?? K, y = A(u) - A(i);
      return Math.abs(y) > 1e-5 ? y : r.get(f) - r.get(K) || u.localeCompare(i);
    });
  }
  static getAncestorPath(t, g) {
    var r, d, e;
    const l = [t];
    let I = ((r = g.nodes[t]) == null ? void 0 : r.parentId) ?? ((d = g.containers[t]) == null ? void 0 : d.parentId);
    for (; I; )
      l.unshift(I), I = (e = g.containers[I]) == null ? void 0 : e.parentId;
    return l;
  }
  static getBarycenter(t, g, l, I) {
    const r = g.get(t);
    if (!r || r.size === 0) return I;
    let d = 0, e = 0;
    for (const o of r)
      l.has(o) && (d += l.get(o), e++);
    return e === 0 ? I : d / e;
  }
}
const gg = 70, se = 28;
class ng {
  constructor(t = {}) {
    this.options = t;
  }
  arrange(t, g, l, I) {
    if (g.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const r = this.options.direction ?? "TB", d = r === "TB" || r === "BT", e = r === "BT" || r === "RL", o = new Set(g), A = [], m = /* @__PURE__ */ new Set();
    for (const E of Object.values(l.edges)) {
      const H = this.resolveToDirectChild(E.sourceId, o, l), T = this.resolveToDirectChild(E.targetId, o, l);
      if (H && T && H !== T) {
        const W = `${H}->${T}`;
        m.has(W) || (m.add(W), A.push({ sourceId: H, targetId: T }));
      }
    }
    const { adjList: w } = Ce.decoupleSubgraph(g, A), G = eg.assignLayers(g, w, e ? "alap" : "asap"), f = /* @__PURE__ */ new Map();
    for (const [E, H] of G.entries())
      for (const T of H) f.set(T, E);
    const K = /* @__PURE__ */ new Set(), v = /* @__PURE__ */ new Map(), s = /* @__PURE__ */ new Map(), n = (E) => {
      v.has(E) || v.set(E, /* @__PURE__ */ new Set()), s.has(E) || s.set(E, /* @__PURE__ */ new Set());
    };
    for (const E of g) n(E);
    let u = 0;
    for (const [E, H] of w.entries()) {
      const T = f.get(E);
      for (const W of H) {
        const V = f.get(W);
        if (V - T <= 1)
          v.get(E).add(W), s.get(W).add(E);
        else {
          let Y = E;
          const N = u++;
          for (let F = T + 1; F < V; F++) {
            const j = `__dummy_${N}_${F}`;
            K.add(j), n(j), G.has(F) || G.set(F, []), G.get(F).push(j), f.set(j, F), v.get(Y).add(j), s.get(j).add(Y), Y = j;
          }
          v.get(Y).add(W), s.get(W).add(Y);
        }
      }
    }
    const i = st.minimizeCrossings(G, v, 6), y = Array.from(i.keys()).sort((E, H) => E - H), S = y.map((E) => i.get(E)), k = Math.max(0, (this.options.channelSpacing ?? se) - se), B = (E) => {
      if (K.has(E)) return k;
      const H = I(E);
      return d ? H.width : H.height;
    }, Z = Ge.assignBrandesKopf({
      layers: S,
      adjList: v,
      inAdjList: s,
      dummyIds: K,
      getBreadth: B,
      secondaryGap: se
    });
    let h = 1 / 0;
    for (const E of g) {
      const H = Z.get(E);
      H !== void 0 && (h = Math.min(h, H));
    }
    const p = Number.isFinite(h) && h !== 0 ? -h : 0, a = e ? [...y].reverse() : y, b = [];
    let D = 0;
    for (const E of a) {
      const H = (i.get(E) || []).filter((W) => !K.has(W));
      if (H.length === 0) continue;
      let T = 0;
      for (const W of H) {
        const V = I(W), Y = d ? V.height : V.width, N = (Z.get(W) ?? 0) + p;
        b.push({
          id: W,
          localX: d ? N : D,
          localY: d ? D : N,
          width: V.width,
          height: V.height
        }), T = Math.max(T, Y);
      }
      D += T + gg;
    }
    const X = Math.max(...b.map((E) => E.localX + E.width), 0), M = Math.max(...b.map((E) => E.localY + E.height), 0);
    return { width: X, height: M, boxes: b };
  }
  resolveToDirectChild(t, g, l) {
    var r, d;
    let I = t;
    for (; I; ) {
      if (g.has(I)) return I;
      I = ((r = l.nodes[I]) == null ? void 0 : r.parentId) ?? ((d = l.containers[I]) == null ? void 0 : d.parentId) ?? null;
    }
    return null;
  }
}
const pt = 32, Se = 24;
class og {
  constructor(t = 1.55) {
    this.targetAspect = t;
  }
  arrange(t, g, l, I) {
    if (g.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const r = g.map((e) => {
      const o = I(e);
      return { id: e, width: o.width, height: o.height };
    }), d = this.findBestTightPacking(r, this.targetAspect);
    return { width: d.width, height: d.height, boxes: d.boxes };
  }
  findBestTightPacking(t, g) {
    if (t.length === 1)
      return {
        width: t[0].width,
        height: t[0].height,
        boxes: [{ id: t[0].id, localX: 0, localY: 0, width: t[0].width, height: t[0].height }],
        score: 0
      };
    const l = t.reduce((w, G) => w + G.width * G.height, 0), I = Math.max(...t.map((w) => w.width)), r = [...t].sort((w, G) => G.width - w.width), d = /* @__PURE__ */ new Set(), e = t.reduce((w, G) => w + G.width, 0) + (t.length - 1) * pt;
    d.add(e), d.add(I);
    const o = Math.max(I, Math.sqrt(l * g));
    d.add(o), d.add(o * 0.85), d.add(o * 1.15);
    const A = Math.min(t.length, 6);
    for (let w = 2; w <= A; w++) {
      let G = 0;
      for (let f = 0; f < w && f < r.length; f++)
        G += r[f].width;
      G += (w - 1) * pt, G >= I && d.add(G);
    }
    let m = null;
    for (const w of d) {
      const G = this.simulateSkylinePacking(t, w), f = G.width * G.height, K = Math.max(0, f - l), v = G.width / Math.max(1, G.height), s = Math.abs(Math.log(v / g)), n = K / l * 2 + s * 0.25;
      G.score = n, (!m || n < m.score) && (m = G);
    }
    return m;
  }
  simulateSkylinePacking(t, g) {
    const l = [...t].sort((o, A) => A.height - o.height), I = [{ x: 0, width: g, y: 0 }], r = [];
    for (const o of l) {
      let A = 1 / 0, m = -1;
      for (let n = 0; n < I.length; n++) {
        if (I[n].x + o.width > g) continue;
        let i = 0, y = 0;
        for (let S = n; S < I.length && y < o.width; S++)
          i = Math.max(i, I[S].y), y += I[S].width;
        i < A && (A = i, m = n);
      }
      if (m === -1) {
        const n = Math.max(...I.map((i) => i.y)), u = n === 0 ? 0 : n + Se;
        r.push({ id: o.id, localX: 0, localY: u, width: o.width, height: o.height }), I.length = 0, I.push({ x: 0, width: o.width + pt, y: u + o.height }), g > o.width + pt && I.push({
          x: o.width + pt,
          width: g - (o.width + pt),
          y: 0
        });
        continue;
      }
      const w = I[m].x, G = A === 0 ? 0 : A + Se;
      r.push({ id: o.id, localX: w, localY: G, width: o.width, height: o.height });
      const f = o.width + pt, K = G + o.height, v = { x: w, width: f, y: K }, s = [];
      for (const n of I)
        n.x + n.width <= w || n.x >= w + f ? s.push(n) : (n.x < w && s.push({ x: n.x, width: w - n.x, y: n.y }), n.x + n.width > w + f && s.push({
          x: w + f,
          width: n.x + n.width - (w + f),
          y: n.y
        }));
      s.push(v), s.sort((n, u) => n.x - u.x), I.length = 0, I.push(...s);
    }
    const d = Math.max(...r.map((o) => o.localX + o.width), 0), e = Math.max(...r.map((o) => o.localY + o.height), 0);
    return { width: d, height: e, boxes: r, score: 0 };
  }
}
function pe(c, t, g) {
  var r, d;
  let l = c, I = null;
  for (; l; )
    g.has(l) && (I = l), l = ((r = t.nodes[l]) == null ? void 0 : r.parentId) ?? ((d = t.containers[l]) == null ? void 0 : d.parentId) ?? void 0;
  return I ?? c;
}
class sg {
  async execute(t, g, l) {
    const I = Object.values(t.containers), r = new Set(
      I.filter((w) => !!w.collapsed).map((w) => w.id)
    ), d = {};
    for (const [w, G] of Object.entries(t.edges)) {
      const f = pe(G.sourceId, t, r), K = pe(G.targetId, t, r);
      f !== K && (d[w] = {
        ...G,
        sourceId: f,
        targetId: K
      });
    }
    const e = {
      ...t,
      edges: d
    }, o = Object.keys(t.containers).length, m = (l != null && l.mode && l.mode !== "auto" ? l.mode : o > 0 ? "concurrent" : "flow") === "concurrent" ? new og((l == null ? void 0 : l.aspectRatio) ?? 1.55) : new ng(l);
    return ie.execute(e, m, g);
  }
}
const Ze = "Y2xhc3MgaXQgewogIC8qKgogICAqIEJyYW5kZXMtS29wZiBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlIGFzc2lnbm1lbnQuCiAgICogUmV0dXJucyB0b3AtbGVmdCBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlcyBmb3IgZXZlcnkgbm9kZSAoaW5jbHVkaW5nIGR1bW1pZXMpLgogICAqLwogIHN0YXRpYyBhc3NpZ25CcmFuZGVzS29wZih0KSB7CiAgICBjb25zdCB7IGxheWVyczogYSwgYWRqTGlzdDogaSwgaW5BZGpMaXN0OiBlLCBkdW1teUlkczogbywgZ2V0QnJlYWR0aDogZiwgc2Vjb25kYXJ5R2FwOiBzIH0gPSB0LCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGlmIChhLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG47CiAgICBjb25zdCBjID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGEuZm9yRWFjaCgoaCkgPT4gaC5mb3JFYWNoKCh1LCBJKSA9PiBjLnNldCh1LCBJKSkpOwogICAgY29uc3QgbSA9IChoLCB1KSA9PiBvLmhhcyhoKSAmJiBvLmhhcyh1KSwgZCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCk7CiAgICBmb3IgKGxldCBoID0gMDsgaCA8IGEubGVuZ3RoIC0gMTsgaCsrKSB7CiAgICAgIGNvbnN0IHUgPSBhW2hdLCBJID0gYVtoICsgMV07CiAgICAgIGxldCBBID0gMCwgTCA9IDA7CiAgICAgIGZvciAobGV0IHYgPSAwOyB2IDwgSS5sZW5ndGg7IHYrKykgewogICAgICAgIGNvbnN0IFQgPSBJW3ZdOwogICAgICAgIGxldCBrID0gbnVsbDsKICAgICAgICBpZiAoby5oYXMoVCkpIHsKICAgICAgICAgIGZvciAoY29uc3QgTyBvZiBlLmdldChUKSB8fCBbXSkKICAgICAgICAgICAgaWYgKG0oTywgVCkpIHsKICAgICAgICAgICAgICBrID0gTzsKICAgICAgICAgICAgICBicmVhazsKICAgICAgICAgICAgfQogICAgICAgIH0KICAgICAgICBpZiAodiA9PT0gSS5sZW5ndGggLSAxIHx8IGsgIT09IG51bGwpIHsKICAgICAgICAgIGNvbnN0IE8gPSBrICE9PSBudWxsID8gYy5nZXQoaykgOiB1Lmxlbmd0aCAtIDE7CiAgICAgICAgICBmb3IgKGxldCBOID0gTDsgTiA8PSB2OyBOKyspIHsKICAgICAgICAgICAgY29uc3QgWSA9IElbTl07CiAgICAgICAgICAgIGZvciAoY29uc3QgQyBvZiBlLmdldChZKSB8fCBbXSkgewogICAgICAgICAgICAgIGNvbnN0IEggPSBjLmdldChDKTsKICAgICAgICAgICAgICBIICE9PSB2b2lkIDAgJiYgKEggPCBBIHx8IEggPiBPKSAmJiAhbShDLCBZKSAmJiBkLmFkZChgJHtDfS0+JHtZfWApOwogICAgICAgICAgICB9CiAgICAgICAgICB9CiAgICAgICAgICBMID0gdiArIDEsIEEgPSBPOwogICAgICAgIH0KICAgICAgfQogICAgfQogICAgY29uc3QgZyA9IChoLCB1KSA9PiBkLmhhcyhgJHtofS0+JHt1fWApIHx8IGQuaGFzKGAke3V9LT4ke2h9YCksIGwgPSAoaCwgdSkgPT4gZihoKSAvIDIgKyBzICsgZih1KSAvIDIsIHcgPSAoaCwgdSkgPT4gewogICAgICBjb25zdCBJID0gaCA9PT0gImRvd24iID8gWy4uLmFdIDogWy4uLmFdLnJldmVyc2UoKSwgQSA9IHUgPT09ICJsZWZ0IiA/IEkgOiBJLm1hcCgoeSkgPT4gWy4uLnldLnJldmVyc2UoKSksIEwgPSBoID09PSAiZG93biIgPyBlIDogaSwgdiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIFQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBBLmZvckVhY2goKHksIE0pID0+IHsKICAgICAgICB5LmZvckVhY2goKGIsIEIpID0+IHsKICAgICAgICAgIHYuc2V0KGIsIEIpLCBULnNldChiLCBNKTsKICAgICAgICB9KTsKICAgICAgfSk7CiAgICAgIGNvbnN0IGsgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBPID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCB5IG9mIEEpCiAgICAgICAgZm9yIChjb25zdCBNIG9mIHkpCiAgICAgICAgICBrLnNldChNLCBNKSwgTy5zZXQoTSwgTSk7CiAgICAgIGZvciAobGV0IHkgPSAxOyB5IDwgQS5sZW5ndGg7IHkrKykgewogICAgICAgIGNvbnN0IE0gPSBuZXcgU2V0KEFbeSAtIDFdKTsKICAgICAgICBsZXQgYiA9IC0xOwogICAgICAgIGZvciAoY29uc3QgQiBvZiBBW3ldKSB7CiAgICAgICAgICBjb25zdCBqID0gQXJyYXkuZnJvbShMLmdldChCKSB8fCBbXSkuZmlsdGVyKChVKSA9PiBNLmhhcyhVKSkuc29ydCgoVSwgXykgPT4gdi5nZXQoVSkgLSB2LmdldChfKSksIFggPSBqLmxlbmd0aDsKICAgICAgICAgIGlmIChYID09PSAwKSBjb250aW51ZTsKICAgICAgICAgIGNvbnN0IEYgPSBNYXRoLmZsb29yKChYIC0gMSkgLyAyKSwgSyA9IE1hdGguZmxvb3IoWCAvIDIpLCBmdCA9IEYgPT09IEsgPyBbRl0gOiBbRiwgS107CiAgICAgICAgICBmb3IgKGNvbnN0IFUgb2YgZnQpIHsKICAgICAgICAgICAgY29uc3QgXyA9IGpbVV0sIHogPSB2LmdldChfKTsKICAgICAgICAgICAgaWYgKE8uZ2V0KEIpID09PSBCICYmICFnKF8sIEIpICYmIGIgPCB6KSB7CiAgICAgICAgICAgICAgTy5zZXQoXywgQiksIGsuc2V0KEIsIGsuZ2V0KF8pKSwgTy5zZXQoQiwgay5nZXQoQikpLCBiID0gejsKICAgICAgICAgICAgICBicmVhazsKICAgICAgICAgICAgfQogICAgICAgICAgfQogICAgICAgIH0KICAgICAgfQogICAgICBjb25zdCBOID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgWSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIEMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBIID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCB5IG9mIEEpCiAgICAgICAgZm9yIChjb25zdCBNIG9mIHkpCiAgICAgICAgICBOLnNldChNLCBNKSwgWS5zZXQoTSwgMSAvIDApLCBrLmdldChNKSA9PT0gTSAmJiBILnNldChNLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKTsKICAgICAgY29uc3QgcSA9ICh5KSA9PiB7CiAgICAgICAgaWYgKEMuaGFzKHkpKSByZXR1cm47CiAgICAgICAgQy5zZXQoeSwgMCk7CiAgICAgICAgbGV0IE0gPSB5OwogICAgICAgIGRvIHsKICAgICAgICAgIGNvbnN0IGIgPSB2LmdldChNKTsKICAgICAgICAgIGlmIChiID4gMCkgewogICAgICAgICAgICBjb25zdCBCID0gQVtULmdldChNKV1bYiAtIDFdLCBqID0gay5nZXQoQik7CiAgICAgICAgICAgIHEoaiksIE4uZ2V0KHkpID09PSB5ICYmIE4uc2V0KHksIE4uZ2V0KGopKTsKICAgICAgICAgICAgY29uc3QgWCA9IGwoQiwgTSk7CiAgICAgICAgICAgIEMuc2V0KHksIE1hdGgubWF4KEMuZ2V0KHkpLCBDLmdldChqKSArIFgpKSwgaiAhPT0geSAmJiBILmdldChqKS5hZGQoeSk7CiAgICAgICAgICB9CiAgICAgICAgICBNID0gTy5nZXQoTSk7CiAgICAgICAgfSB3aGlsZSAoTSAhPT0geSk7CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgeSBvZiBBKQogICAgICAgIGZvciAoY29uc3QgTSBvZiB5KQogICAgICAgICAgay5nZXQoTSkgPT09IE0gJiYgcShNKTsKICAgICAgY29uc3QgUyA9IEFycmF5LmZyb20oSC5rZXlzKCkpLCBQID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgUiA9IFtdLCBFID0gKHkpID0+IHsKICAgICAgICBpZiAoIVAuaGFzKHkpKSB7CiAgICAgICAgICBQLmFkZCh5KTsKICAgICAgICAgIGZvciAoY29uc3QgTSBvZiBILmdldCh5KSB8fCBbXSkgRShNKTsKICAgICAgICAgIFIucHVzaCh5KTsKICAgICAgICB9CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgeSBvZiBTKSBFKHkpOwogICAgICBmb3IgKGNvbnN0IHkgb2YgUikgewogICAgICAgIGlmIChILmdldCh5KS5zaXplID09PSAwKSBjb250aW51ZTsKICAgICAgICBsZXQgTSA9IDEgLyAwLCBiID0geTsKICAgICAgICBkbyB7CiAgICAgICAgICBjb25zdCBCID0gQVtULmdldChiKV0sIGogPSB2LmdldChiKTsKICAgICAgICAgIGlmIChqIDwgQi5sZW5ndGggLSAxKSB7CiAgICAgICAgICAgIGNvbnN0IFggPSBCW2ogKyAxXSwgRiA9IGsuZ2V0KFgpOwogICAgICAgICAgICBpZiAoRiAhPT0geSkgewogICAgICAgICAgICAgIGNvbnN0IEsgPSBDLmdldChGKSAtIEMuZ2V0KHkpIC0gbChiLCBYKTsKICAgICAgICAgICAgICBNID0gTWF0aC5taW4oTSwgSyk7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICAgIGIgPSBPLmdldChiKTsKICAgICAgICB9IHdoaWxlIChiICE9PSB5KTsKICAgICAgICBNID4gMCAmJiBOdW1iZXIuaXNGaW5pdGUoTSkgJiYgKE4uZ2V0KHkpICE9PSB5IHx8IFMuZXZlcnkoKEIpID0+ICFILmdldChCKS5oYXMoeSkpKSAmJiBDLnNldCh5LCBDLmdldCh5KSArIE0pOwogICAgICB9CiAgICAgIGNvbnN0IFcgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IHkgb2YgQSkKICAgICAgICBmb3IgKGNvbnN0IE0gb2YgeSkgewogICAgICAgICAgY29uc3QgYiA9IEMuZ2V0KGsuZ2V0KE0pKTsKICAgICAgICAgIFcuc2V0KE0sIHUgPT09ICJsZWZ0IiA/IGIgOiAtYik7CiAgICAgICAgfQogICAgICByZXR1cm4gVzsKICAgIH0sIHAgPSBbCiAgICAgIHsgY2VudGVyczogdygiZG93biIsICJsZWZ0IiksIGhEaXI6ICJsZWZ0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IHcoImRvd24iLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IHcoInVwIiwgImxlZnQiKSwgaERpcjogImxlZnQiLCBtaW5MOiAwLCBtYXhSOiAwIH0sCiAgICAgIHsgY2VudGVyczogdygidXAiLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9CiAgICBdOwogICAgbGV0IHggPSAxIC8gMCwgciA9IHBbMF07CiAgICBmb3IgKGNvbnN0IGggb2YgcCkgewogICAgICBsZXQgdSA9IDEgLyAwLCBJID0gLTEgLyAwOwogICAgICBmb3IgKGNvbnN0IFtMLCB2XSBvZiBoLmNlbnRlcnMuZW50cmllcygpKSB7CiAgICAgICAgY29uc3QgVCA9IGYoTCkgLyAyOwogICAgICAgIHUgPSBNYXRoLm1pbih1LCB2IC0gVCksIEkgPSBNYXRoLm1heChJLCB2ICsgVCk7CiAgICAgIH0KICAgICAgaC5taW5MID0gdSwgaC5tYXhSID0gSTsKICAgICAgY29uc3QgQSA9IEkgLSB1OwogICAgICBBIDwgeCAmJiAoeCA9IEEsIHIgPSBoKTsKICAgIH0KICAgIGZvciAoY29uc3QgaCBvZiBwKSB7CiAgICAgIGNvbnN0IHUgPSBoLmhEaXIgPT09ICJsZWZ0IiA/IHIubWluTCAtIGgubWluTCA6IHIubWF4UiAtIGgubWF4UjsKICAgICAgaWYgKHUgIT09IDApCiAgICAgICAgZm9yIChjb25zdCBbSSwgQV0gb2YgaC5jZW50ZXJzLmVudHJpZXMoKSkKICAgICAgICAgIGguY2VudGVycy5zZXQoSSwgQSArIHUpOwogICAgfQogICAgZm9yIChjb25zdCBoIG9mIGEpCiAgICAgIGZvciAoY29uc3QgdSBvZiBoKSB7CiAgICAgICAgY29uc3QgSSA9IHAubWFwKChMKSA9PiBMLmNlbnRlcnMuZ2V0KHUpKS5zb3J0KChMLCB2KSA9PiBMIC0gdiksIEEgPSAoSVsxXSArIElbMl0pIC8gMjsKICAgICAgICBuLnNldCh1LCBBIC0gZih1KSAvIDIpOwogICAgICB9CiAgICByZXR1cm4gbjsKICB9CiAgc3RhdGljIGFzc2lnbkR5bmFtaWNQb3J0U2lkZXModCwgYSwgaSkgewogICAgdmFyIG8sIGY7CiAgICBjb25zdCBlID0gKHMpID0+IGFbc10gfHwgaVtzXTsKICAgIGZvciAoY29uc3QgcyBvZiBPYmplY3QudmFsdWVzKHQuZWRnZXMpKSB7CiAgICAgIGNvbnN0IG4gPSBlKHMuc291cmNlSWQpLCBjID0gZShzLnRhcmdldElkKTsKICAgICAgaWYgKCFuIHx8ICFjKSBjb250aW51ZTsKICAgICAgY29uc3QgbSA9IHQubm9kZXNbcy5zb3VyY2VJZF0gfHwgdC5jb250YWluZXJzW3Muc291cmNlSWRdLCBkID0gdC5ub2Rlc1tzLnRhcmdldElkXSB8fCB0LmNvbnRhaW5lcnNbcy50YXJnZXRJZF0sIGcgPSBjLnggKyBjLndpZHRoIC8gMiAtIChuLnggKyBuLndpZHRoIC8gMiksIGwgPSBjLnkgKyBjLmhlaWdodCAvIDIgLSAobi55ICsgbi5oZWlnaHQgLyAyKSwgdyA9IE1hdGguYWJzKGcpID4gTWF0aC5hYnMobCkgKiAxLjI1LCBwID0gKG8gPSBtID09IG51bGwgPyB2b2lkIDAgOiBtLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogby5maW5kKChyKSA9PiByLmlkID09PSBzLnNvdXJjZVBvcnRJZCk7CiAgICAgIHAgJiYgKCFwLnNpZGUgfHwgcC5zaWRlID09PSAiYXV0byIpICYmICh3ID8gcC5zaWRlID0gZyA+PSAwID8gInJpZ2h0IiA6ICJsZWZ0IiA6IHAuc2lkZSA9IGwgPj0gMCA/ICJib3R0b20iIDogInRvcCIpOwogICAgICBjb25zdCB4ID0gKGYgPSBkID09IG51bGwgPyB2b2lkIDAgOiBkLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogZi5maW5kKChyKSA9PiByLmlkID09PSBzLnRhcmdldFBvcnRJZCk7CiAgICAgIHggJiYgKCF4LnNpZGUgfHwgeC5zaWRlID09PSAiYXV0byIpICYmICh3ID8geC5zaWRlID0gZyA+PSAwID8gImxlZnQiIDogInJpZ2h0IiA6IHguc2lkZSA9IGwgPj0gMCA/ICJ0b3AiIDogImJvdHRvbSIpOwogICAgfQogIH0KfQpjb25zdCB0dCA9IDIyLCBldCA9IDE4LCBvdCA9IDM4LCBWID0gMjEwLCBudCA9IDM2LCBsdCA9IDE4MCwgZHQgPSA1NCwgc3QgPSAyNjAsIGN0ID0gMTYwOwpjbGFzcyBRIHsKICBzdGF0aWMgZXhlY3V0ZSh0LCBhLCBpKSB7CiAgICB2YXIgeDsKICAgIGNvbnN0IGUgPSB7fSwgbyA9IHt9LCBmID0gKHIpID0+IHsKICAgICAgdmFyIEksIEEsIEwsIHYsIFQ7CiAgICAgIGNvbnN0IGggPSAhIXQuY29udGFpbmVyc1tyXSwgdSA9ICEhKChJID0gdC5jb250YWluZXJzW3JdKSAhPSBudWxsICYmIEkuY29sbGFwc2VkKTsKICAgICAgcmV0dXJuIGggJiYgdSA/IHsgd2lkdGg6IFYsIGhlaWdodDogbnQgfSA6IGggJiYgIXUgPyB7CiAgICAgICAgd2lkdGg6ICgoQSA9IGkuZ2V0KHIpKSA9PSBudWxsID8gdm9pZCAwIDogQS53aWR0aCkgfHwgc3QsCiAgICAgICAgaGVpZ2h0OiAoKEwgPSBpLmdldChyKSkgPT0gbnVsbCA/IHZvaWQgMCA6IEwuaGVpZ2h0KSB8fCBjdAogICAgICB9IDogewogICAgICAgIHdpZHRoOiAoKHYgPSBpLmdldChyKSkgPT0gbnVsbCA/IHZvaWQgMCA6IHYud2lkdGgpIHx8IGx0LAogICAgICAgIGhlaWdodDogKChUID0gaS5nZXQocikpID09IG51bGwgPyB2b2lkIDAgOiBULmhlaWdodCkgfHwgZHQKICAgICAgfTsKICAgIH0sIHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbciwgaF0gb2YgT2JqZWN0LmVudHJpZXModC5ub2RlcykpIHsKICAgICAgY29uc3QgdSA9IGgucGFyZW50SWQgPz8gbnVsbDsKICAgICAgcy5oYXModSkgfHwgcy5zZXQodSwgW10pLCBzLmdldCh1KS5wdXNoKHIpOwogICAgfQogICAgZm9yIChjb25zdCBbciwgaF0gb2YgT2JqZWN0LmVudHJpZXModC5jb250YWluZXJzKSkgewogICAgICBjb25zdCB1ID0gaC5wYXJlbnRJZCA/PyBudWxsOwogICAgICBzLmhhcyh1KSB8fCBzLnNldCh1LCBbXSksIHMuZ2V0KHUpLnB1c2gocik7CiAgICB9CiAgICBjb25zdCBuID0gUS5nZXRDb250YWluZXJEZXB0aHModCksIGMgPSBPYmplY3Qua2V5cyh0LmNvbnRhaW5lcnMpLnNvcnQoCiAgICAgIChyLCBoKSA9PiAobi5nZXQoaCkgfHwgMCkgLSAobi5nZXQocikgfHwgMCkKICAgICksIG0gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZyA9IChyKSA9PiBtLmhhcyhyKSA/IG0uZ2V0KHIpIDogZihyKTsKICAgIGZvciAoY29uc3QgciBvZiBjKSB7CiAgICAgIGlmICghISgoeCA9IHQuY29udGFpbmVyc1tyXSkgIT0gbnVsbCAmJiB4LmNvbGxhcHNlZCkpIHsKICAgICAgICBtLnNldChyLCB7CiAgICAgICAgICB3aWR0aDogViwKICAgICAgICAgIGhlaWdodDogbnQKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCB1ID0gcy5nZXQocikgfHwgW107CiAgICAgIGlmICh1Lmxlbmd0aCA9PT0gMCkgewogICAgICAgIG0uc2V0KHIsIHsKICAgICAgICAgIHdpZHRoOiBzdCwKICAgICAgICAgIGhlaWdodDogY3QKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCBJID0gYS5hcnJhbmdlKHIsIHUsIHQsIGcpOwogICAgICBmb3IgKGNvbnN0IHYgb2YgSS5ib3hlcykKICAgICAgICBkLnNldCh2LmlkLCB2KTsKICAgICAgY29uc3QgQSA9IE1hdGgubWF4KEkud2lkdGggKyB0dCAqIDIsIFYpLCBMID0gSS5oZWlnaHQgKyBvdCArIGV0ICogMjsKICAgICAgbS5zZXQociwgeyB3aWR0aDogQSwgaGVpZ2h0OiBMIH0pOwogICAgfQogICAgY29uc3QgbCA9IHMuZ2V0KG51bGwpIHx8IFtdOwogICAgbGV0IHcgPSBbXTsKICAgIGwubGVuZ3RoID4gMCAmJiAodyA9IGEuYXJyYW5nZShudWxsLCBsLCB0LCBnKS5ib3hlcy5tYXAoKGgpID0+ICh7CiAgICAgIC4uLmgsCiAgICAgIGxvY2FsWDogaC5sb2NhbFggKyA2MCwKICAgICAgbG9jYWxZOiBoLmxvY2FsWSArIDYwCiAgICB9KSkpOwogICAgY29uc3QgcCA9IChyLCBoLCB1LCBJLCBBKSA9PiB7CiAgICAgIHZhciBUOwogICAgICBjb25zdCBMID0gISF0LmNvbnRhaW5lcnNbcl0sIHYgPSB7IGlkOiByLCB4OiBoLCB5OiB1LCB3aWR0aDogSSwgaGVpZ2h0OiBBIH07CiAgICAgIGlmIChMKSB7CiAgICAgICAgaWYgKG9bcl0gPSB2LCAoVCA9IHQuY29udGFpbmVyc1tyXSkgIT0gbnVsbCAmJiBULmNvbGxhcHNlZCkgcmV0dXJuOwogICAgICAgIGNvbnN0IGsgPSBoICsgdHQsIE8gPSB1ICsgb3QgKyBldCwgTiA9IHMuZ2V0KHIpIHx8IFtdOwogICAgICAgIGZvciAoY29uc3QgWSBvZiBOKSB7CiAgICAgICAgICBjb25zdCBDID0gZC5nZXQoWSk7CiAgICAgICAgICBDICYmIHAoCiAgICAgICAgICAgIFksCiAgICAgICAgICAgIGsgKyBDLmxvY2FsWCwKICAgICAgICAgICAgTyArIEMubG9jYWxZLAogICAgICAgICAgICBDLndpZHRoLAogICAgICAgICAgICBDLmhlaWdodAogICAgICAgICAgKTsKICAgICAgICB9CiAgICAgIH0gZWxzZQogICAgICAgIGVbcl0gPSB2OwogICAgfTsKICAgIGZvciAoY29uc3QgciBvZiB3KQogICAgICBwKHIuaWQsIHIubG9jYWxYLCByLmxvY2FsWSwgci53aWR0aCwgci5oZWlnaHQpOwogICAgcmV0dXJuIGl0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXModCwgZSwgbyksIHsgbm9kZXM6IGUsIGNvbnRhaW5lcnM6IG8gfTsKICB9CiAgc3RhdGljIGdldENvbnRhaW5lckRlcHRocyh0KSB7CiAgICBjb25zdCBhID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgaSA9IChlKSA9PiB7CiAgICAgIHZhciBzOwogICAgICBpZiAoYS5oYXMoZSkpIHJldHVybiBhLmdldChlKTsKICAgICAgY29uc3QgbyA9IChzID0gdC5jb250YWluZXJzW2VdKSA9PSBudWxsID8gdm9pZCAwIDogcy5wYXJlbnRJZDsKICAgICAgaWYgKCFvIHx8ICF0LmNvbnRhaW5lcnNbb10pCiAgICAgICAgcmV0dXJuIGEuc2V0KGUsIDApLCAwOwogICAgICBjb25zdCBmID0gMSArIGkobyk7CiAgICAgIHJldHVybiBhLnNldChlLCBmKSwgZjsKICAgIH07CiAgICBmb3IgKGNvbnN0IGUgb2YgT2JqZWN0LmtleXModC5jb250YWluZXJzKSkKICAgICAgaShlKTsKICAgIHJldHVybiBhOwogIH0KfQpjbGFzcyBaIHsKICBzdGF0aWMgZGVjb3VwbGUodCwgYSkgewogICAgY29uc3QgaSA9IE9iamVjdC52YWx1ZXModC5lZGdlcykuZmlsdGVyKAogICAgICAoZSkgPT4gYS5oYXMoZS5zb3VyY2VJZCkgJiYgYS5oYXMoZS50YXJnZXRJZCkKICAgICk7CiAgICByZXR1cm4gWi5kZWNvdXBsZVN1YmdyYXBoKEFycmF5LmZyb20oYSksIGkpOwogIH0KICBzdGF0aWMgZGVjb3VwbGVTdWJncmFwaCh0LCBhKSB7CiAgICBjb25zdCBpID0gbmV3IFNldCh0KSwgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IGMgb2YgdCkKICAgICAgZS5zZXQoYywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICBmb3IgKGNvbnN0IGMgb2YgYSkKICAgICAgYy5zb3VyY2VJZCAhPT0gYy50YXJnZXRJZCAmJiBpLmhhcyhjLnNvdXJjZUlkKSAmJiBpLmhhcyhjLnRhcmdldElkKSAmJiBlLmdldChjLnNvdXJjZUlkKS5hZGQoYy50YXJnZXRJZCk7CiAgICBjb25zdCBvID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBuID0gKGMpID0+IHsKICAgICAgby5hZGQoYyksIGYuYWRkKGMpOwogICAgICBjb25zdCBtID0gQXJyYXkuZnJvbShlLmdldChjKSB8fCBbXSk7CiAgICAgIGZvciAoY29uc3QgZCBvZiBtKQogICAgICAgIG8uaGFzKGQpID8gZi5oYXMoZCkgJiYgKGUuZ2V0KGMpLmRlbGV0ZShkKSwgZS5nZXQoZCkuYWRkKGMpLCBzLmFkZChgJHtjfS0+JHtkfWApKSA6IG4oZCk7CiAgICAgIGYuZGVsZXRlKGMpOwogICAgfTsKICAgIGZvciAoY29uc3QgYyBvZiB0KQogICAgICBvLmhhcyhjKSB8fCBuKGMpOwogICAgcmV0dXJuIHsKICAgICAgYWRqTGlzdDogZSwKICAgICAgcmV2ZXJzZWRFZGdlczogcywKICAgICAgYWxsRW50aXR5SWRzOiBbLi4udF0KICAgIH07CiAgfQp9CmNsYXNzIGh0IHsKICBzdGF0aWMgYXNzaWduTGF5ZXJzKHQsIGEsIGkgPSAiYXNhcCIpIHsKICAgIHZhciBmOwogICAgY29uc3QgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAoaSA9PT0gImFsYXAiKSB7CiAgICAgIGNvbnN0IHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBnIG9mIHQpCiAgICAgICAgcy5zZXQoZywgMCksIG4uc2V0KGcsIFtdKTsKICAgICAgZm9yIChjb25zdCBbZywgbF0gb2YgYS5lbnRyaWVzKCkpIHsKICAgICAgICBzLnNldChnLCBsLnNpemUpOwogICAgICAgIGZvciAoY29uc3QgdyBvZiBsKQogICAgICAgICAgKGYgPSBuLmdldCh3KSkgPT0gbnVsbCB8fCBmLnB1c2goZyk7CiAgICAgIH0KICAgICAgY29uc3QgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIG0gPSB0LmZpbHRlcigoZykgPT4gKHMuZ2V0KGcpIHx8IDApID09PSAwKTsKICAgICAgZm9yIChjb25zdCBnIG9mIG0pIGMuc2V0KGcsIDApOwogICAgICBmb3IgKDsgbS5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCBnID0gbS5zaGlmdCgpLCBsID0gYy5nZXQoZykgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IHcgb2Ygbi5nZXQoZykgfHwgW10pIHsKICAgICAgICAgIGMuc2V0KHcsIE1hdGgubWF4KGMuZ2V0KHcpIHx8IDAsIGwgKyAxKSk7CiAgICAgICAgICBjb25zdCBwID0gKHMuZ2V0KHcpIHx8IDEpIC0gMTsKICAgICAgICAgIHMuc2V0KHcsIHApLCBwID09PSAwICYmIG0ucHVzaCh3KTsKICAgICAgICB9CiAgICAgIH0KICAgICAgbGV0IGQgPSAwOwogICAgICBmb3IgKGNvbnN0IGcgb2YgYy52YWx1ZXMoKSkgZCA9IE1hdGgubWF4KGQsIGcpOwogICAgICBmb3IgKGNvbnN0IGcgb2YgdCkgewogICAgICAgIGNvbnN0IGwgPSBjLmdldChnKSA/PyBkOwogICAgICAgIGUuc2V0KGcsIGQgLSBsKTsKICAgICAgfQogICAgfSBlbHNlIHsKICAgICAgY29uc3QgcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgYyBvZiB0KSBzLnNldChjLCAwKTsKICAgICAgZm9yIChjb25zdCBjIG9mIGEudmFsdWVzKCkpCiAgICAgICAgZm9yIChjb25zdCBtIG9mIGMpCiAgICAgICAgICBzLnNldChtLCAocy5nZXQobSkgfHwgMCkgKyAxKTsKICAgICAgY29uc3QgbiA9IFtdOwogICAgICBmb3IgKGNvbnN0IGMgb2YgdCkKICAgICAgICAocy5nZXQoYykgfHwgMCkgPT09IDAgJiYgKGUuc2V0KGMsIDApLCBuLnB1c2goYykpOwogICAgICBmb3IgKDsgbi5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCBjID0gbi5zaGlmdCgpLCBtID0gZS5nZXQoYykgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IGQgb2YgYS5nZXQoYykgfHwgW10pIHsKICAgICAgICAgIGUuc2V0KGQsIE1hdGgubWF4KGUuZ2V0KGQpID8/IDAsIG0gKyAxKSk7CiAgICAgICAgICBjb25zdCBnID0gKHMuZ2V0KGQpIHx8IDEpIC0gMTsKICAgICAgICAgIHMuc2V0KGQsIGcpLCBnID09PSAwICYmIG4ucHVzaChkKTsKICAgICAgICB9CiAgICAgIH0KICAgICAgZm9yIChjb25zdCBjIG9mIHQpCiAgICAgICAgZS5oYXMoYykgfHwgZS5zZXQoYywgMCk7CiAgICB9CiAgICBjb25zdCBvID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgW3MsIG5dIG9mIGUuZW50cmllcygpKQogICAgICBvLmhhcyhuKSB8fCBvLnNldChuLCBbXSksIG8uZ2V0KG4pLnB1c2gocyk7CiAgICByZXR1cm4gbzsKICB9Cn0KY2xhc3MgRCB7CiAgc3RhdGljIG1pbmltaXplQ3Jvc3NpbmdzKHQsIGEsIGkgPSA2LCBlKSB7CiAgICBjb25zdCBvID0gQXJyYXkuZnJvbSh0LmtleXMoKSkuc29ydCgobCwgdykgPT4gbCAtIHcpOwogICAgaWYgKG8ubGVuZ3RoIDw9IDEpIHJldHVybiB0OwogICAgY29uc3QgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IFtsLCB3XSBvZiBhLmVudHJpZXMoKSkKICAgICAgZm9yIChjb25zdCBwIG9mIHcpCiAgICAgICAgZi5oYXMocCkgfHwgZi5zZXQocCwgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSksIGYuZ2V0KHApLmFkZChsKTsKICAgIGNvbnN0IHMgPSAobCkgPT4gewogICAgICBjb25zdCB3ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBbcCwgeF0gb2YgbC5lbnRyaWVzKCkpIHcuc2V0KHAsIFsuLi54XSk7CiAgICAgIHJldHVybiB3OwogICAgfSwgbiA9IChsLCB3KSA9PiB7CiAgICAgIGZvciAobGV0IHAgPSAwOyBwIDwgdzsgcCsrKSB7CiAgICAgICAgZm9yIChsZXQgeCA9IDE7IHggPCBvLmxlbmd0aDsgeCsrKSB7CiAgICAgICAgICBjb25zdCByID0gbC5nZXQob1t4IC0gMV0pLCBoID0gbC5nZXQob1t4XSksIHUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICAgICAgci5mb3JFYWNoKChJLCBBKSA9PiB1LnNldChJLCBBKSksIEQuc29ydExheWVyTm9kZXMoaCwgZiwgdSwgZSksIEQudHJhbnNwb3NlTGF5ZXIoaCwgdSwgZiwgITAsIGUpOwogICAgICAgIH0KICAgICAgICBmb3IgKGxldCB4ID0gby5sZW5ndGggLSAyOyB4ID49IDA7IHgtLSkgewogICAgICAgICAgY29uc3QgciA9IGwuZ2V0KG9beCArIDFdKSwgaCA9IGwuZ2V0KG9beF0pLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgICAgIHIuZm9yRWFjaCgoSSwgQSkgPT4gdS5zZXQoSSwgQSkpLCBELnNvcnRMYXllck5vZGVzKGgsIGEsIHUsIGUpLCBELnRyYW5zcG9zZUxheWVyKGgsIHUsIGEsICExLCBlKTsKICAgICAgICB9CiAgICAgIH0KICAgIH07CiAgICBsZXQgYyA9IHModCksIG0gPSBELmNvdW50VG90YWxDcm9zc2luZ3MoYywgbywgYSk7CiAgICBpZiAobSA9PT0gMCkgcmV0dXJuIGM7CiAgICBjb25zdCBkID0gcyhjKTsKICAgIG4oZCwgaSk7CiAgICBjb25zdCBnID0gRC5jb3VudFRvdGFsQ3Jvc3NpbmdzKGQsIG8sIGEpOwogICAgaWYgKGcgPCBtICYmIChjID0gcyhkKSwgbSA9IGcpLCBtID09PSAwKSByZXR1cm4gYzsKICAgIGZvciAobGV0IGwgPSAwOyBsIDwgby5sZW5ndGggJiYgbSA+IDA7IGwrKykgewogICAgICBjb25zdCB3ID0gb1tsXSwgcCA9IGMuZ2V0KHcpOwogICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHAubGVuZ3RoIC0gMSAmJiBtID4gMDsgeCsrKSB7CiAgICAgICAgaWYgKCFELmNhblN3YXAocFt4XSwgcFt4ICsgMV0sIGUpKSBjb250aW51ZTsKICAgICAgICBjb25zdCByID0gcyhjKSwgaCA9IHIuZ2V0KHcpOwogICAgICAgIFtoW3hdLCBoW3ggKyAxXV0gPSBbaFt4ICsgMV0sIGhbeF1dOwogICAgICAgIGNvbnN0IHUgPSBELmNvdW50TG9jYWxDcm9zc2luZ3MoYywgbywgbCwgYSwgZik7CiAgICAgICAgaWYgKEQuY291bnRMb2NhbENyb3NzaW5ncyhyLCBvLCBsLCBhLCBmKSA+IHUpIGNvbnRpbnVlOwogICAgICAgIG4ociwgNCk7CiAgICAgICAgY29uc3QgQSA9IEQuY291bnRUb3RhbENyb3NzaW5ncyhyLCBvLCBhKTsKICAgICAgICBpZiAoQSA8IG0pIHsKICAgICAgICAgIGMgPSBzKHIpLCBtID0gQSwgbCA9IC0xOwogICAgICAgICAgYnJlYWs7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICByZXR1cm4gYzsKICB9CiAgc3RhdGljIGNhblN3YXAodCwgYSwgaSkgewogICAgdmFyIGYsIHMsIG4sIGM7CiAgICBpZiAoIWkgfHwgT2JqZWN0LmtleXMoaS5jb250YWluZXJzKS5sZW5ndGggPT09IDApIHJldHVybiAhMDsKICAgIGNvbnN0IGUgPSAoKGYgPSBpLm5vZGVzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogZi5wYXJlbnRJZCkgPz8gKChzID0gaS5jb250YWluZXJzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogcy5wYXJlbnRJZCkgPz8gbnVsbCwgbyA9ICgobiA9IGkubm9kZXNbYV0pID09IG51bGwgPyB2b2lkIDAgOiBuLnBhcmVudElkKSA/PyAoKGMgPSBpLmNvbnRhaW5lcnNbYV0pID09IG51bGwgPyB2b2lkIDAgOiBjLnBhcmVudElkKSA/PyBudWxsOwogICAgcmV0dXJuIGUgPT09IG87CiAgfQogIHN0YXRpYyB0cmFuc3Bvc2VMYXllcih0LCBhLCBpLCBlLCBvKSB7CiAgICBsZXQgZiA9ICEwOwogICAgZm9yICg7IGY7ICkgewogICAgICBmID0gITE7CiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgdC5sZW5ndGggLSAxOyBzKyspIHsKICAgICAgICBjb25zdCBuID0gdFtzXSwgYyA9IHRbcyArIDFdOwogICAgICAgIGlmICghRC5jYW5Td2FwKG4sIGMsIG8pKSBjb250aW51ZTsKICAgICAgICBjb25zdCBtID0gRC5wYWlyQ3Jvc3NpbmdzKG4sIGMsIGksIGEpOwogICAgICAgIEQucGFpckNyb3NzaW5ncyhjLCBuLCBpLCBhKSA8IG0gJiYgKHRbc10gPSBjLCB0W3MgKyAxXSA9IG4sIGYgPSAhMCk7CiAgICAgIH0KICAgIH0KICB9CiAgc3RhdGljIHBhaXJDcm9zc2luZ3ModCwgYSwgaSwgZSkgewogICAgY29uc3QgbyA9IFtdOwogICAgZm9yIChjb25zdCBuIG9mIGkuZ2V0KHQpIHx8IFtdKSB7CiAgICAgIGNvbnN0IGMgPSBlLmdldChuKTsKICAgICAgYyAhPT0gdm9pZCAwICYmIG8ucHVzaChjKTsKICAgIH0KICAgIGNvbnN0IGYgPSBbXTsKICAgIGZvciAoY29uc3QgbiBvZiBpLmdldChhKSB8fCBbXSkgewogICAgICBjb25zdCBjID0gZS5nZXQobik7CiAgICAgIGMgIT09IHZvaWQgMCAmJiBmLnB1c2goYyk7CiAgICB9CiAgICBsZXQgcyA9IDA7CiAgICBmb3IgKGNvbnN0IG4gb2YgbykKICAgICAgZm9yIChjb25zdCBjIG9mIGYpCiAgICAgICAgbiA+IGMgJiYgcysrOwogICAgcmV0dXJuIHM7CiAgfQogIHN0YXRpYyBjb3VudExvY2FsQ3Jvc3NpbmdzKHQsIGEsIGksIGUsIG8pIHsKICAgIGxldCBmID0gMDsKICAgIHJldHVybiBpID4gMCAmJiAoZiArPSBELmNvdW50QmlsYXllckNyb3NzaW5ncygKICAgICAgdC5nZXQoYVtpIC0gMV0pLAogICAgICB0LmdldChhW2ldKSwKICAgICAgZQogICAgKSksIGkgPCBhLmxlbmd0aCAtIDEgJiYgKGYgKz0gRC5jb3VudEJpbGF5ZXJDcm9zc2luZ3MoCiAgICAgIHQuZ2V0KGFbaV0pLAogICAgICB0LmdldChhW2kgKyAxXSksCiAgICAgIGUKICAgICkpLCBmOwogIH0KICBzdGF0aWMgY291bnRUb3RhbENyb3NzaW5ncyh0LCBhLCBpKSB7CiAgICBsZXQgZSA9IDA7CiAgICBmb3IgKGxldCBvID0gMDsgbyA8IGEubGVuZ3RoIC0gMTsgbysrKQogICAgICBlICs9IEQuY291bnRCaWxheWVyQ3Jvc3NpbmdzKAogICAgICAgIHQuZ2V0KGFbb10pLAogICAgICAgIHQuZ2V0KGFbbyArIDFdKSwKICAgICAgICBpCiAgICAgICk7CiAgICByZXR1cm4gZTsKICB9CiAgc3RhdGljIGNvdW50QmlsYXllckNyb3NzaW5ncyh0LCBhLCBpKSB7CiAgICBjb25zdCBlID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGEuZm9yRWFjaCgocywgbikgPT4gZS5zZXQocywgbikpOwogICAgY29uc3QgbyA9IFtdOwogICAgdC5mb3JFYWNoKChzLCBuKSA9PiB7CiAgICAgIGZvciAoY29uc3QgYyBvZiBpLmdldChzKSB8fCBbXSkgewogICAgICAgIGNvbnN0IG0gPSBlLmdldChjKTsKICAgICAgICBtICE9PSB2b2lkIDAgJiYgby5wdXNoKFtuLCBtXSk7CiAgICAgIH0KICAgIH0pLCBvLnNvcnQoKHMsIG4pID0+IHNbMF0gIT09IG5bMF0gPyBzWzBdIC0gblswXSA6IHNbMV0gLSBuWzFdKTsKICAgIGxldCBmID0gMDsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgby5sZW5ndGg7IHMrKykKICAgICAgZm9yIChsZXQgbiA9IHMgKyAxOyBuIDwgby5sZW5ndGg7IG4rKykKICAgICAgICBvW25dWzFdIDwgb1tzXVsxXSAmJiBmKys7CiAgICByZXR1cm4gZjsKICB9CiAgc3RhdGljIHNvcnRMYXllck5vZGVzKHQsIGEsIGksIGUpIHsKICAgIHZhciBtLCBkLCBnOwogICAgY29uc3QgbyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAodC5mb3JFYWNoKChsLCB3KSA9PiBvLnNldChsLCB3KSksICFlIHx8IE9iamVjdC5rZXlzKGUuY29udGFpbmVycykubGVuZ3RoID09PSAwKSB7CiAgICAgIGNvbnN0IGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IHcgb2YgdCkKICAgICAgICBsLnNldCh3LCBELmdldEJhcnljZW50ZXIodywgYSwgaSwgby5nZXQodykpKTsKICAgICAgdC5zb3J0KCh3LCBwKSA9PiBsLmdldCh3KSAtIGwuZ2V0KHApIHx8IG8uZ2V0KHcpIC0gby5nZXQocCkpOwogICAgICByZXR1cm47CiAgICB9CiAgICBjb25zdCBmID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbCBvZiB0KQogICAgICBmLnNldCgKICAgICAgICBsLAogICAgICAgIEQuZ2V0QmFyeWNlbnRlcihsLCBhLCBpLCBvLmdldChsKSkKICAgICAgKTsKICAgIGNvbnN0IHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbCBvZiB0KSB7CiAgICAgIGNvbnN0IHcgPSBmLmdldChsKSA/PyAwOwogICAgICBsZXQgcCA9ICgobSA9IGUubm9kZXNbbF0pID09IG51bGwgPyB2b2lkIDAgOiBtLnBhcmVudElkKSA/PyAoKGQgPSBlLmNvbnRhaW5lcnNbbF0pID09IG51bGwgPyB2b2lkIDAgOiBkLnBhcmVudElkKTsKICAgICAgZm9yICg7IHA7ICkKICAgICAgICBzLnNldChwLCAocy5nZXQocCkgfHwgMCkgKyB3KSwgbi5zZXQocCwgKG4uZ2V0KHApIHx8IDApICsgMSksIHAgPSAoZyA9IGUuY29udGFpbmVyc1twXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGcucGFyZW50SWQ7CiAgICB9CiAgICBjb25zdCBjID0gKGwpID0+IHsKICAgICAgaWYgKGUuY29udGFpbmVyc1tsXSkgewogICAgICAgIGNvbnN0IHcgPSBuLmdldChsKSB8fCAwOwogICAgICAgIHJldHVybiB3ID09PSAwID8gMCA6IChzLmdldChsKSB8fCAwKSAvIHc7CiAgICAgIH0KICAgICAgcmV0dXJuIGYuZ2V0KGwpID8/IDA7CiAgICB9OwogICAgdC5zb3J0KChsLCB3KSA9PiB7CiAgICAgIGNvbnN0IHAgPSBELmdldEFuY2VzdG9yUGF0aChsLCBlKSwgeCA9IEQuZ2V0QW5jZXN0b3JQYXRoKHcsIGUpOwogICAgICBsZXQgciA9IDA7CiAgICAgIGZvciAoOyByIDwgcC5sZW5ndGggJiYgciA8IHgubGVuZ3RoICYmIHBbcl0gPT09IHhbcl07ICkKICAgICAgICByKys7CiAgICAgIGNvbnN0IGggPSBwW3JdID8/IGwsIHUgPSB4W3JdID8/IHcsIEkgPSBjKGgpIC0gYyh1KTsKICAgICAgcmV0dXJuIE1hdGguYWJzKEkpID4gMWUtNSA/IEkgOiBvLmdldChsKSAtIG8uZ2V0KHcpIHx8IGgubG9jYWxlQ29tcGFyZSh1KTsKICAgIH0pOwogIH0KICBzdGF0aWMgZ2V0QW5jZXN0b3JQYXRoKHQsIGEpIHsKICAgIHZhciBvLCBmLCBzOwogICAgY29uc3QgaSA9IFt0XTsKICAgIGxldCBlID0gKChvID0gYS5ub2Rlc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IGEuY29udGFpbmVyc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpOwogICAgZm9yICg7IGU7ICkKICAgICAgaS51bnNoaWZ0KGUpLCBlID0gKHMgPSBhLmNvbnRhaW5lcnNbZV0pID09IG51bGwgPyB2b2lkIDAgOiBzLnBhcmVudElkOwogICAgcmV0dXJuIGk7CiAgfQogIHN0YXRpYyBnZXRCYXJ5Y2VudGVyKHQsIGEsIGksIGUpIHsKICAgIGNvbnN0IG8gPSBhLmdldCh0KTsKICAgIGlmICghbyB8fCBvLnNpemUgPT09IDApIHJldHVybiBlOwogICAgbGV0IGYgPSAwLCBzID0gMDsKICAgIGZvciAoY29uc3QgbiBvZiBvKQogICAgICBpLmhhcyhuKSAmJiAoZiArPSBpLmdldChuKSwgcysrKTsKICAgIHJldHVybiBzID09PSAwID8gZSA6IGYgLyBzOwogIH0KfQpjb25zdCBndCA9IDcwLCBKID0gMjg7CmNsYXNzIHV0IHsKICBjb25zdHJ1Y3Rvcih0ID0ge30pIHsKICAgIHRoaXMub3B0aW9ucyA9IHQ7CiAgfQogIGFycmFuZ2UodCwgYSwgaSwgZSkgewogICAgaWYgKGEubGVuZ3RoID09PSAwKQogICAgICByZXR1cm4geyB3aWR0aDogMCwgaGVpZ2h0OiAwLCBib3hlczogW10gfTsKICAgIGNvbnN0IG8gPSB0aGlzLm9wdGlvbnMuZGlyZWN0aW9uID8/ICJUQiIsIGYgPSBvID09PSAiVEIiIHx8IG8gPT09ICJCVCIsIHMgPSBvID09PSAiQlQiIHx8IG8gPT09ICJSTCIsIG4gPSBuZXcgU2V0KGEpLCBjID0gW10sIG0gPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpOwogICAgZm9yIChjb25zdCBTIG9mIE9iamVjdC52YWx1ZXMoaS5lZGdlcykpIHsKICAgICAgY29uc3QgUCA9IHRoaXMucmVzb2x2ZVRvRGlyZWN0Q2hpbGQoUy5zb3VyY2VJZCwgbiwgaSksIFIgPSB0aGlzLnJlc29sdmVUb0RpcmVjdENoaWxkKFMudGFyZ2V0SWQsIG4sIGkpOwogICAgICBpZiAoUCAmJiBSICYmIFAgIT09IFIpIHsKICAgICAgICBjb25zdCBFID0gYCR7UH0tPiR7Un1gOwogICAgICAgIG0uaGFzKEUpIHx8IChtLmFkZChFKSwgYy5wdXNoKHsgc291cmNlSWQ6IFAsIHRhcmdldElkOiBSIH0pKTsKICAgICAgfQogICAgfQogICAgY29uc3QgeyBhZGpMaXN0OiBkIH0gPSBaLmRlY291cGxlU3ViZ3JhcGgoYSwgYyksIGcgPSBodC5hc3NpZ25MYXllcnMoYSwgZCwgcyA/ICJhbGFwIiA6ICJhc2FwIiksIGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbUywgUF0gb2YgZy5lbnRyaWVzKCkpCiAgICAgIGZvciAoY29uc3QgUiBvZiBQKSBsLnNldChSLCBTKTsKICAgIGNvbnN0IHcgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBwID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHIgPSAoUykgPT4gewogICAgICBwLmhhcyhTKSB8fCBwLnNldChTLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKSwgeC5oYXMoUykgfHwgeC5zZXQoUywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICB9OwogICAgZm9yIChjb25zdCBTIG9mIGEpIHIoUyk7CiAgICBsZXQgaCA9IDA7CiAgICBmb3IgKGNvbnN0IFtTLCBQXSBvZiBkLmVudHJpZXMoKSkgewogICAgICBjb25zdCBSID0gbC5nZXQoUyk7CiAgICAgIGZvciAoY29uc3QgRSBvZiBQKSB7CiAgICAgICAgY29uc3QgVyA9IGwuZ2V0KEUpOwogICAgICAgIGlmIChXIC0gUiA8PSAxKQogICAgICAgICAgcC5nZXQoUykuYWRkKEUpLCB4LmdldChFKS5hZGQoUyk7CiAgICAgICAgZWxzZSB7CiAgICAgICAgICBsZXQgeSA9IFM7CiAgICAgICAgICBjb25zdCBNID0gaCsrOwogICAgICAgICAgZm9yIChsZXQgYiA9IFIgKyAxOyBiIDwgVzsgYisrKSB7CiAgICAgICAgICAgIGNvbnN0IEIgPSBgX19kdW1teV8ke019XyR7Yn1gOwogICAgICAgICAgICB3LmFkZChCKSwgcihCKSwgZy5oYXMoYikgfHwgZy5zZXQoYiwgW10pLCBnLmdldChiKS5wdXNoKEIpLCBsLnNldChCLCBiKSwgcC5nZXQoeSkuYWRkKEIpLCB4LmdldChCKS5hZGQoeSksIHkgPSBCOwogICAgICAgICAgfQogICAgICAgICAgcC5nZXQoeSkuYWRkKEUpLCB4LmdldChFKS5hZGQoeSk7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICBjb25zdCB1ID0gRC5taW5pbWl6ZUNyb3NzaW5ncyhnLCBwLCA2KSwgSSA9IEFycmF5LmZyb20odS5rZXlzKCkpLnNvcnQoKFMsIFApID0+IFMgLSBQKSwgQSA9IEkubWFwKChTKSA9PiB1LmdldChTKSksIEwgPSBNYXRoLm1heCgwLCAodGhpcy5vcHRpb25zLmNoYW5uZWxTcGFjaW5nID8/IEopIC0gSiksIHYgPSAoUykgPT4gewogICAgICBpZiAody5oYXMoUykpIHJldHVybiBMOwogICAgICBjb25zdCBQID0gZShTKTsKICAgICAgcmV0dXJuIGYgPyBQLndpZHRoIDogUC5oZWlnaHQ7CiAgICB9LCBUID0gaXQuYXNzaWduQnJhbmRlc0tvcGYoewogICAgICBsYXllcnM6IEEsCiAgICAgIGFkakxpc3Q6IHAsCiAgICAgIGluQWRqTGlzdDogeCwKICAgICAgZHVtbXlJZHM6IHcsCiAgICAgIGdldEJyZWFkdGg6IHYsCiAgICAgIHNlY29uZGFyeUdhcDogSgogICAgfSk7CiAgICBsZXQgayA9IDEgLyAwOwogICAgZm9yIChjb25zdCBTIG9mIGEpIHsKICAgICAgY29uc3QgUCA9IFQuZ2V0KFMpOwogICAgICBQICE9PSB2b2lkIDAgJiYgKGsgPSBNYXRoLm1pbihrLCBQKSk7CiAgICB9CiAgICBjb25zdCBPID0gTnVtYmVyLmlzRmluaXRlKGspICYmIGsgIT09IDAgPyAtayA6IDAsIE4gPSBzID8gWy4uLkldLnJldmVyc2UoKSA6IEksIFkgPSBbXTsKICAgIGxldCBDID0gMDsKICAgIGZvciAoY29uc3QgUyBvZiBOKSB7CiAgICAgIGNvbnN0IFAgPSAodS5nZXQoUykgfHwgW10pLmZpbHRlcigoRSkgPT4gIXcuaGFzKEUpKTsKICAgICAgaWYgKFAubGVuZ3RoID09PSAwKSBjb250aW51ZTsKICAgICAgbGV0IFIgPSAwOwogICAgICBmb3IgKGNvbnN0IEUgb2YgUCkgewogICAgICAgIGNvbnN0IFcgPSBlKEUpLCB5ID0gZiA/IFcuaGVpZ2h0IDogVy53aWR0aCwgTSA9IChULmdldChFKSA/PyAwKSArIE87CiAgICAgICAgWS5wdXNoKHsKICAgICAgICAgIGlkOiBFLAogICAgICAgICAgbG9jYWxYOiBmID8gTSA6IEMsCiAgICAgICAgICBsb2NhbFk6IGYgPyBDIDogTSwKICAgICAgICAgIHdpZHRoOiBXLndpZHRoLAogICAgICAgICAgaGVpZ2h0OiBXLmhlaWdodAogICAgICAgIH0pLCBSID0gTWF0aC5tYXgoUiwgeSk7CiAgICAgIH0KICAgICAgQyArPSBSICsgZ3Q7CiAgICB9CiAgICBjb25zdCBIID0gTWF0aC5tYXgoLi4uWS5tYXAoKFMpID0+IFMubG9jYWxYICsgUy53aWR0aCksIDApLCBxID0gTWF0aC5tYXgoLi4uWS5tYXAoKFMpID0+IFMubG9jYWxZICsgUy5oZWlnaHQpLCAwKTsKICAgIHJldHVybiB7IHdpZHRoOiBILCBoZWlnaHQ6IHEsIGJveGVzOiBZIH07CiAgfQogIHJlc29sdmVUb0RpcmVjdENoaWxkKHQsIGEsIGkpIHsKICAgIHZhciBvLCBmOwogICAgbGV0IGUgPSB0OwogICAgZm9yICg7IGU7ICkgewogICAgICBpZiAoYS5oYXMoZSkpIHJldHVybiBlOwogICAgICBlID0gKChvID0gaS5ub2Rlc1tlXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IGkuY29udGFpbmVyc1tlXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpID8/IG51bGw7CiAgICB9CiAgICByZXR1cm4gbnVsbDsKICB9Cn0KY29uc3QgJCA9IDMyLCBydCA9IDI0OwpjbGFzcyB3dCB7CiAgY29uc3RydWN0b3IodCA9IDEuNTUpIHsKICAgIHRoaXMudGFyZ2V0QXNwZWN0ID0gdDsKICB9CiAgYXJyYW5nZSh0LCBhLCBpLCBlKSB7CiAgICBpZiAoYS5sZW5ndGggPT09IDApCiAgICAgIHJldHVybiB7IHdpZHRoOiAwLCBoZWlnaHQ6IDAsIGJveGVzOiBbXSB9OwogICAgY29uc3QgbyA9IGEubWFwKChzKSA9PiB7CiAgICAgIGNvbnN0IG4gPSBlKHMpOwogICAgICByZXR1cm4geyBpZDogcywgd2lkdGg6IG4ud2lkdGgsIGhlaWdodDogbi5oZWlnaHQgfTsKICAgIH0pLCBmID0gdGhpcy5maW5kQmVzdFRpZ2h0UGFja2luZyhvLCB0aGlzLnRhcmdldEFzcGVjdCk7CiAgICByZXR1cm4geyB3aWR0aDogZi53aWR0aCwgaGVpZ2h0OiBmLmhlaWdodCwgYm94ZXM6IGYuYm94ZXMgfTsKICB9CiAgZmluZEJlc3RUaWdodFBhY2tpbmcodCwgYSkgewogICAgaWYgKHQubGVuZ3RoID09PSAxKQogICAgICByZXR1cm4gewogICAgICAgIHdpZHRoOiB0WzBdLndpZHRoLAogICAgICAgIGhlaWdodDogdFswXS5oZWlnaHQsCiAgICAgICAgYm94ZXM6IFt7IGlkOiB0WzBdLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogMCwgd2lkdGg6IHRbMF0ud2lkdGgsIGhlaWdodDogdFswXS5oZWlnaHQgfV0sCiAgICAgICAgc2NvcmU6IDAKICAgICAgfTsKICAgIGNvbnN0IGkgPSB0LnJlZHVjZSgoZCwgZykgPT4gZCArIGcud2lkdGggKiBnLmhlaWdodCwgMCksIGUgPSBNYXRoLm1heCguLi50Lm1hcCgoZCkgPT4gZC53aWR0aCkpLCBvID0gWy4uLnRdLnNvcnQoKGQsIGcpID0+IGcud2lkdGggLSBkLndpZHRoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHMgPSB0LnJlZHVjZSgoZCwgZykgPT4gZCArIGcud2lkdGgsIDApICsgKHQubGVuZ3RoIC0gMSkgKiAkOwogICAgZi5hZGQocyksIGYuYWRkKGUpOwogICAgY29uc3QgbiA9IE1hdGgubWF4KGUsIE1hdGguc3FydChpICogYSkpOwogICAgZi5hZGQobiksIGYuYWRkKG4gKiAwLjg1KSwgZi5hZGQobiAqIDEuMTUpOwogICAgY29uc3QgYyA9IE1hdGgubWluKHQubGVuZ3RoLCA2KTsKICAgIGZvciAobGV0IGQgPSAyOyBkIDw9IGM7IGQrKykgewogICAgICBsZXQgZyA9IDA7CiAgICAgIGZvciAobGV0IGwgPSAwOyBsIDwgZCAmJiBsIDwgby5sZW5ndGg7IGwrKykKICAgICAgICBnICs9IG9bbF0ud2lkdGg7CiAgICAgIGcgKz0gKGQgLSAxKSAqICQsIGcgPj0gZSAmJiBmLmFkZChnKTsKICAgIH0KICAgIGxldCBtID0gbnVsbDsKICAgIGZvciAoY29uc3QgZCBvZiBmKSB7CiAgICAgIGNvbnN0IGcgPSB0aGlzLnNpbXVsYXRlU2t5bGluZVBhY2tpbmcodCwgZCksIGwgPSBnLndpZHRoICogZy5oZWlnaHQsIHcgPSBNYXRoLm1heCgwLCBsIC0gaSksIHAgPSBnLndpZHRoIC8gTWF0aC5tYXgoMSwgZy5oZWlnaHQpLCB4ID0gTWF0aC5hYnMoTWF0aC5sb2cocCAvIGEpKSwgciA9IHcgLyBpICogMiArIHggKiAwLjI1OwogICAgICBnLnNjb3JlID0gciwgKCFtIHx8IHIgPCBtLnNjb3JlKSAmJiAobSA9IGcpOwogICAgfQogICAgcmV0dXJuIG07CiAgfQogIHNpbXVsYXRlU2t5bGluZVBhY2tpbmcodCwgYSkgewogICAgY29uc3QgaSA9IFsuLi50XS5zb3J0KChuLCBjKSA9PiBjLmhlaWdodCAtIG4uaGVpZ2h0KSwgZSA9IFt7IHg6IDAsIHdpZHRoOiBhLCB5OiAwIH1dLCBvID0gW107CiAgICBmb3IgKGNvbnN0IG4gb2YgaSkgewogICAgICBsZXQgYyA9IDEgLyAwLCBtID0gLTE7CiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgZS5sZW5ndGg7IHIrKykgewogICAgICAgIGlmIChlW3JdLnggKyBuLndpZHRoID4gYSkgY29udGludWU7CiAgICAgICAgbGV0IHUgPSAwLCBJID0gMDsKICAgICAgICBmb3IgKGxldCBBID0gcjsgQSA8IGUubGVuZ3RoICYmIEkgPCBuLndpZHRoOyBBKyspCiAgICAgICAgICB1ID0gTWF0aC5tYXgodSwgZVtBXS55KSwgSSArPSBlW0FdLndpZHRoOwogICAgICAgIHUgPCBjICYmIChjID0gdSwgbSA9IHIpOwogICAgICB9CiAgICAgIGlmIChtID09PSAtMSkgewogICAgICAgIGNvbnN0IHIgPSBNYXRoLm1heCguLi5lLm1hcCgodSkgPT4gdS55KSksIGggPSByID09PSAwID8gMCA6IHIgKyBydDsKICAgICAgICBvLnB1c2goeyBpZDogbi5pZCwgbG9jYWxYOiAwLCBsb2NhbFk6IGgsIHdpZHRoOiBuLndpZHRoLCBoZWlnaHQ6IG4uaGVpZ2h0IH0pLCBlLmxlbmd0aCA9IDAsIGUucHVzaCh7IHg6IDAsIHdpZHRoOiBuLndpZHRoICsgJCwgeTogaCArIG4uaGVpZ2h0IH0pLCBhID4gbi53aWR0aCArICQgJiYgZS5wdXNoKHsKICAgICAgICAgIHg6IG4ud2lkdGggKyAkLAogICAgICAgICAgd2lkdGg6IGEgLSAobi53aWR0aCArICQpLAogICAgICAgICAgeTogMAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGQgPSBlW21dLngsIGcgPSBjID09PSAwID8gMCA6IGMgKyBydDsKICAgICAgby5wdXNoKHsgaWQ6IG4uaWQsIGxvY2FsWDogZCwgbG9jYWxZOiBnLCB3aWR0aDogbi53aWR0aCwgaGVpZ2h0OiBuLmhlaWdodCB9KTsKICAgICAgY29uc3QgbCA9IG4ud2lkdGggKyAkLCB3ID0gZyArIG4uaGVpZ2h0LCBwID0geyB4OiBkLCB3aWR0aDogbCwgeTogdyB9LCB4ID0gW107CiAgICAgIGZvciAoY29uc3QgciBvZiBlKQogICAgICAgIHIueCArIHIud2lkdGggPD0gZCB8fCByLnggPj0gZCArIGwgPyB4LnB1c2gocikgOiAoci54IDwgZCAmJiB4LnB1c2goeyB4OiByLngsIHdpZHRoOiBkIC0gci54LCB5OiByLnkgfSksIHIueCArIHIud2lkdGggPiBkICsgbCAmJiB4LnB1c2goewogICAgICAgICAgeDogZCArIGwsCiAgICAgICAgICB3aWR0aDogci54ICsgci53aWR0aCAtIChkICsgbCksCiAgICAgICAgICB5OiByLnkKICAgICAgICB9KSk7CiAgICAgIHgucHVzaChwKSwgeC5zb3J0KChyLCBoKSA9PiByLnggLSBoLngpLCBlLmxlbmd0aCA9IDAsIGUucHVzaCguLi54KTsKICAgIH0KICAgIGNvbnN0IGYgPSBNYXRoLm1heCguLi5vLm1hcCgobikgPT4gbi5sb2NhbFggKyBuLndpZHRoKSwgMCksIHMgPSBNYXRoLm1heCguLi5vLm1hcCgobikgPT4gbi5sb2NhbFkgKyBuLmhlaWdodCksIDApOwogICAgcmV0dXJuIHsgd2lkdGg6IGYsIGhlaWdodDogcywgYm94ZXM6IG8sIHNjb3JlOiAwIH07CiAgfQp9CmZ1bmN0aW9uIGF0KEcsIHQsIGEpIHsKICB2YXIgbywgZjsKICBsZXQgaSA9IEcsIGUgPSBudWxsOwogIGZvciAoOyBpOyApCiAgICBhLmhhcyhpKSAmJiAoZSA9IGkpLCBpID0gKChvID0gdC5ub2Rlc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IHQuY29udGFpbmVyc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpID8/IHZvaWQgMDsKICByZXR1cm4gZSA/PyBHOwp9CmNsYXNzIHB0IHsKICBhc3luYyBleGVjdXRlKHQsIGEsIGkpIHsKICAgIGNvbnN0IGUgPSBPYmplY3QudmFsdWVzKHQuY29udGFpbmVycyksIG8gPSBuZXcgU2V0KAogICAgICBlLmZpbHRlcigoZCkgPT4gISFkLmNvbGxhcHNlZCkubWFwKChkKSA9PiBkLmlkKQogICAgKSwgZiA9IHt9OwogICAgZm9yIChjb25zdCBbZCwgZ10gb2YgT2JqZWN0LmVudHJpZXModC5lZGdlcykpIHsKICAgICAgY29uc3QgbCA9IGF0KGcuc291cmNlSWQsIHQsIG8pLCB3ID0gYXQoZy50YXJnZXRJZCwgdCwgbyk7CiAgICAgIGwgIT09IHcgJiYgKGZbZF0gPSB7CiAgICAgICAgLi4uZywKICAgICAgICBzb3VyY2VJZDogbCwKICAgICAgICB0YXJnZXRJZDogdwogICAgICB9KTsKICAgIH0KICAgIGNvbnN0IHMgPSB7CiAgICAgIC4uLnQsCiAgICAgIGVkZ2VzOiBmCiAgICB9LCBuID0gT2JqZWN0LmtleXModC5jb250YWluZXJzKS5sZW5ndGgsIG0gPSAoaSAhPSBudWxsICYmIGkubW9kZSAmJiBpLm1vZGUgIT09ICJhdXRvIiA/IGkubW9kZSA6IG4gPiAwID8gImNvbmN1cnJlbnQiIDogImZsb3ciKSA9PT0gImNvbmN1cnJlbnQiID8gbmV3IHd0KChpID09IG51bGwgPyB2b2lkIDAgOiBpLmFzcGVjdFJhdGlvKSA/PyAxLjU1KSA6IG5ldyB1dChpKTsKICAgIHJldHVybiBRLmV4ZWN1dGUocywgbSwgYSk7CiAgfQp9CmNvbnN0IG10ID0gbmV3IHB0KCk7CnNlbGYub25tZXNzYWdlID0gYXN5bmMgKEcpID0+IHsKICBjb25zdCB7IGlkOiB0LCBncmFwaDogYSwgbWVhc3VyZW1lbnRzOiBpLCBvcHRpb25zOiBlIH0gPSBHLmRhdGE7CiAgdHJ5IHsKICAgIGNvbnN0IG8gPSBuZXcgTWFwKGkpLCBmID0gYXdhaXQgbXQuZXhlY3V0ZShhLCBvLCBlKTsKICAgIHNlbGYucG9zdE1lc3NhZ2UoeyBpZDogdCwgc3VjY2VzczogITAsIGxheW91dDogZiB9KTsKICB9IGNhdGNoIChvKSB7CiAgICBzZWxmLnBvc3RNZXNzYWdlKHsgaWQ6IHQsIHN1Y2Nlc3M6ICExLCBlcnJvcjogby5tZXNzYWdlIH0pOwogIH0KfTsK", Ig = (c) => Uint8Array.from(atob(c), (t) => t.charCodeAt(0)), Ke = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", Ig(Ze)], { type: "text/javascript;charset=utf-8" });
function ig(c) {
  let t;
  try {
    if (t = Ke && (self.URL || self.webkitURL).createObjectURL(Ke), !t) throw "";
    const g = new Worker(t, {
      type: "module",
      name: c == null ? void 0 : c.name
    });
    return g.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(t);
    }), g;
  } catch {
    return new Worker(
      "data:text/javascript;base64," + Ze,
      {
        type: "module",
        name: c == null ? void 0 : c.name
      }
    );
  }
}
class Cg {
  constructor() {
    Mt(this, "worker", null);
    Mt(this, "pendingRequests", /* @__PURE__ */ new Map());
    Mt(this, "fallbackEngine", new sg());
    if (typeof Worker < "u")
      try {
        this.worker = new ig(), this.worker.onmessage = (t) => {
          const { id: g, success: l, layout: I, error: r } = t.data, d = this.pendingRequests.get(g);
          d && (this.pendingRequests.delete(g), l ? d.resolve(I) : d.reject(new Error(r)));
        }, this.worker.onerror = (t) => {
          console.warn("[SysFlow Worker] Error in worker, falling back to sync engine:", t);
        };
      } catch (t) {
        console.warn("[SysFlow Worker] Failed to instantiate worker. Falling back to sync engine:", t), this.worker = null;
      }
  }
  execute(t, g, l) {
    return this.worker ? new Promise((I, r) => {
      const d = `req_${Date.now()}_${Math.random()}`;
      this.pendingRequests.set(d, { resolve: I, reject: r });
      const e = Array.from(g.entries());
      this.worker.postMessage({
        id: d,
        graph: t,
        measurements: e,
        options: l
      });
    }) : this.fallbackEngine.execute(t, g, l);
  }
  dispose() {
    this.worker && (this.worker.terminate(), this.worker = null), this.pendingRequests.clear();
  }
}
class rg {
  canDrag() {
    return !0;
  }
  onDragMove(t) {
    return t.cursorWorld;
  }
  onDragEnd(t) {
    const { draggedEntity: g, hoveredEntity: l, graph: I } = t;
    return l && l.id === g.id ? null : l && I.containers[l.id] ? g.parentId === l.id ? null : {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: g.id,
        newParentId: l.id
      }
    } : !l && g.parentId !== null && g.parentId !== void 0 ? {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: g.id,
        newParentId: null
      }
    } : null;
  }
}
class Zg {
  constructor() {
    Mt(this, "dragOffThreshold", 60);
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
      selectedEntities: l,
      hoveredEdge: I,
      hoveredEntity: r,
      cursorWorld: d,
      startWorldPos: e,
      graph: o
    } = t, A = l && l.length > 1 ? l : [g], m = A.length > 1, w = Math.hypot(
      d.x - e.x,
      d.y - e.y
    );
    if (r && o.containers[r.id]) {
      const f = A.filter((K) => K.id !== r.id && K.parentId !== r.id).map((K) => K.id);
      return f.length === 0 ? null : m ? {
        type: "ENTITIES_REPARENT",
        payload: {
          entityIds: f,
          newParentId: r.id
        }
      } : {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: f[0],
          newParentId: r.id
        }
      };
    }
    if (!r && !I) {
      if (m) {
        if (w >= this.dragOffThreshold) {
          const v = A.filter((s) => s.parentId !== null && s.parentId !== void 0).map((s) => s.id);
          if (v.length > 0)
            return {
              type: "ENTITIES_REPARENT",
              payload: {
                entityIds: v,
                newParentId: null
              }
            };
        }
        return null;
      }
      const f = Object.values(o.edges).filter(
        (v) => v.targetId === g.id
      ), K = Object.values(o.edges).filter(
        (v) => v.sourceId === g.id
      );
      return f.length === 1 && K.length === 1 && f[0].sourceId !== K[0].targetId && w >= this.dragOffThreshold ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: g.id,
          incomingEdgeId: f[0].id,
          outgoingEdgeId: K[0].id
        }
      } : w >= this.dragOffThreshold && g.parentId !== null && g.parentId !== void 0 ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: g.id,
          newParentId: null
        }
      } : null;
    }
    if (m)
      return null;
    const G = (f) => {
      const K = o.nodes[f.id] || f;
      if (!K.ports || K.ports.length === 0) return "";
      const v = Object.values(o.edges).find((u) => u.targetId === f.id);
      if (v) {
        const u = K.ports.find((i) => i.id === v.targetPortId);
        if (u) return u.id;
      }
      const s = new Set(
        Object.values(o.edges).filter((u) => u.sourceId === f.id).map((u) => u.sourcePortId)
      ), n = K.ports.find((u) => !s.has(u.id));
      return n ? n.id : K.ports[0].id;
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
    if (r && r.id !== g.id && o.nodes[r.id]) {
      const f = Object.values(o.edges).find(
        (K) => K.targetId === r.id && K.sourceId !== g.id
      );
      if (f)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: f.id,
            newSourceId: f.sourceId,
            newTargetId: g.id,
            newTargetPortId: G(g)
          }
        };
    }
    return null;
  }
}
function cg(c, t = { min: 0.15, max: 3 }) {
  const [g, l] = ct({
    x: 80,
    y: 80,
    zoom: 1
  }), I = it(g), r = it(!1), d = it({ x: 0, y: 0 }), e = t.min, o = t.max, A = O(
    (k) => {
      const B = typeof k == "function" ? k(I.current) : k;
      I.current = B, l(B);
    },
    []
  ), m = O(
    (k, B) => {
      k === 0 && B === 0 || A((Z) => ({
        ...Z,
        x: Z.x + k,
        y: Z.y + B
      }));
    },
    [A]
  ), w = O(
    (k, B) => {
      if (!c.current) return { x: k, y: B };
      const Z = c.current.getBoundingClientRect(), h = I.current;
      return {
        x: (k - Z.left - h.x) / h.zoom,
        y: (B - Z.top - h.y) / h.zoom
      };
    },
    [c]
  ), G = O(
    (k) => {
      if (!c.current) return;
      const B = [
        ...Object.values(k.nodes),
        ...Object.values(k.containers)
      ];
      if (B.length === 0) {
        A({ x: 80, y: 80, zoom: 1 });
        return;
      }
      let Z = 1 / 0, h = 1 / 0, p = -1 / 0, a = -1 / 0;
      for (const Y of B)
        Z = Math.min(Z, Y.x), h = Math.min(h, Y.y), p = Math.max(p, Y.x + Y.width), a = Math.max(a, Y.y + Y.height);
      const b = c.current.getBoundingClientRect(), D = 80, X = Math.max(p - Z, 100), M = Math.max(a - h, 100), E = (b.width - D * 2) / X, H = (b.height - D * 2) / M, T = Math.min(
        Math.max(Math.min(E, H), e),
        Math.min(o, 1.25)
      ), W = (b.width - X * T) / 2 - Z * T, V = (b.height - M * T) / 2 - h * T;
      A({
        x: W,
        y: V,
        zoom: T
      });
    },
    [c, e, o, A]
  );
  Kt(() => {
    const k = c.current;
    if (!k) return;
    const B = (Z) => {
      Z.preventDefault(), Z.stopPropagation();
      const h = Z.deltaMode === 1 ? 16 : Z.deltaMode === 2 ? 400 : 1, p = Z.deltaX * h, a = Z.deltaY * h;
      if (Z.ctrlKey || Z.metaKey) {
        const b = k.getBoundingClientRect(), D = Z.clientX - b.left, X = Z.clientY - b.top, M = I.current, E = Math.max(-100, Math.min(100, a)), H = Math.exp(-E * 0.01), T = Math.min(Math.max(M.zoom * H, e), o), W = D - (D - M.x) * (T / M.zoom), V = X - (X - M.y) * (T / M.zoom);
        A({ x: W, y: V, zoom: T });
      } else
        A((b) => ({
          ...b,
          x: b.x - p,
          y: b.y - a
        }));
    };
    return k.addEventListener("wheel", B, { passive: !1 }), () => {
      k.removeEventListener("wheel", B);
    };
  }, [c, e, o, A]);
  const f = O((k) => {
  }, []), K = O((k, B) => {
    r.current = !0;
    const Z = I.current;
    d.current = { x: k - Z.x, y: B - Z.y };
  }, []), v = O(
    (k, B) => {
      r.current && A((Z) => ({
        ...Z,
        x: k - d.current.x,
        y: B - d.current.y
      }));
    },
    [A]
  ), s = O(() => {
    r.current = !1;
  }, []), n = O(
    (k, B, Z, h, p) => {
      if (!c.current) return;
      const a = c.current.getBoundingClientRect(), b = Math.min(Math.max(p, e), o);
      A({
        x: Z - a.left - k * b,
        y: h - a.top - B * b,
        zoom: b
      });
    },
    [c, e, o, A]
  ), u = O(() => {
    A({ x: 80, y: 80, zoom: 1 });
  }, [A]), i = O(
    (k) => {
      A((B) => {
        const Z = Math.min(Math.max(B.zoom * k, e), o);
        if (!c.current)
          return { ...B, zoom: Z };
        const h = c.current.getBoundingClientRect(), p = h.width / 2, a = h.height / 2, b = Z / B.zoom;
        return {
          x: p - (p - B.x) * b,
          y: a - (a - B.y) * b,
          zoom: Z
        };
      });
    },
    [c, e, o, A]
  ), y = O(() => i(1.2), [i]), S = O(() => i(1 / 1.2), [i]);
  return {
    transform: g,
    setTransform: A,
    panBy: m,
    screenToWorld: w,
    onWheel: f,
    startPan: K,
    updatePan: v,
    endPan: s,
    applyPinch: n,
    resetTransform: u,
    zoomIn: y,
    zoomOut: S,
    zoomToFit: G,
    isPanning: r
  };
}
function dg(c) {
  const [t, g] = ct(
    /* @__PURE__ */ new Map()
  );
  it(/* @__PURE__ */ new Map());
  const l = it(/* @__PURE__ */ new Map()), I = O((r, d) => {
    d ? l.current.set(r, d) : l.current.delete(r);
  }, []);
  return Kt(() => {
    const r = new ResizeObserver((d) => {
      let e = !1;
      const o = new Map(t);
      for (const A of d) {
        const m = A.target.getAttribute("data-sysflow-measure-id");
        if (!m) continue;
        const w = Math.ceil(A.contentRect.width), G = Math.ceil(A.contentRect.height), f = o.get(m);
        (!f || f.width !== w || f.height !== G) && (o.set(m, { width: w, height: G }), e = !0);
      }
      e && g(o);
    });
    return l.current.forEach((d) => r.observe(d)), () => {
      r.disconnect();
    };
  }, [c]), { measurements: t, registerMeasureElement: I };
}
function lg(c, t, g, l, I, r = []) {
  const [d, e] = ct(null), o = it(d);
  o.current = d;
  const A = it(null), m = it(!1), w = it(!1), [G, f] = ct(null), K = it(null), v = it(null), s = O(
    (B, Z) => {
      let h = null, p = 1 / 0;
      for (const [a, b] of Object.entries(t.containers))
        if (a !== Z && B.x >= b.x && B.x <= b.x + b.width && B.y >= b.y && B.y <= b.y + b.height) {
          const D = b.width * b.height;
          D < p && (p = D, h = c.containers[a] || null);
        }
      if (h) return h;
      for (const [a, b] of Object.entries(t.nodes))
        if (a !== Z && B.x >= b.x && B.x <= b.x + b.width && B.y >= b.y && B.y <= b.y + b.height)
          return c.nodes[a] || null;
      return null;
    },
    [t, c]
  ), n = O(
    (B, Z) => {
      let h = null, p = 45;
      for (const a of Object.values(c.edges)) {
        if (a.sourceId === Z || a.targetId === Z) continue;
        const b = t.nodes[a.sourceId] || t.containers[a.sourceId], D = t.nodes[a.targetId] || t.containers[a.targetId];
        if (!b || !D) continue;
        const X = b.x + b.width, M = b.y + b.height / 2, E = D.x, H = D.y + D.height / 2;
        for (let T = 0; T <= 10; T++) {
          const W = T / 10, V = (1 - W) * X + W * E, Y = (1 - W) * M + W * H, N = Math.hypot(B.x - V, B.y - Y);
          N < p && (p = N, h = a);
        }
      }
      return h;
    },
    [t, c]
  ), u = O(
    (B, Z) => {
      if (Z.stopPropagation(), g.canDrag && !g.canDrag(B, c))
        return;
      const p = r.length > 1 && r.includes(B.id) ? r.map(
        (b) => c.nodes[b] ?? c.containers[b]
      ).filter((b) => !!b) : [B];
      A.current = { x: Z.clientX, y: Z.clientY }, m.current = !1, w.current = !1;
      const a = l(Z.clientX, Z.clientY);
      e({
        draggedEntity: B,
        draggedEntities: p.length > 0 ? p : [B],
        ghostPosition: a,
        startPosition: a
      });
    },
    [c, g, l, r]
  ), i = O(
    (B, Z) => {
      const h = o.current;
      if (!h) return;
      !m.current && A.current && Math.hypot(
        B - A.current.x,
        Z - A.current.y
      ) > 4 && (m.current = !0);
      const p = l(B, Z), a = s(
        p,
        h.draggedEntity.id
      ), b = n(
        p,
        h.draggedEntity.id
      );
      K.current = a, v.current = b, a && c.containers[a.id] ? f(a.id) : f(null);
      const D = g.onDragMove ? g.onDragMove({
        draggedEntity: h.draggedEntity,
        selectedEntities: h.draggedEntities,
        cursorWorld: p,
        startWorldPos: h.startPosition,
        hoveredEntity: a,
        hoveredEdge: b,
        graph: c,
        layout: t
      }) : p;
      D && e((X) => X ? { ...X, ghostPosition: D } : null);
    },
    [l, g, c, t, s, n]
  ), y = O(
    (B) => {
      i(B.clientX, B.clientY);
    },
    [i]
  ), S = O(
    (B) => {
      const Z = o.current;
      if (!Z) return;
      m.current && (w.current = !0, window.setTimeout(() => {
        w.current = !1;
      }, 0)), A.current = null, m.current = !1;
      const h = l(B.clientX, B.clientY), p = s(h, Z.draggedEntity.id), a = n(h, Z.draggedEntity.id), b = g.onDragEnd({
        draggedEntity: Z.draggedEntity,
        selectedEntities: Z.draggedEntities,
        cursorWorld: h,
        startWorldPos: Z.startPosition,
        hoveredEntity: p,
        hoveredEdge: a,
        graph: c,
        layout: t
      });
      try {
        b && I(b);
      } finally {
        e(null), f(null), K.current = null, v.current = null;
      }
      e(null), f(null), K.current = null, v.current = null;
    },
    [l, g, c, t, s, n, I]
  ), k = O(() => w.current ? (w.current = !1, !0) : !1, []);
  return {
    dragState: d,
    hoveredContainerId: G,
    handlePointerDown: u,
    handlePointerMove: y,
    handlePointerUp: S,
    updateDragAtScreenPos: i,
    consumeSuppressClick: k
  };
}
function ag(c, t) {
  const g = [], l = [], I = [], r = [], d = [], e = [], o = [], A = [];
  for (const [m, w] of Object.entries(t.nodes))
    c.nodes[m] ? c.nodes[m] !== w && l.push(w) : g.push(w);
  for (const m of Object.keys(c.nodes))
    t.nodes[m] || I.push(m);
  for (const [m, w] of Object.entries(t.containers))
    c.containers[m] ? c.containers[m] !== w && d.push(w) : r.push(w);
  for (const m of Object.keys(c.containers))
    t.containers[m] || e.push(m);
  for (const [m, w] of Object.entries(t.edges))
    c.edges[m] || o.push(w);
  for (const [m, w] of Object.entries(c.edges))
    t.edges[m] || A.push(w);
  return {
    createdNodes: g,
    updatedNodes: l,
    deletedNodes: I,
    createdContainers: r,
    updatedContainers: d,
    deletedContainers: e,
    createdEdges: o,
    deletedEdges: A
  };
}
function Ag(c) {
  return c.createdNodes.length > 0 || c.updatedNodes.length > 0 || c.deletedNodes.length > 0 || c.deletedContainers && c.deletedContainers.length > 0 || c.createdEdges.length > 0 || c.deletedEdges.length > 0;
}
function Lg(c, t) {
  const [g, l] = ct({
    history: [c],
    index: 0
  }), [I, r] = ct(null), d = it(t);
  d.current = t;
  const e = g.history[g.index] ?? g.history[0] ?? c, o = O((i) => {
    var S;
    const y = fe(i);
    if ((S = d.current) != null && S.onMutate) {
      const k = ag(e, y);
      Ag(k) && d.current.onMutate(k);
    }
    l((k) => {
      const B = k.history.slice(0, k.index + 1);
      return {
        history: [...B, y],
        index: B.length
      };
    });
  }, [e]), A = O((i) => {
    const y = fe(i);
    l({
      history: [y],
      index: 0
    });
  }, []), m = O(() => {
    l((i) => ({
      ...i,
      index: Math.max(0, i.index - 1)
    }));
  }, []), w = O(() => {
    l((i) => ({
      ...i,
      index: Math.min(i.history.length - 1, i.index + 1)
    }));
  }, []), G = O(
    (i) => {
      var Z;
      if (!i || i.length === 0) return;
      let y = i;
      if ((Z = d.current) != null && Z.canDelete) {
        const h = d.current.canDelete(i);
        if (typeof h == "boolean") {
          if (!h) return;
        } else Array.isArray(h) && (y = h);
      }
      if (y.length === 0) return;
      const S = { ...e.nodes }, k = { ...e.containers }, B = { ...e.edges };
      for (const h of y)
        delete S[h], delete k[h], delete B[h];
      o({
        ...e,
        nodes: S,
        containers: k,
        edges: B
      });
    },
    [e, o]
  ), f = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (i) => {
    const y = Math.random() * 16 | 0;
    return (i === "x" ? y : y & 3 | 8).toString(16);
  }), K = O(
    (i) => {
      var k, B, Z;
      const y = e, S = d.current;
      if (i.type === "ENTITY_REPARENT") {
        const { entityId: h, newParentId: p } = i.payload, a = {
          ...y,
          nodes: { ...y.nodes },
          containers: { ...y.containers }
        };
        a.nodes[h] ? a.nodes[h] = { ...a.nodes[h], parentId: p } : a.containers[h] && (a.containers[h] = { ...a.containers[h], parentId: p }), o(a);
      } else if (i.type === "ENTITIES_REPARENT") {
        const { entityIds: h, newParentId: p } = i.payload;
        if (!h || h.length === 0) return;
        const a = { ...y.nodes }, b = { ...y.containers };
        let D = !1;
        for (const X of h)
          a[X] && a[X].parentId !== p ? (a[X] = { ...a[X], parentId: p }, D = !0) : b[X] && b[X].parentId !== p && (b[X] = {
            ...b[X],
            parentId: p
          }, D = !0);
        D && o({
          ...y,
          nodes: a,
          containers: b
        });
      } else if (i.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: h, direction: p, suggestedNewNodeId: a, suggestedNewEdge1Id: b, suggestedNewEdge2Id: D } = i.payload, X = y.edges[h.id];
        if (!X) return;
        const M = y.nodes[X.sourceId];
        if (S != null && S.canConnect && (!S.canConnect(X.sourceId, a) || !S.canConnect(a, X.targetId)))
          return;
        const E = p === "BT", H = p === "TB", T = `p_in_${Date.now()}`, W = `p_out_${Date.now() + 1}`;
        let V = "left", Y = "right";
        E ? (V = "bottom", Y = "top") : H ? (V = "top", Y = "bottom") : p === "RL" && (V = "right", Y = "left");
        const N = (k = S == null ? void 0 : S.createNodeEntity) == null ? void 0 : k.call(S, {
          edge: X,
          direction: p,
          suggestedType: (M == null ? void 0 : M.type) || "FlowTask"
        }), F = {
          id: (N == null ? void 0 : N.id) || a,
          label: (N == null ? void 0 : N.label) || `Node ${Object.keys(y.nodes).length + 1}`,
          type: (N == null ? void 0 : N.type) || (M == null ? void 0 : M.type) || "FlowTask",
          parentId: (N == null ? void 0 : N.parentId) ?? (M == null ? void 0 : M.parentId) ?? null,
          ports: (N == null ? void 0 : N.ports) || [
            { id: T, label: "in", side: V },
            { id: W, label: "out", side: Y }
          ],
          data: (N == null ? void 0 : N.data) || {},
          ...N
        }, j = F.ports.find((_) => _.label.toLowerCase().includes("in")) || F.ports.find((_) => _.side === (E ? "bottom" : "top")) || F.ports[0], It = F.ports.find((_) => _.label.toLowerCase().includes("out")) || F.ports.find((_) => _.side === (E ? "top" : "bottom")) || F.ports[F.ports.length - 1], dt = j ? j.id : T, J = It ? It.id : W, lt = {
          id: b,
          sourceId: X.sourceId,
          sourcePortId: X.sourcePortId,
          targetId: F.id,
          targetPortId: dt
        }, Bt = {
          id: D,
          sourceId: F.id,
          sourcePortId: J,
          targetId: X.targetId,
          targetPortId: X.targetPortId
        }, $ = { ...y.edges };
        delete $[X.id], $[b] = lt, $[D] = Bt, o({
          ...y,
          nodes: { ...y.nodes, [F.id]: F },
          edges: $
        });
      } else if (i.type === "NODE_EXTRACT") {
        const { incomingEdgeId: h, outgoingEdgeId: p } = i.payload, a = y.edges[h], b = y.edges[p];
        if (!a || !b || S != null && S.canConnect && !S.canConnect(a.sourceId, b.targetId))
          return;
        const D = { ...y.edges };
        delete D[h], delete D[p];
        const X = f();
        D[X] = {
          id: X,
          sourceId: a.sourceId,
          sourcePortId: a.sourcePortId,
          targetId: b.targetId,
          targetPortId: b.targetPortId
        }, o({
          ...y,
          edges: D
        });
      } else if (i.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: h,
          position: p,
          portId: a,
          direction: b,
          suggestedNewNodeId: D,
          suggestedNewEdgeId: X
        } = i.payload, M = b === "BT", E = b === "TB", H = b === "RL", T = M ? "bottom" : E ? "top" : H ? "right" : "left", W = M ? "top" : E ? "bottom" : H ? "left" : "right", V = `p_in_${Date.now()}`, Y = `p_out_${Date.now() + 1}`, N = a ? h.ports.find((z) => z.id === a) : void 0, F = ((B = N == null ? void 0 : N.label) == null ? void 0 : B.toLowerCase()) || "", j = F === "in" || F.startsWith("in_") || F.endsWith("_in"), It = F === "out" || F.startsWith("out_") || F.endsWith("_out"), J = j ? !0 : It ? !1 : M && p === "bottom" || E && p === "top" || !M && !E && !H && p === "left" || H && p === "right", lt = J ? D : h.id, Bt = J ? h.id : D;
        if (S != null && S.canConnect && !S.canConnect(lt, Bt))
          return;
        const $ = (Z = S == null ? void 0 : S.createNodeEntity) == null ? void 0 : Z.call(S, {
          sourceNode: h,
          position: p,
          direction: b,
          suggestedType: h.type
        }), _ = {
          id: ($ == null ? void 0 : $.id) || D,
          label: ($ == null ? void 0 : $.label) || `Node ${Object.keys(y.nodes).length + 1}`,
          type: ($ == null ? void 0 : $.type) || h.type,
          ports: ($ == null ? void 0 : $.ports) || [
            { id: V, label: "in", side: T },
            { id: Y, label: "out", side: W }
          ],
          data: ($ == null ? void 0 : $.data) || {},
          parentId: ($ == null ? void 0 : $.parentId) ?? (h == null ? void 0 : h.parentId) ?? null,
          ...$
        }, bt = _.ports.find((z) => z.label.toLowerCase().includes("in")) || _.ports.find((z) => z.side === T) || _.ports[0], Ct = _.ports.find((z) => z.label.toLowerCase().includes("out")) || _.ports.find((z) => z.side === W) || _.ports[_.ports.length - 1], jt = bt ? bt.id : V, Jt = Ct ? Ct.id : Y, Yt = N || h.ports.find((z) => z.label.toLowerCase() === "in") || h.ports[0], q = N || h.ports.find((z) => z.label.toLowerCase() === "out") || h.ports[h.ports.length - 1], vt = J ? {
          id: X,
          sourceId: _.id,
          sourcePortId: Jt,
          targetId: h.id,
          targetPortId: (Yt == null ? void 0 : Yt.id) || "in"
        } : {
          id: X,
          sourceId: h.id,
          sourcePortId: (q == null ? void 0 : q.id) || "out",
          targetId: _.id,
          targetPortId: jt
        };
        o({
          ...y,
          nodes: { ...y.nodes, [_.id]: _ },
          edges: { ...y.edges, [X]: vt }
        });
      } else if (i.type === "CONTAINER_TOGGLE_COLLAPSE") {
        const { containerId: h, collapsed: p } = i.payload;
        y.containers[h] && o({
          ...y,
          containers: {
            ...y.containers,
            [h]: { ...y.containers[h], collapsed: p }
          }
        });
      } else if (i.type === "NODE_UPDATE") {
        const { id: h, updates: p } = i.payload;
        y.nodes[h] && o({
          ...y,
          nodes: {
            ...y.nodes,
            [h]: { ...y.nodes[h], ...p }
          }
        });
      } else if (i.type === "EDGE_CREATE") {
        const h = i.payload.edge, p = h.sourceId, a = h.targetId, b = h.sourcePortId, D = h.targetPortId;
        if (S != null && S.canConnect && !S.canConnect(p, a, b, D))
          return;
        const X = i.payload.id || h.id || f();
        o({
          ...y,
          edges: {
            ...y.edges,
            [X]: { id: X, ...h }
          }
        });
      } else if (i.type === "EDGE_DELETE") {
        const h = i.payload.edgeId || i.payload.id, p = { ...y.edges };
        delete p[h], o({ ...y, edges: p });
      } else if (i.type === "EDGE_REWIRE") {
        const { edgeId: h, newTargetId: p, newTargetPortId: a } = i.payload;
        if (!p || !y.edges[h]) return;
        const b = p, D = y.edges[h], X = D.sourceId, M = D.targetId;
        if (b === X || b === M) return;
        const E = Object.values(y.edges).find((J) => J.targetId === b), H = Object.values(y.edges).find((J) => J.sourceId === b), T = E && H && E.sourceId !== H.targetId;
        if (S != null && S.canConnect && (T && !S.canConnect(E.sourceId, H.targetId) || !S.canConnect(X, b) || !S.canConnect(b, M)))
          return;
        const W = { ...y.edges };
        if (T) {
          delete W[E.id], delete W[H.id];
          const J = f();
          W[J] = {
            id: J,
            sourceId: E.sourceId,
            sourcePortId: E.sourcePortId,
            targetId: H.targetId,
            targetPortId: H.targetPortId
          };
        } else
          E && delete W[E.id], H && delete W[H.id];
        const V = y.nodes[b], Y = a && (V == null ? void 0 : V.ports.find((J) => J.id === a)) || (V == null ? void 0 : V.ports.find((J) => {
          var lt;
          return (lt = J.label) == null ? void 0 : lt.toLowerCase().includes("in");
        })) || (V == null ? void 0 : V.ports.find((J) => J.side === "bottom")) || (V == null ? void 0 : V.ports[0]), N = (V == null ? void 0 : V.ports.find((J) => {
          var lt;
          return J.id !== (Y == null ? void 0 : Y.id) && ((lt = J.label) == null ? void 0 : lt.toLowerCase().includes("out"));
        })) || (V == null ? void 0 : V.ports.find((J) => J.id !== (Y == null ? void 0 : Y.id) && J.side === "top")) || (V == null ? void 0 : V.ports.find((J) => J.id !== (Y == null ? void 0 : Y.id))) || Y, F = (Y == null ? void 0 : Y.id) || "p_in", j = (N == null ? void 0 : N.id) || "p_out";
        delete W[h];
        const It = f();
        W[It] = {
          id: It,
          sourceId: X,
          sourcePortId: D.sourcePortId,
          targetId: b,
          targetPortId: F
        };
        const dt = f();
        W[dt] = {
          id: dt,
          sourceId: b,
          sourcePortId: j,
          targetId: M,
          targetPortId: D.targetPortId
        }, o({ ...y, edges: W });
      } else {
        const h = i;
        if (h.type === "NODE_DELETE" || h.type === "DELETE_SELECTION" || h.type === "SELECTION_DELETE") {
          const p = h.payload || {}, a = [];
          p.nodeId && a.push(p.nodeId), p.id && a.push(p.id), Array.isArray(p.selectedIds) && a.push(...p.selectedIds), Array.isArray(p.ids) && a.push(...p.ids), G(a);
        }
      }
    },
    [e, o, G]
  );
  function v(i, y) {
    const S = /* @__PURE__ */ new Set(), k = /* @__PURE__ */ new Set(), B = [];
    for (const a of y)
      i.containers[a] && !S.has(a) ? (S.add(a), B.push(a)) : i.nodes[a] && k.add(a);
    for (; B.length > 0; ) {
      const a = B.shift();
      for (const b of Object.values(i.containers))
        b.parentId === a && !S.has(b.id) && (S.add(b.id), B.push(b.id));
      for (const b of Object.values(i.nodes))
        b.parentId === a && k.add(b.id);
    }
    const Z = Array.from(S).map(
      (a) => JSON.parse(JSON.stringify(i.containers[a]))
    ), h = Array.from(k).map(
      (a) => JSON.parse(JSON.stringify(i.nodes[a]))
    ), p = Object.values(i.edges).filter((a) => k.has(a.sourceId) && k.has(a.targetId)).map((a) => JSON.parse(JSON.stringify(a)));
    return { nodes: h, containers: Z, edges: p, nodeIds: k, containerIds: S };
  }
  const s = O(
    (i) => {
      const y = Array.isArray(i) ? i : [i], { nodes: S, containers: k, edges: B } = v(e, y);
      S.length === 0 && k.length === 0 || r({
        nodes: S,
        containers: k,
        edges: B,
        isCut: !1
      });
    },
    [e]
  ), n = O(
    (i) => {
      var X;
      const y = Array.isArray(i) ? i : [i], { nodes: S, containers: k, edges: B, nodeIds: Z, containerIds: h } = v(e, y);
      if (S.length === 0 && k.length === 0) return;
      const p = [...Z, ...h];
      if ((X = d.current) != null && X.canDelete) {
        const M = d.current.canDelete(p);
        if (M === !1 || Array.isArray(M) && M.length === 0) return;
      }
      r({
        nodes: S,
        containers: k,
        edges: B,
        isCut: !0
      });
      const a = { ...e.nodes }, b = { ...e.containers }, D = { ...e.edges };
      for (const M of Z) delete a[M];
      for (const M of h) delete b[M];
      for (const M of B) delete D[M.id];
      o({
        ...e,
        nodes: a,
        containers: b,
        edges: D
      });
    },
    [e, o]
  ), u = O(() => {
    if (!I || I.nodes.length === 0 && I.containers.length === 0)
      return [];
    const i = /* @__PURE__ */ new Map(), y = /* @__PURE__ */ new Map(), S = /* @__PURE__ */ new Map();
    for (const a of I.containers)
      i.set(a.id, f());
    for (const a of I.nodes)
      y.set(a.id, f());
    const k = (a) => a && (i.has(a) ? i.get(a) : e.containers[a] ? a : null), B = { ...e.containers }, Z = { ...e.nodes }, h = { ...e.edges }, p = [];
    for (const a of I.containers) {
      const b = i.get(a.id), D = !a.parentId || !i.has(a.parentId);
      B[b] = {
        ...JSON.parse(JSON.stringify(a)),
        id: b,
        parentId: k(a.parentId),
        label: a.label && D ? `${a.label} (Copy)` : a.label || ""
      }, p.push(b);
    }
    for (const a of I.nodes) {
      const b = y.get(a.id), D = !a.parentId || !i.has(a.parentId), X = (a.ports || []).map((M) => {
        const E = f();
        return S.set(`${a.id}::${M.id}`, E), {
          ...JSON.parse(JSON.stringify(M)),
          id: E
        };
      });
      Z[b] = {
        ...JSON.parse(JSON.stringify(a)),
        id: b,
        parentId: k(a.parentId),
        label: a.label && D ? `${a.label} (Copy)` : a.label || "",
        ports: X
      }, p.push(b);
    }
    for (const a of I.edges) {
      const b = y.get(a.sourceId), D = y.get(a.targetId), X = S.get(
        `${a.sourceId}::${a.sourcePortId}`
      ), M = S.get(
        `${a.targetId}::${a.targetPortId}`
      );
      if (!b || !D || !X || !M)
        continue;
      const E = f();
      h[E] = {
        ...JSON.parse(JSON.stringify(a)),
        id: E,
        sourceId: b,
        sourcePortId: X,
        targetId: D,
        targetPortId: M
      };
    }
    return o({
      ...e,
      containers: B,
      nodes: Z,
      edges: h
    }), p;
  }, [I, e, o]);
  return {
    graph: e,
    setGraphDirect: A,
    applyAction: K,
    undo: m,
    redo: w,
    copyEntity: s,
    cutEntity: n,
    pasteEntity: u,
    deleteSelection: G,
    canUndo: g.index > 0,
    canRedo: g.index < g.history.length - 1
  };
}
const ug = ({
  graph: c,
  registerMeasureElement: t,
  nodeTypes: g,
  containerTypes: l
}) => {
  const I = Object.values(c.nodes), r = Object.values(c.containers);
  return /* @__PURE__ */ et("div", { className: "sysflow-measure-layer", "aria-hidden": "true", children: [
    I.map((d) => {
      const e = d.type ? g == null ? void 0 : g[d.type] : null;
      return /* @__PURE__ */ Q(
        "div",
        {
          ref: (o) => t(d.id, o),
          "data-sysflow-measure-id": d.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: e ? /* @__PURE__ */ Q(e, { node: d, selected: !1 }) : /* @__PURE__ */ et("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ Q("div", { style: { fontWeight: 600 }, children: d.label }),
            d.ports.length > 0 && /* @__PURE__ */ et("div", { style: { fontSize: "11px", marginTop: 4, opacity: 0.7 }, children: [
              "Ports: ",
              d.ports.map((o) => o.label).join(", ")
            ] })
          ] })
        },
        `measure-node-${d.id}`
      );
    }),
    r.map((d) => {
      const e = d.type ? l == null ? void 0 : l[d.type] : null;
      return /* @__PURE__ */ Q(
        "div",
        {
          ref: (o) => t(d.id, o),
          "data-sysflow-measure-id": d.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: e ? /* @__PURE__ */ Q(e, { container: d, selected: !1 }) : /* @__PURE__ */ Q("div", { className: "sysflow-container-header", children: d.label })
        },
        `measure-container-${d.id}`
      );
    })
  ] });
}, fg = ({
  graph: c,
  layout: t,
  selectedIds: g,
  direction: l = "TB",
  showArrows: I = !0,
  routing: r = "auto",
  portOptions: d,
  enableEdgeQuickAdd: e = !0,
  onEdgeClick: o,
  onInsertNodeOnEdge: A
}) => {
  const [m, w] = ct(null), G = r === "step" || r === "auto" && (l === "LR" || l === "RL"), f = (s, n, u) => {
    var D, X, M, E;
    let i = s, y = null;
    for ((D = c.containers[s]) != null && D.collapsed && (y = c.containers[s]); i; ) {
      const H = ((X = c.nodes[i]) == null ? void 0 : X.parentId) ?? ((M = c.containers[i]) == null ? void 0 : M.parentId) ?? null;
      H && ((E = c.containers[H]) != null && E.collapsed) && (y = c.containers[H]), i = H;
    }
    if (y) {
      const H = t.containers[y.id];
      if (!H)
        return { x: 0, y: 0, side: u ? "right" : "left", valid: !1, entityId: y.id };
      let T, W, V;
      return l === "TB" ? (T = u ? "bottom" : "top", W = H.x + H.width / 2, V = u ? H.y + H.height : H.y) : l === "BT" ? (T = u ? "top" : "bottom", W = H.x + H.width / 2, V = u ? H.y : H.y + H.height) : l === "RL" ? (T = u ? "left" : "right", W = u ? H.x : H.x + H.width, V = H.y + H.height / 2) : (T = u ? "right" : "left", W = u ? H.x + H.width : H.x, V = H.y + H.height / 2), { x: W, y: V, side: T, valid: !0, entityId: y.id };
    }
    if (!!c.containers[s]) {
      const H = t.containers[s];
      if (!H) return { x: 0, y: 0, side: u ? "right" : "left", valid: !1, entityId: s };
      let T, W, V;
      return l === "TB" ? (T = H.x + H.width / 2, W = u ? H.y + H.height : H.y, V = u ? "bottom" : "top") : l === "BT" ? (T = H.x + H.width / 2, W = u ? H.y : H.y + H.height, V = u ? "top" : "bottom") : l === "RL" ? (T = u ? H.x : H.x + H.width, W = H.y + H.height / 2, V = u ? "left" : "right") : (T = u ? H.x + H.width : H.x, W = H.y + H.height / 2, V = u ? "right" : "left"), { x: T, y: W, side: V, valid: !0, entityId: s };
    }
    const k = c.nodes[s], B = t.nodes[s];
    if (!k || !B)
      return { x: 0, y: 0, side: u ? "right" : "left", valid: !1, entityId: s };
    const h = Tt(
      k,
      B,
      l,
      c.edges,
      d
    ).get(n);
    if (h)
      return { x: h.worldX, y: h.worldY, side: h.side, valid: !0, entityId: s };
    let p, a, b;
    return l === "TB" ? (p = B.x + B.width / 2, a = u ? B.y + B.height : B.y, b = u ? "bottom" : "top") : l === "BT" ? (p = B.x + B.width / 2, a = u ? B.y : B.y + B.height, b = u ? "top" : "bottom") : l === "RL" ? (p = u ? B.x : B.x + B.width, a = B.y + B.height / 2, b = u ? "left" : "right") : (p = u ? B.x + B.width : B.x, a = B.y + B.height / 2, b = u ? "right" : "left"), { x: p, y: a, side: b, valid: !0, entityId: s };
  }, K = (s, n) => {
    const u = (s.x + n.x) / 2, i = (s.y + n.y) / 2;
    if (s.side === "right" && n.side === "left") {
      if (n.x >= s.x + 20)
        return {
          pathStr: `M ${s.x} ${s.y} L ${u} ${s.y} L ${u} ${n.y} L ${n.x} ${n.y}`,
          center: { x: u, y: i }
        };
      {
        const y = n.y >= s.y ? s.y - 40 : s.y + 40;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x + 20} ${s.y} L ${s.x + 20} ${y} L ${n.x - 20} ${y} L ${n.x - 20} ${n.y} L ${n.x} ${n.y}`,
          center: { x: u, y }
        };
      }
    }
    if (s.side === "left" && n.side === "right") {
      if (n.x <= s.x - 20)
        return {
          pathStr: `M ${s.x} ${s.y} L ${u} ${s.y} L ${u} ${n.y} L ${n.x} ${n.y}`,
          center: { x: u, y: i }
        };
      {
        const y = n.y >= s.y ? s.y - 40 : s.y + 40;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x - 20} ${s.y} L ${s.x - 20} ${y} L ${n.x + 20} ${y} L ${n.x + 20} ${n.y} L ${n.x} ${n.y}`,
          center: { x: u, y }
        };
      }
    }
    if (s.side === "bottom" && n.side === "top") {
      if (n.y >= s.y + 16)
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${i} L ${n.x} ${i} L ${n.x} ${n.y}`,
          center: { x: u, y: i }
        };
      {
        const y = n.x >= s.x ? s.x + 50 : s.x - 50;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${s.y + 20} L ${y} ${s.y + 20} L ${y} ${n.y - 20} L ${n.x} ${n.y - 20} L ${n.x} ${n.y}`,
          center: { x: y, y: i }
        };
      }
    }
    if (s.side === "top" && n.side === "bottom") {
      if (n.y <= s.y - 16)
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${i} L ${n.x} ${i} L ${n.x} ${n.y}`,
          center: { x: u, y: i }
        };
      {
        const y = n.x >= s.x ? s.x + 50 : s.x - 50;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${s.y - 20} L ${y} ${s.y - 20} L ${y} ${n.y + 20} L ${n.x} ${n.y + 20} L ${n.x} ${n.y}`,
          center: { x: y, y: i }
        };
      }
    }
    return {
      pathStr: `M ${s.x} ${s.y} L ${u} ${s.y} L ${u} ${n.y} L ${n.x} ${n.y}`,
      center: { x: u, y: i }
    };
  }, v = (s, n) => {
    const u = n.x - s.x, i = n.y - s.y;
    let y = s.x, S = s.y, k = n.x, B = n.y;
    if (s.side === "bottom" && n.side === "top")
      if (i > 0) {
        const p = Math.min(28, i * 0.4);
        S = s.y + Math.max(p, i * 0.5), B = n.y - Math.max(p, i * 0.5);
      } else {
        const p = u >= 0 ? 1 : -1, a = Math.max(40, Math.abs(u) * 0.2);
        y = s.x + a * p, S = s.y + 40, k = n.x + a * p, B = n.y - 40;
      }
    else if (s.side === "top" && n.side === "bottom")
      if (i < 0) {
        const p = Math.min(28, Math.abs(i) * 0.4);
        S = s.y - Math.max(p, Math.abs(i) * 0.5), B = n.y + Math.max(p, Math.abs(i) * 0.5);
      } else {
        const p = u >= 0 ? 1 : -1, a = Math.max(40, Math.abs(u) * 0.2);
        y = s.x + a * p, S = s.y - 40, k = n.x + a * p, B = n.y + 40;
      }
    else if (s.side === "right" && n.side === "left")
      u > 0 ? (y = s.x + u * 0.5, k = n.x - u * 0.5) : (y = s.x + 50, S = s.y - 50, k = n.x - 50, B = n.y - 50);
    else if (s.side === "left" && n.side === "right")
      u < 0 ? (y = s.x + u * 0.5, k = n.x - u * 0.5) : (y = s.x - 50, S = s.y - 50, k = n.x + 50, B = n.y - 50);
    else {
      const p = {
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 },
        top: { x: 0, y: -1 },
        bottom: { x: 0, y: 1 }
      }, a = p[s.side] || { x: 0, y: 1 }, b = p[n.side] || { x: 0, y: -1 }, D = Math.min(60, Math.hypot(u, i) * 0.35);
      y = s.x + a.x * D, S = s.y + a.y * D, k = n.x + b.x * D, B = n.y + b.y * D;
    }
    const Z = 0.125 * s.x + 0.375 * y + 0.375 * k + 0.125 * n.x, h = 0.125 * s.y + 0.375 * S + 0.375 * B + 0.125 * n.y;
    return {
      pathStr: `M ${s.x} ${s.y} C ${y} ${S} ${k} ${B} ${n.x} ${n.y}`,
      center: { x: Z, y: h }
    };
  };
  return /* @__PURE__ */ et("svg", { className: "sysflow-edge-layer", children: [
    /* @__PURE__ */ et("defs", { children: [
      /* @__PURE__ */ Q(
        "marker",
        {
          id: "sysflow-arrow",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ Q("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-stroke)" })
        }
      ),
      /* @__PURE__ */ Q(
        "marker",
        {
          id: "sysflow-arrow-selected",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ Q("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-selected)" })
        }
      )
    ] }),
    Object.values(c.edges).map((s) => {
      const n = f(s.sourceId, s.sourcePortId, !0), u = f(s.targetId, s.targetPortId, !1);
      if (!n.valid || !u.valid || n.entityId === u.entityId) return null;
      const i = g.includes(s.id), y = m === s.id, { pathStr: S, center: k } = G ? K(n, u) : v(n, u);
      return /* @__PURE__ */ et(
        "g",
        {
          onMouseEnter: () => w(s.id),
          onMouseLeave: () => w(null),
          children: [
            /* @__PURE__ */ Q(
              "path",
              {
                d: S,
                fill: "none",
                stroke: "transparent",
                strokeWidth: 24,
                style: { cursor: "pointer", pointerEvents: "stroke" },
                onClick: (B) => {
                  B.stopPropagation(), o == null || o(s.id);
                }
              }
            ),
            /* @__PURE__ */ Q(
              "path",
              {
                d: S,
                fill: "none",
                stroke: i ? "var(--sysflow-edge-selected)" : y ? "var(--sysflow-edge-hover, #38bdf8)" : "var(--sysflow-edge-stroke)",
                strokeWidth: i ? 2.5 : y ? 2.25 : 1.75,
                strokeLinejoin: "round",
                strokeLinecap: "round",
                style: { pointerEvents: "none" },
                markerEnd: I ? i ? "url(#sysflow-arrow-selected)" : "url(#sysflow-arrow)" : void 0
              }
            ),
            e && y && A && /* @__PURE__ */ Q("g", { transform: `translate(${k.x}, ${k.y})`, children: /* @__PURE__ */ et(
              "g",
              {
                className: "sysflow-edge-quick-add",
                style: { pointerEvents: "all", cursor: "pointer" },
                onClick: (B) => {
                  B.preventDefault(), B.stopPropagation(), A(s);
                },
                children: [
                  /* @__PURE__ */ Q("circle", { r: 16, fill: "transparent" }),
                  /* @__PURE__ */ Q(
                    "circle",
                    {
                      r: 10,
                      className: "sysflow-edge-add-circle",
                      fill: "#0ea5e9",
                      stroke: "#ffffff",
                      strokeWidth: 1.5
                    }
                  ),
                  /* @__PURE__ */ Q(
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
}, yg = ({
  entity: c,
  layout: t,
  direction: g = "LR",
  edges: l,
  portOptions: I,
  enableQuickAdd: r = !1,
  onAddConnectedNode: d
}) => {
  const [e, o] = ct(null);
  if (!c.ports || c.ports.length === 0)
    return null;
  const A = Tt(
    c,
    t,
    g,
    l,
    I
  );
  return /* @__PURE__ */ Q(Ie, { children: c.ports.map((m) => {
    const w = A.get(m.id);
    if (!w) return null;
    const G = e === m.id;
    return /* @__PURE__ */ et(
      "div",
      {
        className: "sysflow-port-hit-area",
        style: {
          left: `${w.localX}px`,
          top: `${w.localY}px`
        },
        title: `${m.label} (${w.side})`,
        onMouseEnter: () => o(m.id),
        onMouseLeave: () => o((f) => f === m.id ? null : f),
        children: [
          /* @__PURE__ */ Q("div", { className: `sysflow-port-anchor sysflow-port-${w.side}` }),
          r && G && d && /* @__PURE__ */ Q(
            "button",
            {
              type: "button",
              className: "sysflow-port-quick-add-btn",
              title: `Add connected node on "${m.label}"`,
              onPointerDown: (f) => f.stopPropagation(),
              onPointerUp: (f) => f.stopPropagation(),
              onClick: (f) => {
                f.preventDefault(), f.stopPropagation(), d(c, m.id, w.side);
              },
              children: "+"
            }
          )
        ]
      },
      m.id
    );
  }) });
}, hg = ({
  node: c,
  layout: t,
  selected: g = !1,
  isDrawingEdge: l = !1,
  isDrawingSource: I = !1,
  direction: r = "LR",
  edges: d,
  portOptions: e,
  enableQuickAdd: o = !1,
  onAddConnectedNode: A,
  onPointerDown: m,
  onMouseEnter: w,
  onMouseLeave: G,
  onClick: f,
  customRenderer: K
}) => /* @__PURE__ */ et(
  "div",
  {
    className: `sysflow-node ${g ? "sysflow-selected" : ""} ${I ? "sysflow-drawing-source" : ""} ${c.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (v) => {
      if (l) {
        v.stopPropagation();
        return;
      }
      m == null || m(c, v);
    },
    onMouseEnter: () => w == null ? void 0 : w(c.id),
    onMouseLeave: () => G == null ? void 0 : G(c.id),
    onClick: f,
    children: [
      /* @__PURE__ */ Q(
        yg,
        {
          entity: c,
          layout: t,
          direction: r,
          edges: d,
          portOptions: e,
          enableQuickAdd: o && !l,
          onAddConnectedNode: A
        }
      ),
      K ? /* @__PURE__ */ Q(K, { node: c, selected: g }) : /* @__PURE__ */ et("div", { style: { padding: "10px 14px" }, children: [
        /* @__PURE__ */ Q("div", { style: { fontWeight: 600, fontSize: "13px" }, children: c.label }),
        c.ports.length > 0 && /* @__PURE__ */ et("div", { style: { fontSize: "11px", opacity: 0.6, marginTop: "4px" }, children: [
          c.ports.length,
          " Port",
          c.ports.length > 1 ? "s" : ""
        ] })
      ] })
    ]
  }
), Bg = ({
  container: c,
  layout: t,
  selected: g,
  isHovered: l = !1,
  hasChildren: I = !1,
  onToggleCollapse: r,
  onPointerDown: d,
  onMouseEnter: e,
  onMouseLeave: o,
  onClick: A,
  customRenderer: m
}) => /* @__PURE__ */ Q(
  "div",
  {
    className: `sysflow-container ${g ? "sysflow-selected" : ""} ${l ? "sysflow-hovered" : ""} ${c.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (w) => d(c, w),
    onMouseEnter: e,
    onMouseLeave: o,
    onClick: A,
    children: m ? /* @__PURE__ */ Q(
      m,
      {
        container: c,
        selected: g,
        hasChildren: I,
        onToggleCollapse: r
      }
    ) : /* @__PURE__ */ et(Ie, { children: [
      /* @__PURE__ */ et("div", { className: "sysflow-container-header", children: [
        /* @__PURE__ */ Q("span", { className: "sysflow-container-title", title: c.label, children: c.label }),
        /* @__PURE__ */ Q(
          "button",
          {
            className: "sysflow-collapse-btn",
            onPointerDown: (w) => w.stopPropagation(),
            onPointerUp: (w) => w.stopPropagation(),
            onClick: (w) => {
              w.stopPropagation(), r(c.id, !c.collapsed);
            },
            children: c.collapsed ? "Expand ⊞" : "Collapse ⊟"
          }
        )
      ] }),
      !c.collapsed && !I && /* @__PURE__ */ Q("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function zt(c) {
  return Math.max(0, Math.min(1, c));
}
function wg({
  containerRef: c,
  enabled: t,
  pointerRef: g,
  panBy: l,
  onScrollTick: I,
  edgeThreshold: r = 48,
  maxSpeed: d = 900
}) {
  const e = it(I);
  e.current = I, Kt(() => {
    if (!t) return;
    let o = 0, A = performance.now();
    const m = (w) => {
      var v;
      const G = Math.min((w - A) / 1e3, 0.05);
      A = w;
      const f = c.current, K = g.current;
      if (f && K) {
        const s = f.getBoundingClientRect();
        let n = 0, u = 0;
        const i = K.x - s.left, y = s.right - K.x, S = K.y - s.top, k = s.bottom - K.y;
        if (i < r ? n += zt(1 - i / r) : y < r && (n -= zt(1 - y / r)), S < r ? u += zt(1 - S / r) : k < r && (u -= zt(1 - k / r)), n !== 0 || u !== 0) {
          const B = Math.sign(n) * n * n * d * G, Z = Math.sign(u) * u * u * d * G;
          l(B, Z), (v = e.current) == null || v.call(e, K);
        }
      }
      o = requestAnimationFrame(m);
    };
    return o = requestAnimationFrame(m), () => cancelAnimationFrame(o);
  }, [t, c, g, l, r, d]);
}
const bg = {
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
function mg(c) {
  if (!c) return {};
  const t = {};
  for (const [g, l] of Object.entries(c))
    if (l !== void 0) {
      const I = bg[g] || `--sysflow-${g.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
      t[I] = l;
    }
  return t;
}
const Sg = new rg(), kg = ({
  graph: c,
  onChange: t,
  history: g,
  enableShortcuts: l = !0,
  onNodeClick: I,
  layoutEngine: r,
  interactionStrategy: d = Sg,
  direction: e = "TB",
  layoutOptions: o,
  portPlacementMode: A,
  routing: m,
  showEdgeArrows: w = !0,
  nodeTypes: G,
  containerTypes: f,
  zoomBounds: K,
  className: v = "",
  selectedIds: s = [],
  theme: n = "dark",
  themeTokens: u,
  style: i,
  enableQuickAdd: y,
  enableEdgeQuickAdd: S,
  isDrawingEdge: k,
  onDrawingEdgeChange: B,
  onNodeCreate: Z,
  onEdgeCreate: h,
  onNodeDelete: p,
  onContainerDelete: a,
  onEdgeDelete: b,
  edgeScrollMode: D = "always",
  edgeScrollThreshold: X = 15,
  edgeScrollSpeed: M = 900
}) => {
  var ae, Ae, ue;
  const E = it(null), H = it(null);
  !r && !H.current && (H.current = new Cg());
  const T = r || H.current, {
    transform: W,
    panBy: V,
    screenToWorld: Y,
    startPan: N,
    updatePan: F,
    endPan: j,
    applyPinch: It,
    resetTransform: dt,
    zoomIn: J,
    zoomOut: lt,
    zoomToFit: Bt,
    isPanning: $
  } = cg(E, K), { measurements: _, registerMeasureElement: bt } = dg(c), [Ct, jt] = ct({ nodes: {}, containers: {} }), [Jt, Yt] = ct(!1), q = k ?? Jt, vt = O(
    (C) => {
      k === void 0 && Yt(C), B == null || B(C);
    },
    [k, B]
  ), [z, Qt] = ct(null), [Ut, Gt] = ct(null), [tt, wt] = ct(null);
  Kt(() => {
    q || (Qt(null), Gt(null), wt(null));
  }, [q]);
  const mt = ne(
    () => ({
      direction: e,
      mode: A ?? (e === "TB" || e === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: Ct.nodes
    }),
    [e, A, Ct.nodes]
  ), re = (o == null ? void 0 : o.mode) === "flow" || A === "strict-flow", [ot, Zt] = ct(null), Dt = it(null), [St, Rt] = ct("select"), [Le, $t] = ct(!1), [ke, Et] = ct(!1), Lt = it(!1), yt = it(/* @__PURE__ */ new Map()), ht = it(null), _t = O(
    (C, x) => !!(C.button === 1 || C.button === 2 || Lt.current || St === "pan" || C.pointerType === "touch" && x),
    [St]
  ), {
    dragState: at,
    hoveredContainerId: xe,
    handlePointerDown: ce,
    handlePointerMove: He,
    handlePointerUp: qt,
    updateDragAtScreenPos: te,
    consumeSuppressClick: Ye
  } = lg(
    c,
    Ct,
    d,
    Y,
    t,
    s
  ), Nt = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (C) => {
    const x = Math.random() * 16 | 0;
    return (C === "x" ? x : x & 3 | 8).toString(16);
  }), kt = it(null), xt = it(null), [Pt, Ft] = ct(!1), de = O((C, x) => {
    kt.current = { x: C, y: x }, xt.current = { x: C, y: x }, Ft(!1);
  }, []), ee = O(
    (C, x) => {
      kt.current = { x: C, y: x }, !Pt && xt.current && Math.hypot(
        C - xt.current.x,
        x - xt.current.y
      ) > 4 && Ft(!0);
    },
    [Pt]
  ), ve = !!at && Pt || !!ot && Pt || !!(q && z && !tt) && Pt, De = D === "off" || $.current || ht.current || tt ? !1 : D === "always" ? !0 : ve;
  wg({
    containerRef: E,
    enabled: De,
    pointerRef: kt,
    panBy: V,
    edgeThreshold: X,
    maxSpeed: M,
    onScrollTick: (C) => {
      const x = Y(C.x, C.y);
      q && z && Gt(x), ot && Zt(
        (P) => P ? { ...P, currentX: x.x, currentY: x.y } : null
      ), !q && at && te(C.x, C.y);
    }
  }), Kt(() => {
    if (!at) return;
    const C = (P) => {
      var L;
      ee(P.clientX, P.clientY), (L = E.current) != null && L.contains(P.target) || te(P.clientX, P.clientY);
    }, x = (P) => {
      var L;
      (L = E.current) != null && L.contains(P.target) || qt(P), xt.current = null, Ft(!1);
    };
    return window.addEventListener("pointermove", C), window.addEventListener("pointerup", x), () => {
      window.removeEventListener("pointermove", C), window.removeEventListener("pointerup", x);
    };
  }, [at, ee, te, qt]);
  const Ot = O(
    (C, x) => {
      if (!C.ports || C.ports.length === 0) return [];
      if (!re)
        return C.ports;
      const R = x === "source" ? e === "BT" ? "top" : e === "TB" ? "bottom" : e === "LR" ? "right" : "left" : e === "BT" ? "bottom" : e === "TB" ? "top" : e === "LR" ? "left" : "right", U = Ct.nodes[C.id], gt = U ? Tt(
        C,
        U,
        e,
        c.edges,
        mt
      ) : null;
      return C.ports.filter((At) => {
        var ft;
        return (((ft = gt == null ? void 0 : gt.get(At.id)) == null ? void 0 : ft.side) ?? At.side) === R;
      });
    },
    [re, e, Ct.nodes, c.edges, mt]
  ), ge = O(
    (C, x, P, L, R) => {
      if (C === P) return;
      const U = `${C}:${x}->${P}:${L}`;
      R != null && R.has(U) || Object.values(c.edges).some(
        (At) => At.sourceId === C && At.sourcePortId === x && At.targetId === P && At.targetPortId === L
      ) || (R == null || R.add(U), t({
        type: "EDGE_CREATE",
        payload: {
          edge: {
            sourceId: C,
            sourcePortId: x,
            targetId: P,
            targetPortId: L
          }
        }
      }));
    },
    [c.edges, t]
  ), Ht = O(() => {
    Qt(null), Gt(null), wt(null), vt(!1);
  }, [vt]), Xt = O(
    (C, x, P = /* @__PURE__ */ new Set()) => {
      for (let L = 0; L < x.length; L++) {
        const R = x[L];
        if (R === C.nodeId) continue;
        const U = c.nodes[R];
        if (!U) continue;
        const gt = Ot(U, "destination");
        if (gt.length !== 0)
          if (gt.length === 1)
            ge(
              C.nodeId,
              C.portId,
              U.id,
              gt[0].id,
              P
            );
          else {
            wt({
              role: "destination",
              node: U,
              candidatePorts: gt,
              source: C,
              remainingDestNodeIds: x.slice(L + 1)
            });
            return;
          }
      }
      Ht();
    },
    [c.nodes, Ot, ge, Ht]
  ), Wt = ne(() => {
    if (!z) return null;
    const C = c.nodes[z.nodeId], x = Ct.nodes[z.nodeId];
    if (!C || !x) return null;
    const L = Tt(
      C,
      x,
      e,
      c.edges,
      mt
    ).get(z.portId);
    return L ? { x: L.worldX, y: L.worldY } : {
      x: x.x + x.width / 2,
      y: x.y + x.height / 2
    };
  }, [z, c.nodes, c.edges, Ct.nodes, e, mt]), Ee = O(
    (C, x, P) => {
      if (!tt) {
        if (!z) {
          const L = Ot(C, "source");
          if (L.length === 0) return;
          L.length === 1 ? (Qt({ nodeId: C.id, portId: L[0].id }), Gt(Y(x, P)), de(x, P)) : wt({
            role: "source",
            node: C,
            candidatePorts: L
          });
          return;
        }
        C.id !== z.nodeId && Xt(z, [C.id]);
      }
    },
    [
      tt,
      z,
      Ot,
      Y,
      Xt
    ]
  ), Ne = (C) => {
    if (tt) {
      if (tt.role === "source") {
        const x = {
          nodeId: tt.node.id,
          portId: C.id
        }, P = Ct.nodes[tt.node.id];
        if (P) {
          const R = Tt(
            tt.node,
            P,
            e,
            c.edges,
            mt
          ).get(C.id);
          R && Gt({ x: R.worldX, y: R.worldY });
        }
        Qt(x), wt(null);
      } else if (tt.role === "destination" && tt.source) {
        const x = tt.source, P = tt.remainingDestNodeIds || [];
        ge(x.nodeId, x.portId, tt.node.id, C.id), wt(null), P.length > 0 ? Xt(x, P) : Ht();
      }
    }
  };
  Kt(() => {
    const C = (L) => {
      var At, ut, ft, nt;
      if (L.target instanceof HTMLInputElement || L.target instanceof HTMLTextAreaElement || L.target instanceof HTMLSelectElement || L.target instanceof HTMLElement && L.target.isContentEditable)
        return;
      const R = L.ctrlKey || L.metaKey, U = L.key.toLowerCase();
      if (L.key === "Escape") {
        L.preventDefault(), Zt(null), Dt.current = null, (q || tt || z) && Ht(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (l !== !1 && !R && !L.altKey) {
        if (U === "v") {
          L.preventDefault(), Rt("select");
          return;
        }
        if (U === "h") {
          L.preventDefault(), Rt("pan");
          return;
        }
      }
      if (L.key === "Delete" || L.key === "Backspace") {
        if (q) return;
        if (L.preventDefault(), s.length > 0) {
          if (p || b || a)
            for (const rt of s)
              c.nodes[rt] ? p == null || p(rt) : c.containers[rt] ? (At = a || p) == null || At(rt) : c.edges[rt] && (b == null || b(rt));
          g != null && g.deleteSelection && g.deleteSelection(s), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (l !== !1 && g) {
        if (R && U === "z") {
          L.preventDefault(), L.shiftKey ? g.redo() : g.undo();
          return;
        }
        if (R && U === "y") {
          L.preventDefault(), g.redo();
          return;
        }
        if (R && U === "c" && s.length > 0) {
          L.preventDefault(), (ut = g.copyEntity) == null || ut.call(g, s);
          return;
        }
        if (R && U === "x" && s.length > 0) {
          L.preventDefault(), (ft = g.cutEntity) == null || ft.call(g, s), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
          return;
        }
        if (R && U === "v") {
          L.preventDefault();
          const rt = (nt = g.pasteEntity) == null ? void 0 : nt.call(g);
          Array.isArray(rt) && rt.length > 0 && t({
            type: "SELECTION_CHANGE",
            payload: { selectedIds: rt }
          });
          return;
        }
      }
      if (L.code === "Space" && (L.preventDefault(), Lt.current = !0, $t(!0)), U === "f" && !R) {
        L.preventDefault(), Bt(Ct);
        return;
      }
      if (R && U === "a" && !q) {
        L.preventDefault();
        const rt = [
          ...Object.keys(c.nodes),
          ...Object.keys(c.containers)
        ];
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: rt } });
        return;
      }
      const gt = Object.keys(c.nodes);
      if (!(gt.length === 0 || q) && L.key === "Tab") {
        L.preventDefault();
        const rt = s.length > 0 ? gt.indexOf(s[0]) : -1;
        let Vt;
        L.shiftKey ? Vt = rt <= 0 ? gt.length - 1 : rt - 1 : Vt = (rt + 1) % gt.length, t({ type: "SELECTION_CHANGE", payload: { selectedIds: [gt[Vt]] } });
      }
    }, x = (L) => {
      L.code === "Space" && (Lt.current = !1, $t(!1));
    }, P = () => {
      Lt.current = !1, $t(!1);
    };
    return window.addEventListener("keydown", C), window.addEventListener("keyup", x), window.addEventListener("blur", P), () => {
      window.removeEventListener("keydown", C), window.removeEventListener("keyup", x), window.removeEventListener("blur", P);
    };
  }, [
    c,
    Ct,
    s,
    Bt,
    t,
    g,
    l,
    p,
    a,
    b,
    q,
    tt,
    z,
    vt,
    Ht
  ]);
  const Pe = O(
    (C, x, P) => {
      var rt;
      const L = Nt(), R = Nt(), U = C.ports.find((Vt) => Vt.id === x), gt = ((rt = U == null ? void 0 : U.label) == null ? void 0 : rt.toLowerCase()) || "", At = gt === "in" || gt.startsWith("in_") || gt.endsWith("_in"), ut = gt === "out" || gt.startsWith("out_") || gt.endsWith("_out"), nt = At ? !0 : ut ? !1 : e === "BT" && P === "bottom" || e === "TB" && P === "top" || e === "LR" && P === "left" || e === "RL" && P === "right";
      Z && h ? (Z({
        id: L,
        type: C.type || "FlowTask",
        label: `New ${C.type || "Task"}`,
        parentId: C.parentId ?? null
      }), nt ? h(L, C.id, R) : h(C.id, L, R)) : t({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: C,
          position: P,
          portId: x,
          direction: e,
          suggestedNewNodeId: L,
          suggestedNewEdgeId: R
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [L] }
      });
    },
    [e, t, Z, h]
  ), Xe = O(
    (C) => {
      const x = Nt(), P = Nt(), L = Nt(), R = c.nodes[C.sourceId], U = (R == null ? void 0 : R.type) || "FlowTask";
      Z && h && b ? (b(C.id), Z({
        id: x,
        type: U,
        label: `New ${U}`,
        parentId: (R == null ? void 0 : R.parentId) ?? null
      }), h(C.sourceId, x, P), h(x, C.targetId, L)) : t({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: C,
          direction: e,
          suggestedNewNodeId: x,
          suggestedNewEdge1Id: P,
          suggestedNewEdge2Id: L
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [x] }
      });
    },
    [e, c.nodes, t, Z, h, b]
  );
  Kt(() => {
    let C = !1, x = 16 / 9;
    if (E.current) {
      const L = E.current.getBoundingClientRect();
      L.width > 0 && L.height > 0 && (x = L.width / L.height);
    }
    const P = {
      direction: e,
      aspectRatio: x,
      ...o
    };
    return T.execute(c, _, P).then((L) => {
      C || jt(L);
    }), () => {
      C = !0;
    };
  }, [c, _, T, e, o]);
  const We = (C) => {
    const x = C.target;
    if (!(x.closest(".sysflow-controls-panel") || x.closest(".sysflow-port-modal-backdrop") || x.closest(".sysflow-drawing-banner")) && (yt.current.set(C.pointerId, {
      x: C.clientX,
      y: C.clientY,
      pointerType: C.pointerType
    }), yt.current.size === 2)) {
      j(), Et(!1), Zt(null), Dt.current = null;
      const P = Array.from(yt.current.values()), L = Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y) || 1, R = (P[0].x + P[1].x) / 2, U = (P[0].y + P[1].y) / 2, gt = Y(R, U);
      ht.current = {
        startDist: L,
        startZoom: W.zoom,
        worldMidX: gt.x,
        worldMidY: gt.y
      };
    }
  }, Ve = (C) => {
    if (yt.current.has(C.pointerId) && (yt.current.set(C.pointerId, {
      x: C.clientX,
      y: C.clientY,
      pointerType: C.pointerType
    }), ht.current && yt.current.size === 2)) {
      C.stopPropagation();
      const x = Array.from(yt.current.values()), P = Math.hypot(x[1].x - x[0].x, x[1].y - x[0].y) || 1, L = (x[0].x + x[1].x) / 2, R = (x[0].y + x[1].y) / 2, U = ht.current.startZoom * (P / ht.current.startDist);
      It(
        ht.current.worldMidX,
        ht.current.worldMidY,
        L,
        R,
        U
      );
    }
  }, le = (C) => {
    if (yt.current.delete(C.pointerId), ht.current && yt.current.size < 2)
      if (ht.current = null, C.pointerType === "touch" && (kt.current = null), yt.current.size === 1) {
        const x = Array.from(yt.current.values())[0];
        N(x.x, x.y), Et(!0);
      } else
        j(), Et(!1);
  }, Me = (C) => {
    if (ht.current) return;
    const x = C.target, P = x === E.current || x.classList.contains("sysflow-viewport") || x.classList.contains("sysflow-dom-layer") || x.tagName.toLowerCase() === "svg";
    if (_t(C, P)) {
      C.currentTarget.setPointerCapture(C.pointerId), N(C.clientX, C.clientY), Et(!0);
      return;
    }
    if (C.button === 0 && P) {
      C.currentTarget.setPointerCapture(C.pointerId);
      const L = Y(C.clientX, C.clientY);
      Dt.current = { x: C.clientX, y: C.clientY }, de(C.clientX, C.clientY), Zt({
        startX: L.x,
        startY: L.y,
        currentX: L.x,
        currentY: L.y
      }), q || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, Te = (C) => {
    if (!ht.current)
      if (C.pointerType !== "touch" && ee(C.clientX, C.clientY), q && z && Gt(Y(C.clientX, C.clientY)), $.current)
        F(C.clientX, C.clientY);
      else if (ot) {
        const x = Y(C.clientX, C.clientY);
        Zt(
          (P) => P ? { ...P, currentX: x.x, currentY: x.y } : null
        );
      } else !q && at && He(C);
  }, Qe = (C) => {
    if (xt.current = null, Ft(!1), C.pointerType === "touch" && (kt.current = null), C.currentTarget.hasPointerCapture(C.pointerId) && C.currentTarget.releasePointerCapture(C.pointerId), $.current && (j(), Et(!1)), ot) {
      const x = Math.min(ot.startX, ot.currentX), P = Math.min(ot.startY, ot.currentY), L = Math.max(ot.startX, ot.currentX), R = Math.max(ot.startY, ot.currentY), U = Dt.current, At = (U ? Math.hypot(C.clientX - U.x, C.clientY - U.y) : 0) > 5 || L - x > 4 || R - P > 4;
      if (q) {
        if (!At)
          Ht(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (z) {
          const ut = [];
          for (const [ft, nt] of Object.entries(Ct.nodes))
            ft !== z.nodeId && nt.x < L && nt.x + nt.width > x && nt.y < R && nt.y + nt.height > P && ut.push(ft);
          ut.length > 0 && Xt(z, ut);
        }
      } else if (At) {
        const ut = [];
        for (const [ft, nt] of Object.entries(Ct.nodes))
          nt.x < L && nt.x + nt.width > x && nt.y < R && nt.y + nt.height > P && ut.push(ft);
        for (const [ft, nt] of Object.entries(Ct.containers))
          nt.x < L && nt.x + nt.width > x && nt.y < R && nt.y + nt.height > P && ut.push(ft);
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: ut } });
      }
      Zt(null), Dt.current = null;
    }
    !q && at && qt(C);
  }, Re = y ?? (o == null ? void 0 : o.mode) === "flow", Fe = (S ?? y ?? (o == null ? void 0 : o.mode) === "flow") && !q, Oe = Object.values(c.containers), ze = n === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", je = ne(() => ({
    outline: "none",
    ...mg(u),
    ...i
  }), [u, i]);
  return /* @__PURE__ */ et(
    "div",
    {
      ref: E,
      className: `sysflow-canvas ${ze} ${q ? "sysflow-drawing-edge" : ""} ${St === "pan" || Le ? "sysflow-tool-pan" : ""} ${ke ? "sysflow-is-panning" : ""} ${v}`,
      "data-theme": n,
      style: je,
      onContextMenu: (C) => C.preventDefault(),
      onPointerDownCapture: We,
      onPointerMoveCapture: Ve,
      onPointerUpCapture: le,
      onPointerCancelCapture: le,
      onPointerDown: Me,
      onPointerMove: Te,
      onPointerUp: Qe,
      onPointerLeave: () => {
        D === "always" && !at && !ot && !z && (kt.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ Q(
          ug,
          {
            graph: c,
            registerMeasureElement: bt,
            nodeTypes: G,
            containerTypes: f
          }
        ),
        q && /* @__PURE__ */ Q(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (C) => C.stopPropagation(),
            children: /* @__PURE__ */ Q("span", { children: z ? `Source: "${((ae = c.nodes[z.nodeId]) == null ? void 0 : ae.label) || z.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
          }
        ),
        /* @__PURE__ */ et(
          "div",
          {
            className: "sysflow-controls-panel",
            onPointerDown: (C) => C.stopPropagation(),
            children: [
              /* @__PURE__ */ Q(
                "button",
                {
                  type: "button",
                  onClick: (C) => {
                    C.currentTarget.blur(), Rt("select");
                  },
                  className: `sysflow-control-btn ${St === "select" ? "active" : ""}`,
                  title: "Select Tool (V)",
                  children: "Select"
                }
              ),
              /* @__PURE__ */ Q(
                "button",
                {
                  type: "button",
                  onClick: (C) => {
                    C.currentTarget.blur(), Rt("pan");
                  },
                  className: `sysflow-control-btn ${St === "pan" ? "active" : ""}`,
                  title: "Hand / Pan Tool (H or hold Space)",
                  children: "Hand"
                }
              ),
              /* @__PURE__ */ Q("div", { className: "sysflow-control-sep" }),
              /* @__PURE__ */ Q(
                "button",
                {
                  type: "button",
                  onClick: (C) => {
                    C.currentTarget.blur(), J();
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom In (+)",
                  children: "+"
                }
              ),
              /* @__PURE__ */ Q(
                "button",
                {
                  type: "button",
                  onClick: (C) => {
                    C.currentTarget.blur(), lt();
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom Out (-)",
                  children: "−"
                }
              ),
              /* @__PURE__ */ et(
                "button",
                {
                  type: "button",
                  onClick: (C) => {
                    C.currentTarget.blur(), dt();
                  },
                  className: "sysflow-control-btn",
                  title: "Reset Zoom (0)",
                  children: [
                    Math.round(W.zoom * 100),
                    "%"
                  ]
                }
              ),
              /* @__PURE__ */ Q(
                "button",
                {
                  type: "button",
                  onClick: (C) => {
                    C.currentTarget.blur(), Bt(Ct);
                  },
                  className: "sysflow-control-btn",
                  title: "Zoom to Fit (F)",
                  children: "Fit"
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
              transform: `translate(${W.x}px, ${W.y}px) scale(${W.zoom})`
            },
            children: [
              ot && /* @__PURE__ */ Q(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: `${Math.min(ot.startX, ot.currentX)}px`,
                    top: `${Math.min(ot.startY, ot.currentY)}px`,
                    width: `${Math.abs(ot.currentX - ot.startX)}px`,
                    height: `${Math.abs(ot.currentY - ot.startY)}px`,
                    backgroundColor: "color-mix(in srgb, var(--sysflow-node-selected, #aa9460) 15%, transparent)",
                    border: "1px dashed var(--sysflow-node-selected, #aa9460)",
                    borderRadius: "2px",
                    pointerEvents: "none",
                    zIndex: 90
                  }
                }
              ),
              q && Wt && Ut && /* @__PURE__ */ et("svg", { className: "sysflow-edge-layer", style: { pointerEvents: "none", zIndex: 80 }, children: [
                /* @__PURE__ */ Q(
                  "line",
                  {
                    x1: Wt.x,
                    y1: Wt.y,
                    x2: Ut.x,
                    y2: Ut.y,
                    stroke: "var(--sysflow-edge-selected, #38bdf8)",
                    strokeWidth: 2,
                    strokeDasharray: "6 4"
                  }
                ),
                /* @__PURE__ */ Q(
                  "circle",
                  {
                    cx: Wt.x,
                    cy: Wt.y,
                    r: 4,
                    fill: "var(--sysflow-edge-selected, #38bdf8)"
                  }
                )
              ] }),
              /* @__PURE__ */ Q(
                "div",
                {
                  className: "sysflow-containers-layer",
                  style: { position: "absolute", zIndex: 1, pointerEvents: "none" },
                  children: Oe.map((C) => {
                    const x = Ct.containers[C.id];
                    if (!x) return null;
                    const P = Object.values(c.nodes).some((L) => L.parentId === C.id) || Object.values(c.containers).some((L) => L.parentId === C.id);
                    return /* @__PURE__ */ Q(
                      Bg,
                      {
                        container: C,
                        layout: x,
                        selected: s.includes(C.id),
                        isHovered: xe === C.id,
                        hasChildren: P,
                        customRenderer: C.type ? f == null ? void 0 : f[C.type] : void 0,
                        onToggleCollapse: (L, R) => {
                          q || t({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: L, collapsed: R }
                          });
                        },
                        onPointerDown: (L, R) => {
                          if (!_t(R, !1)) {
                            if (q) {
                              R.stopPropagation();
                              return;
                            }
                            ce(L, R);
                          }
                        },
                        onClick: (L) => {
                          L.stopPropagation(), !(q || St === "pan" || Lt.current) && t({
                            type: "SELECTION_CHANGE",
                            payload: { selectedIds: [C.id] }
                          });
                        }
                      },
                      C.id
                    );
                  })
                }
              ),
              /* @__PURE__ */ Q(
                fg,
                {
                  graph: c,
                  layout: Ct,
                  selectedIds: s,
                  direction: e,
                  showArrows: w,
                  routing: m,
                  portOptions: mt,
                  enableEdgeQuickAdd: Fe,
                  onInsertNodeOnEdge: Xe,
                  onEdgeClick: (C) => {
                    q || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [C] } });
                  }
                }
              ),
              /* @__PURE__ */ Q(
                "div",
                {
                  className: "sysflow-nodes-layer",
                  style: { position: "absolute", zIndex: 10, pointerEvents: "none" },
                  children: Object.values(c.nodes).map((C) => {
                    const x = Ct.nodes[C.id];
                    return x ? /* @__PURE__ */ Q(
                      hg,
                      {
                        node: C,
                        layout: x,
                        direction: e,
                        edges: c.edges,
                        portOptions: mt,
                        selected: s.includes(C.id),
                        isDrawingEdge: q,
                        isDrawingSource: (z == null ? void 0 : z.nodeId) === C.id,
                        customRenderer: C.type ? G == null ? void 0 : G[C.type] : void 0,
                        enableQuickAdd: Re,
                        onAddConnectedNode: Pe,
                        onPointerDown: (P, L) => {
                          _t(L, !1) || ce(P, L);
                        },
                        onClick: (P) => {
                          if (P.stopPropagation(), !(St === "pan" || Lt.current) && !Ye()) {
                            if (q) {
                              Ee(C, P.clientX, P.clientY);
                              return;
                            }
                            t({
                              type: "SELECTION_CHANGE",
                              payload: { selectedIds: [C.id] }
                            }), I == null || I(C.id, C);
                          }
                        }
                      },
                      C.id
                    ) : null;
                  })
                }
              ),
              !q && at && /* @__PURE__ */ Q(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${at.ghostPosition.x}px, ${at.ghostPosition.y}px)`,
                    width: `${((Ae = _.get(at.draggedEntity.id)) == null ? void 0 : Ae.width) || 200}px`,
                    height: `${((ue = _.get(at.draggedEntity.id)) == null ? void 0 : ue.height) || 64}px`
                  },
                  children: /* @__PURE__ */ et("div", { style: { padding: "8px 12px", fontWeight: 600 }, children: [
                    at.draggedEntity.label,
                    at.draggedEntities.length > 1 && /* @__PURE__ */ et("span", { style: { marginLeft: 8, opacity: 0.75, fontSize: "0.85em" }, children: [
                      "+",
                      at.draggedEntities.length - 1,
                      " more"
                    ] })
                  ] })
                }
              )
            ]
          }
        ),
        tt && /* @__PURE__ */ Q(
          "div",
          {
            className: "sysflow-port-modal-backdrop",
            onPointerDown: (C) => C.stopPropagation(),
            onClick: (C) => {
              C.stopPropagation(), wt(null);
            },
            children: /* @__PURE__ */ et(
              "div",
              {
                className: "sysflow-port-modal",
                onClick: (C) => C.stopPropagation(),
                children: [
                  /* @__PURE__ */ et("div", { className: "sysflow-port-modal-header", children: [
                    /* @__PURE__ */ Q("h4", { style: { margin: 0, fontSize: 15 }, children: tt.role === "source" ? "Select Source Port" : "Select Destination Port" }),
                    /* @__PURE__ */ et("span", { style: { fontSize: 12, color: "var(--sysflow-node-subtext)" }, children: [
                      "Node: ",
                      /* @__PURE__ */ Q("strong", { children: tt.node.label }),
                      tt.remainingDestNodeIds && tt.remainingDestNodeIds.length > 0 && /* @__PURE__ */ et(Ie, { children: [
                        " (",
                        tt.remainingDestNodeIds.length,
                        " more queued)"
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ Q("div", { className: "sysflow-port-modal-list", children: tt.candidatePorts.map((C) => {
                    var x;
                    return /* @__PURE__ */ et(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-port-modal-option",
                        onClick: () => Ne(C),
                        children: [
                          /* @__PURE__ */ Q("span", { style: { fontWeight: 600 }, children: C.label }),
                          /* @__PURE__ */ et("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                            C.side ? `side: ${C.side}` : C.id,
                            (x = C.data) != null && x.busWidth ? ` • ${String(C.data.busWidth)}` : ""
                          ] })
                        ]
                      },
                      C.id
                    );
                  }) }),
                  /* @__PURE__ */ et("div", { className: "sysflow-port-modal-footer", children: [
                    tt.role === "destination" && tt.remainingDestNodeIds && tt.remainingDestNodeIds.length > 0 && /* @__PURE__ */ Q(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => {
                          const C = tt.source, x = tt.remainingDestNodeIds;
                          wt(null), Xt(C, x);
                        },
                        children: "Skip Node"
                      }
                    ),
                    /* @__PURE__ */ Q(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => wt(null),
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
  Zg as EdgeRewireStrategy,
  Bg as GraphContainer,
  fg as GraphEdgeLayer,
  hg as GraphNode,
  yg as GraphPortLayer,
  rg as ReparentStrategy,
  sg as SugiyamaEngine,
  kg as SysFlowCanvas,
  Cg as WorkerBridge,
  Tt as computeEntityPortLocations,
  fe as pruneDanglingEdges,
  pe as resolveEffectiveEntityId,
  mg as themeTokensToStyle,
  cg as useCanvasTransform,
  lg as useDragGesture,
  Lg as useGraphHistory,
  dg as useMeasurement
};
