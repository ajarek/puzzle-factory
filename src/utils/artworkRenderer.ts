import { ArtworkSceneType, PuzzleItem } from '../types';
import balloonsImage from '../assets/images/balony.webp';
import deskImage from '../assets/images/biurko.webp';
import treeImage from '../assets/images/drzewo.webp';
import mountainsImage from '../assets/images/góry.webp';
import huskyImage from '../assets/images/husky.webp';
import cliffImage from '../assets/images/klif.webp';
import trainImage from '../assets/images/kolej.webp';
import cowsImage from '../assets/images/krowy.webp';
import foxImage from '../assets/images/lis.webp';
import cityImage from '../assets/images/miasto.webp';
import eclipseImage from '../assets/images/planeta.webp';
import springBirdImage from '../assets/images/ptak.webp';
import cardinalImage from '../assets/images/ptak-1.webp';
import desertImage from '../assets/images/pustynia.webp';
import stairsImage from '../assets/images/schody.webp';
import turtleImage from '../assets/images/żłow.webp';

const SCENE_IMAGES: Record<ArtworkSceneType, string> = {
  lotus: springBirdImage,
  tulips: cardinalImage,
  cupcakes: deskImage,
  'lake-rocks': cliffImage,
  'comic-kart': trainImage,
  'market-feast': deskImage,
  orchids: springBirdImage,
  'rhino-meadow': cowsImage,
  'ancient-village': cityImage,
  'city-plaza': cityImage,
  'vintage-car': trainImage,
  'autumn-lane': treeImage,
  'sunset-town': cityImage,
  'cozy-cafe': deskImage,
  'river-boats': cityImage,
  'two-cats': huskyImage,
  'white-kitties': foxImage,
  'jungle-gorilla': treeImage,
  'alpine-peak': mountainsImage,
  'white-courtyard': stairsImage,
  'festival-parade': balloonsImage,
  'gourmet-plates': deskImage,
  'winter-treats': huskyImage,
  'retro-camper': trainImage,
  'wild-horses': cowsImage,
  'desert-train': desertImage,
  'sky-acrobats': balloonsImage,
  'cosmic-nebula': eclipseImage,
  'stained-glass': cityImage,
  'coral-reef': turtleImage,
  'mandala-bloom': cardinalImage,
};

function mulberry32(a: number) {
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function drawSkyGradient(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  c1: string,
  c2: string,
  c3?: string
) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, c1);
  if (c3) {
    g.addColorStop(0.55, c2);
    g.addColorStop(1, c3);
  } else {
    g.addColorStop(1, c2);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawFlowerPetal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  len: number,
  wid: number,
  angle: number,
  c1: string,
  c2: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, 0, -len);
  g.addColorStop(0, c1);
  g.addColorStop(1, c2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-wid, -len * 0.35, -wid * 0.85, -len * 0.85, 0, -len);
  ctx.bezierCurveTo(wid * 0.85, -len * 0.85, wid, -len * 0.35, 0, 0);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

function drawSoftCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  alpha = 0.8
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = `rgba(255,255,255,${alpha})`;
  const circles = [
    [0, 0, 26],
    [-25, 6, 20],
    [25, 8, 22],
    [45, 14, 15],
    [-42, 14, 14],
  ];
  ctx.beginPath();
  for (const [cx, cy, r] of circles) {
    ctx.moveTo(cx + r, cy);
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  }
  ctx.fill();
  ctx.restore();
}

function drawScene(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scene: ArtworkSceneType,
  palette: [string, string, string, string, string],
  seed: number
) {
  const rand = mulberry32(seed);
  const [p0, p1, p2, p3, p4] = palette;

  switch (scene) {
    case 'lotus': {
      drawSkyGradient(ctx, w, h, p3, p4, '#244b22');
      // Lily pads
      for (let i = 0; i < 6; i++) {
        const px = rand() * w;
        const py = h * 0.45 + rand() * h * 0.5;
        const r = 70 + rand() * 80;
        ctx.fillStyle = i % 2 === 0 ? '#4d8b31' : '#65a844';
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.arc(px, py, r, 0.25, Math.PI * 2 - 0.15);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.18)';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
      // Lush lotus bloom
      const cx = w * 0.52;
      const cy = h * 0.54;
      for (let ring = 0; ring < 3; ring++) {
        const count = 10 - ring * 2;
        const len = 185 - ring * 38;
        const wid = 62 - ring * 10;
        for (let i = 0; i < count; i++) {
          const ang = -Math.PI / 2 + ((i - (count - 1) / 2) * 0.42);
          drawFlowerPetal(ctx, cx, cy + 30, len, wid, ang, p0, p1);
        }
      }
      ctx.fillStyle = p2;
      ctx.beginPath();
      ctx.ellipse(cx, cy - 25, 38, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'tulips': {
      drawSkyGradient(ctx, w, h, '#3a6e29', '#234a18');
      // Grass blades
      for (let i = 0; i < 160; i++) {
        const gx = rand() * w;
        const gy = rand() * h;
        ctx.strokeStyle = rand() > 0.5 ? '#52943a' : '#2d5c1e';
        ctx.lineWidth = 2 + rand() * 3;
        ctx.beginPath();
        ctx.moveTo(gx, gy + 50);
        ctx.quadraticCurveTo(gx + (rand() - 0.5) * 30, gy, gx + (rand() - 0.5) * 20, gy - 45);
        ctx.stroke();
      }
      // Colorful tulips field
      const colors = [p0, p1, p2, p3, p4];
      for (let i = 0; i < 34; i++) {
        const tx = 35 + rand() * (w - 70);
        const ty = 65 + rand() * (h - 110);
        const col = colors[i % colors.length];
        const sc = 0.7 + (ty / h) * 0.6;
        ctx.strokeStyle = '#3c7a28';
        ctx.lineWidth = 4 * sc;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(tx + (rand() - 0.5) * 16, ty + 80 * sc);
        ctx.stroke();
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(tx, ty, 18 * sc, 28 * sc, (rand() - 0.5) * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.ellipse(tx - 5 * sc, ty - 6 * sc, 6 * sc, 13 * sc, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'cupcakes': {
      drawSkyGradient(ctx, w, h, p3, p4);
      const positions = [
        [w * 0.23, h * 0.28],
        [w * 0.62, h * 0.22],
        [w * 0.45, h * 0.62],
        [w * 0.82, h * 0.58],
        [w * 0.16, h * 0.78],
      ];
      const sprColors = ['#ff4d6d', '#ffd166', '#06d6a0', '#118ab2', '#ffffff', '#ff9f1c'];
      for (const [cx, cy] of positions) {
        // Wrapper
        ctx.fillStyle = p2;
        ctx.beginPath();
        ctx.arc(cx, cy, 88, 0, Math.PI * 2);
        ctx.fill();
        // Chocolate frosting
        ctx.fillStyle = p0;
        ctx.beginPath();
        ctx.arc(cx, cy, 74, 0, Math.PI * 2);
        ctx.fill();
        // Sprinkles
        for (let s = 0; s < 35; s++) {
          const ang = rand() * Math.PI * 2;
          const dist = 20 + rand() * 48;
          ctx.save();
          ctx.translate(cx + Math.cos(ang) * dist, cy + Math.sin(ang) * dist);
          ctx.rotate(rand() * Math.PI);
          ctx.fillStyle = sprColors[s % sprColors.length];
          ctx.fillRect(-5, -2, 10, 4);
          ctx.restore();
        }
        // Funny eyes & candy nose
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(cx - 22, cy - 12, 15, 0, Math.PI * 2);
        ctx.arc(cx + 22, cy - 12, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#141414';
        ctx.beginPath();
        ctx.arc(cx - 20, cy - 10, 7, 0, Math.PI * 2);
        ctx.arc(cx + 24, cy - 10, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = p1;
        ctx.beginPath();
        ctx.arc(cx, cy + 16, 13, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'lake-rocks': {
      drawSkyGradient(ctx, w, h, p0, p1, '#c8e4f5');
      drawSoftCloud(ctx, w * 0.25, h * 0.16, 1.1, 0.7);
      drawSoftCloud(ctx, w * 0.72, h * 0.14, 0.9, 0.6);
      // Mirror water
      const wg = ctx.createLinearGradient(0, h * 0.48, 0, h);
      wg.addColorStop(0, '#5a9fd4');
      wg.addColorStop(0.5, '#2b6cb0');
      wg.addColorStop(1, '#123866');
      ctx.fillStyle = wg;
      ctx.fillRect(0, h * 0.48, w, h * 0.52);
      // Distant hills
      ctx.fillStyle = '#6f8fa6';
      ctx.beginPath();
      ctx.moveTo(0, h * 0.48);
      ctx.lineTo(w * 0.3, h * 0.38);
      ctx.lineTo(w * 0.65, h * 0.42);
      ctx.lineTo(w, h * 0.35);
      ctx.lineTo(w, h * 0.48);
      ctx.closePath();
      ctx.fill();
      // Boulders
      const boulders = [
        [w * 0.18, h * 0.56, 95, 70, p2],
        [w * 0.38, h * 0.44, 120, 95, p3],
        [w * 0.54, h * 0.51, 80, 65, p2],
        [w * 0.78, h * 0.57, 130, 88, p4],
        [w * 0.67, h * 0.65, 75, 55, p3],
      ] as const;
      for (const [bx, by, rx, ry, col] of boulders) {
        // Reflection
        ctx.fillStyle = 'rgba(20, 40, 70, 0.35)';
        ctx.beginPath();
        ctx.ellipse(bx, by + ry * 1.15, rx * 0.95, ry * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        // Rock
        const rg = ctx.createRadialGradient(bx - rx * 0.3, by - ry * 0.3, 10, bx, by, rx);
        rg.addColorStop(0, '#e3c9a8');
        rg.addColorStop(0.55, col);
        rg.addColorStop(1, '#5d4732');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.ellipse(bx, by, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Water ripples
      ctx.strokeStyle = 'rgba(255,255,255,0.28)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 18; i++) {
        const ry = h * 0.55 + rand() * h * 0.4;
        const rx = rand() * w * 0.85;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx + 45 + rand() * 80, ry);
        ctx.stroke();
      }
      break;
    }

    case 'orchids': {
      drawSkyGradient(ctx, w, h, '#283618', '#1b2611');
      // Lush background foliage
      for (let i = 0; i < 24; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#3a5a24' : '#4a702d';
        ctx.beginPath();
        ctx.ellipse(rand() * w, rand() * h, 70 + rand() * 60, 28 + rand() * 20, rand() * Math.PI, 0, Math.PI * 2);
        ctx.fill();
      }
      // White & purple Phalenopsis orchid stems
      const blooms = [
        [w * 0.25, h * 0.32, '#ffffff', p0],
        [w * 0.42, h * 0.45, '#ffffff', p1],
        [w * 0.58, h * 0.30, '#f8edeb', p0],
        [w * 0.49, h * 0.65, '#ffffff', p2],
        [w * 0.78, h * 0.38, p3, p4],
        [w * 0.85, h * 0.62, p3, p0],
        [w * 0.18, h * 0.68, '#ffffff', p1],
      ] as const;
      for (const [bx, by, petalCol, centerCol] of blooms) {
        for (let i = 0; i < 5; i++) {
          const ang = (i * Math.PI * 2) / 5 - 0.3;
          drawFlowerPetal(ctx, bx, by, 58, 34, ang, petalCol, petalCol);
        }
        ctx.fillStyle = centerCol;
        ctx.beginPath();
        ctx.arc(bx, by, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffd166';
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'cosmic-nebula': {
      drawSkyGradient(ctx, w, h, '#070b1a', '#13112e', '#1c0f38');
      // Nebula clouds
      for (let i = 0; i < 9; i++) {
        const nx = rand() * w;
        const ny = rand() * h;
        const nr = 140 + rand() * 180;
        const g = ctx.createRadialGradient(nx, ny, 10, nx, ny, nr);
        const col = palette[i % palette.length];
        g.addColorStop(0, col + '99');
        g.addColorStop(0.5, col + '33');
        g.addColorStop(1, 'transparent');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(nx, ny, nr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Stars
      for (let i = 0; i < 160; i++) {
        const sx = rand() * w;
        const sy = rand() * h;
        const sr = 0.8 + rand() * 2.2;
        ctx.fillStyle = i % 9 === 0 ? '#ffd166' : '#ffffff';
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
      // Ringed planet
      const px = w * 0.62;
      const py = h * 0.48;
      const pg = ctx.createRadialGradient(px - 25, py - 25, 10, px, py, 85);
      pg.addColorStop(0, p2);
      pg.addColorStop(0.6, p1);
      pg.addColorStop(1, '#1a1033');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(px, py, 82, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,225,180,0.65)';
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.ellipse(px, py, 145, 32, -0.25, -0.2, Math.PI + 0.2);
      ctx.stroke();
      break;
    }

    case 'stained-glass': {
      ctx.fillStyle = '#1f242d';
      ctx.fillRect(0, 0, w, h);
      const cols = 10;
      const rows = 8;
      const cw = w / cols;
      const ch = h / rows;
      const pts: [number, number][][] = [];
      for (let r = 0; r <= rows; r++) {
        pts[r] = [];
        for (let c = 0; c <= cols; c++) {
          const jx = c === 0 || c === cols ? 0 : (rand() - 0.5) * cw * 0.48;
          const jy = r === 0 || r === rows ? 0 : (rand() - 0.5) * ch * 0.48;
          pts[r][c] = [c * cw + jx, r * ch + jy];
        }
      }
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const pA = pts[r][c];
          const pB = pts[r][c + 1];
          const pC = pts[r + 1][c + 1];
          const pD = pts[r + 1][c];
          const tris = [
            [pA, pB, pC],
            [pA, pC, pD],
          ];
          tris.forEach((tri, idx) => {
            const col = palette[(r * 3 + c * 2 + idx) % palette.length];
            ctx.fillStyle = col;
            ctx.beginPath();
            ctx.moveTo(tri[0][0], tri[0][1]);
            ctx.lineTo(tri[1][0], tri[1][1]);
            ctx.lineTo(tri[2][0], tri[2][1]);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = '#1b1d24';
            ctx.lineWidth = 4;
            ctx.stroke();
          });
        }
      }
      break;
    }

    case 'retro-camper': {
      drawSkyGradient(ctx, w, h, '#8ecae6', '#d8f3dc');
      drawSoftCloud(ctx, w * 0.22, h * 0.18, 1.0, 0.85);
      drawSoftCloud(ctx, w * 0.78, h * 0.16, 0.9, 0.75);
      // Trees & grass
      ctx.fillStyle = '#52b788';
      ctx.fillRect(0, h * 0.58, w, h * 0.42);
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#2d6a4f' : '#40916c';
        ctx.beginPath();
        ctx.arc(i * 115 + 30, h * 0.54, 72, 0, Math.PI * 2);
        ctx.fill();
      }
      // Road
      ctx.fillStyle = '#6c757d';
      ctx.fillRect(0, h * 0.74, w, h * 0.26);
      // Retro Camper Van
      const vx = w * 0.22;
      const vy = h * 0.34;
      const vw = w * 0.54;
      const vh = h * 0.42;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.roundRect(vx, vy, vw, vh * 0.55, 28);
      ctx.fill();
      ctx.fillStyle = p0;
      ctx.beginPath();
      ctx.roundRect(vx, vy + vh * 0.45, vw, vh * 0.55, [0, 0, 22, 22]);
      ctx.fill();
      // Windows
      ctx.fillStyle = '#bde0fe';
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.roundRect(vx + 28 + i * 130, vy + 24, 108, 72, 12);
        ctx.fill();
      }
      // V-stripe & emblem
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(vx + 65, vy + vh * 0.72, 22, 0, Math.PI * 2);
      ctx.fill();
      // Wheels
      for (const wx of [vx + 95, vx + vw - 95]) {
        ctx.fillStyle = '#212529';
        ctx.beginPath();
        ctx.arc(wx, vy + vh, 44, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#dee2e6';
        ctx.beginPath();
        ctx.arc(wx, vy + vh, 22, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'alpine-peak': {
      drawSkyGradient(ctx, w, h, p0, p1, '#e0f2fe');
      drawSoftCloud(ctx, w * 0.18, h * 0.18, 1.1, 0.7);
      // Mountain peak
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.moveTo(w * 0.05, h * 0.62);
      ctx.lineTo(w * 0.48, h * 0.14);
      ctx.lineTo(w * 0.95, h * 0.62);
      ctx.closePath();
      ctx.fill();
      // Snow cap
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.moveTo(w * 0.48, h * 0.14);
      ctx.lineTo(w * 0.34, h * 0.32);
      ctx.lineTo(w * 0.42, h * 0.30);
      ctx.lineTo(w * 0.49, h * 0.36);
      ctx.lineTo(w * 0.56, h * 0.29);
      ctx.lineTo(w * 0.63, h * 0.33);
      ctx.closePath();
      ctx.fill();
      // Turquoise glacier lake
      const lg = ctx.createLinearGradient(0, h * 0.58, 0, h);
      lg.addColorStop(0, p2);
      lg.addColorStop(1, '#0c4a6e');
      ctx.fillStyle = lg;
      ctx.fillRect(0, h * 0.58, w, h * 0.42);
      // Pine foreground
      for (let i = 0; i < 24; i++) {
        const tx = i * (w / 22);
        const th = 90 + (i % 3) * 35;
        ctx.fillStyle = '#14532d';
        ctx.beginPath();
        ctx.moveTo(tx, h - th);
        ctx.lineTo(tx - 26, h);
        ctx.lineTo(tx + 26, h);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'mandala-bloom': {
      drawSkyGradient(ctx, w, h, p4, p3);
      const cx = w / 2;
      const cy = h / 2;
      const rings = 6;
      for (let r = rings; r >= 1; r--) {
        const count = r * 8;
        const rad = r * 48;
        const col = palette[r % palette.length];
        for (let i = 0; i < count; i++) {
          const ang = (i * Math.PI * 2) / count + r * 0.12;
          drawFlowerPetal(ctx, cx, cy, rad, 24, ang, col, '#ffffff');
        }
      }
      ctx.fillStyle = '#ffd166';
      ctx.beginPath();
      ctx.arc(cx, cy, 24, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'coral-reef': {
      drawSkyGradient(ctx, w, h, '#0077b6', '#023e8a', '#03045e');
      // Light rays
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = 'rgba(144, 224, 239, 0.12)';
        ctx.beginPath();
        ctx.moveTo(w * (0.15 + i * 0.14), 0);
        ctx.lineTo(w * (0.22 + i * 0.14), 0);
        ctx.lineTo(w * (0.36 + i * 0.15), h);
        ctx.lineTo(w * (0.12 + i * 0.15), h);
        ctx.closePath();
        ctx.fill();
      }
      // Coral branches
      for (let i = 0; i < 12; i++) {
        const cx = 40 + i * 68;
        const ch = 90 + rand() * 110;
        ctx.strokeStyle = palette[i % palette.length];
        ctx.lineWidth = 14;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cx, h);
        ctx.quadraticCurveTo(cx + (rand() - 0.5) * 40, h - ch * 0.6, cx + (rand() - 0.5) * 50, h - ch);
        ctx.stroke();
      }
      // Tropical fish
      for (let f = 0; f < 10; f++) {
        const fx = 80 + rand() * (w - 160);
        const fy = 70 + rand() * (h * 0.62);
        const fcol = palette[(f + 2) % palette.length];
        ctx.fillStyle = fcol;
        ctx.beginPath();
        ctx.ellipse(fx, fy, 26, 14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx - 22, fy);
        ctx.lineTo(fx - 38, fy - 12);
        ctx.lineTo(fx - 38, fy + 12);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    default: {
      // Rich expressive landscape / architectural / animal / cultural composition
      drawSkyGradient(ctx, w, h, p0, p1, p2);
      // Warm sun / moon glow
      const sx = w * (0.25 + rand() * 0.5);
      const sy = h * (0.18 + rand() * 0.2);
      const sg = ctx.createRadialGradient(sx, sy, 8, sx, sy, 130);
      sg.addColorStop(0, '#fff7d6');
      sg.addColorStop(0.3, p3 + 'cc');
      sg.addColorStop(1, 'transparent');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.arc(sx, sy, 130, 0, Math.PI * 2);
      ctx.fill();

      if (scene === 'sunset-town' || scene === 'ancient-village' || scene === 'city-plaza' || scene === 'cozy-cafe' || scene === 'white-courtyard') {
        // Stylized colorful buildings & warm glowing windows
        const count = 7;
        const bw = w / count;
        for (let i = 0; i < count; i++) {
          const bh = 160 + rand() * 210;
          const bx = i * bw;
          const by = h - bh;
          ctx.fillStyle = palette[(i + 1) % palette.length];
          ctx.fillRect(bx + 2, by, bw - 4, bh);
          // Roof
          ctx.fillStyle = p4;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + bw / 2, by - 45);
          ctx.lineTo(bx + bw, by);
          ctx.closePath();
          ctx.fill();
          // Windows
          for (let wy = by + 26; wy < h - 55; wy += 44) {
            for (let wx = bx + 16; wx < bx + bw - 22; wx += 34) {
              ctx.fillStyle = rand() > 0.25 ? '#ffe066' : '#334155';
              ctx.fillRect(wx, wy, 18, 26);
            }
          }
        }
        // Cobblestone foreground
        ctx.fillStyle = 'rgba(20, 20, 30, 0.35)';
        ctx.fillRect(0, h * 0.85, w, h * 0.15);
      } else if (scene === 'desert-train' || scene === 'vintage-car' || scene === 'river-boats') {
        // Rolling hills + path/track/river
        ctx.fillStyle = p3;
        ctx.beginPath();
        ctx.moveTo(0, h * 0.56);
        ctx.quadraticCurveTo(w * 0.35, h * 0.44, w * 0.7, h * 0.54);
        ctx.lineTo(w, h * 0.5);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
        // Winding curve
        ctx.strokeStyle = p4;
        ctx.lineWidth = 44;
        ctx.beginPath();
        ctx.moveTo(w * 0.15, h);
        ctx.bezierCurveTo(w * 0.35, h * 0.72, w * 0.65, h * 0.68, w * 0.88, h * 0.52);
        ctx.stroke();
        // Train / vehicle / boats blocks
        for (let i = 0; i < 6; i++) {
          const t = i / 6;
          const bx = w * (0.25 + t * 0.52);
          const by = h * (0.82 - t * 0.24);
          ctx.fillStyle = i === 0 ? '#d62828' : '#e2e8f0';
          ctx.beginPath();
          ctx.roundRect(bx - 22, by - 16, 44, 24, 5);
          ctx.fill();
        }
      } else if (scene === 'two-cats' || scene === 'white-kitties' || scene === 'rhino-meadow' || scene === 'jungle-gorilla' || scene === 'wild-horses') {
        // Meadow / backdrop
        ctx.fillStyle = p2;
        ctx.fillRect(0, h * 0.54, w, h * 0.46);
        // Friendly stylized silhouettes / portraits
        const pairs = scene === 'two-cats' || scene === 'white-kitties' || scene === 'wild-horses' ? 2 : 1;
        for (let k = 0; k < pairs; k++) {
          const ax = pairs === 2 ? w * (0.35 + k * 0.3) : w * 0.5;
          const ay = h * 0.58;
          ctx.fillStyle = k === 0 ? p3 : p4;
          ctx.beginPath();
          ctx.ellipse(ax, ay + 60, 90, 105, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(ax, ay - 42, 64, 0, Math.PI * 2);
          ctx.fill();
          // Ears
          ctx.beginPath();
          ctx.moveTo(ax - 54, ay - 75);
          ctx.lineTo(ax - 32, ay - 125);
          ctx.lineTo(ax - 12, ay - 92);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(ax + 54, ay - 75);
          ctx.lineTo(ax + 32, ay - 125);
          ctx.lineTo(ax + 12, ay - 92);
          ctx.closePath();
          ctx.fill();
          // Eyes
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.arc(ax - 22, ay - 46, 7, 0, Math.PI * 2);
          ctx.arc(ax + 22, ay - 46, 7, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Expressive painterly scene with layered hills, foliage, and colorful accents
        for (let layer = 0; layer < 4; layer++) {
          ctx.fillStyle = palette[(layer + 1) % palette.length];
          ctx.beginPath();
          const baseY = h * (0.42 + layer * 0.14);
          ctx.moveTo(0, baseY);
          for (let x = 0; x <= w; x += w / 6) {
            ctx.lineTo(x, baseY + Math.sin(x * 0.01 + layer * 2 + seed) * 38);
          }
          ctx.lineTo(w, h);
          ctx.lineTo(0, h);
          ctx.closePath();
          ctx.fill();
        }
        // Colorful focal lanterns / blossoms / ribbons
        for (let i = 0; i < 18; i++) {
          const cx = 60 + rand() * (w - 120);
          const cy = 80 + rand() * (h - 140);
          ctx.fillStyle = palette[i % palette.length];
          ctx.beginPath();
          ctx.arc(cx, cy, 18 + rand() * 24, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(255,255,255,0.45)';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }
      break;
    }
  }
}

const thumbCache = new Map<string, string>();

export function renderPuzzleCanvas(
  puzzle: PuzzleItem,
  width = 800,
  height = 600
): Promise<HTMLCanvasElement> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    const drawImageCover = (img: HTMLImageElement) => {
      const scale = Math.max(width / img.width, height / img.height);
      const dw = img.width * scale;
      const dh = img.height * scale;
      ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
    };

    if (puzzle.customDataUrl) {
      const img = new Image();
      img.onload = () => {
        drawImageCover(img);
        if (puzzle.customText) {
          drawCustomBannerText(ctx, width, height, puzzle.customText);
        }
        resolve(canvas);
      };
      img.onerror = () => {
        drawScene(ctx, width, height, puzzle.scene, puzzle.palette, puzzle.seed);
        resolve(canvas);
      };
      img.src = puzzle.customDataUrl;
      return;
    }

    const img = new Image();
    img.onload = () => {
      drawImageCover(img);
      if (puzzle.customText) {
        drawCustomBannerText(ctx, width, height, puzzle.customText);
      }
      resolve(canvas);
    };
    img.onerror = () => {
      console.error(`Nie udało się załadować obrazu dla sceny "${puzzle.scene}".`);
      drawScene(ctx, width, height, puzzle.scene, puzzle.palette, puzzle.seed);
      if (puzzle.customText) {
        drawCustomBannerText(ctx, width, height, puzzle.customText);
      }
      resolve(canvas);
    };
    img.src = SCENE_IMAGES[puzzle.scene];
  });
}

function drawCustomBannerText(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  text: string
) {
  ctx.save();
  ctx.font = `700 ${Math.round(w * 0.055)}px "Segoe UI", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(text, w / 2 + 3, h * 0.5 + 3);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, w / 2, h * 0.5);
  ctx.restore();
}

export function getPuzzleThumbnailUrl(puzzle: PuzzleItem): string {
  if (puzzle.customDataUrl) return puzzle.customDataUrl;
  if (!puzzle.customText) return SCENE_IMAGES[puzzle.scene];
  const key = `${puzzle.id}-${puzzle.scene}-${puzzle.seed}-${puzzle.palette.join(',')}`;
  const existing = thumbCache.get(key);
  if (existing) return existing;

  const canvas = document.createElement('canvas');
  canvas.width = 480;
  canvas.height = 360;
  const ctx = canvas.getContext('2d')!;
  drawScene(ctx, 480, 360, puzzle.scene, puzzle.palette, puzzle.seed);
  if (puzzle.customText) {
    drawCustomBannerText(ctx, 480, 360, puzzle.customText);
  }
  const url = canvas.toDataURL('image/jpeg', 0.88);
  thumbCache.set(key, url);
  return url;
}
