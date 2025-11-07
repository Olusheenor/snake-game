// Classic Snake - simple implementation
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const highEl = document.getElementById('highscore');
const startBtn = document.getElementById('startBtn');
const restartBtn = document.getElementById('restartBtn');
const overlay = document.getElementById('overlay');
const overlayScore = document.getElementById('overlayScore');
const overlayRestart = document.getElementById('overlayRestart');

const TILE = 20; // size of a grid tile in px
const ROWS = canvas.height / TILE; // 30 if canvas = 600
const COLS = canvas.width / TILE;

const OBSTACLE_COUNT = 6; // number of obstacles to spawn (adjust as desired)
const WRAP = true; // set true to allow snake to pass through walls

let snake; // array of {x,y}
let dir; // {x,y}
let nextDir;
let food;
let obstacles = []; // array of {x,y}
let score = 0;
let high = 0;
let speed = 8; // moves per second
let lastFrameTime = 0;
let running = false;
let inputLocked = false; // prevent multiple inputs in one frame

function resetGame(){
  snake = [ {x: Math.floor(COLS/2), y: Math.floor(ROWS/2)} ];
  dir = {x:0,y:0};
  nextDir = {x:0,y:0};
  obstacles = [];
  spawnObstacles();
  spawnFood();
  score = 0;
  speed = 8;
  updateHud();
  hideOverlay();
}

function startGame(){
  if (running) return;
  running = true;
  lastFrameTime = 0;
  window.requestAnimationFrame(loop);
}

function gameOver(){
  running = false;
  overlayScore.textContent = score;
  showOverlay();
  if (score > high) {
    high = score;
    localStorage.setItem('snake_high', high);
  }
  updateHud();
}

function spawnFood(){
  while(true){
    const x = Math.floor(Math.random()*COLS);
    const y = Math.floor(Math.random()*ROWS);
    // ensure food doesn't spawn on snake or obstacles
    if (!snake.some(s => s.x===x && s.y===y) && !obstacles.some(o => o.x===x && o.y===y)){
      food = {x,y};
      return;
    }
  }
}

// new: spawn obstacles avoiding the snake and each other
function spawnObstacles(){
  for (let i = 0; i < OBSTACLE_COUNT; i++){
    let tries = 0;
    while (tries < 200) {
      const x = Math.floor(Math.random()*COLS);
      const y = Math.floor(Math.random()*ROWS);
      // avoid snake head/start, existing obstacles
      const collideSnake = snake.some(s => s.x===x && s.y===y);
      const collideObstacle = obstacles.some(o => o.x===x && o.y===y);
      // also avoid spawning on the initial food if you call spawnFood first (we call obstacles first)
      if (!collideSnake && !collideObstacle){
        obstacles.push({x,y});
        break;
      }
      tries++;
    }
  }
}

function update(){
  if (nextDir.x===-dir.x && nextDir.y===-dir.y){
    // ignore reversing into self
  } else if (nextDir.x!==0 || nextDir.y!==0){
    dir = nextDir;
  }

  if (dir.x===0 && dir.y===0) return; // no movement yet

  let head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

  if (WRAP) {
    // wrap around edges
    if (head.x < 0) head.x = COLS - 1;
    if (head.x >= COLS) head.x = 0;
    if (head.y < 0) head.y = ROWS - 1;
    if (head.y >= ROWS) head.y = 0;
  } else {
    // wall collision - classic ends game on hitting wall
    if (head.x < 0 || head.x >= COLS || head.y < 0 || head.y >= ROWS){
      gameOver();
      return;
    }
  }

  // obstacle collision -> game over
  if (obstacles.some(o => o.x===head.x && o.y===head.y)){
    gameOver();
    return;
  }

  // self collision
  if (snake.some(s => s.x===head.x && s.y===head.y)){
    gameOver();
    return;
  }

  snake.unshift(head);

  // eat food
  if (head.x === food.x && head.y === food.y){
    score += 1;
    speed = Math.min(20, speed + 0.35); // gradually speed up
    spawnFood();
    updateHud();
  } else {
    snake.pop();
  }
}

function draw(){
  // clear
  ctx.fillStyle = '#001425';
  ctx.fillRect(0,0,canvas.width,canvas.height);

  // draw food
  drawRect(food.x, food.y, '#ff5252');

  // draw obstacles
  for (let i=0;i<obstacles.length;i++){
    const o = obstacles[i];
    drawRect(o.x, o.y, '#9e9e9e'); // grey obstacles
  }

  // draw snake
  for (let i=0;i<snake.length;i++){
    const s = snake[i];
    drawRect(s.x, s.y, i===0 ? '#00e676' : '#66ffa6');
  }

  // grid (subtle)
  ctx.strokeStyle = 'rgba(255,255,255,0.02)';
  ctx.lineWidth = 1;
  for (let x=0;x<=COLS;x++){
    ctx.beginPath(); ctx.moveTo(x*TILE,0); ctx.lineTo(x*TILE,canvas.height); ctx.stroke();
  }
  for (let y=0;y<=ROWS;y++){
    ctx.beginPath(); ctx.moveTo(0,y*TILE); ctx.lineTo(canvas.width,y*TILE); ctx.stroke();
  }
}

function drawRect(cx, cy, color){
  ctx.fillStyle = color;
  const pad = 2;
  ctx.fillRect(cx*TILE + pad, cy*TILE + pad, TILE - pad*2, TILE - pad*2);
}

function loop(time){
  if (!running) return;
  const secondsSinceLastFrame = (time - lastFrameTime) / 1000;
  const secondsPerFrame = 1 / speed;
  if (secondsSinceLastFrame >= secondsPerFrame){
    lastFrameTime = time;
    inputLocked = false;
    update();
    draw();
  }
  window.requestAnimationFrame(loop);
}

function updateHud(){
  scoreEl.textContent = score;
  highEl.textContent = high;
}

function showOverlay(){ overlay.classList.remove('hidden'); }
function hideOverlay(){ overlay.classList.add('hidden'); }

// input
window.addEventListener('keydown', e => {
  const key = e.key;
  if (inputLocked) return;
  if (key === 'ArrowUp' || key === 'w' || key === 'W'){
    nextDir = {x:0,y:-1}; inputLocked = true;
  } else if (key === 'ArrowDown' || key === 's' || key === 'S'){
    nextDir = {x:0,y:1}; inputLocked = true;
  } else if (key === 'ArrowLeft' || key === 'a' || key === 'A'){
    nextDir = {x:-1,y:0}; inputLocked = true;
  } else if (key === 'ArrowRight' || key === 'd' || key === 'D'){
    nextDir = {x:1,y:0}; inputLocked = true;
  } else if (key === ' '){
    if (!running) startGame();
  }
});

// buttons
startBtn.addEventListener('click', ()=>{ startGame(); });
restartBtn.addEventListener('click', ()=>{ resetGame(); startGame(); });
overlayRestart.addEventListener('click', ()=>{ resetGame(); startGame(); });

// init
function init(){
  const stored = parseInt(localStorage.getItem('snake_high')||'0',10);
  if (!Number.isNaN(stored)) high = stored;
  resetGame();
  updateHud();
  draw();
}

init();
