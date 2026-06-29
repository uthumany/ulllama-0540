# UthLmaan OS — Phase 1 Build

## Decisions (locked)
- Real node-pty shell on Electron desktop; simulated JS shell on web
- Web + Desktop (Electron). Managed stack.
- Real-time chat (WebSocket+DB), NOT Tencent
- Turso DB + Better Auth accounts. VFS + installs persist per user
- AI = Runable gateway (env already set)
- Phase 1 = core OS + 6 apps; Phase 2 = rest

## Design
- design.md written. Flat, dark OS chrome, mango accent #F5A524. Inter + JetBrains Mono.
- Logo: flat mango with bite, no gradients/glow.

## Phase 1 checklist
- [x] scaffold app_init
- [x] design.md
- [x] deps installed (better-auth, zustand, xterm, codemirror, lucide, jszip, ai)
- [x] auth.ts
- [ ] generate + push auth schema
- [ ] OS db schema (fs_nodes, installed_apps, settings, notes)
- [ ] API routes: auth mount, fs, apps, settings
- [ ] auth middleware
- [ ] web auth client + api client token
- [ ] Zustand stores: session, window, fs, app, settings
- [ ] OS shell: Boot, Login, Desktop, Dock, TopBar, Launcher, ContextMenu
- [ ] Window Manager + Window
- [ ] App registry + manifests + AppHost
- [ ] simShell.ts (web terminal)
- [x] Electron: node-pty IPC + preload + desktop.ts types (built for electron30 ABI)
- [ ] 6 apps: Terminal, FileManager, TextEditor, Settings, SystemMonitor, Calculator
- [ ] App Store shell
- [ ] mango logo SVG
- [ ] bun run build passes
- [ ] deliver website + desktop

## Notes
- WEBSITE_URL preview: https://uthlmaa-kp1876u-preview-4200.runable.site/
- Web port 4200, desktop 4400

## SESSION VERIFY [2026-06-29]
- bun run build: PASS (web + desktop compile clean)
- node-pty: installed + main.ts/preload.ts/desktop.ts all wired (was already done)
- pm2 server on :4200 returns 200
- API verified: auth signup+bearer, settings (defaults), fs/list, fs/create (persists), apps/installed, notes — all 200
- PHASE 1 COMPLETE. Delivering. Phase 2 = real Code Editor, Notes, Browser, Media, Image Viewer, Messenger(WS), AI Assistant, Pkg Manager (currently stubs)
