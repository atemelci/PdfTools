import { useState, useRef, useCallback, useEffect, useLayoutEffect } from "react";
import { flushSync } from "react-dom";
import { setUiLanguage, detectLanguage } from "./i18n.js";

const SIDEBAR_TOOLS = [
  { id: "editor",    label: "PDF Editor",   short: "Editor", icon: "editor",    section: "Tools", desc: "Add text, shapes & redact visually" },
  { id: "merge",     label: "Merge PDFs",   short: "Merge", icon: "merge",     section: "Tools", desc: "Combine multiple PDFs into one" },
  { id: "split",     label: "Split PDF",    short: "Split", icon: "split",     section: "Tools", desc: "Extract pages or split into parts" },
  { id: "translate", label: "Translate PDF",short: "Translate", icon: "translate", section: "Tools", desc: "Translate PDF text between languages" },
  { id: "extract",   label: "Extract Text", short: "Extract", icon: "extract",   section: "Tools", desc: "Pull text content from PDF" },
  { id: "img2pdf",   label: "Images → PDF", short: "Img → PDF", icon: "img2pdf",   section: "Images", desc: "Convert/merge JPG, PNG, JPEG into one PDF" },
  { id: "pdf2img",   label: "PDF → Images", short: "PDF → Img", icon: "pdf2img",   section: "Images", desc: "Export PDF pages as JPG or PNG images" },
  { id: "word2pdf",  label: "Word → PDF",   short: "Word → PDF", icon: "word",      section: "Documents", desc: "Convert DOCX/DOC/ODT to PDF (LibreOffice)" },
  { id: "pdf2word",  label: "PDF → Word",   short: "PDF → Word", icon: "swap",      section: "Documents", desc: "Convert PDF to editable DOCX (LibreOffice)" },
];

const EDIT_MODES = [
  { id: "addText",   label: "Add Text",    icon: "type"   },
  { id: "image",     label: "Add Image",   icon: "image"  },
  { id: "redact",    label: "Wipe (Out)",  icon: "eraser" },
  { id: "highlight", label: "Highlight",   icon: "marker" },
  { id: "note",      label: "Comment",     icon: "comment" },
  { id: "rect",      label: "Markers",     icon: "shapes" },
  { id: "sign",      label: "Signature",   icon: "pen"    },
  { id: "select",    label: "Select/Move", icon: "cursor" },
];

const FONT_OPTIONS = [
  // ── Standard (built into PDF — exact match on export) ──
  { label: "Aptos",          group: "Standard",   value: "'Plus Jakarta Sans', sans-serif",   pdfLib: "Helvetica",  googleFont: "Plus+Jakarta+Sans:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Helvetica",      group: "Standard",   value: "Helvetica, Arial, sans-serif",      pdfLib: "Helvetica"  },
  { label: "Times New Roman",group: "Standard",   value: "'Times New Roman', serif",          pdfLib: "TimesRoman" },
  { label: "Courier",        group: "Standard",   value: "'Courier New', Courier, monospace", pdfLib: "Courier"    },
  { label: "Georgia",        group: "Standard",   value: "Georgia, serif",                    pdfLib: "TimesRoman" },
  { label: "Verdana",        group: "Standard",   value: "Verdana, sans-serif",               pdfLib: "Helvetica"  },

  // ── Sans Serif ──
  { label: "Roboto",         group: "Sans Serif", value: "'Roboto', sans-serif",              pdfLib: "Helvetica",  googleFont: "Roboto:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Open Sans",      group: "Sans Serif", value: "'Open Sans', sans-serif",           pdfLib: "Helvetica",  googleFont: "Open+Sans:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Lato",           group: "Sans Serif", value: "'Lato', sans-serif",                pdfLib: "Helvetica",  googleFont: "Lato:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Montserrat",     group: "Sans Serif", value: "'Montserrat', sans-serif",          pdfLib: "Helvetica",  googleFont: "Montserrat:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Poppins",        group: "Sans Serif", value: "'Poppins', sans-serif",             pdfLib: "Helvetica",  googleFont: "Poppins:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Inter",          group: "Sans Serif", value: "'Inter', sans-serif",               pdfLib: "Helvetica",  googleFont: "Inter:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Raleway",        group: "Sans Serif", value: "'Raleway', sans-serif",             pdfLib: "Helvetica",  googleFont: "Raleway:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Nunito",         group: "Sans Serif", value: "'Nunito', sans-serif",              pdfLib: "Helvetica",  googleFont: "Nunito:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Oswald",         group: "Sans Serif", value: "'Oswald', sans-serif",              pdfLib: "Helvetica",  googleFont: "Oswald:wght@400;700" },
  { label: "Noto Sans",      group: "Sans Serif", value: "'Noto Sans', sans-serif",           pdfLib: "Helvetica",  googleFont: "Noto+Sans:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Source Sans 3",  group: "Sans Serif", value: "'Source Sans 3', sans-serif",       pdfLib: "Helvetica",  googleFont: "Source+Sans+3:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Work Sans",      group: "Sans Serif", value: "'Work Sans', sans-serif",           pdfLib: "Helvetica",  googleFont: "Work+Sans:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Rubik",          group: "Sans Serif", value: "'Rubik', sans-serif",               pdfLib: "Helvetica",  googleFont: "Rubik:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "DM Sans",        group: "Sans Serif", value: "'DM Sans', sans-serif",             pdfLib: "Helvetica",  googleFont: "DM+Sans:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Ubuntu",         group: "Sans Serif", value: "'Ubuntu', sans-serif",              pdfLib: "Helvetica",  googleFont: "Ubuntu:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Mulish",         group: "Sans Serif", value: "'Mulish', sans-serif",              pdfLib: "Helvetica",  googleFont: "Mulish:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Barlow",         group: "Sans Serif", value: "'Barlow', sans-serif",              pdfLib: "Helvetica",  googleFont: "Barlow:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Fira Sans",      group: "Sans Serif", value: "'Fira Sans', sans-serif",           pdfLib: "Helvetica",  googleFont: "Fira+Sans:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Quicksand",      group: "Sans Serif", value: "'Quicksand', sans-serif",           pdfLib: "Helvetica",  googleFont: "Quicksand:wght@400;700" },

  // ── Serif ──
  { label: "Merriweather",   group: "Serif",      value: "'Merriweather', serif",             pdfLib: "TimesRoman", googleFont: "Merriweather:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Playfair Display",group:"Serif",      value: "'Playfair Display', serif",         pdfLib: "TimesRoman", googleFont: "Playfair+Display:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "PT Serif",       group: "Serif",      value: "'PT Serif', serif",                 pdfLib: "TimesRoman", googleFont: "PT+Serif:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Roboto Slab",    group: "Serif",      value: "'Roboto Slab', serif",              pdfLib: "TimesRoman", googleFont: "Roboto+Slab:wght@400;700" },
  { label: "Lora",           group: "Serif",      value: "'Lora', serif",                     pdfLib: "TimesRoman", googleFont: "Lora:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Bitter",         group: "Serif",      value: "'Bitter', serif",                   pdfLib: "TimesRoman", googleFont: "Bitter:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "EB Garamond",    group: "Serif",      value: "'EB Garamond', serif",              pdfLib: "TimesRoman", googleFont: "EB+Garamond:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Cormorant Garamond", group: "Serif",  value: "'Cormorant Garamond', serif",       pdfLib: "TimesRoman", googleFont: "Cormorant+Garamond:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Crimson Text",   group: "Serif",      value: "'Crimson Text', serif",             pdfLib: "TimesRoman", googleFont: "Crimson+Text:ital,wght@0,400;0,700;1,400;1,700" },

  // ── Monospace ──
  { label: "Source Code Pro",group: "Monospace",  value: "'Source Code Pro', monospace",      pdfLib: "Courier",    googleFont: "Source+Code+Pro:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "JetBrains Mono", group: "Monospace",  value: "'JetBrains Mono', monospace",       pdfLib: "Courier",    googleFont: "JetBrains+Mono:ital,wght@0,400;0,700;1,400;1,700" },
  { label: "Roboto Mono",    group: "Monospace",  value: "'Roboto Mono', monospace",          pdfLib: "Courier",    googleFont: "Roboto+Mono:ital,wght@0,400;0,700;1,400;1,700" },

  // ── Display & Handwriting ──
  { label: "Pacifico",       group: "Display & Handwriting", value: "'Pacifico', cursive",     pdfLib: "Helvetica",  googleFont: "Pacifico" },
  { label: "Dancing Script", group: "Display & Handwriting", value: "'Dancing Script', cursive",pdfLib:"Helvetica",  googleFont: "Dancing+Script:wght@400;700" },
  { label: "Bebas Neue",     group: "Display & Handwriting", value: "'Bebas Neue', sans-serif", pdfLib: "Helvetica",  googleFont: "Bebas+Neue" },
  { label: "Caveat",         group: "Display & Handwriting", value: "'Caveat', cursive",       pdfLib: "Helvetica",  googleFont: "Caveat:wght@400;700" },
  { label: "Lobster",        group: "Display & Handwriting", value: "'Lobster', cursive",      pdfLib: "Helvetica",  googleFont: "Lobster" },
  { label: "Anton",          group: "Display & Handwriting", value: "'Anton', sans-serif",     pdfLib: "Helvetica",  googleFont: "Anton" },
  { label: "Satisfy",        group: "Display & Handwriting", value: "'Satisfy', cursive",      pdfLib: "Helvetica",  googleFont: "Satisfy" },
  { label: "Comfortaa",      group: "Display & Handwriting", value: "'Comfortaa', cursive",    pdfLib: "Helvetica",  googleFont: "Comfortaa:wght@400;700" },
  { label: "Abril Fatface",  group: "Display & Handwriting", value: "'Abril Fatface', serif",  pdfLib: "TimesRoman", googleFont: "Abril+Fatface" },
];

const FONT_SIZES = [8,10,12,14,16,18,20,24,28,32,36,42,48,60,72];

// Added text, images and shapes turn with their page when it is rotated in
// the editor: `rot` = 90/180/270° clockwise in the page view, around the text
// anchor or the box centre. (x, y, w, h) stay the unrotated box.
const rotPt = (px, py, cx, cy, deg) => {
  if (!deg) return { x: px, y: py };
  const r = deg * Math.PI / 180, c = Math.round(Math.cos(r) * 1e9) / 1e9, sn = Math.round(Math.sin(r) * 1e9) / 1e9;
  const dx = px - cx, dy = py - cy;
  return { x: cx + dx * c - dy * sn, y: cy + dx * sn + dy * c };
};
const annPivot = (a) => (a.type === "text" ? { x: a.x, y: a.y } : { x: a.x + a.w / 2, y: a.y + a.h / 2 });
const annRotAttr = (a) => { if (!a.rot) return undefined; const p = annPivot(a); return `rotate(${a.rot} ${p.x} ${p.y})`; };
const annVisBox = (a) => ((a.rot === 90 || a.rot === 270) && a.w != null
  ? { x: a.x + a.w / 2 - a.h / 2, y: a.y + a.h / 2 - a.w / 2, w: a.h, h: a.w }
  : { x: a.x, y: a.y, w: a.w, h: a.h });

/* ──────────────────────────────────────────────
   THEME — light "editorial" palette.
   Paper-white surfaces, ink black, one striking red.
─────────────────────────────────────────────── */
const T = {
  bg:        "var(--bg)",          // workspace
  surface:   "var(--surface)",     // panels / sidebar / cards
  surface2:  "var(--surface2)",    // raised / inputs
  ink:       "var(--ink)",         // bold near-black (light) / near-white (dark) element
  border:    "var(--border)",
  borderUp:  "var(--border-up)",
  hover:     "var(--hover)",
  subtle:    "var(--subtle)",
  text:      "var(--text)",        // primary ink
  dim:       "var(--dim)",         // secondary
  faint:     "var(--faint)",       // tertiary
  faintest:  "var(--faintest)",    // caption / disabled
  accent:    "var(--accent)",      // theme colour
  accentHi:  "var(--accent-hi)",   // hover
  accentBg:  "var(--accent-bg)",
  accentSolid: "var(--accent-solid)", // filled buttons with white text (keeps contrast in dark mode)
  onAccent:  "#FFFFFF",            // text/icons on a filled accent surface
  good:      "var(--good)",
  goodBg:    "var(--good-bg)",
  goodSolid: "var(--good-solid)",
  bad:       "var(--bad)",
  shadow:    "var(--shadow)",
  shadowLg:  "var(--shadow-lg)",
  ui:        "var(--font-ui)",
  mono:      "var(--font-mono)",
};
// Font sizes follow the "Text size" setting and the screen size (see --fs).
const fs = (px) => `calc(${px}px * var(--fs, 1))`;

/* ──────────────────────────────────────────────
   THEMES — light / dark × accent colours, as CSS variables on <html>
   (data-theme, data-accent). Every colour in the UI comes from here.
─────────────────────────────────────────────── */
const ACCENTS = [
  { id: "crimson", label: "Crimson", swatch: "#D81F3F" },
  { id: "violet",  label: "Violet",  swatch: "#7D2AE8" },
  { id: "ocean",   label: "Ocean",   swatch: "#1769E0" },
  { id: "teal",    label: "Teal",    swatch: "#00877F" },
];
const TEXT_SIZES = [
  { id: "s",  label: "Small",       scale: 0.92 },
  { id: "m",  label: "Default",     scale: 1 },
  { id: "l",  label: "Large",       scale: 1.1 },
  { id: "xl", label: "Extra large", scale: 1.22 },
];
const THEME_CSS = `
:root{
  --font-ui:'Inter','IBM Plex Sans','Segoe UI',system-ui,-apple-system,sans-serif;
  --font-mono:'IBM Plex Mono','SF Mono',ui-monospace,Menlo,Consolas,monospace;
  --fs-auto:1; --fs-user:1; --fs:calc(var(--fs-auto) * var(--fs-user));
  --radius:10px; --radius-lg:14px;
  color-scheme:light;
  --bg:#F4F3EF; --surface:#FFFFFF; --surface2:#F2F1EC; --ink:#18181A; --ink-rgb:0,0,0;
  --border:rgba(0,0,0,.10); --border-up:rgba(0,0,0,.16); --hover:rgba(0,0,0,.05); --subtle:rgba(0,0,0,.03);
  --text:#1A1A1C; --dim:#55554F; --faint:#76756E; --faintest:#A7A69F;
  --good:#1F8A53; --good-rgb:31,138,83; --good-bg:rgba(31,138,83,.09);
  --bad:#B01E2E; --bad-rgb:176,30,46;
  --shadow:0 1px 2px rgba(16,16,24,.05),0 1px 4px rgba(16,16,24,.05);
  --shadow-lg:0 14px 36px rgba(16,16,24,.16),0 2px 6px rgba(16,16,24,.08);
  --accent:#D81F3F; --accent-hi:#B0182F; --accent-rgb:216,31,63;
  --accent-grad:linear-gradient(135deg,#E9405A 0%,#C8143A 100%);
  --accent-bg:rgba(var(--accent-rgb),.09);
  --accent-solid:#D81F3F; --good-solid:#1F8A53;
}
:root[data-accent="violet"]{ --accent-solid:#7D2AE8; --accent:#7D2AE8; --accent-hi:#6720C6; --accent-rgb:125,42,232; --accent-grad:linear-gradient(135deg,#00B8C4 0%,#7D2AE8 100%); }
:root[data-accent="ocean"] { --accent-solid:#1769E0; --accent:#1769E0; --accent-hi:#0F55BC; --accent-rgb:23,105,224; --accent-grad:linear-gradient(135deg,#3D8CFF 0%,#1452C4 100%); }
:root[data-accent="teal"]  { --accent-solid:#00877F; --accent:#00877F; --accent-hi:#006E68; --accent-rgb:0,135,127; --accent-grad:linear-gradient(135deg,#17BDAE 0%,#00776F 100%); }
:root[data-theme="dark"]{
  color-scheme:dark;
  --bg:#111215; --surface:#1B1C20; --surface2:#24252B; --ink:#EDEDEA; --ink-rgb:255,255,255;
  --border:rgba(255,255,255,.10); --border-up:rgba(255,255,255,.17); --hover:rgba(255,255,255,.07); --subtle:rgba(255,255,255,.04);
  --text:#EDEDEA; --dim:#BAB9B3; --faint:#8F8E88; --faintest:#66655F;
  --good:#45C483; --good-rgb:69,196,131; --good-bg:rgba(69,196,131,.14);
  --bad:#FF6B6B; --bad-rgb:255,107,107;
  --shadow:0 1px 2px rgba(0,0,0,.45);
  --shadow-lg:0 18px 44px rgba(0,0,0,.6),0 2px 8px rgba(0,0,0,.4);
  --accent:#FF5470; --accent-hi:#FF7A90; --accent-rgb:255,84,112;
  --accent-bg:rgba(var(--accent-rgb),.15);
}
:root[data-theme="dark"][data-accent="violet"]{ --accent:#A77BFF; --accent-hi:#BE9DFF; --accent-rgb:167,123,255; }
:root[data-theme="dark"][data-accent="ocean"] { --accent:#5B9CFF; --accent-hi:#80B3FF; --accent-rgb:91,156,255; }
:root[data-theme="dark"][data-accent="teal"]  { --accent:#2CCBBF; --accent-hi:#5ADBD1; --accent-rgb:44,203,191; }
/* Type follows the screen: a touch larger on big monitors and phones */
@media (min-width:1800px){ :root{ --fs-auto:1.06 } }
@media (min-width:2400px){ :root{ --fs-auto:1.14 } }
@media (max-width:640px) { :root{ --fs-auto:1.04 } }
html,body{ background:var(--bg); color:var(--text); }
.pt-app{ height:100vh; height:100dvh }
*{ box-sizing:border-box }
::selection{ background:rgba(var(--accent-rgb),.22) }
::-webkit-scrollbar{ width:10px; height:10px }
::-webkit-scrollbar-thumb{ background:rgba(var(--ink-rgb),.16); border-radius:10px; border:3px solid transparent; background-clip:padding-box }
::-webkit-scrollbar-thumb:hover{ background-color:rgba(var(--ink-rgb),.28) }
::-webkit-scrollbar-track{ background:transparent }
select,input,textarea{ transition:border-color .2s, box-shadow .2s; color:var(--text) }
select:focus,input:focus,textarea:focus{ border-color:var(--accent)!important; outline:none; box-shadow:0 0 0 3px rgba(var(--accent-rgb),.14) }
option,optgroup{ background:var(--surface); color:var(--text) }
button{ font-family:inherit }
button:focus-visible,a:focus-visible,[role="button"]:focus-visible{ outline:2px solid var(--accent); outline-offset:2px }
input::placeholder,textarea::placeholder{ color:var(--faintest) }
/* Toolbars and buttons (Canva-style: soft, rounded, clear active state) */
.pt-bar{ display:flex; align-items:center; gap:3px; flex-wrap:wrap; background:var(--surface); border:1px solid var(--border); border-radius:var(--radius-lg); padding:5px; box-shadow:var(--shadow) }
.pt-tool{ display:inline-flex; align-items:center; justify-content:center; gap:7px; height:calc(36px * var(--fs)); min-width:calc(36px * var(--fs)); padding:0 calc(12px * var(--fs));
  border:none; border-radius:var(--radius); background:transparent; color:var(--dim); font:500 calc(13px * var(--fs))/1 var(--font-ui); cursor:pointer; white-space:nowrap;
  transition:background .15s,color .15s,box-shadow .15s }
.pt-tool:hover:not(:disabled){ background:var(--hover); color:var(--text) }
.pt-tool[data-on="1"]{ background:var(--accent-bg); color:var(--accent); font-weight:600; box-shadow:inset 0 0 0 1px rgba(var(--accent-rgb),.28) }
.pt-tool:disabled{ color:var(--faintest); cursor:not-allowed }
.pt-tool.icon{ padding:0 }
.pt-tool.danger{ color:var(--bad) } .pt-tool.danger:hover{ background:rgba(var(--bad-rgb),.1); color:var(--bad) }
.pt-sep{ width:1px; height:calc(22px * var(--fs)); background:var(--border); margin:0 4px; flex-shrink:0 }
.pt-btn{ display:inline-flex; align-items:center; justify-content:center; gap:7px; height:calc(36px * var(--fs)); padding:0 calc(14px * var(--fs)); border-radius:var(--radius);
  border:1px solid var(--border-up); background:var(--surface); color:var(--text); font:500 calc(13px * var(--fs))/1 var(--font-ui); cursor:pointer; white-space:nowrap; transition:background .15s,border-color .15s,filter .15s,transform .06s }
.pt-btn:hover:not(:disabled){ background:var(--hover) }
.pt-btn:active:not(:disabled){ transform:translateY(1px) }
.pt-btn:disabled{ opacity:.55; cursor:not-allowed }
.pt-btn.primary{ background:var(--accent-grad); color:#fff; border:none; font-weight:600; box-shadow:0 1px 2px rgba(var(--accent-rgb),.3),0 6px 16px rgba(var(--accent-rgb),.22) }
.pt-btn.primary:hover:not(:disabled){ background:var(--accent-grad); filter:brightness(1.07) }
.pt-btn.lg{ height:calc(44px * var(--fs)); padding:0 calc(20px * var(--fs)); font-size:calc(14px * var(--fs)); border-radius:12px }
.pt-card{ background:var(--surface); border:1px solid var(--border); border-radius:var(--radius-lg); box-shadow:var(--shadow) }
.pt-menu{ background:var(--surface); border:1px solid var(--border-up); border-radius:12px; box-shadow:var(--shadow-lg); padding:6px }
.pt-seg{ display:flex; gap:3px; padding:3px; border-radius:11px; background:var(--subtle); border:1px solid var(--border) }
.pt-seg > button{ flex:1; display:inline-flex; align-items:center; justify-content:center; gap:6px; height:calc(32px * var(--fs)); padding:0 10px; border:none; border-radius:8px;
  background:transparent; color:var(--dim); font:500 calc(12.5px * var(--fs))/1 var(--font-ui); cursor:pointer; white-space:nowrap }
.pt-seg > button:hover{ color:var(--text) }
.pt-seg > button[data-on="1"]{ background:var(--surface); color:var(--text); font-weight:600; box-shadow:var(--shadow) }
/* Sidebar */
.pt-nav{ display:flex; align-items:center; gap:11px; width:100%; padding:0 12px; height:calc(40px * var(--fs)); border:none; border-radius:var(--radius);
  background:transparent; color:var(--dim); font:450 calc(13.5px * var(--fs))/1.1 var(--font-ui); cursor:pointer; text-align:left; transition:background .15s,color .15s }
.pt-nav:hover{ background:var(--hover); color:var(--text) }
.pt-nav[data-on="1"]{ background:var(--accent-bg); color:var(--text); font-weight:600 }
.pt-nav .ic{ display:flex; align-items:center; justify-content:center; width:calc(30px * var(--fs)); height:calc(30px * var(--fs)); border-radius:8px; color:var(--faint); flex-shrink:0; transition:background .15s,color .15s }
.pt-nav[data-on="1"] .ic{ background:var(--accent-grad); color:#fff; box-shadow:0 2px 8px rgba(var(--accent-rgb),.3) }
.pt-rail{ display:flex; flex-direction:column; align-items:center; justify-content:center; gap:5px; width:100%; padding:8px 2px; border:none; border-radius:12px; background:transparent; color:var(--dim);
  font:500 calc(10.5px * var(--fs))/1.15 var(--font-ui); cursor:pointer; text-align:center; transition:background .15s,color .15s }
.pt-rail:hover{ background:var(--hover); color:var(--text) }
.pt-rail .ic{ display:flex; align-items:center; justify-content:center; width:calc(38px * var(--fs)); height:calc(38px * var(--fs)); border-radius:11px; color:var(--faint); transition:background .15s,color .15s }
.pt-rail[data-on="1"]{ color:var(--text); font-weight:600 }
.pt-rail[data-on="1"] .ic{ background:var(--accent-grad); color:#fff; box-shadow:0 3px 10px rgba(var(--accent-rgb),.32) }
@keyframes slideIn{from{opacity:0;transform:translateY(-5px)}to{opacity:1;transform:translateY(0)}}
@keyframes drawerIn{from{transform:translateX(-102%)}to{transform:translateX(0)}}
@keyframes drawerInR{from{transform:translateX(102%)}to{transform:translateX(0)}}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
@media (prefers-reduced-motion: reduce){ *{ animation-duration:.01ms!important; transition-duration:.01ms!important } }
`;

// Viewport width (re-renders on resize) — drives the responsive layout.
function useViewportWidth() {
  const [w, setW] = useState(() => (typeof window !== "undefined" ? window.innerWidth : 1280));
  useEffect(() => {
    let raf = 0;
    const on = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setW(window.innerWidth)); };
    window.addEventListener("resize", on);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", on); };
  }, []);
  return w;
}
// Width of an element (ResizeObserver).
function useElementWidth(ref, fallback = 1200) {
  const [w, setW] = useState(fallback);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth || fallback);
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  });
  return w;
}

/* ──────────────────────────────────────────────
   ICON — monoline SVG set (currentColor, no fill).
   Replaces emoji so the toolbar reads as one family.
─────────────────────────────────────────────── */
const ICON_PATHS = {
  editor:    '<path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M14 6l4 4"/>',
  merge:     '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  split:     '<circle cx="6" cy="6" r="2.4"/><circle cx="6" cy="18" r="2.4"/><path d="M8.2 7.4 20 16.6M8.2 16.6 20 7.4"/>',
  rotate:    '<path d="M20.5 12a8.5 8.5 0 1 1-2.4-5.9"/><path d="M20.5 4v4h-4"/>',
  rotateL:   '<path d="M3.5 12a8.5 8.5 0 1 0 2.4-5.9"/><path d="M3.5 4v4h4"/>',
  img2pdf:   '<rect x="3" y="4" width="18" height="14" rx="2"/><circle cx="8.2" cy="9" r="1.4"/><path d="M21 14.5 16 10 6.5 18.5"/><path d="M12 21h0"/>',
  pdf2img:   '<path d="M13 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V9Z"/><path d="M13 3v6h6"/><path d="M9 17l2-2.2 1.6 1.6L15 13"/>',
  translate: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
  extract:   '<path d="M13 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V9Z"/><path d="M13 3v6h6"/><path d="M9 13h6M9 16.5h4"/>',
  chevL:     '<path d="M14.5 18 8.5 12l6-6"/>',
  chevR:     '<path d="M9.5 6 15.5 12l-6 6"/>',
  chevD:     '<path d="M6 9.5 12 15.5l6-6"/>',
  download:  '<path d="M12 4v11"/><path d="M7.5 10.5 12 15l4.5-4.5"/><path d="M5 20h14"/>',
  close:     '<path d="M6 6l12 12M18 6 6 18"/>',
  alert:     '<path d="M12 4 21 19H3Z"/><path d="M12 10v4"/><path d="M12 17h0"/>',
  plus:      '<path d="M12 5v14M5 12h14"/>',
  image:     '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/>',
  file:      '<path d="M13 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V9Z"/><path d="M13 3v6h6"/>',
  trash:     '<path d="M4 7h16"/><path d="M9 7V4.5A.5.5 0 0 1 9.5 4h5a.5.5 0 0 1 .5.5V7"/><path d="M6.5 7 7.5 20h9l1-13"/>',
  undo:      '<path d="M9 7 4 12l5 5"/><path d="M4 12h11a4.5 4.5 0 0 1 0 9h-2"/>',
  redo:      '<path d="M15 7l5 5-5 5"/><path d="M20 12H9a4.5 4.5 0 0 0 0 9h2"/>',
  pen:       '<path d="M3 21c3.2 0 5.2-1 7-3l8.5-8.5-4-4L6 14c-2 1.8-3 3.8-3 7Z"/><path d="M14.5 5.5l4 4"/>',
  lock:      '<rect x="5" y="11" width="14" height="9" rx="1.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>',
  check:     '<path d="M5 12.5 10 17l9-10"/>',
  spinner:   '<path d="M12 3a9 9 0 1 0 9 9" />',
  comment:   '<path d="M5 4h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-4.5 4v-4H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/><path d="M7.5 8.5h9M7.5 12h6"/>',
  zoomIn:    '<circle cx="11" cy="11" r="7"/><path d="M16 16l4 4M11 8v6M8 11h6"/>',
  zoomOut:   '<circle cx="11" cy="11" r="7"/><path d="M16 16l4 4M8 11h6"/>',
  type:      '<path d="M4 6V4.5h16V6"/><path d="M12 4.5v15"/><path d="M9 19.5h6"/>',
  square:    '<rect x="4" y="4" width="16" height="16" rx="2"/>',
  cursor:    '<path d="M5 3l5.5 16.5 2.6-6.8 6.9-2.6Z"/>',
  marker:    '<path d="M4 20h16"/><path d="M14.5 5.5l4 4-8.5 8.5-5 1 1-5Z"/>',
  word:      '<path d="M13 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V9Z"/><path d="M13 3v6h6"/><path d="M8.3 12.5l1.1 4 1.3-3 1.3 3 1.1-4"/>',
  swap:      '<path d="M7 4 3.5 7.5 7 11"/><path d="M3.5 7.5H16"/><path d="M17 20l3.5-3.5L17 13"/><path d="M20.5 16.5H8"/>',
  sun:       '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/>',
  moon:      '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z"/>',
  monitor:   '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16v4"/>',
  palette:   '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4C21 6.6 17 3 12 3Z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10.5" cy="7.2" r="1.2"/><circle cx="15.5" cy="7.5" r="1.2"/>',
  menu:      '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
  textSize:  '<path d="M3 18 7.5 7l4.5 11M4.6 14.2h5.8"/><path d="M14 18l3-7.5 3 7.5M15 15.6h4"/>',
  panel:     '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M15 4v16"/>',
  settings:  '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/>',
  eraser:    '<path d="M8.5 20H20"/><path d="M4.6 15.4 13.9 6.1a2 2 0 0 1 2.8 0l3.2 3.2a2 2 0 0 1 0 2.8L12 20H9.2l-4.6-4.6Z"/><path d="M9.5 10.5l5 5"/>',
  shapes:    '<circle cx="7.5" cy="7.5" r="4"/><rect x="12.5" y="12.5" width="8" height="8" rx="1.2"/><path d="M17 3.5l3.5 6h-7Z"/>',
};
function Icon({ name, size = 18, stroke = 1.75, style }) {
  const d = ICON_PATHS[name];
  if (!d) return null;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round"
      style={{ display:"block", flexShrink:0, width:`calc(${size}px * var(--fs, 1))`, height:`calc(${size}px * var(--fs, 1))`, ...style }}
      dangerouslySetInnerHTML={{ __html: d }} />
  );
}

const SHAPES = [
  { id:"rect",      label:"Rectangle",    icon:"▭"         },
  { id:"circle",    label:"Circle",       icon:"○"            },
  { id:"triangle",  label:"Triangle",     icon:"△"          },
  { id:"arrow",     label:"Arrow →",      icon:"→"       },
  { id:"arrowUp",   label:"Arrow ↑",      icon:"↑"         },
  { id:"star",      label:"Star",         icon:"★"              },
  { id:"diamond",   label:"Diamond",      icon:"◇"           },
  { id:"line",      label:"Line",         icon:"╱"              },
  { id:"dblArrow",  label:"Double Arrow", icon:"↔" },
  { id:"callout",   label:"Callout",      icon:"❝"           },
  { id:"checkmark", label:"Checkmark",    icon:"✓"             },
  { id:"cross",     label:"Cross",        icon:"✕"                 },
];

/* Greek letters & common science/math symbols, for the Markers symbol picker.
   Inserted as rendered images so they export to PDF regardless of font. */
const SCIENCE_SYMBOLS = [
  "α","β","γ","δ","ε","ζ","η","θ","ι","κ","λ","μ",
  "ν","ξ","ο","π","ρ","σ","τ","υ","φ","χ","ψ","ω",
  "Γ","Δ","Θ","Λ","Ξ","Π","Σ","Φ","Ψ","Ω",
  "∑","∏","∫","√","∞","∂","∇","±","×","÷","·","≈",
  "≤","≥","≠","≡","→","←","⇒","⇌","°","′","″","ℏ",
];

function parsePageRanges(input, totalPages) {
  if (!input || !input.trim()) return Array.from({ length: totalPages }, (_, i) => i);
  const pages = new Set();
  input.split(",").forEach(part => {
    part = part.trim();
    if (part.includes("-")) {
      const [s, e] = part.split("-").map(Number);
      for (let i = s; i <= Math.min(e, totalPages); i++) pages.add(i - 1);
    } else {
      const n = parseInt(part);
      if (!isNaN(n) && n >= 1 && n <= totalPages) pages.add(n - 1);
    }
  });
  return [...pages].sort((a, b) => a - b);
}

function FileChip({ file, index, total, onRemove, onDragStart, onDragOver, onDrop, isDragOver }) {
  const isImage = file.type?.startsWith("image/") || /\.(jpe?g|png|gif|webp|bmp)$/i.test(file.name);
  const [thumb, setThumb] = useState(null);
  useEffect(() => {
    if (!isImage) return;
    const url = URL.createObjectURL(file);
    setThumb(url);
    return () => URL.revokeObjectURL(url);
  }, [file, isImage]);

  return (
    <div draggable={true}
      onDragStart={() => onDragStart(index)}
      onDragOver={e => { e.preventDefault(); onDragOver(index); }}
      onDrop={() => onDrop(index)}
      style={{
        display:"flex", alignItems:"center", gap:"10px",
        background: isDragOver ? "rgba(var(--accent-rgb),.12)" : "rgba(var(--ink-rgb),.05)",
        border:`1px solid ${isDragOver ? "var(--accent)" : "rgba(var(--ink-rgb),.12)"}`,
        borderRadius:"10px", padding:"10px 14px", cursor:"grab", transition:"all .15s", userSelect:"none",
      }}>
      <span style={{ color:T.faintest, fontSize:fs(15), letterSpacing:"-2px", lineHeight:1 }}>⋮⋮</span>
      {isImage && thumb
        ? <img src={thumb} alt="" style={{ width:"30px", height:"30px", objectFit:"cover", borderRadius:"5px", border:`1px solid ${T.borderUp}` }}/>
        : <span style={{ color:T.faint, display:"flex" }}><Icon name="file" size={18}/></span>}
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ color:T.text, fontSize:fs(13), fontWeight:500, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{file.name}</div>
        <div style={{ color:T.dim, fontSize:fs(11), fontFamily:T.mono }}>{(file.size/1024).toFixed(1)} KB</div>
      </div>
      <span style={{ color:T.dim, fontSize:fs(11), background:"rgba(var(--ink-rgb),.05)", padding:"2px 8px", borderRadius:"6px", fontFamily:T.mono }}>{index+1}/{total}</span>
      <button onClick={() => onRemove(index)} onMouseDown={e => e.stopPropagation()}
        style={{ display:"flex", background:"none", border:"none", color:T.faint, cursor:"pointer", padding:"2px" }}
        onMouseEnter={e=>e.currentTarget.style.color=T.bad} onMouseLeave={e=>e.currentTarget.style.color=T.faint}><Icon name="close" size={15}/></button>
    </div>
  );
}

/* ══════════════════════════════════════════
   TEXT INPUT MODAL — rendered outside canvas
══════════════════════════════════════════ */
// Symbols & markers for notes and text (all covered by the bundled DejaVu Sans,
// so they also export into the PDF).
const NOTE_SYMBOL_GROUPS = [
  { id: "greek",  label: "αβγ", title: "Greek letters",  chars: "α β γ δ ε ζ η θ ι κ λ μ ν ξ π ρ σ τ υ φ χ ψ ω Γ Δ Θ Λ Ξ Π Σ Φ Ψ Ω" },
  { id: "math",   label: "∑√±", title: "Math",           chars: "± × ÷ · ≈ ≠ ≡ ≤ ≥ ≪ ≫ ∝ ∞ ∑ ∏ ∫ ∮ √ ∂ ∇ ∈ ∉ ⊂ ⊆ ∪ ∩ ∀ ∃ ∅ ° ′ ″ ℏ Å ‰" },
  { id: "arrows", label: "→⇒",  title: "Arrows",         chars: "→ ← ↑ ↓ ↔ ↕ ⇒ ⇐ ⇔ ⇌ ↗ ↘ ⟶ ↦ ↺ ↻" },
  { id: "marks",  label: "✓★",  title: "Marker symbols", chars: "✓ ✔ ✗ ✘ ★ ☆ ● ○ ■ □ ▲ △ ▶ ◆ ◇ ⚠ ☐ ☑ ☒ • ※ ✎ ♦ ♥ ☞ ⚑" },
  { id: "script", label: "x²",  title: "Super/subscript", chars: "⁰ ¹ ² ³ ⁴ ⁵ ⁶ ⁷ ⁸ ⁹ ⁺ ⁻ ⁿ ₀ ₁ ₂ ₃ ₄ ₅ ₆ ₇ ₈ ₉ ₊ ₋ ₙ ₓ" },
].map(g => ({ ...g, chars: g.chars.split(" ") }));

// Insert `ch` at the caret of a textarea/input and keep typing from there.
function insertAtCaret(el, value, ch, setValue) {
  const v = value || "";
  const a = el && typeof el.selectionStart === "number" ? el.selectionStart : v.length;
  const b = el && typeof el.selectionEnd === "number" ? el.selectionEnd : v.length;
  // Commit synchronously, then place the caret right after the symbol, so even
  // very fast typing continues at the right spot.
  flushSync(() => setValue(v.slice(0, a) + ch + v.slice(b)));
  if (el) { el.focus(); try { el.setSelectionRange(a + ch.length, a + ch.length); } catch (_) {} }
}

// Compact symbol/marker palette. Buttons never take focus, so the caret stays
// in the text box being edited.
function SymbolBar({ onPick }) {
  const [group, setGroup] = useState(null);
  const g = NOTE_SYMBOL_GROUPS.find(x => x.id === group);
  const keep = (e) => e.preventDefault();
  return (
    <div>
      <div style={{ display:"flex", alignItems:"center", gap:"4px", flexWrap:"wrap" }}>
        <span style={{ fontSize:fs(11), color:T.faint, marginRight:"2px" }}>Insert</span>
        {NOTE_SYMBOL_GROUPS.map(x => (
          <button key={x.id} type="button" title={x.title} onMouseDown={keep} onClick={() => setGroup(group === x.id ? null : x.id)}
            style={{ padding:"3px 8px", borderRadius:"6px", border:`1px solid ${group === x.id ? T.accent : T.border}`, background: group === x.id ? T.accentBg : "var(--surface)",
              color: group === x.id ? T.accent : T.dim, cursor:"pointer", fontSize:fs(12.5), fontFamily:"'DejaVu Sans', 'Segoe UI Symbol', 'Times New Roman', serif", lineHeight:1.3 }}>{x.label}</button>
        ))}
      </div>
      {g && (
        <div style={{ display:"grid", gridTemplateColumns:"repeat(10, 1fr)", gap:"3px", marginTop:"6px", padding:"6px", border:`1px solid ${T.border}`, borderRadius:"8px", background:"rgba(var(--ink-rgb),.02)" }}>
          {g.chars.map(ch => (
            <button key={ch} type="button" title={`Insert ${ch}`} onMouseDown={keep} onClick={() => onPick(ch)}
              style={{ height:"24px", display:"flex", alignItems:"center", justifyContent:"center", border:`1px solid ${T.border}`, borderRadius:"5px", background:"var(--surface)",
                color:T.text, cursor:"pointer", fontSize:fs(14), padding:0, fontFamily:"'DejaVu Sans', 'Segoe UI Symbol', 'Cambria Math', 'Times New Roman', serif" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = T.accent; e.currentTarget.style.background = T.accentBg; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = "var(--surface)"; }}>{ch}</button>
          ))}
        </div>
      )}
    </div>
  );
}

function TextInputModal({ ann, textInput, setTextInput, onConfirm, onCancel }) {
  const inputRef = useRef();
  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 30); }, []);

  return (
    <div style={{
      position:"fixed", inset:0, zIndex:1000,
      display:"flex", alignItems:"center", justifyContent:"center",
      background:"rgba(0,0,0,.55)", backdropFilter:"blur(2px)", WebkitBackdropFilter:"blur(2px)",
    }} onMouseDown={e => { if (e.target === e.currentTarget) onCancel(); }}>
      <div style={{
        background:"var(--surface)", border:"1px solid rgba(var(--accent-rgb),.4)",
        borderRadius:"14px", padding:"24px", width:"420px", boxShadow:"0 24px 60px rgba(0,0,0,.6)",
      }}>
        <div style={{ fontSize:fs(13), color:"var(--accent)", fontWeight:700, letterSpacing:".06em", marginBottom:"16px" }}>
          ADD TEXT
        </div>

        {/* Live preview — on white, as it will look on the page */}
        <div style={{
          background:"#FFFFFF", border:`1px solid ${T.border}`,
          borderRadius:"8px", padding:"12px 14px", marginBottom:"14px", minHeight:"48px",
          fontFamily: ann.fontFamily, fontSize: ann.fontSize+"px",
          color: ann.color, fontWeight: ann.bold?"bold":"normal",
          fontStyle: ann.italic?"italic":"normal",
          textDecoration: ann.underline?"underline":"none",
          wordBreak:"break-word",
        }}>
          {textInput || <span style={{ color:"#A7A69F", fontStyle:"italic", fontSize:fs(13), fontFamily:"inherit" }}>Preview…</span>}
        </div>

        <textarea
          ref={inputRef}
          value={textInput}
          onChange={e => setTextInput(e.target.value)}
          onKeyDown={e => { if (e.key==="Enter" && !e.shiftKey) { e.preventDefault(); onConfirm(); } if (e.key==="Escape") onCancel(); }}
          rows={3}
          placeholder="Type your text here… (Enter to confirm, Shift+Enter for new line)"
          style={{
            width:"100%", padding:"10px 12px", borderRadius:"8px",
            background:"rgba(var(--ink-rgb),.05)", border:"1px solid rgba(var(--ink-rgb),.16)",
            color:"var(--text)", fontSize:fs(14), fontFamily:"inherit", outline:"none",
            resize:"vertical", lineHeight:1.5, marginBottom:"8px",
          }}
        />
        <div style={{ marginBottom:"14px" }}>
          <SymbolBar onPick={ch => insertAtCaret(inputRef.current, textInput, ch, setTextInput)}/>
        </div>

        <div style={{ display:"flex", gap:"8px", justifyContent:"flex-end" }}>
          <button onClick={onCancel} style={{
            padding:"8px 18px", borderRadius:"8px", border:"1px solid rgba(var(--ink-rgb),.12)",
            background:"transparent", color:"var(--faint)", cursor:"pointer", fontSize:fs(13), fontFamily:"inherit",
          }}>Cancel</button>
          <button onClick={onConfirm} style={{
            padding:"8px 20px", borderRadius:"8px", border:"none",
            background:T.accentSolid,
            color:"#FFFFFF", cursor:"pointer", fontSize:fs(13), fontWeight:700, fontFamily:"inherit",
          }}>Add Text ↵</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   SIGNATURE MODAL
══════════════════════════════════════════ */
/* Cursive fonts offered for auto-generated (typed) signatures */
const SIG_FONTS = [
  { label: "Flowing",   value: "'Dancing Script', cursive", gf: "Dancing+Script:wght@600" },
  { label: "Elegant",   value: "'Great Vibes', cursive",    gf: "Great+Vibes" },
  { label: "Casual",    value: "'Sacramento', cursive",     gf: "Sacramento" },
  { label: "Formal",    value: "'Allura', cursive",         gf: "Allura" },
  { label: "Brush",     value: "'Alex Brush', cursive",     gf: "Alex+Brush" },
  { label: "Relaxed",   value: "'Satisfy', cursive",        gf: "Satisfy" },
  { label: "Note",      value: "'Caveat', cursive",         gf: "Caveat:wght@600" },
  { label: "Round",     value: "'Pacifico', cursive",       gf: "Pacifico" },
];

function SignatureModal({ onConfirm, onCancel }) {
  const canvasRef  = useRef();
  const strokesRef = useRef([]);        // array of strokes; each stroke = array of {x,y} in CSS px
  const curRef     = useRef(null);      // stroke currently being drawn
  const dprRef     = useRef(1);
  const sizeRef    = useRef({ w: 400, h: 180 });
  const drawingRef = useRef(false);
  const [inkColor, setInkColor] = useState("#101a4a");
  const [inkWidth, setInkWidth] = useState(2.5);
  const [hasStrokes, setHasStrokes] = useState(false);

  // ── Auto-generated (typed) signature ──
  const [mode, setMode]         = useState("draw");   // "draw" | "type"
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName]   = useState("");
  const [sigFont, setSigFont]     = useState(SIG_FONTS[0].value);
  const [fontsReady, setFontsReady] = useState(false);
  const fullName = `${firstName} ${lastName}`.trim();

  // Load the cursive fonts once
  useEffect(() => {
    const id = "sig-fonts-link";
    if (!document.getElementById(id)) {
      const link = document.createElement("link");
      link.id = id; link.rel = "stylesheet";
      link.href = "https://fonts.googleapis.com/css2?" +
        SIG_FONTS.map(f => `family=${f.gf}`).join("&") + "&display=swap";
      document.head.appendChild(link);
    }
    if (document.fonts?.ready) document.fonts.ready.then(() => setFontsReady(true));
    else setFontsReady(true);
  }, []);

  // Render the typed name in the chosen cursive font -> transparent, cropped, hi-res PNG
  const exportTyped = async () => {
    if (!fullName) return;
    const famName = sigFont.split(",")[0].replace(/'/g, "");  // e.g. Great Vibes
    const fontSize = 130;
    try { if (document.fonts?.load) await document.fonts.load(`${fontSize}px "${famName}"`); } catch (_) {}

    const meas = document.createElement("canvas").getContext("2d");
    meas.font = `${fontSize}px ${sigFont}`;
    const m = meas.measureText(fullName);
    const asc = m.actualBoundingBoxAscent  || fontSize * 0.75;
    const desc = m.actualBoundingBoxDescent || fontSize * 0.35;
    const padX = fontSize * 0.25, padY = fontSize * 0.2;
    const w = Math.ceil(m.width + padX * 2);
    const h = Math.ceil(asc + desc + padY * 2);

    const EXPORT = 3;
    const off = document.createElement("canvas");
    off.width = Math.round(w * EXPORT); off.height = Math.round(h * EXPORT);
    const ctx = off.getContext("2d");
    ctx.scale(EXPORT, EXPORT);
    ctx.fillStyle = inkColor;
    ctx.font = `${fontSize}px ${sigFont}`;
    ctx.textBaseline = "alphabetic";
    ctx.fillText(fullName, padX, padY + asc);
    onConfirm({ dataUrl: off.toDataURL("image/png"), ratio: w / h });
  };

  // Draw the white board + baseline guide (display only — never exported)
  const paintBackground = (ctx, w, h) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(0,0,0,.07)";
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(24, h * 0.72); ctx.lineTo(w - 24, h * 0.72); ctx.stroke();
    // small "×" hint at the left of the baseline
    ctx.strokeStyle = "rgba(0,0,0,.14)";
    ctx.beginPath();
    ctx.moveTo(30, h * 0.72 - 5); ctx.lineTo(36, h * 0.72 + 1);
    ctx.moveTo(36, h * 0.72 - 5); ctx.lineTo(30, h * 0.72 + 1);
    ctx.stroke();
  };

  // Smooth a single stroke with quadratic curves through the midpoints
  const strokePath = (ctx, pts, width, color) => {
    if (!pts.length) return;
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (pts.length === 1) {
      ctx.beginPath(); ctx.arc(pts[0].x, pts[0].y, width / 2, 0, Math.PI * 2); ctx.fill();
      return;
    }
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length - 1; i++) {
      const midX = (pts[i].x + pts[i + 1].x) / 2;
      const midY = (pts[i].y + pts[i + 1].y) / 2;
      ctx.quadraticCurveTo(pts[i].x, pts[i].y, midX, midY);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last.x, last.y);
    ctx.stroke();
  };

  // Repaint everything
  const redraw = () => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { w, h } = sizeRef.current;
    paintBackground(ctx, w, h);
    strokesRef.current.forEach(s => strokePath(ctx, s.pts, s.width, s.color));
    if (curRef.current) strokePath(ctx, curRef.current.pts, curRef.current.width, curRef.current.color);
  };

  // High-DPI setup: match the backing store to the displayed size × devicePixelRatio
  useEffect(() => {
    const cvs = canvasRef.current;
    if (!cvs) return;
    const setup = () => {
      const rect = cvs.getBoundingClientRect();
      const dpr = Math.max(window.devicePixelRatio || 1, 2);  // at least 2× for crispness
      dprRef.current = dpr;
      sizeRef.current = { w: rect.width, h: rect.height };
      cvs.width  = Math.round(rect.width  * dpr);
      cvs.height = Math.round(rect.height * dpr);
      const ctx = cvs.getContext("2d");
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);  // draw in CSS px, render at device res
      redraw();
    };
    setup();
    window.addEventListener("resize", setup);
    return () => window.removeEventListener("resize", setup);
  }, []);

  const getPos = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    const src = e.touches ? e.touches[0] : e;
    return { x: src.clientX - r.left, y: src.clientY - r.top };
  };

  const startDraw = (e) => {
    e.preventDefault();
    drawingRef.current = true;
    curRef.current = { pts: [getPos(e)], width: inkWidth, color: inkColor };
    setHasStrokes(true);
    redraw();
  };

  const draw = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    const p = getPos(e);
    const cur = curRef.current;
    const last = cur.pts[cur.pts.length - 1];
    // ignore micro-jitter for a cleaner line
    if (last && Math.hypot(p.x - last.x, p.y - last.y) < 1.1) return;
    cur.pts.push(p);
    redraw();
  };

  const endDraw = (e) => {
    if (!drawingRef.current) return;
    e.preventDefault();
    drawingRef.current = false;
    if (curRef.current && curRef.current.pts.length) strokesRef.current.push(curRef.current);
    curRef.current = null;
    redraw();
  };

  const clear = () => {
    strokesRef.current = [];
    curRef.current = null;
    setHasStrokes(false);
    redraw();
  };

  const undoStroke = () => {
    strokesRef.current.pop();
    setHasStrokes(strokesRef.current.length > 0);
    redraw();
  };

  // Export: transparent, cropped tight to the ink, rendered at high resolution
  const confirm = () => {
    const all = strokesRef.current.flatMap(s => s.pts);
    if (!all.length) return;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity, maxW = 0;
    strokesRef.current.forEach(s => s.pts.forEach(p => {
      minX = Math.min(minX, p.x); minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x); maxY = Math.max(maxY, p.y);
      maxW = Math.max(maxW, s.width);
    }));
    const pad = maxW + 6;
    minX -= pad; minY -= pad; maxX += pad; maxY += pad;
    const bw = Math.max(1, maxX - minX), bh = Math.max(1, maxY - minY);

    const EXPORT = 4;  // 4× for crisp placement/zoom in the PDF
    const off = document.createElement("canvas");
    off.width = Math.round(bw * EXPORT);
    off.height = Math.round(bh * EXPORT);
    const octx = off.getContext("2d");
    octx.setTransform(EXPORT, 0, 0, EXPORT, -minX * EXPORT, -minY * EXPORT);
    strokesRef.current.forEach(s => strokePath(octx, s.pts, s.width, s.color));

    onConfirm({ dataUrl: off.toDataURL("image/png"), ratio: bw / bh });
  };

  return (
    <div style={{
      position:"fixed", inset:0, zIndex:1000,
      display:"flex", alignItems:"center", justifyContent:"center",
      background:"rgba(0,0,0,.6)", backdropFilter:"blur(2px)", WebkitBackdropFilter:"blur(2px)",
    }} onMouseDown={e => { if (e.target === e.currentTarget) onCancel(); }}>
      <div style={{
        background:"var(--surface)", border:"1px solid rgba(var(--ink-rgb),.12)",
        borderRadius:"14px", padding:"22px", width:"460px",
        boxShadow:"0 24px 60px rgba(0,0,0,.7)",
      }}>
        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"12px" }}>
          <div style={{ display:"flex", alignItems:"center", gap:"8px", fontSize:fs(12), color:T.accent, fontWeight:600, letterSpacing:".08em" }}><Icon name="pen" size={15}/>SIGNATURE</div>
          <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
            <label style={{ fontSize:fs(11), color:T.faint }}>Ink</label>
            <input type="color" value={inkColor} onChange={e => setInkColor(e.target.value)}
              style={{ width:"26px", height:"26px", border:`1px solid ${T.borderUp}`, borderRadius:"5px", background:"none", cursor:"pointer", padding:"2px" }}/>
            {mode === "draw" && <>
              <label style={{ fontSize:fs(11), color:T.faint }}>Width</label>
              <input type="range" min={1} max={7} step={0.5} value={inkWidth} onChange={e => setInkWidth(+e.target.value)}
                style={{ width:"70px", accentColor:T.accent }}/>
              <span style={{ fontSize:fs(11), color:T.dim, minWidth:"22px", fontFamily:T.mono }}>{inkWidth}px</span>
            </>}
          </div>
        </div>

        {/* Mode toggle */}
        <div style={{ display:"flex", gap:"4px", padding:"3px", background:"rgba(var(--ink-rgb),.04)", borderRadius:"9px", marginBottom:"12px" }}>
          {[{id:"draw",label:"Draw",icon:"pen"},{id:"type",label:"Type name",icon:"type"}].map(t => (
            <button key={t.id} onClick={() => setMode(t.id)} style={{
              flex:1, display:"flex", alignItems:"center", justifyContent:"center", gap:"7px",
              padding:"8px", borderRadius:"7px", border:"none", cursor:"pointer",
              background: mode===t.id ? "var(--surface)" : "transparent",
              color: mode===t.id ? T.text : T.faint,
              fontSize:fs(12.5), fontWeight:600, fontFamily:T.ui,
              boxShadow: mode===t.id ? "0 1px 2px rgba(0,0,0,.10)" : "none", transition:"all .15s",
            }}><Icon name={t.icon} size={14}/>{t.label}</button>
          ))}
        </div>

        {/* DRAW mode */}
        {mode === "draw" && (
          <div style={{ position:"relative", borderRadius:"10px", overflow:"hidden", border:`1.5px solid ${T.border}`, marginBottom:"12px", cursor:"crosshair", background:"#FFFFFF" }}>
            <canvas ref={canvasRef}
              style={{ display:"block", width:"100%", height:"190px", touchAction:"none" }}
              onMouseDown={startDraw} onMouseMove={draw} onMouseUp={endDraw} onMouseLeave={endDraw}
              onTouchStart={startDraw} onTouchMove={draw} onTouchEnd={endDraw}/>
            {!hasStrokes && (
              <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", pointerEvents:"none" }}>
                <span style={{ fontSize:fs(13), color:"rgba(0,0,0,.3)" }}>Draw your signature here</span>
              </div>
            )}
          </div>
        )}

        {/* TYPE mode — auto-generate from name */}
        {mode === "type" && (
          <div style={{ marginBottom:"12px" }}>
            <div style={{ display:"flex", gap:"8px", marginBottom:"12px" }}>
              <input value={firstName} onChange={e => setFirstName(e.target.value)} placeholder="Name"
                style={{ flex:1, padding:"9px 12px", borderRadius:"8px", background:"rgba(var(--ink-rgb),.04)", border:`1px solid ${T.border}`, color:T.text, fontSize:fs(13), fontFamily:T.ui, outline:"none" }}/>
              <input value={lastName} onChange={e => setLastName(e.target.value)} placeholder="Surname"
                style={{ flex:1, padding:"9px 12px", borderRadius:"8px", background:"rgba(var(--ink-rgb),.04)", border:`1px solid ${T.border}`, color:T.text, fontSize:fs(13), fontFamily:T.ui, outline:"none" }}/>
            </div>

            {/* Live preview of the selected style */}
            <div style={{ height:"96px", borderRadius:"10px", border:`1.5px solid ${T.border}`, background:"#FFFFFF", display:"flex", alignItems:"center", justifyContent:"center", overflow:"hidden", marginBottom:"12px" }}>
              <span style={{ fontFamily:sigFont, fontSize:fs(46), color:inkColor, lineHeight:1, padding:"0 16px", whiteSpace:"nowrap" }}>
                {fullName || <span style={{ color:"rgba(0,0,0,.25)" }}>Your signature</span>}
              </span>
            </div>

            {/* Style picker */}
            <div style={{ fontSize:fs(10), letterSpacing:".12em", color:T.faint, textTransform:"uppercase", marginBottom:"7px" }}>Signature style</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"7px", maxHeight:"150px", overflowY:"auto" }}>
              {SIG_FONTS.map(f => (
                <button key={f.value} onClick={() => setSigFont(f.value)} style={{
                  display:"flex", alignItems:"center", justifyContent:"space-between", gap:"8px",
                  padding:"8px 12px", borderRadius:"8px", cursor:"pointer", textAlign:"left",
                  border:`1px solid ${sigFont===f.value ? T.accent : T.border}`,
                  background: sigFont===f.value ? T.accentBg : "rgba(var(--ink-rgb),.02)",
                  transition:"all .12s", overflow:"hidden",
                }}>
                  <span style={{ fontFamily:f.value, fontSize:fs(22), color:inkColor, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>
                    {fullName || "Signature"}
                  </span>
                  <span style={{ fontSize:fs(9), letterSpacing:".08em", color:T.faint, textTransform:"uppercase", flexShrink:0 }}>{f.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Buttons */}
        <div style={{ display:"flex", gap:"8px", justifyContent:"space-between" }}>
          <div style={{ display:"flex", gap:"8px" }}>
            {mode === "draw" ? <>
              <button onClick={clear} style={{
                padding:"8px 16px", borderRadius:"8px",
                border:"1px solid rgba(var(--bad-rgb),.3)", background:"rgba(var(--bad-rgb),.08)",
                color:T.bad, cursor:"pointer", fontSize:fs(13), fontFamily:T.ui,
              }}>Clear</button>
              <button onClick={undoStroke} disabled={!hasStrokes} style={{
                display:"flex", alignItems:"center", gap:"6px",
                padding:"8px 14px", borderRadius:"8px", border:`1px solid ${T.border}`,
                background:"transparent", color: hasStrokes ? T.dim : T.faintest,
                cursor: hasStrokes ? "pointer" : "not-allowed", fontSize:fs(13), fontFamily:T.ui,
              }}><Icon name="undo" size={14}/>Undo</button>
            </> : (
              <button onClick={() => { setFirstName(""); setLastName(""); }} disabled={!fullName} style={{
                padding:"8px 16px", borderRadius:"8px",
                border:"1px solid rgba(var(--bad-rgb),.3)", background: fullName ? "rgba(var(--bad-rgb),.08)" : "transparent",
                color: fullName ? T.bad : T.faintest, cursor: fullName ? "pointer" : "not-allowed", fontSize:fs(13), fontFamily:T.ui,
              }}>Clear</button>
            )}
          </div>
          <div style={{ display:"flex", gap:"8px" }}>
            <button onClick={onCancel} style={{
              padding:"8px 16px", borderRadius:"8px", border:`1px solid ${T.border}`,
              background:"transparent", color:T.faint, cursor:"pointer", fontSize:fs(13), fontFamily:T.ui,
            }}>Cancel</button>
            {(() => {
              const ready = mode === "draw" ? hasStrokes : !!fullName;
              return (
                <button onClick={mode === "draw" ? confirm : exportTyped} disabled={!ready} style={{
                  display:"flex", alignItems:"center", gap:"7px",
                  padding:"8px 18px", borderRadius:"8px", border:"none",
                  background: ready ? T.accent : "rgba(var(--ink-rgb),.07)",
                  color: ready ? "#FFFFFF" : T.faintest, cursor: ready ? "pointer" : "not-allowed",
                  fontSize:fs(13), fontWeight:600, fontFamily:T.ui,
                }}><Icon name="check" size={15}/>Place signature</button>
              );
            })()}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════════════════════════════════
   SMALL SHARED HELPERS
══════════════════════════════════════════ */
// Readable error for the common "protected PDF" case instead of pdf-lib's internals.
function friendlyPdfError(e, prefix = "Error: ") {
  const m = (e && e.message) || String(e);
  if (/encrypt/i.test(m)) return "This PDF is protected (encrypted). Remove the protection first (e.g. print it to a new PDF, or use \"Save as\" without security in your PDF reader), then try again.";
  if (/password/i.test(m)) return "This PDF needs a password to open. Remove the password first, then try again.";
  return prefix + m;
}
// EXIF orientation (1–8) of a JPEG, or 1 when absent.
function jpegOrientation(bytes) {
  try {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (v.getUint16(0) !== 0xFFD8) return 1;
    let off = 2;
    while (off + 4 < v.byteLength) {
      const marker = v.getUint16(off), len = v.getUint16(off + 2);
      if (marker === 0xFFE1 && v.getUint32(off + 4) === 0x45786966) {        // "Exif"
        const t = off + 10, le = v.getUint16(t) === 0x4949;
        const ifd = t + v.getUint32(t + 4, le), n = v.getUint16(ifd, le);
        for (let i = 0; i < n; i++) {
          const e = ifd + 2 + i * 12;
          if (v.getUint16(e, le) === 0x0112) return v.getUint16(e + 8, le);
        }
        return 1;
      }
      if ((marker & 0xFF00) !== 0xFF00 || marker === 0xFFDA) break;           // start of scan: no EXIF
      off += 2 + len;
    }
  } catch (_) {}
  return 1;
}

// ── Minimal ZIP writer (stored, no compression — images/PDFs are already
// compressed). Builds one .zip from blob URLs for "Download all".
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
async function zipFromUrls(items) {
  const enc = new TextEncoder(), parts = [], central = [];
  const d = new Date(), time = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  const date = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  let offset = 0;
  for (const it of items) {
    const data = new Uint8Array(await (await fetch(it.url)).arrayBuffer());
    const name = enc.encode(it.filename), crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint16(10, time, true); lh.setUint16(12, date, true); lh.setUint32(14, crc, true);
    lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true);
    parts.push(lh, name, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint16(12, time, true); ch.setUint16(14, date, true); ch.setUint32(16, crc, true);
    ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
    central.push(ch, name);
    offset += 30 + name.length + data.length;
  }
  const cdSize = central.reduce((n, p) => n + p.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, items.length, true); end.setUint16(10, items.length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end], { type: "application/zip" });
}
function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}
// Decode any browser-supported image file to an <img> (clear error for HEIC etc.).
function loadImageFile(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { URL.revokeObjectURL(url); res(img); };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error(`"${file.name}" can't be read — unsupported image format${/\.hei[cf]$/i.test(file.name) ? " (HEIC: save it as JPG first)" : ""}.`)); };
    img.src = url;
  });
}

// ── Google Cloud Translation (official APIs) ──
// Basic (v2) accepts an API key. Advanced (v3: Translation LLM, layout-keeping
// PDF translation) accepts only OAuth tokens: we mint one locally from a
// service-account JSON key (signed JWT, WebCrypto) — no server involved.
function b64url(data) {
  const bytes = typeof data === "string" ? new TextEncoder().encode(data) : new Uint8Array(data);
  return bytesToBase64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
const _gcpTokens = {};
async function gcpAccessToken(sa) {
  const cached = _gcpTokens[sa.client_email];
  if (cached && cached.exp > Date.now() + 60000) return cached.token;
  if (!(window.crypto && window.crypto.subtle)) throw new Error("This browser can't sign Google credentials (needs a secure https:// page).");
  const der = dataUrlToBytes("data:;base64," + String(sa.private_key || "").replace(/-----[^-]+-----/g, "").replace(/\s+/g, ""));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000), aud = sa.token_uri || "https://oauth2.googleapis.com/token";
  const unsigned = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" })) + "." +
    b64url(JSON.stringify({ iss: sa.client_email, scope: "https://www.googleapis.com/auth/cloud-translation", aud, iat: now, exp: now + 3600 }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(unsigned));
  const res = await fetch(aud, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=" + encodeURIComponent("urn:ietf:params:oauth:grant-type:jwt-bearer") + "&assertion=" + unsigned + "." + b64url(sig) });
  const j = await res.json().catch(() => ({}));
  if (!res.ok || !j.access_token) throw new Error("Google sign-in failed: " + (j.error_description || j.error || res.status));
  _gcpTokens[sa.client_email] = { token: j.access_token, exp: Date.now() + (j.expires_in || 3600) * 1000 };
  return j.access_token;
}
async function gcpError(res) {
  const j = await res.json().catch(() => null);
  const msg = (j && j.error && (j.error.message || j.error.status)) || `HTTP ${res.status}`;
  return new Error(res.status === 401 || res.status === 403 ? `${msg} — check the key / access token, that the Cloud Translation API is enabled and the account has the "Cloud Translation API User" role.` : msg);
}
// One chunk of plain text through Cloud Translation Basic (v2, API key).
async function gcpTranslateBasic(apiKey, text, sl, tl) {
  const res = await fetch(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(apiKey)}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ q: [text], source: sl, target: tl, format: "text" }),
  });
  if (!res.ok) throw await gcpError(res);
  const j = await res.json();
  return ((j.data && j.data.translations) || []).map(t => t.translatedText).join("");
}
// One chunk through Cloud Translation Advanced (v3) — Translation LLM or NMT.
async function gcpTranslateAdvanced({ token, project, location, model }, text, sl, tl) {
  const parent = `projects/${project}/locations/${location}`;
  const res = await fetch(`https://translation.googleapis.com/v3/${parent}:translateText`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ contents: [text], mimeType: "text/plain", sourceLanguageCode: sl, targetLanguageCode: tl,
      model: `${parent}/models/general/${model === "nmt" ? "nmt" : "translation-llm"}` }),
  });
  if (!res.ok) throw await gcpError(res);
  const j = await res.json();
  return (j.translations || []).map(t => t.translatedText).join("");
}
// Whole PDF through Advanced document translation — returns a translated PDF
// with the original layout (synchronous limit: 20 MB, 300 pages for text PDFs).
async function gcpTranslatePdf({ token, project, location }, pdfBytes, sl, tl, nativeOnly) {
  const res = await fetch(`https://translation.googleapis.com/v3/projects/${project}/locations/${location}:translateDocument`, {
    method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify({ sourceLanguageCode: sl, targetLanguageCode: tl, isTranslateNativePdfOnly: !!nativeOnly,
      documentInputConfig: { mimeType: "application/pdf", content: bytesToBase64(pdfBytes) } }),
  });
  if (!res.ok) throw await gcpError(res);
  const j = await res.json();
  const out = j.documentTranslation && j.documentTranslation.byteStreamOutputs && j.documentTranslation.byteStreamOutputs[0];
  if (!out) throw new Error("Google returned no translated document.");
  return dataUrlToBytes("data:;base64," + out);
}

// Load a classic script once (works under file:// in the desktop app too).
const _scriptLoads = {};
function loadScriptOnce(src) {
  if (!_scriptLoads[src]) _scriptLoads[src] = new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = src; s.onload = () => res(); s.onerror = () => { delete _scriptLoads[src]; rej(new Error("Could not load " + src)); };
    document.head.appendChild(s);
  });
  return _scriptLoads[src];
}
// Embed the bundled DejaVu Sans (Latin Extended incl. Turkish, Greek, maths,
// arrows, ✓ ★ …) into a pdf-lib document — subset, so only used glyphs ship.
async function unicodeFont(doc, bold) {
  const cache = doc.__ptUnicodeFonts || (doc.__ptUnicodeFonts = {});
  const name = bold ? "DejaVuSans-Bold" : "DejaVuSans";
  if (!cache[name]) cache[name] = (async () => {
    await loadScriptOnce("./vendor/fontkit.umd.min.js");
    await loadScriptOnce(`./vendor/fonts/${name}.js`);
    doc.registerFontkit(window.fontkit);
    return doc.embedFont(dataUrlToBytes("data:;base64," + window.__PT_FONTS[name]), { subset: true });
  })();
  return cache[name];
}

/* ══════════════════════════════════════════
   PDF ANNOTATION (COMMENT) HELPERS
══════════════════════════════════════════ */
// "D:20240115103000+03'00'" → Date (or null)
function parsePdfDate(s) {
  const m = /D?:?(\d{4})(\d{2})?(\d{2})?(\d{2})?(\d{2})?(\d{2})?/.exec(s || "");
  if (!m || +m[1] < 1980 || +m[1] > 2200) return null;   // ignore malformed dates
  const d = new Date(+m[1], (+m[2] || 1) - 1, +m[3] || 1, +m[4] || 0, +m[5] || 0, +m[6] || 0);
  return isNaN(d) ? null : d;
}
function pdfDateNow() {
  const d = new Date(), p = (n) => String(n).padStart(2, "0");
  return `D:${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
}
function formatNoteDate(d) {
  if (!d) return "";
  const dt = d instanceof Date ? d : new Date(d);
  if (isNaN(dt)) return "";
  return dt.toLocaleString(undefined, { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}
const MARKUP_SUBTYPES = ["Highlight", "Underline", "StrikeOut", "Squiggly"];
// Sticky-note colours (Acrobat-like yellow first) and the on-screen icon size.
const NOTE_COLORS = ["#FFD400", "#FF9F1C", "#4CC9F0", "#7BD389", "#FF6B9A", "#B388FF"];
const STICKY_PX = 24;
// Speech-bubble icon in a 24×24 box (also drawn into the PDF appearance stream).
const BUBBLE_PATH = "M4 3h16a2.5 2.5 0 0 1 2.5 2.5v10A2.5 2.5 0 0 1 20 18h-8.5L6.5 22.5V18H4a2.5 2.5 0 0 1-2.5-2.5v-10A2.5 2.5 0 0 1 4 3Z";
function shadeHex(hex, f) {            // f < 0 darkens, f > 0 lightens
  const h = (hex || "#FFD400").replace("#", "");
  const c = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) || 0);
  return "#" + c.map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f).toString(16).padStart(2, "0")).join("");
}
function bytesToBase64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
  return btoa(s);
}
function dataUrlToBytes(url) {
  const raw = atob(url.split(",")[1] || "");
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}
// Plain text of an XHTML rich-text string (/RC).
function richTextToPlain(rc) {
  if (!rc || !/</.test(rc)) return (rc || "").trim();
  return rc.replace(/<\?xml[^>]*>/gi, "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div)>/gi, "\n").replace(/<[^>]+>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n").trim();
}
// Identity of a note's image window (to detect edits that require rewriting it).
function noteImageKey(a) {
  const im = a && a.image;
  return im ? [im.dx, im.dy, im.w, im.h, im.show, im.src.length, im.src.slice(-24)].join("|") : "";
}
// Any image → compact JPEG data URL (max 1400 px), plus its aspect ratio (h / w).
async function prepareNoteImage(file) {
  const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
  const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
  const k = Math.min(1, 1400 / Math.max(img.naturalWidth, img.naturalHeight));
  const w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  const x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
  return { src: c.toDataURL("image/jpeg", 0.9), aspect: h / w };
}
const ZOOM_STEPS = [0.25, 0.33, 0.5, 0.67, 0.75, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4];   // Acrobat-like
const ZOOM_MIN = 0.25, ZOOM_MAX = 4;
const BADGE_DX = 18;   // comment marker: on-screen px to the right of the highlighted line's end

// Read every annotation that carries a note (or has replies) from a pdf-lib
// document. Geometry goes through the pdf.js viewport at scale 1, so the
// result is in "page units" (top-left origin, CropBox + /Rotate applied).
async function readPdfNotes(pdfLib, doc, pdfJsDoc) {
  const { PDFName, PDFDict, PDFArray, PDFRef } = pdfLib;
  const out = [];
  const hideIds = [];                 // pdf.js ids that must not be painted on the canvas
  out.hideIds = hideIds;
  const pages = doc.getPages();
  for (let pageIdx = 0; pageIdx < pages.length; pageIdx++) {
    const annots = pages[pageIdx].node.Annots && pages[pageIdx].node.Annots();
    if (!annots || !annots.size()) continue;
    let vp1 = null;
    try { vp1 = (await pdfJsDoc.getPage(pageIdx + 1)).getViewport({ scale: 1 }); } catch (_) {}
    const pageH = pages[pageIdx].getSize().height;
    const toView = (x, y) => vp1 ? vp1.convertToViewportPoint(x, y) : [x, pageH - y];
    const rot = (((vp1 ? vp1.rotation : 0) % 360) + 360) % 360;
    const textDir = { 0: [1, 0], 90: [0, 1], 180: [-1, 0], 270: [0, -1] }[rot] || [1, 0];   // on-screen reading direction

    const raw = [];
    const byRef = new Map();     // "12 0 R" → raw index
    for (let i = 0; i < annots.size(); i++) {
      let d; try { d = annots.lookup(i, PDFDict); } catch (_) { continue; }
      if (!d) continue;
      const ref = annots.get(i);
      const key = ref instanceof PDFRef ? ref.toString() : null;
      const str = (name) => { try { const v = d.lookup(PDFName.of(name)); return v && v.decodeText ? v.decodeText() : ""; } catch (_) { return ""; } };
      const num = (name) => { try { const v = d.lookup(PDFName.of(name)); return v && v.asNumber ? v.asNumber() : null; } catch (_) { return null; } };
      const refKey = (name) => { const v = d.get(PDFName.of(name)); return v instanceof PDFRef ? v.toString() : null; };
      const sub = String(d.get(PDFName.of("Subtype")) || "").replace(/^\//, "");

      // Geometry: Rect, plus one box per QuadPoints quad (one per highlighted line)
      let box = null;
      try {
        const r = d.lookup(PDFName.of("Rect"), PDFArray);
        if (r && r.size() >= 4) {
          const [x1, y1] = toView(r.lookup(0).asNumber(), r.lookup(1).asNumber());
          const [x2, y2] = toView(r.lookup(2).asNumber(), r.lookup(3).asNumber());
          box = { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) };
        }
      } catch (_) {}
      const quads = [];
      try {
        const q = d.lookup(PDFName.of("QuadPoints"), PDFArray);
        if (q) for (let k = 0; k + 7 < q.size(); k += 8) {
          const xs = [], ys = [];
          for (let m = 0; m < 8; m += 2) { const [vx, vy] = toView(q.lookup(k + m).asNumber(), q.lookup(k + m + 1).asNumber()); xs.push(vx); ys.push(vy); }
          const bx = Math.min(...xs), by = Math.min(...ys);
          quads.push({ x: bx, y: by, w: Math.max(...xs) - bx, h: Math.max(...ys) - by });
        }
      } catch (_) {}
      let color = null, hex = null;
      try {
        const c = d.lookup(PDFName.of("C"), PDFArray);
        let rgb = null;
        if (c && c.size() === 3) rgb = [0, 1, 2].map(k => c.lookup(k).asNumber());
        else if (c && c.size() === 1) { const g = c.lookup(0).asNumber(); rgb = [g, g, g]; }
        else if (c && c.size() === 4) { const [cc, m, yy, kk] = [0, 1, 2, 3].map(k => c.lookup(k).asNumber()); rgb = [cc, m, yy].map(v => (1 - v) * (1 - kk)); }
        if (rgb) {
          color = `rgba(${rgb.map(v => Math.round(v * 255)).join(",")},0.45)`;
          hex = "#" + rgb.map(v => Math.round(Math.min(1, Math.max(0, v)) * 255).toString(16).padStart(2, "0")).join("");
        }
      } catch (_) {}
      // Image window of a sticky note written by this app: a Stamp grouped with
      // the note (/IRT + /RT /Group), marked /PTNoteImage, image stored as JPEG.
      const ptImage = !!d.get(PDFName.of("PTNoteImage"));
      let imgSrc = null;
      if (ptImage) {
        try {
          const ap = d.lookup(PDFName.of("AP"), PDFDict);
          const n = ap && ap.lookup(PDFName.of("N"));
          const res = n && n.dict && n.dict.lookup(PDFName.of("Resources"), PDFDict);
          const xo = res && res.lookup(PDFName.of("XObject"), PDFDict);
          if (xo) for (const [, v] of xo.entries()) {
            const st = doc.context.lookup(v);
            if (st && st.contents && String(st.dict.get(PDFName.of("Filter"))) === "/DCTDecode") { imgSrc = "data:image/jpeg;base64," + bytesToBase64(st.contents); break; }
          }
        } catch (_) {}
      }

      // Acrobat keeps the note text in /Contents and a rich-text copy in /RC;
      // some tools write only /RC — fall back to its plain text.
      let text = (str("Contents") || "").replace(/\r\n?/g, "\n").trim();
      if (!text) text = richTextToPlain(str("RC"));
      raw.push({
        i, key, sub, box, quads, color, hex, ptImage, imgSrc, text,
        rt: String(d.get(PDFName.of("RT")) || ""),
        state: d.get(PDFName.of("State")) || d.get(PDFName.of("StateModel")) ? (str("State") || "Marked") : "",
        author: str("T"), date: parsePdfDate(str("M") || str("CreationDate")),
        irt: refKey("IRT"), popup: refKey("Popup"), flags: num("F") || 0,
        pdfjsId: ref instanceof PDFRef ? (ref.generationNumber ? `${ref.objectNumber}R${ref.generationNumber}` : `${ref.objectNumber}R`) : null,
      });
      if (key) byRef.set(key, raw.length - 1);
    }

    // Grouped image windows → attach to their sticky note (not shown as replies).
    for (const a of raw) {
      if (a.rt !== "/Group") continue;
      a.grouped = true;
      const root = a.irt && byRef.has(a.irt) ? raw[byRef.get(a.irt)] : null;
      if (root && a.ptImage && a.imgSrc && a.box && root.box && !root.img) root.img = a;
    }
    // Review states ("Accepted", "Marked"…) are /Text annotations with /IRT:
    // attach them to their parent as a status tag instead of a fake reply.
    for (const a of raw) {
      if (!a.state || !a.irt || !byRef.has(a.irt)) continue;
      a.isState = true;
      const parent = raw[byRef.get(a.irt)];
      (parent.states = parent.states || []).push(a);
    }
    // Acrobat never paints sticky notes, replies, review states or pop-up
    // windows onto the page the way pdf.js does (stretched icons, pop-up boxes
    // over the text). Hide them all from the canvas; the app draws one clean,
    // fixed-size icon per real note itself.
    for (const a of raw) if ((a.sub === "Text" || a.sub === "Popup") && a.pdfjsId) hideIds.push(a.pdfjsId);
    const skip = (a) => a.grouped || a.isState || a.sub === "Popup" || a.sub === "Link" || a.sub === "Widget" || (a.flags & 2);   // 2 = Hidden
    // A reply (/IRT) belongs to the root of its thread.
    const rootOf = (a) => { let cur = a, guard = 0; while (cur.irt && byRef.has(cur.irt) && guard++ < 50) cur = raw[byRef.get(cur.irt)]; return cur; };
    const replies = new Map();   // root raw idx → [raw]
    for (const a of raw) {
      if (skip(a) || !a.irt || !byRef.has(a.irt)) continue;
      const root = rootOf(a);
      if (root === a || skip(root)) continue;
      const ri = raw.indexOf(root);
      if (!replies.has(ri)) replies.set(ri, []);
      replies.get(ri).push(a);
    }
    const isReply = (a) => a.irt && byRef.has(a.irt) && rootOf(a) !== a && !skip(rootOf(a));
    const popupIdx = (a) => (a.popup && byRef.has(a.popup) ? raw[byRef.get(a.popup)].i : null);

    raw.forEach((a, ri) => {
      if (skip(a) || isReply(a)) return;
      const thread = replies.get(ri) || [];
      if (!a.text && !thread.length && !a.img && a.sub !== "Text") return;   // nothing to show
      const g = a.box || (a.quads[0]) || { x: 0, y: 0, w: 0, h: 0 };
      const isMarkup = MARKUP_SUBTYPES.includes(a.sub) && a.quads.length;
      // Union of the quads (markup) or the Rect.
      let x = g.x, y = g.y, w = g.w, h = g.h;
      if (isMarkup) {
        const x1 = Math.min(...a.quads.map(q => q.x)), y1 = Math.min(...a.quads.map(q => q.y));
        const x2 = Math.max(...a.quads.map(q => q.x + q.w)), y2 = Math.max(...a.quads.map(q => q.y + q.h));
        x = x1; y = y1; w = x2 - x1; h = y2 - y1;
      }
      // Marker: end of the FIRST highlighted line (Acrobat's comment anchor),
      // the icon itself for sticky notes, top-right corner for anything else.
      // On rotated pages "past the end of the line" follows the text direction.
      let bx, by, bdx = 0, bdy = 0;
      if (isMarkup) {
        const q = a.quads[0], [ux, uy] = textDir;
        bx = q.x + q.w / 2 + ux * q.w / 2; by = q.y + q.h / 2 + uy * q.h / 2;
        bdx = ux * BADGE_DX; bdy = uy * BADGE_DX;
      }
      else if (a.sub === "Text") { bx = x + Math.min(w, 20) / 2; by = y + Math.min(h, 20) / 2; }
      else { bx = x + w; by = y; }
      const id = `pdfnote-${pageIdx}-${a.i}`;
      if (a.sub === "Text" && a.box) {
        // Sticky note → movable, recolourable, can carry an image window.
        const im = a.img;
        const sticky = {
          id, page: pageIdx, type: "sticky", existing: true, annotIndex: a.i, popupIndex: popupIdx(a), pdfjsId: a.pdfjsId,
          x: a.box.x, y: a.box.y, w: Math.max(a.box.w, 4), h: Math.max(a.box.h, 4),
          color: a.hex || NOTE_COLORS[0], author: a.author, date: a.date ? a.date.getTime() : null,
          comment: a.text, origComment: a.text,
          image: im ? { src: im.imgSrc, dx: im.box.x - a.box.x, dy: im.box.y - a.box.y, w: im.box.w, h: im.box.h, show: !(im.flags & 2) } : null,
          imgIndex: im ? im.i : null, imgPdfjsId: im ? im.pdfjsId : null,
          states: (a.states || []).map(x => ({ state: x.state, author: x.author })), stateIdx: (a.states || []).map(x => x.i),
        };
        sticky.origX = sticky.x; sticky.origY = sticky.y; sticky.origColor = sticky.color; sticky.origImgKey = noteImageKey(sticky);
        out.push(sticky);
      } else
      out.push({
        id, page: pageIdx, type: "note", existing: true, annotIndex: a.i, popupIndex: popupIdx(a), pdfjsId: a.pdfjsId,
        subtype: a.sub, x, y, w: Math.max(w, 4), h: Math.max(h, 4), quads: isMarkup ? a.quads : null, bx, by, bdx, bdy,
        color: a.color, author: a.author, date: a.date ? a.date.getTime() : null,
        comment: a.text, origComment: a.text, readOnly: a.sub === "FreeText",
        states: (a.states || []).map(x => ({ state: x.state, author: x.author })), stateIdx: (a.states || []).map(x => x.i),
      });
      thread
        .sort((p, q) => (p.date ? p.date.getTime() : 0) - (q.date ? q.date.getTime() : 0))
        .forEach(r => out.push({
          id: `pdfnote-${pageIdx}-${r.i}`, page: pageIdx, type: "reply", parentId: id, existing: true,
          annotIndex: r.i, popupIndex: popupIdx(r), pdfjsId: r.pdfjsId,
          author: r.author, date: r.date ? r.date.getTime() : null, comment: r.text, origComment: r.text,
        }));
    });
  }
  return out;
}

/* ══════════════════════════════════════════
   PDF EDITOR
══════════════════════════════════════════ */
/* ══════════════════════════════════════════
   CONFIRM DIALOG — "unsaved changes" questions (Save / Don't save / Cancel)
══════════════════════════════════════════ */
function ConfirmDialog({ title, message, actions, onCancel }) {
  const firstRef = useRef(null);
  useEffect(() => {
    firstRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") { e.stopPropagation(); onCancel(); } };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, []);
  return (
    <div role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) onCancel(); }}
      style={{ position:"fixed", inset:0, zIndex:2000, background:"rgba(10,10,14,.45)", display:"flex", alignItems:"center", justifyContent:"center", padding:"16px", animation:"fadeIn .15s" }}>
      <div role="alertdialog" aria-modal="true" aria-label={title} className="pt-card"
        style={{ width:"min(440px, 100%)", padding:"20px 20px 16px", boxShadow:T.shadowLg, animation:"slideIn .15s ease-out" }}>
        <div style={{ display:"flex", gap:"12px", alignItems:"flex-start" }}>
          <span style={{ display:"flex", alignItems:"center", justifyContent:"center", width:"36px", height:"36px", borderRadius:"10px", background:T.accentBg, color:T.accent, flexShrink:0 }}><Icon name="alert" size={19}/></span>
          <div style={{ minWidth:0 }}>
            <div style={{ fontSize:fs(15), fontWeight:650, color:T.text, marginBottom:"6px" }}>{title}</div>
            <div style={{ fontSize:fs(13), color:T.dim, lineHeight:1.55 }}>{message}</div>
          </div>
        </div>
        <div style={{ display:"flex", gap:"8px", justifyContent:"flex-end", flexWrap:"wrap", marginTop:"18px" }}>
          <button className="pt-btn" onClick={onCancel}>Cancel</button>
          {actions.map((a, i) => (
            <button key={a.label} ref={a.primary ? firstRef : undefined} className={"pt-btn" + (a.primary ? " primary" : "")}
              style={a.danger ? { color:T.bad, borderColor:"rgba(var(--bad-rgb),.35)" } : undefined} onClick={a.onClick}>{a.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

function PDFEditor({ pdfLib, active = true, apiRef }) {
  const [file, setFile]               = useState(null);
  const [pdfDoc, setPdfDoc]           = useState(null);
  const [pageCount, setPageCount]     = useState(0);
  const activeRef = useRef(active);
  activeRef.current = active;
  const [confirm, setConfirm]         = useState(null);   // { title, message, actions } — unsaved-changes question
  const openInputRef = useRef(null);
  const [currentPage, setCurrentPage] = useState(0);
  const [docVersion, setDocVersion]   = useState(0);   // bumped each time a new PDF is loaded, forces a re-render of the canvas
  const [scale, setScale]             = useState(1.25);
  const [zoomMode, setZoomMode]       = useState(() => (typeof window !== "undefined" && window.innerWidth < 900 ? "fitWidth" : "custom"));   // "custom" | "fitWidth" | "fitPage" (small screens open fitted to the width)
  const [showZoomMenu, setShowZoomMenu] = useState(false);
  const [showRotMenu, setShowRotMenu]   = useState(false);
  const [zoomText, setZoomText]       = useState(null);       // zoom % being typed, or null
  const [pageText, setPageText]       = useState(null);       // page number being typed, or null
  const [dprVersion, setDprVersion]   = useState(0);          // bumped when devicePixelRatio changes → re-render the page
  const [pageRot, setPageRot]         = useState({});         // {pageIdx: extra rotation in degrees} made in the editor
  const pageRotRef                    = useRef({});
  const [editMode, setEditMode]       = useState("addText");
  const [annotations, setAnnotations] = useState([]);
  const [history, setHistory]         = useState([[]]); // stack of annotation snapshots
  const [historyIdx, setHistoryIdx]   = useState(0);
  const historyIdxRef                 = useRef(0);      // mirror of historyIdx for use in closures
  // Responsive editor: labels and the comments panel adapt to the space available.
  const edRootRef = useRef(null);
  const edW = useElementWidth(edRootRef, 1100);
  const toolLabels = edW >= 1060;          // tool names next to icons
  const sideLabels = toolLabels ? edW >= 1240 : edW >= 760;   // Undo / Redo / Delete names (dropped first when space is short)
  const panelInline = edW >= 1000;         // comments panel beside the page (else a slide-over)
  const [selected, setSelected]       = useState(null);
  const [drawing, setDrawing]         = useState(false);
  const [drawStart, setDrawStart]     = useState(null);
  const [tempRect, setTempRect]       = useState(null);
  const [sigPoints, setSigPoints]     = useState([]);
  const [showSigModal, setShowSigModal] = useState(false);   // signature drawing pad
  const [pendingSigPos, setPendingSigPos] = useState(null);  // where to place after draw

  // Text tool state
  const [showTextModal, setShowTextModal] = useState(false);
  const [pendingPos, setPendingPos]       = useState(null);
  const [textInput, setTextInput]         = useState("");
  const [fontSize, setFontSize]           = useState(14);   // pt (page units)
  const [fontColor, setFontColor]         = useState("#000000");
  const [fontFamily, setFontFamily]       = useState(FONT_OPTIONS[0].value);
  const [bold, setBold]                   = useState(false);
  const [italic, setItalic]               = useState(false);
  const [underline, setUnderline]         = useState(false);

  const [redactColor, setRedactColor]     = useState("black");
  const [shapeType, setShapeType]         = useState("rect");
  const [strokeWidth, setStrokeWidth]     = useState(2);
  const [fillShape, setFillShape]         = useState(false);
  const [highlightColor, setHighlightColor] = useState("rgba(255,230,0,0.45)");
  const [showSymbols, setShowSymbols]       = useState(false);   // Markers symbol popover

  // Image tool state
  const [imageDataUrl, setImageDataUrl]     = useState(null);
  const [imageFile, setImageFile]           = useState(null);
  const [imageNatSize, setImageNatSize]     = useState(null); // {w, h} natural px
  const [lockAspect, setLockAspect]         = useState(true);
  const [imagePlacedPos, setImagePlacedPos] = useState(null); // {x, y} in canvas px — set on first click
  const [imageDispW, setImageDispW]         = useState(200);  // display width in canvas px
  const [imageDispH, setImageDispH]         = useState(150);  // display height in canvas px
  const imageInputRef                       = useRef();
  const [outputName, setOutputName] = useState("edited");
  const origPathRef = useRef(null);   // desktop app: where the opened PDF lives
  const [saving, setSaving]         = useState(false);
  const [saveResult, setSaveResult] = useState(null);
  const [error, setError]           = useState("");
  const [loading, setLoading]       = useState(false);
  
  // Resize functionality states
  const [isResizing, setIsResizing] = useState(false);
  const [resizeData, setResizeData] = useState(null);

  // Comments / annotation panel + floating note popup (Adobe-style)
  const [showComments, setShowComments] = useState(() => typeof window === "undefined" || window.innerWidth >= 1280);
  const [commentSearch, setCommentSearch] = useState("");
  const [activeComment, setActiveComment] = useState(null);   // ann id whose note popup is open
  const [commentPos, setCommentPos]       = useState({ left: 0, top: 0 });
  const commentInputRef = useRef(null);
  const panelListRef    = useRef(null);
  // Sticky notes (Comment tool): colour of the next note, hover preview, image viewer, drag state
  const [noteColor, setNoteColor] = useState(NOTE_COLORS[0]);
  const [hoverNote, setHoverNote] = useState(null);        // {id, left, top}
  const [lightbox, setLightbox]   = useState(null);        // image src shown full-size
  const noteImageInputRef = useRef(null);
  const noteDragRef       = useRef(null);
  const popupRef          = useRef(null);
  const noteFocusRef      = useRef({ el: null, id: null });   // text box in the note popup that gets inserted symbols
  // The note popup can grow (an image loads, replies…): keep it fully on screen.
  const clampPopup = () => {
    const el = popupRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.bottom > window.innerHeight - 12) {
      const top = Math.max(12, window.innerHeight - 12 - r.height);
      setCommentPos(p => (Math.abs(p.top - top) > 1 ? { ...p, top } : p));
    }
  };
  useLayoutEffect(clampPopup);
  useEffect(() => {
    const el = popupRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => clampPopup());
    ro.observe(el);
    return () => ro.disconnect();
  }, [activeComment]);

  // ── Coordinate model ──
  // Every annotation is stored in PAGE units: the pdf.js viewport at scale 1
  // (1 unit = 1 PDF point, top-left origin, CropBox offset and /Rotate already
  // applied). The overlay SVG maps those units onto the canvas via its viewBox,
  // so markers stay glued to the text at every zoom level, and import/export go
  // through the same pdf.js viewport — exactly how Acrobat/pdf.js position them.
  const [pageBase, setPageBase] = useState(null);           // {w,h} of the current page in page units
  const importedRef  = useRef([]);                           // notes read from the file: [{id, page, annotIndex, popupIndex, pdfjsId}]
  const hiddenRef    = useRef(new Set());                    // pdf.js ids currently hidden on the canvas
  const alwaysHiddenRef = useRef(new Set());                 // sticky notes / replies / states / pop-ups: never painted by pdf.js
  const renderTaskRef = useRef(null);
  const [storageVersion, setStorageVersion] = useState(0);  // bumped when the canvas must re-render (note deleted/restored)

  // Where a note's marker sits, in page units.
  // dx = on-screen offset in px (marker drawn just right of the line end).
  const noteAnchor = (ann) => ann.type === "sticky"
    ? { x: ann.x, y: ann.y, dx: STICKY_PX / 2, dy: STICKY_PX / 2 }
    : ann.type === "note"
    ? { x: ann.bx ?? ann.x, y: ann.by ?? ann.y, dx: ann.bdx || 0, dy: ann.bdy || 0 }
    : (() => { const b = annVisBox(ann); return { x: (b.x || 0) + (b.w || 0), y: (b.y || 0) + Math.min((b.h || 0) / 2, 9), dx: BADGE_DX, dy: 0 }; })();

  // Nearest scrollable ancestor (the app's main content pane), or null for the window.
  const getScrollParent = (el) => {
    for (let p = el?.parentElement; p; p = p.parentElement) {
      const s = getComputedStyle(p);
      if (/(auto|scroll)/.test(s.overflowY) && p.scrollHeight > p.clientHeight + 1) return p;
    }
    return null;
  };

  // Place the floating note editor next to an annotation's marker — a fixed,
  // high-z-index card, so it is always on top of the PDF, never behind it.
  const placeCommentPopup = (ann) => {
    const rect = overlayRef.current?.getBoundingClientRect();
    const POPW = 300, POPH = popupRef.current?.offsetHeight || 240, M = 12;
    let left, top;
    if (rect && rect.width) {
      const k = pageBase ? rect.width / pageBase.w : scale;  // page units → screen px
      const a = noteAnchor(ann);
      const boxL = rect.left + (ann.x || a.x) * k;
      left = rect.left + a.x * k + (a.dx || 0) + 16;
      top  = rect.top + a.y * k + (a.dy || 0) - 14;
      if (left + POPW > window.innerWidth - M) left = boxL - POPW - 16;
      if (left < M) left = Math.max(M, window.innerWidth - POPW - M);
      if (top + POPH > window.innerHeight - M) top = window.innerHeight - POPH - M;
      if (top < M) top = M;
    } else { left = window.innerWidth - POPW - M; top = 120; }
    setCommentPos({ left, top });
  };
  // Scroll the page so the annotation is on screen (like clicking a comment in Acrobat).
  const scrollAnnotationIntoView = (ann) => {
    const rect = overlayRef.current?.getBoundingClientRect();
    if (!rect || !rect.width) return;
    const k = pageBase ? rect.width / pageBase.w : scale;
    const ay = rect.top + noteAnchor(ann).y * k + (noteAnchor(ann).dy || 0);
    if (ay > 90 && ay < window.innerHeight - 120) return;
    const delta = ay - window.innerHeight / 2.6;
    const sp = getScrollParent(overlayRef.current);
    if (sp) sp.scrollTop += delta; else window.scrollBy(0, delta);
  };
  const openCommentPopup = (ann) => {
    if (ann.type === "reply") ann = annotations.find(a => a.id === ann.parentId) || ann;
    noteFocusRef.current = { el: null, id: null };   // symbols go into this note's text box
    if (ann.page !== currentPage) setCurrentPage(ann.page);
    setSelected(ann.id);
    placeCommentPopup(ann);
    setActiveComment(ann.id);
    setTimeout(() => {
      scrollAnnotationIntoView(ann);
      placeCommentPopup(ann);
      const el = commentInputRef.current;
      if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (_) {} }
    }, ann.page !== currentPage ? 160 : 30);
  };
  const closeCommentPopup = () => {
    const cur = annotations.find(x => x.id === activeComment);
    if (cur && cur.type === "sticky" && !cur.existing && !(cur.comment || "").trim() && !cur.image) {
      setActiveComment(null); setSelected(null);
      pushHistory(annotations.filter(x => x.id !== cur.id));   // empty new note → discard
      return;
    }
    setActiveComment(null);
    // snapshot so the note is part of undo history
    if (JSON.stringify(annotations) !== JSON.stringify(history[historyIdx])) pushHistory(annotations);
  };

  // Panel click → navigate to the annotation and open its note.
  const goToAnnotation = (ann) => openCommentPopup(ann);

  // Delete an annotation together with its replies.
  const removeAnnotation = (id) => {
    pushHistory(annotations.filter(a => a.id !== id && a.parentId !== id));
    if (selected === id) setSelected(null);
    if (activeComment === id) setActiveComment(null);
  };

  // Keep the selected comment's card visible in the panel (like Acrobat).
  useEffect(() => {
    const id = activeComment ?? selected;
    const list = panelListRef.current;
    if (id == null || !list) return;
    const card = [...list.querySelectorAll("[data-ann]")].find(el => el.dataset.ann === String(id));
    if (!card) return;
    const lb = list.getBoundingClientRect(), cb = card.getBoundingClientRect();
    if (cb.top < lb.top + 4 || cb.bottom > lb.bottom - 4) list.scrollTop += cb.top - lb.top - lb.height / 3;
  }, [activeComment, selected]);

  // Keep the popup glued to its marker while the page scrolls or the window resizes.
  useEffect(() => {
    if (activeComment == null) return;
    const onMove = () => {
      const a = annotations.find(x => x.id === activeComment);
      if (a) placeCommentPopup(a);
    };
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => { window.removeEventListener("scroll", onMove, true); window.removeEventListener("resize", onMove); };
  }, [activeComment, annotations, pageBase, scale]);

  // Imported notes that were deleted are hidden on the canvas immediately
  // (pdf.js annotation storage `noView`), not only after saving.
  useEffect(() => {
    const doc = pdfJsDocRef.current;
    if (!doc || !doc.annotationStorage) return;
    const present = new Set(annotations.map(a => a.id));
    let changed = false;
    const setHidden = (pid, hide) => {
      if (!pid || hide === hiddenRef.current.has(pid)) return;
      changed = true;
      if (hide) hiddenRef.current.add(pid); else hiddenRef.current.delete(pid);
      try { doc.annotationStorage.setValue(pid, { noView: hide }); } catch (_) {}
    };
    // Sticky notes (and their image windows) are drawn by the app so they can be
    // moved/recoloured; replies, review states and pop-ups are never painted;
    // deleted notes disappear. Everything else is painted by pdf.js.
    const want = new Set(alwaysHiddenRef.current);
    for (const imp of importedRef.current) {
      if (!present.has(imp.id) || imp.kind === "sticky") {
        if (imp.pdfjsId) want.add(imp.pdfjsId);
        if (imp.imgPdfjsId) want.add(imp.imgPdfjsId);
      }
    }
    for (const pid of new Set([...want, ...hiddenRef.current])) setHidden(pid, want.has(pid));
    if (changed) setStorageVersion(v => v + 1);
  }, [annotations, docVersion]);

  const canvasRef    = useRef();
  const overlayRef   = useRef();
  const fileInputRef = useRef();
  const pdfJsRef     = useRef(null);
  const pdfJsDocRef  = useRef(null);
  const dragAnnRef   = useRef(null);
  const dragOffRef   = useRef({ x:0, y:0 });

  // ── Undo / Redo helpers ──
  // Each snapshot also remembers the page rotations (__rot), so undo/redo
  // restores pages and their annotations together.
  const applyRot = (rot) => { pageRotRef.current = rot || {}; setPageRot(rot || {}); };
  const pushHistory = (newAnns) => {
    if (!newAnns.__rot) newAnns.__rot = pageRotRef.current;
    const currentIdx = historyIdxRef.current;
    setHistory(prev => {
      const trimmed = prev.slice(0, currentIdx + 1); // use ref value — never stale
      return [...trimmed, newAnns].slice(-50);        // keep max 50 snapshots
    });
    const nextIdx = Math.min(currentIdx + 1, 49);
    historyIdxRef.current = nextIdx;
    setHistoryIdx(nextIdx);
    setAnnotations(newAnns);
  };

  const undo = () => {
    if (historyIdx <= 0) return;
    const newIdx = historyIdx - 1;
    historyIdxRef.current = newIdx;
    setHistoryIdx(newIdx);
    setAnnotations(history[newIdx]);
    applyRot(history[newIdx].__rot);
    setSelected(null);
  };

  const redo = () => {
    if (historyIdx >= history.length - 1) return;
    const newIdx = historyIdx + 1;
    historyIdxRef.current = newIdx;
    setHistoryIdx(newIdx);
    setAnnotations(history[newIdx]);
    applyRot(history[newIdx].__rot);
    setSelected(null);
  };

  // Handle resize start when dragging resize handles
  const handleResizeStart = useCallback((e, position) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!selected) return;
    
    const ann = annotations.find(a => a.id === selected);
    if (!ann) return;
    
    setIsResizing(true);
    setResizeData({
      handle: position,
      startX: e.clientX,
      startY: e.clientY,
      startRect: {
        x: ann.x,
        y: ann.y,
        w: ann.w,
        h: ann.h,
      },
    });
  }, [selected, annotations]);

  // Keyboard shortcuts: Ctrl+Z undo, Ctrl+Y / Ctrl+Shift+Z redo, Delete key
  useEffect(() => {
    const handleKey = (e) => {
      if (!activeRef.current) return;            // editor hidden behind another tool
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return; // don't intercept typing
      const mod = e.ctrlKey || e.metaKey;
      if (mod && e.key === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
      if (mod && (e.key === "y" || (e.key === "z" && e.shiftKey))) { e.preventDefault(); redo(); }
      // Acrobat rotate-view shortcuts: Ctrl+Shift+Plus / Ctrl+Shift+Minus
      if (pdfJsDocRef.current && mod && e.shiftKey && (e.code === "Equal" || e.code === "NumpadAdd")) { e.preventDefault(); rotatePages([currentPage], 90); return; }
      if (pdfJsDocRef.current && mod && e.shiftKey && (e.code === "Minus" || e.code === "NumpadSubtract")) { e.preventDefault(); rotatePages([currentPage], -90); return; }
      // Acrobat zoom shortcuts: Ctrl +/-, Ctrl+0 fit page, Ctrl+1 actual size, Ctrl+2 fit width
      if (pdfJsDocRef.current && mod && (e.key === "=" || e.key === "+")) { e.preventDefault(); zoomStep(1); }
      if (pdfJsDocRef.current && mod && e.key === "-") { e.preventDefault(); zoomStep(-1); }
      if (pdfJsDocRef.current && mod && e.key === "0") { e.preventDefault(); applyFit("fitPage"); }
      if (pdfJsDocRef.current && mod && e.key === "1") { e.preventDefault(); setZoomMode("custom"); zoomTo(1); }
      if (pdfJsDocRef.current && mod && e.key === "2") { e.preventDefault(); applyFit("fitWidth"); }
      if (e.key === "Escape" && lightbox) { setLightbox(null); return; }
      // Pages: Ctrl+Home / Ctrl+End jump to first/last; PgUp/PgDn change page
      // once the current page is scrolled to its top/bottom (like Acrobat).
      if (pdfJsDocRef.current && mod && e.key === "Home") { e.preventDefault(); goToPage(0); return; }
      if (pdfJsDocRef.current && mod && e.key === "End")  { e.preventDefault(); goToPage(pageCount - 1); return; }
      if (pdfJsDocRef.current && (e.key === "PageDown" || e.key === "PageUp")) {
        const box = pageBoxRef.current?.getBoundingClientRect();
        const sp = getScrollParent(pageBoxRef.current);
        const vh = sp ? sp.getBoundingClientRect().bottom : window.innerHeight;
        if (box && e.key === "PageDown" && box.bottom <= vh + 2 && currentPage < pageCount - 1) { e.preventDefault(); goToPage(currentPage + 1); return; }
        if (box && e.key === "PageUp" && box.top >= (sp ? sp.getBoundingClientRect().top : 0) - 2 && currentPage > 0) { e.preventDefault(); goToPage(currentPage - 1); return; }
      }
      if (e.key === "Escape" && activeComment != null) { closeCommentPopup(); return; }
      if ((e.key === "Delete" || e.key === "Backspace") && activeComment == null) { deleteSelected(); }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [historyIdx, history, selected, annotations, activeComment, scale, pageBase, lightbox, currentPage, pageCount]);

  // Handle resize mouse movements
  useEffect(() => {
    if (!isResizing || !resizeData || !selected) return;

    let finalAnns = null;

    const handleMouseMove = (e) => {
      // Mouse deltas are screen px; annotations live in page units.
      const deltaX = (e.clientX - resizeData.startX) / scale;
      const deltaY = (e.clientY - resizeData.startY) / scale;

      const { handle, startRect } = resizeData;
      let newX = startRect.x;
      let newY = startRect.y;
      let newW = startRect.w;
      let newH = startRect.h;

      switch(handle) {
        // CORNERS - resize both axes
        case 'br': newW += deltaX; newH += deltaY; break;
        case 'bl': newX += deltaX; newW -= deltaX; newH += deltaY; break;
        case 'tr': newY += deltaY; newW += deltaX; newH -= deltaY; break;
        case 'tl': newX += deltaX; newY += deltaY; newW -= deltaX; newH -= deltaY; break;
        // EDGES - resize single axis
        case 't': newY += deltaY; newH -= deltaY; break;
        case 'b': newH += deltaY; break;
        case 'l': newX += deltaX; newW -= deltaX; break;
        case 'r': newW += deltaX; break;
      }

      // Enforce minimum size
      const minSize = 6;
      if (newW < minSize) {
        if (['l', 'tl', 'bl'].includes(handle)) newX = startRect.x + startRect.w - minSize;
        newW = minSize;
      }
      if (newH < minSize) {
        if (['t', 'tl', 'tr'].includes(handle)) newY = startRect.y + startRect.h - minSize;
        newH = minSize;
      }

      const r2 = (v) => Math.round(v * 100) / 100;
      newX = r2(newX); newY = r2(newY);
      newW = r2(newW); newH = r2(newH);

      // Live update without recording history on every frame
      setAnnotations(prev => {
        const updated = prev.map(a =>
          a.id === selected ? { ...a, x: newX, y: newY, w: newW, h: newH } : a
        );
        finalAnns = updated;
        return updated;
      });
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      setResizeData(null);
      // Record a single history entry for the whole resize gesture
      if (finalAnns) pushHistory(finalAnns);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, resizeData, selected, scale]);

  useEffect(() => {
    if (window.pdfjsLib) { pdfJsRef.current = window.pdfjsLib; return; }
    const s = document.createElement("script");
    s.src = "./vendor/pdf.min.js";
    s.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "./vendor/pdf.worker.min.js";
      pdfJsRef.current = window.pdfjsLib;
    };
    document.head.appendChild(s);
  }, []);


  // Preload every web font once (single combined request) so the dropdown,
  // previews, and canvas all render in the real typefaces immediately.
  useEffect(() => {
    const families = FONT_OPTIONS.filter(f => f.googleFont).map(f => f.googleFont);
    if (!families.length) return;
    const id = "gfont-all";
    if (document.getElementById(id)) return;
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = "https://fonts.googleapis.com/css2?" + families.map(f => "family=" + f).join("&") + "&display=swap";
    document.head.appendChild(link);
  }, []);

  const loadPDF = async (f) => {
    setLoading(true); setError(""); setAnnotations([]); setHistory([[]]); setHistoryIdx(0); setSaveResult(null);
    historyIdxRef.current = 0; setSelected(null); setActiveComment(null); applyRot({});
    importedRef.current = []; hiddenRef.current = new Set(); alwaysHiddenRef.current = new Set();
    setFile(f);
    // Keep the PDF's own name (and, in the desktop app, its folder) for saving.
    setOutputName(f.name.replace(/\.pdf$/i, "") || "edited");
    try { origPathRef.current = window.pdfToolsNative?.pathForFile?.(f) || null; } catch (_) { origPathRef.current = null; }
    try {
      const ab = await f.arrayBuffer();
      const arrForPdfJs  = new Uint8Array(ab.slice(0));
      const arrForPdfLib = new Uint8Array(ab.slice(0));
      if (!pdfJsRef.current) throw new Error("pdf.js not loaded yet — please wait and try again.");
      if (pdfJsDocRef.current) { try { pdfJsDocRef.current.destroy(); } catch (_) {} pdfJsDocRef.current = null; }
      pdfJsDocRef.current = await pdfJsRef.current.getDocument({ data: arrForPdfJs }).promise;
      setPageCount(pdfJsDocRef.current.numPages);

      const doc = await pdfLib.PDFDocument.load(arrForPdfLib);
      setPdfDoc(doc);

      // Read notes already embedded in the PDF (Acrobat highlights with notes,
      // sticky notes, replies …). pdf-lib gives each one's exact index in the
      // page's /Annots (so it can be edited/removed in place on save); the
      // pdf.js viewport converts its geometry to page units, honouring the
      // CropBox offset and page rotation, so markers land on the right words.
      const existingNotes = [];
      try {
        const notes = await readPdfNotes(pdfLib, doc, pdfJsDocRef.current);
        existingNotes.push(...notes);
        alwaysHiddenRef.current = new Set(notes.hideIds || []);
      } catch (_) { /* annotations are optional — ignore read errors */ }
      importedRef.current = existingNotes.map(n => ({ id:n.id, page:n.page, kind:n.type, annotIndex:n.annotIndex, popupIndex:n.popupIndex, pdfjsId:n.pdfjsId, imgIndex:n.imgIndex ?? null, imgPdfjsId:n.imgPdfjsId ?? null, stateIdx:n.stateIdx || [] }));
      if (existingNotes.length) {
        setAnnotations(existingNotes);
        setHistory([existingNotes]);
        setHistoryIdx(0);
        historyIdxRef.current = 0;
      }

      setCurrentPage(0);
      setDocVersion(v => v + 1);   // guarantees the render effect runs even if currentPage was already 0
    } catch (e) { setError(friendlyPdfError(e, "Could not load PDF: ")); }
    setLoading(false);
  };

  // ── Page rotation (in the editor; written to the PDF on save) ──
  const viewRotation = (page, pageIdx) => ((((page.rotate || 0) + (pageRotRef.current[pageIdx] || 0)) % 360) + 360) % 360;
  const rotatePages = (idxs, delta) => rotatePagesBy(Object.fromEntries(idxs.map(i => [i, delta])));
  // deltas: {pageIdx: degrees (multiple of 90, + = clockwise)}
  const rotatePagesBy = async (deltas) => {
    const pdfDocJs = pdfJsDocRef.current;
    const idxs = Object.keys(deltas).map(Number).filter(i => ((deltas[i] % 360) + 360) % 360);
    if (!pdfDocJs || !idxs.length) return;
    const next = { ...pageRotRef.current };
    const maps = {}, vecs = {};
    for (const i of idxs) {
      const delta = deltas[i];
      const d = ((delta % 360) + 360) % 360;
      vecs[i] = (dx, dy) => (d === 90 ? { x: -dy, y: dx } : d === 270 ? { x: dy, y: -dx } : { x: -dx, y: -dy });
      const page = await pdfDocJs.getPage(i + 1);
      const oldVp = page.getViewport({ scale: 1, rotation: viewRotation(page, i) });
      const extra = ((((next[i] || 0) + delta) % 360) + 360) % 360;
      if (extra) next[i] = extra; else delete next[i];
      const newVp = page.getViewport({ scale: 1, rotation: ((((page.rotate || 0) + extra) % 360) + 360) % 360 });
      maps[i] = (x, y) => { const [px, py] = oldVp.convertToPdfPoint(x, y); const [nx, ny] = newVp.convertToViewportPoint(px, py); return { x: nx, y: ny }; };
    }
    // Rotate a box: map its corners and take their bounding box.
    const box = (m, x, y, w, h) => {
      const a = m(x, y), b = m(x + w, y + h);
      return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
    };
    // Same size, centre follows the page (images, shapes, text boxes stay upright).
    const centre = (m, x, y, w, h) => { const c = m(x + w / 2, y + h / 2); return { x: c.x - w / 2, y: c.y - h / 2 }; };
    const out = annotations.map(a => {
      const m = maps[a.page];
      if (!m || a.type === "reply") return a;
      const n = { ...a };
      if (a.type === "highlight" || a.type === "redact" || (a.type === "note" && !a.sticky)) {
        Object.assign(n, box(m, a.x, a.y, a.w, a.h));
        if (a.quads) n.quads = a.quads.map(q => box(m, q.x, q.y, q.w, q.h));
        if (a.bx != null && a.by != null) { const p = m(a.bx, a.by); n.bx = p.x; n.by = p.y; }
        if (a.bdx != null || a.bdy != null) { const v = vecs[a.page](a.bdx || 0, a.bdy || 0); n.bdx = v.x; n.bdy = v.y; }
      } else if (a.type === "sticky") {
        // The icon stays upright; its image window keeps its size and follows the page.
        Object.assign(n, centre(m, a.x, a.y, a.w, a.h));
        if (a.image) { const c = centre(m, a.x + a.image.dx, a.y + a.image.dy, a.image.w, a.image.h); n.image = { ...a.image, dx: c.x - n.x, dy: c.y - n.y }; }
      } else if (a.type === "sign" && a.points) {
        n.points = a.points.map(pt => m(pt.x, pt.y));
      } else if (a.type === "text") {
        // Turns with the page like printed text: same anchor, rotated direction.
        const p = m(a.x, a.y); n.x = p.x; n.y = p.y;
        n.rot = (((a.rot || 0) + deltas[a.page]) % 360 + 360) % 360 || undefined;
      } else if ((a.type === "rect" || a.type === "circle") && a.w != null && !a.rot) {
        Object.assign(n, box(m, a.x, a.y, a.w, a.h));   // area shapes keep covering the same content
      } else if (a.w != null && a.h != null) {
        // Images, symbols, arrows, stars …: same size, turned with the page around their centre.
        Object.assign(n, centre(m, a.x, a.y, a.w, a.h));
        n.rot = (((a.rot || 0) + deltas[a.page]) % 360 + 360) % 360 || undefined;
      } else if (a.x != null && a.y != null) {
        const p = m(a.x, a.y); n.x = p.x; n.y = p.y;
      }
      return n;
    });
    out.__rot = next;
    pageRotRef.current = next;
    setPageRot(next);
    setActiveComment(null); setHoverNote(null);
    pushHistory(out);
  };

  const renderPage = useCallback(async (pageIdx) => {
    if (!pdfJsDocRef.current || !canvasRef.current) return;
    const page   = await pdfJsDocRef.current.getPage(pageIdx + 1);
    const rotation = viewRotation(page, pageIdx);
    const vp     = page.getViewport({ scale, rotation });
    const vp1    = page.getViewport({ scale: 1, rotation });
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Only one render may draw into the canvas at a time (fast zoom/page clicks).
    if (renderTaskRef.current) { try { renderTaskRef.current.cancel(); } catch (_) {} }
    // Render at device-pixel resolution for crisp, Adobe-quality text and
    // highlights on HiDPI/Retina screens; the CSS size stays in logical px.
    const dpr = Math.min(window.devicePixelRatio || 1, 3);
    canvas.width  = Math.round(vp.width  * dpr);
    canvas.height = Math.round(vp.height * dpr);
    // CSS size = exactly the backing store in device pixels (no resampling blur)
    canvas.style.width  = canvas.width  / dpr + "px";
    canvas.style.height = canvas.height / dpr + "px";
    setPageBase({ w: vp1.width, h: vp1.height });
    applyZoomAnchor(canvas, vp1.width);
    snapPage();
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const AM = pdfJsRef.current?.AnnotationMode;
    const task = page.render({
      canvasContext: ctx,
      viewport: vp,
      transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined,
      // ENABLE_STORAGE lets deleted imported notes be hidden before saving.
      ...(AM ? { annotationMode: AM.ENABLE_STORAGE } : {}),
    });
    renderTaskRef.current = task;
    try { await task.promise; } catch (_) { /* cancelled by a newer render */ }
    if (renderTaskRef.current === task) renderTaskRef.current = null;
  }, [scale]);

  useEffect(() => { renderPage(currentPage); }, [currentPage, scale, renderPage, docVersion, storageVersion, dprVersion, pageRot]);

  // ── Crisp rendering: keep the page on whole DEVICE pixels ──
  // With Windows display scaling (125 %, 150 %…) the page often lands between
  // two physical pixels (after a toolbar row changes height, or a scroll by a
  // fractional amount) and the browser then resamples the canvas — the whole
  // PDF looks blurry. Nudge the page box by the sub-pixel remainder instead.
  const pageBoxRef  = useRef(null);
  const leftColRef  = useRef(null);
  const snapOffRef  = useRef({ x: 0, y: 0 });
  const snapPage = useCallback(() => {
    const box = pageBoxRef.current, cv = canvasRef.current;
    if (!box || !cv) return;
    const dpr = window.devicePixelRatio || 1;
    const r = cv.getBoundingClientRect();
    const bx = r.left - snapOffRef.current.x, by = r.top - snapOffRef.current.y;   // position without our nudge
    const nx = (Math.round(bx * dpr) - bx * dpr) / dpr, ny = (Math.round(by * dpr) - by * dpr) / dpr;
    if (Math.abs(nx - snapOffRef.current.x) < 0.002 && Math.abs(ny - snapOffRef.current.y) < 0.002) return;
    snapOffRef.current = { x: nx, y: ny };
    box.style.transform = (Math.abs(nx) > 0.001 || Math.abs(ny) > 0.001) ? `translate(${nx}px, ${ny}px)` : "";
  }, []);
  // Re-snap after every render, scroll and resize.
  useLayoutEffect(() => { snapPage(); });
  useEffect(() => {
    let raf = 0;
    const onMove = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(snapPage); };
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", onMove, true); window.removeEventListener("resize", onMove); };
  }, [snapPage]);

  // ── Zoom (Acrobat-style: −/+ magnifiers, % field, presets, fit width/page) ──
  const zoomAnchorRef = useRef(null);
  const lastWheelRef  = useRef(0);
  const zoomTo = (s, anchor) => {
    s = Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, Math.round(s * 1000) / 1000));
    if (Math.abs(s - scale) < 1e-4) return;
    // Keep the point under the cursor (or the centre of the visible page) in place.
    const ov = overlayRef.current?.getBoundingClientRect();
    if (ov && ov.width && pageBase) {
      let cx = anchor?.clientX, cy = anchor?.clientY;
      if (cx == null) {
        cx = (Math.max(ov.left, 0) + Math.min(ov.right, window.innerWidth)) / 2;
        cy = (Math.max(ov.top, 0) + Math.min(ov.bottom, window.innerHeight)) / 2;
      }
      const k = ov.width / pageBase.w;
      zoomAnchorRef.current = { px: (cx - ov.left) / k, py: (cy - ov.top) / k, cx, cy };
    }
    setScale(s);
  };
  const applyZoomAnchor = (canvas, baseW) => {
    const a = zoomAnchorRef.current;
    if (!a) return;
    zoomAnchorRef.current = null;
    const r = canvas.getBoundingClientRect(), k = r.width / baseW;
    const dx = r.left + a.px * k - a.cx, dy = r.top + a.py * k - a.cy;
    if (leftColRef.current && Math.abs(dx) > 0.5) leftColRef.current.scrollLeft += dx;
    const sp = getScrollParent(canvas);
    if (Math.abs(dy) > 0.5) { if (sp) sp.scrollTop += dy; else window.scrollBy(0, dy); }
  };
  const zoomStep = (dir, anchor) => {
    const next = dir > 0 ? ZOOM_STEPS.find(z => z > scale + 1e-3) : [...ZOOM_STEPS].reverse().find(z => z < scale - 1e-3);
    setZoomMode("custom");
    if (next) zoomTo(next, anchor);
  };
  const fitScale = (mode) => {
    const col = leftColRef.current;
    if (!pageBase || !col || col.clientWidth < 40) return null;   // hidden (another tool is open)
    const fw = (col.clientWidth - 8) / pageBase.w;
    if (mode === "fitWidth") return fw;
    const sp = getScrollParent(col);
    const availH = (sp ? sp.clientHeight : window.innerHeight) - 56;
    return Math.min(fw, availH / pageBase.h);
  };
  const applyFit = (mode) => {
    const s = fitScale(mode);
    if (!s) return;
    setZoomMode(mode);
    zoomTo(s);
    if (mode === "fitPage") setTimeout(() => pageBoxRef.current?.scrollIntoView({ block: "start" }), 80);
  };
  // Fit modes follow window resizes and pages of a different size.
  useEffect(() => {
    if (zoomMode === "custom") return;
    const refit = () => { const s = fitScale(zoomMode); if (s && Math.abs(s - scale) > 0.004) zoomTo(s); };
    refit();
    window.addEventListener("resize", refit);
    return () => window.removeEventListener("resize", refit);
  }, [zoomMode, pageBase, scale]);
  // Ctrl + mouse wheel zooms around the cursor.
  useEffect(() => {
    const el = leftColRef.current;
    if (!el) return;
    const onWheel = (e) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      e.preventDefault();
      const now = Date.now();
      if (now - lastWheelRef.current < 90) return;
      lastWheelRef.current = now;
      zoomStep(e.deltaY < 0 ? 1 : -1, { clientX: e.clientX, clientY: e.clientY });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  // ── Sticky notes: drag to move (icon or its image window), hover preview, images ──
  const pagePoint = (clientX, clientY) => {
    const r = overlayRef.current.getBoundingClientRect();
    const k = pageBase && r.width ? pageBase.w / r.width : 1 / scale;
    return { x: (clientX - r.left) * k, y: (clientY - r.top) * k };
  };
  const startNoteDrag = (e, ann, part) => {
    if (e.button !== 0) return;
    e.stopPropagation(); e.preventDefault();
    setHoverNote(null);
    const p0 = pagePoint(e.clientX, e.clientY);
    const st = { cx: e.clientX, cy: e.clientY, moved: false, base: annotations, last: null };
    noteDragRef.current = st;
    const maxX = (pageBase?.w || 600) - 4, maxY = (pageBase?.h || 800) - 4;
    const move = (ev) => {
      if (!st.moved && Math.hypot(ev.clientX - st.cx, ev.clientY - st.cy) < 4) return;
      st.moved = true;
      const p = pagePoint(ev.clientX, ev.clientY), dx = p.x - p0.x, dy = p.y - p0.y;
      st.last = st.base.map(a => a.id !== ann.id ? a : part === "image"
        ? { ...a, image: { ...a.image, dx: ann.image.dx + dx, dy: ann.image.dy + dy } }
        : { ...a, x: Math.min(maxX, Math.max(0, ann.x + dx)), y: Math.min(maxY, Math.max(0, ann.y + dy)) });
      setAnnotations(st.last);
    };
    const up = () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("mouseup", up);
      noteDragRef.current = null;
      if (st.moved && st.last) { pushHistory(st.last); setSelected(ann.id); }
      else if (part === "image") setLightbox(ann.image.src);
      else openCommentPopup(ann);
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
  };
  const showHover = (ann, e) => {
    if (activeComment != null || noteDragRef.current) return;
    const r = e.currentTarget.getBoundingClientRect();
    let left = r.right + 10, top = r.top - 6;
    if (left + 290 > window.innerWidth - 8) left = Math.max(8, r.left - 300);
    if (top + 220 > window.innerHeight - 8) top = Math.max(8, window.innerHeight - 228);
    setHoverNote({ id: ann.id, left, top });
  };
  const hideHover = () => setHoverNote(null);
  // Attach / replace the image of a sticky note (small window next to the note).
  const attachNoteImage = async (id, file) => {
    if (!file || !/^image\//.test(file.type || "")) return;
    try {
      const { src, aspect } = await prepareNoteImage(file);
      setAnnotations(prev => prev.map(x => {
        if (x.id !== id) return x;
        let w = x.image ? x.image.w : 130, h = w * aspect;
        if (h > 160) { h = 160; w = h / aspect; }
        return { ...x, image: { src, dx: x.image ? x.image.dx : 30 / scale, dy: x.image ? x.image.dy : 0, w, h, show: x.image ? x.image.show : true } };
      }));
    } catch (_) { setError("Could not read that image."); }
  };
  const setNoteImageSize = (id, width) => setAnnotations(prev => prev.map(x => {
    if (x.id !== id || !x.image) return x;
    const aspect = x.image.h / x.image.w;
    return { ...x, image: { ...x.image, w: width, h: width * aspect } };
  }));

  // ── Unsaved changes: warn before closing / reloading (browser + desktop app) ──
  const annotationsRef = useRef(annotations);
  annotationsRef.current = annotations;
  const savedAnnsRef = useRef(null);            // annotations as last loaded / saved
  useEffect(() => {
    const onBeforeUnload = (e) => {
      if (!file || savedAnnsRef.current === null || annotationsRef.current === savedAnnsRef.current) return;
      e.preventDefault();
      e.returnValue = "";                       // standard "Leave site?" prompt / desktop dialog
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [file]);

  // After a PDF loads, its annotations are the "clean" state.
  useEffect(() => { if (docVersion) savedAnnsRef.current = annotations; }, [docVersion]);

  // ── Sharp at any display scaling: re-render when devicePixelRatio changes
  // (window moved to another monitor, OS scaling or browser zoom changed) ──
  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    const onChange = () => setDprVersion(v => v + 1);
    if (mq.addEventListener) mq.addEventListener("change", onChange); else mq.addListener(onChange);
    return () => { if (mq.removeEventListener) mq.removeEventListener("change", onChange); else mq.removeListener(onChange); };
  }, [dprVersion]);

  // ── Page navigation: go to a page and show its top ──
  const goToPage = (i) => {
    if (!pageCount) return;
    const n = Math.min(pageCount - 1, Math.max(0, i));
    if (n === currentPage) return;
    setCurrentPage(n);
    setSelected(null);
    // Show the top of the new page if we were scrolled down into the old one.
    requestAnimationFrame(() => {
      const box = pageBoxRef.current;
      if (box && box.getBoundingClientRect().top < 0) box.scrollIntoView({ block: "start" });
    });
  };

  // Mouse position in PAGE units (independent of zoom).
  const getCanvasPos = (e) => {
    const rect = overlayRef.current.getBoundingClientRect();
    const k = pageBase && rect.width ? pageBase.w / rect.width : 1 / scale;
    return { x: (e.clientX - rect.left) * k, y: (e.clientY - rect.top) * k };
  };

  const pageAnnotations = annotations.filter(a => a.page === currentPage && a.type !== "reply");

  const onMouseDown = (e) => {
    const pos = getCanvasPos(e);

    if (editMode === "select") {
      const hit = [...pageAnnotations].reverse().find(a => {
        // Test in the annotation's own (unrotated) frame.
        const q = a.rot ? (() => { const pv = annPivot(a); return rotPt(pos.x, pos.y, pv.x, pv.y, -a.rot); })() : pos;
        if (a.type === "text") return q.x >= a.x && q.x <= a.x + 300 && q.y >= a.y - a.fontSize - 4 && q.y <= a.y + 8;
        if (a.type === "sign") return q.x >= a.x - 10 && q.x <= a.x + 100 && q.y >= a.y - 10 && q.y <= a.y + 60;
        return q.x >= a.x && q.x <= a.x + a.w && q.y >= a.y && q.y <= a.y + a.h;
      });
      if (hit) {
        setSelected(hit.id);
        if (!hit.existing) {                 // imported PDF notes are fixed to their text
          dragAnnRef.current = hit.id;
          dragOffRef.current = { x: pos.x - hit.x, y: pos.y - hit.y };
        }
      } else setSelected(null);
      return;
    }

    if (editMode === "note") {
      const k = 1 / scale;
      const nn = { id: Date.now(), page: currentPage, type: "sticky", x: pos.x - (STICKY_PX / 2) * k, y: pos.y - (STICKY_PX / 2) * k,
                   w: 20, h: 20, color: noteColor, comment: "", date: Date.now(), image: null };
      pushHistory([...annotations, nn]);
      openCommentPopup(nn);
      return;
    }

    if (editMode === "addText") {
      setPendingPos(pos);
      setTextInput("");
      setShowTextModal(true);
      return;
    }

    if (editMode === "image") {
      // Step 1 — click to mark placement position, then immediately open file picker
      setImagePlacedPos(pos);
      setImageDataUrl(null);
      setImageFile(null);
      setImageNatSize(null);
      setImageDispW(200);
      setImageDispH(150);
      // Auto-open file picker right after position is set
      setTimeout(() => imageInputRef.current?.click(), 50);
      return;
    }

    if (editMode === "sign") {
      // Click sets placement position, then open the drawing pad modal
      setPendingSigPos(pos);
      setShowSigModal(true);
      return;
    }

    setDrawing(true); setDrawStart(pos); setTempRect(null);
  };

  const onMouseMove = (e) => {
    const pos = getCanvasPos(e);
    // dragAnnRef works across mode changes (image placement auto-switches to select)
    if (dragAnnRef.current) {
      setAnnotations(prev => prev.map(a =>
        a.id === dragAnnRef.current ? { ...a, x: pos.x - dragOffRef.current.x, y: pos.y - dragOffRef.current.y } : a
      ));
      return;
    }
    if (drawing && drawStart) {
      let rawW = Math.abs(pos.x - drawStart.x);
      let rawH = Math.abs(pos.y - drawStart.y);
      if (editMode === "image" && lockAspect && imageNatSize && rawW > 0) {
        rawH = rawW * (imageNatSize.h / imageNatSize.w);
      }
      setTempRect({ x: Math.min(pos.x, drawStart.x), y: Math.min(pos.y, drawStart.y), w: rawW, h: rawH });
    }
  };

  const onMouseUp = () => {
    // Always clear drag ref regardless of mode
    if (dragAnnRef.current) {
      pushHistory([...annotations]);
      dragAnnRef.current = null;
      return;
    }
    if (drawing && tempRect && tempRect.w > 4 && tempRect.h > 4) {
      if (editMode === "image" && imageDataUrl) {
        pushHistory([...annotations, {
          id: Date.now(), page: currentPage, type: "image",
          ...tempRect, src: imageDataUrl, mimeType: imageFile?.type || "image/png",
        }]);
      } else {
        const newAnn = {
          id: Date.now(), page: currentPage,
          type: editMode === "rect" ? shapeType : editMode,
          ...tempRect,
          strokeColor: editMode === "rect" ? fontColor : "transparent",
          strokeWidth: editMode === "rect" ? strokeWidth : 1.5,
          fillShape: editMode === "rect" ? fillShape : false,
          fillColor: editMode === "rect" ? fontColor : undefined,
          color: editMode === "redact" ? redactColor : editMode === "highlight" ? highlightColor : undefined,
          date: Date.now(),
        };
        pushHistory([...annotations, newAnn]);
        if (editMode === "highlight") setSelected(newAnn.id);   // reveal the note badge immediately
      }
    }
    setDrawing(false); setDrawStart(null); setTempRect(null);
  };

  const confirmText = () => {
    if (!textInput.trim() || !pendingPos) { setShowTextModal(false); return; }
    pushHistory([...annotations, {
      id: Date.now(), page: currentPage, type: "text",
      x: pendingPos.x, y: pendingPos.y,
      text: textInput, fontSize, color: fontColor,
      fontFamily, bold, italic, underline,
    }]);
    setShowTextModal(false);
    setTextInput("");
  };

  const confirmSig = ({ dataUrl, ratio }) => {
    if (!pendingSigPos) return;
    const w = 160;                                  // default on-page width (page units ≈ pt)
    const h = Math.round(w / (ratio || 2.4));       // preserve the signature's true proportions
    pushHistory([...annotations, {
      id: Date.now(), page: currentPage, type: "image",
      x: pendingSigPos.x - w / 2, y: pendingSigPos.y - h / 2,
      w, h,
      src: dataUrl, mimeType: "image/png", isSignature: true,
    }]);
    setShowSigModal(false);
    setPendingSigPos(null);
    setEditMode("select");
  };

  const cancelSig = () => { setShowSigModal(false); setPendingSigPos(null); };
  const cancelText = () => { setShowTextModal(false); setTextInput(""); };

  const deleteSelected = () => {
    if (!selected) return;
    removeAnnotation(selected);
  };

  // Insert a Greek/science symbol. Rendered to a transparent PNG (so it exports
  // to PDF regardless of font support) and placed as a movable/resizable image.
  const insertSymbol = (ch) => {
    const fs = 72, pad = 10;
    const meas = document.createElement("canvas").getContext("2d");
    meas.font = `${fs}px 'Times New Roman', serif`;
    const w = Math.max(24, Math.ceil(meas.measureText(ch).width) + pad * 2);
    const h = Math.ceil(fs * 1.25) + pad;
    const EX = 4;
    const cvs = document.createElement("canvas");
    cvs.width = w * EX; cvs.height = h * EX;
    const ctx = cvs.getContext("2d");
    ctx.scale(EX, EX);
    ctx.fillStyle = fontColor || "#000000";
    ctx.font = `${fs}px 'Times New Roman', serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(ch, w / 2, h / 2);
    const dataUrl = cvs.toDataURL("image/png");
    const dispH = 40, dispW = Math.round((w / h) * dispH);
    const newAnn = {
      id: Date.now(), page: currentPage, type: "image", isSymbol: true,
      x: 60, y: 60, w: dispW, h: dispH, src: dataUrl, mimeType: "image/png",
    };
    pushHistory([...annotations, newAnn]);
    setSelected(newAnn.id);
    setEditMode("select");
    setShowSymbols(false);
  };

  const savePDF = async (opts = {}) => {
    if (!pdfDoc) return false;
    let ok = false;
    setSaving(true);
    try {
      const { rgb, StandardFonts, PDFName, PDFNumber, PDFArray, PDFDict, PDFHexString, PDFString, PDFRawStream, PDFBool, PDFRef, degrees } = pdfLib;
      // Re-load the ORIGINAL file for every save so output never accumulates
      // duplicate annotations or re-stamped drawings across repeated saves.
      const doc   = file ? await pdfLib.PDFDocument.load(await file.arrayBuffer()) : pdfDoc;
      const pages = doc.getPages();
      const ctx   = doc.context;

      // Page units → PDF user space, through the same pdf.js viewport used for
      // display (handles CropBox offsets and rotated pages).
      const vps = {};
      for (const p of new Set(annotations.map(a => a.page))) {
        try {
          const pg = await pdfJsDocRef.current.getPage(p + 1);
          vps[p] = pg.getViewport({ scale: 1, rotation: viewRotation(pg, p) });
        } catch (_) {}
      }
      const toPdf = (pi, x, y) => vps[pi] ? vps[pi].convertToPdfPoint(x, y) : [x, pages[pi].getSize().height - y];
      const boxToPdf = (pi, x, y, w, h) => {
        const [ax, ay] = toPdf(pi, x, y), [bx, by] = toPdf(pi, x + w, y + h);
        return { x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(bx - ax), h: Math.abs(by - ay) };
      };

      const hexToRgb = hex => {
        const r = parseInt(hex.slice(1,3),16)/255;
        const g = parseInt(hex.slice(3,5),16)/255;
        const b = parseInt(hex.slice(5,7),16)/255;
        return rgb(r,g,b);
      };

      // ── Real PDF annotations (Adobe-compatible) ──
      const numArr = (nums) => { const a = PDFArray.withContext(ctx); nums.forEach(n => a.push(PDFNumber.of(n))); return a; };
      // A Highlight markup annotation with QuadPoints, colour, an appearance
      // stream (so every viewer renders it) and the note in /Contents.
      const addHighlightAnnot = (page, ann) => {
        const b = boxToPdf(ann.page, ann.x, ann.y, ann.w, ann.h);
        const x1 = b.x, x2 = b.x + b.w, y1 = b.y, y2 = b.y + b.h;
        const w = Math.max(1, x2 - x1), h = Math.max(1, y2 - y1);
        const m = (ann.color || "rgba(255,230,0,0.45)").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
        const cr = m ? +m[1]/255 : 1, cg = m ? +m[2]/255 : 0.9, cb = m ? +m[3]/255 : 0;
        const ca = m && m[4] ? +m[4] : 0.4;
        // ExtGState (Multiply blend + opacity) + appearance form XObject
        const gs = PDFDict.withContext(ctx);
        gs.set(PDFName.of("Type"), PDFName.of("ExtGState"));
        gs.set(PDFName.of("BM"), PDFName.of("Multiply"));
        gs.set(PDFName.of("ca"), PDFNumber.of(ca));
        const gsRef = ctx.register(gs);
        const extg = PDFDict.withContext(ctx); extg.set(PDFName.of("GS"), gsRef);
        const res = PDFDict.withContext(ctx); res.set(PDFName.of("ExtGState"), extg);
        const apDict = PDFDict.withContext(ctx);
        apDict.set(PDFName.of("Type"), PDFName.of("XObject"));
        apDict.set(PDFName.of("Subtype"), PDFName.of("Form"));
        apDict.set(PDFName.of("FormType"), PDFNumber.of(1));
        apDict.set(PDFName.of("BBox"), numArr([0, 0, w, h]));
        apDict.set(PDFName.of("Resources"), res);
        const apBytes = new TextEncoder().encode(`/GS gs ${cr.toFixed(4)} ${cg.toFixed(4)} ${cb.toFixed(4)} rg 0 0 ${w.toFixed(2)} ${h.toFixed(2)} re f`);
        apDict.set(PDFName.of("Length"), PDFNumber.of(apBytes.length));
        const apRef = ctx.register(PDFRawStream.of(apDict, apBytes));
        const apN = PDFDict.withContext(ctx); apN.set(PDFName.of("N"), apRef);

        const annot = PDFDict.withContext(ctx);
        annot.set(PDFName.of("Type"), PDFName.of("Annot"));
        annot.set(PDFName.of("Subtype"), PDFName.of("Highlight"));
        annot.set(PDFName.of("Rect"), numArr([x1, y1, x2, y2]));
        annot.set(PDFName.of("QuadPoints"), numArr([x1, y2, x2, y2, x1, y1, x2, y1]));
        annot.set(PDFName.of("C"), numArr([cr, cg, cb]));
        annot.set(PDFName.of("CA"), PDFNumber.of(ca));
        annot.set(PDFName.of("F"), PDFNumber.of(4));
        annot.set(PDFName.of("T"), PDFHexString.fromText("PDF Tools"));
        annot.set(PDFName.of("M"), PDFString.of(pdfDateNow()));
        if (ann.comment) annot.set(PDFName.of("Contents"), PDFHexString.fromText(ann.comment));
        annot.set(PDFName.of("AP"), apN);
        page.node.addAnnot(ctx.register(annot));
      };
      // A Text (sticky-note) annotation carrying a comment on a non-highlight item.
      const addTextNote = (page, ann) => {
        const vb = ann.w != null ? annVisBox(ann) : ann;
        const [x, y] = toPdf(ann.page, vb.x, vb.y);
        const annot = PDFDict.withContext(ctx);
        annot.set(PDFName.of("Type"), PDFName.of("Annot"));
        annot.set(PDFName.of("Subtype"), PDFName.of("Text"));
        annot.set(PDFName.of("Name"), PDFName.of("Comment"));
        annot.set(PDFName.of("Rect"), numArr([x, y - 20, x + 20, y]));
        annot.set(PDFName.of("F"), PDFNumber.of(4));
        annot.set(PDFName.of("Open"), PDFBool.False);
        annot.set(PDFName.of("T"), PDFHexString.fromText("PDF Tools"));
        annot.set(PDFName.of("M"), PDFString.of(pdfDateNow()));
        annot.set(PDFName.of("Contents"), PDFHexString.fromText(ann.comment || ""));
        page.node.addAnnot(ctx.register(annot));
      };

      // embed fonts once
      const fontMap = {
        Helvetica:      await doc.embedFont(StandardFonts.Helvetica),
        HelveticaBold:  await doc.embedFont(StandardFonts.HelveticaBold),
        TimesRoman:     await doc.embedFont(StandardFonts.TimesRoman),
        TimesRomanBold: await doc.embedFont(StandardFonts.TimesRomanBold),
        Courier:        await doc.embedFont(StandardFonts.Courier),
        CourierBold:    await doc.embedFont(StandardFonts.CourierBold),
      };

      const pickFont = (ann) => {
        const fo = FONT_OPTIONS.find(f => f.value === ann.fontFamily) || FONT_OPTIONS[0];
        const key = fo.pdfLib + (ann.bold ? "Bold" : "");
        return fontMap[key] || fontMap[fo.pdfLib] || fontMap["Helvetica"];
      };

      // ── Sticky notes: icon appearance + image window (grouped Stamp) ──
      const hex01 = (hex) => { const h = (hex || NOTE_COLORS[0]).replace("#", ""); return [0, 2, 4].map(i => (parseInt(h.substr(i, 2), 16) || 0) / 255); };
      const formAP = (bbox, bytes, resources) => {
        const fd = PDFDict.withContext(ctx);
        fd.set(PDFName.of("Type"), PDFName.of("XObject"));
        fd.set(PDFName.of("Subtype"), PDFName.of("Form"));
        fd.set(PDFName.of("BBox"), numArr(bbox));
        if (resources) fd.set(PDFName.of("Resources"), resources);
        fd.set(PDFName.of("Length"), PDFNumber.of(bytes.length));
        const n = PDFDict.withContext(ctx); n.set(PDFName.of("N"), ctx.register(PDFRawStream.of(fd, bytes)));
        return n;
      };
      // 20×20 speech bubble with three text lines — same look as in the app.
      const stickyAP = (color) => {
        const [r, g, b] = hex01(color), f = (v) => v.toFixed(3);
        const ops = `q ${f(r)} ${f(g)} ${f(b)} rg ${f(r*.5)} ${f(g*.5)} ${f(b*.5)} RG 1 w 1 j `
          + `1.5 17 m 1.5 18.1 2.4 19 3.5 19 c 16.5 19 l 17.6 19 18.5 18.1 18.5 17 c 18.5 7.5 l 18.5 6.4 17.6 5.5 16.5 5.5 c `
          + `9.5 5.5 l 5 1.5 l 5 5.5 l 3.5 5.5 l 2.4 5.5 1.5 6.4 1.5 7.5 c h B `
          + `${f(r*.35)} ${f(g*.35)} ${f(b*.35)} RG 1.2 w 1 J 5 15 m 15 15 l S 5 12.3 m 15 12.3 l S 5 9.6 m 11 9.6 l S Q`;
        return formAP([0, 0, 20, 20], new TextEncoder().encode(ops));
      };
      // The note's image window: a Stamp grouped with the note (/IRT + /RT /Group),
      // so Acrobat moves/deletes them together; /PTNoteImage lets this app find it.
      const addNoteImage = async (page, ann, noteRef) => {
        const im = ann.image;
        if (!im || !im.src) return;
        const img = await doc.embedJpg(dataUrlToBytes(im.src));
        const b = boxToPdf(ann.page, ann.x + im.dx, ann.y + im.dy, im.w, im.h);
        const xo = PDFDict.withContext(ctx); xo.set(PDFName.of("Im0"), img.ref);
        const res = PDFDict.withContext(ctx); res.set(PDFName.of("XObject"), xo);
        const st = PDFDict.withContext(ctx);
        st.set(PDFName.of("Type"), PDFName.of("Annot"));
        st.set(PDFName.of("Subtype"), PDFName.of("Stamp"));
        st.set(PDFName.of("Rect"), numArr([b.x, b.y, b.x + b.w, b.y + b.h]));
        st.set(PDFName.of("F"), PDFNumber.of(im.show ? 4 : 6));          // print; + hidden when "Show on page" is off
        st.set(PDFName.of("IRT"), noteRef);
        st.set(PDFName.of("RT"), PDFName.of("Group"));
        st.set(PDFName.of("T"), PDFHexString.fromText("PDF Tools"));
        st.set(PDFName.of("M"), PDFString.of(pdfDateNow()));
        st.set(PDFName.of("Contents"), PDFHexString.fromText("Image attached to a comment"));
        st.set(PDFName.of("PTNoteImage"), PDFBool.True);
        st.set(PDFName.of("AP"), formAP([0, 0, b.w, b.h], new TextEncoder().encode(`q ${b.w.toFixed(3)} 0 0 ${b.h.toFixed(3)} 0 0 cm /Im0 Do Q`), res));
        page.node.addAnnot(ctx.register(st));
      };
      const rectOf = (ann) => { const b = boxToPdf(ann.page, ann.x, ann.y, ann.w, ann.h); return [b.x, b.y, b.x + b.w, b.y + b.h]; };

      // ── Imported notes: edit in place, delete removed ones ──
      // Each carries the exact /Annots index it was read from (in the original
      // file, which is re-loaded above), so the original annotation is updated
      // rather than duplicated. A note deleted in the app is removed together
      // with its pop-up window; clearing a note's text keeps the highlight.
      const present = new Map(annotations.filter(a => a.existing).map(a => [a.id, a]));
      const removals = new Map();   // page index → Set of /Annots indices
      const markRemove = (pi, idx) => { if (typeof idx !== "number") return; if (!removals.has(pi)) removals.set(pi, new Set()); removals.get(pi).add(idx); };
      for (const imp of importedRef.current) {
        const ann = present.get(imp.id);
        if (!ann) {
          markRemove(imp.page, imp.annotIndex); markRemove(imp.page, imp.popupIndex); markRemove(imp.page, imp.imgIndex);
          (imp.stateIdx || []).forEach(i => markRemove(imp.page, i));
          continue;
        }
        const text = (ann.comment || "").trim();
        const textChanged = text !== (ann.origComment || "");
        const isSticky = ann.type === "sticky";
        const moved = isSticky && (Math.abs(ann.x - ann.origX) > 0.01 || Math.abs(ann.y - ann.origY) > 0.01);
        const recolored = isSticky && ann.color !== ann.origColor;
        const imgChanged = isSticky && (moved || noteImageKey(ann) !== ann.origImgKey);
        if (!textChanged && !moved && !recolored && !imgChanged) continue;
        try {
          const annots = pages[imp.page].node.Annots && pages[imp.page].node.Annots();
          const d = annots && annots.lookup(imp.annotIndex, PDFDict);
          if (!d) continue;
          if (textChanged) {
            if (text) d.set(PDFName.of("Contents"), PDFHexString.fromText(text));
            else d.delete(PDFName.of("Contents"));
            d.delete(PDFName.of("RC"));      // Acrobat shows the rich-text copy first — it would still hold the old text
          }
          if (moved) {
            // New position; its pop-up window moves by the same amount.
            const o = d.lookup(PDFName.of("Rect"), PDFArray), nr = rectOf(ann);
            const ox = o ? Math.min(o.lookup(0).asNumber(), o.lookup(2).asNumber()) : nr[0];
            const oy = o ? Math.max(o.lookup(1).asNumber(), o.lookup(3).asNumber()) : nr[3];
            d.set(PDFName.of("Rect"), numArr(nr));
            const pd = typeof imp.popupIndex === "number" ? annots.lookup(imp.popupIndex, PDFDict) : null;
            const pr = pd && pd.lookup(PDFName.of("Rect"), PDFArray);
            if (pr) { const dx = nr[0] - ox, dy = nr[3] - oy; pd.set(PDFName.of("Rect"), numArr([0, 1, 2, 3].map(k => pr.lookup(k).asNumber() + (k % 2 ? dy : dx)))); }
          }
          if (recolored) { d.set(PDFName.of("C"), numArr(hex01(ann.color))); d.set(PDFName.of("AP"), stickyAP(ann.color)); }
          if (imgChanged) {
            markRemove(imp.page, imp.imgIndex);                      // old image window (if any)
            if (ann.image) await addNoteImage(pages[imp.page], ann, annots.get(imp.annotIndex));
          }
          d.set(PDFName.of("M"), PDFString.of(pdfDateNow()));
        } catch (_) { /* leave the original untouched on any error */ }
      }
      // Remove highest-index-first so earlier indices stay valid.
      for (const [pi, set] of removals) {
        const annots = pages[pi].node.Annots && pages[pi].node.Annots();
        if (!annots) continue;
        for (const idx of [...set].sort((a, b) => b - a)) {
          if (idx >= annots.size()) continue;
          try { const ref = annots.get(idx); annots.remove(idx); if (ref instanceof PDFRef) { try { ctx.delete(ref); } catch (_) {} } } catch (_) {}
        }
      }

      for (const ann of annotations) {
        const page = pages[ann.page];
        if (!page || ann.type === "reply" || ann.type === "note" || ann.type === "sticky") continue;
        const P = (x, y) => toPdf(ann.page, x, y);
        const B = () => boxToPdf(ann.page, ann.x, ann.y, ann.w, ann.h);

        // The page's view rotation (0/90/180/270, incl. rotations made in the
        // editor): text, images and shapes are drawn so they appear upright and
        // exactly where they were placed, in every viewer.
        const R = vps[ann.page] ? ((vps[ann.page].rotation % 360) + 360) % 360 : 0;
        const V = (vx, vy) => { const [x, y] = P(vx, vy); return { x, y }; };

        if (ann.type === "text" && ann.text) {
          // Standard PDF fonts only cover Western European characters; Turkish
          // ş ğ ı İ, Greek, math symbols, arrows, ✓ … use the bundled Unicode font.
          let f = pickFont(ann);
          try { f.encodeText(ann.text.replace(/\r?\n/g, "")); } catch (_) { f = await unicodeFont(doc, !!ann.bold); }
          const textSize = ann.fontSize * 1.1, lh = ann.fontSize * 1.3, col = hexToRgb(ann.color || "#000000");
          const o = V(ann.x, ann.y), ar = ann.rot || 0;
          page.drawText(ann.text, { x: o.x, y: o.y, size: textSize, lineHeight: lh, font: f, color: col, rotate: degrees(R - ar) });
          // Underline (pdf-lib has no textDecoration) — one per line.
          if (ann.underline) {
            ann.text.split(/\r?\n/).forEach((line, li) => {
              if (!line) return;
              const uy = ann.y + li * lh + textSize * 0.15;
              const a1 = rotPt(ann.x, uy, ann.x, ann.y, ar), a2 = rotPt(ann.x + f.widthOfTextAtSize(line, textSize), uy, ann.x, ann.y, ar);
              page.drawLine({ start: V(a1.x, a1.y), end: V(a2.x, a2.y), thickness: Math.max(0.5, textSize * 0.07), color: col });
            });
          }
        }
        if (ann.type === "redact") {
          const rc = ann.color === "white" ? rgb(1,1,1) : rgb(0,0,0);
          const b = B();
          page.drawRectangle({ x: b.x, y: b.y, width: b.w, height: b.h, color: rc });
        }
        if (ann.existing) continue;   // already in the PDF (pdf-lib preserves it) — don't duplicate
        if (ann.type === "highlight") {
          // Save as a real, Adobe-compatible Highlight annotation (with its note),
          // not a baked-in rectangle — so the note survives save/reopen.
          addHighlightAnnot(page, ann);
        }
        if (["rect","circle","triangle","arrow","arrowUp","star","diamond","line","dblArrow","callout","checkmark","cross"].includes(ann.type)) {
          // Same geometry as the on-screen overlay (view coordinates), drawn as
          // SVG paths placed at the page's view origin and rotation.
          const sc = hexToRgb(ann.strokeColor || "#000000");
          const fc = ann.fillShape ? hexToRgb(ann.fillColor || ann.strokeColor || "#000000") : undefined;
          const bw = ann.strokeWidth || 1.5;
          // Path in the shape's own frame (origin = box centre), placed at the
          // centre and turned with the page view (+ the shape's own rotation).
          const { w, h } = ann, x = -w / 2, y = -h / 2, cx = 0, cy = 0;
          const o = V(ann.x + w / 2, ann.y + h / 2), rr = degrees(R - (ann.rot || 0));
          const path = (d, fill, width = bw) => page.drawSvgPath(d, { x: o.x, y: o.y, rotate: rr, color: fill, borderColor: sc, borderWidth: width });
          const stroke = (d, width = bw) => path(d, undefined, width);
          const head = (d) => page.drawSvgPath(d, { x: o.x, y: o.y, rotate: rr, color: sc, borderColor: sc, borderWidth: 0.5 });
          const t = ann.type;
          if (t === "rect")     path(`M${x} ${y}H${x + w}V${y + h}H${x}Z`, fc);
          if (t === "circle")   path(`M${cx - w / 2} ${cy}A${w / 2} ${h / 2} 0 1 0 ${cx + w / 2} ${cy}A${w / 2} ${h / 2} 0 1 0 ${cx - w / 2} ${cy}Z`, fc);
          if (t === "triangle") path(`M${cx} ${y}L${x} ${y + h}L${x + w} ${y + h}Z`, fc);
          if (t === "diamond")  path(`M${cx} ${y}L${x + w} ${cy}L${cx} ${y + h}L${x} ${cy}Z`, fc);
          if (t === "star") {
            const R1 = Math.min(w, h) / 2, R2 = Math.min(w, h) / 4;
            path(Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? R2 : R1; return `${i ? "L" : "M"}${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)}`; }).join("") + "Z", fc);
          }
          if (t === "callout") { const tl = 14; path(`M${x} ${y}H${x + w}V${y + h - tl}H${x + 28}L${x + 20} ${y + h}L${x + 16} ${y + h - tl}H${x}Z`, fc); }
          if (t === "line")     stroke(`M${x} ${y + h}L${x + w} ${y}`);
          if (t === "arrow")    { const mx = x + w - 12; stroke(`M${x} ${cy}L${mx} ${cy}`); head(`M${x + w} ${cy}L${mx} ${cy - 8}L${mx} ${cy + 8}Z`); }
          if (t === "arrowUp")  { const my = y + 12; stroke(`M${cx} ${y + h}L${cx} ${my}`); head(`M${cx} ${y}L${cx - 8} ${my}L${cx + 8} ${my}Z`); }
          if (t === "dblArrow") { const lx = x + 12, rx = x + w - 12; stroke(`M${lx} ${cy}L${rx} ${cy}`); head(`M${x} ${cy}L${lx} ${cy - 8}L${lx} ${cy + 8}Z`); head(`M${x + w} ${cy}L${rx} ${cy - 8}L${rx} ${cy + 8}Z`); }
          if (t === "checkmark") stroke(`M${x + w * 0.08} ${y + h * 0.5}L${x + w * 0.38} ${y + h * 0.82}L${x + w * 0.92} ${y + h * 0.18}`, bw * 1.4);
          if (t === "cross")    { const p = w * 0.1; stroke(`M${x + p} ${y + p}L${x + w - p} ${y + h - p}M${x + w - p} ${y + p}L${x + p} ${y + h - p}`, bw * 1.4); }
        }
        if (ann.type === "sign" && ann.points?.length > 1) {
          for (let i = 0; i < ann.points.length - 1; i++) {
            page.drawLine({ start: V(ann.points[i].x, ann.points[i].y), end: V(ann.points[i+1].x, ann.points[i+1].y), thickness: 1.5, color: rgb(0,0,0.7) });
          }
        }
        if (ann.type === "image" && ann.src) {
          try {
            // Convert any image format (incl. GIF) to PNG via an offscreen canvas
            const imgEl = await new Promise((res, rej) => {
              const i = new Image();
              i.onload = () => res(i);
              i.onerror = rej;
              i.src = ann.src;
            });
            const cvs = document.createElement("canvas");
            cvs.width  = imgEl.naturalWidth  || 400;
            cvs.height = imgEl.naturalHeight || 300;
            cvs.getContext("2d").drawImage(imgEl, 0, 0);
            const embeddedImg = await doc.embedPng(dataUrlToBytes(cvs.toDataURL("image/png")));
            cvs.width = cvs.height = 0;
            // Anchor = the image's bottom-left corner as seen on screen, rotated with the page view.
            const ar = ann.rot || 0, bl = rotPt(ann.x, ann.y + ann.h, ann.x + ann.w / 2, ann.y + ann.h / 2, ar);
            const o = V(bl.x, bl.y);
            page.drawImage(embeddedImg, { x: o.x, y: o.y, width: ann.w, height: ann.h, rotate: degrees(R - ar) });
          } catch (_) { /* skip unembeddable images */ }
        }
      }

      // Persist comments attached to non-highlight items (shapes, images, symbols)
      // as Adobe sticky-note annotations so they survive save/reopen too.
      // New sticky notes → real Text annotations (+ image window), Adobe-compatible.
      for (const ann of annotations) {
        if (ann.type !== "sticky" || ann.existing || !pages[ann.page]) continue;
        try {
          const t = PDFDict.withContext(ctx);
          t.set(PDFName.of("Type"), PDFName.of("Annot"));
          t.set(PDFName.of("Subtype"), PDFName.of("Text"));
          t.set(PDFName.of("Name"), PDFName.of("Comment"));
          t.set(PDFName.of("Rect"), numArr(rectOf({ ...ann, w: 20, h: 20 })));
          t.set(PDFName.of("C"), numArr(hex01(ann.color)));
          t.set(PDFName.of("F"), PDFNumber.of(28));                    // print + no-zoom + no-rotate (Acrobat's sticky-note flags)
          t.set(PDFName.of("Open"), PDFBool.False);
          t.set(PDFName.of("T"), PDFHexString.fromText("PDF Tools"));
          t.set(PDFName.of("M"), PDFString.of(pdfDateNow()));
          if ((ann.comment || "").trim()) t.set(PDFName.of("Contents"), PDFHexString.fromText(ann.comment.trim()));
          t.set(PDFName.of("AP"), stickyAP(ann.color));
          const ref = ctx.register(t);
          pages[ann.page].node.addAnnot(ref);
          await addNoteImage(pages[ann.page], ann, ref);
        } catch (_) {}
      }

      for (const ann of annotations) {
        if (ann.existing || ann.type === "highlight" || ann.type === "reply" || ann.type === "sticky") continue;
        if (ann.comment && ann.comment.trim()) {
          try { addTextNote(pages[ann.page], ann); } catch (_) {}
        }
      }

      // Page rotations made in the editor.
      for (const [pi, extra] of Object.entries(pageRotRef.current)) {
        const pg = pages[+pi];
        if (!pg || !extra) continue;
        let base = 0;
        try { base = (await pdfJsDocRef.current.getPage(+pi + 1)).rotate || 0; } catch (_) { base = pg.getRotation().angle || 0; }
        pg.setRotation(degrees((((base + extra) % 360) + 360) % 360));
      }

      const bytes = await doc.save();
      const url   = URL.createObjectURL(new Blob([bytes], { type:"application/pdf" }));
      const fname = `${outputName.trim().replace(/\.pdf$/i,"")||"edited"}.pdf`;
      setSaveResult(prev => { if (prev && prev.url) setTimeout(() => URL.revokeObjectURL(prev.url), 60000); return { url, filename: fname }; });
      savedAnnsRef.current = annotations;   // saved → nothing to lose on close
      setDirtyTick(t => t + 1);
      if (opts.deliver) {
        // Desktop app: native Save dialog already pointing at the original file
        // (same folder, same name — one click to save/replace). Browser: download
        // with the same name.
        const nat = window.pdfToolsNative;
        if (nat?.savePdf) {
          const r = await nat.savePdf(bytes, origPathRef.current, fname);
          if (r && r.ok) { origPathRef.current = r.path; setSaveResult(prev => ({ ...prev, savedPath: r.path })); ok = true; }
          else if (r && r.error) setError("Save error: " + r.error);
          setSaving(false);
          return ok;
        }
        const a = document.createElement("a"); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove();
      }
      ok = true;
    } catch(e) { setError(friendlyPdfError(e, "Save error: ")); }
    setSaving(false);
    return ok;
  };

  // ── Unsaved changes, close / open another PDF ──
  const [, setDirtyTick] = useState(0);
  const isDirty = () => !!file && savedAnnsRef.current !== null && annotationsRef.current !== savedAnnsRef.current;
  const closePDF = () => {
    if (renderTaskRef.current) { try { renderTaskRef.current.cancel(); } catch (_) {} renderTaskRef.current = null; }
    if (pdfJsDocRef.current) { try { pdfJsDocRef.current.destroy(); } catch (_) {} pdfJsDocRef.current = null; }
    setSaveResult(prev => { if (prev && prev.url) setTimeout(() => URL.revokeObjectURL(prev.url), 60000); return null; });
    setFile(null); setPdfDoc(null); setPageCount(0); setCurrentPage(0);
    setAnnotations([]); setHistory([[]]); setHistoryIdx(0); historyIdxRef.current = 0;
    setSelected(null); setActiveComment(null); applyRot({}); setError("");
    importedRef.current = []; hiddenRef.current = new Set(); alwaysHiddenRef.current = new Set();
    savedAnnsRef.current = null;
  };
  // Run `then` now, or after asking what to do with unsaved edits.
  const guardUnsaved = (verb, then) => {
    if (!isDirty()) { then(); return; }
    setConfirm({
      title: "Save changes to this PDF?",
      message: `You have edits, comments or notes that are not saved yet. If you ${verb} without saving, they will be lost.`,
      actions: [
        { label: "Don't save", danger: true, onClick: () => { setConfirm(null); then(); } },
        { label: "Save PDF", primary: true, onClick: async () => { setConfirm(null); if (await savePDF({ deliver: true })) then(); } },
      ],
    });
  };
  const askClose = () => guardUnsaved("close it", closePDF);
  const askOpen  = () => guardUnsaved("open another PDF", () => openInputRef.current?.click());
  if (apiRef) apiRef.current = { isDirty, save: savePDF, fileName: file?.name || null };

  const activeCursor = editMode === "select" ? "default" : editMode === "sign" ? "crosshair" : editMode === "addText" ? "text" : editMode === "note" ? "copy" : "crosshair";
  // 1 screen px expressed in page units — for UI chrome (markers, outlines)
  // that should keep a constant on-screen size at every zoom level.
  const ui = 1 / scale;
  // Comment marker (speech-bubble badge) centred on (x, y), in page units.
  // dx: extra on-screen offset (px) so the marker sits just past the end of
  // the line instead of on the text or on a resize handle.
  const noteBadge = (x, y, filled, dx = 0, dy = 0) => (
    <g transform={`translate(${x} ${y}) scale(${ui}) translate(${dx} ${dy})`}>
      <circle r={9} fill={filled ? "#D81F3F" : "#ffffff"} stroke={filled ? "#ffffff" : "#D81F3F"} strokeWidth={1.6} style={{ filter:"drop-shadow(0 1px 1.5px rgba(0,0,0,.35))" }}/>
      <path d="M-4.2,-2.6 h8.4 M-4.2,0.2 h8.4 M-4.2,3 h5.2" stroke={filled ? "#fff" : "#D81F3F"} strokeWidth={1.2} strokeLinecap="round" pointerEvents="none"/>
    </g>
  );

  // Option bars under the toolbar (same card look for every tool)
  const subBar = { display:"flex", alignItems:"center", gap:"8px", flexWrap:"wrap", padding:"7px 12px", background:T.surface,
    border:`1px solid ${T.border}`, borderRadius:"12px", marginBottom:"10px", boxShadow:T.shadow };
  const subCap = { fontSize:fs(10.5), color:T.faint, letterSpacing:".1em", fontWeight:600, textTransform:"uppercase", marginRight:"4px" };

  return (
    <div ref={edRootRef} style={{ display:"flex", flexDirection:"column", gap:"0", height:"100%" }}>

      {/* Text modal */}
      {showTextModal && (
        <TextInputModal
          ann={{ fontSize, color: fontColor, fontFamily, bold, italic }}
          textInput={textInput}
          setTextInput={setTextInput}
          onConfirm={confirmText}
          onCancel={cancelText}
        />
      )}

      {showSigModal && (
        <SignatureModal onConfirm={confirmSig} onCancel={cancelSig} />
      )}

      {confirm && <ConfirmDialog {...confirm} onCancel={() => setConfirm(null)} />}

      {/* ── Toolbar: one rounded bar — tools on the left, history on the right.
             Labels collapse to icons (with tooltips) when the editor is narrow. ── */}
      <div className="pt-bar" role="toolbar" aria-label="Editing tools" style={{ marginBottom:"10px" }}>
        {EDIT_MODES.map(m => (
          <button key={m.id} className={"pt-tool" + (toolLabels ? "" : " icon")} data-on={editMode===m.id ? "1" : "0"}
            onClick={() => setEditMode(m.id)} title={m.label} aria-label={m.label} aria-pressed={editMode===m.id}>
            <Icon name={m.icon} size={16}/>{toolLabels && m.label}
          </button>
        ))}
        <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:"3px" }}>
          {selected && (
            <>
              <button className={"pt-tool danger" + (sideLabels ? "" : " icon")} onClick={deleteSelected} title="Delete selected (Del)" aria-label="Delete selected"><Icon name="trash" size={16}/>{sideLabels && "Delete"}</button>
              <span className="pt-sep"/>
            </>
          )}
          <button className={"pt-tool" + (sideLabels ? "" : " icon")} onClick={undo} disabled={historyIdx <= 0}
            title={historyIdx > 0 ? `Undo (Ctrl+Z) — ${historyIdx} step${historyIdx>1?"s":""}` : "Undo (Ctrl+Z)"} aria-label="Undo"><Icon name="undo" size={16}/>{sideLabels && "Undo"}</button>
          <button className={"pt-tool" + (sideLabels ? "" : " icon")} onClick={redo} disabled={historyIdx >= history.length - 1}
            title="Redo (Ctrl+Y)" aria-label="Redo"><Icon name="redo" size={16}/>{sideLabels && "Redo"}</button>
        </div>
      </div>

      {/* ── Toolbar row 2: text formatting (only for addText mode) ── */}
      {editMode === "addText" && (
        <div style={subBar}>
          <span style={subCap}>Text</span>

          {/* Font family */}
          <select value={fontFamily} onChange={e => setFontFamily(e.target.value)}
            style={{ ...miniInput, width:"170px", cursor:"pointer" }}>
            {[...new Set(FONT_OPTIONS.map(f => f.group))].map(group => (
              <optgroup key={group} label={group}>
                {FONT_OPTIONS.filter(f => f.group === group).map(f => (
                  <option key={f.value} value={f.value} style={{ fontFamily: f.value }}>{f.label}</option>
                ))}
              </optgroup>
            ))}
          </select>

          {/* Font size */}
          <select value={fontSize} onChange={e => setFontSize(+e.target.value)}
            style={{ ...miniInput, width:"72px", cursor:"pointer" }}>
            {FONT_SIZES.map(s => <option key={s} value={s}>{s}pt</option>)}
          </select>

          {/* Bold */}
          <button onClick={() => setBold(b => !b)} title="Bold" style={{
            ...miniInput, width:"34px", fontWeight:700, textAlign:"center", padding:"6px 0", cursor:"pointer",
            borderColor: bold ? "var(--accent)" : "rgba(var(--ink-rgb),.12)",
            background:  bold ? "rgba(var(--accent-rgb),.2)" : "rgba(var(--ink-rgb),.04)",
            color:       bold ? "var(--accent)" : "var(--dim)",
          }}>B</button>

          {/* Italic */}
          <button onClick={() => setItalic(i => !i)} title="Italic" style={{
            ...miniInput, width:"34px", fontStyle:"italic", textAlign:"center", padding:"6px 0", cursor:"pointer",
            borderColor: italic ? "var(--accent)" : "rgba(var(--ink-rgb),.12)",
            background:  italic ? "rgba(var(--accent-rgb),.2)" : "rgba(var(--ink-rgb),.04)",
            color:       italic ? "var(--accent)" : "var(--dim)",
          }}>I</button>

          {/* Underline */}
          <button onClick={() => setUnderline(u => !u)} title="Underline" style={{
            ...miniInput, width:"34px", textDecoration:"underline", textAlign:"center", padding:"6px 0", cursor:"pointer",
            borderColor: underline ? "var(--accent)" : "rgba(var(--ink-rgb),.12)",
            background:  underline ? "rgba(var(--accent-rgb),.2)" : "rgba(var(--ink-rgb),.04)",
            color:       underline ? "var(--accent)" : "var(--dim)",
          }}>U</button>

          {/* Color */}
          <div style={{ display:"flex", alignItems:"center", gap:"5px" }}>
            <span style={{ fontSize:fs(12), color:"var(--faint)" }}>Color</span>
            <input type="color" value={fontColor} onChange={e => setFontColor(e.target.value)}
              style={{ width:"30px", height:"30px", border:"1px solid rgba(var(--ink-rgb),.16)", borderRadius:"6px", background:"none", cursor:"pointer", padding:"2px" }} />
            <span style={{ fontSize:fs(12), color:"var(--faintest)", fontFamily:"monospace" }}>{fontColor}</span>
          </div>

          {/* Preview swatch */}
          <div style={{
            marginLeft:"auto", fontFamily, fontSize: Math.min(fontSize,18)+"px",
            fontWeight: bold?"bold":"normal", fontStyle: italic?"italic":"normal",
            textDecoration: underline?"underline":"none",
            color: fontColor, background:"#FFFFFF",
            border:`1px solid ${T.border}`, borderRadius:"8px",
            padding:"4px 10px", whiteSpace:"nowrap",
          }}>
            Aa Preview
          </div>
        </div>
      )}

      {/* ── Toolbar row: Redact options ── */}
      {editMode === "redact" && (
        <div style={subBar}>
          <span style={subCap}>Wipe out</span>
          <span style={{ fontSize:fs(12), color:"var(--faint)" }}>Cover color:</span>
          {[
            { value:"black", label:"Black", desc:"Standard redaction" },
            { value:"white", label:"White", desc:"Invisible cover" },
          ].map(opt => (
            <button key={opt.value} onClick={() => setRedactColor(opt.value)} title={opt.desc} style={{
              padding:"6px 14px", borderRadius:"8px", border:"1px solid",
              borderColor: redactColor===opt.value ? "var(--bad)" : "rgba(var(--ink-rgb),.12)",
              background:  redactColor===opt.value ? "rgba(var(--bad-rgb),.15)" : "rgba(var(--ink-rgb),.035)",
              color:       redactColor===opt.value ? "var(--bad)" : "var(--faint)",
              cursor:"pointer", fontSize:fs(12), fontFamily:"inherit",
            }}>{opt.label}</button>
          ))}

        </div>
      )}

      {/* ── Toolbar row: Highlight options ── */}
      {editMode === "highlight" && (
        <div style={subBar}>
          <span style={subCap}>Highlight</span>
          {[
            { label:"Yellow",  value:"rgba(255,230,0,0.45)"   },
            { label:"Green",   value:"rgba(0,230,100,0.4)"    },
            { label:"Blue",    value:"rgba(0,160,255,0.4)"    },
            { label:"Red",     value:"rgba(255,60,60,0.4)"    },
            { label:"Orange",  value:"rgba(255,140,0,0.45)"   },
            { label:"Purple",  value:"rgba(160,60,255,0.4)"   },
            { label:"White",   value:"rgba(255,255,255,0.6)"  },
          ].map(opt => (
            <button key={opt.value} onClick={() => setHighlightColor(opt.value)} title={opt.label} aria-label={`${opt.label} highlight`} aria-pressed={highlightColor===opt.value} style={{
              width:"calc(26px * var(--fs))", height:"calc(26px * var(--fs))", borderRadius:"50%", padding:0, cursor:"pointer",
              border:"none", background: opt.value.replace(/,\s*0?\.\d+\)$/, ",0.9)"),
              boxShadow: highlightColor===opt.value ? "0 0 0 2px var(--surface), 0 0 0 4px var(--accent)" : "inset 0 0 0 1px rgba(0,0,0,.18)",
              display:"flex", alignItems:"center", justifyContent:"center", color:"#1a1a1a",
            }}>{highlightColor===opt.value && <Icon name="check" size={13} stroke={2.4}/>}</button>
          ))}
          {/* Custom color picker */}
          <div style={{ display:"flex", alignItems:"center", gap:"5px", marginLeft:"4px" }}>
            <span style={{ fontSize:fs(11), color:"var(--faint)" }}>Custom:</span>
            <input type="color"
              value={"#" + (highlightColor.match(/\d+/g)||[255,230,0]).slice(0,3).map(n=>parseInt(n).toString(16).padStart(2,"0")).join("")}
              onChange={e => {
                const hex = e.target.value;
                const r = parseInt(hex.slice(1,3),16);
                const g = parseInt(hex.slice(3,5),16);
                const b = parseInt(hex.slice(5,7),16);
                setHighlightColor(`rgba(${r},${g},${b},0.45)`);
              }}
              style={{ width:"28px", height:"28px", border:"1px solid rgba(var(--ink-rgb),.16)", borderRadius:"6px", background:"none", cursor:"pointer", padding:"2px" }}
            />
          </div>
        </div>
      )}

      {/* ── Toolbar row: Shape options ── */}
      {editMode === "rect" && (
        <div style={subBar}>
          <span style={subCap}>Shape</span>

          {/* Shape picker */}
          <div style={{ display:"flex", flexWrap:"wrap", gap:"5px" }}>
            {SHAPES.map(s => (
              <button key={s.id} onClick={() => setShapeType(s.id)} title={s.label} style={{
                padding:"5px 10px", borderRadius:"8px", border:"1px solid",
                borderColor: shapeType===s.id ? "var(--accent)" : "rgba(var(--ink-rgb),.12)",
                background:  shapeType===s.id ? "var(--accent-bg)" : "transparent",
                color:       shapeType===s.id ? "var(--accent)" : "var(--dim)",
                cursor:"pointer", fontSize:fs(14), fontFamily:"inherit", fontWeight: shapeType===s.id?700:400,
                minWidth:"36px", textAlign:"center",
              }}>{s.icon}</button>
            ))}
          </div>

          <div style={{ width:"1px", height:"24px", background:"rgba(var(--ink-rgb),.10)", margin:"0 4px" }}/>

          {/* Stroke width */}
          <div style={{ display:"flex", alignItems:"center", gap:"5px" }}>
            <span style={{ fontSize:fs(11), color:"var(--faint)" }}>Width</span>
            {[1,2,3,5,8].map(w => (
              <button key={w} onClick={() => setStrokeWidth(w)} style={{
                width:"calc(28px * var(--fs))", height:"calc(28px * var(--fs))", borderRadius:"8px", border:"1px solid",
                borderColor: strokeWidth===w ? "var(--accent)" : "rgba(var(--ink-rgb),.12)",
                background:  strokeWidth===w ? "var(--accent-bg)" : "transparent",
                color:       strokeWidth===w ? "var(--accent)" : "var(--dim)",
                cursor:"pointer", fontSize:fs(11), fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center",
              }}><div style={{ width:`${w*2}px`, height:`${w*2}px`, maxWidth:"16px", maxHeight:"16px", background:"currentColor", borderRadius:"50%" }}/></button>
            ))}
          </div>

          <div style={{ width:"1px", height:"24px", background:"rgba(var(--ink-rgb),.10)", margin:"0 4px" }}/>

          {/* Stroke color */}
          <div style={{ display:"flex", alignItems:"center", gap:"5px" }}>
            <span style={{ fontSize:fs(11), color:"var(--faint)" }}>Color</span>
            <input type="color" value={fontColor} onChange={e => setFontColor(e.target.value)}
              style={{ width:"28px", height:"28px", border:"1px solid rgba(var(--ink-rgb),.16)", borderRadius:"6px", background:"none", cursor:"pointer", padding:"2px" }}/>
          </div>

          <div style={{ width:"1px", height:"24px", background:"rgba(var(--ink-rgb),.10)", margin:"0 4px" }}/>

          {/* Fill toggle */}
          <button onClick={() => setFillShape(f => !f)} style={{
            padding:"5px 12px", borderRadius:"7px", border:"1px solid",
            borderColor: fillShape ? "var(--accent)" : "rgba(var(--ink-rgb),.12)",
            background:  fillShape ? "rgba(var(--accent-rgb),.18)" : "rgba(var(--ink-rgb),.035)",
            color:       fillShape ? "var(--accent)" : "var(--faint)",
            cursor:"pointer", fontSize:fs(12), fontFamily:"inherit",
          }}>{fillShape ? "Filled" : "Outline only"}</button>

          <div style={{ width:"1px", height:"24px", background:"rgba(var(--ink-rgb),.10)", margin:"0 4px" }}/>

          {/* Science / Greek symbol picker — a little hidden window of α β γ θ … */}
          <div style={{ position:"relative" }}>
            <button onClick={() => setShowSymbols(s => !s)} title="Insert a Greek / science symbol" style={{
              padding:"5px 12px", borderRadius:"7px", border:"1px solid",
              borderColor: showSymbols ? "var(--accent)" : "rgba(var(--ink-rgb),.12)",
              background:  showSymbols ? "rgba(var(--accent-rgb),.18)" : "rgba(var(--ink-rgb),.035)",
              color:       showSymbols ? "var(--accent)" : "var(--dim)",
              cursor:"pointer", display:"flex", alignItems:"center", gap:"6px",
            }}><span style={{ fontSize:fs(15), fontFamily:"'Times New Roman', serif" }}>Ω</span><span style={{ fontSize:fs(11) }}>Symbols</span></button>
            {showSymbols && (
              <div style={{ position:"absolute", top:"calc(100% + 6px)", left:0, zIndex:40, background:"var(--surface)", border:`1px solid ${T.borderUp}`, borderRadius:"10px", boxShadow:"0 10px 30px rgba(0,0,0,.18)", padding:"10px", width:"252px" }}>
                <div style={{ fontSize:fs(10), letterSpacing:".08em", color:T.faint, textTransform:"uppercase", marginBottom:"8px" }}>Insert symbol</div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(8, 1fr)", gap:"4px", maxHeight:"184px", overflowY:"auto" }}>
                  {SCIENCE_SYMBOLS.map(ch => (
                    <button key={ch} onClick={() => insertSymbol(ch)} title={`Insert ${ch}`} style={{
                      height:"28px", display:"flex", alignItems:"center", justifyContent:"center",
                      border:`1px solid ${T.border}`, borderRadius:"6px", background:"rgba(var(--ink-rgb),.02)",
                      color:T.text, cursor:"pointer", fontSize:fs(17), fontFamily:"'Times New Roman', serif",
                    }}
                    onMouseEnter={e=>{ e.currentTarget.style.background="rgba(var(--accent-rgb),.1)"; e.currentTarget.style.borderColor=T.accent; }}
                    onMouseLeave={e=>{ e.currentTarget.style.background="rgba(var(--ink-rgb),.02)"; e.currentTarget.style.borderColor=T.border; }}>
                      {ch}
                    </button>
                  ))}
                </div>
                <div style={{ fontSize:fs(10), color:T.faintest, marginTop:"8px", lineHeight:1.5 }}>Placed on the page in the current color — drag to position, corner-handles to resize.</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Drop/load zone */}
      {!file && (
        <div onClick={() => fileInputRef.current.click()}
          onDragOver={e => e.preventDefault()}
          onDrop={e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f?.type === "application/pdf") loadPDF(f); }}
          style={{ flex:1, border:`1.5px dashed ${T.borderUp}`, borderRadius:"14px", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", cursor:"pointer", background:T.surface, gap:"14px", minHeight:"260px" }}>
          <div style={{ color:T.faintest }}><Icon name="file" size={38} stroke={1.4}/></div>
          <div style={{ color:T.dim, fontSize:fs(14) }}>
            Drop a PDF here, or <span style={{ color:T.accent }}>browse files</span>
          </div>
          <input ref={fileInputRef} type="file" accept=".pdf" style={{ display:"none" }}
            onChange={e => e.target.files[0] && loadPDF(e.target.files[0])} />
        </div>
      )}

      {loading && (
        <div style={{ textAlign:"center", padding:"40px", color:T.dim, display:"flex", flexDirection:"column", alignItems:"center", gap:"10px" }}>
          <span style={{ display:"flex", animation:"spin 1s linear infinite", color:T.accent }}><Icon name="spinner" size={26}/></span>
          <div>Loading PDF</div>
        </div>
      )}

      {error && (
        <div style={{ display:"flex", alignItems:"center", gap:"9px", background:"rgba(var(--bad-rgb),.08)", border:"1px solid rgba(var(--bad-rgb),.2)", borderRadius:"10px", padding:"12px 16px", color:T.bad, fontSize:fs(13) }}><Icon name="alert" size={16}/>{error}</div>
      )}

      {/* Editor area */}
      {file && !loading && (
        <div style={{ display:"flex", flexDirection:"column", gap:"10px", flex:1 }}>

          {/* Nav bar */}
          <div style={{ display:"flex", alignItems:"center", gap:"8px", flexWrap:"wrap" }}>
            <div role="group" aria-label="Pages" style={{ display:"flex", alignItems:"center", border:`1px solid ${T.border}`, borderRadius:"10px", background:T.surface, height:"calc(34px * var(--fs))", padding:"0 1px" }}>
            <button className="pt-tool icon" onClick={() => goToPage(currentPage - 1)} disabled={currentPage===0} title="Previous page (PgUp at the top)" aria-label="Previous page" style={{ height:"calc(30px * var(--fs))", minWidth:"calc(30px * var(--fs))", borderRadius:"8px" }}><Icon name="chevL" size={15}/></button>
            {/* Go to page: type a number and press Enter (Acrobat-style) */}
            <div style={{ display:"flex", alignItems:"center", gap:"6px", minWidth:"76px", justifyContent:"center", fontFamily:T.mono, fontSize:fs(12.5), color:T.dim }}>
              <input value={pageText ?? String(currentPage + 1)} inputMode="numeric" aria-label="Page number"
                title="Go to page — type a number and press Enter"
                onFocus={e => e.target.select()} onMouseUp={e => e.preventDefault()}
                onChange={e => setPageText(e.target.value.replace(/[^0-9]/g, ""))}
                onBlur={() => setPageText(null)}
                onKeyDown={e => {
                  if (e.key === "Enter") { const n = parseInt(pageText, 10); if (n >= 1) goToPage(Math.min(pageCount, n) - 1); e.currentTarget.blur(); }
                  if (e.key === "Escape") e.currentTarget.blur();
                  if (e.key === "ArrowUp")   { e.preventDefault(); goToPage(currentPage - 1); }
                  if (e.key === "ArrowDown") { e.preventDefault(); goToPage(currentPage + 1); }
                }}
                style={{ width:`${Math.max(2, String(pageCount).length) + 1.6}ch`, height:"calc(26px * var(--fs))", textAlign:"center", border:`1px solid ${T.border}`, borderRadius:"7px",
                  background:T.subtle, color:T.text, fontFamily:T.mono, fontSize:fs(12.5), outline:"none", padding:"0 4px" }}/>
              <span>/ {pageCount}</span>
            </div>
            <button className="pt-tool icon" onClick={() => goToPage(currentPage + 1)} disabled={currentPage===pageCount-1} title="Next page (PgDn at the bottom)" aria-label="Next page" style={{ height:"calc(30px * var(--fs))", minWidth:"calc(30px * var(--fs))", borderRadius:"8px" }}><Icon name="chevR" size={15}/></button>
            </div>
            {/* Zoom — Acrobat-style: −  [ 125 % ▾ ]  + */}
            <div role="group" aria-label="Zoom" style={{ position:"relative", display:"flex", alignItems:"center", border:`1px solid ${T.border}`, borderRadius:"10px", background:T.surface, height:"calc(34px * var(--fs))" }}>
              {(() => {
                const zb = { display:"flex", alignItems:"center", justifyContent:"center", width:"calc(32px * var(--fs))", height:"calc(32px * var(--fs))", border:"none", background:"transparent", color:T.dim, cursor:"pointer", padding:0 };
                const pct = Math.round(scale * 100);
                const presets = [0.5, 0.75, 1, 1.25, 1.5, 2, 3, 4];
                return (
                  <>
                    <button onClick={() => zoomStep(-1)} disabled={scale <= ZOOM_MIN + 1e-3} title="Zoom out (Ctrl −)" style={{ ...zb, opacity: scale <= ZOOM_MIN + 1e-3 ? .35 : 1, borderRadius:"7px 0 0 7px" }}
                      onMouseEnter={e=>e.currentTarget.style.background="rgba(var(--ink-rgb),.05)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}><Icon name="zoomOut" size={17}/></button>
                    <div style={{ display:"flex", alignItems:"center", height:"100%", borderLeft:`1px solid ${T.border}`, borderRight:`1px solid ${T.border}` }}>
                      <input value={zoomText ?? `${pct}%`} title="Zoom level — type a value and press Enter"
                        onFocus={e => e.target.select()}
                        onMouseUp={e => e.preventDefault()}
                        onChange={e => setZoomText(e.target.value)}
                        onBlur={() => setZoomText(null)}
                        onKeyDown={e => {
                          if (e.key === "Enter") { const v = parseFloat(String(zoomText).replace(",", ".")); if (v > 0) { setZoomMode("custom"); zoomTo(v / 100); } e.currentTarget.blur(); }
                          if (e.key === "Escape") e.currentTarget.blur();
                        }}
                        style={{ width:"calc(54px * var(--fs))", height:"100%", textAlign:"center", border:"none", outline:"none", boxShadow:"none", background:"transparent", fontFamily:T.mono, fontSize:fs(12.5), color:T.text, padding:0 }}/>
                      <button onClick={() => setShowZoomMenu(v => !v)} title="Zoom presets" style={{ ...zb, width:"22px", color:T.faint }}><Icon name="chevD" size={13}/></button>
                    </div>
                    <button onClick={() => zoomStep(1)} disabled={scale >= ZOOM_MAX - 1e-3} title="Zoom in (Ctrl +)" style={{ ...zb, opacity: scale >= ZOOM_MAX - 1e-3 ? .35 : 1, borderRadius:"0 7px 7px 0" }}
                      onMouseEnter={e=>e.currentTarget.style.background="rgba(var(--ink-rgb),.05)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}><Icon name="zoomIn" size={17}/></button>
                    {showZoomMenu && (
                      <>
                        <div onMouseDown={() => setShowZoomMenu(false)} style={{ position:"fixed", inset:0, zIndex:60 }}/>
                        <div style={{ position:"absolute", top:"calc(100% + 6px)", left:"28px", zIndex:61, minWidth:"170px", background:"var(--surface)", border:`1px solid ${T.borderUp}`, borderRadius:"10px", boxShadow:"0 10px 30px rgba(0,0,0,.18)", padding:"5px", lineHeight:1.2 }}>
                          {[["fitWidth","Fit width","Ctrl+2"],["fitPage","Fit page","Ctrl+0"]].map(([m, label, kb]) => (
                            <button key={m} onClick={() => { setShowZoomMenu(false); applyFit(m); }} className="zoom-opt" style={{ display:"flex", alignItems:"center", gap:"8px", width:"100%", padding:"7px 10px", border:"none", borderRadius:"6px", background: zoomMode===m ? T.accentBg : "transparent", color: zoomMode===m ? T.accent : T.text, cursor:"pointer", fontSize:fs(12.5), fontFamily:T.ui, textAlign:"left" }}>
                              {label}<span style={{ marginLeft:"auto", fontSize:fs(10.5), color:T.faint, fontFamily:T.mono }}>{kb}</span>
                            </button>
                          ))}
                          <div style={{ height:"1px", background:T.border, margin:"4px 2px" }}/>
                          {presets.map(z => {
                            const on = zoomMode === "custom" && Math.abs(scale - z) < 1e-3;
                            return (
                              <button key={z} onClick={() => { setShowZoomMenu(false); setZoomMode("custom"); zoomTo(z); }} style={{ display:"flex", alignItems:"center", width:"100%", padding:"6px 10px", border:"none", borderRadius:"6px", background: on ? T.accentBg : "transparent", color: on ? T.accent : T.text, cursor:"pointer", fontSize:fs(12.5), fontFamily:T.mono, textAlign:"left" }}>
                                {Math.round(z*100)}%{z === 1 && <span style={{ marginLeft:"auto", fontSize:fs(10.5), color:T.faint }}>Ctrl+1</span>}
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </>
                );
              })()}
            </div>
            {/* Rotate — page view and saved file (Acrobat: View ▸ Rotate / Organize Pages) */}
            {(() => {
              const zb = { display:"flex", alignItems:"center", justifyContent:"center", width:"calc(32px * var(--fs))", height:"calc(32px * var(--fs))", border:"none", background:"transparent", color:T.dim, cursor:"pointer", padding:0 };
              const cur = pageRot[currentPage] || 0;
              const anyRot = Object.keys(pageRot).length > 0;
              const all = Array.from({ length: pageCount }, (_, i) => i);
              const item = (label, onClick, kb, disabled) => (
                <button key={label} disabled={disabled} onClick={() => { setShowRotMenu(false); onClick(); }} className="zoom-opt"
                  style={{ display:"flex", alignItems:"center", gap:"8px", width:"100%", padding:"7px 10px", border:"none", borderRadius:"6px", background:"transparent", color: disabled ? T.faintest : T.text, cursor: disabled ? "default" : "pointer", fontSize:fs(12.5), fontFamily:T.ui, textAlign:"left" }}>
                  {label}{kb && <span style={{ marginLeft:"auto", fontSize:fs(10.5), color:T.faint, fontFamily:T.mono }}>{kb}</span>}
                </button>
              );
              return (
                <div role="group" aria-label="Rotate pages" style={{ position:"relative", display:"flex", alignItems:"center", border:`1px solid ${cur ? T.accent : T.border}`, borderRadius:"10px", background:T.surface, height:"calc(34px * var(--fs))" }}>
                  <button onClick={() => rotatePages([currentPage], -90)} title="Rotate this page left (Ctrl+Shift+−)" aria-label="Rotate page left" style={{ ...zb, borderRadius:"7px 0 0 7px" }}
                    onMouseEnter={e=>e.currentTarget.style.background=T.hover} onMouseLeave={e=>e.currentTarget.style.background="transparent"}><Icon name="rotateL" size={16}/></button>
                  <button onClick={() => setShowRotMenu(v => !v)} title="Rotate pages — more options" aria-label="Rotate options"
                    style={{ ...zb, width:"auto", minWidth:"40px", padding:"0 6px", gap:"3px", borderLeft:`1px solid ${T.border}`, borderRight:`1px solid ${T.border}`, borderRadius:0, fontFamily:T.mono, fontSize:fs(11.5), color: cur ? T.accent : T.faint }}>
                    {cur ? `${cur}°` : "0°"}<Icon name="chevD" size={12}/>
                  </button>
                  <button onClick={() => rotatePages([currentPage], 90)} title="Rotate this page right (Ctrl+Shift++)" aria-label="Rotate page right" style={{ ...zb, borderRadius:"0 7px 7px 0" }}
                    onMouseEnter={e=>e.currentTarget.style.background=T.hover} onMouseLeave={e=>e.currentTarget.style.background="transparent"}><Icon name="rotate" size={16}/></button>
                  {showRotMenu && (
                    <>
                      <div onMouseDown={() => setShowRotMenu(false)} style={{ position:"fixed", inset:0, zIndex:60 }}/>
                      <div style={{ position:"absolute", top:"calc(100% + 6px)", left:0, zIndex:61, minWidth:"220px", background:T.surface, border:`1px solid ${T.borderUp}`, borderRadius:"10px", boxShadow:"0 10px 30px rgba(0,0,0,.18)", padding:"5px", lineHeight:1.2 }}>
                        <div style={{ padding:"6px 10px 4px", fontSize:fs(10.5), fontWeight:600, letterSpacing:".06em", textTransform:"uppercase", color:T.faint }}>This page</div>
                        {item("Rotate left 90°", () => rotatePages([currentPage], -90), "Ctrl+Shift+−")}
                        {item("Rotate right 90°", () => rotatePages([currentPage], 90), "Ctrl+Shift++")}
                        {item("Rotate 180°", () => rotatePages([currentPage], 180))}
                        {item("Reset this page", () => rotatePages([currentPage], -cur), null, !cur)}
                        <div style={{ height:"1px", background:T.border, margin:"4px 2px" }}/>
                        <div style={{ padding:"6px 10px 4px", fontSize:fs(10.5), fontWeight:600, letterSpacing:".06em", textTransform:"uppercase", color:T.faint }}>All {pageCount} pages</div>
                        {item("Rotate all left 90°", () => rotatePages(all, -90))}
                        {item("Rotate all right 90°", () => rotatePages(all, 90))}
                        {item("Reset all pages", () => rotatePagesBy(Object.fromEntries(Object.entries(pageRotRef.current).map(([i, d]) => [i, -d]))), null, !anyRot)}
                        <div style={{ padding:"6px 10px 4px", fontSize:fs(10.5), color:T.faint, lineHeight:1.45 }}>Rotation is saved into the PDF; comments and edits turn with the page.</div>
                      </div>
                    </>
                  )}
                </div>
              );
            })()}
            <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:"6px", minWidth:0, flexWrap:"wrap", justifyContent:"flex-end" }}>
              {/* The PDF stays open until it is closed here (switching tools keeps it) */}
              <div role="group" aria-label="Document" style={{ display:"flex", alignItems:"center", border:`1px solid ${T.border}`, borderRadius:"10px", background:T.surface, height:"calc(34px * var(--fs))", padding:"0 1px" }}>
                <button className={"pt-tool" + (sideLabels ? "" : " icon")} onClick={askOpen} title="Open another PDF" aria-label="Open another PDF" style={{ height:"calc(30px * var(--fs))", borderRadius:"8px" }}>
                  <Icon name="file" size={15}/>{sideLabels && "Open"}
                </button>
                <button className={"pt-tool" + (sideLabels ? "" : " icon")} onClick={askClose} title="Close this PDF" aria-label="Close PDF" style={{ height:"calc(30px * var(--fs))", borderRadius:"8px" }}>
                  <Icon name="close" size={15}/>{sideLabels && "Close"}
                </button>
                <input ref={openInputRef} type="file" accept=".pdf,application/pdf" style={{ display:"none" }}
                  onChange={e => { const f = e.target.files[0]; e.target.value = ""; if (f) loadPDF(f); }} />
              </div>
              <div style={{ display:"flex", alignItems:"center", border:`1px solid ${T.border}`, borderRadius:"10px", background:T.surface, height:"calc(34px * var(--fs))", padding:"0 10px 0 2px", minWidth:0 }}>
                <input value={outputName} onChange={e => setOutputName(e.target.value)} aria-label="File name"
                  style={{ ...miniInput, border:"none", background:"transparent", boxShadow:"none", width: edW < 700 ? "84px" : "130px", fontFamily:T.mono }} placeholder="filename" />
                <span style={{ color:T.faint, fontSize:fs(12.5), fontFamily:T.mono }}>.pdf</span>
              </div>
              <button className="pt-btn primary" onClick={() => savePDF({ deliver: true })} disabled={saving} title="Save the edited PDF">
                {saving ? <><span style={{ display:"flex", animation:"spin 1s linear infinite" }}><Icon name="spinner" size={15}/></span>Saving</> : <><Icon name="download" size={16}/>Save PDF</>}
              </button>
            </div>
          </div>

          {/* Save result download link */}
          {saveResult && (
            <div style={{
              display:"flex", alignItems:"center", gap:"12px",
              padding:"12px 16px", borderRadius:"10px",
              background:"rgba(var(--good-rgb),.06)",
              border:"1px solid rgba(var(--good-rgb),.25)",
              animation:"fadeIn .3s",
            }}>
              <span style={{ display:"flex", color:T.good }}><Icon name="check" size={18}/></span>
              <div style={{ flex:1 }}>
                <div style={{ color:T.good, fontSize:fs(13), fontWeight:600 }}>PDF ready</div>
                <div data-i18n-skip="" style={{ color:T.good, fontSize:fs(11), marginTop:"2px", fontFamily:T.mono, wordBreak:"break-all" }}>{saveResult.savedPath ? `✓ ${saveResult.savedPath}` : saveResult.filename}</div>
              </div>
              <a href={saveResult.url} download={saveResult.filename} style={{
                display:"flex", alignItems:"center", gap:"7px", padding:"8px 16px", borderRadius:"8px",
                background:T.goodSolid,
                color:"#FFFFFF", fontWeight:600, fontSize:fs(13),
                textDecoration:"none", fontFamily:T.ui,
                border:"none", cursor:"pointer",
              }}><Icon name="download" size={15}/>Download</a>
              <button onClick={() => setSaveResult(null)} style={{
                display:"flex", background:"none", border:"none", color:T.good,
                cursor:"pointer", padding:"2px",
              }}><Icon name="close" size={16}/></button>
            </div>
          )}

          {/* Hint */}
          <div style={{ fontSize:fs(11), color:"var(--faintest)", fontStyle:"italic" }}>
            {editMode==="addText"   && "Click anywhere on the page to open the text editor"}
            {editMode==="redact"    && "Drag to draw a black redaction box (hides content permanently)"}
            {editMode==="note"      && "Click on the page to add a comment (sticky note). Drag a note to move it; hover to read it; add an image inside the note."}
            {editMode==="highlight" && "Drag to highlight — then click the red note button on it (or double-click) to add a comment. Notes appear in the panel on the right."}
            {editMode==="rect"      && `Drag to draw a ${SHAPES.find(s=>s.id===shapeType)?.label||"shape"}`}
            {editMode==="sign"      && "Click anywhere on the page to open the signature drawing pad"}
            {editMode==="select"    && "Click an annotation to select it, drag to move, use Delete button to remove"}
            {editMode==="image" && (imagePlacedPos ? (imageDataUrl ? "Step 3 — adjust size then click Place Image" : "Step 2 — choose your image file") : "Step 1 — click on the page to mark where you want the image")}
          </div>

          {/* Image tool — 3-step panel */}
          {editMode === "image" && (
            <div style={{ display:"flex", flexDirection:"column", gap:"10px", padding:"10px 14px",
              background:"rgba(var(--accent-rgb),.05)", border:"1px solid rgba(var(--accent-rgb),.2)",
              borderRadius:"10px", marginBottom:"4px" }}>

              {/* Step 1 */}
              <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                <span style={{ width:"22px", height:"22px", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center",
                  background: imagePlacedPos ? "rgba(100,220,100,.2)" : "rgba(var(--accent-rgb),.2)",
                  border: `1px solid ${imagePlacedPos ? "rgba(100,220,100,.5)" : "rgba(var(--accent-rgb),.4)"}`,
                  fontSize:fs(11), fontWeight:700, color: imagePlacedPos ? "var(--good)" : "var(--accent)", flexShrink:0 }}>1</span>
                <span style={{ fontSize:fs(12), color: imagePlacedPos ? "var(--good)" : "var(--accent)" }}>
                  {imagePlacedPos ? `✓ Position set (${Math.round(imagePlacedPos.x)}, ${Math.round(imagePlacedPos.y)})` : "Click on the PDF page to set position"}
                </span>
                {imagePlacedPos && (
                  <button onClick={() => { setImagePlacedPos(null); setImageDataUrl(null); setImageFile(null); setImageNatSize(null); }}
                    style={{ marginLeft:"auto", background:"none", border:"none", color:"var(--bad)", cursor:"pointer", fontSize:fs(13) }}>✕ Reset</button>
                )}
              </div>

              {/* Step 2 */}
              {imagePlacedPos && (
                <div style={{ display:"flex", alignItems:"center", gap:"10px", flexWrap:"wrap" }}>
                  <span style={{ width:"22px", height:"22px", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center",
                    background: imageDataUrl ? "rgba(100,220,100,.2)" : "rgba(var(--accent-rgb),.2)",
                    border: `1px solid ${imageDataUrl ? "rgba(100,220,100,.5)" : "rgba(var(--accent-rgb),.4)"}`,
                    fontSize:fs(11), fontWeight:700, color: imageDataUrl ? "var(--good)" : "var(--accent)", flexShrink:0 }}>2</span>
                  <input ref={imageInputRef} type="file" accept=".jpg,.jpeg,.png,.gif,.webp,image/*"
                    style={{ display:"none" }}
                    onChange={e => {
                      const f = e.target.files[0];
                      if (!f) return;
                      setImageFile(f);
                      const reader = new FileReader();
                      reader.onload = ev => {
                        const url = ev.target.result;
                        setImageDataUrl(url);
                        const img = new Image();
                        img.onload = () => {
                          setImageNatSize({ w: img.naturalWidth, h: img.naturalHeight });
                          const dw = Math.min(img.naturalWidth, 280);
                          const dh = Math.round(dw * img.naturalHeight / img.naturalWidth);
                          setImageDispW(dw); setImageDispH(dh);
                        };
                        img.src = url;
                      };
                      reader.readAsDataURL(f);
                    }}/>
                  {imageDataUrl
                    ? <><img src={imageDataUrl} alt="preview" style={{ height:"28px", borderRadius:"4px", border:"1px solid rgba(var(--ink-rgb),.16)", objectFit:"cover" }}/>
                        <span style={{ fontSize:fs(11), color:"var(--good)" }}>✓ {imageFile?.name}</span>
                        {imageNatSize && <span style={{ fontSize:fs(10), color:"var(--faintest)" }}>{imageNatSize.w}×{imageNatSize.h}px</span>}
                        <button onClick={() => { setImageDataUrl(null); setImageFile(null); setImageNatSize(null); }}
                          style={{ background:"none", border:"none", color:"var(--bad)", cursor:"pointer", fontSize:fs(13) }}>✕</button>
                      </>
                    : <button onClick={() => imageInputRef.current.click()} style={{
                        padding:"5px 14px", borderRadius:"8px", border:"1px solid rgba(var(--accent-rgb),.4)",
                        background:"rgba(var(--accent-rgb),.1)", color:"var(--accent)", cursor:"pointer", fontSize:fs(12), fontFamily:"inherit" }}>
                        Choose Image <span style={{ fontSize:fs(10), color:"var(--faintest)", marginLeft:"4px" }}>JPG · PNG · GIF · WEBP</span>
                      </button>
                  }
                </div>
              )}

              {/* Step 3 */}
              {imagePlacedPos && imageDataUrl && (
                <div style={{ display:"flex", alignItems:"center", gap:"8px", flexWrap:"wrap" }}>
                  <span style={{ width:"22px", height:"22px", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center",
                    background:"rgba(var(--accent-rgb),.2)", border:"1px solid rgba(var(--accent-rgb),.4)",
                    fontSize:fs(11), fontWeight:700, color:"var(--accent)", flexShrink:0 }}>3</span>
                  <span style={{ fontSize:fs(12), color:"var(--accent)" }}>W</span>
                  <input type="number" value={imageDispW} min={20} max={1200}
                    onChange={e => { const w=parseInt(e.target.value)||20; setImageDispW(w); if(lockAspect&&imageNatSize) setImageDispH(Math.round(w*imageNatSize.h/imageNatSize.w)); }}
                    style={{ width:"62px", padding:"4px 6px", borderRadius:"6px", background:"rgba(var(--ink-rgb),.05)", border:"1px solid rgba(var(--ink-rgb),.12)", color:"var(--text)", fontSize:fs(12), fontFamily:"inherit" }}/>
                  <span style={{ fontSize:fs(11), color:"var(--faintest)" }}>×</span>
                  <span style={{ fontSize:fs(12), color:"var(--accent)" }}>H</span>
                  <input type="number" value={imageDispH} min={20} max={1200}
                    onChange={e => { const h=parseInt(e.target.value)||20; setImageDispH(h); if(lockAspect&&imageNatSize) setImageDispW(Math.round(h*imageNatSize.w/imageNatSize.h)); }}
                    style={{ width:"62px", padding:"4px 6px", borderRadius:"6px", background:"rgba(var(--ink-rgb),.05)", border:"1px solid rgba(var(--ink-rgb),.12)", color:"var(--text)", fontSize:fs(12), fontFamily:"inherit" }}/>
                  <label style={{ display:"flex", alignItems:"center", gap:"5px", fontSize:fs(11), color:T.dim, cursor:"pointer" }}>
                    <input type="checkbox" checked={lockAspect} onChange={e => setLockAspect(e.target.checked)} style={{ accentColor:T.accent }}/>Lock ratio
                  </label>
                  {[0.5,1,1.5,2].map(m => (
                    <button key={m} onClick={() => { const base=Math.min(imageNatSize?.w||200,280); const w=Math.round(base*m); const h=imageNatSize?Math.round(w*imageNatSize.h/imageNatSize.w):Math.round(w*0.75); setImageDispW(w); setImageDispH(h); }}
                      style={{ padding:"3px 7px", borderRadius:"5px", fontSize:fs(10), border:"1px solid rgba(var(--accent-rgb),.3)", background:T.accentBg, color:T.accent, cursor:"pointer", fontFamily:T.mono }}>{m}×</button>
                  ))}
                  <button onClick={() => {
                    const newAnn = { id:Date.now(), page:currentPage, type:"image",
                      x: imagePlacedPos.x - imageDispW/2, y: imagePlacedPos.y - imageDispH/2,
                      w: imageDispW, h: imageDispH, src: imageDataUrl, mimeType: imageFile?.type||"image/png" };
                    pushHistory([...annotations, newAnn]);
                    setEditMode("select"); setSelected(newAnn.id);
                    dragAnnRef.current = newAnn.id;
                    dragOffRef.current = { x: imageDispW/2, y: imageDispH/2 };
                    setImagePlacedPos(null);
                  }} style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:"6px", padding:"6px 15px", borderRadius:"8px", border:"none",
                    background:T.goodSolid, color:"#FFFFFF",
                    cursor:"pointer", fontSize:fs(12), fontWeight:600, fontFamily:T.ui }}>
                    <Icon name="check" size={14}/>Place image
                  </button>
                </div>
              )}

              {/* Tip — placement is not final */}
              <div style={{ display:"flex", alignItems:"flex-start", gap:"7px", fontSize:fs(11), color:T.faint, lineHeight:1.5, paddingTop:"2px" }}>
                <span style={{ color:T.accent, display:"flex", marginTop:"1px" }}><Icon name="image" size={13}/></span>
                <span>When you place your image, you can still change its dimensions or location however you want — select it, then drag the red corner handles to resize or drag the image itself to move it.</span>
              </div>
            </div>
          )}

          {/* Canvas + comments panel, side by side */}
          <div style={{ display:"flex", gap:"16px", alignItems:"flex-start", width:"100%" }}>
            <div ref={leftColRef} style={{ flex:"1 1 auto", minWidth:0, overflowX:"auto", overflowY:"hidden", paddingBottom:"4px" }}>

          {/* Canvas + SVG overlay */}
          <div ref={pageBoxRef} style={{ position:"relative", display:"inline-block", lineHeight:0, margin:"1px", overflow:"hidden", alignSelf:"flex-start", boxShadow:"0 0 0 1px rgba(0,0,0,.08), 0 1px 3px rgba(0,0,0,.10), 0 8px 24px rgba(0,0,0,.06)" }}>
            <canvas ref={canvasRef} style={{ display:"block" }} />
            <svg ref={overlayRef}
              viewBox={pageBase ? `0 0 ${pageBase.w} ${pageBase.h}` : undefined}
              preserveAspectRatio="none"
              style={{ position:"absolute", top:0, left:0, width:"100%", height:"100%", cursor:activeCursor, overflow:"visible" }}
              onMouseDown={onMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}>

              {pageAnnotations.map(ann => {
                const sel = selected === ann.id || activeComment === ann.id;
                const dash = sel ? `${6*ui},${3*ui}` : "0";
                const selStroke = sel ? "#D81F3F" : "none";

                if (ann.type === "redact") return (
                  <g key={ann.id}>
                    <rect x={ann.x} y={ann.y} width={ann.w} height={ann.h}
                      fill={ann.color === "white" ? "#ffffff" : "#000000"}
                      stroke={sel ? "#D81F3F" : ann.color === "white" ? "#aaa" : "none"}
                      strokeWidth={(sel?2:1)*ui} strokeDasharray={dash} />
                    {sel && <text x={ann.x + ann.w/2} y={ann.y + ann.h/2 + 4*ui} textAnchor="middle"
                      fontSize={11*ui} fill={ann.color === "white" ? "#666" : "#fff"} fontFamily="sans-serif">
                      {ann.color === "white" ? "White Cover" : "Black Redact"}
                    </text>}
                  </g>
                );
                if (ann.type === "sticky") {
                  // Sticky note: speech-bubble icon (constant on-screen size, like
                  // Acrobat's NoZoom notes) + optional image window next to it.
                  const im = ann.image;
                  const nReplies = annotations.filter(r => r.parentId === ann.id).length;
                  return (
                    <g key={ann.id}>
                      {im && im.show && (() => {
                        const ix = ann.x + im.dx, iy = ann.y + im.dy;
                        const cx = ann.x + (STICKY_PX / 2) * ui, cy = ann.y + (STICKY_PX / 2) * ui;
                        const tx = Math.min(Math.max(cx, ix), ix + im.w), ty = Math.min(Math.max(cy, iy), iy + im.h);
                        return (
                          <g style={{ cursor:"grab" }} onMouseDown={(e)=>startNoteDrag(e, ann, "image")}
                             onMouseEnter={(e)=>showHover(ann, e)} onMouseLeave={hideHover}>
                            <line x1={cx} y1={cy} x2={tx} y2={ty} stroke={shadeHex(ann.color, -0.35)} strokeWidth={1.2*ui} strokeDasharray={`${3*ui},${2.5*ui}`}/>
                            <rect x={ix - 3*ui} y={iy - 3*ui} width={im.w + 6*ui} height={im.h + 6*ui} rx={3*ui}
                              fill="#fff" stroke={sel ? "#D81F3F" : shadeHex(ann.color, -0.25)} strokeWidth={(sel ? 2 : 1.5)*ui}/>
                            <image href={im.src} x={ix} y={iy} width={im.w} height={im.h} preserveAspectRatio="xMidYMid meet"/>
                          </g>
                        );
                      })()}
                      <g transform={`translate(${ann.x} ${ann.y}) scale(${ui})`} style={{ cursor:"grab" }}
                         onMouseDown={(e)=>startNoteDrag(e, ann, "icon")}
                         onMouseEnter={(e)=>showHover(ann, e)} onMouseLeave={hideHover}>
                        <rect x={-4} y={-4} width={STICKY_PX + 8} height={STICKY_PX + 8} fill="transparent"/>
                        <path d={BUBBLE_PATH} transform="translate(1.2 1.6)" fill="rgba(0,0,0,.22)"/>
                        <path d={BUBBLE_PATH} fill={ann.color} stroke={shadeHex(ann.color, -0.45)} strokeWidth={1.3} strokeLinejoin="round"/>
                        <path d="M6.5 8h11M6.5 11.2h11M6.5 14.4h7" stroke={shadeHex(ann.color, -0.62)} strokeWidth={1.5} strokeLinecap="round" pointerEvents="none"/>
                        {sel && <rect x={-3.5} y={-3.5} width={STICKY_PX + 7} height={STICKY_PX + 7} rx={6} fill="none" stroke="#D81F3F" strokeWidth={1.6} strokeDasharray="3.5,2.5"/>}
                        {im && !im.show && (
                          <g transform="translate(17 -3)" pointerEvents="none">
                            <circle cx={5} cy={5} r={5.5} fill="#fff" stroke={shadeHex(ann.color, -0.45)} strokeWidth={1}/>
                            <path d="M2.2 7.3 4.2 5l1.5 1.5L7 5.2l1.4 2.1Z" fill={shadeHex(ann.color, -0.5)}/>
                          </g>
                        )}
                        {nReplies > 0 && (
                          <g transform="translate(17 13)" pointerEvents="none">
                            <circle cx={5} cy={5} r={5.6} fill="#D81F3F" stroke="#fff" strokeWidth={1.2}/>
                            <text x={5} y={7.6} textAnchor="middle" fontSize={7.5} fontWeight={700} fill="#fff" fontFamily="sans-serif">{nReplies}</text>
                          </g>
                        )}
                      </g>
                    </g>
                  );
                }
                if (ann.type === "note") {
                  // A note read from the PDF. The highlight itself is drawn by pdf.js
                  // on the canvas; here: a hit area over each highlighted line + marker.
                  const boxes = ann.quads && ann.quads.length ? ann.quads : [ann];
                  return (
                    <g key={ann.id} style={{ cursor:"pointer" }} className="pdfnote"
                       onMouseEnter={(e)=>showHover(ann, e)} onMouseLeave={hideHover}
                       onMouseDown={(e)=>e.stopPropagation()}
                       onClick={(e)=>{ e.stopPropagation(); openCommentPopup(ann); }}>
                      {boxes.map((q, qi) => (
                        <rect key={qi} x={q.x} y={q.y} width={q.w} height={q.h}
                          fill={sel ? "rgba(216,31,63,.10)" : "transparent"}
                          stroke={sel ? "#D81F3F" : "transparent"} strokeWidth={1.2*ui} strokeDasharray={`${4*ui},${3*ui}`}/>
                      ))}
                      {ann.comment || annotations.some(r => r.parentId === ann.id) ? noteBadge(ann.bx ?? ann.x, ann.by ?? ann.y, true, ann.bdx || 0, ann.bdy || 0) : null}
                    </g>
                  );
                }
                if (ann.type === "highlight") return (
                  <g key={ann.id} onDoubleClick={(e)=>{ e.stopPropagation(); openCommentPopup(ann); }}>
                    <rect x={ann.x} y={ann.y} width={ann.w} height={ann.h}
                      fill={ann.color || "rgba(255,230,0,.45)"} stroke={selStroke} strokeWidth={sel?1.5*ui:0} strokeDasharray={dash}
                      style={{ mixBlendMode:"multiply" }}>
                      {ann.comment ? <title>{ann.comment}</title> : null}
                    </rect>
                    {/* Note marker — click to add/read a comment (filled when a note exists).
                        Shown when the highlight is selected or already has a note. */}
                    {(sel || ann.comment) && (
                      <g style={{ cursor:"pointer" }}
                         onMouseEnter={(e)=>{ if (ann.comment) showHover(ann, e); }} onMouseLeave={hideHover}
                         onMouseDown={(e)=>e.stopPropagation()}
                         onClick={(e)=>{ e.stopPropagation(); openCommentPopup(ann); }}>
                        {(() => { const a = noteAnchor(ann); return noteBadge(a.x, a.y, !!ann.comment, a.dx); })()}
                      </g>
                    )}
                  </g>
                );
                if (["rect","circle","triangle","arrow","arrowUp","star","diamond","line","dblArrow","callout","checkmark","cross"].includes(ann.type)) {
                  const sc = sel ? "#D81F3F" : (ann.strokeColor || "#000");
                  const sw = ann.strokeWidth || 1.5;
                  const fc = ann.fillShape ? (ann.fillColor || ann.strokeColor || "#000") : "transparent";
                  const cx = ann.x + ann.w/2, cy = ann.y + ann.h/2;
                  const w = ann.w, h = ann.h;
                  let shape = null;

                  if (ann.type === "rect") shape = <rect x={ann.x} y={ann.y} width={w} height={h} fill={fc} stroke={sc} strokeWidth={sw} strokeDasharray={dash}/>;

                  if (ann.type === "circle") shape = <ellipse cx={cx} cy={cy} rx={w/2} ry={h/2} fill={fc} stroke={sc} strokeWidth={sw} strokeDasharray={dash}/>;

                  if (ann.type === "triangle") {
                    const pts = `${cx},${ann.y} ${ann.x},${ann.y+h} ${ann.x+w},${ann.y+h}`;
                    shape = <polygon points={pts} fill={fc} stroke={sc} strokeWidth={sw} strokeDasharray={dash}/>;
                  }

                  if (ann.type === "diamond") {
                    const pts = `${cx},${ann.y} ${ann.x+w},${cy} ${cx},${ann.y+h} ${ann.x},${cy}`;
                    shape = <polygon points={pts} fill={fc} stroke={sc} strokeWidth={sw} strokeDasharray={dash}/>;
                  }

                  if (ann.type === "star") {
                    const outerR = Math.min(w,h)/2, innerR = Math.min(w,h)/4;
                    const starPts = Array.from({length:10},(_,i)=>{
                      const a = (i*Math.PI/5) - Math.PI/2;
                      const r = i%2===0 ? outerR : innerR;
                      return `${cx+r*Math.cos(a)},${cy+r*Math.sin(a)}`;
                    }).join(" ");
                    shape = <polygon points={starPts} fill={fc} stroke={sc} strokeWidth={sw} strokeDasharray={dash}/>;
                  }

                  if (ann.type === "line") shape = <line x1={ann.x} y1={ann.y+h} x2={ann.x+w} y2={ann.y} stroke={sc} strokeWidth={sw} strokeDasharray={dash} strokeLinecap="round"/>;

                  if (ann.type === "arrow") {
                    const mx = ann.x+w-12, arrowH = 8;
                    shape = <g><line x1={ann.x} y1={cy} x2={mx} y2={cy} stroke={sc} strokeWidth={sw}/><polygon points={`${ann.x+w},${cy} ${mx},${cy-arrowH} ${mx},${cy+arrowH}`} fill={sc}/></g>;
                  }

                  if (ann.type === "arrowUp") {
                    const my = ann.y+12, arrowH = 8;
                    shape = <g><line x1={cx} y1={ann.y+h} x2={cx} y2={my} stroke={sc} strokeWidth={sw}/><polygon points={`${cx},${ann.y} ${cx-arrowH},${my} ${cx+arrowH},${my}`} fill={sc}/></g>;
                  }

                  if (ann.type === "dblArrow") {
                    const lx = ann.x+12, rx = ann.x+w-12, arrowH = 8;
                    shape = <g><line x1={lx} y1={cy} x2={rx} y2={cy} stroke={sc} strokeWidth={sw}/><polygon points={`${ann.x},${cy} ${lx},${cy-arrowH} ${lx},${cy+arrowH}`} fill={sc}/><polygon points={`${ann.x+w},${cy} ${rx},${cy-arrowH} ${rx},${cy+arrowH}`} fill={sc}/></g>;
                  }

                  if (ann.type === "callout") {
                    const tail = 14;
                    shape = <g>
                      <rect x={ann.x} y={ann.y} width={w} height={h-tail} rx={4} fill={fc} stroke={sc} strokeWidth={sw} strokeDasharray={dash}/>
                      <polygon points={`${ann.x+16},${ann.y+h-tail} ${ann.x+28},${ann.y+h-tail} ${ann.x+20},${ann.y+h}`} fill={fc} stroke={sc} strokeWidth={sw}/>
                    </g>;
                  }

                  if (ann.type === "checkmark") {
                    // ✓ drawn as two line segments
                    const ckPts = [
                      `${ann.x + w*0.08},${ann.y + h*0.5}`,
                      `${ann.x + w*0.38},${ann.y + h*0.82}`,
                      `${ann.x + w*0.92},${ann.y + h*0.18}`,
                    ].join(" ");
                    shape = <polyline points={ckPts} fill="none" stroke={sc} strokeWidth={sw*1.4} strokeLinecap="round" strokeLinejoin="round"/>;
                  }

                  if (ann.type === "cross") {
                    // ✗ drawn as two diagonal lines
                    const p = w * 0.1;
                    shape = <g>
                      <line x1={ann.x+p} y1={ann.y+p} x2={ann.x+w-p} y2={ann.y+h-p} stroke={sc} strokeWidth={sw*1.4} strokeLinecap="round"/>
                      <line x1={ann.x+w-p} y1={ann.y+p} x2={ann.x+p} y2={ann.y+h-p} stroke={sc} strokeWidth={sw*1.4} strokeLinecap="round"/>
                    </g>;
                  }

                  return <g key={ann.id} transform={annRotAttr(ann)}>{shape}{sel && <rect x={ann.x-3*ui} y={ann.y-3*ui} width={w+6*ui} height={h+6*ui} fill="none" stroke="#D81F3F" strokeWidth={ui} strokeDasharray={`${5*ui},${3*ui}`} rx={2*ui}/>}</g>;
                }
                if (ann.type === "text") {
                  const lines = ann.text.split("\n");
                  const lh = ann.fontSize * 1.3;
                  return (
                    <g key={ann.id} transform={annRotAttr(ann)}>
                      {sel && <rect x={ann.x-4*ui} y={ann.y-ann.fontSize-4*ui} width={Math.max(...lines.map(l=>l.length))*ann.fontSize*0.6+8*ui} height={lines.length*lh+8*ui} fill="rgba(216,31,63,.08)" stroke="#D81F3F" strokeWidth={ui} strokeDasharray={`${5*ui},${3*ui}`} rx={3*ui}/>}
                      {lines.map((line, li) => (
                        <text key={li} x={ann.x} y={ann.y + li*lh}
                          fontSize={ann.fontSize} fill={ann.color||"#000"}
                          fontFamily={ann.fontFamily||"Helvetica, sans-serif"}
                          fontWeight={ann.bold?"bold":"normal"}
                          fontStyle={ann.italic?"italic":"normal"}
                          textDecoration={ann.underline?"underline":"none"}
                          style={{ userSelect:"none" }}>
                          {line}
                        </text>
                      ))}
                    </g>
                  );
                }
                if (ann.type === "image" && ann.src) {
                  return (
                    <g key={ann.id} transform={annRotAttr(ann)}>
                      <image href={ann.src} x={ann.x} y={ann.y} width={ann.w} height={ann.h} preserveAspectRatio="xMidYMid meet"/>
                      {sel && <rect x={ann.x-2*ui} y={ann.y-2*ui} width={ann.w+4*ui} height={ann.h+4*ui}
                        fill="none" stroke="#D81F3F" strokeWidth={2*ui} strokeDasharray={`${6*ui},${3*ui}`}/>}
                    </g>
                  );
                }
                if (ann.type === "sign" && ann.points) {
                  const d = ann.points.map((p,i)=>`${i===0?"M":"L"}${p.x},${p.y}`).join(" ");
                  return <path key={ann.id} d={d} fill="none" stroke={sel?"#D81F3F":"#003080"} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round"/>;
                }
                return null;
              })}

              {/* Comment markers of shapes / images / symbols that carry a note */}
              {pageAnnotations.filter(a => a.comment && a.type !== "note" && a.type !== "sticky" && a.type !== "highlight" && typeof a.w === "number").map(a => (
                <g key={"nb-"+a.id} style={{ cursor:"pointer" }}
                   onMouseDown={(e)=>e.stopPropagation()}
                   onClick={(e)=>{ e.stopPropagation(); openCommentPopup(a); }}>
                  {(() => { const b = annVisBox(a); return noteBadge(b.x + b.w, b.y, true, BADGE_DX); })()}
                  <title>{a.comment}</title>
                </g>
              ))}

              {/* Image placement preview — show where it will land before Place is clicked */}
              {editMode === "image" && imagePlacedPos && imageDataUrl && (
                <g opacity="0.65">
                  <image href={imageDataUrl}
                    x={imagePlacedPos.x - imageDispW/2} y={imagePlacedPos.y - imageDispH/2}
                    width={imageDispW} height={imageDispH}
                    preserveAspectRatio="xMidYMid meet"/>
                  <rect x={imagePlacedPos.x - imageDispW/2 - 2*ui} y={imagePlacedPos.y - imageDispH/2 - 2*ui}
                    width={imageDispW+4*ui} height={imageDispH+4*ui}
                    fill="none" stroke="#D81F3F" strokeWidth={1.5*ui} strokeDasharray={`${6*ui},${3*ui}`}/>
                </g>
              )}
              {/* Crosshair when pos not yet set */}
              {editMode === "image" && !imagePlacedPos && (
                <text x="50%" y="50%" textAnchor="middle" dominantBaseline="middle"
                  fontSize={13*ui} fill="rgba(216,31,63,.4)" fontFamily="sans-serif">
                  Click here to set image position
                </text>
              )}
              {tempRect && (
                <>
                  {editMode !== "image" && (
                    <rect x={tempRect.x} y={tempRect.y} width={tempRect.w} height={tempRect.h}
                      fill={editMode==="highlight"?(highlightColor||"rgba(255,230,0,.35)"):editMode==="redact"?"rgba(0,0,0,.6)":"transparent"}
                      stroke={editMode==="rect"?fontColor:"#D81F3F"} strokeWidth={1.5*ui} strokeDasharray={`${6*ui},${3*ui}`}/>
                  )}
                </>
              )}

            </svg>

            {/* Resize handles overlay — INSIDE the relative canvas box so it aligns with the image */}
            {selected && (() => {
              const ann = pageAnnotations.find(a => a.id === selected);
              // Resizable: anything stored as a box (image, highlight, redact,
              // shapes) — i.e. has numeric w/h and isn't free text or a path.
              const isResizable = ann && !ann.existing && !ann.rot && typeof ann.w === "number" && typeof ann.h === "number" && ann.type !== "text" && ann.type !== "sign" && ann.type !== "note" && ann.type !== "sticky";
              if (!isResizable) return null;
              return (
                <div style={{
                  position: "absolute",
                  left: `${ann.x * scale}px`,
                  top: `${ann.y * scale}px`,
                  width: `${ann.w * scale}px`,
                  height: `${ann.h * scale}px`,
                  pointerEvents: "none",   // empty area passes clicks through to the SVG (move), handles re-enable themselves
                  zIndex: 50,
                }}>
                  <ResizeHandles
                    isSelected={true}
                    onResizeStart={handleResizeStart}
                  />
                </div>
              );
            })()}
          </div>

          {/* Annotation chips */}
          {pageAnnotations.length > 0 && (
            <div style={{ marginTop:"4px" }}>
              <div style={{ fontSize:fs(10), letterSpacing:".1em", color:"var(--faintest)", textTransform:"uppercase", marginBottom:"6px" }}>
                Annotations on page {currentPage+1} ({pageAnnotations.length})
              </div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:"6px" }}>
                {pageAnnotations.map(ann => (
                  <div key={ann.id} onClick={() => setSelected(ann.id)} style={{
                    padding:"4px 10px", borderRadius:"6px", fontSize:fs(11), cursor:"pointer",
                    border:`1px solid ${selected===ann.id?"var(--accent)":"rgba(var(--ink-rgb),.12)"}`,
                    background: selected===ann.id?"rgba(var(--accent-rgb),.1)":"rgba(var(--ink-rgb),.035)",
                    color: selected===ann.id?"var(--accent)":"var(--dim)",
                  }}>
                    {ann.type==="text" ? `T "${ann.text?.slice(0,18)||"…"}"` : ann.isSignature ? `signature` : ann.type==="image" ? `image` : (ann.type==="note" || ann.type==="sticky") ? `comment` : ann.type}
                  </div>
                ))}
              </div>

              {/* Resize panel for the selected box annotation */}
              {(() => {
                const selAnn = annotations.find(a => a.id === selected);
                const resizable = selAnn && !selAnn.existing && !selAnn.rot && typeof selAnn.w === "number" && typeof selAnn.h === "number" && selAnn.type !== "text" && selAnn.type !== "sign" && selAnn.type !== "note" && selAnn.type !== "sticky";
                if (!resizable) return null;
                const resizeLabel = selAnn.isSignature ? "Resize Signature"
                  : selAnn.type === "image" ? "Resize Image"
                  : selAnn.type === "highlight" ? "Resize Highlight"
                  : selAnn.type === "redact" ? "Resize Redaction"
                  : "Resize Shape";
                return (
                  <div style={{ marginTop:"12px", padding:"12px 14px", background:"rgba(var(--ink-rgb),.03)", border:"1px solid rgba(var(--ink-rgb),.07)", borderRadius:"10px" }}>
                    <div style={{ fontSize:fs(10), letterSpacing:".1em", color:selAnn.isSignature?"var(--accent)":"#2E7D5B", textTransform:"uppercase", marginBottom:"10px" }}>
                      {resizeLabel}
                    </div>
                    <div style={{ display:"flex", alignItems:"center", gap:"8px", flexWrap:"wrap" }}>
                      <label style={{ fontSize:fs(11), color:"var(--faint)" }}>W</label>
                      <input type="number" value={Math.round(selAnn.w)} min={20} max={2000}
                        onChange={e => {
                          const w = parseInt(e.target.value) || 20;
                          setAnnotations(prev => prev.map(a => a.id === selected ? { ...a, w } : a));
                        }}
                        style={{ width:"64px", padding:"4px 7px", borderRadius:"6px", background:"rgba(var(--ink-rgb),.05)", border:"1px solid rgba(var(--ink-rgb),.12)", color:"var(--text)", fontSize:fs(12), fontFamily:"inherit" }}/>
                      <span style={{ fontSize:fs(11), color:"var(--faintest)" }}>×</span>
                      <label style={{ fontSize:fs(11), color:"var(--faint)" }}>H</label>
                      <input type="number" value={Math.round(selAnn.h)} min={20} max={2000}
                        onChange={e => {
                          const h = parseInt(e.target.value) || 20;
                          setAnnotations(prev => prev.map(a => a.id === selected ? { ...a, h } : a));
                        }}
                        style={{ width:"64px", padding:"4px 7px", borderRadius:"6px", background:"rgba(var(--ink-rgb),.05)", border:"1px solid rgba(var(--ink-rgb),.12)", color:"var(--text)", fontSize:fs(12), fontFamily:"inherit" }}/>
                      <button onClick={() => {
                        const a = annotations.find(x => x.id === selected);
                        if (!a) return;
                        const ratio = a.w / a.h;
                        const w = Math.round(a.w);
                        const h = Math.round(w / ratio);
                        setAnnotations(prev => prev.map(x => x.id === selected ? { ...x, w, h } : x));
                      }} style={{ padding:"4px 10px", borderRadius:"6px", border:"1px solid rgba(var(--ink-rgb),.12)", background:"rgba(var(--ink-rgb),.04)", color:"var(--dim)", cursor:"pointer", fontSize:fs(10), fontFamily:"inherit" }}>
                        Lock ratio
                      </button>
                      <button onClick={() => pushHistory([...annotations])} style={{ padding:"4px 10px", borderRadius:"6px", border:"none", background:"rgba(100,200,100,.15)", color:"var(--good)", cursor:"pointer", fontSize:fs(10), fontFamily:"inherit", marginLeft:"auto" }}>
                        ✓ Apply
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
            </div>{/* end left column */}

            {/* ── Comments panel (Acrobat-style): grouped by page, searchable, threaded ── */}
            {(() => {
              const repliesOf = (id) => annotations.filter(r => r.type === "reply" && r.parentId === id);
              const all = annotations.filter(a => a.type !== "reply" && (a.type === "highlight" || a.type === "note" || a.type === "sticky" || (a.comment && a.comment.trim())));
              const q = commentSearch.trim().toLowerCase();
              const hit = (a) => !q || [a.comment, a.author, ...repliesOf(a.id).flatMap(r => [r.comment, r.author])]
                .some(s => (s || "").toLowerCase().includes(q));
              const items = all.filter(hit).sort((a,b) => (a.page - b.page) || ((a.by ?? a.y) - (b.by ?? b.y)) || (a.x - b.x));
              const groups = [];
              items.forEach(a => { const g = groups[groups.length-1]; if (g && g.page === a.page) g.items.push(a); else groups.push({ page:a.page, items:[a] }); });
              const typeLabel = (a) => a.type === "highlight" ? "Highlight" : a.type === "sticky" ? (a.image ? "Sticky note · image" : "Sticky note") : a.type !== "note" ? (a.type === "image" ? (a.isSymbol ? "Symbol" : "Image") : "Shape")
                : ({ Highlight:"Highlight", Text:"Sticky note", FreeText:"Text box", Underline:"Underline", StrikeOut:"Strikethrough", Squiggly:"Squiggly", Square:"Rectangle", Circle:"Oval", Ink:"Drawing", Line:"Line", Polygon:"Polygon", PolyLine:"Polyline", Stamp:"Stamp", FileAttachment:"Attachment", Caret:"Insert text" }[a.subtype] || a.subtype || "Comment");
              const markText = (s) => {
                if (!q || !s) return s;
                const i = s.toLowerCase().indexOf(q);
                if (i < 0) return s;
                return <>{s.slice(0,i)}<mark style={{ background:"rgba(255,214,0,.55)", color:"inherit", borderRadius:"2px" }}>{s.slice(i, i+q.length)}</mark>{s.slice(i+q.length)}</>;
              };
              if (!showComments) return panelInline ? (
                <button onClick={()=>setShowComments(true)} title="Show comments panel" style={{ flexShrink:0, position:"sticky", top:"8px", writingMode:"vertical-rl", padding:"14px 9px", borderRadius:"10px", border:`1px solid ${T.border}`, background:T.surface, color:T.dim, cursor:"pointer", fontSize:fs(12), fontWeight:600, fontFamily:T.ui, boxShadow:T.shadow }}>
                  Comments{all.length?` (${all.length})`:""} ◂
                </button>
              ) : (
                // Narrow window: a floating button opens the panel as a slide-over.
                <button className="pt-btn" onClick={()=>setShowComments(true)} title="Show comments" aria-label="Show comments"
                  style={{ position:"fixed", right:"16px", bottom:"16px", zIndex:80, borderRadius:"999px", boxShadow:T.shadowLg, height:"calc(44px * var(--fs))", padding:"0 16px" }}>
                  <span style={{ color:T.accent, display:"flex" }}><Icon name="comment" size={18}/></span>Comments{all.length ? <span style={{ fontFamily:T.mono, fontSize:fs(11.5), color:T.faint }}>{all.length}</span> : null}
                </button>
              );
              return (
                <>
                {!panelInline && <div onMouseDown={() => setShowComments(false)} style={{ position:"fixed", inset:0, zIndex:89, background:"rgba(10,10,14,.32)", animation:"fadeIn .15s" }}/>}
                <aside aria-label="Comments" style={panelInline
                  ? { width:"calc(312px * var(--fs))", maxWidth:"34vw", flexShrink:0, position:"sticky", top:"8px", background:T.surface, border:`1px solid ${T.border}`, borderRadius:"14px", display:"flex", flexDirection:"column", maxHeight:"calc(100vh - 150px)", overflow:"hidden", boxShadow:T.shadow }
                  : { position:"fixed", top:"10px", right:"10px", bottom:"10px", width:"min(360px, calc(100vw - 20px))", zIndex:90, background:T.surface, border:`1px solid ${T.border}`, borderRadius:"14px", display:"flex", flexDirection:"column", overflow:"hidden", boxShadow:T.shadowLg, animation:"drawerInR .2s ease-out" }}>
                  <div style={{ flexShrink:0, display:"flex", alignItems:"center", gap:"8px", padding:"12px 14px", borderBottom:`1px solid ${T.border}` }}>
                    <span style={{ color:T.accent, display:"flex" }}><Icon name="marker" size={16}/></span>
                    <div style={{ fontSize:fs(13), fontWeight:600, color:T.text }}>Comments</div>
                    <span style={{ fontSize:fs(11), color:T.faint, fontFamily:T.mono, background:"rgba(var(--ink-rgb),.05)", borderRadius:"10px", padding:"1px 7px" }}>{all.length}</span>
                    <button onClick={()=>setShowComments(false)} title="Hide panel" style={{ marginLeft:"auto", background:"none", border:"none", color:T.faint, cursor:"pointer", display:"flex" }}><Icon name="chevR" size={16}/></button>
                  </div>
                  <div style={{ flexShrink:0, padding:"10px 12px", borderBottom:`1px solid ${T.border}` }}>
                    <div style={{ display:"flex", alignItems:"center", gap:"7px", background:"rgba(var(--ink-rgb),.04)", border:`1px solid ${T.border}`, borderRadius:"8px", padding:"6px 10px" }}>
                      <span style={{ color:T.faint, display:"flex" }}><Icon name="zoomIn" size={14}/></span>
                      <input value={commentSearch} onChange={e=>setCommentSearch(e.target.value)} placeholder="Search comments…" style={{ flex:1, minWidth:0, border:"none", background:"none", outline:"none", fontSize:fs(12), color:T.text, fontFamily:T.ui }}/>
                      {commentSearch && <span style={{ fontSize:fs(10.5), color:T.faint, fontFamily:T.mono }}>{items.length}</span>}
                      {commentSearch && <button onClick={()=>setCommentSearch("")} style={{ background:"none", border:"none", color:T.faint, cursor:"pointer", display:"flex" }}><Icon name="close" size={13}/></button>}
                    </div>
                  </div>
                  <div ref={panelListRef} style={{ flex:"1 1 auto", minHeight:0, overflowY:"auto", padding:"4px 10px 10px" }}>
                    {items.length === 0 && (
                      <div style={{ padding:"26px 12px", textAlign:"center", color:T.faintest, fontSize:fs(12), lineHeight:1.6 }}>
                        {all.length ? "No comments match your search." : "No comments yet. Use the Highlight tool, then click its marker to write a note."}
                      </div>
                    )}
                    {groups.map(g => (
                      <div key={g.page} style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
                        <div style={{ flexShrink:0, display:"flex", alignItems:"center", gap:"6px", padding:"10px 2px 0", fontSize:fs(10.5), letterSpacing:".08em", textTransform:"uppercase", color:T.faint, fontWeight:600 }}>
                          Page {g.page+1}<span style={{ flex:1, height:"1px", background:T.border }}/><span style={{ fontFamily:T.mono, letterSpacing:0 }}>{g.items.length}</span>
                        </div>
                        {g.items.map(a => {
                          const sel = selected === a.id || activeComment === a.id;
                          const bar = a.type==="highlight" ? (a.color||"rgba(255,230,0,.45)") : (a.color || "#D81F3F");
                          const reps = repliesOf(a.id);
                          const who = a.author || (a.existing ? "Unknown author" : "You");
                          return (
                            <div key={a.id} data-ann={a.id} onClick={()=>goToAnnotation(a)} className="cmt-card" style={{
                              flexShrink:0, position:"relative", border:`1px solid ${sel?T.accent:T.border}`, borderLeft:`4px solid ${bar.replace(/,\s*0?\.\d+\)$/, ",0.95)")}`,
                              borderRadius:"8px", background: sel?"rgba(var(--accent-rgb),.045)":"var(--surface)", cursor:"pointer",
                              boxShadow: sel ? "0 0 0 3px rgba(216,31,63,.10)" : "0 1px 2px rgba(0,0,0,.04)", transition:"border-color .12s, box-shadow .12s",
                            }}>
                              <div style={{ display:"flex", alignItems:"center", gap:"7px", padding:"8px 10px 4px" }}>
                                <span style={{ width:"22px", height:"22px", borderRadius:"50%", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(var(--accent-rgb),.10)", color:T.accent, fontSize:fs(10.5), fontWeight:700 }}>
                                  {(who.trim()[0] || "?").toUpperCase()}
                                </span>
                                <div style={{ minWidth:0, flex:1 }}>
                                  <div style={{ fontSize:fs(12), fontWeight:600, color:T.text, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{markText(who)}</div>
                                  <div style={{ fontSize:fs(10.5), color:T.faint, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{typeLabel(a)}{a.date ? " · " + formatNoteDate(a.date) : ""}</div>
                                </div>
                                <button onClick={e=>{ e.stopPropagation(); removeAnnotation(a.id); }} title="Delete comment" className="cmt-del" style={{ flexShrink:0, background:"none", border:"none", color:T.faintest, cursor:"pointer", display:"flex", padding:"3px", borderRadius:"5px" }} onMouseEnter={e=>e.currentTarget.style.color=T.bad} onMouseLeave={e=>e.currentTarget.style.color=T.faintest}><Icon name="trash" size={13}/></button>
                              </div>
                              <div style={{
                                padding:"2px 10px 9px 39px", fontSize:fs(12.5), lineHeight:1.5, color: a.comment ? T.text : T.faintest, fontStyle: a.comment ? "normal" : "italic",
                                whiteSpace:"pre-wrap", wordBreak:"break-word",
                                ...(sel ? {} : { display:"-webkit-box", WebkitLineClamp:4, WebkitBoxOrient:"vertical", overflow:"hidden" }),
                              }}>
                                {a.comment ? markText(a.comment) : (a.image ? "" : "Add a note…")}
                              </div>
                              {a.states && a.states.length > 0 && (
                                <div style={{ margin:"-3px 10px 8px 39px", display:"flex", flexWrap:"wrap", gap:"4px" }}>
                                  {a.states.map((st, si) => (
                                    <span key={si} style={{ fontSize:fs(10.5), padding:"1px 7px", borderRadius:"10px", background:"rgba(var(--good-rgb),.10)", color:T.good, border:"1px solid rgba(var(--good-rgb),.25)" }}>
                                      ✓ {st.state}{st.author ? ` · ${st.author}` : ""}
                                    </span>
                                  ))}
                                </div>
                              )}
                              {a.image && (
                                <div style={{ margin:"0 10px 9px 39px" }}>
                                  <img src={a.image.src} alt="" onClick={e=>{ e.stopPropagation(); setLightbox(a.image.src); }}
                                    style={{ display:"block", maxWidth:"100%", maxHeight:"84px", borderRadius:"6px", border:`1px solid ${T.border}`, cursor:"zoom-in" }}/>
                                </div>
                              )}
                              {reps.length > 0 && (
                                <div style={{ margin:"0 10px 9px 39px", paddingLeft:"9px", borderLeft:`2px solid ${T.border}`, display:"flex", flexDirection:"column", gap:"6px" }}>
                                  {reps.map(r => (
                                    <div key={r.id} style={{ fontSize:fs(12), lineHeight:1.45 }}>
                                      <span style={{ fontWeight:600, color:T.text }}>{markText(r.author || "Reply")}</span>
                                      {r.date ? <span style={{ color:T.faint, fontSize:fs(10.5) }}> · {formatNoteDate(r.date)}</span> : null}
                                      <div style={{ color:T.dim, whiteSpace:"pre-wrap", wordBreak:"break-word" }}>{r.comment ? markText(r.comment) : <i style={{ color:T.faintest }}>(empty)</i>}</div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ))}
                  </div>
                </aside>
                </>
              );
            })()}
          </div>{/* end canvas + panel row */}

          {/* ── Floating note editor — fixed & high z-index, always above the PDF ── */}
          {activeComment != null && (() => {
            const a = annotations.find(x => x.id === activeComment);
            if (!a) return null;
            const readOnly = !!a.readOnly;   // e.g. a FreeText box — its visible text lives in the page itself
            const reps = annotations.filter(r => r.type === "reply" && r.parentId === a.id);
            const bar = a.type==="highlight" ? (a.color||"rgba(255,230,0,.45)") : (a.color || "#D81F3F");
            const who = a.author || (a.existing ? "Unknown author" : "You");
            const setText = (id, v) => setAnnotations(prev => prev.map(x => x.id===id ? {...x, comment:v} : x));
            const keys = (e) => { if (e.key==="Escape") closeCommentPopup(); if (e.key==="Enter" && (e.ctrlKey||e.metaKey)) closeCommentPopup(); };
            const isSticky = a.type === "sticky";
            const patch = (fields) => setAnnotations(prev => prev.map(x => x.id===a.id ? { ...x, ...fields } : x));
            // Paste (Ctrl+V) or drop an image straight into a sticky note.
            const onPaste = (e) => {
              if (!isSticky) return;
              const f = [...(e.clipboardData?.files || [])].find(f => /^image\//.test(f.type));
              if (f) { e.preventDefault(); attachNoteImage(a.id, f); }
            };
            const onDrop = (e) => {
              if (!isSticky) return;
              const f = [...(e.dataTransfer?.files || [])].find(f => /^image\//.test(f.type));
              if (f) { e.preventDefault(); attachNoteImage(a.id, f); }
            };
            const chip = (on) => ({ padding:"4px 9px", borderRadius:"6px", border:`1px solid ${on ? T.accent : T.border}`, background: on ? T.accentBg : "var(--surface)", color: on ? T.accent : T.dim, cursor:"pointer", fontSize:fs(11.5), fontFamily:T.ui });
            const ta = { width:"100%", border:`1px solid ${T.border}`, borderRadius:"8px", background:"var(--surface)", padding:"8px 10px", fontSize:fs(13), color:T.text, fontFamily:T.ui, outline:"none", resize:"vertical", lineHeight:1.5, boxSizing:"border-box" };
            return (
              <>
                <div onMouseDown={closeCommentPopup} style={{ position:"fixed", inset:0, zIndex:1190, background:"transparent" }}/>
                <div ref={popupRef} onMouseDown={e=>e.stopPropagation()} onPaste={onPaste} onDragOver={e=>{ if (isSticky) e.preventDefault(); }} onDrop={onDrop}
                  style={{ position:"fixed", left:commentPos.left+"px", top:commentPos.top+"px", zIndex:1200, width:"300px", maxHeight:"calc(100vh - 24px)", display:"flex", flexDirection:"column", background:"var(--surface)", border:`1px solid ${T.borderUp}`, borderTop:`4px solid ${bar.replace(/,\s*0?\.\d+\)$/, ",0.95)")}`, borderRadius:"12px", boxShadow:"0 16px 44px rgba(0,0,0,.26)", overflow:"hidden", animation:"fadeIn .12s" }}>
                  <div style={{ flexShrink:0, display:"flex", alignItems:"center", gap:"8px", padding:"9px 12px", borderBottom:`1px solid ${T.border}`, background:"rgba(var(--ink-rgb),.02)" }}>
                    <span style={{ width:"22px", height:"22px", borderRadius:"50%", flexShrink:0, display:"flex", alignItems:"center", justifyContent:"center", background:"rgba(var(--accent-rgb),.10)", color:T.accent, fontSize:fs(10.5), fontWeight:700 }}>{(who.trim()[0] || "?").toUpperCase()}</span>
                    <div style={{ minWidth:0, flex:1 }}>
                      <div style={{ fontSize:fs(12.5), fontWeight:600, color:T.text, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{who}</div>
                      <div style={{ fontSize:fs(10.5), color:T.faint }}>{isSticky ? "Sticky note · " : ""}Page {a.page+1}{a.date ? " · " + formatNoteDate(a.date) : ""}</div>
                    </div>
                    <button onClick={closeCommentPopup} title="Close (Esc)" style={{ background:"none", border:"none", color:T.faint, cursor:"pointer", display:"flex" }}><Icon name="close" size={15}/></button>
                  </div>
                  <div style={{ overflowY:"auto", padding:"10px 12px", display:"flex", flexDirection:"column", gap:"10px" }}>
                    {readOnly ? (
                      <div style={{ fontSize:fs(13), lineHeight:1.6, color:T.text, whiteSpace:"pre-wrap", wordBreak:"break-word" }}>
                        {a.comment || <span style={{ color:T.faintest, fontStyle:"italic" }}>(empty note)</span>}
                        <div style={{ marginTop:"6px", fontSize:fs(10.5), color:T.faint }}>Text box — its text is part of the page and can't be edited here.</div>
                      </div>
                    ) : (
                      <textarea ref={commentInputRef} value={a.comment || ""} onChange={e => setText(a.id, e.target.value)} onKeyDown={keys}
                        onFocus={e => { noteFocusRef.current = { el: e.target, id: a.id }; }}
                        placeholder={isSticky ? "Write a comment… (you can paste an image too)" : "Write a note…"}
                        rows={Math.min(8, Math.max(3, ((a.comment||"").match(/\n/g)||[]).length + 2))}
                        style={isSticky ? { ...ta, background: `color-mix(in srgb, ${a.color} 18%, var(--surface))`, borderColor: `color-mix(in srgb, ${a.color} 55%, var(--surface))` } : ta}/>
                    )}
                    {!readOnly && (
                      <SymbolBar onPick={ch => {
                        const f = noteFocusRef.current;
                        const id = f.el && f.el.isConnected && annotations.some(x => x.id === f.id) ? f.id : a.id;
                        const el = id === f.id && f.el && f.el.isConnected ? f.el : commentInputRef.current;
                        const cur = annotations.find(x => x.id === id);
                        insertAtCaret(el, cur ? cur.comment : "", ch, v => setText(id, v));
                      }}/>
                    )}
                    {isSticky && (
                      <>
                        {/* Colour */}
                        <div style={{ display:"flex", alignItems:"center", gap:"7px" }}>
                          <span style={{ fontSize:fs(11), color:T.faint, width:"40px" }}>Colour</span>
                          {NOTE_COLORS.map(c => (
                            <button key={c} onClick={() => { patch({ color:c }); setNoteColor(c); }} title={c}
                              style={{ width:"19px", height:"19px", borderRadius:"50%", background:c, cursor:"pointer", padding:0,
                                border: a.color === c ? `2px solid ${shadeHex(c, -0.55)}` : "1px solid rgba(var(--ink-rgb),.18)", boxShadow: a.color === c ? "0 0 0 2px var(--surface) inset" : "none" }}/>
                          ))}
                        </div>
                        {/* Image window */}
                        <input ref={noteImageInputRef} type="file" accept="image/*" style={{ display:"none" }}
                          onChange={e => { const f = e.target.files && e.target.files[0]; e.target.value = ""; attachNoteImage(a.id, f); }}/>
                        {a.image ? (
                          <div style={{ border:`1px solid ${T.border}`, borderRadius:"10px", padding:"8px", background:"rgba(var(--ink-rgb),.02)", display:"flex", flexDirection:"column", gap:"8px" }}>
                            <img src={a.image.src} alt="" onClick={() => setLightbox(a.image.src)} title="Click to enlarge"
                              style={{ display:"block", maxWidth:"100%", maxHeight:"150px", margin:"0 auto", borderRadius:"6px", cursor:"zoom-in", boxShadow:"0 1px 3px rgba(0,0,0,.15)" }}/>
                            <div style={{ display:"flex", alignItems:"center", gap:"5px", flexWrap:"wrap" }}>
                              <span style={{ fontSize:fs(11), color:T.faint, marginRight:"2px" }}>Size</span>
                              {[["S",80],["M",130],["L",200]].map(([l,w]) => (
                                <button key={l} onClick={() => setNoteImageSize(a.id, w)} style={chip(Math.abs(a.image.w - w) < 1)}>{l}</button>
                              ))}
                              <label style={{ display:"flex", alignItems:"center", gap:"4px", fontSize:fs(11.5), color:T.dim, marginLeft:"auto", cursor:"pointer" }}>
                                <input type="checkbox" checked={!!a.image.show} onChange={e => patch({ image: { ...a.image, show: e.target.checked } })} style={{ accentColor:T.accent }}/>
                                Show on page
                              </label>
                            </div>
                            <div style={{ display:"flex", gap:"6px" }}>
                              <button onClick={() => noteImageInputRef.current?.click()} style={chip(false)}>Replace…</button>
                              <button onClick={() => patch({ image: null })} style={{ ...chip(false), color:T.bad }}>Remove image</button>
                            </div>
                          </div>
                        ) : (
                          <button onClick={() => noteImageInputRef.current?.click()}
                            style={{ display:"flex", alignItems:"center", justifyContent:"center", gap:"7px", padding:"9px", borderRadius:"9px", border:`1.5px dashed ${T.borderUp}`, background:"rgba(var(--ink-rgb),.015)", color:T.dim, cursor:"pointer", fontSize:fs(12), fontFamily:T.ui }}>
                            <Icon name="image" size={15}/>Add image <span style={{ color:T.faintest, fontSize:fs(11) }}>— or paste / drop one</span>
                          </button>
                        )}
                      </>
                    )}
                    {reps.length > 0 && (
                      <div style={{ display:"flex", flexDirection:"column", gap:"8px", paddingLeft:"10px", borderLeft:`2px solid ${T.border}` }}>
                        <div style={{ fontSize:fs(10.5), letterSpacing:".07em", textTransform:"uppercase", color:T.faint, fontWeight:600 }}>Replies ({reps.length})</div>
                        {reps.map(r => (
                          <div key={r.id}>
                            <div style={{ fontSize:fs(11.5), color:T.dim, marginBottom:"3px" }}><b style={{ color:T.text }}>{r.author || "Reply"}</b>{r.date ? " · " + formatNoteDate(r.date) : ""}</div>
                            <textarea value={r.comment || ""} onChange={e => setText(r.id, e.target.value)} onKeyDown={keys} rows={2} style={{ ...ta, fontSize:fs(12.5) }}
                              onFocus={e => { noteFocusRef.current = { el: e.target, id: r.id }; }}/>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div style={{ flexShrink:0, display:"flex", alignItems:"center", gap:"8px", padding:"9px 12px", borderTop:`1px solid ${T.border}` }}>
                    <button onClick={() => removeAnnotation(a.id)} title="Delete this comment" style={{ display:"flex", alignItems:"center", gap:"5px", padding:"6px 10px", borderRadius:"8px", border:`1px solid rgba(var(--bad-rgb),.3)`, background:"rgba(var(--bad-rgb),.06)", color:T.bad, cursor:"pointer", fontSize:fs(12), fontFamily:T.ui }}><Icon name="trash" size={13}/>Delete</button>
                    <span style={{ fontSize:fs(10.5), color:T.faintest, marginLeft:"auto" }}>Ctrl+Enter</span>
                    <button onClick={closeCommentPopup} style={{ padding:"6px 16px", borderRadius:"8px", border:"none", background:T.accentSolid, color:"#fff", cursor:"pointer", fontSize:fs(12), fontWeight:600, fontFamily:T.ui }}>Done</button>
                  </div>
                </div>
              </>
            );
          })()}

          {/* ── Hover preview: read a comment without opening it (Acrobat-like) ── */}
          {hoverNote && activeComment == null && (() => {
            const a = annotations.find(x => x.id === hoverNote.id);
            if (!a) return null;
            const reps = annotations.filter(r => r.type === "reply" && r.parentId === a.id);
            const who = a.author || (a.existing ? "Unknown author" : "You");
            const col = a.type === "sticky" ? a.color : a.type === "highlight" ? (a.color || "rgba(255,230,0,.45)").replace(/,\s*0?\.\d+\)$/, ",0.95)") : "#D81F3F";
            return (
              <div style={{ position:"fixed", left:hoverNote.left+"px", top:hoverNote.top+"px", zIndex:1150, width:"280px", pointerEvents:"none",
                background: a.type === "sticky" ? `color-mix(in srgb, ${a.color} 14%, var(--surface))` : "var(--surface)", border:`1px solid ${T.borderUp}`, borderTop:`3px solid ${col}`,
                borderRadius:"10px", boxShadow:"0 10px 28px rgba(0,0,0,.20)", padding:"9px 12px", animation:"fadeIn .1s" }}>
                <div style={{ fontSize:fs(11.5), color:T.dim, marginBottom:"5px" }}><b style={{ color:T.text }}>{who}</b>{a.date ? " · " + formatNoteDate(a.date) : ""}</div>
                {a.comment ? (
                  <div style={{ fontSize:fs(13), lineHeight:1.5, color:T.text, whiteSpace:"pre-wrap", wordBreak:"break-word", display:"-webkit-box", WebkitLineClamp:9, WebkitBoxOrient:"vertical", overflow:"hidden" }}>{a.comment}</div>
                ) : !a.image ? <div style={{ fontSize:fs(12), color:T.faintest, fontStyle:"italic" }}>Empty note — click to write</div> : null}
                {a.image && <img src={a.image.src} alt="" style={{ display:"block", maxWidth:"100%", maxHeight:"120px", marginTop: a.comment ? "8px" : 0, borderRadius:"6px", border:`1px solid ${T.border}` }}/>}
                {reps.length > 0 && <div style={{ marginTop:"6px", fontSize:fs(11), color:T.faint }}>{reps.length} repl{reps.length === 1 ? "y" : "ies"} · click to open</div>}
              </div>
            );
          })()}

          {/* ── Image viewer for note images ── */}
          {lightbox && (
            <div onClick={() => setLightbox(null)} style={{ position:"fixed", inset:0, zIndex:1300, background:"rgba(20,20,22,.72)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"zoom-out", animation:"fadeIn .12s" }}>
              <img src={lightbox} alt="" style={{ maxWidth:"92vw", maxHeight:"90vh", borderRadius:"8px", boxShadow:"0 20px 60px rgba(0,0,0,.5)", background:"var(--surface)" }}/>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════ */
/* ══════════════════════════════════════════
   APPEARANCE MENU — theme (light/dark/system), accent colour, text size
══════════════════════════════════════════ */
function AppearanceMenu({ appearance, setAppearance, resolved, compact }) {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (boxRef.current && !boxRef.current.contains(e.target)) setOpen(false); };
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("mousedown", onDown); window.removeEventListener("keydown", onKey); };
  }, [open]);
  const cap = { fontSize:fs(10.5), fontWeight:600, letterSpacing:".1em", textTransform:"uppercase", color:T.faint, margin:"4px 2px 8px" };
  return (
    <div ref={boxRef} style={{ position:"relative" }}>
      <button className="pt-tool" data-on={open ? "1" : "0"} onClick={() => setOpen(v => !v)} title="Settings — language, theme, colour, text size" aria-label="Settings" aria-expanded={open}>
        <Icon name="settings" size={17}/>{!compact && "Settings"}
      </button>
      {open && (
        <div className="pt-menu" role="dialog" aria-label="Settings" style={{ position:"absolute", top:"calc(100% + 8px)", right:0, zIndex:120, width:"min(300px, calc(100vw - 24px))", padding:"14px", animation:"slideIn .15s ease-out" }}>
          <div style={cap}>Language</div>
          <div className="pt-seg">
            {[["en","English"],["tr","Türkçe"]].map(([id, label]) => (
              <button key={id} data-on={appearance.lang === id ? "1" : "0"} onClick={() => setAppearance({ lang: id })} lang={id} data-i18n-skip="">{label}</button>
            ))}
          </div>
          <div style={{ ...cap, marginTop:"16px" }}>Theme</div>
          <div className="pt-seg">
            {[["light","Light","sun"],["dark","Dark","moon"],["system","System","monitor"]].map(([id, label, ic]) => (
              <button key={id} data-on={appearance.mode === id ? "1" : "0"} onClick={() => setAppearance({ mode: id })}><Icon name={ic} size={15}/>{label}</button>
            ))}
          </div>
          <div style={{ ...cap, marginTop:"16px" }}>Colour</div>
          <div style={{ display:"flex", gap:"10px" }}>
            {ACCENTS.map(a => {
              const on = appearance.accent === a.id;
              return (
                <button key={a.id} onClick={() => setAppearance({ accent: a.id })} title={a.label} aria-label={`${a.label} colour`} aria-pressed={on}
                  style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:"6px", flex:1, padding:"8px 0 6px", borderRadius:"10px", border:`1px solid ${on ? T.borderUp : "transparent"}`, background: on ? T.subtle : "transparent", cursor:"pointer", color: on ? T.text : T.dim, fontSize:fs(11), fontWeight: on ? 600 : 500 }}>
                  <span style={{ width:"calc(26px * var(--fs))", height:"calc(26px * var(--fs))", borderRadius:"50%", background:a.swatch, display:"flex", alignItems:"center", justifyContent:"center", color:"#fff",
                    boxShadow: on ? `0 0 0 2px var(--surface), 0 0 0 4px ${a.swatch}` : "inset 0 0 0 1px rgba(0,0,0,.12)" }}>
                    {on && <Icon name="check" size={14} stroke={2.4}/>}
                  </span>
                  {a.label}
                </button>
              );
            })}
          </div>
          <div style={{ ...cap, marginTop:"16px" }}>Text & icon size</div>
          <div className="pt-seg">
            {TEXT_SIZES.map((t, i) => (
              <button key={t.id} data-on={appearance.size === t.id ? "1" : "0"} onClick={() => setAppearance({ size: t.id })} title={t.label} aria-label={`${t.label} text`}>
                <span style={{ fontSize:`${12 + i * 2}px`, fontWeight:650, lineHeight:1 }}>A</span>
              </button>
            ))}
          </div>
          <div style={{ fontSize:fs(11), color:T.faint, marginTop:"10px", lineHeight:1.5 }}>
            {TEXT_SIZES.find(t => t.id === appearance.size)?.label} · adapts to your screen size automatically.
          </div>
        </div>
      )}
    </div>
  );
}

export default function PDFTools() {
  // ── Appearance (saved per device) ──
  const [appearance, setAppearanceState] = useState(() => {
    const d = { mode: "system", accent: "crimson", size: "m", lang: detectLanguage() };
    try { return { ...d, ...JSON.parse(localStorage.getItem("pt_appearance") || "{}") }; } catch (_) { return d; }
  });
  const setAppearance = (patch) => setAppearanceState(a => ({ ...a, ...patch }));
  const [systemDark, setSystemDark] = useState(() => { try { return window.matchMedia("(prefers-color-scheme: dark)").matches; } catch (_) { return false; } });
  useEffect(() => {
    let mq; try { mq = window.matchMedia("(prefers-color-scheme: dark)"); } catch (_) { return; }
    const on = (e) => setSystemDark(e.matches);
    mq.addEventListener ? mq.addEventListener("change", on) : mq.addListener(on);
    return () => { mq.removeEventListener ? mq.removeEventListener("change", on) : mq.removeListener(on); };
  }, []);
  const resolvedTheme = appearance.mode === "system" ? (systemDark ? "dark" : "light") : appearance.mode;
  useLayoutEffect(() => {
    const r = document.documentElement;
    r.dataset.theme = resolvedTheme;
    r.dataset.accent = ACCENTS.some(a => a.id === appearance.accent) ? appearance.accent : "crimson";
    r.style.setProperty("--fs-user", String((TEXT_SIZES.find(t => t.id === appearance.size) || TEXT_SIZES[1]).scale));
    try { localStorage.setItem("pt_appearance", JSON.stringify(appearance)); } catch (_) {}
  }, [appearance, resolvedTheme]);
  // Interface language (English / Türkçe) — applied to all visible UI text.
  useLayoutEffect(() => { setUiLanguage(appearance.lang); }, [appearance.lang]);
  // Desktop app: window frame / native dialogs follow the chosen theme.
  useEffect(() => { try { window.pdfToolsNative?.setTheme?.(appearance.mode); } catch (_) {} }, [appearance.mode]);
  const vw = useViewportWidth();
  const [navOpen, setNavOpen] = useState(false);
  const editorApiRef = useRef(null);
  const [leaveAsk, setLeaveAsk] = useState(null);   // { to } — leaving the editor with unsaved edits
  useEffect(() => { if (vw >= 820) setNavOpen(false); }, [vw]);

  const [activeTool, setActiveTool]     = useState("editor");
  const [files, setFiles]               = useState([]);
  const [options, setOptions]           = useState({ pages:"", rotation:"90", splitMode:"pages", translateFrom:"en", translateTo:"tr", translateEngine:"claude", imgFit:"fit", imgOrient:"auto", imgFormat:"png", imgQuality:"2", convertServer:"http://localhost:3000" });
  const [outputName, setOutputName]     = useState("output");
  const [loading, setLoading]           = useState(false);
  const [dropZoneDrag, setDropZoneDrag] = useState(false);
  const [dragOverIdx, setDragOverIdx]   = useState(null);
  const dragSrcIdx                      = useRef(null);
  const [result, setResult]             = useState(null);
  const [error, setError]               = useState("");
  const [pdfLib, setPdfLib]             = useState(null);
  const fileInputRef                    = useRef();
  const abortRef                        = useRef(null); // cancels in-flight translate fetch
  const [translateKey, setTranslateKey] = useState(0);  // increment to fully remount translate panel
  const activeRunRef                    = useRef(0);    // identifies the latest tool run
  const runningRef                      = useRef(false);
  const pdfJsRef                        = useRef(null); // pdf.js instance — ref-scoped, never stale across remounts
  const nativeApi = typeof window !== "undefined" ? window.pdfToolsNative : null;   // present only in the desktop app
  // A file dropped outside a drop zone must not make the browser/app open it
  // in place of PDF Tools (that would lose any unsaved work).
  useEffect(() => {
    const stop = (e) => { if (e.dataTransfer && [...(e.dataTransfer.types || [])].includes("Files")) e.preventDefault(); };
    window.addEventListener("dragover", stop);
    window.addEventListener("drop", stop);
    return () => { window.removeEventListener("dragover", stop); window.removeEventListener("drop", stop); };
  }, []);
  const [convStatus, setConvStatus]     = useState(null);   // {ok, text} | {checking}
  // Google translation mode + Cloud credentials. Secrets are kept in this
  // browser/app only when "Remember" is ticked, and are sent only to Google.
  const [gcp, setGcpState] = useState(() => {
    const d = { mode: "free", apiKey: "", saJson: "", token: "", project: "", location: "us-central1", model: "llm", output: "text", nativeOnly: true, remember: false };
    try { return { ...d, ...JSON.parse(localStorage.getItem("pt_google_cloud") || "{}") }; } catch (_) { return d; }
  });
  const setGcp = (patch) => setGcpState(prev => {
    const next = { ...prev, ...patch };
    try {
      const keep = next.remember ? next : { ...next, apiKey: "", saJson: "", token: "" };
      localStorage.setItem("pt_google_cloud", JSON.stringify(keep));
    } catch (_) {}
    return next;
  });
  const [progress, setProgress]         = useState("");     // "3 / 40" while a tool runs
  const [zipping, setZipping]           = useState(false);
  const [apiKey, setApiKey]             = useState(() => { try { return localStorage.getItem("anthropic_api_key") || ""; } catch (_) { return ""; } });
  const [showKey, setShowKey]           = useState(false);
  // Saved Anthropic keys — a small address-book so long keys are picked, not retyped.
  const [savedKeys, setSavedKeys]       = useState(() => { try { return JSON.parse(localStorage.getItem("anthropic_api_keys") || "[]"); } catch (_) { return []; } });
  const persistKeys = (list) => { setSavedKeys(list); try { localStorage.setItem("anthropic_api_keys", JSON.stringify(list)); } catch (_) {} };
  // Name + save the current key (inline field — window.prompt isn't available in the desktop app).
  const [keyLabel, setKeyLabel] = useState(null);   // label being typed, or null
  const saveCurrentKey = (label) => {
    const key = apiKey.trim();
    if (!key || savedKeys.some(k => k.key === key)) { setKeyLabel(null); return; }
    persistKeys([...savedKeys, { label: (label || "").trim() || `Key …${key.slice(-4)}`, key }]);
    setKeyLabel(null);
  };
  const removeSavedKey = (key) => persistKeys(savedKeys.filter(k => k.key !== key));

  useEffect(() => {
    // Check synchronously first (already cached on window from a previous mount)
    if (window.PDFLib) { setPdfLib(window.PDFLib); return; }
    // Avoid duplicate script tags
    if (document.querySelector('script[src*="pdf-lib"]')) {
      const poll = setInterval(() => {
        if (window.PDFLib) { setPdfLib(window.PDFLib); clearInterval(poll); }
      }, 100);
      return () => clearInterval(poll);
    }
    const s = document.createElement("script");
    s.src = "./vendor/pdf-lib.min.js";
    s.onload = () => setPdfLib(window.PDFLib);
    document.head.appendChild(s);
  }, []);

  useEffect(() => {
    return () => {
      activeRunRef.current += 1;
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      runningRef.current = false;
    };
  }, []);

  // Preload pdf.js when translate or extract tool is active — no cold-start on Run click
  useEffect(() => {
    if (activeTool !== "translate" && activeTool !== "extract") return;
    if (pdfJsRef.current) return; // already loaded for this component instance
    const WORKER = "./vendor/pdf.worker.min.js";
    const existing = document.querySelector('script[src*="pdf.min.js"]');
    if (existing && window.pdfjsLib) {
      // Script already on page — grab the library but re-assign worker in case it was lost
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER;
      pdfJsRef.current = window.pdfjsLib;
      return;
    }
    const s = document.createElement("script");
    s.src = "./vendor/pdf.min.js";
    s.onload = () => { window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER; pdfJsRef.current = window.pdfjsLib; };
    document.head.appendChild(s);
  }, [activeTool]);

  const addFiles  = useCallback((nf) => { setFiles(p=>[...p,...Array.from(nf)]); setResult(null); setError(""); }, []);
  const removeFile = useCallback((idx) => setFiles(p=>p.filter((_,i)=>i!==idx)), []);

  const handleDropZone = useCallback((e) => {
    e.preventDefault(); setDropZoneDrag(false);
    const all = Array.from(e.dataTransfer.files);
    const d = activeTool==="img2pdf"
      ? all.filter(f => f.type.startsWith("image/") || /\.(jpe?g|png|gif|webp|bmp)$/i.test(f.name))
      : activeTool==="word2pdf"
      ? all.filter(f => /\.(docx?|odt|rtf)$/i.test(f.name))
      : all.filter(f => f.type==="application/pdf");
    if (d.length) addFiles(d);
  }, [addFiles, activeTool]);

  const handleDragStart = (idx) => { dragSrcIdx.current = idx; };
  const handleDragOver  = (idx) => setDragOverIdx(idx);
  const handleDrop      = (idx) => {
    const src = dragSrcIdx.current;
    if (src===null||src===idx) { setDragOverIdx(null); return; }
    setFiles(prev => { const n=[...prev]; const [m]=n.splice(src,1); n.splice(idx,0,m); return n; });
    dragSrcIdx.current=null; setDragOverIdx(null);
  };

  const readBytes = (file) => new Promise((res,rej) => {
    const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=rej; r.readAsArrayBuffer(file);
  });
  const finalName = () => `${(outputName.trim().replace(/\.pdf$/i,"")||"output")}.pdf`;
  const triggerDownload = (bytes, filename) => {
    const url = URL.createObjectURL(new Blob([bytes],{type:"application/pdf"}));
    setResult({url,filename});
  };

  const runMerge = async () => {
    const {PDFDocument}=pdfLib;
    const merged=await PDFDocument.create();
    for (const f of files) {
      const doc=await PDFDocument.load(await readBytes(f));
      (await merged.copyPages(doc,doc.getPageIndices())).forEach(p=>merged.addPage(p));
    }
    triggerDownload(await merged.save(), finalName());
  };

  const runSplit = async () => {
    const {PDFDocument}=pdfLib;
    const bytes = await readBytes(files[0]);
    const src=await PDFDocument.load(bytes);
    const total=src.getPageCount();
    const baseName = outputName.trim().replace(/\.pdf$/i,"") || "split";

    if (options.splitMode==="halves") {
      // Split into two equal halves
      const mid=Math.ceil(total/2);
      const urls=[];
      for (let half=0;half<2;half++) {
        const nd=await PDFDocument.create();
        const rng=half===0
          ? Array.from({length:mid},(_,i)=>i)
          : Array.from({length:total-mid},(_,i)=>mid+i);
        const copied = await nd.copyPages(src, rng);
        copied.forEach(p=>nd.addPage(p));
        const blob = new Blob([await nd.save()],{type:"application/pdf"});
        urls.push({url:URL.createObjectURL(blob), filename:`${baseName}_part${half+1}.pdf`});
      }
      setResult({multiple:urls});

    } else if (options.splitMode==="pages") {
      // Split every page into its own file
      const urls=[];
      for (let pi=0;pi<total;pi++) {
        const nd=await PDFDocument.create();
        const [copied]=await nd.copyPages(src,[pi]);
        nd.addPage(copied);
        const blob=new Blob([await nd.save()],{type:"application/pdf"});
        urls.push({url:URL.createObjectURL(blob), filename:`${baseName}_page${pi+1}.pdf`});
      }
      setResult({multiple:urls});

    } else {
      // "ranges" mode: each comma-separated group becomes its own file
      const rawRanges = (options.pages||"").split(",").map(s=>s.trim()).filter(Boolean);
      if (!rawRanges.length) { setError("Enter page ranges, e.g. 1-3, 4-6"); return; }
      const urls=[];
      for (let ri=0;ri<rawRanges.length;ri++) {
        const rng = parsePageRanges(rawRanges[ri], total);
        if (!rng.length) continue;
        const nd=await PDFDocument.create();
        const copied=await nd.copyPages(src,rng);
        copied.forEach(p=>nd.addPage(p));
        const blob=new Blob([await nd.save()],{type:"application/pdf"});
        urls.push({url:URL.createObjectURL(blob), filename:`${baseName}_part${ri+1}.pdf`});
      }
      if (!urls.length) { setError("No valid pages found in the ranges entered."); return; }
      if (urls.length===1) {
        setResult({url:urls[0].url, filename:urls[0].filename});
      } else {
        setResult({multiple:urls});
      }
    }
  };

  // ── Images → PDF ──
  // Converts/merges JPG, PNG, JPEG (and other raster formats) into one PDF.
  // Each image becomes its own page. Honors the file ordering from the chip list.
  const runImg2Pdf = async () => {
    const {PDFDocument}=pdfLib;
    const pdfDoc=await PDFDocument.create();

    const fitMode  = options.imgFit  || "fit";      // "fit" = page sized to image, "a4" = fit onto A4
    const pageOrient = options.imgOrient || "auto";

    for (const f of files) {
      const buf = await readBytes(f);
      const bytes = new Uint8Array(buf);

      // Detect type — embed PNG natively, convert everything else to PNG via canvas
      let embedded;
      const isPng  = f.type === "image/png"  || /\.png$/i.test(f.name);
      const isJpg  = f.type === "image/jpeg" || /\.jpe?g$/i.test(f.name);

      setProgress(`${files.indexOf(f) + 1} / ${files.length}`);
      let rotatedJpg = null;
      if (isJpg && jpegOrientation(bytes) > 1 && typeof createImageBitmap === "function") {
        // Rotated photo: let the browser apply the EXIF orientation, then re-encode.
        try {
          const bmp = await createImageBitmap(new Blob([bytes], { type: "image/jpeg" }), { imageOrientation: "from-image" });
          const cvs = document.createElement("canvas");
          cvs.width = bmp.width; cvs.height = bmp.height;
          cvs.getContext("2d").drawImage(bmp, 0, 0);
          const blob = await new Promise(res => cvs.toBlob(res, "image/jpeg", 0.95));
          rotatedJpg = new Uint8Array(await blob.arrayBuffer());
          cvs.width = cvs.height = 0;
        } catch (_) { rotatedJpg = null; }   // older browsers: keep the original bytes
      }
      try {
        if (rotatedJpg) embedded = await pdfDoc.embedJpg(rotatedJpg);
        else if (isJpg) embedded = await pdfDoc.embedJpg(bytes);
        else if (isPng) embedded = await pdfDoc.embedPng(bytes);
      } catch (_) { embedded = null; }   // mislabelled / unusual file → decode it below
      if (!embedded) {
        // GIF / WEBP / BMP / others: decode in the browser, then store as JPEG
        // (small) — or PNG when the image has transparency.
        const imgEl = await loadImageFile(f);
        const cvs = document.createElement("canvas");
        cvs.width = imgEl.naturalWidth || 800; cvs.height = imgEl.naturalHeight || 600;
        const cx = cvs.getContext("2d", { willReadFrequently: true });
        cx.drawImage(imgEl, 0, 0);
        let opaque = true;
        try {
          const px = cx.getImageData(0, 0, cvs.width, cvs.height).data;
          const step = Math.max(4, Math.floor(px.length / 4 / 250000) * 4);   // sample ≤ ~250k pixels
          for (let i = 3; i < px.length; i += step) if (px[i] < 255) { opaque = false; break; }
        } catch (_) {}
        if (opaque) {
          const blob = await new Promise(res => cvs.toBlob(res, "image/jpeg", 0.92));
          embedded = await pdfDoc.embedJpg(new Uint8Array(await blob.arrayBuffer()));
        } else {
          const blob = await new Promise(res => cvs.toBlob(res, "image/png"));
          embedded = await pdfDoc.embedPng(new Uint8Array(await blob.arrayBuffer()));
        }
        cvs.width = cvs.height = 0;   // free the canvas memory right away
      }

      const iw = embedded.width, ih = embedded.height;

      if (fitMode==="a4") {
        // Place the image centered & scaled to fit inside the A4 page (keeps aspect ratio).
        // "Auto" turns the page to match each image (landscape photo → landscape page).
        const land = pageOrient === "auto" ? iw > ih : pageOrient === "landscape";
        const PW = land ? 841.89 : 595.28, PH = land ? 595.28 : 841.89;
        const page = pdfDoc.addPage([PW, PH]);
        const margin = 28;
        const maxW = PW - margin*2, maxH = PH - margin*2;
        const scale = Math.min(maxW/iw, maxH/ih);
        const dw = iw*scale, dh = ih*scale;
        page.drawImage(embedded, { x:(PW-dw)/2, y:(PH-dh)/2, width:dw, height:dh });
      } else {
        // "fit" — page exactly matches the image dimensions
        const page = pdfDoc.addPage([iw, ih]);
        page.drawImage(embedded, { x:0, y:0, width:iw, height:ih });
      }
    }

    triggerDownload(await pdfDoc.save(), finalName());
  };

  // ── PDF → Images ──
  // Renders each PDF page to a canvas via pdf.js, then exports as JPG or PNG.
  // Produces one downloadable image per page.
  const runPdf2Img = async () => {
    // Ensure pdf.js is available
    let pdfjs = pdfJsRef.current || window.pdfjsLib;
    if (!pdfjs) {
      await new Promise((res,rej)=>{
        const s=document.createElement("script");
        s.src="./vendor/pdf.min.js";
        s.onload=()=>{ window.pdfjsLib.GlobalWorkerOptions.workerSrc="./vendor/pdf.worker.min.js"; res(); };
        s.onerror=rej; document.head.appendChild(s);
      });
      pdfjs = window.pdfjsLib;
      pdfJsRef.current = pdfjs;
    }

    const fmt   = options.imgFormat || "png";          // "png" | "jpeg"
    const ext   = fmt==="jpeg" ? "jpg" : "png";
    const mime  = fmt==="jpeg" ? "image/jpeg" : "image/png";
    const dpiScale = parseFloat(options.imgQuality || "2"); // render scale (higher = sharper)
    const baseName = outputName.trim().replace(/\.pdf$/i,"") || "page";

    const buf = await readBytes(files[0]);
    const doc = await pdfjs.getDocument({ data: new Uint8Array(buf) }).promise;
    const total = doc.numPages;

    // Optional page range — blank means all pages
    const pageList = parsePageRanges(options.pages, total).map(i=>i+1);
    const pages = pageList.length ? pageList : Array.from({length:total},(_,i)=>i+1);

    const urls=[];
    try {
      for (const pageNum of pages) {
        setProgress(`${urls.length + 1} / ${pages.length}`);
        const page = await doc.getPage(pageNum);
        // Stay inside the canvas limits of every browser (Safari ≈ 16.7 MP, 8k px per
        // side is safe everywhere) — an over-sized canvas silently renders blank.
        const base = page.getViewport({ scale: 1 });
        const sc = Math.min(dpiScale, 8192 / Math.max(base.width, base.height), Math.sqrt(16.7e6 / (base.width * base.height)));
        const viewport = page.getViewport({ scale: sc });
        const cvs = document.createElement("canvas");
        cvs.width = Math.round(viewport.width); cvs.height = Math.round(viewport.height);
        const ctx = cvs.getContext("2d");
        ctx.fillStyle="#ffffff"; ctx.fillRect(0,0,cvs.width,cvs.height);   // white paper, never transparent
        await page.render({ canvasContext: ctx, viewport }).promise;

        const blob = await new Promise(res => cvs.toBlob(res, mime, fmt==="jpeg"?0.92:undefined));
        cvs.width = cvs.height = 0;   // free the bitmap before the next page
        page.cleanup();
        if (!blob) throw new Error(`Page ${pageNum} is too large to export as an image.`);
        urls.push({ url: URL.createObjectURL(blob), filename: `${baseName}_${pageNum}.${ext}` });
      }
    } finally { doc.destroy(); }

    if (urls.length===1) {
      setResult({ url:urls[0].url, filename:urls[0].filename, isImage:true });
    } else {
      setResult({ multiple:urls, isImage:true });
    }
  };

  // ── Word ⇄ PDF via a LibreOffice conversion server ──
  // LibreOffice can't run in the browser, so the file is POSTed to a small
  // backend that shells out to `soffice --headless --convert-to`.
  const runLibreConvert = async (target, ext) => {
    const base = (outputName.trim() || files[0].name.replace(/\.[^.]+$/, "")) || "converted";
    // Desktop app: LibreOffice runs directly — no conversion server needed.
    if (nativeApi) {
      const res = await nativeApi.convert(new Uint8Array(await files[0].arrayBuffer()), files[0].name, target);
      if (!res || !res.ok) throw new Error((res && res.error) || "Conversion failed.");
      const mime = ext === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
      setResult({ url: URL.createObjectURL(new Blob([res.data], { type: mime })), filename: `${base}.${ext}` });
      return;
    }
    const server = (options.convertServer || "http://localhost:3000").replace(/\/+$/, "");
    const fd = new FormData();
    fd.append("file", files[0]);
    fd.append("target", target);
    let res;
    try {
      res = await fetch(`${server}/convert`, { method: "POST", body: fd });
    } catch (e) {
      throw new Error(`Could not reach the conversion server at ${server}. Make sure the LibreOffice server (convert-server.js) is running and the URL is correct.`);
    }
    if (!res.ok) {
      let msg = `Conversion server returned ${res.status}`;
      try { const t = await res.text(); if (t) msg += ` — ${t.slice(0,160)}`; } catch (_) {}
      throw new Error(msg);
    }
    const blob = await res.blob();
    setResult({ url: URL.createObjectURL(blob), filename: `${base}.${ext}` });
  };

  // Conversion backend status: the desktop app's LibreOffice, or the server URL (browser).
  const checkConverter = async (recheck) => {
    setConvStatus({ checking: true });
    try {
      if (nativeApi) {
        const i = await nativeApi.libreOffice(recheck);
        setConvStatus(i.found ? { ok: true, text: i.version || "LibreOffice" } : { ok: false, text: "LibreOffice was not found on this computer." });
      } else {
        const server = (options.convertServer || "http://localhost:3000").replace(/\/+$/, "");
        const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 4000);
        const r = await fetch(`${server}/health`, { signal: ctl.signal }); clearTimeout(t);
        const j = await r.json();
        setConvStatus(j.libreoffice === false ? { ok: false, text: "Server is running, but it can't find LibreOffice." } : { ok: true, text: `Connected${j.version ? " · " + j.version : ""}` });
      }
    } catch (_) {
      setConvStatus({ ok: false, text: "Can't reach the conversion server at this address." });
    }
  };
  useEffect(() => {
    if (activeTool === "word2pdf" || activeTool === "pdf2word") checkConverter(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTool]);

  const runWord2Pdf = () => runLibreConvert("pdf", "pdf");
  const runPdf2Word = () => runLibreConvert("docx", "docx");


  const LANGUAGES = [
    { code:"en", label:"English"    },
    { code:"tr", label:"Turkish"    },
    { code:"fr", label:"French"     },
    { code:"de", label:"German"     },
    { code:"es", label:"Spanish"    },
    { code:"it", label:"Italian"    },
    { code:"pt", label:"Portuguese" },
    { code:"ru", label:"Russian"    },
    { code:"ar", label:"Arabic"     },
    { code:"zh", label:"Chinese"    },
    { code:"ja", label:"Japanese"   },
    { code:"ko", label:"Korean"     },
  ];

  // Build the downloadable HTML result once the translation text is ready.
  // Shared by both the Claude and Google Translate engines.
  const buildTranslationResult = (translated, fromLang, toLang, extracted, runId) => {
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>${fromLang} to ${toLang} Translation</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;700&display=swap');
    *{box-sizing:border-box;margin:0;padding:0}
    body{font-family:'Noto Sans',sans-serif;font-size:11.5pt;line-height:1.75;color:#1a1a1a;background:#fff;padding:36pt 48pt;max-width:740px;margin:auto}
    header{border-bottom:2px solid #1a3a6e;padding-bottom:10pt;margin-bottom:24pt}
    h1{font-size:14pt;color:#1a3a6e;margin-bottom:4pt}
    .meta{font-size:9pt;color:#666}
    p{margin-bottom:10pt;text-align:justify}
    @media print{body{padding:0}header{page-break-after:avoid}}
  </style>
</head>
<body>
  <header>
    <h1>${fromLang} &rarr; ${toLang} Translation</h1>
    <div class="meta">Source: ${esc(files[0].name)} &nbsp;&middot;&nbsp; ${new Date().toLocaleDateString()}</div>
  </header>
  ${translated.split(/\n\n+/).map(p => p.trim() ? `<p>${esc(p.trim().replace(/\n/g,' '))}</p>` : '').join('\n  ')}
</body>
</html>`;
    const blob = new Blob([htmlContent], { type: "text/html;charset=utf-8" });
    const url  = URL.createObjectURL(blob);
    const fname = `${files[0].name.replace(/\.pdf$/i,"")}_${toLang.toLowerCase()}.html`;
    if (activeRunRef.current !== runId) return;
    setResult({ url, filename: fname, translated, from: fromLang, to: toLang, charCount: extracted.length, isHtml: true });
  };

  // Free, keyless translation via Google's public endpoint. No API key needed.
  // The text is split into chunks (the endpoint is GET-only with a URL limit)
  // and translated sequentially, streaming the result in as each chunk lands.
  // Credentials for Cloud Translation Advanced: service-account JSON (preferred)
  // or a pasted access token (gcloud auth print-access-token).
  const gcpAdvancedAuth = async () => {
    let sa = null;
    if (gcp.saJson.trim()) {
      try { sa = JSON.parse(gcp.saJson); } catch (_) { throw new Error("The service-account key is not valid JSON."); }
      if (!sa.client_email || !sa.private_key) throw new Error("This JSON is not a service-account key (client_email / private_key missing).");
    }
    const project = (gcp.project.trim() || (sa && sa.project_id) || "").trim();
    if (!project) throw new Error("Enter your Google Cloud project ID.");
    const token = sa ? await gcpAccessToken(sa) : gcp.token.trim();
    if (!token) throw new Error("Add a service-account key (.json) or an access token for Google Cloud Advanced.");
    return { token, project, location: gcp.location.trim() || "us-central1", model: gcp.model };
  };

  // Advanced document translation: the PDF comes back translated, layout kept.
  const runGooglePdfTranslate = async (fromLang, toLang, runId) => {
    const sl = options.translateFrom || "en", tl = options.translateTo || "tr";
    const bytes = new Uint8Array(await readBytes(files[0]));
    if (bytes.length > 20 * 1024 * 1024) throw new Error("Google translates PDFs up to 20 MB at once — split the PDF first (Split PDF).");
    const auth = await gcpAdvancedAuth();
    if (activeRunRef.current !== runId) return;
    setProgress("Google is translating the document…");
    const out = await gcpTranslatePdf(auth, bytes, sl, tl, gcp.nativeOnly);
    if (activeRunRef.current !== runId) return;
    const name = `${files[0].name.replace(/\.pdf$/i, "")}_${tl}.pdf`;
    setResult({ url: URL.createObjectURL(new Blob([out], { type: "application/pdf" })), filename: name, from: fromLang, to: toLang });
  };

  const runGoogleTranslate = async (extracted, fromLang, toLang, runId) => {
    const sl = options.translateFrom || "en";
    const tl = options.translateTo || "tr";

    const mode = gcp.mode || "free";
    // Free endpoint is GET-only (URL length limit) → small chunks; the Cloud APIs take larger ones.
    const LIMIT = mode === "free" ? 1200 : 5000;
    const paras = extracted.split(/\n\n+/);
    const chunks = [];
    let cur = "";
    for (const p of paras) {
      if (cur && (cur.length + p.length + 2) > LIMIT) { chunks.push(cur); cur = p; }
      else cur = cur ? cur + "\n\n" + p : p;
    }
    if (cur) chunks.push(cur);

    const adv = mode === "advanced" ? await gcpAdvancedAuth() : null;
    let translated = "";
    for (let ci = 0; ci < chunks.length; ci++) {
      const chunk = chunks[ci];
      if (activeRunRef.current !== runId) return;
      setProgress(`${ci + 1} / ${chunks.length}`);
      let piece;
      if (mode === "basic") {
        if (!gcp.apiKey.trim()) throw new Error("Enter your Google Cloud API key (Cloud Translation Basic).");
        piece = await gcpTranslateBasic(gcp.apiKey.trim(), chunk, sl, tl);
      } else if (mode === "advanced") {
        piece = await gcpTranslateAdvanced(adv, chunk, sl, tl);
      } else {
        const url = "https://translate.googleapis.com/translate_a/single?client=gtx"
          + `&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&q=${encodeURIComponent(chunk)}`;
        const res = await fetch(url);
        if (!res.ok) throw new Error(`Google Translate returned ${res.status}. Try again, or use fewer pages.`);
        const data = await res.json();
        piece = (data?.[0] || []).map(seg => seg?.[0] || "").join("");
      }
      translated += (translated ? "\n\n" : "") + piece.trim();
      if (activeRunRef.current === runId) setResult(prev => ({ ...prev, preview: translated }));
    }

    if (!translated.trim()) {
      setError("Translation returned empty result. Please try again.");
      setResult(null);
      return;
    }
    buildTranslationResult(translated, fromLang, toLang, extracted, runId);
  };

  const runTranslate = async (runId) => {
    if (options.translateEngine === "google" && gcp.mode === "advanced" && gcp.output === "pdf") {
      const fromLang = LANGUAGES.find(l => l.code === options.translateFrom)?.label || "English";
      const toLang   = LANGUAGES.find(l => l.code === options.translateTo)?.label   || "Turkish";
      try { await runGooglePdfTranslate(fromLang, toLang, runId); }
      catch (e) { if (activeRunRef.current === runId) { setError("Google Cloud error: " + e.message); setResult(null); } }
      return;
    }
    // Step 1: load pdf.js if not already loaded for this component instance
    const getPdfJs = () => new Promise((resolve, reject) => {
      const WORKER = "./vendor/pdf.worker.min.js";
      if (pdfJsRef.current) {
        // Already loaded and stored in ref — always fresh for this mount
        pdfJsRef.current.GlobalWorkerOptions.workerSrc = WORKER;
        resolve(pdfJsRef.current);
        return;
      }
      // Not yet in ref — load fresh (handles cold start or remount)
      const existing = document.querySelector('script[src*="pdf.min.js"]');
      if (existing && window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER;
        pdfJsRef.current = window.pdfjsLib;
        resolve(pdfJsRef.current);
        return;
      }
      const s = document.createElement("script");
      s.src = "./vendor/pdf.min.js";
      s.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER;
        pdfJsRef.current = window.pdfjsLib;
        resolve(pdfJsRef.current);
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });

    const pdfjs = await getPdfJs();
    if (activeRunRef.current !== runId) return;
    const bytes = await readBytes(files[0]);
    if (activeRunRef.current !== runId) return;

    // Step 2: extract text — sorted by position, footnotes/URLs filtered out
    let extracted = "";
    try {
      const loadingTask = pdfjs.getDocument({ data: new Uint8Array(bytes) });
      const pdfDoc = await loadingTask.promise;
      for (let pageNum = 1; pageNum <= pdfDoc.numPages; pageNum++) {
        const page = await pdfDoc.getPage(pageNum);
        const textContent = await page.getTextContent();
        const viewport = page.getViewport({ scale: 1 });
        const pageH = viewport.height;

        // Sort top-to-bottom, left-to-right; filter URLs, lone numbers, footnote zone
        const items = textContent.items
          .filter(item => {
            const text = item.str.trim();
            if (!text) return false;
            if (/^https?:\/\//i.test(text)) return false;
            if (/^\d{1,3}$/.test(text)) return false;
            const y = item.transform[5];
            if (y < pageH * 0.10) return false;
            return true;
          })
          .sort((a, b) => {
            const yDiff = b.transform[5] - a.transform[5];
            if (Math.abs(yDiff) > 5) return yDiff;
            return a.transform[4] - b.transform[4];
          });

        // Group into lines by y-position, then join
        const lines = [];
        let currentLine = [];
        let lastY = null;
        for (const item of items) {
          const y = Math.round(item.transform[5]);
          if (lastY !== null && Math.abs(y - lastY) > 8) {
            if (currentLine.length) lines.push(currentLine.join(" ").trim());
            currentLine = [];
          }
          if (item.str.trim()) currentLine.push(item.str.trim());
          lastY = y;
        }
        if (currentLine.length) lines.push(currentLine.join(" ").trim());

        const pageText = lines.join("\n").replace(/\n{3,}/g, "\n\n").trim();
        if (pageText) extracted += pageText + "\n\n";
        page.cleanup();
      }
      pdfDoc.destroy();
    } catch(e) {
      if (activeRunRef.current !== runId) return;
      setError("Could not read PDF: " + e.message);
      return;
    }

    extracted = extracted.trim();
    if (activeRunRef.current !== runId) return;
    if (!extracted || extracted.length < 5) {
      setError("No text found in this PDF. It may be a scanned image-only PDF which cannot be translated.");
      return;
    }

    const fromLang = LANGUAGES.find(l => l.code === options.translateFrom)?.label || "English";
    const toLang   = LANGUAGES.find(l => l.code === options.translateTo)?.label   || "Turkish";

    setResult({ translating: true, from: fromLang, to: toLang, preview: "", engine: options.translateEngine });

    // Free engine — no API key, translate via Google's public endpoint.
    if (options.translateEngine === "google") {
      try {
        await runGoogleTranslate(extracted, fromLang, toLang, runId);
      } catch (e) {
        if (activeRunRef.current !== runId) return;
        setError("Google Translate error: " + e.message);
        setResult(null);
      }
      return;
    }

    try {
      // Step 3: translate the WHOLE document — split at paragraph boundaries
      // into chunks (previously everything after 12,000 characters was silently
      // dropped). Each chunk streams in live, appended to the preview.
      const CHUNK = 24000;
      const chunks = [];
      let cur = "";
      for (const p of extracted.split(/\n\n+/)) {
        if (cur && cur.length + p.length + 2 > CHUNK) { chunks.push(cur); cur = p; }
        else cur = cur ? cur + "\n\n" + p : p;
      }
      if (cur) chunks.push(cur);

      // Build headers — include key + version when running outside Claude's artifact platform
      const fetchHeaders = { "Content-Type": "application/json" };
      if (apiKey.trim()) {
        fetchHeaders["x-api-key"] = apiKey.trim();
        fetchHeaders["anthropic-version"] = "2023-06-01";
        // Required for direct calls to the Anthropic API from a browser/Electron
        // origin — without it the request is rejected by CORS before it is sent.
        fetchHeaders["anthropic-dangerous-direct-browser-access"] = "true";
      }

      let translated = "";
      for (let ci = 0; ci < chunks.length; ci++) {
        if (activeRunRef.current !== runId) return;
        const controller = new AbortController();
        abortRef.current = controller;
        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          signal: controller.signal,
          headers: fetchHeaders,
          body: JSON.stringify({
            model: "claude-haiku-5-5",
            max_tokens: 64000,
            stream: true,
            output_config: { effort: "low" },   // plain translation needs little reasoning
            system: `You are a professional translator. Translate the text from ${fromLang} to ${toLang}. Preserve paragraph structure and line breaks. Output ONLY the translated text — no explanations, no preamble, no notes.`,
            messages: [{ role: "user", content: chunks[ci] }],
          }),
        });

        if (activeRunRef.current !== runId) { controller.abort(); return; }

        if (!response.ok) {
          let msg = response.statusText || `HTTP ${response.status}`;
          try { const err = await response.json(); msg = err.error?.message || msg; } catch (_) {}
          setError("Translation failed: " + msg);
          setResult(null);
          return;
        }

        // Read the SSE stream and accumulate text live
        const prefix = translated ? translated + "\n\n" : "";
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let part = "", buffer = "", stopReason = null, streamDone = false;
        const handle = (evt) => {
          // Anthropic terminates with message_stop (NOT "[DONE]" which is OpenAI's format)
          if (evt.type === "message_stop") { streamDone = true; return; }
          if (evt.type === "message_delta" && evt.delta?.stop_reason) { stopReason = evt.delta.stop_reason; return; }
          if (evt.type === "content_block_delta" && evt.delta?.type === "text_delta") {
            part += evt.delta.text;
            if (activeRunRef.current === runId) setResult(prev => ({ ...prev, preview: prefix + part }));
          }
          if (evt.type === "error") throw new Error(evt.error?.message || "Unknown error");
        };
        while (!streamDone) {
          if (activeRunRef.current !== runId) { reader.cancel(); return; }
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop();
          for (const line of lines) {
            if (!line.startsWith("data: ")) continue;
            const data = line.slice(6).trim();
            if (!data) continue;
            let evt; try { evt = JSON.parse(data); } catch (_) { continue; }   // skip malformed lines
            handle(evt);
            if (streamDone) break;
          }
        }
        reader.cancel();
        // Flush any remaining data left in buffer after stream ends
        if (buffer.trim().startsWith("data: ")) { try { handle(JSON.parse(buffer.trim().slice(6))); } catch (_) {} }

        if (stopReason === "refusal") {
          setError(`The model declined to translate part ${ci + 1} of ${chunks.length}.`);
          setResult(null);
          return;
        }
        translated = prefix + part.trim();
      }

      if (!translated.trim()) {
        setError("Translation returned empty result. Please try again.");
        setResult(null);
        return;
      }

      if (activeRunRef.current !== runId) return;

      // Step 4: generate a UTF-8 HTML file — full Unicode, no font embedding issues
      buildTranslationResult(translated, fromLang, toLang, extracted, runId);

    } catch(e) {
      if (e.name === "AbortError") return; // silently drop — a new run has started
      if (activeRunRef.current !== runId) return;
      setError("Translation error: " + e.message);
      setResult(null);
    } finally {
      if (activeRunRef.current === runId) abortRef.current = null;
    }
  };

  const runExtract = async () => {
    const pdfjs = await new Promise((resolve, reject) => {
      const WORKER = "./vendor/pdf.worker.min.js";
      if (pdfJsRef.current) {
        pdfJsRef.current.GlobalWorkerOptions.workerSrc = WORKER;
        resolve(pdfJsRef.current);
        return;
      }
      const existing = document.querySelector('script[src*="pdf.min.js"]');
      if (existing && window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER;
        pdfJsRef.current = window.pdfjsLib;
        resolve(pdfJsRef.current);
        return;
      }
      const s = document.createElement("script");
      s.src = "./vendor/pdf.min.js";
      s.onload = () => {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = WORKER;
        pdfJsRef.current = window.pdfjsLib;
        resolve(pdfJsRef.current);
      };
      s.onerror = reject;
      document.head.appendChild(s);
    });
    const bytes = await readBytes(files[0]);
    let extracted = "";
    try {
      const doc = await pdfjs.getDocument({ data: new Uint8Array(bytes) }).promise;
      for (let i = 1; i <= doc.numPages; i++) {
        const page = await doc.getPage(i);
        const tc = await page.getTextContent();
        // Same approach as pdf.js' own find bar: concatenate runs, newline at each end-of-line marker.
        extracted += tc.items.map(it => (it.str || "") + (it.hasEOL ? "\n" : "")).join("").replace(/[ \t]+\n/g, "\n").trim() + "\n\n";
        page.cleanup();
      }
      doc.destroy();
    } catch(e) { setError("Extract error: " + e.message); return; }
    extracted = extracted.trim();
    if (!extracted) { setError("No text found — PDF may be image-based."); return; }
    setResult({ text: extracted });
  };

  const runTool = async () => {
    if (runningRef.current) return;
    // Cancel any in-flight request from a previous run
    if (abortRef.current) { abortRef.current.abort(); abortRef.current = null; }
    if (!pdfLib && !["translate","extract","word2pdf","pdf2word"].includes(activeTool)) { setError("PDF engine loading…"); return; }
    if (files.length === 0) {
      setError(activeTool==="img2pdf" ? "Please upload at least one image."
        : activeTool==="word2pdf" ? "Please upload a Word document (DOCX, DOC, ODT or RTF)."
        : "Please upload at least one PDF file.");
      return;
    }
    if (activeTool === "merge" && files.length < 2) { setError("Need at least 2 PDFs to merge."); return; }
    runningRef.current = true;
    const runId = activeRunRef.current + 1;
    activeRunRef.current = runId;
    setResult(prev => {
      // free the previous run's download links (kept a minute in case a download is still starting)
      const urls = prev ? [prev.url, ...((prev.multiple || []).map(m => m.url))].filter(Boolean) : [];
      if (urls.length) setTimeout(() => urls.forEach(u => URL.revokeObjectURL(u)), 60000);
      return null;
    });
    setLoading(true); setError(""); setProgress(""); setOutputName(prev => prev || "output");
    try {
      if      (activeTool === "merge")     await runMerge();
      else if (activeTool === "split")     await runSplit();
      else if (activeTool === "img2pdf")   await runImg2Pdf();
      else if (activeTool === "pdf2img")   await runPdf2Img();
      else if (activeTool === "word2pdf")  await runWord2Pdf();
      else if (activeTool === "pdf2word")  await runPdf2Word();
      else if (activeTool === "translate") await runTranslate(runId);
      else if (activeTool === "extract")   await runExtract();
    } catch(e) { setError(friendlyPdfError(e)); }
    finally {
      if (activeRunRef.current === runId) setLoading(false);
      runningRef.current = false;
    }
  };

  const activeTData = SIDEBAR_TOOLS.find(t => t.id === activeTool);
  const showOutputName = activeTool !== "extract" && activeTool !== "editor" && activeTool !== "translate";

  const selectTool = (id) => {
    if (id === activeTool) { setNavOpen(false); return; }
    const ed = editorApiRef.current;
    if (activeTool === "editor" && !leaveAsk && ed && ed.isDirty()) {
      setNavOpen(false);
      setLeaveAsk({ to: id });
      return;
    }
    doSelectTool(id);
  };
  const doSelectTool = (id) => {
    activeRunRef.current += 1;
                if (abortRef.current) { abortRef.current.abort(); abortRef.current = null; }
                runningRef.current = false;
                setActiveTool(id);
                setResult(null);
                setError("");
                setFiles([]);
                setLoading(false);
                setOutputName("output");
                setOptions({ pages:"", rotation:"90", splitMode:"pages", translateFrom: options.translateFrom, translateTo: options.translateTo, translateEngine: options.translateEngine||"claude", imgFit:"fit", imgOrient:"auto", imgFormat:"png", imgQuality:"2", convertServer: options.convertServer||"http://localhost:3000" });
    setNavOpen(false);
  };

  // Responsive shell: full sidebar ≥ 1200 px, Canva-style icon rail ≥ 820 px, drawer below.
  const layout = vw >= 1200 ? "full" : vw >= 820 ? "rail" : "drawer";
  const phone = vw < 560;
  const mainPad = layout === "full" ? "24px 32px" : layout === "rail" ? "20px 22px" : phone ? "14px 12px" : "16px 18px";

  const navList = (mode) => SIDEBAR_TOOLS.map((t, i) => {
    const showCaption = i === 0 || SIDEBAR_TOOLS[i-1].section !== t.section;
    const on = activeTool === t.id ? "1" : "0";
    if (mode === "rail") return (
      <div key={t.id} style={{ width:"100%" }}>
        {showCaption && i > 0 && <div style={{ height:"1px", background:T.border, margin:"6px 14px" }}/>}
        <button className="pt-rail" data-on={on} onClick={() => selectTool(t.id)} title={t.label} aria-current={on === "1" ? "page" : undefined}>
          <span className="ic"><Icon name={t.icon} size={19}/></span>{t.short}
        </button>
      </div>
    );
    return (
      <div key={t.id}>
        {showCaption && (
          <div style={{ padding: i===0 ? "2px 12px 8px" : "16px 12px 8px", fontSize:fs(10.5), letterSpacing:".12em", color:T.faint, textTransform:"uppercase", fontWeight:600 }}>{t.section}</div>
        )}
        <button className="pt-nav" data-on={on} onClick={() => selectTool(t.id)} aria-current={on === "1" ? "page" : undefined}>
          <span className="ic"><Icon name={t.icon} size={17}/></span>{t.label}
        </button>
      </div>
    );
  });

  return (
    <div className="pt-app" style={{ display:"flex", flexDirection:"column", background:T.bg, fontFamily:T.ui, color:T.text, overflow:"hidden" }}>
      <style>{THEME_CSS}</style>
      {leaveAsk && (() => {
        const to = SIDEBAR_TOOLS.find(t => t.id === leaveAsk.to);
        const go = () => { const id = leaveAsk.to; setLeaveAsk(null); doSelectTool(id); };
        return (
          <ConfirmDialog title="Save your PDF edits first?"
            message={<>You have unsaved changes in the PDF Editor. The PDF stays open there either way — come back any time — but you can save a copy now before opening <b>{to?.label}</b>.</>}
            onCancel={() => setLeaveAsk(null)}
            actions={[
              { label: "Continue without saving", onClick: go },
              { label: "Save PDF & continue", primary: true, onClick: async () => { const ok = await editorApiRef.current?.save({ deliver: true }); if (ok) go(); else setLeaveAsk(null); } },
            ]}/>
        );
      })()}

      {/* Header */}
      <header style={{ flexShrink:0, borderBottom:`1px solid ${T.border}`, padding: layout === "full" ? "0 24px" : "0 14px", height:"calc(58px * var(--fs))", display:"flex", alignItems:"center", gap:"12px", background:T.surface, position:"relative", zIndex:30 }}>
        {layout === "drawer" && (
          <button className="pt-tool icon" onClick={() => setNavOpen(true)} title="Menu" aria-label="Open menu" aria-expanded={navOpen}><Icon name="menu" size={20}/></button>
        )}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"center", width:"calc(32px * var(--fs))", height:"calc(32px * var(--fs))", borderRadius:"9px", background:"var(--accent-grad)", color:"#FFFFFF", boxShadow:"0 2px 8px rgba(var(--accent-rgb),.3)", flexShrink:0 }}>
          <Icon name="file" size={17}/>
        </div>
        <div style={{ display:"flex", flexDirection:"column", lineHeight:1.15, minWidth:0 }}>
          <div style={{ fontSize:fs(15), color:T.text, fontWeight:650, letterSpacing:"-.01em", whiteSpace:"nowrap" }}>Document Studio</div>
          {!phone && <div style={{ fontSize:fs(10.5), letterSpacing:".14em", color:T.faint, textTransform:"uppercase" }}>PDF Toolkit</div>}
        </div>
        {layout === "drawer" && !phone && activeTData && (
          <div style={{ marginLeft:"10px", paddingLeft:"12px", borderLeft:`1px solid ${T.border}`, fontSize:fs(13), color:T.dim, fontWeight:500, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{activeTData.label}</div>
        )}
        <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:"10px" }}>
          <div title={pdfLib ? "PDF engine ready" : "Loading PDF engine"} style={{ display:"flex", alignItems:"center", gap:"7px", fontSize:fs(11.5), color:pdfLib?T.good:T.dim, fontFamily:T.mono }}>
            {pdfLib
              ? <><span style={{ width:"7px", height:"7px", borderRadius:"50%", background:T.goodSolid, boxShadow:"0 0 0 3px var(--good-bg)" }}/>{!phone && "Ready"}</>
              : <><span style={{ display:"flex", animation:"spin 1s linear infinite" }}><Icon name="spinner" size={13}/></span>{!phone && "Loading engine"}</>}
          </div>
          <AppearanceMenu appearance={appearance} setAppearance={setAppearance} resolved={resolvedTheme} compact={phone}/>
        </div>
      </header>

      <div style={{ display:"flex", flex:1, minHeight:0 }}>
        {/* Sidebar: full list, icon rail, or a slide-in drawer on small screens */}
        {layout === "full" && (
          <nav aria-label="Tools" style={{ width:"calc(236px * var(--fs))", borderRight:`1px solid ${T.border}`, padding:"14px 12px", flexShrink:0, overflowY:"auto", background:T.surface, display:"flex", flexDirection:"column", gap:"2px" }}>
            {navList("full")}
          </nav>
        )}
        {layout === "rail" && (
          <nav aria-label="Tools" style={{ width:"calc(88px * var(--fs))", borderRight:`1px solid ${T.border}`, padding:"10px 6px", flexShrink:0, overflowY:"auto", background:T.surface, display:"flex", flexDirection:"column", alignItems:"center", gap:"2px" }}>
            {navList("rail")}
          </nav>
        )}
        {layout === "drawer" && navOpen && (
          <div onMouseDown={e => { if (e.target === e.currentTarget) setNavOpen(false); }}
            style={{ position:"fixed", inset:0, zIndex:200, background:"rgba(10,10,14,.42)", animation:"fadeIn .15s" }}>
            <nav aria-label="Tools" style={{ position:"absolute", top:0, left:0, bottom:0, width:"min(300px, 86vw)", background:T.surface, boxShadow:T.shadowLg, padding:"12px", overflowY:"auto", display:"flex", flexDirection:"column", gap:"2px", animation:"drawerIn .2s ease-out" }}>
              <div style={{ display:"flex", alignItems:"center", gap:"10px", padding:"4px 4px 12px", marginBottom:"6px", borderBottom:`1px solid ${T.border}` }}>
                <div style={{ fontSize:fs(14), fontWeight:650, color:T.text }}>Tools</div>
                <button className="pt-tool icon" onClick={() => setNavOpen(false)} aria-label="Close menu" style={{ marginLeft:"auto" }}><Icon name="close" size={18}/></button>
              </div>
              {navList("full")}
            </nav>
          </div>
        )}

        {/* Main */}
        <main style={{ flex:1, minWidth:0, overflow:"auto", padding:mainPad }}>

          {/* The editor stays mounted (hidden) while other tools are used, so an
              open PDF and its edits are never lost by switching tools. */}
          {(
            <div style={{ height:"100%", display: activeTool === "editor" ? "block" : "none" }}>
              <div style={{ marginBottom:"16px", display:"flex", alignItems:"center", gap:"11px" }}>
                <span style={{ display:"flex", alignItems:"center", justifyContent:"center", width:"34px", height:"34px", borderRadius:"8px", background:T.accentBg, color:T.accent }}><Icon name="editor" size={19}/></span>
                <div>
                  <div style={{ fontSize:fs(18), color:T.text, fontWeight:600, letterSpacing:".01em" }}>PDF Editor</div>
                  <div style={{ fontSize:fs(12.5), color:T.faint }}>Add text, shapes, images & redactions visually</div>
                </div>
              </div>
              {pdfLib ? <PDFEditor pdfLib={pdfLib} active={activeTool === "editor"} apiRef={editorApiRef} /> : <div style={{ color:T.dim, padding:"40px", textAlign:"center" }}>Loading PDF engine…</div>}
            </div>
          )}

          {activeTool !== "editor" && (
            <div key={activeTool === "translate" ? `translate-${translateKey}` : activeTool} style={{ maxWidth:"640px" }}>
              <div style={{ marginBottom:"20px", display:"flex", alignItems:"flex-start", justifyContent:"space-between" }}>
                <div style={{ display:"flex", alignItems:"center", gap:"11px" }}>
                  <span style={{ display:"flex", alignItems:"center", justifyContent:"center", width:"34px", height:"34px", borderRadius:"8px", background:T.accentBg, color:T.accent }}><Icon name={activeTData.icon} size={19}/></span>
                  <div>
                    <div style={{ fontSize:fs(18), color:T.text, fontWeight:600, letterSpacing:".01em" }}>{activeTData.label}</div>
                    <div style={{ fontSize:fs(12.5), color:T.faint, marginTop:"1px" }}>{activeTData.desc}</div>
                  </div>
                </div>
                {activeTool === "translate" && (
                  <button
                    title="Reset translate tool"
                    onClick={() => {
                      // Abort any in-flight stream
                      if (abortRef.current) { abortRef.current.abort(); abortRef.current = null; }
                      activeRunRef.current += 1;
                      runningRef.current = false;
                      // Clear the ref so pdf.js reloads completely fresh on next run
                      pdfJsRef.current = null;
                      // Incrementing translateKey unmounts + remounts the entire panel
                      // — same effect as closing and reopening the tool
                      setTranslateKey(k => k + 1);
                    }}
                    style={{
                      display:"flex", alignItems:"center", gap:"6px",
                      padding:"7px 13px", borderRadius:"8px",
                      border:`1px solid rgba(var(--accent-rgb),.3)`,
                      background:T.accentBg,
                      color:T.accent, fontSize:fs(12), fontWeight:500,
                      cursor:"pointer", fontFamily:T.ui,
                      transition:"all .15s", flexShrink:0,
                    }}
                    onMouseEnter={e => e.currentTarget.style.background="rgba(var(--accent-rgb),.2)"}
                    onMouseLeave={e => e.currentTarget.style.background=T.accentBg}
                  >
                    <Icon name="rotate" size={14}/>Reset
                  </button>
                )}
              </div>

              {/* Language selector + API key — shown above drop zone for translate tool */}
              {activeTool==="translate"&&(
                <>
                <div key={translateKey} style={{ marginBottom:"14px", background:T.surface, border:`1px solid ${T.border}`, borderRadius:"14px", padding:"14px 16px", boxShadow:T.shadow }}>
                  <div style={{ fontSize:fs(10.5), letterSpacing:".1em", color:T.faint, fontWeight:600, textTransform:"uppercase", marginBottom:"10px" }}>Translation Direction</div>
                  <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                    {/* FROM */}
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:fs(10), color:"var(--faint)", marginBottom:"5px", letterSpacing:".08em" }}>From</div>
                      <select value={options.translateFrom||"en"} onChange={e=>setOptions(o=>({...o,translateFrom:e.target.value}))}
                        style={{ width:"100%", padding:"8px 10px", borderRadius:"8px", background:"rgba(var(--ink-rgb),.05)", border:"1px solid rgba(var(--accent-rgb),.3)", color:"var(--accent)", fontSize:fs(13), fontFamily:"inherit", fontWeight:600, cursor:"pointer", outline:"none" }}>
                        {LANGUAGES.map(l=>(
                          <option key={l.code} value={l.code} disabled={l.code===options.translateTo}>{l.label}</option>
                        ))}
                      </select>
                    </div>

                    {/* Swap button */}
                    <button
                      title="Swap languages"
                      onClick={()=>setOptions(o=>({...o,translateFrom:o.translateTo,translateTo:o.translateFrom}))}
                      style={{ marginTop:"17px", padding:"7px 10px", borderRadius:"8px", border:"1px solid rgba(var(--accent-rgb),.3)", background:"rgba(var(--accent-rgb),.08)", color:"var(--accent)", cursor:"pointer", fontSize:fs(16), lineHeight:1, flexShrink:0 }}
                    >⇄</button>

                    {/* TO */}
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:fs(10), color:"var(--faint)", marginBottom:"5px", letterSpacing:".08em" }}>To</div>
                      <select value={options.translateTo||"tr"} onChange={e=>setOptions(o=>({...o,translateTo:e.target.value}))}
                        style={{ width:"100%", padding:"8px 10px", borderRadius:"8px", background:"rgba(var(--ink-rgb),.05)", border:"1px solid rgba(var(--accent-rgb),.3)", color:"var(--accent)", fontSize:fs(13), fontFamily:"inherit", fontWeight:600, cursor:"pointer", outline:"none" }}>
                        {LANGUAGES.map(l=>(
                          <option key={l.code} value={l.code} disabled={l.code===options.translateFrom}>{l.label}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Translation engine — Claude (needs key) or Google Translate (free) */}
                <div style={{ marginBottom:"14px", background:T.surface, border:`1px solid ${T.border}`, borderRadius:"14px", padding:"14px 16px", boxShadow:T.shadow }}>
                  <div style={{ fontSize:fs(10.5), letterSpacing:".1em", color:T.faint, fontWeight:600, textTransform:"uppercase", marginBottom:"8px" }}>Translation Engine</div>
                  <div style={{ display:"flex", gap:"8px" }}>
                    {[
                      { id:"claude", label:"Claude AI", note:"Best quality · needs API key" },
                      { id:"google", label:"Google Translate", note:"Free, or Google Cloud Basic / Advanced" },
                    ].map(m=>(
                      <button key={m.id} onClick={()=>setOptions(o=>({...o,translateEngine:m.id}))} style={{
                        flex:1, textAlign:"left", padding:"9px 12px", borderRadius:"9px", border:"1px solid",
                        borderColor: options.translateEngine===m.id ? "var(--accent)" : "rgba(var(--ink-rgb),.12)",
                        background: options.translateEngine===m.id ? "rgba(var(--accent-rgb),.1)" : "rgba(var(--ink-rgb),.02)",
                        cursor:"pointer", fontFamily:"inherit",
                      }}>
                        <div style={{ fontSize:fs(13), fontWeight:600, color: options.translateEngine===m.id ? "var(--accent)" : "var(--dim)" }}>{m.label}</div>
                        <div style={{ fontSize:fs(10), color:"var(--faint)", marginTop:"2px" }}>{m.note}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Google: free endpoint, Cloud Basic (API key) or Cloud Advanced (LLM + layout-keeping PDF) */}
                {options.translateEngine==="google" && (() => {
                  const seg = (on) => ({ flex:1, textAlign:"left", padding:"8px 11px", borderRadius:"9px", border:`1px solid ${on ? T.accent : T.border}`,
                    background: on ? T.accentBg : "transparent", cursor:"pointer", fontFamily:"inherit", color:T.text });
                  const lab = { fontSize:fs(11), color:T.faint, marginBottom:"5px" };
                  const inp = { ...inputStyle, padding:"8px 11px", fontSize:fs(12.5) };
                  let sa = null; try { sa = gcp.saJson ? JSON.parse(gcp.saJson) : null; } catch (_) {}
                  return (
                    <div style={{ marginBottom:"14px", background:T.surface, border:`1px solid ${T.border}`, borderRadius:"14px", padding:"14px 16px", boxShadow:T.shadow, display:"flex", flexDirection:"column", gap:"11px" }}>
                      <div style={{ fontSize:fs(10), letterSpacing:".12em", color:T.faint, textTransform:"uppercase" }}>Google mode</div>
                      <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                        {[
                          { id:"free",     label:"Free",           note:"No key · may be rate-limited" },
                          { id:"basic",    label:"Cloud Basic",    note:"API key · official, reliable" },
                          { id:"advanced", label:"Cloud Advanced", note:"Translation LLM · keeps PDF layout" },
                        ].map(m => (
                          <button key={m.id} onClick={() => setGcp({ mode: m.id })} style={{ ...seg(gcp.mode === m.id), minWidth:"150px" }}>
                            <div style={{ fontSize:fs(12.5), fontWeight:600, color: gcp.mode === m.id ? T.accent : T.text }}>{m.label}</div>
                            <div style={{ fontSize:fs(10.5), color:T.faint, marginTop:"2px" }}>{m.note}</div>
                          </button>
                        ))}
                      </div>
                      {gcp.mode === "basic" && (
                        <div>
                          <div style={lab}>Google Cloud API key <span style={{ color:T.faintest }}>(Cloud Translation API enabled)</span></div>
                          <input type="password" value={gcp.apiKey} onChange={e => setGcp({ apiKey: e.target.value })} placeholder="AIza…" style={{ ...inp, fontFamily:T.mono }}/>
                        </div>
                      )}
                      {gcp.mode === "advanced" && (
                        <>
                          <div>
                            <div style={lab}>Service-account key (.json) — role “Cloud Translation API User”</div>
                            <div style={{ display:"flex", gap:"8px", alignItems:"center", flexWrap:"wrap" }}>
                              <label style={{ display:"inline-flex", alignItems:"center", gap:"6px", padding:"7px 12px", borderRadius:"8px", border:`1px solid ${T.border}`, background:T.surface, color:T.text, cursor:"pointer", fontSize:fs(12) }}>
                                <Icon name="file" size={14}/>{sa ? "Replace key…" : "Choose key file…"}
                                <input type="file" accept=".json,application/json" style={{ display:"none" }} onChange={async e => {
                                  const f = e.target.files && e.target.files[0]; e.target.value = "";
                                  if (!f) return;
                                  const txt = await f.text();
                                  try { const j = JSON.parse(txt); setGcp({ saJson: txt, project: gcp.project || j.project_id || "" }); setError(""); }
                                  catch (_) { setError("That file is not a JSON key."); }
                                }}/>
                              </label>
                              {sa ? <span style={{ fontSize:fs(11.5), color:T.good }}>✓ {sa.client_email}</span>
                                  : <span style={{ fontSize:fs(11), color:T.faintest }}>or paste an access token below</span>}
                              {sa && <button onClick={() => setGcp({ saJson: "" })} style={{ background:"none", border:"none", color:T.bad, cursor:"pointer", fontSize:fs(11.5) }}>Remove</button>}
                            </div>
                          </div>
                          {!sa && (
                            <div>
                              <div style={lab}>Access token <span style={{ color:T.faintest }}>(gcloud auth print-access-token · valid ~1 hour)</span></div>
                              <input type="password" value={gcp.token} onChange={e => setGcp({ token: e.target.value })} placeholder="ya29.…" style={{ ...inp, fontFamily:T.mono }}/>
                            </div>
                          )}
                          <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(150px, 1fr))", gap:"8px" }}>
                            <div>
                              <div style={lab}>Project ID</div>
                              <input value={gcp.project} onChange={e => setGcp({ project: e.target.value })} placeholder={sa?.project_id || "my-project"} style={{ ...inp, fontFamily:T.mono }}/>
                            </div>
                            <div>
                              <div style={lab}>Location</div>
                              <input value={gcp.location} onChange={e => setGcp({ location: e.target.value })} placeholder="us-central1" style={{ ...inp, fontFamily:T.mono }}/>
                            </div>
                          </div>
                          <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                            <button onClick={() => setGcp({ output: "pdf" })} style={{ ...seg(gcp.output === "pdf"), minWidth:"180px" }}>
                              <div style={{ fontSize:fs(12.5), fontWeight:600, color: gcp.output === "pdf" ? T.accent : T.text }}>Translated PDF</div>
                              <div style={{ fontSize:fs(10.5), color:T.faint, marginTop:"2px" }}>Same layout, images & fonts · ≤ 20 MB</div>
                            </button>
                            <button onClick={() => setGcp({ output: "text" })} style={{ ...seg(gcp.output === "text"), minWidth:"180px" }}>
                              <div style={{ fontSize:fs(12.5), fontWeight:600, color: gcp.output === "text" ? T.accent : T.text }}>Translated text</div>
                              <div style={{ fontSize:fs(10.5), color:T.faint, marginTop:"2px" }}>Readable HTML page, any length</div>
                            </button>
                          </div>
                          {gcp.output === "text" ? (
                            <div style={{ display:"flex", alignItems:"center", gap:"8px", fontSize:fs(12), color:T.dim }}>
                              Model
                              <select value={gcp.model} onChange={e => setGcp({ model: e.target.value })} style={{ ...inp, width:"auto", padding:"6px 8px" }}>
                                <option value="llm">Translation LLM (best quality)</option>
                                <option value="nmt">NMT (standard, faster)</option>
                              </select>
                            </div>
                          ) : (
                            <label style={{ display:"flex", alignItems:"center", gap:"7px", fontSize:fs(12), color:T.dim, cursor:"pointer" }}>
                              <input type="checkbox" checked={gcp.nativeOnly} onChange={e => setGcp({ nativeOnly: e.target.checked })} style={{ accentColor:T.accent }}/>
                              Text-based PDF (up to 300 pages). Untick for scanned PDFs (up to 20 pages).
                            </label>
                          )}
                        </>
                      )}
                      {gcp.mode !== "free" && (
                        <div style={{ display:"flex", alignItems:"flex-start", gap:"8px", flexWrap:"wrap", justifyContent:"space-between" }}>
                          <label style={{ display:"flex", alignItems:"center", gap:"7px", fontSize:fs(11.5), color:T.dim, cursor:"pointer" }}>
                            <input type="checkbox" checked={gcp.remember} onChange={e => setGcp({ remember: e.target.checked })} style={{ accentColor:T.accent }}/>
                            Remember on this computer
                          </label>
                          <a href="https://cloud.google.com/translate/docs/setup" target="_blank" rel="noreferrer" style={{ fontSize:fs(11.5), color:T.accent }}>Google Cloud setup guide ↗</a>
                        </div>
                      )}
                      {gcp.mode !== "free" && (
                        <div style={{ fontSize:fs(10.5), color:T.faintest, lineHeight:1.5 }}>
                          Google Cloud bills your project for Cloud Translation (text per character, documents per page). Keys stay on this computer and are only sent to Google.
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* API Key — only for the Claude engine. Includes a saved-keys picker. */}
                {options.translateEngine==="claude" && (
                <div style={{ marginBottom:"14px", background:T.surface, border:`1px solid ${T.border}`, borderRadius:"14px", padding:"14px 16px", boxShadow:T.shadow }}>
                  <div style={{ fontSize:fs(10.5), letterSpacing:".1em", color:T.faint, fontWeight:600, textTransform:"uppercase", marginBottom:"8px" }}>Anthropic API Key</div>

                  {/* Saved keys — pick instead of retyping */}
                  {savedKeys.length > 0 && (
                    <div style={{ display:"flex", flexWrap:"wrap", gap:"6px", marginBottom:"8px" }}>
                      {savedKeys.map(k => {
                        const active = k.key === apiKey.trim();
                        return (
                          <span key={k.key} style={{ display:"flex", alignItems:"center", gap:"6px", padding:"5px 8px 5px 10px", borderRadius:"7px",
                            border:`1px solid ${active ? "var(--accent)" : "rgba(var(--ink-rgb),.12)"}`, background: active ? "rgba(var(--accent-rgb),.1)" : "rgba(var(--ink-rgb),.03)" }}>
                            <button onClick={()=>{ setApiKey(k.key); try { localStorage.setItem("anthropic_api_key", k.key); } catch(_){} }}
                              title="Use this key" style={{ background:"none", border:"none", cursor:"pointer", fontSize:fs(12), fontFamily:"inherit",
                              color: active ? "var(--accent)" : "var(--dim)", fontWeight: active ? 600 : 400, padding:0 }}>
                              {active ? "✓ " : ""}{k.label} <span style={{ color:"var(--faintest)", fontFamily:T.mono }}>…{k.key.slice(-4)}</span>
                            </button>
                            <button onClick={()=>removeSavedKey(k.key)} title="Remove saved key" style={{ background:"none", border:"none", cursor:"pointer", color:"var(--faintest)", fontSize:fs(12), padding:0, lineHeight:1 }}
                              onMouseEnter={e=>e.currentTarget.style.color="var(--bad)"} onMouseLeave={e=>e.currentTarget.style.color="var(--faintest)"}>✕</button>
                          </span>
                        );
                      })}
                    </div>
                  )}

                  <div style={{ display:"flex", alignItems:"center", gap:"8px" }}>
                    <input
                      type={showKey ? "text" : "password"}
                      value={apiKey}
                      placeholder="sk-ant-… (leave blank if not required)"
                      onChange={e => {
                        setApiKey(e.target.value);
                        try { if (e.target.value.trim()) localStorage.setItem("anthropic_api_key", e.target.value.trim()); else localStorage.removeItem("anthropic_api_key"); } catch (_) {}
                      }}
                      style={{ flex:1, padding:"8px 12px", borderRadius:"8px", background:"rgba(var(--ink-rgb),.04)", border:"1px solid rgba(var(--ink-rgb),.12)", color:"var(--text)", fontSize:fs(13), fontFamily:T.mono, outline:"none" }}
                    />
                    <button onClick={()=>setShowKey(s=>!s)} title={showKey?"Hide key":"Show key"} style={{ padding:"7px 10px", borderRadius:"8px", border:"1px solid rgba(var(--ink-rgb),.12)", background:"rgba(var(--ink-rgb),.04)", color:"var(--faint)", cursor:"pointer", fontSize:fs(13), flexShrink:0 }}>
                      {showKey ? "Hide" : "Show"}
                    </button>
                    {apiKey && <button onClick={()=>{ setApiKey(""); try { localStorage.removeItem("anthropic_api_key"); } catch (_) {} }} title="Clear key" style={{ padding:"7px 10px", borderRadius:"8px", border:"1px solid rgba(var(--bad-rgb),.2)", background:"rgba(var(--bad-rgb),.08)", color:"var(--bad)", cursor:"pointer", fontSize:fs(12), flexShrink:0 }}>✕</button>}
                  </div>

                  <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginTop:"6px", gap:"8px" }}>
                    <div style={{ fontSize:fs(10), color:"var(--faintest)" }}>
                      {apiKey ? "Key saved in this browser" : "No key needed here. Paste your key only when running this file elsewhere."}
                    </div>
                    {apiKey.trim() && !savedKeys.some(k=>k.key===apiKey.trim()) && (keyLabel === null ? (
                      <button onClick={() => setKeyLabel(`Key …${apiKey.trim().slice(-4)}`)} style={{ flexShrink:0, padding:"5px 12px", borderRadius:"7px", border:"1px solid rgba(var(--accent-rgb),.35)", background:"rgba(var(--accent-rgb),.08)", color:"var(--accent)", cursor:"pointer", fontSize:fs(11), fontWeight:600, fontFamily:"inherit" }}>
                        + Save this key
                      </button>
                    ) : (
                      <div style={{ display:"flex", alignItems:"center", gap:"5px", flexShrink:0 }}>
                        <input autoFocus value={keyLabel} onChange={e => setKeyLabel(e.target.value)} placeholder="Name (e.g. Work)"
                          onKeyDown={e => { if (e.key === "Enter") saveCurrentKey(keyLabel); if (e.key === "Escape") setKeyLabel(null); }}
                          style={{ width:"130px", padding:"4px 8px", borderRadius:"6px", border:"1px solid rgba(var(--ink-rgb),.16)", fontSize:fs(11.5), fontFamily:"inherit", outline:"none" }}/>
                        <button onClick={() => saveCurrentKey(keyLabel)} style={{ padding:"4px 10px", borderRadius:"6px", border:"none", background:T.accentSolid, color:"#fff", cursor:"pointer", fontSize:fs(11), fontWeight:600, fontFamily:"inherit" }}>Save</button>
                        <button onClick={() => setKeyLabel(null)} style={{ padding:"4px 8px", borderRadius:"6px", border:"1px solid rgba(var(--ink-rgb),.12)", background:"transparent", color:"var(--faint)", cursor:"pointer", fontSize:fs(11), fontFamily:"inherit" }}>Cancel</button>
                      </div>
                    ))}
                  </div>
                </div>
                )}
                </>
              )}

              {/* Drop zone */}
              <div onDragOver={e=>{e.preventDefault();setDropZoneDrag(true);}} onDragLeave={()=>setDropZoneDrag(false)} onDrop={handleDropZone} onClick={()=>fileInputRef.current.click()}
                style={{ border:`1.5px dashed ${dropZoneDrag?T.accent:T.borderUp}`, borderRadius:"13px", padding:"26px", textAlign:"center", cursor:"pointer", background:dropZoneDrag?T.accentBg:T.surface, marginBottom:"14px", transition:"all .2s" }}>
                <div style={{ display:"flex", justifyContent:"center", marginBottom:"9px", color:dropZoneDrag?T.accent:T.faint }}><Icon name={activeTool==="img2pdf"?"image":activeTool==="word2pdf"?"word":"plus"} size={26} stroke={1.5}/></div>
                <div style={{ color:T.dim, fontSize:fs(13.5) }}>
                  {activeTool==="img2pdf"
                    ? <>Drop images (JPG, PNG, JPEG), or <span style={{ color:T.accent }}>browse files</span></>
                    : activeTool==="word2pdf"
                    ? <>Drop a Word file (DOCX, DOC, ODT), or <span style={{ color:T.accent }}>browse files</span></>
                    : <>{activeTool==="merge" ? "Drop PDFs here, or" : "Drop PDF here, or"} <span style={{ color:T.accent }}>browse files</span></>}
                </div>
                <input ref={fileInputRef} type="file"
                  accept={activeTool==="img2pdf" ? ".jpg,.jpeg,.png,.gif,.webp,.bmp,image/*" : activeTool==="word2pdf" ? ".doc,.docx,.odt,.rtf" : ".pdf"}
                  multiple={activeTool==="merge"||activeTool==="img2pdf"}
                  style={{ display:"none" }} onChange={e=>addFiles(e.target.files)}/>
              </div>

              {/* File list */}
              {files.length > 0 && (
                <div style={{ display:"flex", flexDirection:"column", gap:"7px", marginBottom:"16px", animation:"fadeIn .3s" }} onDragEnd={()=>setDragOverIdx(null)}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"2px" }}>
                    <div style={{ fontSize:fs(10), letterSpacing:".12em", color:"var(--faintest)", textTransform:"uppercase" }}>
                      {files.length} file{files.length>1?"s":""} {(activeTool==="merge"||activeTool==="img2pdf")&&files.length>1&&<span style={{color:"var(--faint)"}}>— drag to reorder</span>}
                    </div>
                    <button onClick={()=>setFiles([])} style={{ background:"none", border:"none", color:"var(--faint)", cursor:"pointer", fontSize:fs(12) }}>Clear all</button>
                  </div>
                  {files.map((f,i) => (
                    <FileChip key={`${f.name}-${f.size}-${i}`} file={f} index={i} total={files.length}
                      onRemove={removeFile} onDragStart={handleDragStart} onDragOver={handleDragOver} onDrop={handleDrop} isDragOver={dragOverIdx===i}/>
                  ))}
                </div>
              )}

              {/* Options */}
              <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:"14px", padding:"16px 18px", boxShadow:T.shadow, marginBottom:"16px" }}>
                <div style={{ fontSize:fs(10.5), letterSpacing:".1em", color:T.faint, fontWeight:600, textTransform:"uppercase", marginBottom:"12px" }}>Options</div>
                {activeTool==="split"&&(
                  <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
                    <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                      {[
                        {id:"pages",  label:"Every page → separate file"},
                        {id:"halves", label:"Split in half"},
                        {id:"ranges", label:"Custom ranges"},
                      ].map(m=>(
                        <button key={m.id} onClick={()=>setOptions(o=>({...o,splitMode:m.id}))} style={{ padding:"6px 14px", borderRadius:"8px", border:"1px solid", borderColor:options.splitMode===m.id?"var(--accent)":"rgba(var(--ink-rgb),.10)", background:options.splitMode===m.id?"rgba(var(--accent-rgb),.1)":"transparent", color:options.splitMode===m.id?"var(--accent)":"var(--faint)", cursor:"pointer", fontSize:fs(12), fontFamily:"inherit" }}>{m.label}</button>
                      ))}
                    </div>
                    {options.splitMode==="ranges"&&(
                      <div>
                        <input value={options.pages} onChange={e=>setOptions(o=>({...o,pages:e.target.value}))} placeholder="e.g. 1-3, 4-6, 7 — each group → separate file" style={inputStyle}/>
                        <div style={{fontSize:fs(11),color:"var(--faintest)",marginTop:"6px"}}>Each comma-separated range becomes its own PDF file.</div>
                      </div>
                    )}
                    {options.splitMode==="pages"&&<div style={{fontSize:fs(11),color:"var(--faintest)"}}>Each page will be saved as a separate PDF file.</div>}
                    {options.splitMode==="halves"&&<div style={{fontSize:fs(11),color:"var(--faintest)"}}>Splits the PDF into two equal halves.</div>}
                  </div>
                )}
                {activeTool==="translate"&&(
                  <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
                    <div style={{ fontSize:fs(11), color:"var(--faintest)", fontStyle:"italic", lineHeight:1.5 }}>
                      Long documents are split into chunks and translated sequentially.<br/>
                      Works best with text-based PDFs. Scanned (image-only) PDFs cannot be translated.
                    </div>
                  </div>
                )}
                {activeTool==="img2pdf"&&(
                  <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
                    <div>
                      <div style={{ color:"var(--faint)", fontSize:fs(12), marginBottom:"8px" }}>Page sizing</div>
                      <div style={{ display:"flex", gap:"8px", flexWrap:"wrap" }}>
                        {[
                          {id:"fit", label:"Page matches image"},
                          {id:"a4",  label:"Fit onto A4 page"},
                        ].map(m=>(
                          <button key={m.id} onClick={()=>setOptions(o=>({...o,imgFit:m.id}))} style={{ padding:"6px 14px", borderRadius:"8px", border:"1px solid", borderColor:options.imgFit===m.id?"var(--accent)":"rgba(var(--ink-rgb),.10)", background:options.imgFit===m.id?"rgba(var(--accent-rgb),.1)":"transparent", color:options.imgFit===m.id?"var(--accent)":"var(--faint)", cursor:"pointer", fontSize:fs(12), fontFamily:"inherit" }}>{m.label}</button>
                        ))}
                      </div>
                    </div>
                    {options.imgFit==="a4"&&(
                      <div>
                        <div style={{ color:"var(--faint)", fontSize:fs(12), marginBottom:"8px" }}>Orientation</div>
                        <div style={{ display:"flex", gap:"8px" }}>
                          {[
                            {id:"auto",      label:"Auto (match image)"},
                            {id:"portrait",  label:"Portrait"},
                            {id:"landscape", label:"Landscape"},
                          ].map(m=>(
                            <button key={m.id} onClick={()=>setOptions(o=>({...o,imgOrient:m.id}))} style={{ padding:"6px 14px", borderRadius:"8px", border:"1px solid", borderColor:options.imgOrient===m.id?"var(--accent)":"rgba(var(--ink-rgb),.10)", background:options.imgOrient===m.id?"rgba(var(--accent-rgb),.1)":"transparent", color:options.imgOrient===m.id?"var(--accent)":"var(--faint)", cursor:"pointer", fontSize:fs(12), fontFamily:"inherit" }}>{m.label}</button>
                          ))}
                        </div>
                      </div>
                    )}
                    <div style={{ fontSize:fs(11), color:"var(--faintest)", fontStyle:"italic", lineHeight:1.5 }}>
                      Each image becomes one page, in the order shown above. Drag the chips to reorder.
                    </div>
                  </div>
                )}
                {activeTool==="pdf2img"&&(
                  <div style={{ display:"flex", flexDirection:"column", gap:"14px" }}>
                    <div>
                      <div style={{ color:"var(--faint)", fontSize:fs(12), marginBottom:"8px" }}>Image format</div>
                      <div style={{ display:"flex", gap:"8px" }}>
                        {[
                          {id:"png",  label:"PNG (lossless)"},
                          {id:"jpeg", label:"JPG (smaller)"},
                        ].map(m=>(
                          <button key={m.id} onClick={()=>setOptions(o=>({...o,imgFormat:m.id}))} style={{ padding:"6px 14px", borderRadius:"8px", border:"1px solid", borderColor:options.imgFormat===m.id?"var(--accent)":"rgba(var(--ink-rgb),.10)", background:options.imgFormat===m.id?"rgba(var(--accent-rgb),.1)":"transparent", color:options.imgFormat===m.id?"var(--accent)":"var(--faint)", cursor:"pointer", fontSize:fs(12), fontFamily:"inherit" }}>{m.label}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div style={{ color:"var(--faint)", fontSize:fs(12), marginBottom:"8px" }}>Resolution</div>
                      <div style={{ display:"flex", gap:"8px" }}>
                        {[
                          {id:"1", label:"1× (screen)"},
                          {id:"2", label:"2× (sharp)"},
                          {id:"3", label:"3× (print)"},
                        ].map(m=>(
                          <button key={m.id} onClick={()=>setOptions(o=>({...o,imgQuality:m.id}))} style={{ padding:"6px 14px", borderRadius:"8px", border:"1px solid", borderColor:options.imgQuality===m.id?"var(--accent)":"rgba(var(--ink-rgb),.10)", background:options.imgQuality===m.id?"rgba(var(--accent-rgb),.1)":"transparent", color:options.imgQuality===m.id?"var(--accent)":"var(--faint)", cursor:"pointer", fontSize:fs(12), fontFamily:"inherit" }}>{m.label}</button>
                        ))}
                      </div>
                    </div>
                    <input value={options.pages} onChange={e=>setOptions(o=>({...o,pages:e.target.value}))} placeholder="Pages e.g. 1-3, 5 (blank = all)" style={inputStyle}/>
                    <div style={{ fontSize:fs(11), color:"var(--faintest)", fontStyle:"italic", lineHeight:1.5 }}>
                      Each selected page is exported as its own image file.
                    </div>
                  </div>
                )}
                {(activeTool==="word2pdf"||activeTool==="pdf2word")&&(
                  <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
                    {!nativeApi && (
                      <div>
                        <div style={{ color:T.faint, fontSize:fs(12), marginBottom:"7px" }}>LibreOffice conversion server</div>
                        <div style={{ display:"flex", gap:"8px" }}>
                          <input value={options.convertServer} onChange={e=>setOptions(o=>({...o,convertServer:e.target.value}))}
                            onBlur={() => checkConverter(false)}
                            placeholder="http://localhost:3000" style={{ ...inputStyle, fontFamily:T.mono, fontSize:fs(12), flex:1 }}/>
                          <button onClick={() => checkConverter(true)} style={{ padding:"0 14px", borderRadius:"8px", border:`1px solid ${T.border}`, background:"var(--surface)", color:T.dim, cursor:"pointer", fontSize:fs(12), fontFamily:T.ui, whiteSpace:"nowrap" }}>Test connection</button>
                        </div>
                      </div>
                    )}
                    {/* Status of LibreOffice / the server */}
                    {convStatus && (
                      <div style={{ display:"flex", alignItems:"center", gap:"8px", fontSize:fs(12), padding:"8px 12px", borderRadius:"9px",
                        background: convStatus.checking ? "rgba(var(--ink-rgb),.03)" : convStatus.ok ? "rgba(var(--good-rgb),.07)" : "rgba(var(--bad-rgb),.06)",
                        border: `1px solid ${convStatus.checking ? T.border : convStatus.ok ? "rgba(var(--good-rgb),.25)" : "rgba(var(--bad-rgb),.22)"}`,
                        color: convStatus.checking ? T.faint : convStatus.ok ? T.good : T.bad }}>
                        <Icon name={convStatus.checking ? "spinner" : convStatus.ok ? "check" : "alert"} size={14}/>
                        <span>{convStatus.checking ? "Checking LibreOffice…" : (nativeApi && convStatus.ok ? "LibreOffice ready · " : "") + convStatus.text}</span>
                        {nativeApi && !convStatus.checking && <button onClick={() => checkConverter(true)} style={{ marginLeft:"auto", background:"none", border:"none", color:T.dim, cursor:"pointer", fontSize:fs(11.5), textDecoration:"underline" }}>Check again</button>}
                      </div>
                    )}
                    <div style={{ display:"flex", gap:"9px", alignItems:"flex-start", background:T.accentBg, border:`1px solid rgba(var(--accent-rgb),.2)`, borderRadius:"10px", padding:"11px 13px" }}>
                      <span style={{ color:T.accent, display:"flex", marginTop:"1px" }}><Icon name="alert" size={15}/></span>
                      <div style={{ fontSize:fs(11.5), color:T.dim, lineHeight:1.6 }}>
                        {activeTool==="word2pdf"
                          ? "Converts DOCX/DOC/ODT/RTF to PDF with full layout fidelity."
                          : "Converts a PDF into an editable Word document (best for text-based PDFs; scanned pages stay images)."}
                        {" "}It uses the free <b>LibreOffice</b> suite
                        {nativeApi
                          ? <> installed on this computer — no other setup needed. Not installed? Get it from <a href="https://www.libreoffice.org/download/download-libreoffice/" target="_blank" rel="noreferrer" style={{ color:T.accent }}>libreoffice.org</a>, then press “Check again”.</>
                          : <>, which can't run inside a browser: install LibreOffice, then start the included <span style={{ fontFamily:T.mono, color:T.text }}>node server/convert-server.js</span> and keep the address above. Easier: the Windows / Linux app converts directly, without a server.</>}
                      </div>
                    </div>
                  </div>
                )}
                {["merge","extract"].includes(activeTool)&&<div style={{ color:"var(--faintest)", fontSize:fs(13), fontStyle:"italic" }}>No additional options needed.</div>}
              </div>

              {showOutputName&&(
                <div style={{ marginBottom:"16px" }}>
                  <label style={{ display:"block", fontSize:fs(11), letterSpacing:".1em", color:"var(--faint)", textTransform:"uppercase", marginBottom:"7px" }}>
                    {activeTool==="pdf2img" ? "Output filename prefix" : "Output filename"}
                  </label>
                  <div style={{ display:"flex", alignItems:"center" }}>
                    <input value={outputName} onChange={e=>setOutputName(e.target.value)} placeholder={activeTool==="pdf2img"?"e.g. page":"e.g. project-final"} style={{ ...inputStyle, borderRadius:"8px 0 0 8px", flex:1 }}/>
                    <span style={{ padding:"10px 14px", background:"rgba(var(--ink-rgb),.04)", border:"1px solid rgba(var(--ink-rgb),.12)", borderLeft:"none", borderRadius:"0 8px 8px 0", color:"var(--faint)", fontSize:fs(13) }}>
                      {activeTool==="pdf2img" ? `_N.${options.imgFormat==="jpeg"?"jpg":"png"}` : activeTool==="pdf2word" ? ".docx" : ".pdf"}
                    </span>
                  </div>
                </div>
              )}

              {error&&<div style={{ display:"flex", alignItems:"center", gap:"9px", background:"rgba(var(--bad-rgb),.08)", border:"1px solid rgba(var(--bad-rgb),.2)", borderRadius:"10px", padding:"12px 16px", marginBottom:"14px", color:T.bad, fontSize:fs(13) }}><Icon name="alert" size={16}/>{error}</div>}

              {/* Cancel button — only shown while translation is streaming */}
              {loading && activeTool==="translate" ? (
                <button onClick={()=>{
                  if (abortRef.current) { abortRef.current.abort(); abortRef.current = null; }
                  activeRunRef.current += 1;
                  runningRef.current = false;
                  setLoading(false);
                  setResult(null);
                  setError("");
                }} style={{ width:"100%", padding:"13px", borderRadius:"10px", background:"rgba(var(--bad-rgb),.08)", border:"1px solid rgba(var(--bad-rgb),.35)", cursor:"pointer", color:T.bad, fontFamily:T.ui, fontSize:fs(14), fontWeight:600, transition:"all .2s", display:"flex", alignItems:"center", justifyContent:"center", gap:"9px" }}>
                  <Icon name="close" size={16}/> Cancel translation
                </button>
              ) : (
                <button className="pt-btn primary lg" onClick={runTool} disabled={loading} style={{ width:"100%", opacity:1, cursor: loading ? "progress" : "pointer" }}>
                  {loading ? <><span style={{ display:"flex", animation:"spin 1s linear infinite" }}><Icon name="spinner" size={16}/></span>Processing{progress ? ` · ${progress}` : "…"}</> : <>Run {activeTData.label}</>}
                </button>
              )}

              {result&&(
                <div style={{ marginTop:"16px", background:T.goodBg, border:"1px solid rgba(var(--good-rgb),.2)", borderRadius:"12px", padding:"18px", animation:"fadeIn .4s" }}>
                  {result.translating && (
                    <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
                      <div style={{ display:"flex", alignItems:"center", gap:"12px" }}>
                        <span style={{ display:"flex", animation:"spin 1s linear infinite", color:T.accent }}><Icon name="spinner" size={19}/></span>
                        <div style={{ flex:1 }}>
                          <div style={{ fontWeight:700, fontSize:fs(13), color:"var(--accent)" }}>Translating {result.from} → {result.to}…</div>
                          <div style={{ fontSize:fs(11), color:"var(--faint)", marginTop:"3px" }}>Translation is streaming live below</div>
                        </div>
                      </div>
                      {result.preview && (
                        <div style={{ background:T.surface, border:`1px solid ${T.border}`, borderRadius:"8px", padding:"10px 12px", maxHeight:"160px", overflow:"auto" }}>
                          <div style={{ color:T.text, fontSize:fs(12), lineHeight:1.7, whiteSpace:"pre-wrap", wordBreak:"break-word", fontFamily:T.mono }}>
                            {result.preview}<span style={{ display:"inline-block", width:"2px", height:"13px", background:T.accentSolid, marginLeft:"2px", animation:"pulse 1s infinite", verticalAlign:"text-bottom" }}/>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {!result.translating && <>
                    <div style={{ color:"var(--good)", fontSize:fs(11), fontWeight:700, marginBottom:"12px", letterSpacing:".07em" }}>✓ DONE</div>
                    {result.url&&(
                      <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
                        {result.translated && (
                          <div style={{ fontSize:fs(11), color:"var(--faint)", marginBottom:"4px" }}>
                            {result.from} → {result.to} · {result.charCount?.toLocaleString()} chars extracted
                          </div>
                        )}
                        {/* Image preview for single image exports */}
                        {result.isImage && (
                          <img src={result.url} alt="preview" style={{ maxWidth:"100%", maxHeight:"260px", objectFit:"contain", borderRadius:"8px", border:"1px solid rgba(var(--good-rgb),.2)", background:"rgba(var(--ink-rgb),.035)" }}/>
                        )}
                        {/* Editable filename row */}
                        <div style={{ display:"flex", alignItems:"center", gap:"0" }}>
                          <input
                            value={result.filename}
                            onChange={e => setResult(r => ({ ...r, filename: e.target.value }))}
                            style={{ flex:1, padding:"8px 12px", borderRadius:"8px 0 0 8px", background:"rgba(var(--ink-rgb),.05)", border:"1px solid rgba(var(--good-rgb),.25)", borderRight:"none", color:"var(--text)", fontSize:fs(13), fontFamily:T.mono, outline:"none" }}
                          />
                          <a href={result.url} download={result.filename} style={{ display:"flex", alignItems:"center", gap:"8px", textDecoration:"none", background:T.goodSolid, borderRadius:"0 8px 8px 0", padding:"8px 16px", color:"#FFFFFF", fontWeight:700, fontSize:fs(13), fontFamily:"inherit", whiteSpace:"nowrap" }}>
                            Download
                          </a>
                        </div>
                        <div style={{ fontSize:fs(11), color:T.good }}>
                          {result.isHtml ? "HTML file — open in browser · print as PDF for a .pdf copy"
                            : result.isImage ? "Click to save the image"
                            : result.translated ? "Click to save translated PDF"
                            : "Click to save your file"}
                        </div>
                        {result.translated && (
                          <details style={{ marginTop:"6px" }}>
                            <summary style={{ color:"var(--faint)", fontSize:fs(12), cursor:"pointer", userSelect:"none" }}>Preview translated text…</summary>
                            <pre style={{ color:T.text, fontSize:fs(12), lineHeight:1.6, whiteSpace:"pre-wrap", wordBreak:"break-word", margin:"10px 0 0", maxHeight:"240px", overflow:"auto", fontFamily:T.mono, background:T.surface, border:`1px solid ${T.border}`, padding:"12px", borderRadius:"8px" }}>{result.translated}</pre>
                          </details>
                        )}
                      </div>
                    )}
                    {result.multiple&&(
                      <div style={{ display:"flex", flexDirection:"column", gap:"8px" }}>
                        <div style={{ display:"flex", alignItems:"center", gap:"10px", marginBottom:"2px" }}>
                          <div style={{ fontSize:fs(11), color:"var(--faint)" }}>{result.multiple.length} {result.isImage ? "images" : "files"} ready to download</div>
                          {result.multiple.length > 1 && (
                            <button disabled={zipping} onClick={async () => {
                              setZipping(true);
                              try { saveBlob(await zipFromUrls(result.multiple), `${(outputName.trim().replace(/\.(pdf|zip)$/i, "") || (result.isImage ? "pages" : "files"))}.zip`); }
                              catch (e) { setError("Could not create the ZIP: " + e.message); }
                              setZipping(false);
                            }} style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:"6px", padding:"7px 14px", borderRadius:"8px", border:"none", background:T.goodSolid, color:"#fff", cursor: zipping ? "wait" : "pointer", fontSize:fs(12), fontWeight:600, fontFamily:T.ui }}>
                              <Icon name="download" size={14}/>{zipping ? "Preparing…" : "Download all (.zip)"}
                            </button>
                          )}
                        </div>
                        {result.multiple.map((item,i)=>(
                          <a key={i} href={item.url} download={item.filename} style={{ display:"flex", alignItems:"center", gap:"11px", textDecoration:"none", background:T.goodBg, border:"1px solid rgba(var(--good-rgb),.2)", borderRadius:"10px", padding:"12px 16px" }}>
                            {result.isImage
                              ? <img src={item.url} alt="" style={{ width:"36px", height:"36px", objectFit:"cover", borderRadius:"5px", border:`1px solid ${T.borderUp}` }}/>
                              : <span style={{ color:T.good, display:"flex" }}><Icon name="download" size={17}/></span>}
                            <div style={{ color:T.good, fontSize:fs(13), fontWeight:500, fontFamily:T.mono }}>{item.filename}</div>
                          </a>
                        ))}
                      </div>
                    )}
                    {result.text&&<pre style={{ color:T.text, fontSize:fs(12), lineHeight:1.6, whiteSpace:"pre-wrap", wordBreak:"break-word", margin:0, maxHeight:"260px", overflow:"auto", fontFamily:T.mono }}>{result.text}</pre>}
                  </>}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

const inputStyle = {
  width:"100%", padding:"10px 14px", borderRadius:"8px",
  background:"rgba(var(--ink-rgb),.035)", border:`1px solid ${T.border}`,
  color:T.text, fontSize:fs(13), fontFamily:T.ui, outline:"none",
};

const navBtn = {
  padding:"6px 11px", borderRadius:"7px", border:`1px solid ${T.border}`,
  background:"rgba(var(--ink-rgb),.03)", color:T.dim, cursor:"pointer", fontSize:fs(12), fontFamily:T.ui,
};

const miniInput = {
  padding:"7px 11px", borderRadius:"7px", border:`1px solid ${T.border}`,
  background:"rgba(var(--ink-rgb),.035)", color:T.text, fontSize:fs(12), fontFamily:T.ui, outline:"none",
};

/* ══════════════════════════════════════════
   RESIZE HANDLES COMPONENT
   Shows 8 draggable handles for resizing images/signatures
══════════════════════════════════════════ */
function ResizeHandles({ isSelected, onResizeStart }) {
  const handles = [
    { pos: "tl", cursor: "nwse-resize", top: "-6px", left: "-6px" },
    { pos: "tr", cursor: "nesw-resize", top: "-6px", right: "-6px" },
    { pos: "bl", cursor: "nesw-resize", bottom: "-6px", left: "-6px" },
    { pos: "br", cursor: "nwse-resize", bottom: "-6px", right: "-6px" },
    { pos: "t", cursor: "ns-resize", top: "-6px", left: "50%", transform: "translateX(-50%)" },
    { pos: "b", cursor: "ns-resize", bottom: "-6px", left: "50%", transform: "translateX(-50%)" },
    { pos: "l", cursor: "ew-resize", top: "50%", left: "-6px", transform: "translateY(-50%)" },
    { pos: "r", cursor: "ew-resize", top: "50%", right: "-6px", transform: "translateY(-50%)" },
  ];

  if (!isSelected) return null;

  return (
    <>
      {handles.map(h => (
        <div
          key={h.pos}
          onMouseDown={e => {
            e.stopPropagation();
            onResizeStart(e, h.pos);
          }}
          style={{
            position: "absolute",
            width: "12px",
            height: "12px",
            background:T.accentSolid,
            border: "2px solid #FFFFFF",
            borderRadius: "2px",
            cursor: h.cursor,
            top: h.top,
            bottom: h.bottom,
            left: h.left,
            right: h.right,
            transform: h.transform,
            boxShadow: "0 0 0 1px rgba(0,0,0,.22), 0 1px 2px rgba(0,0,0,.25)",
            zIndex: 1001,
            transition: "background 0.15s",
            boxSizing: "border-box",
            pointerEvents: "auto",
          }}
          onMouseEnter={e => {
            e.target.style.background = "var(--accent-hi)";
          }}
          onMouseLeave={e => {
            e.target.style.background = "var(--accent)";
          }}
        />
      ))}
    </>
  );
}
