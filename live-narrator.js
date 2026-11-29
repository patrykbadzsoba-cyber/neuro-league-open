(() => {
  "use strict";
  const API = "https://openbmb-voxcpm-demo.hf.space";
  const audio = document.getElementById("liveAudio");
  const status = document.getElementById("liveStatus");
  const progressText = document.getElementById("liveProgressText");
  const progressBar = document.getElementById("liveProgressBar");
  const prologueButton = document.getElementById("livePrologue");
  const fullButton = document.getElementById("liveFullBook");
  const resumeButton = document.getElementById("liveResume");
  const speedSelect = document.getElementById("liveSpeed");
  if (!audio || !prologueButton || !fullButton) return;

  // Explicit second click is available when the browser blocks autoplay
  // after a long-running remote synthesis request.
  if (resumeButton) {
    resumeButton.hidden = true;
    resumeButton.addEventListener("click", () => {
      audio.play().then(() => {
        resumeButton.hidden = true;
        status.textContent = "Odtwarzanie — fragment " + (cursor + 1) + " z " + total;
      }).catch(error => {
        status.textContent = "Przeglądarka nadal blokuje odtwarzanie: " + (error.message || "kliknij ▶ w samym odtwarzaczu");
      });
    });
  }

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
        headers: { "Accept": "text/event-stream" },
        signal: controller.signal,
        credentials: "omit"
      });
      if (!response.ok) {
        throw new Error("Serwer lektora zwrócił HTTP " + response.status + ".");
      }
      if (!response.body) {
        throw new Error("Przeglądarka nie udostępniła strumienia odpowiedzi lektora.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder("utf-8");
      let buffer = "";

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true }).replace(/\r\n/g, "\n");

        let boundary;
        while ((boundary = buffer.indexOf("\n\n")) !== -1) {
          const eventBlock = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          const eventLine = eventBlock.split("\n").find(line => line.startsWith("event:"));
          const dataLines = eventBlock.split("\n").filter(line => line.startsWith("data:"));
          const eventName = eventLine ? eventLine.slice(6).trim() : "";
          const dataText = dataLines.map(line => line.slice(5).trim()).join("\n");

          if (eventName === "error") {
            let message = dataText || "Błąd publicznego silnika głosu.";
            try { message = JSON.parse(dataText); } catch (_) {}
            throw new Error(typeof message === "string" ? message : JSON.stringify(message));
          }

          if (eventName === "complete") {
            let payload;
            try { payload = JSON.parse(dataText); }
            catch (_) { throw new Error("Serwer zakończył syntezę, ale zwrócił nieczytelny wynik."); }

            const item = Array.isArray(payload) ? payload[0] : payload;
            let candidate = typeof item === "string"
              ? item
              : item && (item.url || item.path || (item.audio && (item.audio.url || item.audio.path)));

            if (!candidate) {
              throw new Error("Serwer zakończył syntezę, ale nie zwrócił pliku dźwiękowego.");
            }
            if (typeof candidate !== "string") {
              throw new Error("Serwer zwrócił nieobsługiwany format pliku dźwiękowego.");
            }
            if (/^https?:\/\//i.test(candidate)) return candidate;
            if (candidate.startsWith("/gradio_api/") || candidate.startsWith("/file=")) {
              return new URL(candidate, API).href;
            }
            if (candidate.startsWith("/")) {
              return new URL("/gradio_api/file=" + candidate, API).href;
            }
            return new URL("/gradio_api/file=" + candidate, API).href;
          }
        }
      }
      throw new Error("Połączenie zakończyło się, zanim lektor zwrócił nagranie.");
    } catch (error) {
      if (error && error.name === "AbortError") {
        throw new Error("Synteza trwała zbyt długo. Spróbuj ponownie za chwilę.");
      }
      throw error;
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
      mode: "cors",
      credentials: "omit",
      headers: {"Content-Type": "application/json", "Accept": "application/json"},
      body: JSON.stringify({data})
    });
    if (!response.ok) throw new Error("Nie można uruchomić publicznego silnika głosu (HTTP " + response.status + ").");
    const queued = await response.json();
    if (!queued.event_id) throw new Error("Silnik nie zwrócił identyfikatora zadania.");
    const remoteUrl = await getCompletedEvent(queued.event_id);
    // Play directly from the Space host. Fetching the MP3 as a Blob can be blocked
    // by cross-origin policy even though an HTML audio element can play it normally.
    return {url: remoteUrl};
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
    if (resumeButton) resumeButton.hidden = true;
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
          playing = false;
          status.textContent = "Nagranie gotowe. Kliknij ODTWÓRZ TERAZ.";
          if (resumeButton) resumeButton.hidden = false;
          progressText.textContent = "Przeglądarka wymaga osobnego kliknięcia, aby rozpocząć dźwięk.";
        }
        return;
      }
      if (finished && cursor >= total) {
        status.textContent = "Odtwarzanie zakończone.";
        progressText.textContent = "Gotowe. LIFE IS THE CENTER.";
        progressBar.style.width = "100%";
        if (resumeButton) resumeButton.hidden = true;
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
      const pump = () => {
        // The public demo applies a strict generation limit. Keep requests serial.
        while (!failed && inFlight < 1 && nextIndex < total) {
          const index = nextIndex++;
          inFlight++;
          requestAudio(parts[index].text, parts[index].title, null, "")
            .then(result => { ready.set(index, result.url); })
            .catch(error => {
              console.error("Błąd fragmentu audiobooka:", error);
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
      status.textContent = "Lektor nie odpowiedział: " + (error.message || "spróbuj ponownie później");
      progressText.textContent = "Sprawdź połączenie z internetem i spróbuj ponownie. Nie potrzebujesz logowania.";
      release();
    }
  }

  prologueButton.addEventListener("click", () => runNarration(false));
  fullButton.addEventListener("click", () => runNarration(true));
})();
