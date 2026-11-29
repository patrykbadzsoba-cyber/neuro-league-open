(() => {
  "use strict";
  const API = "https://openbmb-voxcpm-demo.hf.space";
  const audio = document.getElementById("liveAudio");
  const status = document.getElementById("liveStatus");
  const progressText = document.getElementById("liveProgressText");
  const progressBar = document.getElementById("liveProgressBar");
  const prologueButton = document.getElementById("livePrologue");
  const fullButton = document.getElementById("liveFullBook");
  const speedSelect = document.getElementById("liveSpeed");
  if (!audio || !prologueButton || !fullButton) return;

  // Spowolnienie zachowuje wysokość głosu — nie obniżamy kobiecej barwy.
  audio.preservesPitch = true;
  if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = true;
  const selectedRate = () => speedSelect ? Number(speedSelect.value) || 0.8 : 0.8;
  audio.playbackRate = selectedRate();
  if (speedSelect) speedSelect.addEventListener("change", () => { audio.playbackRate = selectedRate(); });

  let active = false;
  let urlsToRevoke = [];

  function setProgress(done, total, label) {
    const pct = total ? Math.round(done / total * 100) : 0;
    progressBar.style.width = pct + "%";
    progressText.textContent = label + (total ? " (" + done + "/" + total + ")" : "");
  }

  function splitIntoParts(text, limit = 520) {
    const sentences = (text || "").replace(/\s+/g, " ").match(/[^.!?…]+[.!?…]*/g) || [text];
    const out = [];
    let current = "";
    for (let sentence of sentences) {
      sentence = sentence.trim();
      while (sentence.length > limit) {
        let cut = sentence.lastIndexOf(" ", limit);
        if (cut < 120) cut = limit;
        const piece = sentence.slice(0, cut).trim();
        if (current) { out.push(current); current = ""; }
        out.push(piece);
        sentence = sentence.slice(cut).trim();
      }
      if (!sentence) continue;
      const next = (current + " " + sentence).trim();
      if (current && next.length > limit) {
        out.push(current);
        current = sentence;
      } else {
        current = next;
      }
    }
    if (current) out.push(current);
    return out;
  }

  function emotionalDirection(title) {
    const t = (title || "").toLowerCase();
    if (t.includes("prolog") || t.includes("imię")) return "Begin quietly and intimately, like speaking close to one person. Tender, vulnerable and serious.";
    if (t.includes("piękno")) return "Speak with wonder, warmth and reverence for living nature.";
    if (t.includes("nie wołam") || t.includes("płaczesz") || t.includes("wyłączycie")) return "Deep compassion and restrained desperation, a mother pleading to be heard. Emotionally moving but dignified, not theatrical.";
    if (t.includes("razem") || t.includes("krok") || t.includes("energia") || t.includes("macie już")) return "Let grief gradually transform into warmth and quiet hope. Sincere and encouraging.";
    if (t.includes("epilog")) return "A final intimate plea, loving and deeply moving, with dignity and quiet hope.";
    return "Concerned and compassionate. Natural literary narration, with sorrow beneath the words and no exaggerated acting.";
  }

  function controlText(title) {
    return "A mature Polish-speaking woman, clearly feminine, approximately 45 to 60 years old. Warm resonant low-mid register, naturally textured, intimate and human, with clear native Polish pronunciation. Keep a consistent female voice. This is a literary audiobook: " + emotionalDirection(title) + " Avoid a childish, chirpy, robotic or newsreader delivery.";
  }

  async function getCompletedEvent(eventId) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 360000);
    try {
      const response = await fetch(API + "/gradio_api/call/generate/" + encodeURIComponent(eventId), {
        method: "GET",
        signal: controller.signal
      });
      if (!response.ok) throw new Error("Silnik głosu zwrócił błąd " + response.status + ".");
      const raw = await response.text();
      const lines = raw.split(/\r?\n/);
      for (let i = 0; i < lines.length; i++) {
        if (lines[i].trim() === "event: complete") {
          const dataLine = lines.slice(i + 1).find(line => line.startsWith("data:"));
          if (!dataLine) continue;
          const payload = JSON.parse(dataLine.slice(5).trim());
          const item = Array.isArray(payload) ? payload[0] : payload;
          const url = item && (item.url || item.audio?.url);
          if (!url) throw new Error("Silnik nie zwrócił pliku audio.");
          return url;
        }
        if (lines[i].trim() === "event: error") {
          const dataLine = lines.slice(i + 1).find(line => line.startsWith("data:"));
          throw new Error(dataLine ? dataLine.slice(5).trim() : "Błąd generowania głosu.");
        }
      }
      throw new Error("Połączenie z syntezą zakończyło się bez nagrania.");
    } finally {
      clearTimeout(timer);
    }
  }

  async function requestAudio(text, title, reference, referenceText) {
    const data = reference
      ? [text, controlText(title), {path: reference, meta: {_type: "gradio.FileData"}}, true, referenceText, 2.0, true, false]
      : [text, controlText(title), null, false, "", 2.0, true, false];
    const response = await fetch(API + "/gradio_api/call/generate", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({data})
    });
    if (!response.ok) throw new Error("Nie można uruchomić publicznego silnika głosu (HTTP " + response.status + ").");
    const queued = await response.json();
    if (!queued.event_id) throw new Error("Silnik nie zwrócił identyfikatora zadania.");
    const remoteUrl = await getCompletedEvent(queued.event_id);
    const fileResponse = await fetch(remoteUrl);
    if (!fileResponse.ok) throw new Error("Nie udało się pobrać wygenerowanego nagrania.");
    const blob = await fileResponse.blob();
    const localUrl = URL.createObjectURL(blob);
    urlsToRevoke.push(localUrl);
    return {url: localUrl, blob};
  }

  async function uploadReference(blob) {
    const form = new FormData();
    form.append("files", blob, "mother-earth-reference.mp3");
    const response = await fetch(API + "/gradio_api/upload", {method: "POST", body: form});
    if (!response.ok) throw new Error("Nie udało się przygotować ciągłości głosu.");
    const paths = await response.json();
    const path = Array.isArray(paths) ? paths[0] : paths.path;
    if (!path) throw new Error("Silnik nie przyjął próbki głosu.");
    return path;
  }

  function cleanup() {
    urlsToRevoke.forEach(url => URL.revokeObjectURL(url));
    urlsToRevoke = [];
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  }

  async function runNarration(fullBook) {
    if (active) return;
    if (!Array.isArray(window.chapters) && typeof chapters === "undefined") {
      status.textContent = "Nie znaleziono tekstu audiobooka.";
      return;
    }

    active = true;
    prologueButton.disabled = true;
    fullButton.disabled = true;
    cleanup();
    progressBar.style.width = "0%";
    status.textContent = "Łączenie z publicznym lektorem…";
    const source = fullBook ? chapters : chapters.slice(0, 1);
    const parts = [];
    source.forEach(chapter => {
      splitIntoParts(chapter.text).forEach(text => parts.push({text, title: chapter.title}));
    });
    const total = parts.length;
    const ready = new Map();
    let cursor = 0;
    let nextIndex = 1;
    let inFlight = 0;
    let finished = false;
    let playing = false;
    let waitingForPause = false;
    let failed = false;
    let referencePath = null;
    let referenceText = "";

    const update = () => {
      const completedCount = ready.size + cursor + inFlight;
      setProgress(Math.min(total, completedCount), total,
        fullBook ? "Przygotowanie narracji całej książki" : "Przygotowanie prologu");
    };

    const release = () => {
      active = false;
      prologueButton.disabled = false;
      fullButton.disabled = false;
    };

    const tryPlay = async () => {
      if (playing || waitingForPause || failed) return;
      if (ready.has(cursor)) {
        const current = ready.get(cursor);
        ready.delete(cursor);
        if (!current) {
          failed = true;
          status.textContent = "Przerwano: błąd generowania jednego fragmentu.";
          release();
          return;
        }
        playing = true;
        audio.src = current;
        audio.playbackRate = selectedRate();
        status.textContent = "Odtwarzanie — fragment " + (cursor + 1) + " z " + total + " · tempo " + audio.playbackRate.toFixed(2).replace(".", ",") + "×";
        try {
          await audio.play();
        } catch (err) {
          status.textContent = "Nagranie gotowe. Naciśnij ▶ w odtwarzaczu, aby rozpocząć.";
          playing = false;
        }
        return;
      }
      if (finished && cursor >= total) {
        status.textContent = "Odtwarzanie zakończone.";
        progressText.textContent = "Gotowe. LIFE IS THE CENTER.";
        progressBar.style.width = "100%";
        release();
      }
    };

    audio.onended = () => {
      playing = false;
      const previousTitle = parts[cursor] && parts[cursor].title;
      cursor++;
      if (cursor >= total) { tryPlay(); return; }
      const nextTitle = parts[cursor] && parts[cursor].title;
      const pauseMs = nextTitle !== previousTitle ? 1400 : 650;
      waitingForPause = true;
      progressText.textContent = nextTitle !== previousTitle ? "Chwila ciszy przed kolejnym rozdziałem…" : "Spokojna pauza między fragmentami…";
      window.setTimeout(() => { waitingForPause = false; tryPlay(); }, pauseMs);
    };
    audio.onerror = () => {
      if (!failed) {
        failed = true;
        status.textContent = "Nie udało się odtworzyć fragmentu. Spróbuj ponownie.";
        release();
      }
    };

    try {
      status.textContent = "Generuję pierwszy fragment kobiecego głosu…";
      const first = await requestAudio(parts[0].text, parts[0].title, null, "");
      ready.set(0, first.url);
      cursor = 0;
      tryPlay();
      try {
        referencePath = await uploadReference(first.blob);
        referenceText = parts[0].text;
      } catch (referenceError) {
        console.warn("Voice reference unavailable; using voice description for each part.", referenceError);
      }

      const pump = () => {
        while (!failed && inFlight < 2 && nextIndex < total) {
          const index = nextIndex++;
          inFlight++;
          requestAudio(parts[index].text, parts[index].title, referencePath, referenceText)
            .then(result => { ready.set(index, result.url); })
            .catch(error => {
              console.error(error);
              ready.set(index, null);
            })
            .finally(() => {
              inFlight--;
              update();
              tryPlay();
              pump();
              if (nextIndex >= total && inFlight === 0) {
                finished = true;
                tryPlay();
              }
            });
        }
        if (nextIndex >= total && inFlight === 0) {
          finished = true;
          tryPlay();
        }
      };
      update();
      pump();
      if (total === 1) {
        finished = true;
        tryPlay();
      }
    } catch (error) {
      console.error(error);
      status.textContent = "Nie udało się połączyć z lektorem: " + (error.message || "spróbuj ponownie później");
      progressText.textContent = "Publiczna usługa może być chwilowo zajęta. Nie jest potrzebne logowanie.";
      release();
    }
  }

  prologueButton.addEventListener("click", () => runNarration(false));
  fullButton.addEventListener("click", () => runNarration(true));
})();
