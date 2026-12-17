import { useState, useEffect, useRef } from 'react';
import {
  ArtworkSceneType,
  PieceShape,
  PuzzleCategory,
  PuzzleItem,
} from '../types';
import { getPuzzleThumbnailUrl } from '../utils/artworkRenderer';
import { PieceShapeSvg } from './Icons';

interface PuzzleCreatorProps {
  defaultAuthor: string;
  onCancel: () => void;
  onCreatePuzzle: (puzzle: PuzzleItem, playImmediately: boolean) => void;
}

type StudioTab = 'generator' | 'draw' | 'upload';

const CREATIVE_SCENES: {
  scene: ArtworkSceneType;
  label: string;
  category: PuzzleCategory;
}[] = [
  { scene: 'cosmic-nebula', label: 'Kosmiczna Mgławica', category: 'Kosmos i Fantazja' },
  { scene: 'stained-glass', label: 'Witraż Geometryczny', category: 'Sztuka' },
  { scene: 'mandala-bloom', label: 'Mandala Kwiatowa', category: 'Sztuka' },
  { scene: 'coral-reef', label: 'Rafa Koralowa', category: 'Zwierzęta' },
  { scene: 'alpine-peak', label: 'Alpejski Szczyt', category: 'Krajobrazy' },
  { scene: 'lotus', label: 'Ogród Lotosów', category: 'Kwiaty' },
  { scene: 'sunset-town', label: 'Wieczorne Miasteczko', category: 'Architektura' },
  { scene: 'retro-camper', label: 'Podróż Kamperem', category: 'Pojazdy' },
];

const PALETTES: { name: string; colors: [string, string, string, string, string] }[] = [
  { name: 'Zorza', colors: ['#7209b7', '#f72585', '#4cc9f0', '#4361ee', '#1b263b'] },
  { name: 'Zachód Słońca', colors: ['#ff6b6b', '#f7b801', '#f4a261', '#264653', '#2a9d8f'] },
  { name: 'Tropiki', colors: ['#06d6a0', '#118ab2', '#ffd166', '#ef476f', '#073b4c'] },
  { name: 'Pastele', colors: ['#ffafcc', '#bde0fe', '#a2d2ff', '#cdb4db', '#ffc8dd'] },
  { name: 'Las i Mech', colors: ['#2d6a4f', '#40916c', '#74c69d', '#d8f3dc', '#1b4332'] },
];

const PIECE_PRESETS = [12, 24, 35, 48, 60, 80, 100, 144, 221, 300];
const DRAW_COLORS = ['#17abe6', '#ef476f', '#ffd166', '#06d6a0', '#7209b7', '#fb8500', '#141414', '#ffffff'];

export function PuzzleCreator({
  defaultAuthor,
  onCancel,
  onCreatePuzzle,
}: PuzzleCreatorProps) {
  const [tab, setTab] = useState<StudioTab>('generator');
  const [title, setTitle] = useState('Moje Kreatywne Puzzle');
  const [author, setAuthor] = useState(defaultAuthor || 'Twórca');
  const [category, setCategory] = useState<PuzzleCategory>('Sztuka');
  const [pieces, setPieces] = useState<number>(35);
  const [shape, setShape] = useState<PieceShape>('classic');
  const [rotationEnabled, setRotationEnabled] = useState<boolean>(false);

  // Generator state
  const [scene, setScene] = useState<ArtworkSceneType>('cosmic-nebula');
  const [paletteIdx, setPaletteIdx] = useState<number>(0);
  const [seed, setSeed] = useState<number>(4242);
  const [customText, setCustomText] = useState<string>('');

  // Upload state
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  // Drawing canvas state
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const drawInitializedRef = useRef(false);
  const drawingRef = useRef(false);
  const [brushColor, setBrushColor] = useState<string>('#17abe6');
  const [brushSize, setBrushSize] = useState<number>(10);
  const [drawBg, setDrawBg] = useState<string>('#fffdf7');
  const [stampMode, setStampMode] = useState<'brush' | 'star' | 'heart' | 'puzzle'>('brush');

  // Initialize drawing canvas when draw tab mounts
  useEffect(() => {
    if (tab !== 'draw' || drawInitializedRef.current) return;
    const c = drawCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = drawBg;
    ctx.fillRect(0, 0, c.width, c.height);
    drawInitializedRef.current = true;
  }, [tab, drawBg]);

  const clearDrawing = (bg = drawBg) => {
    const c = drawCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
  };

  const drawStamp = (ctx: CanvasRenderingContext2D, x: number, y: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = brushColor;
    const sz = brushSize * 2.2;
    if (stampMode === 'star') {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? sz : sz * 0.45;
        const a = (i * Math.PI) / 5 - Math.PI / 2;
        if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
    } else if (stampMode === 'heart') {
      ctx.beginPath();
      ctx.moveTo(0, sz * 0.35);
      ctx.bezierCurveTo(-sz, -sz * 0.4, -sz * 0.5, -sz, 0, -sz * 0.35);
      ctx.bezierCurveTo(sz * 0.5, -sz, sz, -sz * 0.4, 0, sz * 0.35);
      ctx.fill();
    } else if (stampMode === 'puzzle') {
      ctx.beginPath();
      ctx.roundRect(-sz * 0.6, -sz * 0.6, sz * 1.2, sz * 1.2, 4);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -sz * 0.65, sz * 0.25, 0, Math.PI * 2);
      ctx.arc(sz * 0.65, 0, sz * 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = e.currentTarget;
    const rect = c.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * c.width,
      y: ((e.clientY - rect.top) / rect.height) * c.height,
    };
  };

  const onDrawDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const c = drawCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const { x, y } = getCanvasPoint(e);
    if (stampMode !== 'brush') {
      drawStamp(ctx, x, y);
      return;
    }
    drawingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = brushColor;
    ctx.lineWidth = brushSize;
    ctx.lineTo(x + 0.1, y + 0.1);
    ctx.stroke();
  };

  const onDrawMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || stampMode !== 'brush') return;
    const c = drawCanvasRef.current;
    if (!c) return;
    const ctx = c.getContext('2d')!;
    const { x, y } = getCanvasPoint(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const onDrawUp = () => {
    drawingRef.current = false;
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadedUrl(reader.result);
        const cleanName = file.name.replace(/\.[^.]+$/, '');
        if (cleanName) setTitle(cleanName);
      }
    };
    reader.readAsDataURL(file);
  };

  const previewPuzzle: PuzzleItem = {
    id: 'preview',
    title: title || 'Moje Puzzle',
    author: author || 'Twórca',
    pieces,
    shape,
    category,
    section: 'custom',
    scene,
    seed,
    palette: PALETTES[paletteIdx].colors,
    customText: customText.trim() || undefined,
    customDataUrl: tab === 'upload' && uploadedUrl ? uploadedUrl : undefined,
  };

  const previewUrl = getPuzzleThumbnailUrl(previewPuzzle);

  const handleSubmit = (playImmediately: boolean) => {
    let customDataUrl: string | undefined;
    if (tab === 'upload') {
      if (!uploadedUrl) {
        alert('Wybierz najpierw obrazek z dysku lub użyj Generatora / Rysowania.');
        return;
      }
      customDataUrl = uploadedUrl;
    } else if (tab === 'draw') {
      if (drawCanvasRef.current) {
        customDataUrl = drawCanvasRef.current.toDataURL('image/png');
      }
    }

    const newPuzzle: PuzzleItem = {
      id: `custom-${Date.now()}`,
      title: title.trim() || 'Moje Kreatywne Puzzle',
      author: author.trim() || 'Twórca',
      pieces,
      shape,
      category: 'Moje puzzle',
      section: 'custom',
      hasAvatarPhoto: true,
      avatarColor: '#17abe6',
      avatarInitials: (author.trim() || 'TW').slice(0, 2).toUpperCase(),
      scene,
      seed,
      palette: PALETTES[paletteIdx].colors,
      customDataUrl,
      customText: tab === 'generator' && customText.trim() ? customText.trim() : undefined,
      rotationEnabled,
      createdAt: Date.now(),
    };
    onCreatePuzzle(newPuzzle, playImmediately);
  };

  return (
    <div className="jp-workspace-card">
      <div className="jp-player-toolbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" className="jp-btn-secondary" onClick={onCancel}>
            ← Galeria
          </button>
          <h2 className="jp-section-title">Kreator Puzzli — Stwórz własną układankę</h2>
        </div>
      </div>

      <div className="jp-studio-grid">
        <div>
          <div className="jp-studio-tabs">
            <button
              type="button"
              className={tab === 'generator' ? 'jp-btn-primary' : 'jp-btn-secondary'}
              onClick={() => setTab('generator')}
            >
              ✨ Generator Sztuki
            </button>
            <button
              type="button"
              className={tab === 'draw' ? 'jp-btn-primary' : 'jp-btn-secondary'}
              onClick={() => setTab('draw')}
            >
              🖌️ Narysuj własne
            </button>
            <button
              type="button"
              className={tab === 'upload' ? 'jp-btn-primary' : 'jp-btn-secondary'}
              onClick={() => setTab('upload')}
            >
              📷 Wgraj zdjęcie
            </button>
          </div>

          {tab === 'generator' && (
            <div>
              <div
                style={{
                  borderRadius: 4,
                  overflow: 'hidden',
                  border: '1px solid var(--border-subtle)',
                  aspectRatio: '4 / 3',
                  marginBottom: 12,
                }}
              >
                <img
                  src={previewUrl}
                  alt="Podgląd puzzli"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>

              <div className="jp-field">
                <label>Motyw graficzny</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {CREATIVE_SCENES.map((item) => (
                    <button
                      key={item.scene}
                      type="button"
                      className={`jp-cat-pill ${scene === item.scene ? 'is-selected' : ''}`}
                      onClick={() => {
                        setScene(item.scene);
                        setCategory(item.category);
                        setTitle(item.label);
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="jp-field">
                <label>Paleta kolorów</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                  {PALETTES.map((pal, idx) => (
                    <button
                      key={pal.name}
                      type="button"
                      className={`jp-cat-pill ${paletteIdx === idx ? 'is-selected' : ''}`}
                      onClick={() => setPaletteIdx(idx)}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <span>{pal.name}</span>
                      <span style={{ display: 'inline-flex', gap: 2 }}>
                        {pal.colors.slice(0, 3).map((c) => (
                          <span
                            key={c}
                            style={{
                              width: 9,
                              height: 9,
                              borderRadius: '50%',
                              background: c,
                              border: '1px solid rgba(0,0,0,0.2)',
                            }}
                          />
                        ))}
                      </span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="jp-btn-secondary"
                    onClick={() => setSeed(Math.floor(Math.random() * 99999))}
                  >
                    🎲 Losuj wariant
                  </button>
                </div>
              </div>

              <div className="jp-field">
                <label htmlFor="customBannerText">Opcjonalny napis na obrazku</label>
                <input
                  id="customBannerText"
                  type="text"
                  className="jp-input"
                  placeholder="np. Pozdrowienia z wakacji!"
                  value={customText}
                  onChange={(e) => setCustomText(e.target.value)}
                  maxLength={32}
                />
              </div>
            </div>
          )}

          {tab === 'draw' && (
            <div>
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 6,
                  marginBottom: 8,
                  alignItems: 'center',
                }}
              >
                {DRAW_COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setBrushColor(col)}
                    aria-label={`Kolor ${col}`}
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: col,
                      border:
                        brushColor === col
                          ? '3px solid var(--brand-blue)'
                          : '1px solid var(--border-subtle)',
                      cursor: 'pointer',
                    }}
                  />
                ))}
                <select
                  className="jp-lang-select"
                  value={stampMode}
                  onChange={(e) =>
                    setStampMode(e.target.value as 'brush' | 'star' | 'heart' | 'puzzle')
                  }
                >
                  <option value="brush">🖌️ Pędzel</option>
                  <option value="star">⭐ Pieczątka Gwiazdka</option>
                  <option value="heart">❤️ Pieczątka Serce</option>
                  <option value="puzzle">🧩 Pieczątka Puzzel</option>
                </select>
                <input
                  type="range"
                  min={3}
                  max={28}
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  title="Rozmiar pędzla"
                />
                <button
                  type="button"
                  className="jp-btn-secondary"
                  onClick={() => {
                    const nextBg = drawBg === '#fffdf7' ? '#131b2e' : '#fffdf7';
                    setDrawBg(nextBg);
                    clearDrawing(nextBg);
                  }}
                >
                  Zmień tło
                </button>
                <button
                  type="button"
                  className="jp-btn-secondary"
                  onClick={() => clearDrawing(drawBg)}
                >
                  Wyczyść
                </button>
              </div>
              <canvas
                ref={drawCanvasRef}
                width={800}
                height={600}
                onPointerDown={onDrawDown}
                onPointerMove={onDrawMove}
                onPointerUp={onDrawUp}
                onPointerCancel={onDrawUp}
                style={{
                  width: '100%',
                  aspectRatio: '4 / 3',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 4,
                  cursor: 'crosshair',
                  touchAction: 'none',
                  display: 'block',
                }}
              />
            </div>
          )}

          {tab === 'upload' && (
            <div>
              <label
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  aspectRatio: '4 / 3',
                  border: '2px dashed var(--border-subtle)',
                  borderRadius: 6,
                  cursor: 'pointer',
                  overflow: 'hidden',
                  background: 'var(--bg-page)',
                  textAlign: 'center',
                  padding: uploadedUrl ? 0 : 20,
                }}
              >
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: 'none' }}
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                />
                {uploadedUrl ? (
                  <img
                    src={uploadedUrl}
                    alt="Wgrany obrazek"
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                ) : (
                  <div>
                    <div style={{ fontSize: 34, marginBottom: 8 }}>📷</div>
                    <strong style={{ display: 'block', marginBottom: 4 }}>
                      Kliknij, aby wybrać zdjęcie z urządzenia
                    </strong>
                    <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                      Obsługiwane formaty: JPG, PNG, WebP (przetwarzane lokalnie w przeglądarce)
                    </span>
                  </div>
                )}
              </label>
            </div>
          )}
        </div>

        <div>
          <div className="jp-field">
            <label htmlFor="puzzleTitle">Nazwa puzzli</label>
            <input
              id="puzzleTitle"
              type="text"
              className="jp-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="jp-field">
            <label htmlFor="puzzleAuthor">Autor</label>
            <input
              id="puzzleAuthor"
              type="text"
              className="jp-input"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
            />
          </div>

          <div className="jp-field">
            <label>Liczba elementów: {pieces}</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
              {PIECE_PRESETS.map((cnt) => (
                <button
                  key={cnt}
                  type="button"
                  className={`jp-cat-pill ${pieces === cnt ? 'is-selected' : ''}`}
                  onClick={() => setPieces(cnt)}
                >
                  {cnt}
                </button>
              ))}
            </div>
            <input
              type="range"
              min={6}
              max={300}
              value={pieces}
              onChange={(e) => setPieces(Number(e.target.value))}
              style={{ width: '100%' }}
            />
          </div>

          <div className="jp-field">
            <label>Kształt elementów</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {(
                [
                  ['classic', 'Klasyczne'],
                  ['square', 'Kwadraty'],
                  ['wave', 'Fale'],
                  ['hex', 'Kąty'],
                ] as [PieceShape, string][]
              ).map(([s, label]) => (
                <button
                  key={s}
                  type="button"
                  className={shape === s ? 'jp-btn-primary' : 'jp-btn-secondary'}
                  style={{ height: 36, justifyContent: 'flex-start' }}
                  onClick={() => setShape(s)}
                >
                  <span
                    style={{
                      width: 22,
                      height: 22,
                      display: 'inline-flex',
                      background: shape === s ? 'rgba(255,255,255,0.2)' : '#94a3b8',
                      borderRadius: 3,
                      padding: 2,
                    }}
                  >
                    <PieceShapeSvg shape={s} />
                  </span>
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="jp-field">
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={rotationEnabled}
                onChange={(e) => setRotationEnabled(e.target.checked)}
              />
              <span>Włącz obracanie elementów (trudniejszy tryb)</span>
            </label>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 18 }}>
            <button
              type="button"
              className="jp-btn-primary"
              style={{ height: 38, fontSize: 15 }}
              onClick={() => handleSubmit(true)}
            >
              ✨ Utwórz i układaj teraz!
            </button>
            <button
              type="button"
              className="jp-btn-secondary"
              style={{ height: 34 }}
              onClick={() => handleSubmit(false)}
            >
              Zapisz i wróć do galerii
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
