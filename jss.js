const ANIMALS = ["🦊","🐼","🦁","🐸","🐵","🐙","🦄","🐧","🐯","🐨","🦉","🐢"];
const grid = document.getElementById("g");
const $ = function (id) { return document.getElementById(id); };

let first = null;
let lock = false;
let moves = 0;
let sec = 0;
let timer = null;
let done = 0;
let best = null;

try { best = JSON.parse(localStorage.getItem("zoo-best")); } catch (e) {}
if (best) { $("b").textContent = best + " ход."; }

/* ---------- Звуки ---------- */
let ac;
function snd(freq, dur, type) {
  dur = dur || 0.12;
  type = type || "sine";
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const o = ac.createOscillator();
    const v = ac.createGain();
    o.type = type;
    o.frequency.value = freq;
    v.gain.value = 0.08;
    o.connect(v);
    v.connect(ac.destination);
    o.start();
    v.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
    o.stop(ac.currentTime + dur);
  } catch (e) {}
}

/* ---------- Плавающие звери на фоне ---------- */
const fl = $("fl");
for (let i = 0; i < 14; i++) {
  const s = document.createElement("i");
  s.textContent = ANIMALS[i % 12];
  s.style.left = Math.random() * 100 + "%";
  s.style.fontSize = 24 + Math.random() * 34 + "px";
  s.style.animationDuration = 12 + Math.random() * 16 + "s";
  s.style.animationDelay = -Math.random() * 20 + "s";
  fl.appendChild(s);
}

function fmt(s) {
  return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
}

/* ---------- Новая игра ---------- */
function start() {
  clearInterval(timer);
  timer = null;
  first = null;
  lock = false;
  moves = 0;
  sec = 0;
  done = 0;
  $("m").textContent = 0;
  $("t").textContent = "0:00";
  $("win").classList.remove("show");

  // 12 пар + 1 волшебная карта = 25 карточек
  const deck = ANIMALS.concat(ANIMALS, ["🔮"]).sort(function () { return Math.random() - 0.5; });

  grid.innerHTML = "";
  deck.forEach(function (animal) {
    const card = document.createElement("div");
    card.className = "c";
    card.dataset.a = animal;
    card.innerHTML = '<div class="f back"></div><div class="f front">' + animal + "</div>";
    card.onclick = function () { flip(card); };
    grid.appendChild(card);
  });
}

/* ---------- Переворот карточки ---------- */
function flip(card) {
  if (lock || card.classList.contains("open")) return;

  if (!timer) {
    timer = setInterval(function () {
      sec++;
      $("t").textContent = fmt(sec);
    }, 1000);
  }

  card.classList.add("open");
  snd(520);

  // Волшебная карта: показывает все карточки
  if (card.dataset.a === "🔮") {
    card.classList.add("magic", "done");
    done++;
    lock = true;
    snd(880, 0.4, "triangle");
    const hidden = Array.from(grid.children).filter(function (x) {
      return !x.classList.contains("open");
    });
    hidden.forEach(function (x) { x.classList.add("open"); });
    setTimeout(function () {
      hidden.forEach(function (x) { x.classList.remove("open"); });
      lock = false;
    }, 1600);
    return;
  }

  if (!first) {
    first = card;
    return;
  }

  moves++;
  $("m").textContent = moves;
  const a = first;
  const b = card;
  first = null;

  if (a.dataset.a === b.dataset.a) {
    // Пара найдена
    setTimeout(function () {
      a.classList.add("done");
      b.classList.add("done");
      snd(700, 0.2, "triangle");
      snd(990, 0.3, "triangle");
    }, 350);
    done += 2;
    if (done === 25) setTimeout(winGame, 900);
  } else {
    // Не совпало
    lock = true;
    setTimeout(function () {
      a.classList.add("bad");
      b.classList.add("bad");
    }, 450);
    setTimeout(function () {
      a.classList.remove("open", "bad");
      b.classList.remove("open", "bad");
      lock = false;
      snd(220, 0.2, "sawtooth");
    }, 1100);
  }
}

/* ---------- Победа ---------- */
function winGame() {
  clearInterval(timer);
  timer = null;
  let text = "Ходов: " + moves + ", время: " + fmt(sec);

  if (!best || moves < best) {
    best = moves;
    try { localStorage.setItem("zoo-best", JSON.stringify(best)); } catch (e) {}
    $("b").textContent = best + " ход.";
    text += "<br>🏆 Новый рекорд!";
  }

  $("wt").innerHTML = text;
  $("win").classList.add("show");

  [523, 659, 784, 1046].forEach(function (f, i) {
    setTimeout(function () { snd(f, 0.25, "triangle"); }, i * 130);
  });

  for (let i = 0; i < 40; i++) {
    const e = document.createElement("div");
    e.className = "conf";
    e.textContent = ANIMALS[i % 12];
    e.style.left = Math.random() * 100 + "vw";
    e.style.animationDuration = 2 + Math.random() * 2.5 + "s";
    e.style.animationDelay = Math.random() * 0.8 + "s";
    document.body.appendChild(e);
    setTimeout(function () { e.remove(); }, 5500);
  }
}

$("nw").onclick = start;
$("again").onclick = start;
start();
