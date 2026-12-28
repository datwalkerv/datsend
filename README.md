<div align="center">

<img src="./web/static/icon.svg" width="10%" alt="datsend" />

# datsend

**Fastest P2P file sender, written in [Blood](https://blood-lang.org/)**

Pick a file. Send the link. It goes straight to them.

</div>

![datsend app](./docs/app.jpg)

## ✨ Key Features

- **⚡ 16 Connections at Once**: Files are split over 16 WebRTC connections, so one slow connection doesn't hold back the rest.
- **🩸 Written in Blood**: The page, the server and everything they share are Blood. The page runs as WebAssembly.
- **🔗 Just a Link**: No account and no install. Drop your files, send the link, and they press save.
- **🕵️ No Server in Between**: Files go from your browser to theirs. No server ever receives them.
- **🔒 Encrypted on the Way**: WebRTC encrypts every connection, and the setup messages are sealed with a key from your link that the server never gets.
- **📦 Many Files, Any Type**: Send up to 10,000 files with one link.
- **💾 Straight to Disk**: Chrome and Edge on a computer write files to the folder you pick while they arrive.
- **☝️ One Link, One Person**: A link works once. After that it's dead.

## 🏎️ Benchmarks

Measured against **one plain WebRTC connection**, the usual way to send a file between two browsers.

![Average speed on five networks](./docs/speed.jpg)

![Data received over six seconds](./docs/race.jpg)

![Share of a 100 Mbit/s line used](./docs/line.jpg)


## 🛠️ Technology Stack

- **Language**: [Blood 0.0.25](https://blood-lang.org/)
- **Page**: WebAssembly, plain HTML and CSS
- **Transfer**: [WebRTC data channels](https://developer.mozilla.org/en-US/docs/Web/API/WebRTC_API)
- **Page Hosting**: [Vercel](https://vercel.com/), static files only
- **Link Server**: [Fly.io](https://fly.io/), one small machine
- **Font**: [Figtree](https://github.com/erikdkennedy/figtree)

## 📂 How It Works

### Sending
- Files are cut into 128 KB blocks, and each connection has at most 512 KB on the way. More than that makes Chrome stall for seconds.
- The numbers behind this are at the top of `wire/transfer.blood`.

### Limits
- Some networks block direct connections. There is deliberately no relay, so those transfers fail with a clear message.
- Both pages must stay open, and a stopped transfer can't be resumed.
- Browsers other than Chrome and Edge on a computer hold files in memory before saving.
- 16 connections take a larger share of a busy network than one download would.

## ⚖️ Privacy & Security

- datsend has **no accounts, no database, no analytics and no cookies**.
- The link server only keeps rooms in memory, and it never sees a file or its name.
- Anyone who has the whole link can use it once, so share it privately.

## 💛 Donate

If you enjoy datsend, you can support it with crypto:

- **BTC**: `bc1qf2pnd0uglrq58h0vnvh5p0rajz8w8lgdey00zc`
- **SOL**: `DNf9BRzBXEfudCw8g6JXQ3wJjZ5Su1ddfL5Pchkcyaf5`

<br>

**Pick a file. Send the link. Done. 🩸**  
*Your browser. Their browser. Nothing in between.*
