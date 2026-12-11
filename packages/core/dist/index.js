var De = Object.defineProperty;
var ve = (g, e, I) => e in g ? De(g, e, { enumerable: !0, configurable: !0, writable: !0, value: I }) : g[e] = I;
var kt = (g, e, I) => ve(g, typeof e != "symbol" ? e + "" : e, I);
import { useState as It, useRef as gt, useCallback as O, useEffect as pt, useMemo as $t } from "react";
import { jsxs as U, jsx as N, Fragment as Ut } from "react/jsx-runtime";
function Pe(g, e, I, a) {
  const d = (u) => {
    const C = I.find(
      (x) => x.sourceId === e && x.sourcePortId === u || x.targetId === e && x.targetPortId === u
    );
    if (!C) return null;
    const i = C.sourceId === e ? C.targetId : C.sourceId, l = a[i];
    return l ? { x: l.x + l.width / 2, y: l.y + l.height / 2 } : null;
  };
  ["left", "right"].forEach((u) => {
    g[u].sort((C, i) => {
      var f, A;
      const l = ((f = d(C.id)) == null ? void 0 : f.y) ?? 0, x = ((A = d(i.id)) == null ? void 0 : A.y) ?? 0;
      return l - x;
    });
  }), ["top", "bottom"].forEach((u) => {
    g[u].sort((C, i) => {
      var f, A;
      const l = ((f = d(C.id)) == null ? void 0 : f.x) ?? 0, x = ((A = d(i.id)) == null ? void 0 : A.x) ?? 0;
      return l - x;
    });
  });
}
function Ye(g, e, I, a, d, u) {
  if (!d || !u)
    return I ? "left" : "right";
  const C = a.find(
    (A) => I ? A.targetId === g && A.targetPortId === e : A.sourceId === g && A.sourcePortId === e
  );
  if (!C) return I ? "left" : "right";
  const i = I ? C.sourceId : C.targetId, l = d[i];
  if (!l) return I ? "left" : "right";
  const x = l.x + l.width / 2 - (u.x + u.width / 2), f = l.y + l.height / 2 - (u.y + u.height / 2);
  return Math.abs(x) > Math.abs(f) ? x > 0 ? "right" : "left" : f > 0 ? "bottom" : "top";
}
function Dt(g, e, I = "LR", a, d) {
  const u = /* @__PURE__ */ new Map();
  if (!g || !e || !g.ports || g.ports.length === 0)
    return u;
  const C = (d == null ? void 0 : d.direction) || I, i = C === "TB" || C === "BT", l = (d == null ? void 0 : d.mode) || (i ? "strict-flow" : "perimeter-optimized"), x = a ? Array.isArray(a) ? a : Object.values(a) : [], f = {
    left: [],
    right: [],
    top: [],
    bottom: []
  }, A = new Set(
    x.filter((w) => w.targetId === g.id).map((w) => w.targetPortId)
  );
  new Set(
    x.filter((w) => w.sourceId === g.id).map((w) => w.sourcePortId)
  ), g.ports.forEach((w) => {
    let Z = w.side || "auto";
    if (Z !== "auto") {
      f[Z].push(w);
      return;
    }
    if (l === "strict-flow") {
      const L = A.has(w.id) || w.label.toLowerCase().includes("in");
      switch (C) {
        case "BT":
          Z = L ? "bottom" : "top";
          break;
        case "TB":
          Z = L ? "top" : "bottom";
          break;
        case "RL":
          Z = L ? "right" : "left";
          break;
        case "LR":
        default:
          Z = L ? "left" : "right";
          break;
      }
    } else
      Z = Ye(
        g.id,
        w.id,
        A.has(w.id),
        x,
        d == null ? void 0 : d.nodeLayouts,
        e
      );
    f[Z].push(w);
  }), l === "perimeter-optimized" && (d != null && d.nodeLayouts) && Pe(f, g.id, x, d.nodeLayouts);
  const B = (w, Z) => {
    const L = w.length;
    w.forEach((s, n) => {
      let t = 0, o = 0;
      Z === "left" || Z === "right" ? (o = e.height / (L + 1) * (n + 1), t = Z === "left" ? 0 : e.width) : (t = e.width / (L + 1) * (n + 1), o = Z === "top" ? 0 : e.height), u.set(s.id, {
        portId: s.id,
        side: Z,
        localX: t,
        localY: o,
        worldX: e.x + t,
        worldY: e.y + o
      });
    });
  };
  return B(f.left, "left"), B(f.right, "right"), B(f.top, "top"), B(f.bottom, "bottom"), u;
}
function ge(g) {
  const e = {}, I = (a) => {
    var u;
    const d = g.nodes[a];
    return new Set(((u = d == null ? void 0 : d.ports) == null ? void 0 : u.map((C) => C.id)) || []);
  };
  for (const [a, d] of Object.entries(g.edges)) {
    const u = I(d.sourceId), C = I(d.targetId), i = u.has(d.sourcePortId), l = C.has(d.targetPortId);
    i && l && (e[a] = d);
  }
  return {
    ...g,
    edges: e
  };
}
class Ne {
  static assignDynamicPortSides(e, I, a) {
    var u, C;
    const d = (i) => I[i] || a[i];
    for (const i of Object.values(e.edges)) {
      const l = d(i.sourceId), x = d(i.targetId);
      if (!l || !x) continue;
      const f = e.nodes[i.sourceId] || e.containers[i.sourceId], A = e.nodes[i.targetId] || e.containers[i.targetId], B = x.x + x.width / 2 - (l.x + l.width / 2), w = x.y + x.height / 2 - (l.y + l.height / 2), Z = Math.abs(B) > Math.abs(w) * 1.25, L = (u = f == null ? void 0 : f.ports) == null ? void 0 : u.find((n) => n.id === i.sourcePortId);
      L && (!L.side || L.side === "auto") && (Z ? L.side = B >= 0 ? "right" : "left" : L.side = w >= 0 ? "bottom" : "top");
      const s = (C = A == null ? void 0 : A.ports) == null ? void 0 : C.find((n) => n.id === i.targetPortId);
      s && (!s.side || s.side === "auto") && (Z ? s.side = B >= 0 ? "left" : "right" : s.side = w >= 0 ? "top" : "bottom");
    }
  }
}
const ie = 22, Ie = 18, re = 38, Jt = 210, de = 36, We = 180, Me = 54, ce = 260, ae = 160;
class _t {
  static execute(e, I, a) {
    var s;
    const d = {}, u = {}, C = (n) => {
      var c, K, S, m, h;
      const t = !!e.containers[n], o = !!((c = e.containers[n]) != null && c.collapsed);
      return t && o ? { width: Jt, height: de } : t && !o ? {
        width: ((K = a.get(n)) == null ? void 0 : K.width) || ce,
        height: ((S = a.get(n)) == null ? void 0 : S.height) || ae
      } : {
        width: ((m = a.get(n)) == null ? void 0 : m.width) || We,
        height: ((h = a.get(n)) == null ? void 0 : h.height) || Me
      };
    }, i = /* @__PURE__ */ new Map();
    for (const [n, t] of Object.entries(e.nodes)) {
      const o = t.parentId ?? null;
      i.has(o) || i.set(o, []), i.get(o).push(n);
    }
    for (const [n, t] of Object.entries(e.containers)) {
      const o = t.parentId ?? null;
      i.has(o) || i.set(o, []), i.get(o).push(n);
    }
    const l = _t.getContainerDepths(e), x = Object.keys(e.containers).sort(
      (n, t) => (l.get(t) || 0) - (l.get(n) || 0)
    ), f = /* @__PURE__ */ new Map(), A = /* @__PURE__ */ new Map(), B = (n) => f.has(n) ? f.get(n) : C(n);
    for (const n of x) {
      if (!!((s = e.containers[n]) != null && s.collapsed)) {
        f.set(n, {
          width: Jt,
          height: de
        });
        continue;
      }
      const o = i.get(n) || [];
      if (o.length === 0) {
        f.set(n, {
          width: ce,
          height: ae
        });
        continue;
      }
      const c = I.arrange(n, o, e, B);
      for (const m of c.boxes)
        A.set(m.id, m);
      const K = Math.max(c.width + ie * 2, Jt), S = c.height + re + Ie * 2;
      f.set(n, { width: K, height: S });
    }
    const w = i.get(null) || [];
    let Z = [];
    w.length > 0 && (Z = I.arrange(null, w, e, B).boxes.map((t) => ({
      ...t,
      localX: t.localX + 60,
      localY: t.localY + 60
    })));
    const L = (n, t, o, c, K) => {
      var h;
      const S = !!e.containers[n], m = { id: n, x: t, y: o, width: c, height: K };
      if (S) {
        if (u[n] = m, (h = e.containers[n]) != null && h.collapsed) return;
        const H = t + ie, E = o + re + Ie, Y = i.get(n) || [];
        for (const W of Y) {
          const y = A.get(W);
          y && L(
            W,
            H + y.localX,
            E + y.localY,
            y.width,
            y.height
          );
        }
      } else
        d[n] = m;
    };
    for (const n of Z)
      L(n.id, n.localX, n.localY, n.width, n.height);
    return Ne.assignDynamicPortSides(e, d, u), { nodes: d, containers: u };
  }
  static getContainerDepths(e) {
    const I = /* @__PURE__ */ new Map(), a = (d) => {
      var i;
      if (I.has(d)) return I.get(d);
      const u = (i = e.containers[d]) == null ? void 0 : i.parentId;
      if (!u || !e.containers[u])
        return I.set(d, 0), 0;
      const C = 1 + a(u);
      return I.set(d, C), C;
    };
    for (const d of Object.keys(e.containers))
      a(d);
    return I;
  }
}
const Re = 70, Rt = 28, Xe = 2;
class Te {
  constructor(e = {}) {
    this.options = e;
  }
  arrange(e, I, a, d) {
    if (I.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const u = this.options.direction ?? "TB", C = u === "TB" || u === "BT", i = u === "BT" || u === "RL", l = new Set(I), x = [], f = /* @__PURE__ */ new Set();
    for (const y of Object.values(a.edges)) {
      const D = this.resolveToDirectChild(y.sourceId, l, a), P = this.resolveToDirectChild(y.targetId, l, a);
      if (D && P && D !== P) {
        const M = `${D}->${P}`;
        f.has(M) || (f.add(M), x.push({ sourceId: D, targetId: P }));
      }
    }
    const A = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Map(), w = /* @__PURE__ */ new Map(), Z = /* @__PURE__ */ new Map();
    for (const y of I)
      A.set(y, 0), B.set(y, 0), w.set(y, []), Z.set(y, []);
    for (const y of x)
      w.get(y.sourceId).push(y.targetId), Z.get(y.targetId).push(y.sourceId), A.set(y.targetId, (A.get(y.targetId) || 0) + 1), B.set(y.sourceId, (B.get(y.sourceId) || 0) + 1);
    const L = /* @__PURE__ */ new Map();
    if (i) {
      const y = /* @__PURE__ */ new Map(), D = I.filter((b) => (B.get(b) || 0) === 0);
      for (const b of D) y.set(b, 0);
      const P = /* @__PURE__ */ new Set();
      for (; D.length > 0; ) {
        const b = D.shift();
        P.add(b);
        const V = y.get(b);
        for (const v of Z.get(b)) {
          const X = Math.max(y.get(v) || 0, V + 1);
          y.set(v, X), B.set(v, B.get(v) - 1), B.get(v) === 0 && D.push(v);
        }
      }
      let M = 0;
      for (const b of y.values())
        M = Math.max(M, b);
      for (const b of I) {
        const V = P.has(b) ? y.get(b) : M;
        L.set(b, M - V);
      }
    } else {
      const y = I.filter((P) => (A.get(P) || 0) === 0);
      for (const P of y) L.set(P, 0);
      const D = /* @__PURE__ */ new Set();
      for (; y.length > 0; ) {
        const P = y.shift();
        D.add(P);
        const M = L.get(P);
        for (const b of w.get(P)) {
          const V = Math.max(L.get(b) || 0, M + 1);
          L.set(b, V), A.set(b, A.get(b) - 1), A.get(b) === 0 && y.push(b);
        }
      }
      for (const P of I)
        D.has(P) || L.set(P, 0);
    }
    const s = /* @__PURE__ */ new Map();
    for (const [y, D] of L.entries())
      s.has(D) || s.set(D, []), s.get(D).push(y);
    const n = Array.from(s.keys()).sort((y, D) => y - D), t = i ? [...n].reverse() : n, o = /* @__PURE__ */ new Map(), c = (y) => {
      const D = d(y);
      return C ? D.width : D.height;
    }, K = (y) => {
      const D = L.get(y);
      return (Z.get(y) || []).filter((P) => L.get(P) !== D);
    }, S = (y) => {
      const D = L.get(y);
      return (w.get(y) || []).filter((P) => L.get(P) !== D);
    };
    for (let y = 0; y < Xe; y++) {
      for (const D of n)
        this.alignLayer(
          s.get(D) || [],
          K,
          o,
          c,
          y === 0
        );
      for (let D = n.length - 1; D >= 0; D--) {
        const P = n[D];
        this.alignLayer(
          s.get(P) || [],
          S,
          o,
          c,
          !1
        );
      }
    }
    let m = 1 / 0;
    for (const y of o.values())
      m = Math.min(m, y);
    const h = Number.isFinite(m) && m !== 0 ? -m : 0, H = [];
    let E = 0;
    for (const y of t) {
      const D = s.get(y);
      let P = 0;
      for (const M of D) {
        const b = d(M), V = C ? b.height : b.width, v = (o.get(M) ?? 0) + h, X = C ? v : E, T = C ? E : v;
        H.push({ id: M, localX: X, localY: T, width: b.width, height: b.height }), P = Math.max(P, V);
      }
      E += P + Re;
    }
    const Y = Math.max(...H.map((y) => y.localX + y.width), 0), W = Math.max(...H.map((y) => y.localY + y.height), 0);
    return { width: Y, height: W, boxes: H };
  }
  alignLayer(e, I, a, d, u) {
    if (e.length === 0) return;
    const C = /* @__PURE__ */ new Map();
    for (const f of e)
      C.set(f, this.getAvgNeighborPos(I(f), a, d));
    e.sort((f, A) => {
      const B = C.get(f) ?? null, w = C.get(A) ?? null;
      if (u) {
        const t = B !== null ? 0 : 1, o = w !== null ? 0 : 1;
        if (t !== o) return t - o;
      }
      const Z = a.get(f), L = a.get(A), s = B ?? (Z !== void 0 ? Z + d(f) / 2 : 0), n = w ?? (L !== void 0 ? L + d(A) / 2 : 0);
      return s !== n ? s - n : Z !== void 0 && L !== void 0 && Z !== L ? Z - L : 0;
    });
    const i = (f, A) => {
      let B = 0, w = 0, Z = 0;
      for (let s = 0; s < f.length; s++) {
        const n = f[s];
        s > 0 && (B += Rt);
        const t = B + n.breadth / 2;
        n.idealCenter !== null && (w += n.idealCenter - t, Z++), B += n.breadth;
      }
      const L = Z > 0 ? w / Z : A;
      return { items: f, totalBreadth: B, start: L };
    }, l = [];
    let x = -1 / 0;
    for (const f of e) {
      const A = d(f), B = C.get(f) ?? null;
      let w;
      B !== null ? w = B - A / 2 : !u && a.has(f) ? w = a.get(f) : w = x === -1 / 0 ? 0 : x + Rt;
      let Z = {
        items: [{ id: f, breadth: A, idealCenter: B }],
        totalBreadth: A,
        start: w
      };
      for (; l.length > 0; ) {
        const L = l[l.length - 1];
        if (L.start + L.totalBreadth + Rt <= Z.start + 1e-6)
          break;
        l.pop(), Z = i([...L.items, ...Z.items], L.start);
      }
      l.push(Z), x = Z.start + Z.totalBreadth;
    }
    for (const f of l) {
      let A = f.start;
      for (const B of f.items)
        a.set(B.id, A), A += B.breadth + Rt;
    }
  }
  getAvgNeighborPos(e, I, a) {
    if (e.length === 0) return null;
    const d = e.map((u) => {
      const C = I.get(u);
      return C === void 0 ? null : C + a(u) / 2;
    }).filter((u) => u !== null);
    return d.length === 0 ? null : d.reduce((u, C) => u + C, 0) / d.length;
  }
  resolveToDirectChild(e, I, a) {
    var u, C;
    let d = e;
    for (; d; ) {
      if (I.has(d)) return d;
      d = ((u = a.nodes[d]) == null ? void 0 : u.parentId) ?? ((C = a.containers[d]) == null ? void 0 : C.parentId) ?? null;
    }
    return null;
  }
}
const wt = 32, le = 24;
class Ve {
  constructor(e = 1.55) {
    this.targetAspect = e;
  }
  arrange(e, I, a, d) {
    if (I.length === 0)
      return { width: 0, height: 0, boxes: [] };
    const u = I.map((i) => {
      const l = d(i);
      return { id: i, width: l.width, height: l.height };
    }), C = this.findBestTightPacking(u, this.targetAspect);
    return { width: C.width, height: C.height, boxes: C.boxes };
  }
  findBestTightPacking(e, I) {
    if (e.length === 1)
      return {
        width: e[0].width,
        height: e[0].height,
        boxes: [{ id: e[0].id, localX: 0, localY: 0, width: e[0].width, height: e[0].height }],
        score: 0
      };
    const a = e.reduce((A, B) => A + B.width * B.height, 0), d = Math.max(...e.map((A) => A.width)), u = [...e].sort((A, B) => B.width - A.width), C = /* @__PURE__ */ new Set(), i = e.reduce((A, B) => A + B.width, 0) + (e.length - 1) * wt;
    C.add(i), C.add(d);
    const l = Math.max(d, Math.sqrt(a * I));
    C.add(l), C.add(l * 0.85), C.add(l * 1.15);
    const x = Math.min(e.length, 6);
    for (let A = 2; A <= x; A++) {
      let B = 0;
      for (let w = 0; w < A && w < u.length; w++)
        B += u[w].width;
      B += (A - 1) * wt, B >= d && C.add(B);
    }
    let f = null;
    for (const A of C) {
      const B = this.simulateSkylinePacking(e, A), w = B.width * B.height, Z = Math.max(0, w - a), L = B.width / Math.max(1, B.height), s = Math.abs(Math.log(L / I)), n = Z / a * 2 + s * 0.25;
      B.score = n, (!f || n < f.score) && (f = B);
    }
    return f;
  }
  simulateSkylinePacking(e, I) {
    const a = [...e].sort((l, x) => x.height - l.height), d = [{ x: 0, width: I, y: 0 }], u = [];
    for (const l of a) {
      let x = 1 / 0, f = -1;
      for (let n = 0; n < d.length; n++) {
        if (d[n].x + l.width > I) continue;
        let o = 0, c = 0;
        for (let K = n; K < d.length && c < l.width; K++)
          o = Math.max(o, d[K].y), c += d[K].width;
        o < x && (x = o, f = n);
      }
      if (f === -1) {
        const n = Math.max(...d.map((o) => o.y)), t = n === 0 ? 0 : n + le;
        u.push({ id: l.id, localX: 0, localY: t, width: l.width, height: l.height }), d.length = 0, d.push({ x: 0, width: l.width + wt, y: t + l.height }), I > l.width + wt && d.push({
          x: l.width + wt,
          width: I - (l.width + wt),
          y: 0
        });
        continue;
      }
      const A = d[f].x, B = x === 0 ? 0 : x + le;
      u.push({ id: l.id, localX: A, localY: B, width: l.width, height: l.height });
      const w = l.width + wt, Z = B + l.height, L = { x: A, width: w, y: Z }, s = [];
      for (const n of d)
        n.x + n.width <= A || n.x >= A + w ? s.push(n) : (n.x < A && s.push({ x: n.x, width: A - n.x, y: n.y }), n.x + n.width > A + w && s.push({
          x: A + w,
          width: n.x + n.width - (A + w),
          y: n.y
        }));
      s.push(L), s.sort((n, t) => n.x - t.x), d.length = 0, d.push(...s);
    }
    const C = Math.max(...u.map((l) => l.localX + l.width), 0), i = Math.max(...u.map((l) => l.localY + l.height), 0);
    return { width: C, height: i, boxes: u, score: 0 };
  }
}
function Ce(g, e, I) {
  var u, C;
  let a = g, d = null;
  for (; a; )
    I.has(a) && (d = a), a = ((u = e.nodes[a]) == null ? void 0 : u.parentId) ?? ((C = e.containers[a]) == null ? void 0 : C.parentId) ?? void 0;
  return d ?? g;
}
class Oe {
  async execute(e, I, a) {
    const d = Object.values(e.containers), u = new Set(
      d.filter((A) => !!A.collapsed).map((A) => A.id)
    ), C = {};
    for (const [A, B] of Object.entries(e.edges)) {
      const w = Ce(B.sourceId, e, u), Z = Ce(B.targetId, e, u);
      w !== Z && (C[A] = {
        ...B,
        sourceId: w,
        targetId: Z
      });
    }
    const i = {
      ...e,
      edges: C
    }, l = Object.keys(e.containers).length, f = (a != null && a.mode && a.mode !== "auto" ? a.mode : l > 0 ? "concurrent" : "flow") === "concurrent" ? new Ve((a == null ? void 0 : a.aspectRatio) ?? 1.55) : new Te(a);
    return _t.execute(i, f, I);
  }
}
const ue = "Y2xhc3MgViB7CiAgc3RhdGljIGFzc2lnbkR5bmFtaWNQb3J0U2lkZXMoZSwgZCwgaSkgewogICAgdmFyIGEsIGw7CiAgICBjb25zdCBuID0gKGcpID0+IGRbZ10gfHwgaVtnXTsKICAgIGZvciAoY29uc3QgZyBvZiBPYmplY3QudmFsdWVzKGUuZWRnZXMpKSB7CiAgICAgIGNvbnN0IHIgPSBuKGcuc291cmNlSWQpLCBDID0gbihnLnRhcmdldElkKTsKICAgICAgaWYgKCFyIHx8ICFDKSBjb250aW51ZTsKICAgICAgY29uc3QgaCA9IGUubm9kZXNbZy5zb3VyY2VJZF0gfHwgZS5jb250YWluZXJzW2cuc291cmNlSWRdLCBzID0gZS5ub2Rlc1tnLnRhcmdldElkXSB8fCBlLmNvbnRhaW5lcnNbZy50YXJnZXRJZF0sIGMgPSBDLnggKyBDLndpZHRoIC8gMiAtIChyLnggKyByLndpZHRoIC8gMiksIGYgPSBDLnkgKyBDLmhlaWdodCAvIDIgLSAoci55ICsgci5oZWlnaHQgLyAyKSwgdyA9IE1hdGguYWJzKGMpID4gTWF0aC5hYnMoZikgKiAxLjI1LCB1ID0gKGEgPSBoID09IG51bGwgPyB2b2lkIDAgOiBoLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogYS5maW5kKCh0KSA9PiB0LmlkID09PSBnLnNvdXJjZVBvcnRJZCk7CiAgICAgIHUgJiYgKCF1LnNpZGUgfHwgdS5zaWRlID09PSAiYXV0byIpICYmICh3ID8gdS5zaWRlID0gYyA+PSAwID8gInJpZ2h0IiA6ICJsZWZ0IiA6IHUuc2lkZSA9IGYgPj0gMCA/ICJib3R0b20iIDogInRvcCIpOwogICAgICBjb25zdCBwID0gKGwgPSBzID09IG51bGwgPyB2b2lkIDAgOiBzLnBvcnRzKSA9PSBudWxsID8gdm9pZCAwIDogbC5maW5kKCh0KSA9PiB0LmlkID09PSBnLnRhcmdldFBvcnRJZCk7CiAgICAgIHAgJiYgKCFwLnNpZGUgfHwgcC5zaWRlID09PSAiYXV0byIpICYmICh3ID8gcC5zaWRlID0gYyA+PSAwID8gImxlZnQiIDogInJpZ2h0IiA6IHAuc2lkZSA9IGYgPj0gMCA/ICJ0b3AiIDogImJvdHRvbSIpOwogICAgfQogIH0KfQpjb25zdCBYID0gMjIsIEcgPSAxOCwgaiA9IDM4LCBMID0gMjEwLCBGID0gMzYsIEogPSAxODAsIFEgPSA1NCwgSyA9IDI2MCwgcSA9IDE2MDsKY2xhc3MgVyB7CiAgc3RhdGljIGV4ZWN1dGUoZSwgZCwgaSkgewogICAgdmFyIHA7CiAgICBjb25zdCBuID0ge30sIGEgPSB7fSwgbCA9ICh0KSA9PiB7CiAgICAgIHZhciB2LCBBLCBULCBiLCBQOwogICAgICBjb25zdCBJID0gISFlLmNvbnRhaW5lcnNbdF0sIG0gPSAhISgodiA9IGUuY29udGFpbmVyc1t0XSkgIT0gbnVsbCAmJiB2LmNvbGxhcHNlZCk7CiAgICAgIHJldHVybiBJICYmIG0gPyB7IHdpZHRoOiBMLCBoZWlnaHQ6IEYgfSA6IEkgJiYgIW0gPyB7CiAgICAgICAgd2lkdGg6ICgoQSA9IGkuZ2V0KHQpKSA9PSBudWxsID8gdm9pZCAwIDogQS53aWR0aCkgfHwgSywKICAgICAgICBoZWlnaHQ6ICgoVCA9IGkuZ2V0KHQpKSA9PSBudWxsID8gdm9pZCAwIDogVC5oZWlnaHQpIHx8IHEKICAgICAgfSA6IHsKICAgICAgICB3aWR0aDogKChiID0gaS5nZXQodCkpID09IG51bGwgPyB2b2lkIDAgOiBiLndpZHRoKSB8fCBKLAogICAgICAgIGhlaWdodDogKChQID0gaS5nZXQodCkpID09IG51bGwgPyB2b2lkIDAgOiBQLmhlaWdodCkgfHwgUQogICAgICB9OwogICAgfSwgZyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCk7CiAgICBmb3IgKGNvbnN0IFt0LCBJXSBvZiBPYmplY3QuZW50cmllcyhlLm5vZGVzKSkgewogICAgICBjb25zdCBtID0gSS5wYXJlbnRJZCA/PyBudWxsOwogICAgICBnLmhhcyhtKSB8fCBnLnNldChtLCBbXSksIGcuZ2V0KG0pLnB1c2godCk7CiAgICB9CiAgICBmb3IgKGNvbnN0IFt0LCBJXSBvZiBPYmplY3QuZW50cmllcyhlLmNvbnRhaW5lcnMpKSB7CiAgICAgIGNvbnN0IG0gPSBJLnBhcmVudElkID8/IG51bGw7CiAgICAgIGcuaGFzKG0pIHx8IGcuc2V0KG0sIFtdKSwgZy5nZXQobSkucHVzaCh0KTsKICAgIH0KICAgIGNvbnN0IHIgPSBXLmdldENvbnRhaW5lckRlcHRocyhlKSwgQyA9IE9iamVjdC5rZXlzKGUuY29udGFpbmVycykuc29ydCgKICAgICAgKHQsIEkpID0+IChyLmdldChJKSB8fCAwKSAtIChyLmdldCh0KSB8fCAwKQogICAgKSwgaCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHMgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCBjID0gKHQpID0+IGguaGFzKHQpID8gaC5nZXQodCkgOiBsKHQpOwogICAgZm9yIChjb25zdCB0IG9mIEMpIHsKICAgICAgaWYgKCEhKChwID0gZS5jb250YWluZXJzW3RdKSAhPSBudWxsICYmIHAuY29sbGFwc2VkKSkgewogICAgICAgIGguc2V0KHQsIHsKICAgICAgICAgIHdpZHRoOiBMLAogICAgICAgICAgaGVpZ2h0OiBGCiAgICAgICAgfSk7CiAgICAgICAgY29udGludWU7CiAgICAgIH0KICAgICAgY29uc3QgbSA9IGcuZ2V0KHQpIHx8IFtdOwogICAgICBpZiAobS5sZW5ndGggPT09IDApIHsKICAgICAgICBoLnNldCh0LCB7CiAgICAgICAgICB3aWR0aDogSywKICAgICAgICAgIGhlaWdodDogcQogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IHYgPSBkLmFycmFuZ2UodCwgbSwgZSwgYyk7CiAgICAgIGZvciAoY29uc3QgYiBvZiB2LmJveGVzKQogICAgICAgIHMuc2V0KGIuaWQsIGIpOwogICAgICBjb25zdCBBID0gTWF0aC5tYXgodi53aWR0aCArIFggKiAyLCBMKSwgVCA9IHYuaGVpZ2h0ICsgaiArIEcgKiAyOwogICAgICBoLnNldCh0LCB7IHdpZHRoOiBBLCBoZWlnaHQ6IFQgfSk7CiAgICB9CiAgICBjb25zdCBmID0gZy5nZXQobnVsbCkgfHwgW107CiAgICBsZXQgdyA9IFtdOwogICAgZi5sZW5ndGggPiAwICYmICh3ID0gZC5hcnJhbmdlKG51bGwsIGYsIGUsIGMpLmJveGVzLm1hcCgoSSkgPT4gKHsKICAgICAgLi4uSSwKICAgICAgbG9jYWxYOiBJLmxvY2FsWCArIDYwLAogICAgICBsb2NhbFk6IEkubG9jYWxZICsgNjAKICAgIH0pKSk7CiAgICBjb25zdCB1ID0gKHQsIEksIG0sIHYsIEEpID0+IHsKICAgICAgdmFyIFA7CiAgICAgIGNvbnN0IFQgPSAhIWUuY29udGFpbmVyc1t0XSwgYiA9IHsgaWQ6IHQsIHg6IEksIHk6IG0sIHdpZHRoOiB2LCBoZWlnaHQ6IEEgfTsKICAgICAgaWYgKFQpIHsKICAgICAgICBpZiAoYVt0XSA9IGIsIChQID0gZS5jb250YWluZXJzW3RdKSAhPSBudWxsICYmIFAuY29sbGFwc2VkKSByZXR1cm47CiAgICAgICAgY29uc3QgXyA9IEkgKyBYLCBOID0gbSArIGogKyBHLCBIID0gZy5nZXQodCkgfHwgW107CiAgICAgICAgZm9yIChjb25zdCBCIG9mIEgpIHsKICAgICAgICAgIGNvbnN0IG8gPSBzLmdldChCKTsKICAgICAgICAgIG8gJiYgdSgKICAgICAgICAgICAgQiwKICAgICAgICAgICAgXyArIG8ubG9jYWxYLAogICAgICAgICAgICBOICsgby5sb2NhbFksCiAgICAgICAgICAgIG8ud2lkdGgsCiAgICAgICAgICAgIG8uaGVpZ2h0CiAgICAgICAgICApOwogICAgICAgIH0KICAgICAgfSBlbHNlCiAgICAgICAgblt0XSA9IGI7CiAgICB9OwogICAgZm9yIChjb25zdCB0IG9mIHcpCiAgICAgIHUodC5pZCwgdC5sb2NhbFgsIHQubG9jYWxZLCB0LndpZHRoLCB0LmhlaWdodCk7CiAgICByZXR1cm4gVi5hc3NpZ25EeW5hbWljUG9ydFNpZGVzKGUsIG4sIGEpLCB7IG5vZGVzOiBuLCBjb250YWluZXJzOiBhIH07CiAgfQogIHN0YXRpYyBnZXRDb250YWluZXJEZXB0aHMoZSkgewogICAgY29uc3QgZCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGkgPSAobikgPT4gewogICAgICB2YXIgZzsKICAgICAgaWYgKGQuaGFzKG4pKSByZXR1cm4gZC5nZXQobik7CiAgICAgIGNvbnN0IGEgPSAoZyA9IGUuY29udGFpbmVyc1tuXSkgPT0gbnVsbCA/IHZvaWQgMCA6IGcucGFyZW50SWQ7CiAgICAgIGlmICghYSB8fCAhZS5jb250YWluZXJzW2FdKQogICAgICAgIHJldHVybiBkLnNldChuLCAwKSwgMDsKICAgICAgY29uc3QgbCA9IDEgKyBpKGEpOwogICAgICByZXR1cm4gZC5zZXQobiwgbCksIGw7CiAgICB9OwogICAgZm9yIChjb25zdCBuIG9mIE9iamVjdC5rZXlzKGUuY29udGFpbmVycykpCiAgICAgIGkobik7CiAgICByZXR1cm4gZDsKICB9Cn0KY29uc3QgWiA9IDcwLCBZID0gMjgsIHR0ID0gMjsKY2xhc3MgZXQgewogIGNvbnN0cnVjdG9yKGUgPSB7fSkgewogICAgdGhpcy5vcHRpb25zID0gZTsKICB9CiAgYXJyYW5nZShlLCBkLCBpLCBuKSB7CiAgICBpZiAoZC5sZW5ndGggPT09IDApCiAgICAgIHJldHVybiB7IHdpZHRoOiAwLCBoZWlnaHQ6IDAsIGJveGVzOiBbXSB9OwogICAgY29uc3QgYSA9IHRoaXMub3B0aW9ucy5kaXJlY3Rpb24gPz8gIlRCIiwgbCA9IGEgPT09ICJUQiIgfHwgYSA9PT0gIkJUIiwgZyA9IGEgPT09ICJCVCIgfHwgYSA9PT0gIlJMIiwgciA9IG5ldyBTZXQoZCksIEMgPSBbXSwgaCA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgU2V0KCk7CiAgICBmb3IgKGNvbnN0IG8gb2YgT2JqZWN0LnZhbHVlcyhpLmVkZ2VzKSkgewogICAgICBjb25zdCB4ID0gdGhpcy5yZXNvbHZlVG9EaXJlY3RDaGlsZChvLnNvdXJjZUlkLCByLCBpKSwgTSA9IHRoaXMucmVzb2x2ZVRvRGlyZWN0Q2hpbGQoby50YXJnZXRJZCwgciwgaSk7CiAgICAgIGlmICh4ICYmIE0gJiYgeCAhPT0gTSkgewogICAgICAgIGNvbnN0IEQgPSBgJHt4fS0+JHtNfWA7CiAgICAgICAgaC5oYXMoRCkgfHwgKGguYWRkKEQpLCBDLnB1c2goeyBzb3VyY2VJZDogeCwgdGFyZ2V0SWQ6IE0gfSkpOwogICAgICB9CiAgICB9CiAgICBjb25zdCBzID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKSwgYyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIGYgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCB3ID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgbyBvZiBkKQogICAgICBzLnNldChvLCAwKSwgYy5zZXQobywgMCksIGYuc2V0KG8sIFtdKSwgdy5zZXQobywgW10pOwogICAgZm9yIChjb25zdCBvIG9mIEMpCiAgICAgIGYuZ2V0KG8uc291cmNlSWQpLnB1c2goby50YXJnZXRJZCksIHcuZ2V0KG8udGFyZ2V0SWQpLnB1c2goby5zb3VyY2VJZCksIHMuc2V0KG8udGFyZ2V0SWQsIChzLmdldChvLnRhcmdldElkKSB8fCAwKSArIDEpLCBjLnNldChvLnNvdXJjZUlkLCAoYy5nZXQoby5zb3VyY2VJZCkgfHwgMCkgKyAxKTsKICAgIGNvbnN0IHUgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgaWYgKGcpIHsKICAgICAgY29uc3QgbyA9IC8qIEBfX1BVUkVfXyAqLyBuZXcgTWFwKCksIHggPSBkLmZpbHRlcigoeSkgPT4gKGMuZ2V0KHkpIHx8IDApID09PSAwKTsKICAgICAgZm9yIChjb25zdCB5IG9mIHgpIG8uc2V0KHksIDApOwogICAgICBjb25zdCBNID0gLyogQF9fUFVSRV9fICovIG5ldyBTZXQoKTsKICAgICAgZm9yICg7IHgubGVuZ3RoID4gMDsgKSB7CiAgICAgICAgY29uc3QgeSA9IHguc2hpZnQoKTsKICAgICAgICBNLmFkZCh5KTsKICAgICAgICBjb25zdCBrID0gby5nZXQoeSk7CiAgICAgICAgZm9yIChjb25zdCBFIG9mIHcuZ2V0KHkpKSB7CiAgICAgICAgICBjb25zdCBSID0gTWF0aC5tYXgoby5nZXQoRSkgfHwgMCwgayArIDEpOwogICAgICAgICAgby5zZXQoRSwgUiksIGMuc2V0KEUsIGMuZ2V0KEUpIC0gMSksIGMuZ2V0KEUpID09PSAwICYmIHgucHVzaChFKTsKICAgICAgICB9CiAgICAgIH0KICAgICAgbGV0IEQgPSAwOwogICAgICBmb3IgKGNvbnN0IHkgb2Ygby52YWx1ZXMoKSkKICAgICAgICBEID0gTWF0aC5tYXgoRCwgeSk7CiAgICAgIGZvciAoY29uc3QgeSBvZiBkKSB7CiAgICAgICAgY29uc3QgayA9IE0uaGFzKHkpID8gby5nZXQoeSkgOiBEOwogICAgICAgIHUuc2V0KHksIEQgLSBrKTsKICAgICAgfQogICAgfSBlbHNlIHsKICAgICAgY29uc3QgbyA9IGQuZmlsdGVyKChNKSA9PiAocy5nZXQoTSkgfHwgMCkgPT09IDApOwogICAgICBmb3IgKGNvbnN0IE0gb2YgbykgdS5zZXQoTSwgMCk7CiAgICAgIGNvbnN0IHggPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpOwogICAgICBmb3IgKDsgby5sZW5ndGggPiAwOyApIHsKICAgICAgICBjb25zdCBNID0gby5zaGlmdCgpOwogICAgICAgIHguYWRkKE0pOwogICAgICAgIGNvbnN0IEQgPSB1LmdldChNKTsKICAgICAgICBmb3IgKGNvbnN0IHkgb2YgZi5nZXQoTSkpIHsKICAgICAgICAgIGNvbnN0IGsgPSBNYXRoLm1heCh1LmdldCh5KSB8fCAwLCBEICsgMSk7CiAgICAgICAgICB1LnNldCh5LCBrKSwgcy5zZXQoeSwgcy5nZXQoeSkgLSAxKSwgcy5nZXQoeSkgPT09IDAgJiYgby5wdXNoKHkpOwogICAgICAgIH0KICAgICAgfQogICAgICBmb3IgKGNvbnN0IE0gb2YgZCkKICAgICAgICB4LmhhcyhNKSB8fCB1LnNldChNLCAwKTsKICAgIH0KICAgIGNvbnN0IHAgPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpOwogICAgZm9yIChjb25zdCBbbywgeF0gb2YgdS5lbnRyaWVzKCkpCiAgICAgIHAuaGFzKHgpIHx8IHAuc2V0KHgsIFtdKSwgcC5nZXQoeCkucHVzaChvKTsKICAgIGNvbnN0IHQgPSBBcnJheS5mcm9tKHAua2V5cygpKS5zb3J0KChvLCB4KSA9PiBvIC0geCksIEkgPSBnID8gWy4uLnRdLnJldmVyc2UoKSA6IHQsIG0gPSAvKiBAX19QVVJFX18gKi8gbmV3IE1hcCgpLCB2ID0gKG8pID0+IHsKICAgICAgY29uc3QgeCA9IG4obyk7CiAgICAgIHJldHVybiBsID8geC53aWR0aCA6IHguaGVpZ2h0OwogICAgfSwgQSA9IChvKSA9PiB7CiAgICAgIGNvbnN0IHggPSB1LmdldChvKTsKICAgICAgcmV0dXJuICh3LmdldChvKSB8fCBbXSkuZmlsdGVyKChNKSA9PiB1LmdldChNKSAhPT0geCk7CiAgICB9LCBUID0gKG8pID0+IHsKICAgICAgY29uc3QgeCA9IHUuZ2V0KG8pOwogICAgICByZXR1cm4gKGYuZ2V0KG8pIHx8IFtdKS5maWx0ZXIoKE0pID0+IHUuZ2V0KE0pICE9PSB4KTsKICAgIH07CiAgICBmb3IgKGxldCBvID0gMDsgbyA8IHR0OyBvKyspIHsKICAgICAgZm9yIChjb25zdCB4IG9mIHQpCiAgICAgICAgdGhpcy5hbGlnbkxheWVyKAogICAgICAgICAgcC5nZXQoeCkgfHwgW10sCiAgICAgICAgICBBLAogICAgICAgICAgbSwKICAgICAgICAgIHYsCiAgICAgICAgICBvID09PSAwCiAgICAgICAgKTsKICAgICAgZm9yIChsZXQgeCA9IHQubGVuZ3RoIC0gMTsgeCA+PSAwOyB4LS0pIHsKICAgICAgICBjb25zdCBNID0gdFt4XTsKICAgICAgICB0aGlzLmFsaWduTGF5ZXIoCiAgICAgICAgICBwLmdldChNKSB8fCBbXSwKICAgICAgICAgIFQsCiAgICAgICAgICBtLAogICAgICAgICAgdiwKICAgICAgICAgICExCiAgICAgICAgKTsKICAgICAgfQogICAgfQogICAgbGV0IGIgPSAxIC8gMDsKICAgIGZvciAoY29uc3QgbyBvZiBtLnZhbHVlcygpKQogICAgICBiID0gTWF0aC5taW4oYiwgbyk7CiAgICBjb25zdCBQID0gTnVtYmVyLmlzRmluaXRlKGIpICYmIGIgIT09IDAgPyAtYiA6IDAsIF8gPSBbXTsKICAgIGxldCBOID0gMDsKICAgIGZvciAoY29uc3QgbyBvZiBJKSB7CiAgICAgIGNvbnN0IHggPSBwLmdldChvKTsKICAgICAgbGV0IE0gPSAwOwogICAgICBmb3IgKGNvbnN0IEQgb2YgeCkgewogICAgICAgIGNvbnN0IHkgPSBuKEQpLCBrID0gbCA/IHkuaGVpZ2h0IDogeS53aWR0aCwgRSA9IChtLmdldChEKSA/PyAwKSArIFAsIFIgPSBsID8gRSA6IE4sIHogPSBsID8gTiA6IEU7CiAgICAgICAgXy5wdXNoKHsgaWQ6IEQsIGxvY2FsWDogUiwgbG9jYWxZOiB6LCB3aWR0aDogeS53aWR0aCwgaGVpZ2h0OiB5LmhlaWdodCB9KSwgTSA9IE1hdGgubWF4KE0sIGspOwogICAgICB9CiAgICAgIE4gKz0gTSArIFo7CiAgICB9CiAgICBjb25zdCBIID0gTWF0aC5tYXgoLi4uXy5tYXAoKG8pID0+IG8ubG9jYWxYICsgby53aWR0aCksIDApLCBCID0gTWF0aC5tYXgoLi4uXy5tYXAoKG8pID0+IG8ubG9jYWxZICsgby5oZWlnaHQpLCAwKTsKICAgIHJldHVybiB7IHdpZHRoOiBILCBoZWlnaHQ6IEIsIGJveGVzOiBfIH07CiAgfQogIGFsaWduTGF5ZXIoZSwgZCwgaSwgbiwgYSkgewogICAgaWYgKGUubGVuZ3RoID09PSAwKSByZXR1cm47CiAgICBjb25zdCBsID0gLyogQF9fUFVSRV9fICovIG5ldyBNYXAoKTsKICAgIGZvciAoY29uc3QgaCBvZiBlKQogICAgICBsLnNldChoLCB0aGlzLmdldEF2Z05laWdoYm9yUG9zKGQoaCksIGksIG4pKTsKICAgIGUuc29ydCgoaCwgcykgPT4gewogICAgICBjb25zdCBjID0gbC5nZXQoaCkgPz8gbnVsbCwgZiA9IGwuZ2V0KHMpID8/IG51bGw7CiAgICAgIGlmIChhKSB7CiAgICAgICAgY29uc3QgSSA9IGMgIT09IG51bGwgPyAwIDogMSwgbSA9IGYgIT09IG51bGwgPyAwIDogMTsKICAgICAgICBpZiAoSSAhPT0gbSkgcmV0dXJuIEkgLSBtOwogICAgICB9CiAgICAgIGNvbnN0IHcgPSBpLmdldChoKSwgdSA9IGkuZ2V0KHMpLCBwID0gYyA/PyAodyAhPT0gdm9pZCAwID8gdyArIG4oaCkgLyAyIDogMCksIHQgPSBmID8/ICh1ICE9PSB2b2lkIDAgPyB1ICsgbihzKSAvIDIgOiAwKTsKICAgICAgcmV0dXJuIHAgIT09IHQgPyBwIC0gdCA6IHcgIT09IHZvaWQgMCAmJiB1ICE9PSB2b2lkIDAgJiYgdyAhPT0gdSA/IHcgLSB1IDogMDsKICAgIH0pOwogICAgY29uc3QgZyA9IChoLCBzKSA9PiB7CiAgICAgIGxldCBjID0gMCwgZiA9IDAsIHcgPSAwOwogICAgICBmb3IgKGxldCBwID0gMDsgcCA8IGgubGVuZ3RoOyBwKyspIHsKICAgICAgICBjb25zdCB0ID0gaFtwXTsKICAgICAgICBwID4gMCAmJiAoYyArPSBZKTsKICAgICAgICBjb25zdCBJID0gYyArIHQuYnJlYWR0aCAvIDI7CiAgICAgICAgdC5pZGVhbENlbnRlciAhPT0gbnVsbCAmJiAoZiArPSB0LmlkZWFsQ2VudGVyIC0gSSwgdysrKSwgYyArPSB0LmJyZWFkdGg7CiAgICAgIH0KICAgICAgY29uc3QgdSA9IHcgPiAwID8gZiAvIHcgOiBzOwogICAgICByZXR1cm4geyBpdGVtczogaCwgdG90YWxCcmVhZHRoOiBjLCBzdGFydDogdSB9OwogICAgfSwgciA9IFtdOwogICAgbGV0IEMgPSAtMSAvIDA7CiAgICBmb3IgKGNvbnN0IGggb2YgZSkgewogICAgICBjb25zdCBzID0gbihoKSwgYyA9IGwuZ2V0KGgpID8/IG51bGw7CiAgICAgIGxldCBmOwogICAgICBjICE9PSBudWxsID8gZiA9IGMgLSBzIC8gMiA6ICFhICYmIGkuaGFzKGgpID8gZiA9IGkuZ2V0KGgpIDogZiA9IEMgPT09IC0xIC8gMCA/IDAgOiBDICsgWTsKICAgICAgbGV0IHcgPSB7CiAgICAgICAgaXRlbXM6IFt7IGlkOiBoLCBicmVhZHRoOiBzLCBpZGVhbENlbnRlcjogYyB9XSwKICAgICAgICB0b3RhbEJyZWFkdGg6IHMsCiAgICAgICAgc3RhcnQ6IGYKICAgICAgfTsKICAgICAgZm9yICg7IHIubGVuZ3RoID4gMDsgKSB7CiAgICAgICAgY29uc3QgdSA9IHJbci5sZW5ndGggLSAxXTsKICAgICAgICBpZiAodS5zdGFydCArIHUudG90YWxCcmVhZHRoICsgWSA8PSB3LnN0YXJ0ICsgMWUtNikKICAgICAgICAgIGJyZWFrOwogICAgICAgIHIucG9wKCksIHcgPSBnKFsuLi51Lml0ZW1zLCAuLi53Lml0ZW1zXSwgdS5zdGFydCk7CiAgICAgIH0KICAgICAgci5wdXNoKHcpLCBDID0gdy5zdGFydCArIHcudG90YWxCcmVhZHRoOwogICAgfQogICAgZm9yIChjb25zdCBoIG9mIHIpIHsKICAgICAgbGV0IHMgPSBoLnN0YXJ0OwogICAgICBmb3IgKGNvbnN0IGMgb2YgaC5pdGVtcykKICAgICAgICBpLnNldChjLmlkLCBzKSwgcyArPSBjLmJyZWFkdGggKyBZOwogICAgfQogIH0KICBnZXRBdmdOZWlnaGJvclBvcyhlLCBkLCBpKSB7CiAgICBpZiAoZS5sZW5ndGggPT09IDApIHJldHVybiBudWxsOwogICAgY29uc3QgbiA9IGUubWFwKChhKSA9PiB7CiAgICAgIGNvbnN0IGwgPSBkLmdldChhKTsKICAgICAgcmV0dXJuIGwgPT09IHZvaWQgMCA/IG51bGwgOiBsICsgaShhKSAvIDI7CiAgICB9KS5maWx0ZXIoKGEpID0+IGEgIT09IG51bGwpOwogICAgcmV0dXJuIG4ubGVuZ3RoID09PSAwID8gbnVsbCA6IG4ucmVkdWNlKChhLCBsKSA9PiBhICsgbCwgMCkgLyBuLmxlbmd0aDsKICB9CiAgcmVzb2x2ZVRvRGlyZWN0Q2hpbGQoZSwgZCwgaSkgewogICAgdmFyIGEsIGw7CiAgICBsZXQgbiA9IGU7CiAgICBmb3IgKDsgbjsgKSB7CiAgICAgIGlmIChkLmhhcyhuKSkgcmV0dXJuIG47CiAgICAgIG4gPSAoKGEgPSBpLm5vZGVzW25dKSA9PSBudWxsID8gdm9pZCAwIDogYS5wYXJlbnRJZCkgPz8gKChsID0gaS5jb250YWluZXJzW25dKSA9PSBudWxsID8gdm9pZCAwIDogbC5wYXJlbnRJZCkgPz8gbnVsbDsKICAgIH0KICAgIHJldHVybiBudWxsOwogIH0KfQpjb25zdCBPID0gMzIsIFUgPSAyNDsKY2xhc3MgbnQgewogIGNvbnN0cnVjdG9yKGUgPSAxLjU1KSB7CiAgICB0aGlzLnRhcmdldEFzcGVjdCA9IGU7CiAgfQogIGFycmFuZ2UoZSwgZCwgaSwgbikgewogICAgaWYgKGQubGVuZ3RoID09PSAwKQogICAgICByZXR1cm4geyB3aWR0aDogMCwgaGVpZ2h0OiAwLCBib3hlczogW10gfTsKICAgIGNvbnN0IGEgPSBkLm1hcCgoZykgPT4gewogICAgICBjb25zdCByID0gbihnKTsKICAgICAgcmV0dXJuIHsgaWQ6IGcsIHdpZHRoOiByLndpZHRoLCBoZWlnaHQ6IHIuaGVpZ2h0IH07CiAgICB9KSwgbCA9IHRoaXMuZmluZEJlc3RUaWdodFBhY2tpbmcoYSwgdGhpcy50YXJnZXRBc3BlY3QpOwogICAgcmV0dXJuIHsgd2lkdGg6IGwud2lkdGgsIGhlaWdodDogbC5oZWlnaHQsIGJveGVzOiBsLmJveGVzIH07CiAgfQogIGZpbmRCZXN0VGlnaHRQYWNraW5nKGUsIGQpIHsKICAgIGlmIChlLmxlbmd0aCA9PT0gMSkKICAgICAgcmV0dXJuIHsKICAgICAgICB3aWR0aDogZVswXS53aWR0aCwKICAgICAgICBoZWlnaHQ6IGVbMF0uaGVpZ2h0LAogICAgICAgIGJveGVzOiBbeyBpZDogZVswXS5pZCwgbG9jYWxYOiAwLCBsb2NhbFk6IDAsIHdpZHRoOiBlWzBdLndpZHRoLCBoZWlnaHQ6IGVbMF0uaGVpZ2h0IH1dLAogICAgICAgIHNjb3JlOiAwCiAgICAgIH07CiAgICBjb25zdCBpID0gZS5yZWR1Y2UoKHMsIGMpID0+IHMgKyBjLndpZHRoICogYy5oZWlnaHQsIDApLCBuID0gTWF0aC5tYXgoLi4uZS5tYXAoKHMpID0+IHMud2lkdGgpKSwgYSA9IFsuLi5lXS5zb3J0KChzLCBjKSA9PiBjLndpZHRoIC0gcy53aWR0aCksIGwgPSAvKiBAX19QVVJFX18gKi8gbmV3IFNldCgpLCBnID0gZS5yZWR1Y2UoKHMsIGMpID0+IHMgKyBjLndpZHRoLCAwKSArIChlLmxlbmd0aCAtIDEpICogTzsKICAgIGwuYWRkKGcpLCBsLmFkZChuKTsKICAgIGNvbnN0IHIgPSBNYXRoLm1heChuLCBNYXRoLnNxcnQoaSAqIGQpKTsKICAgIGwuYWRkKHIpLCBsLmFkZChyICogMC44NSksIGwuYWRkKHIgKiAxLjE1KTsKICAgIGNvbnN0IEMgPSBNYXRoLm1pbihlLmxlbmd0aCwgNik7CiAgICBmb3IgKGxldCBzID0gMjsgcyA8PSBDOyBzKyspIHsKICAgICAgbGV0IGMgPSAwOwogICAgICBmb3IgKGxldCBmID0gMDsgZiA8IHMgJiYgZiA8IGEubGVuZ3RoOyBmKyspCiAgICAgICAgYyArPSBhW2ZdLndpZHRoOwogICAgICBjICs9IChzIC0gMSkgKiBPLCBjID49IG4gJiYgbC5hZGQoYyk7CiAgICB9CiAgICBsZXQgaCA9IG51bGw7CiAgICBmb3IgKGNvbnN0IHMgb2YgbCkgewogICAgICBjb25zdCBjID0gdGhpcy5zaW11bGF0ZVNreWxpbmVQYWNraW5nKGUsIHMpLCBmID0gYy53aWR0aCAqIGMuaGVpZ2h0LCB3ID0gTWF0aC5tYXgoMCwgZiAtIGkpLCB1ID0gYy53aWR0aCAvIE1hdGgubWF4KDEsIGMuaGVpZ2h0KSwgcCA9IE1hdGguYWJzKE1hdGgubG9nKHUgLyBkKSksIHQgPSB3IC8gaSAqIDIgKyBwICogMC4yNTsKICAgICAgYy5zY29yZSA9IHQsICghaCB8fCB0IDwgaC5zY29yZSkgJiYgKGggPSBjKTsKICAgIH0KICAgIHJldHVybiBoOwogIH0KICBzaW11bGF0ZVNreWxpbmVQYWNraW5nKGUsIGQpIHsKICAgIGNvbnN0IGkgPSBbLi4uZV0uc29ydCgociwgQykgPT4gQy5oZWlnaHQgLSByLmhlaWdodCksIG4gPSBbeyB4OiAwLCB3aWR0aDogZCwgeTogMCB9XSwgYSA9IFtdOwogICAgZm9yIChjb25zdCByIG9mIGkpIHsKICAgICAgbGV0IEMgPSAxIC8gMCwgaCA9IC0xOwogICAgICBmb3IgKGxldCB0ID0gMDsgdCA8IG4ubGVuZ3RoOyB0KyspIHsKICAgICAgICBpZiAoblt0XS54ICsgci53aWR0aCA+IGQpIGNvbnRpbnVlOwogICAgICAgIGxldCBtID0gMCwgdiA9IDA7CiAgICAgICAgZm9yIChsZXQgQSA9IHQ7IEEgPCBuLmxlbmd0aCAmJiB2IDwgci53aWR0aDsgQSsrKQogICAgICAgICAgbSA9IE1hdGgubWF4KG0sIG5bQV0ueSksIHYgKz0gbltBXS53aWR0aDsKICAgICAgICBtIDwgQyAmJiAoQyA9IG0sIGggPSB0KTsKICAgICAgfQogICAgICBpZiAoaCA9PT0gLTEpIHsKICAgICAgICBjb25zdCB0ID0gTWF0aC5tYXgoLi4ubi5tYXAoKG0pID0+IG0ueSkpLCBJID0gdCA9PT0gMCA/IDAgOiB0ICsgVTsKICAgICAgICBhLnB1c2goeyBpZDogci5pZCwgbG9jYWxYOiAwLCBsb2NhbFk6IEksIHdpZHRoOiByLndpZHRoLCBoZWlnaHQ6IHIuaGVpZ2h0IH0pLCBuLmxlbmd0aCA9IDAsIG4ucHVzaCh7IHg6IDAsIHdpZHRoOiByLndpZHRoICsgTywgeTogSSArIHIuaGVpZ2h0IH0pLCBkID4gci53aWR0aCArIE8gJiYgbi5wdXNoKHsKICAgICAgICAgIHg6IHIud2lkdGggKyBPLAogICAgICAgICAgd2lkdGg6IGQgLSAoci53aWR0aCArIE8pLAogICAgICAgICAgeTogMAogICAgICAgIH0pOwogICAgICAgIGNvbnRpbnVlOwogICAgICB9CiAgICAgIGNvbnN0IHMgPSBuW2hdLngsIGMgPSBDID09PSAwID8gMCA6IEMgKyBVOwogICAgICBhLnB1c2goeyBpZDogci5pZCwgbG9jYWxYOiBzLCBsb2NhbFk6IGMsIHdpZHRoOiByLndpZHRoLCBoZWlnaHQ6IHIuaGVpZ2h0IH0pOwogICAgICBjb25zdCBmID0gci53aWR0aCArIE8sIHcgPSBjICsgci5oZWlnaHQsIHUgPSB7IHg6IHMsIHdpZHRoOiBmLCB5OiB3IH0sIHAgPSBbXTsKICAgICAgZm9yIChjb25zdCB0IG9mIG4pCiAgICAgICAgdC54ICsgdC53aWR0aCA8PSBzIHx8IHQueCA+PSBzICsgZiA/IHAucHVzaCh0KSA6ICh0LnggPCBzICYmIHAucHVzaCh7IHg6IHQueCwgd2lkdGg6IHMgLSB0LngsIHk6IHQueSB9KSwgdC54ICsgdC53aWR0aCA+IHMgKyBmICYmIHAucHVzaCh7CiAgICAgICAgICB4OiBzICsgZiwKICAgICAgICAgIHdpZHRoOiB0LnggKyB0LndpZHRoIC0gKHMgKyBmKSwKICAgICAgICAgIHk6IHQueQogICAgICAgIH0pKTsKICAgICAgcC5wdXNoKHUpLCBwLnNvcnQoKHQsIEkpID0+IHQueCAtIEkueCksIG4ubGVuZ3RoID0gMCwgbi5wdXNoKC4uLnApOwogICAgfQogICAgY29uc3QgbCA9IE1hdGgubWF4KC4uLmEubWFwKChyKSA9PiByLmxvY2FsWCArIHIud2lkdGgpLCAwKSwgZyA9IE1hdGgubWF4KC4uLmEubWFwKChyKSA9PiByLmxvY2FsWSArIHIuaGVpZ2h0KSwgMCk7CiAgICByZXR1cm4geyB3aWR0aDogbCwgaGVpZ2h0OiBnLCBib3hlczogYSwgc2NvcmU6IDAgfTsKICB9Cn0KZnVuY3Rpb24gJChTLCBlLCBkKSB7CiAgdmFyIGEsIGw7CiAgbGV0IGkgPSBTLCBuID0gbnVsbDsKICBmb3IgKDsgaTsgKQogICAgZC5oYXMoaSkgJiYgKG4gPSBpKSwgaSA9ICgoYSA9IGUubm9kZXNbaV0pID09IG51bGwgPyB2b2lkIDAgOiBhLnBhcmVudElkKSA/PyAoKGwgPSBlLmNvbnRhaW5lcnNbaV0pID09IG51bGwgPyB2b2lkIDAgOiBsLnBhcmVudElkKSA/PyB2b2lkIDA7CiAgcmV0dXJuIG4gPz8gUzsKfQpjbGFzcyBvdCB7CiAgYXN5bmMgZXhlY3V0ZShlLCBkLCBpKSB7CiAgICBjb25zdCBuID0gT2JqZWN0LnZhbHVlcyhlLmNvbnRhaW5lcnMpLCBhID0gbmV3IFNldCgKICAgICAgbi5maWx0ZXIoKHMpID0+ICEhcy5jb2xsYXBzZWQpLm1hcCgocykgPT4gcy5pZCkKICAgICksIGwgPSB7fTsKICAgIGZvciAoY29uc3QgW3MsIGNdIG9mIE9iamVjdC5lbnRyaWVzKGUuZWRnZXMpKSB7CiAgICAgIGNvbnN0IGYgPSAkKGMuc291cmNlSWQsIGUsIGEpLCB3ID0gJChjLnRhcmdldElkLCBlLCBhKTsKICAgICAgZiAhPT0gdyAmJiAobFtzXSA9IHsKICAgICAgICAuLi5jLAogICAgICAgIHNvdXJjZUlkOiBmLAogICAgICAgIHRhcmdldElkOiB3CiAgICAgIH0pOwogICAgfQogICAgY29uc3QgZyA9IHsKICAgICAgLi4uZSwKICAgICAgZWRnZXM6IGwKICAgIH0sIHIgPSBPYmplY3Qua2V5cyhlLmNvbnRhaW5lcnMpLmxlbmd0aCwgaCA9IChpICE9IG51bGwgJiYgaS5tb2RlICYmIGkubW9kZSAhPT0gImF1dG8iID8gaS5tb2RlIDogciA+IDAgPyAiY29uY3VycmVudCIgOiAiZmxvdyIpID09PSAiY29uY3VycmVudCIgPyBuZXcgbnQoKGkgPT0gbnVsbCA/IHZvaWQgMCA6IGkuYXNwZWN0UmF0aW8pID8/IDEuNTUpIDogbmV3IGV0KGkpOwogICAgcmV0dXJuIFcuZXhlY3V0ZShnLCBoLCBkKTsKICB9Cn0KY29uc3Qgc3QgPSBuZXcgb3QoKTsKc2VsZi5vbm1lc3NhZ2UgPSBhc3luYyAoUykgPT4gewogIGNvbnN0IHsgaWQ6IGUsIGdyYXBoOiBkLCBtZWFzdXJlbWVudHM6IGksIG9wdGlvbnM6IG4gfSA9IFMuZGF0YTsKICB0cnkgewogICAgY29uc3QgYSA9IG5ldyBNYXAoaSksIGwgPSBhd2FpdCBzdC5leGVjdXRlKGQsIGEsIG4pOwogICAgc2VsZi5wb3N0TWVzc2FnZSh7IGlkOiBlLCBzdWNjZXNzOiAhMCwgbGF5b3V0OiBsIH0pOwogIH0gY2F0Y2ggKGEpIHsKICAgIHNlbGYucG9zdE1lc3NhZ2UoeyBpZDogZSwgc3VjY2VzczogITEsIGVycm9yOiBhLm1lc3NhZ2UgfSk7CiAgfQp9Owo=", Qe = (g) => Uint8Array.from(atob(g), (e) => e.charCodeAt(0)), Ae = typeof self < "u" && self.Blob && new Blob(["URL.revokeObjectURL(import.meta.url);", Qe(ue)], { type: "text/javascript;charset=utf-8" });
function ze(g) {
  let e;
  try {
    if (e = Ae && (self.URL || self.webkitURL).createObjectURL(Ae), !e) throw "";
    const I = new Worker(e, {
      type: "module",
      name: g == null ? void 0 : g.name
    });
    return I.addEventListener("error", () => {
      (self.URL || self.webkitURL).revokeObjectURL(e);
    }), I;
  } catch {
    return new Worker(
      "data:text/javascript;base64," + ue,
      {
        type: "module",
        name: g == null ? void 0 : g.name
      }
    );
  }
}
class Fe {
  constructor() {
    kt(this, "worker", null);
    kt(this, "pendingRequests", /* @__PURE__ */ new Map());
    kt(this, "fallbackEngine", new Oe());
    if (typeof Worker < "u")
      try {
        this.worker = new ze(), this.worker.onmessage = (e) => {
          const { id: I, success: a, layout: d, error: u } = e.data, C = this.pendingRequests.get(I);
          C && (this.pendingRequests.delete(I), a ? C.resolve(d) : C.reject(new Error(u)));
        }, this.worker.onerror = (e) => {
          console.warn("[SysFlow Worker] Error in worker, falling back to sync engine:", e);
        };
      } catch (e) {
        console.warn("[SysFlow Worker] Failed to instantiate worker. Falling back to sync engine:", e), this.worker = null;
      }
  }
  execute(e, I, a) {
    return this.worker ? new Promise((d, u) => {
      const C = `req_${Date.now()}_${Math.random()}`;
      this.pendingRequests.set(C, { resolve: d, reject: u });
      const i = Array.from(I.entries());
      this.worker.postMessage({
        id: C,
        graph: e,
        measurements: i,
        options: a
      });
    }) : this.fallbackEngine.execute(e, I, a);
  }
  dispose() {
    this.worker && (this.worker.terminate(), this.worker = null), this.pendingRequests.clear();
  }
}
class je {
  canDrag() {
    return !0;
  }
  onDragMove(e) {
    return e.cursorWorld;
  }
  onDragEnd(e) {
    const { draggedEntity: I, hoveredEntity: a, graph: d } = e;
    return a && a.id === I.id ? null : a && d.containers[a.id] ? I.parentId === a.id ? null : {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: I.id,
        newParentId: a.id
      }
    } : !a && I.parentId !== null && I.parentId !== void 0 ? {
      type: "ENTITY_REPARENT",
      payload: {
        entityId: I.id,
        newParentId: null
      }
    } : null;
  }
}
class Cn {
  constructor() {
    kt(this, "dragOffThreshold", 60);
  }
  canDrag() {
    return !0;
  }
  onDragMove(e) {
    return e.cursorWorld;
  }
  onDragEnd(e) {
    const { draggedEntity: I, hoveredEdge: a, hoveredEntity: d, cursorWorld: u, startWorldPos: C, graph: i } = e, l = Math.hypot(
      u.x - C.x,
      u.y - C.y
    );
    if (d && i.containers[d.id])
      return d.id !== I.id && I.parentId !== d.id ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: I.id,
          newParentId: d.id
        }
      } : null;
    if (!d && !a) {
      const f = Object.values(i.edges).filter(
        (B) => B.targetId === I.id
      ), A = Object.values(i.edges).filter(
        (B) => B.sourceId === I.id
      );
      return f.length === 1 && A.length === 1 && f[0].sourceId !== A[0].targetId && l >= this.dragOffThreshold ? {
        type: "NODE_EXTRACT",
        payload: {
          nodeId: I.id,
          incomingEdgeId: f[0].id,
          outgoingEdgeId: A[0].id
        }
      } : l >= this.dragOffThreshold && I.parentId !== null && I.parentId !== void 0 ? {
        type: "ENTITY_REPARENT",
        payload: {
          entityId: I.id,
          newParentId: null
        }
      } : null;
    }
    const x = (f) => {
      const A = i.nodes[f.id] || f;
      if (!A.ports || A.ports.length === 0) return "";
      const B = Object.values(i.edges).find((L) => L.targetId === f.id);
      if (B) {
        const L = A.ports.find((s) => s.id === B.targetPortId);
        if (L) return L.id;
      }
      const w = new Set(
        Object.values(i.edges).filter((L) => L.sourceId === f.id).map((L) => L.sourcePortId)
      ), Z = A.ports.find((L) => !w.has(L.id));
      return Z ? Z.id : A.ports[0].id;
    };
    if (a)
      return a.sourceId === I.id || a.targetId === I.id ? null : {
        type: "EDGE_REWIRE",
        payload: {
          edgeId: a.id,
          newSourceId: a.sourceId,
          newTargetId: I.id,
          newTargetPortId: x(I)
        }
      };
    if (d && d.id !== I.id && i.nodes[d.id]) {
      const f = Object.values(i.edges).find(
        (A) => A.targetId === d.id && A.sourceId !== I.id
      );
      if (f)
        return {
          type: "EDGE_REWIRE",
          payload: {
            edgeId: f.id,
            newSourceId: f.sourceId,
            newTargetId: I.id,
            newTargetPortId: x(I)
          }
        };
    }
    return null;
  }
}
function $e(g, e = { min: 0.15, max: 3 }) {
  const [I, a] = It({
    x: 80,
    y: 80,
    zoom: 1
  }), d = gt(I), u = gt(!1), C = gt({ x: 0, y: 0 }), i = O(
    (t) => {
      const o = typeof t == "function" ? t(d.current) : t;
      d.current = o, a(o);
    },
    []
  ), l = O(
    (t, o) => {
      t === 0 && o === 0 || i((c) => ({
        ...c,
        x: c.x + t,
        y: c.y + o
      }));
    },
    [i]
  ), x = O(
    (t, o) => {
      if (!g.current) return { x: t, y: o };
      const c = g.current.getBoundingClientRect(), K = d.current;
      return {
        x: (t - c.left - K.x) / K.zoom,
        y: (o - c.top - K.y) / K.zoom
      };
    },
    [g]
  ), f = O(
    (t) => {
      if (!g.current) return;
      const o = [
        ...Object.values(t.nodes),
        ...Object.values(t.containers)
      ];
      if (o.length === 0) {
        i({ x: 80, y: 80, zoom: 1 });
        return;
      }
      let c = 1 / 0, K = 1 / 0, S = -1 / 0, m = -1 / 0;
      for (const b of o)
        c = Math.min(c, b.x), K = Math.min(K, b.y), S = Math.max(S, b.x + b.width), m = Math.max(m, b.y + b.height);
      const h = g.current.getBoundingClientRect(), H = 80, E = Math.max(S - c, 100), Y = Math.max(m - K, 100), W = (h.width - H * 2) / E, y = (h.height - H * 2) / Y, D = Math.min(
        Math.max(Math.min(W, y), e.min),
        Math.min(e.max, 1.25)
      ), P = (h.width - E * D) / 2 - c * D, M = (h.height - Y * D) / 2 - K * D;
      i({
        x: P,
        y: M,
        zoom: D
      });
    },
    [g, e, i]
  ), A = O(
    (t) => {
      if (t.preventDefault(), !!g.current)
        if (t.ctrlKey || t.metaKey) {
          const o = g.current.getBoundingClientRect(), c = t.clientX - o.left, K = t.clientY - o.top, S = d.current, m = t.deltaY < 0 ? 1.08 : 0.92, h = Math.min(
            Math.max(S.zoom * m, e.min),
            e.max
          ), H = c - (c - S.x) * (h / S.zoom), E = K - (K - S.y) * (h / S.zoom);
          i({ x: H, y: E, zoom: h });
        } else
          i((o) => ({
            ...o,
            x: o.x - t.deltaX,
            y: o.y - t.deltaY
          }));
    },
    [e, g, i]
  ), B = O((t, o) => {
    u.current = !0;
    const c = d.current;
    C.current = { x: t - c.x, y: o - c.y };
  }, []), w = O(
    (t, o) => {
      u.current && i((c) => ({
        ...c,
        x: t - C.current.x,
        y: o - C.current.y
      }));
    },
    [i]
  ), Z = O(() => {
    u.current = !1;
  }, []), L = O(() => {
    i({ x: 80, y: 80, zoom: 1 });
  }, [i]), s = O(() => {
    i((t) => ({
      ...t,
      zoom: Math.min(t.zoom * 1.2, e.max)
    }));
  }, [e, i]), n = O(() => {
    i((t) => ({
      ...t,
      zoom: Math.max(t.zoom / 1.2, e.min)
    }));
  }, [e, i]);
  return {
    transform: I,
    setTransform: i,
    panBy: l,
    screenToWorld: x,
    onWheel: A,
    startPan: B,
    updatePan: w,
    endPan: Z,
    resetTransform: L,
    zoomIn: s,
    zoomOut: n,
    zoomToFit: f,
    isPanning: u
  };
}
function Je(g) {
  const [e, I] = It(
    /* @__PURE__ */ new Map()
  );
  gt(/* @__PURE__ */ new Map());
  const a = gt(/* @__PURE__ */ new Map()), d = O((u, C) => {
    C ? a.current.set(u, C) : a.current.delete(u);
  }, []);
  return pt(() => {
    const u = new ResizeObserver((C) => {
      let i = !1;
      const l = new Map(e);
      for (const x of C) {
        const f = x.target.getAttribute("data-sysflow-measure-id");
        if (!f) continue;
        const A = Math.ceil(x.contentRect.width), B = Math.ceil(x.contentRect.height), w = l.get(f);
        (!w || w.width !== A || w.height !== B) && (l.set(f, { width: A, height: B }), i = !0);
      }
      i && I(l);
    });
    return a.current.forEach((C) => u.observe(C)), () => {
      u.disconnect();
    };
  }, [g]), { measurements: e, registerMeasureElement: d };
}
function Ue(g, e, I, a, d) {
  const [u, C] = It(null), i = gt(u);
  i.current = u;
  const [l, x] = It(null), f = gt(null), A = gt(null), B = O(
    (t, o) => {
      let c = null, K = 1 / 0;
      for (const [S, m] of Object.entries(e.containers))
        if (S !== o && t.x >= m.x && t.x <= m.x + m.width && t.y >= m.y && t.y <= m.y + m.height) {
          const h = m.width * m.height;
          h < K && (K = h, c = g.containers[S] || null);
        }
      if (c) return c;
      for (const [S, m] of Object.entries(e.nodes))
        if (S !== o && t.x >= m.x && t.x <= m.x + m.width && t.y >= m.y && t.y <= m.y + m.height)
          return g.nodes[S] || null;
      return null;
    },
    [e, g]
  ), w = O(
    (t, o) => {
      let c = null, K = 45;
      for (const S of Object.values(g.edges)) {
        if (S.sourceId === o || S.targetId === o) continue;
        const m = e.nodes[S.sourceId] || e.containers[S.sourceId], h = e.nodes[S.targetId] || e.containers[S.targetId];
        if (!m || !h) continue;
        const H = m.x + m.width, E = m.y + m.height / 2, Y = h.x, W = h.y + h.height / 2;
        for (let y = 0; y <= 10; y++) {
          const D = y / 10, P = (1 - D) * H + D * Y, M = (1 - D) * E + D * W, b = Math.hypot(t.x - P, t.y - M);
          b < K && (K = b, c = S);
        }
      }
      return c;
    },
    [e, g]
  ), Z = O(
    (t, o) => {
      if (o.stopPropagation(), I.canDrag && !I.canDrag(t, g))
        return;
      const c = a(o.clientX, o.clientY);
      C({
        draggedEntity: t,
        ghostPosition: c,
        startPosition: c
      });
    },
    [g, I, a]
  ), L = O(
    (t, o) => {
      const c = i.current;
      if (!c) return;
      const K = a(t, o), S = B(
        K,
        c.draggedEntity.id
      ), m = w(
        K,
        c.draggedEntity.id
      );
      f.current = S, A.current = m, S && g.containers[S.id] ? x(S.id) : x(null);
      const h = I.onDragMove ? I.onDragMove({
        draggedEntity: c.draggedEntity,
        cursorWorld: K,
        startWorldPos: c.startPosition,
        hoveredEntity: S,
        hoveredEdge: m,
        graph: g,
        layout: e
      }) : K;
      h && C((H) => H ? { ...H, ghostPosition: h } : null);
    },
    [a, I, g, e, B, w]
  ), s = O(
    (t) => {
      L(t.clientX, t.clientY);
    },
    [L]
  ), n = O(
    (t) => {
      if (!u) return;
      const o = a(t.clientX, t.clientY), c = B(o, u.draggedEntity.id), K = w(o, u.draggedEntity.id), S = I.onDragEnd({
        draggedEntity: u.draggedEntity,
        cursorWorld: o,
        startWorldPos: u.startPosition,
        hoveredEntity: c,
        hoveredEdge: K,
        graph: g,
        layout: e
      });
      S && d(S), C(null), x(null), f.current = null, A.current = null;
    },
    [u, a, I, g, e, B, w, d]
  );
  return {
    dragState: u,
    hoveredContainerId: l,
    handlePointerDown: Z,
    handlePointerMove: s,
    handlePointerUp: n,
    updateDragAtScreenPos: L
  };
}
function _e(g, e) {
  const I = [], a = [], d = [], u = [], C = [], i = [], l = [], x = [];
  for (const [f, A] of Object.entries(e.nodes))
    g.nodes[f] ? g.nodes[f] !== A && a.push(A) : I.push(A);
  for (const f of Object.keys(g.nodes))
    e.nodes[f] || d.push(f);
  for (const [f, A] of Object.entries(e.containers))
    g.containers[f] ? g.containers[f] !== A && C.push(A) : u.push(A);
  for (const f of Object.keys(g.containers))
    e.containers[f] || i.push(f);
  for (const [f, A] of Object.entries(e.edges))
    g.edges[f] || l.push(A);
  for (const [f, A] of Object.entries(g.edges))
    e.edges[f] || x.push(A);
  return {
    createdNodes: I,
    updatedNodes: a,
    deletedNodes: d,
    createdContainers: u,
    updatedContainers: C,
    deletedContainers: i,
    createdEdges: l,
    deletedEdges: x
  };
}
function qe(g) {
  return g.createdNodes.length > 0 || g.updatedNodes.length > 0 || g.deletedNodes.length > 0 || g.deletedContainers && g.deletedContainers.length > 0 || g.createdEdges.length > 0 || g.deletedEdges.length > 0;
}
function An(g, e) {
  const [I, a] = It({
    history: [g],
    index: 0
  }), [d, u] = It(null), C = gt(e);
  C.current = e;
  const i = I.history[I.index] ?? I.history[0] ?? g, l = O((t) => {
    var c;
    const o = ge(t);
    if ((c = C.current) != null && c.onMutate) {
      const K = _e(i, o);
      qe(K) && C.current.onMutate(K);
    }
    a((K) => {
      const S = K.history.slice(0, K.index + 1);
      return {
        history: [...S, o],
        index: S.length
      };
    });
  }, [i]), x = O((t) => {
    const o = ge(t);
    a({
      history: [o],
      index: 0
    });
  }, []), f = O(() => {
    a((t) => ({
      ...t,
      index: Math.max(0, t.index - 1)
    }));
  }, []), A = O(() => {
    a((t) => ({
      ...t,
      index: Math.min(t.history.length - 1, t.index + 1)
    }));
  }, []), B = O(
    (t) => {
      var m;
      if (!t || t.length === 0) return;
      let o = t;
      if ((m = C.current) != null && m.canDelete) {
        const h = C.current.canDelete(t);
        if (typeof h == "boolean") {
          if (!h) return;
        } else Array.isArray(h) && (o = h);
      }
      if (o.length === 0) return;
      const c = { ...i.nodes }, K = { ...i.containers }, S = { ...i.edges };
      for (const h of o)
        delete c[h], delete K[h], delete S[h];
      l({
        ...i,
        nodes: c,
        containers: K,
        edges: S
      });
    },
    [i, l]
  ), w = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (t) => {
    const o = Math.random() * 16 | 0;
    return (t === "x" ? o : o & 3 | 8).toString(16);
  }), Z = O(
    (t) => {
      var K, S, m;
      const o = i, c = C.current;
      if (t.type === "ENTITY_REPARENT") {
        const { entityId: h, newParentId: H } = t.payload, E = {
          ...o,
          nodes: { ...o.nodes },
          containers: { ...o.containers }
        };
        E.nodes[h] ? E.nodes[h] = { ...E.nodes[h], parentId: H } : E.containers[h] && (E.containers[h] = { ...E.containers[h], parentId: H }), l(E);
      } else if (t.type === "EDGE_SPLIT_INSERT_NODE") {
        const { edge: h, direction: H, suggestedNewNodeId: E, suggestedNewEdge1Id: Y, suggestedNewEdge2Id: W } = t.payload, y = o.edges[h.id];
        if (!y) return;
        const D = o.nodes[y.sourceId];
        if (c != null && c.canConnect && (!c.canConnect(y.sourceId, E) || !c.canConnect(E, y.targetId)))
          return;
        const P = H === "BT", M = H === "TB", b = `p_in_${Date.now()}`, V = `p_out_${Date.now() + 1}`;
        let v = "left", X = "right";
        P ? (v = "bottom", X = "top") : M ? (v = "top", X = "bottom") : H === "RL" && (v = "right", X = "left");
        const T = (K = c == null ? void 0 : c.createNodeEntity) == null ? void 0 : K.call(c, {
          edge: y,
          direction: H,
          suggestedType: (D == null ? void 0 : D.type) || "FlowTask"
        }), tt = {
          id: (T == null ? void 0 : T.id) || E,
          label: (T == null ? void 0 : T.label) || `Node ${Object.keys(o.nodes).length + 1}`,
          type: (T == null ? void 0 : T.type) || (D == null ? void 0 : D.type) || "FlowTask",
          parentId: (T == null ? void 0 : T.parentId) ?? (D == null ? void 0 : D.parentId) ?? null,
          ports: (T == null ? void 0 : T.ports) || [
            { id: b, label: "in", side: v },
            { id: V, label: "out", side: X }
          ],
          data: (T == null ? void 0 : T.data) || {},
          ...T
        }, At = tt.ports.find((q) => q.label.toLowerCase().includes("in")) || tt.ports.find((q) => q.side === (P ? "bottom" : "top")) || tt.ports[0], lt = tt.ports.find((q) => q.label.toLowerCase().includes("out")) || tt.ports.find((q) => q.side === (P ? "top" : "bottom")) || tt.ports[tt.ports.length - 1], ut = At ? At.id : b, F = lt ? lt.id : V, at = {
          id: Y,
          sourceId: y.sourceId,
          sourcePortId: y.sourcePortId,
          targetId: tt.id,
          targetPortId: ut
        }, Gt = {
          id: W,
          sourceId: tt.id,
          sourcePortId: F,
          targetId: y.targetId,
          targetPortId: y.targetPortId
        }, $ = { ...o.edges };
        delete $[y.id], $[Y] = at, $[W] = Gt, l({
          ...o,
          nodes: { ...o.nodes, [tt.id]: tt },
          edges: $
        });
      } else if (t.type === "NODE_EXTRACT") {
        const { incomingEdgeId: h, outgoingEdgeId: H } = t.payload, E = o.edges[h], Y = o.edges[H];
        if (!E || !Y || c != null && c.canConnect && !c.canConnect(E.sourceId, Y.targetId))
          return;
        const W = { ...o.edges };
        delete W[h], delete W[H];
        const y = w();
        W[y] = {
          id: y,
          sourceId: E.sourceId,
          sourcePortId: E.sourcePortId,
          targetId: Y.targetId,
          targetPortId: Y.targetPortId
        }, l({
          ...o,
          edges: W
        });
      } else if (t.type === "NODE_ADD_CONNECTED") {
        const {
          sourceNode: h,
          position: H,
          portId: E,
          direction: Y,
          suggestedNewNodeId: W,
          suggestedNewEdgeId: y
        } = t.payload, D = Y === "BT", P = Y === "TB", M = Y === "RL", b = D ? "bottom" : P ? "top" : M ? "right" : "left", V = D ? "top" : P ? "bottom" : M ? "left" : "right", v = `p_in_${Date.now()}`, X = `p_out_${Date.now() + 1}`, T = E ? h.ports.find((st) => st.id === E) : void 0, tt = ((S = T == null ? void 0 : T.label) == null ? void 0 : S.toLowerCase()) || "", At = tt === "in" || tt.startsWith("in_") || tt.endsWith("_in"), lt = tt === "out" || tt.startsWith("out_") || tt.endsWith("_out"), F = At ? !0 : lt ? !1 : D && H === "bottom" || P && H === "top" || !D && !P && !M && H === "left" || M && H === "right", at = F ? W : h.id, Gt = F ? h.id : W;
        if (c != null && c.canConnect && !c.canConnect(at, Gt))
          return;
        const $ = (m = c == null ? void 0 : c.createNodeEntity) == null ? void 0 : m.call(c, {
          sourceNode: h,
          position: H,
          direction: Y,
          suggestedType: h.type
        }), q = {
          id: ($ == null ? void 0 : $.id) || W,
          label: ($ == null ? void 0 : $.label) || `Node ${Object.keys(o.nodes).length + 1}`,
          type: ($ == null ? void 0 : $.type) || h.type,
          ports: ($ == null ? void 0 : $.ports) || [
            { id: v, label: "in", side: b },
            { id: X, label: "out", side: V }
          ],
          data: ($ == null ? void 0 : $.data) || {},
          parentId: ($ == null ? void 0 : $.parentId) ?? (h == null ? void 0 : h.parentId) ?? null,
          ...$
        }, ft = q.ports.find((st) => st.label.toLowerCase().includes("in")) || q.ports.find((st) => st.side === b) || q.ports[0], vt = q.ports.find((st) => st.label.toLowerCase().includes("out")) || q.ports.find((st) => st.side === V) || q.ports[q.ports.length - 1], ot = ft ? ft.id : v, Tt = vt ? vt.id : X, St = T || h.ports.find((st) => st.label.toLowerCase() === "in") || h.ports[0], xt = T || h.ports.find((st) => st.label.toLowerCase() === "out") || h.ports[h.ports.length - 1], z = F ? {
          id: y,
          sourceId: q.id,
          sourcePortId: Tt,
          targetId: h.id,
          targetPortId: (St == null ? void 0 : St.id) || "in"
        } : {
          id: y,
          sourceId: h.id,
          sourcePortId: (xt == null ? void 0 : xt.id) || "out",
          targetId: q.id,
          targetPortId: ot
        };
        l({
          ...o,
          nodes: { ...o.nodes, [q.id]: q },
          edges: { ...o.edges, [y]: z }
        });
      } else if (t.type === "CONTAINER_TOGGLE_COLLAPSE") {
        const { containerId: h, collapsed: H } = t.payload;
        o.containers[h] && l({
          ...o,
          containers: {
            ...o.containers,
            [h]: { ...o.containers[h], collapsed: H }
          }
        });
      } else if (t.type === "NODE_UPDATE") {
        const { id: h, updates: H } = t.payload;
        o.nodes[h] && l({
          ...o,
          nodes: {
            ...o.nodes,
            [h]: { ...o.nodes[h], ...H }
          }
        });
      } else if (t.type === "EDGE_CREATE") {
        const h = t.payload.edge, H = h.sourceId, E = h.targetId, Y = h.sourcePortId, W = h.targetPortId;
        if (c != null && c.canConnect && !c.canConnect(H, E, Y, W))
          return;
        const y = t.payload.id || h.id || w();
        l({
          ...o,
          edges: {
            ...o.edges,
            [y]: { id: y, ...h }
          }
        });
      } else if (t.type === "EDGE_DELETE") {
        const h = t.payload.edgeId || t.payload.id, H = { ...o.edges };
        delete H[h], l({ ...o, edges: H });
      } else if (t.type === "EDGE_REWIRE") {
        const { edgeId: h, newTargetId: H, newTargetPortId: E } = t.payload;
        if (!H || !o.edges[h]) return;
        const Y = H, W = o.edges[h], y = W.sourceId, D = W.targetId;
        if (Y === y || Y === D) return;
        const P = Object.values(o.edges).find((F) => F.targetId === Y), M = Object.values(o.edges).find((F) => F.sourceId === Y), b = P && M && P.sourceId !== M.targetId;
        if (c != null && c.canConnect && (b && !c.canConnect(P.sourceId, M.targetId) || !c.canConnect(y, Y) || !c.canConnect(Y, D)))
          return;
        const V = { ...o.edges };
        if (b) {
          delete V[P.id], delete V[M.id];
          const F = w();
          V[F] = {
            id: F,
            sourceId: P.sourceId,
            sourcePortId: P.sourcePortId,
            targetId: M.targetId,
            targetPortId: M.targetPortId
          };
        } else
          P && delete V[P.id], M && delete V[M.id];
        const v = o.nodes[Y], X = E && (v == null ? void 0 : v.ports.find((F) => F.id === E)) || (v == null ? void 0 : v.ports.find((F) => {
          var at;
          return (at = F.label) == null ? void 0 : at.toLowerCase().includes("in");
        })) || (v == null ? void 0 : v.ports.find((F) => F.side === "bottom")) || (v == null ? void 0 : v.ports[0]), T = (v == null ? void 0 : v.ports.find((F) => {
          var at;
          return F.id !== (X == null ? void 0 : X.id) && ((at = F.label) == null ? void 0 : at.toLowerCase().includes("out"));
        })) || (v == null ? void 0 : v.ports.find((F) => F.id !== (X == null ? void 0 : X.id) && F.side === "top")) || (v == null ? void 0 : v.ports.find((F) => F.id !== (X == null ? void 0 : X.id))) || X, tt = (X == null ? void 0 : X.id) || "p_in", At = (T == null ? void 0 : T.id) || "p_out";
        delete V[h];
        const lt = w();
        V[lt] = {
          id: lt,
          sourceId: y,
          sourcePortId: W.sourcePortId,
          targetId: Y,
          targetPortId: tt
        };
        const ut = w();
        V[ut] = {
          id: ut,
          sourceId: Y,
          sourcePortId: At,
          targetId: D,
          targetPortId: W.targetPortId
        }, l({ ...o, edges: V });
      } else {
        const h = t;
        if (h.type === "NODE_DELETE" || h.type === "DELETE_SELECTION" || h.type === "SELECTION_DELETE") {
          const H = h.payload || {}, E = [];
          H.nodeId && E.push(H.nodeId), H.id && E.push(H.id), Array.isArray(H.selectedIds) && E.push(...H.selectedIds), Array.isArray(H.ids) && E.push(...H.ids), B(E);
        }
      }
    },
    [i, l, B]
  ), L = O(
    (t) => {
      const o = i.nodes[t] || i.containers[t];
      o && u({ entity: JSON.parse(JSON.stringify(o)), isCut: !1 });
    },
    [i]
  ), s = O(
    (t) => {
      const o = i.nodes[t] || i.containers[t];
      if (o) {
        u({ entity: JSON.parse(JSON.stringify(o)), isCut: !0 });
        const c = { ...i.nodes }, K = { ...i.containers };
        delete c[t], delete K[t], l({ ...i, nodes: c, containers: K });
      }
    },
    [i, l]
  ), n = O(() => {
    if (!d) return;
    const t = d.entity, o = w();
    if ("ports" in t) {
      const c = (t.ports || []).map((S) => ({
        ...S,
        id: S.id.includes("_") ? `${o}_${S.id.split("_").slice(1).join("_")}` : `${o}_${S.id}`
      })), K = {
        ...t,
        id: o,
        label: t.label ? `${t.label} (Copy)` : "",
        ports: c
      };
      l({
        ...i,
        nodes: { ...i.nodes, [o]: K }
      });
    } else {
      const c = {
        ...t,
        id: o,
        label: t.label ? `${t.label} (Copy)` : ""
      };
      l({
        ...i,
        containers: { ...i.containers, [o]: c }
      });
    }
  }, [d, i, l]);
  return {
    graph: i,
    setGraphDirect: x,
    applyAction: Z,
    undo: f,
    redo: A,
    copyEntity: L,
    cutEntity: s,
    pasteEntity: n,
    deleteSelection: B,
    canUndo: I.index > 0,
    canRedo: I.index < I.history.length - 1
  };
}
const tn = ({
  graph: g,
  registerMeasureElement: e,
  nodeTypes: I,
  containerTypes: a
}) => {
  const d = Object.values(g.nodes), u = Object.values(g.containers);
  return /* @__PURE__ */ U("div", { className: "sysflow-measure-layer", "aria-hidden": "true", children: [
    d.map((C) => {
      const i = C.type ? I == null ? void 0 : I[C.type] : null;
      return /* @__PURE__ */ N(
        "div",
        {
          ref: (l) => e(C.id, l),
          "data-sysflow-measure-id": C.id,
          className: "sysflow-node",
          style: { display: "inline-block", position: "relative" },
          children: i ? /* @__PURE__ */ N(i, { node: C, selected: !1 }) : /* @__PURE__ */ U("div", { style: { padding: "12px 16px" }, children: [
            /* @__PURE__ */ N("div", { style: { fontWeight: 600 }, children: C.label }),
            C.ports.length > 0 && /* @__PURE__ */ U("div", { style: { fontSize: "11px", marginTop: 4, opacity: 0.7 }, children: [
              "Ports: ",
              C.ports.map((l) => l.label).join(", ")
            ] })
          ] })
        },
        `measure-node-${C.id}`
      );
    }),
    u.map((C) => {
      const i = C.type ? a == null ? void 0 : a[C.type] : null;
      return /* @__PURE__ */ N(
        "div",
        {
          ref: (l) => e(C.id, l),
          "data-sysflow-measure-id": C.id,
          className: "sysflow-container",
          style: { display: "inline-block", position: "relative" },
          children: i ? /* @__PURE__ */ N(i, { container: C, selected: !1 }) : /* @__PURE__ */ N("div", { className: "sysflow-container-header", children: C.label })
        },
        `measure-container-${C.id}`
      );
    })
  ] });
}, en = ({
  graph: g,
  layout: e,
  selectedIds: I,
  direction: a = "TB",
  showArrows: d = !0,
  routing: u = "auto",
  portOptions: C,
  enableEdgeQuickAdd: i = !0,
  onEdgeClick: l,
  onInsertNodeOnEdge: x
}) => {
  const [f, A] = It(null), B = u === "step" || u === "auto" && (a === "LR" || a === "RL"), w = (s, n, t) => {
    var y, D, P, M;
    let o = s, c = null;
    for ((y = g.containers[s]) != null && y.collapsed && (c = g.containers[s]); o; ) {
      const b = ((D = g.nodes[o]) == null ? void 0 : D.parentId) ?? ((P = g.containers[o]) == null ? void 0 : P.parentId) ?? null;
      b && ((M = g.containers[b]) != null && M.collapsed) && (c = g.containers[b]), o = b;
    }
    if (c) {
      const b = e.containers[c.id];
      if (!b)
        return { x: 0, y: 0, side: t ? "right" : "left", valid: !1, entityId: c.id };
      let V, v, X;
      return a === "TB" ? (V = t ? "bottom" : "top", v = b.x + b.width / 2, X = t ? b.y + b.height : b.y) : a === "BT" ? (V = t ? "top" : "bottom", v = b.x + b.width / 2, X = t ? b.y : b.y + b.height) : a === "RL" ? (V = t ? "left" : "right", v = t ? b.x : b.x + b.width, X = b.y + b.height / 2) : (V = t ? "right" : "left", v = t ? b.x + b.width : b.x, X = b.y + b.height / 2), { x: v, y: X, side: V, valid: !0, entityId: c.id };
    }
    if (!!g.containers[s]) {
      const b = e.containers[s];
      if (!b) return { x: 0, y: 0, side: t ? "right" : "left", valid: !1, entityId: s };
      let V, v, X;
      return a === "TB" ? (V = b.x + b.width / 2, v = t ? b.y + b.height : b.y, X = t ? "bottom" : "top") : a === "BT" ? (V = b.x + b.width / 2, v = t ? b.y : b.y + b.height, X = t ? "top" : "bottom") : a === "RL" ? (V = t ? b.x : b.x + b.width, v = b.y + b.height / 2, X = t ? "left" : "right") : (V = t ? b.x + b.width : b.x, v = b.y + b.height / 2, X = t ? "right" : "left"), { x: V, y: v, side: X, valid: !0, entityId: s };
    }
    const S = g.nodes[s], m = e.nodes[s];
    if (!S || !m)
      return { x: 0, y: 0, side: t ? "right" : "left", valid: !1, entityId: s };
    const H = Dt(
      S,
      m,
      a,
      g.edges,
      C
    ).get(n);
    if (H)
      return { x: H.worldX, y: H.worldY, side: H.side, valid: !0, entityId: s };
    let E, Y, W;
    return a === "TB" ? (E = m.x + m.width / 2, Y = t ? m.y + m.height : m.y, W = t ? "bottom" : "top") : a === "BT" ? (E = m.x + m.width / 2, Y = t ? m.y : m.y + m.height, W = t ? "top" : "bottom") : a === "RL" ? (E = t ? m.x : m.x + m.width, Y = m.y + m.height / 2, W = t ? "left" : "right") : (E = t ? m.x + m.width : m.x, Y = m.y + m.height / 2, W = t ? "right" : "left"), { x: E, y: Y, side: W, valid: !0, entityId: s };
  }, Z = (s, n) => {
    const t = (s.x + n.x) / 2, o = (s.y + n.y) / 2;
    if (s.side === "right" && n.side === "left") {
      if (n.x >= s.x + 20)
        return {
          pathStr: `M ${s.x} ${s.y} L ${t} ${s.y} L ${t} ${n.y} L ${n.x} ${n.y}`,
          center: { x: t, y: o }
        };
      {
        const c = n.y >= s.y ? s.y - 40 : s.y + 40;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x + 20} ${s.y} L ${s.x + 20} ${c} L ${n.x - 20} ${c} L ${n.x - 20} ${n.y} L ${n.x} ${n.y}`,
          center: { x: t, y: c }
        };
      }
    }
    if (s.side === "left" && n.side === "right") {
      if (n.x <= s.x - 20)
        return {
          pathStr: `M ${s.x} ${s.y} L ${t} ${s.y} L ${t} ${n.y} L ${n.x} ${n.y}`,
          center: { x: t, y: o }
        };
      {
        const c = n.y >= s.y ? s.y - 40 : s.y + 40;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x - 20} ${s.y} L ${s.x - 20} ${c} L ${n.x + 20} ${c} L ${n.x + 20} ${n.y} L ${n.x} ${n.y}`,
          center: { x: t, y: c }
        };
      }
    }
    if (s.side === "bottom" && n.side === "top") {
      if (n.y >= s.y + 16)
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${o} L ${n.x} ${o} L ${n.x} ${n.y}`,
          center: { x: t, y: o }
        };
      {
        const c = n.x >= s.x ? s.x + 50 : s.x - 50;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${s.y + 20} L ${c} ${s.y + 20} L ${c} ${n.y - 20} L ${n.x} ${n.y - 20} L ${n.x} ${n.y}`,
          center: { x: c, y: o }
        };
      }
    }
    if (s.side === "top" && n.side === "bottom") {
      if (n.y <= s.y - 16)
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${o} L ${n.x} ${o} L ${n.x} ${n.y}`,
          center: { x: t, y: o }
        };
      {
        const c = n.x >= s.x ? s.x + 50 : s.x - 50;
        return {
          pathStr: `M ${s.x} ${s.y} L ${s.x} ${s.y - 20} L ${c} ${s.y - 20} L ${c} ${n.y + 20} L ${n.x} ${n.y + 20} L ${n.x} ${n.y}`,
          center: { x: c, y: o }
        };
      }
    }
    return {
      pathStr: `M ${s.x} ${s.y} L ${t} ${s.y} L ${t} ${n.y} L ${n.x} ${n.y}`,
      center: { x: t, y: o }
    };
  }, L = (s, n) => {
    const t = n.x - s.x, o = n.y - s.y;
    let c = s.x, K = s.y, S = n.x, m = n.y;
    if (s.side === "bottom" && n.side === "top")
      if (o > 0) {
        const E = Math.min(28, o * 0.4);
        K = s.y + Math.max(E, o * 0.5), m = n.y - Math.max(E, o * 0.5);
      } else {
        const E = t >= 0 ? 1 : -1, Y = Math.max(40, Math.abs(t) * 0.2);
        c = s.x + Y * E, K = s.y + 40, S = n.x + Y * E, m = n.y - 40;
      }
    else if (s.side === "top" && n.side === "bottom")
      if (o < 0) {
        const E = Math.min(28, Math.abs(o) * 0.4);
        K = s.y - Math.max(E, Math.abs(o) * 0.5), m = n.y + Math.max(E, Math.abs(o) * 0.5);
      } else {
        const E = t >= 0 ? 1 : -1, Y = Math.max(40, Math.abs(t) * 0.2);
        c = s.x + Y * E, K = s.y - 40, S = n.x + Y * E, m = n.y + 40;
      }
    else if (s.side === "right" && n.side === "left")
      t > 0 ? (c = s.x + t * 0.5, S = n.x - t * 0.5) : (c = s.x + 50, K = s.y - 50, S = n.x - 50, m = n.y - 50);
    else if (s.side === "left" && n.side === "right")
      t < 0 ? (c = s.x + t * 0.5, S = n.x - t * 0.5) : (c = s.x - 50, K = s.y - 50, S = n.x + 50, m = n.y - 50);
    else {
      const E = {
        left: { x: -1, y: 0 },
        right: { x: 1, y: 0 },
        top: { x: 0, y: -1 },
        bottom: { x: 0, y: 1 }
      }, Y = E[s.side] || { x: 0, y: 1 }, W = E[n.side] || { x: 0, y: -1 }, y = Math.min(60, Math.hypot(t, o) * 0.35);
      c = s.x + Y.x * y, K = s.y + Y.y * y, S = n.x + W.x * y, m = n.y + W.y * y;
    }
    const h = 0.125 * s.x + 0.375 * c + 0.375 * S + 0.125 * n.x, H = 0.125 * s.y + 0.375 * K + 0.375 * m + 0.125 * n.y;
    return {
      pathStr: `M ${s.x} ${s.y} C ${c} ${K} ${S} ${m} ${n.x} ${n.y}`,
      center: { x: h, y: H }
    };
  };
  return /* @__PURE__ */ U("svg", { className: "sysflow-edge-layer", children: [
    /* @__PURE__ */ U("defs", { children: [
      /* @__PURE__ */ N(
        "marker",
        {
          id: "sysflow-arrow",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ N("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-stroke)" })
        }
      ),
      /* @__PURE__ */ N(
        "marker",
        {
          id: "sysflow-arrow-selected",
          viewBox: "0 0 10 10",
          refX: "6",
          refY: "5",
          markerWidth: "6",
          markerHeight: "6",
          orient: "auto-start-reverse",
          children: /* @__PURE__ */ N("path", { d: "M 0 1 L 10 5 L 0 9 z", fill: "var(--sysflow-edge-selected)" })
        }
      )
    ] }),
    Object.values(g.edges).map((s) => {
      const n = w(s.sourceId, s.sourcePortId, !0), t = w(s.targetId, s.targetPortId, !1);
      if (!n.valid || !t.valid || n.entityId === t.entityId) return null;
      const o = I.includes(s.id), c = f === s.id, { pathStr: K, center: S } = B ? Z(n, t) : L(n, t);
      return /* @__PURE__ */ U(
        "g",
        {
          onMouseEnter: () => A(s.id),
          onMouseLeave: () => A(null),
          children: [
            /* @__PURE__ */ N(
              "path",
              {
                d: K,
                fill: "none",
                stroke: "transparent",
                strokeWidth: 24,
                style: { cursor: "pointer", pointerEvents: "stroke" },
                onClick: (m) => {
                  m.stopPropagation(), l == null || l(s.id);
                }
              }
            ),
            /* @__PURE__ */ N(
              "path",
              {
                d: K,
                fill: "none",
                stroke: o ? "var(--sysflow-edge-selected)" : c ? "var(--sysflow-edge-hover, #38bdf8)" : "var(--sysflow-edge-stroke)",
                strokeWidth: o ? 2.5 : c ? 2.25 : 1.75,
                strokeLinejoin: "round",
                strokeLinecap: "round",
                style: { pointerEvents: "none" },
                markerEnd: d ? o ? "url(#sysflow-arrow-selected)" : "url(#sysflow-arrow)" : void 0
              }
            ),
            i && c && x && /* @__PURE__ */ N("g", { transform: `translate(${S.x}, ${S.y})`, children: /* @__PURE__ */ U(
              "g",
              {
                className: "sysflow-edge-quick-add",
                style: { pointerEvents: "all", cursor: "pointer" },
                onClick: (m) => {
                  m.preventDefault(), m.stopPropagation(), x(s);
                },
                children: [
                  /* @__PURE__ */ N("circle", { r: 16, fill: "transparent" }),
                  /* @__PURE__ */ N(
                    "circle",
                    {
                      r: 10,
                      className: "sysflow-edge-add-circle",
                      fill: "#0ea5e9",
                      stroke: "#ffffff",
                      strokeWidth: 1.5
                    }
                  ),
                  /* @__PURE__ */ N(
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
}, nn = ({
  entity: g,
  layout: e,
  direction: I = "LR",
  edges: a,
  portOptions: d,
  enableQuickAdd: u = !1,
  onAddConnectedNode: C
}) => {
  const [i, l] = It(null);
  if (!g.ports || g.ports.length === 0)
    return null;
  const x = Dt(
    g,
    e,
    I,
    a,
    d
  );
  return /* @__PURE__ */ N(Ut, { children: g.ports.map((f) => {
    const A = x.get(f.id);
    if (!A) return null;
    const B = i === f.id;
    return /* @__PURE__ */ U(
      "div",
      {
        className: "sysflow-port-hit-area",
        style: {
          left: `${A.localX}px`,
          top: `${A.localY}px`
        },
        title: `${f.label} (${A.side})`,
        onMouseEnter: () => l(f.id),
        onMouseLeave: () => l((w) => w === f.id ? null : w),
        children: [
          /* @__PURE__ */ N("div", { className: `sysflow-port-anchor sysflow-port-${A.side}` }),
          u && B && C && /* @__PURE__ */ N(
            "button",
            {
              type: "button",
              className: "sysflow-port-quick-add-btn",
              title: `Add connected node on "${f.label}"`,
              onPointerDown: (w) => w.stopPropagation(),
              onPointerUp: (w) => w.stopPropagation(),
              onClick: (w) => {
                w.preventDefault(), w.stopPropagation(), C(g, f.id, A.side);
              },
              children: "+"
            }
          )
        ]
      },
      f.id
    );
  }) });
}, on = ({
  node: g,
  layout: e,
  selected: I = !1,
  isDrawingEdge: a = !1,
  isDrawingSource: d = !1,
  direction: u = "LR",
  edges: C,
  portOptions: i,
  enableQuickAdd: l = !1,
  onAddConnectedNode: x,
  onPointerDown: f,
  onMouseEnter: A,
  onMouseLeave: B,
  onClick: w,
  customRenderer: Z
}) => /* @__PURE__ */ U(
  "div",
  {
    className: `sysflow-node ${I ? "sysflow-selected" : ""} ${d ? "sysflow-drawing-source" : ""} ${g.className || ""}`,
    style: {
      transform: `translate(${e.x}px, ${e.y}px)`,
      width: `${e.width}px`,
      height: `${e.height}px`
    },
    onPointerDown: (L) => {
      if (a) {
        L.stopPropagation();
        return;
      }
      f == null || f(g, L);
    },
    onMouseEnter: () => A == null ? void 0 : A(g.id),
    onMouseLeave: () => B == null ? void 0 : B(g.id),
    onClick: w,
    children: [
      /* @__PURE__ */ N(
        nn,
        {
          entity: g,
          layout: e,
          direction: u,
          edges: C,
          portOptions: i,
          enableQuickAdd: l && !a,
          onAddConnectedNode: x
        }
      ),
      Z ? /* @__PURE__ */ N(Z, { node: g, selected: I }) : /* @__PURE__ */ U("div", { style: { padding: "10px 14px" }, children: [
        /* @__PURE__ */ N("div", { style: { fontWeight: 600, fontSize: "13px" }, children: g.label }),
        g.ports.length > 0 && /* @__PURE__ */ U("div", { style: { fontSize: "11px", opacity: 0.6, marginTop: "4px" }, children: [
          g.ports.length,
          " Port",
          g.ports.length > 1 ? "s" : ""
        ] })
      ] })
    ]
  }
), sn = ({
  container: g,
  layout: e,
  selected: I,
  isHovered: a = !1,
  hasChildren: d = !1,
  onToggleCollapse: u,
  onPointerDown: C,
  onMouseEnter: i,
  onMouseLeave: l,
  onClick: x,
  customRenderer: f
}) => /* @__PURE__ */ N(
  "div",
  {
    className: `sysflow-container ${I ? "sysflow-selected" : ""} ${a ? "sysflow-hovered" : ""} ${g.className || ""}`,
    style: {
      transform: `translate(${e.x}px, ${e.y}px)`,
      width: `${e.width}px`,
      height: `${e.height}px`
    },
    onPointerDown: (A) => C(g, A),
    onMouseEnter: i,
    onMouseLeave: l,
    onClick: x,
    children: f ? /* @__PURE__ */ N(
      f,
      {
        container: g,
        selected: I,
        hasChildren: d,
        onToggleCollapse: u
      }
    ) : /* @__PURE__ */ U(Ut, { children: [
      /* @__PURE__ */ U("div", { className: "sysflow-container-header", children: [
        /* @__PURE__ */ N("span", { className: "sysflow-container-title", title: g.label, children: g.label }),
        /* @__PURE__ */ N(
          "button",
          {
            className: "sysflow-collapse-btn",
            onPointerDown: (A) => A.stopPropagation(),
            onPointerUp: (A) => A.stopPropagation(),
            onClick: (A) => {
              A.stopPropagation(), u(g.id, !g.collapsed);
            },
            children: g.collapsed ? "Expand ⊞" : "Collapse ⊟"
          }
        )
      ] }),
      !g.collapsed && !d && /* @__PURE__ */ N("div", { className: "sysflow-container-empty-hint", children: "Drop tasks here" })
    ] })
  }
);
function Xt(g) {
  return Math.max(0, Math.min(1, g));
}
function gn({
  containerRef: g,
  enabled: e,
  pointerRef: I,
  panBy: a,
  onScrollTick: d,
  edgeThreshold: u = 48,
  maxSpeed: C = 900
}) {
  const i = gt(d);
  i.current = d, pt(() => {
    if (!e) return;
    let l = 0, x = performance.now();
    const f = (A) => {
      var L;
      const B = Math.min((A - x) / 1e3, 0.05);
      x = A;
      const w = g.current, Z = I.current;
      if (w && Z) {
        const s = w.getBoundingClientRect();
        let n = 0, t = 0;
        const o = Z.x - s.left, c = s.right - Z.x, K = Z.y - s.top, S = s.bottom - Z.y;
        if (o < u ? n += Xt(1 - o / u) : c < u && (n -= Xt(1 - c / u)), K < u ? t += Xt(1 - K / u) : S < u && (t -= Xt(1 - S / u)), n !== 0 || t !== 0) {
          const m = Math.sign(n) * n * n * C * B, h = Math.sign(t) * t * t * C * B;
          a(m, h), (L = i.current) == null || L.call(i, Z);
        }
      }
      l = requestAnimationFrame(f);
    };
    return l = requestAnimationFrame(f), () => cancelAnimationFrame(l);
  }, [e, g, I, a, u, C]);
}
const In = {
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
function rn(g) {
  if (!g) return {};
  const e = {};
  for (const [I, a] of Object.entries(g))
    if (a !== void 0) {
      const d = In[I] || `--sysflow-${I.replace(/([A-Z])/g, "-$1").toLowerCase()}`;
      e[d] = a;
    }
  return e;
}
const dn = new je(), un = ({
  graph: g,
  onChange: e,
  history: I,
  enableShortcuts: a = !0,
  onNodeClick: d,
  layoutEngine: u,
  interactionStrategy: C = dn,
  direction: i = "TB",
  layoutOptions: l,
  portPlacementMode: x,
  routing: f,
  showEdgeArrows: A = !0,
  nodeTypes: B,
  containerTypes: w,
  zoomBounds: Z,
  className: L = "",
  selectedIds: s = [],
  theme: n = "dark",
  themeTokens: t,
  style: o,
  enableQuickAdd: c,
  enableEdgeQuickAdd: K,
  isDrawingEdge: S,
  onDrawingEdgeChange: m,
  onNodeCreate: h,
  onEdgeCreate: H,
  onNodeDelete: E,
  onContainerDelete: Y,
  onEdgeDelete: W,
  edgeScrollMode: y = "always",
  edgeScrollThreshold: D = 100,
  edgeScrollSpeed: P = 900
}) => {
  var ne, oe, se;
  const M = gt(null), b = gt(null);
  !u && !b.current && (b.current = new Fe());
  const V = u || b.current, {
    transform: v,
    panBy: X,
    screenToWorld: T,
    onWheel: tt,
    startPan: At,
    updatePan: lt,
    endPan: ut,
    resetTransform: F,
    zoomIn: at,
    zoomOut: Gt,
    zoomToFit: $,
    isPanning: q
  } = $e(M, Z), { measurements: ft, registerMeasureElement: vt } = Je(g), [ot, Tt] = It({ nodes: {}, containers: {} }), [St, xt] = It(!1), z = S ?? St, st = O(
    (r) => {
      S === void 0 && xt(r), m == null || m(r);
    },
    [S, m]
  ), [_, Pt] = It(null), [Vt, Bt] = It(null), [j, Ct] = It(null);
  pt(() => {
    z || (Pt(null), Bt(null), Ct(null));
  }, [z]);
  const ht = $t(
    () => ({
      direction: i,
      mode: x ?? (i === "TB" || i === "BT" ? "strict-flow" : "perimeter-optimized"),
      nodeLayouts: ot.nodes
    }),
    [i, x, ot.nodes]
  ), qt = (l == null ? void 0 : l.mode) === "flow" || x === "strict-flow", [et, Kt] = It(null), Yt = gt(null), Ot = gt(!1), {
    dragState: rt,
    hoveredContainerId: fe,
    handlePointerDown: te,
    handlePointerMove: he,
    handlePointerUp: Qt,
    updateDragAtScreenPos: zt
  } = Ue(g, ot, C, T, e), Lt = () => typeof crypto < "u" && crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (r) => {
    const G = Math.random() * 16 | 0;
    return (r === "x" ? G : G & 3 | 8).toString(16);
  }), Nt = gt(null), bt = gt(null), [Zt, Wt] = It(!1), ee = O((r, G) => {
    Nt.current = { x: r, y: G }, bt.current = { x: r, y: G }, Wt(!1);
  }, []), Ft = O(
    (r, G) => {
      Nt.current = { x: r, y: G }, !Zt && bt.current && Math.hypot(
        r - bt.current.x,
        G - bt.current.y
      ) > 4 && Wt(!0);
    },
    [Zt]
  ), ye = !!rt && Zt || !!et && Zt || !!(z && _ && !j) && Zt, we = y === "off" || q.current || j ? !1 : y === "always" ? !0 : ye;
  gn({
    containerRef: M,
    enabled: we,
    pointerRef: Nt,
    panBy: X,
    edgeThreshold: D,
    maxSpeed: P,
    onScrollTick: (r) => {
      const G = T(r.x, r.y);
      z && _ && Bt(G), et && Kt(
        (p) => p ? { ...p, currentX: G.x, currentY: G.y } : null
      ), !z && rt && zt(r.x, r.y);
    }
  }), pt(() => {
    if (!rt) return;
    const r = (p) => {
      var k;
      Ft(p.clientX, p.clientY), (k = M.current) != null && k.contains(p.target) || zt(p.clientX, p.clientY);
    }, G = (p) => {
      var k;
      (k = M.current) != null && k.contains(p.target) || Qt(p), bt.current = null, Wt(!1);
    };
    return window.addEventListener("pointermove", r), window.addEventListener("pointerup", G), () => {
      window.removeEventListener("pointermove", r), window.removeEventListener("pointerup", G);
    };
  }, [rt, Ft, zt, Qt]);
  const Mt = O(
    (r, G) => {
      if (!r.ports || r.ports.length === 0) return [];
      if (!qt)
        return r.ports;
      const R = G === "source" ? i === "BT" ? "top" : i === "TB" ? "bottom" : i === "LR" ? "right" : "left" : i === "BT" ? "bottom" : i === "TB" ? "top" : i === "LR" ? "left" : "right", J = ot.nodes[r.id], nt = J ? Dt(
        r,
        J,
        i,
        g.edges,
        ht
      ) : null;
      return r.ports.filter((it) => {
        var ct;
        return (((ct = nt == null ? void 0 : nt.get(it.id)) == null ? void 0 : ct.side) ?? it.side) === R;
      });
    },
    [qt, i, ot.nodes, g.edges, ht]
  ), jt = O(
    (r, G, p, k, R) => {
      if (r === p) return;
      const J = `${r}:${G}->${p}:${k}`;
      R != null && R.has(J) || Object.values(g.edges).some(
        (it) => it.sourceId === r && it.sourcePortId === G && it.targetId === p && it.targetPortId === k
      ) || (R == null || R.add(J), e({
        type: "EDGE_CREATE",
        payload: {
          edge: {
            sourceId: r,
            sourcePortId: G,
            targetId: p,
            targetPortId: k
          }
        }
      }));
    },
    [g.edges, e]
  ), yt = O(() => {
    Pt(null), Bt(null), Ct(null), st(!1);
  }, [st]), Et = O(
    (r, G, p = /* @__PURE__ */ new Set()) => {
      for (let k = 0; k < G.length; k++) {
        const R = G[k];
        if (R === r.nodeId) continue;
        const J = g.nodes[R];
        if (!J) continue;
        const nt = Mt(J, "destination");
        if (nt.length !== 0)
          if (nt.length === 1)
            jt(
              r.nodeId,
              r.portId,
              J.id,
              nt[0].id,
              p
            );
          else {
            Ct({
              role: "destination",
              node: J,
              candidatePorts: nt,
              source: r,
              remainingDestNodeIds: G.slice(k + 1)
            });
            return;
          }
      }
      yt();
    },
    [g.nodes, Mt, jt, yt]
  ), Ht = $t(() => {
    if (!_) return null;
    const r = g.nodes[_.nodeId], G = ot.nodes[_.nodeId];
    if (!r || !G) return null;
    const k = Dt(
      r,
      G,
      i,
      g.edges,
      ht
    ).get(_.portId);
    return k ? { x: k.worldX, y: k.worldY } : {
      x: G.x + G.width / 2,
      y: G.y + G.height / 2
    };
  }, [_, g.nodes, g.edges, ot.nodes, i, ht]), Be = O(
    (r, G, p) => {
      if (!j) {
        if (!_) {
          const k = Mt(r, "source");
          if (k.length === 0) return;
          k.length === 1 ? (Pt({ nodeId: r.id, portId: k[0].id }), Bt(T(G, p)), ee(G, p)) : Ct({
            role: "source",
            node: r,
            candidatePorts: k
          });
          return;
        }
        r.id !== _.nodeId && Et(_, [r.id]);
      }
    },
    [
      j,
      _,
      Mt,
      T,
      Et
    ]
  ), be = (r) => {
    if (j) {
      if (j.role === "source") {
        const G = {
          nodeId: j.node.id,
          portId: r.id
        }, p = ot.nodes[j.node.id];
        if (p) {
          const R = Dt(
            j.node,
            p,
            i,
            g.edges,
            ht
          ).get(r.id);
          R && Bt({ x: R.worldX, y: R.worldY });
        }
        Pt(G), Ct(null);
      } else if (j.role === "destination" && j.source) {
        const G = j.source, p = j.remainingDestNodeIds || [];
        jt(G.nodeId, G.portId, j.node.id, r.id), Ct(null), p.length > 0 ? Et(G, p) : yt();
      }
    }
  };
  pt(() => {
    const r = (p) => {
      var nt, it, dt, ct;
      if (p.target instanceof HTMLInputElement || p.target instanceof HTMLTextAreaElement || p.target instanceof HTMLSelectElement || p.target instanceof HTMLElement && p.target.isContentEditable)
        return;
      const k = p.ctrlKey || p.metaKey, R = p.key.toLowerCase();
      if (p.key === "Escape") {
        p.preventDefault(), Kt(null), Yt.current = null, (z || j || _) && yt(), e({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        return;
      }
      if (a !== !1 && !k && !p.altKey && R === "e") {
        p.preventDefault(), z ? yt() : st(!0);
        return;
      }
      if (p.key === "Delete" || p.key === "Backspace") {
        if (z) return;
        if (p.preventDefault(), s.length > 0) {
          if (E || W || Y)
            for (const Q of s)
              g.nodes[Q] ? E == null || E(Q) : g.containers[Q] ? (nt = Y || E) == null || nt(Q) : g.edges[Q] && (W == null || W(Q));
          I != null && I.deleteSelection && I.deleteSelection(s), e({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        }
        return;
      }
      if (a !== !1 && I) {
        if (k && R === "z") {
          p.preventDefault(), p.shiftKey ? I.redo() : I.undo();
          return;
        }
        if (k && R === "y") {
          p.preventDefault(), I.redo();
          return;
        }
        if (k && R === "c" && s[0]) {
          p.preventDefault(), (it = I.copyEntity) == null || it.call(I, s[0]);
          return;
        }
        if (k && R === "x" && s[0]) {
          p.preventDefault(), (dt = I.cutEntity) == null || dt.call(I, s[0]);
          return;
        }
        if (k && R === "v") {
          p.preventDefault(), (ct = I.pasteEntity) == null || ct.call(I);
          return;
        }
      }
      if (p.code === "Space" && (Ot.current = !0), R === "f" && !k) {
        p.preventDefault(), $(ot);
        return;
      }
      if (k && R === "a" && !z) {
        p.preventDefault();
        const Q = [
          ...Object.keys(g.nodes),
          ...Object.keys(g.containers)
        ];
        e({ type: "SELECTION_CHANGE", payload: { selectedIds: Q } });
        return;
      }
      const J = Object.keys(g.nodes);
      if (!(J.length === 0 || z) && p.key === "Tab") {
        p.preventDefault();
        const Q = s.length > 0 ? J.indexOf(s[0]) : -1;
        let mt;
        p.shiftKey ? mt = Q <= 0 ? J.length - 1 : Q - 1 : mt = (Q + 1) % J.length, e({ type: "SELECTION_CHANGE", payload: { selectedIds: [J[mt]] } });
      }
    }, G = (p) => {
      p.code === "Space" && (Ot.current = !1);
    };
    return window.addEventListener("keydown", r), window.addEventListener("keyup", G), () => {
      window.removeEventListener("keydown", r), window.removeEventListener("keyup", G);
    };
  }, [
    g,
    ot,
    s,
    $,
    e,
    I,
    a,
    E,
    Y,
    W,
    z,
    j,
    _,
    st,
    yt
  ]);
  const me = O(
    (r, G, p) => {
      var mt;
      const k = Lt(), R = Lt(), J = r.ports.find((ke) => ke.id === G), nt = ((mt = J == null ? void 0 : J.label) == null ? void 0 : mt.toLowerCase()) || "", it = nt === "in" || nt.startsWith("in_") || nt.endsWith("_in"), dt = nt === "out" || nt.startsWith("out_") || nt.endsWith("_out"), Q = it ? !0 : dt ? !1 : i === "BT" && p === "bottom" || i === "TB" && p === "top" || i === "LR" && p === "left" || i === "RL" && p === "right";
      h && H ? (h({
        id: k,
        type: r.type || "FlowTask",
        label: `New ${r.type || "Task"}`,
        parentId: r.parentId ?? null
      }), Q ? H(k, r.id, R) : H(r.id, k, R)) : e({
        type: "NODE_ADD_CONNECTED",
        payload: {
          sourceNode: r,
          position: p,
          portId: G,
          direction: i,
          suggestedNewNodeId: k,
          suggestedNewEdgeId: R
        }
      }), e({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [k] }
      });
    },
    [i, e, h, H]
  ), pe = O(
    (r) => {
      const G = Lt(), p = Lt(), k = Lt(), R = g.nodes[r.sourceId], J = (R == null ? void 0 : R.type) || "FlowTask";
      h && H && W ? (W(r.id), h({
        id: G,
        type: J,
        label: `New ${J}`,
        parentId: (R == null ? void 0 : R.parentId) ?? null
      }), H(r.sourceId, G, p), H(G, r.targetId, k)) : e({
        type: "EDGE_SPLIT_INSERT_NODE",
        payload: {
          edge: r,
          direction: i,
          suggestedNewNodeId: G,
          suggestedNewEdge1Id: p,
          suggestedNewEdge2Id: k
        }
      }), e({
        type: "SELECTION_CHANGE",
        payload: { selectedIds: [G] }
      });
    },
    [i, g.nodes, e, h, H, W]
  );
  pt(() => {
    let r = !1, G = 16 / 9;
    if (M.current) {
      const k = M.current.getBoundingClientRect();
      k.width > 0 && k.height > 0 && (G = k.width / k.height);
    }
    const p = {
      direction: i,
      aspectRatio: G,
      ...l
    };
    return V.execute(g, ft, p).then((k) => {
      r || Tt(k);
    }), () => {
      r = !0;
    };
  }, [g, ft, V, i, l]);
  const Ge = (r) => {
    if (r.button === 1 || Ot.current) {
      At(r.clientX, r.clientY);
      return;
    }
    const G = r.target, p = G === M.current || G.classList.contains("sysflow-viewport") || G.classList.contains("sysflow-dom-layer") || G.tagName.toLowerCase() === "svg";
    if (r.button === 0 && p) {
      r.currentTarget.setPointerCapture(r.pointerId);
      const k = T(r.clientX, r.clientY);
      Yt.current = { x: r.clientX, y: r.clientY }, ee(r.clientX, r.clientY), Kt({
        startX: k.x,
        startY: k.y,
        currentX: k.x,
        currentY: k.y
      }), z || e({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
    }
  }, Se = (r) => {
    if (Ft(r.clientX, r.clientY), z && _ && Bt(T(r.clientX, r.clientY)), q.current)
      lt(r.clientX, r.clientY);
    else if (et) {
      const G = T(r.clientX, r.clientY);
      Kt(
        (p) => p ? { ...p, currentX: G.x, currentY: G.y } : null
      );
    } else !z && rt && he(r);
  }, xe = (r) => {
    if (bt.current = null, Wt(!1), r.currentTarget.hasPointerCapture(r.pointerId) && r.currentTarget.releasePointerCapture(r.pointerId), q.current && ut(), et) {
      const G = Math.min(et.startX, et.currentX), p = Math.min(et.startY, et.currentY), k = Math.max(et.startX, et.currentX), R = Math.max(et.startY, et.currentY), J = Yt.current, it = (J ? Math.hypot(r.clientX - J.x, r.clientY - J.y) : 0) > 5 || k - G > 4 || R - p > 4;
      if (z) {
        if (!it)
          yt(), e({ type: "SELECTION_CHANGE", payload: { selectedIds: [] } });
        else if (_) {
          const dt = [];
          for (const [ct, Q] of Object.entries(ot.nodes))
            ct !== _.nodeId && Q.x < k && Q.x + Q.width > G && Q.y < R && Q.y + Q.height > p && dt.push(ct);
          dt.length > 0 && Et(_, dt);
        }
      } else if (it) {
        const dt = [];
        for (const [ct, Q] of Object.entries(ot.nodes))
          Q.x < k && Q.x + Q.width > G && Q.y < R && Q.y + Q.height > p && dt.push(ct);
        for (const [ct, Q] of Object.entries(ot.containers))
          Q.x < k && Q.x + Q.width > G && Q.y < R && Q.y + Q.height > p && dt.push(ct);
        e({ type: "SELECTION_CHANGE", payload: { selectedIds: dt } });
      }
      Kt(null), Yt.current = null;
    }
    !z && rt && Qt(r);
  }, Ke = c ?? (l == null ? void 0 : l.mode) === "flow", Le = (K ?? c ?? (l == null ? void 0 : l.mode) === "flow") && !z, Ze = Object.values(g.containers), Ee = n === "light" ? "sysflow-theme-light" : "sysflow-theme-dark", He = $t(() => ({
    outline: "none",
    ...rn(t),
    ...o
  }), [t, o]);
  return /* @__PURE__ */ U(
    "div",
    {
      ref: M,
      className: `sysflow-canvas ${Ee} ${z ? "sysflow-drawing-edge" : ""} ${L}`,
      "data-theme": n,
      style: He,
      onWheel: tt,
      onPointerDown: Ge,
      onPointerMove: Se,
      onPointerUp: xe,
      onPointerLeave: () => {
        y === "always" && !rt && !et && !_ && (Nt.current = null);
      },
      tabIndex: 0,
      children: [
        /* @__PURE__ */ N(
          tn,
          {
            graph: g,
            registerMeasureElement: vt,
            nodeTypes: B,
            containerTypes: w
          }
        ),
        z && /* @__PURE__ */ N(
          "div",
          {
            className: "sysflow-drawing-banner",
            onPointerDown: (r) => r.stopPropagation(),
            children: /* @__PURE__ */ N("span", { children: _ ? `Source: "${((ne = g.nodes[_.nodeId]) == null ? void 0 : ne.label) || _.nodeId}" — Click destination node or drag marquee to connect (Esc to cancel)` : "Edge Drawing Mode — Click a source node (Esc or click background to exit)" })
          }
        ),
        /* @__PURE__ */ U(
          "div",
          {
            className: "sysflow-controls-panel",
            onPointerDown: (r) => r.stopPropagation(),
            children: [
              /* @__PURE__ */ N("button", { onClick: at, className: "sysflow-control-btn", title: "Zoom In (+)", children: "+" }),
              /* @__PURE__ */ N("button", { onClick: Gt, className: "sysflow-control-btn", title: "Zoom Out (-)", children: "−" }),
              /* @__PURE__ */ U(
                "button",
                {
                  onClick: F,
                  className: "sysflow-control-btn",
                  title: "Reset Zoom (0)",
                  children: [
                    Math.round(v.zoom * 100),
                    "%"
                  ]
                }
              )
            ]
          }
        ),
        /* @__PURE__ */ U(
          "div",
          {
            className: "sysflow-viewport",
            style: {
              transform: `translate(${v.x}px, ${v.y}px) scale(${v.zoom})`
            },
            children: [
              et && /* @__PURE__ */ N(
                "div",
                {
                  style: {
                    position: "absolute",
                    left: `${Math.min(et.startX, et.currentX)}px`,
                    top: `${Math.min(et.startY, et.currentY)}px`,
                    width: `${Math.abs(et.currentX - et.startX)}px`,
                    height: `${Math.abs(et.currentY - et.startY)}px`,
                    backgroundColor: "color-mix(in srgb, var(--sysflow-node-selected, #aa9460) 15%, transparent)",
                    border: "1px dashed var(--sysflow-node-selected, #aa9460)",
                    borderRadius: "2px",
                    pointerEvents: "none",
                    zIndex: 90
                  }
                }
              ),
              z && Ht && Vt && /* @__PURE__ */ U("svg", { className: "sysflow-edge-layer", style: { pointerEvents: "none", zIndex: 80 }, children: [
                /* @__PURE__ */ N(
                  "line",
                  {
                    x1: Ht.x,
                    y1: Ht.y,
                    x2: Vt.x,
                    y2: Vt.y,
                    stroke: "var(--sysflow-edge-selected, #38bdf8)",
                    strokeWidth: 2,
                    strokeDasharray: "6 4"
                  }
                ),
                /* @__PURE__ */ N(
                  "circle",
                  {
                    cx: Ht.x,
                    cy: Ht.y,
                    r: 4,
                    fill: "var(--sysflow-edge-selected, #38bdf8)"
                  }
                )
              ] }),
              /* @__PURE__ */ N(
                "div",
                {
                  className: "sysflow-containers-layer",
                  style: { position: "absolute", zIndex: 1, pointerEvents: "none" },
                  children: Ze.map((r) => {
                    const G = ot.containers[r.id];
                    if (!G) return null;
                    const p = Object.values(g.nodes).some((k) => k.parentId === r.id) || Object.values(g.containers).some((k) => k.parentId === r.id);
                    return /* @__PURE__ */ N(
                      sn,
                      {
                        container: r,
                        layout: G,
                        selected: s.includes(r.id),
                        isHovered: fe === r.id,
                        hasChildren: p,
                        customRenderer: r.type ? w == null ? void 0 : w[r.type] : void 0,
                        onToggleCollapse: (k, R) => {
                          z || e({
                            type: "CONTAINER_TOGGLE_COLLAPSE",
                            payload: { containerId: k, collapsed: R }
                          });
                        },
                        onPointerDown: (k, R) => {
                          if (z) {
                            R.stopPropagation();
                            return;
                          }
                          te(k, R);
                        },
                        onMouseEnter: () => {
                        },
                        onMouseLeave: () => {
                        },
                        onClick: (k) => {
                          k.stopPropagation(), !z && e({
                            type: "SELECTION_CHANGE",
                            payload: { selectedIds: [r.id] }
                          });
                        }
                      },
                      r.id
                    );
                  })
                }
              ),
              /* @__PURE__ */ N(
                en,
                {
                  graph: g,
                  layout: ot,
                  selectedIds: s,
                  direction: i,
                  showArrows: A,
                  routing: f,
                  portOptions: ht,
                  enableEdgeQuickAdd: Le,
                  onInsertNodeOnEdge: pe,
                  onEdgeClick: (r) => {
                    z || e({ type: "SELECTION_CHANGE", payload: { selectedIds: [r] } });
                  }
                }
              ),
              /* @__PURE__ */ N(
                "div",
                {
                  className: "sysflow-nodes-layer",
                  style: { position: "absolute", zIndex: 10, pointerEvents: "none" },
                  children: Object.values(g.nodes).map((r) => {
                    const G = ot.nodes[r.id];
                    return G ? /* @__PURE__ */ N(
                      on,
                      {
                        node: r,
                        layout: G,
                        direction: i,
                        edges: g.edges,
                        portOptions: ht,
                        selected: s.includes(r.id),
                        isDrawingEdge: z,
                        isDrawingSource: (_ == null ? void 0 : _.nodeId) === r.id,
                        customRenderer: r.type ? B == null ? void 0 : B[r.type] : void 0,
                        enableQuickAdd: Ke,
                        onAddConnectedNode: me,
                        onPointerDown: te,
                        onMouseEnter: () => {
                        },
                        onMouseLeave: () => {
                        },
                        onClick: (p) => {
                          if (p.stopPropagation(), z) {
                            Be(r, p.clientX, p.clientY);
                            return;
                          }
                          e({
                            type: "SELECTION_CHANGE",
                            payload: { selectedIds: [r.id] }
                          }), d == null || d(r.id, r);
                        }
                      },
                      r.id
                    ) : null;
                  })
                }
              ),
              !z && rt && /* @__PURE__ */ N(
                "div",
                {
                  className: "sysflow-node sysflow-ghost-node",
                  style: {
                    transform: `translate(${rt.ghostPosition.x}px, ${rt.ghostPosition.y}px)`,
                    width: `${((oe = ft.get(rt.draggedEntity.id)) == null ? void 0 : oe.width) || 200}px`,
                    height: `${((se = ft.get(rt.draggedEntity.id)) == null ? void 0 : se.height) || 64}px`
                  },
                  children: /* @__PURE__ */ N("div", { style: { padding: "8px 12px", fontWeight: 600 }, children: rt.draggedEntity.label })
                }
              )
            ]
          }
        ),
        j && /* @__PURE__ */ N(
          "div",
          {
            className: "sysflow-port-modal-backdrop",
            onPointerDown: (r) => r.stopPropagation(),
            onClick: (r) => {
              r.stopPropagation(), Ct(null);
            },
            children: /* @__PURE__ */ U(
              "div",
              {
                className: "sysflow-port-modal",
                onClick: (r) => r.stopPropagation(),
                children: [
                  /* @__PURE__ */ U("div", { className: "sysflow-port-modal-header", children: [
                    /* @__PURE__ */ N("h4", { style: { margin: 0, fontSize: 15 }, children: j.role === "source" ? "Select Source Port" : "Select Destination Port" }),
                    /* @__PURE__ */ U("span", { style: { fontSize: 12, color: "var(--sysflow-node-subtext)" }, children: [
                      "Node: ",
                      /* @__PURE__ */ N("strong", { children: j.node.label }),
                      j.remainingDestNodeIds && j.remainingDestNodeIds.length > 0 && /* @__PURE__ */ U(Ut, { children: [
                        " (",
                        j.remainingDestNodeIds.length,
                        " more queued)"
                      ] })
                    ] })
                  ] }),
                  /* @__PURE__ */ N("div", { className: "sysflow-port-modal-list", children: j.candidatePorts.map((r) => {
                    var G;
                    return /* @__PURE__ */ U(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-port-modal-option",
                        onClick: () => be(r),
                        children: [
                          /* @__PURE__ */ N("span", { style: { fontWeight: 600 }, children: r.label }),
                          /* @__PURE__ */ U("span", { style: { fontSize: 11, opacity: 0.7 }, children: [
                            r.side ? `side: ${r.side}` : r.id,
                            (G = r.data) != null && G.busWidth ? ` • ${String(r.data.busWidth)}` : ""
                          ] })
                        ]
                      },
                      r.id
                    );
                  }) }),
                  /* @__PURE__ */ U("div", { className: "sysflow-port-modal-footer", children: [
                    j.role === "destination" && j.remainingDestNodeIds && j.remainingDestNodeIds.length > 0 && /* @__PURE__ */ N(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => {
                          const r = j.source, G = j.remainingDestNodeIds;
                          Ct(null), Et(r, G);
                        },
                        children: "Skip Node"
                      }
                    ),
                    /* @__PURE__ */ N(
                      "button",
                      {
                        type: "button",
                        className: "sysflow-control-btn",
                        onClick: () => Ct(null),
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
  Cn as EdgeRewireStrategy,
  sn as GraphContainer,
  en as GraphEdgeLayer,
  on as GraphNode,
  nn as GraphPortLayer,
  je as ReparentStrategy,
  Oe as SugiyamaEngine,
  un as SysFlowCanvas,
  Fe as WorkerBridge,
  Dt as computeEntityPortLocations,
  ge as pruneDanglingEdges,
  Ce as resolveEffectiveEntityId,
  rn as themeTokensToStyle,
  $e as useCanvasTransform,
  Ue as useDragGesture,
  An as useGraphHistory,
  Je as useMeasurement
};
