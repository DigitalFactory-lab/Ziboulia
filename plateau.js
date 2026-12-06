// La traversée de Ziboulia : jeu de plateau pour le groupe qui attend
// pendant qu'un binôme tourne sa scène au Rapidmooc.
// Deux grandes équipes, deux pions : un binôme qui part tourner quitte
// simplement son équipe le temps de l'enregistrement.
// Utilise « get » et « cardChime » de app.js.

(() => {
  const last = 36;
  const columns = 9;
  const hop = 240;
  const storageKey = "ziboulia-plateau-equipes";
  const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");

  // Les noms sont au pluriel : les messages s'accordent avec eux.
  const teamsInfo = {
    flocon: { name: "Les Flocons", lower: "les Flocons", of: "des Flocons", color: "#9fd3e6" },
    allumette: { name: "Les Allumettes", lower: "les Allumettes", of: "des Allumettes", color: "#e5603d" }
  };
  const teamOrder = ["flocon", "allumette"];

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
    "Présentez votre équipe comme la plus belle merveille du marché.",
    "Convainquez le groupe que le lundi est le meilleur jour de la semaine.",
    "Un client hésite devant un parapluie troué. Rassurez-le.",
    "Donnez une seule bonne raison de passer ses vacances à Ziboulia. Une phrase, pas plus.",
    "Faites deviner un métier au groupe sans prononcer son nom.",
    "Vendez une minute de silence au groupe… sans dire un mot.",
    "Expliquez à quoi sert un Arkane à quelqu’un qui n’en a jamais vu.",
    "Inventez le slogan de la boutique du marchand.",
    "Défendez l’idée que la confiture de silence est trop bruyante.",
    "Faites l’éloge de l’équipe adverse. Elle seule juge si c’est réussi.",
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
    { text: "La clochette tinte : tout le marché se presse au comptoir.", effect: "all", value: 1, result: "Les deux équipes avancent d’une case." },
    { text: "La marée de confiture monte, sauf sous vos pieds.", effect: "others", value: -1, result: "L’autre équipe recule d’une case." },
    { text: "La girafe ninja vous pousse en avant, très discrètement.", effect: "move", value: 2, result: "Avancez de 2 cases." },
    { text: "Le vent de Ziboulia tourne.", effect: "move", value: -3, result: "Reculez de 3 cases." },
    { text: "Le cracheur de feu vous éclaire le chemin.", effect: "move", value: 1, result: "Avancez d’une case." },
    { text: "Échange de comptoir avec l’autre équipe.", effect: "swap", result: "Si elle est devant vous, vous prenez sa place et elle prend la vôtre." },
    { text: "Un client paie en éclats de rire. Faites rire le groupe !", effect: "move", value: 2, result: "Avancez de 2 cases." },
    { text: "Vous vous arrêtez pour écouter le conte du marchand.", effect: "move", value: -1, result: "Reculez d’une case." }
  ];

  const board = get("plateau-board");
  const squareList = get("plateau-squares");
  const lines = get("plateau-lines");
  const pawnLayer = get("plateau-pawns");
  const setup = get("plateau-setup");
  const game = get("plateau-game");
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
    return { teams: [], turn: 0, winner: "", decks: {}, sound: true };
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
        pawn.classList.toggle("is-current", team === current() && !state.winner);
        pawn.classList.toggle("is-finished", team.id === state.winner);
      });
    }
  }

  // ----- Tours -----

  function current() {
    return state.teams[state.turn];
  }

  function other(team) {
    return state.teams.find(each => each !== team);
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
    if (busy || !state.teams.length || state.winner) return;
    const team = current();
    busy = true;
    rollButton.disabled = true;
    const name = teamsInfo[team.id].name;
    const face = await rollDie();
    say(`${name} font ${face}.`);
    await walk(team, face);
    let again = false;
    if (team.pos >= last) {
      reachCounter(team);
    } else {
      again = await resolve(team);
    }
    save();
    busy = false;
    if (state.winner) return endGame();
    if (again) {
      say(`${name} rejouent.`);
      updatePanel();
    } else {
      nextTurn();
    }
    if (!rollButton.disabled) rollButton.focus({ preventScroll: true });
  }

  // Une équipe qui passe son tour laisse l'autre rejouer.
  function nextTurn() {
    state.turn = (state.turn + 1) % state.teams.length;
    const team = current();
    if (team.skip > 0) {
      team.skip -= 1;
      say(`${teamsInfo[team.id].name} passent leur tour.`);
      state.turn = (state.turn + 1) % state.teams.length;
    }
    save();
    updatePanel();
  }

  // La première équipe au comptoir gagne : la partie s'arrête là.
  function reachCounter(team) {
    state.winner = team.id;
    team.pos = last;
    placePawns();
    say(`${teamsInfo[team.id].name} atteignent le comptoir !`);
    if (state.sound) {
      fanfare.currentTime = 0;
      fanfare.play().catch(() => {});
    }
  }

  async function endGame() {
    updatePanel();
    const winner = state.teams.find(team => team.id === state.winner);
    const loser = other(winner);
    const choiceMade = await showCard({
      kind: "Victoire",
      icon: "g-crown",
      tone: "finish",
      title: `${teamsInfo[winner.id].name} atteignent le comptoir en premier !`,
      text: `Le marchand leur remet la clé de la boutique. ${teamsInfo[loser.id].name} repartent avec une tasse de confiture de silence.`,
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
        text: info.type === "up" ? `${name} montent à bord jusqu’à la case ${info.to}.` : `${name} glissent jusqu’à la case ${info.to}.`,
        actions: [{ id: "ok", label: info.type === "up" ? "Embarquer" : "Glisser", primary: true }]
      });
      await walk(team, info.to - team.pos, true);
      say(`${name} arrivent case ${team.pos}.`);
      return false;
    }
    if (info.type === "nap") {
      team.skip = (team.skip || 0) + 1;
      await showCard({
        kind: "Sieste", icon: "g-bed", tone: "nap",
        title: "La sieste du marchand",
        text: `Le marchand dort dans son fauteuil. ${name} attendent son réveil : passez votre prochain tour.`,
        actions: [{ id: "ok", label: "Chut…", primary: true }]
      });
      return false;
    }
    if (info.type === "etal") {
      const text = etals[draw("etal", etals.length)];
      const verdict = await showCard({
        kind: `Étal · ${name}`, icon: "voices", tone: "etal",
        title: text,
        text: `Quelqu’un ${teamsInfo[team.id].of} qui n’a pas encore parlé relève le défi : 30 secondes. ${teamsInfo[other(team).id].name} jugent, et disent pourquoi.`,
        timer: 30,
        actions: [
          { id: "yes", label: "Convaincant ! Avancez de 2", primary: true },
          { id: "no", label: "Pas cette fois" }
        ]
      });
      if (verdict === "yes") {
        say(`${name} ont convaincu le marché : 2 cases de plus.`);
        await moveBy(team, 2);
      } else {
        say(`${name} restent sur place.`);
      }
      return false;
    }
    if (info.type === "question") {
      const [question, answer] = questions[draw("question", questions.length)];
      const verdict = await showCard({
        kind: `Question · ${name}`, icon: "g-question", tone: "question",
        title: question,
        text: "L’équipe se concerte, puis une seule voix répond.",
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
      say(`${teamsInfo[team.id].name} prennent ${info.type === "up" ? "le dirigeable" : "le toboggan"} jusqu’à la case ${info.to}.`);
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
      for (const each of state.teams) {
        if (fate.effect === "others" && each === team) continue;
        each.pos = Math.min(last - 1, Math.max(1, each.pos + fate.value));
      }
      placePawns();
      await sleep(500);
    }
    if (fate.effect === "swap") {
      const rival = other(team);
      if (rival.pos > team.pos) {
        [rival.pos, team.pos] = [team.pos, rival.pos];
        placePawns();
        say(`${name} échangent leur place avec ${teamsInfo[rival.id].lower}.`);
        await sleep(600);
      } else {
        say(`${name} sont déjà devant : le marchand leur offre une case.`);
        await moveBy(team, 1);
      }
    }
    return false;
  }

  // ----- Carte d'événement -----

  let settle = null;
  let countdown = 0;

  function showCard({ kind, icon, tone, title, text = "", answer = "", timer = 0, rules = null, actions }) {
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
    if (!started) return;
    const team = state.winner ? state.teams.find(each => each.id === state.winner) : current();
    const info = teamsInfo[team.id];
    get("plateau-now-label").textContent = state.winner ? "Victoire" : "À vous de jouer";
    get("plateau-now-name").textContent = info.name;
    const mini = get("plateau-now-pawn");
    mini.style.backgroundImage = `url("assets/pions/${team.id}.webp")`;
    mini.style.setProperty("--ring", info.color);
    rollButton.disabled = busy || Boolean(state.winner);
    if (state.winner && !busy) say(`${info.name} ont gagné la traversée.`);
    teamList.replaceChildren(...state.teams.map(renderTeam));
    placePawns();
  }

  function renderTeam(team) {
    const info = teamsInfo[team.id];
    const item = document.createElement("li");
    item.className = "plateau-team";
    item.classList.toggle("is-current", team === current() && !state.winner);
    item.classList.toggle("is-winner", team.id === state.winner);
    item.style.setProperty("--ring", info.color);
    const mini = document.createElement("span");
    mini.className = "plateau-pawn-mini";
    mini.style.backgroundImage = `url("assets/pions/${team.id}.webp")`;
    mini.setAttribute("aria-hidden", "true");
    const body = document.createElement("span");
    body.className = "plateau-team-body";
    const name = document.createElement("span");
    name.className = "plateau-team-name";
    name.textContent = info.name;
    const track = document.createElement("span");
    track.className = "plateau-team-track";
    track.setAttribute("aria-hidden", "true");
    track.style.setProperty("--progress", `${((team.pos - 1) / (last - 1)) * 100}%`);
    body.append(name, track);
    const where = document.createElement("span");
    where.className = "plateau-team-where";
    where.textContent = team.id === state.winner ? "Au comptoir"
      : `Case ${team.pos}${team.skip ? " · passe un tour" : ""}`;
    item.append(mini, body, where);
    return item;
  }

  function startGame() {
    state = {
      teams: teamOrder.map(id => ({ id, pos: 1, skip: 0 })),
      turn: Math.floor(Math.random() * teamOrder.length),
      winner: "",
      decks: {},
      sound: state.sound
    };
    save();
    pawnLayer.replaceChildren();
    die.dataset.face = 1;
    say(`Le dé désigne ${teamsInfo[current().id].lower} pour commencer.`);
    updatePanel();
    placePawns(false);
    rollButton.focus({ preventScroll: true });
  }

  function resetGame() {
    state = { teams: [], turn: 0, winner: "", decks: {}, sound: state.sound };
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
    if (location.hash === "#plateau") requestAnimationFrame(drawLines);
  });
  if (location.hash === "#plateau") requestAnimationFrame(drawLines);
})();
