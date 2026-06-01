# bcc2026-stings

Pipeline Remotion para producción de stings + assets audiovisuales de **Barcelona Cyphers Conference 2026** (29-30 may 2026, La Salle Bonanova).

## Output entregado al evento

- **29 plenary stings** (charlas + paneles + keynotes), 26s cada uno, 1920×1080 @ 24fps, audio normalizado -10 LUFS.
- **1 sting intro** sizzle reel de 46s (countdown 7-seg LCD + bienvenida trilingüe CA→ES→EN + speakers reveal 8×4 + sponsors tier + hero lockup).
- **1 holding/standby slide** PNG 1920×1080 para los técnicos AV.
- **2 panel holding slides** PNG (Ready to Prepare + Bitcoin Psicodélicos).

Total: **33 assets audiovisuales** en GDrive `bccpublic/{Stings,Tech AV}`.

## Stack

- Remotion 4.0.222 + React 19 + TypeScript 5.7
- Hauser Bold (font display propietaria, bundled en `src/fonts/`)
- DJDucah "Prey" como track musical canónico (Wavlake)

## Estructura

```
remotion/
├── src/
│   ├── compositions/         # StingCharlaVa, StingPanel, StingKeynote, StingIntro, HoldingStandby
│   ├── components/           # BCCLockup, TypeTag, ChromeBg, PanelCard, SevenSegDigit, SpeakersMatrix, SponsorsBlock
│   ├── data/                 # Sample slot data
│   ├── fonts/                # Hauser cuts bundled
│   ├── styles.css            # Pixel-perfect port del design handoff
│   └── types.ts              # SlotData / SlotSpeaker
├── public/
│   ├── audio/                # Prey_DJDucah_norm.mp3 (-10 LUFS) + countdown_beeps.mp3
│   ├── speakers/             # 32 fotos normalizadas (snake_case)
│   └── sponsors/             # 11 logos canónicos del GDrive Sponsors
├── scripts/
│   ├── render_batch.sh       # Batch render idempotente desde data/slots.json
│   └── upload_batch.sh       # Upload a GDrive bccpublic/Stings con UPDATE-in-place
├── PLAN.md                   # Decisiones congeladas + handoff
└── package.json
```

`data/slots.json` (en el repo padre `/work/bcc2026/data/`) es source of truth slot→speaker→photo.

## Render

```bash
pnpm install   # o npm install
# Render individual
npx remotion render src/index.ts StingCharlaVa out/sting_<slot_id>.mp4 --props=<slot_props>.json
# Batch (lee slots.json, idempotente, skip si .mp4 existe)
bash scripts/render_batch.sh
# Upload UPDATE-in-place a GDrive (preserva fileId/share link)
bash scripts/upload_batch.sh
# Single still PNG (e.g. holding slides)
npx remotion still src/index.ts HoldingStandby out/holding_bcc2026.png
```

## Decisiones congeladas

Ver `PLAN.md` para tokens, paleta canónica, motion, decisiones cosméticas validadas. **No re-debatir.**

## Memoria operativa

- Slot_id estable per commit del repo padre (`535734e feat(agenda): stable per-slot IDs for runofshow sync`). Filenames de stings usan slot_id como ancla — si cambia el speaker (e.g. Serer→Losku) el slot_id se mantiene.
- UPDATE-in-place en GDrive preserva fileId/webViewLink → no rompe RoS materials. Tras UPDATE pingear soldier runofshow para invalidar `plan_b_synced_hash` (su sync usa hash(URL) y no detecta el delta — fix pendiente post-evento).
- Hauser no incluye el glyph ₿ (U+20BF). `renderName()` en StingCharlaVa substituye visualmente por una "B" en orange #FF6400 ("B de Bitcoin").

## Repos relacionados

- [bcc-agenda](https://github.com/afred-pennyworht/bcc-agenda) — widget público de la agenda BCC2026 (bcc8333.xyz).
- [runofshow](https://github.com/...) — operator console + Plan B mirror (consume los stings via materials).
