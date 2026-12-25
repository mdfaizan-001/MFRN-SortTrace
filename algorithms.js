(function (global) {
  "use strict";

  const ALGORITHM_META = {
    bubble: {
      id: "bubble",
      name: "Bubble Sort",
      category: "Exchange",
      timeBest: "O(n)",
      timeAvg: "O(n^2)",
      timeWorst: "O(n^2)",
      space: "O(1)"
    },
    
    selection: {
      id: "selection",
      name: "Selection Sort",
      category: "Selection",
      timeBest: "O(n^2)",
      timeAvg: "O(n^2)",
      timeWorst: "O(n^2)",
      space: "O(1)"
    },
    
    insertion: {
      id: "insertion",
      name: "Insertion Sort",
      category: "Insertion",
      timeBest: "O(n)",
      timeAvg: "O(n^2)",
      timeWorst: "O(n^2)",
      space: "O(1)"
    },
    
    merge: {
      id: "merge",
      name: "Merge Sort",
      category: "Divide & Conquer",
      timeBest: "O(n log n)",
      timeAvg: "O(n log n)",
      timeWorst: "O(n log n)",
      space: "O(n)"
    },
    
    quick: {
      id: "quick",
      name: "Quick Sort",
      category: "Partition",
      timeBest: "O(n log n)",
      timeAvg: "O(n log n)",
      timeWorst: "O(n^2)",
      space: "O(log n)"
    },
    
    heap: {
      id: "heap",
      name: "Heap Sort",
      category: "Heap",
      timeBest: "O(n log n)",
      timeAvg: "O(n log n)",
      timeWorst: "O(n log n)",
      space: "O(1)"
    }
  };

  function createRecorder(initialArray) {
    const arr = initialArray.slice();
    const events = [];
    const stats = {
      comparisons: 0,
      swaps: 0,
      writes: 0,
      passes: 0
    };

    function push(type, payload) {
      events.push({
        type,
        array: arr.slice(),
        comparisons: stats.comparisons,
        swaps: stats.swaps,
        writes: stats.writes,
        passes: stats.passes,
        ...payload
      });
    }

    return {
      arr,
      stats,
      events,
      push,
      compare(i, j, note) {
        stats.comparisons += 1;
        push("compare", { indices: [i, j], note: note || `Compare index ${i} and ${j}` });
      },
      swap(i, j, note) {
        const tmp = arr[i];
        arr[i] = arr[j];
        arr[j] = tmp;
        stats.swaps += 1;
        stats.writes += 2;
        push("swap", { indices: [i, j], note: note || `Swap index ${i} and ${j}` });
      },
      overwrite(index, value, note) {
        arr[index] = value;
        stats.writes += 1;
        push("overwrite", { indices: [index], note: note || `Write ${value} at index ${index}` });
      },
      pivot(index, note) {
        push("pivot", { pivotIndex: index, indices: [index], note: note || `Pivot at index ${index}` });
      },
      markSorted(indices, note) {
        push("sorted", { sortedIndices: indices.slice(), note: note || "Marked sorted" });
      },
      finish(note) {
        const all = arr.map((_, idx) => idx);
        push("done", { sortedIndices: all, note: note || "Sorting complete" });
      }
    };
  }

  function traceBubbleSort(input) {
    const rec = createRecorder(input);
    const { arr } = rec;
    const n = arr.length;
    const sorted = new Set();

    for (let i = 0; i < n - 1; i += 1) {
      rec.stats.passes = i + 1;
      let swapped = false;
      for (let j = 0; j < n - 1 - i; j += 1) {
        rec.compare(j, j + 1, `Compare ${arr[j]} and ${arr[j + 1]}`);
        if (arr[j] > arr[j + 1]) {
          rec.swap(j, j + 1, `Swap ${arr[j]} and ${arr[j + 1]}`);
          swapped = true;
        }
      }
      sorted.add(n - 1 - i);
      rec.markSorted(Array.from(sorted), `Pass ${i + 1} complete`);
      if (!swapped) break;
    }

    for (let k = 0; k < n; k += 1) sorted.add(k);
    rec.finish(
      `Bubble Sort finished in ${rec.stats.passes} pass${rec.stats.passes === 1 ? "" : "es"}`
    );
    return { meta: ALGORITHM_META.bubble, stats: rec.stats, events: rec.events, result: rec.arr };
  }

  function traceSelectionSort(input) {
    const rec = createRecorder(input);
    const { arr } = rec;
    const n = arr.length;
    const sorted = new Set();

    for (let i = 0; i < n - 1; i += 1) {
      let minIdx = i;
      for (let j = i + 1; j < n; j += 1) {
        rec.compare(minIdx, j, `Compare current min ${arr[minIdx]} with ${arr[j]}`);
        if (arr[j] < arr[minIdx]) {
          minIdx = j;
        }
      }
      if (minIdx !== i) {
        rec.swap(i, minIdx, `Move minimum ${arr[minIdx]} to index ${i}`);
      }
      sorted.add(i);
      rec.markSorted(Array.from(sorted), `Index ${i} locked`);
    }

    if (n > 0) sorted.add(n - 1);
    rec.finish("Selection Sort finished");
    return { meta: ALGORITHM_META.selection, stats: rec.stats, events: rec.events, result: rec.arr };
  }

  function traceInsertionSort(input) {
    const rec = createRecorder(input);
    const { arr } = rec;
    const n = arr.length;

    for (let i = 1; i < n; i += 1) {
      const key = arr[i];
      let j = i - 1;
      rec.pivot(i, `Select key ${key} at index ${i}`);

      while (j >= 0) {
        rec.compare(j, j + 1, `Compare ${arr[j]} with key ${key}`);
        if (arr[j] > key) {
          rec.overwrite(j + 1, arr[j], `Shift ${arr[j]} right`);
          j -= 1;
        } else {
          break;
        }
      }
      if (arr[j + 1] !== key) {
        rec.overwrite(j + 1, key, `Insert key ${key} at index ${j + 1}`);
      }
    }

    rec.finish("Insertion Sort finished");
    return { meta: ALGORITHM_META.insertion, stats: rec.stats, events: rec.events, result: rec.arr };
  }

  function traceMergeSort(input) {
    const rec = createRecorder(input);
    const { arr } = rec;

    function merge(left, mid, right) {
      const leftPart = arr.slice(left, mid + 1);
      const rightPart = arr.slice(mid + 1, right + 1);
      let i = 0;
      let j = 0;
      let k = left;

      while (i < leftPart.length && j < rightPart.length) {
        rec.compare(left + i, mid + 1 + j, `Merge compare ${leftPart[i]} and ${rightPart[j]}`);
        if (leftPart[i] <= rightPart[j]) {
          rec.overwrite(k, leftPart[i], `Write ${leftPart[i]} at index ${k}`);
          i += 1;
        } else {
          rec.overwrite(k, rightPart[j], `Write ${rightPart[j]} at index ${k}`);
          j += 1;
        }
        k += 1;
      }

      while (i < leftPart.length) {
        rec.overwrite(k, leftPart[i], `Flush remaining ${leftPart[i]} at index ${k}`);
        i += 1;
        k += 1;
      }

      while (j < rightPart.length) {
        rec.overwrite(k, rightPart[j], `Flush remaining ${rightPart[j]} at index ${k}`);
        j += 1;
        k += 1;
      }
    }

    function sortRange(left, right) {
      if (left >= right) return;
      const mid = Math.floor((left + right) / 2);
      sortRange(left, mid);
      sortRange(mid + 1, right);
      merge(left, mid, right);
    }

    if (arr.length > 0) {
      sortRange(0, arr.length - 1);
    }

    rec.finish("Merge Sort finished");
    return { meta: ALGORITHM_META.merge, stats: rec.stats, events: rec.events, result: rec.arr };
  }

  function traceQuickSort(input) {
    const rec = createRecorder(input);
    const { arr } = rec;

    function partition(low, high) {
      const pivotVal = arr[high];
      rec.pivot(high, `Pivot selected: ${pivotVal}`);
      let i = low - 1;

      for (let j = low; j < high; j += 1) {
        rec.compare(j, high, `Compare ${arr[j]} with pivot ${pivotVal}`);
        if (arr[j] <= pivotVal) {
          i += 1;
          if (i !== j) {
            rec.swap(i, j, `Partition swap ${arr[i]} and ${arr[j]}`);
          }
        }
      }

      if (i + 1 !== high) {
        rec.swap(i + 1, high, `Place pivot ${pivotVal} at index ${i + 1}`);
      }
      return i + 1;
    }

    function sortRange(low, high) {
      if (low < high) {
        const pi = partition(low, high);
        sortRange(low, pi - 1);
        sortRange(pi + 1, high);
      }
    }

    if (arr.length > 0) {
      sortRange(0, arr.length - 1);
    }

    rec.finish("Quick Sort finished");
    return { meta: ALGORITHM_META.quick, stats: rec.stats, events: rec.events, result: rec.arr };
  }

  function traceHeapSort(input) {
    const rec = createRecorder(input);
    const { arr } = rec;
    const n = arr.length;
    const sorted = new Set();

    function heapify(size, root) {
      let largest = root;
      const left = 2 * root + 1;
      const right = 2 * root + 2;

      if (left < size) {
        rec.compare(left, largest, `Heap compare ${arr[left]} and ${arr[largest]}`);
        if (arr[left] > arr[largest]) largest = left;
      }

      if (right < size) {
        rec.compare(right, largest, `Heap compare ${arr[right]} and ${arr[largest]}`);
        if (arr[right] > arr[largest]) largest = right;
      }

      if (largest !== root) {
        rec.swap(root, largest, `Heapify swap ${arr[root]} and ${arr[largest]}`);
        heapify(size, largest);
      }
    }

    for (let i = Math.floor(n / 2) - 1; i >= 0; i -= 1) {
      heapify(n, i);
    }

    for (let end = n - 1; end > 0; end -= 1) {
      rec.swap(0, end, `Extract max ${arr[0]} to index ${end}`);
      sorted.add(end);
      rec.markSorted(Array.from(sorted), `Index ${end} sorted`);
      heapify(end, 0);
    }

    if (n > 0) sorted.add(0);
    rec.finish("Heap Sort finished");
    return { meta: ALGORITHM_META.heap, stats: rec.stats, events: rec.events, result: rec.arr };
  }

  const TRACERS = {
    bubble: traceBubbleSort,
    selection: traceSelectionSort,
    insertion: traceInsertionSort,
    merge: traceMergeSort,
    quick: traceQuickSort,
    heap: traceHeapSort
  };

  function runAlgorithmTrace(algorithmId, input) {
    const fn = TRACERS[algorithmId] || TRACERS.bubble;
    const cleanInput = Array.isArray(input) ? input.map(Number) : [];
    return fn(cleanInput);
  }

  global.SortTraceAlgorithms = {
    meta: ALGORITHM_META,
    list: Object.values(ALGORITHM_META),
    runTrace: runAlgorithmTrace
  };
})(window);
