const ACCESS_KEY = "b2e70621-4648-4346-adfa-4e9f35b180b7";

/* Keep interactions in this file so the page works without any animation libraries. */
(() => {
  const root = document.documentElement;
  const body = document.body;
  let accentColor = getComputedStyle(root).getPropertyValue("--accent").trim();
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const themeButton = document.querySelector(".theme-toggle");
  const menuButton = document.querySelector(".menu-toggle");
  const navLinks = document.querySelector(".nav-links");
  const header = document.querySelector(".site-header");
  const progressBar = document.querySelector(".scroll-progress");
  const contactForm = document.querySelector("#contact-form");
  const contactFormStatus = document.querySelector("#contact-form-status");

  // Restore the saved color theme, then keep the toggle's accessible label in sync.
  try {
    const savedTheme = window.localStorage.getItem("netra-portfolio-theme");
    if (savedTheme === "dark" || savedTheme === "light") root.dataset.theme = savedTheme;
  } catch (error) {
    console.warn("Theme preference could not be restored from local storage.", error);
  }

  const syncThemeButton = () => {
    const darkMode = root.dataset.theme === "dark";
    accentColor = getComputedStyle(root).getPropertyValue("--accent").trim();
    themeButton.setAttribute("aria-label", darkMode ? "Switch to light mode" : "Switch to dark mode");
    themeButton.querySelector("svg").innerHTML = darkMode
      ? '<path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z"></path>'
      : '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"></path>';
  };
  syncThemeButton();
  themeButton.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    syncThemeButton();
    try {
      window.localStorage.setItem("netra-portfolio-theme", root.dataset.theme);
    } catch (error) {
      console.warn("Theme preference could not be saved to local storage.", error);
    }
  });

  // Mobile navigation closes after a selection, Escape, or a switch back to desktop.
  const closeMenu = () => {
    navLinks.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation menu");
  };
  menuButton.addEventListener("click", () => {
    const opening = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(opening));
    menuButton.setAttribute("aria-label", opening ? "Close navigation menu" : "Open navigation menu");
    navLinks.classList.toggle("is-open", opening);
  });
  navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 600) closeMenu();
  });
  document.querySelector("#year").textContent = String(new Date().getFullYear());
  document.querySelectorAll(".project-link").forEach((link) => {
    const destination = link.getAttribute("href") || "";
    link.hidden = !destination.trim();
  });

  contactForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;

    const accessKey = ACCESS_KEY.trim();
    if (!accessKey || !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(accessKey)) {
      contactFormStatus.dataset.state = "error";
      contactFormStatus.textContent = "Contact form is not set up yet";
      return;
    }

    const submitButton = contactForm.querySelector('button[type="submit"]');
    const submitLabel = submitButton.querySelector(".submit-label");
    const formData = new FormData(contactForm);
    formData.set("access_key", accessKey);
    formData.set("subject", "New message from my portfolio");
    submitButton.disabled = true;
    submitLabel.textContent = "Sending...";
    contactFormStatus.dataset.state = "sending";
    contactFormStatus.textContent = "Sending...";

    try {
      const response = await fetch("https://api.web3forms.com/submit", { method: "POST", body: formData });
      const result = await response.json();
      if (response.ok && result.success === true) {
        contactForm.reset();
        contactFormStatus.dataset.state = "success";
        contactFormStatus.textContent = "Thanks! Your message has been sent.";
      } else {
        contactFormStatus.dataset.state = "error";
        contactFormStatus.textContent = typeof result.message === "string" && result.message.trim()
          ? result.message
          : "Your message could not be sent. Please try again.";
      }
    } catch (error) {
      console.error("Web3Forms contact submission failed.", error);
      contactFormStatus.dataset.state = "error";
      contactFormStatus.textContent = "Your message could not be sent. Please try again.";
    } finally {
      submitButton.disabled = false;
      submitLabel.textContent = "Send message";
    }
  });

  // The progress bar and directional navbar respond to actual (Lenis-synced) scroll.
  let previousScroll = window.scrollY;
  let scrollQueued = false;
  const updateScrollUi = () => {
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.transform = `scaleX(${maxScroll > 0 ? window.scrollY / maxScroll : 0})`;
    const currentScroll = window.scrollY;
    if (currentScroll < 40 || currentScroll < previousScroll - 2) header.classList.remove("is-hidden");
    else if (currentScroll > previousScroll + 3 && currentScroll > 100 && !navLinks.classList.contains("is-open")) {
      header.classList.add("is-hidden");
    }
    previousScroll = currentScroll;
    scrollQueued = false;
  };
  window.addEventListener("scroll", () => {
    if (!scrollQueued) {
      window.requestAnimationFrame(updateScrollUi);
      scrollQueued = true;
    }
  }, { passive: true });

  // Prepare the narration captions as individual words for visual and screen-reader updates.
  const introText = "Hi, I'm Netra M, a computer science engineering student. Welcome to my portfolio.";
  const introWords = introText.match(/\S+/g);
  const preferredEnglishFemaleVoices = [
    "Microsoft Neerja",
    "Microsoft Heera",
    "Google UK English Female",
    "Samantha",
    "Microsoft Zira"
  ];
  const introScreen = document.querySelector("#intro-screen");
  const introButtons = [...introScreen.querySelectorAll("[data-intro]")];
  const replayButton = document.querySelector("#replay-intro");
  const introTitle = document.querySelector("#intro-title");
  const captionPanel = document.querySelector("#voice-captions");
  const captionWords = document.querySelector("#caption-words");
  const captionAnnouncer = document.querySelector("#caption-announcer");
  const muteButton = document.querySelector("#mute-voice");
  const skipVoiceButton = document.querySelector("#skip-voice");
  if (!reducedMotion) {
    let wordIndex = 0;
    introTitle.querySelectorAll(".intro-title-line").forEach((line) => {
      const content = document.createDocumentFragment();
      line.textContent.trim().split(/\s+/).forEach((word, index) => {
        if (index > 0) content.append(document.createTextNode(" "));
        const wordSpan = document.createElement("span");
        wordSpan.className = "intro-title-word";
        wordSpan.style.setProperty("--word-index", wordIndex);
        wordSpan.textContent = word;
        content.append(wordSpan);
        wordIndex += 1;
      });
      line.replaceChildren(content);
    });
  }
  const playIntroTitleAnimation = () => {
    if (reducedMotion) return;
    introTitle.classList.remove("is-animating");
    void introTitle.offsetWidth;
    introTitle.classList.add("is-animating");
  };
  playIntroTitleAnimation();
  const wordNodes = introWords.map((word) => {
    const span = document.createElement("span");
    span.className = "caption-word";
    span.textContent = word;
    captionWords.append(span);
    return span;
  });

  let currentWord = 0;
  let voiceMode = "idle";
  let voiceSession = 0;
  let speechSession = 0;
  let voiceMuted = false;
  let selectedFemaleVoice = null;
  let femaleVoiceSelection = null;
  let narrationAudio = null;
  let audioContext = null;
  let audioAnalyser = null;
  let audioSource = null;
  let audioFrequencies = null;
  let fallbackCaptionTimer = 0;

  const setCaptionWord = (index) => {
    currentWord = Math.max(0, Math.min(index, introWords.length - 1));
    wordNodes.forEach((node, wordIndex) => node.classList.toggle("is-current", wordIndex === currentWord));
    captionAnnouncer.textContent = introWords[currentWord];
  };
  const findApprovedFemaleVoice = (voices) => {
    for (const preferredName of preferredEnglishFemaleVoices) {
      const match = voices.find((voice) => (
        voice.default !== true
        && typeof voice.lang === "string"
        && voice.lang.toLowerCase().startsWith("en")
        && typeof voice.name === "string"
        && !/(^|\s)male(\s|$)/i.test(voice.name)
        && voice.name.toLowerCase().includes(preferredName.toLowerCase())
      ));
      if (match) return match;
    }
    return null;
  };
  const waitForApprovedFemaleVoice = () => {
    if (selectedFemaleVoice) return Promise.resolve(selectedFemaleVoice);
    if (femaleVoiceSelection) return femaleVoiceSelection;
    if (!window.speechSynthesis) return Promise.resolve(null);

    // Voice lists often load asynchronously; only accept the explicit allowlist above.
    femaleVoiceSelection = new Promise((resolve) => {
      const speechApi = window.speechSynthesis;
      let completed = false;
      let timeout = 0;
      const originalHandler = speechApi.onvoiceschanged;
      const cleanup = () => {
        window.clearTimeout(timeout);
        if (typeof speechApi.removeEventListener === "function") {
          speechApi.removeEventListener("voiceschanged", handleVoicesChanged);
        } else if (speechApi.onvoiceschanged === handleVoicesChanged) {
          speechApi.onvoiceschanged = originalHandler;
        }
      };
      const finish = (voice) => {
        if (completed) return;
        completed = true;
        cleanup();
        resolve(voice);
      };
      const inspectVoices = () => {
        try {
          const voice = findApprovedFemaleVoice(speechApi.getVoices());
          if (voice) finish(voice);
        } catch (error) {
          console.warn("The browser voice list could not be read.", error);
        }
      };
      function handleVoicesChanged() {
        inspectVoices();
      }

      if (typeof speechApi.addEventListener === "function") {
        speechApi.addEventListener("voiceschanged", handleVoicesChanged);
      } else {
        speechApi.onvoiceschanged = handleVoicesChanged;
      }
      timeout = window.setTimeout(() => {
        try {
          finish(findApprovedFemaleVoice(speechApi.getVoices()));
        } catch (error) {
          console.warn("The browser voice list could not be read after waiting.", error);
          finish(null);
        }
      }, 1600);
    });
    return femaleVoiceSelection;
  };

  const showCaptionsOnly = (startWord, session) => {
    if (session !== voiceSession) return;
    voiceMode = "captions";
    muteButton.hidden = true;
    captionPanel.querySelector(".eyebrow").textContent = "CAPTIONS ONLY";
    setCaptionWord(startWord);
    let nextWord = startWord + 1;
    fallbackCaptionTimer = window.setInterval(() => {
      if (session !== voiceSession) return;
      if (nextWord >= introWords.length) {
        finishNarration(session);
        return;
      }
      setCaptionWord(nextWord);
      nextWord += 1;
    }, 420);
  };
  const showCaptions = () => {
    captionPanel.classList.add("is-visible");
    captionPanel.setAttribute("aria-hidden", "false");
  };
  const hideCaptions = () => {
    captionPanel.classList.remove("is-visible");
    captionPanel.setAttribute("aria-hidden", "true");
    captionAnnouncer.textContent = "";
  };
  const clearCaptionTimers = () => {
    window.clearInterval(fallbackCaptionTimer);
    fallbackCaptionTimer = 0;
  };

  const finishNarration = (session) => {
    if (session !== voiceSession) return;
    clearCaptionTimers();
    voiceMode = "idle";
    muteButton.hidden = false;
    hideCaptions();
  };

  const speakFromWord = (startWord, session, voice) => {
    if (session !== voiceSession) return;
    const speechApi = window.speechSynthesis;
    const Utterance = window.SpeechSynthesisUtterance;
    if (!speechApi || !Utterance || !voice) {
      showCaptionsOnly(startWord, session);
      return;
    }

    window.clearInterval(fallbackCaptionTimer);
    fallbackCaptionTimer = 0;
    voiceMode = "speech";
    muteButton.hidden = false;
    const request = ++speechSession;
    const wordsFromStart = introWords.slice(startWord);
    const starts = [];
    let characterPosition = 0;
    wordsFromStart.forEach((word) => {
      starts.push(characterPosition);
      characterPosition += word.length + 1;
    });
    const utterance = new Utterance(wordsFromStart.join(" "));
    utterance.voice = voice;
    utterance.lang = voice.lang;
    utterance.rate = 0.96;
    utterance.volume = voiceMuted ? 0 : 1;
    let boundaryReceived = false;
    let speechStartedAt = 0;
    speechApi.cancel();

    utterance.onstart = () => {
      speechStartedAt = performance.now();
      fallbackCaptionTimer = window.setInterval(() => {
        if (session !== voiceSession || request !== speechSession || boundaryReceived) return;
        const estimatedWord = startWord + Math.floor((performance.now() - speechStartedAt) / 420);
        setCaptionWord(Math.min(estimatedWord, introWords.length - 1));
      }, 220);
    };
    utterance.onboundary = (event) => {
      if (session !== voiceSession || request !== speechSession || event.charIndex == null) return;
      boundaryReceived = true;
      let relativeWord = 0;
      for (let index = 1; index < starts.length && starts[index] <= event.charIndex; index += 1) relativeWord = index;
      setCaptionWord(startWord + relativeWord);
    };
    utterance.onend = () => finishNarration(session);
    utterance.onerror = (event) => {
      if (session !== voiceSession || request !== speechSession || event.error === "canceled") return;
      console.warn("The browser could not speak the portfolio introduction.", event.error);
      showCaptionsOnly(currentWord, session);
    };
    try {
      speechApi.speak(utterance);
    } catch (error) {
      console.warn("The approved English voice could not start; showing captions only.", error);
      speechSession += 1;
      showCaptionsOnly(currentWord, session);
    }
  };

  const setupAudioAnalyser = () => {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor || !narrationAudio || audioSource) return;
    try {
      audioContext = new AudioContextConstructor();
      audioAnalyser = audioContext.createAnalyser();
      audioAnalyser.fftSize = 256;
      audioSource = audioContext.createMediaElementSource(narrationAudio);
      audioSource.connect(audioAnalyser);
      audioAnalyser.connect(audioContext.destination);
      audioFrequencies = new Uint8Array(audioAnalyser.frequencyBinCount);
      const resumeResult = audioContext.resume();
      if (resumeResult && typeof resumeResult.catch === "function") {
        resumeResult.catch((error) => console.warn("The audio analyser could not be resumed.", error));
      }
    } catch (error) {
      audioContext = null;
      audioAnalyser = null;
      audioSource = null;
      audioFrequencies = null;
      console.warn("The audio analyser is unavailable; the wave will use its speech simulation.", error);
    }
  };

  const startSpeechFallback = (session) => {
    if (session !== voiceSession || voiceMode !== "audio") return;
    if (narrationAudio) narrationAudio.pause();
    voiceMode = "voice-wait";
    waitForApprovedFemaleVoice().then((voice) => {
      if (session !== voiceSession || voiceMode !== "voice-wait") return;
      if (!voice) {
        femaleVoiceSelection = null;
        showCaptionsOnly(currentWord, session);
        return;
      }
      selectedFemaleVoice = voice;
      speakFromWord(currentWord, session, selectedFemaleVoice);
    }).catch((error) => {
      console.warn("The approved female voice could not be selected.", error);
      showCaptionsOnly(currentWord, session);
    });
  };

  const startAudioNarration = (session) => {
    if (!narrationAudio) {
      // Add your own recording at this path to use it instead of the speech fallback.
      narrationAudio = new Audio("assets/intro.mp3");
      narrationAudio.preload = "auto";
    }
    setupAudioAnalyser();
    try {
      narrationAudio.currentTime = 0;
    } catch (error) {
      console.warn("The intro audio could not be reset before playback.", error);
    }
    narrationAudio.muted = voiceMuted;
    narrationAudio.onended = () => finishNarration(session);
    narrationAudio.onerror = () => startSpeechFallback(session);
    narrationAudio.ontimeupdate = () => {
      if (session !== voiceSession || voiceMode !== "audio") return;
      const duration = Number.isFinite(narrationAudio.duration) ? narrationAudio.duration : 0;
      const elapsed = duration > 0 ? narrationAudio.currentTime / duration : (performance.now() - audioStartedAt) / 6800;
      setCaptionWord(Math.floor(Math.min(0.999, elapsed) * introWords.length));
    };
    const audioStartedAt = performance.now();
    voiceMode = "audio";
    try {
      const playResult = narrationAudio.play();
      if (playResult && typeof playResult.catch === "function") {
        playResult.catch(() => startSpeechFallback(session));
      }
    } catch (error) {
      console.warn("The intro recording could not be played; trying speech synthesis instead.", error);
      startSpeechFallback(session);
    }
  };

  const beginNarration = () => {
    voiceSession += 1;
    const session = voiceSession;
    voiceMode = "audio";
    voiceMuted = false;
    currentWord = 0;
    setCaptionWord(0);
    muteButton.textContent = "Mute";
    muteButton.setAttribute("aria-pressed", "false");
    muteButton.hidden = false;
    captionPanel.querySelector(".eyebrow").textContent = "A QUICK HELLO";
    showCaptions();
    startAudioNarration(session);
  };

  const stopNarration = () => {
    voiceSession += 1;
    speechSession += 1;
    clearCaptionTimers();
    if (narrationAudio) {
      narrationAudio.pause();
      narrationAudio.onended = null;
      narrationAudio.onerror = null;
      narrationAudio.ontimeupdate = null;
    }
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    voiceMode = "idle";
    hideCaptions();
  };

  document.querySelectorAll('a[href="#contact"]').forEach((anchor) => {
    anchor.addEventListener("click", () => {
      if (voiceMode !== "idle") stopNarration();
    });
  });

  let heroStarted = false;
  let heroInView = false;
  let animationFrame = 0;
  const hero = document.querySelector(".hero");
  const particleCanvas = document.querySelector("#particle-canvas");
  const particleContext = particleCanvas.getContext("2d");
  const waveCanvas = document.querySelector("#sound-wave");
  const waveContext = waveCanvas.getContext("2d");
  const codeSymbols = [...document.querySelectorAll(".code-symbol")];
  const roleElement = document.querySelector("#role-text");
  const roles = ["CSE Student", "Problem Solver", "Compere", "Hackathon Participant"];
  let particles = [];
  let logicalCanvasWidth = 0;
  let logicalCanvasHeight = 0;
  let heroHeight = 0;
  let waveWidth = 0;
  let waveHeight = 0;
  let pointerX = window.innerWidth / 2;
  let pointerY = window.innerHeight / 2;
  let pointerInside = false;
  let roleIndex = 0;
  let roleCharacter = roles[0].length;
  let typingMode = "hold";
  let typingNext = performance.now() + 1500;

  const makeParticles = () => {
    if (reducedMotion) return;
    const bounds = hero.getBoundingClientRect();
    const mobile = window.matchMedia("(max-width: 600px)").matches;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    logicalCanvasWidth = Math.max(1, bounds.width);
    heroHeight = Math.max(1, hero.offsetHeight);
    logicalCanvasHeight = heroHeight + Math.min(window.innerHeight * 0.55, 460);
    particleCanvas.width = Math.round(logicalCanvasWidth * pixelRatio);
    particleCanvas.height = Math.round(logicalCanvasHeight * pixelRatio);
    particleCanvas.style.height = `${logicalCanvasHeight}px`;
    particleContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const mask = document.createElement("canvas");
    mask.width = Math.ceil(logicalCanvasWidth);
    mask.height = Math.ceil(heroHeight);
    const maskContext = mask.getContext("2d", { willReadFrequently: true });
    let fontSize = Math.min(mobile ? 82 : 190, logicalCanvasWidth * (mobile ? 0.215 : 0.185));
    maskContext.font = `600 ${fontSize}px "Space Grotesk", sans-serif`;
    const textWidth = maskContext.measureText("NETRA M").width;
    if (textWidth > logicalCanvasWidth * 0.84) {
      fontSize *= (logicalCanvasWidth * 0.84) / textWidth;
      maskContext.font = `600 ${fontSize}px "Space Grotesk", sans-serif`;
    }
    maskContext.textAlign = "center";
    maskContext.textBaseline = "middle";
    maskContext.fillStyle = "#fff";
    maskContext.fillText("NETRA M", logicalCanvasWidth / 2, heroHeight * 0.445);

    const image = maskContext.getImageData(0, 0, mask.width, mask.height).data;
    const samplingGap = mobile ? 5 : 4;
    const samples = [];
    for (let y = 0; y < mask.height; y += samplingGap) {
      for (let x = 0; x < mask.width; x += samplingGap) {
        if (image[(y * mask.width + x) * 4 + 3] > 110) samples.push({ x, y });
      }
    }
    const particleLimit = mobile ? 760 : 3400;
    const sampleStride = Math.max(1, Math.ceil(samples.length / particleLimit));
    particles = samples.filter((_, index) => index % sampleStride === 0).map((sample) => ({
      homeX: sample.x,
      homeY: sample.y,
      x: Math.random() * logicalCanvasWidth,
      y: Math.random() * heroHeight,
      vx: (Math.random() - 0.5) * 1.8,
      vy: (Math.random() - 0.5) * 1.8,
      size: mobile ? 1.35 : 1.55,
      alpha: 0.05 + Math.random() * 0.2,
      phase: Math.random() * Math.PI * 2
    }));
    body.classList.add("particles-ready");
  };

  const sizeWave = () => {
    const bounds = waveCanvas.getBoundingClientRect();
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    waveWidth = Math.max(1, bounds.width);
    waveHeight = Math.max(1, bounds.height);
    waveCanvas.width = Math.round(waveWidth * pixelRatio);
    waveCanvas.height = Math.round(waveHeight * pixelRatio);
    waveContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    drawWave(performance.now());
  };

  const drawWave = (time) => {
    if (!waveWidth || !waveHeight) return;
    waveContext.clearRect(0, 0, waveWidth, waveHeight);
    let energy = 0;
    if (voiceMode === "audio" && audioAnalyser && audioFrequencies) {
      audioAnalyser.getByteFrequencyData(audioFrequencies);
      for (let index = 0; index < audioFrequencies.length; index += 1) energy += audioFrequencies[index];
      energy = energy / audioFrequencies.length / 255;
    } else if (voiceMode === "speech") {
      energy = 0.18 + Math.abs(Math.sin(time * 0.004)) * 0.28 + Math.abs(Math.sin(time * 0.009)) * 0.12;
    }

    const active = voiceMode === "audio" || voiceMode === "speech";
    const amplitude = active ? 5 + energy * waveHeight * 0.42 : 1.5;
    waveContext.beginPath();
    waveContext.lineWidth = active ? 1.5 : 1;
    waveContext.strokeStyle = accentColor;
    waveContext.shadowColor = accentColor;
    waveContext.shadowBlur = active ? 13 : 0;
    for (let x = 0; x <= waveWidth; x += 3) {
      const progress = x / waveWidth;
      const analyserValue = audioFrequencies && voiceMode === "audio"
        ? (audioFrequencies[Math.min(audioFrequencies.length - 1, Math.floor(progress * audioFrequencies.length))] / 255)
        : energy;
      const envelope = 0.2 + Math.sin(progress * Math.PI) * 0.8;
      const wave = Math.sin(progress * 33 + time * 0.008) * 0.58
        + Math.sin(progress * 71 - time * 0.005) * 0.27
        + Math.sin(progress * 13 + time * 0.003) * 0.15;
      const y = waveHeight / 2 + wave * amplitude * envelope * (0.25 + analyserValue);
      if (x === 0) waveContext.moveTo(x, y);
      else waveContext.lineTo(x, y);
    }
    waveContext.stroke();
    waveContext.shadowBlur = 0;
  };

  const updateTyping = (time) => {
    if (time < typingNext) return;
    const currentRole = roles[roleIndex];
    if (typingMode === "hold") {
      typingMode = "erase";
      typingNext = time + 1200;
      return;
    }
    if (typingMode === "erase") {
      roleCharacter -= 1;
      roleElement.textContent = currentRole.slice(0, roleCharacter);
      typingNext = time + 48;
      if (roleCharacter <= 0) {
        roleIndex = (roleIndex + 1) % roles.length;
        typingMode = "type";
      }
      return;
    }
    roleCharacter += 1;
    roleElement.textContent = roles[roleIndex].slice(0, roleCharacter);
    typingNext = time + 88;
    if (roleCharacter >= roles[roleIndex].length) typingMode = "hold";
  };

  const drawParticles = (time) => {
    particleContext.clearRect(0, 0, logicalCanvasWidth, logicalCanvasHeight);
    const heroRect = hero.getBoundingClientRect();
    const localPointerX = pointerX - heroRect.left;
    const localPointerY = pointerY - heroRect.top;
    const flow = Math.min(1, Math.max(0, window.scrollY / Math.max(1, heroHeight * 0.9)));
    particleContext.fillStyle = accentColor;
    for (const particle of particles) {
      const sway = Math.sin(time * 0.0007 + particle.phase);
      const destinationX = particle.homeX + sway * flow * logicalCanvasWidth * 0.25;
      const destinationY = particle.homeY + flow * heroHeight * 0.8;
      particle.vx += (destinationX - particle.x) * 0.018;
      particle.vy += (destinationY - particle.y) * 0.018;

      if (pointerInside) {
        const dx = particle.x - localPointerX;
        const dy = particle.y - localPointerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const radius = 105;
        if (distance > 0 && distance < radius) {
          const force = (radius - distance) / radius * 2.2;
          particle.vx += dx / distance * force;
          particle.vy += dy / distance * force;
        }
      }

      particle.vx *= 0.86;
      particle.vy *= 0.86;
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.alpha = Math.min(0.92, particle.alpha + 0.018);
      particleContext.globalAlpha = particle.alpha;
      particleContext.fillRect(particle.x, particle.y, particle.size, particle.size);
    }
    particleContext.globalAlpha = 1;
    updateTyping(time);
    codeSymbols.forEach((symbol) => {
      const depth = Number(symbol.dataset.depth);
      const offsetX = (pointerX - window.innerWidth / 2) * depth;
      const offsetY = (pointerY - window.innerHeight / 2) * depth;
      symbol.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    });
  };

  const animateHero = (time) => {
    animationFrame = 0;
    if (!heroStarted || !heroInView || document.hidden || reducedMotion) return;
    drawParticles(time);
    drawWave(time);
    animationFrame = window.requestAnimationFrame(animateHero);
  };
  const startHeroAnimation = () => {
    if (!reducedMotion && heroStarted && heroInView && !animationFrame) {
      animationFrame = window.requestAnimationFrame(animateHero);
    }
  };
  const pauseHeroAnimation = () => {
    if (animationFrame) window.cancelAnimationFrame(animationFrame);
    animationFrame = 0;
  };

  const enterPortfolio = (withSound) => {
    heroStarted = true;
    body.classList.remove("intro-active");
    introScreen.inert = true;
    introScreen.setAttribute("aria-hidden", "true");
    introScreen.classList.add("is-leaving");
    document.querySelector("header").inert = false;
    document.querySelector("main").inert = false;
    replayButton.focus({ preventScroll: true });
    window.setTimeout(() => { introScreen.hidden = true; }, 1050);
    if (withSound) beginNarration();
    else stopNarration();
    startHeroAnimation();
  };

  const replayIntro = () => {
    stopNarration();
    pauseHeroAnimation();
    heroStarted = false;
    body.classList.add("intro-active");
    introScreen.hidden = false;
    introScreen.inert = false;
    introScreen.removeAttribute("aria-hidden");
    introScreen.classList.remove("is-leaving");
    playIntroTitleAnimation();
    document.querySelector("header").inert = true;
    document.querySelector("main").inert = true;
    introButtons[0].focus({ preventScroll: true });
  };

  introButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const choice = button.dataset.intro;
      enterPortfolio(choice === "sound");
    });
  });
  replayButton.addEventListener("click", replayIntro);
  skipVoiceButton.addEventListener("click", stopNarration);
  muteButton.addEventListener("click", () => {
    voiceMuted = !voiceMuted;
    muteButton.textContent = voiceMuted ? "Unmute" : "Mute";
    muteButton.setAttribute("aria-pressed", String(voiceMuted));
    if (voiceMode === "audio" && narrationAudio) narrationAudio.muted = voiceMuted;
    else if (voiceMode === "speech") speakFromWord(currentWord, voiceSession, selectedFemaleVoice);
  });

  document.querySelector("header").inert = true;
  document.querySelector("main").inert = true;
  introButtons[0].focus({ preventScroll: true });
  document.addEventListener("keydown", (event) => {
    if (introScreen.hidden || introScreen.inert) {
      if (event.key === "Escape" && voiceMode !== "idle") stopNarration();
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      enterPortfolio(false);
    } else if (event.key === "Tab") {
      const first = introButtons[0];
      const last = introScreen.querySelector(".intro-skip");
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Pointer forces are tracked globally so they also work on touch screens.
  window.addEventListener("pointermove", (event) => {
    pointerX = event.clientX;
    pointerY = event.clientY;
    pointerInside = true;
  }, { passive: true });
  window.addEventListener("pointerout", (event) => {
    if (!event.relatedTarget) pointerInside = false;
  }, { passive: true });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pauseHeroAnimation();
    else startHeroAnimation();
  });

  const resizeCanvases = () => {
    sizeWave();
    if (!reducedMotion) makeParticles();
  };
  resizeCanvases();
  if (!reducedMotion && document.fonts && document.fonts.ready) {
    document.fonts.ready.then(makeParticles).catch((error) => {
      console.warn("The display font could not be loaded for the particle wordmark.", error);
    });
  }
  window.addEventListener("resize", resizeCanvases);

  if ("IntersectionObserver" in window) {
    const heroObserver = new IntersectionObserver((entries) => {
      heroInView = entries[0].isIntersecting;
      if (heroInView) startHeroAnimation();
      else pauseHeroAnimation();
    }, { rootMargin: "0px" });
    heroObserver.observe(hero);
  } else {
    heroInView = true;
  }

  // Start and stop project-only motion as each card enters and leaves the viewport.
  if (!reducedMotion && "IntersectionObserver" in window) {
    const projectObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const card = entry.target;
        const wasVisible = card.classList.contains("is-in-view");
        if (entry.isIntersecting === wasVisible) return;
        card.classList.toggle("is-in-view", entry.isIntersecting);
        card.querySelectorAll(".workflow-motion").forEach((motion) => {
          if (entry.isIntersecting && typeof motion.beginElement === "function") motion.beginElement();
          else if (!entry.isIntersecting && typeof motion.endElement === "function") motion.endElement();
        });
      });
    }, { threshold: 0.12 });
    document.querySelectorAll(".project-card").forEach((card) => projectObserver.observe(card));
  }

  // A small transform-only tilt is enabled for desktop pointers, never for reduced motion.
  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".project-art").forEach((art) => {
      art.addEventListener("pointermove", (event) => {
        const bounds = art.getBoundingClientRect();
        const horizontal = (event.clientX - bounds.left) / bounds.width - 0.5;
        const vertical = (event.clientY - bounds.top) / bounds.height - 0.5;
        art.style.setProperty("--spot-x", `${(horizontal + 0.5) * 100}%`);
        art.style.setProperty("--spot-y", `${(vertical + 0.5) * 100}%`);
        art.style.transform = `perspective(1100px) rotateX(${-vertical * 5}deg) rotateY(${horizontal * 6}deg)`;
      });
      art.addEventListener("pointerleave", () => {
        art.style.transform = "";
        art.style.removeProperty("--spot-x");
        art.style.removeProperty("--spot-y");
      });
    });
  }

  if (!reducedMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const cursor = document.querySelector(".custom-cursor");
    body.classList.add("has-custom-cursor");
    let cursorX = 0;
    let cursorY = 0;
    const moveCursor = () => {
      cursorX += (pointerX - cursorX) * 0.18;
      cursorY += (pointerY - cursorY) * 0.18;
      cursor.style.transform = `translate(${cursorX}px, ${cursorY}px) translate(-50%, -50%)`;
      window.requestAnimationFrame(moveCursor);
    };
    window.requestAnimationFrame(moveCursor);
    const cursorExclusionSelector = "#contact-form input, #contact-form textarea, #contact-form button, #contact-form-status";
    document.addEventListener("pointermove", (event) => {
      const target = event.target;
      const overFormControl = target instanceof Element && Boolean(target.closest(cursorExclusionSelector));
      cursor.classList.toggle("is-hidden", overFormControl);
      cursor.classList.add("is-visible");
    }, { passive: true });
    document.querySelectorAll("a, button").forEach((element) => {
      element.addEventListener("pointerenter", () => cursor.classList.add("is-hover"));
      element.addEventListener("pointerleave", () => cursor.classList.remove("is-hover"));
    });
    document.querySelectorAll(".magnetic").forEach((button) => {
      button.addEventListener("pointermove", (event) => {
        const bounds = button.getBoundingClientRect();
        const x = event.clientX - bounds.left - bounds.width / 2;
        const y = event.clientY - bounds.top - bounds.height / 2;
        button.style.setProperty("--magnetic-x", `${x * 0.08}px`);
        button.style.setProperty("--magnetic-y", `${y * 0.12}px`);
      });
      button.addEventListener("pointerleave", () => {
        button.style.removeProperty("--magnetic-x");
        button.style.removeProperty("--magnetic-y");
      });
    });
  }

  // CDN animations are optional, so wait for them without delaying this page's controls.
  const initScrollAnimations = () => {
    if (reducedMotion || !window.gsap || !window.ScrollTrigger) return;
    const gsap = window.gsap;
    gsap.registerPlugin(window.ScrollTrigger);
    if (window.Lenis) {
      const lenis = new window.Lenis({ autoRaf: false, smoothWheel: true });
      lenis.on("scroll", window.ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
        anchor.addEventListener("click", (event) => {
          const destination = document.querySelector(anchor.getAttribute("href"));
          if (destination) {
            event.preventDefault();
            lenis.scrollTo(destination, { offset: -88 });
          }
        });
      });
    }
    gsap.utils.toArray(".reveal").forEach((element) => {
      gsap.fromTo(element, { y: 28, opacity: 0 }, {
        y: 0,
        opacity: 1,
        duration: 0.75,
        ease: "power2.out",
        scrollTrigger: { trigger: element, start: "top 88%", once: true }
      });
    });
    gsap.utils.toArray(".stat-number").forEach((number) => {
      const goal = Number(number.dataset.count);
      const decimals = Number(number.dataset.decimals || 0);
      const suffix = number.dataset.suffix || "";
      const counter = { value: 0 };
      gsap.to(counter, {
        value: goal,
        duration: 1.35,
        ease: "power2.out",
        onUpdate: () => { number.textContent = `${counter.value.toFixed(decimals)}${suffix}`; },
        scrollTrigger: { trigger: number, start: "top 90%", once: true }
      });
    });
    gsap.to(".timeline-fill", {
      scaleY: 1,
      ease: "none",
      scrollTrigger: { trigger: ".timeline", start: "top 78%", end: "bottom 65%", scrub: true }
    });
  };
  if (document.readyState === "complete") initScrollAnimations();
  else window.addEventListener("load", initScrollAnimations, { once: true });
})();
