"use strict";
/* Rakieta, wyżej czy niżej, keno i zdrapka. */

/* ---------- rakieta ---------- */
// Szansa, że rakieta doleci do mnożnika m, to 0,95 / m, więc średni zwrot wynosi 95%.
const crashPoint = () => Math.min(100, Math.max(1, Math.floor(95 / ((rnd(1e6) + 1) / 1e6)) / 100));
let gBet = 0, gEnd = 0, gStart = 0, flying = false;
const flightAt = (now) => Math.floor(100 * Math.exp(Math.max(0, now - gStart) * 0.00016)) / 100;
{
  const stars = [[40, 50], [95, 120], [150, 40], [215, 90], [280, 30], [345, 70], [400, 130], [60, 200], [130, 235], [330, 190], [395, 250], [250, 160]];
  $("sky").innerHTML = `<defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b1030"/><stop offset="1" stop-color="#4b3a8c"/></linearGradient><clipPath id="skyClip"><rect width="440" height="380" rx="24"/></clipPath></defs>
    <g clip-path="url(#skyClip)"><rect width="440" height="380" fill="url(#night)"/>${stars.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.5 + (i % 3)}" fill="#fff" opacity=".8"/>`).join("")}
    <circle cx="352" cy="78" r="36" fill="#ffe9b5"/><circle cx="340" cy="68" r="8" fill="#e8c983"/><circle cx="364" cy="90" r="6" fill="#e8c983"/>
    <path d="M0 350C90 318 170 336 240 346s140-18 200-6v40H0Z" fill="#241a55"/>
    <path id="trail" fill="none" stroke="#ffb13d" stroke-width="7" stroke-linecap="round"/>
    <g id="ship"><use href="#rakieta" x="-34" y="-34" width="68" height="68"/></g>
    <path id="boom" d="M0-52 12-20 44-34 28-4 56 14 24 18 22 50 0 28-24 50-22 18-56 12-28-6-44-36-12-20Z" fill="#ffd23f" stroke="#e2203c" stroke-width="8" stroke-linejoin="round" visibility="hidden"/></g>`;
}
function drawFlight(ms, crashed) {
  const p = 1 - Math.exp(-ms / 5000), x = 56 + 290 * p, y = 318 - 200 * p ** 1.5;
  const tilt = 12 + 40 * Math.min(1, p * 3);
  $("trail").setAttribute("d", ms ? `M56 330Q${56 + 190 * p} 330 ${x} ${y}` : "");
  $("ship").setAttribute("transform", `translate(${x} ${y}) rotate(${tilt})`);
  $("ship").setAttribute("visibility", crashed ? "hidden" : "visible");
  $("boom").setAttribute("transform", `translate(${x} ${y})`);
  $("boom").setAttribute("visibility", crashed ? "visible" : "hidden");
}
const showFactor = (m) => ($("gFactor").textContent = "×" + T(m));
function labelRocket() {
  $("gGo").textContent = flying ? T("Wypłać {0}", Math.floor(gBet * flightAt(performance.now()))) : T("Start");
}
function land(m, won) {
  flying = false;
  drawFlight(performance.now() - gStart, !won);
  showFactor(m);
  labelRocket();
  pay(won);
  $("gPast").insertAdjacentHTML("afterbegin", `<li class="${gEnd >= 2 ? "good" : ""}">×${T(gEnd)}</li>`);
  if ($("gPast").children.length > 5) $("gPast").lastChild.remove();
  say("gMsg", won ? ["×{0}. Wypłata: {1}", m, won] : ["Wybuch przy ×{0}. Przegrywasz {1}.", m, gBet], won > 0);
  if (won > gBet) celebrate("gMsg");
}
function flight() {
  if (!flying) return;
  const now = performance.now(), m = flightAt(now);
  if (m >= gEnd) return gEnd >= 100 ? land(100, gBet * 100) : land(gEnd, 0);
  drawFlight(now - gStart, false);
  showFactor(m);
  labelRocket();
  setTimeout(flight, 30);
}
$("gGo").onclick = () => {
  if (flying) {
    const m = flightAt(performance.now());
    if (m >= gEnd) return flight();
    return land(m, Math.floor(gBet * m));
  }
  gBet = take("gMsg");
  if (!gBet) return;
  gEnd = crashPoint();
  gStart = performance.now();
  flying = true;
  say("gMsg", "Leci! Kiedy wypłacasz?");
  flight();
};
onLang(labelRocket);

/* ---------- wyżej czy niżej ---------- */
// As = 0, król = 12. Karty o tej samej wysokości nic nie zmieniają.
const hChance = (i, up) => (up ? 12 - i : i) / 12;
const hFactor = (i, up) => { const p = hChance(i, up); return p ? Math.max(1, Math.round(97 / p) / 100) : 0; };
const anyCard = () => ({ r: RANKS[rnd(13)], s: SUITS[rnd(4)] });
const rankOf = (c) => RANKS.indexOf(c.r);
let hCard = { r: "7", s: "kier" }, hPast = [], hBet = 0, hPot = 1, hHits = 0, hOpen = false;
function showGuess(fresh) {
  $("hCard").innerHTML = cardHTML(hCard, fresh ? "new" : "");
  $("hPast").innerHTML = hPast.map((c) => cardHTML(c, "")).join("");
  for (const [id, up, name] of [["hUp", true, "Wyżej"], ["hDown", false, "Niżej"]]) {
    const f = hFactor(rankOf(hCard), up);
    $(id).innerHTML = `${T(name)}<b>${f ? "×" + T(f) : "–"}</b>`;
    $(id).disabled = !hOpen || !f;
  }
  $("hGo").textContent = hOpen ? T("Wypłać {0}", Math.floor(hBet * hPot)) : T("Zagraj");
  $("hGo").disabled = hOpen && !hHits;
}
function guess(up) {
  if (!hOpen) return;
  const from = rankOf(hCard), f = hFactor(from, up);
  if (!f) return;
  hPast = [hCard, ...hPast].slice(0, 5);
  hCard = anyCard();
  const to = rankOf(hCard);
  if (to === from) say("hMsg", "Ta sama wysokość. Nic się nie zmienia.");
  else if (to > from === up) {
    hPot *= f;
    hHits++;
    say("hMsg", "Dobrze! Grasz dalej czy wypłacasz?", true);
  } else {
    hOpen = false;
    say("hMsg", ["Pudło. Przegrywasz {0}.", hBet]);
  }
  showGuess(true);
}
$("hUp").onclick = () => guess(true);
$("hDown").onclick = () => guess(false);
$("hGo").onclick = () => {
  if (hOpen) {
    if (!hHits) return;
    const won = Math.floor(hBet * hPot);
    hOpen = false;
    pay(won);
    say("hMsg", ["Wypłata: {0}", won], true);
    if (won > hBet) celebrate("hMsg");
    return showGuess(false);
  }
  hBet = take("hMsg");
  if (!hBet) return;
  hPot = 1;
  hHits = 0;
  hPast = [];
  hCard = anyCard();
  hOpen = true;
  say("hMsg", ["Stawka: {0}. Co dalej?", hBet]);
  showGuess(true);
};
onLang(() => showGuess(false));

/* ---------- keno ---------- */
// KENO[liczba zaznaczonych][liczba trafień] = mnożnik. Zwrot ok. 94–96%.
const KENO = { 1: { 1: 3.8 }, 2: { 2: 10, 1: 1 }, 3: { 3: 33, 2: 4 }, 4: { 4: 90, 3: 8, 2: 2 }, 5: { 5: 400, 4: 20, 3: 4, 2: 1 }, 6: { 6: 1500, 5: 90, 4: 10, 3: 3.5 } };
let qPicks = new Set([7, 12, 23, 34]), qDrawn = new Set(), drawing = false;
$("qGrid").innerHTML = Array.from({ length: 40 }, (_, i) => `<button data-n="${i + 1}">${i + 1}</button>`).join("");
function showKeno() {
  for (const b of $("qGrid").children) {
    const n = +b.dataset.n;
    b.setAttribute("aria-pressed", qPicks.has(n));
    b.classList.toggle("drawn", qDrawn.has(n));
    b.disabled = drawing;
  }
  const table = KENO[qPicks.size] || {}, hits = [...qPicks].filter((n) => qDrawn.has(n)).length;
  $("qPays").innerHTML = Object.keys(table).sort((a, b) => b - a).map((k) => `<li class="${qDrawn.size === 10 && +k === hits ? "on" : ""}">${T("Trafione {0}", +k)}<b>×${T(table[k])}</b></li>`).join("");
  $("qGo").disabled = drawing || !qPicks.size;
  $("qQuick").disabled = $("qClear").disabled = drawing;
}
function pickKeno(next) {
  if (drawing) return;
  qPicks = next;
  qDrawn = new Set();
  say("qMsg", "Zaznacz swoje liczby.");
  showKeno();
}
function drawNumbers(count) {
  const out = new Set();
  while (out.size < count) out.add(rnd(40) + 1);
  return out;
}
$("qGrid").onclick = (e) => {
  const n = +e.target.closest("button")?.dataset.n;
  if (!n || drawing) return;
  const next = new Set(qPicks);
  if (!next.delete(n)) {
    if (next.size === 6) return say("qMsg", "Możesz zaznaczyć najwyżej 6 liczb.");
    next.add(n);
  }
  pickKeno(next);
};
$("qQuick").onclick = () => pickKeno(drawNumbers(6));
$("qClear").onclick = () => pickKeno(new Set());
$("qGo").onclick = async () => {
  if (drawing || !qPicks.size) return;
  const bet = take("qMsg");
  if (!bet) return;
  drawing = true;
  qDrawn = new Set();
  say("qMsg", "Losowanie…");
  showKeno();
  for (const n of drawNumbers(10)) {
    await wait(220);
    qDrawn.add(n);
    showKeno();
  }
  await wait(300);
  drawing = false;
  const hits = [...qPicks].filter((n) => qDrawn.has(n)).length;
  const won = Math.round(bet * (KENO[qPicks.size][hits] || 0));
  pay(won);
  showKeno();
  say("qMsg", won ? ["Trafione: {0}. Wypłata: {1}", hits, won] : ["Trafione: {0}. Tym razem nic.", hits], won > 0);
  if (won > bet) celebrate("qMsg");
};
onLang(showKeno);

/* ---------- zdrapka ---------- */
// w = szansa na 1000 zdrapek, x = wypłata. Razem 95%.
const PRIZES = [
  { id: "siodemka", w: 4, x: 50 }, { id: "globus", w: 12, x: 15 }, { id: "dzwon", w: 40, x: 5 },
  { id: "cytryna", w: 100, x: 2 }, { id: "wisnia", w: 170, x: 1 },
];
function mix(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
function newCard() {
  let roll = rnd(1000);
  const prize = PRIZES.find((p) => (roll -= p.w) < 0) || null;
  // Pozostałe symbole najwyżej po dwa, żeby nie powstała druga trójka.
  const rest = mix(PRIZES.filter((p) => p !== prize).flatMap((p) => [p.id, p.id]));
  return { prize, cells: prize ? mix([...Array(3).fill(prize.id), ...rest.slice(0, 6)]) : rest.slice(0, 9) };
}
$("zPays").innerHTML = PRIZES.map((p) => `<li>${icon(p.id).repeat(3)}<b>×${p.x}</b></li>`).join("");
const foil = $("foil"), pen = foil.getContext("2d");
let zBet = 0, zCard = null, zSeen = new Set(), zLast = null;
function coverCard() {
  foil.width = foil.height = 600;
  const g = pen.createLinearGradient(0, 0, 600, 600);
  g.addColorStop(0, "#e9e6ef");
  g.addColorStop(0.5, "#a9a4b8");
  g.addColorStop(1, "#d8d4e2");
  pen.fillStyle = g;
  pen.fillRect(0, 0, 600, 600);
  pen.fillStyle = "#8a849c";
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    const cx = 37 + x * 75, cy = 37 + y * 75, r = (x + y) % 2 ? 7 : 15;
    pen.beginPath();
    pen.moveTo(cx, cy - r); pen.lineTo(cx + r * 0.7, cy); pen.lineTo(cx, cy + r); pen.lineTo(cx - r * 0.7, cy);
    pen.fill();
  }
  foil.classList.remove("gone");
  zSeen = new Set();
  zLast = null;
}
const labelScratch = () => ($("zGo").textContent = T(zCard ? "Odkryj wszystko" : "Kup zdrapkę"));
function reveal() {
  if (!zCard) return;
  const { prize } = zCard, won = prize ? prize.x * zBet : 0;
  zCard = null;
  foil.classList.add("gone");
  if (prize) for (const c of $("zCells").children) c.classList.toggle("on", c.dataset.s === prize.id);
  pay(won);
  labelScratch();
  say("zMsg", won ? ["Wypłata: {0}", won] : "Nic z tego. Jeszcze raz?", won > 0);
  if (won > zBet) celebrate("zMsg");
}
function scratch(e) {
  if (!zCard) return;
  const box = foil.getBoundingClientRect(), k = 600 / box.width;
  const x = (e.clientX - box.left) * k, y = (e.clientY - box.top) * k, from = zLast || [x, y];
  pen.globalCompositeOperation = "destination-out";
  pen.lineWidth = 84;
  pen.lineCap = "round";
  pen.beginPath();
  pen.moveTo(...from);
  pen.lineTo(x + 0.1, y);
  pen.stroke();
  pen.globalCompositeOperation = "source-over";
  const steps = Math.ceil(Math.hypot(x - from[0], y - from[1]) / 25) || 1;
  for (let i = 0; i <= steps; i++) {
    const cx = Math.floor((from[0] + ((x - from[0]) * i) / steps) / 50), cy = Math.floor((from[1] + ((y - from[1]) * i) / steps) / 50);
    for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]])
      if (cx + a >= 0 && cx + a < 12 && cy + b >= 0 && cy + b < 12) zSeen.add((cy + b) * 12 + cx + a);
  }
  zLast = [x, y];
  if (zSeen.size > 108) reveal();
}
foil.onpointerdown = (e) => { foil.setPointerCapture(e.pointerId); zLast = null; scratch(e); };
foil.onpointermove = (e) => { if (e.buttons) scratch(e); };
$("zGo").onclick = () => {
  if (zCard) return reveal();
  zBet = take("zMsg");
  if (!zBet) return;
  zCard = newCard();
  $("zCells").innerHTML = zCard.cells.map((s) => `<div data-s="${s}">${icon(s)}</div>`).join("");
  coverCard();
  labelScratch();
  say("zMsg", "Zdrapuj!");
};
onLang(labelScratch);

drawFlight(0, false);
showFactor(1);
coverCard();
