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
const times = (x) => "×" + T(x);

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
const showVPays = () => ($("vPays").innerHTML = HANDS.map(([name, x]) => `<li>${T(name)}<b>×${x}</b></li>`).join(""));
let vRank = -1;
showVPays();
const labelPoker = () => ($("vGo").textContent = T(vOpen ? "Wymień karty" : "Rozdaj"));
onLang(() => { showVPays(); markHand(vRank); showPoker([]); labelPoker(); });
function showPoker(fresh) {
  $("vHand").innerHTML = vCards.map((c, i) =>
    `<button class="slot" data-i="${i}" aria-pressed="${vHold.has(i)}" ${vOpen ? "" : "disabled"}>${cardHTML(c, fresh.includes(i) ? "new" : "")}<span class="held">${vHold.has(i) ? T("Zostaje") : ""}</span></button>`).join("");
}
function markHand(rank) {
  vRank = rank;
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
    labelPoker();
    say("vMsg", ["Stawka: {0}. Które karty zostają?", vBet]);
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
  labelPoker();
  say("vMsg", won ? ["{0}. Wypłata: {1}", HANDS[rank][0], won] : "Brak układu. Jeszcze raz?", won > 0);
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
onLang(() => $("board").querySelectorAll(".bin text").forEach((t, i) => (t.textContent = T(BINS[i]))));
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
  say("pMsg", ["×{0}. Wypłata: {1}", BINS[bin], won], won > bet);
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
    b.setAttribute("aria-label", T(open || over ? (mine ? "Pole {0}, mina" : "Pole {0}, diament") : "Pole {0}", i + 1));
  });
  $("mCount").innerHTML = [3, 5, 10].map((n) => `<button data-n="${n}" aria-pressed="${n === mineCount}" ${mOpen ? "disabled" : ""}>${T(n === 3 ? "{0} miny" : "{0} min", n)}</button>`).join("");
  $("mGo").textContent = mOpen ? (opened.size ? T("Wypłać {0}", mineWin()) : T("Odkryj pole")) : T("Zagraj");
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
  say("mMsg", ["Wypłata: {0}", won], true);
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
  say("mMsg", ["Stawka: {0}. Odkryj pierwsze pole.", mBet]);
};
$("field").onclick = (e) => {
  const b = e.target.closest("button");
  if (!b || !mOpen || opened.has(+b.dataset.i)) return;
  const i = +b.dataset.i;
  opened.add(i);
  if (mines.has(i)) {
    mOpen = false;
    showMines();
    return say("mMsg", ["Mina! Przegrywasz {0}.", mBet]);
  }
  if (opened.size === 25 - mineCount) return cashMines();
  showMines();
  const next = Math.floor(mBet * mineFactor(opened.size + 1, mineCount));
  say("mMsg", ["Następny diament da {0}.", next]);
};

onLang(showMines);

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
  $("kBets").innerHTML = DICE_BETS.map((b, i) => `<button data-i="${i}" aria-pressed="${i === kBet}" ${rolling ? "disabled" : ""}>${T(b.name)}<b>${times(b.x)}</b></button>`).join("");
}
onLang(showDiceBets);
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
  say("kMsg", won ? ["Trafione! Wypłata: {0}", won] : "Pudło. Jeszcze raz?", won > 0);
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
  say("fMsg", won > bet ? ["×{0}! Wypłata: {1}", FIELDS[i], won] : won ? "Stawka wraca do ciebie." : "Puste pole. Jeszcze raz?", won > bet);
  if (won > bet) celebrate("fMsg");
};

