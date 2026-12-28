// Loads the Blood module and lets it reach the browser. There is no app logic here.
const UTF8 = new TextEncoder()
const TEXT = new TextDecoder()
const FIXED = [undefined, globalThis, true, false]

const kept = new Map()
let scope = [] // handles that die when the current event ends
let args = []
let threw = 0
let next = 1 << 20
let wasm, app
let running = false
const queue = []

const mem = (p, n) => new Uint8Array(wasm.memory.buffer, p >>> 0, n >>> 0)
const str = (p, n) => TEXT.decode(mem(p, n))
const val = (h) => (h < 4 ? FIXED[h] : h >= 1 << 20 ? kept.get(h) : scope[h - 4])
const put = (v) => {
  const i = v === undefined ? 0 : FIXED.indexOf(v)
  return i >= 0 ? i : scope.push(v) + 3
}
// An exception must not unwind through Blood: its state would never be put back.
const guard = (f) => {
  threw = 0
  try {
    return put(f())
  } catch (e) {
    threw = 1
    console.warn(e)
    return 0
  }
}
const takeArgs = () => args.splice(0)
const raw = (v) =>
  typeof v === 'string' ? UTF8.encode(v)
  : v instanceof ArrayBuffer ? new Uint8Array(v)
  : ArrayBuffer.isView(v) ? new Uint8Array(v.buffer, v.byteOffset, v.byteLength)
  : new Uint8Array()

function send(tag, ok, value) {
  queue.push([tag, ok, value])
  if (running) return
  running = true
  try {
    while (queue.length) {
      const [t, o, v] = queue.shift()
      scope = []
      wasm.app_event(app, t, o, put(v))
    }
  } catch (e) {
    queue.length = 0
    document.body.dataset.crashed = ''
    throw e
  } finally {
    scope = []
    running = false
  }
}

const env = {
  js_text: (p, n) => put(str(p, n)),
  js_num: (n) => put(n),
  js_bytes: (p, n) => put(mem(p, n).slice()),
  js_get: (h, p, n) => guard(() => val(h)[str(p, n)]),
  js_set: (h, p, n, v) => void guard(() => void (val(h)[str(p, n)] = val(v))),
  js_arg: (h) => void args.push(val(h)),
  js_call: (h, p, n) => { const a = takeArgs(); return guard(() => val(h)[str(p, n)](...a)) },
  js_construct: (h, p, n) => { const a = takeArgs(); return guard(() => new (val(h)[str(p, n)])(...a)) },
  js_threw: () => threw,
  js_listen: (h, p, n, tag, prevent) =>
    void val(h).addEventListener(str(p, n), (e) => { if (prevent) e.preventDefault(); send(tag, 1, e) }),
  js_wait: (h, tag) => void Promise.resolve(val(h)).then((v) => send(tag, 1, v), (e) => send(tag, 0, e)),
  js_to_num: (h) => Number(val(h)),
  js_truthy: (h) => (val(h) ? 1 : 0),
  js_size: (h) => raw(val(h)).length,
  js_read: (h, p, n) => void mem(p, n).set(raw(val(h)).subarray(0, n >>> 0)),
  js_keep: (h) => { if (h < 4) return h; kept.set(next, val(h)); return next++ },
  js_release: (h) => void kept.delete(h),
}

const { instance } = await WebAssembly.instantiateStreaming(fetch('app.wasm'), { env })
wasm = instance.exports
wasm.__wasm_call_ctors?.()
app = wasm.app_open()
send(0, 1, undefined)
