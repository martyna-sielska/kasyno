"use strict";
/* Strona tytułowa, sala z kaflami i przełączanie ekranów. */
/* ---------- sala ---------- */
$("rays").innerHTML = Array.from({ length: 18 }, (_, i) => {
  const p = (a) => `${700 + 1400 * Math.cos(a)} ${300 + 1400 * Math.sin(a)}`, a = (i * Math.PI) / 9 + 0.09;
  return `<path d="M700 300L${p(a)}L${p(a + Math.PI / 18)}Z" fill="#721832"/>`;
}).join("");
const artCard = (x, y, turn, r, s, size = 0.72) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size}) translate(-56 -80)"><rect x="-5" y="6" width="112" height="160" rx="10" opacity=".35"/><rect width="112" height="160" rx="10" fill="#fffaf0"/>
  <g fill="${s === "kier" || s === "karo" ? "#c8152f" : "#1a1a20"}"><text x="11" y="33" font-size="30" font-weight="700">${r}</text><use href="#${s}" x="11" y="40" width="20" height="20"/><use href="#${s}" x="29" y="62" width="62" height="62"/></g></g>`;
const artDie = (x, y, turn, n) => `<g transform="translate(${x} ${y}) rotate(${turn})"><rect x="-38" y="-28" width="74" height="74" rx="14" opacity=".35"/><rect x="-36" y="-36" width="74" height="74" rx="14" fill="#cdbf9f"/><rect x="-36" y="-36" width="70" height="70" rx="14" fill="#fffaf0"/>${PIPS[n].map((p) => `<circle cx="${((p - 1) % 3) * 20 - 21}" cy="${Math.ceil(p / 3) * 20 - 41}" r="6.5" fill="#c41d38"/>`).join("")}</g>`;
const chipStack = (x, y, count, c, dark) => `<ellipse cx="${x - 6}" cy="${y + 12}" rx="44" ry="16" fill="#21040e" opacity=".45"/>` + Array.from({ length: count }, (_, i) => {
  const t = y - i * 13;
  return `<path d="M${x - 40} ${t}v11a40 14 0 0 0 80 0v-11Z" fill="${dark}"/><path d="M${x - 24} ${t + 11}v11l12 3v-11ZM${x + 12} ${t + 14}v11l12-3v-11Z" fill="#fff"/><ellipse cx="${x}" cy="${t}" rx="40" ry="14" fill="${c}"/><ellipse cx="${x}" cy="${t}" rx="27" ry="9" fill="none" stroke="#fff" stroke-width="2.5" stroke-dasharray="9 5"/>`;
}).join("");
$("props").innerHTML = artCard(100, 167, -18, "A", "pik", 1) + artCard(194, 150, 8, "K", "kier", 1)
  + chipStack(300, 240, 7, "#d9304b", "#8b0c22") + chipStack(225, 262, 4, "#2f86cf", "#174f80") + chipStack(355, 268, 2, "#efb857", "#8c5518");
const GAMES = [
  ["ruletka", "Ruletka", "#0c5b47", '<svg id="tileWheel" x="10" y="8" width="220" height="220" viewBox="-200 -200 400 400"></svg>'],
  ["automat", "Automat", "#b3203a", '<rect x="18" y="26" width="204" height="100" rx="14" fill="url(#brass)"/>' + [0, 1, 2].map((i) => `<rect x="${28 + i * 63}" y="36" width="58" height="80" rx="6" fill="#fff8e8"/><use href="#siodemka" x="${32 + i * 63}" y="51" width="50" height="50"/>`).join("")],
  ["blackjack", "Blackjack", "#1b4d7c", artCard(88, 80, -13, "A", "pik", 0.8) + artCard(152, 78, 9, "K", "kier", 0.8)],
  ["poker", "Wideo poker", "#313c94", [["10", -34, 46, 98], ["J", -17, 82, 82], ["Q", 0, 120, 77], ["K", 17, 158, 82], ["A", 34, 194, 98]].map(([r, t, x, y]) => artCard(x, y, t, r, "kier", 0.6)).join("")],
  ["plinko", "Plinko", "#5a3590", [0, 1, 2, 3, 4].map((r) => Array.from({ length: r + 2 }, (_, j) => `<circle cx="${120 + (j - (r + 1) / 2) * 34}" cy="${28 + r * 25}" r="6" fill="url(#brass)"/>`).join("")).join("") + '<circle cx="137" cy="62" r="13" fill="#c9c4d8"/><circle cx="135" cy="60" r="10" fill="#fff"/>'],
  ["miny", "Miny", "#8f541f", [0, 1, 2, 3, 4, 5].map((i) => { const x = 36 + (i % 3) * 58, y = 20 + (i > 2 ? 58 : 0); return `<rect x="${x}" y="${y + 4}" width="52" height="52" rx="9" opacity=".35"/><rect x="${x}" y="${y}" width="52" height="52" rx="9" fill="${i === 4 ? "#e2203c" : i === 2 || i === 3 ? "#d79a55" : "#5f3410"}"/>` + (i === 4 ? `<use href="#mina" x="${x + 7}" y="${y + 7}" width="38" height="38"/>` : i === 2 || i === 3 ? "" : `<use href="#klejnot" x="${x + 7}" y="${y + 7}" width="38" height="38"/>`); }).join("")],
  ["kosci", "Kości", "#0f6c74", artDie(80, 84, -14, 5) + artDie(164, 70, 12, 6)],
  ["kolo", "Koło fortuny", "#94286b", '<svg id="tileFortune" x="15" y="2" width="210" height="216" viewBox="-200 -212 400 412"></svg>'],
  ["rakieta", "Rakieta", "#2a2f6e", '<circle cx="200" cy="34" r="20" fill="#ffe9b5"/>' + [[40, 30], [78, 62], [30, 92], [214, 96], [112, 22], [176, 76]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2 + (i % 2)}" fill="#fff"/>`).join("") + '<path d="M10 146Q84 140 118 92" fill="none" stroke="#ffb13d" stroke-width="9" stroke-linecap="round"/><g transform="translate(140 62) rotate(38)"><use href="#rakieta" x="-46" y="-46" width="92" height="92"/></g>'],
  ["wyzej", "Wyżej czy niżej", "#b9501a", artCard(120, 78, 0, "7", "kier", 0.82) + '<path d="M38 96V58H22l28-34 28 34H62v38ZM178 54v38h-16l28 34 28-34h-16V54Z" fill="#ffdc92"/>'],
  ["keno", "Keno", "#4d6f1c", [[58, 52, 7, "#e2203c"], [118, 40, 23, "#1f6fb5"], [180, 54, 34, "#efb857"], [86, 106, 12, "#70408f"], [150, 106, 40, "#12976f"]].map(([x, y, n, c]) => `<circle cx="${x - 2}" cy="${y + 5}" r="29" opacity=".35"/><circle cx="${x}" cy="${y}" r="29" fill="${c}"/><circle cx="${x}" cy="${y}" r="17" fill="#fffaf0"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#1a1a20">${n}</text><ellipse cx="${x - 12}" cy="${y - 18}" rx="7" ry="4" fill="#fff" opacity=".7" transform="rotate(-35 ${x - 12} ${y - 18})"/>`).join("")],
  ["zdrapka", "Zdrapka", "#8a6a0c", '<g transform="rotate(-5 120 75)"><rect x="32" y="26" width="180" height="108" rx="10" opacity=".35"/><rect x="34" y="20" width="180" height="108" rx="10" fill="#fff3d1"/><rect x="46" y="32" width="156" height="84" rx="6" fill="#b9b4c8"/><path d="M50 58C76 34 92 62 112 44S160 34 196 48L192 98C168 112 152 88 128 102S78 112 54 96Z" fill="#fffaf0"/><use href="#siodemka" x="60" y="52" width="38" height="42"/><use href="#siodemka" x="105" y="52" width="38" height="42"/><use href="#siodemka" x="150" y="52" width="38" height="42"/></g>'],
];
const showTiles = () => ($("tiles").innerHTML = GAMES.map(([id, name, bg, art]) =>
  `<a href="#/${id}" style="background:${bg}"><svg viewBox="0 0 240 150" aria-hidden="true">${art}</svg><span>${T(name)}</span></a>`).join(""));

// Adresy: #/ to strona tytułowa, #/gry to wybór gry, #/ruletka itd. to gry.
function route() {
  const id = location.hash.slice(2), game = GAMES.find((g) => g[0] === id), hall = id === "gry";
  const screen = game || hall ? id : "";
  for (const s of document.querySelectorAll(".screen")) s.hidden = s.dataset.screen !== screen;
  $("back").hidden = !screen;
  $("back").href = game ? "#/gry" : "#/";
  const label = T(game ? "‹ Gry" : "‹ Strona główna");
  $("back").innerHTML = `‹<span>&nbsp;${label.slice(2)}</span>`;
  $("back").setAttribute("aria-label", label.slice(2));
  $("title").textContent = T(game ? game[1] : hall ? "Wybierz grę" : "Kasyno");
  document.title = game ? `${T(game[1])} – ${T("Kasyno")}` : T("Kasyno");
  document.body.style.background = game ? game[2] : hall ? "#260411" : "";
  document.body.classList.toggle("ingame", !!game);
}
addEventListener("hashchange", () => {
  route();
  scrollTo(0, 0);
  $("title").focus({ preventScroll: true });
});

/* ---------- start ---------- */
for (const id of ["heroWheel", "wheel"]) drawWheel($(id));
drawFortune($("fortune"));
$("dealer").innerHTML = $("player").innerHTML = '<div class="card ghost"></div>'.repeat(2);
vCards = ["10", "J", "Q", "K", "A"].map((r) => ({ r, s: "kier" }));
showPoker([]);
showReels();
showMines();
showDice([5, 6]);
showDiceBets();
markChips();
showBets();
pay(0);
onLang(() => {
  showTiles();
  drawWheel($("tileWheel"));
  drawFortune($("tileFortune"));
  route();
});
setLang(lang);
checkBroke(); // po odświeżeniu z pustą kasą od razu na zmywak
