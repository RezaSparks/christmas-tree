:root {
  --gold: #f2d28b;
  --gold-deep: #c9993f;
  --ink: #e8efe9;
  --muted: #a9bdb2;
  --panel: #0f3329;
}

* { margin: 0; padding: 0; box-sizing: border-box; }

body {
  min-height: 100vh;
  background: linear-gradient(180deg, #071c2b 0%, #0a3036 38%, #0b3d33 70%, #082a22 100%);
  color: var(--ink);
  font-family: "DM Sans", system-ui, sans-serif;
  text-align: center;
  overflow-x: hidden;
}

/* ---------- Night sky ---------- */
.sky {
  position: fixed; inset: 0; z-index: 0; pointer-events: none;
  background:
    radial-gradient(1.5px 1.5px at 12% 14%, #fff 50%, transparent),
    radial-gradient(1px 1px at 28% 32%, #fff 50%, transparent),
    radial-gradient(1.5px 1.5px at 44% 9%, #fff 50%, transparent),
    radial-gradient(1px 1px at 63% 22%, #fff 50%, transparent),
    radial-gradient(1.5px 1.5px at 78% 12%, #fff 50%, transparent),
    radial-gradient(1px 1px at 90% 30%, #fff 50%, transparent),
    radial-gradient(1px 1px at 6% 44%, #fff 50%, transparent),
    radial-gradient(1.5px 1.5px at 94% 52%, #fff 50%, transparent),
    radial-gradient(ellipse 60% 40% at 50% 46%, rgba(242, 210, 139, 0.16), transparent 70%),
    radial-gradient(ellipse 70% 30% at 15% 0%, rgba(90, 200, 170, 0.2), transparent 70%),
    radial-gradient(ellipse 60% 30% at 90% 6%, rgba(140, 110, 210, 0.18), transparent 70%);
  animation: stars 5s ease-in-out infinite alternate;
}
@keyframes stars { to { opacity: 0.8; } }
.moon {
  position: absolute; top: 7%; left: 8%; width: 54px; height: 54px; border-radius: 50%;
  background: radial-gradient(circle at 35% 35%, #fffbe8, #f1e2b0 70%);
  box-shadow: 0 0 40px 10px rgba(255, 244, 200, 0.25);
}
.moon::after { content: ""; position: absolute; inset: 0; border-radius: 50%; background: radial-gradient(circle at 70% 60%, rgba(0, 0, 0, 0.1) 0 8px, transparent 9px), radial-gradient(circle at 30% 70%, rgba(0, 0, 0, 0.08) 0 6px, transparent 7px); }

#snow { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 1; }
.container { position: relative; z-index: 2; padding: 40px 20px 36px; }

h1 {
  font-family: "Cormorant Garamond", Georgia, serif;
  font-weight: 700;
  font-size: clamp(34px, 6vw, 60px);
  line-height: 1.05;
  background: linear-gradient(180deg, #fff4d2, var(--gold) 55%, var(--gold-deep));
  -webkit-background-clip: text; background-clip: text; color: transparent;
}
.subtitle { margin: 10px auto 0; max-width: 34ch; font-family: "Cormorant Garamond", Georgia, serif; font-style: italic; font-size: clamp(17px, 2.4vw, 22px); color: var(--muted); }

/* ---------- Tree ---------- */
.tree-stage { position: relative; width: min(360px, 86vw); aspect-ratio: 320 / 440; margin: 24px auto 6px; }
.tree-art { width: 100%; height: 100%; display: block; overflow: visible; filter: drop-shadow(0 14px 30px rgba(0, 0, 0, 0.45)); }
.tree-art .star { transform-box: fill-box; transform-origin: center; animation: pulse 2.6s ease-in-out infinite; filter: drop-shadow(0 0 8px #ffd66b); }
.tree-art .halo { transform-box: fill-box; transform-origin: center; animation: breathe 2.6s ease-in-out infinite; }
.bulb { animation: twinkle 2.2s ease-in-out infinite; }
@keyframes twinkle { 0%, 100% { opacity: 0.3; } 50% { opacity: 1; } }
@keyframes pulse { 50% { transform: scale(1.08) rotate(5deg); } }
@keyframes breathe { 50% { opacity: 0.55; transform: scale(1.12); } }

.tree { position: absolute; inset: 0; }

.visitor-ornament {
  position: absolute; width: 28px; height: 28px;
  transform: translate(-50%, -50%);
  background: none; border: none; padding: 0; cursor: pointer;
  filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.5)) drop-shadow(0 0 6px rgba(255, 230, 160, 0.55));
  animation: pop 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) backwards, sway 4s ease-in-out infinite;
  z-index: 4;
}
.visitor-ornament svg { width: 100%; height: 100%; display: block; }
.visitor-ornament::before { content: ""; position: absolute; left: 50%; bottom: 92%; width: 1px; height: 9px; background: rgba(242, 210, 139, 0.8); }
.visitor-ornament:hover, .visitor-ornament:focus-visible, .visitor-ornament.active { z-index: 6; outline: none; }
.visitor-ornament:focus-visible { filter: drop-shadow(0 0 0 #000) drop-shadow(0 0 5px var(--gold)) drop-shadow(0 0 5px var(--gold)); }

.visitor-name {
  position: absolute; left: 50%; top: 34px; transform: translateX(-50%);
  padding: 3px 10px; border-radius: 8px;
  background: rgba(8, 34, 25, 0.95); border: 1px solid rgba(242, 210, 139, 0.5);
  color: var(--gold); font: 700 12px "DM Sans", sans-serif; white-space: nowrap;
  opacity: 0; pointer-events: none; transition: opacity 0.15s;
}
.visitor-ornament:hover .visitor-name, .visitor-ornament:focus-visible .visitor-name, .visitor-ornament.active .visitor-name { opacity: 1; }
@keyframes pop { from { transform: translate(-50%, -50%) scale(0); } }
@keyframes sway { 50% { translate: 0 2px; } }

/* ---------- Text, buttons, socials ---------- */
.tree-message { color: #e6d9bb; margin: 16px 0 20px; font-family: "Cormorant Garamond", Georgia, serif; font-style: italic; font-size: 20px; }
.counter { margin-top: 20px; color: var(--muted); }
.counter span { color: var(--gold); font-weight: 700; font-size: 18px; }
.reveal { margin-top: 6px; color: var(--gold); font-size: 14px; }
.status { min-height: 1.2em; margin-top: 8px; color: #ffb4a8; font-size: 14px; }

.cta { background: linear-gradient(135deg, var(--gold-deep), var(--gold)); border: none; padding: 14px 34px; border-radius: 999px; color: #1d2f26; font: 700 16px "DM Sans", sans-serif; cursor: pointer; transition: transform 0.2s, box-shadow 0.2s; box-shadow: 0 6px 24px rgba(201, 153, 63, 0.35); }
.cta:hover { transform: translateY(-2px); box-shadow: 0 10px 30px rgba(242, 210, 139, 0.5); }
.cta:disabled { opacity: 0.6; cursor: wait; transform: none; }
.cta:focus-visible, .socials a:focus-visible, .music:focus-visible, .close-button:focus-visible { outline: 2px solid var(--gold); outline-offset: 3px; }

.socials { display: flex; gap: 14px; justify-content: center; margin-top: 26px; }
.socials a { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; color: var(--gold); border: 1px solid rgba(242, 210, 139, 0.35); background: rgba(15, 51, 41, 0.6); transition: background 0.2s, color 0.2s, transform 0.2s; }
.socials a svg { width: 20px; height: 20px; }
.socials a:hover { background: var(--gold); color: #1d2f26; transform: translateY(-3px); }

.music { position: fixed; top: 16px; right: 16px; z-index: 5; width: 46px; height: 46px; border-radius: 50%; border: 1px solid rgba(242, 210, 139, 0.5); background: rgba(15, 51, 41, 0.75); color: var(--gold); font-size: 22px; cursor: pointer; backdrop-filter: blur(6px); }
.music.on { background: var(--gold); color: #1d2f26; animation: pulse 1.6s ease-in-out infinite; }

/* ---------- Modal ---------- */
.modal { display: none; position: fixed; inset: 0; background: rgba(0, 0, 0, 0.72); justify-content: center; align-items: center; z-index: 10; padding: 20px; overflow-y: auto; }
.modal-content { position: relative; width: 100%; max-width: 440px; padding: 34px 24px 26px; border-radius: 20px; background: var(--panel); border: 1px solid rgba(242, 210, 139, 0.5); text-align: left; }
.modal-content h2 { font-family: "Cormorant Garamond", Georgia, serif; font-size: 32px; color: var(--gold); margin-bottom: 20px; text-align: center; }
.close-button { position: absolute; right: 14px; top: 10px; background: none; border: none; color: var(--ink); font-size: 28px; cursor: pointer; padding: 0 8px; }
input[type="text"], textarea { width: 100%; padding: 13px; margin-bottom: 14px; border: 1px solid rgba(242, 210, 139, 0.45); border-radius: 10px; background: #082219; color: var(--ink); font: 15px "DM Sans", sans-serif; }
input[type="text"]:focus, textarea:focus { outline: 2px solid var(--gold); outline-offset: 1px; }
textarea { height: 100px; resize: vertical; }
.privacy-note { font-size: 13px; color: var(--muted); margin-bottom: 14px; }
.modal .cta { width: 100%; }

.picker { border: none; display: grid; grid-template-columns: repeat(5, 1fr); gap: 8px; margin-bottom: 14px; }
.picker legend { font-size: 13px; color: var(--muted); margin-bottom: 8px; }
.picker label { position: relative; cursor: pointer; }
.picker input { position: absolute; opacity: 0; inset: 0; }
.picker span { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 9px 2px 7px; border-radius: 12px; border: 1px solid rgba(242, 210, 139, 0.25); font-size: 11.5px; color: var(--muted); transition: background 0.15s, border-color 0.15s; }
.picker svg { width: 28px; height: 28px; }
.picker input:checked + span { background: rgba(242, 210, 139, 0.16); border-color: var(--gold); color: var(--gold); }
.picker input:focus-visible + span { outline: 2px solid var(--gold); outline-offset: 2px; }

@media (prefers-reduced-motion: reduce) {
  .bulb, .star, .halo, .visitor-ornament, .music.on, .sky { animation: none; }
}
