// ============================================================
// Board Configuration
// ============================================================
const CONFIG = {
  COLS: 9,        // columns: 0 (left) ~ 8 (right)
  ROWS: 10,       // rows:    0 (top / Cho side) ~ 9 (bottom / Han side)
  CELL_SIZE: 64,  // pixels between adjacent intersections
  PADDING: 52,    // canvas padding around the grid

  COLORS: {
    boardGradientInner: '#EDD07A',
    boardGradientOuter: '#A87830',
    line:               '#6B3E26',
    border:             '#3D1E0A',
    intersectionDot:    'rgba(70, 35, 10, 0.45)',
    riverFill:          'rgba(110, 170, 220, 0.07)',
    riverText:          'rgba(70, 38, 10, 0.50)',
  },
};

// ============================================================
// Palace Definitions
// ============================================================
// Each palace is a 3×3 block of intersections.
// The two corner-to-corner diagonals form the distinctive X mark.
//
//  Cho (초/楚) palace — top center,    rows 0-2
//  Han (한/漢) palace — bottom center, rows 7-9
//  Both palaces span columns 3-5.
const PALACES = {
  cho: { colMin: 3, colMax: 5, rowMin: 0, rowMax: 2 },
  han: { colMin: 3, colMax: 5, rowMin: 7, rowMax: 9 },
};

// ============================================================
// Coordinate System  —  nodes[col][row]
// ============================================================
// The board has 9 × 10 = 90 intersection nodes.
// Each node stores its grid address and a piece slot (null = empty).
//
//  col: 0 = leftmost column,  8 = rightmost column
//  row: 0 = Cho (top) side,   9 = Han (bottom) side
//
// Access pattern: nodes[col][row].piece
const nodes = Array.from({ length: CONFIG.COLS }, (_, col) =>
  Array.from({ length: CONFIG.ROWS }, (_, row) => ({
    col,
    row,
    piece: null, // will hold piece data in later stages
  }))
);

// ============================================================
// Canvas Setup
// ============================================================
const canvas = document.getElementById('janggiBoard');
const ctx    = canvas.getContext('2d');

const gridW = (CONFIG.COLS - 1) * CONFIG.CELL_SIZE; // 512 px
const gridH = (CONFIG.ROWS - 1) * CONFIG.CELL_SIZE; // 576 px

canvas.width  = gridW + CONFIG.PADDING * 2; // 616 px
canvas.height = gridH + CONFIG.PADDING * 2; // 680 px

/** Convert a grid coordinate (col, row) to a canvas pixel position. */
function toPixel(col, row) {
  return {
    x: CONFIG.PADDING + col * CONFIG.CELL_SIZE,
    y: CONFIG.PADDING + row * CONFIG.CELL_SIZE,
  };
}

// ============================================================
// Drawing Helpers
// ============================================================

function drawBackground() {
  const cx = canvas.width  / 2;
  const cy = canvas.height / 2;
  const r  = Math.hypot(canvas.width, canvas.height) * 0.55;

  const grad = ctx.createRadialGradient(cx, cy * 0.7, 0, cx, cy, r);
  grad.addColorStop(0,   CONFIG.COLORS.boardGradientInner);
  grad.addColorStop(0.8, CONFIG.COLORS.boardGradientOuter);
  grad.addColorStop(1,   '#7A5618');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
}

function drawGrid() {
  ctx.strokeStyle = CONFIG.COLORS.line;
  ctx.lineWidth   = 1;

  // Horizontal lines — one per row
  for (let row = 0; row < CONFIG.ROWS; row++) {
    const { x: x1, y } = toPixel(0, row);
    const { x: x2 }    = toPixel(CONFIG.COLS - 1, row);
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
  }

  // Vertical lines — one per column
  for (let col = 0; col < CONFIG.COLS; col++) {
    const { x, y: y1 } = toPixel(col, 0);
    const { y: y2 }    = toPixel(col, CONFIG.ROWS - 1);
    ctx.beginPath();
    ctx.moveTo(x, y1);
    ctx.lineTo(x, y2);
    ctx.stroke();
  }
}

function drawBorder() {
  const { x: x1, y: y1 } = toPixel(0, 0);
  const { x: x2, y: y2 } = toPixel(CONFIG.COLS - 1, CONFIG.ROWS - 1);

  ctx.strokeStyle = CONFIG.COLORS.border;
  ctx.lineWidth   = 2.5;
  ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
}

function drawPalace(palace) {
  const { colMin, colMax, rowMin, rowMax } = palace;

  const tl = toPixel(colMin, rowMin);
  const tr = toPixel(colMax, rowMin);
  const bl = toPixel(colMin, rowMax);
  const br = toPixel(colMax, rowMax);

  ctx.strokeStyle = CONFIG.COLORS.line;
  ctx.lineWidth   = 1;

  // Diagonal ↘
  ctx.beginPath();
  ctx.moveTo(tl.x, tl.y);
  ctx.lineTo(br.x, br.y);
  ctx.stroke();

  // Diagonal ↙
  ctx.beginPath();
  ctx.moveTo(tr.x, tr.y);
  ctx.lineTo(bl.x, bl.y);
  ctx.stroke();
}

function drawRiver() {
  // The river gap lies between row 4 and row 5.
  const { x: x1, y: y1 } = toPixel(0, 4);
  const { x: x2, y: y2 } = toPixel(CONFIG.COLS - 1, 5);
  const midY = (y1 + y2) / 2;
  const gapH = y2 - y1;

  // Subtle blue tint in the river band
  ctx.fillStyle = CONFIG.COLORS.riverFill;
  ctx.fillRect(x1, y1, x2 - x1, gapH);

  // Side labels  초(楚) ·· 한(漢)
  const fontSize = Math.round(CONFIG.CELL_SIZE * 0.38);
  ctx.font         = `bold ${fontSize}px serif`;
  ctx.fillStyle    = CONFIG.COLORS.riverText;
  ctx.textBaseline = 'middle';

  ctx.textAlign = 'left';
  ctx.fillText('초(楚)', x1 + 6, midY);

  ctx.textAlign = 'right';
  ctx.fillText('한(漢)', x2 - 6, midY);
}

function drawIntersectionDots() {
  ctx.fillStyle = CONFIG.COLORS.intersectionDot;
  for (let col = 0; col < CONFIG.COLS; col++) {
    for (let row = 0; row < CONFIG.ROWS; row++) {
      const { x, y } = toPixel(col, row);
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

// ============================================================
// Main Render
// ============================================================
function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();
  drawGrid();
  drawBorder();
  drawPalace(PALACES.cho);
  drawPalace(PALACES.han);
  drawRiver();
  drawIntersectionDots();
}

render();
