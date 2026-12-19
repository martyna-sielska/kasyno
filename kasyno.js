"use strict";
const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const wait = (ms) => new Promise((ok) => setTimeout(ok, calm ? Math.min(ms, 60) : ms));
const rnd = (n) => crypto.getRandomValues(new Uint32Array(1))[0] % n;
const icon = (id, cls = "") => `<svg class="${cls}" viewBox="0 0 100 100" aria-hidden="true"><use href="#${id}"/></svg>`;

/* ---------- żetony ---------- */
// Żetony należą do sesji przeglądarki: zostają po odświeżeniu i w innych kartach,
// a po zamknięciu przeglądarki gra zaczyna się od 1000. Pliki z dysku nie mają ciasteczek, więc tam działa sessionStorage.
const KEY = "kasyno-zetony", START = 1000, onDisk = location.protocol === "file:";
function loadMoney() {
  try {
    localStorage.removeItem(KEY); // zapis ze starszej wersji strony
    const saved = onDisk ? sessionStorage.getItem(KEY) : document.cookie.match(/(?:^|; )kasyno-zetony=(\d+)/)?.[1];
    return saved && Number.isSafeInteger(+saved) ? +saved : START;
  } catch { return START; }
}
function saveMoney() {
  try {
    if (onDisk) sessionStorage.setItem(KEY, money);
    else document.cookie = `${KEY}=${money}; SameSite=Lax`;
  } catch {}
}
let money = loadMoney();
let chip = 10;

function pay(diff) {
  money += diff;
  saveMoney();
  $("balance").textContent = money;
  $("refill").hidden = money >= 100;
}
$("refill").onclick = () => pay(1000);

function say(id, text, win = false) {
  said[id] = text;
  setTimeout(() => checkBroke(), 1400);
  $(id).textContent = T(text);
  $(id).classList.toggle("win", win);
}
function celebrate(id) {
  if (calm || !$(id).offsetParent) return;
  for (let i = 0; i < 26; i++) {
    const c = document.createElement("i");
    c.className = "coin fall";
    c.style.cssText = `left:${rnd(98)}%;animation-delay:${rnd(700)}ms;--t:${rnd(900) - 450}deg`;
    c.onanimationend = () => c.remove();
    document.body.append(c);
  }
}

// Wybrany żeton jest wspólny dla wszystkich gier.
function markChips() {
  document.querySelectorAll("button.chip").forEach((b) => b.setAttribute("aria-pressed", +b.dataset.v === chip));
}
for (const rack of document.querySelectorAll(".chips")) {
  rack.innerHTML = [10, 50, 100, 500].map((v) => `<button class="chip" data-v="${v}">${v}</button>`).join("");
  rack.onclick = (e) => {
    const b = e.target.closest(".chip");
    if (b) { chip = +b.dataset.v; markChips(); }
  };
}

/* ---------- ruletka ---------- */
const ORDER = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
const color = (n) => (n === 0 ? "z" : REDS.has(n) ? "r" : "b");
const STEP = 360 / 37;

function drawWheel(svg) {
  const at = (r, deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    return `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
  };
  const fill = { r: "#c41d38", b: "#17171c", z: "#12976f" };
  const pockets = ORDER.map((n, i) => {
    const a = (i - 0.5) * STEP, b = (i + 0.5) * STEP;
    return `<path d="M${at(160, a)}A160 160 0 0 1 ${at(160, b)}L${at(96, b)}A96 96 0 0 0 ${at(96, a)}Z" fill="${fill[color(n)]}" stroke="#efc673" stroke-width="1.2"/>
      <text transform="rotate(${i * STEP}) translate(0 -139)" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${n}</text>`;
  }).join("");
  const studs = Array.from({ length: 8 }, (_, i) => `<path d="M0 -188l4 9-4 9-4-9Z" fill="url(#brass)" transform="rotate(${i * 45 + 22.5})"/>`).join("");
  const arms = [0, 90, 180, 270].map((a) => `<g transform="rotate(${a})"><path d="M-5 0L-3 -56H3L5 0Z" fill="url(#brass)"/><circle cy="-60" r="8" fill="url(#brass)"/></g>`).join("");
  svg.innerHTML = `<circle r="199" fill="url(#brass)"/><circle r="194" fill="url(#wood)"/>${studs}<circle r="165" fill="url(#brass)"/>
    <g class="rotor">${pockets}<circle r="128" fill="none" stroke="#efc673" stroke-width="1.5"/><circle r="112" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="32"/>
    <circle r="96" fill="url(#brass)"/><circle r="91" fill="url(#wood)"/>${arms}<circle r="22" fill="url(#brass)"/><circle r="12" fill="#ffe9b5"/></g>
    <g class="orbit"><g class="ball"><circle cx="2" cy="3" r="8" fill="#000" opacity=".35"/><circle r="8" fill="#d9d6e0"/><circle cx="-1.5" cy="-1.5" r="5.5" fill="#fff"/></g></g>`;
  svg.querySelector(".ball").style.transform = "translateY(-178px)";
}

// Pola stołu: h = układ poziomy (komputer), v = pionowy (telefon), x = mnożnik wygranej.
const SPOTS = {};
const spot = (id, label, name, cls, h, v, x, has) => (SPOTS[id] = { label, name, cls, h, v, x, has });
spot("n0", "0", "Zero", "z", "1/1/4/2", "1/3/2/6", 35, (n) => n === 0);
for (let n = 1; n <= 36; n++) {
  const row = Math.ceil(n / 3) + 1, k = (n - 1) % 3;
  spot("n" + n, n, ["Numer {0}", n], color(n), `${3 - k}/${row}`, `${row}/${3 + k}`, 35, (w) => w === n);
}
for (let k = 0; k < 3; k++) {
  spot("k" + k, "2:1", ["Kolumna {0}", k + 1], "out", `${3 - k}/14`, `14/${3 + k}`, 2, (n) => n > 0 && (n - 1) % 3 === k);
  spot("t" + k, ["1–12", "13–24", "25–36"][k], ["Tuzin {0}", k + 1], "out", `4/${2 + 4 * k}/5/${6 + 4 * k}`, `${2 + 4 * k}/2/${6 + 4 * k}/3`, 2, (n) => n > 0 && Math.ceil(n / 12) === k + 1);
}
[
  ["1–18", "Od 1 do 18", "out", (n) => n > 0 && n < 19],
  ["Parz.", "Parzyste", "out", (n) => n > 0 && n % 2 === 0],
  ["Czer.", "Czerwone", "out r", (n) => REDS.has(n)],
  ["Czar.", "Czarne", "out b", (n) => n > 0 && !REDS.has(n)],
  ["Niep.", "Nieparzyste", "out", (n) => n % 2 === 1],
  ["19–36", "Od 19 do 36", "out", (n) => n > 18],
].forEach(([label, name, cls, has], i) =>
  spot("e" + i, label, name, cls, `5/${2 + 2 * i}/6/${4 + 2 * i}`, `${2 + 2 * i}/1/${4 + 2 * i}/2`, 1, has));

let placed = [], lastPlaced = [], spinning = false, wheelTurn = 0, ballTurn = 0;
const total = (list) => list.reduce((s, b) => s + b.v, 0);
const payout = (list, n) => list.reduce((s, b) => s + (SPOTS[b.id].has(n) ? b.v * (SPOTS[b.id].x + 1) : 0), 0);

$("table").innerHTML = Object.entries(SPOTS).map(([id, s]) =>
  `<button class="cell ${s.cls}" data-id="${id}" style="--h:${s.h};--v:${s.v}" >${T(String(s.label))}</button>`).join("");

function showBets() {
  const sums = {};
  for (const b of placed) sums[b.id] = (sums[b.id] || 0) + b.v;
  for (const cell of $("table").children) {
    const { id } = cell.dataset, sum = sums[id], old = cell.querySelector(".chip");
    cell.title = T(SPOTS[id].name);
    cell.setAttribute("aria-label", sum ? T("{0}, postawiono {1}", SPOTS[id].name, sum) : cell.title);
    cell.firstChild.data = T(String(SPOTS[id].label));
    if (old && +old.textContent === sum) continue;
    old?.remove();
    if (sum) {
      const look = [500, 100, 50, 10].find((v) => sum >= v);
      cell.insertAdjacentHTML("beforeend", `<span class="chip" data-v="${look}">${sum}</span>`);
    }
  }
  $("rUndo").disabled = $("rClear").disabled = $("rSpin").disabled = spinning || !placed.length;
  $("rRepeat").disabled = spinning || !lastPlaced.length;
}
const clearHit = () => document.querySelector(".cell.hit")?.classList.remove("hit");
const stakeText = () => (placed.length ? ["Na stole: {0}", total(placed)] : "Połóż żeton na wybranym polu.");
function changeBets(list) {
  if (total(list) > money) return say("rMsg", "Nie masz tylu żetonów.");
  clearHit();
  placed = list;
  showBets();
  say("rMsg", stakeText());
}

$("table").onclick = (e) => {
  const cell = e.target.closest(".cell");
  if (cell && !spinning) changeBets([...placed, { id: cell.dataset.id, v: chip }]);
};
$("rUndo").onclick = () => { placed.pop(); showBets(); say("rMsg", stakeText()); };
$("rClear").onclick = () => { placed = []; showBets(); say("rMsg", stakeText()); };
$("rRepeat").onclick = () => changeBets([...lastPlaced]);
$("rSpin").onclick = async () => {
  const stake = total(placed);
  if (spinning || !stake) return;
  if (stake > money) return say("rMsg", "Nie masz tylu żetonów.");
  spinning = true;
  $("wheel").closest(".screen").classList.add("spin");
  clearHit();
  pay(-stake);
  showBets();
  say("rMsg", "Kulka w grze…");

  const index = rnd(37), n = ORDER[index], svg = $("wheel"), ball = svg.querySelector(".ball");
  // Kulka wraca na obręcz bez animacji, potem rusza przeciwnie do koła.
  ball.style.transition = "none";
  ball.style.transform = "translateY(-178px)";
  ball.getBoundingClientRect();
  ball.style.transition = "";
  wheelTurn += 720 + rnd(360);
  const target = wheelTurn + index * STEP;
  ballTurn -= 1440 + ((((ballTurn - target) % 360) + 360) % 360);
  svg.querySelector(".rotor").style.transform = `rotate(${wheelTurn}deg)`;
  svg.querySelector(".orbit").style.transform = `rotate(${ballTurn}deg)`;
  ball.style.transform = "translateY(-112px)";
  await wait(5100);

  const won = payout(placed, n);
  const what = n ? [color(n) === "r" ? "{0} czerwone" : "{0} czarne", n] : "Zero";
  pay(won);
  lastPlaced = placed;
  placed = [];
  spinning = false;
  showBets();
  document.querySelector(`[data-id=n${n}]`).classList.add("hit");
  $("hist").insertAdjacentHTML("afterbegin", `<li class="${color(n)}">${n}</li>`);
  if ($("hist").children.length > 7) $("hist").lastChild.remove();
  say("rMsg", won ? ["{0}. Wypłata: {1}", what, won] : ["{0}. Tym razem nic.", what], won > 0);
  if (won > stake) celebrate("rMsg");
  await wait(1800);
  if (!spinning) $("wheel").closest(".screen").classList.remove("spin");
};

/* ---------- automat ---------- */
// w = ile razy symbol występuje na 20 pól bębna, x = wypłata za trzy. Średni zwrot ok. 96%.
const SYMBOLS = [
  { id: "siodemka", w: 2, x: 100 },
  { id: "globus", w: 3, x: 30 },
  { id: "dzwon", w: 4, x: 15 },
  { id: "cytryna", w: 5, x: 8 },
  { id: "wisnia", w: 6, x: 5 },
];
const DRUM = SYMBOLS.flatMap((s) => Array(s.w).fill(s.id));
const pick = () => DRUM[rnd(DRUM.length)];
function slotPays(line) {
  if (line[0] === line[1] && line[1] === line[2]) return SYMBOLS.find((s) => s.id === line[0]).x;
  return line.filter((s) => s === "wisnia").length === 2 ? 2 : 0;
}
$("pays").innerHTML = SYMBOLS.map((s) => `<li>${icon(s.id).repeat(3)}<b>× ${s.x}</b></li>`).join("") + `<li>${icon("wisnia").repeat(2)}<b>× 2</b></li>`;

const reels = [...$("reels").children];
let faces = [["cytryna", "siodemka", "dzwon"], ["wisnia", "siodemka", "globus"], ["dzwon", "siodemka", "cytryna"]];
const strip = (list) => `<div class="strip">${list.map((s) => icon(s)).join("")}</div>`;
const showReels = () => reels.forEach((r, i) => (r.innerHTML = strip(faces[i])));
let pulling = false;

async function pull() {
  if (pulling) return;
  const stake = chip;
  if (stake > money) return say("sMsg", "Nie masz tylu żetonów.");
  pulling = true;
  $("sSpin").disabled = $("lever").disabled = true;
  $("reels").classList.remove("win");
  $("lever").classList.add("down");
  setTimeout(() => $("lever").classList.remove("down"), 350);
  pay(-stake);
  say("sMsg", "Bębny się kręcą…");
  const next = reels.map(() => [pick(), pick(), pick()]);
  reels.forEach((reel, i) => {
    const list = [...next[i], ...Array.from({ length: 18 + i * 8 }, pick), ...faces[i]];
    reel.innerHTML = strip(list);
    const s = reel.firstChild;
    s.style.transform = `translateY(${(-100 * (list.length - 3)) / list.length}%)`;
    s.getBoundingClientRect();
    s.style.transition = `transform ${1.3 + i * 0.6}s cubic-bezier(.2, .7, .25, 1)`;
    s.style.transform = "translateY(0)";
  });
  await wait(2650);
  faces = next;
  showReels();
  const won = slotPays(faces.map((f) => f[1])) * stake;
  pay(won);
  pulling = false;
  $("sSpin").disabled = $("lever").disabled = false;
  say("sMsg", won ? ["Wypłata: {0}!", won] : "Nic z tego. Jeszcze raz?", won > 0);
  if (won) {
    $("reels").classList.add("win");
    celebrate("sMsg");
  }
}
$("sSpin").onclick = $("lever").onclick = pull;

/* ---------- blackjack ---------- */
const RANKS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const SUITS = ["pik", "kier", "karo", "trefl"];
let deck = [], mine = [], his = [], bet = 0, phase = "idle", shown = {};

function shuffled() {
  const d = SUITS.flatMap((s) => RANKS.map((r) => ({ r, s })));
  for (let i = d.length - 1; i > 0; i--) {
    const j = rnd(i + 1);
    [d[i], d[j]] = [d[j], d[i]];
  }
  return d;
}
function points(hand) {
  let sum = 0, ace = false;
  for (const { r } of hand) {
    if (r === "A") ace = true;
    sum += r === "A" ? 1 : +r || 10;
  }
  return ace && sum <= 11 ? sum + 10 : sum;
}
const natural = (hand) => hand.length === 2 && points(hand) === 21;
function cardHTML({ r, s }, cls) {
  const red = s === "kier" || s === "karo" ? "red" : "";
  return `<div class="card ${red} ${cls}" role="img" aria-label="${T("{0} {1}", r, s)}"><span>${r}</span>${icon(s, "s")}${icon(s, "l")}</div>`;
}
function showHands() {
  const hide = phase === "play";
  const draw = (id, hand) => {
    $(id).innerHTML = hand.map((c, i) => {
      const fresh = i >= shown[id] ? "new" : "";
      return hide && id === "dealer" && i === 1
        ? `<div class="card back ${fresh}" role="img" aria-label="${T("Zakryta karta")}"></div>`
        : cardHTML(c, fresh);
    }).join("");
    shown[id] = hand.length;
  };
  draw("dealer", his);
  draw("player", mine);
  $("dSum").textContent = points(hide ? his.slice(0, 1) : his);
  $("pSum").textContent = points(mine);
}
function buttons() {
  const play = phase === "play";
  $("bDeal").hidden = play;
  $("bDeal").disabled = phase === "dealer";
  $("bHit").hidden = $("bStand").hidden = $("bDouble").hidden = !play;
  $("bDouble").disabled = mine.length !== 2 || money < bet;
}
function finish() {
  const p = points(mine), d = points(his);
  let back = 0, text;
  if (p > 21) text = ["Masz {0}, to za dużo. Przegrywasz {1}.", p, bet];
  else if (natural(mine) && !natural(his)) { back = bet * 2.5; text = ["Blackjack! Wygrywasz {0}.", bet * 1.5]; }
  else if (natural(his) && !natural(mine)) text = ["Krupier ma blackjacka. Przegrywasz {0}.", bet];
  else if (d > 21) { back = bet * 2; text = ["Krupier przekroczył 21. Wygrywasz {0}.", bet]; }
  else if (p > d) { back = bet * 2; text = ["{0} do {1}. Wygrywasz {2}.", p, d, bet]; }
  else if (p === d) { back = bet; text = "Remis. Stawka wraca do ciebie."; }
  else text = ["{0} do {1}. Przegrywasz {2}.", p, d, bet];
  phase = "idle";
  pay(back);
  showHands();
  buttons();
  say("bMsg", text, back > bet);
  if (back > bet) celebrate("bMsg");
}
async function dealerTurn() {
  phase = "dealer";
  buttons();
  showHands();
  await wait(700);
  while (points(mine) <= 21 && points(his) < 17) {
    his.push(deck.pop());
    showHands();
    await wait(700);
  }
  finish();
}
$("bDeal").onclick = () => {
  if (phase !== "idle") return;
  if (chip > money) return say("bMsg", "Nie masz tylu żetonów.");
  bet = chip;
  pay(-bet);
  deck = shuffled();
  mine = [deck.pop(), deck.pop()];
  his = [deck.pop(), deck.pop()];
  shown = { dealer: 0, player: 0 };
  phase = "play";
  if (natural(mine) || natural(his)) return finish();
  showHands();
  buttons();
  say("bMsg", ["Stawka: {0}. Twój ruch.", bet]);
};
$("bHit").onclick = () => {
  if (phase !== "play") return;
  mine.push(deck.pop());
  if (points(mine) > 21) return finish();
  if (points(mine) === 21) return dealerTurn();
  showHands();
  buttons();
};
$("bStand").onclick = () => phase === "play" && dealerTurn();
$("bDouble").onclick = () => {
  if (phase !== "play" || mine.length !== 2 || money < bet) return;
  pay(-bet);
  bet *= 2;
  say("bMsg", ["Stawka podwojona: {0}.", bet]);
  mine.push(deck.pop());
  dealerTurn();
};

onLang(() => { showBets(); if (mine.length) showHands(); });
