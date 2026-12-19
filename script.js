const pairs = [
    {
        emoji: "🌐",
        name: "HTML",
        concept: "Estrutura da página",
    },
    {
        emoji: "🎨",
        name: "CSS",
        concept: "Visual e estilo",
    },
    {
        emoji: "⚡",
        name: "JavaScript",
        concept: "Lógica e interação",
    },
    {
        emoji: "🐍",
        name: "Python",
        concept: "Linguagem de programação",
    },
    {
        emoji: "🗄️",
        name: "SQL",
        concept: "Banco de dados",
    },
    {
        emoji: "🐙",
        name: "GitHub",
        concept: "Código e colaboração",
    },
    {
        emoji: "☕",
        name: "Java",
        concept: "Linguagem de programação",
    },
    {
        emoji: "🔌",
        name: "API",
        concept: "Integração entre sistemas",
    },
    {
        emoji: "🔥",
        name: "Flask",
        concept: "Framework web",
    },
    {
        emoji: "🤖",
        name: "Automação",
        concept: "Tarefas por código",
    },
    {
        emoji: "📊",
        name: "CRUD",
        concept: "Gerenciar dados",
    },
    {
        emoji: "🔐",
        name: "Login",
        concept: "Autenticação",
    },
];

const game = document.getElementById("game"),
    timeEl = document.getElementById("time"),
    movesEl = document.getElementById("moves"),
    bestEl = document.getElementById("best"),
    message = document.getElementById("message"),
    difficulty = document.getElementById("difficulty"),
    modal = document.getElementById("modal"),
    modalTitle = document.getElementById("modalTitle"),
    modalText = document.getElementById("modalText"),
    finalTime = document.getElementById("finalTime"),
    finalMoves = document.getElementById("finalMoves"),
    scoresEl = document.getElementById("scores"),
    playerName = document.getElementById("playerName"),
    modalName = document.getElementById("modalName");

let first = null,
    second = null,
    locked = false,
    moves = 0,
    seconds = 0,
    matches = 0,
    timer = null,
    started = false,
    totalPairs = 8;

let pendingScore = null;

function shuffle(a) {
    return [...a].sort(() => Math.random() - 0.5);
}

function key() {
    return "starlingArcade_" + difficulty.value;
}

function readScores() {
    try {
        return JSON.parse(localStorage.getItem(key()) || "[]");
    } catch {
        return [];
    }
}

function writeScores(scores) {
    localStorage.setItem(key(), JSON.stringify(scores.slice(0, 5)));
}

function updateBest() {
    const scores = readScores();
    bestEl.textContent = scores.length ? scores[0].time + "s" : "--";
}

function renderScores() {
    const scores = readScores();
    if (!scores.length) {
        scoresEl.innerHTML =
            '<div class="empty-score">Nenhum recorde ainda. Seja o primeiro a entrar no Hall da Fama!</div>';
        return;
    }
    scoresEl.innerHTML = scores
        .map(
            (s, i) => `
    <div class="score-row">
      <div class="rank">${["🥇", "🥈", "🥉"][i] || "#" + (i + 1)}</div>
      <div class="player">${escapeHTML(s.name)}</div>
      <div class="score-muted">${s.moves} tent.</div>
      <div class="score-time">${s.time}s</div>
    </div>`,
        )
        .join("");
}

function escapeHTML(text) {
    return String(text).replace(
        /[&<>"']/g,
        (c) =>
            ({
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;",
            })[c],
    );
}

function isTopFive(time, mv) {
    const scores = readScores();
    return (
        scores.length < 5 ||
        time < scores[4].time ||
        (time === scores[4].time && mv < scores[4].moves)
    );
}

function saveArcadeScore(name, time, mv) {
    name =
        (name || "PLAYER").trim().toUpperCase().replace(/\s+/g, " ").slice(0, 12) ||
        "PLAYER";
    const scores = readScores();
    scores.push({
        name,
        time,
        moves: mv,
    });
    scores.sort((a, b) => a.time - b.time || a.moves - b.moves);
    writeScores(scores);
    updateBest();
    renderScores();
}

function startTimer() {
    if (started) return;
    started = true;
    timer = setInterval(() => {
        seconds++;
        timeEl.textContent = seconds;
    }, 1000);
}

function stopTimer() {
    clearInterval(timer);
    timer = null;
}

function card(item) {
    const el = document.createElement("button");
    el.className = "card";
    el.innerHTML = `<div class="card-inner">
 <div class="face back"><div class="star">✦</div><div class="mini">STARLING</div></div>
 <div class="face front"><div class="emoji">${item.emoji}</div>
 <div class="name">${item.name}</div><div class="concept">${item.concept}</div></div></div>`;
    el.onclick = () => flip(el, item);
    return el;
}

function flip(el, item) {
    if (
        locked ||
        el.classList.contains("flipped") ||
        el.classList.contains("matched")
    )
        return;
    startTimer();
    el.classList.add("flipped");
    if (!first) {
        first = {
            el,
            item,
        };
        return;
    }
    second = {
        el,
        item,
    };
    moves++;
    movesEl.textContent = moves;
    locked = true;
    if (first.item.name === second.item.name) {
        first.el.classList.add("matched");
        second.el.classList.add("matched");
        matches++;
        message.textContent = "✨ Par encontrado!";
        reset();
        if (matches === totalPairs) finish();
    } else {
        message.textContent = "🧠 Memorize essa posição...";
        setTimeout(() => {
            first.el.classList.remove("flipped");
            second.el.classList.remove("flipped");
            reset();
        }, 700);
    }
}

function reset() {
    first = null;
    second = null;
    locked = false;
}

function finish() {
    stopTimer();
    pendingScore = {
        time: seconds,
        moves,
    };
    finalTime.textContent = seconds + "s";
    finalMoves.textContent = moves;
    const top = isTopFive(seconds, moves);
    const old = readScores()[0];
    if (!old || seconds < old.time) bestEl.textContent = seconds + "s";
    modalTitle.textContent = top ? "🏆 ENTRADA NO HALL!" : "🎉 PARABÉNS!";
    modalText.textContent = top
        ? `Você terminou em ${seconds}s. Registre seu nome para entrar no Top 5 da Starling.`
        : `Você encontrou todos os ${totalPairs} pares. Tente baixar seu tempo e entrar no ranking!`;
    document.getElementById("modalNameForm").style.display = top
        ? "flex"
        : "none";
    modal.classList.add("show");
    if (top) {
        modalName.value = "";
        setTimeout(() => modalName.focus(), 100);
    }
}

function savePending(name) {
    if (!pendingScore) return;
    saveArcadeScore(name, pendingScore.time, pendingScore.moves);
    pendingScore = null;
    modal.classList.remove("show");
    message.textContent = "🏆 Recorde registrado no Hall da Fama!";
}

function newGame() {
    stopTimer();
    first = second = null;
    locked = false;
    moves = seconds = matches = 0;
    started = false;
    timeEl.textContent = "0";
    movesEl.textContent = "0";
    message.textContent = "Encontre todos os pares para vencer!";
    totalPairs =
        difficulty.value === "easy" ? 6 : difficulty.value === "medium" ? 8 : 12;
    updateBest();
    renderScores();
    const chosen = shuffle(pairs).slice(0, totalPairs),
        deck = shuffle([...chosen, ...chosen]);
    game.innerHTML = "";
    deck.forEach((x) => game.appendChild(card(x)));
    game.style.gridTemplateColumns =
        totalPairs === 12 ? "repeat(6,1fr)" : "repeat(4,1fr)";
}
document.getElementById("newGame").onclick = newGame;
document.getElementById("again").onclick = () => {
    modal.classList.remove("show");
    newGame();
};
document.getElementById("saveScore").onclick = () =>
    saveArcadeScore(playerName.value, seconds, moves);
document.getElementById("modalSave").onclick = () =>
    savePending(modalName.value);
playerName.addEventListener("keydown", (e) => {
    if (e.key === "Enter") document.getElementById("saveScore").click();
});
modalName.addEventListener("keydown", (e) => {
    if (e.key === "Enter") document.getElementById("modalSave").click();
});
modal.onclick = (e) => {
    if (e.target === modal) modal.classList.remove("show");
};
difficulty.onchange = newGame;
newGame();