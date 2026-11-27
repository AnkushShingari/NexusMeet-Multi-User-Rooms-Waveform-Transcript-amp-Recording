# NexusMeet Pro

**NexusMeet Pro** is a zero-backend, browser-native video conferencing and collaboration web application. Built entirely with vanilla JavaScript, Tailwind CSS, and native Web APIs, it runs locally without requiring external servers, databases, or WebSocket infrastructure.

---

## ✨ Key Features

* **Zero-Backend Local Mesh (`BroadcastChannel`):** Automatically discovers and connects multiple participants across tabs/windows in the same origin using a local `BroadcastChannel` mesh—no WebSocket server or MongoDB required.
* **SHA-256 Room Security & Invite Links:**
  * Password-protected rooms validated via the Web Crypto API (`SHA-256`).
  * Generates **1-Click Direct Join Links** (URL hash parameters pre-filling Room Name, Room ID, Password, and Schedule) alongside standard room links and dynamic QR codes.
* **Meeting Scheduler & Local Persistence:**
  * Schedule meetings with start date/time and duration, complete with a live in-room countdown banner.
  * Automatically saves recent and scheduled rooms to `localStorage` for quick 1-click loading.
* **Real-Time Audio Waveform & Speaking Detection:** Uses the **Web Audio API (`AnalyserNode`)** to power live mic input meters in the control dock, per-tile audio bars, and an active speaker ring highlight.
* **Live Speech-to-Text Transcript:** Integrates the **Web Speech API (`SpeechRecognition`)** for real-time captions, synced across peers in the room and exportable as a timestamped `.txt` file.
* **In-Browser Call Recording:** Composites all active video tiles and local audio onto an HTML5 `<canvas>` and records the session locally as a downloadable `.webm` file via the **MediaRecorder API**.
* **Screen Sharing & Multi-User Group Chat:** Built-in `getDisplayMedia` screen sharing, automatic fallback simulated video streams when camera/mic permissions are unavailable, and a real-time room chat sidebar with unread indicators.

---

## 📁 Project Structure

```text
├── NexusMeet.html   # Standalone all-in-one build (HTML + CSS + JS in a single file)
├── index.html       # Modular HTML entry point
├── styles.css       # Custom dark-mode styling, video mirroring, and speaking ring animations
├── app.js           # Core application state, BroadcastChannel mesh, audio analyser, speech recognition & recorder
└── README.md        # Project documentation
```

---

## 🚀 Getting Started

Because NexusMeet requires no build step or backend server, you can run it immediately:

### Option 1: Single-File Standalone
Open **`NexusMeet.html`** directly in any modern Chromium-based browser (Chrome, Edge, Brave) or Firefox.

### Option 2: Modular Local Server (Recommended for Camera/Mic Permissions)
Serving the files over `localhost` ensures full browser permissions for `getUserMedia`, `getDisplayMedia`, and `SpeechRecognition`:

```bash
# Using Python 3
python3 -m http.server 8080

# Or using Node.js (npx)
npx serve .
```

Then open `http://localhost:8080` in two or more browser tabs, enter the same **Room ID** and **Password** (or use the **1-Click Direct Invite Link**), and test multi-user video, chat, live transcription, and call recording.

---

## 🛠️ Browser APIs Used

| Feature | Web API |
| :--- | :--- |
| Multi-tab Peer Discovery & Messaging | `BroadcastChannel` |
| Camera, Microphone & Screen Capture | `navigator.mediaDevices.getUserMedia` / `getDisplayMedia` |
| Live Microphone Waveform & Speaking Ring | `AudioContext` & `AnalyserNode` |
| Live Captions & Transcript Sync | `SpeechRecognition` / `webkitSpeechRecognition` |
| Multi-Tile Call Recording (`.webm`) | `HTMLCanvasElement.captureStream` & `MediaRecorder` |
| Client-Side Password Hashing | `crypto.subtle.digest('SHA-256', ...)` |
| Saved & Scheduled Rooms | `localStorage` |