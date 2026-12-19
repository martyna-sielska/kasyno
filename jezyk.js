"use strict";
/* Teksty po polsku są kluczami. {0}, {1}… to miejsca na wartości. */
const EN = {
  "Kasyno": "Casino", "‹ Gry": "‹ Games", "Gry": "Games", "Dobierz 1000 żetonów": "Get 1000 more chips", "żetonów": "chips",
  "Stoły są otwarte": "The tables are open",
  "Dwanaście gier w jednym miejscu. Na start dostajesz 1000 żetonów.": "Twelve games in one place. You start with 1000 chips.",
  "Wybierz grę": "Choose a game", "‹ Strona główna": "‹ Home",
  "Ruletka": "Roulette", "Automat": "Slots", "Blackjack": "Blackjack", "Wideo poker": "Video poker", "Plinko": "Plinko", "Miny": "Mines",
  "Kości": "Dice", "Koło fortuny": "Fortune wheel", "Rakieta": "Rocket", "Wyżej czy niżej": "Higher or lower", "Keno": "Keno", "Zdrapka": "Scratch card",
  "Stawka": "Bet", "Wartość żetonu": "Chip value", "Wypłaty za stawkę": "Payouts per bet",
  "Nie masz tylu żetonów.": "You don't have enough chips.", "Zagraj": "Play", "Zakręć": "Spin", "Rozdaj": "Deal", "Wyczyść": "Clear",
  "Wypłata: {0}": "Payout: {0}", "Wypłata: {0}!": "Payout: {0}!", "Wypłać {0}": "Cash out {0}",

  "Wybierz żeton, połóż go na stole i zakręć kołem. Możesz obstawić kilka pól naraz.": "Pick a chip, place it on the table and spin the wheel. You can bet on several spots at once.",
  "Koło ruletki": "Roulette wheel", "Ostatnie numery": "Recent numbers", "Cofnij": "Undo", "Powtórz": "Repeat",
  "Połóż żeton na wybranym polu.": "Place a chip on any spot.", "Na stole: {0}": "On the table: {0}", "Kulka w grze…": "The ball is rolling…",
  "{0} czerwone": "{0} red", "{0} czarne": "{0} black", "Zero": "Zero", "{0}. Wypłata: {1}": "{0}. Payout: {1}", "{0}. Tym razem nic.": "{0}. No win this time.",
  "Numer {0}": "Number {0}", "Kolumna {0}": "Column {0}", "Tuzin {0}": "Dozen {0}", "{0}, postawiono {1}": "{0}, {1} placed",
  "Od 1 do 18": "1 to 18", "Od 19 do 36": "19 to 36", "Parzyste": "Even", "Nieparzyste": "Odd", "Czerwone": "Red", "Czarne": "Black",
  "Parz.": "Even", "Niep.": "Odd", "Czer.": "Red", "Czar.": "Black",

  "Liczy się środkowy rząd.": "Only the middle row counts.", "Trzy siódemki": "Triple sevens", "Wybierz stawkę i zagraj.": "Choose your bet and play.",
  "Pociągnij dźwignię": "Pull the lever", "Bębny się kręcą…": "The reels are spinning…", "Nic z tego. Jeszcze raz?": "No luck. Try again?",

  "Zbierz więcej punktów niż krupier, ale nie przekrocz 21. Krupier dobiera do 17.": "Score more than the dealer without going over 21. The dealer draws to 17.",
  "Krupier": "Dealer", "Ty": "You", "Blackjack płaci 3 do 2": "Blackjack pays 3 to 2", "Dobierz": "Hit", "Pas": "Stand", "Podwój": "Double",
  "Zakryta karta": "Face-down card", "{0} {1}": "{0} {1}", "pik": "of spades", "kier": "of hearts", "karo": "of diamonds", "trefl": "of clubs",
  "Masz {0}, to za dużo. Przegrywasz {1}.": "You have {0}, that's too many. You lose {1}.", "Blackjack! Wygrywasz {0}.": "Blackjack! You win {0}.",
  "Krupier ma blackjacka. Przegrywasz {0}.": "The dealer has blackjack. You lose {0}.", "Krupier przekroczył 21. Wygrywasz {0}.": "The dealer went over 21. You win {0}.",
  "{0} do {1}. Wygrywasz {2}.": "{0} to {1}. You win {2}.", "{0} do {1}. Przegrywasz {2}.": "{0} to {1}. You lose {2}.",
  "Remis. Stawka wraca do ciebie.": "It's a tie. Your bet is returned.", "Stawka: {0}. Twój ruch.": "Bet: {0}. Your move.", "Stawka podwojona: {0}.": "Bet doubled: {0}.",

  "Kliknij karty, które chcesz zatrzymać. Resztę wymienisz raz. Płaci dopiero para waletów.": "Click the cards you want to keep. You can swap the rest once. A pair of jacks or better pays.",
  "Wybierz stawkę i rozdaj karty.": "Choose your bet and deal.", "Zostaje": "Held", "Wymień karty": "Swap cards",
  "Stawka: {0}. Które karty zostają?": "Bet: {0}. Which cards do you keep?", "Brak układu. Jeszcze raz?": "No hand. Try again?",
  "Poker królewski": "Royal flush", "Poker": "Straight flush", "Kareta": "Four of a kind", "Ful": "Full house", "Kolor": "Flush", "Strit": "Straight",
  "Trójka": "Three of a kind", "Dwie pary": "Two pair", "Para J, Q, K lub A": "Jacks or better",

  "Upuść kulkę. Przegródka, do której wpadnie, mnoży stawkę.": "Drop the ball. The slot it lands in multiplies your bet.", "Plansza Plinko": "Plinko board",
  "Możesz puścić kilka kulek naraz.": "You can drop several balls at once.", "Upuść kulkę": "Drop a ball", "×{0}. Wypłata: {1}": "×{0}. Payout: {1}",

  "Odkrywaj diamenty i wypłać, zanim trafisz na minę. Każdy diament podnosi wygraną.": "Uncover diamonds and cash out before you hit a mine. Every diamond raises your win.",
  "Wybierz liczbę min i stawkę.": "Choose your mines and bet.", "Liczba min": "Number of mines", "{0} miny": "{0} mines", "{0} min": "{0} mines",
  "Odkryj pole": "Pick a tile", "Pole {0}": "Tile {0}", "Pole {0}, mina": "Tile {0}, mine", "Pole {0}, diament": "Tile {0}, diamond",
  "Stawka: {0}. Odkryj pierwsze pole.": "Bet: {0}. Pick your first tile.", "Mina! Przegrywasz {0}.": "Mine! You lose {0}.", "Następny diament da {0}.": "The next diamond makes it {0}.",

  "Obstaw wynik rzutu dwiema kostkami.": "Bet on the roll of two dice.", "Wybierz zakład i rzuć.": "Choose a bet and roll.", "Zakład": "Bet type", "Rzuć kostkami": "Roll the dice",
  "Mniej niż 7": "Under 7", "Więcej niż 7": "Over 7", "Równo 7": "Exactly 7", "Dublet": "Doubles", "Kostki w ruchu…": "The dice are rolling…",
  "Trafione! Wypłata: {0}": "You got it! Payout: {0}", "Pudło. Jeszcze raz?": "Missed. Try again?",

  "Zakręć kołem. Pole pod strzałką mnoży stawkę.": "Spin the wheel. The field under the arrow multiplies your bet.", "Wybierz stawkę i zakręć.": "Choose your bet and spin.",
  "Koło się kręci…": "The wheel is spinning…", "×{0}! Wypłata: {1}": "×{0}! Payout: {1}", "Stawka wraca do ciebie.": "Your bet is returned.", "Puste pole. Jeszcze raz?": "Empty field. Try again?",

  "Rakieta leci, a mnożnik rośnie. Wypłać, zanim wybuchnie.": "The rocket climbs and so does the multiplier. Cash out before it explodes.",
  "Lot rakiety": "Rocket flight", "Wybierz stawkę i wystartuj.": "Choose your bet and launch.", "Start": "Launch", "Leci! Kiedy wypłacasz?": "It's flying! When will you cash out?",
  "Wybuch przy ×{0}. Przegrywasz {1}.": "It exploded at ×{0}. You lose {1}.", "Ostatnie loty": "Recent flights",

  "Zgadnij, czy następna karta będzie wyższa czy niższa. As jest najniższy, król najwyższy.": "Guess whether the next card will be higher or lower. Aces are low, kings are high.",
  "Wyżej": "Higher", "Niżej": "Lower", "Stawka: {0}. Co dalej?": "Bet: {0}. What comes next?", "Dobrze! Grasz dalej czy wypłacasz?": "Right! Keep going or cash out?",
  "Ta sama wysokość. Nic się nie zmienia.": "Same rank. Nothing changes.", "Pudło. Przegrywasz {0}.": "Wrong. You lose {0}.", "Zgadnij kartę": "Guess the card",

  "Zaznacz od 1 do 6 liczb. Wylosujemy 10 z 40.": "Pick 1 to 6 numbers. We draw 10 out of 40.", "Zaznacz swoje liczby.": "Pick your numbers.",
  "Na chybił trafił": "Quick pick", "Losuj": "Draw", "Losowanie…": "Drawing…", "Możesz zaznaczyć najwyżej 6 liczb.": "You can pick up to 6 numbers.",
  "Trafione: {0}. Wypłata: {1}": "Hits: {0}. Payout: {1}", "Trafione: {0}. Tym razem nic.": "Hits: {0}. No win this time.", "Trafione {0}": "{0} hits", "Liczby": "Numbers",

  "Zdrap pole palcem albo myszką. Trzy takie same symbole wygrywają.": "Scratch with your finger or mouse. Three matching symbols win.",
  "Wybierz stawkę i kup zdrapkę.": "Choose your bet and buy a card.", "Kup zdrapkę": "Buy a card", "Odkryj wszystko": "Reveal all", "Zdrapuj!": "Scratch away!",

  "Kasa pusta!": "You're broke!", "Szop z kuchni ma dla ciebie robotę. Wyszoruj 5 talerzy, a dostaniesz 1000 żetonów.": "The kitchen raccoon has a job for you. Scrub 5 plates and you'll get 1000 chips.",
  "Szoruj": "Scrub", "Nie, dzięki": "No, thanks", "Wracam do gry": "Back to the games", "Umyte talerze: {0} z {1}": "Plates washed: {0} of {1}",
  "Pracownik miesiąca!": "Employee of the month!", "Lśnią jak nowe!": "Squeaky clean!",
  "Wypłata: {0} żetonów. Szop jest pod wrażeniem.": "Your pay: {0} chips. The raccoon is impressed.", "Wypłata: {0} żetonów. To już zmiana numer {1} na zmywaku.": "Your pay: {0} chips. That was dishwashing shift number {1}.",
};

let lang = /^pl/i.test(navigator.language) ? "pl" : "en";
try { lang = localStorage.getItem("kasyno-jezyk") || lang; } catch {}

// T("klucz"), T("klucz {0}", 5) albo T(["klucz {0}", 5]). Wartości też są tłumaczone.
function T(key, ...args) {
  if (Array.isArray(key)) return T(...key);
  if (typeof key === "number") return lang === "pl" ? String(key).replace(".", ",") : String(key);
  const text = lang === "en" && Object.hasOwn(EN, key) ? EN[key] : key;
  return args.length ? text.replace(/\{(\d)\}/g, (_, i) => T(args[i])) : text;
}

// Teksty zapisane w index.html.
const fixed = [];
{
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) {
    const node = walk.currentNode, pl = node.data.trim();
    if (Object.hasOwn(EN, pl)) fixed.push(() => (node.data = node.data.replace(node.data.trim(), T(pl))));
  }
  for (const el of document.querySelectorAll("[aria-label]")) {
    const pl = el.getAttribute("aria-label");
    fixed.push(() => el.setAttribute("aria-label", T(pl)));
  }
}

// Komunikaty gier (say) i części rysowane przez skrypty (onLang) odświeżają się po zmianie języka.
const said = {};
const redraw = [];
const onLang = (fn) => redraw.push(fn);
function setLang(next) {
  lang = next;
  try { localStorage.setItem("kasyno-jezyk", lang); } catch {}
  document.documentElement.lang = lang;
  fixed.forEach((fn) => fn());
  for (const id in said) document.getElementById(id).textContent = T(said[id]);
  redraw.forEach((fn) => fn());
  const b = document.getElementById("lang");
  b.textContent = lang === "pl" ? "EN" : "PL";
  b.setAttribute("aria-label", lang === "pl" ? "Switch to English" : "Przełącz na polski");
}
document.getElementById("lang").onclick = () => setLang(lang === "pl" ? "en" : "pl");
