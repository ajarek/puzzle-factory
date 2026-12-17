import { PieceShape } from '../types';

export interface GridSize {
  cols: number;
  rows: number;
}

export interface PuzzlePieceData {
  id: number;
  row: number;
  col: number;
  x: number;
  y: number;
  rotation: number; // 0, 90, 180, 270
  groupId: number;
  isEdge: boolean;
  tabs: {
    top: number; // -1 blank, 0 flat, 1 tab
    right: number;
    bottom: number;
    left: number;
  };
  bitmap: HTMLCanvasElement;
  pad: number;
}

export function computeGridForCount(targetCount: number, aspect = 4 / 3): GridSize {
  const safeCount = Math.max(4, Math.min(320, Math.round(targetCount)));
  let bestCols = 4;
  let bestRows = 3;
  let bestScore = Infinity;

  for (let r = 2; r <= Math.ceil(Math.sqrt(safeCount)) + 4; r++) {
    const c = Math.max(2, Math.round(safeCount / r));
    const diffCount = Math.abs(c * r - safeCount);
    const diffAspect = Math.abs(c / r - aspect) * 8;
    const score = diffCount + diffAspect;
    if (score < bestScore) {
      bestScore = score;
      bestCols = c;
      bestRows = r;
    }
  }
  return { cols: bestCols, rows: bestRows };
}

function drawEdgeSegment(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  tab: number,
  shape: PieceShape
) {
  if (tab === 0 || shape === 'square') {
    ctx.lineTo(x2, y2);
    return;
  }

  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  const ux = dx / len;
  const uy = dy / len;
  // Normal pointing outward to the right of direction (x1->x2, y1->y2)
  const nx = uy * tab;
  const ny = -ux * tab;

  if (shape === 'wave') {
    const c1x = x1 + dx * 0.35 + nx * len * 0.22;
    const c1y = y1 + dy * 0.35 + ny * len * 0.22;
    const c2x = x1 + dx * 0.65 - nx * len * 0.22;
    const c2y = y1 + dy * 0.65 - ny * len * 0.22;
    ctx.bezierCurveTo(c1x, c1y, c2x, c2y, x2, y2);
    return;
  }

  if (shape === 'hex') {
    const p1x = x1 + dx * 0.32;
    const p1y = y1 + dy * 0.32;
    const p2x = x1 + dx * 0.42 + nx * len * 0.2;
    const p2y = y1 + dy * 0.42 + ny * len * 0.2;
    const p3x = x1 + dx * 0.58 + nx * len * 0.2;
    const p3y = y1 + dy * 0.58 + ny * len * 0.2;
    const p4x = x1 + dx * 0.68;
    const p4y = y1 + dy * 0.68;
    ctx.lineTo(p1x, p1y);
    ctx.lineTo(p2x, p2y);
    ctx.lineTo(p3x, p3y);
    ctx.lineTo(p4x, p4y);
    ctx.lineTo(x2, y2);
    return;
  }

  // Classic jigsaw tab with smooth Bezier curves
  const neckStart = 0.37;
  const neckEnd = 0.63;
  const tabDepth = len * 0.24;
  const neckWidth = len * 0.06;

  const pA = [x1 + dx * neckStart, y1 + dy * neckStart];
  const pB = [x1 + dx * 0.5 - ux * neckWidth + nx * tabDepth * 0.45, y1 + dy * 0.5 - uy * neckWidth + ny * tabDepth * 0.45];
  const pC = [x1 + dx * 0.5 + nx * tabDepth, y1 + dy * 0.5 + ny * tabDepth];
  const pD = [x1 + dx * 0.5 + ux * neckWidth + nx * tabDepth * 0.45, y1 + dy * 0.5 + uy * neckWidth + ny * tabDepth * 0.45];
  const pE = [x1 + dx * neckEnd, y1 + dy * neckEnd];

  ctx.lineTo(pA[0], pA[1]);
  ctx.bezierCurveTo(
    x1 + dx * 0.42,
    y1 + dy * 0.42,
    pB[0] - ux * len * 0.08,
    pB[1] - uy * len * 0.08,
    pC[0] - ux * len * 0.11,
    pC[1] - uy * len * 0.11
  );
  ctx.bezierCurveTo(
    pC[0] - ux * len * 0.06 + nx * len * 0.04,
    pC[1] - uy * len * 0.06 + ny * len * 0.04,
    pC[0] + ux * len * 0.06 + nx * len * 0.04,
    pC[1] + uy * len * 0.06 + ny * len * 0.04,
    pC[0] + ux * len * 0.11,
    pC[1] + uy * len * 0.11
  );
  ctx.bezierCurveTo(
    pD[0] + ux * len * 0.08,
    pD[1] + uy * len * 0.08,
    x1 + dx * 0.58,
    y1 + dy * 0.58,
    pE[0],
    pE[1]
  );
  ctx.lineTo(x2, y2);
}

export function tracePiecePath(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  pw: number,
  ph: number,
  tabs: PuzzlePieceData['tabs'],
  shape: PieceShape
) {
  ctx.beginPath();
  ctx.moveTo(ox, oy);
  drawEdgeSegment(ctx, ox, oy, ox + pw, oy, tabs.top, shape);
  drawEdgeSegment(ctx, ox + pw, oy, ox + pw, oy + ph, tabs.right, shape);
  drawEdgeSegment(ctx, ox + pw, oy + ph, ox, oy + ph, tabs.bottom, shape);
  drawEdgeSegment(ctx, ox, oy + ph, ox, oy, tabs.left, shape);
  ctx.closePath();
}

export function buildPuzzlePieces(
  sourceCanvas: HTMLCanvasElement,
  cols: number,
  rows: number,
  boardW: number,
  boardH: number,
  stageW: number,
  stageH: number,
  shape: PieceShape,
  rotationEnabled: boolean
): PuzzlePieceData[] {
  const pw = boardW / cols;
  const ph = boardH / rows;
  const pad = Math.ceil(Math.max(pw, ph) * 0.32);

  // Deterministic interlocking tab matrix
  const hTabs: number[][] = [];
  const vTabs: number[][] = [];
  for (let r = 0; r < rows; r++) {
    hTabs[r] = [];
    for (let c = 0; c < cols - 1; c++) {
      hTabs[r][c] = (r + c) % 2 === 0 ? 1 : -1;
    }
  }
  for (let r = 0; r < rows - 1; r++) {
    vTabs[r] = [];
    for (let c = 0; c < cols; c++) {
      vTabs[r][c] = (r + c) % 2 === 0 ? -1 : 1;
    }
  }

  // Scaled source image to boardW x boardH
  const scaledImg = document.createElement('canvas');
  scaledImg.width = Math.round(boardW);
  scaledImg.height = Math.round(boardH);
  scaledImg.getContext('2d')!.drawImage(sourceCanvas, 0, 0, boardW, boardH);

  const pieces: PuzzlePieceData[] = [];
  let idCounter = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const tabs = {
        top: r === 0 ? 0 : -vTabs[r - 1][c],
        right: c === cols - 1 ? 0 : hTabs[r][c],
        bottom: r === rows - 1 ? 0 : vTabs[r][c],
        left: c === 0 ? 0 : -hTabs[r][c - 1],
      };

      const bmp = document.createElement('canvas');
      bmp.width = Math.ceil(pw + pad * 2);
      bmp.height = Math.ceil(ph + pad * 2);
      const bctx = bmp.getContext('2d')!;

      bctx.save();
      tracePiecePath(bctx, pad, pad, pw, ph, tabs, shape);
      bctx.clip();
      bctx.drawImage(
        scaledImg,
        c * pw - pad,
        r * ph - pad,
        pw + pad * 2,
        ph + pad * 2,
        0,
        0,
        pw + pad * 2,
        ph + pad * 2
      );
      bctx.restore();

      // Subtle inner bevel & crisp edge
      bctx.save();
      tracePiecePath(bctx, pad, pad, pw, ph, tabs, shape);
      bctx.strokeStyle = 'rgba(255,255,255,0.42)';
      bctx.lineWidth = 2;
      bctx.stroke();
      bctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      bctx.lineWidth = 1;
      bctx.stroke();
      bctx.restore();

      // Scatter pieces comfortably inside stage bounds around edges or across table
      const margin = 12;
      const maxX = Math.max(margin + 10, stageW - pw - margin);
      const maxY = Math.max(margin + 10, stageH - ph - margin);
      const x = margin + Math.random() * (maxX - margin);
      const y = margin + Math.random() * (maxY - margin);
      const rotation = rotationEnabled ? [0, 90, 180, 270][Math.floor(Math.random() * 4)] : 0;

      pieces.push({
        id: idCounter,
        row: r,
        col: c,
        x,
        y,
        rotation,
        groupId: idCounter,
        isEdge: r === 0 || r === rows - 1 || c === 0 || c === cols - 1,
        tabs,
        bitmap: bmp,
        pad,
      });
      idCounter++;
    }
  }

  return pieces;
}
