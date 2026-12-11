var Ee = Object.defineProperty;
var Xe = (l, t, o) => t in l ? Ee(l, t, { enumerable: !0, configurable: !0, writable: !0, value: o }) : l[t] = o;
var Dt = (l, t, o) => Xe(l, typeof t != "symbol" ? t + "" : t, o);
import { useState as At, useRef as ct, useCallback as j, useEffect as pt, useMemo as Jt } from "react";
import { jsxs as gt, jsx as M, Fragment as _t } from "react/jsx-runtime";
function Pe(l, t, o, A) {
  const I = (c) => {
    const r = o.find(
      (a) => a.sourceId === t && a.sourcePortId === c || a.targetId === t && a.targetPortId === c
    );
    if (!r) return null;
    const e = r.sourceId === t ? r.targetId : r.sourceId, i = A[e];
    return i ? { x: i.x + i.width / 2, y: i.y + i.height / 2 } : null;
  };
  ["left", "right"].forEach((c) => {
    l[c].sort((r, e) => {
      var y, u;
      const i = ((y = I(r.id)) == null ? void 0 : y.y) ?? 0, a = ((u = I(e.id)) == null ? void 0 : u.y) ?? 0;
      return i - a;
    });
  }), ["top", "bottom"].forEach((c) => {
    l[c].sort((r, e) => {
      var y, u;
      const i = ((y = I(r.id)) == null ? void 0 : y.x) ?? 0, a = ((u = I(e.id)) == null ? void 0 : u.x) ?? 0;
      return i - a;
    });
  });
}
function We(l, t, o, A, I, c) {
  if (!I || !c)
    return o ? "left" : "right";
  const r = A.find(
    (u) => o ? u.targetId === l && u.targetPortId === t : u.sourceId === l && u.sourcePortId === t
  );
  if (!r) return o ? "left" : "right";
  const e = o ? r.sourceId : r.targetId, i = I[e];
  if (!i) return o ? "left" : "right";
  const a = i.x + i.width / 2 - (c.x + c.width / 2), y = i.y + i.height / 2 - (c.y + c.height / 2);
  return Math.abs(a) > Math.abs(y) ? a > 0 ? "right" : "left" : y > 0 ? "bottom" : "top";
}
function vt(l, t, o = "LR", A, I) {
  const c = /* @__PURE__ */ new Map();
  if (!l || !t || !l.ports || l.ports.length === 0)
    return c;
  const r = (I == null ? void 0 : I.direction) || o, e = r === "TB" || r === "BT", i = (I == null ? void 0 : I.mode) || (e ? "strict-flow" : "perimeter-optimized"), a = A ? Array.isArray(A) ? A : Object.values(A) : [], y = {
    left: [],
    right: [],
    top: [],
    bottom: []
  }, u = new Set(
    a.filter((h) => h.targetId === l.id).map((h) => h.targetPortId)
  );
  new Set(
    a.filter((h) => h.sourceId === l.id).map((h) => h.sourcePortId)
  ), l.ports.forEach((h) => {
    let p = h.side || "auto";
    if (p !== "auto") {
      y[p].push(h);
      return;
    }
    if (i === "strict-flow") {
      const L = u.has(h.id) || h.label.toLowerCase().includes("in");
      switch (r) {
        case "BT":
          p = L ? "bottom" : "top";
          break;
        case "TB":
          p = L ? "top" : "bottom";
          break;
        case "RL":
          p = L ? "right" : "left";
          break;
        case "LR":
        default:
          p = L ? "left" : "right";
          break;
      }
    } else
      p = We(
        l.id,
        h.id,
        u.has(h.id),
        a,
        I == null ? void 0 : I.nodeLayouts,
        t
      );
    y[p].push(h);
  }), i === "perimeter-optimized" && (I != null && I.nodeLayouts) && Pe(y, l.id, a, I.nodeLayouts);
  const m = (h, p) => {
    const L = h.length;
    h.forEach((C, s) => {
      let n = 0, g = 0;
      p === "left" || p === "right" ? (g = t.height / (L + 1) * (s + 1), n = p === "left" ? 0 : t.width) : (n = t.width / (L + 1) * (s + 1), g = p === "top" ? 0 : t.height), c.set(C.id, {
        portId: C.id,
        side: p,
        localX: n,
        localY: g,
        worldX: t.x + n,
        worldY: t.y + g
      });
    });
  };
  return m(y.left, "left"), m(y.right, "right"), m(y.top, "top"), m(y.bottom, "bottom"), c;
}
function Ce(l) {
  const t = {}, o = (A) => {
    var c;
    const I = l.nodes[A];
    return new Set(((c = I == null ? void 0 : I.ports) == null ? void 0 : c.map((r) => r.id)) || []);
  };
  for (const [A, I] of Object.entries(l.edges)) {
    const c = o(I.sourceId), r = o(I.targetId), e = c.has(I.sourcePortId), i = r.has(I.targetPortId);
    e && i && (t[A] = I);
  }
  return {
    ...l,
    edges: t
  };
}
class Be {
  /**
   * Brandes-Kopf secondary-axis coordinate assignment.
   * Returns top-left secondary-axis coordinates for every node (including dummies).
   */
  static assignBrandesKopf(t) {
    const { layers: o, adjList: A, inAdjList: I, dummyIds: c, getBreadth: r, secondaryGap: e } = t, i = /* @__PURE__ */ new Map();
    if (o.length === 0) return i;
    const a = /* @__PURE__ */ new Map();
    o.forEach((n) => n.forEach((g, d) => a.set(g, d)));
    const y = (n, g) => c.has(n) && c.has(g), u = /* @__PURE__ */ new Set();
    for (let n = 0; n < o.length - 1; n++) {
      const g = o[n], d = o[n + 1];
      let B = 0, K = 0;
      for (let w = 0; w < d.length; w++) {
        const X = d[w];
        let S = null;
        if (c.has(X)) {
          for (const Z of I.get(X) || [])
            if (y(Z, X)) {
              S = Z;
              break;
            }
        }
        if (w === d.length - 1 || S !== null) {
          const Z = S !== null ? a.get(S) : g.length - 1;
          for (let b = K; b <= w; b++) {
            const H = d[b];
            for (const N of I.get(H) || []) {
              const P = a.get(N);
              P !== void 0 && (P < B || P > Z) && !y(N, H) && u.add(`${N}->${H}`);
            }
          }
          K = w + 1, B = Z;
        }
      }
    }
    const m = (n, g) => u.has(`${n}->${g}`) || u.has(`${g}->${n}`), h = (n, g) => r(n) / 2 + e + r(g) / 2, p = (n, g) => {
      const d = n === "down" ? [...o] : [...o].reverse(), B = g === "left" ? d : d.map((x) => [...x].reverse()), K = n === "down" ? I : A, w = /* @__PURE__ */ new Map(), X = /* @__PURE__ */ new Map();
      B.forEach((x, v) => {
        x.forEach((Q, J) => {
          w.set(Q, J), X.set(Q, v);
        });
      });
      const S = /* @__PURE__ */ new Map(), Z = /* @__PURE__ */ new Map();
      for (const x of B)
        for (const v of x)
          S.set(v, v), Z.set(v, v);
      for (let x = 1; x < B.length; x++) {
        const v = new Set(B[x - 1]);
        let Q = -1;
        for (const J of B[x]) {
          const nt = Array.from(K.get(J) || []).filter(($) => v.has($)).sort(($, _) => w.get($) - w.get(_)), it = nt.length;
          if (it === 0) continue;
          const U = Math.floor((it - 1) / 2), dt = Math.floor(it / 2), Bt = U === dt ? [U] : [U, dt];
          for (const $ of Bt) {
            const _ = nt[$], ht = w.get(_);
            if (Z.get(J) === J && !m(_, J) && Q < ht) {
              Z.set(_, J), S.set(J, S.get(_)), Z.set(J, S.get(J)), Q = ht;
              break;
            }
          }
        }
      }
      const b = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new Map(), N = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Map();
      for (const x of B)
        for (const v of x)
          b.set(v, v), H.set(v, 1 / 0), S.get(v) === v && P.set(v, /* @__PURE__ */ new Set());
      const T = (x) => {
        if (N.has(x)) return;
        N.set(x, 0);
        let v = x;
        do {
          const Q = w.get(v);
          if (Q > 0) {
            const J = B[X.get(v)][Q - 1], nt = S.get(J);
            T(nt), b.get(x) === x && b.set(x, b.get(nt));
            const it = h(J, v);
            N.set(x, Math.max(N.get(x), N.get(nt) + it)), nt !== x && P.get(nt).add(x);
          }
          v = Z.get(v);
        } while (v !== x);
      };
      for (const x of B)
        for (const v of x)
          S.get(v) === v && T(v);
      const D = Array.from(P.keys()), G = /* @__PURE__ */ new Set(), F = [], V = (x) => {
        if (!G.has(x)) {
          G.add(x);
          for (const v of P.get(x) || []) V(v);
          F.push(x);
        }
      };
      for (const x of D) V(x);
      for (const x of F) {
        if (P.get(x).size === 0) continue;
        let v = 1 / 0, Q = x;
        do {
          const J = B[X.get(Q)], nt = w.get(Q);
          if (nt < J.length - 1) {
            const it = J[nt + 1], U = S.get(it);
            if (U !== x) {
              const dt = N.get(U) - N.get(x) - h(Q, it);
              v = Math.min(v, dt);
            }
          }
          Q = Z.get(Q);
        } while (Q !== x);
        v > 0 && Number.isFinite(v) && (b.get(x) !== x || D.every((J) => !P.get(J).has(x))) && N.set(x, N.get(x) + v);
      }
      const W = /* @__PURE__ */ new Map();
      for (const x of B)
        for (const v of x) {
          const Q = N.get(S.get(v));
          W.set(v, g === "left" ? Q : -Q);
        }
      return W;
    }, L = [
      { centers: p("down", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: p("down", "right"), hDir: "right", minL: 0, maxR: 0 },
      { centers: p("up", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: p("up", "right"), hDir: "right", minL: 0, maxR: 0 }
    ];
    let C = 1 / 0, s = L[0];
    for (const n of L) {
      let g = 1 / 0, d = -1 / 0;
      for (const [K, w] of n.centers.entries()) {
        const X = r(K) / 2;
        g = Math.min(g, w - X), d = Math.max(d, w + X);
      }
      n.minL = g, n.maxR = d;
      const B = d - g;
      B < C && (C = B, s = n);
    }
    for (const n of L) {
      const g = n.hDir === "left" ? s.minL - n.minL : s.maxR - n.maxR;
      if (g !== 0)
        for (const [d, B] of n.centers.entries())
          n.centers.set(d, B + g);
    }
    for (const n of o)
      for (const g of n) {
        const d = L.map((K) => K.centers.get(g)).sort((K, w) => K - w), B = (d[1] + d[2]) / 2;
        i.set(g, B - r(g) / 2);
      }
    return i;
  }
  static assignDynamicPortSides(t, o, A) {
    var c, r;
    const I = (e) => o[e] || A[e];
    for (const e of Object.values(t.edges)) {
      const i = I(e.sourceId), a = I(e.targetId);
      if (!i || !a) continue;
      const y = t.nodes[e.sourceId] || t.containers[e.sourceId], u = t.nodes[e.targetId] || t.containers[e.targetId], m = a.x + a.width / 2 - (i.x + i.width / 2), h = a.y + a.height / 2 - (i.y + i.height / 2), p = Math.abs(m) > Math.abs(h) * 1.25, L = (c = y == null ? void 0 : y.ports) == null ? void 0 : c.find((s) => s.id === e.sourcePortId);
      L && (!L.side || L.side === "auto") && (p ? L.side = m >= 0 ? "right" : "left" : L.side = h >= 0 ? "bottom" : "top");
      const C = (r = u == null ? void 0 : u.ports) == null ? void 0 : r.find((s) => s.id === e.targetPortId);
      C && (!C.side || C.side === "auto") && (p ? C.side = m >= 0 ? "left" : "right" : C.side = h >= 0 ? "top" : "bottom");
    }
  }
}
const ie = 22, de = 18, ce = 38, Ut = 210, re = 36, Ve = 180, Qe = 54, Ae = 260, le = 160;
class qt {
  static execute(t, o, A) {
    var C;
    const I = {}, c = {}, r = (s) => {
      var d, B, K, w, X;
      const n = !!t.containers[s], g = !!((d = t.containers[s]) != null && d.collapsed);
      return n && g ? { width: Ut, height: re } : n && !g ? {
        width: ((B = A.get(s)) == null ? void 0 : B.width) || Ae,
        height: ((K = A.get(s)) == null ? void 0 : K.height) || le
      } : {
        width: ((w = A.get(s)) == null ? void 0 : w.width) || Ve,
        height: ((X = A.get(s)) == null ? void 0 : X.height) || Qe
      };
    }, e = /* @__PURE__ */ new Map();
    for (const [s, n] of Object.entries(t.nodes)) {
      const g = n.parentId ?? null;
      e.has(g) || e.set(g, []), e.get(g).push(s);
    }
    for (const [s, n] of Object.entries(t.containers)) {
      const g = n.parentId ?? null;
      e.has(g) || e.set(g, []), e.get(g).push(s);
    }
    const i = qt.getContainerDepths(t), a = Object.keys(t.containers).sort(
      (s, n) => (i.get(n) || 0) - (i.get(s) || 0)
    ), y = /* @__PURE__ */ new Map(), u = /* @__PURE__ */ new Map(), m = (s) => y.has(s) ? y.get(s) : r(s);
    for (const s of a) {
      if (!!((C = t.containers[s]) != null && C.collapsed)) {
        y.set(s, {
          width: Ut,
          height: re
        });
        continue;
      }
      const g = e.get(s) || [];
      if (g.length === 0) {
        y.set(s, {
          width: Ae,
          height: le
        });
        continue;
      }
      const d = o.arrange(s, g, t, m);
      for (const w of d.boxes)
        u.set(w.id, w);
      const B = Math.max(d.width + ie * 2, Ut), K = d.height + ce + de * 2;
      y.set(s, { width: B, height: K });
    }
    const h = e.get(null) || [];
    let p = [];
    h.length > 0 && (p = o.arrange(null, h, t, m).boxes.map((n) => ({
      ...n,
      localX: n.localX + 60,
      localY: n.localY + 60
    })));
    const L = (s, n, g, d, B) => {
      var X;
      const K = !!t.containers[s], w = { id: s, x: n, y: g, width: d, height: B };
      if (K) {
        if (c[s] = w, (X = t.containers[s]) != null && X.collapsed) return;
        const S = n + ie, Z = g + ce + de, b = e.get(s) || [];
        for (const H of b) {
          const N = u.get(H);
          N && L(
            H,
            S + N.localX,
            Z + N.localY,
            N.width,
            N.height
          );
        }
      } else
        I[s] = w;
    };
    for (const s of p)
      L(s.id, s.localX, s.localY, s.width, s.height);
    return Be.assignDynamicPortSides(t, I, c), { nodes: I, containers: c };
  }
  static getContainerDepths(t) {
    const o = /* @__PURE__ */ new Map(), A = (I) => {
      var e;
      if (o.has(I)) return o.get(I);
      const c = (e = t.containers[I]) == null ? void 0 : e.parentId;
      if (!c || !t.containers[c])
        return o.set(I, 0), 0;
      const r = 1 + A(c);
      return o.set(I, r), r;
    };
    for (const I of Object.keys(t.containers))
      A(I);
    return o;
  }
}
class te {
  static decouple(t, o) {
    const A = Object.values(t.edges).filter(
      (I) => o.has(I.sourceId) && o.has(I.targetId)
    );
    return te.decoupleSubgraph(Array.from(o), A);
  }
  static decoupleSubgraph(t, o) {
    const A = new Set(t), I = /* @__PURE__ */ new Map();
    for (const a of t)
      I.set(a, /* @__PURE__ */ new Set());
    for (const a of o)
      a.sourceId !== a.targetId && A.has(a.sourceId) && A.has(a.targetId) && I.get(a.sourceId).add(a.targetId);
    const c = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set(), i = (a) => {
      c.add(a), r.add(a);
      const y = Array.from(I.get(a) || []);
      for (const u of y)
        c.has(u) ? r.has(u) && (I.get(a).delete(u), I.get(u).add(a), e.add(`${a}->${u}`)) : i(u);
      r.delete(a);
    };
    for (const a of t)
      c.has(a) || i(a);
    return {
      adjList: I,
      reversedEdges: e,
      allEntityIds: [...t]
    };
  }
}
class Me {
  static assignLayers(t, o, A = "asap") {
    var r;
    const I = /* @__PURE__ */ new Map();
    if (A === "alap") {
      const e = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
      for (const m of t)
        e.set(m, 0), i.set(m, []);
      for (const [m, h] of o.entries()) {
        e.set(m, h.size);
        for (const p of h)
          (r = i.get(p)) == null || r.push(m);
      }
      const a = /* @__PURE__ */ new Map(), y = t.filter((m) => (e.get(m) || 0) === 0);
      for (const m of y) a.set(m, 0);
      for (; y.length > 0; ) {
        const m = y.shift(), h = a.get(m) || 0;
        for (const p of i.get(m) || []) {
          a.set(p, Math.max(a.get(p) || 0, h + 1));
          const L = (e.get(p) || 1) - 1;
          e.set(p, L), L === 0 && y.push(p);
        }
      }
      let u = 0;
      for (const m of a.values()) u = Math.max(u, m);
      for (const m of t) {
        const h = a.get(m) ?? u;
        I.set(m, u - h);
      }
    } else {
      const e = /* @__PURE__ */ new Map();
      for (const a of t) e.set(a, 0);
      for (const a of o.values())
        for (const y of a)
          e.set(y, (e.get(y) || 0) + 1);
      const i = [];
      for (const a of t)
        (e.get(a) || 0) === 0 && (I.set(a, 0), i.push(a));
      for (; i.length > 0; ) {
        const a = i.shift(), y = I.get(a) || 0;
        for (const u of o.get(a) || []) {
          I.set(u, Math.max(I.get(u) ?? 0, y + 1));
          const m = (e.get(u) || 1) - 1;
          e.set(u, m), m === 0 && i.push(u);
        }
      }
      for (const a of t)
        I.has(a) || I.set(a, 0);
    }
    const c = /* @__PURE__ */ new Map();
    for (const [e, i] of I.entries())
      c.has(i) || c.set(i, []), c.get(i).push(e);
    return c;
  }
}
class It {
  static minimizeCrossings(t, o, A = 6, I) {
    const c = Array.from(t.keys()).sort((h, p) => h - p);
    if (c.length <= 1) return t;
    const r = /* @__PURE__ */ new Map();
    for (const [h, p] of o.entries())
      for (const L of p)
        r.has(L) || r.set(L, /* @__PURE__ */ new Set()), r.get(L).add(h);
    const e = (h) => {
      const p = /* @__PURE__ */ new Map();
      for (const [L, C] of h.entries()) p.set(L, [...C]);
      return p;
    }, i = (h, p) => {
      for (let L = 0; L < p; L++) {
        for (let C = 1; C < c.length; C++) {
          const s = h.get(c[C - 1]), n = h.get(c[C]), g = /* @__PURE__ */ new Map();
          s.forEach((d, B) => g.set(d, B)), It.sortLayerNodes(n, r, g, I), It.transposeLayer(n, g, r, !0, I);
        }
        for (let C = c.length - 2; C >= 0; C--) {
          const s = h.get(c[C + 1]), n = h.get(c[C]), g = /* @__PURE__ */ new Map();
          s.forEach((d, B) => g.set(d, B)), It.sortLayerNodes(n, o, g, I), It.transposeLayer(n, g, o, !1, I);
        }
      }
    };
    let a = e(t), y = It.countTotalCrossings(a, c, o);
    if (y === 0) return a;
    const u = e(a);
    i(u, A);
    const m = It.countTotalCrossings(u, c, o);
    if (m < y && (a = e(u), y = m), y === 0) return a;
    for (let h = 0; h < c.length && y > 0; h++) {
      const p = c[h], L = a.get(p);
      for (let C = 0; C < L.length - 1 && y > 0; C++) {
        if (!It.canSwap(L[C], L[C + 1], I)) continue;
        const s = e(a), n = s.get(p);
        [n[C], n[C + 1]] = [n[C + 1], n[C]];
        const g = It.countLocalCrossings(a, c, h, o, r);
        if (It.countLocalCrossings(s, c, h, o, r) > g) continue;
        i(s, 4);
        const B = It.countTotalCrossings(s, c, o);
        if (B < y) {
          a = e(s), y = B, h = -1;
          break;
        }
      }
    }
    return a;
  }
  static canSwap(t, o, A) {
    var r, e, i, a;
    if (!A || Object.keys(A.containers).length === 0) return !0;
    const I = ((r = A.nodes[t]) == null ? void 0 : r.parentId) ?? ((e = A.containers[t]) == null ? void 0 : e.parentId) ?? null, c = ((i = A.nodes[o]) == null ? void 0 : i.parentId) ?? ((a = A.containers[o]) == null ? void 0 : a.parentId) ?? null;
    return I === c;
  }
  static transposeLayer(t, o, A, I, c) {
    let r = !0;
    for (; r; ) {
      r = !1;
      for (let e = 0; e < t.length - 1; e++) {
        const i = t[e], a = t[e + 1];
        if (!It.canSwap(i, a, c)) continue;
        const y = It.pairCrossings(i, a, A, o);
        It.pairCrossings(a, i, A, o) < y && (t[e] = a, t[e + 1] = i, r = !0);
      }
    }
  }
  static pairCrossings(t, o, A, I) {
    const c = [];
    for (const i of A.get(t) || []) {
      const a = I.get(i);
      a !== void 0 && c.push(a);
    }
    const r = [];
    for (const i of A.get(o) || []) {
      const a = I.get(i);
      a !== void 0 && r.push(a);
    }
    let e = 0;
    for (const i of c)
      for (const a of r)
        i > a && e++;
    return e;
  }
  static countLocalCrossings(t, o, A, I, c) {
    let r = 0;
    return A > 0 && (r += It.countBilayerCrossings(
      t.get(o[A - 1]),
      t.get(o[A]),
      I
    )), A < o.length - 1 && (r += It.countBilayerCrossings(
      t.get(o[A]),
      t.get(o[A + 1]),
      I
    )), r;
  }
  static countTotalCrossings(t, o, A) {
    let I = 0;
    for (let c = 0; c < o.length - 1; c++)
      I += It.countBilayerCrossings(
        t.get(o[c]),
        t.get(o[c + 1]),
        A
      );
    return I;
  }
  static countBilayerCrossings(t, o, A) {
    const I = /* @__PURE__ */ new Map();
    o.forEach((e, i) => I.set(e, i));
    const c = [];
    t.forEach((e, i) => {
      for (const a of A.get(e) || []) {
        const y = I.get(a);
        y !== void 0 && c.push([i, y]);
      }
    }), c.sort((e, i) => e[0] !== i[0] ? e[0] - i[0] : e[1] - i[1]);
    let r = 0;
    for (let e = 0; e < c.length; e++)
      for (let i = e + 1; i < c.length; i++)
        c[i][1] < c[e][1] && r++;
    return r;
  }
  static sortLayerNodes(t, o, A, I) {
    var y, u, m;
    const c = /* @__PURE__ */ new Map();
    if (t.forEach((h, p) => c.set(h, p)), !I || Object.keys(I.containers).length === 0) {
      const h = /* @__PURE__ */ new Map();
      for (const p of t)
        h.set(p, It.getBarycenter(p, o, A, c.get(p)));
      t.sort((p, L) => h.get(p) - h.get(L) || c.get(p) - c.get(L));
      return;
    }
    const r = /* @__PURE__ */ new Map();
    for (const h of t)
      r.set(
        h,
        It.getBarycenter(h, o, A, c.get(h))
      );
    const e = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
    for (const h of t) {
      const p = r.get(h) ?? 0;
      let L = ((y = I.nodes[h]) == null ? void 0 : y.parentId) ?? ((u = I.containers[h]) == null ? void 0 : u.parentId);
      for (; L; )
        e.set(L, (e.get(L) || 0) + p), i.set(L, (i.get(L) || 0) + 1), L = (m = I.containers[L]) == null ? void 0 : m.parentId;
    }
    const a = (h) => {
      if (I.containers[h]) {
        const p = i.get(h) || 0;
        return p === 0 ? 0 : (e.get(h) || 0) / p;
      }
      return r.get(h) ?? 0;
    };
    t.sort((h, p) => {
      const L = It.getAncestorPath(h, I), C = It.getAncestorPath(p, I);
      let s = 0;
      for (; s < L.length && s < C.length && L[s] === C[s]; )
        s++;
      const n = L[s] ?? h, g = C[s] ?? p, d = a(n) - a(g);
      return Math.abs(d) > 1e-5 ? d : c.get(h) - c.get(p) || n.localeCompare(g);
    });
  }
  static getAncestorPath(t, o) {
    var c, r, e;
    const A = [t];
    let I = ((c = o.nodes[t]) == null ? void 0 : c.parentId) ?? ((r = o.containers[t]) == null ? void 0 : r.parentId);
    for (; I; )
      A.unshift(I), I = (e = o.containers[I]) == null ? void 0 : e.parentId;
    return A;
  }
  static getBarycenter(t, o, A, I) {
    const c = o.get(t);
    if (!c || c.size === 0) return I;
    let r = 0, e = 0;
    for (const i of c)
      A.has(i) && (r += A.get(i), e++);
    return e === 0 ? I : r / e;
  }
}
const Te = 70, $t = 28;
class Re {
  constructor(t = {}) {
    this.options = t;
  }
  arrange(t, o, A, I) {
    if (o.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const c = this.options.direction ?? "TB", r = c === "TB" || c === "BT", e = c === "BT" || c === "RL", i = new Set(o), a = [], y = /* @__PURE__ */ new Set();
    for (const D of Object.values(A.edges)) {
      const G = this.resolveToDirectChild(D.sourceId, i, A), F = this.resolveToDirectChild(D.targetId, i, A);
      if (G && F && G !== F) {
        const V = `${G}->${F}`;
        y.has(V) || (y.add(V), a.push({ sourceId: G, targetId: F }));
      }
    }
    const { adjList: u } = te.decoupleSubgraph(o, a), m = Me.assignLayers(o, u, e ? "alap" : "asap"), h = /* @__PURE__ */ new Map();
    for (const [D, G] of m.entries())
      for (const F of G) h.set(F, D);
    const p = /* @__PURE__ */ new Set(), L = /* @__PURE__ */ new Map(), C = /* @__PURE__ */ new Map(), s = (D) => {
      L.has(D) || L.set(D, /* @__PURE__ */ new Set()), C.has(D) || C.set(D, /* @__PURE__ */ new Set());
    };
    for (const D of o) s(D);
    let n = 0;
    for (const [D, G] of u.entries()) {
      const F = h.get(D);
      for (const V of G) {
        const W = h.get(V);
        if (W - F <= 1)
          L.get(D).add(V), C.get(V).add(D);
        else {
          let x = D;
          const v = n++;
          for (let Q = F + 1; Q < W; Q++) {
            const J = `__dummy_${v}_${Q}`;
            p.add(J), s(J), m.has(Q) || m.set(Q, []), m.get(Q).push(J), h.set(J, Q), L.get(x).add(J), C.get(J).add(x), x = J;
          }
          L.get(x).add(V), C.get(V).add(x);
        }
      }
    }
    const g = It.minimizeCrossings(m, L, 6), d = Array.from(g.keys()).sort((D, G) => D - G), B = d.map((D) => g.get(D)), K = Math.max(0, (this.options.channelSpacing ?? $t) - $t), w = (D) => {
      if (p.has(D)) return K;
      const G = I(D);
      return r ? G.width : G.height;
    }, X = Be.assignBrandesKopf({
      layers: B,
      adjList: L,
      inAdjList: C,
      dummyIds: p,
      getBreadth: w,
      secondaryGap: $t
    });
    let S = 1 / 0;
    for (const D of o) {
      const G = X.get(D);
      G !== void 0 && (S = Math.min(S, G));
    }
    const Z = Number.isFinite(S) && S !== 0 ? -S : 0, b = e ? [...d].reverse() : d, H = [];
    let N = 0;
    for (const D of b) {
      const G = (g.get(D) || []).filter((V) => !p.has(V));
      if (G.length === 0) continue;
      let F = 0;
      for (const V of G) {
        const W = I(V), x = r ? W.height : W.width, v = (X.get(V) ?? 0) + Z;
        H.push({
          id: V,
          localX: r ? v : N,
          localY: r ? N : v,
          width: W.width,
          height: W.height
        }), F = Math.max(F, x);
      }
      N += F + Te;
    }
    const P = Math.max(...H.map((D) => D.localX + D.width), 0), T = Math.max(...H.map((D) => D.localY + D.height), 0);
    return { width: P, height: T, boxes: H };
  }
  resolveToDirectChild(t, o, A) {
    var c, r;
    let I = t;
    for (; I; ) {
      if (o.has(I)) return I;
      I = ((c = A.nodes[I]) == null ? void 0 : c.parentId) ?? ((r = A.containers[I]) == null ? void 0 : r.parentId) ?? null;
    }
    return null;
  }
}
const wt = 32, ae = 24;
class Fe {
  constructor(t = 1.55) {
    this.targetAspect = t;
  }
  arrange(t, o, A, I) {
    if (o.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const c = o.map((e) => {
      const i = I(e);
      return { id: e, width: i.width, height: i.height };
    }), r = this.findBestTightPacking(c, this.targetAspect);
    return { width: r.width, height: r.height, boxes: r.boxes };
  }
  findBestTightPacking(t, o) {
    if (t.length === 1)
      return {
        width: t[0].width,
        height: t[0].height,
        boxes: [{ id: t[0].id, localX: 0, localY: 0, width: t[0].width, height: t[0].height }],
        score: 0
      };
    const A = t.reduce((u, m) => u + m.width * m.height, 0), I = Math.max(...t.map((u) => u.width)), c = [...t].sort((u, m) => m.width - u.width), r = /* @__PURE__ */ new Set(), e = t.reduce((u, m) => u + m.width, 0) + (t.length - 1) * wt;
    r.add(e), r.add(I);
    const i = Math.max(I, Math.sqrt(A * o));
    r.add(i), r.add(i * 0.85), r.add(i * 1.15);
    const a = Math.min(t.length, 6);
    for (let u = 2; u <= a; u++) {
      let m = 0;
      for (let h = 0; h < u && h < c.length; h++)
        m += c[h].width;
      m += (u - 1) * wt, m >= I && r.add(m);
    }
    let y = null;
    for (const u of r) {
      const m = this.simulateSkylinePacking(t, u), h = m.width * m.height, p = Math.max(0, h - A), L = m.width / Math.max(1, m.height), C = Math.abs(Math.log(L / o)), s = p / A * 2 + C * 0.25;
      m.score = s, (!y || s < y.score) && (y = m);
    }
    return y;
  }
  simulateSkylinePacking(t, o) {
    const A = [...t].sort((i, a) => a.height - i.height), I = [{ x: 0, width: o, y: 0 }], c = [];
    for (const i of A) {
      let a = 1 / 0, y = -1;
      for (let s = 0; s < I.length; s++) {
        if (I[s].x + i.width > o) continue;
        let g = 0, d = 0;
        for (let B = s; B < I.length && d < i.width; B++)
          g = Math.max(g, I[B].y), d += I[B].width;
        g < a && (a = g, y = s);
      }
      if (y === -1) {
        const s = Math.max(...I.map((g) => g.y)), n = s === 0 ? 0 : s + ae;
        c.push({ id: i.id, localX: 0, localY: n, width: i.width, height: i.height }), I.length = 0, I.push({ x: 0, width: i.width + wt, y: n + i.height }), o > i.width + wt && I.push({
          x: i.width + wt,
          width: o - (i.width + wt),
          y: 0
        });
        continue;
      }
      const u = I[y].x, m = a === 0 ? 0 : a + ae;
      c.push({ id: i.id, localX: u, localY: m, width: i.width, height: i.height });
      const h = i.width + wt, p = m + i.height, L = { x: u, width: h, y: p }, C = [];
      for (const s of I)
        s.x + s.width <= u || s.x >= u + h ? C.push(s) : (s.x < u && C.push({ x: s.x, width: u - s.x, y: s.y }), s.x + s.width > u + h && C.push({
          x: u + h,
          width: s.x + s.width - (u + h),
          y: s.y
        }));
      C.push(L), C.sort((s, n) => s.x - n.x), I.length = 0, I.push(...C);
    }
    const r = Math.max(...c.map((i) => i.localX + i.width), 0), e = Math.max(...c.map((i) => i.localY + i.height), 0);
    return { width: r, height: e, boxes: c, score: 0 };
  }
}
function ue(l, t, o) {
  var c, r;
  let A = l, I = null;
  for (; A; )
    o.has(A) && (I = A), A = ((c = t.nodes[A]) == null ? void 0 : c.parentId) ?? ((r = t.containers[A]) == null ? void 0 : r.parentId) ?? void 0;
  return I ?? l;
}
class Oe {
  async execute(t, o, A) {
    const I = Object.values(t.containers), c = new Set(
      I.filter((u) => !!u.collapsed).map((u) => u.id)
    ), r = {};
    for (const [u, m] of Object.entries(t.edges)) {
      const h = ue(m.sourceId, t, c), p = ue(m.targetId, t, c);
      h !== p && (r[u] = {
        ...m,
        sourceId: h,
        targetId: p
      });
    }
    const e = {
      ...t,
      edges: r
    }, i = Object.keys(t.containers).length, y = (A != null && A.mode && A.mode !== "auto" ? A.mode : i > 0 ? "concurrent" : "flow") === "concurrent" ? new Fe((A == null ? void 0 : A.aspectRatio) ?? 1.55) : new Re(A);
    return qt.execute(e, y, o);
  }
}
const he = "Y2xhc3MgaXQgewogIC8qKgogICAqIEJyYW5kZXMtS29wZiBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlIGFzc2lnbm1lbnQuCiAgICogUmV0dXJucyB0b3AtbGVmdCBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlcyBmb3IgZXZlcnkgbm9kZSAoaW5jbHVkaW5nIGR1bW1pZXMpLgogICAqLwogIHN0YXRpYyBhc3NpZ25CcmFuZGVzS29wZih0KSB7CiAgICBjb25zdCB7IGxheWVyczogYSwgYWRqTGlzdDogaSwgaW5BZGpMaXN0OiBlLCBkdW1teUlkczogbywgZ2V0QnJlYWR0aDogZiwgc2Vjb25kYXJ5R2FwOiBzIH0gPSB0LCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGlmIChhLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG47CiAgICBjb25zdCBjID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGEuZm9yRWFjaCgoaCkgPT4gaC5mb3JFYWNoKCh1LCBJKSA9PiBjLnNldCh1LCBJKSkpOwogICAgY29uc3QgbSA9IChoLCB1KSA9PiBvLmhhcyhoKSAmJiBvLmhhcyh1KSwgZCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCk7CiAgICBmb3IgKGxldCBoID0gMDsgaCA8IGEubGVuZ3RoIC0gMTsgaCsrKSB7CiAgICAgIGNvbnN0IHUgPSBhW2hdLCBJID0gYVtoICsgMV07CiAgICAgIGxldCBBID0gMCwgTCA9IDA7CiAgICAgIGZvciAobGV0IHYgPSAwOyB2IDwgSS5sZW5ndGg7IHYrKykgewogICAgICAgIGNvbnN0IFQgPSBJW3ZdOwogICAgICAgIGxldCBrID0gbnVsbDsKICAgICAgICBpZiAoby5oYXMoVCkpIHsKICAgICAgICAgIGZvciAoY29uc3QgTyBvZiBlLmdldChUKSB8fCBbXSkKICAgICAgICAgICAgaWYgKG0oTywgVCkpIHsKICAgICAgICAgICAgICBrID0gTzsKICAgICAgICAgICAgICBicmVhazsKICAgICAgICAgICAgfQogICAgICAgIH0KICAgICAgICBpZiAodiA9PT0gSS5sZW5ndGggLSAxIHx8IGsgIT09IG51bGwpIHsKICAgICAgICAgIGNvbnN0IE8gPSBrICE9PSBudWxsID8gYy5nZXQoaykgOiB1Lmxlbmd0aCAtIDE7CiAgICAgICAgICBmb3IgKGxldCBOID0gTDsgTiA8PSB2OyBOKyspIHsKICAgICAgICAgICAgY29uc3QgWSA9IElbTl07CiAgICAgICAgICAgIGZvciAoY29uc3QgQyBvZiBlLmdldChZKSB8fCBbXSkgewogICAgICAgICAgICAgIGNvbnN0IEggPSBjLmdldChDKTsKICAgICAgICAgICAgICBIICE9PSB2b2lkIDAgJiYgKEggPCBBIHx8IEggPiBPKSAmJiAhbShDLCBZKSAmJiBkLmFkZChgJHtDfS0+JHtZfWApOwogICAgICAgICAgICB9CiAgICAgICAgICB9CiAgICAgICAgICBMID0gdiArIDEsIEEgPSBPOwogICAgICAgIH0KICAgICAgfQogICAgfQogICAgY29uc3QgZyA9IChoLCB1KSA9PiBkLmhhcyhgJHtofS0+JHt1fWApIHx8IGQuaGFzKGAke3V9LT4ke2h9YCksIGwgPSAoaCwgdSkgPT4gZihoKSAvIDIgKyBzICsgZih1KSAvIDIsIHcgPSAoaCwgdSkgPT4gewogICAgICBjb25zdCBJID0gaCA9PT0gImRvd24iID8gWy4uLmFdIDogWy4uLmFdLnJldmVyc2UoKSwgQSA9IHUgPT09ICJsZWZ0IiA/IEkgOiBJLm1hcCgoeSkgPT4gWy4uLnldLnJldmVyc2UoKSksIEwgPSBoID09PSAiZG93biIgPyBlIDogaSwgdiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIFQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBBLmZvckVhY2goKHksIE0pID0+IHsKICAgICAgICB5LmZvckVhY2goKGIsIEIpID0+IHsKICAgICAgICAgIHYuc2V0KGIsIEIpLCBULnNldChiLCBNKTsKICAgICAgICB9KTsKICAgICAgfSk7CiAgICAgIGNvbnN0IGsgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBPID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCB5IG9mIEEpCiAgICAgICAgZm9yIChjb25zdCBNIG9mIHkpCiAgICAgICAgICBrLnNldChNLCBNKSwgTy5zZXQoTSwgTSk7CiAgICAgIGZvciAobGV0IHkgPSAxOyB5IDwgQS5sZW5ndGg7IHkrKykgewogICAgICAgIGNvbnN0IE0gPSBuZXcgU2V0KEFbeSAtIDFdKTsKICAgICAgICBsZXQgYiA9IC0xOwogICAgICAgIGZvciAoY29uc3QgQiBvZiBBW3ldKSB7CiAgICAgICAgICBjb25zdCBqID0gQXJyYXkuZnJvbShMLmdldChCKSB8fCBbXSkuZmlsdGVyKChVKSA9PiBNLmhhcyhVKSkuc29ydCgoVSwgXykgPT4gdi5nZXQoVSkgLSB2LmdldChfKSksIFggPSBqLmxlbmd0aDsKICAgICAgICAgIGlmIChYID09PSAwKSBjb250aW51ZTsKICAgICAgICAgIGNvbnN0IEYgPSBNYXRoLmZsb29yKChYIC0gMSkgLyAyKSwgSyA9IE1hdGguZmxvb3IoWCAvIDIpLCBmdCA9IEYgPT09IEsgPyBbRl0gOiBbRiwgS107CiAgICAgICAgICBmb3IgKGNvbnN0IFUgb2YgZnQpIHsKICAgICAgICAgICAgY29uc3QgXyA9IGpbVV0sIHogPSB2LmdldChfKTsKICAgICAgICAgICAgaWYgKE8uZ2V0KEIpID09PSBCICYmICFnKF8sIEIpICYmIGIgPCB6KSB7CiAgICAgICAgICAgICAgTy5zZXQoXywgQiksIGsuc2V0KEIsIGsuZ2V0KF8pKSwgTy5zZXQoQiwgay5nZXQoQikpLCBiID0gejsKICAgICAgICAgICAgICBicmVhazsKICAgICAgICAgICAgfQogICAgICAgICAgfQogICAgICAgIH0KICAgICAgfQogICAgICBjb25zdCBOID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgWSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIEMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBIID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCB5IG9mIEEpCiAgICAgICAgZm9yIChjb25zdCBNIG9mIHkpCiAgICAgICAgICBOLnNldChNLCBNKSwgWS5zZXQoTSwgMSAvIDApLCBrLmdldChNKSA9PT0gTSAmJiBILnNldChNLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKTsKICAgICAgY29uc3QgcSA9ICh5KSA9PiB7CiAgICAgICAgaWYgKEMuaGFzKHkpKSByZXR1cm47CiAgICAgICAgQy5zZXQoeSwgMCk7CiAgICAgICAgbGV0IE0gPSB5OwogICAgICAgIGRvIHsKICAgICAgICAgIGNvbnN0IGIgPSB2LmdldChNKTsKICAgICAgICAgIGlmIChiID4gMCkgewogICAgICAgICAgICBjb25zdCBCID0gQVtULmdldChNKV1bYiAtIDFdLCBqID0gay5nZXQoQik7CiAgICAgICAgICAgIHEoaiksIE4uZ2V0KHkpID09PSB5ICYmIE4uc2V0KHksIE4uZ2V0KGopKTsKICAgICAgICAgICAgY29uc3QgWCA9IGwoQiwgTSk7CiAgICAgICAgICAgIEMuc2V0KHksIE1hdGgubWF4KEMuZ2V0KHkpLCBDLmdldChqKSArIFgpKSwgaiAhPT0geSAmJiBILmdldChqKS5hZGQoeSk7CiAgICAgICAgICB9CiAgICAgICAgICBNID0gTy5nZXQoTSk7CiAgICAgICAgfSB3aGlsZSAoTSAhPT0geSk7CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgeSBvZiBBKQogICAgICAgIGZvciAoY29uc3QgTSBvZiB5KQogICAgICAgICAgay5nZXQoTSkgPT09IE0gJiYgcShNKTsKICAgICAgY29uc3QgUyA9IEFycmF5LmZyb20oSC5rZXlzKCkpLCBQID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgUiA9IFtdLCBFID0gKHkpID0+IHsKICAgICAgICBpZiAoIVAuaGFzKHkpKSB7CiAgICAgICAgICBQLmFkZCh5KTsKICAgICAgICAgIGZvciAoY29uc3QgTSBvZiBILmdldCh5KSB8fCBbXSkgRShNKTsKICAgICAgICAgIFIucHVzaCh5KTsKICAgICAgICB9CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgeSBvZiBTKSBFKHkpOwogICAgICBmb3IgKGNvbnN0IHkgb2YgUikgewogICAgICAgIGlmIChILmdldCh5KS5zaXplID09PSAwKSBjb250aW51ZTsKICAgICAgICBsZXQgTSA9IDEgLyAwLCBiID0geTsKICAgICAgICBkbyB7CiAgICAgICAgICBjb25zdCBCID0gQVtULmdldChiKV0sIGogPSB2LmdldChiKTsKICAgICAgICAgIGlmIChqIDwgQi5sZW5ndGggLSAxKSB7CiAgICAgICAgICAgIGNvbnN0IFggPSBCW2ogKyAxXSwgRiA9IGsuZ2V0KFgpOwogICAgICAgICAgICBpZiAoRiAhPT0geSkgewogICAgICAgICAgICAgIGNvbnN0IEsgPSBDLmdldChGKSAtIEMuZ2V0KHkpIC0gbChiLCBYKTsKICAgICAgICAgICAgICBNID0gTWF0aC5taW4oTSwgSyk7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICAgIGIgPSBPLmdldChiKTsKICAgICAgICB9IHdoaWxlIChiICE9PSB5KTsKICAgICAgICBNID4gMCAmJiBOdW1iZXIuaXNGaW5pdGUoTSkgJiYgKE4uZ2V0KHkpICE9PSB5IHx8IFMuZXZlcnkoKEIpID0+ICFILmdldChCKS5oYXMoeSkpKSAmJiBDLnNldCh5LCBDLmdldCh5KSArIE0pOwogICAgICB9CiAgICAgIGNvbnN0IFcgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IHkgb2YgQSkKICAgICAgICBmb3IgKGNvbnN0IE0gb2YgeSkgewogICAgICAgICAgY29uc3QgYiA9IEMuZ2V0KGsuZ2V0KE0pKTsKICAgICAgICAgIFcuc2V0KE0sIHUgPT09ICJsZWZ0IiA/IGIgOiAtYik7CiAgICAgICAgfQogICAgICByZXR1cm4gVzsKICAgIH0sIHAgPSBbCiAgICAgIHsgY2VudGVyczogdygiZG93biIsICJsZWZ0IiksIGhEaXI6ICJsZWZ0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IHcoImRvd24iLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IHcoInVwIiwgImxlZnQiKSwgaERpcjogImxlZnQiLCBtaW5MOiAwLCBtYXhSOiAwIH0sCiAgICAgIHsgY2VudGVyczogdygidXAiLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9CiAgICBdOwogICAgbGV0IHggPSAxIC8gMCwgciA9IHBbMF07CiAgICBmb3IgKGNvbnN0IGggb2YgcCkgewogICAgICBsZXQgdSA9IDEgLyAwLCBJID0gLTEgLyAwOwogICAgICBmb3IgKGNvbnN0IFtMLCB2XSBvZiBoLmNlbnRlcnMuZW50cmllcygpKSB7CiAgICAgICAgY29uc3QgVCA9IGYoTCkgLyAyOwogICAgICAgIHUgPSBNYXRoLm1pbih1LCB2IC0gVCksIEkgPSBNYXRoLm1heChJLCB2ICsgVCk7CiAgICAgIH0KICAgICAgaC5taW5MID0gdSwgaC5tYXhSID0gSTsKICAgICAgY29uc3QgQSA9IEkgLSB1OwogICAgICBBIDwgeCAmJiAoeCA9IEEsIHIgPSBoKTsKICAgIH0KICAgIGZvciAoY29uc3QgaCBvZiBwKSB7CiAgICAgIGNvbnN0IHUgPSBoLmhEaXIgPT09ICJsZWZ0IiA/IHIubWluTCAtIGgubWluTCA6IHIubWF4UiAtIGgubWF4UjsKICAgICAgaWYgKHUgIT09IDApCiAgICAgICAgZm9yIChjb25zdCBbSSwgQV0gb2YgaC5jZW50ZXJzLmVudHJpZXMoKSkKICAgICAgICAgIGguY2VudGVycy5zZXQoSSwgQSArIHUpOwogICAgfQogICAgZm9yIChjb25zdCBoIG9mIGEpCiAgICAgIGZvciAoY29uc3QgdSBvZiBoKSB7CiAgICAgICAgY29uc3QgSSA9IHAubWFwKChMKSA9PiBMLmNlbnRlcnMuZ2V0KHUpKS5zb3J0KChMLCB2KSA9PiBMIC0gdiksIEEgPSAoSVsxXSArIElbMl0pIC8gMjsKICAgICAgICBuLnNldCh1LCBBIC0gZih1KSAvIDIpOwogICAgICB9CiAgICByZXR1cm4gbjsKICB9CiAgc3RhdGljIGFzc2lnbkR5bmFtaWNQb3J0U2lkZXModCwgYSwgaSkgewogICAgdmFyIG8sIGY7CiAgICBjb25zdCBlID0gKHMpID0+IGFbc10gfHwgaVtzXTsKICAgIGZvciAoY29uc3QgcyBvZiBPYmplY3QudmFsdWVzKHQuZWRnZXMpKSB7CiAgICAgIGNvbnN0IG4gPSBlKHMuc291cmNlSWQpLCBjID0gZShzLnRhcmdldElkKTsKICAgICAgaWYgKCFuIHx8ICFjKSBjb250aW51ZTsKICAgICAgY29uc3QgbSA9IHQubm9kZXNbcy5zb3VyY2VJZF0gfHwgdC5jb250YWluZXJzW3Muc291cmNlSWRdLCBkID0gdC5ub2Rlc1tzLnRhcmdldElkXSB8fCB0LmNvbnRhaW5lcnNbcy50YXJnZXRJZF0sIGcgPSBjLnggKyBjLndpZHRoIC8gMiAtIChuLnggKyBuLndpZHRoIC8gMiksIGwgPSBjLnkgKyBjLmhlaWdodCAvIDIgLSAobi55ICsgbi5oZWlnaHQgLyAyKSwgdyA9IE1hdGguYWJzKGcpID4gTWF0aC5hYnMobCkgKiAxLjI1LCBwID0gKG8gPSBtID09IG51bGwgPyB2b2lkIDAgOiBtLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogby5maW5kKChyKSA9PiByLmlkID09PSBzLnNvdXJjZVBvcnRJZCk7CiAgICAgIHAgJiYgKCFwLnNpZGUgfHwgcC5zaWRlID09PSAiYXV0byIpICYmICh3ID8gcC5zaWRlID0gZyA+PSAwID8gInJpZ2h0IiA6ICJsZWZ0IiA6IHAuc2lkZSA9IGwgPj0gMCA/ICJib3R0b20iIDogInRvcCIpOwogICAgICBjb25zdCB4ID0gKGYgPSBkID09IG51bGwgPyB2b2lkIDAgOiBkLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogZi5maW5kKChyKSA9PiByLmlkID09PSBzLnRhcmdldFBvcnRJZCk7CiAgICAgIHggJiYgKCF4LnNpZGUgfHwgeC5zaWRlID09PSAiYXV0byIpICYmICh3ID8geC5zaWRlID0gZyA+PSAwID8gImxlZnQiIDogInJpZ2h0IiA6IHguc2lkZSA9IGwgPj0gMCA/ICJ0b3AiIDogImJvdHRvbSIpOwogICAgfQogIH0KfQpjb25zdCB0dCA9IDIyLCBldCA9IDE4LCBvdCA9IDM4LCBWID0gMjEwLCBudCA9IDM2LCBsdCA9IDE4MCwgZHQgPSA1NCwgc3QgPSAyNjAsIGN0ID0gMTYwOwpjbGFzcyBRIHsKICBzdGF0aWMgZXhlY3V0ZSh0LCBhLCBpKSB7CiAgICB2YXIgeDsKICAgIGNvbnN0IGUgPSB7fSwgbyA9IHt9LCBmID0gKHIpID0+IHsKICAgICAgdmFyIEksIEEsIEwsIHYsIFQ7CiAgICAgIGNvbnN0IGggPSAhIXQuY29udGFpbmVyc1tyXSwgdSA9ICEhKChJID0gdC5jb250YWluZXJzW3JdKSAhPSBudWxsICYmIEkuY29sbGFwc2VkKTsKICAgICAgcmV0dXJuIGggJiYgdSA/IHsgd2lkdGg6IFYsIGhlaWdodDogbnQgfSA6IGggJiYgIXUgPyB7CiAgICAgICAgd2lkdGg6ICgoQSA9IGkuZ2V0KHIpKSA9PSBudWxsID8gdm9pZCAwIDogQS53aWR0aCkgfHwgc3QsCiAgICAgICAgaGVpZ2h0OiAoKEwgPSBpLmdldChyKSkgPT0gbnVsbCA/IHZvaWQgMCA6IEwuaGVpZ2h0KSB8fCBjdAogICAgICB9IDogewogICAgICAgIHdpZHRoOiAoKHYgPSBpLmdldChyKSkgPT0gbnVsbCA/IHZvaWQgMCA6IHYud2lkdGgpIHx8IGx0LAogICAgICAgIGhlaWdodDogKChUID0gaS5nZXQocikpID09IG51bGwgPyB2b2lkIDAgOiBULmhlaWdodCkgfHwgZHQKICAgICAgfTsKICAgIH0sIHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbciwgaF0gb2YgT2JqZWN0LmVudHJpZXModC5ub2RlcykpIHsKICAgICAgY29uc3QgdSA9IGgucGFyZW50SWQgPz8gbnVsbDsKICAgICAgcy5oYXModSkgfHwgcy5zZXQodSwgW10pLCBzLmdldCh1KS5wdXNoKHIpOwogICAgfQogICAgZm9yIChjb25zdCBbciwgaF0gb2YgT2JqZWN0LmVudHJpZXModC5jb250YWluZXJzKSkgewogICAgICBjb25zdCB1ID0gaC5wYXJlbnRJZCA/PyBudWxsOwogICAgICBzLmhhcyh1KSB8fCBzLnNldCh1LCBbXSksIHMuZ2V0KHUpLnB1c2gocik7CiAgICB9CiAgICBjb25zdCBuID0gUS5nZXRDb250YWluZXJEZXB0aHModCksIGMgPSBPYmplY3Qua2V5cyh0LmNvbnRhaW5lcnMpLnNvcnQoCiAgICAgIChyLCBoKSA9PiAobi5nZXQoaCkgfHwgMCkgLSAobi5nZXQocikgfHwgMCkKICAgICksIG0gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZyA9IChyKSA9PiBtLmhhcyhyKSA/IG0uZ2V0KHIpIDogZihyKTsKICAgIGZvciAoY29uc3QgciBvZiBjKSB7CiAgICAgIGlmICghISgoeCA9IHQuY29udGFpbmVyc1tyXSkgIT0gbnVsbCAmJiB4LmNvbGxhcHNlZCkpIHsKICAgICAgICBtLnNldChyLCB7CiAgICAgICAgICB3aWR0aDogViwKICAgICAgICAgIGhlaWdodDogbnQKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCB1ID0gcy5nZXQocikgfHwgW107CiAgICAgIGlmICh1Lmxlbmd0aCA9PT0gMCkgewogICAgICAgIG0uc2V0KHIsIHsKICAgICAgICAgIHdpZHRoOiBzdCwKICAgICAgICAgIGhlaWdodDogY3QKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCBJID0gYS5hcnJhbmdlKHIsIHUsIHQsIGcpOwogICAgICBmb3IgKGNvbnN0IHYgb2YgSS5ib3hlcykKICAgICAgICBkLnNldCh2LmlkLCB2KTsKICAgICAgY29uc3QgQSA9IE1hdGgubWF4KEkud2lkdGggKyB0dCAqIDIsIFYpLCBMID0gSS5oZWlnaHQgKyBvdCArIGV0ICogMjsKICAgICAgbS5zZXQociwgeyB3aWR0aDogQSwgaGVpZ2h0OiBMIH0pOwogICAgfQogICAgY29uc3QgbCA9IHMuZ2V0KG51bGwpIHx8IFtdOwogICAgbGV0IHcgPSBbXTsKICAgIGwubGVuZ3RoID4gMCAmJiAodyA9IGEuYXJyYW5nZShudWxsLCBsLCB0LCBnKS5ib3hlcy5tYXAoKGgpID0+ICh7CiAgICAgIC4uLmgsCiAgICAgIGxvY2FsWDogaC5sb2NhbFggKyA2MCwKICAgICAgbG9jYWxZOiBoLmxvY2FsWSArIDYwCiAgICB9KSkpOwogICAgY29uc3QgcCA9IChyLCBoLCB1LCBJLCBBKSA9PiB7CiAgICAgIHZhciBUOwogICAgICBjb25zdCBMID0gISF0LmNvbnRhaW5lcnNbcl0sIHYgPSB7IGlkOiByLCB4OiBoLCB5OiB1LCB3aWR0aDogSSwgaGVpZ2h0OiBBIH07CiAgICAgIGlmIChMKSB7CiAgICAgICAgaWYgKG9bcl0gPSB2LCAoVCA9IHQuY29udGFpbmVyc1tyXSkgIT0gbnVsbCAmJiBULmNvbGxhcHNlZCkgcmV0dXJuOwogICAgICAgIGNvbnN0IGsgPSBoICsgdHQsIE8gPSB1ICsgb3QgKyBldCwgTiA9IHMuZ2V0KHIpIHx8IFtdOwogICAgICAgIGZvciAoY29uc3QgWSBvZiBOKSB7CiAgICAgICAgICBjb25zdCBDID0gZC5nZXQoWSk7CiAgICAgICAgICBDICYmIHAoCiAgICAgICAgICAgIFksCiAgICAgICAgICAgIGsgKyBDLmxvY2FsWCwKICAgICAgICAgICAgTyArIEMubG9jYWxZLAogICAgICAgICAgICBDLndpZHRoLAogICAgICAgICAgICBDLmhlaWdodAogICAgICAgICAgKTsKICAgICAgICB9CiAgICAgIH0gZWxzZQogICAgICAgIGVbcl0gPSB2OwogICAgfTsKICAgIGZvciAoY29uc3QgciBvZiB3KQogICAgICBwKHIuaWQsIHIubG9jYWxYLCByLmxvY2FsWSwgci53aWR0aCwgci5oZWlnaHQpOwogICAgcmV0dXJuIGl0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXModCwgZSwgbyksIHsgbm9kZXM6IGUsIGNvbnRhaW5lcnM6IG8gfTsKICB9CiAgc3RhdGljIGdldENvbnRhaW5lckRlcHRocyh0KSB7CiAgICBjb25zdCBhID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgaSA9IChlKSA9PiB7CiAgICAgIHZhciBzOwogICAgICBpZiAoYS5oYXMoZSkpIHJldHVybiBhLmdldChlKTsKICAgICAgY29uc3QgbyA9IChzID0gdC5jb250YWluZXJzW2VdKSA9PSBudWxsID8gdm9pZCAwIDogcy5wYXJlbnRJZDsKICAgICAgaWYgKCFvIHx8ICF0LmNvbnRhaW5lcnNbb10pCiAgICAgICAgcmV0dXJuIGEuc2V0KGUsIDApLCAwOwogICAgICBjb25zdCBmID0gMSArIGkobyk7CiAgICAgIHJldHVybiBhLnNldChlLCBmKSwgZjsKICAgIH07CiAgICBmb3IgKGNvbnN0IGUgb2YgT2JqZWN0LmtleXModC5jb250YWluZXJzKSkKICAgICAgaShlKTsKICAgIHJldHVybiBhOwogIH0KfQpjbGFzcyBaIHsKICBzdGF0aWMgZGVjb3VwbGUodCwgYSkgewogICAgY29uc3QgaSA9IE9iamVjdC52YWx1ZXModC5lZGdlcykuZmlsdGVyKAogICAgICAoZSkgPT4gYS5oYXMoZS5zb3VyY2VJZCkgJiYgYS5oYXMoZS50YXJnZXRJZCkKICAgICk7CiAgICByZXR1cm4gWi5kZWNvdXBsZVN1YmdyYXBoKEFycmF5LmZyb20oYSksIGkpOwogIH0KICBzdGF0aWMgZGVjb3VwbGVTdWJncmFwaCh0LCBhKSB7CiAgICBjb25zdCBpID0gbmV3IFNldCh0KSwgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IGMgb2YgdCkKICAgICAgZS5zZXQoYywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICBmb3IgKGNvbnN0IGMgb2YgYSkKICAgICAgYy5zb3VyY2VJZCAhPT0gYy50YXJnZXRJZCAmJiBpLmhhcyhjLnNvdXJjZUlkKSAmJiBpLmhhcyhjLnRhcmdldElkKSAmJiBlLmdldChjLnNvdXJjZUlkKS5hZGQoYy50YXJnZXRJZCk7CiAgICBjb25zdCBvID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBuID0gKGMpID0+IHsKICAgICAgby5hZGQoYyksIGYuYWRkKGMpOwogICAgICBjb25zdCBtID0gQXJyYXkuZnJvbShlLmdldChjKSB8fCBbXSk7CiAgICAgIGZvciAoY29uc3QgZCBvZiBtKQogICAgICAgIG8uaGFzKGQpID8gZi5oYXMoZCkgJiYgKGUuZ2V0KGMpLmRlbGV0ZShkKSwgZS5nZXQoZCkuYWRkKGMpLCBzLmFkZChgJHtjfS0+JHtkfWApKSA6IG4oZCk7CiAgICAgIGYuZGVsZXRlKGMpOwogICAgfTsKICAgIGZvciAoY29uc3QgYyBvZiB0KQogICAgICBvLmhhcyhjKSB8fCBuKGMpOwogICAgcmV0dXJuIHsKICAgICAgYWRqTGlzdDogZSwKICAgICAgcmV2ZXJzZWRFZGdlczogcywKICAgICAgYWxsRW50aXR5SWRzOiBbLi4udF0KICAgIH07CiAgfQp9CmNsYXNzIGh0IHsKICBzdGF0aWMgYXNzaWduTGF5ZXJzKHQsIGEsIGkgPSAiYXNhcCIpIHsKICAgIHZhciBmOwogICAgY29uc3QgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAoaSA9PT0gImFsYXAiKSB7CiAgICAgIGNvbnN0IHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBnIG9mIHQpCiAgICAgICAgcy5zZXQoZywgMCksIG4uc2V0KGcsIFtdKTsKICAgICAgZm9yIChjb25zdCBbZywgbF0gb2YgYS5lbnRyaWVzKCkpIHsKICAgICAgICBzLnNldChnLCBsLnNpemUpOwogICAgICAgIGZvciAoY29uc3QgdyBvZiBsKQogICAgICAgICAgKGYgPSBuLmdldCh3KSkgPT0gbnVsbCB8fCBmLnB1c2goZyk7CiAgICAgIH0KICAgICAgY29uc3QgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIG0gPSB0LmZpbHRlcigoZykgPT4gKHMuZ2V0KGcpIHx8IDApID09PSAwKTsKICAgICAgZm9yIChjb25zdCBnIG9mIG0pIGMuc2V0KGcsIDApOwogICAgICBmb3IgKDsgbS5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCBnID0gbS5zaGlmdCgpLCBsID0gYy5nZXQoZykgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IHcgb2Ygbi5nZXQoZykgfHwgW10pIHsKICAgICAgICAgIGMuc2V0KHcsIE1hdGgubWF4KGMuZ2V0KHcpIHx8IDAsIGwgKyAxKSk7CiAgICAgICAgICBjb25zdCBwID0gKHMuZ2V0KHcpIHx8IDEpIC0gMTsKICAgICAgICAgIHMuc2V0KHcsIHApLCBwID09PSAwICYmIG0ucHVzaCh3KTsKICAgICAgICB9CiAgICAgIH0KICAgICAgbGV0IGQgPSAwOwogICAgICBmb3IgKGNvbnN0IGcgb2YgYy52YWx1ZXMoKSkgZCA9IE1hdGgubWF4KGQsIGcpOwogICAgICBmb3IgKGNvbnN0IGcgb2YgdCkgewogICAgICAgIGNvbnN0IGwgPSBjLmdldChnKSA/PyBkOwogICAgICAgIGUuc2V0KGcsIGQgLSBsKTsKICAgICAgfQogICAgfSBlbHNlIHsKICAgICAgY29uc3QgcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgYyBvZiB0KSBzLnNldChjLCAwKTsKICAgICAgZm9yIChjb25zdCBjIG9mIGEudmFsdWVzKCkpCiAgICAgICAgZm9yIChjb25zdCBtIG9mIGMpCiAgICAgICAgICBzLnNldChtLCAocy5nZXQobSkgfHwgMCkgKyAxKTsKICAgICAgY29uc3QgbiA9IFtdOwogICAgICBmb3IgKGNvbnN0IGMgb2YgdCkKICAgICAgICAocy5nZXQoYykgfHwgMCkgPT09IDAgJiYgKGUuc2V0KGMsIDApLCBuLnB1c2goYykpOwogICAgICBmb3IgKDsgbi5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCBjID0gbi5zaGlmdCgpLCBtID0gZS5nZXQoYykgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IGQgb2YgYS5nZXQoYykgfHwgW10pIHsKICAgICAgICAgIGUuc2V0KGQsIE1hdGgubWF4KGUuZ2V0KGQpID8/IDAsIG0gKyAxKSk7CiAgICAgICAgICBjb25zdCBnID0gKHMuZ2V0KGQpIHx8IDEpIC0gMTsKICAgICAgICAgIHMuc2V0KGQsIGcpLCBnID09PSAwICYmIG4ucHVzaChkKTsKICAgICAgICB9CiAgICAgIH0KICAgICAgZm9yIChjb25zdCBjIG9mIHQpCiAgICAgICAgZS5oYXMoYykgfHwgZS5zZXQoYywgMCk7CiAgICB9CiAgICBjb25zdCBvID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgW3MsIG5dIG9mIGUuZW50cmllcygpKQogICAgICBvLmhhcyhuKSB8fCBvLnNldChuLCBbXSksIG8uZ2V0KG4pLnB1c2gocyk7CiAgICByZXR1cm4gbzsKICB9Cn0KY2xhc3MgRCB7CiAgc3RhdGljIG1pbmltaXplQ3Jvc3NpbmdzKHQsIGEsIGkgPSA2LCBlKSB7CiAgICBjb25zdCBvID0gQXJyYXkuZnJvbSh0LmtleXMoKSkuc29ydCgobCwgdykgPT4gbCAtIHcpOwogICAgaWYgKG8ubGVuZ3RoIDw9IDEpIHJldHVybiB0OwogICAgY29uc3QgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IFtsLCB3XSBvZiBhLmVudHJpZXMoKSkKICAgICAgZm9yIChjb25zdCBwIG9mIHcpCiAgICAgICAgZi5oYXMocCkgfHwgZi5zZXQocCwgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSksIGYuZ2V0KHApLmFkZChsKTsKICAgIGNvbnN0IHMgPSAobCkgPT4gewogICAgICBjb25zdCB3ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBbcCwgeF0gb2YgbC5lbnRyaWVzKCkpIHcuc2V0KHAsIFsuLi54XSk7CiAgICAgIHJldHVybiB3OwogICAgfSwgbiA9IChsLCB3KSA9PiB7CiAgICAgIGZvciAobGV0IHAgPSAwOyBwIDwgdzsgcCsrKSB7CiAgICAgICAgZm9yIChsZXQgeCA9IDE7IHggPCBvLmxlbmd0aDsgeCsrKSB7CiAgICAgICAgICBjb25zdCByID0gbC5nZXQob1t4IC0gMV0pLCBoID0gbC5nZXQob1t4XSksIHUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICAgICAgci5mb3JFYWNoKChJLCBBKSA9PiB1LnNldChJLCBBKSksIEQuc29ydExheWVyTm9kZXMoaCwgZiwgdSwgZSksIEQudHJhbnNwb3NlTGF5ZXIoaCwgdSwgZiwgITAsIGUpOwogICAgICAgIH0KICAgICAgICBmb3IgKGxldCB4ID0gby5sZW5ndGggLSAyOyB4ID49IDA7IHgtLSkgewogICAgICAgICAgY29uc3QgciA9IGwuZ2V0KG9beCArIDFdKSwgaCA9IGwuZ2V0KG9beF0pLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgICAgIHIuZm9yRWFjaCgoSSwgQSkgPT4gdS5zZXQoSSwgQSkpLCBELnNvcnRMYXllck5vZGVzKGgsIGEsIHUsIGUpLCBELnRyYW5zcG9zZUxheWVyKGgsIHUsIGEsICExLCBlKTsKICAgICAgICB9CiAgICAgIH0KICAgIH07CiAgICBsZXQgYyA9IHModCksIG0gPSBELmNvdW50VG90YWxDcm9zc2luZ3MoYywgbywgYSk7CiAgICBpZiAobSA9PT0gMCkgcmV0dXJuIGM7CiAgICBjb25zdCBkID0gcyhjKTsKICAgIG4oZCwgaSk7CiAgICBjb25zdCBnID0gRC5jb3VudFRvdGFsQ3Jvc3NpbmdzKGQsIG8sIGEpOwogICAgaWYgKGcgPCBtICYmIChjID0gcyhkKSwgbSA9IGcpLCBtID09PSAwKSByZXR1cm4gYzsKICAgIGZvciAobGV0IGwgPSAwOyBsIDwgby5sZW5ndGggJiYgbSA+IDA7IGwrKykgewogICAgICBjb25zdCB3ID0gb1tsXSwgcCA9IGMuZ2V0KHcpOwogICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHAubGVuZ3RoIC0gMSAmJiBtID4gMDsgeCsrKSB7CiAgICAgICAgaWYgKCFELmNhblN3YXAocFt4XSwgcFt4ICsgMV0sIGUpKSBjb250aW51ZTsKICAgICAgICBjb25zdCByID0gcyhjKSwgaCA9IHIuZ2V0KHcpOwogICAgICAgIFtoW3hdLCBoW3ggKyAxXV0gPSBbaFt4ICsgMV0sIGhbeF1dOwogICAgICAgIGNvbnN0IHUgPSBELmNvdW50TG9jYWxDcm9zc2luZ3MoYywgbywgbCwgYSwgZik7CiAgICAgICAgaWYgKEQuY291bnRMb2NhbENyb3NzaW5ncyhyLCBvLCBsLCBhLCBmKSA+IHUpIGNvbnRpbnVlOwogICAgICAgIG4ociwgNCk7CiAgICAgICAgY29uc3QgQSA9IEQuY291bnRUb3RhbENyb3NzaW5ncyhyLCBvLCBhKTsKICAgICAgICBpZiAoQSA8IG0pIHsKICAgICAgICAgIGMgPSBzKHIpLCBtID0gQSwgbCA9IC0xOwogICAgICAgICAgYnJlYWs7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICByZXR1cm4gYzsKICB9CiAgc3RhdGljIGNhblN3YXAodCwgYSwgaSkgewogICAgdmFyIGYsIHMsIG4sIGM7CiAgICBpZiAoIWkgfHwgT2JqZWN0LmtleXMoaS5jb250YWluZXJzKS5sZW5ndGggPT09IDApIHJldHVybiAhMDsKICAgIGNvbnN0IGUgPSAoKGYgPSBpLm5vZGVzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogZi5wYXJlbnRJZCkgPz8gKChzID0gaS5jb250YWluZXJzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogcy5wYXJlbnRJZCkgPz8gbnVsbCwgbyA9ICgobiA9IGkubm9kZXNbYV0pID09IG51bGwgPyB2b2lkIDAgOiBuLnBhcmVudElkKSA/PyAoKGMgPSBpLmNvbnRhaW5lcnNbYV0pID09IG51bGwgPyB2b2lkIDAgOiBjLnBhcmVudElkKSA/PyBudWxsOwogICAgcmV0dXJuIGUgPT09IG87CiAgfQogIHN0YXRpYyB0cmFuc3Bvc2VMYXllcih0LCBhLCBpLCBlLCBvKSB7CiAgICBsZXQgZiA9ICEwOwogICAgZm9yICg7IGY7ICkgewogICAgICBmID0gITE7CiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgdC5sZW5ndGggLSAxOyBzKyspIHsKICAgICAgICBjb25zdCBuID0gdFtzXSwgYyA9IHRbcyArIDFdOwogICAgICAgIGlmICghRC5jYW5Td2FwKG4sIGMsIG8pKSBjb250aW51ZTsKICAgICAgICBjb25zdCBtID0gRC5wYWlyQ3Jvc3NpbmdzKG4sIGMsIGksIGEpOwogICAgICAgIEQucGFpckNyb3NzaW5ncyhjLCBuLCBpLCBhKSA8IG0gJiYgKHRbc10gPSBjLCB0W3MgKyAxXSA9IG4sIGYgPSAhMCk7CiAgICAgIH0KICAgIH0KICB9CiAgc3RhdGljIHBhaXJDcm9zc2luZ3ModCwgYSwgaSwgZSkgewogICAgY29uc3QgbyA9IFtdOwogICAgZm9yIChjb25zdCBuIG9mIGkuZ2V0KHQpIHx8IFtdKSB7CiAgICAgIGNvbnN0IGMgPSBlLmdldChuKTsKICAgICAgYyAhPT0gdm9pZCAwICYmIG8ucHVzaChjKTsKICAgIH0KICAgIGNvbnN0IGYgPSBbXTsKICAgIGZvciAoY29uc3QgbiBvZiBpLmdldChhKSB8fCBbXSkgewogICAgICBjb25zdCBjID0gZS5nZXQobik7CiAgICAgIGMgIT09IHZvaWQgMCAmJiBmLnB1c2goYyk7CiAgICB9CiAgICBsZXQgcyA9IDA7CiAgICBmb3IgKGNvbnN0IG4gb2YgbykKICAgICAgZm9yIChjb25zdCBjIG9mIGYpCiAgICAgICAgbiA+IGMgJiYgcysrOwogICAgcmV0dXJuIHM7CiAgfQogIHN0YXRpYyBjb3VudExvY2FsQ3Jvc3NpbmdzKHQsIGEsIGksIGUsIG8pIHsKICAgIGxldCBmID0gMDsKICAgIHJldHVybiBpID4gMCAmJiAoZiArPSBELmNvdW50QmlsYXllckNyb3NzaW5ncygKICAgICAgdC5nZXQoYVtpIC0gMV0pLAogICAgICB0LmdldChhW2ldKSwKICAgICAgZQogICAgKSksIGkgPCBhLmxlbmd0aCAtIDEgJiYgKGYgKz0gRC5jb3VudEJpbGF5ZXJDcm9zc2luZ3MoCiAgICAgIHQuZ2V0KGFbaV0pLAogICAgICB0LmdldChhW2kgKyAxXSksCiAgICAgIGUKICAgICkpLCBmOwogIH0KICBzdGF0aWMgY291bnRUb3RhbENyb3NzaW5ncyh0LCBhLCBpKSB7CiAgICBsZXQgZSA9IDA7CiAgICBmb3IgKGxldCBvID0gMDsgbyA8IGEubGVuZ3RoIC0gMTsgbysrKQogICAgICBlICs9IEQuY291bnRCaWxheWVyQ3Jvc3NpbmdzKAogICAgICAgIHQuZ2V0KGFbb10pLAogICAgICAgIHQuZ2V0KGFbbyArIDFdKSwKICAgICAgICBpCiAgICAgICk7CiAgICByZXR1cm4gZTsKICB9CiAgc3RhdGljIGNvdW50QmlsYXllckNyb3NzaW5ncyh0LCBhLCBpKSB7CiAgICBjb25zdCBlID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGEuZm9yRWFjaCgocywgbikgPT4gZS5zZXQocywgbikpOwogICAgY29uc3QgbyA9IFtdOwogICAgdC5mb3JFYWNoKChzLCBuKSA9PiB7CiAgICAgIGZvciAoY29uc3QgYyBvZiBpLmdldChzKSB8fCBbXSkgewogICAgICAgIGNvbnN0IG0gPSBlLmdldChjKTsKICAgICAgICBtICE9PSB2b2lkIDAgJiYgby5wdXNoKFtuLCBtXSk7CiAgICAgIH0KICAgIH0pLCBvLnNvcnQoKHMsIG4pID0+IHNbMF0gIT09IG5bMF0gPyBzWzBdIC0gblswXSA6IHNbMV0gLSBuWzFdKTsKICAgIGxldCBmID0gMDsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgby5sZW5ndGg7IHMrKykKICAgICAgZm9yIChsZXQgbiA9IHMgKyAxOyBuIDwgby5sZW5ndGg7IG4rKykKICAgICAgICBvW25dWzFdIDwgb1tzXVsxXSAmJiBmKys7CiAgICByZXR1cm4gZjsKICB9CiAgc3RhdGljIHNvcnRMYXllck5vZGVzKHQsIGEsIGksIGUpIHsKICAgIHZhciBtLCBkLCBnOwogICAgY29uc3QgbyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAodC5mb3JFYWNoKChsLCB3KSA9PiBvLnNldChsLCB3KSksICFlIHx8IE9iamVjdC5rZXlzKGUuY29udGFpbmVycykubGVuZ3RoID09PSAwKSB7CiAgICAgIGNvbnN0IGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IHcgb2YgdCkKICAgICAgICBsLnNldCh3LCBELmdldEJhcnljZW50ZXIodywgYSwgaSwgby5nZXQodykpKTsKICAgICAgdC5zb3J0KCh3LCBwKSA9PiBsLmdldCh3KSAtIGwuZ2V0KHApIHx8IG8uZ2V0KHcpIC0gby5nZXQocCkpOwogICAgICByZXR1cm47CiAgICB9CiAgICBjb25zdCBmID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbCBvZiB0KQogICAgICBmLnNldCgKICAgICAgICBsLAogICAgICAgIEQuZ2V0QmFyeWNlbnRlcihsLCBhLCBpLCBvLmdldChsKSkKICAgICAgKTsKICAgIGNvbnN0IHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbCBvZiB0KSB7CiAgICAgIGNvbnN0IHcgPSBmLmdldChsKSA/PyAwOwogICAgICBsZXQgcCA9ICgobSA9IGUubm9kZXNbbF0pID09IG51bGwgPyB2b2lkIDAgOiBtLnBhcmVudElkKSA/PyAoKGQgPSBlLmNvbnRhaW5lcnNbbF0pID09IG51bGwgPyB2b2lkIDAgOiBkLnBhcmVudElkKTsKICAgICAgZm9yICg7IHA7ICkKICAgICAgICBzLnNldChwLCAocy5nZXQocCkgfHwgMCkgKyB3KSwgbi5zZXQocCwgKG4uZ2V0KHApIHx8IDApICsgMSksIHAgPSAoZyA9IGUuY29udGFpbmVyc1twXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGcucGFyZW50SWQ7CiAgICB9CiAgICBjb25zdCBjID0gKGwpID0+IHsKICAgICAgaWYgKGUuY29udGFpbmVyc1tsXSkgewogICAgICAgIGNvbnN0IHcgPSBuLmdldChsKSB8fCAwOwogICAgICAgIHJldHVybiB3ID09PSAwID8gMCA6IChzLmdldChsKSB8fCAwKSAvIHc7CiAgICAgIH0KICAgICAgcmV0dXJuIGYuZ2V0KGwpID8/IDA7CiAgICB9OwogICAgdC5zb3J0KChsLCB3KSA9PiB7CiAgICAgIGNvbnN0IHAgPSBELmdldEFuY2VzdG9yUGF0aChsLCBlKSwgeCA9IEQuZ2V0QW5jZXN0b3JQYXRoKHcsIGUpOwogICAgICBsZXQgciA9IDA7CiAgICAgIGZvciAoOyByIDwgcC5sZW5ndGggJiYgciA8IHgubGVuZ3RoICYmIHBbcl0gPT09IHhbcl07ICkKICAgICAgICByKys7CiAgICAgIGNvbnN0IGggPSBwW3JdID8/IGwsIHUgPSB4W3JdID8/IHcsIEkgPSBjKGgpIC0gYyh1KTsKICAgICAgcmV0dXJuIE1hdGguYWJzKEkpID4gMWUtNSA/IEkgOiBvLmdldChsKSAtIG8uZ2V0KHcpIHx8IGgubG9jYWxlQ29tcGFyZSh1KTsKICAgIH0pOwogIH0KICBzdGF0aWMgZ2V0QW5jZXN0b3JQYXRoKHQsIGEpIHsKICAgIHZhciBvLCBmLCBzOwogICAgY29uc3QgaSA9IFt0XTsKICAgIGxldCBlID0gKChvID0gYS5ub2Rlc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IGEuY29udGFpbmVyc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpOwogICAgZm9yICg7IGU7ICkKICAgICAgaS51bnNoaWZ0KGUpLCBlID0gKHMgPSBhLmNvbnRhaW5lcnNbZV0pID09IG51bGwgPyB2b2lkIDAgOiBzLnBhcmVudElkOwogICAgcmV0dXJuIGk7CiAgfQogIHN0YXRpYyBnZXRCYXJ5Y2VudGVyKHQsIGEsIGksIGUpIHsKICAgIGNvbnN0IG8gPSBhLmdldCh0KTsKICAgIGlmICghbyB8fCBvLnNpemUgPT09IDApIHJldHVybiBlOwogICAgbGV0IGYgPSAwLCBzID0gMDsKICAgIGZvciAoY29uc3QgbiBvZiBvKQogICAgICBpLmhhcyhuKSAmJiAoZiArPSBpLmdldChuKSwgcysrKTsKICAgIHJldHVybiBzID09PSAwID8gZSA6IGYgLyBzOwogIH0KfQpjb25zdCBndCA9IDcwLCBKID0gMjg7CmNsYXNzIHV0IHsKICBjb25zdHJ1Y3Rvcih0ID0ge30pIHsKICAgIHRoaXMub3B0aW9ucyA9IHQ7CiAgfQogIGFycmFuZ2UodCwgYSwgaSwgZSkgewogICAgaWYgKGEubGVuZ3RoID09PSAwKQogICAgICByZXR1cm4geyB3aWR0aDogMCwgaGVpZ2h0OiAwLCBib3hlczogW10gfTsKICAgIGNvbnN0IG8gPSB0aGlzLm9wdGlvbnMuZGlyZWN0aW9uID8/ICJUQiIsIGYgPSBvID09PSAiVEIiIHx8IG8gPT09ICJCVCIsIHMgPSBvID09PSAiQlQiIHx8IG8gPT09ICJSTCIsIG4gPSBuZXcgU2V0KGEpLCBjID0gW10sIG0gPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpOwogICAgZm9yIChjb25zdCBTIG9mIE9iamVjdC52YWx1ZXMoaS5lZGdlcykpIHsKICAgICAgY29uc3QgUCA9IHRoaXMucmVzb2x2ZVRvRGlyZWN0Q2hpbGQoUy5zb3VyY2VJZCwgbiwgaSksIFIgPSB0aGlzLnJlc29sdmVUb0RpcmVjdENoaWxkKFMudGFyZ2V0SWQsIG4sIGkpOwogICAgICBpZiAoUCAmJiBSICYmIFAgIT09IFIpIHsKICAgICAgICBjb25zdCBFID0gYCR7UH0tPiR7Un1gOwogICAgICAgIG0uaGFzKEUpIHx8IChtLmFkZChFKSwgYy5wdXNoKHsgc291cmNlSWQ6IFAsIHRhcmdldElkOiBSIH0pKTsKICAgICAgfQogICAgfQogICAgY29uc3QgeyBhZGpMaXN0OiBkIH0gPSBaLmRlY291cGxlU3ViZ3JhcGgoYSwgYyksIGcgPSBodC5hc3NpZ25MYXllcnMoYSwgZCwgcyA/ICJhbGFwIiA6ICJhc2FwIiksIGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbUywgUF0gb2YgZy5lbnRyaWVzKCkpCiAgICAgIGZvciAoY29uc3QgUiBvZiBQKSBsLnNldChSLCBTKTsKICAgIGNvbnN0IHcgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBwID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHIgPSAoUykgPT4gewogICAgICBwLmhhcyhTKSB8fCBwLnNldChTLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKSwgeC5oYXMoUykgfHwgeC5zZXQoUywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICB9OwogICAgZm9yIChjb25zdCBTIG9mIGEpIHIoUyk7CiAgICBsZXQgaCA9IDA7CiAgICBmb3IgKGNvbnN0IFtTLCBQXSBvZiBkLmVudHJpZXMoKSkgewogICAgICBjb25zdCBSID0gbC5nZXQoUyk7CiAgICAgIGZvciAoY29uc3QgRSBvZiBQKSB7CiAgICAgICAgY29uc3QgVyA9IGwuZ2V0KEUpOwogICAgICAgIGlmIChXIC0gUiA8PSAxKQogICAgICAgICAgcC5nZXQoUykuYWRkKEUpLCB4LmdldChFKS5hZGQoUyk7CiAgICAgICAgZWxzZSB7CiAgICAgICAgICBsZXQgeSA9IFM7CiAgICAgICAgICBjb25zdCBNID0gaCsrOwogICAgICAgICAgZm9yIChsZXQgYiA9IFIgKyAxOyBiIDwgVzsgYisrKSB7CiAgICAgICAgICAgIGNvbnN0IEIgPSBgX19kdW1teV8ke019XyR7Yn1gOwogICAgICAgICAgICB3LmFkZChCKSwgcihCKSwgZy5oYXMoYikgfHwgZy5zZXQoYiwgW10pLCBnLmdldChiKS5wdXNoKEIpLCBsLnNldChCLCBiKSwgcC5nZXQoeSkuYWRkKEIpLCB4LmdldChCKS5hZGQoeSksIHkgPSBCOwogICAgICAgICAgfQogICAgICAgICAgcC5nZXQoeSkuYWRkKEUpLCB4LmdldChFKS5hZGQoeSk7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICBjb25zdCB1ID0gRC5taW5pbWl6ZUNyb3NzaW5ncyhnLCBwLCA2KSwgSSA9IEFycmF5LmZyb20odS5rZXlzKCkpLnNvcnQoKFMsIFApID0+IFMgLSBQKSwgQSA9IEkubWFwKChTKSA9PiB1LmdldChTKSksIEwgPSBNYXRoLm1heCgwLCAodGhpcy5vcHRpb25zLmNoYW5uZWxTcGFjaW5nID8/IEopIC0gSiksIHYgPSAoUykgPT4gewogICAgICBpZiAody5oYXMoUykpIHJldHVybiBMOwogICAgICBjb25zdCBQID0gZShTKTsKICAgICAgcmV0dXJuIGYgPyBQLndpZHRoIDogUC5oZWlnaHQ7CiAgICB9LCBUID0gaXQuYXNzaWduQnJhbmRlc0tvcGYoewogICAgICBsYXllcnM6IEEsCiAgICAgIGFkakxpc3Q6IHAsCiAgICAgIGluQWRqTGlzdDogeCwKICAgICAgZHVtbXlJZHM6IHcsCiAgICAgIGdldEJyZWFkdGg6IHYsCiAgICAgIHNlY29uZGFyeUdhcDogSgogICAgfSk7CiAgICBsZXQgayA9IDEgLyAwOwogICAgZm9yIChjb25zdCBTIG9mIGEpIHsKICAgICAgY29uc3QgUCA9IFQuZ2V0KFMpOwogICAgICBQICE9PSB2b2lkIDAgJiYgKGsgPSBNYXRoLm1pbihrLCBQKSk7CiAgICB9CiAgICBjb25zdCBPID0gTnVtYmVyLmlzRmluaXRlKGspICYmIGsgIT09IDAgPyAtayA6IDAsIE4gPSBzID8gWy4uLkldLnJldmVyc2UoKSA6IEksIFkgPSBbXTsKICAgIGxldCBDID0gMDsKICAgIGZvciAoY29uc3QgUyBvZiBOKSB7CiAgICAgIGNvbnN0IFAgPSAodS5nZXQoUykgfHwgW10pLmZpbHRlcigoRSkgPT4gIXcuaGFzKEUpKTsKICAgICAgaWYgKFAubGVuZ3RoID09PSAwKSBjb250aW51ZTsKICAgICAgbGV0IFIgPSAwOwogICAgICBmb3IgKGNvbnN0IEUgb2YgUCkgewogICAgICAgIGNvbnN0IFcgPSBlKEUpLCB5ID0gZiA/IFcuaGVpZ2h0IDogVy53aWR0aCwgTSA9IChULmdldChFKSA/PyAwKSArIE87CiAgICAgICAgWS5wdXNoKHsKICAgICAgICAgIGlkOiBFLAogICAgICAgICAgbG9jYWxYOiBmID8gTSA6IEMsCiAgICAgICAgICBsb2NhbFk6IGYgPyBDIDogTSwKICAgICAgICAgIHdpZHRoOiBXLndpZHRoLAogICAgICAgICAgaGVpZ2h0OiBXLmhlaWdodAogICAgICAgIH0pLCBSID0gTWF0aC5tYXgoUiwgeSk7CiAgICAgIH0KICAgICAgQyArPSBSICsgZ3Q7CiAgICB9CiAgICBjb25zdCBIID0gTWF0aC5tYXgoLi4uWS5tYXAoKFMpID0+IFMubG9jYWxYICsgUy53aWR0aCksIDApLCBxID0gTWF0aC5tYXgoLi4uWS5tYXAoKFMpID0+IFMubG9jYWxZICsgUy5oZWlnaHQpLCAwKTsKICAgIHJldHVybiB7IHdpZHRoOiBILCBoZWlnaHQ6IHEsIGJveGVzOiBZIH07CiAgfQogIHJlc29sdmVUb0RpcmVjdENoaWxkKHQsIGEsIGkpIHsKICAgIHZhciBvLCBmOwogICAgbGV0IGUgPSB0OwogICAgZm9yICg7IGU7ICkgewogICAgICBpZiAoYS5oYXMoZSkpIHJldHVybiBlOwogICAgICBlID0gKChvID0gaS5ub2Rlc1tlXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IGkuY29udGFpbmVyc1tlXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpID8/IG51bGw7CiAgICB9CiAgICByZXR1cm4gbnVsbDsKICB9Cn0KY29uc3QgJCA9IDMyLCBydCA9IDI0OwpjbGFzcyB3dCB7CiAgY29uc3RydWN0b3IodCA9IDEuNTUpIHsKICAgIHRoaXMudGFyZ2V0QXNwZWN0ID0gdDsKICB9CiAgYXJyYW5nZSh0LCBhLCBpLCBlKSB7CiAgICBpZiAoYS5sZW5ndGggPT09IDApCiAgICAgIHJldHVybiB7IHdpZHRoOiAwLCBoZWlnaHQ6IDAsIGJveGVzOiBbXSB9OwogICAgY29uc3QgbyA9IGEubWFwKChzKSA9PiB7CiAgICAgIGNvbnN0IG4gPSBlKHMpOwogICAgICByZXR1cm4geyBpZDogcywgd2lkdGg6IG4ud2lkdGgsIGhlaWdodDogbi5oZWlnaHQgfTsKICAgIH0pLCBmID0gdGhpcy5maW5kQmVzdFRpZ2h0UGFja2luZyhvLCB0aGlzLnRhcmdldEFzcGVjdCk7CiAgICByZXR1cm4geyB3aWR0aDogZi53aWR0aCwgaGVpZ2h0OiBmLmhlaWdodCwgYm94ZXM6IGYuYm94ZXMgfTsKICB9CiAgZmluZEJlc3RUaWdodFBhY2tpbmcodCwgYSkgewogICAgaWYgKHQubGVuZ3RoID09PSAxKQogICAgICByZXR1cm4gewogICAgICAgIHdpZHRoOiB0WzBdLndpZHRoLAogICAgICAgIGhlaWdodDogdFswXS5oZWlnaHQsCiAgICAgICAgYm94ZXM6IFt7IGlkOiB0WzBdLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogMCwgd2lkdGg6IHRbMF0ud2lkdGgsIGhlaWdodDogdFswXS5oZWlnaHQgfV0sCiAgICAgICAgc2NvcmU6IDAKICAgICAgfTsKICAgIGNvbnN0IGkgPSB0LnJlZHVjZSgoZCwgZykgPT4gZCArIGcud2lkdGggKiBnLmhlaWdodCwgMCksIGUgPSBNYXRoLm1heCguLi50Lm1hcCgoZCkgPT4gZC53aWR0aCkpLCBvID0gWy4uLnRdLnNvcnQoKGQsIGcpID0+IGcud2lkdGggLSBkLndpZHRoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHMgPSB0LnJlZHVjZSgoZCwgZykgPT4gZCArIGcud2lkdGgsIDApICsgKHQubGVuZ3RoIC0gMSkgKiAkOwogICAgZi5hZGQocyksIGYuYWRkKGUpOwogICAgY29uc3QgbiA9IE1hdGgubWF4KGUsIE1hdGguc3FydChpICogYSkpOwogICAgZi5hZGQobiksIGYuYWRkKG4gKiAwLjg1KSwgZi5hZGQobiAqIDEuMTUpOwogICAgY29uc3QgYyA9IE1hdGgubWluKHQubGVuZ3RoLCA2KTsKICAgIGZvciAobGV0IGQgPSAyOyBkIDw9IGM7IGQrKykgewogICAgICBsZXQgZyA9IDA7CiAgICAgIGZvciAobGV0IGwgPSAwOyBsIDwgZCAmJiBsIDwgby5sZW5ndGg7IGwrKykKICAgICAgICBnICs9IG9bbF0ud2lkdGg7CiAgICAgIGcgKz0gKGQgLSAxKSAqICQsIGcgPj0gZSAmJiBmLmFkZChnKTsKICAgIH0KICAgIGxldCBtID0gbnVsbDsKICAgIGZvciAoY29uc3QgZCBvZiBmKSB7CiAgICAgIGNvbnN0IGcgPSB0aGlzLnNpbXVsYXRlU2t5bGluZVBhY2tpbmcodCwgZCksIGwgPSBnLndpZHRoICogZy5oZWlnaHQsIHcgPSBNYXRoLm1heCgwLCBsIC0gaSksIHAgPSBnLndpZHRoIC8gTWF0aC5tYXgoMSwgZy5oZWlnaHQpLCB4ID0gTWF0aC5hYnMoTWF0aC5sb2cocCAvIGEpKSwgciA9IHcgLyBpICogMiArIHggKiAwLjI1OwogICAgICBnLnNjb3JlID0gciwgKCFtIHx8IHIgPCBtLnNjb3JlKSAmJiAobSA9IGcpOwogICAgfQogICAgcmV0dXJuIG07CiAgfQogIHNpbXVsYXRlU2t5bGluZVBhY2tpbmcodCwgYSkgewogICAgY29uc3QgaSA9IFsuLi50XS5zb3J0KChuLCBjKSA9PiBjLmhlaWdodCAtIG4uaGVpZ2h0KSwgZSA9IFt7IHg6IDAsIHdpZHRoOiBhLCB5OiAwIH1dLCBvID0gW107CiAgICBmb3IgKGNvbnN0IG4gb2YgaSkgewogICAgICBsZXQgYyA9IDEgLyAwLCBtID0gLTE7CiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgZS5sZW5ndGg7IHIrKykgewogICAgICAgIGlmIChlW3JdLnggKyBuLndpZHRoID4gYSkgY29udGludWU7CiAgICAgICAgbGV0IHUgPSAwLCBJID0gMDsKICAgICAgICBmb3IgKGxldCBBID0gcjsgQSA8IGUubGVuZ3RoICYmIEkgPCBuLndpZHRoOyBBKyspCiAgICAgICAgICB1ID0gTWF0aC5tYXgodSwgZVtBXS55KSwgSSArPSBlW0FdLndpZHRoOwogICAgICAgIHUgPCBjICYmIChjID0gdSwgbSA9IHIpOwogICAgICB9CiAgICAgIGlmIChtID09PSAtMSkgewogICAgICAgIGNvbnN0IHIgPSBNYXRoLm1heCguLi5lLm1hcCgodSkgPT4gdS55KSksIGggPSByID09PSAwID8gMCA6IHIgKyBydDsKICAgICAgICBvLnB1c2goeyBpZDogbi5pZCwgbG9jYWxYOiAwLCBsb2NhbFk6IGgsIHdpZHRoOiBuLndpZHRoLCBoZWlnaHQ6IG4uaGVpZ2h0IH0pLCBlLmxlbmd0aCA9IDAsIGUucHVzaCh7IHg6IDAsIHdpZHRoOiBuLndpZHRoICsgJCwgeTogaCArIG4uaGVpZ2h0IH0pLCBhID4gbi53aWR0aCArICQgJiYgZS5wdXNoKHsKICAgICAgICAgIHg6IG4ud2lkdGggKyAkLAogICAgICAgICAgd2lkdGg6IGEgLSAobi53aWR0aCArICQpLAogICAgICAgICAgeTogMAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGQgPSBlW21dLngsIGcgPSBjID09PSAwID8gMCA6IGMgKyBydDsKICAgICAgby5wdXNoKHsgaWQ6IG4uaWQsIGxvY2FsWDogZCwgbG9jYWxZOiBnLCB3aWR0aDogbi53aWR0aCwgaGVpZ2h0OiBuLmhlaWdodCB9KTsKICAgICAgY29uc3QgbCA9IG4ud2lkdGggKyAkLCB3ID0gZyArIG4uaGVpZ2h0LCBwID0geyB4OiBkLCB3aWR0aDogbCwgeTogdyB9LCB4ID0gW107CiAgICAgIGZvciAoY29uc3QgciBvZiBlKQogICAgICAgIHIueCArIHIud2lkdGggPD0gZCB8fCByLnggPj0gZCArIGwgPyB4LnB1c2gocikgOiAoci54IDwgZCAmJiB4LnB1c2goeyB4OiByLngsIHdpZHRoOiBkIC0gci54LCB5OiByLnkgfSksIHIueCArIHIud2lkdGggPiBkICsgbCAmJiB4LnB1c2goewogICAgICAgICAgeDogZCArIGwsCiAgICAgICAgICB3aWR0aDogci54ICsgci53aWR0aCAtIChkICsgbCksCiAgICAgICAgICB5OiByLnkKICAgICAgICB9KSk7CiAgICAgIHgucHVzaChwKSwgeC5zb3J0KChyLCBoKSA9PiByLnggLSBoLngpLCBlLmxlbmd0aCA9IDAsIGUucHVzaCguLi54KTsKICAgIH0KICAgIGNvbnN0IGYgPSBNYXRoLm1heCguLi5vLm1hcCgobikgPT4gbi5sb2NhbFggKyBuLndpZHRoKSwgMCksIHMgPSBNYXRoLm1heCguLi5vLm1hcCgobikgPT4gbi5sb2NhbFkgKyBuLmhlaWdodCksIDApOwogICAgcmV0dXJuIHsgd2lkdGg6IGYsIGhlaWdodDogcywgYm94ZXM6IG8sIHNjb3JlOiAwIH07CiAgfQp9CmZ1bmN0aW9uIGF0KEcsIHQsIGEpIHsKICB2YXIgbywgZjsKICBsZXQgaSA9IEcsIGUgPSBudWxsOwogIGZvciAoOyBpOyApCiAgICBhLmhhcyhpKSAmJiAoZSA9IGkpLCBpID0gKChvID0gdC5ub2Rlc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IHQuY29udGFpbmVyc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpID8/IHZvaWQgMDsKICByZXR1cm4gZSA/PyBHOwp9CmNsYXNzIHB0IHsKICBhc3luYyBleGVjdXRlKHQsIGEsIGkpIHsKICAgIGNvbnN0IGUgPSBPYmplY3QudmFsdWVzKHQuY29udGFpbmVycyksIG8gPSBuZXcgU2V0KAogICAgICBlLmZpbHRlcigoZCkgPT4gISFkLmNvbGxhcHNlZCkubWFwKChkKSA9PiBkLmlkKQogICAgKSwgZiA9IHt9OwogICAgZm9yIChjb25zdCBbZCwgZ10gb2YgT2JqZWN0LmVudHJpZXModC5lZGdlcykpIHsKICAgICAgY29uc3QgbCA9IGF0KGcuc291cmNlSWQsIHQsIG8pLCB3ID0gYXQoZy50YXJnZXRJZCwgdCwgbyk7CiAgICAgIGwgIT09IHcgJiYgKGZbZF0gPSB7CiAgICAgICAgLi4uZywKICAgICAgICBzb3VyY2VJZDogbCwKICAgICAgICB0YXJnZXRJZDogdwogICAgICB9KTsKICAgIH0KICAgIGNvbnN0IHMgPSB7CiAgICAgIC4uLnQsCiAgICAgIGVkZ2VzOiBmCiAgICB9LCBuID0gT2JqZWN0LmtleXModC5jb250YWluZXJzKS5sZW5ndGgsIG0gPSAoaSAhPSBudWxsICYmIGkubW9kZSAmJiBpLm1vZGUgIT09ICJhdXRvIiA/IGkubW9kZSA6IG4gPiAwID8gImNvbmN1cnJlbnQiIDogImZsb3ciKSA9PT0gImNvbmN1cnJlbnQiID8gbmV3IHd0KChpID09IG51bGwgPyB2b2lkIDAgOiBpLmFzcGVjdFJhdGlvKSA/PyAxLjU1KSA6IG5ldyB1dChpKTsKICAgIHJldHVybiBRLmV4ZWN1dGUocywgbSwgYSk7CiAgfQp9CmNvbnN0IG10ID0gbmV3IHB0KCk7CnNlbGYub25tZXNzYWdlID0gYXN5bmMgKEcpID0+IHsKICBjb25zdCB7IGlkOiB0LCBncmFwaDogYSwgbWVhc3VyZW1lbnRzOiBpLCBvcHRpb25zOiBlIH0gPSBHLmRhdGE7CiAgdHJ5IHsKICAgIGNvbnN0IG8gPSBuZXcgTWFwKGkpLCBmID0gYXdhaXQgbXQuZXhlY3V0ZShhLCBvLCBlKTsKICAgIHNlbGYucG9zdE1lc3NhZ2UoeyBpZDogdCwgc3VjY2VzczogITAsIGxheW91dDogZiB9KTsKICB9IGNhdGNoIChvKSB7CiAgICBzZWxmLnBvc3RNZXNzYWdlKHsgaWQ6IHQsIHN1Y2Nlc3M6ICExLCBlcnJvcjogby5tZXNzYWdlIH0pOwogIH0KfTsK", ze = (l) => Uint8Array.from(atob(l), (t) => t.charCodeAt(0)), fe = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", ze(he)], { type: "text/javascript;charset=utf-8" });
function je(l) {
  let t;
  try {
    if (t = fe && (self.URL || self.webkitURL).createObjectURL(fe), !t) throw "";
    const o = new Worker(t, {
      type: "module",
      name: l == null ? void 0 : l.name
    });
    return o.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(t);
    }), o;
  } catch {
    return new Worker(
      "data:text/javascript;base64," + he,
      {
        type: "module",
        name: l == null ? void 0 : l.name
      }
    );
  }
}
class Je {
  constructor() {
    Dt(this, "worker", null);
    Dt(this, "pendingRequests", /* @__PURE__ */ new Map());
    Dt(this, "fallbackEngine", new Oe());
    if (typeof Worker < "u")
      try {
        this.worker = new je(), this.worker.onmessage = (t) => {
          const { id: o, success: A, layout: I, error: c } = t.data, r = this.pendingRequests.get(o);
          r && (this.pendingRequests.delete(o), A ? r.resolve(I) : r.reject(new Error(c)));
        }, this.worker.onerror = (t) => {
          console.warn("[SysFlow Worker] Error in worker, falling back to sync engine:", t);
        };
      } catch (t) {
        console.warn("[SysFlow Worker] Failed to instantiate worker. Falling back to sync engine:", t), this.worker = null;
      }
  }
  execute(t, o, A) {
    return this.worker ? new Promise((I, c) => {
      const r = `req_${Date.now()}_${Math.random()}`;
      this.pendingRequests.set(r, { resolve: I, reject: c });
      const e = Array.from(o.entries());
      this.worker.postMessage({
        id: r,
        graph: t,
        measurements: e,
        options: A
      });
    }) : this.fallbackEngine.execute(t, o, A);
  }
  dispose() {
    this.worker && (this.worker.terminate(), this.worker = null), this.pendingRequests.clear();
  }
}
class Ue {
  canDrag() {
    return !0;
  }
  onDragMove(t) {
    return t.cursorWorld;
  }
  onDragEnd(t) {
    const { draggedEntity: o, hoveredEntity: A, graph: I } = t;
    return A && A.id === o.id ? null : A && I.containers[A.id] ? o.parentId === A.id ? null : {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: o.id,
        newParentId: A.id
      }
    } : !A && o.parentId !== null && o.parentId !== void 0 ? {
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
    Dt(this, "dragOffThreshold", 60);
  }
  canDrag() {
    return !0;
  }
  onDragMove(t) {
    return t.cursorWorld;
  }
  onDragEnd(t) {
    const { draggedEntity: o, hoveredEdge: A, hoveredEntity: I, cursorWorld: c, startWorldPos: r, graph: e } = t, i = Math.hypot(
      c.x - r.x,
      c.y - r.y
    );
    if (I && e.containers[I.id])
      return I.id !== o.id && o.parentId !== I.id ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: o.id,
          newParentId: I.id
        }
      } : null;
    if (!I && !A) {
      const y = Object.values(e.edges).filter(
        (m) => m.targetId === o.id
      ), u = Object.values(e.edges).filter(
        (m) => m.sourceId === o.id
      );
      return y.length === 1 && u.length === 1 && y[0].sourceId !== u[0].targetId && i >= this.dragOffThreshold ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: o.id,
          incomingEdgeId: y[0].id,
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
    const a = (y) => {
      const u = e.nodes[y.id] || y;
      if (!u.ports || u.ports.length === 0) return "";
      const m = Object.values(e.edges).find((L) => L.targetId === y.id);
      if (m) {
        const L = u.ports.find((C) => C.id === m.targetPortId);
        if (L) return L.id;
      }
      const h = new Set(
        Object.values(e.edges).filter((L) => L.sourceId === y.id).map((L) => L.sourcePortId)
      ), p = u.ports.find((L) => !h.has(L.id));
      return p ? p.id : u.ports[0].id;
    };
    if (A)
      return A.sourceId === o.id || A.targetId === o.id ? null : {
        type: "EDGE_REWIRE",
        payload: {
          edgeId: A.id,
          newSourceId: A.sourceId,
          newTargetId: o.id,
          newTargetPortId: a(o)
        }
      };
    if (I && I.id !== o.id && e.nodes[I.id]) {
      const y = Object.values(e.edges).find(
        (u) => u.targetId === I.id && u.sourceId !== o.id
      );
      if (y)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: y.id,
            newSourceId: y.sourceId,
            newTargetId: o.id,
            newTargetPortId: a(o)
          }
        };
    }
    return null;
  }
}
function $e(l, t = { min: 0.15, max: 3 }) {
  const [o, A] = At({
    x: 80,
    y: 80,
    zoom: 1
  }), I = ct(o), c = ct(!1), r = ct({ x: 0, y: 0 }), e = j(
    (n) => {
      const g = typeof n == "function" ? n(I.current) : n;
      I.current = g, A(g);
    },
    []
  ), i = j(
    (n, g) => {
      n === 0 && g === 0 || e((d) => ({
        ...d,
        x: d.x + n,
        y: d.y + g
      }));
    },
    [e]
  ), a = j(
    (n, g) => {
      if (!l.current) return { x: n, y: g };
      const d = l.current.getBoundingClientRect(), B = I.current;
      return {
        x: (n - d.left - B.x) / B.zoom,
        y: (g - d.top - B.y) / B.zoom
      };
    },
    [l]
  ), y = j(
    (n) => {
      if (!l.current) return;
      const g = [
        ...Object.values(n.nodes),
        ...Object.values(n.containers)
      ];
      if (g.length === 0) {
        e({ x: 80, y: 80, zoom: 1 });
        return;
      }
      let d = 1 / 0, B = 1 / 0, K = -1 / 0, w = -1 / 0;
      for (const G of g)
        d = Math.min(d, G.x), B = Math.min(B, G.y), K = Math.max(K, G.x + G.width), w = Math.max(w, G.y + G.height);
      const X = l.current.getBoundingClientRect(), S = 80, Z = Math.max(K - d, 100), b = Math.max(w - B, 100), H = (X.width - S * 2) / Z, N = (X.height - S * 2) / b, P = Math.min(
        Math.max(Math.min(H, N), t.min),
        Math.min(t.max, 1.25)
      ), T = (X.width - Z * P) / 2 - d * P, D = (X.height - b * P) / 2 - B * P;
      e({
        x: T,
        y: D,
        zoom: P
      });
    },
    [l, t, e]
  ), u = j(
    (n) => {
      if (n.preventDefault(), !!l.current)
        if (n.ctrlKey || n.metaKey) {
          const g = l.current.getBoundingClientRect(), d = n.clientX - g.left, B = n.clientY - g.top, K = I.current, w = n.deltaY < 0 ? 1.08 : 0.92, X = Math.min(
            Math.max(K.zoom * w, t.min),
            t.max
          ), S = d - (d - K.x) * (X / K.zoom), Z = B - (B - K.y) * (X / K.zoom);
          e({ x: S, y: Z, zoom: X });
        } else
          e((g) => ({
            ...g,
            x: g.x - n.deltaX,
            y: g.y - n.deltaY
          }));
    },
    [t, l, e]
  ), m = j((n, g) => {
    c.current = !0;
    const d = I.current;
    r.current = { x: n - d.x, y: g - d.y };
  }, []), h = j(
    (n, g) => {
      c.current && e((d) => ({
        ...d,
        x: n - r.current.x,
        y: g - r.current.y
      }));
    },
    [e]
  ), p = j(() => {
    c.current = !1;
  }, []), L = j(() => {
    e({ x: 80, y: 80, zoom: 1 });
  }, [e]), C = j(() => {
    e((n) => ({
      ...n,
      zoom: Math.min(n.zoom * 1.2, t.max)
    }));
  }, [t, e]), s = j(() => {
    e((n) => ({
      ...n,
      zoom: Math.max(n.zoom / 1.2, t.min)
    }));
  }, [t, e]);
  return {
    transform: o,
    setTransform: e,
    panBy: i,
    screenToWorld: a,
    onWheel: u,
    startPan: m,
    updatePan: h,
    endPan: p,
    resetTransform: L,
    zoomIn: C,
    zoomOut: s,
    zoomToFit: y,
    isPanning: c
  };
}
function _e(l) {
  const [t, o] = At(
    /* @__PURE__ */ new Map()
  );
  ct(/* @__PURE__ */ new Map());
  const A = ct(/* @__PURE__ */ new Map()), I = j((c, r) => {
    r ? A.current.set(c, r) : A.current.delete(c);
  }, []);
  return pt(() => {
    const c = new ResizeObserver((r) => {
      let e = !1;
      const i = new Map(t);
      for (const a of r) {
        const y = a.target.getAttribute("data-sysflow-measure-id");
        if (!y) continue;
        const u = Math.ceil(a.contentRect.width), m = Math.ceil(a.contentRect.height), h = i.get(y);
        (!h || h.width !== u || h.height !== m) && (i.set(y, { width: u, height: m }), e = !0);
      }
      e && o(i);
    });
    return A.current.forEach((r) => c.observe(r)), () => {
      c.disconnect();
    };
  }, [l]), { measurements: t, registerMeasureElement: I };
}
function qe(l, t, o, A, I) {
  const [c, r] = At(null), e = ct(c);
  e.current = c;
  const [i, a] = At(null), y = ct(null), u = ct(null), m = j(
    (n, g) => {
      let d = null, B = 1 / 0;
      for (const [K, w] of Object.entries(t.containers))
        if (K !== g && n.x >= w.x && n.x <= w.x + w.width && n.y >= w.y && n.y <= w.y + w.height) {
          const X = w.width * w.height;
          X < B && (B = X, d = l.containers[K] || null);
        }
      if (d) return d;
      for (const [K, w] of Object.entries(t.nodes))
        if (K !== g && n.x >= w.x && n.x <= w.x + w.width && n.y >= w.y && n.y <= w.y + w.height)
          return l.nodes[K] || null;
      return null;
    },
    [t, l]
  ), h = j(
    (n, g) => {
      let d = null, B = 45;
      for (const K of Object.values(l.edges)) {
        if (K.sourceId === g || K.targetId === g) continue;
        const w = t.nodes[K.sourceId] || t.containers[K.sourceId], X = t.nodes[K.targetId] || t.containers[K.targetId];
        if (!w || !X) continue;
        const S = w.x + w.width, Z = w.y + w.height / 2, b = X.x, H = X.y + X.height / 2;
        for (let N = 0; N <= 10; N++) {
          const P = N / 10, T = (1 - P) * S + P * b, D = (1 - P) * Z + P * H, G = Math.hypot(n.x - T, n.y - D);
          G < B && (B = G, d = K);
        }
      }
      return d;
    },
    [t, l]
  ), p = j(
    (n, g) => {
      if (g.stopPropagation(), o.canDrag && !o.canDrag(n, l))
        return;
      const d = A(g.clientX, g.clientY);
      r({
        draggedEntity: n,
        ghostPosition: d,
        startPosition: d
      });
    },
    [l, o, A]
  ), L = j(
    (n, g) => {
      const d = e.current;
      if (!d) return;
      const B = A(n, g), K = m(
        B,
        d.draggedEntity.id
      ), w = h(
        B,
        d.draggedEntity.id
      );
      y.current = K, u.current = w, K && l.containers[K.id] ? a(K.id) : a(null);
      const X = o.onDragMove ? o.onDragMove({
        draggedEntity: d.draggedEntity,
        cursorWorld: B,
        startWorldPos: d.startPosition,
        hoveredEntity: K,
        hoveredEdge: w,
        graph: l,
        layout: t
      }) : B;
      X && r((S) => S ? { ...S, ghostPosition: X } : null);
    },
    [A, o, l, t, m, h]
  ), C = j(
    (n) => {
      L(n.clientX, n.clientY);
    },
    [L]
  ), s = j(
    (n) => {
      if (!c) return;
      const g = A(n.clientX, n.clientY), d = m(g, c.draggedEntity.id), B = h(g, c.draggedEntity.id), K = o.onDragEnd({
        draggedEntity: c.draggedEntity,
        cursorWorld: g,
        startWorldPos: c.startPosition,
        hoveredEntity: d,
        hoveredEdge: B,
        graph: l,
        layout: t
      });
      K && I(K), r(null), a(null), y.current = null, u.current = null;
    },
    [c, A, o, l, t, m, h, I]
  );
  return {
    dragState: c,
    hoveredContainerId: i,
    handlePointerDown: p,
    handlePointerMove: C,
    handlePointerUp: s,
    updateDragAtScreenPos: L
  };
}
function tg(l, t) {
  const o = [], A = [], I = [], c = [], r = [], e = [], i = [], a = [];
  for (const [y, u] of Object.entries(t.nodes))
    l.nodes[y] ? l.nodes[y] !== u && A.push(u) : o.push(u);
  for (const y of Object.keys(l.nodes))
    t.nodes[y] || I.push(y);
  for (const [y, u] of Object.entries(t.containers))
    l.containers[y] ? l.containers[y] !== u && r.push(u) : c.push(u);
  for (const y of Object.keys(l.containers))
    t.containers[y] || e.push(y);
  for (const [y, u] of Object.entries(t.edges))
    l.edges[y] || i.push(u);
  for (const [y, u] of Object.entries(l.edges))
    t.edges[y] || a.push(u);
  return {
    createdNodes: o,
    updatedNodes: A,
    deletedNodes: I,
    createdContainers: c,
    updatedContainers: r,
    deletedContainers: e,
    createdEdges: i,
    deletedEdges: a
  };
}
function eg(l) {
  return l.createdNodes.length > 0 || l.updatedNodes.length > 0 || l.deletedNodes.length > 0 || l.deletedContainers && l.deletedContainers.length > 0 || l.createdEdges.length > 0 || l.deletedEdges.length > 0;
}
function ug(l, t) {
  const [o, A] = At({
    history: [l],
    index: 0
  }), [I, c] = At(null), r = ct(t);
  r.current = t;
  const e = o.history[o.index] ?? o.history[0] ?? l, i = j((g) => {
    var B;
    const d = Ce(g);
    if ((B = r.current) != null && B.onMutate) {
      const K = tg(e, d);
      eg(K) && r.current.onMutate(K);
    }
    A((K) => {
      const w = K.history.slice(0, K.index + 1);
      return {
        history: [...w, d],
        index: w.length
      };
    });
  }, [e]), a = j((g) => {
    const d = Ce(g);
    A({
      history: [d],
      index: 0
    });
  }, []), y = j(() => {
    A((g) => ({
      ...g,
      index: Math.max(0, g.index - 1)
    }));
  }, []), u = j(() => {
    A((g) => ({
      ...g,
      index: Math.min(g.history.length - 1, g.index + 1)
    }));
  }, []), m = j(
    (g) => {
      var X;
      if (!g || g.length === 0) return;
      let d = g;
      if ((X = r.current) != null && X.canDelete) {
        const S = r.current.canDelete(g);
        if (typeof S == "boolean") {
          if (!S) return;
        } else Array.isArray(S) && (d = S);
      }
      if (d.length === 0) return;
      const B = { ...e.nodes }, K = { ...e.containers }, w = { ...e.edges };
      for (const S of d)
        delete B[S], delete K[S], delete w[S];
      i({
        ...e,
        nodes: B,
        containers: K,
        edges: w
      });
    },
    [e, i]
  ), h = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (g) => {
    const d = Math.random() * 16 | 0;
    return (g === "x" ? d : d & 3 | 8).toString(16);
  }), p = j(
    (g) => {
      var K, w, X;
      const d = e, B = r.current;
      if (g.type === "ENTITY_REPARENT") {
        const { entityId: S, newParentId: Z } = g.payload, b = {
          ...d,
          nodes: { ...d.nodes },
          containers: { ...d.containers }
        };
        b.nodes[S] ? b.nodes[S] = { ...b.nodes[S], parentId: Z } : b.containers[S] && (b.containers[S] = { ...b.containers[S], parentId: Z }), i(b);
      } else if (g.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: S, direction: Z, suggestedNewNodeId: b, suggestedNewEdge1Id: H, suggestedNewEdge2Id: N } = g.payload, P = d.edges[S.id];
        if (!P) return;
        const T = d.nodes[P.sourceId];
        if (B != null && B.canConnect && (!B.canConnect(P.sourceId, b) || !B.canConnect(b, P.targetId)))
          return;
        const D = Z === "BT", G = Z === "TB", F = `p_in_${Date.now()}`, V = `p_out_${Date.now() + 1}`;
        let W = "left", x = "right";
        D ? (W = "bottom", x = "top") : G ? (W = "top", x = "bottom") : Z === "RL" && (W = "right", x = "left");
        const v = (K = B == null ? void 0 : B.createNodeEntity) == null ? void 0 : K.call(B, {
          edge: P,
          direction: Z,
          suggestedType: (T == null ? void 0 : T.type) || "FlowTask"
        }), Q = {
          id: (v == null ? void 0 : v.id) || b,
          label: (v == null ? void 0 : v.label) || `Node ${Object.keys(d.nodes).length + 1}`,
          type: (v == null ? void 0 : v.type) || (T == null ? void 0 : T.type) || "FlowTask",
          parentId: (v == null ? void 0 : v.parentId) ?? (T == null ? void 0 : T.parentId) ?? null,
          ports: (v == null ? void 0 : v.ports) || [
            { id: F, label: "in", side: W },
            { id: V, label: "out", side: x }
          ],
          data: (v == null ? void 0 : v.data) || {},
          ...v
        }, J = Q.ports.find((_) => _.label.toLowerCase().includes("in")) || Q.ports.find((_) => _.side === (D ? "bottom" : "top")) || Q.ports[0], nt = Q.ports.find((_) => _.label.toLowerCase().includes("out")) || Q.ports.find((_) => _.side === (D ? "top" : "bottom")) || Q.ports[Q.ports.length - 1], it = J ? J.id : F, U = nt ? nt.id : V, dt = {
          id: H,
          sourceId: P.sourceId,
          sourcePortId: P.sourcePortId,
          targetId: Q.id,
          targetPortId: it
        }, Bt = {
          id: N,
          sourceId: Q.id,
          sourcePortId: U,
          targetId: P.targetId,
          targetPortId: P.targetPortId
        }, $ = { ...d.edges };
        delete $[P.id], $[H] = dt, $[N] = Bt, i({
          ...d,
          nodes: { ...d.nodes, [Q.id]: Q },
          edges: $
        });
      } else if (g.type === "NODE_EXTRACT") {
        const { incomingEdgeId: S, outgoingEdgeId: Z } = g.payload, b = d.edges[S], H = d.edges[Z];
        if (!b || !H || B != null && B.canConnect && !B.canConnect(b.sourceId, H.targetId))
          return;
        const N = { ...d.edges };
        delete N[S], delete N[Z];
        const P = h();
        N[P] = {
          id: P,
          sourceId: b.sourceId,
          sourcePortId: b.sourcePortId,
          targetId: H.targetId,
          targetPortId: H.targetPortId
        }, i({
          ...d,
          edges: N
        });
      } else if (g.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: S,
          position: Z,
          portId: b,
          direction: H,
          suggestedNewNodeId: N,
          suggestedNewEdgeId: P
        } = g.payload, T = H === "BT", D = H === "TB", G = H === "RL", F = T ? "bottom" : D ? "top" : G ? "right" : "left", V = T ? "top" : D ? "bottom" : G ? "left" : "right", W = `p_in_${Date.now()}`, x = `p_out_${Date.now() + 1}`, v = b ? S.ports.find((z) => z.id === b) : void 0, Q = ((w = v == null ? void 0 : v.label) == null ? void 0 : w.toLowerCase()) || "", J = Q === "in" || Q.startsWith("in_") || Q.endsWith("_in"), nt = Q === "out" || Q.startsWith("out_") || Q.endsWith("_out"), U = J ? !0 : nt ? !1 : T && Z === "bottom" || D && Z === "top" || !T && !D && !G && Z === "left" || G && Z === "right", dt = U ? N : S.id, Bt = U ? S.id : N;
        if (B != null && B.canConnect && !B.canConnect(dt, Bt))
          return;
        const $ = (X = B == null ? void 0 : B.createNodeEntity) == null ? void 0 : X.call(B, {
          sourceNode: S,
          position: Z,
          direction: H,
          suggestedType: S.type
        }), _ = {
          id: ($ == null ? void 0 : $.id) || N,
          label: ($ == null ? void 0 : $.label) || `Node ${Object.keys(d.nodes).length + 1}`,
          type: ($ == null ? void 0 : $.type) || S.type,
          ports: ($ == null ? void 0 : $.ports) || [
            { id: W, label: "in", side: F },
            { id: x, label: "out", side: V }
          ],
          data: ($ == null ? void 0 : $.data) || {},
          parentId: ($ == null ? void 0 : $.parentId) ?? (S == null ? void 0 : S.parentId) ?? null,
          ...$
        }, ht = _.ports.find((z) => z.label.toLowerCase().includes("in")) || _.ports.find((z) => z.side === F) || _.ports[0], Ct = _.ports.find((z) => z.label.toLowerCase().includes("out")) || _.ports.find((z) => z.side === V) || _.ports[_.ports.length - 1], Qt = ht ? ht.id : W, Mt = Ct ? Ct.id : x, Zt = v || S.ports.find((z) => z.label.toLowerCase() === "in") || S.ports[0], q = v || S.ports.find((z) => z.label.toLowerCase() === "out") || S.ports[S.ports.length - 1], St = U ? {
          id: P,
          sourceId: _.id,
          sourcePortId: Mt,
          targetId: S.id,
          targetPortId: (Zt == null ? void 0 : Zt.id) || "in"
        } : {
          id: P,
          sourceId: S.id,
          sourcePortId: (q == null ? void 0 : q.id) || "out",
          targetId: _.id,
          targetPortId: Qt
        };
        i({
          ...d,
          nodes: { ...d.nodes, [_.id]: _ },
          edges: { ...d.edges, [P]: St }
        });
      } else if (g.type === "CONTAINER_TOGGLE_COLLAPSE") {
        const { containerId: S, collapsed: Z } = g.payload;
        d.containers[S] && i({
          ...d,
          containers: {
            ...d.containers,
            [S]: { ...d.containers[S], collapsed: Z }
          }
        });
      } else if (g.type === "NODE_UPDATE") {
        const { id: S, updates: Z } = g.payload;
        d.nodes[S] && i({
          ...d,
          nodes: {
            ...d.nodes,
            [S]: { ...d.nodes[S], ...Z }
          }
        });
      } else if (g.type === "EDGE_CREATE") {
        const S = g.payload.edge, Z = S.sourceId, b = S.targetId, H = S.sourcePortId, N = S.targetPortId;
        if (B != null && B.canConnect && !B.canConnect(Z, b, H, N))
          return;
        const P = g.payload.id || S.id || h();
        i({
          ...d,
          edges: {
            ...d.edges,
            [P]: { id: P, ...S }
          }
        });
      } else if (g.type === "EDGE_DELETE") {
        const S = g.payload.edgeId || g.payload.id, Z = { ...d.edges };
        delete Z[S], i({ ...d, edges: Z });
      } else if (g.type === "EDGE_REWIRE") {
        const { edgeId: S, newTargetId: Z, newTargetPortId: b } = g.payload;
        if (!Z || !d.edges[S]) return;
        const H = Z, N = d.edges[S], P = N.sourceId, T = N.targetId;
        if (H === P || H === T) return;
        const D = Object.values(d.edges).find((U) => U.targetId === H), G = Object.values(d.edges).find((U) => U.sourceId === H), F = D && G && D.sourceId !== G.targetId;
        if (B != null && B.canConnect && (F && !B.canConnect(D.sourceId, G.targetId) || !B.canConnect(P, H) || !B.canConnect(H, T)))
          return;
        const V = { ...d.edges };
        if (F) {
          delete V[D.id], delete V[G.id];
          const U = h();
          V[U] = {
            id: U,
            sourceId: D.sourceId,
            sourcePortId: D.sourcePortId,
            targetId: G.targetId,
            targetPortId: G.targetPortId
          };
        } else
          D && delete V[D.id], G && delete V[G.id];
        const W = d.nodes[H], x = b && (W == null ? void 0 : W.ports.find((U) => U.id === b)) || (W == null ? void 0 : W.ports.find((U) => {
          var dt;
          return (dt = U.label) == null ? void 0 : dt.toLowerCase().includes("in");
        })) || (W == null ? void 0 : W.ports.find((U) => U.side === "bottom")) || (W == null ? void 0 : W.ports[0]), v = (W == null ? void 0 : W.ports.find((U) => {
          var dt;
          return U.id !== (x == null ? void 0 : x.id) && ((dt = U.label) == null ? void 0 : dt.toLowerCase().includes("out"));
        })) || (W == null ? void 0 : W.ports.find((U) => U.id !== (x == null ? void 0 : x.id) && U.side === "top")) || (W == null ? void 0 : W.ports.find((U) => U.id !== (x == null ? void 0 : x.id))) || x, Q = (x == null ? void 0 : x.id) || "p_in", J = (v == null ? void 0 : v.id) || "p_out";
        delete V[S];
        const nt = h();
        V[nt] = {
          id: nt,
          sourceId: P,
          sourcePortId: N.sourcePortId,
          targetId: H,
          targetPortId: Q
        };
        const it = h();
        V[it] = {
          id: it,
          sourceId: H,
          sourcePortId: J,
          targetId: T,
          targetPortId: N.targetPortId
        }, i({ ...d, edges: V });
      } else {
        const S = g;
        if (S.type === "NODE_DELETE" || S.type === "DELETE_SELECTION" || S.type === "SELECTION_DELETE") {
          const Z = S.payload || {}, b = [];
          Z.nodeId && b.push(Z.nodeId), Z.id && b.push(Z.id), Array.isArray(Z.selectedIds) && b.push(...Z.selectedIds), Array.isArray(Z.ids) && b.push(...Z.ids), m(b);
        }
      }
    },
    [e, i, m]
  );
  function L(g, d) {
    const B = /* @__PURE__ */ new Set(), K = /* @__PURE__ */ new Set(), w = [];
    for (const b of d)
      g.containers[b] && !B.has(b) ? (B.add(b), w.push(b)) : g.nodes[b] && K.add(b);
    for (; w.length > 0; ) {
      const b = w.shift();
      for (const H of Object.values(g.containers))
        H.parentId === b && !B.has(H.id) && (B.add(H.id), w.push(H.id));
      for (const H of Object.values(g.nodes))
        H.parentId === b && K.add(H.id);
    }
    const X = Array.from(B).map(
      (b) => JSON.parse(JSON.stringify(g.containers[b]))
    ), S = Array.from(K).map(
      (b) => JSON.parse(JSON.stringify(g.nodes[b]))
    ), Z = Object.values(g.edges).filter((b) => K.has(b.sourceId) && K.has(b.targetId)).map((b) => JSON.parse(JSON.stringify(b)));
    return { nodes: S, containers: X, edges: Z, nodeIds: K, containerIds: B };
  }
  const C = j(
    (g) => {
      const d = Array.isArray(g) ? g : [g], { nodes: B, containers: K, edges: w } = L(e, d);
      B.length === 0 && K.length === 0 || c({
        nodes: B,
        containers: K,
        edges: w,
        isCut: !1
      });
    },
    [e]
  ), s = j(
    (g) => {
      var P;
      const d = Array.isArray(g) ? g : [g], { nodes: B, containers: K, edges: w, nodeIds: X, containerIds: S } = L(e, d);
      if (B.length === 0 && K.length === 0) return;
      const Z = [...X, ...S];
      if ((P = r.current) != null && P.canDelete) {
        const T = r.current.canDelete(Z);
        if (T === !1 || Array.isArray(T) && T.length === 0) return;
      }
      c({
        nodes: B,
        containers: K,
        edges: w,
        isCut: !0
      });
      const b = { ...e.nodes }, H = { ...e.containers }, N = { ...e.edges };
      for (const T of X) delete b[T];
      for (const T of S) delete H[T];
      for (const T of w) delete N[T.id];
      i({
        ...e,
        nodes: b,
        containers: H,
        edges: N
      });
    },
    [e, i]
  ), n = j(() => {
    if (!I || I.nodes.length === 0 && I.containers.length === 0)
      return [];
    const g = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map();
    for (const b of I.containers)
      g.set(b.id, h());
    for (const b of I.nodes)
      d.set(b.id, h());
    const K = (b) => b && (g.has(b) ? g.get(b) : e.containers[b] ? b : null), w = { ...e.containers }, X = { ...e.nodes }, S = { ...e.edges }, Z = [];
    for (const b of I.containers) {
      const H = g.get(b.id), N = !b.parentId || !g.has(b.parentId);
      w[H] = {
        ...JSON.parse(JSON.stringify(b)),
        id: H,
        parentId: K(b.parentId),
        label: b.label && N ? `${b.label} (Copy)` : b.label || ""
      }, Z.push(H);
    }
    for (const b of I.nodes) {
      const H = d.get(b.id), N = !b.parentId || !g.has(b.parentId), P = (b.ports || []).map((T) => {
        const D = h();
        return B.set(`${b.id}::${T.id}`, D), {
          ...JSON.parse(JSON.stringify(T)),
          id: D
        };
      });
      X[H] = {
        ...JSON.parse(JSON.stringify(b)),
        id: H,
        parentId: K(b.parentId),
        label: b.label && N ? `${b.label} (Copy)` : b.label || "",
        ports: P
      }, Z.push(H);
    }
    for (const b of I.edges) {
      const H = d.get(b.sourceId), N = d.get(b.targetId), P = B.get(
        `${b.sourceId}::${b.sourcePortId}`
      ), T = B.get(
        `${b.targetId}::${b.targetPortId}`
      );
      if (!H || !N || !P || !T)
        continue;
      const D = h();
      S[D] = {
        ...JSON.parse(JSON.stringify(b)),
        id: D,
        sourceId: H,
        sourcePortId: P,
        targetId: N,
        targetPortId: T
      };
    }
    return i({
      ...e,
      containers: w,
      nodes: X,
      edges: S
    }), Z;
  }, [I, e, i]);
  return {
    graph: e,
    setGraphDirect: a,
    applyAction: p,
    undo: y,
    redo: u,
    copyEntity: C,
    cutEntity: s,
    pasteEntity: n,
    deleteSelection: m,
    canUndo: o.index > 0,
    canRedo: o.index < o.history.length - 1
  };
}
const gg = ({
  graph: l,
  registerMeasureElement: t,
  nodeTypes: o,
  containerTypes: A
}) => {
  const I = Object.values(l.nodes), c = Object.values(l.containers);
  return /* @__PURE__ */ gt("div", { className: "sysflow-measure-layer", "aria-hidden": "true", children: [
    I.map((r) => {
      const e = r.type ? o == null ? void 0 : o[r.type] : null;
      return /* @__PURE__ */ M(
        "div",
        {
          ref: (i) => t(r.id, i),
          "data-sysflow-measure-id": r.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: e ? /* @__PURE__ */ M(e, { node: r, selected: !1 }) : /* @__PURE__ */ gt("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ M("div", { style: { fontWeight: 600 }, children: r.label }),
            r.ports.length > 0 && /* @__PURE__ */ gt("div", { style: { fontSize: "11px", marginTop: 4, opacity: 0.7 }, children: [
              "Ports: ",
              r.ports.map((i) => i.label).join(", ")
            ] })
          ] })
        },
        `measure-node-${r.id}`
      );
    }),
    c.map((r) => {
      const e = r.type ? A == null ? void 0 : A[r.type] : null;
      return /* @__PURE__ */ M(
        "div",
        {
          ref: (i) => t(r.id, i),
          "data-sysflow-measure-id": r.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: e ? /* @__PURE__ */ M(e, { container: r, selected: !1 }) : /* @__PURE__ */ M("div", { className: "sysflow-container-header", children: r.label })
        },
        `measure-container-${r.id}`
      );
    })
  ] });
}, og = ({
  graph: l,
  layout: t,
  selectedIds: o,
  direction: A = "TB",
  showArrows: I = !0,
  routing: c = "auto",
  portOptions: r,
  enableEdgeQuickAdd: e = !0,
  onEdgeClick: i,
  onInsertNodeOnEdge: a
}) => {
  const [y, u] = At(null), m = c === "step" || c === "auto" && (A === "LR" || A === "RL"), h = (C, s, n) => {
    var N, P, T, D;
    let g = C, d = null;
    for ((N = l.containers[C]) != null && N.collapsed && (d = l.containers[C]); g; ) {
      const G = ((P = l.nodes[g]) == null ? void 0 : P.parentId) ?? ((T = l.containers[g]) == null ? void 0 : T.parentId) ?? null;
      G && ((D = l.containers[G]) != null && D.collapsed) && (d = l.containers[G]), g = G;
    }
    if (d) {
      const G = t.containers[d.id];
      if (!G)
        return { x: 0, y: 0, side: n ? "right" : "left", valid: !1, entityId: d.id };
      let F, V, W;
      return A === "TB" ? (F = n ? "bottom" : "top", V = G.x + G.width / 2, W = n ? G.y + G.height : G.y) : A === "BT" ? (F = n ? "top" : "bottom", V = G.x + G.width / 2, W = n ? G.y : G.y + G.height) : A === "RL" ? (F = n ? "left" : "right", V = n ? G.x : G.x + G.width, W = G.y + G.height / 2) : (F = n ? "right" : "left", V = n ? G.x + G.width : G.x, W = G.y + G.height / 2), { x: V, y: W, side: F, valid: !0, entityId: d.id };
    }
    if (!!l.containers[C]) {
      const G = t.containers[C];
      if (!G) return { x: 0, y: 0, side: n ? "right" : "left", valid: !1, entityId: C };
      let F, V, W;
      return A === "TB" ? (F = G.x + G.width / 2, V = n ? G.y + G.height : G.y, W = n ? "bottom" : "top") : A === "BT" ? (F = G.x + G.width / 2, V = n ? G.y : G.y + G.height, W = n ? "top" : "bottom") : A === "RL" ? (F = n ? G.x : G.x + G.width, V = G.y + G.height / 2, W = n ? "left" : "right") : (F = n ? G.x + G.width : G.x, V = G.y + G.height / 2, W = n ? "right" : "left"), { x: F, y: V, side: W, valid: !0, entityId: C };
    }
    const K = l.nodes[C], w = t.nodes[C];
    if (!K || !w)
      return { x: 0, y: 0, side: n ? "right" : "left", valid: !1, entityId: C };
    const S = vt(
      K,
      w,
      A,
      l.edges,
      r
    ).get(s);
    if (S)
      return { x: S.worldX, y: S.worldY, side: S.side, valid: !0, entityId: C };
    let Z, b, H;
    return A === "TB" ? (Z = w.x + w.width / 2, b = n ? w.y + w.height : w.y, H = n ? "bottom" : "top") : A === "BT" ? (Z = w.x + w.width / 2, b = n ? w.y : w.y + w.height, H = n ? "top" : "bottom") : A === "RL" ? (Z = n ? w.x : w.x + w.width, b = w.y + w.height / 2, H = n ? "left" : "right") : (Z = n ? w.x + w.width : w.x, b = w.y + w.height / 2, H = n ? "right" : "left"), { x: Z, y: b, side: H, valid: !0, entityId: C };
  }, p = (C, s) => {
    const n = (C.x + s.x) / 2, g = (C.y + s.y) / 2;
    if (C.side === "right" && s.side === "left") {
      if (s.x >= C.x + 20)
        return {
          pathStr: `M ${C.x} ${C.y} L ${n} ${C.y} L ${n} ${s.y} L ${s.x} ${s.y}`,
          center: { x: n, y: g }
        };
      {
        const d = s.y >= C.y ? C.y - 40 : C.y + 40;
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x + 20} ${C.y} L ${C.x + 20} ${d} L ${s.x - 20} ${d} L ${s.x - 20} ${s.y} L ${s.x} ${s.y}`,
          center: { x: n, y: d }
        };
      }
    }
    if (C.side === "left" && s.side === "right") {
      if (s.x <= C.x - 20)
        return {
          pathStr: `M ${C.x} ${C.y} L ${n} ${C.y} L ${n} ${s.y} L ${s.x} ${s.y}`,
          center: { x: n, y: g }
        };
      {
        const d = s.y >= C.y ? C.y - 40 : C.y + 40;
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x - 20} ${C.y} L ${C.x - 20} ${d} L ${s.x + 20} ${d} L ${s.x + 20} ${s.y} L ${s.x} ${s.y}`,
          center: { x: n, y: d }
        };
      }
    }
    if (C.side === "bottom" && s.side === "top") {
      if (s.y >= C.y + 16)
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x} ${g} L ${s.x} ${g} L ${s.x} ${s.y}`,
          center: { x: n, y: g }
        };
      {
        const d = s.x >= C.x ? C.x + 50 : C.x - 50;
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x} ${C.y + 20} L ${d} ${C.y + 20} L ${d} ${s.y - 20} L ${s.x} ${s.y - 20} L ${s.x} ${s.y}`,
          center: { x: d, y: g }
        };
      }
    }
    if (C.side === "top" && s.side === "bottom") {
      if (s.y <= C.y - 16)
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x} ${g} L ${s.x} ${g} L ${s.x} ${s.y}`,
          center: { x: n, y: g }
        };
      {
        const d = s.x >= C.x ? C.x + 50 : C.x - 50;
        return {
          pathStr: `M ${C.x} ${C.y} L ${C.x} ${C.y - 20} L ${d} ${C.y - 20} L ${d} ${s.y + 20} L ${s.x} ${s.y + 20} L ${s.x} ${s.y}`,
          center: { x: d, y: g }
        };
      }
    }
    return {
      pathStr: `M ${C.x} ${C.y} L ${n} ${C.y} L ${n} ${s.y} L ${s.x} ${s.y}`,
      center: { x: n, y: g }
    };
  }, L = (C, s) => {
    const n = s.x - C.x, g = s.y - C.y;
    let d = C.x, B = C.y, K = s.x, w = s.y;
    if (C.side === "bottom" && s.side === "top")
      if (g > 0) {
        const Z = Math.min(28, g * 0.4);
        B = C.y + Math.max(Z, g * 0.5), w = s.y - Math.max(Z, g * 0.5);
      } else {
        const Z = n >= 0 ? 1 : -1, b = Math.max(40, Math.abs(n) * 0.2);
        d = C.x + b * Z, B = C.y + 40, K = s.x + b * Z, w = s.y - 40;
      }
    else if (C.side === "top" && s.side === "bottom")
      if (g < 0) {
        const Z = Math.min(28, Math.abs(g) * 0.4);
        B = C.y - Math.max(Z, Math.abs(g) * 0.5), w = s.y + Math.max(Z, Math.abs(g) * 0.5);
      } else {
        const Z = n >= 0 ? 1 : -1, b = Math.max(40, Math.abs(n) * 0.2);
        d = C.x + b * Z, B = C.y - 40, K = s.x + b * Z, w = s.y + 40;
      }
    else if (C.side === "right" && s.side === "left")
      n > 0 ? (d = C.x + n * 0.5, K = s.x - n * 0.5) : (d = C.x + 50, B = C.y - 50, K = s.x - 50, w = s.y - 50);
    else if (C.side === "left" && s.side === "right")
      n < 0 ? (d = C.x + n * 0.5, K = s.x - n * 0.5) : (d = C.x - 50, B = C.y - 50, K = s.x + 50, w = s.y - 50);
    else {
      const Z = {
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 },
        top: { x: 0, y: -1 },
        bottom: { x: 0, y: 1 }
      }, b = Z[C.side] || { x: 0, y: 1 }, H = Z[s.side] || { x: 0, y: -1 }, N = Math.min(60, Math.hypot(n, g) * 0.35);
      d = C.x + b.x * N, B = C.y + b.y * N, K = s.x + H.x * N, w = s.y + H.y * N;
    }
    const X = 0.125 * C.x + 0.375 * d + 0.375 * K + 0.125 * s.x, S = 0.125 * C.y + 0.375 * B + 0.375 * w + 0.125 * s.y;
    return {
      pathStr: `M ${C.x} ${C.y} C ${d} ${B} ${K} ${w} ${s.x} ${s.y}`,
      center: { x: X, y: S }
    };
  };
  return /* @__PURE__ */ gt("svg", { className: "sysflow-edge-layer", children: [
    /* @__PURE__ */ gt("defs", { children: [
      /* @__PURE__ */ M(
        "marker",
        {
          id: "sysflow-arrow",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ M("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-stroke)" })
        }
      ),
      /* @__PURE__ */ M(
        "marker",
        {
          id: "sysflow-arrow-selected",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ M("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-selected)" })
        }
      )
    ] }),
    Object.values(l.edges).map((C) => {
      const s = h(C.sourceId, C.sourcePortId, !0), n = h(C.targetId, C.targetPortId, !1);
      if (!s.valid || !n.valid || s.entityId === n.entityId) return null;
      const g = o.includes(C.id), d = y === C.id, { pathStr: B, center: K } = m ? p(s, n) : L(s, n);
      return /* @__PURE__ */ gt(
        "g",
        {
          onMouseEnter: () => u(C.id),
          onMouseLeave: () => u(null),
          children: [
            /* @__PURE__ */ M(
              "path",
              {
                d: B,
                fill: "none",
                stroke: "transparent",
                strokeWidth: 24,
                style: { cursor: "pointer", pointerEvents: "stroke" },
                onClick: (w) => {
                  w.stopPropagation(), i == null || i(C.id);
                }
              }
            ),
            /* @__PURE__ */ M(
              "path",
              {
                d: B,
                fill: "none",
                stroke: g ? "var(--sysflow-edge-selected)" : d ? "var(--sysflow-edge-hover, #38bdf8)" : "var(--sysflow-edge-stroke)",
                strokeWidth: g ? 2.5 : d ? 2.25 : 1.75,
                strokeLinejoin: "round",
                strokeLinecap: "round",
                style: { pointerEvents: "none" },
                markerEnd: I ? g ? "url(#sysflow-arrow-selected)" : "url(#sysflow-arrow)" : void 0
              }
            ),
            e && d && a && /* @__PURE__ */ M("g", { transform: `translate(${K.x}, ${K.y})`, children: /* @__PURE__ */ gt(
              "g",
              {
                className: "sysflow-edge-quick-add",
                style: { pointerEvents: "all", cursor: "pointer" },
                onClick: (w) => {
                  w.preventDefault(), w.stopPropagation(), a(C);
                },
                children: [
                  /* @__PURE__ */ M("circle", { r: 16, fill: "transparent" }),
                  /* @__PURE__ */ M(
                    "circle",
                    {
                      r: 10,
                      className: "sysflow-edge-add-circle",
                      fill: "#0ea5e9",
                      stroke: "#ffffff",
                      strokeWidth: 1.5
                    }
                  ),
                  /* @__PURE__ */ M(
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
}, Ig = ({
  entity: l,
  layout: t,
  direction: o = "LR",
  edges: A,
  portOptions: I,
  enableQuickAdd: c = !1,
  onAddConnectedNode: r
}) => {
  const [e, i] = At(null);
  if (!l.ports || l.ports.length === 0)
    return null;
  const a = vt(
    l,
    t,
    o,
    A,
    I
  );
  return /* @__PURE__ */ M(_t, { children: l.ports.map((y) => {
    const u = a.get(y.id);
    if (!u) return null;
    const m = e === y.id;
    return /* @__PURE__ */ gt(
      "div",
      {
        className: "sysflow-port-hit-area",
        style: {
          left: `${u.localX}px`,
          top: `${u.localY}px`
        },
        title: `${y.label} (${u.side})`,
        onMouseEnter: () => i(y.id),
        onMouseLeave: () => i((h) => h === y.id ? null : h),
        children: [
          /* @__PURE__ */ M("div", { className: `sysflow-port-anchor sysflow-port-${u.side}` }),
          c && m && r && /* @__PURE__ */ M(
            "button",
            {
              type: "button",
              className: "sysflow-port-quick-add-btn",
              title: `Add connected node on "${y.label}"`,
              onPointerDown: (h) => h.stopPropagation(),
              onPointerUp: (h) => h.stopPropagation(),
              onClick: (h) => {
                h.preventDefault(), h.stopPropagation(), r(l, y.id, u.side);
              },
              children: "+"
            }
          )
        ]
      },
      y.id
    );
  }) });
}, ng = ({
  node: l,
  layout: t,
  selected: o = !1,
  isDrawingEdge: A = !1,
  isDrawingSource: I = !1,
  direction: c = "LR",
  edges: r,
  portOptions: e,
  enableQuickAdd: i = !1,
  onAddConnectedNode: a,
  onPointerDown: y,
  onMouseEnter: u,
  onMouseLeave: m,
  onClick: h,
  customRenderer: p
}) => /* @__PURE__ */ gt(
  "div",
  {
    className: `sysflow-node ${o ? "sysflow-selected" : ""} ${I ? "sysflow-drawing-source" : ""} ${l.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (L) => {
      if (A) {
        L.stopPropagation();
        return;
      }
      y == null || y(l, L);
    },
    onMouseEnter: () => u == null ? void 0 : u(l.id),
    onMouseLeave: () => m == null ? void 0 : m(l.id),
    onClick: h,
    children: [
      /* @__PURE__ */ M(
        Ig,
        {
          entity: l,
          layout: t,
          direction: c,
          edges: r,
          portOptions: e,
          enableQuickAdd: i && !A,
          onAddConnectedNode: a
        }
      ),
      p ? /* @__PURE__ */ M(p, { node: l, selected: o }) : /* @__PURE__ */ gt("div", { style: { padding: "10px 14px" }, children: [
        /* @__PURE__ */ M("div", { style: { fontWeight: 600, fontSize: "13px" }, children: l.label }),
        l.ports.length > 0 && /* @__PURE__ */ gt("div", { style: { fontSize: "11px", opacity: 0.6, marginTop: "4px" }, children: [
          l.ports.length,
          " Port",
          l.ports.length > 1 ? "s" : ""
        ] })
      ] })
    ]
  }
), sg = ({
  container: l,
  layout: t,
  selected: o,
  isHovered: A = !1,
  hasChildren: I = !1,
  onToggleCollapse: c,
  onPointerDown: r,
  onMouseEnter: e,
  onMouseLeave: i,
  onClick: a,
  customRenderer: y
}) => /* @__PURE__ */ M(
  "div",
  {
    className: `sysflow-container ${o ? "sysflow-selected" : ""} ${A ? "sysflow-hovered" : ""} ${l.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (u) => r(l, u),
    onMouseEnter: e,
    onMouseLeave: i,
    onClick: a,
    children: y ? /* @__PURE__ */ M(
      y,
      {
        container: l,
        selected: o,
        hasChildren: I,
        onToggleCollapse: c
      }
    ) : /* @__PURE__ */ gt(_t, { children: [
      /* @__PURE__ */ gt("div", { className: "sysflow-container-header", children: [
        /* @__PURE__ */ M("span", { className: "sysflow-container-title", title: l.label, children: l.label }),
        /* @__PURE__ */ M(
          "button",
          {
            className: "sysflow-collapse-btn",
            onPointerDown: (u) => u.stopPropagation(),
            onPointerUp: (u) => u.stopPropagation(),
            onClick: (u) => {
              u.stopPropagation(), c(l.id, !l.collapsed);
            },
            children: l.collapsed ? "Expand ⊞" : "Collapse ⊟"
          }
        )
      ] }),
      !l.collapsed && !I && /* @__PURE__ */ M("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function Vt(l) {
  return Math.max(0, Math.min(1, l));
}
function Cg({
  containerRef: l,
  enabled: t,
  pointerRef: o,
  panBy: A,
  onScrollTick: I,
  edgeThreshold: c = 48,
  maxSpeed: r = 900
}) {
  const e = ct(I);
  e.current = I, pt(() => {
    if (!t) return;
    let i = 0, a = performance.now();
    const y = (u) => {
      var L;
      const m = Math.min((u - a) / 1e3, 0.05);
      a = u;
      const h = l.current, p = o.current;
      if (h && p) {
        const C = h.getBoundingClientRect();
        let s = 0, n = 0;
        const g = p.x - C.left, d = C.right - p.x, B = p.y - C.top, K = C.bottom - p.y;
        if (g < c ? s += Vt(1 - g / c) : d < c && (s -= Vt(1 - d / c)), B < c ? n += Vt(1 - B / c) : K < c && (n -= Vt(1 - K / c)), s !== 0 || n !== 0) {
          const w = Math.sign(s) * s * s * r * m, X = Math.sign(n) * n * n * r * m;
          A(w, X), (L = e.current) == null || L.call(e, p);
        }
      }
      i = requestAnimationFrame(y);
    };
    return i = requestAnimationFrame(y), () => cancelAnimationFrame(i);
  }, [t, l, o, A, c, r]);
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
function dg(l) {
  if (!l) return {};
  const t = {};
  for (const [o, A] of Object.entries(l))
    if (A !== void 0) {
      const I = ig[o] || `--sysflow-${o.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
      t[I] = A;
    }
  return t;
}
const cg = new Ue(), fg = ({
  graph: l,
  onChange: t,
  history: o,
  enableShortcuts: A = !0,
  onNodeClick: I,
  layoutEngine: c,
  interactionStrategy: r = cg,
  direction: e = "TB",
  layoutOptions: i,
  portPlacementMode: a,
  routing: y,
  showEdgeArrows: u = !0,
  nodeTypes: m,
  containerTypes: h,
  zoomBounds: p,
  className: L = "",
  selectedIds: C = [],
  theme: s = "dark",
  themeTokens: n,
  style: g,
  enableQuickAdd: d,
  enableEdgeQuickAdd: B,
  isDrawingEdge: K,
  onDrawingEdgeChange: w,
  onNodeCreate: X,
  onEdgeCreate: S,
  onNodeDelete: Z,
  onContainerDelete: b,
  onEdgeDelete: H,
  edgeScrollMode: N = "always",
  edgeScrollThreshold: P = 15,
  edgeScrollSpeed: T = 900
}) => {
  var Ie, ne, se;
  const D = ct(null), G = ct(null);
  !c && !G.current && (G.current = new Je());
  const F = c || G.current, {
    transform: V,
    panBy: W,
    screenToWorld: x,
    onWheel: v,
    startPan: Q,
    updatePan: J,
    endPan: nt,
    resetTransform: it,
    zoomIn: U,
    zoomOut: dt,
    zoomToFit: Bt,
    isPanning: $
  } = $e(D, p), { measurements: _, registerMeasureElement: ht } = _e(l), [Ct, Qt] = At({ nodes: {}, containers: {} }), [Mt, Zt] = At(!1), q = K ?? Mt, St = j(
    (f) => {
      K === void 0 && Zt(f), w == null || w(f);
    },
    [K, w]
  ), [z, Nt] = At(null), [Tt, mt] = At(null), [tt, ft] = At(null);
  pt(() => {
    q || (Nt(null), mt(null), ft(null));
  }, [q]);
  const yt = Jt(
    () => ({
      direction: e,
      mode: a ?? (e === "TB" || e === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: Ct.nodes
    }),
    [e, a, Ct.nodes]
  ), ee = (i == null ? void 0 : i.mode) === "flow" || a === "strict-flow", [ot, Lt] = At(null), Et = ct(null), Rt = ct(!1), {
    dragState: lt,
    hoveredContainerId: ye,
    handlePointerDown: ge,
    handlePointerMove: be,
    handlePointerUp: Ft,
    updateDragAtScreenPos: Ot
  } = qe(l, Ct, r, x, t), kt = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (f) => {
    const Y = Math.random() * 16 | 0;
    return (f === "x" ? Y : Y & 3 | 8).toString(16);
  }), Xt = ct(null), Kt = ct(null), [xt, Pt] = At(!1), oe = j((f, Y) => {
    Xt.current = { x: f, y: Y }, Kt.current = { x: f, y: Y }, Pt(!1);
  }, []), zt = j(
    (f, Y) => {
      Xt.current = { x: f, y: Y }, !xt && Kt.current && Math.hypot(
        f - Kt.current.x,
        Y - Kt.current.y
      ) > 4 && Pt(!0);
    },
    [xt]
  ), we = !!lt && xt || !!ot && xt || !!(q && z && !tt) && xt, Se = N === "off" || $.current || tt ? !1 : N === "always" ? !0 : we;
  Cg({
    containerRef: D,
    enabled: Se,
    pointerRef: Xt,
    panBy: W,
    edgeThreshold: P,
    maxSpeed: T,
    onScrollTick: (f) => {
      const Y = x(f.x, f.y);
      q && z && mt(Y), ot && Lt(
        (k) => k ? { ...k, currentX: Y.x, currentY: Y.y } : null
      ), !q && lt && Ot(f.x, f.y);
    }
  }), pt(() => {
    if (!lt) return;
    const f = (k) => {
      var E;
      zt(k.clientX, k.clientY), (E = D.current) != null && E.contains(k.target) || Ot(k.clientX, k.clientY);
    }, Y = (k) => {
      var E;
      (E = D.current) != null && E.contains(k.target) || Ft(k), Kt.current = null, Pt(!1);
    };
    return window.addEventListener("pointermove", f), window.addEventListener("pointerup", Y), () => {
      window.removeEventListener("pointermove", f), window.removeEventListener("pointerup", Y);
    };
  }, [lt, zt, Ot, Ft]);
  const Wt = j(
    (f, Y) => {
      if (!f.ports || f.ports.length === 0) return [];
      if (!ee)
        return f.ports;
      const R = Y === "source" ? e === "BT" ? "top" : e === "TB" ? "bottom" : e === "LR" ? "right" : "left" : e === "BT" ? "bottom" : e === "TB" ? "top" : e === "LR" ? "left" : "right", et = Ct.nodes[f.id], st = et ? vt(
        f,
        et,
        e,
        l.edges,
        yt
      ) : null;
      return f.ports.filter((rt) => {
        var ut;
        return (((ut = st == null ? void 0 : st.get(rt.id)) == null ? void 0 : ut.side) ?? rt.side) === R;
      });
    },
    [ee, e, Ct.nodes, l.edges, yt]
  ), jt = j(
    (f, Y, k, E, R) => {
      if (f === k) return;
      const et = `${f}:${Y}->${k}:${E}`;
      R != null && R.has(et) || Object.values(l.edges).some(
        (rt) => rt.sourceId === f && rt.sourcePortId === Y && rt.targetId === k && rt.targetPortId === E
      ) || (R == null || R.add(et), t({
        type: "EDGE_CREATE",
        payload: {
          edge: {
            sourceId: f,
            sourcePortId: Y,
            targetId: k,
            targetPortId: E
          }
        }
      }));
    },
    [l.edges, t]
  ), bt = j(() => {
    Nt(null), mt(null), ft(null), St(!1);
  }, [St]), Ht = j(
    (f, Y, k = /* @__PURE__ */ new Set()) => {
      for (let E = 0; E < Y.length; E++) {
        const R = Y[E];
        if (R === f.nodeId) continue;
        const et = l.nodes[R];
        if (!et) continue;
        const st = Wt(et, "destination");
        if (st.length !== 0)
          if (st.length === 1)
            jt(
              f.nodeId,
              f.portId,
              et.id,
              st[0].id,
              k
            );
          else {
            ft({
              role: "destination",
              node: et,
              candidatePorts: st,
              source: f,
              remainingDestNodeIds: Y.slice(E + 1)
            });
            return;
          }
      }
      bt();
    },
    [l.nodes, Wt, jt, bt]
  ), Yt = Jt(() => {
    if (!z) return null;
    const f = l.nodes[z.nodeId], Y = Ct.nodes[z.nodeId];
    if (!f || !Y) return null;
    const E = vt(
      f,
      Y,
      e,
      l.edges,
      yt
    ).get(z.portId);
    return E ? { x: E.worldX, y: E.worldY } : {
      x: Y.x + Y.width / 2,
      y: Y.y + Y.height / 2
    };
  }, [z, l.nodes, l.edges, Ct.nodes, e, yt]), me = j(
    (f, Y, k) => {
      if (!tt) {
        if (!z) {
          const E = Wt(f, "source");
          if (E.length === 0) return;
          E.length === 1 ? (Nt({ nodeId: f.id, portId: E[0].id }), mt(x(Y, k)), oe(Y, k)) : ft({
            role: "source",
            node: f,
            candidatePorts: E
          });
          return;
        }
        f.id !== z.nodeId && Ht(z, [f.id]);
      }
    },
    [
      tt,
      z,
      Wt,
      x,
      Ht
    ]
  ), Ke = (f) => {
    if (tt) {
      if (tt.role === "source") {
        const Y = {
          nodeId: tt.node.id,
          portId: f.id
        }, k = Ct.nodes[tt.node.id];
        if (k) {
          const R = vt(
            tt.node,
            k,
            e,
            l.edges,
            yt
          ).get(f.id);
          R && mt({ x: R.worldX, y: R.worldY });
        }
        Nt(Y), ft(null);
      } else if (tt.role === "destination" && tt.source) {
        const Y = tt.source, k = tt.remainingDestNodeIds || [];
        jt(Y.nodeId, Y.portId, tt.node.id, f.id), ft(null), k.length > 0 ? Ht(Y, k) : bt();
      }
    }
  };
  pt(() => {
    const f = (k) => {
      var st, rt, at, ut;
      if (k.target instanceof HTMLInputElement || k.target instanceof HTMLTextAreaElement || k.target instanceof HTMLSelectElement || k.target instanceof HTMLElement && k.target.isContentEditable)
        return;
      const E = k.ctrlKey || k.metaKey, R = k.key.toLowerCase();
      if (k.key === "Escape") {
        k.preventDefault(), Lt(null), Et.current = null, (q || tt || z) && bt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (A !== !1 && !E && !k.altKey && R === "e") {
        k.preventDefault(), q ? bt() : St(!0);
        return;
      }
      if (k.key === "Delete" || k.key === "Backspace") {
        if (q) return;
        if (k.preventDefault(), C.length > 0) {
          if (Z || H || b)
            for (const O of C)
              l.nodes[O] ? Z == null || Z(O) : l.containers[O] ? (st = b || Z) == null || st(O) : l.edges[O] && (H == null || H(O));
          o != null && o.deleteSelection && o.deleteSelection(C), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (A !== !1 && o) {
        if (E && R === "z") {
          k.preventDefault(), k.shiftKey ? o.redo() : o.undo();
          return;
        }
        if (E && R === "y") {
          k.preventDefault(), o.redo();
          return;
        }
        if (E && R === "c" && C.length > 0) {
          k.preventDefault(), (rt = o.copyEntity) == null || rt.call(o, C);
          return;
        }
        if (E && R === "x" && C.length > 0) {
          k.preventDefault(), (at = o.cutEntity) == null || at.call(o, C), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
          return;
        }
        if (E && R === "v") {
          k.preventDefault();
          const O = (ut = o.pasteEntity) == null ? void 0 : ut.call(o);
          Array.isArray(O) && O.length > 0 && t({
            type: "SELECTION_CHANGE",
            payload: { selectedIds: O }
          });
          return;
        }
      }
      if (k.code === "Space" && (Rt.current = !0), R === "f" && !E) {
        k.preventDefault(), Bt(Ct);
        return;
      }
      if (E && R === "a" && !q) {
        k.preventDefault();
        const O = [
          ...Object.keys(l.nodes),
          ...Object.keys(l.containers)
        ];
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: O } });
        return;
      }
      const et = Object.keys(l.nodes);
      if (!(et.length === 0 || q) && k.key === "Tab") {
        k.preventDefault();
        const O = C.length > 0 ? et.indexOf(C[0]) : -1;
        let Gt;
        k.shiftKey ? Gt = O <= 0 ? et.length - 1 : O - 1 : Gt = (O + 1) % et.length, t({ type: "SELECTION_CHANGE", payload: { selectedIds: [et[Gt]] } });
      }
    }, Y = (k) => {
      k.code === "Space" && (Rt.current = !1);
    };
    return window.addEventListener("keydown", f), window.addEventListener("keyup", Y), () => {
      window.removeEventListener("keydown", f), window.removeEventListener("keyup", Y);
    };
  }, [
    l,
    Ct,
    C,
    Bt,
    t,
    o,
    A,
    Z,
    b,
    H,
    q,
    tt,
    z,
    St,
    bt
  ]);
  const Ge = j(
    (f, Y, k) => {
      var Gt;
      const E = kt(), R = kt(), et = f.ports.find((Ne) => Ne.id === Y), st = ((Gt = et == null ? void 0 : et.label) == null ? void 0 : Gt.toLowerCase()) || "", rt = st === "in" || st.startsWith("in_") || st.endsWith("_in"), at = st === "out" || st.startsWith("out_") || st.endsWith("_out"), O = rt ? !0 : at ? !1 : e === "BT" && k === "bottom" || e === "TB" && k === "top" || e === "LR" && k === "left" || e === "RL" && k === "right";
      X && S ? (X({
        id: E,
        type: f.type || "FlowTask",
        label: `New ${f.type || "Task"}`,
        parentId: f.parentId ?? null
      }), O ? S(E, f.id, R) : S(f.id, E, R)) : t({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: f,
          position: k,
          portId: Y,
          direction: e,
          suggestedNewNodeId: E,
          suggestedNewEdgeId: R
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [E] }
      });
    },
    [e, t, X, S]
  ), pe = j(
    (f) => {
      const Y = kt(), k = kt(), E = kt(), R = l.nodes[f.sourceId], et = (R == null ? void 0 : R.type) || "FlowTask";
      X && S && H ? (H(f.id), X({
        id: Y,
        type: et,
        label: `New ${et}`,
        parentId: (R == null ? void 0 : R.parentId) ?? null
      }), S(f.sourceId, Y, k), S(Y, f.targetId, E)) : t({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: f,
          direction: e,
          suggestedNewNodeId: Y,
          suggestedNewEdge1Id: k,
          suggestedNewEdge2Id: E
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [Y] }
      });
    },
    [e, l.nodes, t, X, S, H]
  );
  pt(() => {
    let f = !1, Y = 16 / 9;
    if (D.current) {
      const E = D.current.getBoundingClientRect();
      E.width > 0 && E.height > 0 && (Y = E.width / E.height);
    }
    const k = {
      direction: e,
      aspectRatio: Y,
      ...i
    };
    return F.execute(l, _, k).then((E) => {
      f || Qt(E);
    }), () => {
      f = !0;
    };
  }, [l, _, F, e, i]);
  const Ze = (f) => {
    if (f.button === 1 || Rt.current) {
      Q(f.clientX, f.clientY);
      return;
    }
    const Y = f.target, k = Y === D.current || Y.classList.contains("sysflow-viewport") || Y.classList.contains("sysflow-dom-layer") || Y.tagName.toLowerCase() === "svg";
    if (f.button === 0 && k) {
      f.currentTarget.setPointerCapture(f.pointerId);
      const E = x(f.clientX, f.clientY);
      Et.current = { x: f.clientX, y: f.clientY }, oe(f.clientX, f.clientY), Lt({
        startX: E.x,
        startY: E.y,
        currentX: E.x,
        currentY: E.y
      }), q || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, Le = (f) => {
    if (zt(f.clientX, f.clientY), q && z && mt(x(f.clientX, f.clientY)), $.current)
      J(f.clientX, f.clientY);
    else if (ot) {
      const Y = x(f.clientX, f.clientY);
      Lt(
        (k) => k ? { ...k, currentX: Y.x, currentY: Y.y } : null
      );
    } else !q && lt && be(f);
  }, ke = (f) => {
    if (Kt.current = null, Pt(!1), f.currentTarget.hasPointerCapture(f.pointerId) && f.currentTarget.releasePointerCapture(f.pointerId), $.current && nt(), ot) {
      const Y = Math.min(ot.startX, ot.currentX), k = Math.min(ot.startY, ot.currentY), E = Math.max(ot.startX, ot.currentX), R = Math.max(ot.startY, ot.currentY), et = Et.current, rt = (et ? Math.hypot(f.clientX - et.x, f.clientY - et.y) : 0) > 5 || E - Y > 4 || R - k > 4;
      if (q) {
        if (!rt)
          bt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (z) {
          const at = [];
          for (const [ut, O] of Object.entries(Ct.nodes))
            ut !== z.nodeId && O.x < E && O.x + O.width > Y && O.y < R && O.y + O.height > k && at.push(ut);
          at.length > 0 && Ht(z, at);
        }
      } else if (rt) {
        const at = [];
        for (const [ut, O] of Object.entries(Ct.nodes))
          O.x < E && O.x + O.width > Y && O.y < R && O.y + O.height > k && at.push(ut);
        for (const [ut, O] of Object.entries(Ct.containers))
          O.x < E && O.x + O.width > Y && O.y < R && O.y + O.height > k && at.push(ut);
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: at } });
      }
      Lt(null), Et.current = null;
    }
    !q && lt && Ft(f);
  }, xe = d ?? (i == null ? void 0 : i.mode) === "flow", He = (B ?? d ?? (i == null ? void 0 : i.mode) === "flow") && !q, Ye = Object.values(l.containers), De = s === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", ve = Jt(() => ({
    outline: "none",
    ...dg(n),
    ...g
  }), [n, g]);
  return /* @__PURE__ */ gt(
    "div",
    {
      ref: D,
      className: `sysflow-canvas ${De} ${q ? "sysflow-drawing-edge" : ""} ${L}`,
      "data-theme": s,
      style: ve,
      onWheel: v,
      onPointerDown: Ze,
      onPointerMove: Le,
      onPointerUp: ke,
      onPointerLeave: () => {
        N === "always" && !lt && !ot && !z && (Xt.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ M(
          gg,
          {
            graph: l,
            registerMeasureElement: ht,
            nodeTypes: m,
            containerTypes: h
          }
        ),
        q && /* @__PURE__ */ M(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (f) => f.stopPropagation(),
            children: /* @__PURE__ */ M("span", { children: z ? `Source: "${((Ie = l.nodes[z.nodeId]) == null ? void 0 : Ie.label) || z.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
          }
        ),
        /* @__PURE__ */ gt(
          "div",
          {
            className: "sysflow-controls-panel",
            onPointerDown: (f) => f.stopPropagation(),
            children: [
              /* @__PURE__ */ M("button", { onClick: U, className: "sysflow-control-btn", title: "Zoom In (+)", children: "+" }),
              /* @__PURE__ */ M("button", { onClick: dt, className: "sysflow-control-btn", title: "Zoom Out (-)", children: "−" }),
              /* @__PURE__ */ gt(
                "button",
                {
                  onClick: it,
                  className: "sysflow-control-btn",
                  title: "Reset Zoom (0)",
                  children: [
                    Math.round(V.zoom * 100),
                    "%"
                  ]
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ gt(
          "div",
          {
            className: "sysflow-viewport",
            style: {
              transform: `translate(${V.x}px, ${V.y}px) scale(${V.zoom})`
            },
            children: [
              ot && /* @__PURE__ */ M(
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
              q && Yt && Tt && /* @__PURE__ */ gt("svg", { className: "sysflow-edge-layer", style: { pointerEvents: "none", zIndex: 80 }, children: [
                /* @__PURE__ */ M(
                  "line",
                  {
                    x1: Yt.x,
                    y1: Yt.y,
                    x2: Tt.x,
                    y2: Tt.y,
                    stroke: "var(--sysflow-edge-selected, #38bdf8)",
                    strokeWidth: 2,
                    strokeDasharray: "6 4"
                  }
                ),
                /* @__PURE__ */ M(
                  "circle",
                  {
                    cx: Yt.x,
                    cy: Yt.y,
                    r: 4,
                    fill: "var(--sysflow-edge-selected, #38bdf8)"
                  }
                )
              ] }),
              /* @__PURE__ */ M(
                "div",
                {
                  className: "sysflow-containers-layer",
                  style: { position: "absolute", zIndex: 1, pointerEvents: "none" },
                  children: Ye.map((f) => {
                    const Y = Ct.containers[f.id];
                    if (!Y) return null;
                    const k = Object.values(l.nodes).some((E) => E.parentId === f.id) || Object.values(l.containers).some((E) => E.parentId === f.id);
                    return /* @__PURE__ */ M(
                      sg,
                      {
                        container: f,
                        layout: Y,
                        selected: C.includes(f.id),
                        isHovered: ye === f.id,
                        hasChildren: k,
                        customRenderer: f.type ? h == null ? void 0 : h[f.type] : void 0,
                        onToggleCollapse: (E, R) => {
                          q || t({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: E, collapsed: R }
                          });
                        },
                        onPointerDown: (E, R) => {
                          if (q) {
                            R.stopPropagation();
                            return;
                          }
                          ge(E, R);
                        },
                        onMouseEnter: () => {
                        },
                        onMouseLeave: () => {
                        },
                        onClick: (E) => {
                          E.stopPropagation(), !q && t({
                            type: "SELECTION_CHANGE",
                            payload: { selectedIds: [f.id] }
                          });
                        }
                      },
                      f.id
                    );
                  })
                }
              ),
              /* @__PURE__ */ M(
                og,
                {
                  graph: l,
                  layout: Ct,
                  selectedIds: C,
                  direction: e,
                  showArrows: u,
                  routing: y,
                  portOptions: yt,
                  enableEdgeQuickAdd: He,
                  onInsertNodeOnEdge: pe,
                  onEdgeClick: (f) => {
                    q || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [f] } });
                  }
                }
              ),
              /* @__PURE__ */ M(
                "div",
                {
                  className: "sysflow-nodes-layer",
                  style: { position: "absolute", zIndex: 10, pointerEvents: "none" },
                  children: Object.values(l.nodes).map((f) => {
                    const Y = Ct.nodes[f.id];
                    return Y ? /* @__PURE__ */ M(
                      ng,
                      {
                        node: f,
                        layout: Y,
                        direction: e,
                        edges: l.edges,
                        portOptions: yt,
                        selected: C.includes(f.id),
                        isDrawingEdge: q,
                        isDrawingSource: (z == null ? void 0 : z.nodeId) === f.id,
                        customRenderer: f.type ? m == null ? void 0 : m[f.type] : void 0,
                        enableQuickAdd: xe,
                        onAddConnectedNode: Ge,
                        onPointerDown: ge,
                        onMouseEnter: () => {
                        },
                        onMouseLeave: () => {
                        },
                        onClick: (k) => {
                          if (k.stopPropagation(), q) {
                            me(f, k.clientX, k.clientY);
                            return;
                          }
                          t({
                            type: "SELECTION_CHANGE",
                            payload: { selectedIds: [f.id] }
                          }), I == null || I(f.id, f);
                        }
                      },
                      f.id
                    ) : null;
                  })
                }
              ),
              !q && lt && /* @__PURE__ */ M(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${lt.ghostPosition.x}px, ${lt.ghostPosition.y}px)`,
                    width: `${((ne = _.get(lt.draggedEntity.id)) == null ? void 0 : ne.width) || 200}px`,
                    height: `${((se = _.get(lt.draggedEntity.id)) == null ? void 0 : se.height) || 64}px`
                  },
                  children: /* @__PURE__ */ M("div", { style: { padding: "8px 12px", fontWeight: 600 }, children: lt.draggedEntity.label })
                }
              )
            ]
          }
        ),
        tt && /* @__PURE__ */ M(
          "div",
          {
            className: "sysflow-port-modal-backdrop",
            onPointerDown: (f) => f.stopPropagation(),
            onClick: (f) => {
              f.stopPropagation(), ft(null);
            },
            children: /* @__PURE__ */ gt(
              "div",
              {
                className: "sysflow-port-modal",
                onClick: (f) => f.stopPropagation(),
                children: [
                  /* @__PURE__ */ gt("div", { className: "sysflow-port-modal-header", children: [
                    /* @__PURE__ */ M("h4", { style: { margin: 0, fontSize: 15 }, children: tt.role === "source" ? "Select Source Port" : "Select Destination Port" }),
                    /* @__PURE__ */ gt("span", { style: { fontSize: 12, color: "var(--sysflow-node-subtext)" }, children: [
                      "Node: ",
                      /* @__PURE__ */ M("strong", { children: tt.node.label }),
                      tt.remainingDestNodeIds && tt.remainingDestNodeIds.length > 0 && /* @__PURE__ */ gt(_t, { children: [
                        " (",
                        tt.remainingDestNodeIds.length,
                        " more queued)"
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ M("div", { className: "sysflow-port-modal-list", children: tt.candidatePorts.map((f) => {
                    var Y;
                    return /* @__PURE__ */ gt(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-port-modal-option",
                        onClick: () => Ke(f),
                        children: [
                          /* @__PURE__ */ M("span", { style: { fontWeight: 600 }, children: f.label }),
                          /* @__PURE__ */ gt("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                            f.side ? `side: ${f.side}` : f.id,
                            (Y = f.data) != null && Y.busWidth ? ` • ${String(f.data.busWidth)}` : ""
                          ] })
                        ]
                      },
                      f.id
                    );
                  }) }),
                  /* @__PURE__ */ gt("div", { className: "sysflow-port-modal-footer", children: [
                    tt.role === "destination" && tt.remainingDestNodeIds && tt.remainingDestNodeIds.length > 0 && /* @__PURE__ */ M(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => {
                          const f = tt.source, Y = tt.remainingDestNodeIds;
                          ft(null), Ht(f, Y);
                        },
                        children: "Skip Node"
                      }
                    ),
                    /* @__PURE__ */ M(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => ft(null),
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
  og as GraphEdgeLayer,
  ng as GraphNode,
  Ig as GraphPortLayer,
  Ue as ReparentStrategy,
  Oe as SugiyamaEngine,
  fg as SysFlowCanvas,
  Je as WorkerBridge,
  vt as computeEntityPortLocations,
  Ce as pruneDanglingEdges,
  ue as resolveEffectiveEntityId,
  dg as themeTokensToStyle,
  $e as useCanvasTransform,
  qe as useDragGesture,
  ug as useGraphHistory,
  _e as useMeasurement
};
