// ============================================================
// Board Configuration
// ============================================================
const CONFIG = {
  COLS: 9,          // columns: 0 (left) ~ 8 (right)
  ROWS: 10,         // rows:    0 (top / Cho side) ~ 9 (bottom / Han side)
  CELL_SIZE: 64,    // pixels between adjacent intersections
  PADDING: 52,      // canvas padding around the grid
  PIECE_RADIUS: 24, // piece circle radius in pixels

  COLORS: {
    boardGradientInner: '#EDD07A',
    boardGradientOuter: '#A87830',
    line:               '#6B3E26',
    border:             '#3D1E0A',
    intersectionDot:    'rgba(70, 35, 10, 0.45)',
    riverFill:          'rgba(110, 170, 220, 0.07)',
    riverText:          'rgba(70, 38, 10, 0.50)',
    selectedRing:       'rgba(255, 210, 0, 0.92)',
  },
};

// ============================================================
// Side Definitions
// ============================================================
// cho (초/楚): top side,    rows 0-4  — displayed in blue
// han (한/漢): bottom side, rows 5-9  — displayed in red
const SIDES = {
  cho: {
    label:     '초나라',
    color:     '#1A5FA8',
    darkColor: '#0D3B6E',
    fillColor: '#EEF4FF',
  },
  han: {
    label:     '한나라',
    color:     '#C41230',
    darkColor: '#8B0019',
    fillColor: '#FFF2F2',
  },
};

// ============================================================
// Piece Type Definitions
// ============================================================
// Each type carries a display character and Korean label per side.
// Cho uses 楚/砲/卒; Han uses 漢/包/兵 to distinguish sides visually.
const PIECE_TYPES = {
  king:    { cho: { char: '楚', label: '왕(楚)' }, han: { char: '漢', label: '왕(漢)' } },
  cha:     { cho: { char: '車', label: '차(車)' }, han: { char: '車', label: '차(車)' } },
  po:      { cho: { char: '砲', label: '포(砲)' }, han: { char: '包', label: '포(包)' } },
  ma:      { cho: { char: '馬', label: '마(馬)' }, han: { char: '馬', label: '마(馬)' } },
  sang:    { cho: { char: '象', label: '상(象)' }, han: { char: '象', label: '상(象)' } },
  sa:      { cho: { char: '士', label: '사(士)' }, han: { char: '士', label: '사(士)' } },
  soldier: { cho: { char: '卒', label: '졸(卒)' }, han: { char: '兵', label: '병(兵)' } },
};

// ============================================================
// Palace Definitions
// ============================================================
// Cho palace: top-center  (rows 0-2, cols 3-5)
// Han palace: bottom-center (rows 7-9, cols 3-5)
const PALACES = {
  cho: { colMin: 3, colMax: 5, rowMin: 0, rowMax: 2 },
  han: { colMin: 3, colMax: 5, rowMin: 7, rowMax: 9 },
};

// ============================================================
// Coordinate System  —  nodes[col][row]
// ============================================================
// 9 × 10 = 90 intersection nodes.
// Each node: { col, row, piece }  where piece is null or a piece object.
//
//  col: 0 = leftmost,  8 = rightmost
//  row: 0 = cho (top), 9 = han (bottom)
const nodes = Array.from({ length: CONFIG.COLS }, (_, col) =>
  Array.from({ length: CONFIG.ROWS }, (_, row) => ({
    col,
    row,
    piece: null,
  }))
);

// ============================================================
// Initial Piece Placement  (표준형 / Standard Layout)
// ============================================================
//  - King (궁)    : palace center — col 4, rows 1 (cho) / 8 (han)
//  - Guards (사)  : cols 3 & 5 of the back rank
//  - Cannons (포) : cols 1 & 7 of the second inner row
//  - Soldiers     : even cols (0,2,4,6,8) of the forward row
const INITIAL_PIECES = [
  // ── Cho side (top, rows 0-3) ──────────────────────────────
  { type: 'cha',     side: 'cho', col: 0, row: 0 },
  { type: 'ma',      side: 'cho', col: 1, row: 0 },
  { type: 'sang',    side: 'cho', col: 2, row: 0 },
  { type: 'sa',      side: 'cho', col: 3, row: 0 },
  { type: 'sa',      side: 'cho', col: 5, row: 0 },
  { type: 'sang',    side: 'cho', col: 6, row: 0 },
  { type: 'ma',      side: 'cho', col: 7, row: 0 },
  { type: 'cha',     side: 'cho', col: 8, row: 0 },
  { type: 'king',    side: 'cho', col: 4, row: 1 },  // palace center
  { type: 'po',      side: 'cho', col: 1, row: 2 },
  { type: 'po',      side: 'cho', col: 7, row: 2 },
  { type: 'soldier', side: 'cho', col: 0, row: 3 },
  { type: 'soldier', side: 'cho', col: 2, row: 3 },
  { type: 'soldier', side: 'cho', col: 4, row: 3 },
  { type: 'soldier', side: 'cho', col: 6, row: 3 },
  { type: 'soldier', side: 'cho', col: 8, row: 3 },

  // ── Han side (bottom, rows 6-9) ───────────────────────────
  { type: 'soldier', side: 'han', col: 0, row: 6 },
  { type: 'soldier', side: 'han', col: 2, row: 6 },
  { type: 'soldier', side: 'han', col: 4, row: 6 },
  { type: 'soldier', side: 'han', col: 6, row: 6 },
  { type: 'soldier', side: 'han', col: 8, row: 6 },
  { type: 'po',      side: 'han', col: 1, row: 7 },
  { type: 'po',      side: 'han', col: 7, row: 7 },
  { type: 'king',    side: 'han', col: 4, row: 8 },  // palace center
  { type: 'cha',     side: 'han', col: 0, row: 9 },
  { type: 'ma',      side: 'han', col: 1, row: 9 },
  { type: 'sang',    side: 'han', col: 2, row: 9 },
  { type: 'sa',      side: 'han', col: 3, row: 9 },
  { type: 'sa',      side: 'han', col: 5, row: 9 },
  { type: 'sang',    side: 'han', col: 6, row: 9 },
  { type: 'ma',      side: 'han', col: 7, row: 9 },
  { type: 'cha',     side: 'han', col: 8, row: 9 },
];

// ============================================================
// Board State
// ============================================================
let selectedNode = null;

function initBoard() {
  for (let col = 0; col < CONFIG.COLS; col++)
    for (let row = 0; row < CONFIG.ROWS; row++)
      nodes[col][row].piece = null;

  INITIAL_PIECES.forEach(p => {
    nodes[p.col][p.row].piece = { ...p };
  });
}

// ============================================================
// Canvas Setup
// ============================================================
const canvas = document.getElementById('janggiBoard');
const ctx    = canvas.getContext('2d');

const gridW = (CONFIG.COLS - 1) * CONFIG.CELL_SIZE; // 512 px
const gridH = (CONFIG.ROWS - 1) * CONFIG.CELL_SIZE; // 576 px

canvas.width  = gridW + CONFIG.PADDING * 2; // 616 px
canvas.height = gridH + CONFIG.PADDING * 2; // 680 px

/** Grid coordinate → canvas pixel position */
function toPixel(col, row) {
  return {
    x: CONFIG.PADDING + col * CONFIG.CELL_SIZE,
    y: CONFIG.PADDING + row * CONFIG.CELL_SIZE,
  };
}

// ============================================================
// Board Drawing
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

  for (let row = 0; row < CONFIG.ROWS; row++) {
    const { x: x1, y } = toPixel(0, row);
    const { x: x2 }    = toPixel(CONFIG.COLS - 1, row);
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
  }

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

  ctx.beginPath(); ctx.moveTo(tl.x, tl.y); ctx.lineTo(br.x, br.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tr.x, tr.y); ctx.lineTo(bl.x, bl.y); ctx.stroke();
}

function drawRiver() {
  const { x: x1, y: y1 } = toPixel(0, 4);
  const { x: x2, y: y2 } = toPixel(CONFIG.COLS - 1, 5);
  const midY = (y1 + y2) / 2;

  ctx.fillStyle = CONFIG.COLORS.riverFill;
  ctx.fillRect(x1, y1, x2 - x1, y2 - y1);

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
// Piece Drawing
// ============================================================

function drawPiece(piece, isSelected) {
  const { x, y } = toPixel(piece.col, piece.row);
  const r    = CONFIG.PIECE_RADIUS;
  const side = SIDES[piece.side];
  const char = PIECE_TYPES[piece.type][piece.side].char;

  ctx.save();
  ctx.translate(x, y);

  // Selection ring — drawn behind the piece
  if (isSelected) {
    ctx.beginPath();
    ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = CONFIG.COLORS.selectedRing;
    ctx.lineWidth   = 3.5;
    ctx.stroke();
  }

  // Drop shadow
  ctx.shadowColor    = 'rgba(0, 0, 0, 0.40)';
  ctx.shadowBlur     = 6;
  ctx.shadowOffsetY  = 2.5;

  // Piece fill
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = side.fillColor;
  ctx.fill();

  ctx.shadowColor   = 'transparent';
  ctx.shadowBlur    = 0;
  ctx.shadowOffsetY = 0;

  // Outer border ring
  ctx.strokeStyle = side.darkColor;
  ctx.lineWidth   = 2.5;
  ctx.stroke();

  // Inner decorative ring
  ctx.beginPath();
  ctx.arc(0, 0, r - 5, 0, Math.PI * 2);
  ctx.strokeStyle = side.color;
  ctx.lineWidth   = 1.2;
  ctx.stroke();

  // Chinese character
  const fontSize = Math.round(r * 1.05);
  ctx.font         = `bold ${fontSize}px serif`;
  ctx.fillStyle    = side.color;
  ctx.textAlign    = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, 0, 1);

  ctx.restore();
}

function drawPieces() {
  for (let col = 0; col < CONFIG.COLS; col++) {
    for (let row = 0; row < CONFIG.ROWS; row++) {
      const { piece } = nodes[col][row];
      if (!piece) continue;
      const isSelected =
        selectedNode !== null &&
        selectedNode.col === col &&
        selectedNode.row === row;
      drawPiece(piece, isSelected);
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
  drawPieces();
}

// ============================================================
// Click Interaction
// ============================================================

function showPieceInfo(text, side) {
  const el = document.getElementById('pieceInfo');
  el.textContent  = text;
  el.dataset.side = side;
  el.classList.add('visible');
}

function hidePieceInfo() {
  document.getElementById('pieceInfo').classList.remove('visible');
}

canvas.addEventListener('click', (e) => {
  const rect   = canvas.getBoundingClientRect();
  const scaleX = canvas.width  / rect.width;
  const scaleY = canvas.height / rect.height;
  const px = (e.clientX - rect.left) * scaleX;
  const py = (e.clientY - rect.top)  * scaleY;

  const col = Math.round((px - CONFIG.PADDING) / CONFIG.CELL_SIZE);
  const row = Math.round((py - CONFIG.PADDING) / CONFIG.CELL_SIZE);

  if (col < 0 || col >= CONFIG.COLS || row < 0 || row >= CONFIG.ROWS) {
    selectedNode = null;
    hidePieceInfo();
    render();
    return;
  }

  const node = nodes[col][row];
  if (node.piece) {
    selectedNode = node;
    const { side, type } = node.piece;
    const info = `${SIDES[side].label}의 ${PIECE_TYPES[type][side].label}  —  위치 (${col}, ${row})`;
    console.log('[Janggi]', info);
    showPieceInfo(info, side);
  } else {
    selectedNode = null;
    hidePieceInfo();
  }

  render();
});

// ============================================================
// Init
// ============================================================
initBoard();
render();
