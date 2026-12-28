# datsend

Send files straight from one browser to another. Written in [Blood](https://blood-lang.org/).

- `web/` is the page. Blood compiled to WebAssembly, hosted as static files on Vercel.
- `server/` introduces the two browsers to each other. It runs on Fly.io and never sees a file.
- `wire/` is the shared logic that needs no browser: sealing, links, messages and file names.
- `web/static/bridge.js` is the only JavaScript. Browsers can't start WebAssembly without some. It has no app logic.

## Security

Files travel over WebRTC, encrypted by the browser. The three messages that set up the connection pass through the server, sealed with a key derived from the part of the link after `#`, which browsers don't send to servers. Anyone who has the whole link can use it once, so share it privately.

**Blood's cryptography is experimental and unaudited, and its timing checks don't cover WebAssembly.** A flaw there could let whoever runs the server intercept a transfer. Don't use this for anything where that would matter.

Both people can see each other's IP address, and Google's public STUN server sees both.

## Speed

Files go over 16 WebRTC connections at once, each with at most 512 KiB on the way. One connection speeds up slowly over distance, and Chrome stalls for seconds when it has too much on the way. Average over the first 5 seconds, Chrome to Chrome on one Mac with a simulated network:

| Network | Earlier version, one connection | Now |
|---|---|---|
| Direct | 0.4 MB/s | 18.9 MB/s |
| 20 ms round trip | 0.7 MB/s | 33.3 MB/s |
| 100 ms round trip | 1.2 MB/s | 24.1 MB/s |
| 100 ms, 0.5% packet loss | 0.2 MB/s | 2.1 MB/s |
| 100 Mbit/s, 40 ms | 0.9 MB/s | 10.4 MB/s |

The numbers behind this are at the top of `wire/transfer.blood`.

## Limits

- A transfer takes a larger share of a busy network than a single download would.
- Some networks block direct connections. There is deliberately no relay, so those transfers fail with a message.
- One person per link, both pages stay open, no resuming.
- Chrome and Edge on a computer save straight to disk. Other browsers hold files in memory first.

## Develop

Needs Blood 0.0.25 exactly, and on macOS `brew install llvm lld`.

```sh
blood pkg fetch
blood test wire server
blood run signal.main                 # signaling server on :8080
./build.sh                            # builds dist/
python3 -m http.server 4173 -d dist   # then open http://localhost:4173
```

## Deploy

`app` and `SITE_ORIGIN` in `fly.toml` must match your real addresses.

```sh
fly deploy --ha=false                 # one machine only: rooms live in its memory
SIGNAL_URL=https://datsend-signal.fly.dev ./build.sh
vercel deploy dist --prod
```
