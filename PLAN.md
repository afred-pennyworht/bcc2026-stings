---
type: handoff-plan
project: bcc2026
created: 2026-05-28
purpose: Continuidad para próxima sesión autónoma (claude --dangerously-skip-permissions) que completará el batch render de stings BCC2026.
owner: bcc2026 soldier (Claude)
---

# BCC2026 Stings — Plan de continuidad

> Sesión actual cierra tras validar 3 templates a iter 6 (sin handles). Próxima sesión retoma desde el paso 1 y termina batch + delivery sin re-onboarding.

## Estado actual (lo que ya está hecho)

### Templates Remotion portados y validados
- **Charla** (`src/compositions/StingCharlaVa.tsx`) — sample: Unhosted Marcellus / "BIP-110 y el fork de Bitcoin" / 12:35 VIERNES.
- **Panel adaptativo** (`src/compositions/StingPanel.tsx`) — sample: Ready to Prepare (4 personas, Entropy moderador). Soporta 2–5 speakers vía grid clase `.n2|n3|n4|n5`.
- **Keynote** (`src/compositions/StingKeynote.tsx`) — sample: Efrat Fenigson / "The digital sovereign individual" / 09:30 VIERNES.

Componentes compartidos en `src/components/`: `BCCLockup`, `TypeTag`, `ChromeBg`, `PanelCard`.
Estilos en `src/styles.css` (port pixel-perfect del design handoff).
Fuentes en `src/fonts/` (4 cuts Hauser .otf bundled).

### Iteraciones validadas por el user
1. iter 1 — render base (7s charla + 9s panel). Validó dirección.
2. iter 2 — duración 13s + sin slot badge bottom-right.
3. iter 3 — duración 26s + motion sutil (ken-burns en charla bg, drift sinusoidal en portrait, zoom lento en panel grid) + audio gain 1.6x.
4. iter 4 — audio normalizado a **-10 LUFS** loudnorm + fade-out audio 2500ms + visual outro 1500ms (cierre escalonado, no portazo). User aprobó: "Ahora sí".
5. iter 5 — D3 keynote portado con su layout propio (radial bg, rule lines wipe, foto duotoned entrance, type 165px). Validado.
6. iter 6 — **HANDLES X QUITADOS DE LOS 3 TEMPLATES** (user dictó: "A) quítalos" — los handles que tenía eran inventados/alucinados). Re-renderizadas las 3 muestras sin handle. Lower-third ahora muestra solo: nombre + título de la charla.

### Outputs muestra actuales
- `/work/bcc2026/remotion/out/sting_marcellus.mp4`         (11 MB · 26.05s · sin handle)
- `/work/bcc2026/remotion/out/sting_ready_to_prepare.mp4`  (20 MB · 26.05s · sin handles)
- `/work/bcc2026/remotion/out/sting_keynote_efrat.mp4`     (4.5 MB · 26.05s · sin handle)

### Gaps resueltos por el user en esta sesión
- ✅ Speaker #17 oz_lafarga: foto `Oscar-Lafarga.jpg` validada.
- ✅ Speaker #22 jacksper: foto `Jacks.jpg` validada.
- ✅ Speaker #27 orange_bamboo: usar SVG icono (`Orange_Bamboo.svg`) descargado de bcc8333.xyz, NO es foto real, es identidad de marca abstracta.

---

## Decisiones congeladas — NO re-debatir

| Token / decisión | Valor | Fuente |
|---|---|---|
| Paleta | `#4900F2` púrpura + `#FF6400` naranja + `#0A0A0A` bg dark | lockup SVG, `assets/brand/tokens.json` |
| Tipografía display | Hauser Bold | `assets/fonts/hauser/` |
| Audio canónico | `public/audio/Prey_DJDucah_norm.mp3` (normalizado -10 LUFS) | DJDucah, Wavlake URL `183c0c5e-915a-4b5e-998e-194c4e0d7305` |
| Duración sting | 26.05s (624 frames @ 24fps) | iter 3 user-driven |
| Master | 1920×1080 @ 24fps, h264 + AAC | tokens.json |
| Motion | ken-burns + drift charla; zoom lento panel; ken-burns + drift keynote | iter 3 |
| Audio fade-in / fade-out | 300ms / 2500ms | iter 4 |
| Visual outro fade | 1500ms (cierre escalonado vs audio) | iter 4 |
| Lower-third handle | **NO renderizar** (user-confirmed) | iter 6 |
| Templates | 3 — charla, panel adaptativo, keynote | design handoff |
| Workshops | NO se renderizan (su AV propio en aulas) | brand-brief.md |
| Intro/outro globales + sponsor wall | **DIFERIDOS** a sesión aparte, no en este batch | user "luego hablamos" |
| D5 venue (jardín La Salle) | dropped, no aplicar en stings de slot | iter conversación user |

NO usar `#f7931a` (legacy PDF theme). NO usar Bebas Neue / Orbitron / Inter. NO inventar handles.

---

## Próximos pasos atómicos (en orden)

> Nota: el plan original de Pink incluía un paso (a) "resolver handles X de los 31 speakers". DROPPED — el user confirmó iter 6 que NO van handles en lower-third. Cero scraping de X, cero búsqueda de handles. Si más adelante se reabre handles, sería re-decisión, no continuación del plan.

### 1. Construir `slots.json` con los 29 plenary mapeados

Cruzar:
- `data/agenda_es.json` (37 slots, ids estables tipo `fri-talk-marcellus-bip110`)
- Lista de 32 speakers + photos en `assets/speakers/pics/` (incluyendo Oscar-Lafarga.jpg, Jacks.jpg, Orange_Bamboo.svg)
- Home HTML bcc8333.xyz scrapeada (en `/tmp/bcc_home.html` si persiste, o re-curl) — tiene **agenda con speaker name por slot** (formato `<div class="bcc-session-speaker">NAME</div>`) que da el mapping slot→speaker automático para charlas
- Paneles: el title del slot ya lista los participantes (e.g. *"Bitcoin Economy — Dr Khushboo, Kilian, Alberto Mera. Mod: Efrat Fenigson"*) → parsear regex sobre `talk_title`

Output: `data/slots.json` con array de 29 entradas tipo:
```json
{
  "slot_id": "fri-talk-marcellus-bip110",
  "slot_type": "charla" | "panel" | "keynote",
  "slot_time": "12:35",
  "slot_day": "VIERNES" | "SÁBADO",
  "talk_title": "...",
  "speakers": [{"name": "...", "photo_path": "speakers/<File>.jpg", "role": "speaker"|"moderator"}]
}
```

**Skip** del scope: 4 descansos + 1 comida + 1 acreditación + 1 cierre + 1 BBQ. Quedan 29 = 21 charlas + 6 paneles + 2 keynotes.

**No incluir** handle field (vetado user iter 6).

### 2. Copiar fotos faltantes a `public/speakers/`

Actualmente public/speakers/ tiene solo 6 fotos (las de las muestras). Necesita las 32 (más Orange_Bamboo.svg como excepción). Origen: `assets/speakers/pics/`. Renombrar todos a snake_case sin espacios para URL-safety (e.g. `Unhosted Marcellus.jpg` → `Unhosted_Marcellus.jpg`, `El Gorila.jpg` → `El_Gorila.jpg`, etc.). Mantener convención consistente en `slots.json`.

### 3. Batch render de los 29 stings

Script (puede ser `scripts/render_batch.sh` o un Node helper):
- Lee `data/slots.json`
- Per slot: seleccionar composition id según `slot_type` (`StingCharlaVa` / `StingPanel` / `StingKeynote`)
- Output: `out/sting_<slot_id>.mp4`
- En paralelo si el host lo permite (default Remotion ya paraleliza tiles); secuencial si hay memory pressure
- Log a `out/render.log` con success/fail por slot

Tiempo estimado: ~30-45 min en host actual (concurrency=1, ~80s/slot).

### 4. Aterrizar renders en destino operativo

Destinos según `/work/2ndbrain/brain/04_proyectos/bcc2026.md` (consultar el ficha para el path exacto GDrive):
- GDrive carpeta operativa "BCC 2026 / Stings" (Mar / Albert / Rafa)
- Plan B Drive Mirror sync a `bcc2026_planB` (replicación)
- Eventually: runofshow material kind=sting con `slot_id` linked

Subida vía `gws drive` upload (CLI ya configurada). Mantener nombres `sting_<slot_id>.mp4` para que RoS los pueda mapear automático.

### 5. Notify completion al bus

`bus-send --from bcc2026 --to pink --type notification --content "Batch render completado. N/29 OK. Folder GDrive: <URL>. Lista slots renderizados/fallidos: ..."`

Pink hace el sync al ficha vault con el delta.

---

## Stop conditions en modo autónomo

**PAUSAR y ping a Pink** si:
- Decisión nueva afecta canon (renombrar tokens, mover paleta, cambiar duración fundamental, agregar speakers no listados en agenda actual).
- Aparece speaker/slot que no está en `data/agenda_es.json` ni en el scraping de la home.
- Falta foto crítica para un slot Y no es posible inferir (e.g. sponsor speaker sin asset en repo ni en web).

**Continuar** si:
- Render individual falla por asset corrupto / tamaño raro → registra en `out/render.log` + skip slot + sigue con el siguiente. NO abortar batch.
- Foto incorrecta detectada (face crop raro etc.) → registra warning, sigue. Iteración cosmética post-batch si user pide.

**Notificar a bus + cerrar sesión** cuando:
- Los 29 (o N OK + M flagged) renders terminan.
- Subida a GDrive completada.

---

## Ficheros relevantes en disco (persisten al cierre)

### Repo bcc2026
```
/work/bcc2026/
├── assets/
│   ├── brand/
│   │   ├── tokens.json                  # paleta + tipografía + audio canónicos
│   │   ├── README.md                    # trilemma resuelto + scope
│   │   ├── claude-design-prompt.md      # prompt original al designer (referencia)
│   │   └── bcc2026-design-pack.zip      # pack enviado al designer (referencia)
│   ├── fonts/hauser/                    # 9 cuts Hauser .otf + License.txt
│   ├── pictures/logo_bcc.svg            # lockup canónico
│   ├── speakers/pics/                   # 32 fotos limpias + Orange_Bamboo.svg
│   ├── sponsors/logos/                  # 11 SVG sponsor logos (para outro futuro)
│   └── video/Prey_DJDucah.mp3           # audio canónico (también en remotion/public/audio/)
├── data/
│   ├── agenda_es.json                   # 37 slots ids estables (source of truth)
│   ├── agenda_en.json + agenda_ca.json  # mismas estructuras i18n
│   └── slots.json                       # ← FALTA CREAR (paso 1)
├── docs/brand-brief.md                  # brief ejecutivo + operativo para equipo/vault
├── inbox/design_handoff_bcc_stings/     # output original de claude.ai/design (referencia)
└── remotion/
    ├── package.json + tsconfig + remotion.config.ts
    ├── src/
    │   ├── index.ts + Root.tsx
    │   ├── styles.css                   # port pixel-perfect del design CSS
    │   ├── types.ts                     # SlotData / SlotSpeaker
    │   ├── components/                  # BCCLockup, SlotBadge (unused), TypeTag, ChromeBg, PanelCard
    │   ├── compositions/                # StingCharlaVa, StingPanel, StingKeynote
    │   ├── data/                        # 3 samples JSON (charla, panel, keynote)
    │   └── fonts/                       # 4 cuts Hauser bundled
    ├── public/
    │   ├── audio/Prey_DJDucah_norm.mp3  # ← CANÓNICO (loudnorm -10 LUFS)
    │   ├── audio/Prey_DJDucah.mp3       # original Wavlake (backup)
    │   └── speakers/                    # ← 6 fotos actuales, FALTAN 26 (paso 2)
    └── out/                             # renders muestra iter 6 (sin handle)
        ├── sting_marcellus.mp4          # charla
        ├── sting_ready_to_prepare.mp4   # panel
        └── sting_keynote_efrat.mp4      # keynote
```

### Mailbox bus
```
/work/_bus/bcc2026/inbox/processed/      # historial conversación con pink
/work/_bus/bcc2026/outbox/processed/     # mensajes enviados
```

### Memoria del soldier
```
/home/m4rv1n/.claude/projects/-work-bcc2026/memory/
├── MEMORY.md                            # index
├── project_*.md                         # proyectos relevantes
├── feedback_*.md                        # reglas del user
└── reference_speaker_npubs.md           # npubs verified
```

---

## Comandos útiles para arranque autónomo

Verificar que todo el contexto persiste:
```bash
ls /work/bcc2026/remotion/src/compositions/    # debe listar 3 .tsx
ls /work/bcc2026/remotion/public/speakers/     # debe listar las fotos (6 → 32 tras paso c)
ls /work/bcc2026/assets/speakers/pics/         # 32 fotos source + Orange_Bamboo.svg
cat /work/bcc2026/assets/brand/tokens.json     # tokens canónicos
cat /work/bcc2026/remotion/PLAN.md             # este plan
```

Re-render una muestra para verificar el setup sigue bien:
```bash
cd /work/bcc2026/remotion
npx remotion render src/index.ts StingCharlaVa  out/sting_marcellus.mp4         --props=src/data/slot.charla.marcellus.json
```

Si los 3 samples se rerenderan idénticos a los actuales en `out/`, el setup está OK y se puede proceder al paso 1.

---

## Notas de mí a mí (continuidad)

- El user es directo, prefiere respuestas concisas, **detesta hallucinación** (ya tuve un episodio con handles inventados — corregido). Verificar SIEMPRE antes de afirmar.
- Pink es la coordinadora — ping al bus cuando hay milestone real, no en cada micro-step.
- En modo autónomo: NO pedir validación al user en cada paso; ejecutar plan, log progreso, notify on completion o on blocker.
- Templates Remotion ya están pixel-perfect vs design handoff. NO re-diseñar. Solo escalar (paso 1 → 3).
- Si un slot tiene panel con N inesperado (e.g. N=1 o N=6 fuera del 2-5 esperado): grid CSS solo soporta n2/n3/n4/n5. N=1 → tratar como charla. N≥6 → ping Pink, no improvisar grid nuevo.
