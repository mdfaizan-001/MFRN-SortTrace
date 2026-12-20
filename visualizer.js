(function () {
  "use strict";

  const algoSelect = document.getElementById("algo-select");
  const arrayInput = document.getElementById("array-input");
  const speedInput = document.getElementById("speed-input");
  const speedLabel = document.getElementById("speed-label");
  const btnLoad = document.getElementById("btn-load");
  const btnRandom = document.getElementById("btn-random");
  const btnPlay = document.getElementById("btn-play");
  const btnPause = document.getElementById("btn-pause");
  const btnStepBack = document.getElementById("btn-step-back");
  const btnStepNext = document.getElementById("btn-step-next");
  const btnReset = document.getElementById("btn-reset");
  const errorEl = document.getElementById("input-error");
  const stageEl = document.getElementById("stage");
  const stepNoteEl = document.getElementById("step-note");

  const statComparisons = document.getElementById("stat-comparisons");
  const statSwaps = document.getElementById("stat-swaps");
  const statWrites = document.getElementById("stat-writes");
  const passStatBox = document.getElementById("pass-stat-box");
  const statPasses = document.getElementById("stat-passes");
  const statStep = document.getElementById("stat-step");
  const metaBadge = document.getElementById("meta-badge");

  let baseArray = [42, 17, 89, 23, 5, 64, 31, 12];
  let trace = null;
  let currentStep = 0;
  let timerId = null;

  function syncPassVisibility() {
    const showPasses = algoSelect.value === "bubble";
    if (passStatBox) {
      passStatBox.hidden = !showPasses;
      passStatBox.style.display = showPasses ? "" : "none";
    }
  }

  function populateAlgorithms() {
    const list = window.SortTraceAlgorithms.list;
    algoSelect.innerHTML = list
      .map((item) => `<option value="${item.id}">${item.name}</option>`)
      .join("");
  }

  function parseArrayInput(raw) {
    const cleaned = raw.trim();
    if (!cleaned) {
      return { ok: false, error: "Enter at least 2 numbers separated by commas or spaces." };
    }

    const parts = cleaned.split(/[\s,]+/).filter(Boolean);
    if (parts.length < 2 || parts.length > 40) {
      return { ok: false, error: "Enter between 2 and 40 numbers for clear visualization." };
    }

    const nums = [];
    for (let i = 0; i < parts.length; i += 1) {
      const val = Number(parts[i]);
      if (!Number.isFinite(val)) {
        return { ok: false, error: `Invalid number: "${parts[i]}"` };
      }
      nums.push(val);
    }

    return { ok: true, values: nums };
  }

  function getDelayMs() {
    const speed = Number(speedInput.value) || 5;
    return Math.round(760 - speed * 65);
  }

  function updateSpeedLabel() {
    speedLabel.textContent = `${getDelayMs()} ms`;
  }

  function stopPlayback() {
    if (timerId !== null) {
      clearInterval(timerId);
      timerId = null;
    }
    updateButtons();
  }

  function updateButtons() {
    const total = trace ? trace.events.length : 0;
    const isPlaying = timerId !== null;
    btnPlay.disabled = isPlaying || total === 0 || currentStep >= total - 1;
    btnPause.disabled = !isPlaying;
    btnStepBack.disabled = isPlaying || currentStep <= 0;
    btnStepNext.disabled = isPlaying || total === 0 || currentStep >= total - 1;
    btnReset.disabled = total === 0;
  }

  function renderBars(event) {
    const arr = event ? event.array : baseArray;
    if (!arr.length) {
      stageEl.innerHTML = "";
      return;
    }

    const maxVal = Math.max(...arr.map((v) => Math.abs(v)), 1);
    const activeSet = new Set(event && event.indices ? event.indices : []);
    const sortedSet = new Set(event && event.sortedIndices ? event.sortedIndices : []);
    const pivotIndex = event && typeof event.pivotIndex === "number" ? event.pivotIndex : -1;
    const showLabels = arr.length <= 24;

    stageEl.innerHTML = arr
      .map((value, idx) => {
        const pct = Math.max(8, Math.round((Math.abs(value) / maxVal) * 88));
        let cls = "bar";
        if (sortedSet.has(idx)) {
          cls += " sorted";
        } else if (idx === pivotIndex) {
          cls += " pivot";
        } else if (
          event &&
          (event.type === "compare" || event.type === "swap" || event.type === "overwrite") &&
          activeSet.has(idx)
        ) {
          cls += " compare";
        }
        const labelHtml = showLabels ? `<span class="bar-val">${value}</span>` : "";
        return `
          <div class="bar-col">
            ${labelHtml}
            <div class="${cls}" style="height: ${pct}%;" title="Index ${idx}: ${value}"></div>
          </div>
        `;
      })
      .join("");
  }

  function renderStep() {
    if (!trace || !trace.events.length) return;
    const event = trace.events[currentStep];
    renderBars(event);

    statComparisons.textContent = String(event.comparisons);
    statSwaps.textContent = String(event.swaps);
    statWrites.textContent = String(event.writes);
    if (algoSelect.value === "bubble" && statPasses) {
      statPasses.textContent = String(event.passes || 0);
    }
    statStep.textContent = `${currentStep + 1} / ${trace.events.length}`;
    stepNoteEl.textContent = event.note || "Ready";
    updateButtons();
  }

  function buildTrace() {
    stopPlayback();
    syncPassVisibility();
    const algoId = algoSelect.value || "bubble";
    const meta = window.SortTraceAlgorithms.meta[algoId];
    const result = window.SortTraceAlgorithms.runTrace(algoId, baseArray);

    const initialEvent = {
      type: "init",
      array: baseArray.slice(),
      comparisons: 0,
      swaps: 0,
      writes: 0,
      passes: 0,
      note: `Ready to run ${meta.name}`
    };

    trace = {
      meta,
      events: [initialEvent, ...result.events]
    };

    metaBadge.textContent = `Avg: ${meta.timeAvg} | Worst: ${meta.timeWorst} | Space: ${meta.space}`;
    currentStep = 0;
    renderStep();
  }

  function startPlayback() {
    if (!trace || timerId !== null) return;
    if (currentStep >= trace.events.length - 1) {
      currentStep = 0;
      renderStep();
    }

    timerId = setInterval(() => {
      if (currentStep < trace.events.length - 1) {
        currentStep += 1;
        renderStep();
      } else {
        stopPlayback();
      }
    }, getDelayMs());
    updateButtons();
  }

  function generateRandomArray() {
    stopPlayback();
    const len = 10;
    const next = [];
    for (let i = 0; i < len; i += 1) {
      next.push(Math.floor(Math.random() * 90) + 10);
    }
    baseArray = next;
    arrayInput.value = next.join(", ");
    errorEl.textContent = "";
    buildTrace();
  }

  function loadArrayFromInput() {
    const parsed = parseArrayInput(arrayInput.value);
    if (!parsed.ok) {
      errorEl.textContent = parsed.error;
      return;
    }
    errorEl.textContent = "";
    baseArray = parsed.values;
    buildTrace();
  }

  btnLoad.addEventListener("click", loadArrayFromInput);

  arrayInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      loadArrayFromInput();
    }
  });

  btnRandom.addEventListener("click", generateRandomArray);

  algoSelect.addEventListener("change", () => {
    buildTrace();
  });

  speedInput.addEventListener("input", () => {
    updateSpeedLabel();
    if (timerId !== null) {
      stopPlayback();
      startPlayback();
    }
  });

  btnPlay.addEventListener("click", startPlayback);
  btnPause.addEventListener("click", stopPlayback);

  btnStepBack.addEventListener("click", () => {
    if (currentStep > 0) {
      currentStep -= 1;
      renderStep();
    }
  });

  btnStepNext.addEventListener("click", () => {
    if (trace && currentStep < trace.events.length - 1) {
      currentStep += 1;
      renderStep();
    }
  });

  btnReset.addEventListener("click", () => {
    stopPlayback();
    currentStep = 0;
    renderStep();
  });

  populateAlgorithms();
  arrayInput.value = baseArray.join(", ");
  updateSpeedLabel();
  buildTrace();
})();