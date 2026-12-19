"use strict";
/* Nowe gry, sala z kaflami i przełączanie ekranów. Korzysta z funkcji z kasyno.js. */

// Pobiera stawkę równą wybranemu żetonowi; zwraca 0, gdy brakuje żetonów.
function take(msgId) {
  if (chip > money) {
    say(msgId, "Nie masz tylu żetonów.");
    return 0;
  }
  pay(-chip);
  return chip;
}
const times = (x) => "×" + String(x).replace(".", ",");

/* ---------- wideo poker ---------- */
const HANDS = [
  ["Poker królewski", 800], ["Poker", 50], ["Kareta", 25], ["Ful", 9], ["Kolor", 6],
  ["Strit", 4], ["Trójka", 3], ["Dwie pary", 2], ["Para J, Q, K lub A", 1],
];
// Zwraca indeks układu z HANDS albo -1.
function rankHand(hand) {
  const idx = hand.map((c) => RANKS.indexOf(c.r)).sort((a, b) => a - b);
  const count = Array(13).fill(0);
  idx.forEach((i) => count[i]++);
  const groups = count.filter(Boolean).sort((a, b) => b - a);
  const flush = hand.every((c) => c.s === hand[0].s);
  const high = groups.length === 5 && idx[0] === 0 && idx[1] === 9;
  const straight = high || (groups.length === 5 && idx[4] - idx[0] === 4);
  if (flush && high) return 0;
  if (flush && straight) return 1;
  if (groups[0] === 4) return 2;
  if (groups[0] === 3 && groups[1] === 2) return 3;
  if (flush) return 4;
  if (straight) return 5;
  if (groups[0] === 3) return 6;
  if (groups[0] === 2 && groups[1] === 2) return 7;
  return [0, 10, 11, 12].some((i) => count[i] === 2) ? 8 : -1;
}
let vDeck = [], vCards = [], vHold = new Set(), vBet = 0, vOpen = false;
$("vPays").innerHTML = HANDS.map(([name, x]) => `<li>${name}<b>×${x}</b></li>`).join("");
function showPoker(fresh) {
  $("vHand").innerHTML = vCards.map((c, i) =>
    `<button class="slot" data-i="${i}" aria-pressed="${vHold.has(i)}" ${vOpen ? "" : "disabled"}>${cardHTML(c, fresh.includes(i) ? "new" : "")}<span class="held">${vHold.has(i) ? "Zostaje" : ""}</span></button>`).join("");
}
function markHand(rank) {
  [...$("vPays").children].forEach((li, i) => li.classList.toggle("on", i === rank));
}
$("vHand").onclick = (e) => {
  const b = e.target.closest(".slot");
  if (!b || !vOpen) return;
  const i = +b.dataset.i;
  if (!vHold.delete(i)) vHold.add(i);
  showPoker([]);
  $("vHand").children[i].focus();
};
$("vGo").onclick = () => {
  if (!vOpen) {
    vBet = take("vMsg");
    if (!vBet) return;
    vDeck = shuffled();
    vCards = vDeck.splice(0, 5);
    vHold.clear();
    vOpen = true;
    showPoker([0, 1, 2, 3, 4]);
    markHand(rankHand(vCards));
    $("vGo").textContent = "Wymień karty";
    say("vMsg", `Stawka: ${vBet}. Które karty zostają?`);
    return;
  }
  const fresh = [0, 1, 2, 3, 4].filter((i) => !vHold.has(i));
  for (const i of fresh) vCards[i] = vDeck.pop();
  vOpen = false;
  vHold.clear();
  showPoker(fresh);
  const rank = rankHand(vCards), won = rank < 0 ? 0 : HANDS[rank][1] * vBet;
  markHand(rank);
  pay(won);
  $("vGo").textContent = "Rozdaj";
  say("vMsg", won ? `${HANDS[rank][0]}. Wypłata: ${won}` : "Brak układu. Jeszcze raz?", won > 0);
  if (won > vBet) celebrate("vMsg");
};

/* ---------- Plinko ---------- */
// Wypłaty od środka do brzegu są symetryczne. Średni zwrot ok. 95%.
const BINS = [25, 6, 2.5, 1.2, 0.5, 0.3, 0.5, 1.2, 2.5, 6, 25];
const GAP = 38, DROP = 31;
const binColor = (x) => (x >= 6 ? "#e2203c" : x >= 2 ? "#f0782c" : x > 1 ? "#efb857" : "#8d6cc0");
{
  let pegs = "";
  for (let r = 0; r < 10; r++)
    for (let j = 0; j <= r; j++)
      pegs += `<circle cx="${220 + (j - r / 2) * GAP}" cy="${44 + r * DROP}" r="5.5" fill="url(#brass)"/>`;
  const bins = BINS.map((x, i) => `<g class="bin"><rect x="${220 + (i - 5.5) * GAP + 2}" y="362" width="${GAP - 4}" height="40" rx="7" fill="${binColor(x)}"/>
    <text x="${220 + (i - 5) * GAP}" y="387" text-anchor="middle" font-size="14" font-weight="700" fill="${x > 1 && x < 2 ? "#3a0a16" : "#fff"}">${String(x).replace(".", ",")}</text></g>`).join("");
  $("board").innerHTML = `<path d="M194 4h52l190 344v56H4v-56Z" fill="#2a1650" stroke="url(#brass)" stroke-width="5" stroke-linejoin="round"/>${pegs}${bins}<g id="balls"></g>`;
}
let falling = 0;
$("pDrop").onclick = async () => {
  if (falling >= 8) return;
  const bet = take("pMsg");
  if (!bet) return;
  falling++;
  const frames = [{ transform: "translate(220px, 4px)", easing: "ease-in" }];
  let bin = 0;
  for (let r = 0; r < 10; r++) {
    const x = 220 + (bin - r / 2) * GAP, y = 44 + r * DROP - 13, right = rnd(2);
    frames.push({ transform: `translate(${x}px, ${y}px)`, easing: "ease-out" });
    frames.push({ transform: `translate(${x + (right ? 8 : -8)}px, ${y - 7}px)`, easing: "ease-in" });
    bin += right;
  }
  frames.push({ transform: `translate(${220 + (bin - 5) * GAP}px, 356px)` });
  const ball = document.createElementNS("http://www.w3.org/2000/svg", "g");
  ball.innerHTML = '<circle r="9" fill="#c9c4d8"/><circle cx="-1.5" cy="-1.5" r="6.5" fill="#fff"/>';
  ball.style.transform = frames.at(-1).transform;
  $("balls").append(ball);
  if (!calm) ball.animate(frames, 2600);
  await wait(2600);
  const won = Math.round(BINS[bin] * bet);
  pay(won);
  falling--;
  const cell = $("board").querySelectorAll(".bin")[bin];
  cell.classList.add("lit");
  say("pMsg", `${times(BINS[bin])}. Wypłata: ${won}`, won > bet);
  if (won >= bet * 2) celebrate("pMsg");
  await wait(500);
  cell.classList.remove("lit");
  ball.remove();
};

/* ---------- miny ---------- */
let mineCount = 3, mines = new Set(), opened = new Set(), mBet = 0, mOpen = false;
// Uczciwy mnożnik za n odkrytych pól pomniejszony o 3%.
function mineFactor(n, m) {
  let f = 0.97;
  for (let i = 0; i < n; i++) f *= (25 - i) / (25 - m - i);
  return f;
}
const mineWin = () => Math.floor(mBet * mineFactor(opened.size, mineCount));
$("field").innerHTML = Array.from({ length: 25 }, (_, i) => `<button data-i="${i}"></button>`).join("");
function showMines() {
  const over = !mOpen && mines.size;
  [...$("field").children].forEach((b, i) => {
    const open = opened.has(i), mine = mines.has(i), look = open ? "open" : over ? "rest" : "";
    if (b.dataset.look !== look + mine) {
      b.className = look + (open && mine ? " boom" : "");
      b.innerHTML = open || over ? icon(mine ? "mina" : "klejnot") : "";
      b.dataset.look = look + mine;
    }
    b.disabled = !mOpen || open;
    b.setAttribute("aria-label", `Pole ${i + 1}` + (open || over ? (mine ? ", mina" : ", diament") : ""));
  });
  $("mCount").innerHTML = [3, 5, 10].map((n) => `<button data-n="${n}" aria-pressed="${n === mineCount}" ${mOpen ? "disabled" : ""}>${n} min${n === 3 ? "y" : ""}</button>`).join("");
  $("mGo").textContent = mOpen ? (opened.size ? `Wypłać ${mineWin()}` : "Odkryj pole") : "Zagraj";
  $("mGo").disabled = mOpen && !opened.size;
}
$("mCount").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || mOpen) return;
  mineCount = +b.dataset.n;
  mines.clear();
  opened.clear();
  showMines();
  $("mCount").querySelector("[aria-pressed=true]").focus();
};
function cashMines() {
  const won = mineWin();
  mOpen = false;
  pay(won);
  showMines();
  say("mMsg", `Wypłata: ${won}`, true);
  celebrate("mMsg");
}
$("mGo").onclick = () => {
  if (mOpen) return opened.size ? cashMines() : undefined;
  mBet = take("mMsg");
  if (!mBet) return;
  mines = new Set();
  while (mines.size < mineCount) mines.add(rnd(25));
  opened = new Set();
  mOpen = true;
  showMines();
  say("mMsg", `Stawka: ${mBet}. Odkryj pierwsze pole.`);
};
$("field").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || !mOpen || opened.has(+b.dataset.i)) return;
  const i = +b.dataset.i;
  opened.add(i);
  if (mines.has(i)) {
    mOpen = false;
    showMines();
    return say("mMsg", `Mina! Przegrywasz ${mBet}.`);
  }
  if (opened.size === 25 - mineCount) return cashMines();
  showMines();
  const next = Math.floor(mBet * mineFactor(opened.size + 1, mineCount));
  say("mMsg", `Następny diament da ${next}.`);
};

/* ---------- kości ---------- */
const DICE_BETS = [
  { name: "Mniej niż 7", x: 2.3, has: (a, b) => a + b < 7 },
  { name: "Więcej niż 7", x: 2.3, has: (a, b) => a + b > 7 },
  { name: "Równo 7", x: 5.7, has: (a, b) => a + b === 7 },
  { name: "Dublet", x: 5.7, has: (a, b) => a === b },
];
const PIPS = [[], [5], [1, 9], [1, 5, 9], [1, 3, 7, 9], [1, 3, 5, 7, 9], [1, 3, 4, 6, 7, 9]];
// Obrót kostki, przy którym dana ścianka patrzy na gracza.
const FACE = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
$("dice").innerHTML = '<div class="tilt"><div class="cube">'.concat(
  [1, 2, 3, 4, 5, 6].map((n) => `<div class="face f${n}">${PIPS[n].map((p) => `<i style="grid-area:${Math.ceil(p / 3)}/${((p - 1) % 3) + 1}"></i>`).join("")}</div>`).join(""),
  "</div></div>").repeat(2);
let kBet = 0, kTurn = 0, rolling = false;
function showDice(values) {
  [...$("dice").querySelectorAll(".cube")].forEach((cube, i) => {
    const [x, y] = FACE[values[i]], t = 360 * kTurn;
    cube.style.transform = `rotateX(${x + t}deg) rotateY(${y + t * (i ? -1 : 1)}deg)`;
  });
}
function showDiceBets() {
  $("kBets").innerHTML = DICE_BETS.map((b, i) => `<button data-i="${i}" aria-pressed="${i === kBet}" ${rolling ? "disabled" : ""}>${b.name}<b>${times(b.x)}</b></button>`).join("");
}
$("kBets").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || rolling) return;
  kBet = +b.dataset.i;
  showDiceBets();
  $("kBets").children[kBet].focus();
};
$("kGo").onclick = async () => {
  if (rolling) return;
  const bet = take("kMsg");
  if (!bet) return;
  const choice = DICE_BETS[kBet], a = rnd(6) + 1, b = rnd(6) + 1;
  rolling = $("kGo").disabled = true;
  showDiceBets();
  $("kSum").textContent = "";
  say("kMsg", "Kostki w ruchu…");
  kTurn += 2;
  showDice([a, b]);
  await wait(1500);
  const won = choice.has(a, b) ? Math.round(bet * choice.x) : 0;
  rolling = $("kGo").disabled = false;
  showDiceBets();
  pay(won);
  $("kSum").textContent = `${a} + ${b} = ${a + b}`;
  say("kMsg", won ? `Trafione! Wypłata: ${won}` : "Pudło. Jeszcze raz?", won > 0);
  if (won) celebrate("kMsg");
};

/* ---------- koło fortuny ---------- */
// 20 równych pól, suma mnożników 19, więc średni zwrot to 95%.
const FIELDS = [6, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0, 2, 0, 1, 0];
function drawFortune(svg) {
  const at = (deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(172 * Math.cos(a)).toFixed(2)} ${(172 * Math.sin(a)).toFixed(2)}`;
  };
  const fill = { 6: "#e2203c", 2: "#efb857", 1: "#1c8f9c", 0: "#3a1030" };
  const parts = FIELDS.map((x, i) => `<path d="M0 0L${at(i * 18 - 9)}A172 172 0 0 1 ${at(i * 18 + 9)}Z" fill="${fill[x]}" stroke="#ffe3a1" stroke-width="1.5"/>
    <text transform="rotate(${i * 18}) translate(0 -138)" text-anchor="middle" font-size="${x === 6 ? 28 : 22}" font-weight="700" fill="${x === 2 ? "#3a0a16" : "#fff"}">×${x}</text>`).join("");
  const bulbs = FIELDS.map((_, i) => `<circle cy="-184" r="5" fill="${i % 2 ? "#fff" : "#ffd23f"}" transform="rotate(${i * 18 + 9})"/>`).join("");
  svg.innerHTML = `<circle r="198" fill="url(#brass)"/><circle r="192" fill="#8b0c22"/>${bulbs}<g class="rotor">${parts}<circle r="40" fill="url(#brass)"/><circle r="32" fill="#8b0c22"/><use href="#siodemka" x="-20" y="-20" width="40" height="40"/></g>
    <path d="M-17 -211H17L0 -164Z" fill="#fff" stroke="#3a0a16" stroke-width="3" stroke-linejoin="round"/>`;
}
let fTurn = 0, turning = false;
$("fGo").onclick = async () => {
  if (turning) return;
  const bet = take("fMsg");
  if (!bet) return;
  turning = $("fGo").disabled = true;
  say("fMsg", "Koło się kręci…");
  const i = rnd(20), goal = -i * 18 + (rnd(13) - 6);
  fTurn += 1800 + ((((goal - fTurn) % 360) + 360) % 360);
  $("fortune").querySelector(".rotor").style.transform = `rotate(${fTurn}deg)`;
  await wait(4600);
  const won = FIELDS[i] * bet;
  turning = $("fGo").disabled = false;
  pay(won);
  say("fMsg", won > bet ? `${times(FIELDS[i])}! Wypłata: ${won}` : won ? "Stawka wraca do ciebie." : "Puste pole. Jeszcze raz?", won > bet);
  if (won > bet) celebrate("fMsg");
};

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
const toHall = (behavior) => $("hall").scrollIntoView({ behavior });
$("toGames").onclick = () => toHall(calm ? "auto" : "smooth");
const GAMES = [
  ["ruletka", "Ruletka", "#0c5b47", '<svg id="tileWheel" x="10" y="8" width="220" height="220" viewBox="-200 -200 400 400"></svg>'],
  ["automat", "Automat", "#b3203a", '<rect x="18" y="26" width="204" height="100" rx="14" fill="url(#brass)"/>' + [0, 1, 2].map((i) => `<rect x="${28 + i * 63}" y="36" width="58" height="80" rx="6" fill="#fff8e8"/><use href="#siodemka" x="${32 + i * 63}" y="51" width="50" height="50"/>`).join("")],
  ["blackjack", "Blackjack", "#1b4d7c", artCard(88, 80, -13, "A", "pik", 0.8) + artCard(152, 78, 9, "K", "kier", 0.8)],
  ["poker", "Wideo poker", "#313c94", [["10", -34, 46, 98], ["J", -17, 82, 82], ["Q", 0, 120, 77], ["K", 17, 158, 82], ["A", 34, 194, 98]].map(([r, t, x, y]) => artCard(x, y, t, r, "kier", 0.6)).join("")],
  ["plinko", "Plinko", "#5a3590", [0, 1, 2, 3, 4].map((r) => Array.from({ length: r + 2 }, (_, j) => `<circle cx="${120 + (j - (r + 1) / 2) * 34}" cy="${28 + r * 25}" r="6" fill="url(#brass)"/>`).join("")).join("") + '<circle cx="137" cy="62" r="13" fill="#c9c4d8"/><circle cx="135" cy="60" r="10" fill="#fff"/>'],
  ["miny", "Miny", "#8f541f", [0, 1, 2, 3, 4, 5].map((i) => { const x = 36 + (i % 3) * 58, y = 20 + (i > 2 ? 58 : 0); return `<rect x="${x}" y="${y + 4}" width="52" height="52" rx="9" opacity=".35"/><rect x="${x}" y="${y}" width="52" height="52" rx="9" fill="${i === 4 ? "#e2203c" : i === 2 || i === 3 ? "#d79a55" : "#5f3410"}"/>` + (i === 4 ? `<use href="#mina" x="${x + 7}" y="${y + 7}" width="38" height="38"/>` : i === 2 || i === 3 ? "" : `<use href="#klejnot" x="${x + 7}" y="${y + 7}" width="38" height="38"/>`); }).join("")],
  ["kosci", "Kości", "#0f6c74", artDie(80, 84, -14, 5) + artDie(164, 70, 12, 6)],
  ["kolo", "Koło fortuny", "#94286b", '<svg id="tileFortune" x="15" y="2" width="210" height="216" viewBox="-200 -212 400 412"></svg>'],
];
$("tiles").innerHTML = GAMES.map(([id, name, bg, art]) =>
  `<a href="#/${id}" style="background:${bg}"><svg viewBox="0 0 240 150" aria-hidden="true">${art}</svg><span>${name}</span></a>`).join("");

function route() {
  const game = GAMES.find(([id]) => location.hash === "#/" + id), id = game ? game[0] : "";
  for (const s of document.querySelectorAll(".screen")) s.hidden = s.dataset.screen !== id;
  $("back").hidden = !game;
  $("title").textContent = game ? game[1] : "Kasyno";
  document.title = game ? `${game[1]} – Kasyno` : "Kasyno";
  document.body.style.background = game ? game[2] : "";
  scrollTo(0, 0);
}
// Po wyjściu z gry wracamy od razu do kafli, nie na stronę tytułową.
addEventListener("hashchange", () => {
  route();
  $("title").focus({ preventScroll: true });
  if ($("back").hidden) toHall("auto");
});

/* ---------- start ---------- */
for (const id of ["heroWheel", "tileWheel", "wheel"]) drawWheel($(id));
for (const id of ["tileFortune", "fortune"]) drawFortune($(id));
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
route();
