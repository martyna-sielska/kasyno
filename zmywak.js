"use strict";
/* Niespodzianka: po przegraniu wszystkiego szop pracz zabiera gracza na zmywak. */
const PLATES = 5, WAGE = 1000;
const STAINS = ["#b3371f", "#7a4a1c", "#d08a1e", "#5f7a22"];
let washed = 0, stains = [], invited = false, swapping = false;

const busy = () => spinning || pulling || phase !== "idle" || vOpen || falling || mOpen || rolling || turning || flying || hOpen || drawing || zCard;
// Wywoływane po każdym komunikacie gry. Najtańszy żeton kosztuje 10.
function checkBroke() {
  if (money >= 10) return (invited = false);
  if (invited || busy() || $("sink").open) return;
  invited = true;
  openSink();
}

$("kitchen").innerHTML = `<defs><linearGradient id="foam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9f3ff"/><stop offset="1" stop-color="#7cc4e6"/></linearGradient><clipPath id="room"><rect width="440" height="330" rx="20"/></clipPath></defs>
  <g clip-path="url(#room)"><rect width="440" height="330" fill="#2f8f8b"/>
  <path d="${[55, 110, 165, 220, 275, 330, 385].map((x) => `M${x} 0V330`).join("")}${[55, 110, 165, 220].map((y) => `M0 ${y}H440`).join("")}" stroke="#267773" stroke-width="3"/>
  <path d="M46 22h70M324 22h70" stroke="#c9ccd6" stroke-width="6" stroke-linecap="round"/>
  <path d="M64 22v34M98 22v26M344 22v28M378 22v38" stroke="#e6e8ef" stroke-width="7" stroke-linecap="round"/><circle cx="64" cy="68" r="14" fill="#e6e8ef"/><path d="M88 46h20v26H88ZM333 48h22v20h-22Z" fill="#e6e8ef"/><circle cx="378" cy="70" r="13" fill="#e6e8ef"/>
  <g id="raccoon"><path d="M148 150Q220 92 292 150L310 260H130Z" fill="#fffaf0"/><path d="M196 138 220 152 244 138 244 166 220 152 196 166Z" fill="#c41d38"/>
    <path d="M160 62 152 12Q186 14 200 38ZM280 62 288 12Q254 14 240 38Z" fill="#6d6a78"/><path d="M166 48 162 23Q180 26 188 38ZM274 48 278 23Q260 26 252 38Z" fill="#e9a9b0"/>
    <path d="M220 26c48 0 70 32 70 62-18 34-46 52-70 52s-52-18-70-52c0-30 22-62 70-62Z" fill="#8f8c9c"/>
    <path d="M220 60c20-16 52-14 66 18-8 22-34 30-50 18l-16-14-16 14c-16 12-42 4-50-18 14-32 46-34 66-18Z" fill="#fffaf0"/>
    <path d="M208 78c-12-14-40-10-52 8 8 18 34 22 46 8ZM232 78c12-14 40-10 52 8-8 18-34 22-46 8Z" fill="#2c2a36"/>
    <path d="M220 84c16 0 28 16 26 30-8 14-18 20-26 20s-18-6-26-20c-2-14 10-30 26-30Z" fill="#fffaf0"/>
    <g id="eyes"><circle cx="184" cy="84" r="7" fill="#fff"/><circle cx="256" cy="84" r="7" fill="#fff"/><circle cx="185" cy="86" r="4" fill="#111"/><circle cx="255" cy="86" r="4" fill="#111"/></g>
    <path d="M209 102q11-8 22 0-3 11-11 12-8-1-11-12Z" fill="#2c2a36"/><path d="M220 114v7m-11 1q6 7 11 0 5 7 11 0" fill="none" stroke="#2c2a36" stroke-width="3" stroke-linecap="round"/></g>
  <path d="M0 262Q28 242 60 256Q96 238 130 256Q176 240 220 256Q264 240 310 256Q346 238 382 256Q412 242 440 260V330H0Z" fill="url(#foam)"/>
  <g id="plate"><circle cx="220" cy="226" r="92" fill="#1b5b58" opacity=".35" transform="translate(-4 7)"/><circle cx="220" cy="226" r="92" fill="#fffdf8"/><circle cx="220" cy="226" r="89" fill="none" stroke="#2f7fc0" stroke-width="4"/><circle cx="220" cy="226" r="60" fill="#f1ede3"/><g id="stains"></g></g>
  <path d="M120 206c16-8 30 0 30 14s-12 24-28 20-20-26-2-34ZM320 206c-16-8-30 0-30 14s12 24 28 20 20-26 2-34Z" fill="#6d6a78"/><path d="M146 214h-12M147 222h-13M145 230h-12M294 214h12M293 222h13M295 230h12" stroke="#2c2a36" stroke-width="3" stroke-linecap="round"/>
  ${[[26, 278, 20], [62, 292, 28], [108, 304, 22], [338, 302, 26], [384, 286, 24], [420, 298, 20]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".85"/>`).join("")}
  <g id="bubbles"></g></g>`;

function dirtyPlate() {
  const blob = (r) => {
    const p = Array.from({ length: 9 }, (_, i) => {
      const a = (i * 2 * Math.PI) / 9, d = r * (0.72 + rnd(40) / 100);
      return `${(d * Math.cos(a)).toFixed(1)} ${(d * Math.sin(a)).toFixed(1)}`;
    });
    return `M${p.join("L")}Z`;
  };
  const turn = rnd(90);
  stains = STAINS.map((_, i) => 6);
  $("stains").innerHTML = STAINS.map((color, i) => {
    const a = ((turn + i * 90) * Math.PI) / 180, d = 34 + rnd(14);
    return `<path data-i="${i}" d="${blob(21 + rnd(6))}" transform="translate(${220 + d * Math.cos(a)} ${226 + d * Math.sin(a)})" fill="${color}" stroke="${color}" stroke-width="9" stroke-linejoin="round"/>`;
  }).join("");
}
function showWork() {
  $("rack").innerHTML = Array.from({ length: PLATES }, (_, i) => `<i class="${i < washed ? "clean" : ""}"></i>`).join("");
  $("rack").setAttribute("aria-label", T("Umyte talerze: {0} z {1}", washed, PLATES));
}
function openSink() {
  washed = 0;
  swapping = false;
  $("sinkTitle").textContent = T("Kasa pusta!");
  $("sinkText").textContent = T("Szop z kuchni ma dla ciebie robotę. Wyszoruj 5 talerzy, a dostaniesz 1000 żetonów.");
  $("scrub").hidden = false;
  $("paid").hidden = true;
  $("sink").classList.remove("done");
  dirtyPlate();
  showWork();
  $("sink").showModal();
}
function bubble(x, y) {
  if (calm) return;
  const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
  for (const [k, v] of [["cx", x + rnd(24) - 12], ["cy", y + rnd(16) - 8], ["r", 4 + rnd(8)]]) c.setAttribute(k, v);
  c.onanimationend = () => c.remove();
  $("bubbles").append(c);
}
async function rub(i, power, x, y) {
  if (swapping || washed >= PLATES || !(stains[i] > 0)) return;
  stains[i] -= power;
  $("stains").children[i].style.opacity = Math.max(0, stains[i] / 6);
  bubble(x, y);
  if (stains[i] <= 0) $("stains").children[i].style.pointerEvents = "none";
  if (stains.some((s) => s > 0)) return;
  swapping = true;
  washed++;
  showWork();
  $("plate").classList.add("away");
  await wait(420);
  if (washed >= PLATES) return payday();
  dirtyPlate();
  $("plate").classList.remove("away");
  swapping = false;
}
function payday() {
  let shifts = 1;
  try {
    shifts = (+localStorage.getItem("kasyno-zmywak") || 0) + 1;
    localStorage.setItem("kasyno-zmywak", shifts);
  } catch {}
  $("plate").classList.remove("away");
  $("sink").classList.add("done");
  $("sinkTitle").textContent = T(shifts >= 3 ? "Pracownik miesiąca!" : "Lśnią jak nowe!");
  $("sinkText").textContent = shifts > 1 ? T("Wypłata: {0} żetonów. To już zmiana numer {1} na zmywaku.", WAGE, shifts) : T("Wypłata: {0} żetonów. Szop jest pod wrażeniem.", WAGE);
  $("scrub").hidden = true;
  $("paid").hidden = false;
  $("paid").focus();
  pay(WAGE);
}
const kitchen = $("kitchen");
function sponge(e, power) {
  const i = document.elementFromPoint(e.clientX, e.clientY)?.dataset?.i;
  if (i === undefined) return;
  const box = kitchen.getBoundingClientRect(), k = 440 / box.width;
  rub(+i, power, (e.clientX - box.left) * k, (e.clientY - box.top) * k);
}
kitchen.onpointerdown = (e) => { kitchen.setPointerCapture(e.pointerId); sponge(e, 2); };
kitchen.onpointermove = (e) => { if (e.buttons) sponge(e, 1); };
$("scrub").onclick = () => {
  const i = stains.findIndex((s) => s > 0);
  if (i >= 0) rub(i, 3, 220, 226);
};
// Ze zmywaka nie ma ucieczki: Esc nie działa, a zamknięte okno otwiera się znowu.
$("paid").onclick = () => $("sink").close();
$("sink").oncancel = (e) => e.preventDefault();
new MutationObserver(() => { if (!$("sink").open && money < 10) openSink(); }).observe($("sink"), { attributeFilter: ["open"] });
