// ============================================================
// Board Configuration
// ============================================================
const CONFIG = {
  COLS: 9,
  ROWS: 10,
  CELL_SIZE: 64,
  PADDING: 52,
  PIECE_RADIUS: 24,

  COLORS: {
    boardGradientInner: '#EDD07A',
    boardGradientOuter: '#A87830',
    line:               '#6B3E26',
    border:             '#3D1E0A',
    intersectionDot:    'rgba(70, 35, 10, 0.45)',
    riverFill:          'rgba(110, 170, 220, 0.07)',
    riverText:          'rgba(70, 38, 10, 0.50)',
    selectedRing:       'rgba(255, 210, 0, 0.92)',
    moveHint:           'rgba(80, 200, 80, 0.72)',
    captureHint:        'rgba(255, 80, 30, 0.80)',
  },
};

// ============================================================
// Side & Piece Type Definitions
// ============================================================
const SIDES = {
  cho: { label: '초나라', color: '#1A5FA8', darkColor: '#0D3B6E', fillColor: '#EEF4FF' },
  han: { label: '한나라', color: '#C41230', darkColor: '#8B0019', fillColor: '#FFF2F2' },
};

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
const PALACES = {
  cho: { colMin: 3, colMax: 5, rowMin: 0, rowMax: 2 },
  han: { colMin: 3, colMax: 5, rowMin: 7, rowMax: 9 },
};

// ============================================================
// Coordinate System — nodes[col][row]
// ============================================================
const nodes = Array.from({ length: CONFIG.COLS }, (_, col) =>
  Array.from({ length: CONFIG.ROWS }, (_, row) => ({ col, row, piece: null }))
);

// ============================================================
// Initial Piece Placement (표준형)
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
  { type: 'king',    side: 'cho', col: 4, row: 1 },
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
  { type: 'king',    side: 'han', col: 4, row: 8 },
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
let currentTurn  = 'cho';
let selectedNode = null;
let validMoves   = [];

function initBoard() {
  for (let c = 0; c < CONFIG.COLS; c++)
    for (let r = 0; r < CONFIG.ROWS; r++)
      nodes[c][r].piece = null;
  INITIAL_PIECES.forEach(p => { nodes[p.col][p.row].piece = { ...p }; });
}

// ============================================================
// Canvas Setup
// ============================================================
const canvas = document.getElementById('janggiBoard');
const ctx    = canvas.getContext('2d');

canvas.width  = (CONFIG.COLS - 1) * CONFIG.CELL_SIZE + CONFIG.PADDING * 2;
canvas.height = (CONFIG.ROWS - 1) * CONFIG.CELL_SIZE + CONFIG.PADDING * 2;

function toPixel(col, row) {
  return {
    x: CONFIG.PADDING + col * CONFIG.CELL_SIZE,
    y: CONFIG.PADDING + row * CONFIG.CELL_SIZE,
  };
}

function inBounds(col, row) {
  return col >= 0 && col < CONFIG.COLS && row >= 0 && row < CONFIG.ROWS;
}

// ============================================================
// Move Rules — shared palace helper
// ============================================================

/**
 * Computes all squares reachable in one step along palace lines
 * (orthogonal + X-diagonal) within the given palace object.
 * Does NOT filter friendly pieces — callers must do that.
 *
 * Main diagonal (↘):  (col − colMin) === (row − rowMin)
 * Anti diagonal (↙):  (col − colMin) + (row − rowMin) === span  (span = 2)
 */
function computePalaceMoves(col, row, palace) {
  const { colMin, colMax, rowMin, rowMax } = palace;
  const span     = colMax - colMin; // always 2
  const srcMainD = (col - colMin) === (row - rowMin);
  const srcAntiD = (col - colMin) + (row - rowMin) === span;
  const moves    = [];

  for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    const nc = col + dc, nr = row + dr;
    if (nc >= colMin && nc <= colMax && nr >= rowMin && nr <= rowMax)
      moves.push({ col: nc, row: nr });
  }

  for (const [dc, dr] of [[1,1],[-1,1],[1,-1],[-1,-1]]) {
    const nc = col + dc, nr = row + dr;
    if (nc < colMin || nc > colMax || nr < rowMin || nr > rowMax) continue;
    const dstMainD = (nc - colMin) === (nr - rowMin);
    const dstAntiD = (nc - colMin) + (nr - rowMin) === span;
    if ((srcMainD && dstMainD) || (srcAntiD && dstAntiD))
      moves.push({ col: nc, row: nr });
  }

  return moves;
}

// ============================================================
// Move Rules — 차(車)
// ============================================================
/**
 * Slides any distance H/V. Blocked by any piece.
 * Captures the first enemy piece encountered.
 */
function getChaMoveSets(col, row, side) {
  const moves = [];
  for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    let nc = col + dc, nr = row + dr;
    while (inBounds(nc, nr)) {
      const t = nodes[nc][nr].piece;
      if (t) { if (t.side !== side) moves.push({ col: nc, row: nr }); break; }
      moves.push({ col: nc, row: nr });
      nc += dc; nr += dr;
    }
  }
  return moves;
}

// ============================================================
// Move Rules — 궁(王) / 사(士)
// ============================================================
/**
 * One step along the player's own palace lines.
 * Friendly pieces excluded.
 */
function getPalaceMoves(col, row, side) {
  return computePalaceMoves(col, row, PALACES[side]).filter(m => {
    const p = nodes[m.col][m.row].piece;
    return !p || p.side !== side;
  });
}

// ============================================================
// Move Rules — 마(馬)
// ============================================================
/**
 * 1 orthogonal step (stem) then 1 diagonal step.
 * 멱(blocking): if the stem square is occupied, that direction is blocked.
 *
 *  Stem →  destinations
 *  up      (col±1, row−2)
 *  down    (col±1, row+2)
 *  right   (col+2, row±1)
 *  left    (col−2, row±1)
 */
const MA_MOVES = [
  { block: [ 0,-1], dest: [ 1,-2] },
  { block: [ 0,-1], dest: [-1,-2] },
  { block: [ 0, 1], dest: [ 1, 2] },
  { block: [ 0, 1], dest: [-1, 2] },
  { block: [ 1, 0], dest: [ 2,-1] },
  { block: [ 1, 0], dest: [ 2, 1] },
  { block: [-1, 0], dest: [-2,-1] },
  { block: [-1, 0], dest: [-2, 1] },
];

function getMaMoveSets(col, row, side) {
  const moves = [];
  for (const { block: [bdc, bdr], dest: [ddc, ddr] } of MA_MOVES) {
    const bc = col + bdc, br = row + bdr;
    if (!inBounds(bc, br) || nodes[bc][br].piece) continue; // 멱: blocked
    const nc = col + ddc, nr = row + ddr;
    if (!inBounds(nc, nr)) continue;
    const t = nodes[nc][nr].piece;
    if (!t || t.side !== side) moves.push({ col: nc, row: nr });
  }
  return moves;
}

// ============================================================
// Move Rules — 상(象)
// ============================================================
/**
 * 1 orthogonal step (stem) then 2 diagonal steps in the same lateral direction.
 * Total displacement: (±2, ∓3) or (±3, ∓2).
 * 멱: blocked if the stem square OR the first diagonal square is occupied.
 *
 *  path[0] = stem intermediate
 *  path[1] = first diagonal intermediate  (blocking check)
 *  path[2] = destination
 */
const SANG_MOVES = [
  { path: [[ 0,-1], [ 1,-2], [ 2,-3]] },
  { path: [[ 0,-1], [-1,-2], [-2,-3]] },
  { path: [[ 0, 1], [ 1, 2], [ 2, 3]] },
  { path: [[ 0, 1], [-1, 2], [-2, 3]] },
  { path: [[ 1, 0], [ 2,-1], [ 3,-2]] },
  { path: [[ 1, 0], [ 2, 1], [ 3, 2]] },
  { path: [[-1, 0], [-2,-1], [-3,-2]] },
  { path: [[-1, 0], [-2, 1], [-3, 2]] },
];

function getSangMoveSets(col, row, side) {
  const moves = [];
  for (const { path } of SANG_MOVES) {
    const i1c = col + path[0][0], i1r = row + path[0][1];
    if (!inBounds(i1c, i1r) || nodes[i1c][i1r].piece) continue; // stem blocked

    const i2c = col + path[1][0], i2r = row + path[1][1];
    if (!inBounds(i2c, i2r) || nodes[i2c][i2r].piece) continue; // diag-1 blocked

    const nc = col + path[2][0], nr = row + path[2][1];
    if (!inBounds(nc, nr)) continue;
    const t = nodes[nc][nr].piece;
    if (!t || t.side !== side) moves.push({ col: nc, row: nr });
  }
  return moves;
}

// ============================================================
// Move Rules — 포(包/砲)
// ============================================================
/**
 * Must jump over exactly one "bridge" piece to move or capture.
 *
 * Rules:
 *  - 포 CANNOT serve as a bridge (scan stops if a 포 is hit before bridge)
 *  - 포 CANNOT capture another 포 (even after a valid bridge)
 *  - After the bridge, the first empty squares are valid moves;
 *    the first non-포 enemy is a valid capture; any piece stops scanning.
 */
function getPoMoveSets(col, row, side) {
  const moves = [];
  for (const [dc, dr] of [[1,0],[-1,0],[0,1],[0,-1]]) {
    let nc = col + dc, nr = row + dr;
    let bridgeFound = false;

    while (inBounds(nc, nr)) {
      const t = nodes[nc][nr].piece;

      if (!bridgeFound) {
        if (!t) { nc += dc; nr += dr; continue; }       // empty before bridge
        if (t.type === 'po') break;                       // 포는 다리 불가
        bridgeFound = true;                               // non-포 piece = bridge
      } else {
        if (!t) {
          moves.push({ col: nc, row: nr });               // empty after bridge
        } else {
          if (t.side !== side && t.type !== 'po')
            moves.push({ col: nc, row: nr });             // capture non-포 enemy
          break;                                          // any piece stops scan
        }
      }
      nc += dc; nr += dr;
    }
  }
  return moves;
}

// ============================================================
// Move Rules — 졸(卒) / 병(兵)
// ============================================================
/**
 * Forward 1 step + lateral 1 step. Never backward.
 * "Forward" = toward enemy territory:
 *   cho 졸 → row increases (+1)
 *   han 병 → row decreases (−1)
 *
 * Inside ANY palace: also gains diagonal-forward moves along the palace X lines.
 */
function getSoldierMoves(col, row, side) {
  const fwd = side === 'cho' ? 1 : -1;
  const seen = new Set();
  const moves = [];

  const tryAdd = (nc, nr) => {
    const key = `${nc},${nr}`;
    if (seen.has(key) || !inBounds(nc, nr)) return;
    seen.add(key);
    const t = nodes[nc][nr].piece;
    if (!t || t.side !== side) moves.push({ col: nc, row: nr });
  };

  // Always available: forward + lateral
  tryAdd(col,     row + fwd);
  tryAdd(col + 1, row);
  tryAdd(col - 1, row);

  // Inside a palace: add diagonal-forward moves along palace X lines
  const palace = Object.values(PALACES).find(p =>
    col >= p.colMin && col <= p.colMax && row >= p.rowMin && row <= p.rowMax
  );
  if (palace) {
    for (const m of computePalaceMoves(col, row, palace)) {
      const dc = m.col - col, dr = m.row - row;
      // Only diagonal moves (|dc|=1, |dr|=1) that go forward
      if (Math.abs(dc) === 1 && Math.abs(dr) === 1 &&
          ((side === 'cho' && dr > 0) || (side === 'han' && dr < 0))) {
        tryAdd(m.col, m.row);
      }
    }
  }

  return moves;
}

// ============================================================
// Move Rules — dispatcher
// ============================================================
function getValidMoves(piece) {
  const { type, side, col, row } = piece;
  switch (type) {
    case 'cha':     return getChaMoveSets(col, row, side);
    case 'king':    return getPalaceMoves(col, row, side);
    case 'sa':      return getPalaceMoves(col, row, side);
    case 'ma':      return getMaMoveSets(col, row, side);
    case 'sang':    return getSangMoveSets(col, row, side);
    case 'po':      return getPoMoveSets(col, row, side);
    case 'soldier': return getSoldierMoves(col, row, side);
    default:        return [];
  }
}

// ============================================================
// Move Execution
// ============================================================
function executeMove(fromNode, toNode) {
  const piece    = fromNode.piece;
  fromNode.piece = null;
  // toNode.piece is overwritten — enemy piece is captured (removed) automatically
  toNode.piece   = { ...piece, col: toNode.col, row: toNode.row };
  selectedNode   = null;
  validMoves     = [];
  currentTurn    = currentTurn === 'cho' ? 'han' : 'cho';
  updateTurnIndicator();
  hidePieceInfo();
}

// ============================================================
// Board Drawing
// ============================================================

function drawBackground() {
  const cx = canvas.width / 2, cy = canvas.height / 2;
  const r  = Math.hypot(canvas.width, canvas.height) * 0.55;
  const g  = ctx.createRadialGradient(cx, cy * 0.7, 0, cx, cy, r);
  g.addColorStop(0,   CONFIG.COLORS.boardGradientInner);
  g.addColorStop(0.8, CONFIG.COLORS.boardGradientOuter);
  g.addColorStop(1,   '#7A5618');
  ctx.fillStyle = g;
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
  const tl = toPixel(colMin, rowMin), tr = toPixel(colMax, rowMin);
  const bl = toPixel(colMin, rowMax), br = toPixel(colMax, rowMax);
  ctx.strokeStyle = CONFIG.COLORS.line; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(tl.x, tl.y); ctx.lineTo(br.x, br.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(tr.x, tr.y); ctx.lineTo(bl.x, bl.y); ctx.stroke();
}

function drawRiver() {
  const { x: x1, y: y1 } = toPixel(0, 4);
  const { x: x2, y: y2 } = toPixel(CONFIG.COLS - 1, 5);
  const midY = (y1 + y2) / 2;
  ctx.fillStyle = CONFIG.COLORS.riverFill;
  ctx.fillRect(x1, y1, x2 - x1, y2 - y1);
  const fs = Math.round(CONFIG.CELL_SIZE * 0.38);
  ctx.font = `bold ${fs}px serif`; ctx.fillStyle = CONFIG.COLORS.riverText;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';  ctx.fillText('초(楚)', x1 + 6, midY);
  ctx.textAlign = 'right'; ctx.fillText('한(漢)', x2 - 6, midY);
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
function drawValidMoveHints() {
  for (const { col, row } of validMoves) {
    const { x, y } = toPixel(col, row);
    ctx.beginPath();
    if (nodes[col][row].piece) {
      // Capture indicator — glowing ring around the enemy piece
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

  if (isSelected) {
    ctx.beginPath(); ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
    ctx.strokeStyle = CONFIG.COLORS.selectedRing; ctx.lineWidth = 3.5; ctx.stroke();
  }

  ctx.shadowColor = 'rgba(0,0,0,0.40)'; ctx.shadowBlur = 6; ctx.shadowOffsetY = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = side.fillColor; ctx.fill();
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

  ctx.strokeStyle = side.darkColor; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, r - 5, 0, Math.PI * 2);
  ctx.strokeStyle = side.color; ctx.lineWidth = 1.2; ctx.stroke();

  ctx.font = `bold ${Math.round(r * 1.05)}px serif`;
  ctx.fillStyle = side.color; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(char, 0, 1);
  ctx.restore();
}

function drawPieces() {
  for (let col = 0; col < CONFIG.COLS; col++)
    for (let row = 0; row < CONFIG.ROWS; row++) {
      const { piece } = nodes[col][row];
      if (!piece) continue;
      drawPiece(piece, selectedNode?.col === col && selectedNode?.row === row);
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
  drawValidMoveHints(); // after pieces so rings overlay correctly
}

// ============================================================
// Turn & Info UI
// ============================================================
function updateTurnIndicator() {
  const side = SIDES[currentTurn];
  document.getElementById('turnDot').style.background = side.color;
  const txt = document.getElementById('turnText');
  txt.textContent = `${side.label} 차례`;
  txt.style.color = side.color;
}

function showPieceInfo(text, side) {
  const el = document.getElementById('pieceInfo');
  el.textContent = text; el.dataset.side = side; el.classList.add('visible');
}

function hidePieceInfo() {
  document.getElementById('pieceInfo').classList.remove('visible');
}

function buildInfoText(piece) {
  const { side, type, col, row } = piece;
  return `${SIDES[side].label}의 ${PIECE_TYPES[type][side].label}  —  위치 (${col}, ${row})`;
}

// ============================================================
// Click Interaction
// ============================================================
canvas.addEventListener('click', (e) => {
  const rect   = canvas.getBoundingClientRect();
  const scaleX = canvas.width  / rect.width;
  const scaleY = canvas.height / rect.height;
  const col = Math.round(((e.clientX - rect.left) * scaleX - CONFIG.PADDING) / CONFIG.CELL_SIZE);
  const row = Math.round(((e.clientY - rect.top)  * scaleY - CONFIG.PADDING) / CONFIG.CELL_SIZE);

  if (!inBounds(col, row)) {
    selectedNode = null; validMoves = []; hidePieceInfo(); render(); return;
  }

  const node  = nodes[col][row];
  const piece = node.piece;

  if (selectedNode) {
    if (validMoves.some(m => m.col === col && m.row === row)) {
      executeMove(selectedNode, node); render(); return;
    }
    if (piece && piece.side === currentTurn) {
      selectedNode = node; validMoves = getValidMoves(piece);
      showPieceInfo(buildInfoText(piece), piece.side);
      render(); return;
    }
    selectedNode = null; validMoves = []; hidePieceInfo(); render(); return;
  }

  if (piece && piece.side === currentTurn) {
    selectedNode = node; validMoves = getValidMoves(piece);
    const info = buildInfoText(piece);
    console.log('[Janggi]', info);
    showPieceInfo(info, piece.side);
  } else {
    selectedNode = null; validMoves = []; hidePieceInfo();
  }
  render();
});

// ============================================================
// Init
// ============================================================
initBoard();
updateTurnIndicator();
render();
