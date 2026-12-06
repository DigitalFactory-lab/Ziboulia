const challenges = [
  ["flocon", "Le flocon de neige de 1987", "Vendez un flocon de neige de 1987 à un habitant du désert qui possède déjà tout. Quel est votre prix plancher ?", "Cherchez ce qui peut encore intéresser votre client et ce qui rend le flocon unique à ses yeux.", "Comment vous démarquer auprès d’un employeur qui a déjà reçu beaucoup de candidatures ?"],
  ["entonnoir", "L’entonnoir pour taupes voyageuses", "Un client vous demande à quoi sert un entonnoir pour taupes voyageuses. Inventez une histoire pour justifier son existence et son prix de 45 Arkanes.", "Racontez l’origine de l’objet et une situation précise où il a servi.", "Racontez une expérience concrète qui montre une de vos compétences."],
  ["confiture", "La confiture de silence", "Un client rapporte son pot de confiture de silence. Il le trouve trop bruyant. Faites en sorte qu’il reparte avec deux pots de plus.", "Écoutez sa critique, reformulez-la et cherchez une réponse qui tient compte de ce qu’il attendait.", "Comment répondriez-vous à un recruteur qui vous dit que vous manquez d’expérience ?"],
  ["girafe", "L’accessoire de la girafe ninja", "Inventez l’accessoire de mode indispensable à une girafe ninja et vendez-le-lui.", "Demandez-lui ce qu’elle recherche. A-t-elle besoin de discrétion, de rapidité ou d’un accessoire adapté à son long cou ?", "Comment adapteriez-vous votre présentation à un recruteur, à un employeur rencontré sur un salon ou à un conseiller ?"],
  ["boite", "La boîte au potentiel infini", "Vendez une boîte vide qui renferme un potentiel infini. Que dites-vous à votre client ?", "Posez une question ouverte et faites imaginer à votre client ce qu’il pourrait mettre dans la boîte.", "Comment valoriser votre potentiel lors d’une reconversion ou d’une recherche de premier emploi ?"],
  ["allumette", "L’allumette du cracheur de feu", "Vendez une allumette à un cracheur de feu du grand cirque de Ziboulia. Il utilise un briquet depuis des années.", "Anticipez son objection et trouvez une situation où votre allumette lui serait utile.", "Que pouvez-vous apporter à un employeur qui a déjà quelqu’un ou une solution en place ?"]
];

const get = id => document.getElementById(id);
const dialog = get("challenge");
const cards = get("cards");
const cardChime = get("card-chime");
const doorSpell = get("door-spell");
const doorbell = get("press-doorbell");
const timerStart = get("start");
const startLabel = timerStart.querySelector("span");
const startIcon = timerStart.querySelector(".glyph");
const watchFace = document.querySelector(".watch-face");
const drawButton = get("draw");
const drawLabel = drawButton.querySelector(".draw-label");
const resetDraws = get("reset-draws");
// Bump a version when an illustration file changes so browsers fetch the new one.
const artVersions = { flocon: "plaque-1987" };

// A challenge opened during the session belongs to a group: the draw skips it.
// The list survives a reload of the tab and starts empty in a new tab.
const drawStorageKey = "ziboulia-defis-attribues";
const attributed = new Set(readAttributed());

function readAttributed() {
  try {
    const saved = JSON.parse(sessionStorage.getItem(drawStorageKey) || "[]");
    return Array.isArray(saved)
      ? saved.filter(index => Number.isInteger(index) && index >= 0 && index < challenges.length)
      : [];
  } catch {
    return [];
  }
}

function saveAttributed() {
  try {
    sessionStorage.setItem(drawStorageKey, JSON.stringify([...attributed]));
  } catch {
    // Without storage the marks still last until the page is reloaded.
  }
}

function updateMarket() {
  cards.querySelectorAll(".card").forEach((card, index) => {
    const taken = attributed.has(index);
    card.classList.toggle("attributed", taken);
    card.querySelector(".card-stamp").hidden = !taken;
  });
  const allTaken = attributed.size === challenges.length;
  drawButton.disabled = allTaken;
  drawLabel.textContent = allTaken ? "Six défis attribués" : "Tirer un défi";
  resetDraws.hidden = attributed.size === 0;
}

function playChime(audio) {
  audio.currentTime = 0;
  audio.play().catch(error => {
    if (error.name !== "AbortError") audio.hidden = false;
  });
}

function openChallenge(index, drawn = false) {
  const [image, title, scene, tip, transfer] = challenges[index];
  dialog.querySelector(".card-face").replaceChildren(createArtwork(image, true));
  get("challenge-title").textContent = title;
  get("challenge-text").textContent = scene;
  get("challenge-tip").textContent = tip;
  get("challenge-transfer").textContent = transfer;
  dialog.querySelectorAll("details").forEach(detail => { detail.open = false; });
  dialog.classList.toggle("drawn", drawn);
  get("mission").hidden = drawn;
  get("show-mission").hidden = !drawn;
  dialog.scrollTop = 0;
  dialog.showModal();
  doorSpell.pause();
  playChime(cardChime);
  attributed.add(index);
  saveAttributed();
  updateMarket();
}

function createArtwork(image, expanded = false) {
  const illustration = document.createElement("img");
  illustration.src = `assets/${image}.webp${artVersions[image] ? `?v=${artVersions[image]}` : ""}`;
  illustration.alt = "";
  if (expanded) illustration.id = "challenge-image";
  else illustration.loading = "lazy";
  if (image !== "flocon" && image !== "allumette") return illustration;

  const artwork = document.createElement("span");
  artwork.className = `market-detail ${image}`;
  artwork.setAttribute("aria-hidden", "true");
  const detail = document.createElement("i");
  detail.className = "detail-window";
  artwork.append(illustration, detail);
  return artwork;
}

challenges.forEach(([image, title], index) => {
  const button = document.createElement("button");
  button.className = "card";
  const label = document.createElement("span");
  label.textContent = title;
  const stamp = document.createElement("b");
  stamp.className = "card-stamp";
  stamp.textContent = "Attribué";
  stamp.hidden = true;
  button.append(createArtwork(image), label, stamp);
  button.addEventListener("click", () => openChallenge(index));
  cards.append(button);
});
updateMarket();

drawButton.addEventListener("click", () => {
  const choices = challenges.map((_, index) => index).filter(index => !attributed.has(index));
  if (!choices.length) return;
  openChallenge(choices[Math.floor(Math.random() * choices.length)], true);
});
resetDraws.addEventListener("click", () => {
  attributed.clear();
  saveAttributed();
  updateMarket();
  drawButton.focus({ preventScroll: true });
});
get("show-mission").addEventListener("click", () => {
  get("mission").hidden = false;
  get("show-mission").hidden = true;
  get("challenge-title").focus({ preventScroll: true });
});

const prepClock = get("prep-clock");
const fate = get("fate");
const thunder = get("thunder");
let fateFallback;
function startFateScene() {
  clearTimeout(fateFallback);
  if (fate.open) fate.classList.add("casting");
}
thunder.addEventListener("playing", startFateScene);
get("fate-trigger").addEventListener("click", () => {
  fate.classList.remove("casting");
  fate.showModal();
  cardChime.pause();
  doorSpell.pause();
  thunder.currentTime = 0;
  // Start the visual sequence even if the sound is unavailable.
  fateFallback = setTimeout(startFateScene, 400);
  thunder.play().catch(error => {
    if (error.name !== "AbortError") startFateScene();
  });
});
// Facilitator shortcut: T (tonnerre) casts the spell from the market,
// so nobody has to find the hidden caption in front of the group.
document.addEventListener("keydown", event => {
  if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
  if (event.key.toLowerCase() !== "t") return;
  if (get("marche").hidden || document.querySelector("dialog[open]")) return;
  if (event.target.closest?.("input, textarea, select, [contenteditable]")) return;
  event.preventDefault();
  get("fate-trigger").click();
});
fate.addEventListener("close", () => {
  if (fate.open) return;
  clearTimeout(fateFallback);
  thunder.pause();
  fate.classList.remove("casting");
});

document.querySelectorAll(".prep-launch").forEach(button => {
  button.addEventListener("click", () => {
    if (dialog.open) dialog.close();
    prepClock.showModal();
    timerStart.focus({ preventScroll: true });
    // Fullscreen the document so the modal remains in the browser's top layer.
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen().then(() => {
        if (prepClock.open) prepClock.dataset.ownsFullscreen = "true";
        else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
      }).catch(() => {});
    }
  });
});
get("close-clock").addEventListener("click", () => prepClock.close());
prepClock.addEventListener("close", () => {
  if (prepClock.dataset.ownsFullscreen && document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
  delete prepClock.dataset.ownsFullscreen;
});

const fullDuration = 10 * 60 * 1000;
let remaining = fullDuration;
let deadline = 0;
let interval = 0;

function showTime() {
  const seconds = Math.ceil(remaining / 1000);
  watchFace.style.setProperty("--time-left", (seconds * 1000 / fullDuration * 360) + "deg");
  get("clock").textContent = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

function stopTimer() {
  startIcon.className = "glyph play";
  clearInterval(interval);
  interval = 0;
}

function tick() {
  remaining = Math.max(0, deadline - performance.now());
  showTime();
  if (remaining === 0) {
    stopTimer();
    startLabel.textContent = "Recommencer";
    get("timer-status").textContent = "La préparation est terminée.";
  }
}

timerStart.addEventListener("click", () => {
  if (interval) {
    tick();
    if (remaining === 0) return;
    stopTimer();
    startLabel.textContent = "Reprendre";
    return;
  }
  if (remaining === 0) remaining = fullDuration;
  get("timer-status").textContent = "";
  deadline = performance.now() + remaining;
  startIcon.className = "glyph pause";
  startLabel.textContent = "Mettre en pause";
  showTime();
  interval = setInterval(tick, 100);
});

get("reset").addEventListener("click", () => {
  stopTimer();
  remaining = fullDuration;
  startLabel.textContent = "Démarrer";
  get("timer-status").textContent = "";
  showTime();
});

const narration = get("narration");
doorbell.addEventListener("click", event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  playChime(doorSpell);
});
const caption = get("story-caption");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const merchantVideo = get("merchant-video");
const motionControl = get("merchant-motion");
const rulesClip = get("rules-clip");
const skipClip = get("skip-clip");
const prologue = get("prologue");

function updateMotionControl() {
  get("prologue").classList.toggle("still", merchantVideo.paused);
  motionControl.querySelector(".glyph").className = merchantVideo.paused ? "glyph play" : "glyph pause";
  motionControl.querySelector("span").textContent = merchantVideo.paused ? "Animer le portrait" : "Figer le portrait";
}

function playPortrait() {
  merchantVideo.play().catch(updateMotionControl);
}

let allowPortraitMotion = !reducedMotion.matches;

function applyMotionPreference() {
  if (!allowPortraitMotion || prologue.hidden) {
    merchantVideo.pause();
  } else {
    playPortrait();
  }
}

if (merchantVideo.canPlayType("video/mp4")) {
  motionControl.hidden = false;
  merchantVideo.addEventListener("play", updateMotionControl);
  merchantVideo.addEventListener("pause", updateMotionControl);
  merchantVideo.addEventListener("error", () => {
    motionControl.hidden = true;
    merchantVideo.removeAttribute("src");
    merchantVideo.load();
  }, { once: true });
  motionControl.addEventListener("click", () => {
    allowPortraitMotion = merchantVideo.paused;
    applyMotionPreference();
  });
  reducedMotion.addEventListener("change", () => {
    allowPortraitMotion = !reducedMotion.matches;
    applyMotionPreference();
  });
}

let activeLine = -1;
let spokenWords = [];

// Same split as the « marks » in story.js: spaces separate words,
// and a lone « ? » or « ! » stays glued to the word before it.
function captionWords(text) {
  return text.split(/\s+/).reduce((words, word) => {
    if (words.length && /^[?!:;»]+$/.test(word)) words[words.length - 1] += " " + word;
    else words.push(word);
    return words;
  }, []);
}

function showCue(cue) {
  const words = captionWords(cue.text);
  const marks = cue.marks?.length === words.length ? cue.marks : null;
  if (!marks) {
    caption.textContent = cue.text;
    spokenWords = [];
    return;
  }
  spokenWords = words.map((word, index) => {
    const span = document.createElement("span");
    span.className = "spoken-word";
    span.textContent = index < words.length - 1 ? word + " " : word;
    // The highlight sweeps a word in the time the narrator takes to say it.
    const next = marks[index + 1] ?? marks[index] + 0.45;
    span.style.setProperty("--sweep", `${Math.min(Math.max(next - marks[index], 0.12), 0.6).toFixed(2)}s`);
    return { span, at: marks[index] };
  });
  caption.replaceChildren(...spokenWords.map(word => word.span));
}

function updateSpokenWords() {
  const now = narration.currentTime;
  for (const word of spokenWords) word.span.classList.toggle("spoken", now >= word.at - 0.04);
}

function updateCaption() {
  const cueIndex = story.findLastIndex(cue => cue.start <= narration.currentTime);
  if (cueIndex < 0) return;
  if (cueIndex !== activeLine) {
    activeLine = cueIndex;
    showCue(story[cueIndex]);
    if (!reducedMotion.matches) {
      caption.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 260 });
    }
    get("enter-market").hidden = cueIndex !== story.length - 1;
  }
  updateSpokenWords();
}

// timeupdate fires only a few times per second: follow the voice frame by frame.
let captionFrame = 0;
function followNarration() {
  updateCaption();
  captionFrame = narration.paused ? 0 : requestAnimationFrame(followNarration);
}
narration.addEventListener("play", () => {
  cancelAnimationFrame(captionFrame);
  captionFrame = requestAnimationFrame(followNarration);
});

for (const cue of story) {
  const paragraph = document.createElement("p");
  paragraph.textContent = cue.text;
  get("transcript-lines").append(paragraph);
  if (cue.aside) {
    const aside = document.createElement("p");
    aside.textContent = get(cue.aside).textContent;
    get("transcript-lines").append(aside);
  }
}

function closeStory() {
  narration.pause();
  narration.currentTime = 0;
  get("conte").hidden = true;
  get("welcome").hidden = false;
}

get("listen").addEventListener("click", () => {
  doorSpell.pause();
  narration.currentTime = 0;
  get("welcome").hidden = true;
  get("conte").hidden = false;
  get("story-title").focus({ preventScroll: true });
  get("audio-status").textContent = "";
  updateCaption();
  narration.play().catch(() => {
    get("audio-status").textContent = "Utilisez le lecteur audio ou choisissez « Lire le texte ».";
  });
});

get("story-exit").addEventListener("click", () => {
  closeStory();
  get("listen").focus({ preventScroll: true });
});
get("transcript-open").addEventListener("click", () => {
  narration.pause();
  get("transcript").showModal();
});

narration.addEventListener("timeupdate", updateCaption);
narration.addEventListener("seeked", updateCaption);
// Keep each room directly linkable, including the anchors used by earlier versions.
const rooms = Array.from(document.querySelectorAll("main > section"));
const gameLinks = document.querySelectorAll(".gamebar a");
const skipLink = document.querySelector(".skip");

const rulesRoom = get("atelier");
let exitFade = null;
// The skull lands out of frame just before the picture ends: the glass breaks
// at 4.85 s. Its sound is part of the clip's own audio track, which runs on
// to 6.6 s, so it keeps ringing over the rules page. Being started by the
// click, it plays in every browser (a sound started later by script may be
// blocked, notably by Safari).
const pictureEnd = 5.0;   // last frame of the film
const glassAt = 4.85;     // the glass breaks off screen

function finishPicture() {
  if (!rulesClip.hidden && !prologue.hidden && rulesClip.currentTime >= pictureEnd) location.hash = "atelier";
}

// Follow the clip frame by frame (timeupdate is too coarse for a 5-second film).
function watchRulesClip() {
  if (rulesClip.hidden) return;
  dissolveIntoRules();
  finishPicture();
  if (!rulesClip.ended && rulesClip.requestVideoFrameCallback) rulesClip.requestVideoFrameCallback(watchRulesClip);
}

function closeRulesClip() {
  if (exitFade) {
    exitFade.cancel();
    exitFade = null;
    rulesRoom.hidden = true;
    rulesRoom.inert = false;
    prologue.classList.remove("leaving-rules");
    prologue.style.removeProperty("--clip-height");
  }
  rulesClip.hidden = true;
  skipClip.hidden = true;
  // Once the glass has broken, let its sound ring on over the rules page.
  if (rulesClip.currentTime < glassAt) rulesClip.pause();
  prologue.classList.remove("playing-rules");
  prologue.querySelector(".hero-inner").inert = false;
  motionControl.inert = false;
}

function finishRulesClip() {
  if (!rulesClip.hidden && !prologue.hidden) location.hash = "atelier";
}

function dissolveIntoRules() {
  if (exitFade || rulesClip.hidden || prologue.hidden || reducedMotion.matches) return;
  const remaining = pictureEnd - rulesClip.currentTime;
  if (!(remaining > 0 && remaining <= 0.45)) return; // let the throw be seen before the fade
  prologue.style.setProperty("--clip-height", prologue.offsetHeight + "px");
  prologue.classList.add("leaving-rules");
  rulesRoom.inert = true;
  rulesRoom.hidden = false;
  exitFade = prologue.animate([{ opacity: 1 }, { opacity: 0 }], {
    duration: remaining * 1000 / rulesClip.playbackRate, easing: "ease-in-out", fill: "forwards"
  });
}

rulesClip.addEventListener("timeupdate", () => {
  dissolveIntoRules();
  finishPicture();
});
rulesClip.addEventListener("ended", finishRulesClip);
rulesClip.addEventListener("error", finishRulesClip);
rulesClip.addEventListener("playing", () => {
  if (!rulesClip.hidden) prologue.classList.add("playing-rules");
});

function startRulesClip(event) {
  if (prologue.hidden || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  if (!rulesClip.hidden) return;
  if (!get("conte").hidden) closeStory();
  doorSpell.pause();
  prologue.querySelector(".hero-inner").inert = true;
  motionControl.inert = true;
  rulesClip.currentTime = 0;
  rulesClip.hidden = false;
  skipClip.hidden = false;
  skipClip.focus({ preventScroll: true });
  rulesClip.play().then(watchRulesClip).catch(error => {
    if (error.name !== "AbortError") finishRulesClip();
  });
}
document.querySelectorAll('.gamebar a[href="#atelier"], #welcome a[href="#atelier"]').forEach(link => {
  link.addEventListener("click", startRulesClip);
});

document.querySelector(".brand").addEventListener("click", () => {
  if (!rulesClip.hidden) {
    closeRulesClip();
    rulesClip.pause();
    applyMotionPreference();
  }
  if (!get("conte").hidden) {
    closeStory();
    get("listen").focus({ preventScroll: true });
  }
});
skipLink.addEventListener("click", event => {
  event.preventDefault();
  const room = rooms.find(section => !section.hidden);
  const heading = room === get("prologue") && !get("conte").hidden
    ? get("story-title") : room.querySelector("h1, h2");
  heading.tabIndex = -1;
  heading.focus();
});

function showRoom(moveFocus) {
  if (fate.open) fate.close();
  if (get("finale").open) get("finale").close();
  if (!rulesClip.hidden) closeRulesClip();
  const target = document.getElementById(location.hash.slice(1));
  const room = target?.closest("main > section") || (location.hash ? get("prologue") : get("seuil"));
  const atDoor = room === get("seuil");
  const enteringShop = moveFocus && room === prologue && document.body.classList.contains("at-door");
  document.body.classList.toggle("at-door", atDoor);
  if (atDoor) {
    doorSpell.pause();
    cardChime.pause();
  }
  if (room !== get("prologue") && !get("conte").hidden) closeStory();
  rooms.forEach(section => { section.hidden = section !== room; });
  // Load the clip as soon as the shop opens, so « Règles du jeu » starts it without waiting.
  if (room === prologue && rulesClip.preload !== "auto") rulesClip.preload = "auto";
  // Same for the closing film once the group reaches the debriefing.
  const finaleClip = get("finale-video");
  if (room.id === "debrief" && finaleClip.preload !== "auto") finaleClip.preload = "auto";
  prologue.classList.toggle("entering-shop", enteringShop);
  skipLink.hash = room.id;
  gameLinks.forEach(link => {
    if (link.hash === "#" + room.id) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  applyMotionPreference();
  if (target === get("pourquoi")) {
    target.scrollIntoView();
  } else {
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  if (moveFocus) {
    const focusTarget = atDoor ? doorbell : room.querySelector("h1, h2");
    if (!atDoor) focusTarget.tabIndex = -1;
    focusTarget.focus({ preventScroll: true });
  }
}
// Closing: the shop shuts for the night, then the engraved « Fin » with drifting sparks.
// A click, Échap or « Passer » leads on; closing the plaque returns to the debriefing.
const finale = get("finale");
const finaleVideo = get("finale-video");
const finaleSkip = get("finale-skip");
const leaveFinale = get("leave-finale");

function showFinaleEnd() {
  if (!finale.open || finale.classList.contains("ended")) return;
  finaleVideo.pause();
  finaleSkip.hidden = true;
  leaveFinale.hidden = false;
  finale.classList.add("ended");
  leaveFinale.focus({ preventScroll: true });
}

get("finale-launch").addEventListener("click", () => {
  narration.pause();
  doorSpell.pause();
  cardChime.pause();
  finale.classList.remove("ended");
  leaveFinale.hidden = true;
  finaleSkip.hidden = false;
  finale.showModal();
  finaleVideo.currentTime = 0;
  finaleVideo.play().catch(error => {
    if (error.name !== "AbortError") showFinaleEnd();
  });
});
finaleVideo.addEventListener("ended", showFinaleEnd);
finaleVideo.addEventListener("error", showFinaleEnd);
finaleSkip.addEventListener("click", showFinaleEnd);
finale.addEventListener("close", () => {
  finaleVideo.pause();
  finale.classList.remove("ended");
});

window.addEventListener("hashchange", () => showRoom(true));
showRoom(false);
