var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __require =   ((x2) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x2, {
  get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
}) : x2)(function(x2) {
  if (typeof require !== "undefined") return require.apply(this, arguments);
  throw Error('Dynamic require of "' + x2 + '" is not supported');
});
var __esm = (fn2, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn2 && (res = (0, fn2[__getOwnPropNames(fn2)[0]])(fn2 = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

var ort_wasm_min_exports = {};
__export(ort_wasm_min_exports, {
  InferenceSession: () => Un,
  TRACE: () => Ft,
  TRACE_EVENT_BEGIN: () => K,
  TRACE_EVENT_END: () => Q,
  TRACE_FUNC_BEGIN: () => Z,
  TRACE_FUNC_END: () => X,
  Tensor: () => G,
  default: () => Ro,
  env: () => O,
  registerBackend: () => pe
});
var Ve, Bn, Ln, Pn, Je, E, qe, _n, wt, Se, q, pe, Dn, ht, Ye, bt, yt, gt, Et, _, Ze, O, St, Tt, It, At, Xe, Ot, Bt, Lt, Pt, _t, Dt, Y, me, Ut, xt, vt, Ct, Mt, Rt, x, Te, G, Ke, Ft, Nt, Z, X, K, Q, Qe, Ie, kt, Un, Wt, Gt, $t, zt, Ht, et, J, Ae, qt, Vt, Jt, xn, Yt, Kt, vn, Cn, R, Ce, nt, Mn, Rn, Qt, Fn, Zt, en, Xt, tn, Oe, rt, ot, Me, nn, Nn, kn, Wn, Be, I, ee, F, he, S, Re, rn, on, Gn, $n, zn, se, Hn, sn, an, ie, Fe, ae, un, fn, Ne, ke, cn, st, be, it, jn, Le, Pe, ue, Vn, dn, we, _e, De, ln, Ue, xe, ve, tt, ne, k, ye, Ge, $e, We, at, ut, fe, ce, qn, pn, mn, wn, hn, bn, yn, gn, ft, En, Yn, ze, Sn, In, Tn, He, Zn, An, jt, Ro;
var init_ort_wasm_min = __esm({
  "node_modules/onnxruntime-web/dist/ort.wasm.min.mjs"() {
    Ve = Object.defineProperty;
    Bn = Object.getOwnPropertyDescriptor;
    Ln = Object.getOwnPropertyNames;
    Pn = Object.prototype.hasOwnProperty;
    Je = ((e) => typeof __require < "u" ? __require : typeof Proxy < "u" ? new Proxy(e, { get: (t, n) => (typeof __require < "u" ? __require : t)[n] }) : e)(function(e) {
      if (typeof __require < "u") return __require.apply(this, arguments);
      throw Error('Dynamic require of "' + e + '" is not supported');
    });
    E = (e, t) => () => (e && (t = e(e = 0)), t);
    qe = (e, t) => {
      for (var n in t) Ve(e, n, { get: t[n], enumerable: true });
    };
    _n = (e, t, n, o) => {
      if (t && typeof t == "object" || typeof t == "function") for (let r of Ln(t)) !Pn.call(e, r) && r !== n && Ve(e, r, { get: () => t[r], enumerable: !(o = Bn(t, r)) || o.enumerable });
      return e;
    };
    wt = (e) => _n(Ve({}, "__esModule", { value: true }), e);
    Ye = E(() => {
      "use strict";
      Se =   new Map(), q = [], pe = (e, t, n) => {
        if (t && typeof t.init == "function" && typeof t.createInferenceSessionHandler == "function") {
          let o = Se.get(e);
          if (o === void 0) Se.set(e, { backend: t, priority: n });
          else {
            if (o.priority > n) return;
            if (o.priority === n && o.backend !== t) throw new Error(`cannot register backend "${e}" using priority ${n}`);
          }
          if (n >= 0) {
            let r = q.indexOf(e);
            r !== -1 && q.splice(r, 1);
            for (let i = 0; i < q.length; i++) if (Se.get(q[i]).priority <= n) {
              q.splice(i, 0, e);
              return;
            }
            q.push(e);
          }
          return;
        }
        throw new TypeError("not a valid backend");
      }, Dn = async (e) => {
        let t = Se.get(e);
        if (!t) return "backend not found.";
        if (t.initialized) return t.backend;
        if (t.aborted) return t.error;
        {
          let n = !!t.initPromise;
          try {
            return n || (t.initPromise = t.backend.init(e)), await t.initPromise, t.initialized = true, t.backend;
          } catch (o) {
            return n || (t.error = `${o}`, t.aborted = true), t.error;
          } finally {
            delete t.initPromise;
          }
        }
      }, ht = async (e) => {
        let t = e.executionProviders || [], n = t.map((u) => typeof u == "string" ? u : u.name), o = n.length === 0 ? q : n, r, i = [], s =   new Set();
        for (let u of o) {
          let f = await Dn(u);
          typeof f == "string" ? i.push({ name: u, err: f }) : (r || (r = f), r === f && s.add(u));
        }
        if (!r) throw new Error(`no available backend found. ERR: ${i.map((u) => `[${u.name}] ${u.err}`).join(", ")}`);
        for (let { name: u, err: f } of i) n.includes(u) && console.warn(`removing requested execution provider "${u}" from session options because it is not available: ${f}`);
        let a = t.filter((u) => s.has(typeof u == "string" ? u : u.name));
        return [r, new Proxy(e, { get: (u, f) => f === "executionProviders" ? a : Reflect.get(u, f) })];
      };
    });
    bt = E(() => {
      "use strict";
      Ye();
    });
    gt = E(() => {
      "use strict";
      yt = "1.26.0";
    });
    Ze = E(() => {
      "use strict";
      gt();
      Et = "warning", _ = { wasm: {}, webgl: {}, webgpu: {}, versions: { common: yt }, set logLevel(e) {
        if (e !== void 0) {
          if (typeof e != "string" || ["verbose", "info", "warning", "error", "fatal"].indexOf(e) === -1) throw new Error(`Unsupported logging level: ${e}`);
          Et = e;
        }
      }, get logLevel() {
        return Et;
      } };
      Object.defineProperty(_, "logLevel", { enumerable: true });
    });
    St = E(() => {
      "use strict";
      Ze();
      O = _;
    });
    At = E(() => {
      "use strict";
      Tt = (e, t) => {
        let n = typeof document < "u" ? document.createElement("canvas") : new OffscreenCanvas(1, 1);
        n.width = e.dims[3], n.height = e.dims[2];
        let o = n.getContext("2d");
        if (o != null) {
          let r, i;
          t?.tensorLayout !== void 0 && t.tensorLayout === "NHWC" ? (r = e.dims[2], i = e.dims[3]) : (r = e.dims[3], i = e.dims[2]);
          let s = t?.format !== void 0 ? t.format : "RGB", a = t?.norm, u, f;
          a === void 0 || a.mean === void 0 ? u = [255, 255, 255, 255] : typeof a.mean == "number" ? u = [a.mean, a.mean, a.mean, a.mean] : (u = [a.mean[0], a.mean[1], a.mean[2], 0], a.mean[3] !== void 0 && (u[3] = a.mean[3])), a === void 0 || a.bias === void 0 ? f = [0, 0, 0, 0] : typeof a.bias == "number" ? f = [a.bias, a.bias, a.bias, a.bias] : (f = [a.bias[0], a.bias[1], a.bias[2], 0], a.bias[3] !== void 0 && (f[3] = a.bias[3]));
          let l = i * r, c = 0, d = l, p = l * 2, h = -1;
          s === "RGBA" ? (c = 0, d = l, p = l * 2, h = l * 3) : s === "RGB" ? (c = 0, d = l, p = l * 2) : s === "RBG" && (c = 0, p = l, d = l * 2);
          for (let y = 0; y < i; y++) for (let A = 0; A < r; A++) {
            let m = (e.data[c++] - f[0]) * u[0], w = (e.data[d++] - f[1]) * u[1], B = (e.data[p++] - f[2]) * u[2], g = h === -1 ? 255 : (e.data[h++] - f[3]) * u[3];
            o.fillStyle = "rgba(" + m + "," + w + "," + B + "," + g + ")", o.fillRect(A, y, 1, 1);
          }
          if ("toDataURL" in n) return n.toDataURL();
          throw new Error("toDataURL is not supported");
        } else throw new Error("Can not access image data");
      }, It = (e, t) => {
        let n = typeof document < "u" ? document.createElement("canvas").getContext("2d") : new OffscreenCanvas(1, 1).getContext("2d"), o;
        if (n != null) {
          let r, i, s;
          t?.tensorLayout !== void 0 && t.tensorLayout === "NHWC" ? (r = e.dims[2], i = e.dims[1], s = e.dims[3]) : (r = e.dims[3], i = e.dims[2], s = e.dims[1]);
          let a = t !== void 0 && t.format !== void 0 ? t.format : "RGB", u = t?.norm, f, l;
          u === void 0 || u.mean === void 0 ? f = [255, 255, 255, 255] : typeof u.mean == "number" ? f = [u.mean, u.mean, u.mean, u.mean] : (f = [u.mean[0], u.mean[1], u.mean[2], 255], u.mean[3] !== void 0 && (f[3] = u.mean[3])), u === void 0 || u.bias === void 0 ? l = [0, 0, 0, 0] : typeof u.bias == "number" ? l = [u.bias, u.bias, u.bias, u.bias] : (l = [u.bias[0], u.bias[1], u.bias[2], 0], u.bias[3] !== void 0 && (l[3] = u.bias[3]));
          let c = i * r;
          if (t !== void 0 && (t.format !== void 0 && s === 4 && t.format !== "RGBA" || s === 3 && t.format !== "RGB" && t.format !== "BGR")) throw new Error("Tensor format doesn't match input tensor dims");
          let d = 4, p = 0, h = 1, y = 2, A = 3, m = 0, w = c, B = c * 2, g = -1;
          a === "RGBA" ? (m = 0, w = c, B = c * 2, g = c * 3) : a === "RGB" ? (m = 0, w = c, B = c * 2) : a === "RBG" && (m = 0, B = c, w = c * 2), o = n.createImageData(r, i);
          for (let T = 0; T < i * r; p += d, h += d, y += d, A += d, T++) o.data[p] = (e.data[m++] - l[0]) * f[0], o.data[h] = (e.data[w++] - l[1]) * f[1], o.data[y] = (e.data[B++] - l[2]) * f[2], o.data[A] = g === -1 ? 255 : (e.data[g++] - l[3]) * f[3];
        } else throw new Error("Can not access image data");
        return o;
      };
    });
    Dt = E(() => {
      "use strict";
      Te();
      Xe = (e, t) => {
        if (e === void 0) throw new Error("Image buffer must be defined");
        if (t.height === void 0 || t.width === void 0) throw new Error("Image height and width must be defined");
        if (t.tensorLayout === "NHWC") throw new Error("NHWC Tensor layout is not supported yet");
        let { height: n, width: o } = t, r = t.norm ?? { mean: 255, bias: 0 }, i, s;
        typeof r.mean == "number" ? i = [r.mean, r.mean, r.mean, r.mean] : i = [r.mean[0], r.mean[1], r.mean[2], r.mean[3] ?? 255], typeof r.bias == "number" ? s = [r.bias, r.bias, r.bias, r.bias] : s = [r.bias[0], r.bias[1], r.bias[2], r.bias[3] ?? 0];
        let a = t.format !== void 0 ? t.format : "RGBA", u = t.tensorFormat !== void 0 && t.tensorFormat !== void 0 ? t.tensorFormat : "RGB", f = n * o, l = u === "RGBA" ? new Float32Array(f * 4) : new Float32Array(f * 3), c = 4, d = 0, p = 1, h = 2, y = 3, A = 0, m = f, w = f * 2, B = -1;
        a === "RGB" && (c = 3, d = 0, p = 1, h = 2, y = -1), u === "RGBA" ? B = f * 3 : u === "RBG" ? (A = 0, w = f, m = f * 2) : u === "BGR" && (w = 0, m = f, A = f * 2);
        for (let T = 0; T < f; T++, d += c, h += c, p += c, y += c) l[A++] = (e[d] + s[0]) / i[0], l[m++] = (e[p] + s[1]) / i[1], l[w++] = (e[h] + s[2]) / i[2], B !== -1 && y !== -1 && (l[B++] = (e[y] + s[3]) / i[3]);
        return u === "RGBA" ? new x("float32", l, [1, 4, n, o]) : new x("float32", l, [1, 3, n, o]);
      }, Ot = async (e, t) => {
        let n = typeof HTMLImageElement < "u" && e instanceof HTMLImageElement, o = typeof ImageData < "u" && e instanceof ImageData, r = typeof ImageBitmap < "u" && e instanceof ImageBitmap, i = typeof e == "string", s, a = t ?? {}, u = () => {
          if (typeof document < "u") return document.createElement("canvas");
          if (typeof OffscreenCanvas < "u") return new OffscreenCanvas(1, 1);
          throw new Error("Canvas is not supported");
        }, f = (l) => typeof HTMLCanvasElement < "u" && l instanceof HTMLCanvasElement || l instanceof OffscreenCanvas ? l.getContext("2d") : null;
        if (n) {
          let l = u();
          l.width = e.width, l.height = e.height;
          let c = f(l);
          if (c != null) {
            let d = e.height, p = e.width;
            if (t !== void 0 && t.resizedHeight !== void 0 && t.resizedWidth !== void 0 && (d = t.resizedHeight, p = t.resizedWidth), t !== void 0) {
              if (a = t, t.tensorFormat !== void 0) throw new Error("Image input config format must be RGBA for HTMLImageElement");
              a.tensorFormat = "RGBA", a.height = d, a.width = p;
            } else a.tensorFormat = "RGBA", a.height = d, a.width = p;
            c.drawImage(e, 0, 0), s = c.getImageData(0, 0, p, d).data;
          } else throw new Error("Can not access image data");
        } else if (o) {
          let l, c;
          if (t !== void 0 && t.resizedWidth !== void 0 && t.resizedHeight !== void 0 ? (l = t.resizedHeight, c = t.resizedWidth) : (l = e.height, c = e.width), t !== void 0 && (a = t), a.format = "RGBA", a.height = l, a.width = c, t !== void 0) {
            let d = u();
            d.width = c, d.height = l;
            let p = f(d);
            if (p != null) p.putImageData(e, 0, 0), s = p.getImageData(0, 0, c, l).data;
            else throw new Error("Can not access image data");
          } else s = e.data;
        } else if (r) {
          if (t === void 0) throw new Error("Please provide image config with format for Imagebitmap");
          let l = u();
          l.width = e.width, l.height = e.height;
          let c = f(l);
          if (c != null) {
            let d = e.height, p = e.width;
            return c.drawImage(e, 0, 0, p, d), s = c.getImageData(0, 0, p, d).data, a.height = d, a.width = p, Xe(s, a);
          } else throw new Error("Can not access image data");
        } else {
          if (i) return new Promise((l, c) => {
            let d = u(), p = f(d);
            if (!e || !p) return c();
            let h = new Image();
            h.crossOrigin = "Anonymous", h.src = e, h.onload = () => {
              d.width = h.width, d.height = h.height, p.drawImage(h, 0, 0, d.width, d.height);
              let y = p.getImageData(0, 0, d.width, d.height);
              a.height = d.height, a.width = d.width, l(Xe(y.data, a));
            };
          });
          throw new Error("Input data provided is not supported - aborted tensor creation");
        }
        if (s !== void 0) return Xe(s, a);
        throw new Error("Input data provided is not supported - aborted tensor creation");
      }, Bt = (e, t) => {
        let { width: n, height: o, download: r, dispose: i } = t, s = [1, o, n, 4];
        return new x({ location: "texture", type: "float32", texture: e, dims: s, download: r, dispose: i });
      }, Lt = (e, t) => {
        let { dataType: n, dims: o, download: r, dispose: i } = t;
        return new x({ location: "gpu-buffer", type: n ?? "float32", gpuBuffer: e, dims: o, download: r, dispose: i });
      }, Pt = (e, t) => {
        let { dataType: n, dims: o, download: r, dispose: i } = t;
        return new x({ location: "ml-tensor", type: n ?? "float32", mlTensor: e, dims: o, download: r, dispose: i });
      }, _t = (e, t, n) => new x({ location: "cpu-pinned", type: e, data: t, dims: n ?? [t.length] });
    });
    vt = E(() => {
      "use strict";
      Y =   new Map([["float32", Float32Array], ["uint8", Uint8Array], ["int8", Int8Array], ["uint16", Uint16Array], ["int16", Int16Array], ["int32", Int32Array], ["bool", Uint8Array], ["float64", Float64Array], ["uint32", Uint32Array], ["int4", Uint8Array], ["uint4", Uint8Array]]), me =   new Map([[Float32Array, "float32"], [Uint8Array, "uint8"], [Int8Array, "int8"], [Uint16Array, "uint16"], [Int16Array, "int16"], [Int32Array, "int32"], [Float64Array, "float64"], [Uint32Array, "uint32"]]), Ut = false, xt = () => {
        if (!Ut) {
          Ut = true;
          let e = typeof BigInt64Array < "u" && BigInt64Array.from, t = typeof BigUint64Array < "u" && BigUint64Array.from, n = globalThis.Float16Array, o = typeof n < "u" && n.from;
          e && (Y.set("int64", BigInt64Array), me.set(BigInt64Array, "int64")), t && (Y.set("uint64", BigUint64Array), me.set(BigUint64Array, "uint64")), o ? (Y.set("float16", n), me.set(n, "float16")) : Y.set("float16", Uint16Array);
        }
      };
    });
    Rt = E(() => {
      "use strict";
      Te();
      Ct = (e) => {
        let t = 1;
        for (let n = 0; n < e.length; n++) {
          let o = e[n];
          if (typeof o != "number" || !Number.isSafeInteger(o)) throw new TypeError(`dims[${n}] must be an integer, got: ${o}`);
          if (o < 0) throw new RangeError(`dims[${n}] must be a non-negative integer, got: ${o}`);
          t *= o;
        }
        return t;
      }, Mt = (e, t) => {
        switch (e.location) {
          case "cpu":
            return new x(e.type, e.data, t);
          case "cpu-pinned":
            return new x({ location: "cpu-pinned", data: e.data, type: e.type, dims: t });
          case "texture":
            return new x({ location: "texture", texture: e.texture, type: e.type, dims: t });
          case "gpu-buffer":
            return new x({ location: "gpu-buffer", gpuBuffer: e.gpuBuffer, type: e.type, dims: t });
          case "ml-tensor":
            return new x({ location: "ml-tensor", mlTensor: e.mlTensor, type: e.type, dims: t });
          default:
            throw new Error(`tensorReshape: tensor location ${e.location} is not supported`);
        }
      };
    });
    Te = E(() => {
      "use strict";
      At();
      Dt();
      vt();
      Rt();
      x = class {
        constructor(t, n, o) {
          xt();
          let r, i;
          if (typeof t == "object" && "location" in t) switch (this.dataLocation = t.location, r = t.type, i = t.dims, t.location) {
            case "cpu-pinned": {
              let a = Y.get(r);
              if (!a) throw new TypeError(`unsupported type "${r}" to create tensor from pinned buffer`);
              if (!(t.data instanceof a)) throw new TypeError(`buffer should be of type ${a.name}`);
              this.cpuData = t.data;
              break;
            }
            case "texture": {
              if (r !== "float32") throw new TypeError(`unsupported type "${r}" to create tensor from texture`);
              this.gpuTextureData = t.texture, this.downloader = t.download, this.disposer = t.dispose;
              break;
            }
            case "gpu-buffer": {
              if (r !== "float32" && r !== "float16" && r !== "int32" && r !== "int64" && r !== "uint32" && r !== "uint8" && r !== "bool" && r !== "uint4" && r !== "int4") throw new TypeError(`unsupported type "${r}" to create tensor from gpu buffer`);
              this.gpuBufferData = t.gpuBuffer, this.downloader = t.download, this.disposer = t.dispose;
              break;
            }
            case "ml-tensor": {
              if (r !== "float32" && r !== "float16" && r !== "int32" && r !== "int64" && r !== "uint32" && r !== "uint64" && r !== "int8" && r !== "uint8" && r !== "bool" && r !== "uint4" && r !== "int4") throw new TypeError(`unsupported type "${r}" to create tensor from MLTensor`);
              this.mlTensorData = t.mlTensor, this.downloader = t.download, this.disposer = t.dispose;
              break;
            }
            default:
              throw new Error(`Tensor constructor: unsupported location '${this.dataLocation}'`);
          }
          else {
            let a, u;
            if (typeof t == "string") if (r = t, u = o, t === "string") {
              if (!Array.isArray(n)) throw new TypeError("A string tensor's data must be a string array.");
              a = n;
            } else {
              let f = Y.get(t);
              if (f === void 0) throw new TypeError(`Unsupported tensor type: ${t}.`);
              if (Array.isArray(n)) {
                if (t === "float16" && f === Uint16Array || t === "uint4" || t === "int4") throw new TypeError(`Creating a ${t} tensor from number array is not supported. Please use ${f.name} as data.`);
                t === "uint64" || t === "int64" ? a = f.from(n, BigInt) : a = f.from(n);
              } else if (n instanceof f) a = n;
              else if (n instanceof Uint8ClampedArray) if (t === "uint8") a = Uint8Array.from(n);
              else throw new TypeError("A Uint8ClampedArray tensor's data must be type of uint8");
              else if (t === "float16" && n instanceof Uint16Array && f !== Uint16Array) a = new globalThis.Float16Array(n.buffer, n.byteOffset, n.length);
              else throw new TypeError(`A ${r} tensor's data must be type of ${f}`);
            }
            else if (u = n, Array.isArray(t)) {
              if (t.length === 0) throw new TypeError("Tensor type cannot be inferred from an empty array.");
              let f = typeof t[0];
              if (f === "string") r = "string", a = t;
              else if (f === "boolean") r = "bool", a = Uint8Array.from(t);
              else throw new TypeError(`Invalid element type of data array: ${f}.`);
            } else if (t instanceof Uint8ClampedArray) r = "uint8", a = Uint8Array.from(t);
            else {
              let f = me.get(t.constructor);
              if (f === void 0) throw new TypeError(`Unsupported type for tensor data: ${t.constructor}.`);
              r = f, a = t;
            }
            if (u === void 0) u = [a.length];
            else if (!Array.isArray(u)) throw new TypeError("A tensor's dims must be a number array");
            i = u, this.cpuData = a, this.dataLocation = "cpu";
          }
          let s = Ct(i);
          if (this.cpuData && s !== this.cpuData.length && !((r === "uint4" || r === "int4") && Math.ceil(s / 2) === this.cpuData.length)) throw new Error(`Tensor's size(${s}) does not match data length(${this.cpuData.length}).`);
          this.type = r, this.dims = i, this.size = s;
        }
        static async fromImage(t, n) {
          return Ot(t, n);
        }
        static fromTexture(t, n) {
          return Bt(t, n);
        }
        static fromGpuBuffer(t, n) {
          return Lt(t, n);
        }
        static fromMLTensor(t, n) {
          return Pt(t, n);
        }
        static fromPinnedBuffer(t, n, o) {
          return _t(t, n, o);
        }
        toDataURL(t) {
          return Tt(this, t);
        }
        toImageData(t) {
          return It(this, t);
        }
        get data() {
          if (this.ensureValid(), !this.cpuData) throw new Error("The data is not on CPU. Use `getData()` to download GPU data to CPU, or use `texture` or `gpuBuffer` property to access the GPU data directly.");
          return this.cpuData;
        }
        get location() {
          return this.dataLocation;
        }
        get texture() {
          if (this.ensureValid(), !this.gpuTextureData) throw new Error("The data is not stored as a WebGL texture.");
          return this.gpuTextureData;
        }
        get gpuBuffer() {
          if (this.ensureValid(), !this.gpuBufferData) throw new Error("The data is not stored as a WebGPU buffer.");
          return this.gpuBufferData;
        }
        get mlTensor() {
          if (this.ensureValid(), !this.mlTensorData) throw new Error("The data is not stored as a WebNN MLTensor.");
          return this.mlTensorData;
        }
        async getData(t) {
          switch (this.ensureValid(), this.dataLocation) {
            case "cpu":
            case "cpu-pinned":
              return this.data;
            case "texture":
            case "gpu-buffer":
            case "ml-tensor": {
              if (!this.downloader) throw new Error("The current tensor is not created with a specified data downloader.");
              if (this.isDownloading) throw new Error("The current tensor is being downloaded.");
              try {
                this.isDownloading = true;
                let n = await this.downloader();
                return this.downloader = void 0, this.dataLocation = "cpu", this.cpuData = n, t && this.disposer && (this.disposer(), this.disposer = void 0), n;
              } finally {
                this.isDownloading = false;
              }
            }
            default:
              throw new Error(`cannot get data from location: ${this.dataLocation}`);
          }
        }
        dispose() {
          if (this.isDownloading) throw new Error("The current tensor is being downloaded.");
          this.disposer && (this.disposer(), this.disposer = void 0), this.cpuData = void 0, this.gpuTextureData = void 0, this.gpuBufferData = void 0, this.mlTensorData = void 0, this.downloader = void 0, this.isDownloading = void 0, this.dataLocation = "none";
        }
        ensureValid() {
          if (this.dataLocation === "none") throw new Error("The tensor is disposed.");
        }
        reshape(t) {
          if (this.ensureValid(), this.downloader || this.disposer) throw new Error("Cannot reshape a tensor that owns GPU resource.");
          return Mt(this, t);
        }
      };
    });
    Ke = E(() => {
      "use strict";
      Te();
      G = x;
    });
    Qe = E(() => {
      "use strict";
      Ze();
      Ft = (e, t) => {
        (typeof _.trace > "u" ? !_.wasm.trace : !_.trace) || console.timeStamp(`${e}::ORT::${t}`);
      }, Nt = (e, t) => {
        let n = new Error().stack?.split(/\r\n|\r|\n/g) || [], o = false;
        for (let r = 0; r < n.length; r++) {
          if (o && !n[r].includes("TRACE_FUNC")) {
            let i = `FUNC_${e}::${n[r].trim().split(" ")[1]}`;
            t && (i += `::${t}`), Ft("CPU", i);
            return;
          }
          n[r].includes("TRACE_FUNC") && (o = true);
        }
      }, Z = (e) => {
        (typeof _.trace > "u" ? !_.wasm.trace : !_.trace) || Nt("BEGIN", e);
      }, X = (e) => {
        (typeof _.trace > "u" ? !_.wasm.trace : !_.trace) || Nt("END", e);
      }, K = (e) => {
        (typeof _.trace > "u" ? !_.wasm.trace : !_.trace) || console.time(`ORT::${e}`);
      }, Q = (e) => {
        (typeof _.trace > "u" ? !_.wasm.trace : !_.trace) || console.timeEnd(`ORT::${e}`);
      };
    });
    kt = E(() => {
      "use strict";
      Ye();
      Ke();
      Qe();
      Ie = class e {
        constructor(t) {
          this.handler = t;
        }
        async run(t, n, o) {
          Z(), K("InferenceSession.run");
          let r = {}, i = {};
          if (typeof t != "object" || t === null || t instanceof G || Array.isArray(t)) throw new TypeError("'feeds' must be an object that use input names as keys and OnnxValue as corresponding values.");
          let s = true;
          if (typeof n == "object") {
            if (n === null) throw new TypeError("Unexpected argument[1]: cannot be null.");
            if (n instanceof G) throw new TypeError("'fetches' cannot be a Tensor");
            if (Array.isArray(n)) {
              if (n.length === 0) throw new TypeError("'fetches' cannot be an empty array.");
              s = false;
              for (let f of n) {
                if (typeof f != "string") throw new TypeError("'fetches' must be a string array or an object.");
                if (this.outputNames.indexOf(f) === -1) throw new RangeError(`'fetches' contains invalid output name: ${f}.`);
                r[f] = null;
              }
              if (typeof o == "object" && o !== null) i = o;
              else if (typeof o < "u") throw new TypeError("'options' must be an object.");
            } else {
              let f = false, l = Object.getOwnPropertyNames(n);
              for (let c of this.outputNames) if (l.indexOf(c) !== -1) {
                let d = n[c];
                (d === null || d instanceof G) && (f = true, s = false, r[c] = d);
              }
              if (f) {
                if (typeof o == "object" && o !== null) i = o;
                else if (typeof o < "u") throw new TypeError("'options' must be an object.");
              } else i = n;
            }
          } else if (typeof n < "u") throw new TypeError("Unexpected argument[1]: must be 'fetches' or 'options'.");
          for (let f of this.inputNames) if (typeof t[f] > "u") throw new Error(`input '${f}' is missing in 'feeds'.`);
          if (s) for (let f of this.outputNames) r[f] = null;
          let a = await this.handler.run(t, r, i), u = {};
          for (let f in a) if (Object.hasOwnProperty.call(a, f)) {
            let l = a[f];
            l instanceof G ? u[f] = l : u[f] = new G(l.type, l.data, l.dims);
          }
          return Q("InferenceSession.run"), X(), u;
        }
        async release() {
          return this.handler.dispose();
        }
        static async create(t, n, o, r) {
          Z(), K("InferenceSession.create");
          let i, s = {};
          if (typeof t == "string") {
            if (i = t, typeof n == "object" && n !== null) s = n;
            else if (typeof n < "u") throw new TypeError("'options' must be an object.");
          } else if (t instanceof Uint8Array) {
            if (i = t, typeof n == "object" && n !== null) s = n;
            else if (typeof n < "u") throw new TypeError("'options' must be an object.");
          } else if (t instanceof ArrayBuffer || typeof SharedArrayBuffer < "u" && t instanceof SharedArrayBuffer) {
            let l = t, c = 0, d = t.byteLength;
            if (typeof n == "object" && n !== null) s = n;
            else if (typeof n == "number") {
              if (c = n, !Number.isSafeInteger(c)) throw new RangeError("'byteOffset' must be an integer.");
              if (c < 0 || c >= l.byteLength) throw new RangeError(`'byteOffset' is out of range [0, ${l.byteLength}).`);
              if (d = t.byteLength - c, typeof o == "number") {
                if (d = o, !Number.isSafeInteger(d)) throw new RangeError("'byteLength' must be an integer.");
                if (d <= 0 || c + d > l.byteLength) throw new RangeError(`'byteLength' is out of range (0, ${l.byteLength - c}].`);
                if (typeof r == "object" && r !== null) s = r;
                else if (typeof r < "u") throw new TypeError("'options' must be an object.");
              } else if (typeof o < "u") throw new TypeError("'byteLength' must be a number.");
            } else if (typeof n < "u") throw new TypeError("'options' must be an object.");
            i = new Uint8Array(l, c, d);
          } else throw new TypeError("Unexpected argument[0]: must be 'path' or 'buffer'.");
          let [a, u] = await ht(s), f = await a.createInferenceSessionHandler(i, u);
          return Q("InferenceSession.create"), X(), new e(f);
        }
        startProfiling() {
          this.handler.startProfiling();
        }
        endProfiling() {
          this.handler.endProfiling();
        }
        get inputNames() {
          return this.handler.inputNames;
        }
        get outputNames() {
          return this.handler.outputNames;
        }
        get inputMetadata() {
          return this.handler.inputMetadata;
        }
        get outputMetadata() {
          return this.handler.outputMetadata;
        }
      };
    });
    Wt = E(() => {
      "use strict";
      kt();
      Un = Ie;
    });
    Gt = E(() => {
      "use strict";
    });
    $t = E(() => {
      "use strict";
    });
    zt = E(() => {
      "use strict";
    });
    Ht = E(() => {
      "use strict";
    });
    et = {};
    qe(et, { InferenceSession: () => Un, TRACE: () => Ft, TRACE_EVENT_BEGIN: () => K, TRACE_EVENT_END: () => Q, TRACE_FUNC_BEGIN: () => Z, TRACE_FUNC_END: () => X, Tensor: () => G, env: () => O, registerBackend: () => pe });
    J = E(() => {
      "use strict";
      bt();
      St();
      Wt();
      Ke();
      Gt();
      $t();
      Qe();
      zt();
      Ht();
    });
    Ae = E(() => {
      "use strict";
    });
    qt = {};
    qe(qt, { default: () => xn });
    Yt = E(() => {
      "use strict";
      tt();
      ee();
      Oe();
      Vt = "ort-wasm-proxy-worker", Jt = globalThis.self?.name === Vt;
      Jt && (self.onmessage = (e) => {
        let { type: t, in: n } = e.data;
        try {
          switch (t) {
            case "init-wasm":
              Be(n.wasm).then(() => {
                Le(n).then(() => {
                  postMessage({ type: t });
                }, (o) => {
                  postMessage({ type: t, err: o });
                });
              }, (o) => {
                postMessage({ type: t, err: o });
              });
              break;
            case "init-ep": {
              let { epName: o, env: r } = n;
              Pe(r, o).then(() => {
                postMessage({ type: t });
              }, (i) => {
                postMessage({ type: t, err: i });
              });
              break;
            }
            case "copy-from": {
              let { buffer: o } = n, r = we(o);
              postMessage({ type: t, out: r });
              break;
            }
            case "create": {
              let { model: o, options: r } = n;
              _e(o, r).then((i) => {
                postMessage({ type: t, out: i });
              }, (i) => {
                postMessage({ type: t, err: i });
              });
              break;
            }
            case "release":
              De(n), postMessage({ type: t });
              break;
            case "run": {
              let { sessionId: o, inputIndices: r, inputs: i, outputIndices: s, options: a } = n;
              Ue(o, r, i, s, new Array(s.length).fill(null), a).then((u) => {
                u.some((f) => f[3] !== "cpu") ? postMessage({ type: t, err: "Proxy does not support non-cpu tensor location." }) : postMessage({ type: t, out: u }, ve([...i, ...u]));
              }, (u) => {
                postMessage({ type: t, err: u });
              });
              break;
            }
            case "end-profiling":
              xe(n), postMessage({ type: t });
              break;
            default:
          }
        } catch (o) {
          postMessage({ type: t, err: o });
        }
      });
      xn = Jt ? null : (e) => new Worker(e ?? R, { type: "module", name: Vt });
    });
    Oe = E(() => {
      "use strict";
      Ae();
      Kt = typeof location > "u" ? void 0 : location.origin, vn = import.meta.url > "file:" && import.meta.url < "file;", Cn = () => {
        if (true) {
          if (vn) {
            let e = URL;
            return new URL(new e("ort.wasm.min.mjs", import.meta.url).href, Kt).href;
          }
          return import.meta.url;
        }
      }, R = Cn(), Ce = () => {
        if (R && !R.startsWith("blob:")) return R.substring(0, R.lastIndexOf("/") + 1);
      }, nt = (e, t) => {
        try {
          let n = t ?? R;
          return (n ? new URL(e, n) : new URL(e)).origin === Kt;
        } catch {
          return false;
        }
      }, Mn = (e, t) => {
        let n = t ?? R;
        try {
          return (n ? new URL(e, n) : new URL(e)).href;
        } catch {
          return;
        }
      }, Rn = (e, t) => `${t ?? "./"}${e}`, Qt = async (e) => {
        let n = await (await fetch(e, { credentials: "same-origin" })).blob();
        return URL.createObjectURL(n);
      }, Fn = async (e) => (await import(
        e
      )).default, Zt = (Yt(), wt(qt)).default, en = async () => {
        if (!R) throw new Error("Failed to load proxy worker: cannot determine the script source URL.");
        if (nt(R)) return [void 0, Zt()];
        let e = await Qt(R);
        return [e, Zt(e)];
      }, Xt = void 0, tn = async (e, t, n, o) => {
        let r = Xt && !(e || t);
        if (r) if (R) r = nt(R) || o && !n;
        else if (o && !n) r = true;
        else throw new Error("cannot determine the script source URL.");
        if (r) return [void 0, Xt];
        {
          let i = "ort-wasm-simd-threaded.mjs", s = e ?? Mn(i, t), a = n && s && !nt(s, t), u = a ? await Qt(s) : s ?? Rn(i, t);
          return [a ? u : void 0, await Fn(u)];
        }
      };
    });
    ee = E(() => {
      "use strict";
      Oe();
      ot = false, Me = false, nn = false, Nn = () => {
        if (typeof SharedArrayBuffer > "u") return false;
        try {
          return typeof MessageChannel < "u" && new MessageChannel().port1.postMessage(new SharedArrayBuffer(1)), WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 5, 4, 1, 3, 1, 1, 10, 11, 1, 9, 0, 65, 0, 254, 16, 2, 0, 26, 11]));
        } catch {
          return false;
        }
      }, kn = () => {
        try {
          return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 4, 1, 96, 0, 0, 3, 2, 1, 0, 10, 30, 1, 28, 0, 65, 0, 253, 15, 253, 12, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 253, 186, 1, 26, 11]));
        } catch {
          return false;
        }
      }, Wn = () => {
        try {
          return WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 19, 1, 17, 0, 65, 1, 253, 15, 65, 2, 253, 15, 65, 3, 253, 15, 253, 147, 2, 11]));
        } catch {
          return false;
        }
      }, Be = async (e) => {
        if (ot) return Promise.resolve();
        if (Me) throw new Error("multiple calls to 'initializeWebAssembly()' detected.");
        if (nn) throw new Error("previous call to 'initializeWebAssembly()' failed.");
        Me = true;
        let t = e.initTimeout, n = e.numThreads;
        if (e.simd !== false) {
          if (e.simd === "relaxed") {
            if (!Wn()) throw new Error("Relaxed WebAssembly SIMD is not supported in the current environment.");
          } else if (!kn()) throw new Error("WebAssembly SIMD is not supported in the current environment.");
        }
        let o = Nn();
        n > 1 && !o && (typeof self < "u" && !self.crossOriginIsolated && console.warn("env.wasm.numThreads is set to " + n + ", but this will not work unless you enable crossOriginIsolated mode. See https://web.dev/cross-origin-isolation-guide/ for more info."), console.warn("WebAssembly multi-threading is not supported in the current environment. Falling back to single-threading."), e.numThreads = n = 1);
        let r = e.wasmPaths, i = typeof r == "string" ? r : void 0, s = r?.mjs, a = s?.href ?? s, u = r?.wasm, f = u?.href ?? u, l = e.wasmBinary, [c, d] = await tn(a, i, n > 1, !!l || !!f), p = false, h = [];
        if (t > 0 && h.push(new Promise((y) => {
          setTimeout(() => {
            p = true, y();
          }, t);
        })), h.push(new Promise((y, A) => {
          let m = { numThreads: n };
          if (l) m.wasmBinary = l, m.locateFile = (w) => w;
          else if (f || i) m.locateFile = (w) => f ?? i + w;
          else if (a && a.indexOf("blob:") !== 0) m.locateFile = (w) => new URL(w, a).href;
          else if (c) {
            let w = Ce();
            w && (m.locateFile = (B) => w + B);
          }
          d(m).then((w) => {
            Me = false, ot = true, rt = w, y(), c && URL.revokeObjectURL(c);
          }, (w) => {
            Me = false, nn = true, A(w);
          });
        })), await Promise.race(h), p) throw new Error(`WebAssembly backend initializing failed due to timeout: ${t}ms`);
      }, I = () => {
        if (ot && rt) return rt;
        throw new Error("WebAssembly is not initialized yet.");
      };
    });
    Re = E(() => {
      "use strict";
      ee();
      F = (e, t) => {
        let n = I(), o = n.lengthBytesUTF8(e) + 1, r = n._malloc(o);
        return n.stringToUTF8(e, r, o), t.push(r), r;
      }, he = (e, t, n, o) => {
        if (typeof e == "object" && e !== null) {
          if (n.has(e)) throw new Error("Circular reference in options");
          n.add(e);
        }
        Object.entries(e).forEach(([r, i]) => {
          let s = t ? t + r : r;
          if (typeof i == "object") he(i, s + ".", n, o);
          else if (typeof i == "string" || typeof i == "number") o(s, i.toString());
          else if (typeof i == "boolean") o(s, i ? "1" : "0");
          else throw new Error(`Can't handle extra config type: ${typeof i}`);
        });
      }, S = (e) => {
        let t = I(), n = t.stackSave();
        try {
          let o = t.PTR_SIZE, r = t.stackAlloc(2 * o);
          t._OrtGetLastError(r, r + o);
          let i = Number(t.getValue(r, o === 4 ? "i32" : "i64")), s = t.getValue(r + o, "*"), a = s ? t.UTF8ToString(s) : "";
          throw new Error(`${e} ERROR_CODE: ${i}, ERROR_MESSAGE: ${a}`);
        } finally {
          t.stackRestore(n);
        }
      };
    });
    on = E(() => {
      "use strict";
      ee();
      Re();
      rn = (e) => {
        let t = I(), n = 0, o = [], r = e || {};
        try {
          if (e?.logSeverityLevel === void 0) r.logSeverityLevel = 2;
          else if (typeof e.logSeverityLevel != "number" || !Number.isInteger(e.logSeverityLevel) || e.logSeverityLevel < 0 || e.logSeverityLevel > 4) throw new Error(`log severity level is not valid: ${e.logSeverityLevel}`);
          if (e?.logVerbosityLevel === void 0) r.logVerbosityLevel = 0;
          else if (typeof e.logVerbosityLevel != "number" || !Number.isInteger(e.logVerbosityLevel)) throw new Error(`log verbosity level is not valid: ${e.logVerbosityLevel}`);
          e?.terminate === void 0 && (r.terminate = false);
          let i = 0;
          return e?.tag !== void 0 && (i = F(e.tag, o)), n = t._OrtCreateRunOptions(r.logSeverityLevel, r.logVerbosityLevel, !!r.terminate, i), n === 0 && S("Can't create run options."), e?.extra !== void 0 && he(e.extra, "",   new WeakSet(), (s, a) => {
            let u = F(s, o), f = F(a, o);
            t._OrtAddRunConfigEntry(n, u, f) !== 0 && S(`Can't set a run config entry: ${s} - ${a}.`);
          }), [n, o];
        } catch (i) {
          throw n !== 0 && t._OrtReleaseRunOptions(n), o.forEach((s) => t._free(s)), i;
        }
      };
    });
    an = E(() => {
      "use strict";
      ee();
      Re();
      Gn = (e) => {
        switch (e) {
          case "disabled":
            return 0;
          case "basic":
            return 1;
          case "extended":
            return 2;
          case "layout":
            return 3;
          case "all":
            return 99;
          default:
            throw new Error(`unsupported graph optimization level: ${e}`);
        }
      }, $n = (e) => {
        switch (e) {
          case "sequential":
            return 0;
          case "parallel":
            return 1;
          default:
            throw new Error(`unsupported execution mode: ${e}`);
        }
      }, zn = (e) => {
        e.extra || (e.extra = {}), e.extra.session || (e.extra.session = {});
        let t = e.extra.session;
        t.use_ort_model_bytes_directly || (t.use_ort_model_bytes_directly = "1"), e.executionProviders && e.executionProviders.some((n) => (typeof n == "string" ? n : n.name) === "webgpu") && (e.enableMemPattern = false);
      }, se = (e, t, n, o) => {
        let r = F(t, o), i = F(n, o);
        I()._OrtAddSessionConfigEntry(e, r, i) !== 0 && S(`Can't set a session config entry: ${t} - ${n}.`);
      }, Hn = async (e, t, n) => {
        let o = t.executionProviders;
        for (let r of o) {
          let i = typeof r == "string" ? r : r.name, s = [];
          switch (i) {
            case "webnn":
              if (i = "WEBNN", se(e, "session.disable_quant_qdq", "1", n), se(e, "session.disable_qdq_constant_folding", "1", n), typeof r != "string") {
                let d = r?.deviceType;
                d && se(e, "deviceType", d, n);
              }
              break;
            case "webgpu":
              if (i = "JS", typeof r != "string") {
                let c = r;
                if (c?.preferredLayout) {
                  if (c.preferredLayout !== "NCHW" && c.preferredLayout !== "NHWC") throw new Error(`preferredLayout must be either 'NCHW' or 'NHWC': ${c.preferredLayout}`);
                  se(e, "preferredLayout", c.preferredLayout, n);
                }
              }
              break;
            case "wasm":
            case "cpu":
              continue;
            default:
              throw new Error(`not supported execution provider: ${i}`);
          }
          let a = F(i, n), u = s.length, f = 0, l = 0;
          if (u > 0) {
            f = I()._malloc(u * I().PTR_SIZE), n.push(f), l = I()._malloc(u * I().PTR_SIZE), n.push(l);
            for (let c = 0; c < u; c++) I().setValue(f + c * I().PTR_SIZE, s[c][0], "*"), I().setValue(l + c * I().PTR_SIZE, s[c][1], "*");
          }
          await I()._OrtAppendExecutionProvider(e, a, f, l, u) !== 0 && S(`Can't append execution provider: ${i}.`);
        }
      }, sn = async (e) => {
        let t = I(), n = 0, o = [], r = e || {};
        zn(r);
        try {
          let i = Gn(r.graphOptimizationLevel ?? "all"), s = $n(r.executionMode ?? "sequential"), a = typeof r.logId == "string" ? F(r.logId, o) : 0, u = r.logSeverityLevel ?? 2;
          if (!Number.isInteger(u) || u < 0 || u > 4) throw new Error(`log severity level is not valid: ${u}`);
          let f = r.logVerbosityLevel ?? 0;
          if (!Number.isInteger(f) || f < 0 || f > 4) throw new Error(`log verbosity level is not valid: ${f}`);
          let l = typeof r.optimizedModelFilePath == "string" ? F(r.optimizedModelFilePath, o) : 0;
          if (n = t._OrtCreateSessionOptions(i, !!r.enableCpuMemArena, !!r.enableMemPattern, s, !!r.enableProfiling, 0, a, u, f, l), n === 0 && S("Can't create session options."), r.executionProviders && await Hn(n, r, o), r.enableGraphCapture !== void 0) {
            if (typeof r.enableGraphCapture != "boolean") throw new Error(`enableGraphCapture must be a boolean value: ${r.enableGraphCapture}`);
            se(n, "enableGraphCapture", r.enableGraphCapture.toString(), o);
          }
          if (r.freeDimensionOverrides) for (let [c, d] of Object.entries(r.freeDimensionOverrides)) {
            if (typeof c != "string") throw new Error(`free dimension override name must be a string: ${c}`);
            if (typeof d != "number" || !Number.isInteger(d) || d < 0) throw new Error(`free dimension override value must be a non-negative integer: ${d}`);
            let p = F(c, o);
            t._OrtAddFreeDimensionOverride(n, p, d) !== 0 && S(`Can't set a free dimension override: ${c} - ${d}.`);
          }
          return r.extra !== void 0 && he(r.extra, "",   new WeakSet(), (c, d) => {
            se(n, c, d, o);
          }), [n, o];
        } catch (i) {
          throw n !== 0 && t._OrtReleaseSessionOptions(n) !== 0 && S("Can't release session options."), o.forEach((s) => t._free(s)), i;
        }
      };
    });
    st = E(() => {
      "use strict";
      ie = (e) => {
        switch (e) {
          case "int8":
            return 3;
          case "uint8":
            return 2;
          case "bool":
            return 9;
          case "int16":
            return 5;
          case "uint16":
            return 4;
          case "int32":
            return 6;
          case "uint32":
            return 12;
          case "float16":
            return 10;
          case "float32":
            return 1;
          case "float64":
            return 11;
          case "string":
            return 8;
          case "int64":
            return 7;
          case "uint64":
            return 13;
          case "int4":
            return 22;
          case "uint4":
            return 21;
          default:
            throw new Error(`unsupported data type: ${e}`);
        }
      }, Fe = (e) => {
        switch (e) {
          case 3:
            return "int8";
          case 2:
            return "uint8";
          case 9:
            return "bool";
          case 5:
            return "int16";
          case 4:
            return "uint16";
          case 6:
            return "int32";
          case 12:
            return "uint32";
          case 10:
            return "float16";
          case 1:
            return "float32";
          case 11:
            return "float64";
          case 8:
            return "string";
          case 7:
            return "int64";
          case 13:
            return "uint64";
          case 22:
            return "int4";
          case 21:
            return "uint4";
          default:
            throw new Error(`unsupported data type: ${e}`);
        }
      }, ae = (e, t) => {
        let n = [-1, 4, 1, 1, 2, 2, 4, 8, -1, 1, 2, 8, 4, 8, -1, -1, -1, -1, -1, -1, -1, 0.5, 0.5][e], o = typeof t == "number" ? t : t.reduce((r, i) => r * i, 1);
        return n > 0 ? Math.ceil(o * n) : void 0;
      }, un = (e) => {
        switch (e) {
          case "float16":
            return typeof Float16Array < "u" && Float16Array.from ? Float16Array : Uint16Array;
          case "float32":
            return Float32Array;
          case "uint8":
            return Uint8Array;
          case "int8":
            return Int8Array;
          case "uint16":
            return Uint16Array;
          case "int16":
            return Int16Array;
          case "int32":
            return Int32Array;
          case "bool":
            return Uint8Array;
          case "float64":
            return Float64Array;
          case "uint32":
            return Uint32Array;
          case "int64":
            return BigInt64Array;
          case "uint64":
            return BigUint64Array;
          default:
            throw new Error(`unsupported type: ${e}`);
        }
      }, fn = (e) => {
        switch (e) {
          case "verbose":
            return 0;
          case "info":
            return 1;
          case "warning":
            return 2;
          case "error":
            return 3;
          case "fatal":
            return 4;
          default:
            throw new Error(`unsupported logging level: ${e}`);
        }
      }, Ne = (e) => e === "float32" || e === "float16" || e === "int32" || e === "int64" || e === "uint32" || e === "uint8" || e === "bool" || e === "uint4" || e === "int4", ke = (e) => e === "float32" || e === "float16" || e === "int32" || e === "int64" || e === "uint32" || e === "uint64" || e === "int8" || e === "uint8" || e === "bool" || e === "uint4" || e === "int4", cn = (e) => {
        switch (e) {
          case "none":
            return 0;
          case "cpu":
            return 1;
          case "cpu-pinned":
            return 2;
          case "texture":
            return 3;
          case "gpu-buffer":
            return 4;
          case "ml-tensor":
            return 5;
          default:
            throw new Error(`unsupported data location: ${e}`);
        }
      };
    });
    it = E(() => {
      "use strict";
      Ae();
      be = async (e) => {
        if (typeof e == "string") if (false) try {
          let { readFile: t } = Je("node:fs/promises");
          return new Uint8Array(await t(e));
        } catch (t) {
          if (t.code === "ERR_FS_FILE_TOO_LARGE") {
            let { createReadStream: n } = Je("node:fs"), o = n(e), r = [];
            for await (let i of o) r.push(i);
            return new Uint8Array(Buffer.concat(r));
          }
          throw t;
        }
        else {
          let t = await fetch(e);
          if (!t.ok) throw new Error(`failed to load external data file: ${e}`);
          let n = t.headers.get("Content-Length"), o = n ? parseInt(n, 10) : 0;
          if (o < 1073741824) return new Uint8Array(await t.arrayBuffer());
          {
            if (!t.body) throw new Error(`failed to load external data file: ${e}, no response body.`);
            let r = t.body.getReader(), i;
            try {
              i = new ArrayBuffer(o);
            } catch (a) {
              if (a instanceof RangeError) {
                let u = Math.ceil(o / 65536);
                i = new WebAssembly.Memory({ initial: u, maximum: u }).buffer;
              } else throw a;
            }
            let s = 0;
            for (; ; ) {
              let { done: a, value: u } = await r.read();
              if (a) break;
              let f = u.byteLength;
              new Uint8Array(i, s, f).set(u), s += f;
            }
            return new Uint8Array(i, 0, o);
          }
        }
        else return e instanceof Blob ? new Uint8Array(await e.arrayBuffer()) : e instanceof Uint8Array ? e : new Uint8Array(e);
      };
    });
    tt = E(() => {
      "use strict";
      J();
      on();
      an();
      st();
      ee();
      Re();
      it();
      jn = (e, t) => {
        I()._OrtInit(e, t) !== 0 && S("Can't initialize onnxruntime.");
      }, Le = async (e) => {
        jn(e.wasm.numThreads, fn(e.logLevel));
      }, Pe = async (e, t) => {
        I().asyncInit?.();
        let n = e.webgpu.adapter;
        if (t === "webgpu") {
          if (typeof navigator > "u" || !navigator.gpu) throw new Error("WebGPU is not supported in current environment");
          if (n) {
            if (typeof n.limits != "object" || typeof n.features != "object" || typeof n.requestDevice != "function") throw new Error("Invalid GPU adapter set in `env.webgpu.adapter`. It must be a GPUAdapter object.");
          } else {
            let o = e.webgpu.powerPreference;
            if (o !== void 0 && o !== "low-power" && o !== "high-performance") throw new Error(`Invalid powerPreference setting: "${o}"`);
            let r = e.webgpu.forceFallbackAdapter;
            if (r !== void 0 && typeof r != "boolean") throw new Error(`Invalid forceFallbackAdapter setting: "${r}"`);
            if (n = await navigator.gpu.requestAdapter({ powerPreference: o, forceFallbackAdapter: r }), !n) throw new Error('Failed to get GPU adapter. You may need to enable flag "--enable-unsafe-webgpu" if you are using Chrome.');
          }
        }
        if (t === "webnn" && (typeof navigator > "u" || !navigator.ml)) throw new Error("WebNN is not supported in current environment");
      }, ue =   new Map(), Vn = (e) => {
        let t = I(), n = t.stackSave();
        try {
          let o = t.PTR_SIZE, r = t.stackAlloc(2 * o);
          t._OrtGetInputOutputCount(e, r, r + o) !== 0 && S("Can't get session input/output count.");
          let s = o === 4 ? "i32" : "i64";
          return [Number(t.getValue(r, s)), Number(t.getValue(r + o, s))];
        } finally {
          t.stackRestore(n);
        }
      }, dn = (e, t) => {
        let n = I(), o = n.stackSave(), r = 0;
        try {
          let i = n.PTR_SIZE, s = n.stackAlloc(2 * i);
          n._OrtGetInputOutputMetadata(e, t, s, s + i) !== 0 && S("Can't get session input/output metadata.");
          let u = Number(n.getValue(s, "*"));
          r = Number(n.getValue(s + i, "*"));
          let f = n.HEAP32[r / 4];
          if (f === 0) return [u, 0];
          let l = n.HEAPU32[r / 4 + 1], c = [];
          for (let d = 0; d < l; d++) {
            let p = Number(n.getValue(r + 8 + d * i, "*"));
            c.push(p !== 0 ? n.UTF8ToString(p) : Number(n.getValue(r + 8 + (d + l) * i, "*")));
          }
          return [u, f, c];
        } finally {
          n.stackRestore(o), r !== 0 && n._OrtFree(r);
        }
      }, we = (e) => {
        let t = I(), n = t._malloc(e.byteLength);
        if (n === 0) throw new Error(`Can't create a session. failed to allocate a buffer of size ${e.byteLength}.`);
        return t.HEAPU8.set(e, n), [n, e.byteLength];
      }, _e = async (e, t) => {
        let n, o, r = I();
        Array.isArray(e) ? [n, o] = e : e.buffer === r.HEAPU8.buffer ? [n, o] = [e.byteOffset, e.byteLength] : [n, o] = we(e);
        let i = 0, s = 0, a = 0, u = [], f = [], l = [];
        try {
          if ([s, u] = await sn(t), t?.externalData && r.mountExternalData) {
            let g = [];
            for (let T of t.externalData) {
              let U = typeof T == "string" ? T : T.path;
              g.push(be(typeof T == "string" ? T : T.data).then((M) => {
                r.mountExternalData(U, M);
              }));
            }
            await Promise.all(g);
          }
          for (let g of t?.executionProviders ?? []) if ((typeof g == "string" ? g : g.name) === "webnn") {
            if (r.shouldTransferToMLTensor = false, typeof g != "string") {
              let U = g, M = U?.context, v = U?.gpuDevice, de = U?.deviceType, re = U?.powerPreference;
              M ? r.currentContext = M : v ? r.currentContext = await r.webnnCreateMLContext(v) : r.currentContext = await r.webnnCreateMLContext({ deviceType: de, powerPreference: re });
            } else r.currentContext = await r.webnnCreateMLContext();
            break;
          }
          i = await r._OrtCreateSession(n, o, s), r.webgpuOnCreateSession?.(i), i === 0 && S("Can't create a session."), r.jsepOnCreateSession?.(), r.currentContext && (r.webnnRegisterMLContext(i, r.currentContext), r.currentContext = void 0, r.shouldTransferToMLTensor = true);
          let [c, d] = Vn(i), p = !!t?.enableGraphCapture, h = [], y = [], A = [], m = [], w = [];
          for (let g = 0; g < c; g++) {
            let [T, U, M] = dn(i, g);
            T === 0 && S("Can't get an input name."), f.push(T);
            let v = r.UTF8ToString(T);
            h.push(v), A.push(U === 0 ? { name: v, isTensor: false } : { name: v, isTensor: true, type: Fe(U), shape: M });
          }
          for (let g = 0; g < d; g++) {
            let [T, U, M] = dn(i, g + c);
            T === 0 && S("Can't get an output name."), l.push(T);
            let v = r.UTF8ToString(T);
            y.push(v), m.push(U === 0 ? { name: v, isTensor: false } : { name: v, isTensor: true, type: Fe(U), shape: M });
          }
          return ue.set(i, [i, f, l, null, p, false]), [i, h, y, A, m];
        } catch (c) {
          throw f.forEach((d) => r._OrtFree(d)), l.forEach((d) => r._OrtFree(d)), a !== 0 && r._OrtReleaseBinding(a) !== 0 && S("Can't release IO binding."), i !== 0 && r._OrtReleaseSession(i) !== 0 && S("Can't release session."), c;
        } finally {
          r._free(n), s !== 0 && r._OrtReleaseSessionOptions(s) !== 0 && S("Can't release session options."), u.forEach((c) => r._free(c)), r.unmountExternalData?.();
        }
      }, De = (e) => {
        let t = I(), n = ue.get(e);
        if (!n) throw new Error(`cannot release session. invalid session id: ${e}`);
        let [o, r, i, s, a] = n;
        s && (a && t._OrtClearBoundOutputs(s.handle) !== 0 && S("Can't clear bound outputs."), t._OrtReleaseBinding(s.handle) !== 0 && S("Can't release IO binding.")), t.jsepOnReleaseSession?.(e), t.webnnOnReleaseSession?.(e), t.webgpuOnReleaseSession?.(e), r.forEach((u) => t._OrtFree(u)), i.forEach((u) => t._OrtFree(u)), t._OrtReleaseSession(o) !== 0 && S("Can't release session."), ue.delete(e);
      }, ln = async (e, t, n, o, r, i, s = false) => {
        if (!e) {
          t.push(0);
          return;
        }
        let a = I(), u = a.PTR_SIZE, f = e[0], l = e[1], c = e[3], d = c, p, h;
        if (f === "string" && (c === "gpu-buffer" || c === "ml-tensor")) throw new Error("String tensor is not supported on GPU.");
        if (s && c !== "gpu-buffer") throw new Error(`External buffer must be provided for input/output index ${i} when enableGraphCapture is true.`);
        if (c === "gpu-buffer") {
          let m = e[2].gpuBuffer;
          h = ae(ie(f), l);
          {
            let w = a.jsepRegisterBuffer;
            if (!w) throw new Error('Tensor location "gpu-buffer" is not supported without using WebGPU.');
            p = w(o, i, m, h);
          }
        } else if (c === "ml-tensor") {
          let m = e[2].mlTensor;
          h = ae(ie(f), l);
          let w = a.webnnRegisterMLTensor;
          if (!w) throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');
          p = w(o, m, ie(f), l);
        } else {
          let m = e[2];
          if (Array.isArray(m)) {
            h = u * m.length, p = a._malloc(h), n.push(p);
            for (let w = 0; w < m.length; w++) {
              if (typeof m[w] != "string") throw new TypeError(`tensor data at index ${w} is not a string`);
              a.setValue(p + w * u, F(m[w], n), "*");
            }
          } else {
            let w = a.webnnIsGraphInput, B = a.webnnIsGraphOutput;
            if (f !== "string" && w && B) {
              let g = a.UTF8ToString(r);
              if (w(o, g) || B(o, g)) {
                let T = ie(f);
                h = ae(T, l), d = "ml-tensor";
                let U = a.webnnCreateTemporaryTensor, M = a.webnnUploadTensor;
                if (!U || !M) throw new Error('Tensor location "ml-tensor" is not supported without using WebNN.');
                let v = await U(o, T, l);
                M(v, new Uint8Array(m.buffer, m.byteOffset, m.byteLength)), p = v;
              } else h = m.byteLength, p = a._malloc(h), n.push(p), a.HEAPU8.set(new Uint8Array(m.buffer, m.byteOffset, h), p);
            } else h = m.byteLength, p = a._malloc(h), n.push(p), a.HEAPU8.set(new Uint8Array(m.buffer, m.byteOffset, h), p);
          }
        }
        let y = a.stackSave(), A = a.stackAlloc(4 * l.length);
        try {
          l.forEach((w, B) => a.setValue(A + B * u, w, u === 4 ? "i32" : "i64"));
          let m = a._OrtCreateTensor(ie(f), p, h, A, l.length, cn(d));
          m === 0 && S(`Can't create tensor for input/output. session=${o}, index=${i}.`), t.push(m);
        } finally {
          a.stackRestore(y);
        }
      }, Ue = async (e, t, n, o, r, i) => {
        let s = I(), a = s.PTR_SIZE, u = ue.get(e);
        if (!u) throw new Error(`cannot run inference. invalid session id: ${e}`);
        let f = u[0], l = u[1], c = u[2], d = u[3], p = u[4], h = u[5], y = t.length, A = o.length, m = 0, w = [], B = [], g = [], T = [], U = [], M = s.stackSave(), v = s.stackAlloc(y * a), de = s.stackAlloc(y * a), re = s.stackAlloc(A * a), ct = s.stackAlloc(A * a);
        try {
          [m, w] = rn(i), K("wasm prepareInputOutputTensor");
          for (let b = 0; b < y; b++) await ln(n[b], B, T, e, l[t[b]], t[b], p);
          for (let b = 0; b < A; b++) await ln(r[b], g, T, e, c[o[b]], y + o[b], p);
          Q("wasm prepareInputOutputTensor");
          for (let b = 0; b < y; b++) s.setValue(v + b * a, B[b], "*"), s.setValue(de + b * a, l[t[b]], "*");
          for (let b = 0; b < A; b++) s.setValue(re + b * a, g[b], "*"), s.setValue(ct + b * a, c[o[b]], "*");
          s.jsepOnRunStart?.(f), s.webnnOnRunStart?.(f);
          let N;
          N = await s._OrtRun(f, de, v, y, ct, A, re, m), N !== 0 && S("failed to call OrtRun().");
          let z = [], dt = [];
          K("wasm ProcessOutputTensor");
          for (let b = 0; b < A; b++) {
            let W = Number(s.getValue(re + b * a, "*"));
            if (W === g[b] || U.includes(g[b])) {
              z.push(r[b]), W !== g[b] && s._OrtReleaseTensor(W) !== 0 && S("Can't release tensor.");
              continue;
            }
            let lt = s.stackSave(), $ = s.stackAlloc(4 * a), oe = false, P, C = 0;
            try {
              s._OrtGetTensorData(W, $, $ + a, $ + 2 * a, $ + 3 * a) !== 0 && S(`Can't access output tensor data on index ${b}.`);
              let je = a === 4 ? "i32" : "i64", ge = Number(s.getValue($, je));
              C = s.getValue($ + a, "*");
              let pt = s.getValue($ + a * 2, "*"), On = Number(s.getValue($ + a * 3, je)), H = [];
              for (let D = 0; D < On; D++) H.push(Number(s.getValue(pt + D * a, je)));
              s._OrtFree(pt) !== 0 && S("Can't free memory for tensor dims.");
              let j = H.reduce((D, L) => D * L, 1);
              P = Fe(ge);
              let le = d?.outputPreferredLocations[o[b]];
              if (P === "string") {
                if (le === "gpu-buffer" || le === "ml-tensor") throw new Error("String tensor is not supported on GPU.");
                let D = [];
                for (let L = 0; L < j; L++) {
                  let V = s.getValue(C + L * a, "*"), Ee = s.getValue(C + (L + 1) * a, "*"), mt = L === j - 1 ? void 0 : Ee - V;
                  D.push(s.UTF8ToString(V, mt));
                }
                z.push([P, H, D, "cpu"]);
              } else if (le === "gpu-buffer" && j > 0) {
                let D = s.jsepGetBuffer;
                if (!D) throw new Error('preferredLocation "gpu-buffer" is not supported without using WebGPU.');
                let L = D(C), V = ae(ge, j);
                if (V === void 0 || !Ne(P)) throw new Error(`Unsupported data type: ${P}`);
                oe = true, z.push([P, H, { gpuBuffer: L, download: s.jsepCreateDownloader(L, V, P), dispose: () => {
                  s._OrtReleaseTensor(W) !== 0 && S("Can't release tensor.");
                } }, "gpu-buffer"]);
              } else if (le === "ml-tensor" && j > 0) {
                let D = s.webnnEnsureTensor, L = s.webnnIsGraphInputOutputTypeSupported;
                if (!D || !L) throw new Error('preferredLocation "ml-tensor" is not supported without using WebNN.');
                if (ae(ge, j) === void 0 || !ke(P)) throw new Error(`Unsupported data type: ${P}`);
                if (!L(e, P, false)) throw new Error(`preferredLocation "ml-tensor" for ${P} output is not supported by current WebNN Context.`);
                let Ee = await D(e, C, ge, H, false);
                oe = true, z.push([P, H, { mlTensor: Ee, download: s.webnnCreateMLTensorDownloader(C, P), dispose: () => {
                  s.webnnReleaseTensorId(C), s._OrtReleaseTensor(W);
                } }, "ml-tensor"]);
              } else if (le === "ml-tensor-cpu-output" && j > 0) {
                let D = s.webnnCreateMLTensorDownloader(C, P)(), L = z.length;
                oe = true, dt.push((async () => {
                  let V = [L, await D];
                  return s.webnnReleaseTensorId(C), s._OrtReleaseTensor(W), V;
                })()), z.push([P, H, [], "cpu"]);
              } else {
                let D = un(P), L = new D(j);
                new Uint8Array(L.buffer, L.byteOffset, L.byteLength).set(s.HEAPU8.subarray(C, C + L.byteLength)), z.push([P, H, L, "cpu"]);
              }
            } finally {
              s.stackRestore(lt), P === "string" && C && s._free(C), oe || s._OrtReleaseTensor(W);
            }
          }
          d && !p && (s._OrtClearBoundOutputs(d.handle) !== 0 && S("Can't clear bound outputs."), ue.set(e, [f, l, c, d, p, false]));
          for (let [b, W] of await Promise.all(dt)) z[b][2] = W;
          return Q("wasm ProcessOutputTensor"), z;
        } finally {
          s.webnnOnRunEnd?.(f), s.stackRestore(M), B.forEach((N) => s._OrtReleaseTensor(N)), g.forEach((N) => s._OrtReleaseTensor(N)), T.forEach((N) => s._free(N)), m !== 0 && s._OrtReleaseRunOptions(m), w.forEach((N) => s._free(N));
        }
      }, xe = (e) => {
        let t = I(), n = ue.get(e);
        if (!n) throw new Error("invalid session id");
        let o = n[0], r = t._OrtEndProfiling(o);
        r === 0 && S("Can't get an profile file name."), t._OrtFree(r);
      }, ve = (e) => {
        let t = [];
        for (let n of e) {
          let o = n[2];
          !Array.isArray(o) && "buffer" in o && t.push(o.buffer);
        }
        return t;
      };
    });
    ft = E(() => {
      "use strict";
      J();
      tt();
      ee();
      Oe();
      ne = () => !!O.wasm.proxy && typeof document < "u", ye = false, Ge = false, $e = false, ut =   new Map(), fe = (e, t) => {
        let n = ut.get(e);
        n ? n.push(t) : ut.set(e, [t]);
      }, ce = () => {
        if (ye || !Ge || $e || !k) throw new Error("worker not ready");
      }, qn = (e) => {
        switch (e.data.type) {
          case "init-wasm":
            ye = false, e.data.err ? ($e = true, at[1](e.data.err)) : (Ge = true, at[0]()), We && (URL.revokeObjectURL(We), We = void 0);
            break;
          case "init-ep":
          case "copy-from":
          case "create":
          case "release":
          case "run":
          case "end-profiling": {
            let t = ut.get(e.data.type);
            e.data.err ? t.shift()[1](e.data.err) : t.shift()[0](e.data.out);
            break;
          }
          default:
        }
      }, pn = async () => {
        if (!Ge) {
          if (ye) throw new Error("multiple calls to 'initWasm()' detected.");
          if ($e) throw new Error("previous call to 'initWasm()' failed.");
          if (ye = true, ne()) return new Promise((e, t) => {
            k?.terminate(), en().then(([n, o]) => {
              try {
                k = o, k.onerror = (i) => t(i), k.onmessage = qn, at = [e, t];
                let r = { type: "init-wasm", in: O };
                if (!r.in.wasm.wasmPaths && n) {
                  let i = Ce();
                  i && (r.in.wasm.wasmPaths = i);
                }
                k.postMessage(r), We = n;
              } catch (r) {
                t(r);
              }
            }, t);
          });
          try {
            await Be(O.wasm), await Le(O), Ge = true;
          } catch (e) {
            throw $e = true, e;
          } finally {
            ye = false;
          }
        }
      }, mn = async (e) => {
        if (ne()) return ce(), new Promise((t, n) => {
          fe("init-ep", [t, n]);
          let o = { type: "init-ep", in: { epName: e, env: O } };
          k.postMessage(o);
        });
        await Pe(O, e);
      }, wn = async (e) => ne() ? (ce(), new Promise((t, n) => {
        fe("copy-from", [t, n]);
        let o = { type: "copy-from", in: { buffer: e } };
        k.postMessage(o, [e.buffer]);
      })) : we(e), hn = async (e, t) => {
        if (ne()) {
          if (t?.preferredOutputLocation) throw new Error('session option "preferredOutputLocation" is not supported for proxy.');
          return ce(), new Promise((n, o) => {
            fe("create", [n, o]);
            let r = { type: "create", in: { model: e, options: { ...t } } }, i = [];
            e instanceof Uint8Array && i.push(e.buffer), k.postMessage(r, i);
          });
        } else return _e(e, t);
      }, bn = async (e) => {
        if (ne()) return ce(), new Promise((t, n) => {
          fe("release", [t, n]);
          let o = { type: "release", in: e };
          k.postMessage(o);
        });
        De(e);
      }, yn = async (e, t, n, o, r, i) => {
        if (ne()) {
          if (n.some((s) => s[3] !== "cpu")) throw new Error("input tensor on GPU is not supported for proxy.");
          if (r.some((s) => s)) throw new Error("pre-allocated output tensor is not supported for proxy.");
          return ce(), new Promise((s, a) => {
            fe("run", [s, a]);
            let u = n, f = { type: "run", in: { sessionId: e, inputIndices: t, inputs: u, outputIndices: o, options: i } };
            k.postMessage(f, ve(u));
          });
        } else return Ue(e, t, n, o, r, i);
      }, gn = async (e) => {
        if (ne()) return ce(), new Promise((t, n) => {
          fe("end-profiling", [t, n]);
          let o = { type: "end-profiling", in: e };
          k.postMessage(o);
        });
        xe(e);
      };
    });
    Sn = E(() => {
      "use strict";
      J();
      ft();
      st();
      Ae();
      it();
      En = (e, t) => {
        switch (e.location) {
          case "cpu":
            return [e.type, e.dims, e.data, "cpu"];
          case "gpu-buffer":
            return [e.type, e.dims, { gpuBuffer: e.gpuBuffer }, "gpu-buffer"];
          case "ml-tensor":
            return [e.type, e.dims, { mlTensor: e.mlTensor }, "ml-tensor"];
          default:
            throw new Error(`invalid data location: ${e.location} for ${t()}`);
        }
      }, Yn = (e) => {
        switch (e[3]) {
          case "cpu":
            return new G(e[0], e[2], e[1]);
          case "gpu-buffer": {
            let t = e[0];
            if (!Ne(t)) throw new Error(`not supported data type: ${t} for deserializing GPU tensor`);
            let { gpuBuffer: n, download: o, dispose: r } = e[2];
            return G.fromGpuBuffer(n, { dataType: t, dims: e[1], download: o, dispose: r });
          }
          case "ml-tensor": {
            let t = e[0];
            if (!ke(t)) throw new Error(`not supported data type: ${t} for deserializing MLTensor tensor`);
            let { mlTensor: n, download: o, dispose: r } = e[2];
            return G.fromMLTensor(n, { dataType: t, dims: e[1], download: o, dispose: r });
          }
          default:
            throw new Error(`invalid data location: ${e[3]}`);
        }
      }, ze = class {
        async fetchModelAndCopyToWasmMemory(t) {
          return wn(await be(t));
        }
        async loadModel(t, n) {
          Z();
          let o;
          typeof t == "string" ? o = await this.fetchModelAndCopyToWasmMemory(t) : o = t, [this.sessionId, this.inputNames, this.outputNames, this.inputMetadata, this.outputMetadata] = await hn(o, n), X();
        }
        async dispose() {
          return bn(this.sessionId);
        }
        async run(t, n, o) {
          Z();
          let r = [], i = [];
          Object.entries(t).forEach((d) => {
            let p = d[0], h = d[1], y = this.inputNames.indexOf(p);
            if (y === -1) throw new Error(`invalid input '${p}'`);
            r.push(h), i.push(y);
          });
          let s = [], a = [];
          Object.entries(n).forEach((d) => {
            let p = d[0], h = d[1], y = this.outputNames.indexOf(p);
            if (y === -1) throw new Error(`invalid output '${p}'`);
            s.push(h), a.push(y);
          });
          let u = r.map((d, p) => En(d, () => `input "${this.inputNames[i[p]]}"`)), f = s.map((d, p) => d ? En(d, () => `output "${this.outputNames[a[p]]}"`) : null), l = await yn(this.sessionId, i, u, a, f, o), c = {};
          for (let d = 0; d < l.length; d++) c[this.outputNames[a[d]]] = s[d] ?? Yn(l[d]);
          return X(), c;
        }
        startProfiling() {
        }
        endProfiling() {
          gn(this.sessionId);
        }
      };
    });
    In = {};
    qe(In, { OnnxruntimeWebAssemblyBackend: () => He, initializeFlags: () => Tn, wasmBackend: () => Zn });
    An = E(() => {
      "use strict";
      J();
      ft();
      Sn();
      Tn = () => {
        (typeof O.wasm.initTimeout != "number" || O.wasm.initTimeout < 0) && (O.wasm.initTimeout = 0);
        let e = O.wasm.simd;
        if (typeof e != "boolean" && e !== void 0 && e !== "fixed" && e !== "relaxed" && (console.warn(`Property "env.wasm.simd" is set to unknown value "${e}". Reset it to \`false\` and ignore SIMD feature checking.`), O.wasm.simd = false), typeof O.wasm.proxy != "boolean" && (O.wasm.proxy = false), typeof O.wasm.trace != "boolean" && (O.wasm.trace = false), typeof O.wasm.numThreads != "number" || !Number.isInteger(O.wasm.numThreads) || O.wasm.numThreads <= 0) if (typeof self < "u" && !self.crossOriginIsolated) O.wasm.numThreads = 1;
        else {
          let t = typeof navigator > "u" ? Je("node:os").cpus().length : navigator.hardwareConcurrency;
          O.wasm.numThreads = Math.min(4, Math.ceil((t || 1) / 2));
        }
      }, He = class {
        async init(t) {
          Tn(), await pn(), await mn(t);
        }
        async createInferenceSessionHandler(t, n) {
          let o = new ze();
          return await o.loadModel(t, n), o;
        }
      }, Zn = new He();
    });
    J();
    J();
    J();
    jt = "1.26.0";
    Ro = et;
    {
      let e = (An(), wt(In)).wasmBackend;
      pe("cpu", e, 10), pe("wasm", e, 10);
    }
    Object.defineProperty(O.versions, "web", { value: jt, enumerable: true });
  }
});

var PEAK_KEEP_RATIO = 0.2;
var MIN_SEQ_LEN = 7;
var ERR_PX = 5;
function max(arr, from, to) {
  let m = -Infinity;
  for (let i = from; i < to; i++) if (arr[i] > m) m = arr[i];
  return m;
}
function gradientRows(img) {
  const { data, width, height } = img;
  const out = new Float32Array(width * height);
  for (let x2 = 0; x2 < width; x2++) {
    out[x2] = data[width + x2] - data[x2];
    const last = (height - 1) * width;
    out[last + x2] = data[last + x2] - data[last - width + x2];
  }
  for (let y = 1; y < height - 1; y++) {
    for (let x2 = 0; x2 < width; x2++) {
      out[y * width + x2] = (data[(y + 1) * width + x2] - data[(y - 1) * width + x2]) / 2;
    }
  }
  return out;
}
function gradientCols(img) {
  const { data, width, height } = img;
  const out = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    out[row] = data[row + 1] - data[row];
    out[row + width - 1] = data[row + width - 1] - data[row + width - 2];
    for (let x2 = 1; x2 < width - 1; x2++) {
      out[row + x2] = (data[row + x2 + 1] - data[row + x2 - 1]) / 2;
    }
  }
  return out;
}
function houghResponse(grad, width, height, axis) {
  const n = axis === "rows" ? height : width;
  const pos = new Float64Array(n);
  const neg = new Float64Array(n);
  for (let y = 0; y < height; y++) {
    for (let x2 = 0; x2 < width; x2++) {
      const g = grad[y * width + x2];
      const i = axis === "rows" ? y : x2;
      if (g > 0) pos[i] += g;
      else neg[i] -= g;
    }
  }
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) out[i] = pos[i] * neg[i];
  return out;
}
function nonmaxSuppress(arr, winsize = 5) {
  const out = Float64Array.from(arr);
  const n = arr.length;
  for (let i = 0; i < n; i++) {
    const left = i === 0 ? 0 : max(arr, Math.max(0, i - winsize), i);
    const right = i >= n - 2 ? 0 : max(arr, i + 1, Math.min(n - 1, i + winsize));
    if (arr[i] < left || arr[i] <= right) out[i] = 0;
  }
  return out;
}
function getAllSequences(seq) {
  if (seq.length < MIN_SEQ_LEN) return [];
  const seqs = [];
  for (let i = 0; i < seq.length - 1; i++) {
    for (let j = i + 1; j < seq.length; j++) {
      let duplicate = false;
      for (const prev of seqs) {
        for (let k2 = 0; k2 < prev.length - 1; k2++) {
          if (seq[i] === prev[k2] && seq[j] === prev[k2 + 1]) duplicate = true;
        }
      }
      if (duplicate) continue;
      const d = seq[j] - seq[i];
      if (d < ERR_PX) continue;
      const s = [seq[i], seq[j]];
      let n = s[s.length - 1] + d;
      for (; ; ) {
        let bestIdx = 0;
        let bestDist = Infinity;
        for (let k2 = 0; k2 < seq.length; k2++) {
          const dist = Math.abs(seq[k2] - n);
          if (dist < bestDist) {
            bestDist = dist;
            bestIdx = k2;
          }
        }
        if (bestDist >= ERR_PX) break;
        n = seq[bestIdx];
        s.push(n);
        n = s[s.length - 1] + d;
      }
      if (s.length >= MIN_SEQ_LEN) seqs.push(s);
    }
  }
  return seqs;
}
function trimSequence(seq, vals) {
  let s = seq.slice();
  let v = vals.slice();
  if (s.length > 9) {
    while (s.length > 7) {
      if (v[0] > v[v.length - 1]) {
        s = s.slice(0, -1);
        v = v.slice(0, -1);
      } else {
        s = s.slice(1);
        v = v.slice(1);
      }
    }
  }
  return { seq: s, vals: v };
}
function median(arr) {
  const s = arr.slice().sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}
function checkerboardScore(img, x0, y0, x1, y1) {
  const w = x1 - x0;
  const h = y1 - y0;
  if (w <= 0 || h <= 0) return 0;
  let score = 0;
  for (let ty = 0; ty < 64; ty++) {
    const sy = y0 + Math.floor(ty * h / 64);
    for (let tx = 0; tx < 64; tx++) {
      const sx = x0 + Math.floor(tx * w / 64);
      let px = 0;
      if (sx >= 0 && sx < img.width && sy >= 0 && sy < img.height) {
        px = img.data[sy * img.width + sx];
      }
      const parity = (Math.floor(tx / 8) + Math.floor(ty / 8)) % 2 === 0 ? 1 : -1;
      score += parity * px / 64;
    }
  }
  return score;
}
var MAX_CANDIDATE_SEQS = 5;
function rankedPeakSequences(hough) {
  const suppressed = nonmaxSuppress(hough);
  const peak = max(suppressed, 0, suppressed.length);
  if (peak <= 0) return [];
  const positions = [];
  const values = [];
  for (let i = 0; i < suppressed.length; i++) {
    const v = suppressed[i] / peak;
    if (v >= PEAK_KEEP_RATIO) {
      positions.push(i);
      values.push(v);
    }
  }
  const seqs = getAllSequences(positions);
  if (seqs.length === 0) return [];
  const valueAt = new Map(positions.map((p, i) => [p, values[i]]));
  const scored = seqs.map((seq) => {
    const vals = seq.map((p) => valueAt.get(p) ?? 0);
    const trimmed = trimSequence(seq, vals);
    return {
      candidate: { trimmed: trimmed.seq, full: seq },
      score: trimmed.vals.reduce((a, b) => a + b, 0) / trimmed.vals.length
    };
  });
  scored.sort((a, b) => b.score - a.score);
  const unique = [];
  for (const { candidate } of scored) {
    if (!unique.some(
      (u) => u.full.length === candidate.full.length && u.full.every((v, i) => v === candidate.full[i])
    )) {
      unique.push(candidate);
    }
    if (unique.length >= MAX_CANDIDATE_SEQS) break;
  }
  return unique;
}
function snapCorners(img, box) {
  const tile = (box.x1 - box.x0) / 8;
  const radius = Math.max(2, Math.round(tile / 3));
  let bestDx = 0;
  let bestDy = 0;
  let bestScore = -Infinity;
  const evalAt = (dx, dy) => {
    const score = checkerboardScore(img, box.x0 + dx, box.y0 + dy, box.x1 + dx, box.y1 + dy);
    if (score > bestScore) {
      bestScore = score;
      bestDx = dx;
      bestDy = dy;
    }
  };
  for (let dy = -radius; dy <= radius; dy += 2) {
    for (let dx = -radius; dx <= radius; dx += 2) {
      evalAt(dx, dy);
    }
  }
  const cx = bestDx;
  const cy = bestDy;
  for (let dy = cy - 2; dy <= cy + 2; dy++) {
    for (let dx = cx - 2; dx <= cx + 2; dx++) {
      evalAt(dx, dy);
    }
  }
  return { x0: box.x0 + bestDx, y0: box.y0 + bestDy, x1: box.x1 + bestDx, y1: box.y1 + bestDy };
}
function reconstructSquareBoard(img, good, axis) {
  const tile = median(good.slice(1).map((v, i) => v - good[i]));
  if (!(tile > 0)) return null;
  const gA = Math.round(good[0]);
  const gB = Math.round(good[good.length - 1]);
  if (gB - gA <= 0) return null;
  const pad = Math.round(tile);
  const extents = [[gA, gB]];
  for (let k2 = 0; k2 + 7 <= good.length; k2++) {
    const e = [Math.round(good[k2]) - pad, Math.round(good[k2 + 6]) + pad];
    if (!extents.some(([a, b]) => Math.abs(a - e[0]) <= 2 && Math.abs(b - e[1]) <= 2)) {
      extents.push(e);
    }
  }
  const limit = axis === "x" ? img.height : img.width;
  let best = null;
  let bestScore = -Infinity;
  for (const [eA, eB] of extents) {
    const span = eB - eA;
    const step = Math.max(2, Math.round(tile / 8));
    for (let start = -span; start <= limit; start += step) {
      const wA = start;
      const wB = start + span;
      const box = axis === "x" ? { x0: eA, y0: wA, x1: eB, y1: wB } : { x0: wA, y0: eA, x1: wB, y1: eB };
      const score = checkerboardScore(img, box.x0, box.y0, box.x1, box.y1);
      if (score > bestScore) {
        bestScore = score;
        best = box;
      }
    }
  }
  return best ? { box: best, score: bestScore } : null;
}
function reconstructFromCandidates(img, candidates, axis) {
  let best = null;
  let bestScore = -Infinity;
  for (const { full } of candidates) {
    const r = reconstructSquareBoard(img, full, axis);
    if (r && r.score > bestScore) {
      bestScore = r.score;
      best = r.box;
    }
  }
  return best;
}
function repairParity(img, box) {
  const score = checkerboardScore(img, box.x0, box.y0, box.x1, box.y1);
  if (score >= 0) return box;
  const tile = Math.round((box.x1 - box.x0) / 8);
  let best = box;
  let bestScore = score;
  const shifts = [
    [tile, 0],
    [-tile, 0],
    [0, tile],
    [0, -tile]
  ];
  for (const [sx, sy] of shifts) {
    const c = { x0: box.x0 + sx, y0: box.y0 + sy, x1: box.x1 + sx, y1: box.y1 + sy };
    const s = checkerboardScore(img, c.x0, c.y0, c.x1, c.y1);
    if (s > bestScore) {
      bestScore = s;
      best = c;
    }
  }
  return best;
}
function boxBlur(img, radius) {
  const { width: w, height: h, data } = img;
  const span = 2 * radius + 1;
  const tmp = new Float32Array(w * h);
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let acc = 0;
    for (let x2 = -radius; x2 <= radius; x2++) acc += data[row + Math.min(w - 1, Math.max(0, x2))];
    for (let x2 = 0; x2 < w; x2++) {
      tmp[row + x2] = acc / span;
      acc += data[row + Math.min(w - 1, x2 + radius + 1)] - data[row + Math.max(0, x2 - radius)];
    }
  }
  for (let x2 = 0; x2 < w; x2++) {
    let acc = 0;
    for (let y = -radius; y <= radius; y++) acc += tmp[Math.min(h - 1, Math.max(0, y)) * w + x2];
    for (let y = 0; y < h; y++) {
      out[y * w + x2] = acc / span;
      acc += tmp[Math.min(h - 1, y + radius + 1) * w + x2] - tmp[Math.max(0, y - radius) * w + x2];
    }
  }
  return { data: out, width: w, height: h };
}
var BACKGROUND_SAMPLES = [
  [0.16, 0.16],
  [0.84, 0.16],
  [0.16, 0.84],
  [0.84, 0.84]
];
function tileBackground(img, x2, y, tw, th, patch) {
  const vals = [];
  for (const [fx, fy] of BACKGROUND_SAMPLES) {
    const cx = Math.round(x2 + fx * tw);
    const cy = Math.round(y + fy * th);
    let sum = 0;
    let n = 0;
    for (let py = Math.max(0, cy - patch); py <= Math.min(img.height - 1, cy + patch); py++) {
      for (let px = Math.max(0, cx - patch); px <= Math.min(img.width - 1, cx + patch); px++) {
        sum += img.data[py * img.width + px];
        n++;
      }
    }
    if (n) vals.push(sum / n);
  }
  return vals.length < 2 ? null : median(vals);
}
function boardness(img, box) {
  const tw = (box.x1 - box.x0) / 8;
  const th = (box.y1 - box.y0) / 8;
  if (tw < 6 || th < 6) return -1;
  const patch = Math.max(1, Math.round(tw / 10));
  const backgrounds = [];
  const colours = [];
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const bg = tileBackground(img, box.x0 + c * tw, box.y0 + r * th, tw, th, patch);
      if (bg === null) continue;
      backgrounds.push(bg);
      colours.push((r + c) % 2 === 0 ? 1 : -1);
    }
  }
  if (backgrounds.length < 48) return -1;
  const meanBg = backgrounds.reduce((a, b) => a + b, 0) / backgrounds.length;
  const meanCol = colours.reduce((a, b) => a + b, 0) / colours.length;
  let cov = 0;
  let varBg = 0;
  let varCol = 0;
  for (let i = 0; i < backgrounds.length; i++) {
    cov += (backgrounds[i] - meanBg) * (colours[i] - meanCol);
    varBg += (backgrounds[i] - meanBg) ** 2;
    varCol += (colours[i] - meanCol) ** 2;
  }
  return varBg > 0 && varCol > 0 ? cov / Math.sqrt(varBg * varCol) : 0;
}
var BLUR_RADII = [1, 2, 3, 4];
var HALF_RES_ABOVE = 1e3;
var HALF_RES_BLUR_RADII = [0, 1, 2];
var MAX_ASPECT_ERROR = 0.08;
var MIN_BOARDNESS = 0.5;
function sameBox(a, b) {
  return Math.abs(a.x0 - b.x0) <= 1 && Math.abs(a.y0 - b.y0) <= 1 && Math.abs(a.x1 - b.x1) <= 1 && Math.abs(a.y1 - b.y1) <= 1;
}
function halve(img) {
  const w = img.width >> 1;
  const h = img.height >> 1;
  const out = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const top = 2 * y * img.width;
    const bottom = top + img.width;
    for (let x2 = 0; x2 < w; x2++) {
      out[y * w + x2] = (img.data[top + 2 * x2] + img.data[top + 2 * x2 + 1] + img.data[bottom + 2 * x2] + img.data[bottom + 2 * x2 + 1]) / 4;
    }
  }
  return { data: out, width: w, height: h };
}
function findBlurredBoardCandidates(img, known = []) {
  const found = [];
  const consider = (box) => {
    const w = box.x1 - box.x0;
    const h = box.y1 - box.y0;
    if (w <= 0 || Math.abs(w - h) / w > MAX_ASPECT_ERROR) return;
    if (known.some((k2) => sameBox(k2, box)) || found.some((f) => sameBox(f, box))) return;
    if (boardness(img, box) < MIN_BOARDNESS) return;
    found.push(box);
  };
  const half = Math.max(img.width, img.height) > HALF_RES_ABOVE;
  const base = half ? halve(img) : img;
  const scale = half ? 2 : 1;
  const up = (b) => ({ x0: b.x0 * scale, y0: b.y0 * scale, x1: b.x1 * scale, y1: b.y1 * scale });
  for (const radius of half ? HALF_RES_BLUR_RADII : BLUR_RADII) {
    const blurred = radius > 0 ? boxBlur(base, radius) : base;
    const box = findChessboardCorners(blurred);
    if (!box) continue;
    consider(up(box));
    consider(up(snapCorners(blurred, box)));
  }
  return found;
}
function findChessboardCorners(img) {
  const gradY = gradientRows(img);
  const gradX = gradientCols(img);
  const houghRows = houghResponse(gradY, img.width, img.height, "rows");
  const houghCols = houghResponse(gradX, img.width, img.height, "cols");
  const candidatesY = rankedPeakSequences(houghRows);
  const candidatesX = rankedPeakSequences(houghCols);
  const linesY = candidatesY[0]?.trimmed ?? null;
  const linesX = candidatesX[0]?.trimmed ?? null;
  if (linesX && !linesY) {
    const r = reconstructFromCandidates(img, candidatesX, "x");
    return r ? repairParity(img, r) : null;
  }
  if (linesY && !linesX) {
    const r = reconstructFromCandidates(img, candidatesY, "y");
    return r ? repairParity(img, r) : null;
  }
  if (!linesX || !linesY) return null;
  const dx = median(linesX.slice(1).map((v, i) => v - linesX[i]));
  const dy = median(linesY.slice(1).map((v, i) => v - linesY[i]));
  const subX = [];
  for (let k2 = 0; k2 + 7 <= linesX.length; k2++) subX.push(linesX.slice(k2, k2 + 7));
  const subY = [];
  for (let k2 = 0; k2 + 7 <= linesY.length; k2++) subY.push(linesY.slice(k2, k2 + 7));
  let best = null;
  let bestScore = -Infinity;
  for (const sx of subX) {
    for (const sy of subY) {
      const x0 = Math.round(sx[0] - dx);
      const x1 = Math.round(sx[6] + dx);
      const y0 = Math.round(sy[0] - dy);
      const y1 = Math.round(sy[6] + dy);
      const score = checkerboardScore(img, x0, y0, x1, y1);
      if (score > bestScore) {
        bestScore = score;
        best = { x0, y0, x1, y1 };
      }
    }
  }
  return best ? repairParity(img, best) : null;
}

var BOARD_PX = 256;
var TILE_PX = 32;
var TILE_INPUT_SIZE = TILE_PX * TILE_PX;
function sampleClamped(img, x2, y) {
  const cx = Math.min(img.width - 1, Math.max(0, x2));
  const cy = Math.min(img.height - 1, Math.max(0, y));
  return img.data[cy * img.width + cx];
}
function extractBoardImage(img, corners) {
  const { x0, y0, x1, y1 } = corners;
  const cw = x1 - x0;
  const ch = y1 - y0;
  const out = new Float32Array(BOARD_PX * BOARD_PX);
  for (let ty = 0; ty < BOARD_PX; ty++) {
    const sy = y0 + (ty + 0.5) * ch / BOARD_PX - 0.5;
    const fy = Math.floor(sy);
    const wy = sy - fy;
    for (let tx = 0; tx < BOARD_PX; tx++) {
      const sx = x0 + (tx + 0.5) * cw / BOARD_PX - 0.5;
      const fx = Math.floor(sx);
      const wx = sx - fx;
      const v = sampleClamped(img, fx, fy) * (1 - wx) * (1 - wy) + sampleClamped(img, fx + 1, fy) * wx * (1 - wy) + sampleClamped(img, fx, fy + 1) * (1 - wx) * wy + sampleClamped(img, fx + 1, fy + 1) * wx * wy;
      out[ty * BOARD_PX + tx] = v / 255;
    }
  }
  return out;
}
function boardToTiles(board) {
  const out = new Float32Array(64 * TILE_INPUT_SIZE);
  for (let rank = 0; rank < 8; rank++) {
    for (let file = 0; file < 8; file++) {
      const tile = rank * 8 + file;
      const srcY0 = (7 - rank) * TILE_PX;
      const srcX0 = file * TILE_PX;
      for (let y = 0; y < TILE_PX; y++) {
        const srcRow = (srcY0 + y) * BOARD_PX + srcX0;
        const dstRow = tile * TILE_INPUT_SIZE + y * TILE_PX;
        for (let x2 = 0; x2 < TILE_PX; x2++) {
          out[dstRow + x2] = board[srcRow + x2];
        }
      }
    }
  }
  return out;
}
function extractTiles(img, corners) {
  return boardToTiles(extractBoardImage(img, corners));
}
function rgbaToGray(rgba, width, height) {
  const data = new Float32Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const off = i * 4;
    data[i] = 0.299 * rgba[off] + 0.587 * rgba[off + 1] + 0.114 * rgba[off + 2];
  }
  return { data, width, height };
}

var LABELS = "1KQRBNPkqrbnp";
function probsToPlacement(probs) {
  const names = [];
  const confidences = [];
  for (let i = 0; i < 64; i++) {
    let best = -1;
    let bestIdx = 0;
    for (let c = 0; c < 13; c++) {
      const p = probs[i * 13 + c];
      if (p > best) {
        best = p;
        bestIdx = c;
      }
    }
    names.push(LABELS[bestIdx]);
    confidences.push(best);
  }
  const ranks = [];
  for (let r = 7; r >= 0; r--) {
    ranks.push(names.slice(r * 8, r * 8 + 8).join(""));
  }
  const placement = ranks.join("/").replace(/1{2,}/g, (m) => String(m.length));
  return {
    placement,
    confidences,
    minConfidence: Math.min(...confidences),
    meanConfidence: confidences.reduce((a, b) => a + b, 0) / confidences.length,
    probs
  };
}
function placementOfTiles(tiles) {
  const ranks = [];
  for (let r = 7; r >= 0; r--) {
    ranks.push(tiles.slice(r * 8, r * 8 + 8).map((c) => LABELS[c]).join(""));
  }
  return ranks.join("/").replace(/1{2,}/g, (m) => String(m.length));
}
function flipPlacement(placement) {
  return placement.split("/").reverse().map((rank) => rank.split("").reverse().join("")).join("/");
}
function meanPawnRanks(placement) {
  const ranks = placement.split("/");
  const white = [];
  const black = [];
  ranks.forEach((row, i) => {
    const rank = 8 - i;
    for (const ch of row) {
      if (ch === "P") white.push(rank);
      else if (ch === "p") black.push(rank);
    }
  });
  const mean = (xs) => xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null;
  return { white: mean(white), black: mean(black) };
}
function resolveOrientation(placement) {
  const naturalness = (p) => {
    const { white, black } = meanPawnRanks(p);
    if (white == null || black == null) return null;
    return black - white;
  };
  const asRead = naturalness(placement);
  const rotated = flipPlacement(placement);
  const asRotated = naturalness(rotated);
  if (asRead != null && asRotated != null && asRotated > asRead) {
    return { placement: rotated, orientation: "black" };
  }
  return { placement, orientation: "white" };
}

var WHITE_QUEEN = LABELS.indexOf("Q");
var BLACK_QUEEN = LABELS.indexOf("q");
var QUEEN_SEEN = 0.1;
var QUEEN_GLIMPSED = 0.03;
var QUEEN_CLEARER = 3;
function queenToTurn(tiles, probs) {
  for (const [mine, other] of [[WHITE_QUEEN, BLACK_QUEEN], [BLACK_QUEEN, WHITE_QUEEN]]) {
    const on2 = [];
    for (let i = 0; i < 64; i++) if (tiles[i] === mine) on2.push(i);
    if (on2.length !== 2 || tiles.includes(other)) continue;
    const seen = (i) => probs[i * 13 + other];
    const [turn, stay] = seen(on2[0]) > seen(on2[1]) ? on2 : [on2[1], on2[0]];
    if (seen(turn) >= QUEEN_SEEN || seen(turn) >= QUEEN_GLIMPSED && seen(turn) >= seen(stay) * QUEEN_CLEARER) {
      return { at: turn, to: other };
    }
  }
  return null;
}
function withQueenTurned(read) {
  const { probs } = read;
  if (!probs || read.queenTurned !== void 0) return read;
  const tiles = [];
  for (let i = 0; i < 64; i++) {
    let top = 0;
    for (let c = 1; c < 13; c++) if (probs[i * 13 + c] > probs[i * 13 + top]) top = c;
    tiles.push(top);
  }
  if (placementOfTiles(tiles) !== read.placement) return read;
  const turned = queenToTurn(tiles, probs);
  if (!turned) return read;
  tiles[turned.at] = turned.to;
  const confidences = [...read.confidences];
  confidences[turned.at] = probs[turned.at * 13 + WHITE_QUEEN] + probs[turned.at * 13 + BLACK_QUEEN];
  return {
    ...read,
    placement: placementOfTiles(tiles),
    confidences,
    minConfidence: Math.min(...confidences),
    meanConfidence: confidences.reduce((a, b) => a + b, 0) / confidences.length,
    queenTurned: turned.at
  };
}

var PATTERN_FIT = 0.88;
function summed(img, most) {
  const k2 = Math.min(1, most / Math.max(img.width, img.height));
  const w = Math.max(8, Math.round(img.width * k2)), h = Math.max(8, Math.round(img.height * k2));
  const small = new Float32Array(w * h), n = new Uint32Array(w * h), sum = new Float64Array((w + 1) * (h + 1));
  for (let y = 0; y < img.height; y++) {
    const row = Math.min(h - 1, Math.floor(y * k2)) * w;
    for (let x2 = 0; x2 < img.width; x2++) {
      const i = row + Math.min(w - 1, Math.floor(x2 * k2));
      small[i] += img.data[y * img.width + x2];
      n[i]++;
    }
  }
  for (let y = 0; y < h; y++) {
    for (let x2 = 0; x2 < w; x2++) {
      const v = n[y * w + x2] ? small[y * w + x2] / n[y * w + x2] : 255;
      sum[(y + 1) * (w + 1) + x2 + 1] = v + sum[y * (w + 1) + x2 + 1] + sum[(y + 1) * (w + 1) + x2] - sum[y * (w + 1) + x2];
    }
  }
  const mean = (x0, y0, x1, y1) => {
    const a = Math.max(0, Math.round(x0)), b = Math.max(0, Math.round(y0));
    const c = Math.min(w, Math.max(a + 1, Math.round(x1))), d = Math.min(h, Math.max(b + 1, Math.round(y1)));
    return (sum[d * (w + 1) + c] - sum[b * (w + 1) + c] - sum[d * (w + 1) + a] + sum[b * (w + 1) + a]) / ((c - a) * (d - b));
  };
  return { w, h, k: k2, mean };
}
function fitAt(mean, v, x0, y0, side) {
  const t = side / 8, e = t * 0.3, in0 = t * 0.06, in1 = t * 0.94;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const cx = x0 + c * t, cy = y0 + r * t;
      v[r * 8 + c] = (mean(cx + in0, cy + in0, cx + e, cy + e) + mean(cx + t - e, cy + in0, cx + in1, cy + e) + mean(cx + in0, cy + t - e, cx + e, cy + in1) + mean(cx + t - e, cy + t - e, cx + in1, cy + in1)) / 4;
    }
  }
  let good = 0, gap = 0;
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const sign = (r + c) % 2 === 0 ? 1 : -1;
      if (c < 7) {
        const d = sign * (v[r * 8 + c] - v[r * 8 + c + 1]);
        if (d > 2.5) good++;
        gap += Math.max(-20, Math.min(20, d));
      }
      if (r < 7) {
        const d = sign * (v[r * 8 + c] - v[(r + 1) * 8 + c]);
        if (d > 2.5) good++;
        gap += Math.max(-20, Math.min(20, d));
      }
    }
  }
  return good / 112 + gap / 112 / 200;
}
function findBoardByPattern(img) {
  const v = new Float32Array(64);
  const coarse = summed(img, 110);
  let best = { fit: -Infinity, x: 0, y: 0, side: 0 };
  const least = Math.max(40, Math.min(coarse.w, coarse.h) * 0.28);
  for (let side = Math.min(coarse.w, coarse.h); side >= least; side *= 0.95) {
    const step = Math.max(1, side / 32);
    for (let y = 0; y + side <= coarse.h; y += step) {
      for (let x2 = 0; x2 + side <= coarse.w; x2 += step) {
        const fit = fitAt(coarse.mean, v, x2, y, side);
        if (fit > best.fit) best = { fit, x: x2, y, side };
      }
    }
  }
  if (best.fit < 0.7) return null;
  const fine = summed(img, 330), f = fine.k / coarse.k;
  const at2 = { x: best.x * f, y: best.y * f, side: best.side * f };
  best = { fit: -Infinity, x: at2.x, y: at2.y, side: at2.side };
  const reach = at2.side / 8 / 3;
  for (let side = at2.side * 0.93; side <= at2.side * 1.07; side *= 1.01) {
    for (let y = at2.y - reach; y <= at2.y + reach; y += 1) {
      for (let x2 = at2.x - reach; x2 <= at2.x + reach; x2 += 1) {
        if (x2 < 0 || y < 0 || x2 + side > fine.w || y + side > fine.h) continue;
        const fit = fitAt(fine.mean, v, x2, y, side);
        if (fit > best.fit) best = { fit, x: x2, y, side };
      }
    }
  }
  if (best.fit === -Infinity) return null;
  const box = { x0: best.x / fine.k, y0: best.y / fine.k, x1: (best.x + best.side) / fine.k, y1: (best.y + best.side) / fine.k };
  return { box: onTheEdges(img, box), fit: best.fit };
}
function onTheEdges(img, box) {
  const { mean, k: k2 } = summed(img, 800);
  const x0 = box.x0 * k2, y0 = box.y0 * k2, side = (box.x1 - box.x0) * k2, reach = side / 8 / 10, strip = Math.max(1, side / 8 / 16);
  const sharp = (x2, y, s) => {
    const t = s / 8;
    let sum = 0;
    for (let i = 0; i <= 8; i++) {
      for (let j = 0; j < 8; j++) {
        for (const [from, to] of [[0.06, 0.3], [0.7, 0.94]]) {
          const a = j * t + from * t, b = j * t + to * t;
          sum += Math.abs(mean(x2 + i * t - strip, y + a, x2 + i * t, y + b) - mean(x2 + i * t, y + a, x2 + i * t + strip, y + b));
          sum += Math.abs(mean(x2 + a, y + i * t - strip, x2 + b, y + i * t) - mean(x2 + a, y + i * t, x2 + b, y + i * t + strip));
        }
      }
    }
    return sum;
  };
  let best = { score: sharp(x0, y0, side), x: x0, y: y0, side };
  for (let s = side * 0.98; s <= side * 1.02; s += side * 5e-3) {
    for (let y = y0 - reach; y <= y0 + reach; y += 1) {
      for (let x2 = x0 - reach; x2 <= x0 + reach; x2 += 1) {
        const score = sharp(x2, y, s);
        if (score > best.score) best = { score, x: x2, y, side: s };
      }
    }
  }
  return { x0: best.x / k2, y0: best.y / k2, x1: (best.x + best.side) / k2, y1: (best.y + best.side) / k2 };
}
var FRAME_MOST = 480;
function findBoardByFrame(img) {
  const k2 = Math.max(1, Math.ceil(Math.max(img.width, img.height) / FRAME_MOST));
  const w = Math.floor(img.width / k2), h = Math.floor(img.height / k2), least = Math.min(w, h) * 0.28;
  const ink = new Uint8Array(w * h);
  for (let y = 0; y < h * k2; y++) {
    for (let x2 = 0; x2 < w * k2; x2++) if (img.data[y * img.width + x2] < 140) ink[Math.floor(y / k2) * w + Math.floor(x2 / k2)] = 1;
  }
  const runs = (len, other, at2) => {
    const out = [];
    for (let i = 0; i < len; i++) {
      let best = 0, bestFrom = 0, from = -1, gap = 0, last = -1;
      for (let j = 0; j <= other; j++) {
        if (j < other && at2(i, j)) {
          if (from < 0) from = j;
          last = j;
          gap = 0;
        } else if (from >= 0 && (++gap > 2 || j === other)) {
          if (last - from > best) {
            best = last - from;
            bestFrom = from;
          }
          from = -1;
        }
      }
      if (best >= least) out.push({ i, from: bestFrom, to: bestFrom + best });
    }
    return out;
  };
  const wide = (x2, y) => ink[y * w + x2] | (x2 > 0 ? ink[y * w + x2 - 1] : 0) | (x2 < w - 1 ? ink[y * w + x2 + 1] : 0);
  const tall = (x2, y) => ink[y * w + x2] | (y > 0 ? ink[(y - 1) * w + x2] : 0) | (y < h - 1 ? ink[(y + 1) * w + x2] : 0);
  const rows = runs(h, w, (y, x2) => tall(x2, y)), cols = runs(w, h, (x2, y) => wide(x2, y));
  const near = Math.max(2, Math.round(4 / k2));
  const byStart =   new Map(), rowAt =   new Map(), colAt =   new Map();
  for (const r of rows) {
    const key = Math.round(r.from / near);
    byStart.set(key, [...byStart.get(key) ?? [], r]);
    rowAt.set(r.i, r);
  }
  for (const c of cols) colAt.set(c.i, c);
  const covers = (run, from, to) => !!run && run.from <= from + near && run.to >= to - near;
  const edge = (x2, outward, top, bottom, reach) => {
    for (let i = x2 - outward * reach; i !== x2 + outward * (reach + 1); i += outward) if (covers(colAt.get(i), top, bottom)) return i;
    return null;
  };
  let found = null, size = 0;
  for (const top of rows) {
    if (covers(rowAt.get(top.i + 1), top.from, top.to)) continue;
    const key = Math.round(top.from / near);
    for (const bottom of [-3, -2, -1, 0, 1, 2, 3].flatMap((d) => byStart.get(key + d) ?? [])) {
      const side = bottom.i - top.i;
      if (side < least || side <= size) continue;
      const beside = Math.max(near, side * 0.018);
      if (Math.abs(top.from - bottom.from) > beside || Math.abs(top.to - bottom.to) > beside || Math.abs(top.to - top.from - side) > side * 0.06) continue;
      if (covers(rowAt.get(bottom.i - 1), bottom.from, bottom.to)) continue;
      const reach = Math.ceil(beside);
      const left = edge(Math.max(top.from, bottom.from), -1, top.i, bottom.i, reach), right = edge(Math.min(top.to, bottom.to), 1, top.i, bottom.i, reach);
      if (left === null || right === null) continue;
      found = { x0: left * k2, y0: top.i * k2, x1: (right + 1) * k2, y1: (bottom.i + 1) * k2 };
      size = side;
    }
  }
  return found;
}

function together(seen) {
  if (seen.length === 1) return seen[0];
  const out = new Float32Array(seen[0].length);
  for (const probs of seen) for (let i = 0; i < out.length; i++) out[i] += probs[i] / seen.length;
  return out;
}
function readTogether(seen) {
  const read = probsToPlacement(together(seen));
  if (seen.length === 1) return read;
  const first = probsToPlacement(seen[0]);
  if (first.minConfidence < CONFIDENCE_FLOOR || first.placement !== read.placement) return read;
  if (seen.slice(1).some((probs) => probsToPlacement(probs).placement !== first.placement)) return read;
  return { ...read, minConfidence: Math.max(read.minConfidence, first.minConfidence) };
}

var CONFIDENCE_FLOOR = 0.7;
var MAX_DETECT_DIM = 1600;
function imageToGray(img) {
  const w = "naturalWidth" in img ? img.naturalWidth : img.width;
  const h = "naturalHeight" in img ? img.naturalHeight : img.height;
  const scale = Math.min(1, MAX_DETECT_DIM / Math.max(w, h));
  const cw = Math.round(w * scale);
  const ch = Math.round(h * scale);
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("Canvas 2d context unavailable");
  ctx.drawImage(img, 0, 0, cw, ch);
  const data = ctx.getImageData(0, 0, cw, ch);
  return rgbaToGray(data.data, cw, ch);
}
var EMPTY_PLACEMENT = "8/8/8/8/8/8/8/8";
function isPlausiblePosition(placement) {
  let white = 0;
  let black = 0;
  for (const ch of placement) {
    if (ch === "K") white++;
    else if (ch === "k") black++;
  }
  return white === 1 && black === 1;
}
var MAX_SCAN_PASSES = 3;
var SETTLED_BOARDNESS = 0.8;
var CONTEST_MARGIN = 0.03;
async function readAll(boxes, classify) {
  const reads = [];
  for (const corners of boxes) reads.push({ result: await classify(corners), corners });
  return reads;
}
function mostConfident(reads) {
  let best = null;
  for (const r of reads) {
    if (!best || r.result.meanConfidence > best.result.meanConfidence) best = r;
  }
  return best;
}
function firstLookBoxes(gray) {
  const corners = findChessboardCorners(gray);
  if (!corners) return [];
  const snapped = snapCorners(gray, corners);
  const same = snapped.x0 === corners.x0 && snapped.y0 === corners.y0 && snapped.x1 === corners.x1 && snapped.y1 === corners.y1;
  return same ? [corners] : [corners, snapped];
}
var SLID_MARGIN = 0.1;
function aSquareAway(gray, box) {
  const like = boardness(gray, box);
  if (like >= SETTLED_BOARDNESS) return [];
  const tw = (box.x1 - box.x0) / 8, th = (box.y1 - box.y0) / 8, out = [];
  for (const dy of [-1, 0, 1]) {
    for (const dx of [-1, 0, 1]) {
      if (!dx && !dy) continue;
      const there = { x0: box.x0 + dx * tw, y0: box.y0 + dy * th, x1: box.x1 + dx * tw, y1: box.y1 + dy * th };
      if (there.x0 < -tw / 2 || there.y0 < -th / 2 || there.x1 > gray.width + tw / 2 || there.y1 > gray.height + th / 2) continue;
      const likeThere = boardness(gray, there);
      if (likeThere >= like + SLID_MARGIN) out.push({ box: there, like: likeThere });
    }
  }
  return out.sort((a, b) => b.like - a.like).slice(0, 2).map((o) => o.box);
}
function toScan(read, reliable) {
  return {
    ...read.result,
    corners: read.corners,
    reliable,
    plausible: isPlausiblePosition(read.result.placement)
  };
}
function lastLookBoxes(gray) {
  const out = [];
  const pattern = findBoardByPattern(gray);
  if (pattern && pattern.fit >= PATTERN_FIT) out.push(pattern.box);
  const frame = findBoardByFrame(gray);
  if (frame) out.push(frame);
  return out;
}
async function scanOnce(gray, classify, lastLook) {
  const boxes = firstLookBoxes(gray);
  const reads = await readAll(boxes, classify);
  const first = mostConfident(reads);
  if (first && first.result.minConfidence >= CONFIDENCE_FLOOR && isPlausiblePosition(first.result.placement) && boardness(gray, first.corners) >= SETTLED_BOARDNESS) {
    return toScan(first, true);
  }
  reads.push(...await readAll(findBlurredBoardCandidates(gray, boxes), classify));
  const misplaced = (r) => !r || !isPlausiblePosition(r.result.placement) && boardness(gray, r.corners) < SETTLED_BOARDNESS;
  if (lastLook && misplaced(mostConfident(reads))) reads.push(...await readAll(lastLook(), classify));
  let best = mostConfident(reads);
  if (!best) return null;
  const nearer = aSquareAway(gray, best.corners);
  if (nearer.length) {
    reads.push(...await readAll(nearer, classify));
    best = mostConfident(reads) ?? best;
  }
  const contested = reads.some(
    (r) => r.result.placement !== best.result.placement && r.result.meanConfidence >= best.result.meanConfidence - CONTEST_MARGIN
  );
  return toScan(best, best.result.minConfidence >= CONFIDENCE_FLOOR && !contested);
}
function maskRegion(gray, box) {
  const data = Float32Array.from(gray.data);
  const x0 = Math.max(0, Math.floor(box.x0));
  const y0 = Math.max(0, Math.floor(box.y0));
  const x1 = Math.min(gray.width, Math.ceil(box.x1));
  const y1 = Math.min(gray.height, Math.ceil(box.y1));
  for (let y = y0; y < y1; y++) {
    data.fill(128, y * gray.width + x0, y * gray.width + x1);
  }
  return { data, width: gray.width, height: gray.height };
}
async function recognizeGray(gray, classify, options = {}) {
  let working = gray;
  let fallback = null;
  let looked = false;
  const lastLook = options.thorough ? () => looked ? [] : (looked = true, lastLookBoxes(gray)) : null;
  for (let pass = 0; pass < MAX_SCAN_PASSES; pass++) {
    const result = await scanOnce(working, classify, lastLook);
    if (!result) break;
    const lessSure = fallback !== null && fallback.placement !== EMPTY_PLACEMENT && !result.reliable && result.meanConfidence < fallback.meanConfidence;
    if (result.plausible && !lessSure) return settled(result);
    const fallbackIsEmpty = !fallback || fallback.placement === EMPTY_PLACEMENT;
    if (fallbackIsEmpty && (!fallback || result.placement !== EMPTY_PLACEMENT)) {
      fallback = result;
    }
    working = maskRegion(working, result.corners);
  }
  return fallback && settled(fallback);
}
function settled(result) {
  const turned = withQueenTurned(result);
  return turned === result ? result : { ...turned, reliable: false };
}
function createRecognizer(options) {
  let ortPromise = null;
  let sessionPromise = null;
  function loadOrt() {
    if (!ortPromise) {
      ortPromise = Promise.resolve().then(() => (init_ort_wasm_min(), ort_wasm_min_exports)).then((ort) => {
        ort.env.wasm.wasmPaths = options.wasmPaths;
        return ort;
      });
    }
    return ortPromise;
  }
  function getSession() {
    if (!sessionPromise) {
      sessionPromise = (async () => {
        const ort = await loadOrt();
        const urls = options.printModelUrl ? [options.modelUrl, options.printModelUrl] : [options.modelUrl];
        return Promise.all(urls.map((url) => ort.InferenceSession.create(url, { executionProviders: ["wasm"] })));
      })();
    }
    return sessionPromise;
  }
  return {
    warmUp() {
      void getSession().catch(() => void 0);
    },
    async recognize(source) {
      const img = source instanceof File || source instanceof Blob ? await createImageBitmap(source) : source;
      const gray = imageToGray(img);
      const [ort, sessions] = await Promise.all([loadOrt(), getSession()]);
      const scan = await recognizeGray(gray, async (c) => {
        const tiles = new ort.Tensor("float32", extractTiles(gray, c), [64, 1024]);
        const seen = [];
        for (const session of sessions) seen.push((await session.run({ tiles }))["probs"].data);
        return readTogether(seen);
      }, { thorough: true });
      return scan && { ...scan, frame: { width: gray.width, height: gray.height } };
    }
  };
}

function expandRank(rank) {
  return rank.replace(/\d/g, (d) => ".".repeat(Number(d)));
}
function inferCastling(placement) {
  const rows = placement.split("/");
  if (rows.length !== 8) return "-";
  const white = expandRank(rows[7]);
  const black = expandRank(rows[0]);
  let rights = "";
  if (white[4] === "K") {
    if (white[7] === "R") rights += "K";
    if (white[0] === "R") rights += "Q";
  }
  if (black[4] === "k") {
    if (black[7] === "r") rights += "k";
    if (black[0] === "r") rights += "q";
  }
  return rights || "-";
}
function placementToFen(placement, turn) {
  return `${placement} ${turn} ${inferCastling(placement)} - 0 1`;
}
export {
  CONFIDENCE_FLOOR,
  boardToTiles,
  boardness,
  createRecognizer,
  extractBoardImage,
  extractTiles,
  findBlurredBoardCandidates,
  findBoardByFrame,
  findBoardByPattern,
  findChessboardCorners,
  flipPlacement,
  inferCastling,
  placementToFen,
  probsToPlacement,
  queenToTurn,
  readTogether,
  recognizeGray,
  resolveOrientation,
  rgbaToGray,
  snapCorners,
  together,
  withQueenTurned
};
