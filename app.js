/**
 * DSA Visualizer — app.js
 * Modular, well-commented vanilla JS
 */

/* ================================================================
   1. UTILITIES
   ================================================================ */

/** Delay helper used by animation steps */
const sleep = ms => new Promise(res => setTimeout(res, ms));

/** Clamp a value between min and max */
const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/** Generate a random integer in [lo, hi] */
const randInt = (lo, hi) => Math.floor(Math.random() * (hi - lo + 1)) + lo;

/** Show the operation log entry */
function setLog(html) {
  const log = document.getElementById('operationLog');
  log.innerHTML = `<span class="log-entry">${html}</span>`;
}


/* ================================================================
   2. THEME TOGGLE
   ================================================================ */
(function initTheme() {
  const btn = document.getElementById('themeToggle');
  const root = document.documentElement;
  btn.addEventListener('click', () => {
    const isDark = root.dataset.theme === 'dark';
    root.dataset.theme = isDark ? 'light' : 'dark';
    btn.textContent = isDark ? '☾' : '☀';
  });
})();


/* ================================================================
   3. TAB NAVIGATION
   ================================================================ */
(function initTabs() {
  document.getElementById('mainNav').addEventListener('click', e => {
    const btn = e.target.closest('.tab-btn');
    if (!btn) return;
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b === btn));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === `tab-${tab}`));
  });
})();


/* ================================================================
   4. DATA STRUCTURES MODULE
   ================================================================ */
const DS = (() => {
  /* ---- State ---- */
  let currentStruct = 'array';
  let data = [];          // generic data array
  let headIndex = 0;      // queue front pointer index (for queue display)

  /* ---- Complexity tables ---- */
  const COMPLEXITY = {
    array:      { access: 'O(1)', search: 'O(n)', insert: 'O(1)*', delete: 'O(n)', space: 'O(n)' },
    stack:      { access: 'O(n)', search: 'O(n)', insert: 'O(1)',  delete: 'O(1)', space: 'O(n)' },
    queue:      { access: 'O(n)', search: 'O(n)', insert: 'O(1)',  delete: 'O(1)', space: 'O(n)' },
    linkedlist: { access: 'O(n)', search: 'O(n)', insert: 'O(1)',  delete: 'O(n)', space: 'O(n)' },
  };

  /* ---- Update complexity bar ---- */
  function updateComplexity(type) {
    const c = COMPLEXITY[type];
    document.getElementById('cAccess').textContent = c.access;
    document.getElementById('cSearch').textContent = c.search;
    document.getElementById('cInsert').textContent = c.insert;
    document.getElementById('cDelete').textContent = c.delete;
    document.getElementById('cSpace').textContent  = c.space;
  }

  /* ---- Render ---- */
  function render(highlightIndex = -1, highlightType = 'highlight') {
    const visual = document.getElementById('structureVisual');
    visual.innerHTML = '';

    if (currentStruct === 'linkedlist') {
      renderLinkedList(visual, highlightIndex);
    } else if (currentStruct === 'stack') {
      renderStack(visual, highlightIndex, highlightType);
    } else if (currentStruct === 'queue') {
      renderQueue(visual, highlightIndex, highlightType);
    } else {
      renderArray(visual, highlightIndex, highlightType);
    }
  }

  /* ---- Array ---- */
  function renderArray(container, hl, hlType) {
    data.forEach((val, i) => {
      const wrap = document.createElement('div');
      wrap.className = 'ds-node';
      wrap.innerHTML = `
        <div class="node-box ${i === hl ? hlType : ''}">${val}</div>
        <div class="node-index">${i}</div>`;
      container.appendChild(wrap);
    });
  }

  /* ---- Stack (top at end of array) ---- */
  function renderStack(container, hl, hlType) {
    container.style.flexDirection = 'row';
    container.style.alignItems = 'flex-end';

    [...data].forEach((val, i) => {
      const wrap = document.createElement('div');
      wrap.className = 'ds-node';
      const isTop = i === data.length - 1;
      wrap.innerHTML = `
        ${isTop ? '<span class="stack-top-label">TOP ▼</span>' : ''}
        <div class="node-box ${i === hl ? hlType : ''}">${val}</div>
        <div class="node-index">${i}</div>`;
      container.appendChild(wrap);
    });
  }

  /* ---- Queue ---- */
  function renderQueue(container, hl, hlType) {
    if (data.length === 0) return;
    data.forEach((val, i) => {
      const isFirst = i === 0;
      const isLast  = i === data.length - 1;
      const wrap = document.createElement('div');
      wrap.className = 'ds-node';
      wrap.style.position = 'relative';
      wrap.innerHTML = `
        <div class="node-box ${i === hl ? hlType : ''}">${val}</div>
        <div class="node-index">${i}</div>
        ${isFirst ? '<span class="q-label">FRONT</span>' : ''}
        ${isLast && data.length > 1 ? '<span class="q-label" style="color:var(--accent)">REAR</span>' : ''}`;
      container.appendChild(wrap);
    });
  }

  /* ---- Linked List ---- */
  function renderLinkedList(container, hl) {
    container.style.flexWrap = 'wrap';
    container.style.alignItems = 'center';

    if (data.length === 0) {
      const nullLabel = document.createElement('div');
      nullLabel.className = 'll-null';
      nullLabel.textContent = 'HEAD → NULL';
      container.appendChild(nullLabel);
      return;
    }

    // HEAD label
    const head = document.createElement('div');
    head.className = 'll-null';
    head.style.marginBottom = '0';
    head.textContent = 'HEAD';
    container.appendChild(head);

    const arr = document.createElement('div');
    arr.className = 'll-arrow';
    arr.textContent = '→';
    container.appendChild(arr);

    data.forEach((val, i) => {
      const nodeWrap = document.createElement('div');
      nodeWrap.className = 'll-node-wrap';

      const box = document.createElement('div');
      box.className = `ll-box ${i === hl ? 'highlight' : ''}`;
      box.innerHTML = `<div class="ll-val">${val}</div><div class="ll-ptr">→</div>`;
      nodeWrap.appendChild(box);

      if (i < data.length - 1) {
        const a = document.createElement('div');
        a.className = 'll-arrow';
        a.textContent = '';
        nodeWrap.appendChild(a);
      }

      container.appendChild(nodeWrap);
    });

    const nullNode = document.createElement('div');
    nullNode.className = 'll-null';
    nullNode.style.marginBottom = '0';
    nullNode.innerHTML = '→ <span style="color:var(--danger)">NULL</span>';
    container.appendChild(nullNode);
  }

  /* ---- Operations ---- */
  async function push(val) {
    if (isNaN(val)) return setLog('<span class="log-err">✗ Invalid value</span>');
    val = parseInt(val);

    if (data.length >= 20) return setLog('<span class="log-err">✗ Structure full (max 20)</span>');

    data.push(val);
    render(data.length - 1, 'highlight');
    const name = { array: 'Array.push', stack: 'Stack.push', queue: 'Queue.enqueue', linkedlist: 'List.append' }[currentStruct];
    setLog(`<span class="log-op">${name}</span>(<span class="log-val">${val}</span>) → inserted at index <span class="log-val">${data.length - 1}</span>`);

    await sleep(600);
    render();
  }

  async function pop() {
    if (data.length === 0) return setLog('<span class="log-err">✗ Structure is empty</span>');
    const idx = currentStruct === 'queue' ? 0 : data.length - 1;
    const val = currentStruct === 'queue' ? data.shift() : data.pop();

    render(idx, 'highlight-danger');
    const name = { array: 'Array.pop', stack: 'Stack.pop', queue: 'Queue.dequeue', linkedlist: 'List.removeHead' }[currentStruct];
    setLog(`<span class="log-op">${name}</span>() → removed <span class="log-val">${val}</span>`);

    await sleep(500);
    render();
  }

  async function peek() {
    if (data.length === 0) return setLog('<span class="log-err">✗ Structure is empty</span>');
    const idx = currentStruct === 'queue' ? 0 : data.length - 1;
    const val = data[idx];

    render(idx, 'highlight-2');
    const name = { array: 'Array.peek', stack: 'Stack.peek', queue: 'Queue.front', linkedlist: 'List.head' }[currentStruct];
    setLog(`<span class="log-op">${name}</span>() → <span class="log-val">${val}</span>`);

    await sleep(800);
    render();
  }

  function clear() {
    data = [];
    render();
    setLog('<span class="log-op">reset</span>() → structure cleared');
  }

  function generateRandom() {
    const count = randInt(4, 10);
    data = Array.from({ length: count }, () => randInt(1, 99));
    render();
    setLog(`<span class="log-op">random</span>() → generated ${count} values`);
  }

  /* ---- Init structure switcher ---- */
  function init() {
    document.querySelectorAll('[data-struct]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-struct]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentStruct = btn.dataset.struct;
        data = [];
        updateComplexity(currentStruct);
        render();
        setLog(`<span class="log-op">switched</span>() → now viewing <span class="log-val">${currentStruct}</span>`);
      });
    });

    document.getElementById('btnPush').addEventListener('click', () => {
      push(document.getElementById('structInput').value);
    });
    document.getElementById('btnPop').addEventListener('click', pop);
    document.getElementById('btnPeek').addEventListener('click', peek);
    document.getElementById('btnRandom').addEventListener('click', generateRandom);
    document.getElementById('btnClearStruct').addEventListener('click', clear);

    document.getElementById('structInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') push(e.target.value);
    });

    updateComplexity('array');
    generateRandom();
  }

  return { init };
})();


/* ================================================================
   5. SORTING MODULE
   ================================================================ */
const SORT = (() => {
  /* ---- State ---- */
  let array      = [];
  let steps      = [];      // pre-computed animation frames
  let stepIdx    = 0;
  let playing    = false;
  let paused     = false;
  let animTimer  = null;
  let currentAlgo = 'bubble';
  let stats      = { steps: 0, comparisons: 0, swaps: 0 };

  /* ---- Complexity tables ---- */
  const SORT_COMPLEXITY = {
    bubble: { best: 'O(n)', avg: 'O(n²)', worst: 'O(n²)', space: 'O(1)',    stable: 'Yes' },
    merge:  { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n log n)', space: 'O(n)', stable: 'Yes' },
    quick:  { best: 'O(n log n)', avg: 'O(n log n)', worst: 'O(n²)',      space: 'O(log n)', stable: 'No' },
  };

  function updateSortComplexity(algo) {
    const c = SORT_COMPLEXITY[algo];
    document.getElementById('sBest').textContent   = c.best;
    document.getElementById('sAvg').textContent    = c.avg;
    document.getElementById('sWorst').textContent  = c.worst;
    document.getElementById('sSpace').textContent  = c.space;
    document.getElementById('sStable').textContent = c.stable;
  }

  /* ---- Render bars ---- */
  function renderBars(state = null) {
    const canvas = document.getElementById('sortCanvas');
    const arr = state ? state.array : array;
    const cmp = state ? (state.comparing || []) : [];
    const swp = state ? (state.swapping  || []) : [];
    const pvt = state ? (state.pivot != null ? [state.pivot] : []) : [];
    const done = state ? (state.done || []) : [];

    canvas.innerHTML = '';
    const max = Math.max(...arr, 1);
    const showVals = arr.length <= 30;

    arr.forEach((val, i) => {
      const bar = document.createElement('div');
      bar.className = 'sort-bar';
      bar.style.height = `${(val / max) * 100}%`;

      if (done.includes(i))      bar.classList.add('sorted');
      else if (swp.includes(i))  bar.classList.add('swapping');
      else if (pvt.includes(i))  bar.classList.add('pivot');
      else if (cmp.includes(i))  bar.classList.add('comparing');

      if (showVals) {
        const label = document.createElement('div');
        label.className = 'bar-val';
        label.textContent = val;
        bar.appendChild(label);
      }

      canvas.appendChild(bar);
    });
  }

  /* ---- Stat counter ---- */
  function updateStats() {
    document.getElementById('stepCounter').innerHTML =
      `Steps: <b>${stats.steps}</b> &nbsp;|&nbsp; Comparisons: <b>${stats.comparisons}</b> &nbsp;|&nbsp; Swaps: <b>${stats.swaps}</b>`;
  }

  /* ================================================================
     ALGORITHM: Generate animation steps (no DOM manipulation)
     Each step: { array, comparing, swapping, pivot, done }
     ================================================================ */

  /* ---- Bubble Sort ---- */
  function genBubbleSteps(input) {
    const arr = [...input];
    const frames = [];
    const n = arr.length;
    const done = new Set();

    for (let i = 0; i < n - 1; i++) {
      let swapped = false;
      for (let j = 0; j < n - i - 1; j++) {
        frames.push({ array: [...arr], comparing: [j, j+1], swapping: [], done: [...done] });
        if (arr[j] > arr[j+1]) {
          [arr[j], arr[j+1]] = [arr[j+1], arr[j]];
          swapped = true;
          frames.push({ array: [...arr], comparing: [], swapping: [j, j+1], done: [...done] });
        }
      }
      done.add(n - 1 - i);
      if (!swapped) { for (let k = 0; k < n; k++) done.add(k); break; }
    }
    done.add(0);
    frames.push({ array: [...arr], comparing: [], swapping: [], done: [...done] });
    return frames;
  }

  /* ---- Merge Sort ---- */
  function genMergeSteps(input) {
    const arr = [...input];
    const frames = [];
    mergeSortHelper(arr, 0, arr.length - 1, frames);
    const all = Array.from({ length: arr.length }, (_, i) => i);
    frames.push({ array: [...arr], comparing: [], swapping: [], done: all });
    return frames;
  }

  function mergeSortHelper(arr, lo, hi, frames) {
    if (lo >= hi) return;
    const mid = Math.floor((lo + hi) / 2);
    mergeSortHelper(arr, lo, mid, frames);
    mergeSortHelper(arr, mid + 1, hi, frames);
    merge(arr, lo, mid, hi, frames);
  }

  function merge(arr, lo, mid, hi, frames) {
    const left  = arr.slice(lo, mid + 1);
    const right = arr.slice(mid + 1, hi + 1);
    let i = 0, j = 0, k = lo;

    while (i < left.length && j < right.length) {
      frames.push({ array: [...arr], comparing: [lo + i, mid + 1 + j], swapping: [], done: [] });
      if (left[i] <= right[j]) {
        arr[k++] = left[i++];
      } else {
        arr[k++] = right[j++];
        frames.push({ array: [...arr], comparing: [], swapping: [k - 1], done: [] });
      }
    }
    while (i < left.length) { arr[k++] = left[i++]; }
    while (j < right.length) { arr[k++] = right[j++]; }
  }

  /* ---- Quick Sort ---- */
  function genQuickSteps(input) {
    const arr = [...input];
    const frames = [];
    quickSortHelper(arr, 0, arr.length - 1, frames);
    const all = Array.from({ length: arr.length }, (_, i) => i);
    frames.push({ array: [...arr], comparing: [], swapping: [], pivot: null, done: all });
    return frames;
  }

  function quickSortHelper(arr, lo, hi, frames) {
    if (lo >= hi) return;
    const p = partition(arr, lo, hi, frames);
    quickSortHelper(arr, lo, p - 1, frames);
    quickSortHelper(arr, p + 1, hi, frames);
  }

  function partition(arr, lo, hi, frames) {
    const pivot = arr[hi];
    let i = lo - 1;
    for (let j = lo; j < hi; j++) {
      frames.push({ array: [...arr], comparing: [j, hi], swapping: [], pivot: hi, done: [] });
      if (arr[j] <= pivot) {
        i++;
        [arr[i], arr[j]] = [arr[j], arr[i]];
        if (i !== j) frames.push({ array: [...arr], comparing: [], swapping: [i, j], pivot: hi, done: [] });
      }
    }
    [arr[i + 1], arr[hi]] = [arr[hi], arr[i + 1]];
    frames.push({ array: [...arr], comparing: [], swapping: [i + 1, hi], pivot: null, done: [] });
    return i + 1;
  }

  /* ---- Compute steps ---- */
  function computeSteps() {
    if (currentAlgo === 'bubble') steps = genBubbleSteps(array);
    else if (currentAlgo === 'merge') steps = genMergeSteps(array);
    else steps = genQuickSteps(array);
  }

  /* ---- Playback ---- */
  function getDelay() {
    const speed = parseInt(document.getElementById('speedSlider').value);
    return Math.round(650 / speed); // 1=650ms, 10=65ms
  }

  function playNext() {
    if (!playing || paused) return;
    if (stepIdx >= steps.length) {
      playing = false;
      updateButtons();
      return;
    }

    const frame = steps[stepIdx++];
    renderBars(frame);

    // Count stats
    if (frame.comparing && frame.comparing.length) stats.comparisons++;
    if (frame.swapping  && frame.swapping.length)  stats.swaps++;
    stats.steps++;
    updateStats();

    animTimer = setTimeout(playNext, getDelay());
  }

  function start() {
    if (playing && !paused) return;
    if (!playing) {
      computeSteps();
      stepIdx = 0;
      stats = { steps: 0, comparisons: 0, swaps: 0 };
    }
    playing = true;
    paused  = false;
    updateButtons();
    playNext();
  }

  function pause() {
    paused = !paused;
    document.getElementById('btnSortPause').textContent = paused ? '▶ Resume' : '⏸ Pause';
    if (!paused) playNext();
  }

  function reset() {
    clearTimeout(animTimer);
    playing = false; paused = false;
    stepIdx = 0;
    stats = { steps: 0, comparisons: 0, swaps: 0 };
    updateStats();
    generateArray(parseInt(document.getElementById('sizeSlider').value));
    renderBars();
    updateButtons();
    document.getElementById('btnSortPause').textContent = '⏸ Pause';
  }

  function updateButtons() {
    document.getElementById('btnSortStart').disabled = playing && !paused;
    document.getElementById('btnSortPause').disabled = !playing;
  }

  /* ---- Array generators ---- */
  function generateArray(size) {
    array = Array.from({ length: size }, () => randInt(5, 99));
    renderBars();
  }

  /* ---- Init ---- */
  function init() {
    // Algo switcher
    document.querySelectorAll('[data-algo]').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('[data-algo]').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentAlgo = btn.dataset.algo;
        updateSortComplexity(currentAlgo);
        reset();
      });
    });

    // Controls
    document.getElementById('btnSortStart').addEventListener('click', start);
    document.getElementById('btnSortPause').addEventListener('click', pause);
    document.getElementById('btnSortReset').addEventListener('click', reset);
    document.getElementById('btnSortRandom').addEventListener('click', () => {
      clearTimeout(animTimer); playing = false; paused = false;
      updateButtons();
      generateArray(parseInt(document.getElementById('sizeSlider').value));
      stats = { steps: 0, comparisons: 0, swaps: 0 }; updateStats();
    });

    // Custom input
    document.getElementById('btnSortCustom').addEventListener('click', () => {
      const raw = document.getElementById('sortCustomInput').value;
      const parsed = raw.split(',').map(s => parseInt(s.trim())).filter(n => !isNaN(n));
      if (parsed.length < 2) return alert('Enter at least 2 valid numbers.');
      clearTimeout(animTimer); playing = false; paused = false; updateButtons();
      array = parsed.slice(0, 60);
      document.getElementById('sizeSlider').value = array.length;
      document.getElementById('sizeVal').textContent = array.length;
      renderBars();
      stats = { steps: 0, comparisons: 0, swaps: 0 }; updateStats();
    });

    // Sliders
    document.getElementById('sizeSlider').addEventListener('input', e => {
      document.getElementById('sizeVal').textContent = e.target.value;
      if (!playing) generateArray(parseInt(e.target.value));
    });
    document.getElementById('speedSlider').addEventListener('input', e => {
      document.getElementById('speedVal').textContent = e.target.value;
    });

    updateSortComplexity('bubble');
    generateArray(20);
    updateButtons();
  }

  return { init };
})();


/* ================================================================
   6. BOOT
   ================================================================ */
document.addEventListener('DOMContentLoaded', () => {
  DS.init();
  SORT.init();
});