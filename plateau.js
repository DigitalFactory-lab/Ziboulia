// La traversée de Ziboulia : jeu de plateau pour les binômes qui attendent
// pendant que l'un d'eux tourne sa scène au Rapidmooc.
// Utilise « challenges », « get », « attributed » et « cardChime » de app.js.

(() => {
  const last = 36;
  const columns = 9;
  const hop = 240;
  const storageKey = "ziboulia-plateau";
  const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const teamsInfo = {
    flocon: { name: "Le flocon", color: "#9fd3e6" },
    entonnoir: { name: "L’entonnoir", color: "#d7955a" },
    confiture: { name: "La confiture", color: "#e8c45e" },
    girafe: { name: "La girafe", color: "#62b672" },
    boite: { name: "La boîte", color: "#f1e7cf" },
    allumette: { name: "L’allumette", color: "#e5603d" }
  };
  const teamOrder = challenges.map(([image]) => image);

  // Cases spéciales. « up » et « down » emmènent directement à une autre case.
  const squares = {
    1: { type: "start", label: "Le quai", icon: "g-walk" },
    3: { type: "question" }, 5: { type: "etal" }, 6: { type: "up", to: 15 }, 8: { type: "sort" },
    10: { type: "etal" }, 13: { type: "question" }, 14: { type: "sort" }, 16: { type: "etal" },
    18: { type: "up", to: 25 }, 19: { type: "sort" }, 21: { type: "etal" }, 23: { type: "down", to: 12 },
    24: { type: "question" }, 26: { type: "sort" }, 27: { type: "etal" }, 29: { type: "nap" },
    30: { type: "question" }, 32: { type: "etal" }, 33: { type: "down", to: 28 }, 34: { type: "sort" },
    36: { type: "finish", label: "Le comptoir", icon: "g-crown" }
  };
  const kinds = {
    etal: { label: "Étal", icon: "voices" },
    question: { label: "Question", icon: "g-question" },
    sort: { label: "Coup du sort", icon: "g-bolt" },
    up: { label: "Dirigeable", icon: "g-up" },
    down: { label: "Toboggan", icon: "g-down" },
    nap: { label: "Sieste", icon: "g-bed" }
  };

  const etals = [
    "Vendez au groupe l’objet le plus proche de vous.",
    "Trouvez trois usages inattendus pour une chaussette orpheline.",
    "Présentez votre binôme comme la plus belle merveille du marché.",
    "Convainquez le groupe que le lundi est le meilleur jour de la semaine.",
    "Un client hésite devant un parapluie troué. Rassurez-le.",
    "Donnez une seule bonne raison de passer ses vacances à Ziboulia. Une phrase, pas plus.",
    "Faites deviner un métier au groupe sans prononcer son nom.",
    "Vendez une minute de silence au groupe… sans dire un mot.",
    "Expliquez à quoi sert un Arkane à quelqu’un qui n’en a jamais vu.",
    "Inventez le slogan de la boutique du marchand.",
    "Défendez l’idée que la confiture de silence est trop bruyante.",
    "Faites l’éloge de l’équipe de votre choix. C’est elle qui juge si c’est réussi.",
    "Racontez le meilleur achat de votre vie.",
    "Décrivez votre petit-déjeuner comme un trésor rare.",
    "Le groupe choisit un objet de la pièce. Vendez-le sans préparation.",
    "Convainquez le groupe d’échanger son goûter contre trois Arkanes.",
    "Présentez la météo de Ziboulia comme à la télévision.",
    "Vendez un ticket pour la prochaine traversée en dirigeable."
  ];
  const questions = [
    ["Combien vaut un Arkane ?", "3,7 éclats de rire."],
    ["Que peut-on s’offrir avec douze Arkanes ?", "La chaussette gauche d’une licorne."],
    ["Au-dessus de quoi flotte l’archipel de Ziboulia ?", "Un océan de confiture violette."],
    ["De quelle année date le flocon de neige du marchand ?", "1987."],
    ["Pour qui l’entonnoir du marchand a-t-il été fabriqué ?", "Pour les taupes voyageuses."],
    ["Avec quoi moule-t-on les Arkanes ?", "De la poussière de rêves recyclés."],
    ["Que reproche-t-on à la confiture de silence ?", "D’être trop bruyante."],
    ["Combien de temps le marchand a-t-il pour convaincre ?", "Deux minutes."],
    ["À qui faut-il vendre l’allumette ?", "À un cracheur de feu du grand cirque de Ziboulia."],
    ["Combien coûte l’entonnoir pour taupes voyageuses ?", "45 Arkanes."],
    ["À qui faut-il vendre le flocon de neige de 1987 ?", "À un habitant du désert qui possède déjà tout."],
    ["Que fait la clochette quand un client entre ?", "Elle tinte."],
    ["Que contient la boîte au potentiel infini ?", "Rien… donc tout ce qu’on peut imaginer."],
    ["Quel animal a besoin d’un accessoire de ninja ?", "La girafe."]
  ];
  const fates = [
    { text: "Un dirigeable vous prend à son bord.", effect: "move", value: 3, result: "Avancez de 3 cases." },
    { text: "Une taupe voyageuse a creusé sous vos pieds.", effect: "move", value: -2, result: "Reculez de 2 cases." },
    { text: "Vous trouvez un Arkane dans la poussière de rêves.", effect: "again", result: "Rejouez !" },
    { text: "Le flocon de 1987 fond dans votre poche. Vous le cherchez partout.", effect: "skip", result: "Passez votre prochain tour." },
    { text: "La clochette tinte : tout le marché se presse au comptoir.", effect: "all", value: 1, result: "Toutes les équipes avancent d’une case." },
    { text: "La marée de confiture monte, sauf sous vos pieds.", effect: "others", value: -1, result: "Les autres équipes reculent d’une case." },
    { text: "La girafe ninja vous pousse en avant, très discrètement.", effect: "move", value: 2, result: "Avancez de 2 cases." },
    { text: "Le vent de Ziboulia tourne.", effect: "move", value: -3, result: "Reculez de 3 cases." },
    { text: "Le cracheur de feu vous éclaire le chemin.", effect: "move", value: 1, result: "Avancez d’une case." },
    { text: "Échange de comptoir avec l’équipe juste devant vous.", effect: "swap", result: "Vous prenez sa place, elle prend la vôtre." },
    { text: "Un client paie en éclats de rire. Faites rire le groupe !", effect: "move", value: 2, result: "Avancez de 2 cases." },
    { text: "Vous vous arrêtez pour écouter le conte du marchand.", effect: "move", value: -1, result: "Reculez d’une case." }
  ];

  const board = get("plateau-board");
  const squareList = get("plateau-squares");
  const lines = get("plateau-lines");
  const pawnLayer = get("plateau-pawns");
  const setup = get("plateau-setup");
  const game = get("plateau-game");
  const choice = get("plateau-choice");
  const startButton = get("plateau-start");
  const rollButton = get("plateau-roll");
  const die = get("plateau-die");
  const statusLine = get("plateau-status");
  const teamList = get("plateau-teams");
  const soundButton = get("plateau-sound");
  const newButton = get("plateau-new");
  const card = get("plateau-card");
  const panel = document.querySelector(".plateau-panel");
  const helpButton = get("plateau-help");
  const howto = get("plateau-howto");
  const fanfare = get("plateau-fanfare");

  let state = load();
  let busy = false;
  let picked = new Set();

  const sleep = ms => new Promise(resolve => setTimeout(resolve, lessMotion.matches ? 0 : ms));
  const shuffled = length => {
    const list = Array.from({ length }, (_, index) => index);
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  };

  function load() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) || "null");
      if (saved && Array.isArray(saved.teams) && saved.teams.every(team => teamsInfo[team.id])) return saved;
    } catch {
      // Une sauvegarde illisible repart d'une partie neuve.
    }
    return { teams: [], turn: 0, finished: 0, decks: {}, sound: true };
  }

  function save() {
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // Sans stockage, la partie dure jusqu'au rechargement de la page.
    }
  }

  function draw(deck, size) {
    if (!state.decks[deck]?.length) state.decks[deck] = shuffled(size);
    const index = state.decks[deck].shift();
    save();
    return index;
  }

  // ----- Plateau -----

  function cell(number) {
    const row = Math.floor((number - 1) / columns);
    const step = (number - 1) % columns;
    return { row: 4 - row, column: row % 2 ? columns - step : step + 1 };
  }

  function buildBoard() {
    for (let number = 1; number <= last; number++) {
      const info = squares[number];
      const kind = info && kinds[info.type];
      const item = document.createElement("li");
      const { row, column } = cell(number);
      item.className = `plateau-square ${info ? "is-" + info.type : ""}`;
      item.style.gridRow = row;
      item.style.gridColumn = column;
      item.dataset.number = number;
      const label = info?.label || kind?.label || "";
      const target = info?.to ? ` vers la case ${info.to}` : "";
      item.setAttribute("aria-label", `Case ${number}${label ? " : " + label + target : ""}`);
      item.innerHTML = `<span class="plateau-number">${number}</span>` +
        (info ? `<i class="glyph ${info.icon || kind.icon}" aria-hidden="true"></i><span class="plateau-label">${label}${info.to ? ` <b>${info.to}</b>` : ""}</span>` : "");
      squareList.append(item);
    }
  }

  function centre(number) {
    const square = squareList.children[number - 1];
    return { x: square.offsetLeft + square.offsetWidth / 2, y: square.offsetTop + square.offsetHeight / 2, size: square.offsetWidth };
  }

  function drawLines() {
    if (!board.offsetWidth) return;
    const width = board.clientWidth;
    const height = board.clientHeight;
    lines.setAttribute("viewBox", `0 0 ${width} ${height}`);
    const points = Array.from({ length: last }, (_, index) => centre(index + 1));
    lines.innerHTML = `<polyline points="${points.map(point => `${point.x},${point.y}`).join(" ")}" />`;
    placePawns(false);
  }

  // ----- Pions -----

  function pawnFor(team) {
    let pawn = pawnLayer.querySelector(`[data-team="${team.id}"]`);
    if (!pawn) {
      pawn = document.createElement("span");
      pawn.className = "plateau-pawn";
      pawn.dataset.team = team.id;
      pawn.style.setProperty("--ring", teamsInfo[team.id].color);
      pawn.style.backgroundImage = `url("assets/pions/${team.id}.webp")`;
      pawnLayer.append(pawn);
    }
    return pawn;
  }

  function placePawns(animate = true) {
    if (!board.offsetWidth) return;
    pawnLayer.querySelectorAll(".plateau-pawn").forEach(pawn => {
      if (!state.teams.some(team => team.id === pawn.dataset.team)) pawn.remove();
    });
    const groups = {};
    for (const team of state.teams) (groups[team.pos] ||= []).push(team);
    for (const [number, group] of Object.entries(groups)) {
      const spot = centre(Number(number));
      group.forEach((team, index) => {
        const pawn = pawnFor(team);
        const angle = (index / group.length) * Math.PI * 2 - Math.PI / 2;
        const spread = group.length > 1 ? spot.size * 0.22 : 0;
        pawn.style.setProperty("--size", `${Math.round(spot.size * (group.length > 2 ? 0.42 : 0.5))}px`);
        pawn.classList.toggle("no-glide", !animate);
        pawn.style.left = `${spot.x + Math.cos(angle) * spread}px`;
        pawn.style.top = `${spot.y + Math.sin(angle) * spread}px`;
        pawn.classList.toggle("is-away", team.away);
        pawn.classList.toggle("is-current", team === current() && !team.finishedRank);
        pawn.classList.toggle("is-finished", Boolean(team.finishedRank));
      });
    }
  }

  // ----- Tours -----

  function current() {
    return state.teams[state.turn];
  }

  function playing(team) {
    return !team.finishedRank;
  }

  async function walk(team, steps, flying = false) {
    const target = Math.min(last, Math.max(1, team.pos + steps));
    if (flying || lessMotion.matches) {
      team.pos = target;
      pawnLayer.classList.toggle("flying", flying);
      placePawns(!lessMotion.matches);
      await sleep(flying ? 900 : 0);
      pawnLayer.classList.remove("flying");
      return;
    }
    const direction = Math.sign(target - team.pos);
    while (team.pos !== target) {
      team.pos += direction;
      placePawns();
      await sleep(hop);
    }
  }

  async function rollDie() {
    let face = 1;
    die.classList.add("rolling");
    for (let i = 0; i < 9 && !lessMotion.matches; i++) {
      face = 1 + Math.floor(Math.random() * 6);
      die.dataset.face = face;
      await sleep(70 + i * 12);
    }
    face = 1 + Math.floor(Math.random() * 6);
    die.dataset.face = face;
    die.classList.remove("rolling");
    return face;
  }

  function say(text) {
    statusLine.textContent = text;
  }

  async function playTurn() {
    if (busy || !state.teams.length) return;
    const team = current();
    if (!team || !playing(team) || team.away) return nextTurn();
    busy = true;
    rollButton.disabled = true;
    const name = teamsInfo[team.id].name;
    const face = await rollDie();
    say(`${name} fait ${face}.`);
    await walk(team, face);
    let again = false;
    if (team.pos >= last) {
      await reachCounter(team);
    } else {
      again = await resolve(team);
    }
    save();
    busy = false;
    if (again && playing(team)) {
      say(`${name} rejoue.`);
      updatePanel();
    } else {
      nextTurn();
    }
    if (!rollButton.disabled) rollButton.focus({ preventScroll: true });
  }

  function nextTurn() {
    const active = state.teams.filter(team => playing(team));
    if (active.length <= 1 && state.finished > 0) return endGame();
    for (let tries = 0; tries < state.teams.length * 2; tries++) {
      state.turn = (state.turn + 1) % state.teams.length;
      const team = current();
      if (!playing(team) || team.away) continue;
      if (team.skip > 0) {
        team.skip -= 1;
        say(`${teamsInfo[team.id].name} passe son tour.`);
        continue;
      }
      break;
    }
    save();
    updatePanel();
  }

  async function reachCounter(team) {
    state.finished += 1;
    team.finishedRank = state.finished;
    team.pos = last;
    placePawns();
    const name = teamsInfo[team.id].name;
    say(`${name} atteint le comptoir !`);
    if (state.sound) {
      fanfare.currentTime = 0;
      fanfare.play().catch(() => {});
    }
    const others = state.teams.filter(other => playing(other)).length;
    await showCard({
      kind: team.finishedRank === 1 ? "Victoire" : `${team.finishedRank}ᵉ place`,
      icon: "g-crown",
      tone: "finish",
      title: team.finishedRank === 1 ? `${name} atteint le comptoir en premier !` : `${name} atteint le comptoir.`,
      text: team.finishedRank === 1
        ? "Le marchand lui remet la clé de la boutique."
        : "Le marchand lui sert une tasse de confiture de silence.",
      actions: [{ id: "ok", label: others > 1 ? "Continuer pour les places suivantes" : "Voir le classement", primary: true }]
    });
  }

  async function endGame() {
    updatePanel();
    const ranking = [...state.teams].sort((a, b) => (a.finishedRank || 99) - (b.finishedRank || 99) || b.pos - a.pos);
    rollButton.disabled = true;
    say("La traversée est terminée.");
    const choiceMade = await showCard({
      kind: "Fin de la traversée",
      icon: "g-trophy",
      tone: "finish",
      title: "Le classement",
      list: ranking.map((team, index) => `${index + 1}. ${teamsInfo[team.id].name}`),
      actions: [{ id: "new", label: "Nouvelle partie", primary: true }, { id: "stay", label: "Regarder le plateau" }]
    });
    if (choiceMade === "new") resetGame();
  }

  // ----- Cases spéciales -----

  async function resolve(team) {
    const info = squares[team.pos];
    if (!info) return false;
    const name = teamsInfo[team.id].name;
    if (info.type === "up" || info.type === "down") {
      await showCard({
        kind: kinds[info.type].label, icon: kinds[info.type].icon, tone: info.type,
        title: info.type === "up" ? "Un dirigeable passe au-dessus du quai !" : "Toboggan de confiture !",
        text: info.type === "up" ? `${name} monte à bord jusqu’à la case ${info.to}.` : `${name} glisse jusqu’à la case ${info.to}.`,
        actions: [{ id: "ok", label: info.type === "up" ? "Embarquer" : "Glisser", primary: true }]
      });
      await walk(team, info.to - team.pos, true);
      say(`${name} arrive case ${team.pos}.`);
      return false;
    }
    if (info.type === "nap") {
      team.skip = (team.skip || 0) + 1;
      await showCard({
        kind: "Sieste", icon: "g-bed", tone: "nap",
        title: "La sieste du marchand",
        text: `Le marchand dort dans son fauteuil. ${name} attend son réveil : passez votre prochain tour.`,
        actions: [{ id: "ok", label: "Chut…", primary: true }]
      });
      return false;
    }
    if (info.type === "etal") {
      const text = etals[draw("etal", etals.length)];
      const verdict = await showCard({
        kind: `Étal · ${name}`, icon: "voices", tone: "etal",
        title: text,
        text: `${name} a 30 secondes pour convaincre. Le groupe décide.`,
        timer: 30,
        actions: [
          { id: "yes", label: "Convaincant ! Avancez de 2", primary: true },
          { id: "no", label: "Pas cette fois" }
        ]
      });
      if (verdict === "yes") {
        say(`${name} a convaincu le marché : 2 cases de plus.`);
        await moveBy(team, 2);
      } else {
        say(`${name} reste sur place.`);
      }
      return false;
    }
    if (info.type === "question") {
      const [question, answer] = questions[draw("question", questions.length)];
      const verdict = await showCard({
        kind: `Question · ${name}`, icon: "g-question", tone: "question",
        title: question,
        text: "Les autres équipes peuvent souffler… mais pas trop fort.",
        answer,
        actions: [
          { id: "yes", label: "Bonne réponse : avancez d’une case", primary: true },
          { id: "no", label: "Raté" }
        ]
      });
      if (verdict === "yes") await moveBy(team, 1);
      return false;
    }
    if (info.type === "sort") {
      const fate = fates[draw("sort", fates.length)];
      await showCard({
        kind: `Coup du sort · ${name}`, icon: "g-bolt", tone: "sort",
        title: fate.text,
        text: fate.result,
        actions: [{ id: "ok", label: "Que le sort s’accomplisse", primary: true }]
      });
      return applyFate(team, fate);
    }
    return false;
  }

  // Les déplacements dus aux cartes suivent les dirigeables et les toboggans,
  // mais ne déclenchent pas d'autre carte.
  async function moveBy(team, steps) {
    await walk(team, steps);
    if (team.pos >= last) return reachCounter(team);
    const info = squares[team.pos];
    if (info?.to) {
      say(`${teamsInfo[team.id].name} prend ${info.type === "up" ? "le dirigeable" : "le toboggan"} jusqu’à la case ${info.to}.`);
      await sleep(350);
      await walk(team, info.to - team.pos, true);
    }
  }

  async function applyFate(team, fate) {
    const name = teamsInfo[team.id].name;
    if (fate.effect === "move") await moveBy(team, fate.value);
    if (fate.effect === "again") return true;
    if (fate.effect === "skip") team.skip = (team.skip || 0) + 1;
    if (fate.effect === "all" || fate.effect === "others") {
      for (const other of state.teams) {
        if (!playing(other) || (fate.effect === "others" && other === team)) continue;
        other.pos = Math.min(last - 1, Math.max(1, other.pos + fate.value));
      }
      placePawns();
      await sleep(500);
    }
    if (fate.effect === "swap") {
      const ahead = state.teams
        .filter(other => other !== team && playing(other) && other.pos > team.pos)
        .sort((a, b) => a.pos - b.pos)[0];
      if (ahead) {
        [ahead.pos, team.pos] = [team.pos, ahead.pos];
        placePawns();
        say(`${name} échange sa place avec ${teamsInfo[ahead.id].name}.`);
        await sleep(600);
      } else {
        say(`Personne devant ${name} : le marchand lui offre une case.`);
        await moveBy(team, 1);
      }
    }
    return false;
  }

  // ----- Carte d'événement -----

  let settle = null;
  let countdown = 0;

  function showCard({ kind, icon, tone, title, text = "", answer = "", timer = 0, list = null, rules = null, actions }) {
    return new Promise(done => {
      settle = done;
      card.className = `plateau-card tone-${tone}`;
      get("plateau-card-kind").textContent = kind;
      get("plateau-card-icon").className = `glyph ${icon}`;
      get("plateau-card-title").textContent = title;
      const body = get("plateau-card-text");
      body.replaceChildren();
      if (rules) {
        const rulesList = document.createElement("ul");
        rulesList.className = "plateau-card-rules";
        rulesList.innerHTML = rules;
        body.append(rulesList);
      } else if (list) {
        const ranking = document.createElement("ol");
        ranking.className = "plateau-ranking";
        for (const line of list) {
          const item = document.createElement("li");
          item.textContent = line.replace(/^\d+\.\s/, "");
          ranking.append(item);
        }
        body.append(ranking);
      } else {
        body.textContent = text;
      }
      const answerLine = get("plateau-card-answer");
      answerLine.hidden = true;
      answerLine.textContent = answer;
      const clock = get("plateau-card-timer");
      clock.hidden = true;
      clearInterval(countdown);
      const row = get("plateau-card-actions");
      row.replaceChildren();
      if (timer) row.append(cardButton("Top chrono · 30 s", "g-clock", false, () => startClock(timer)));
      if (answer) {
        row.append(cardButton("Afficher la réponse", "g-eye", false, event => {
          answerLine.hidden = false;
          event.currentTarget.remove();
        }));
      }
      for (const action of actions) {
        row.append(cardButton(action.label, null, action.primary, () => card.close(action.id)));
      }
      if (state.sound && typeof cardChime !== "undefined") {
        cardChime.currentTime = 0;
        cardChime.play().catch(() => {});
      }
      card.returnValue = "";
      card.showModal();
      row.querySelector(".is-primary")?.focus({ preventScroll: true });
    });
  }

  function cardButton(label, icon, primary, onClick) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = primary ? "is-primary" : "secondary";
    if (icon) {
      const glyph = document.createElement("i");
      glyph.className = `glyph ${icon}`;
      glyph.setAttribute("aria-hidden", "true");
      button.append(glyph);
    }
    button.append(label);
    button.addEventListener("click", onClick);
    return button;
  }

  function startClock(seconds) {
    const clock = get("plateau-card-timer");
    let left = seconds;
    clock.hidden = false;
    clock.textContent = left;
    clock.classList.remove("is-over");
    clearInterval(countdown);
    countdown = setInterval(() => {
      left -= 1;
      clock.textContent = Math.max(left, 0);
      if (left <= 0) {
        clearInterval(countdown);
        clock.textContent = "Temps écoulé";
        clock.classList.add("is-over");
      }
    }, 1000);
  }

  card.addEventListener("close", () => {
    clearInterval(countdown);
    const done = settle;
    settle = null;
    done?.(card.returnValue || "none");
  });
  // Changer de pièce ferme la carte sans effet.
  window.addEventListener("hashchange", () => {
    if (card.open) card.close();
  });

  // ----- Panneau -----

  function updatePanel() {
    const started = state.teams.length > 0;
    setup.hidden = started;
    game.hidden = !started;
    newButton.hidden = !started;
    // En partie, les règles passent dans une carte pour laisser la place au tour de jeu.
    panel.classList.toggle("is-playing", started);
    howto.hidden = started;
    helpButton.hidden = !started;
    if (!started) return renderChoice();
    const team = current();
    const info = teamsInfo[team.id];
    get("plateau-now-name").textContent = info.name;
    const mini = get("plateau-now-pawn");
    mini.style.backgroundImage = `url("assets/pions/${team.id}.webp")`;
    mini.style.setProperty("--ring", info.color);
    const over = state.teams.filter(other => playing(other)).length <= 1 && state.finished > 0;
    const everyoneAway = state.teams.every(other => !playing(other) || other.away);
    rollButton.disabled = busy || over || everyoneAway || team.away;
    const allAwayMessage = "Toutes les équipes sont au tournage.";
    if (everyoneAway && !over) say(allAwayMessage);
    else if (statusLine.textContent === allAwayMessage) say(`${info.name}, à vous de lancer le dé.`);
    teamList.replaceChildren(...state.teams.map(renderTeam));
    placePawns();
  }

  function renderTeam(team) {
    const info = teamsInfo[team.id];
    const item = document.createElement("li");
    item.className = "plateau-team";
    item.classList.toggle("is-current", team === current() && playing(team));
    item.classList.toggle("is-away", team.away);
    const mini = document.createElement("span");
    mini.className = "plateau-pawn-mini";
    mini.style.backgroundImage = `url("assets/pions/${team.id}.webp")`;
    mini.style.setProperty("--ring", info.color);
    mini.setAttribute("aria-hidden", "true");
    const name = document.createElement("span");
    name.className = "plateau-team-name";
    name.textContent = info.name;
    const where = document.createElement("span");
    where.className = "plateau-team-where";
    where.textContent = team.finishedRank ? `${team.finishedRank === 1 ? "1ʳᵉ" : team.finishedRank + "ᵉ"} au comptoir`
      : team.away ? "Au tournage" : `Case ${team.pos}${team.skip ? " · passe un tour" : ""}`;
    item.append(mini, name, where);
    if (!team.finishedRank) {
      const away = document.createElement("button");
      away.type = "button";
      away.className = "plateau-away";
      away.setAttribute("aria-pressed", String(Boolean(team.away)));
      away.setAttribute("aria-label", `${info.name} : ${team.away ? "revient du tournage" : "part au tournage"}`);
      away.title = team.away ? "Revenu du tournage" : "Part au tournage";
      away.innerHTML = '<i class="glyph g-video" aria-hidden="true"></i>';
      away.addEventListener("click", () => {
        team.away = !team.away;
        save();
        if (!busy && (current().away || !playing(current()))) nextTurn();
        else updatePanel();
      });
      item.append(away);
    }
    return item;
  }

  function renderChoice() {
    if (!choice.children.length) {
      for (const id of teamOrder) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "plateau-pick";
        button.dataset.team = id;
        button.style.setProperty("--ring", teamsInfo[id].color);
        button.innerHTML = `<span class="plateau-pawn-mini" style="background-image:url('assets/pions/${id}.webp')" aria-hidden="true"></span><span>${teamsInfo[id].name}</span>`;
        button.addEventListener("click", () => {
          if (picked.has(id)) picked.delete(id);
          else picked.add(id);
          renderChoice();
        });
        choice.append(button);
      }
    }
    // Les défis déjà attribués au marché donnent les équipes en jeu.
    if (!picked.size && typeof attributed !== "undefined") {
      for (const index of attributed) picked.add(challenges[index][0]);
    }
    choice.querySelectorAll(".plateau-pick").forEach(button => {
      button.setAttribute("aria-pressed", String(picked.has(button.dataset.team)));
    });
    startButton.disabled = picked.size < 2;
    startButton.lastElementChild.textContent = picked.size < 2 ? "Choisissez au moins 2 équipes" : "Commencer la traversée";
  }

  function startGame() {
    const ids = teamOrder.filter(id => picked.has(id));
    state = {
      teams: ids.map(id => ({ id, pos: 1, away: false, skip: 0, finishedRank: 0 })),
      turn: Math.floor(Math.random() * ids.length),
      finished: 0,
      decks: {},
      sound: state.sound
    };
    save();
    pawnLayer.replaceChildren();
    die.dataset.face = 1;
    say(`Le dé désigne ${teamsInfo[current().id].name} pour commencer.`);
    updatePanel();
    placePawns(false);
    rollButton.focus({ preventScroll: true });
  }

  function resetGame() {
    picked = new Set(state.teams.map(team => team.id));
    state = { teams: [], turn: 0, finished: 0, decks: {}, sound: state.sound };
    save();
    pawnLayer.replaceChildren();
    say("");
    updatePanel();
  }

  let confirmTimer = 0;
  newButton.addEventListener("click", () => {
    const label = newButton.querySelector("span");
    if (!newButton.classList.contains("confirm")) {
      newButton.classList.add("confirm");
      label.textContent = "Effacer la partie ? Touchez encore";
      confirmTimer = setTimeout(() => {
        newButton.classList.remove("confirm");
        label.textContent = "Nouvelle partie";
      }, 4000);
      return;
    }
    clearTimeout(confirmTimer);
    newButton.classList.remove("confirm");
    label.textContent = "Nouvelle partie";
    resetGame();
  });

  function updateSound() {
    soundButton.setAttribute("aria-pressed", String(state.sound));
    soundButton.querySelector(".glyph").className = `glyph ${state.sound ? "g-volume" : "g-mute"}`;
    soundButton.querySelector("span").textContent = state.sound ? "Son activé" : "Son coupé";
  }
  soundButton.addEventListener("click", () => {
    state.sound = !state.sound;
    save();
    updateSound();
  });

  helpButton.addEventListener("click", () => {
    if (busy || card.open) return;
    showCard({
      kind: "Comment jouer ?", icon: "g-question", tone: "question",
      title: "La traversée de Ziboulia",
      rules: get("plateau-rules").innerHTML,
      actions: [{ id: "ok", label: "Compris", primary: true }]
    });
  });

  startButton.addEventListener("click", startGame);
  rollButton.addEventListener("click", playTurn);

  buildBoard();
  updateSound();
  updatePanel();
  new ResizeObserver(drawLines).observe(board);
  window.addEventListener("hashchange", () => {
    if (location.hash === "#plateau") {
      renderChoice();
      requestAnimationFrame(drawLines);
    }
  });
  if (location.hash === "#plateau") requestAnimationFrame(drawLines);
})();
