const canvas = document.getElementById("gridCanvas");
const ctx = canvas.getContext("2d");
const rows = 20;
const cols = 20;
const cellSize = canvas.width / cols;

let grid = [], start = null, end = null, placing = "wall", stepCount = 0;

function initGrid() {
  grid = [];
  for (let y = 0; y < rows; y++) {
    let row = [];
    for (let x = 0; x < cols; x++) {
      row.push({ x, y, isWall: false, visited: false, parent: null });
    }
    grid.push(row);
  }
  start = null;
  end = null;
  stepCount = 0;
  updateStepCounter();
  drawGrid();
}

function drawGrid() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let row of grid) {
    for (let cell of row) {
      const isStart = start && cell.x === start.x && cell.y === start.y;
      const isEnd = end && cell.x === end.x && cell.y === end.y;
      ctx.fillStyle =
        isStart ? "green" :
        isEnd ? "red" :
        cell.isWall ? "black" :
        cell.visited ? "lightblue" : "white";
      ctx.fillRect(cell.x * cellSize, cell.y * cellSize, cellSize, cellSize);
      ctx.strokeStyle = "gray";
      ctx.strokeRect(cell.x * cellSize, cell.y * cellSize, cellSize, cellSize);
    }
  }
}

function setMode(mode) {
  placing = mode;
}

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const x = Math.floor((e.clientX - rect.left) / cellSize);
  const y = Math.floor((e.clientY - rect.top) / cellSize);
  const cell = grid[y][x];
  if (placing === "start") start = { x, y };
  else if (placing === "end") end = { x, y };
  else if (placing === "wall" && !isStartOrEnd(cell)) cell.isWall = !cell.isWall;
  drawGrid();
});

function isStartOrEnd(cell) {
  return (start && cell.x === start.x && cell.y === start.y) ||
         (end && cell.x === end.x && cell.y === end.y);
}

function getNeighbors(cell) {
  const { x, y } = cell;
  const neighbors = [];
  if (y > 0) neighbors.push(grid[y - 1][x]);
  if (y < rows - 1) neighbors.push(grid[y + 1][x]);
  if (x > 0) neighbors.push(grid[y][x - 1]);
  if (x < cols - 1) neighbors.push(grid[y][x + 1]);
  return neighbors.filter(n => !n.isWall);
}

function updateStepCounter() {
  document.getElementById("stepCount").textContent = stepCount;
}

function getSpeed() {
  const max = 200;
  const min = 10;
  const sliderVal = parseInt(document.getElementById("speedSlider").value);
  return max - sliderVal + min;
}

function resetWalls() {
  for (let row of grid) for (let cell of row) cell.isWall = false;
  drawGrid();
}

function generateRandomMaze() {
  if (!start || !end) {
    alert("Please set both START and END points before generating a maze.");
    return;
  }

  for (let row of grid) {
    for (let cell of row) {
      const isStart = cell.x === start.x && cell.y === start.y;
      const isEnd = cell.x === end.x && cell.y === end.y;
      cell.isWall = (!isStart && !isEnd && Math.random() < 0.3);
    }
  }

  // Ensure a path from start to end (horizontal then vertical)
  let x = start.x, y = start.y;
  while (x !== end.x) {
    grid[y][x].isWall = false;
    x += (end.x > x) ? 1 : -1;
  }
  while (y !== end.y) {
    grid[y][x].isWall = false;
    y += (end.y > y) ? 1 : -1;
  }

  grid[end.y][end.x].isWall = false;

  drawGrid();
}

async function bfs() {
  let queue = [grid[start.y][start.x]];
  queue[0].visited = true;
  while (queue.length > 0) {
    const current = queue.shift();
    stepCount++;
    updateStepCounter();
    if (current.x === end.x && current.y === end.y) return drawPath(current);
    for (let neighbor of getNeighbors(current)) {
      if (!neighbor.visited) {
        neighbor.visited = true;
        neighbor.parent = current;
        queue.push(neighbor);
      }
    }
    drawGrid();
    await sleep(getSpeed());
  }
}

async function dfs(stack = [grid[start.y][start.x]]) {
  stack[0].visited = true;
  while (stack.length > 0) {
    const current = stack.pop();
    stepCount++;
    updateStepCounter();
    if (current.x === end.x && current.y === end.y) return drawPath(current);
    for (let neighbor of getNeighbors(current)) {
      if (!neighbor.visited) {
        neighbor.visited = true;
        neighbor.parent = current;
        stack.push(neighbor);
      }
    }
    drawGrid();
    await sleep(getSpeed());
  }
}

function drawPath(node) {
  let current = node.parent;
  while (current && !(current.x === start.x && current.y === start.y)) {
    ctx.fillStyle = "yellow";
    ctx.fillRect(current.x * cellSize, current.y * cellSize, cellSize, cellSize);
    ctx.strokeStyle = "gray";
    ctx.strokeRect(current.x * cellSize, current.y * cellSize, cellSize, cellSize);
    current = current.parent;
  }
}

function startPathfinding() {
  if (!start || !end) return alert("Please set both start and end points.");
  grid.flat().forEach(c => {
    c.visited = false;
    c.parent = null;
  });
  stepCount = 0;
  updateStepCounter();
  const algo = document.getElementById("algorithm").value;
  if (algo === "bfs") bfs();
  else if (algo === "dfs") dfs();
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

initGrid();