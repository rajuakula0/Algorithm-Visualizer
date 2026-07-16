const canvas = document.getElementById("sortingCanvas");
const ctx = canvas.getContext("2d");
const canvasWidth = canvas.width;
const canvasHeight = canvas.height;

let array = [];
let compCount = 0, swapCount = 0;
let mediaRecorder, recordedChunks = [];

let paused = false;
let stopped = false;

function sleep(ms) {
  return new Promise(resolve => {
    const wait = () => {
      if (stopped) return resolve("stopped");
      if (!paused) return setTimeout(resolve, ms);
      requestAnimationFrame(wait);
    };
    wait();
  });
}

function getDelay() {
  const speed = parseInt(document.getElementById("speed").value);
  return 1000 - speed; // ✅ Now higher value = faster animation
}

function generateArray() {
  const count = parseInt(document.getElementById("barCount").value);
  if (isNaN(count) || count < 5 || count > 200) {
    alert("Please enter a number between 5 and 200.");
    return;
  }
  array = Array.from({ length: count }, () => Math.floor(Math.random() * canvasHeight));
  compCount = 0;
  swapCount = 0;
  updateStats();
  drawArray();
}

function loadCustomArray() {
  const input = document.getElementById("customInput").value;
  const nums = input.split(",").map(n => parseInt(n.trim()));
  if (nums.some(isNaN)) {
    alert("Enter valid numbers.");
    return;
  }
  array = nums;
  compCount = 0;
  swapCount = 0;
  updateStats();
  drawArray();
}

function drawArray(highlight = []) {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  const barWidth = canvasWidth / array.length;

  array.forEach((val, i) => {
    ctx.fillStyle = highlight.includes(i) ? "red" : "blue";
    ctx.fillRect(i * barWidth, canvasHeight - val, barWidth - 1, val);
    ctx.fillStyle = "black";
    ctx.font = "12px Arial";
    ctx.fillText(val, i * barWidth + 2, canvasHeight - val - 5);
  });
}

function updateStats() {
  document.getElementById("compCount").textContent = compCount;
  document.getElementById("swapCount").textContent = swapCount;
}

async function startSort() {
  paused = false;
  stopped = false;
  compCount = 0;
  swapCount = 0;
  updateStats();

  const algo = document.getElementById("algorithm").value;
  switch (algo) {
    case "bubble": await bubbleSort(); break;
    case "selection": await selectionSort(); break;
    case "insertion": await insertionSort(); break;
    case "quick": await quickSort(0, array.length - 1); break;
    case "merge": await mergeSort(0, array.length - 1); break;
    case "heap": await heapSort(); break;
  }

  drawArray();
  if (!stopped) setTimeout(() => alert("Sorted:\n" + array.join(", ")), 100);
}

function pauseSort() {
  paused = true;
}

function resumeSort() {
  paused = false;
}

function stopSort() {
  stopped = true;
  paused = false;
}

async function bubbleSort() {
  const n = array.length;
  for (let i = 0; i < n - 1 && !stopped; i++) {
    for (let j = 0; j < n - i - 1 && !stopped; j++) {
      compCount++;
      if (array[j] > array[j + 1]) {
        swapCount++;
        [array[j], array[j + 1]] = [array[j + 1], array[j]];
        drawArray([j, j + 1]);
        updateStats();
        await sleep(getDelay());
      }
    }
  }
}

async function selectionSort() {
  for (let i = 0; i < array.length && !stopped; i++) {
    let min = i;
    for (let j = i + 1; j < array.length && !stopped; j++) {
      compCount++;
      if (array[j] < array[min]) min = j;
    }
    if (i !== min) {
      swapCount++;
      [array[i], array[min]] = [array[min], array[i]];
    }
    drawArray([i, min]);
    updateStats();
    await sleep(getDelay());
  }
}

async function insertionSort() {
  for (let i = 1; i < array.length && !stopped; i++) {
    let key = array[i], j = i - 1;
    while (j >= 0 && array[j] > key && !stopped) {
      compCount++;
      array[j + 1] = array[j];
      j--;
      swapCount++;
      drawArray([j + 1, i]);
      updateStats();
      await sleep(getDelay());
    }
    array[j + 1] = key;
    drawArray([j + 1, i]);
    updateStats();
    await sleep(getDelay());
  }
}

async function quickSort(low, high) {
  if (low < high && !stopped) {
    let pi = await partition(low, high);
    await quickSort(low, pi - 1);
    await quickSort(pi + 1, high);
  }
}

async function partition(low, high) {
  let pivot = array[high];
  let i = low - 1;
  for (let j = low; j < high && !stopped; j++) {
    compCount++;
    if (array[j] < pivot) {
      i++;
      swapCount++;
      [array[i], array[j]] = [array[j], array[i]];
      drawArray([i, j]);
      updateStats();
      await sleep(getDelay());
    }
  }
  swapCount++;
  [array[i + 1], array[high]] = [array[high], array[i + 1]];
  drawArray([i + 1, high]);
  updateStats();
  await sleep(getDelay());
  return i + 1;
}

async function mergeSort(start, end) {
  if (start >= end || stopped) return;
  const mid = Math.floor((start + end) / 2);
  await mergeSort(start, mid);
  await mergeSort(mid + 1, end);
  await merge(start, mid, end);
}

async function merge(start, mid, end) {
  let left = array.slice(start, mid + 1);
  let right = array.slice(mid + 1, end + 1);
  let i = 0, j = 0, k = start;

  while (i < left.length && j < right.length && !stopped) {
    compCount++;
    if (left[i] <= right[j]) array[k++] = left[i++];
    else array[k++] = right[j++];
    swapCount++;
    drawArray([k - 1]);
    updateStats();
    await sleep(getDelay());
  }

  while (i < left.length && !stopped) {
    array[k++] = left[i++];
    swapCount++;
    drawArray([k - 1]);
    updateStats();
    await sleep(getDelay());
  }

  while (j < right.length && !stopped) {
    array[k++] = right[j++];
    swapCount++;
    drawArray([k - 1]);
    updateStats();
    await sleep(getDelay());
  }
}

async function heapSort() {
  const n = array.length;
  for (let i = Math.floor(n / 2 - 1); i >= 0 && !stopped; i--) await heapify(n, i);
  for (let i = n - 1; i > 0 && !stopped; i--) {
    swapCount++;
    [array[0], array[i]] = [array[i], array[0]];
    drawArray([0, i]);
    updateStats();
    await sleep(getDelay());
    await heapify(i, 0);
  }
}

async function heapify(n, i) {
  let largest = i;
  let l = 2 * i + 1, r = 2 * i + 2;

  if (l < n && array[l] > array[largest]) largest = l;
  if (r < n && array[r] > array[largest]) largest = r;

  if (largest !== i && !stopped) {
    swapCount++;
    [array[i], array[largest]] = [array[largest], array[i]];
    drawArray([i, largest]);
    updateStats();
    await sleep(getDelay());
    await heapify(n, largest);
  }
}

function startRecording() {
  const stream = canvas.captureStream();
  mediaRecorder = new MediaRecorder(stream, { mimeType: "video/webm" });

  mediaRecorder.ondataavailable = e => {
    if (e.data.size > 0) recordedChunks.push(e.data);
  };

  mediaRecorder.onstop = () => {
    const blob = new Blob(recordedChunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sorting_visualizer.webm";
    a.click();
  };

  recordedChunks = [];
  mediaRecorder.start();
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop();
}
