import { useEffect, useRef, useState, useCallback } from 'react';
import { PieceShape, PuzzleItem } from '../types';
import { renderPuzzleCanvas } from '../utils/artworkRenderer';
import {
  buildPuzzlePieces,
  computeGridForCount,
  PuzzlePieceData,
} from '../utils/jigsawEngine';
import { PieceShapeSvg } from './Icons';

interface PuzzleBoardProps {
  puzzle: PuzzleItem;
  onBack: () => void;
  onSolved: (puzzleId: string, seconds: number) => void;
}

type TableBg = 'slate' | 'wood' | 'light' | 'navy';

const TABLE_COLORS: Record<TableBg, { bg: string; label: string; frame: string }> = {
  light: { bg: '#e9eef4', label: 'Jasne', frame: 'rgba(0,0,0,0.12)' },
  wood: { bg: '#d8be98', label: 'Drewno', frame: 'rgba(92,58,28,0.22)' },
  slate: { bg: '#2b3442', label: 'Grafit', frame: 'rgba(255,255,255,0.16)' },
  navy: { bg: '#16283d', label: 'Granat', frame: 'rgba(255,255,255,0.18)' },
};

const QUICK_COUNTS = [12, 24, 35, 48, 80, 100];

export function PuzzleBoard({ puzzle, onBack, onSolved }: PuzzleBoardProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const piecesRef = useRef<PuzzlePieceData[]>([]);
  const sourceImgRef = useRef<HTMLCanvasElement | null>(null);
  const dragRef = useRef<{
    groupId: number;
    startX: number;
    startY: number;
    origPositions: Map<number, { x: number; y: number }>;
    moved: boolean;
    activePieceId: number;
  } | null>(null);

  const [pieceCount, setPieceCount] = useState<number>(puzzle.pieces);
  const [shape, setShape] = useState<PieceShape>(puzzle.shape);
  const [rotationMode, setRotationMode] = useState<boolean>(Boolean(puzzle.rotationEnabled));
  const [showPreview, setShowPreview] = useState<boolean>(true);
  const [edgesOnly, setEdgesOnly] = useState<boolean>(false);
  const [tableBg, setTableBg] = useState<TableBg>('light');
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [groupsRemaining, setGroupsRemaining] = useState<number>(0);
  const [totalPieces, setTotalPieces] = useState<number>(0);
  const [solved, setSolved] = useState<boolean>(false);
  const [boardRect, setBoardRect] = useState({ x: 80, y: 40, w: 480, h: 360 });
  const boardRectRef = useRef(boardRect);
  boardRectRef.current = boardRect;

  const gridRef = useRef({ cols: 4, rows: 3 });

  const initPuzzle = useCallback(async () => {
    const stageEl = stageRef.current;
    if (!stageEl) return;
    const sw = Math.max(320, stageEl.clientWidth);
    const sh = Math.max(380, stageEl.clientHeight);

    const grid = computeGridForCount(pieceCount, 4 / 3);
    gridRef.current = grid;

    // Fit 4:3 target board nicely in the middle with space around for loose pieces
    const maxBw = sw * 0.68;
    const maxBh = sh * 0.76;
    let bw = maxBw;
    let bh = bw * 0.75;
    if (bh > maxBh) {
      bh = maxBh;
      bw = bh * (4 / 3);
    }
    const rect = {
      x: Math.round((sw - bw) / 2),
      y: Math.round((sh - bh) / 2),
      w: Math.round(bw),
      h: Math.round(bh),
    };
    setBoardRect(rect);
    boardRectRef.current = rect;

    const src = await renderPuzzleCanvas(puzzle, 800, 600);
    sourceImgRef.current = src;

    const built = buildPuzzlePieces(
      src,
      grid.cols,
      grid.rows,
      rect.w,
      rect.h,
      sw,
      sh,
      shape,
      rotationMode
    );
    piecesRef.current = built;
    setTotalPieces(built.length);
    setGroupsRemaining(built.length);
    setElapsedSec(0);
    setSolved(false);
  }, [puzzle, pieceCount, shape, rotationMode]);

  useEffect(() => {
    initPuzzle();
  }, [initPuzzle]);

  // Timer
  useEffect(() => {
    if (solved || totalPieces === 0) return;
    const id = window.setInterval(() => {
      setElapsedSec((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [solved, totalPieces]);

  // Canvas draw loop on state/interaction
  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    if (!canvas || !stage) return;

    const dpr = window.devicePixelRatio || 1;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    if (canvas.width !== Math.round(sw * dpr) || canvas.height !== Math.round(sh * dpr)) {
      canvas.width = Math.round(sw * dpr);
      canvas.height = Math.round(sh * dpr);
    }

    const ctx = canvas.getContext('2d')!;
    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, sw, sh);

    const rect = boardRectRef.current;
    const { cols, rows } = gridRef.current;
    const pw = rect.w / cols;
    const ph = rect.h / rows;

    // Target board area & optional ghost preview
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    if (showPreview && sourceImgRef.current) {
      ctx.globalAlpha = solved ? 1 : 0.2;
      ctx.drawImage(sourceImgRef.current, rect.x, rect.y, rect.w, rect.h);
      ctx.globalAlpha = 1;
    }
    ctx.strokeStyle = TABLE_COLORS[tableBg].frame;
    ctx.lineWidth = 2;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
    ctx.restore();

    if (!solved) {
      for (const p of piecesRef.current) {
        if (edgesOnly && !p.isEdge) continue;
        ctx.save();
        const cx = p.x + pw / 2;
        const cy = p.y + ph / 2;
        ctx.translate(cx, cy);
        if (p.rotation !== 0) {
          ctx.rotate((p.rotation * Math.PI) / 180);
        }
        ctx.shadowColor = 'rgba(0,0,0,0.24)';
        ctx.shadowBlur = 5;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 2;
        ctx.drawImage(p.bitmap, -pw / 2 - p.pad, -ph / 2 - p.pad);
        ctx.restore();
      }
    }

    ctx.restore();
  }, [showPreview, edgesOnly, tableBg, solved]);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      drawCanvas();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [drawCanvas]);

  const checkAndMergeSnaps = useCallback(
    (movedGroupId: number) => {
      const pieces = piecesRef.current;
      const { cols, rows } = gridRef.current;
      const rect = boardRectRef.current;
      const pw = rect.w / cols;
      const ph = rect.h / rows;
      const snapDist = Math.max(14, Math.min(28, pw * 0.34));

      let mergedAny = true;
      let currentGid = movedGroupId;

      while (mergedAny) {
        mergedAny = false;
        const groupPieces = pieces.filter((p) => p.groupId === currentGid);

        for (const gp of groupPieces) {
          if (gp.rotation !== 0) continue;

          // Check board frame snap for edge/corner or any piece close to true slot
          const targetX = rect.x + gp.col * pw;
          const targetY = rect.y + gp.row * ph;
          if (
            Math.abs(gp.x - targetX) < snapDist * 0.75 &&
            Math.abs(gp.y - targetY) < snapDist * 0.75
          ) {
            const dx = targetX - gp.x;
            const dy = targetY - gp.y;
            for (const m of groupPieces) {
              m.x += dx;
              m.y += dy;
            }
          }

          // Check 4 neighbors
          const neighbors = [
            { r: gp.row - 1, c: gp.col, dx: 0, dy: -ph },
            { r: gp.row + 1, c: gp.col, dx: 0, dy: ph },
            { r: gp.row, c: gp.col - 1, dx: -pw, dy: 0 },
            { r: gp.row, c: gp.col + 1, dx: pw, dy: 0 },
          ];

          for (const nb of neighbors) {
            if (nb.r < 0 || nb.r >= rows || nb.c < 0 || nb.c >= cols) continue;
            const other = pieces.find((p) => p.row === nb.r && p.col === nb.c);
            if (!other || other.groupId === currentGid || other.rotation !== 0) continue;

            const expectedX = other.x - nb.dx;
            const expectedY = other.y - nb.dy;
            if (
              Math.abs(gp.x - expectedX) < snapDist &&
              Math.abs(gp.y - expectedY) < snapDist
            ) {
              const shiftX = expectedX - gp.x;
              const shiftY = expectedY - gp.y;
              for (const m of groupPieces) {
                m.x += shiftX;
                m.y += shiftY;
                m.groupId = other.groupId;
              }
              currentGid = other.groupId;
              mergedAny = true;
              break;
            }
          }
          if (mergedAny) break;
        }
      }

      const uniqueGroups = new Set(pieces.map((p) => p.groupId)).size;
      setGroupsRemaining(uniqueGroups);
      if (uniqueGroups === 1 && pieces.length > 0) {
        // Snap full assembled puzzle squarely into boardRect
        const first = pieces[0];
        const dx = rect.x + first.col * pw - first.x;
        const dy = rect.y + first.row * ph - first.y;
        for (const p of pieces) {
          p.x += dx;
          p.y += dy;
        }
        setSolved(true);
        onSolved(puzzle.id, elapsedSec);
      }
    },
    [elapsedSec, onSolved, puzzle.id]
  );

  const getLocalCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (solved) return;
    const { x, y } = getLocalCoords(e);
    const { cols, rows } = gridRef.current;
    const pw = boardRectRef.current.w / cols;
    const ph = boardRectRef.current.h / rows;
    const pieces = piecesRef.current;

    // Hit test top-most first
    let hitIndex = -1;
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      if (edgesOnly && !p.isEdge) continue;
      if (x >= p.x - 6 && x <= p.x + pw + 6 && y >= p.y - 6 && y <= p.y + ph + 6) {
        hitIndex = i;
        break;
      }
    }
    if (hitIndex === -1) return;

    const hitPiece = pieces[hitIndex];
    // Bring whole group to front
    const gid = hitPiece.groupId;
    const others = pieces.filter((p) => p.groupId !== gid);
    const group = pieces.filter((p) => p.groupId === gid);
    piecesRef.current = [...others, ...group];

    const origPositions = new Map<number, { x: number; y: number }>();
    for (const p of group) {
      origPositions.set(p.id, { x: p.x, y: p.y });
    }

    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      groupId: gid,
      startX: x,
      startY: y,
      origPositions,
      moved: false,
      activePieceId: hitPiece.id,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const { x, y } = getLocalCoords(e);
    const dx = x - drag.startX;
    const dy = y - drag.startY;
    if (Math.hypot(dx, dy) > 4) drag.moved = true;

    for (const p of piecesRef.current) {
      if (p.groupId === drag.groupId) {
        const orig = drag.origPositions.get(p.id);
        if (orig) {
          p.x = orig.x + dx;
          p.y = orig.y + dy;
        }
      }
    }
  };

  const handlePointerUp = () => {
    const drag = dragRef.current;
    if (!drag) return;
    dragRef.current = null;

    if (!drag.moved && rotationMode) {
      // Tap/click rotates single-piece or whole group 90 degrees
      const group = piecesRef.current.filter((p) => p.groupId === drag.groupId);
      if (group.length === 1) {
        group[0].rotation = (group[0].rotation + 90) % 360;
      }
    }
    checkAndMergeSnaps(drag.groupId);
  };

  const handleHint = () => {
    if (solved || piecesRef.current.length === 0) return;
    const rect = boardRectRef.current;
    const { cols, rows } = gridRef.current;
    const pw = rect.w / cols;
    const ph = rect.h / rows;

    // Pick first piece not already snapped to its exact board slot
    const target = piecesRef.current.find((p) => {
      const tx = rect.x + p.col * pw;
      const ty = rect.y + p.row * ph;
      return Math.hypot(p.x - tx, p.y - ty) > 4 || p.rotation !== 0;
    });
    if (!target) return;

    const gid = target.groupId;
    const tx = rect.x + target.col * pw;
    const ty = rect.y + target.row * ph;
    const dx = tx - target.x;
    const dy = ty - target.y;
    for (const p of piecesRef.current) {
      if (p.groupId === gid) {
        p.x += dx;
        p.y += dy;
        p.rotation = 0;
      }
    }
    checkAndMergeSnaps(gid);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const progressPct =
    totalPieces <= 1
      ? 100
      : Math.round(((totalPieces - groupsRemaining) / (totalPieces - 1)) * 100);

  return (
    <div className="jp-workspace-card">
      <div className="jp-player-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <button type="button" className="jp-btn-secondary" onClick={onBack}>
            ← Galeria
          </button>
          <strong style={{ fontSize: 16 }}>{puzzle.title}</strong>
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            autor: {puzzle.author}
          </span>
        </div>

        <div className="jp-player-stats">
          <span>⏱ {formatTime(elapsedSec)}</span>
          <span>
            🧩 {totalPieces} el. ({progressPct}%)
          </span>
        </div>
      </div>

      <div
        className="jp-player-toolbar"
        style={{ background: 'var(--bg-page)', padding: '8px 14px' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <label style={{ fontSize: 12, fontWeight: 600 }}>
            Elementy:{' '}
            <select
              className="jp-lang-select"
              value={pieceCount}
              onChange={(e) => setPieceCount(Number(e.target.value))}
            >
              {Array.from(new Set([puzzle.pieces, ...QUICK_COUNTS]))
                .sort((a, b) => a - b)
                .map((cnt) => (
                  <option key={cnt} value={cnt}>
                    {cnt}
                  </option>
                ))}
            </select>
          </label>

          <label style={{ fontSize: 12, fontWeight: 600 }}>
            Kształt:{' '}
            <select
              className="jp-lang-select"
              value={shape}
              onChange={(e) => setShape(e.target.value as PieceShape)}
            >
              <option value="classic">Klasyczne</option>
              <option value="square">Kwadraty</option>
              <option value="wave">Fale</option>
              <option value="hex">Kąty</option>
            </select>
          </label>

          <label style={{ fontSize: 12, fontWeight: 600 }}>
            Tło:{' '}
            <select
              className="jp-lang-select"
              value={tableBg}
              onChange={(e) => setTableBg(e.target.value as TableBg)}
            >
              {Object.entries(TABLE_COLORS).map(([k, v]) => (
                <option key={k} value={k}>
                  {v.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={showPreview ? 'jp-btn-primary' : 'jp-btn-secondary'}
            onClick={() => setShowPreview((v) => !v)}
          >
            Podgląd
          </button>
          <button
            type="button"
            className={edgesOnly ? 'jp-btn-primary' : 'jp-btn-secondary'}
            onClick={() => setEdgesOnly((v) => !v)}
          >
            Tylko brzegi
          </button>
          <button
            type="button"
            className={rotationMode ? 'jp-btn-primary' : 'jp-btn-secondary'}
            onClick={() => setRotationMode((v) => !v)}
            title="Kliknij element, aby obrócić o 90°"
          >
            Obrót 90°
          </button>
          <button type="button" className="jp-btn-secondary" onClick={handleHint}>
            Podpowiedź
          </button>
          <button type="button" className="jp-btn-secondary" onClick={initPuzzle}>
            Pomieszaj
          </button>
        </div>
      </div>

      <div
        ref={stageRef}
        className="jp-board-stage"
        style={{ backgroundColor: TABLE_COLORS[tableBg].bg }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ width: '100%', height: '100%', display: 'block', cursor: solved ? 'default' : 'grab' }}
        />

        {solved && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 16,
            }}
          >
            <div
              style={{
                background: 'var(--bg-surface)',
                color: 'var(--text-primary)',
                borderRadius: 10,
                padding: '24px 28px',
                maxWidth: 380,
                textAlign: 'center',
                boxShadow: 'var(--shadow-modal)',
              }}
            >
              <div
                style={{
                  width: 52,
                  height: 52,
                  margin: '0 auto 12px',
                  borderRadius: 10,
                  background: 'var(--brand-blue)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <PieceShapeSvg shape={shape} className="jp-card-shape" />
              </div>
              <h3 style={{ margin: '0 0 8px', fontSize: 20 }}>Brawo! Puzzle ułożone!</h3>
              <p style={{ margin: '0 0 18px', color: 'var(--text-muted)' }}>
                Ukończono <strong>{puzzle.title}</strong> ({totalPieces} elementów) w czasie{' '}
                <strong>{formatTime(elapsedSec)}</strong>.
              </p>
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                <button type="button" className="jp-btn-primary" onClick={initPuzzle}>
                  Zagraj ponownie
                </button>
                <button type="button" className="jp-btn-secondary" onClick={onBack}>
                  Wróć do galerii
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
