# TUMBUK SENJA — Duel Dua Pendekar

[![make.fun bounty](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/irogayoh-png/best-two-player-fighting-game-20261129-1200/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/irogayoh-png/best-two-player-fighting-game-20261129-1200/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200)

Game fighting dua pemain yang lengkap, dimainkan dua orang di satu keyboard
(di panggung Candi Senja saat matahari terbenam). BARA, Pendekar Bara yang
kekar, melawan NILA, Penari Badai yang cepat — health bar, timer 60 detik,
ronde best-of-3, dan layar pemenang.

- **Jurus dengan jangkauan dan recovery berbeda:** jab cepat, pukulan berat,
  sapuan rendah, uppercut anti-lompat, dan seruduk jarak jauh.
- **Blokir yang terbaca:** tahan mundur = blokir; berdiri menahan mid/high,
  jongkok menahan low/mid. Blokir yang berhasil hanya kena chip damage.
- **Feel:** hit-stop saat pukulan mendarat, percikan hit, debu pijakan,
  guncang layar, slow-mo saat K.O., dan efek suara sintetis (WebAudio).
- **Kontrol:** P1 — A/D gerak, W lompat, S jongkok/blokir, F jab, G berat,
  H seruduk (S+F sapuan, S+G uppercut). P2 — panah, K jab, L berat,
  `;` seruduk (↓+K sapuan, ↓+L uppercut). Mouse untuk tombol menu.
- **Semua aset prosedural:** gambar, gerakan, dan suara dibuat dari kode —
  tanpa gambar, font, atau suara pinjaman, tanpa network request.

## Cara main

Buka `game/index.html` di desktop Chrome (atau sajikan folder `game/`
dengan server statis apa pun), tekan ENTER / klik MULAI, dan bertarunglah.
`R` tanding ulang, `M` suara, `P` jeda.

## Struktur source

- `game/src/config.js` — angka tuning global
- `game/src/fighters.js` — identitas BARA dan NILA
- `game/src/moves.js` — tabel jurus (reach, startup, recovery, damage)
- `game/src/input.js` — keyboard dua pemain + mouse
- `game/src/physics.js` — gerak, lompat, hadap-hadapan, tabrakan tubuh
- `game/src/combat.js` — serangan, blokir, hit-stop, K.O.
- `game/src/particles.js` — percikan, debu, teks melayang
- `game/src/audio.js` — efek suara sintetis WebAudio
- `game/src/ai.js` — autopilot untuk playtest
- `game/src/render.js` — semua gambar (panggung, pendekar, HUD, layar)
- `game/src/game.js` — state machine pertandingan + preset screenshot
- `game/src/main.js` — boot + loop
- `main.ts` — program penyerahan (menyalin `game/` + `screenshots/` dan
  menulis `dossier.json`)

Dibuat untuk kompetisi [make.fun — Make the best two-player fighting game](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).
