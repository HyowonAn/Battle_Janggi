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
    moveHint:           'rgba(80, 200, 80, 0.72)',   // green dot on empty square
    captureHint:        'rgba(255, 80, 30, 0.80)',   // red ring on capturable enemy
  },
};

// ============================================================
// Side Definitions
// ============================================================
// cho (초/楚): top side, rows 0-4  — displayed in blue
// han (한/漢): bottom side, rows 5-9 — displayed in red
const SIDES = {
  cho: { label: '초나라', color: '#1A5FA8', darkColor: '#0D3B6E', fillColor: '#EEF4FF' },
  han: { label: '한나라', color: '#C41230', darkColor: '#8B0019', fillColor: '#FFF2F2' },
};

// ============================================================
// Piece Type Definitions
// ============================================================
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
// cho palace: top-center  (rows 0-2, cols 3-5)
// han palace: bottom-center (rows 7-9, cols 3-5)
const PALACES = {
  cho: { colMin: 3, colMax: 5, rowMin: 0, rowMax: 2 },
  han: { colMin: 3, colMax: 5, rowMin: 7, rowMax: 9 },
};

// ============================================================
// Coordinate System  —  nodes[col][row]
// ============================================================
// 9 × 10 = 90 intersection nodes.
// Each node: { col, row, piece }  where piece is null or a piece object.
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
// Game State
// ============================================================
let currentTurn  = 'cho';   // cho goes first
let selectedNode = null;
let validMoves   = [];       // { col, row }[]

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
// Move Rules
// ============================================================

/**
 * 차(車): Moves any distance horizontally or vertically.
 * Blocked by any piece; can capture the first enemy encountered.
 */
function getChaMoveSets(col, row, side) {
  const moves = [];
  for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    let nc = col + dc;
    let nr = row + dr;
    while (nc >= 0 && nc < CONFIG.COLS && nr >= 0 && nr < CONFIG.ROWS) {
      const target = nodes[nc][nr].piece;
      if (target) {
        if (target.side !== side) moves.push({ col: nc, row: nr }); // capture
        break; // blocked regardless
      }
      moves.push({ col: nc, row: nr });
      nc += dc;
      nr += dr;
    }
  }
  return moves;
}

/**
 * 궁(King) & 사(Guard): One step along palace lines.
 *
 * Palace lines = orthogonal grid lines + the two X diagonals.
 * Diagonal moves are only valid when both source AND destination
 * lie on the same diagonal of the palace (main ↘ or anti ↙).
 *
 *  Main diagonal (↘):  (col - colMin) === (row - rowMin)
 *  Anti diagonal (↙):  (col - colMin) + (row - rowMin) === span  (span = 2 for 3×3)
 */
function getPalaceMoves(col, row, side) {
  const palace = PALACES[side];
  const { colMin, colMax, rowMin, rowMax } = palace;
  const span = colMax - colMin; // = 2

  const srcMainD = (col - colMin) === (row - rowMin);
  const srcAntiD = (col - colMin) + (row - rowMin) === span;

  const moves = [];

  // Orthogonal: one step H/V, must stay inside palace
  for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const nc = col + dc;
    const nr = row + dr;
    if (nc >= colMin && nc <= colMax && nr >= rowMin && nr <= rowMax)
      moves.push({ col: nc, row: nr });
  }

  // Diagonal: one step, only along an existing palace X line
  for (const [dc, dr] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    const nc = col + dc;
    const nr = row + dr;
    if (nc < colMin || nc > colMax || nr < rowMin || nr > rowMax) continue;

    const dstMainD = (nc - colMin) === (nr - rowMin);
    const dstAntiD = (nc - colMin) + (nr - rowMin) === span;

    if ((srcMainD && dstMainD) || (srcAntiD && dstAntiD))
      moves.push({ col: nc, row: nr });
  }

  // Remove squares occupied by a friendly piece
  return moves.filter(m => {
    const p = nodes[m.col][m.row].piece;
    return !p || p.side !== side;
  });
}

/**
 * Returns an array of valid destination {col, row} for the given piece.
 * 마·상·포·졸 rules are deferred to step 4 (return []).
 */
function getValidMoves(piece) {
  const { type, side, col, row } = piece;
  switch (type) {
    case 'cha':  return getChaMoveSets(col, row, side);
    case 'king': return getPalaceMoves(col, row, side);
    case 'sa':   return getPalaceMoves(col, row, side);
    default:     return []; // 마, 상, 포, 졸 → step 4
  }
}

// ============================================================
// Move Execution
// ============================================================
function executeMove(fromNode, toNode) {
  const piece      = fromNode.piece;
  fromNode.piece   = null;
  toNode.piece     = { ...piece, col: toNode.col, row: toNode.row };
  selectedNode     = null;
  validMoves       = [];
  currentTurn      = currentTurn === 'cho' ? 'han' : 'cho';
  updateTurnIndicator();
  hidePieceInfo();
}

// ============================================================
// Board Drawing
// ============================================================

function drawBackground() {
  const cx = canvas.width / 2;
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
    ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
  }

  for (let col = 0; col < CONFIG.COLS; col++) {
    const { x, y: y1 } = toPixel(col, 0);
    const { y: y2 }    = toPixel(col, CONFIG.ROWS - 1);
    ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke();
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
  ctx.font = `bold ${fontSize}px serif`;
  ctx.fillStyle    = CONFIG.COLORS.riverText;
  ctx.textBaseline = 'middle';
  ctx.textAlign    = 'left';  ctx.fillText('초(楚)', x1 + 6, midY);
  ctx.textAlign    = 'right'; ctx.fillText('한(漢)', x2 - 6, midY);
}

function drawIntersectionDots() {
  ctx.fillStyle = CONFIG.COLORS.intersectionDot;
  for (let col = 0; col < CONFIG.COLS; col++)
    for (let row = 0; row < CONFIG.ROWS; row++) {
      const { x, y } = toPixel(col, row);
      ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill();
    }
}

// ============================================================
// Valid Move Highlights
// ============================================================

/**
 * Drawn AFTER pieces so:
 *  - green dot  : visible on top of the empty intersection
 *  - red ring   : forms a glowing halo around the capturable enemy piece
 */
function drawValidMoveHints() {
  for (const { col, row } of validMoves) {
    const { x, y } = toPixel(col, row);
    const hasEnemy = !!nodes[col][row].piece;

    ctx.beginPath();
    if (hasEnemy) {
      // Capture indicator — ring just outside the piece
      ctx.arc(x, y, CONFIG.PIECE_RADIUS + 6, 0, Math.PI * 2);
      ctx.strokeStyle = CONFIG.COLORS.captureHint;
      ctx.lineWidth   = 3;
      ctx.stroke();
    } else {
      // Move indicator — small filled dot
      ctx.arc(x, y, 8, 0, Math.PI * 2);
      ctx.fillStyle = CONFIG.COLORS.moveHint;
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

  // Selection ring (behind piece)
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

  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

  // Outer border ring
  ctx.strokeStyle = side.darkColor; ctx.lineWidth = 2.5; ctx.stroke();

  // Inner decorative ring
  ctx.beginPath();
  ctx.arc(0, 0, r - 5, 0, Math.PI * 2);
  ctx.strokeStyle = side.color; ctx.lineWidth = 1.2; ctx.stroke();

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
  for (let col = 0; col < CONFIG.COLS; col++)
    for (let row = 0; row < CONFIG.ROWS; row++) {
      const { piece } = nodes[col][row];
      if (!piece) continue;
      const isSelected = selectedNode?.col === col && selectedNode?.row === row;
      drawPiece(piece, isSelected);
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
  drawValidMoveHints(); // drawn after pieces so hints overlay correctly
}

// ============================================================
// Turn & Info UI
// ============================================================

function updateTurnIndicator() {
  const dot  = document.getElementById('turnDot');
  const text = document.getElementById('turnText');
  const side = SIDES[currentTurn];
  dot.style.background = side.color;
  text.textContent     = `${side.label} 차례`;
  text.style.color     = side.color;
}

function showPieceInfo(text, side) {
  const el = document.getElementById('pieceInfo');
  el.textContent  = text;
  el.dataset.side = side;
  el.classList.add('visible');
}

function hidePieceInfo() {
  document.getElementById('pieceInfo').classList.remove('visible');
}

// ============================================================
// Click Interaction
// ============================================================

canvas.addEventListener('click', (e) => {
  const rect   = canvas.getBoundingClientRect();
  const scaleX = canvas.width  / rect.width;
  const scaleY = canvas.height / rect.height;
  const px = (e.clientX - rect.left) * scaleX;
  const py = (e.clientY - rect.top)  * scaleY;

  const col = Math.round((px - CONFIG.PADDING) / CONFIG.CELL_SIZE);
  const row = Math.round((py - CONFIG.PADDING) / CONFIG.CELL_SIZE);

  // Out of board
  if (col < 0 || col >= CONFIG.COLS || row < 0 || row >= CONFIG.ROWS) {
    selectedNode = null; validMoves = []; hidePieceInfo(); render(); return;
  }

  const node  = nodes[col][row];
  const piece = node.piece;

  // ── A piece is already selected ─────────────────────────────
  if (selectedNode) {
    const isValidDest = validMoves.some(m => m.col === col && m.row === row);

    if (isValidDest) {
      // Execute the move (also captures if enemy is there)
      executeMove(selectedNode, node);
      render();
      return;
    }

    // Re-select another piece of the current player
    if (piece && piece.side === currentTurn) {
      selectedNode = node;
      validMoves   = getValidMoves(piece);
      const info = buildInfoText(piece);
      console.log('[Janggi]', info);
      showPieceInfo(info, piece.side);
      render();
      return;
    }

    // Clicked on empty / unselectable square → deselect
    selectedNode = null; validMoves = []; hidePieceInfo(); render(); return;
  }

  // ── Nothing selected yet ────────────────────────────────────
  if (piece && piece.side === currentTurn) {
    selectedNode = node;
    validMoves   = getValidMoves(piece);
    const info = buildInfoText(piece);
    console.log('[Janggi]', info);
    showPieceInfo(info, piece.side);
  } else {
    // Clicked on enemy piece or empty square without selection
    selectedNode = null; validMoves = []; hidePieceInfo();
  }

  render();
});

function buildInfoText(piece) {
  const { side, type, col, row } = piece;
  return `${SIDES[side].label}의 ${PIECE_TYPES[type][side].label}  —  위치 (${col}, ${row})`;
}

// ============================================================
// Init
// ============================================================
initBoard();
updateTurnIndicator();
render();
