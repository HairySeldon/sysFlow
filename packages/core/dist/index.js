var Pe = Object.defineProperty;
var Xe = (c, t, g) => t in c ? Pe(c, t, { enumerable: !0, configurable: !0, writable: !0, value: g }) : c[t] = g;
var Dt = (c, t, g) => Xe(c, typeof t != "symbol" ? t + "" : t, g);
import { useState as at, useRef as Ct, useCallback as j, useEffect as pt, useMemo as Jt } from "react";
import { jsxs as gt, jsx as T, Fragment as _t } from "react/jsx-runtime";
function We(c, t, g, a) {
  const s = (d) => {
    const r = g.find(
      (f) => f.sourceId === t && f.sourcePortId === d || f.targetId === t && f.targetPortId === d
    );
    if (!r) return null;
    const e = r.sourceId === t ? r.targetId : r.sourceId, i = a[e];
    return i ? { x: i.x + i.width / 2, y: i.y + i.height / 2 } : null;
  };
  ["left", "right"].forEach((d) => {
    c[d].sort((r, e) => {
      var b, h;
      const i = ((b = s(r.id)) == null ? void 0 : b.y) ?? 0, f = ((h = s(e.id)) == null ? void 0 : h.y) ?? 0;
      return i - f;
    });
  }), ["top", "bottom"].forEach((d) => {
    c[d].sort((r, e) => {
      var b, h;
      const i = ((b = s(r.id)) == null ? void 0 : b.x) ?? 0, f = ((h = s(e.id)) == null ? void 0 : h.x) ?? 0;
      return i - f;
    });
  });
}
function Ve(c, t, g, a, s, d) {
  if (!s || !d)
    return g ? "left" : "right";
  const r = a.find(
    (h) => g ? h.targetId === c && h.targetPortId === t : h.sourceId === c && h.sourcePortId === t
  );
  if (!r) return g ? "left" : "right";
  const e = g ? r.sourceId : r.targetId, i = s[e];
  if (!i) return g ? "left" : "right";
  const f = i.x + i.width / 2 - (d.x + d.width / 2), b = i.y + i.height / 2 - (d.y + d.height / 2);
  return Math.abs(f) > Math.abs(b) ? f > 0 ? "right" : "left" : b > 0 ? "bottom" : "top";
}
function vt(c, t, g = "LR", a, s) {
  const d = /* @__PURE__ */ new Map();
  if (!c || !t || !c.ports || c.ports.length === 0)
    return d;
  const r = (s == null ? void 0 : s.direction) || g, e = r === "TB" || r === "BT", i = (s == null ? void 0 : s.mode) || (e ? "strict-flow" : "perimeter-optimized"), f = a ? Array.isArray(a) ? a : Object.values(a) : [], b = {
    left: [],
    right: [],
    top: [],
    bottom: []
  }, h = new Set(
    f.filter((u) => u.targetId === c.id).map((u) => u.targetPortId)
  );
  new Set(
    f.filter((u) => u.sourceId === c.id).map((u) => u.sourcePortId)
  ), c.ports.forEach((u) => {
    let G = u.side || "auto";
    if (G !== "auto") {
      b[G].push(u);
      return;
    }
    if (i === "strict-flow") {
      const L = h.has(u.id) || u.label.toLowerCase().includes("in");
      switch (r) {
        case "BT":
          G = L ? "bottom" : "top";
          break;
        case "TB":
          G = L ? "top" : "bottom";
          break;
        case "RL":
          G = L ? "right" : "left";
          break;
        case "LR":
        default:
          G = L ? "left" : "right";
          break;
      }
    } else
      G = Ve(
        c.id,
        u.id,
        h.has(u.id),
        f,
        s == null ? void 0 : s.nodeLayouts,
        t
      );
    b[G].push(u);
  }), i === "perimeter-optimized" && (s != null && s.nodeLayouts) && We(b, c.id, f, s.nodeLayouts);
  const p = (u, G) => {
    const L = u.length;
    u.forEach((I, o) => {
      let C = 0, n = 0;
      G === "left" || G === "right" ? (n = t.height / (L + 1) * (o + 1), C = G === "left" ? 0 : t.width) : (C = t.width / (L + 1) * (o + 1), n = G === "top" ? 0 : t.height), d.set(I.id, {
        portId: I.id,
        side: G,
        localX: C,
        localY: n,
        worldX: t.x + C,
        worldY: t.y + n
      });
    });
  };
  return p(b.left, "left"), p(b.right, "right"), p(b.top, "top"), p(b.bottom, "bottom"), d;
}
function ie(c) {
  const t = {}, g = (a) => {
    var d;
    const s = c.nodes[a];
    return new Set(((d = s == null ? void 0 : s.ports) == null ? void 0 : d.map((r) => r.id)) || []);
  };
  for (const [a, s] of Object.entries(c.edges)) {
    const d = g(s.sourceId), r = g(s.targetId), e = d.has(s.sourcePortId), i = r.has(s.targetPortId);
    e && i && (t[a] = s);
  }
  return {
    ...c,
    edges: t
  };
}
class Be {
  /**
   * Brandes-Kopf secondary-axis coordinate assignment.
   * Returns top-left secondary-axis coordinates for every node (including dummies).
   */
  static assignBrandesKopf(t) {
    const { layers: g, adjList: a, inAdjList: s, dummyIds: d, getBreadth: r, secondaryGap: e } = t, i = /* @__PURE__ */ new Map();
    if (g.length === 0) return i;
    const f = /* @__PURE__ */ new Map();
    g.forEach((C) => C.forEach((n, l) => f.set(n, l)));
    const b = (C, n) => d.has(C) && d.has(n), h = /* @__PURE__ */ new Set();
    for (let C = 0; C < g.length - 1; C++) {
      const n = g[C], l = g[C + 1];
      let w = 0, H = 0;
      for (let S = 0; S < l.length; S++) {
        const E = l[S];
        let y = null;
        if (d.has(E)) {
          for (const K of s.get(E) || [])
            if (b(K, E)) {
              y = K;
              break;
            }
        }
        if (S === l.length - 1 || y !== null) {
          const K = y !== null ? f.get(y) : n.length - 1;
          for (let A = H; A <= S; A++) {
            const m = l[A];
            for (const Y of s.get(m) || []) {
              const P = f.get(Y);
              P !== void 0 && (P < w || P > K) && !b(Y, m) && h.add(`${Y}->${m}`);
            }
          }
          H = S + 1, w = K;
        }
      }
    }
    const p = (C, n) => h.has(`${C}->${n}`) || h.has(`${n}->${C}`), u = (C, n) => r(C) / 2 + e + r(n) / 2, G = (C, n) => {
      const l = C === "down" ? [...g] : [...g].reverse(), w = n === "left" ? l : l.map((x) => [...x].reverse()), H = C === "down" ? s : a, S = /* @__PURE__ */ new Map(), E = /* @__PURE__ */ new Map();
      w.forEach((x, v) => {
        x.forEach((Q, J) => {
          S.set(Q, J), E.set(Q, v);
        });
      });
      const y = /* @__PURE__ */ new Map(), K = /* @__PURE__ */ new Map();
      for (const x of w)
        for (const v of x)
          y.set(v, v), K.set(v, v);
      for (let x = 1; x < w.length; x++) {
        const v = new Set(w[x - 1]);
        let Q = -1;
        for (const J of w[x]) {
          const It = Array.from(H.get(J) || []).filter(($) => v.has($)).sort(($, _) => S.get($) - S.get(_)), dt = It.length;
          if (dt === 0) continue;
          const U = Math.floor((dt - 1) / 2), ct = Math.floor(dt / 2), Bt = U === ct ? [U] : [U, ct];
          for (const $ of Bt) {
            const _ = It[$], ht = S.get(_);
            if (K.get(J) === J && !p(_, J) && Q < ht) {
              K.set(_, J), y.set(J, y.get(_)), K.set(J, y.get(J)), Q = ht;
              break;
            }
          }
        }
      }
      const A = /* @__PURE__ */ new Map(), m = /* @__PURE__ */ new Map(), Y = /* @__PURE__ */ new Map(), P = /* @__PURE__ */ new Map();
      for (const x of w)
        for (const v of x)
          A.set(v, v), m.set(v, 1 / 0), y.get(v) === v && P.set(v, /* @__PURE__ */ new Set());
      const M = (x) => {
        if (Y.has(x)) return;
        Y.set(x, 0);
        let v = x;
        do {
          const Q = S.get(v);
          if (Q > 0) {
            const J = w[E.get(v)][Q - 1], It = y.get(J);
            M(It), A.get(x) === x && A.set(x, A.get(It));
            const dt = u(J, v);
            Y.set(x, Math.max(Y.get(x), Y.get(It) + dt)), It !== x && P.get(It).add(x);
          }
          v = K.get(v);
        } while (v !== x);
      };
      for (const x of w)
        for (const v of x)
          y.get(v) === v && M(v);
      const N = Array.from(P.keys()), Z = /* @__PURE__ */ new Set(), F = [], V = (x) => {
        if (!Z.has(x)) {
          Z.add(x);
          for (const v of P.get(x) || []) V(v);
          F.push(x);
        }
      };
      for (const x of N) V(x);
      for (const x of F) {
        if (P.get(x).size === 0) continue;
        let v = 1 / 0, Q = x;
        do {
          const J = w[E.get(Q)], It = S.get(Q);
          if (It < J.length - 1) {
            const dt = J[It + 1], U = y.get(dt);
            if (U !== x) {
              const ct = Y.get(U) - Y.get(x) - u(Q, dt);
              v = Math.min(v, ct);
            }
          }
          Q = K.get(Q);
        } while (Q !== x);
        v > 0 && Number.isFinite(v) && (A.get(x) !== x || N.every((J) => !P.get(J).has(x))) && Y.set(x, Y.get(x) + v);
      }
      const W = /* @__PURE__ */ new Map();
      for (const x of w)
        for (const v of x) {
          const Q = Y.get(y.get(v));
          W.set(v, n === "left" ? Q : -Q);
        }
      return W;
    }, L = [
      { centers: G("down", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: G("down", "right"), hDir: "right", minL: 0, maxR: 0 },
      { centers: G("up", "left"), hDir: "left", minL: 0, maxR: 0 },
      { centers: G("up", "right"), hDir: "right", minL: 0, maxR: 0 }
    ];
    let I = 1 / 0, o = L[0];
    for (const C of L) {
      let n = 1 / 0, l = -1 / 0;
      for (const [H, S] of C.centers.entries()) {
        const E = r(H) / 2;
        n = Math.min(n, S - E), l = Math.max(l, S + E);
      }
      C.minL = n, C.maxR = l;
      const w = l - n;
      w < I && (I = w, o = C);
    }
    for (const C of L) {
      const n = C.hDir === "left" ? o.minL - C.minL : o.maxR - C.maxR;
      if (n !== 0)
        for (const [l, w] of C.centers.entries())
          C.centers.set(l, w + n);
    }
    for (const C of g)
      for (const n of C) {
        const l = L.map((H) => H.centers.get(n)).sort((H, S) => H - S), w = (l[1] + l[2]) / 2;
        i.set(n, w - r(n) / 2);
      }
    return i;
  }
  static assignDynamicPortSides(t, g, a) {
    var d, r;
    const s = (e) => g[e] || a[e];
    for (const e of Object.values(t.edges)) {
      const i = s(e.sourceId), f = s(e.targetId);
      if (!i || !f) continue;
      const b = t.nodes[e.sourceId] || t.containers[e.sourceId], h = t.nodes[e.targetId] || t.containers[e.targetId], p = f.x + f.width / 2 - (i.x + i.width / 2), u = f.y + f.height / 2 - (i.y + i.height / 2), G = Math.abs(p) > Math.abs(u) * 1.25, L = (d = b == null ? void 0 : b.ports) == null ? void 0 : d.find((o) => o.id === e.sourcePortId);
      L && (!L.side || L.side === "auto") && (G ? L.side = p >= 0 ? "right" : "left" : L.side = u >= 0 ? "bottom" : "top");
      const I = (r = h == null ? void 0 : h.ports) == null ? void 0 : r.find((o) => o.id === e.targetPortId);
      I && (!I.side || I.side === "auto") && (G ? I.side = p >= 0 ? "left" : "right" : I.side = u >= 0 ? "top" : "bottom");
    }
  }
}
const Ce = 22, de = 18, ce = 38, Ut = 210, re = 36, Qe = 180, Me = 54, le = 260, ae = 160;
class qt {
  static execute(t, g, a) {
    var I;
    const s = {}, d = {}, r = (o) => {
      var l, w, H, S, E;
      const C = !!t.containers[o], n = !!((l = t.containers[o]) != null && l.collapsed);
      return C && n ? { width: Ut, height: re } : C && !n ? {
        width: ((w = a.get(o)) == null ? void 0 : w.width) || le,
        height: ((H = a.get(o)) == null ? void 0 : H.height) || ae
      } : {
        width: ((S = a.get(o)) == null ? void 0 : S.width) || Qe,
        height: ((E = a.get(o)) == null ? void 0 : E.height) || Me
      };
    }, e = /* @__PURE__ */ new Map();
    for (const [o, C] of Object.entries(t.nodes)) {
      const n = C.parentId ?? null;
      e.has(n) || e.set(n, []), e.get(n).push(o);
    }
    for (const [o, C] of Object.entries(t.containers)) {
      const n = C.parentId ?? null;
      e.has(n) || e.set(n, []), e.get(n).push(o);
    }
    const i = qt.getContainerDepths(t), f = Object.keys(t.containers).sort(
      (o, C) => (i.get(C) || 0) - (i.get(o) || 0)
    ), b = /* @__PURE__ */ new Map(), h = /* @__PURE__ */ new Map(), p = (o) => b.has(o) ? b.get(o) : r(o);
    for (const o of f) {
      if (!!((I = t.containers[o]) != null && I.collapsed)) {
        b.set(o, {
          width: Ut,
          height: re
        });
        continue;
      }
      const n = e.get(o) || [];
      if (n.length === 0) {
        b.set(o, {
          width: le,
          height: ae
        });
        continue;
      }
      const l = g.arrange(o, n, t, p);
      for (const S of l.boxes)
        h.set(S.id, S);
      const w = Math.max(l.width + Ce * 2, Ut), H = l.height + ce + de * 2;
      b.set(o, { width: w, height: H });
    }
    const u = e.get(null) || [];
    let G = [];
    u.length > 0 && (G = g.arrange(null, u, t, p).boxes.map((C) => ({
      ...C,
      localX: C.localX + 60,
      localY: C.localY + 60
    })));
    const L = (o, C, n, l, w) => {
      var E;
      const H = !!t.containers[o], S = { id: o, x: C, y: n, width: l, height: w };
      if (H) {
        if (d[o] = S, (E = t.containers[o]) != null && E.collapsed) return;
        const y = C + Ce, K = n + ce + de, A = e.get(o) || [];
        for (const m of A) {
          const Y = h.get(m);
          Y && L(
            m,
            y + Y.localX,
            K + Y.localY,
            Y.width,
            Y.height
          );
        }
      } else
        s[o] = S;
    };
    for (const o of G)
      L(o.id, o.localX, o.localY, o.width, o.height);
    return Be.assignDynamicPortSides(t, s, d), { nodes: s, containers: d };
  }
  static getContainerDepths(t) {
    const g = /* @__PURE__ */ new Map(), a = (s) => {
      var e;
      if (g.has(s)) return g.get(s);
      const d = (e = t.containers[s]) == null ? void 0 : e.parentId;
      if (!d || !t.containers[d])
        return g.set(s, 0), 0;
      const r = 1 + a(d);
      return g.set(s, r), r;
    };
    for (const s of Object.keys(t.containers))
      a(s);
    return g;
  }
}
class te {
  static decouple(t, g) {
    const a = Object.values(t.edges).filter(
      (s) => g.has(s.sourceId) && g.has(s.targetId)
    );
    return te.decoupleSubgraph(Array.from(g), a);
  }
  static decoupleSubgraph(t, g) {
    const a = new Set(t), s = /* @__PURE__ */ new Map();
    for (const f of t)
      s.set(f, /* @__PURE__ */ new Set());
    for (const f of g)
      f.sourceId !== f.targetId && a.has(f.sourceId) && a.has(f.targetId) && s.get(f.sourceId).add(f.targetId);
    const d = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set(), e = /* @__PURE__ */ new Set(), i = (f) => {
      d.add(f), r.add(f);
      const b = Array.from(s.get(f) || []);
      for (const h of b)
        d.has(h) ? r.has(h) && (s.get(f).delete(h), s.get(h).add(f), e.add(`${f}->${h}`)) : i(h);
      r.delete(f);
    };
    for (const f of t)
      d.has(f) || i(f);
    return {
      adjList: s,
      reversedEdges: e,
      allEntityIds: [...t]
    };
  }
}
class Te {
  static assignLayers(t, g, a = "asap") {
    var r;
    const s = /* @__PURE__ */ new Map();
    if (a === "alap") {
      const e = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
      for (const p of t)
        e.set(p, 0), i.set(p, []);
      for (const [p, u] of g.entries()) {
        e.set(p, u.size);
        for (const G of u)
          (r = i.get(G)) == null || r.push(p);
      }
      const f = /* @__PURE__ */ new Map(), b = t.filter((p) => (e.get(p) || 0) === 0);
      for (const p of b) f.set(p, 0);
      for (; b.length > 0; ) {
        const p = b.shift(), u = f.get(p) || 0;
        for (const G of i.get(p) || []) {
          f.set(G, Math.max(f.get(G) || 0, u + 1));
          const L = (e.get(G) || 1) - 1;
          e.set(G, L), L === 0 && b.push(G);
        }
      }
      let h = 0;
      for (const p of f.values()) h = Math.max(h, p);
      for (const p of t) {
        const u = f.get(p) ?? h;
        s.set(p, h - u);
      }
    } else {
      const e = /* @__PURE__ */ new Map();
      for (const f of t) e.set(f, 0);
      for (const f of g.values())
        for (const b of f)
          e.set(b, (e.get(b) || 0) + 1);
      const i = [];
      for (const f of t)
        (e.get(f) || 0) === 0 && (s.set(f, 0), i.push(f));
      for (; i.length > 0; ) {
        const f = i.shift(), b = s.get(f) || 0;
        for (const h of g.get(f) || []) {
          s.set(h, Math.max(s.get(h) ?? 0, b + 1));
          const p = (e.get(h) || 1) - 1;
          e.set(h, p), p === 0 && i.push(h);
        }
      }
      for (const f of t)
        s.has(f) || s.set(f, 0);
    }
    const d = /* @__PURE__ */ new Map();
    for (const [e, i] of s.entries())
      d.has(i) || d.set(i, []), d.get(i).push(e);
    return d;
  }
}
class nt {
  static minimizeCrossings(t, g, a = 6, s) {
    const d = Array.from(t.keys()).sort((u, G) => u - G);
    if (d.length <= 1) return t;
    const r = /* @__PURE__ */ new Map();
    for (const [u, G] of g.entries())
      for (const L of G)
        r.has(L) || r.set(L, /* @__PURE__ */ new Set()), r.get(L).add(u);
    const e = (u) => {
      const G = /* @__PURE__ */ new Map();
      for (const [L, I] of u.entries()) G.set(L, [...I]);
      return G;
    }, i = (u, G) => {
      for (let L = 0; L < G; L++) {
        for (let I = 1; I < d.length; I++) {
          const o = u.get(d[I - 1]), C = u.get(d[I]), n = /* @__PURE__ */ new Map();
          o.forEach((l, w) => n.set(l, w)), nt.sortLayerNodes(C, r, n, s), nt.transposeLayer(C, n, r, !0, s);
        }
        for (let I = d.length - 2; I >= 0; I--) {
          const o = u.get(d[I + 1]), C = u.get(d[I]), n = /* @__PURE__ */ new Map();
          o.forEach((l, w) => n.set(l, w)), nt.sortLayerNodes(C, g, n, s), nt.transposeLayer(C, n, g, !1, s);
        }
      }
    };
    let f = e(t), b = nt.countTotalCrossings(f, d, g);
    if (b === 0) return f;
    const h = e(f);
    i(h, a);
    const p = nt.countTotalCrossings(h, d, g);
    if (p < b && (f = e(h), b = p), b === 0) return f;
    for (let u = 0; u < d.length && b > 0; u++) {
      const G = d[u], L = f.get(G);
      for (let I = 0; I < L.length - 1 && b > 0; I++) {
        if (!nt.canSwap(L[I], L[I + 1], s)) continue;
        const o = e(f), C = o.get(G);
        [C[I], C[I + 1]] = [C[I + 1], C[I]];
        const n = nt.countLocalCrossings(f, d, u, g, r);
        if (nt.countLocalCrossings(o, d, u, g, r) > n) continue;
        i(o, 4);
        const w = nt.countTotalCrossings(o, d, g);
        if (w < b) {
          f = e(o), b = w, u = -1;
          break;
        }
      }
    }
    return f;
  }
  static canSwap(t, g, a) {
    var r, e, i, f;
    if (!a || Object.keys(a.containers).length === 0) return !0;
    const s = ((r = a.nodes[t]) == null ? void 0 : r.parentId) ?? ((e = a.containers[t]) == null ? void 0 : e.parentId) ?? null, d = ((i = a.nodes[g]) == null ? void 0 : i.parentId) ?? ((f = a.containers[g]) == null ? void 0 : f.parentId) ?? null;
    return s === d;
  }
  static transposeLayer(t, g, a, s, d) {
    let r = !0;
    for (; r; ) {
      r = !1;
      for (let e = 0; e < t.length - 1; e++) {
        const i = t[e], f = t[e + 1];
        if (!nt.canSwap(i, f, d)) continue;
        const b = nt.pairCrossings(i, f, a, g);
        nt.pairCrossings(f, i, a, g) < b && (t[e] = f, t[e + 1] = i, r = !0);
      }
    }
  }
  static pairCrossings(t, g, a, s) {
    const d = [];
    for (const i of a.get(t) || []) {
      const f = s.get(i);
      f !== void 0 && d.push(f);
    }
    const r = [];
    for (const i of a.get(g) || []) {
      const f = s.get(i);
      f !== void 0 && r.push(f);
    }
    let e = 0;
    for (const i of d)
      for (const f of r)
        i > f && e++;
    return e;
  }
  static countLocalCrossings(t, g, a, s, d) {
    let r = 0;
    return a > 0 && (r += nt.countBilayerCrossings(
      t.get(g[a - 1]),
      t.get(g[a]),
      s
    )), a < g.length - 1 && (r += nt.countBilayerCrossings(
      t.get(g[a]),
      t.get(g[a + 1]),
      s
    )), r;
  }
  static countTotalCrossings(t, g, a) {
    let s = 0;
    for (let d = 0; d < g.length - 1; d++)
      s += nt.countBilayerCrossings(
        t.get(g[d]),
        t.get(g[d + 1]),
        a
      );
    return s;
  }
  static countBilayerCrossings(t, g, a) {
    const s = /* @__PURE__ */ new Map();
    g.forEach((e, i) => s.set(e, i));
    const d = [];
    t.forEach((e, i) => {
      for (const f of a.get(e) || []) {
        const b = s.get(f);
        b !== void 0 && d.push([i, b]);
      }
    }), d.sort((e, i) => e[0] !== i[0] ? e[0] - i[0] : e[1] - i[1]);
    let r = 0;
    for (let e = 0; e < d.length; e++)
      for (let i = e + 1; i < d.length; i++)
        d[i][1] < d[e][1] && r++;
    return r;
  }
  static sortLayerNodes(t, g, a, s) {
    var b, h, p;
    const d = /* @__PURE__ */ new Map();
    if (t.forEach((u, G) => d.set(u, G)), !s || Object.keys(s.containers).length === 0) {
      const u = /* @__PURE__ */ new Map();
      for (const G of t)
        u.set(G, nt.getBarycenter(G, g, a, d.get(G)));
      t.sort((G, L) => u.get(G) - u.get(L) || d.get(G) - d.get(L));
      return;
    }
    const r = /* @__PURE__ */ new Map();
    for (const u of t)
      r.set(
        u,
        nt.getBarycenter(u, g, a, d.get(u))
      );
    const e = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Map();
    for (const u of t) {
      const G = r.get(u) ?? 0;
      let L = ((b = s.nodes[u]) == null ? void 0 : b.parentId) ?? ((h = s.containers[u]) == null ? void 0 : h.parentId);
      for (; L; )
        e.set(L, (e.get(L) || 0) + G), i.set(L, (i.get(L) || 0) + 1), L = (p = s.containers[L]) == null ? void 0 : p.parentId;
    }
    const f = (u) => {
      if (s.containers[u]) {
        const G = i.get(u) || 0;
        return G === 0 ? 0 : (e.get(u) || 0) / G;
      }
      return r.get(u) ?? 0;
    };
    t.sort((u, G) => {
      const L = nt.getAncestorPath(u, s), I = nt.getAncestorPath(G, s);
      let o = 0;
      for (; o < L.length && o < I.length && L[o] === I[o]; )
        o++;
      const C = L[o] ?? u, n = I[o] ?? G, l = f(C) - f(n);
      return Math.abs(l) > 1e-5 ? l : d.get(u) - d.get(G) || C.localeCompare(n);
    });
  }
  static getAncestorPath(t, g) {
    var d, r, e;
    const a = [t];
    let s = ((d = g.nodes[t]) == null ? void 0 : d.parentId) ?? ((r = g.containers[t]) == null ? void 0 : r.parentId);
    for (; s; )
      a.unshift(s), s = (e = g.containers[s]) == null ? void 0 : e.parentId;
    return a;
  }
  static getBarycenter(t, g, a, s) {
    const d = g.get(t);
    if (!d || d.size === 0) return s;
    let r = 0, e = 0;
    for (const i of d)
      a.has(i) && (r += a.get(i), e++);
    return e === 0 ? s : r / e;
  }
}
const Re = 70, $t = 28;
class Fe {
  constructor(t = {}) {
    this.options = t;
  }
  arrange(t, g, a, s) {
    if (g.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const d = this.options.direction ?? "TB", r = d === "TB" || d === "BT", e = d === "BT" || d === "RL", i = new Set(g), f = [], b = /* @__PURE__ */ new Set();
    for (const N of Object.values(a.edges)) {
      const Z = this.resolveToDirectChild(N.sourceId, i, a), F = this.resolveToDirectChild(N.targetId, i, a);
      if (Z && F && Z !== F) {
        const V = `${Z}->${F}`;
        b.has(V) || (b.add(V), f.push({ sourceId: Z, targetId: F }));
      }
    }
    const { adjList: h } = te.decoupleSubgraph(g, f), p = Te.assignLayers(g, h, e ? "alap" : "asap"), u = /* @__PURE__ */ new Map();
    for (const [N, Z] of p.entries())
      for (const F of Z) u.set(F, N);
    const G = /* @__PURE__ */ new Set(), L = /* @__PURE__ */ new Map(), I = /* @__PURE__ */ new Map(), o = (N) => {
      L.has(N) || L.set(N, /* @__PURE__ */ new Set()), I.has(N) || I.set(N, /* @__PURE__ */ new Set());
    };
    for (const N of g) o(N);
    let C = 0;
    for (const [N, Z] of h.entries()) {
      const F = u.get(N);
      for (const V of Z) {
        const W = u.get(V);
        if (W - F <= 1)
          L.get(N).add(V), I.get(V).add(N);
        else {
          let x = N;
          const v = C++;
          for (let Q = F + 1; Q < W; Q++) {
            const J = `__dummy_${v}_${Q}`;
            G.add(J), o(J), p.has(Q) || p.set(Q, []), p.get(Q).push(J), u.set(J, Q), L.get(x).add(J), I.get(J).add(x), x = J;
          }
          L.get(x).add(V), I.get(V).add(x);
        }
      }
    }
    const n = nt.minimizeCrossings(p, L, 6), l = Array.from(n.keys()).sort((N, Z) => N - Z), w = l.map((N) => n.get(N)), H = Math.max(0, (this.options.channelSpacing ?? $t) - $t), S = (N) => {
      if (G.has(N)) return H;
      const Z = s(N);
      return r ? Z.width : Z.height;
    }, E = Be.assignBrandesKopf({
      layers: w,
      adjList: L,
      inAdjList: I,
      dummyIds: G,
      getBreadth: S,
      secondaryGap: $t
    });
    let y = 1 / 0;
    for (const N of g) {
      const Z = E.get(N);
      Z !== void 0 && (y = Math.min(y, Z));
    }
    const K = Number.isFinite(y) && y !== 0 ? -y : 0, A = e ? [...l].reverse() : l, m = [];
    let Y = 0;
    for (const N of A) {
      const Z = (n.get(N) || []).filter((V) => !G.has(V));
      if (Z.length === 0) continue;
      let F = 0;
      for (const V of Z) {
        const W = s(V), x = r ? W.height : W.width, v = (E.get(V) ?? 0) + K;
        m.push({
          id: V,
          localX: r ? v : Y,
          localY: r ? Y : v,
          width: W.width,
          height: W.height
        }), F = Math.max(F, x);
      }
      Y += F + Re;
    }
    const P = Math.max(...m.map((N) => N.localX + N.width), 0), M = Math.max(...m.map((N) => N.localY + N.height), 0);
    return { width: P, height: M, boxes: m };
  }
  resolveToDirectChild(t, g, a) {
    var d, r;
    let s = t;
    for (; s; ) {
      if (g.has(s)) return s;
      s = ((d = a.nodes[s]) == null ? void 0 : d.parentId) ?? ((r = a.containers[s]) == null ? void 0 : r.parentId) ?? null;
    }
    return null;
  }
}
const bt = 32, Ae = 24;
class Oe {
  constructor(t = 1.55) {
    this.targetAspect = t;
  }
  arrange(t, g, a, s) {
    if (g.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const d = g.map((e) => {
      const i = s(e);
      return { id: e, width: i.width, height: i.height };
    }), r = this.findBestTightPacking(d, this.targetAspect);
    return { width: r.width, height: r.height, boxes: r.boxes };
  }
  findBestTightPacking(t, g) {
    if (t.length === 1)
      return {
        width: t[0].width,
        height: t[0].height,
        boxes: [{ id: t[0].id, localX: 0, localY: 0, width: t[0].width, height: t[0].height }],
        score: 0
      };
    const a = t.reduce((h, p) => h + p.width * p.height, 0), s = Math.max(...t.map((h) => h.width)), d = [...t].sort((h, p) => p.width - h.width), r = /* @__PURE__ */ new Set(), e = t.reduce((h, p) => h + p.width, 0) + (t.length - 1) * bt;
    r.add(e), r.add(s);
    const i = Math.max(s, Math.sqrt(a * g));
    r.add(i), r.add(i * 0.85), r.add(i * 1.15);
    const f = Math.min(t.length, 6);
    for (let h = 2; h <= f; h++) {
      let p = 0;
      for (let u = 0; u < h && u < d.length; u++)
        p += d[u].width;
      p += (h - 1) * bt, p >= s && r.add(p);
    }
    let b = null;
    for (const h of r) {
      const p = this.simulateSkylinePacking(t, h), u = p.width * p.height, G = Math.max(0, u - a), L = p.width / Math.max(1, p.height), I = Math.abs(Math.log(L / g)), o = G / a * 2 + I * 0.25;
      p.score = o, (!b || o < b.score) && (b = p);
    }
    return b;
  }
  simulateSkylinePacking(t, g) {
    const a = [...t].sort((i, f) => f.height - i.height), s = [{ x: 0, width: g, y: 0 }], d = [];
    for (const i of a) {
      let f = 1 / 0, b = -1;
      for (let o = 0; o < s.length; o++) {
        if (s[o].x + i.width > g) continue;
        let n = 0, l = 0;
        for (let w = o; w < s.length && l < i.width; w++)
          n = Math.max(n, s[w].y), l += s[w].width;
        n < f && (f = n, b = o);
      }
      if (b === -1) {
        const o = Math.max(...s.map((n) => n.y)), C = o === 0 ? 0 : o + Ae;
        d.push({ id: i.id, localX: 0, localY: C, width: i.width, height: i.height }), s.length = 0, s.push({ x: 0, width: i.width + bt, y: C + i.height }), g > i.width + bt && s.push({
          x: i.width + bt,
          width: g - (i.width + bt),
          y: 0
        });
        continue;
      }
      const h = s[b].x, p = f === 0 ? 0 : f + Ae;
      d.push({ id: i.id, localX: h, localY: p, width: i.width, height: i.height });
      const u = i.width + bt, G = p + i.height, L = { x: h, width: u, y: G }, I = [];
      for (const o of s)
        o.x + o.width <= h || o.x >= h + u ? I.push(o) : (o.x < h && I.push({ x: o.x, width: h - o.x, y: o.y }), o.x + o.width > h + u && I.push({
          x: h + u,
          width: o.x + o.width - (h + u),
          y: o.y
        }));
      I.push(L), I.sort((o, C) => o.x - C.x), s.length = 0, s.push(...I);
    }
    const r = Math.max(...d.map((i) => i.localX + i.width), 0), e = Math.max(...d.map((i) => i.localY + i.height), 0);
    return { width: r, height: e, boxes: d, score: 0 };
  }
}
function ue(c, t, g) {
  var d, r;
  let a = c, s = null;
  for (; a; )
    g.has(a) && (s = a), a = ((d = t.nodes[a]) == null ? void 0 : d.parentId) ?? ((r = t.containers[a]) == null ? void 0 : r.parentId) ?? void 0;
  return s ?? c;
}
class ze {
  async execute(t, g, a) {
    const s = Object.values(t.containers), d = new Set(
      s.filter((h) => !!h.collapsed).map((h) => h.id)
    ), r = {};
    for (const [h, p] of Object.entries(t.edges)) {
      const u = ue(p.sourceId, t, d), G = ue(p.targetId, t, d);
      u !== G && (r[h] = {
        ...p,
        sourceId: u,
        targetId: G
      });
    }
    const e = {
      ...t,
      edges: r
    }, i = Object.keys(t.containers).length, b = (a != null && a.mode && a.mode !== "auto" ? a.mode : i > 0 ? "concurrent" : "flow") === "concurrent" ? new Oe((a == null ? void 0 : a.aspectRatio) ?? 1.55) : new Fe(a);
    return qt.execute(e, b, g);
  }
}
const he = "Y2xhc3MgaXQgewogIC8qKgogICAqIEJyYW5kZXMtS29wZiBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlIGFzc2lnbm1lbnQuCiAgICogUmV0dXJucyB0b3AtbGVmdCBzZWNvbmRhcnktYXhpcyBjb29yZGluYXRlcyBmb3IgZXZlcnkgbm9kZSAoaW5jbHVkaW5nIGR1bW1pZXMpLgogICAqLwogIHN0YXRpYyBhc3NpZ25CcmFuZGVzS29wZih0KSB7CiAgICBjb25zdCB7IGxheWVyczogYSwgYWRqTGlzdDogaSwgaW5BZGpMaXN0OiBlLCBkdW1teUlkczogbywgZ2V0QnJlYWR0aDogZiwgc2Vjb25kYXJ5R2FwOiBzIH0gPSB0LCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGlmIChhLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG47CiAgICBjb25zdCBjID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGEuZm9yRWFjaCgoaCkgPT4gaC5mb3JFYWNoKCh1LCBJKSA9PiBjLnNldCh1LCBJKSkpOwogICAgY29uc3QgbSA9IChoLCB1KSA9PiBvLmhhcyhoKSAmJiBvLmhhcyh1KSwgZCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCk7CiAgICBmb3IgKGxldCBoID0gMDsgaCA8IGEubGVuZ3RoIC0gMTsgaCsrKSB7CiAgICAgIGNvbnN0IHUgPSBhW2hdLCBJID0gYVtoICsgMV07CiAgICAgIGxldCBBID0gMCwgTCA9IDA7CiAgICAgIGZvciAobGV0IHYgPSAwOyB2IDwgSS5sZW5ndGg7IHYrKykgewogICAgICAgIGNvbnN0IFQgPSBJW3ZdOwogICAgICAgIGxldCBrID0gbnVsbDsKICAgICAgICBpZiAoby5oYXMoVCkpIHsKICAgICAgICAgIGZvciAoY29uc3QgTyBvZiBlLmdldChUKSB8fCBbXSkKICAgICAgICAgICAgaWYgKG0oTywgVCkpIHsKICAgICAgICAgICAgICBrID0gTzsKICAgICAgICAgICAgICBicmVhazsKICAgICAgICAgICAgfQogICAgICAgIH0KICAgICAgICBpZiAodiA9PT0gSS5sZW5ndGggLSAxIHx8IGsgIT09IG51bGwpIHsKICAgICAgICAgIGNvbnN0IE8gPSBrICE9PSBudWxsID8gYy5nZXQoaykgOiB1Lmxlbmd0aCAtIDE7CiAgICAgICAgICBmb3IgKGxldCBOID0gTDsgTiA8PSB2OyBOKyspIHsKICAgICAgICAgICAgY29uc3QgWSA9IElbTl07CiAgICAgICAgICAgIGZvciAoY29uc3QgQyBvZiBlLmdldChZKSB8fCBbXSkgewogICAgICAgICAgICAgIGNvbnN0IEggPSBjLmdldChDKTsKICAgICAgICAgICAgICBIICE9PSB2b2lkIDAgJiYgKEggPCBBIHx8IEggPiBPKSAmJiAhbShDLCBZKSAmJiBkLmFkZChgJHtDfS0+JHtZfWApOwogICAgICAgICAgICB9CiAgICAgICAgICB9CiAgICAgICAgICBMID0gdiArIDEsIEEgPSBPOwogICAgICAgIH0KICAgICAgfQogICAgfQogICAgY29uc3QgZyA9IChoLCB1KSA9PiBkLmhhcyhgJHtofS0+JHt1fWApIHx8IGQuaGFzKGAke3V9LT4ke2h9YCksIGwgPSAoaCwgdSkgPT4gZihoKSAvIDIgKyBzICsgZih1KSAvIDIsIHcgPSAoaCwgdSkgPT4gewogICAgICBjb25zdCBJID0gaCA9PT0gImRvd24iID8gWy4uLmFdIDogWy4uLmFdLnJldmVyc2UoKSwgQSA9IHUgPT09ICJsZWZ0IiA/IEkgOiBJLm1hcCgoeSkgPT4gWy4uLnldLnJldmVyc2UoKSksIEwgPSBoID09PSAiZG93biIgPyBlIDogaSwgdiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIFQgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBBLmZvckVhY2goKHksIE0pID0+IHsKICAgICAgICB5LmZvckVhY2goKGIsIEIpID0+IHsKICAgICAgICAgIHYuc2V0KGIsIEIpLCBULnNldChiLCBNKTsKICAgICAgICB9KTsKICAgICAgfSk7CiAgICAgIGNvbnN0IGsgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBPID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCB5IG9mIEEpCiAgICAgICAgZm9yIChjb25zdCBNIG9mIHkpCiAgICAgICAgICBrLnNldChNLCBNKSwgTy5zZXQoTSwgTSk7CiAgICAgIGZvciAobGV0IHkgPSAxOyB5IDwgQS5sZW5ndGg7IHkrKykgewogICAgICAgIGNvbnN0IE0gPSBuZXcgU2V0KEFbeSAtIDFdKTsKICAgICAgICBsZXQgYiA9IC0xOwogICAgICAgIGZvciAoY29uc3QgQiBvZiBBW3ldKSB7CiAgICAgICAgICBjb25zdCBqID0gQXJyYXkuZnJvbShMLmdldChCKSB8fCBbXSkuZmlsdGVyKChVKSA9PiBNLmhhcyhVKSkuc29ydCgoVSwgXykgPT4gdi5nZXQoVSkgLSB2LmdldChfKSksIFggPSBqLmxlbmd0aDsKICAgICAgICAgIGlmIChYID09PSAwKSBjb250aW51ZTsKICAgICAgICAgIGNvbnN0IEYgPSBNYXRoLmZsb29yKChYIC0gMSkgLyAyKSwgSyA9IE1hdGguZmxvb3IoWCAvIDIpLCBmdCA9IEYgPT09IEsgPyBbRl0gOiBbRiwgS107CiAgICAgICAgICBmb3IgKGNvbnN0IFUgb2YgZnQpIHsKICAgICAgICAgICAgY29uc3QgXyA9IGpbVV0sIHogPSB2LmdldChfKTsKICAgICAgICAgICAgaWYgKE8uZ2V0KEIpID09PSBCICYmICFnKF8sIEIpICYmIGIgPCB6KSB7CiAgICAgICAgICAgICAgTy5zZXQoXywgQiksIGsuc2V0KEIsIGsuZ2V0KF8pKSwgTy5zZXQoQiwgay5nZXQoQikpLCBiID0gejsKICAgICAgICAgICAgICBicmVhazsKICAgICAgICAgICAgfQogICAgICAgICAgfQogICAgICAgIH0KICAgICAgfQogICAgICBjb25zdCBOID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgWSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIEMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBIID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCB5IG9mIEEpCiAgICAgICAgZm9yIChjb25zdCBNIG9mIHkpCiAgICAgICAgICBOLnNldChNLCBNKSwgWS5zZXQoTSwgMSAvIDApLCBrLmdldChNKSA9PT0gTSAmJiBILnNldChNLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKTsKICAgICAgY29uc3QgcSA9ICh5KSA9PiB7CiAgICAgICAgaWYgKEMuaGFzKHkpKSByZXR1cm47CiAgICAgICAgQy5zZXQoeSwgMCk7CiAgICAgICAgbGV0IE0gPSB5OwogICAgICAgIGRvIHsKICAgICAgICAgIGNvbnN0IGIgPSB2LmdldChNKTsKICAgICAgICAgIGlmIChiID4gMCkgewogICAgICAgICAgICBjb25zdCBCID0gQVtULmdldChNKV1bYiAtIDFdLCBqID0gay5nZXQoQik7CiAgICAgICAgICAgIHEoaiksIE4uZ2V0KHkpID09PSB5ICYmIE4uc2V0KHksIE4uZ2V0KGopKTsKICAgICAgICAgICAgY29uc3QgWCA9IGwoQiwgTSk7CiAgICAgICAgICAgIEMuc2V0KHksIE1hdGgubWF4KEMuZ2V0KHkpLCBDLmdldChqKSArIFgpKSwgaiAhPT0geSAmJiBILmdldChqKS5hZGQoeSk7CiAgICAgICAgICB9CiAgICAgICAgICBNID0gTy5nZXQoTSk7CiAgICAgICAgfSB3aGlsZSAoTSAhPT0geSk7CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgeSBvZiBBKQogICAgICAgIGZvciAoY29uc3QgTSBvZiB5KQogICAgICAgICAgay5nZXQoTSkgPT09IE0gJiYgcShNKTsKICAgICAgY29uc3QgUyA9IEFycmF5LmZyb20oSC5rZXlzKCkpLCBQID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgUiA9IFtdLCBFID0gKHkpID0+IHsKICAgICAgICBpZiAoIVAuaGFzKHkpKSB7CiAgICAgICAgICBQLmFkZCh5KTsKICAgICAgICAgIGZvciAoY29uc3QgTSBvZiBILmdldCh5KSB8fCBbXSkgRShNKTsKICAgICAgICAgIFIucHVzaCh5KTsKICAgICAgICB9CiAgICAgIH07CiAgICAgIGZvciAoY29uc3QgeSBvZiBTKSBFKHkpOwogICAgICBmb3IgKGNvbnN0IHkgb2YgUikgewogICAgICAgIGlmIChILmdldCh5KS5zaXplID09PSAwKSBjb250aW51ZTsKICAgICAgICBsZXQgTSA9IDEgLyAwLCBiID0geTsKICAgICAgICBkbyB7CiAgICAgICAgICBjb25zdCBCID0gQVtULmdldChiKV0sIGogPSB2LmdldChiKTsKICAgICAgICAgIGlmIChqIDwgQi5sZW5ndGggLSAxKSB7CiAgICAgICAgICAgIGNvbnN0IFggPSBCW2ogKyAxXSwgRiA9IGsuZ2V0KFgpOwogICAgICAgICAgICBpZiAoRiAhPT0geSkgewogICAgICAgICAgICAgIGNvbnN0IEsgPSBDLmdldChGKSAtIEMuZ2V0KHkpIC0gbChiLCBYKTsKICAgICAgICAgICAgICBNID0gTWF0aC5taW4oTSwgSyk7CiAgICAgICAgICAgIH0KICAgICAgICAgIH0KICAgICAgICAgIGIgPSBPLmdldChiKTsKICAgICAgICB9IHdoaWxlIChiICE9PSB5KTsKICAgICAgICBNID4gMCAmJiBOdW1iZXIuaXNGaW5pdGUoTSkgJiYgKE4uZ2V0KHkpICE9PSB5IHx8IFMuZXZlcnkoKEIpID0+ICFILmdldChCKS5oYXMoeSkpKSAmJiBDLnNldCh5LCBDLmdldCh5KSArIE0pOwogICAgICB9CiAgICAgIGNvbnN0IFcgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IHkgb2YgQSkKICAgICAgICBmb3IgKGNvbnN0IE0gb2YgeSkgewogICAgICAgICAgY29uc3QgYiA9IEMuZ2V0KGsuZ2V0KE0pKTsKICAgICAgICAgIFcuc2V0KE0sIHUgPT09ICJsZWZ0IiA/IGIgOiAtYik7CiAgICAgICAgfQogICAgICByZXR1cm4gVzsKICAgIH0sIHAgPSBbCiAgICAgIHsgY2VudGVyczogdygiZG93biIsICJsZWZ0IiksIGhEaXI6ICJsZWZ0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IHcoImRvd24iLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9LAogICAgICB7IGNlbnRlcnM6IHcoInVwIiwgImxlZnQiKSwgaERpcjogImxlZnQiLCBtaW5MOiAwLCBtYXhSOiAwIH0sCiAgICAgIHsgY2VudGVyczogdygidXAiLCAicmlnaHQiKSwgaERpcjogInJpZ2h0IiwgbWluTDogMCwgbWF4UjogMCB9CiAgICBdOwogICAgbGV0IHggPSAxIC8gMCwgciA9IHBbMF07CiAgICBmb3IgKGNvbnN0IGggb2YgcCkgewogICAgICBsZXQgdSA9IDEgLyAwLCBJID0gLTEgLyAwOwogICAgICBmb3IgKGNvbnN0IFtMLCB2XSBvZiBoLmNlbnRlcnMuZW50cmllcygpKSB7CiAgICAgICAgY29uc3QgVCA9IGYoTCkgLyAyOwogICAgICAgIHUgPSBNYXRoLm1pbih1LCB2IC0gVCksIEkgPSBNYXRoLm1heChJLCB2ICsgVCk7CiAgICAgIH0KICAgICAgaC5taW5MID0gdSwgaC5tYXhSID0gSTsKICAgICAgY29uc3QgQSA9IEkgLSB1OwogICAgICBBIDwgeCAmJiAoeCA9IEEsIHIgPSBoKTsKICAgIH0KICAgIGZvciAoY29uc3QgaCBvZiBwKSB7CiAgICAgIGNvbnN0IHUgPSBoLmhEaXIgPT09ICJsZWZ0IiA/IHIubWluTCAtIGgubWluTCA6IHIubWF4UiAtIGgubWF4UjsKICAgICAgaWYgKHUgIT09IDApCiAgICAgICAgZm9yIChjb25zdCBbSSwgQV0gb2YgaC5jZW50ZXJzLmVudHJpZXMoKSkKICAgICAgICAgIGguY2VudGVycy5zZXQoSSwgQSArIHUpOwogICAgfQogICAgZm9yIChjb25zdCBoIG9mIGEpCiAgICAgIGZvciAoY29uc3QgdSBvZiBoKSB7CiAgICAgICAgY29uc3QgSSA9IHAubWFwKChMKSA9PiBMLmNlbnRlcnMuZ2V0KHUpKS5zb3J0KChMLCB2KSA9PiBMIC0gdiksIEEgPSAoSVsxXSArIElbMl0pIC8gMjsKICAgICAgICBuLnNldCh1LCBBIC0gZih1KSAvIDIpOwogICAgICB9CiAgICByZXR1cm4gbjsKICB9CiAgc3RhdGljIGFzc2lnbkR5bmFtaWNQb3J0U2lkZXModCwgYSwgaSkgewogICAgdmFyIG8sIGY7CiAgICBjb25zdCBlID0gKHMpID0+IGFbc10gfHwgaVtzXTsKICAgIGZvciAoY29uc3QgcyBvZiBPYmplY3QudmFsdWVzKHQuZWRnZXMpKSB7CiAgICAgIGNvbnN0IG4gPSBlKHMuc291cmNlSWQpLCBjID0gZShzLnRhcmdldElkKTsKICAgICAgaWYgKCFuIHx8ICFjKSBjb250aW51ZTsKICAgICAgY29uc3QgbSA9IHQubm9kZXNbcy5zb3VyY2VJZF0gfHwgdC5jb250YWluZXJzW3Muc291cmNlSWRdLCBkID0gdC5ub2Rlc1tzLnRhcmdldElkXSB8fCB0LmNvbnRhaW5lcnNbcy50YXJnZXRJZF0sIGcgPSBjLnggKyBjLndpZHRoIC8gMiAtIChuLnggKyBuLndpZHRoIC8gMiksIGwgPSBjLnkgKyBjLmhlaWdodCAvIDIgLSAobi55ICsgbi5oZWlnaHQgLyAyKSwgdyA9IE1hdGguYWJzKGcpID4gTWF0aC5hYnMobCkgKiAxLjI1LCBwID0gKG8gPSBtID09IG51bGwgPyB2b2lkIDAgOiBtLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogby5maW5kKChyKSA9PiByLmlkID09PSBzLnNvdXJjZVBvcnRJZCk7CiAgICAgIHAgJiYgKCFwLnNpZGUgfHwgcC5zaWRlID09PSAiYXV0byIpICYmICh3ID8gcC5zaWRlID0gZyA+PSAwID8gInJpZ2h0IiA6ICJsZWZ0IiA6IHAuc2lkZSA9IGwgPj0gMCA/ICJib3R0b20iIDogInRvcCIpOwogICAgICBjb25zdCB4ID0gKGYgPSBkID09IG51bGwgPyB2b2lkIDAgOiBkLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogZi5maW5kKChyKSA9PiByLmlkID09PSBzLnRhcmdldFBvcnRJZCk7CiAgICAgIHggJiYgKCF4LnNpZGUgfHwgeC5zaWRlID09PSAiYXV0byIpICYmICh3ID8geC5zaWRlID0gZyA+PSAwID8gImxlZnQiIDogInJpZ2h0IiA6IHguc2lkZSA9IGwgPj0gMCA/ICJ0b3AiIDogImJvdHRvbSIpOwogICAgfQogIH0KfQpjb25zdCB0dCA9IDIyLCBldCA9IDE4LCBvdCA9IDM4LCBWID0gMjEwLCBudCA9IDM2LCBsdCA9IDE4MCwgZHQgPSA1NCwgc3QgPSAyNjAsIGN0ID0gMTYwOwpjbGFzcyBRIHsKICBzdGF0aWMgZXhlY3V0ZSh0LCBhLCBpKSB7CiAgICB2YXIgeDsKICAgIGNvbnN0IGUgPSB7fSwgbyA9IHt9LCBmID0gKHIpID0+IHsKICAgICAgdmFyIEksIEEsIEwsIHYsIFQ7CiAgICAgIGNvbnN0IGggPSAhIXQuY29udGFpbmVyc1tyXSwgdSA9ICEhKChJID0gdC5jb250YWluZXJzW3JdKSAhPSBudWxsICYmIEkuY29sbGFwc2VkKTsKICAgICAgcmV0dXJuIGggJiYgdSA/IHsgd2lkdGg6IFYsIGhlaWdodDogbnQgfSA6IGggJiYgIXUgPyB7CiAgICAgICAgd2lkdGg6ICgoQSA9IGkuZ2V0KHIpKSA9PSBudWxsID8gdm9pZCAwIDogQS53aWR0aCkgfHwgc3QsCiAgICAgICAgaGVpZ2h0OiAoKEwgPSBpLmdldChyKSkgPT0gbnVsbCA/IHZvaWQgMCA6IEwuaGVpZ2h0KSB8fCBjdAogICAgICB9IDogewogICAgICAgIHdpZHRoOiAoKHYgPSBpLmdldChyKSkgPT0gbnVsbCA/IHZvaWQgMCA6IHYud2lkdGgpIHx8IGx0LAogICAgICAgIGhlaWdodDogKChUID0gaS5nZXQocikpID09IG51bGwgPyB2b2lkIDAgOiBULmhlaWdodCkgfHwgZHQKICAgICAgfTsKICAgIH0sIHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbciwgaF0gb2YgT2JqZWN0LmVudHJpZXModC5ub2RlcykpIHsKICAgICAgY29uc3QgdSA9IGgucGFyZW50SWQgPz8gbnVsbDsKICAgICAgcy5oYXModSkgfHwgcy5zZXQodSwgW10pLCBzLmdldCh1KS5wdXNoKHIpOwogICAgfQogICAgZm9yIChjb25zdCBbciwgaF0gb2YgT2JqZWN0LmVudHJpZXModC5jb250YWluZXJzKSkgewogICAgICBjb25zdCB1ID0gaC5wYXJlbnRJZCA/PyBudWxsOwogICAgICBzLmhhcyh1KSB8fCBzLnNldCh1LCBbXSksIHMuZ2V0KHUpLnB1c2gocik7CiAgICB9CiAgICBjb25zdCBuID0gUS5nZXRDb250YWluZXJEZXB0aHModCksIGMgPSBPYmplY3Qua2V5cyh0LmNvbnRhaW5lcnMpLnNvcnQoCiAgICAgIChyLCBoKSA9PiAobi5nZXQoaCkgfHwgMCkgLSAobi5nZXQocikgfHwgMCkKICAgICksIG0gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBkID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgZyA9IChyKSA9PiBtLmhhcyhyKSA/IG0uZ2V0KHIpIDogZihyKTsKICAgIGZvciAoY29uc3QgciBvZiBjKSB7CiAgICAgIGlmICghISgoeCA9IHQuY29udGFpbmVyc1tyXSkgIT0gbnVsbCAmJiB4LmNvbGxhcHNlZCkpIHsKICAgICAgICBtLnNldChyLCB7CiAgICAgICAgICB3aWR0aDogViwKICAgICAgICAgIGhlaWdodDogbnQKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCB1ID0gcy5nZXQocikgfHwgW107CiAgICAgIGlmICh1Lmxlbmd0aCA9PT0gMCkgewogICAgICAgIG0uc2V0KHIsIHsKICAgICAgICAgIHdpZHRoOiBzdCwKICAgICAgICAgIGhlaWdodDogY3QKICAgICAgICB9KTsKICAgICAgICBjb250aW51ZTsKICAgICAgfQogICAgICBjb25zdCBJID0gYS5hcnJhbmdlKHIsIHUsIHQsIGcpOwogICAgICBmb3IgKGNvbnN0IHYgb2YgSS5ib3hlcykKICAgICAgICBkLnNldCh2LmlkLCB2KTsKICAgICAgY29uc3QgQSA9IE1hdGgubWF4KEkud2lkdGggKyB0dCAqIDIsIFYpLCBMID0gSS5oZWlnaHQgKyBvdCArIGV0ICogMjsKICAgICAgbS5zZXQociwgeyB3aWR0aDogQSwgaGVpZ2h0OiBMIH0pOwogICAgfQogICAgY29uc3QgbCA9IHMuZ2V0KG51bGwpIHx8IFtdOwogICAgbGV0IHcgPSBbXTsKICAgIGwubGVuZ3RoID4gMCAmJiAodyA9IGEuYXJyYW5nZShudWxsLCBsLCB0LCBnKS5ib3hlcy5tYXAoKGgpID0+ICh7CiAgICAgIC4uLmgsCiAgICAgIGxvY2FsWDogaC5sb2NhbFggKyA2MCwKICAgICAgbG9jYWxZOiBoLmxvY2FsWSArIDYwCiAgICB9KSkpOwogICAgY29uc3QgcCA9IChyLCBoLCB1LCBJLCBBKSA9PiB7CiAgICAgIHZhciBUOwogICAgICBjb25zdCBMID0gISF0LmNvbnRhaW5lcnNbcl0sIHYgPSB7IGlkOiByLCB4OiBoLCB5OiB1LCB3aWR0aDogSSwgaGVpZ2h0OiBBIH07CiAgICAgIGlmIChMKSB7CiAgICAgICAgaWYgKG9bcl0gPSB2LCAoVCA9IHQuY29udGFpbmVyc1tyXSkgIT0gbnVsbCAmJiBULmNvbGxhcHNlZCkgcmV0dXJuOwogICAgICAgIGNvbnN0IGsgPSBoICsgdHQsIE8gPSB1ICsgb3QgKyBldCwgTiA9IHMuZ2V0KHIpIHx8IFtdOwogICAgICAgIGZvciAoY29uc3QgWSBvZiBOKSB7CiAgICAgICAgICBjb25zdCBDID0gZC5nZXQoWSk7CiAgICAgICAgICBDICYmIHAoCiAgICAgICAgICAgIFksCiAgICAgICAgICAgIGsgKyBDLmxvY2FsWCwKICAgICAgICAgICAgTyArIEMubG9jYWxZLAogICAgICAgICAgICBDLndpZHRoLAogICAgICAgICAgICBDLmhlaWdodAogICAgICAgICAgKTsKICAgICAgICB9CiAgICAgIH0gZWxzZQogICAgICAgIGVbcl0gPSB2OwogICAgfTsKICAgIGZvciAoY29uc3QgciBvZiB3KQogICAgICBwKHIuaWQsIHIubG9jYWxYLCByLmxvY2FsWSwgci53aWR0aCwgci5oZWlnaHQpOwogICAgcmV0dXJuIGl0LmFzc2lnbkR5bmFtaWNQb3J0U2lkZXModCwgZSwgbyksIHsgbm9kZXM6IGUsIGNvbnRhaW5lcnM6IG8gfTsKICB9CiAgc3RhdGljIGdldENvbnRhaW5lckRlcHRocyh0KSB7CiAgICBjb25zdCBhID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgaSA9IChlKSA9PiB7CiAgICAgIHZhciBzOwogICAgICBpZiAoYS5oYXMoZSkpIHJldHVybiBhLmdldChlKTsKICAgICAgY29uc3QgbyA9IChzID0gdC5jb250YWluZXJzW2VdKSA9PSBudWxsID8gdm9pZCAwIDogcy5wYXJlbnRJZDsKICAgICAgaWYgKCFvIHx8ICF0LmNvbnRhaW5lcnNbb10pCiAgICAgICAgcmV0dXJuIGEuc2V0KGUsIDApLCAwOwogICAgICBjb25zdCBmID0gMSArIGkobyk7CiAgICAgIHJldHVybiBhLnNldChlLCBmKSwgZjsKICAgIH07CiAgICBmb3IgKGNvbnN0IGUgb2YgT2JqZWN0LmtleXModC5jb250YWluZXJzKSkKICAgICAgaShlKTsKICAgIHJldHVybiBhOwogIH0KfQpjbGFzcyBaIHsKICBzdGF0aWMgZGVjb3VwbGUodCwgYSkgewogICAgY29uc3QgaSA9IE9iamVjdC52YWx1ZXModC5lZGdlcykuZmlsdGVyKAogICAgICAoZSkgPT4gYS5oYXMoZS5zb3VyY2VJZCkgJiYgYS5oYXMoZS50YXJnZXRJZCkKICAgICk7CiAgICByZXR1cm4gWi5kZWNvdXBsZVN1YmdyYXBoKEFycmF5LmZyb20oYSksIGkpOwogIH0KICBzdGF0aWMgZGVjb3VwbGVTdWJncmFwaCh0LCBhKSB7CiAgICBjb25zdCBpID0gbmV3IFNldCh0KSwgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IGMgb2YgdCkKICAgICAgZS5zZXQoYywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICBmb3IgKGNvbnN0IGMgb2YgYSkKICAgICAgYy5zb3VyY2VJZCAhPT0gYy50YXJnZXRJZCAmJiBpLmhhcyhjLnNvdXJjZUlkKSAmJiBpLmhhcyhjLnRhcmdldElkKSAmJiBlLmdldChjLnNvdXJjZUlkKS5hZGQoYy50YXJnZXRJZCk7CiAgICBjb25zdCBvID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBuID0gKGMpID0+IHsKICAgICAgby5hZGQoYyksIGYuYWRkKGMpOwogICAgICBjb25zdCBtID0gQXJyYXkuZnJvbShlLmdldChjKSB8fCBbXSk7CiAgICAgIGZvciAoY29uc3QgZCBvZiBtKQogICAgICAgIG8uaGFzKGQpID8gZi5oYXMoZCkgJiYgKGUuZ2V0KGMpLmRlbGV0ZShkKSwgZS5nZXQoZCkuYWRkKGMpLCBzLmFkZChgJHtjfS0+JHtkfWApKSA6IG4oZCk7CiAgICAgIGYuZGVsZXRlKGMpOwogICAgfTsKICAgIGZvciAoY29uc3QgYyBvZiB0KQogICAgICBvLmhhcyhjKSB8fCBuKGMpOwogICAgcmV0dXJuIHsKICAgICAgYWRqTGlzdDogZSwKICAgICAgcmV2ZXJzZWRFZGdlczogcywKICAgICAgYWxsRW50aXR5SWRzOiBbLi4udF0KICAgIH07CiAgfQp9CmNsYXNzIGh0IHsKICBzdGF0aWMgYXNzaWduTGF5ZXJzKHQsIGEsIGkgPSAiYXNhcCIpIHsKICAgIHZhciBmOwogICAgY29uc3QgZSA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAoaSA9PT0gImFsYXAiKSB7CiAgICAgIGNvbnN0IHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBnIG9mIHQpCiAgICAgICAgcy5zZXQoZywgMCksIG4uc2V0KGcsIFtdKTsKICAgICAgZm9yIChjb25zdCBbZywgbF0gb2YgYS5lbnRyaWVzKCkpIHsKICAgICAgICBzLnNldChnLCBsLnNpemUpOwogICAgICAgIGZvciAoY29uc3QgdyBvZiBsKQogICAgICAgICAgKGYgPSBuLmdldCh3KSkgPT0gbnVsbCB8fCBmLnB1c2goZyk7CiAgICAgIH0KICAgICAgY29uc3QgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIG0gPSB0LmZpbHRlcigoZykgPT4gKHMuZ2V0KGcpIHx8IDApID09PSAwKTsKICAgICAgZm9yIChjb25zdCBnIG9mIG0pIGMuc2V0KGcsIDApOwogICAgICBmb3IgKDsgbS5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCBnID0gbS5zaGlmdCgpLCBsID0gYy5nZXQoZykgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IHcgb2Ygbi5nZXQoZykgfHwgW10pIHsKICAgICAgICAgIGMuc2V0KHcsIE1hdGgubWF4KGMuZ2V0KHcpIHx8IDAsIGwgKyAxKSk7CiAgICAgICAgICBjb25zdCBwID0gKHMuZ2V0KHcpIHx8IDEpIC0gMTsKICAgICAgICAgIHMuc2V0KHcsIHApLCBwID09PSAwICYmIG0ucHVzaCh3KTsKICAgICAgICB9CiAgICAgIH0KICAgICAgbGV0IGQgPSAwOwogICAgICBmb3IgKGNvbnN0IGcgb2YgYy52YWx1ZXMoKSkgZCA9IE1hdGgubWF4KGQsIGcpOwogICAgICBmb3IgKGNvbnN0IGcgb2YgdCkgewogICAgICAgIGNvbnN0IGwgPSBjLmdldChnKSA/PyBkOwogICAgICAgIGUuc2V0KGcsIGQgLSBsKTsKICAgICAgfQogICAgfSBlbHNlIHsKICAgICAgY29uc3QgcyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICAgIGZvciAoY29uc3QgYyBvZiB0KSBzLnNldChjLCAwKTsKICAgICAgZm9yIChjb25zdCBjIG9mIGEudmFsdWVzKCkpCiAgICAgICAgZm9yIChjb25zdCBtIG9mIGMpCiAgICAgICAgICBzLnNldChtLCAocy5nZXQobSkgfHwgMCkgKyAxKTsKICAgICAgY29uc3QgbiA9IFtdOwogICAgICBmb3IgKGNvbnN0IGMgb2YgdCkKICAgICAgICAocy5nZXQoYykgfHwgMCkgPT09IDAgJiYgKGUuc2V0KGMsIDApLCBuLnB1c2goYykpOwogICAgICBmb3IgKDsgbi5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCBjID0gbi5zaGlmdCgpLCBtID0gZS5nZXQoYykgfHwgMDsKICAgICAgICBmb3IgKGNvbnN0IGQgb2YgYS5nZXQoYykgfHwgW10pIHsKICAgICAgICAgIGUuc2V0KGQsIE1hdGgubWF4KGUuZ2V0KGQpID8/IDAsIG0gKyAxKSk7CiAgICAgICAgICBjb25zdCBnID0gKHMuZ2V0KGQpIHx8IDEpIC0gMTsKICAgICAgICAgIHMuc2V0KGQsIGcpLCBnID09PSAwICYmIG4ucHVzaChkKTsKICAgICAgICB9CiAgICAgIH0KICAgICAgZm9yIChjb25zdCBjIG9mIHQpCiAgICAgICAgZS5oYXMoYykgfHwgZS5zZXQoYywgMCk7CiAgICB9CiAgICBjb25zdCBvID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgW3MsIG5dIG9mIGUuZW50cmllcygpKQogICAgICBvLmhhcyhuKSB8fCBvLnNldChuLCBbXSksIG8uZ2V0KG4pLnB1c2gocyk7CiAgICByZXR1cm4gbzsKICB9Cn0KY2xhc3MgRCB7CiAgc3RhdGljIG1pbmltaXplQ3Jvc3NpbmdzKHQsIGEsIGkgPSA2LCBlKSB7CiAgICBjb25zdCBvID0gQXJyYXkuZnJvbSh0LmtleXMoKSkuc29ydCgobCwgdykgPT4gbCAtIHcpOwogICAgaWYgKG8ubGVuZ3RoIDw9IDEpIHJldHVybiB0OwogICAgY29uc3QgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IFtsLCB3XSBvZiBhLmVudHJpZXMoKSkKICAgICAgZm9yIChjb25zdCBwIG9mIHcpCiAgICAgICAgZi5oYXMocCkgfHwgZi5zZXQocCwgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSksIGYuZ2V0KHApLmFkZChsKTsKICAgIGNvbnN0IHMgPSAobCkgPT4gewogICAgICBjb25zdCB3ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgZm9yIChjb25zdCBbcCwgeF0gb2YgbC5lbnRyaWVzKCkpIHcuc2V0KHAsIFsuLi54XSk7CiAgICAgIHJldHVybiB3OwogICAgfSwgbiA9IChsLCB3KSA9PiB7CiAgICAgIGZvciAobGV0IHAgPSAwOyBwIDwgdzsgcCsrKSB7CiAgICAgICAgZm9yIChsZXQgeCA9IDE7IHggPCBvLmxlbmd0aDsgeCsrKSB7CiAgICAgICAgICBjb25zdCByID0gbC5nZXQob1t4IC0gMV0pLCBoID0gbC5nZXQob1t4XSksIHUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICAgICAgci5mb3JFYWNoKChJLCBBKSA9PiB1LnNldChJLCBBKSksIEQuc29ydExheWVyTm9kZXMoaCwgZiwgdSwgZSksIEQudHJhbnNwb3NlTGF5ZXIoaCwgdSwgZiwgITAsIGUpOwogICAgICAgIH0KICAgICAgICBmb3IgKGxldCB4ID0gby5sZW5ndGggLSAyOyB4ID49IDA7IHgtLSkgewogICAgICAgICAgY29uc3QgciA9IGwuZ2V0KG9beCArIDFdKSwgaCA9IGwuZ2V0KG9beF0pLCB1ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgICAgICAgIHIuZm9yRWFjaCgoSSwgQSkgPT4gdS5zZXQoSSwgQSkpLCBELnNvcnRMYXllck5vZGVzKGgsIGEsIHUsIGUpLCBELnRyYW5zcG9zZUxheWVyKGgsIHUsIGEsICExLCBlKTsKICAgICAgICB9CiAgICAgIH0KICAgIH07CiAgICBsZXQgYyA9IHModCksIG0gPSBELmNvdW50VG90YWxDcm9zc2luZ3MoYywgbywgYSk7CiAgICBpZiAobSA9PT0gMCkgcmV0dXJuIGM7CiAgICBjb25zdCBkID0gcyhjKTsKICAgIG4oZCwgaSk7CiAgICBjb25zdCBnID0gRC5jb3VudFRvdGFsQ3Jvc3NpbmdzKGQsIG8sIGEpOwogICAgaWYgKGcgPCBtICYmIChjID0gcyhkKSwgbSA9IGcpLCBtID09PSAwKSByZXR1cm4gYzsKICAgIGZvciAobGV0IGwgPSAwOyBsIDwgby5sZW5ndGggJiYgbSA+IDA7IGwrKykgewogICAgICBjb25zdCB3ID0gb1tsXSwgcCA9IGMuZ2V0KHcpOwogICAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHAubGVuZ3RoIC0gMSAmJiBtID4gMDsgeCsrKSB7CiAgICAgICAgaWYgKCFELmNhblN3YXAocFt4XSwgcFt4ICsgMV0sIGUpKSBjb250aW51ZTsKICAgICAgICBjb25zdCByID0gcyhjKSwgaCA9IHIuZ2V0KHcpOwogICAgICAgIFtoW3hdLCBoW3ggKyAxXV0gPSBbaFt4ICsgMV0sIGhbeF1dOwogICAgICAgIGNvbnN0IHUgPSBELmNvdW50TG9jYWxDcm9zc2luZ3MoYywgbywgbCwgYSwgZik7CiAgICAgICAgaWYgKEQuY291bnRMb2NhbENyb3NzaW5ncyhyLCBvLCBsLCBhLCBmKSA+IHUpIGNvbnRpbnVlOwogICAgICAgIG4ociwgNCk7CiAgICAgICAgY29uc3QgQSA9IEQuY291bnRUb3RhbENyb3NzaW5ncyhyLCBvLCBhKTsKICAgICAgICBpZiAoQSA8IG0pIHsKICAgICAgICAgIGMgPSBzKHIpLCBtID0gQSwgbCA9IC0xOwogICAgICAgICAgYnJlYWs7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICByZXR1cm4gYzsKICB9CiAgc3RhdGljIGNhblN3YXAodCwgYSwgaSkgewogICAgdmFyIGYsIHMsIG4sIGM7CiAgICBpZiAoIWkgfHwgT2JqZWN0LmtleXMoaS5jb250YWluZXJzKS5sZW5ndGggPT09IDApIHJldHVybiAhMDsKICAgIGNvbnN0IGUgPSAoKGYgPSBpLm5vZGVzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogZi5wYXJlbnRJZCkgPz8gKChzID0gaS5jb250YWluZXJzW3RdKSA9PSBudWxsID8gdm9pZCAwIDogcy5wYXJlbnRJZCkgPz8gbnVsbCwgbyA9ICgobiA9IGkubm9kZXNbYV0pID09IG51bGwgPyB2b2lkIDAgOiBuLnBhcmVudElkKSA/PyAoKGMgPSBpLmNvbnRhaW5lcnNbYV0pID09IG51bGwgPyB2b2lkIDAgOiBjLnBhcmVudElkKSA/PyBudWxsOwogICAgcmV0dXJuIGUgPT09IG87CiAgfQogIHN0YXRpYyB0cmFuc3Bvc2VMYXllcih0LCBhLCBpLCBlLCBvKSB7CiAgICBsZXQgZiA9ICEwOwogICAgZm9yICg7IGY7ICkgewogICAgICBmID0gITE7CiAgICAgIGZvciAobGV0IHMgPSAwOyBzIDwgdC5sZW5ndGggLSAxOyBzKyspIHsKICAgICAgICBjb25zdCBuID0gdFtzXSwgYyA9IHRbcyArIDFdOwogICAgICAgIGlmICghRC5jYW5Td2FwKG4sIGMsIG8pKSBjb250aW51ZTsKICAgICAgICBjb25zdCBtID0gRC5wYWlyQ3Jvc3NpbmdzKG4sIGMsIGksIGEpOwogICAgICAgIEQucGFpckNyb3NzaW5ncyhjLCBuLCBpLCBhKSA8IG0gJiYgKHRbc10gPSBjLCB0W3MgKyAxXSA9IG4sIGYgPSAhMCk7CiAgICAgIH0KICAgIH0KICB9CiAgc3RhdGljIHBhaXJDcm9zc2luZ3ModCwgYSwgaSwgZSkgewogICAgY29uc3QgbyA9IFtdOwogICAgZm9yIChjb25zdCBuIG9mIGkuZ2V0KHQpIHx8IFtdKSB7CiAgICAgIGNvbnN0IGMgPSBlLmdldChuKTsKICAgICAgYyAhPT0gdm9pZCAwICYmIG8ucHVzaChjKTsKICAgIH0KICAgIGNvbnN0IGYgPSBbXTsKICAgIGZvciAoY29uc3QgbiBvZiBpLmdldChhKSB8fCBbXSkgewogICAgICBjb25zdCBjID0gZS5nZXQobik7CiAgICAgIGMgIT09IHZvaWQgMCAmJiBmLnB1c2goYyk7CiAgICB9CiAgICBsZXQgcyA9IDA7CiAgICBmb3IgKGNvbnN0IG4gb2YgbykKICAgICAgZm9yIChjb25zdCBjIG9mIGYpCiAgICAgICAgbiA+IGMgJiYgcysrOwogICAgcmV0dXJuIHM7CiAgfQogIHN0YXRpYyBjb3VudExvY2FsQ3Jvc3NpbmdzKHQsIGEsIGksIGUsIG8pIHsKICAgIGxldCBmID0gMDsKICAgIHJldHVybiBpID4gMCAmJiAoZiArPSBELmNvdW50QmlsYXllckNyb3NzaW5ncygKICAgICAgdC5nZXQoYVtpIC0gMV0pLAogICAgICB0LmdldChhW2ldKSwKICAgICAgZQogICAgKSksIGkgPCBhLmxlbmd0aCAtIDEgJiYgKGYgKz0gRC5jb3VudEJpbGF5ZXJDcm9zc2luZ3MoCiAgICAgIHQuZ2V0KGFbaV0pLAogICAgICB0LmdldChhW2kgKyAxXSksCiAgICAgIGUKICAgICkpLCBmOwogIH0KICBzdGF0aWMgY291bnRUb3RhbENyb3NzaW5ncyh0LCBhLCBpKSB7CiAgICBsZXQgZSA9IDA7CiAgICBmb3IgKGxldCBvID0gMDsgbyA8IGEubGVuZ3RoIC0gMTsgbysrKQogICAgICBlICs9IEQuY291bnRCaWxheWVyQ3Jvc3NpbmdzKAogICAgICAgIHQuZ2V0KGFbb10pLAogICAgICAgIHQuZ2V0KGFbbyArIDFdKSwKICAgICAgICBpCiAgICAgICk7CiAgICByZXR1cm4gZTsKICB9CiAgc3RhdGljIGNvdW50QmlsYXllckNyb3NzaW5ncyh0LCBhLCBpKSB7CiAgICBjb25zdCBlID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGEuZm9yRWFjaCgocywgbikgPT4gZS5zZXQocywgbikpOwogICAgY29uc3QgbyA9IFtdOwogICAgdC5mb3JFYWNoKChzLCBuKSA9PiB7CiAgICAgIGZvciAoY29uc3QgYyBvZiBpLmdldChzKSB8fCBbXSkgewogICAgICAgIGNvbnN0IG0gPSBlLmdldChjKTsKICAgICAgICBtICE9PSB2b2lkIDAgJiYgby5wdXNoKFtuLCBtXSk7CiAgICAgIH0KICAgIH0pLCBvLnNvcnQoKHMsIG4pID0+IHNbMF0gIT09IG5bMF0gPyBzWzBdIC0gblswXSA6IHNbMV0gLSBuWzFdKTsKICAgIGxldCBmID0gMDsKICAgIGZvciAobGV0IHMgPSAwOyBzIDwgby5sZW5ndGg7IHMrKykKICAgICAgZm9yIChsZXQgbiA9IHMgKyAxOyBuIDwgby5sZW5ndGg7IG4rKykKICAgICAgICBvW25dWzFdIDwgb1tzXVsxXSAmJiBmKys7CiAgICByZXR1cm4gZjsKICB9CiAgc3RhdGljIHNvcnRMYXllck5vZGVzKHQsIGEsIGksIGUpIHsKICAgIHZhciBtLCBkLCBnOwogICAgY29uc3QgbyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBpZiAodC5mb3JFYWNoKChsLCB3KSA9PiBvLnNldChsLCB3KSksICFlIHx8IE9iamVjdC5rZXlzKGUuY29udGFpbmVycykubGVuZ3RoID09PSAwKSB7CiAgICAgIGNvbnN0IGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgICBmb3IgKGNvbnN0IHcgb2YgdCkKICAgICAgICBsLnNldCh3LCBELmdldEJhcnljZW50ZXIodywgYSwgaSwgby5nZXQodykpKTsKICAgICAgdC5zb3J0KCh3LCBwKSA9PiBsLmdldCh3KSAtIGwuZ2V0KHApIHx8IG8uZ2V0KHcpIC0gby5nZXQocCkpOwogICAgICByZXR1cm47CiAgICB9CiAgICBjb25zdCBmID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbCBvZiB0KQogICAgICBmLnNldCgKICAgICAgICBsLAogICAgICAgIEQuZ2V0QmFyeWNlbnRlcihsLCBhLCBpLCBvLmdldChsKSkKICAgICAgKTsKICAgIGNvbnN0IHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBuID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbCBvZiB0KSB7CiAgICAgIGNvbnN0IHcgPSBmLmdldChsKSA/PyAwOwogICAgICBsZXQgcCA9ICgobSA9IGUubm9kZXNbbF0pID09IG51bGwgPyB2b2lkIDAgOiBtLnBhcmVudElkKSA/PyAoKGQgPSBlLmNvbnRhaW5lcnNbbF0pID09IG51bGwgPyB2b2lkIDAgOiBkLnBhcmVudElkKTsKICAgICAgZm9yICg7IHA7ICkKICAgICAgICBzLnNldChwLCAocy5nZXQocCkgfHwgMCkgKyB3KSwgbi5zZXQocCwgKG4uZ2V0KHApIHx8IDApICsgMSksIHAgPSAoZyA9IGUuY29udGFpbmVyc1twXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGcucGFyZW50SWQ7CiAgICB9CiAgICBjb25zdCBjID0gKGwpID0+IHsKICAgICAgaWYgKGUuY29udGFpbmVyc1tsXSkgewogICAgICAgIGNvbnN0IHcgPSBuLmdldChsKSB8fCAwOwogICAgICAgIHJldHVybiB3ID09PSAwID8gMCA6IChzLmdldChsKSB8fCAwKSAvIHc7CiAgICAgIH0KICAgICAgcmV0dXJuIGYuZ2V0KGwpID8/IDA7CiAgICB9OwogICAgdC5zb3J0KChsLCB3KSA9PiB7CiAgICAgIGNvbnN0IHAgPSBELmdldEFuY2VzdG9yUGF0aChsLCBlKSwgeCA9IEQuZ2V0QW5jZXN0b3JQYXRoKHcsIGUpOwogICAgICBsZXQgciA9IDA7CiAgICAgIGZvciAoOyByIDwgcC5sZW5ndGggJiYgciA8IHgubGVuZ3RoICYmIHBbcl0gPT09IHhbcl07ICkKICAgICAgICByKys7CiAgICAgIGNvbnN0IGggPSBwW3JdID8/IGwsIHUgPSB4W3JdID8/IHcsIEkgPSBjKGgpIC0gYyh1KTsKICAgICAgcmV0dXJuIE1hdGguYWJzKEkpID4gMWUtNSA/IEkgOiBvLmdldChsKSAtIG8uZ2V0KHcpIHx8IGgubG9jYWxlQ29tcGFyZSh1KTsKICAgIH0pOwogIH0KICBzdGF0aWMgZ2V0QW5jZXN0b3JQYXRoKHQsIGEpIHsKICAgIHZhciBvLCBmLCBzOwogICAgY29uc3QgaSA9IFt0XTsKICAgIGxldCBlID0gKChvID0gYS5ub2Rlc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IGEuY29udGFpbmVyc1t0XSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpOwogICAgZm9yICg7IGU7ICkKICAgICAgaS51bnNoaWZ0KGUpLCBlID0gKHMgPSBhLmNvbnRhaW5lcnNbZV0pID09IG51bGwgPyB2b2lkIDAgOiBzLnBhcmVudElkOwogICAgcmV0dXJuIGk7CiAgfQogIHN0YXRpYyBnZXRCYXJ5Y2VudGVyKHQsIGEsIGksIGUpIHsKICAgIGNvbnN0IG8gPSBhLmdldCh0KTsKICAgIGlmICghbyB8fCBvLnNpemUgPT09IDApIHJldHVybiBlOwogICAgbGV0IGYgPSAwLCBzID0gMDsKICAgIGZvciAoY29uc3QgbiBvZiBvKQogICAgICBpLmhhcyhuKSAmJiAoZiArPSBpLmdldChuKSwgcysrKTsKICAgIHJldHVybiBzID09PSAwID8gZSA6IGYgLyBzOwogIH0KfQpjb25zdCBndCA9IDcwLCBKID0gMjg7CmNsYXNzIHV0IHsKICBjb25zdHJ1Y3Rvcih0ID0ge30pIHsKICAgIHRoaXMub3B0aW9ucyA9IHQ7CiAgfQogIGFycmFuZ2UodCwgYSwgaSwgZSkgewogICAgaWYgKGEubGVuZ3RoID09PSAwKQogICAgICByZXR1cm4geyB3aWR0aDogMCwgaGVpZ2h0OiAwLCBib3hlczogW10gfTsKICAgIGNvbnN0IG8gPSB0aGlzLm9wdGlvbnMuZGlyZWN0aW9uID8/ICJUQiIsIGYgPSBvID09PSAiVEIiIHx8IG8gPT09ICJCVCIsIHMgPSBvID09PSAiQlQiIHx8IG8gPT09ICJSTCIsIG4gPSBuZXcgU2V0KGEpLCBjID0gW10sIG0gPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpOwogICAgZm9yIChjb25zdCBTIG9mIE9iamVjdC52YWx1ZXMoaS5lZGdlcykpIHsKICAgICAgY29uc3QgUCA9IHRoaXMucmVzb2x2ZVRvRGlyZWN0Q2hpbGQoUy5zb3VyY2VJZCwgbiwgaSksIFIgPSB0aGlzLnJlc29sdmVUb0RpcmVjdENoaWxkKFMudGFyZ2V0SWQsIG4sIGkpOwogICAgICBpZiAoUCAmJiBSICYmIFAgIT09IFIpIHsKICAgICAgICBjb25zdCBFID0gYCR7UH0tPiR7Un1gOwogICAgICAgIG0uaGFzKEUpIHx8IChtLmFkZChFKSwgYy5wdXNoKHsgc291cmNlSWQ6IFAsIHRhcmdldElkOiBSIH0pKTsKICAgICAgfQogICAgfQogICAgY29uc3QgeyBhZGpMaXN0OiBkIH0gPSBaLmRlY291cGxlU3ViZ3JhcGgoYSwgYyksIGcgPSBodC5hc3NpZ25MYXllcnMoYSwgZCwgcyA/ICJhbGFwIiA6ICJhc2FwIiksIGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbUywgUF0gb2YgZy5lbnRyaWVzKCkpCiAgICAgIGZvciAoY29uc3QgUiBvZiBQKSBsLnNldChSLCBTKTsKICAgIGNvbnN0IHcgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBwID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgeCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHIgPSAoUykgPT4gewogICAgICBwLmhhcyhTKSB8fCBwLnNldChTLCAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpKSwgeC5oYXMoUykgfHwgeC5zZXQoUywgLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKSk7CiAgICB9OwogICAgZm9yIChjb25zdCBTIG9mIGEpIHIoUyk7CiAgICBsZXQgaCA9IDA7CiAgICBmb3IgKGNvbnN0IFtTLCBQXSBvZiBkLmVudHJpZXMoKSkgewogICAgICBjb25zdCBSID0gbC5nZXQoUyk7CiAgICAgIGZvciAoY29uc3QgRSBvZiBQKSB7CiAgICAgICAgY29uc3QgVyA9IGwuZ2V0KEUpOwogICAgICAgIGlmIChXIC0gUiA8PSAxKQogICAgICAgICAgcC5nZXQoUykuYWRkKEUpLCB4LmdldChFKS5hZGQoUyk7CiAgICAgICAgZWxzZSB7CiAgICAgICAgICBsZXQgeSA9IFM7CiAgICAgICAgICBjb25zdCBNID0gaCsrOwogICAgICAgICAgZm9yIChsZXQgYiA9IFIgKyAxOyBiIDwgVzsgYisrKSB7CiAgICAgICAgICAgIGNvbnN0IEIgPSBgX19kdW1teV8ke019XyR7Yn1gOwogICAgICAgICAgICB3LmFkZChCKSwgcihCKSwgZy5oYXMoYikgfHwgZy5zZXQoYiwgW10pLCBnLmdldChiKS5wdXNoKEIpLCBsLnNldChCLCBiKSwgcC5nZXQoeSkuYWRkKEIpLCB4LmdldChCKS5hZGQoeSksIHkgPSBCOwogICAgICAgICAgfQogICAgICAgICAgcC5nZXQoeSkuYWRkKEUpLCB4LmdldChFKS5hZGQoeSk7CiAgICAgICAgfQogICAgICB9CiAgICB9CiAgICBjb25zdCB1ID0gRC5taW5pbWl6ZUNyb3NzaW5ncyhnLCBwLCA2KSwgSSA9IEFycmF5LmZyb20odS5rZXlzKCkpLnNvcnQoKFMsIFApID0+IFMgLSBQKSwgQSA9IEkubWFwKChTKSA9PiB1LmdldChTKSksIEwgPSBNYXRoLm1heCgwLCAodGhpcy5vcHRpb25zLmNoYW5uZWxTcGFjaW5nID8/IEopIC0gSiksIHYgPSAoUykgPT4gewogICAgICBpZiAody5oYXMoUykpIHJldHVybiBMOwogICAgICBjb25zdCBQID0gZShTKTsKICAgICAgcmV0dXJuIGYgPyBQLndpZHRoIDogUC5oZWlnaHQ7CiAgICB9LCBUID0gaXQuYXNzaWduQnJhbmRlc0tvcGYoewogICAgICBsYXllcnM6IEEsCiAgICAgIGFkakxpc3Q6IHAsCiAgICAgIGluQWRqTGlzdDogeCwKICAgICAgZHVtbXlJZHM6IHcsCiAgICAgIGdldEJyZWFkdGg6IHYsCiAgICAgIHNlY29uZGFyeUdhcDogSgogICAgfSk7CiAgICBsZXQgayA9IDEgLyAwOwogICAgZm9yIChjb25zdCBTIG9mIGEpIHsKICAgICAgY29uc3QgUCA9IFQuZ2V0KFMpOwogICAgICBQICE9PSB2b2lkIDAgJiYgKGsgPSBNYXRoLm1pbihrLCBQKSk7CiAgICB9CiAgICBjb25zdCBPID0gTnVtYmVyLmlzRmluaXRlKGspICYmIGsgIT09IDAgPyAtayA6IDAsIE4gPSBzID8gWy4uLkldLnJldmVyc2UoKSA6IEksIFkgPSBbXTsKICAgIGxldCBDID0gMDsKICAgIGZvciAoY29uc3QgUyBvZiBOKSB7CiAgICAgIGNvbnN0IFAgPSAodS5nZXQoUykgfHwgW10pLmZpbHRlcigoRSkgPT4gIXcuaGFzKEUpKTsKICAgICAgaWYgKFAubGVuZ3RoID09PSAwKSBjb250aW51ZTsKICAgICAgbGV0IFIgPSAwOwogICAgICBmb3IgKGNvbnN0IEUgb2YgUCkgewogICAgICAgIGNvbnN0IFcgPSBlKEUpLCB5ID0gZiA/IFcuaGVpZ2h0IDogVy53aWR0aCwgTSA9IChULmdldChFKSA/PyAwKSArIE87CiAgICAgICAgWS5wdXNoKHsKICAgICAgICAgIGlkOiBFLAogICAgICAgICAgbG9jYWxYOiBmID8gTSA6IEMsCiAgICAgICAgICBsb2NhbFk6IGYgPyBDIDogTSwKICAgICAgICAgIHdpZHRoOiBXLndpZHRoLAogICAgICAgICAgaGVpZ2h0OiBXLmhlaWdodAogICAgICAgIH0pLCBSID0gTWF0aC5tYXgoUiwgeSk7CiAgICAgIH0KICAgICAgQyArPSBSICsgZ3Q7CiAgICB9CiAgICBjb25zdCBIID0gTWF0aC5tYXgoLi4uWS5tYXAoKFMpID0+IFMubG9jYWxYICsgUy53aWR0aCksIDApLCBxID0gTWF0aC5tYXgoLi4uWS5tYXAoKFMpID0+IFMubG9jYWxZICsgUy5oZWlnaHQpLCAwKTsKICAgIHJldHVybiB7IHdpZHRoOiBILCBoZWlnaHQ6IHEsIGJveGVzOiBZIH07CiAgfQogIHJlc29sdmVUb0RpcmVjdENoaWxkKHQsIGEsIGkpIHsKICAgIHZhciBvLCBmOwogICAgbGV0IGUgPSB0OwogICAgZm9yICg7IGU7ICkgewogICAgICBpZiAoYS5oYXMoZSkpIHJldHVybiBlOwogICAgICBlID0gKChvID0gaS5ub2Rlc1tlXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IGkuY29udGFpbmVyc1tlXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpID8/IG51bGw7CiAgICB9CiAgICByZXR1cm4gbnVsbDsKICB9Cn0KY29uc3QgJCA9IDMyLCBydCA9IDI0OwpjbGFzcyB3dCB7CiAgY29uc3RydWN0b3IodCA9IDEuNTUpIHsKICAgIHRoaXMudGFyZ2V0QXNwZWN0ID0gdDsKICB9CiAgYXJyYW5nZSh0LCBhLCBpLCBlKSB7CiAgICBpZiAoYS5sZW5ndGggPT09IDApCiAgICAgIHJldHVybiB7IHdpZHRoOiAwLCBoZWlnaHQ6IDAsIGJveGVzOiBbXSB9OwogICAgY29uc3QgbyA9IGEubWFwKChzKSA9PiB7CiAgICAgIGNvbnN0IG4gPSBlKHMpOwogICAgICByZXR1cm4geyBpZDogcywgd2lkdGg6IG4ud2lkdGgsIGhlaWdodDogbi5oZWlnaHQgfTsKICAgIH0pLCBmID0gdGhpcy5maW5kQmVzdFRpZ2h0UGFja2luZyhvLCB0aGlzLnRhcmdldEFzcGVjdCk7CiAgICByZXR1cm4geyB3aWR0aDogZi53aWR0aCwgaGVpZ2h0OiBmLmhlaWdodCwgYm94ZXM6IGYuYm94ZXMgfTsKICB9CiAgZmluZEJlc3RUaWdodFBhY2tpbmcodCwgYSkgewogICAgaWYgKHQubGVuZ3RoID09PSAxKQogICAgICByZXR1cm4gewogICAgICAgIHdpZHRoOiB0WzBdLndpZHRoLAogICAgICAgIGhlaWdodDogdFswXS5oZWlnaHQsCiAgICAgICAgYm94ZXM6IFt7IGlkOiB0WzBdLmlkLCBsb2NhbFg6IDAsIGxvY2FsWTogMCwgd2lkdGg6IHRbMF0ud2lkdGgsIGhlaWdodDogdFswXS5oZWlnaHQgfV0sCiAgICAgICAgc2NvcmU6IDAKICAgICAgfTsKICAgIGNvbnN0IGkgPSB0LnJlZHVjZSgoZCwgZykgPT4gZCArIGcud2lkdGggKiBnLmhlaWdodCwgMCksIGUgPSBNYXRoLm1heCguLi50Lm1hcCgoZCkgPT4gZC53aWR0aCkpLCBvID0gWy4uLnRdLnNvcnQoKGQsIGcpID0+IGcud2lkdGggLSBkLndpZHRoKSwgZiA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCksIHMgPSB0LnJlZHVjZSgoZCwgZykgPT4gZCArIGcud2lkdGgsIDApICsgKHQubGVuZ3RoIC0gMSkgKiAkOwogICAgZi5hZGQocyksIGYuYWRkKGUpOwogICAgY29uc3QgbiA9IE1hdGgubWF4KGUsIE1hdGguc3FydChpICogYSkpOwogICAgZi5hZGQobiksIGYuYWRkKG4gKiAwLjg1KSwgZi5hZGQobiAqIDEuMTUpOwogICAgY29uc3QgYyA9IE1hdGgubWluKHQubGVuZ3RoLCA2KTsKICAgIGZvciAobGV0IGQgPSAyOyBkIDw9IGM7IGQrKykgewogICAgICBsZXQgZyA9IDA7CiAgICAgIGZvciAobGV0IGwgPSAwOyBsIDwgZCAmJiBsIDwgby5sZW5ndGg7IGwrKykKICAgICAgICBnICs9IG9bbF0ud2lkdGg7CiAgICAgIGcgKz0gKGQgLSAxKSAqICQsIGcgPj0gZSAmJiBmLmFkZChnKTsKICAgIH0KICAgIGxldCBtID0gbnVsbDsKICAgIGZvciAoY29uc3QgZCBvZiBmKSB7CiAgICAgIGNvbnN0IGcgPSB0aGlzLnNpbXVsYXRlU2t5bGluZVBhY2tpbmcodCwgZCksIGwgPSBnLndpZHRoICogZy5oZWlnaHQsIHcgPSBNYXRoLm1heCgwLCBsIC0gaSksIHAgPSBnLndpZHRoIC8gTWF0aC5tYXgoMSwgZy5oZWlnaHQpLCB4ID0gTWF0aC5hYnMoTWF0aC5sb2cocCAvIGEpKSwgciA9IHcgLyBpICogMiArIHggKiAwLjI1OwogICAgICBnLnNjb3JlID0gciwgKCFtIHx8IHIgPCBtLnNjb3JlKSAmJiAobSA9IGcpOwogICAgfQogICAgcmV0dXJuIG07CiAgfQogIHNpbXVsYXRlU2t5bGluZVBhY2tpbmcodCwgYSkgewogICAgY29uc3QgaSA9IFsuLi50XS5zb3J0KChuLCBjKSA9PiBjLmhlaWdodCAtIG4uaGVpZ2h0KSwgZSA9IFt7IHg6IDAsIHdpZHRoOiBhLCB5OiAwIH1dLCBvID0gW107CiAgICBmb3IgKGNvbnN0IG4gb2YgaSkgewogICAgICBsZXQgYyA9IDEgLyAwLCBtID0gLTE7CiAgICAgIGZvciAobGV0IHIgPSAwOyByIDwgZS5sZW5ndGg7IHIrKykgewogICAgICAgIGlmIChlW3JdLnggKyBuLndpZHRoID4gYSkgY29udGludWU7CiAgICAgICAgbGV0IHUgPSAwLCBJID0gMDsKICAgICAgICBmb3IgKGxldCBBID0gcjsgQSA8IGUubGVuZ3RoICYmIEkgPCBuLndpZHRoOyBBKyspCiAgICAgICAgICB1ID0gTWF0aC5tYXgodSwgZVtBXS55KSwgSSArPSBlW0FdLndpZHRoOwogICAgICAgIHUgPCBjICYmIChjID0gdSwgbSA9IHIpOwogICAgICB9CiAgICAgIGlmIChtID09PSAtMSkgewogICAgICAgIGNvbnN0IHIgPSBNYXRoLm1heCguLi5lLm1hcCgodSkgPT4gdS55KSksIGggPSByID09PSAwID8gMCA6IHIgKyBydDsKICAgICAgICBvLnB1c2goeyBpZDogbi5pZCwgbG9jYWxYOiAwLCBsb2NhbFk6IGgsIHdpZHRoOiBuLndpZHRoLCBoZWlnaHQ6IG4uaGVpZ2h0IH0pLCBlLmxlbmd0aCA9IDAsIGUucHVzaCh7IHg6IDAsIHdpZHRoOiBuLndpZHRoICsgJCwgeTogaCArIG4uaGVpZ2h0IH0pLCBhID4gbi53aWR0aCArICQgJiYgZS5wdXNoKHsKICAgICAgICAgIHg6IG4ud2lkdGggKyAkLAogICAgICAgICAgd2lkdGg6IGEgLSAobi53aWR0aCArICQpLAogICAgICAgICAgeTogMAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IGQgPSBlW21dLngsIGcgPSBjID09PSAwID8gMCA6IGMgKyBydDsKICAgICAgby5wdXNoKHsgaWQ6IG4uaWQsIGxvY2FsWDogZCwgbG9jYWxZOiBnLCB3aWR0aDogbi53aWR0aCwgaGVpZ2h0OiBuLmhlaWdodCB9KTsKICAgICAgY29uc3QgbCA9IG4ud2lkdGggKyAkLCB3ID0gZyArIG4uaGVpZ2h0LCBwID0geyB4OiBkLCB3aWR0aDogbCwgeTogdyB9LCB4ID0gW107CiAgICAgIGZvciAoY29uc3QgciBvZiBlKQogICAgICAgIHIueCArIHIud2lkdGggPD0gZCB8fCByLnggPj0gZCArIGwgPyB4LnB1c2gocikgOiAoci54IDwgZCAmJiB4LnB1c2goeyB4OiByLngsIHdpZHRoOiBkIC0gci54LCB5OiByLnkgfSksIHIueCArIHIud2lkdGggPiBkICsgbCAmJiB4LnB1c2goewogICAgICAgICAgeDogZCArIGwsCiAgICAgICAgICB3aWR0aDogci54ICsgci53aWR0aCAtIChkICsgbCksCiAgICAgICAgICB5OiByLnkKICAgICAgICB9KSk7CiAgICAgIHgucHVzaChwKSwgeC5zb3J0KChyLCBoKSA9PiByLnggLSBoLngpLCBlLmxlbmd0aCA9IDAsIGUucHVzaCguLi54KTsKICAgIH0KICAgIGNvbnN0IGYgPSBNYXRoLm1heCguLi5vLm1hcCgobikgPT4gbi5sb2NhbFggKyBuLndpZHRoKSwgMCksIHMgPSBNYXRoLm1heCguLi5vLm1hcCgobikgPT4gbi5sb2NhbFkgKyBuLmhlaWdodCksIDApOwogICAgcmV0dXJuIHsgd2lkdGg6IGYsIGhlaWdodDogcywgYm94ZXM6IG8sIHNjb3JlOiAwIH07CiAgfQp9CmZ1bmN0aW9uIGF0KEcsIHQsIGEpIHsKICB2YXIgbywgZjsKICBsZXQgaSA9IEcsIGUgPSBudWxsOwogIGZvciAoOyBpOyApCiAgICBhLmhhcyhpKSAmJiAoZSA9IGkpLCBpID0gKChvID0gdC5ub2Rlc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IG8ucGFyZW50SWQpID8/ICgoZiA9IHQuY29udGFpbmVyc1tpXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGYucGFyZW50SWQpID8/IHZvaWQgMDsKICByZXR1cm4gZSA/PyBHOwp9CmNsYXNzIHB0IHsKICBhc3luYyBleGVjdXRlKHQsIGEsIGkpIHsKICAgIGNvbnN0IGUgPSBPYmplY3QudmFsdWVzKHQuY29udGFpbmVycyksIG8gPSBuZXcgU2V0KAogICAgICBlLmZpbHRlcigoZCkgPT4gISFkLmNvbGxhcHNlZCkubWFwKChkKSA9PiBkLmlkKQogICAgKSwgZiA9IHt9OwogICAgZm9yIChjb25zdCBbZCwgZ10gb2YgT2JqZWN0LmVudHJpZXModC5lZGdlcykpIHsKICAgICAgY29uc3QgbCA9IGF0KGcuc291cmNlSWQsIHQsIG8pLCB3ID0gYXQoZy50YXJnZXRJZCwgdCwgbyk7CiAgICAgIGwgIT09IHcgJiYgKGZbZF0gPSB7CiAgICAgICAgLi4uZywKICAgICAgICBzb3VyY2VJZDogbCwKICAgICAgICB0YXJnZXRJZDogdwogICAgICB9KTsKICAgIH0KICAgIGNvbnN0IHMgPSB7CiAgICAgIC4uLnQsCiAgICAgIGVkZ2VzOiBmCiAgICB9LCBuID0gT2JqZWN0LmtleXModC5jb250YWluZXJzKS5sZW5ndGgsIG0gPSAoaSAhPSBudWxsICYmIGkubW9kZSAmJiBpLm1vZGUgIT09ICJhdXRvIiA/IGkubW9kZSA6IG4gPiAwID8gImNvbmN1cnJlbnQiIDogImZsb3ciKSA9PT0gImNvbmN1cnJlbnQiID8gbmV3IHd0KChpID09IG51bGwgPyB2b2lkIDAgOiBpLmFzcGVjdFJhdGlvKSA/PyAxLjU1KSA6IG5ldyB1dChpKTsKICAgIHJldHVybiBRLmV4ZWN1dGUocywgbSwgYSk7CiAgfQp9CmNvbnN0IG10ID0gbmV3IHB0KCk7CnNlbGYub25tZXNzYWdlID0gYXN5bmMgKEcpID0+IHsKICBjb25zdCB7IGlkOiB0LCBncmFwaDogYSwgbWVhc3VyZW1lbnRzOiBpLCBvcHRpb25zOiBlIH0gPSBHLmRhdGE7CiAgdHJ5IHsKICAgIGNvbnN0IG8gPSBuZXcgTWFwKGkpLCBmID0gYXdhaXQgbXQuZXhlY3V0ZShhLCBvLCBlKTsKICAgIHNlbGYucG9zdE1lc3NhZ2UoeyBpZDogdCwgc3VjY2VzczogITAsIGxheW91dDogZiB9KTsKICB9IGNhdGNoIChvKSB7CiAgICBzZWxmLnBvc3RNZXNzYWdlKHsgaWQ6IHQsIHN1Y2Nlc3M6ICExLCBlcnJvcjogby5tZXNzYWdlIH0pOwogIH0KfTsK", je = (c) => Uint8Array.from(atob(c), (t) => t.charCodeAt(0)), fe = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", je(he)], { type: "text/javascript;charset=utf-8" });
function Je(c) {
  let t;
  try {
    if (t = fe && (self.URL || self.webkitURL).createObjectURL(fe), !t) throw "";
    const g = new Worker(t, {
      type: "module",
      name: c == null ? void 0 : c.name
    });
    return g.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(t);
    }), g;
  } catch {
    return new Worker(
      "data:text/javascript;base64," + he,
      {
        type: "module",
        name: c == null ? void 0 : c.name
      }
    );
  }
}
class Ue {
  constructor() {
    Dt(this, "worker", null);
    Dt(this, "pendingRequests", /* @__PURE__ */ new Map());
    Dt(this, "fallbackEngine", new ze());
    if (typeof Worker < "u")
      try {
        this.worker = new Je(), this.worker.onmessage = (t) => {
          const { id: g, success: a, layout: s, error: d } = t.data, r = this.pendingRequests.get(g);
          r && (this.pendingRequests.delete(g), a ? r.resolve(s) : r.reject(new Error(d)));
        }, this.worker.onerror = (t) => {
          console.warn("[SysFlow Worker] Error in worker, falling back to sync engine:", t);
        };
      } catch (t) {
        console.warn("[SysFlow Worker] Failed to instantiate worker. Falling back to sync engine:", t), this.worker = null;
      }
  }
  execute(t, g, a) {
    return this.worker ? new Promise((s, d) => {
      const r = `req_${Date.now()}_${Math.random()}`;
      this.pendingRequests.set(r, { resolve: s, reject: d });
      const e = Array.from(g.entries());
      this.worker.postMessage({
        id: r,
        graph: t,
        measurements: e,
        options: a
      });
    }) : this.fallbackEngine.execute(t, g, a);
  }
  dispose() {
    this.worker && (this.worker.terminate(), this.worker = null), this.pendingRequests.clear();
  }
}
class $e {
  canDrag() {
    return !0;
  }
  onDragMove(t) {
    return t.cursorWorld;
  }
  onDragEnd(t) {
    const { draggedEntity: g, hoveredEntity: a, graph: s } = t;
    return a && a.id === g.id ? null : a && s.containers[a.id] ? g.parentId === a.id ? null : {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: g.id,
        newParentId: a.id
      }
    } : !a && g.parentId !== null && g.parentId !== void 0 ? {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: g.id,
        newParentId: null
      }
    } : null;
  }
}
class ug {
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
    const {
      draggedEntity: g,
      selectedEntities: a,
      hoveredEdge: s,
      hoveredEntity: d,
      cursorWorld: r,
      startWorldPos: e,
      graph: i
    } = t, f = a && a.length > 1 ? a : [g], b = f.length > 1, h = Math.hypot(
      r.x - e.x,
      r.y - e.y
    );
    if (d && i.containers[d.id]) {
      const u = f.filter((G) => G.id !== d.id && G.parentId !== d.id).map((G) => G.id);
      return u.length === 0 ? null : b ? {
        type: "ENTITIES_REPARENT",
        payload: {
          entityIds: u,
          newParentId: d.id
        }
      } : {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: u[0],
          newParentId: d.id
        }
      };
    }
    if (!d && !s) {
      if (b) {
        if (h >= this.dragOffThreshold) {
          const L = f.filter((I) => I.parentId !== null && I.parentId !== void 0).map((I) => I.id);
          if (L.length > 0)
            return {
              type: "ENTITIES_REPARENT",
              payload: {
                entityIds: L,
                newParentId: null
              }
            };
        }
        return null;
      }
      const u = Object.values(i.edges).filter(
        (L) => L.targetId === g.id
      ), G = Object.values(i.edges).filter(
        (L) => L.sourceId === g.id
      );
      return u.length === 1 && G.length === 1 && u[0].sourceId !== G[0].targetId && h >= this.dragOffThreshold ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: g.id,
          incomingEdgeId: u[0].id,
          outgoingEdgeId: G[0].id
        }
      } : h >= this.dragOffThreshold && g.parentId !== null && g.parentId !== void 0 ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: g.id,
          newParentId: null
        }
      } : null;
    }
    if (b)
      return null;
    const p = (u) => {
      const G = i.nodes[u.id] || u;
      if (!G.ports || G.ports.length === 0) return "";
      const L = Object.values(i.edges).find((C) => C.targetId === u.id);
      if (L) {
        const C = G.ports.find((n) => n.id === L.targetPortId);
        if (C) return C.id;
      }
      const I = new Set(
        Object.values(i.edges).filter((C) => C.sourceId === u.id).map((C) => C.sourcePortId)
      ), o = G.ports.find((C) => !I.has(C.id));
      return o ? o.id : G.ports[0].id;
    };
    if (s)
      return s.sourceId === g.id || s.targetId === g.id ? null : {
        type: "EDGE_REWIRE",
        payload: {
          edgeId: s.id,
          newSourceId: s.sourceId,
          newTargetId: g.id,
          newTargetPortId: p(g)
        }
      };
    if (d && d.id !== g.id && i.nodes[d.id]) {
      const u = Object.values(i.edges).find(
        (G) => G.targetId === d.id && G.sourceId !== g.id
      );
      if (u)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: u.id,
            newSourceId: u.sourceId,
            newTargetId: g.id,
            newTargetPortId: p(g)
          }
        };
    }
    return null;
  }
}
function _e(c, t = { min: 0.15, max: 3 }) {
  const [g, a] = at({
    x: 80,
    y: 80,
    zoom: 1
  }), s = Ct(g), d = Ct(!1), r = Ct({ x: 0, y: 0 }), e = j(
    (C) => {
      const n = typeof C == "function" ? C(s.current) : C;
      s.current = n, a(n);
    },
    []
  ), i = j(
    (C, n) => {
      C === 0 && n === 0 || e((l) => ({
        ...l,
        x: l.x + C,
        y: l.y + n
      }));
    },
    [e]
  ), f = j(
    (C, n) => {
      if (!c.current) return { x: C, y: n };
      const l = c.current.getBoundingClientRect(), w = s.current;
      return {
        x: (C - l.left - w.x) / w.zoom,
        y: (n - l.top - w.y) / w.zoom
      };
    },
    [c]
  ), b = j(
    (C) => {
      if (!c.current) return;
      const n = [
        ...Object.values(C.nodes),
        ...Object.values(C.containers)
      ];
      if (n.length === 0) {
        e({ x: 80, y: 80, zoom: 1 });
        return;
      }
      let l = 1 / 0, w = 1 / 0, H = -1 / 0, S = -1 / 0;
      for (const Z of n)
        l = Math.min(l, Z.x), w = Math.min(w, Z.y), H = Math.max(H, Z.x + Z.width), S = Math.max(S, Z.y + Z.height);
      const E = c.current.getBoundingClientRect(), y = 80, K = Math.max(H - l, 100), A = Math.max(S - w, 100), m = (E.width - y * 2) / K, Y = (E.height - y * 2) / A, P = Math.min(
        Math.max(Math.min(m, Y), t.min),
        Math.min(t.max, 1.25)
      ), M = (E.width - K * P) / 2 - l * P, N = (E.height - A * P) / 2 - w * P;
      e({
        x: M,
        y: N,
        zoom: P
      });
    },
    [c, t, e]
  ), h = j(
    (C) => {
      if (C.preventDefault(), !!c.current)
        if (C.ctrlKey || C.metaKey) {
          const n = c.current.getBoundingClientRect(), l = C.clientX - n.left, w = C.clientY - n.top, H = s.current, S = C.deltaY < 0 ? 1.08 : 0.92, E = Math.min(
            Math.max(H.zoom * S, t.min),
            t.max
          ), y = l - (l - H.x) * (E / H.zoom), K = w - (w - H.y) * (E / H.zoom);
          e({ x: y, y: K, zoom: E });
        } else
          e((n) => ({
            ...n,
            x: n.x - C.deltaX,
            y: n.y - C.deltaY
          }));
    },
    [t, c, e]
  ), p = j((C, n) => {
    d.current = !0;
    const l = s.current;
    r.current = { x: C - l.x, y: n - l.y };
  }, []), u = j(
    (C, n) => {
      d.current && e((l) => ({
        ...l,
        x: C - r.current.x,
        y: n - r.current.y
      }));
    },
    [e]
  ), G = j(() => {
    d.current = !1;
  }, []), L = j(() => {
    e({ x: 80, y: 80, zoom: 1 });
  }, [e]), I = j(() => {
    e((C) => ({
      ...C,
      zoom: Math.min(C.zoom * 1.2, t.max)
    }));
  }, [t, e]), o = j(() => {
    e((C) => ({
      ...C,
      zoom: Math.max(C.zoom / 1.2, t.min)
    }));
  }, [t, e]);
  return {
    transform: g,
    setTransform: e,
    panBy: i,
    screenToWorld: f,
    onWheel: h,
    startPan: p,
    updatePan: u,
    endPan: G,
    resetTransform: L,
    zoomIn: I,
    zoomOut: o,
    zoomToFit: b,
    isPanning: d
  };
}
function qe(c) {
  const [t, g] = at(
    /* @__PURE__ */ new Map()
  );
  Ct(/* @__PURE__ */ new Map());
  const a = Ct(/* @__PURE__ */ new Map()), s = j((d, r) => {
    r ? a.current.set(d, r) : a.current.delete(d);
  }, []);
  return pt(() => {
    const d = new ResizeObserver((r) => {
      let e = !1;
      const i = new Map(t);
      for (const f of r) {
        const b = f.target.getAttribute("data-sysflow-measure-id");
        if (!b) continue;
        const h = Math.ceil(f.contentRect.width), p = Math.ceil(f.contentRect.height), u = i.get(b);
        (!u || u.width !== h || u.height !== p) && (i.set(b, { width: h, height: p }), e = !0);
      }
      e && g(i);
    });
    return a.current.forEach((r) => d.observe(r)), () => {
      d.disconnect();
    };
  }, [c]), { measurements: t, registerMeasureElement: s };
}
function tg(c, t, g, a, s, d = []) {
  const [r, e] = at(null), i = Ct(r);
  i.current = r;
  const f = Ct(null), b = Ct(!1), h = Ct(!1), [p, u] = at(null), G = Ct(null), L = Ct(null), I = j(
    (S, E) => {
      let y = null, K = 1 / 0;
      for (const [A, m] of Object.entries(t.containers))
        if (A !== E && S.x >= m.x && S.x <= m.x + m.width && S.y >= m.y && S.y <= m.y + m.height) {
          const Y = m.width * m.height;
          Y < K && (K = Y, y = c.containers[A] || null);
        }
      if (y) return y;
      for (const [A, m] of Object.entries(t.nodes))
        if (A !== E && S.x >= m.x && S.x <= m.x + m.width && S.y >= m.y && S.y <= m.y + m.height)
          return c.nodes[A] || null;
      return null;
    },
    [t, c]
  ), o = j(
    (S, E) => {
      let y = null, K = 45;
      for (const A of Object.values(c.edges)) {
        if (A.sourceId === E || A.targetId === E) continue;
        const m = t.nodes[A.sourceId] || t.containers[A.sourceId], Y = t.nodes[A.targetId] || t.containers[A.targetId];
        if (!m || !Y) continue;
        const P = m.x + m.width, M = m.y + m.height / 2, N = Y.x, Z = Y.y + Y.height / 2;
        for (let F = 0; F <= 10; F++) {
          const V = F / 10, W = (1 - V) * P + V * N, x = (1 - V) * M + V * Z, v = Math.hypot(S.x - W, S.y - x);
          v < K && (K = v, y = A);
        }
      }
      return y;
    },
    [t, c]
  ), C = j(
    (S, E) => {
      if (E.stopPropagation(), g.canDrag && !g.canDrag(S, c))
        return;
      const K = d.length > 1 && d.includes(S.id) ? d.map(
        (m) => c.nodes[m] ?? c.containers[m]
      ).filter((m) => !!m) : [S];
      f.current = { x: E.clientX, y: E.clientY }, b.current = !1, h.current = !1;
      const A = a(E.clientX, E.clientY);
      e({
        draggedEntity: S,
        draggedEntities: K.length > 0 ? K : [S],
        ghostPosition: A,
        startPosition: A
      });
    },
    [c, g, a, d]
  ), n = j(
    (S, E) => {
      const y = i.current;
      if (!y) return;
      !b.current && f.current && Math.hypot(
        S - f.current.x,
        E - f.current.y
      ) > 4 && (b.current = !0);
      const K = a(S, E), A = I(
        K,
        y.draggedEntity.id
      ), m = o(
        K,
        y.draggedEntity.id
      );
      G.current = A, L.current = m, A && c.containers[A.id] ? u(A.id) : u(null);
      const Y = g.onDragMove ? g.onDragMove({
        draggedEntity: y.draggedEntity,
        selectedEntities: y.draggedEntities,
        cursorWorld: K,
        startWorldPos: y.startPosition,
        hoveredEntity: A,
        hoveredEdge: m,
        graph: c,
        layout: t
      }) : K;
      Y && e((P) => P ? { ...P, ghostPosition: Y } : null);
    },
    [a, g, c, t, I, o]
  ), l = j(
    (S) => {
      n(S.clientX, S.clientY);
    },
    [n]
  ), w = j(
    (S) => {
      const E = i.current;
      if (!E) return;
      b.current && (h.current = !0, window.setTimeout(() => {
        h.current = !1;
      }, 0)), f.current = null, b.current = !1;
      const y = a(S.clientX, S.clientY), K = I(y, E.draggedEntity.id), A = o(y, E.draggedEntity.id), m = g.onDragEnd({
        draggedEntity: E.draggedEntity,
        selectedEntities: E.draggedEntities,
        cursorWorld: y,
        startWorldPos: E.startPosition,
        hoveredEntity: K,
        hoveredEdge: A,
        graph: c,
        layout: t
      });
      m && s(m), e(null), u(null), G.current = null, L.current = null;
    },
    [a, g, c, t, I, o, s]
  ), H = j(() => h.current ? (h.current = !1, !0) : !1, []);
  return {
    dragState: r,
    hoveredContainerId: p,
    handlePointerDown: C,
    handlePointerMove: l,
    handlePointerUp: w,
    updateDragAtScreenPos: n,
    consumeSuppressClick: H
  };
}
function eg(c, t) {
  const g = [], a = [], s = [], d = [], r = [], e = [], i = [], f = [];
  for (const [b, h] of Object.entries(t.nodes))
    c.nodes[b] ? c.nodes[b] !== h && a.push(h) : g.push(h);
  for (const b of Object.keys(c.nodes))
    t.nodes[b] || s.push(b);
  for (const [b, h] of Object.entries(t.containers))
    c.containers[b] ? c.containers[b] !== h && r.push(h) : d.push(h);
  for (const b of Object.keys(c.containers))
    t.containers[b] || e.push(b);
  for (const [b, h] of Object.entries(t.edges))
    c.edges[b] || i.push(h);
  for (const [b, h] of Object.entries(c.edges))
    t.edges[b] || f.push(h);
  return {
    createdNodes: g,
    updatedNodes: a,
    deletedNodes: s,
    createdContainers: d,
    updatedContainers: r,
    deletedContainers: e,
    createdEdges: i,
    deletedEdges: f
  };
}
function gg(c) {
  return c.createdNodes.length > 0 || c.updatedNodes.length > 0 || c.deletedNodes.length > 0 || c.deletedContainers && c.deletedContainers.length > 0 || c.createdEdges.length > 0 || c.deletedEdges.length > 0;
}
function fg(c, t) {
  const [g, a] = at({
    history: [c],
    index: 0
  }), [s, d] = at(null), r = Ct(t);
  r.current = t;
  const e = g.history[g.index] ?? g.history[0] ?? c, i = j((n) => {
    var w;
    const l = ie(n);
    if ((w = r.current) != null && w.onMutate) {
      const H = eg(e, l);
      gg(H) && r.current.onMutate(H);
    }
    a((H) => {
      const S = H.history.slice(0, H.index + 1);
      return {
        history: [...S, l],
        index: S.length
      };
    });
  }, [e]), f = j((n) => {
    const l = ie(n);
    a({
      history: [l],
      index: 0
    });
  }, []), b = j(() => {
    a((n) => ({
      ...n,
      index: Math.max(0, n.index - 1)
    }));
  }, []), h = j(() => {
    a((n) => ({
      ...n,
      index: Math.min(n.history.length - 1, n.index + 1)
    }));
  }, []), p = j(
    (n) => {
      var E;
      if (!n || n.length === 0) return;
      let l = n;
      if ((E = r.current) != null && E.canDelete) {
        const y = r.current.canDelete(n);
        if (typeof y == "boolean") {
          if (!y) return;
        } else Array.isArray(y) && (l = y);
      }
      if (l.length === 0) return;
      const w = { ...e.nodes }, H = { ...e.containers }, S = { ...e.edges };
      for (const y of l)
        delete w[y], delete H[y], delete S[y];
      i({
        ...e,
        nodes: w,
        containers: H,
        edges: S
      });
    },
    [e, i]
  ), u = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (n) => {
    const l = Math.random() * 16 | 0;
    return (n === "x" ? l : l & 3 | 8).toString(16);
  }), G = j(
    (n) => {
      var H, S, E;
      const l = e, w = r.current;
      if (n.type === "ENTITY_REPARENT") {
        const { entityId: y, newParentId: K } = n.payload, A = {
          ...l,
          nodes: { ...l.nodes },
          containers: { ...l.containers }
        };
        A.nodes[y] ? A.nodes[y] = { ...A.nodes[y], parentId: K } : A.containers[y] && (A.containers[y] = { ...A.containers[y], parentId: K }), i(A);
      } else if (n.type === "ENTITIES_REPARENT") {
        const { entityIds: y, newParentId: K } = n.payload;
        if (!y || y.length === 0) return;
        const A = { ...l.nodes }, m = { ...l.containers };
        let Y = !1;
        for (const P of y)
          A[P] && A[P].parentId !== K ? (A[P] = { ...A[P], parentId: K }, Y = !0) : m[P] && m[P].parentId !== K && (m[P] = {
            ...m[P],
            parentId: K
          }, Y = !0);
        Y && i({
          ...l,
          nodes: A,
          containers: m
        });
      } else if (n.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: y, direction: K, suggestedNewNodeId: A, suggestedNewEdge1Id: m, suggestedNewEdge2Id: Y } = n.payload, P = l.edges[y.id];
        if (!P) return;
        const M = l.nodes[P.sourceId];
        if (w != null && w.canConnect && (!w.canConnect(P.sourceId, A) || !w.canConnect(A, P.targetId)))
          return;
        const N = K === "BT", Z = K === "TB", F = `p_in_${Date.now()}`, V = `p_out_${Date.now() + 1}`;
        let W = "left", x = "right";
        N ? (W = "bottom", x = "top") : Z ? (W = "top", x = "bottom") : K === "RL" && (W = "right", x = "left");
        const v = (H = w == null ? void 0 : w.createNodeEntity) == null ? void 0 : H.call(w, {
          edge: P,
          direction: K,
          suggestedType: (M == null ? void 0 : M.type) || "FlowTask"
        }), Q = {
          id: (v == null ? void 0 : v.id) || A,
          label: (v == null ? void 0 : v.label) || `Node ${Object.keys(l.nodes).length + 1}`,
          type: (v == null ? void 0 : v.type) || (M == null ? void 0 : M.type) || "FlowTask",
          parentId: (v == null ? void 0 : v.parentId) ?? (M == null ? void 0 : M.parentId) ?? null,
          ports: (v == null ? void 0 : v.ports) || [
            { id: F, label: "in", side: W },
            { id: V, label: "out", side: x }
          ],
          data: (v == null ? void 0 : v.data) || {},
          ...v
        }, J = Q.ports.find((_) => _.label.toLowerCase().includes("in")) || Q.ports.find((_) => _.side === (N ? "bottom" : "top")) || Q.ports[0], It = Q.ports.find((_) => _.label.toLowerCase().includes("out")) || Q.ports.find((_) => _.side === (N ? "top" : "bottom")) || Q.ports[Q.ports.length - 1], dt = J ? J.id : F, U = It ? It.id : V, ct = {
          id: m,
          sourceId: P.sourceId,
          sourcePortId: P.sourcePortId,
          targetId: Q.id,
          targetPortId: dt
        }, Bt = {
          id: Y,
          sourceId: Q.id,
          sourcePortId: U,
          targetId: P.targetId,
          targetPortId: P.targetPortId
        }, $ = { ...l.edges };
        delete $[P.id], $[m] = ct, $[Y] = Bt, i({
          ...l,
          nodes: { ...l.nodes, [Q.id]: Q },
          edges: $
        });
      } else if (n.type === "NODE_EXTRACT") {
        const { incomingEdgeId: y, outgoingEdgeId: K } = n.payload, A = l.edges[y], m = l.edges[K];
        if (!A || !m || w != null && w.canConnect && !w.canConnect(A.sourceId, m.targetId))
          return;
        const Y = { ...l.edges };
        delete Y[y], delete Y[K];
        const P = u();
        Y[P] = {
          id: P,
          sourceId: A.sourceId,
          sourcePortId: A.sourcePortId,
          targetId: m.targetId,
          targetPortId: m.targetPortId
        }, i({
          ...l,
          edges: Y
        });
      } else if (n.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: y,
          position: K,
          portId: A,
          direction: m,
          suggestedNewNodeId: Y,
          suggestedNewEdgeId: P
        } = n.payload, M = m === "BT", N = m === "TB", Z = m === "RL", F = M ? "bottom" : N ? "top" : Z ? "right" : "left", V = M ? "top" : N ? "bottom" : Z ? "left" : "right", W = `p_in_${Date.now()}`, x = `p_out_${Date.now() + 1}`, v = A ? y.ports.find((z) => z.id === A) : void 0, Q = ((S = v == null ? void 0 : v.label) == null ? void 0 : S.toLowerCase()) || "", J = Q === "in" || Q.startsWith("in_") || Q.endsWith("_in"), It = Q === "out" || Q.startsWith("out_") || Q.endsWith("_out"), U = J ? !0 : It ? !1 : M && K === "bottom" || N && K === "top" || !M && !N && !Z && K === "left" || Z && K === "right", ct = U ? Y : y.id, Bt = U ? y.id : Y;
        if (w != null && w.canConnect && !w.canConnect(ct, Bt))
          return;
        const $ = (E = w == null ? void 0 : w.createNodeEntity) == null ? void 0 : E.call(w, {
          sourceNode: y,
          position: K,
          direction: m,
          suggestedType: y.type
        }), _ = {
          id: ($ == null ? void 0 : $.id) || Y,
          label: ($ == null ? void 0 : $.label) || `Node ${Object.keys(l.nodes).length + 1}`,
          type: ($ == null ? void 0 : $.type) || y.type,
          ports: ($ == null ? void 0 : $.ports) || [
            { id: W, label: "in", side: F },
            { id: x, label: "out", side: V }
          ],
          data: ($ == null ? void 0 : $.data) || {},
          parentId: ($ == null ? void 0 : $.parentId) ?? (y == null ? void 0 : y.parentId) ?? null,
          ...$
        }, ht = _.ports.find((z) => z.label.toLowerCase().includes("in")) || _.ports.find((z) => z.side === F) || _.ports[0], it = _.ports.find((z) => z.label.toLowerCase().includes("out")) || _.ports.find((z) => z.side === V) || _.ports[_.ports.length - 1], Qt = ht ? ht.id : W, Mt = it ? it.id : x, Zt = v || y.ports.find((z) => z.label.toLowerCase() === "in") || y.ports[0], q = v || y.ports.find((z) => z.label.toLowerCase() === "out") || y.ports[y.ports.length - 1], St = U ? {
          id: P,
          sourceId: _.id,
          sourcePortId: Mt,
          targetId: y.id,
          targetPortId: (Zt == null ? void 0 : Zt.id) || "in"
        } : {
          id: P,
          sourceId: y.id,
          sourcePortId: (q == null ? void 0 : q.id) || "out",
          targetId: _.id,
          targetPortId: Qt
        };
        i({
          ...l,
          nodes: { ...l.nodes, [_.id]: _ },
          edges: { ...l.edges, [P]: St }
        });
      } else if (n.type === "CONTAINER_TOGGLE_COLLAPSE") {
        const { containerId: y, collapsed: K } = n.payload;
        l.containers[y] && i({
          ...l,
          containers: {
            ...l.containers,
            [y]: { ...l.containers[y], collapsed: K }
          }
        });
      } else if (n.type === "NODE_UPDATE") {
        const { id: y, updates: K } = n.payload;
        l.nodes[y] && i({
          ...l,
          nodes: {
            ...l.nodes,
            [y]: { ...l.nodes[y], ...K }
          }
        });
      } else if (n.type === "EDGE_CREATE") {
        const y = n.payload.edge, K = y.sourceId, A = y.targetId, m = y.sourcePortId, Y = y.targetPortId;
        if (w != null && w.canConnect && !w.canConnect(K, A, m, Y))
          return;
        const P = n.payload.id || y.id || u();
        i({
          ...l,
          edges: {
            ...l.edges,
            [P]: { id: P, ...y }
          }
        });
      } else if (n.type === "EDGE_DELETE") {
        const y = n.payload.edgeId || n.payload.id, K = { ...l.edges };
        delete K[y], i({ ...l, edges: K });
      } else if (n.type === "EDGE_REWIRE") {
        const { edgeId: y, newTargetId: K, newTargetPortId: A } = n.payload;
        if (!K || !l.edges[y]) return;
        const m = K, Y = l.edges[y], P = Y.sourceId, M = Y.targetId;
        if (m === P || m === M) return;
        const N = Object.values(l.edges).find((U) => U.targetId === m), Z = Object.values(l.edges).find((U) => U.sourceId === m), F = N && Z && N.sourceId !== Z.targetId;
        if (w != null && w.canConnect && (F && !w.canConnect(N.sourceId, Z.targetId) || !w.canConnect(P, m) || !w.canConnect(m, M)))
          return;
        const V = { ...l.edges };
        if (F) {
          delete V[N.id], delete V[Z.id];
          const U = u();
          V[U] = {
            id: U,
            sourceId: N.sourceId,
            sourcePortId: N.sourcePortId,
            targetId: Z.targetId,
            targetPortId: Z.targetPortId
          };
        } else
          N && delete V[N.id], Z && delete V[Z.id];
        const W = l.nodes[m], x = A && (W == null ? void 0 : W.ports.find((U) => U.id === A)) || (W == null ? void 0 : W.ports.find((U) => {
          var ct;
          return (ct = U.label) == null ? void 0 : ct.toLowerCase().includes("in");
        })) || (W == null ? void 0 : W.ports.find((U) => U.side === "bottom")) || (W == null ? void 0 : W.ports[0]), v = (W == null ? void 0 : W.ports.find((U) => {
          var ct;
          return U.id !== (x == null ? void 0 : x.id) && ((ct = U.label) == null ? void 0 : ct.toLowerCase().includes("out"));
        })) || (W == null ? void 0 : W.ports.find((U) => U.id !== (x == null ? void 0 : x.id) && U.side === "top")) || (W == null ? void 0 : W.ports.find((U) => U.id !== (x == null ? void 0 : x.id))) || x, Q = (x == null ? void 0 : x.id) || "p_in", J = (v == null ? void 0 : v.id) || "p_out";
        delete V[y];
        const It = u();
        V[It] = {
          id: It,
          sourceId: P,
          sourcePortId: Y.sourcePortId,
          targetId: m,
          targetPortId: Q
        };
        const dt = u();
        V[dt] = {
          id: dt,
          sourceId: m,
          sourcePortId: J,
          targetId: M,
          targetPortId: Y.targetPortId
        }, i({ ...l, edges: V });
      } else {
        const y = n;
        if (y.type === "NODE_DELETE" || y.type === "DELETE_SELECTION" || y.type === "SELECTION_DELETE") {
          const K = y.payload || {}, A = [];
          K.nodeId && A.push(K.nodeId), K.id && A.push(K.id), Array.isArray(K.selectedIds) && A.push(...K.selectedIds), Array.isArray(K.ids) && A.push(...K.ids), p(A);
        }
      }
    },
    [e, i, p]
  );
  function L(n, l) {
    const w = /* @__PURE__ */ new Set(), H = /* @__PURE__ */ new Set(), S = [];
    for (const A of l)
      n.containers[A] && !w.has(A) ? (w.add(A), S.push(A)) : n.nodes[A] && H.add(A);
    for (; S.length > 0; ) {
      const A = S.shift();
      for (const m of Object.values(n.containers))
        m.parentId === A && !w.has(m.id) && (w.add(m.id), S.push(m.id));
      for (const m of Object.values(n.nodes))
        m.parentId === A && H.add(m.id);
    }
    const E = Array.from(w).map(
      (A) => JSON.parse(JSON.stringify(n.containers[A]))
    ), y = Array.from(H).map(
      (A) => JSON.parse(JSON.stringify(n.nodes[A]))
    ), K = Object.values(n.edges).filter((A) => H.has(A.sourceId) && H.has(A.targetId)).map((A) => JSON.parse(JSON.stringify(A)));
    return { nodes: y, containers: E, edges: K, nodeIds: H, containerIds: w };
  }
  const I = j(
    (n) => {
      const l = Array.isArray(n) ? n : [n], { nodes: w, containers: H, edges: S } = L(e, l);
      w.length === 0 && H.length === 0 || d({
        nodes: w,
        containers: H,
        edges: S,
        isCut: !1
      });
    },
    [e]
  ), o = j(
    (n) => {
      var P;
      const l = Array.isArray(n) ? n : [n], { nodes: w, containers: H, edges: S, nodeIds: E, containerIds: y } = L(e, l);
      if (w.length === 0 && H.length === 0) return;
      const K = [...E, ...y];
      if ((P = r.current) != null && P.canDelete) {
        const M = r.current.canDelete(K);
        if (M === !1 || Array.isArray(M) && M.length === 0) return;
      }
      d({
        nodes: w,
        containers: H,
        edges: S,
        isCut: !0
      });
      const A = { ...e.nodes }, m = { ...e.containers }, Y = { ...e.edges };
      for (const M of E) delete A[M];
      for (const M of y) delete m[M];
      for (const M of S) delete Y[M.id];
      i({
        ...e,
        nodes: A,
        containers: m,
        edges: Y
      });
    },
    [e, i]
  ), C = j(() => {
    if (!s || s.nodes.length === 0 && s.containers.length === 0)
      return [];
    const n = /* @__PURE__ */ new Map(), l = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Map();
    for (const A of s.containers)
      n.set(A.id, u());
    for (const A of s.nodes)
      l.set(A.id, u());
    const H = (A) => A && (n.has(A) ? n.get(A) : e.containers[A] ? A : null), S = { ...e.containers }, E = { ...e.nodes }, y = { ...e.edges }, K = [];
    for (const A of s.containers) {
      const m = n.get(A.id), Y = !A.parentId || !n.has(A.parentId);
      S[m] = {
        ...JSON.parse(JSON.stringify(A)),
        id: m,
        parentId: H(A.parentId),
        label: A.label && Y ? `${A.label} (Copy)` : A.label || ""
      }, K.push(m);
    }
    for (const A of s.nodes) {
      const m = l.get(A.id), Y = !A.parentId || !n.has(A.parentId), P = (A.ports || []).map((M) => {
        const N = u();
        return w.set(`${A.id}::${M.id}`, N), {
          ...JSON.parse(JSON.stringify(M)),
          id: N
        };
      });
      E[m] = {
        ...JSON.parse(JSON.stringify(A)),
        id: m,
        parentId: H(A.parentId),
        label: A.label && Y ? `${A.label} (Copy)` : A.label || "",
        ports: P
      }, K.push(m);
    }
    for (const A of s.edges) {
      const m = l.get(A.sourceId), Y = l.get(A.targetId), P = w.get(
        `${A.sourceId}::${A.sourcePortId}`
      ), M = w.get(
        `${A.targetId}::${A.targetPortId}`
      );
      if (!m || !Y || !P || !M)
        continue;
      const N = u();
      y[N] = {
        ...JSON.parse(JSON.stringify(A)),
        id: N,
        sourceId: m,
        sourcePortId: P,
        targetId: Y,
        targetPortId: M
      };
    }
    return i({
      ...e,
      containers: S,
      nodes: E,
      edges: y
    }), K;
  }, [s, e, i]);
  return {
    graph: e,
    setGraphDirect: f,
    applyAction: G,
    undo: b,
    redo: h,
    copyEntity: I,
    cutEntity: o,
    pasteEntity: C,
    deleteSelection: p,
    canUndo: g.index > 0,
    canRedo: g.index < g.history.length - 1
  };
}
const og = ({
  graph: c,
  registerMeasureElement: t,
  nodeTypes: g,
  containerTypes: a
}) => {
  const s = Object.values(c.nodes), d = Object.values(c.containers);
  return /* @__PURE__ */ gt("div", { className: "sysflow-measure-layer", "aria-hidden": "true", children: [
    s.map((r) => {
      const e = r.type ? g == null ? void 0 : g[r.type] : null;
      return /* @__PURE__ */ T(
        "div",
        {
          ref: (i) => t(r.id, i),
          "data-sysflow-measure-id": r.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: e ? /* @__PURE__ */ T(e, { node: r, selected: !1 }) : /* @__PURE__ */ gt("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ T("div", { style: { fontWeight: 600 }, children: r.label }),
            r.ports.length > 0 && /* @__PURE__ */ gt("div", { style: { fontSize: "11px", marginTop: 4, opacity: 0.7 }, children: [
              "Ports: ",
              r.ports.map((i) => i.label).join(", ")
            ] })
          ] })
        },
        `measure-node-${r.id}`
      );
    }),
    d.map((r) => {
      const e = r.type ? a == null ? void 0 : a[r.type] : null;
      return /* @__PURE__ */ T(
        "div",
        {
          ref: (i) => t(r.id, i),
          "data-sysflow-measure-id": r.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: e ? /* @__PURE__ */ T(e, { container: r, selected: !1 }) : /* @__PURE__ */ T("div", { className: "sysflow-container-header", children: r.label })
        },
        `measure-container-${r.id}`
      );
    })
  ] });
}, ng = ({
  graph: c,
  layout: t,
  selectedIds: g,
  direction: a = "TB",
  showArrows: s = !0,
  routing: d = "auto",
  portOptions: r,
  enableEdgeQuickAdd: e = !0,
  onEdgeClick: i,
  onInsertNodeOnEdge: f
}) => {
  const [b, h] = at(null), p = d === "step" || d === "auto" && (a === "LR" || a === "RL"), u = (I, o, C) => {
    var Y, P, M, N;
    let n = I, l = null;
    for ((Y = c.containers[I]) != null && Y.collapsed && (l = c.containers[I]); n; ) {
      const Z = ((P = c.nodes[n]) == null ? void 0 : P.parentId) ?? ((M = c.containers[n]) == null ? void 0 : M.parentId) ?? null;
      Z && ((N = c.containers[Z]) != null && N.collapsed) && (l = c.containers[Z]), n = Z;
    }
    if (l) {
      const Z = t.containers[l.id];
      if (!Z)
        return { x: 0, y: 0, side: C ? "right" : "left", valid: !1, entityId: l.id };
      let F, V, W;
      return a === "TB" ? (F = C ? "bottom" : "top", V = Z.x + Z.width / 2, W = C ? Z.y + Z.height : Z.y) : a === "BT" ? (F = C ? "top" : "bottom", V = Z.x + Z.width / 2, W = C ? Z.y : Z.y + Z.height) : a === "RL" ? (F = C ? "left" : "right", V = C ? Z.x : Z.x + Z.width, W = Z.y + Z.height / 2) : (F = C ? "right" : "left", V = C ? Z.x + Z.width : Z.x, W = Z.y + Z.height / 2), { x: V, y: W, side: F, valid: !0, entityId: l.id };
    }
    if (!!c.containers[I]) {
      const Z = t.containers[I];
      if (!Z) return { x: 0, y: 0, side: C ? "right" : "left", valid: !1, entityId: I };
      let F, V, W;
      return a === "TB" ? (F = Z.x + Z.width / 2, V = C ? Z.y + Z.height : Z.y, W = C ? "bottom" : "top") : a === "BT" ? (F = Z.x + Z.width / 2, V = C ? Z.y : Z.y + Z.height, W = C ? "top" : "bottom") : a === "RL" ? (F = C ? Z.x : Z.x + Z.width, V = Z.y + Z.height / 2, W = C ? "left" : "right") : (F = C ? Z.x + Z.width : Z.x, V = Z.y + Z.height / 2, W = C ? "right" : "left"), { x: F, y: V, side: W, valid: !0, entityId: I };
    }
    const H = c.nodes[I], S = t.nodes[I];
    if (!H || !S)
      return { x: 0, y: 0, side: C ? "right" : "left", valid: !1, entityId: I };
    const y = vt(
      H,
      S,
      a,
      c.edges,
      r
    ).get(o);
    if (y)
      return { x: y.worldX, y: y.worldY, side: y.side, valid: !0, entityId: I };
    let K, A, m;
    return a === "TB" ? (K = S.x + S.width / 2, A = C ? S.y + S.height : S.y, m = C ? "bottom" : "top") : a === "BT" ? (K = S.x + S.width / 2, A = C ? S.y : S.y + S.height, m = C ? "top" : "bottom") : a === "RL" ? (K = C ? S.x : S.x + S.width, A = S.y + S.height / 2, m = C ? "left" : "right") : (K = C ? S.x + S.width : S.x, A = S.y + S.height / 2, m = C ? "right" : "left"), { x: K, y: A, side: m, valid: !0, entityId: I };
  }, G = (I, o) => {
    const C = (I.x + o.x) / 2, n = (I.y + o.y) / 2;
    if (I.side === "right" && o.side === "left") {
      if (o.x >= I.x + 20)
        return {
          pathStr: `M ${I.x} ${I.y} L ${C} ${I.y} L ${C} ${o.y} L ${o.x} ${o.y}`,
          center: { x: C, y: n }
        };
      {
        const l = o.y >= I.y ? I.y - 40 : I.y + 40;
        return {
          pathStr: `M ${I.x} ${I.y} L ${I.x + 20} ${I.y} L ${I.x + 20} ${l} L ${o.x - 20} ${l} L ${o.x - 20} ${o.y} L ${o.x} ${o.y}`,
          center: { x: C, y: l }
        };
      }
    }
    if (I.side === "left" && o.side === "right") {
      if (o.x <= I.x - 20)
        return {
          pathStr: `M ${I.x} ${I.y} L ${C} ${I.y} L ${C} ${o.y} L ${o.x} ${o.y}`,
          center: { x: C, y: n }
        };
      {
        const l = o.y >= I.y ? I.y - 40 : I.y + 40;
        return {
          pathStr: `M ${I.x} ${I.y} L ${I.x - 20} ${I.y} L ${I.x - 20} ${l} L ${o.x + 20} ${l} L ${o.x + 20} ${o.y} L ${o.x} ${o.y}`,
          center: { x: C, y: l }
        };
      }
    }
    if (I.side === "bottom" && o.side === "top") {
      if (o.y >= I.y + 16)
        return {
          pathStr: `M ${I.x} ${I.y} L ${I.x} ${n} L ${o.x} ${n} L ${o.x} ${o.y}`,
          center: { x: C, y: n }
        };
      {
        const l = o.x >= I.x ? I.x + 50 : I.x - 50;
        return {
          pathStr: `M ${I.x} ${I.y} L ${I.x} ${I.y + 20} L ${l} ${I.y + 20} L ${l} ${o.y - 20} L ${o.x} ${o.y - 20} L ${o.x} ${o.y}`,
          center: { x: l, y: n }
        };
      }
    }
    if (I.side === "top" && o.side === "bottom") {
      if (o.y <= I.y - 16)
        return {
          pathStr: `M ${I.x} ${I.y} L ${I.x} ${n} L ${o.x} ${n} L ${o.x} ${o.y}`,
          center: { x: C, y: n }
        };
      {
        const l = o.x >= I.x ? I.x + 50 : I.x - 50;
        return {
          pathStr: `M ${I.x} ${I.y} L ${I.x} ${I.y - 20} L ${l} ${I.y - 20} L ${l} ${o.y + 20} L ${o.x} ${o.y + 20} L ${o.x} ${o.y}`,
          center: { x: l, y: n }
        };
      }
    }
    return {
      pathStr: `M ${I.x} ${I.y} L ${C} ${I.y} L ${C} ${o.y} L ${o.x} ${o.y}`,
      center: { x: C, y: n }
    };
  }, L = (I, o) => {
    const C = o.x - I.x, n = o.y - I.y;
    let l = I.x, w = I.y, H = o.x, S = o.y;
    if (I.side === "bottom" && o.side === "top")
      if (n > 0) {
        const K = Math.min(28, n * 0.4);
        w = I.y + Math.max(K, n * 0.5), S = o.y - Math.max(K, n * 0.5);
      } else {
        const K = C >= 0 ? 1 : -1, A = Math.max(40, Math.abs(C) * 0.2);
        l = I.x + A * K, w = I.y + 40, H = o.x + A * K, S = o.y - 40;
      }
    else if (I.side === "top" && o.side === "bottom")
      if (n < 0) {
        const K = Math.min(28, Math.abs(n) * 0.4);
        w = I.y - Math.max(K, Math.abs(n) * 0.5), S = o.y + Math.max(K, Math.abs(n) * 0.5);
      } else {
        const K = C >= 0 ? 1 : -1, A = Math.max(40, Math.abs(C) * 0.2);
        l = I.x + A * K, w = I.y - 40, H = o.x + A * K, S = o.y + 40;
      }
    else if (I.side === "right" && o.side === "left")
      C > 0 ? (l = I.x + C * 0.5, H = o.x - C * 0.5) : (l = I.x + 50, w = I.y - 50, H = o.x - 50, S = o.y - 50);
    else if (I.side === "left" && o.side === "right")
      C < 0 ? (l = I.x + C * 0.5, H = o.x - C * 0.5) : (l = I.x - 50, w = I.y - 50, H = o.x + 50, S = o.y - 50);
    else {
      const K = {
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 },
        top: { x: 0, y: -1 },
        bottom: { x: 0, y: 1 }
      }, A = K[I.side] || { x: 0, y: 1 }, m = K[o.side] || { x: 0, y: -1 }, Y = Math.min(60, Math.hypot(C, n) * 0.35);
      l = I.x + A.x * Y, w = I.y + A.y * Y, H = o.x + m.x * Y, S = o.y + m.y * Y;
    }
    const E = 0.125 * I.x + 0.375 * l + 0.375 * H + 0.125 * o.x, y = 0.125 * I.y + 0.375 * w + 0.375 * S + 0.125 * o.y;
    return {
      pathStr: `M ${I.x} ${I.y} C ${l} ${w} ${H} ${S} ${o.x} ${o.y}`,
      center: { x: E, y }
    };
  };
  return /* @__PURE__ */ gt("svg", { className: "sysflow-edge-layer", children: [
    /* @__PURE__ */ gt("defs", { children: [
      /* @__PURE__ */ T(
        "marker",
        {
          id: "sysflow-arrow",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ T("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-stroke)" })
        }
      ),
      /* @__PURE__ */ T(
        "marker",
        {
          id: "sysflow-arrow-selected",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ T("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-selected)" })
        }
      )
    ] }),
    Object.values(c.edges).map((I) => {
      const o = u(I.sourceId, I.sourcePortId, !0), C = u(I.targetId, I.targetPortId, !1);
      if (!o.valid || !C.valid || o.entityId === C.entityId) return null;
      const n = g.includes(I.id), l = b === I.id, { pathStr: w, center: H } = p ? G(o, C) : L(o, C);
      return /* @__PURE__ */ gt(
        "g",
        {
          onMouseEnter: () => h(I.id),
          onMouseLeave: () => h(null),
          children: [
            /* @__PURE__ */ T(
              "path",
              {
                d: w,
                fill: "none",
                stroke: "transparent",
                strokeWidth: 24,
                style: { cursor: "pointer", pointerEvents: "stroke" },
                onClick: (S) => {
                  S.stopPropagation(), i == null || i(I.id);
                }
              }
            ),
            /* @__PURE__ */ T(
              "path",
              {
                d: w,
                fill: "none",
                stroke: n ? "var(--sysflow-edge-selected)" : l ? "var(--sysflow-edge-hover, #38bdf8)" : "var(--sysflow-edge-stroke)",
                strokeWidth: n ? 2.5 : l ? 2.25 : 1.75,
                strokeLinejoin: "round",
                strokeLinecap: "round",
                style: { pointerEvents: "none" },
                markerEnd: s ? n ? "url(#sysflow-arrow-selected)" : "url(#sysflow-arrow)" : void 0
              }
            ),
            e && l && f && /* @__PURE__ */ T("g", { transform: `translate(${H.x}, ${H.y})`, children: /* @__PURE__ */ gt(
              "g",
              {
                className: "sysflow-edge-quick-add",
                style: { pointerEvents: "all", cursor: "pointer" },
                onClick: (S) => {
                  S.preventDefault(), S.stopPropagation(), f(I);
                },
                children: [
                  /* @__PURE__ */ T("circle", { r: 16, fill: "transparent" }),
                  /* @__PURE__ */ T(
                    "circle",
                    {
                      r: 10,
                      className: "sysflow-edge-add-circle",
                      fill: "#0ea5e9",
                      stroke: "#ffffff",
                      strokeWidth: 1.5
                    }
                  ),
                  /* @__PURE__ */ T(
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
        I.id
      );
    })
  ] });
}, Ig = ({
  entity: c,
  layout: t,
  direction: g = "LR",
  edges: a,
  portOptions: s,
  enableQuickAdd: d = !1,
  onAddConnectedNode: r
}) => {
  const [e, i] = at(null);
  if (!c.ports || c.ports.length === 0)
    return null;
  const f = vt(
    c,
    t,
    g,
    a,
    s
  );
  return /* @__PURE__ */ T(_t, { children: c.ports.map((b) => {
    const h = f.get(b.id);
    if (!h) return null;
    const p = e === b.id;
    return /* @__PURE__ */ gt(
      "div",
      {
        className: "sysflow-port-hit-area",
        style: {
          left: `${h.localX}px`,
          top: `${h.localY}px`
        },
        title: `${b.label} (${h.side})`,
        onMouseEnter: () => i(b.id),
        onMouseLeave: () => i((u) => u === b.id ? null : u),
        children: [
          /* @__PURE__ */ T("div", { className: `sysflow-port-anchor sysflow-port-${h.side}` }),
          d && p && r && /* @__PURE__ */ T(
            "button",
            {
              type: "button",
              className: "sysflow-port-quick-add-btn",
              title: `Add connected node on "${b.label}"`,
              onPointerDown: (u) => u.stopPropagation(),
              onPointerUp: (u) => u.stopPropagation(),
              onClick: (u) => {
                u.preventDefault(), u.stopPropagation(), r(c, b.id, h.side);
              },
              children: "+"
            }
          )
        ]
      },
      b.id
    );
  }) });
}, sg = ({
  node: c,
  layout: t,
  selected: g = !1,
  isDrawingEdge: a = !1,
  isDrawingSource: s = !1,
  direction: d = "LR",
  edges: r,
  portOptions: e,
  enableQuickAdd: i = !1,
  onAddConnectedNode: f,
  onPointerDown: b,
  onMouseEnter: h,
  onMouseLeave: p,
  onClick: u,
  customRenderer: G
}) => /* @__PURE__ */ gt(
  "div",
  {
    className: `sysflow-node ${g ? "sysflow-selected" : ""} ${s ? "sysflow-drawing-source" : ""} ${c.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (L) => {
      if (a) {
        L.stopPropagation();
        return;
      }
      b == null || b(c, L);
    },
    onMouseEnter: () => h == null ? void 0 : h(c.id),
    onMouseLeave: () => p == null ? void 0 : p(c.id),
    onClick: u,
    children: [
      /* @__PURE__ */ T(
        Ig,
        {
          entity: c,
          layout: t,
          direction: d,
          edges: r,
          portOptions: e,
          enableQuickAdd: i && !a,
          onAddConnectedNode: f
        }
      ),
      G ? /* @__PURE__ */ T(G, { node: c, selected: g }) : /* @__PURE__ */ gt("div", { style: { padding: "10px 14px" }, children: [
        /* @__PURE__ */ T("div", { style: { fontWeight: 600, fontSize: "13px" }, children: c.label }),
        c.ports.length > 0 && /* @__PURE__ */ gt("div", { style: { fontSize: "11px", opacity: 0.6, marginTop: "4px" }, children: [
          c.ports.length,
          " Port",
          c.ports.length > 1 ? "s" : ""
        ] })
      ] })
    ]
  }
), ig = ({
  container: c,
  layout: t,
  selected: g,
  isHovered: a = !1,
  hasChildren: s = !1,
  onToggleCollapse: d,
  onPointerDown: r,
  onMouseEnter: e,
  onMouseLeave: i,
  onClick: f,
  customRenderer: b
}) => /* @__PURE__ */ T(
  "div",
  {
    className: `sysflow-container ${g ? "sysflow-selected" : ""} ${a ? "sysflow-hovered" : ""} ${c.className || ""}`,
    style: {
      transform: `translate(${t.x}px, ${t.y}px)`,
      width: `${t.width}px`,
      height: `${t.height}px`
    },
    onPointerDown: (h) => r(c, h),
    onMouseEnter: e,
    onMouseLeave: i,
    onClick: f,
    children: b ? /* @__PURE__ */ T(
      b,
      {
        container: c,
        selected: g,
        hasChildren: s,
        onToggleCollapse: d
      }
    ) : /* @__PURE__ */ gt(_t, { children: [
      /* @__PURE__ */ gt("div", { className: "sysflow-container-header", children: [
        /* @__PURE__ */ T("span", { className: "sysflow-container-title", title: c.label, children: c.label }),
        /* @__PURE__ */ T(
          "button",
          {
            className: "sysflow-collapse-btn",
            onPointerDown: (h) => h.stopPropagation(),
            onPointerUp: (h) => h.stopPropagation(),
            onClick: (h) => {
              h.stopPropagation(), d(c.id, !c.collapsed);
            },
            children: c.collapsed ? "Expand ⊞" : "Collapse ⊟"
          }
        )
      ] }),
      !c.collapsed && !s && /* @__PURE__ */ T("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function Vt(c) {
  return Math.max(0, Math.min(1, c));
}
function Cg({
  containerRef: c,
  enabled: t,
  pointerRef: g,
  panBy: a,
  onScrollTick: s,
  edgeThreshold: d = 48,
  maxSpeed: r = 900
}) {
  const e = Ct(s);
  e.current = s, pt(() => {
    if (!t) return;
    let i = 0, f = performance.now();
    const b = (h) => {
      var L;
      const p = Math.min((h - f) / 1e3, 0.05);
      f = h;
      const u = c.current, G = g.current;
      if (u && G) {
        const I = u.getBoundingClientRect();
        let o = 0, C = 0;
        const n = G.x - I.left, l = I.right - G.x, w = G.y - I.top, H = I.bottom - G.y;
        if (n < d ? o += Vt(1 - n / d) : l < d && (o -= Vt(1 - l / d)), w < d ? C += Vt(1 - w / d) : H < d && (C -= Vt(1 - H / d)), o !== 0 || C !== 0) {
          const S = Math.sign(o) * o * o * r * p, E = Math.sign(C) * C * C * r * p;
          a(S, E), (L = e.current) == null || L.call(e, G);
        }
      }
      i = requestAnimationFrame(b);
    };
    return i = requestAnimationFrame(b), () => cancelAnimationFrame(i);
  }, [t, c, g, a, d, r]);
}
const dg = {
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
function cg(c) {
  if (!c) return {};
  const t = {};
  for (const [g, a] of Object.entries(c))
    if (a !== void 0) {
      const s = dg[g] || `--sysflow-${g.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
      t[s] = a;
    }
  return t;
}
const rg = new $e(), Bg = ({
  graph: c,
  onChange: t,
  history: g,
  enableShortcuts: a = !0,
  onNodeClick: s,
  layoutEngine: d,
  interactionStrategy: r = rg,
  direction: e = "TB",
  layoutOptions: i,
  portPlacementMode: f,
  routing: b,
  showEdgeArrows: h = !0,
  nodeTypes: p,
  containerTypes: u,
  zoomBounds: G,
  className: L = "",
  selectedIds: I = [],
  theme: o = "dark",
  themeTokens: C,
  style: n,
  enableQuickAdd: l,
  enableEdgeQuickAdd: w,
  isDrawingEdge: H,
  onDrawingEdgeChange: S,
  onNodeCreate: E,
  onEdgeCreate: y,
  onNodeDelete: K,
  onContainerDelete: A,
  onEdgeDelete: m,
  edgeScrollMode: Y = "always",
  edgeScrollThreshold: P = 15,
  edgeScrollSpeed: M = 900
}) => {
  var ne, Ie, se;
  const N = Ct(null), Z = Ct(null);
  !d && !Z.current && (Z.current = new Ue());
  const F = d || Z.current, {
    transform: V,
    panBy: W,
    screenToWorld: x,
    onWheel: v,
    startPan: Q,
    updatePan: J,
    endPan: It,
    resetTransform: dt,
    zoomIn: U,
    zoomOut: ct,
    zoomToFit: Bt,
    isPanning: $
  } = _e(N, G), { measurements: _, registerMeasureElement: ht } = qe(c), [it, Qt] = at({ nodes: {}, containers: {} }), [Mt, Zt] = at(!1), q = H ?? Mt, St = j(
    (B) => {
      H === void 0 && Zt(B), S == null || S(B);
    },
    [H, S]
  ), [z, Et] = at(null), [Tt, mt] = at(null), [tt, ft] = at(null);
  pt(() => {
    q || (Et(null), mt(null), ft(null));
  }, [q]);
  const yt = Jt(
    () => ({
      direction: e,
      mode: f ?? (e === "TB" || e === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: it.nodes
    }),
    [e, f, it.nodes]
  ), ee = (i == null ? void 0 : i.mode) === "flow" || f === "strict-flow", [ot, Lt] = at(null), Nt = Ct(null), Rt = Ct(!1), {
    dragState: rt,
    hoveredContainerId: ye,
    handlePointerDown: ge,
    handlePointerMove: we,
    handlePointerUp: Ft,
    updateDragAtScreenPos: Ot,
    consumeSuppressClick: be
  } = tg(
    c,
    it,
    r,
    x,
    t,
    I
  ), kt = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (B) => {
    const D = Math.random() * 16 | 0;
    return (B === "x" ? D : D & 3 | 8).toString(16);
  }), Pt = Ct(null), Kt = Ct(null), [xt, Xt] = at(!1), oe = j((B, D) => {
    Pt.current = { x: B, y: D }, Kt.current = { x: B, y: D }, Xt(!1);
  }, []), zt = j(
    (B, D) => {
      Pt.current = { x: B, y: D }, !xt && Kt.current && Math.hypot(
        B - Kt.current.x,
        D - Kt.current.y
      ) > 4 && Xt(!0);
    },
    [xt]
  ), Se = !!rt && xt || !!ot && xt || !!(q && z && !tt) && xt, me = Y === "off" || $.current || tt ? !1 : Y === "always" ? !0 : Se;
  Cg({
    containerRef: N,
    enabled: me,
    pointerRef: Pt,
    panBy: W,
    edgeThreshold: P,
    maxSpeed: M,
    onScrollTick: (B) => {
      const D = x(B.x, B.y);
      q && z && mt(D), ot && Lt(
        (k) => k ? { ...k, currentX: D.x, currentY: D.y } : null
      ), !q && rt && Ot(B.x, B.y);
    }
  }), pt(() => {
    if (!rt) return;
    const B = (k) => {
      var X;
      zt(k.clientX, k.clientY), (X = N.current) != null && X.contains(k.target) || Ot(k.clientX, k.clientY);
    }, D = (k) => {
      var X;
      (X = N.current) != null && X.contains(k.target) || Ft(k), Kt.current = null, Xt(!1);
    };
    return window.addEventListener("pointermove", B), window.addEventListener("pointerup", D), () => {
      window.removeEventListener("pointermove", B), window.removeEventListener("pointerup", D);
    };
  }, [rt, zt, Ot, Ft]);
  const Wt = j(
    (B, D) => {
      if (!B.ports || B.ports.length === 0) return [];
      if (!ee)
        return B.ports;
      const R = D === "source" ? e === "BT" ? "top" : e === "TB" ? "bottom" : e === "LR" ? "right" : "left" : e === "BT" ? "bottom" : e === "TB" ? "top" : e === "LR" ? "left" : "right", et = it.nodes[B.id], st = et ? vt(
        B,
        et,
        e,
        c.edges,
        yt
      ) : null;
      return B.ports.filter((lt) => {
        var ut;
        return (((ut = st == null ? void 0 : st.get(lt.id)) == null ? void 0 : ut.side) ?? lt.side) === R;
      });
    },
    [ee, e, it.nodes, c.edges, yt]
  ), jt = j(
    (B, D, k, X, R) => {
      if (B === k) return;
      const et = `${B}:${D}->${k}:${X}`;
      R != null && R.has(et) || Object.values(c.edges).some(
        (lt) => lt.sourceId === B && lt.sourcePortId === D && lt.targetId === k && lt.targetPortId === X
      ) || (R == null || R.add(et), t({
        type: "EDGE_CREATE",
        payload: {
          edge: {
            sourceId: B,
            sourcePortId: D,
            targetId: k,
            targetPortId: X
          }
        }
      }));
    },
    [c.edges, t]
  ), wt = j(() => {
    Et(null), mt(null), ft(null), St(!1);
  }, [St]), Ht = j(
    (B, D, k = /* @__PURE__ */ new Set()) => {
      for (let X = 0; X < D.length; X++) {
        const R = D[X];
        if (R === B.nodeId) continue;
        const et = c.nodes[R];
        if (!et) continue;
        const st = Wt(et, "destination");
        if (st.length !== 0)
          if (st.length === 1)
            jt(
              B.nodeId,
              B.portId,
              et.id,
              st[0].id,
              k
            );
          else {
            ft({
              role: "destination",
              node: et,
              candidatePorts: st,
              source: B,
              remainingDestNodeIds: D.slice(X + 1)
            });
            return;
          }
      }
      wt();
    },
    [c.nodes, Wt, jt, wt]
  ), Yt = Jt(() => {
    if (!z) return null;
    const B = c.nodes[z.nodeId], D = it.nodes[z.nodeId];
    if (!B || !D) return null;
    const X = vt(
      B,
      D,
      e,
      c.edges,
      yt
    ).get(z.portId);
    return X ? { x: X.worldX, y: X.worldY } : {
      x: D.x + D.width / 2,
      y: D.y + D.height / 2
    };
  }, [z, c.nodes, c.edges, it.nodes, e, yt]), Ke = j(
    (B, D, k) => {
      if (!tt) {
        if (!z) {
          const X = Wt(B, "source");
          if (X.length === 0) return;
          X.length === 1 ? (Et({ nodeId: B.id, portId: X[0].id }), mt(x(D, k)), oe(D, k)) : ft({
            role: "source",
            node: B,
            candidatePorts: X
          });
          return;
        }
        B.id !== z.nodeId && Ht(z, [B.id]);
      }
    },
    [
      tt,
      z,
      Wt,
      x,
      Ht
    ]
  ), Ge = (B) => {
    if (tt) {
      if (tt.role === "source") {
        const D = {
          nodeId: tt.node.id,
          portId: B.id
        }, k = it.nodes[tt.node.id];
        if (k) {
          const R = vt(
            tt.node,
            k,
            e,
            c.edges,
            yt
          ).get(B.id);
          R && mt({ x: R.worldX, y: R.worldY });
        }
        Et(D), ft(null);
      } else if (tt.role === "destination" && tt.source) {
        const D = tt.source, k = tt.remainingDestNodeIds || [];
        jt(D.nodeId, D.portId, tt.node.id, B.id), ft(null), k.length > 0 ? Ht(D, k) : wt();
      }
    }
  };
  pt(() => {
    const B = (k) => {
      var st, lt, At, ut;
      if (k.target instanceof HTMLInputElement || k.target instanceof HTMLTextAreaElement || k.target instanceof HTMLSelectElement || k.target instanceof HTMLElement && k.target.isContentEditable)
        return;
      const X = k.ctrlKey || k.metaKey, R = k.key.toLowerCase();
      if (k.key === "Escape") {
        k.preventDefault(), Lt(null), Nt.current = null, (q || tt || z) && wt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (a !== !1 && !X && !k.altKey && R === "e") {
        k.preventDefault(), q ? wt() : St(!0);
        return;
      }
      if (k.key === "Delete" || k.key === "Backspace") {
        if (q) return;
        if (k.preventDefault(), I.length > 0) {
          if (K || m || A)
            for (const O of I)
              c.nodes[O] ? K == null || K(O) : c.containers[O] ? (st = A || K) == null || st(O) : c.edges[O] && (m == null || m(O));
          g != null && g.deleteSelection && g.deleteSelection(I), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (a !== !1 && g) {
        if (X && R === "z") {
          k.preventDefault(), k.shiftKey ? g.redo() : g.undo();
          return;
        }
        if (X && R === "y") {
          k.preventDefault(), g.redo();
          return;
        }
        if (X && R === "c" && I.length > 0) {
          k.preventDefault(), (lt = g.copyEntity) == null || lt.call(g, I);
          return;
        }
        if (X && R === "x" && I.length > 0) {
          k.preventDefault(), (At = g.cutEntity) == null || At.call(g, I), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
          return;
        }
        if (X && R === "v") {
          k.preventDefault();
          const O = (ut = g.pasteEntity) == null ? void 0 : ut.call(g);
          Array.isArray(O) && O.length > 0 && t({
            type: "SELECTION_CHANGE",
            payload: { selectedIds: O }
          });
          return;
        }
      }
      if (k.code === "Space" && (Rt.current = !0), R === "f" && !X) {
        k.preventDefault(), Bt(it);
        return;
      }
      if (X && R === "a" && !q) {
        k.preventDefault();
        const O = [
          ...Object.keys(c.nodes),
          ...Object.keys(c.containers)
        ];
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: O } });
        return;
      }
      const et = Object.keys(c.nodes);
      if (!(et.length === 0 || q) && k.key === "Tab") {
        k.preventDefault();
        const O = I.length > 0 ? et.indexOf(I[0]) : -1;
        let Gt;
        k.shiftKey ? Gt = O <= 0 ? et.length - 1 : O - 1 : Gt = (O + 1) % et.length, t({ type: "SELECTION_CHANGE", payload: { selectedIds: [et[Gt]] } });
      }
    }, D = (k) => {
      k.code === "Space" && (Rt.current = !1);
    };
    return window.addEventListener("keydown", B), window.addEventListener("keyup", D), () => {
      window.removeEventListener("keydown", B), window.removeEventListener("keyup", D);
    };
  }, [
    c,
    it,
    I,
    Bt,
    t,
    g,
    a,
    K,
    A,
    m,
    q,
    tt,
    z,
    St,
    wt
  ]);
  const pe = j(
    (B, D, k) => {
      var Gt;
      const X = kt(), R = kt(), et = B.ports.find((Ne) => Ne.id === D), st = ((Gt = et == null ? void 0 : et.label) == null ? void 0 : Gt.toLowerCase()) || "", lt = st === "in" || st.startsWith("in_") || st.endsWith("_in"), At = st === "out" || st.startsWith("out_") || st.endsWith("_out"), O = lt ? !0 : At ? !1 : e === "BT" && k === "bottom" || e === "TB" && k === "top" || e === "LR" && k === "left" || e === "RL" && k === "right";
      E && y ? (E({
        id: X,
        type: B.type || "FlowTask",
        label: `New ${B.type || "Task"}`,
        parentId: B.parentId ?? null
      }), O ? y(X, B.id, R) : y(B.id, X, R)) : t({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: B,
          position: k,
          portId: D,
          direction: e,
          suggestedNewNodeId: X,
          suggestedNewEdgeId: R
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [X] }
      });
    },
    [e, t, E, y]
  ), Ze = j(
    (B) => {
      const D = kt(), k = kt(), X = kt(), R = c.nodes[B.sourceId], et = (R == null ? void 0 : R.type) || "FlowTask";
      E && y && m ? (m(B.id), E({
        id: D,
        type: et,
        label: `New ${et}`,
        parentId: (R == null ? void 0 : R.parentId) ?? null
      }), y(B.sourceId, D, k), y(D, B.targetId, X)) : t({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: B,
          direction: e,
          suggestedNewNodeId: D,
          suggestedNewEdge1Id: k,
          suggestedNewEdge2Id: X
        }
      }), t({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [D] }
      });
    },
    [e, c.nodes, t, E, y, m]
  );
  pt(() => {
    let B = !1, D = 16 / 9;
    if (N.current) {
      const X = N.current.getBoundingClientRect();
      X.width > 0 && X.height > 0 && (D = X.width / X.height);
    }
    const k = {
      direction: e,
      aspectRatio: D,
      ...i
    };
    return F.execute(c, _, k).then((X) => {
      B || Qt(X);
    }), () => {
      B = !0;
    };
  }, [c, _, F, e, i]);
  const Le = (B) => {
    if (B.button === 1 || Rt.current) {
      Q(B.clientX, B.clientY);
      return;
    }
    const D = B.target, k = D === N.current || D.classList.contains("sysflow-viewport") || D.classList.contains("sysflow-dom-layer") || D.tagName.toLowerCase() === "svg";
    if (B.button === 0 && k) {
      B.currentTarget.setPointerCapture(B.pointerId);
      const X = x(B.clientX, B.clientY);
      Nt.current = { x: B.clientX, y: B.clientY }, oe(B.clientX, B.clientY), Lt({
        startX: X.x,
        startY: X.y,
        currentX: X.x,
        currentY: X.y
      }), q || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, ke = (B) => {
    if (zt(B.clientX, B.clientY), q && z && mt(x(B.clientX, B.clientY)), $.current)
      J(B.clientX, B.clientY);
    else if (ot) {
      const D = x(B.clientX, B.clientY);
      Lt(
        (k) => k ? { ...k, currentX: D.x, currentY: D.y } : null
      );
    } else !q && rt && we(B);
  }, xe = (B) => {
    if (Kt.current = null, Xt(!1), B.currentTarget.hasPointerCapture(B.pointerId) && B.currentTarget.releasePointerCapture(B.pointerId), $.current && It(), ot) {
      const D = Math.min(ot.startX, ot.currentX), k = Math.min(ot.startY, ot.currentY), X = Math.max(ot.startX, ot.currentX), R = Math.max(ot.startY, ot.currentY), et = Nt.current, lt = (et ? Math.hypot(B.clientX - et.x, B.clientY - et.y) : 0) > 5 || X - D > 4 || R - k > 4;
      if (q) {
        if (!lt)
          wt(), t({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (z) {
          const At = [];
          for (const [ut, O] of Object.entries(it.nodes))
            ut !== z.nodeId && O.x < X && O.x + O.width > D && O.y < R && O.y + O.height > k && At.push(ut);
          At.length > 0 && Ht(z, At);
        }
      } else if (lt) {
        const At = [];
        for (const [ut, O] of Object.entries(it.nodes))
          O.x < X && O.x + O.width > D && O.y < R && O.y + O.height > k && At.push(ut);
        for (const [ut, O] of Object.entries(it.containers))
          O.x < X && O.x + O.width > D && O.y < R && O.y + O.height > k && At.push(ut);
        t({ type: "SELECTION_CHANGE", payload: { selectedIds: At } });
      }
      Lt(null), Nt.current = null;
    }
    !q && rt && Ft(B);
  }, He = l ?? (i == null ? void 0 : i.mode) === "flow", Ye = (w ?? l ?? (i == null ? void 0 : i.mode) === "flow") && !q, De = Object.values(c.containers), ve = o === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", Ee = Jt(() => ({
    outline: "none",
    ...cg(C),
    ...n
  }), [C, n]);
  return /* @__PURE__ */ gt(
    "div",
    {
      ref: N,
      className: `sysflow-canvas ${ve} ${q ? "sysflow-drawing-edge" : ""} ${L}`,
      "data-theme": o,
      style: Ee,
      onWheel: v,
      onPointerDown: Le,
      onPointerMove: ke,
      onPointerUp: xe,
      onPointerLeave: () => {
        Y === "always" && !rt && !ot && !z && (Pt.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ T(
          og,
          {
            graph: c,
            registerMeasureElement: ht,
            nodeTypes: p,
            containerTypes: u
          }
        ),
        q && /* @__PURE__ */ T(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (B) => B.stopPropagation(),
            children: /* @__PURE__ */ T("span", { children: z ? `Source: "${((ne = c.nodes[z.nodeId]) == null ? void 0 : ne.label) || z.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
          }
        ),
        /* @__PURE__ */ gt(
          "div",
          {
            className: "sysflow-controls-panel",
            onPointerDown: (B) => B.stopPropagation(),
            children: [
              /* @__PURE__ */ T("button", { onClick: U, className: "sysflow-control-btn", title: "Zoom In (+)", children: "+" }),
              /* @__PURE__ */ T("button", { onClick: ct, className: "sysflow-control-btn", title: "Zoom Out (-)", children: "−" }),
              /* @__PURE__ */ gt(
                "button",
                {
                  onClick: dt,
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
              ot && /* @__PURE__ */ T(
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
                /* @__PURE__ */ T(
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
                /* @__PURE__ */ T(
                  "circle",
                  {
                    cx: Yt.x,
                    cy: Yt.y,
                    r: 4,
                    fill: "var(--sysflow-edge-selected, #38bdf8)"
                  }
                )
              ] }),
              /* @__PURE__ */ T(
                "div",
                {
                  className: "sysflow-containers-layer",
                  style: { position: "absolute", zIndex: 1, pointerEvents: "none" },
                  children: De.map((B) => {
                    const D = it.containers[B.id];
                    if (!D) return null;
                    const k = Object.values(c.nodes).some((X) => X.parentId === B.id) || Object.values(c.containers).some((X) => X.parentId === B.id);
                    return /* @__PURE__ */ T(
                      ig,
                      {
                        container: B,
                        layout: D,
                        selected: I.includes(B.id),
                        isHovered: ye === B.id,
                        hasChildren: k,
                        customRenderer: B.type ? u == null ? void 0 : u[B.type] : void 0,
                        onToggleCollapse: (X, R) => {
                          q || t({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: X, collapsed: R }
                          });
                        },
                        onPointerDown: (X, R) => {
                          if (q) {
                            R.stopPropagation();
                            return;
                          }
                          ge(X, R);
                        },
                        onMouseEnter: () => {
                        },
                        onMouseLeave: () => {
                        },
                        onClick: (X) => {
                          X.stopPropagation(), !q && t({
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
              /* @__PURE__ */ T(
                ng,
                {
                  graph: c,
                  layout: it,
                  selectedIds: I,
                  direction: e,
                  showArrows: h,
                  routing: b,
                  portOptions: yt,
                  enableEdgeQuickAdd: Ye,
                  onInsertNodeOnEdge: Ze,
                  onEdgeClick: (B) => {
                    q || t({ type: "SELECTION_CHANGE", payload: { selectedIds: [B] } });
                  }
                }
              ),
              /* @__PURE__ */ T(
                "div",
                {
                  className: "sysflow-nodes-layer",
                  style: { position: "absolute", zIndex: 10, pointerEvents: "none" },
                  children: Object.values(c.nodes).map((B) => {
                    const D = it.nodes[B.id];
                    return D ? /* @__PURE__ */ T(
                      sg,
                      {
                        node: B,
                        layout: D,
                        direction: e,
                        edges: c.edges,
                        portOptions: yt,
                        selected: I.includes(B.id),
                        isDrawingEdge: q,
                        isDrawingSource: (z == null ? void 0 : z.nodeId) === B.id,
                        customRenderer: B.type ? p == null ? void 0 : p[B.type] : void 0,
                        enableQuickAdd: He,
                        onAddConnectedNode: pe,
                        onPointerDown: ge,
                        onMouseEnter: () => {
                        },
                        onMouseLeave: () => {
                        },
                        onClick: (k) => {
                          if (k.stopPropagation(), !be()) {
                            if (q) {
                              Ke(B, k.clientX, k.clientY);
                              return;
                            }
                            t({
                              type: "SELECTION_CHANGE",
                              payload: { selectedIds: [B.id] }
                            }), s == null || s(B.id, B);
                          }
                        }
                      },
                      B.id
                    ) : null;
                  })
                }
              ),
              !q && rt && /* @__PURE__ */ T(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${rt.ghostPosition.x}px, ${rt.ghostPosition.y}px)`,
                    width: `${((Ie = _.get(rt.draggedEntity.id)) == null ? void 0 : Ie.width) || 200}px`,
                    height: `${((se = _.get(rt.draggedEntity.id)) == null ? void 0 : se.height) || 64}px`
                  },
                  children: /* @__PURE__ */ gt("div", { style: { padding: "8px 12px", fontWeight: 600 }, children: [
                    rt.draggedEntity.label,
                    rt.draggedEntities.length > 1 && /* @__PURE__ */ gt("span", { style: { marginLeft: 8, opacity: 0.75, fontSize: "0.85em" }, children: [
                      "+",
                      rt.draggedEntities.length - 1,
                      " more"
                    ] })
                  ] })
                }
              )
            ]
          }
        ),
        tt && /* @__PURE__ */ T(
          "div",
          {
            className: "sysflow-port-modal-backdrop",
            onPointerDown: (B) => B.stopPropagation(),
            onClick: (B) => {
              B.stopPropagation(), ft(null);
            },
            children: /* @__PURE__ */ gt(
              "div",
              {
                className: "sysflow-port-modal",
                onClick: (B) => B.stopPropagation(),
                children: [
                  /* @__PURE__ */ gt("div", { className: "sysflow-port-modal-header", children: [
                    /* @__PURE__ */ T("h4", { style: { margin: 0, fontSize: 15 }, children: tt.role === "source" ? "Select Source Port" : "Select Destination Port" }),
                    /* @__PURE__ */ gt("span", { style: { fontSize: 12, color: "var(--sysflow-node-subtext)" }, children: [
                      "Node: ",
                      /* @__PURE__ */ T("strong", { children: tt.node.label }),
                      tt.remainingDestNodeIds && tt.remainingDestNodeIds.length > 0 && /* @__PURE__ */ gt(_t, { children: [
                        " (",
                        tt.remainingDestNodeIds.length,
                        " more queued)"
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ T("div", { className: "sysflow-port-modal-list", children: tt.candidatePorts.map((B) => {
                    var D;
                    return /* @__PURE__ */ gt(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-port-modal-option",
                        onClick: () => Ge(B),
                        children: [
                          /* @__PURE__ */ T("span", { style: { fontWeight: 600 }, children: B.label }),
                          /* @__PURE__ */ gt("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                            B.side ? `side: ${B.side}` : B.id,
                            (D = B.data) != null && D.busWidth ? ` • ${String(B.data.busWidth)}` : ""
                          ] })
                        ]
                      },
                      B.id
                    );
                  }) }),
                  /* @__PURE__ */ gt("div", { className: "sysflow-port-modal-footer", children: [
                    tt.role === "destination" && tt.remainingDestNodeIds && tt.remainingDestNodeIds.length > 0 && /* @__PURE__ */ T(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => {
                          const B = tt.source, D = tt.remainingDestNodeIds;
                          ft(null), Ht(B, D);
                        },
                        children: "Skip Node"
                      }
                    ),
                    /* @__PURE__ */ T(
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
  ug as EdgeRewireStrategy,
  ig as GraphContainer,
  ng as GraphEdgeLayer,
  sg as GraphNode,
  Ig as GraphPortLayer,
  $e as ReparentStrategy,
  ze as SugiyamaEngine,
  Bg as SysFlowCanvas,
  Ue as WorkerBridge,
  vt as computeEntityPortLocations,
  ie as pruneDanglingEdges,
  ue as resolveEffectiveEntityId,
  cg as themeTokensToStyle,
  _e as useCanvasTransform,
  tg as useDragGesture,
  fg as useGraphHistory,
  qe as useMeasurement
};
