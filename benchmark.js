(function () {
  "use strict";

  const distSelect = document.getElementById("dist-select");
  const sizeSelect = document.getElementById("size-select");
  const btnRun = document.getElementById("btn-run");
  const btnExport = document.getElementById("btn-export");
  const tbody = document.getElementById("bench-tbody");
  const statusBadge = document.getElementById("bench-status");

  let latestReport = null;

  function generateInput(distribution, size) {
    const arr = [];
    for (let i = 0; i < size; i += 1) {
      arr.push(Math.floor(Math.random() * 10000));
    }

    if (distribution === "nearly_sorted") {
      arr.sort((a, b) => a - b);
      const swaps = Math.max(1, Math.floor(size * 0.05));
      for (let s = 0; s < swaps; s += 1) {
        const i = Math.floor(Math.random() * size);
        const j = Math.floor(Math.random() * size);
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
      }
      return arr;
    }

    if (distribution === "reverse") {
      return arr.sort((a, b) => b - a);
    }

    if (distribution === "duplicates") {
      const bucket = [10, 20, 30, 40, 50];
      return arr.map((_, idx) => bucket[idx % bucket.length]);
    }

    return arr;
  }

  function median(values) {
    const sorted = values.slice().sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    return sorted.length % 2 === 0
      ? (sorted[mid - 1] + sorted[mid]) / 2
      : sorted[mid];
  }

  function runBenchmark() {
    const distribution = distSelect.value || "random";
    const size = Number(sizeSelect.value) || 150;
    const baseInput = generateInput(distribution, size);
    const algorithms = window.SortTraceAlgorithms.list;

    statusBadge.textContent = "Running...";
    btnRun.disabled = true;

    const rows = algorithms.map((algo) => {
      const sampleTrace = window.SortTraceAlgorithms.runTrace(algo.id, baseInput);
      const durations = [];
      const runs = 3;

      for (let r = 0; r < runs; r += 1) {
        const copy = baseInput.slice();
        const t0 = performance.now();
        window.SortTraceAlgorithms.runTrace(algo.id, copy);
        const t1 = performance.now();
        durations.push(t1 - t0);
      }

      return {
        id: algo.id,
        name: algo.name,
        timeAvg: algo.timeAvg,
        medianMs: Number(median(durations).toFixed(3)),
        comparisons: sampleTrace.stats.comparisons,
        swaps: sampleTrace.stats.swaps,
        writes: sampleTrace.stats.writes
      };
    });

    rows.sort((a, b) => a.medianMs - b.medianMs);

    latestReport = {
      project: "MFRN SortTrace",
      distribution,
      size,
      runsPerAlgorithm: 3,
      results: rows
    };

    tbody.innerHTML = rows
      .map((row, idx) => {
        const rankLabel = idx === 0 ? "Fastest" : `#${idx + 1}`;
        return `
          <tr>
            <td><strong>${row.name}</strong></td>
            <td><span class="tag">${rankLabel}</span></td>
            <td>${row.medianMs.toFixed(3)} ms</td>
            <td>${row.comparisons}</td>
            <td>${row.swaps}</td>
            <td>${row.writes}</td>
            <td>${row.timeAvg}</td>
          </tr>
        `;
      })
      .join("");

    statusBadge.textContent = `${distribution} | n=${size}`;
    btnExport.disabled = false;
    btnRun.disabled = false;
  }

  function exportJsonReport() {
    if (!latestReport) return;
    const blob = new Blob([JSON.stringify(latestReport, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `sorttrace-bench-${latestReport.distribution}-n${latestReport.size}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  btnRun.addEventListener("click", runBenchmark);
  btnExport.addEventListener("click", exportJsonReport);

  runBenchmark();
})();