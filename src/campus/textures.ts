import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, anisotropy);
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

export function createFootballFieldTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 1440;
  const [canvas, ctx] = makeCanvas(w, h);

  // Outer lush apron
  ctx.fillStyle = '#5eb046';
  ctx.fillRect(0, 0, w, h);

  // Mowed stripes (horizontal along length)
  const marginX = 72;
  const marginY = 76;
  const fw = w - marginX * 2;
  const fh = h - marginY * 2;
  const stripes = 12;
  const sh = fh / stripes;

  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#68c24d' : '#57af41';
    ctx.fillRect(marginX, marginY + i * sh, fw, sh + 1);
  }

  // Slight organic mottling
  for (let i = 0; i < 600; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(15,65,15,0.035)';
    ctx.beginPath();
    ctx.arc(x, y, 6 + Math.random() * 18, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crisp white pitch lines
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.96)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Touchline
  ctx.strokeRect(marginX, marginY, fw, fh);

  // Halfway line
  ctx.beginPath();
  ctx.moveTo(marginX, h / 2);
  ctx.lineTo(w - marginX, h / 2);
  ctx.stroke();

  // Center circle & spot
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 128, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 11, 0, Math.PI * 2);
  ctx.fill();

  // Penalty areas (top & bottom)
  const penW = fw * 0.58;
  const penH = fh * 0.165;
  const goalBoxW = fw * 0.28;
  const goalBoxH = fh * 0.06;

  // Top
  ctx.strokeRect((w - penW) / 2, marginY, penW, penH);
  ctx.strokeRect((w - goalBoxW) / 2, marginY, goalBoxW, goalBoxH);
  ctx.beginPath();
  ctx.arc(w / 2, marginY + penH - 42, 92, 0.28 * Math.PI, 0.72 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2, marginY + penH - 44, 8, 0, Math.PI * 2);
  ctx.fill();

  // Bottom
  ctx.strokeRect((w - penW) / 2, h - marginY - penH, penW, penH);
  ctx.strokeRect((w - goalBoxW) / 2, h - marginY - goalBoxH, goalBoxW, goalBoxH);
  ctx.beginPath();
  ctx.arc(w / 2, h - marginY - penH + 42, 92, 1.28 * Math.PI, 1.72 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w / 2, h - marginY - penH + 44, 8, 0, Math.PI * 2);
  ctx.fill();

  // Corner arcs
  const cR = 32;
  ctx.beginPath();
  ctx.arc(marginX, marginY, cR, 0, Math.PI / 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w - marginX, marginY, cR, Math.PI / 2, Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(marginX, h - marginY, cR, -Math.PI / 2, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w - marginX, h - marginY, cR, Math.PI, Math.PI * 1.5);
  ctx.stroke();

  return finalizeTexture(canvas, anisotropy);
}

export function createDomeCourtTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const [canvas, ctx] = makeCanvas(w, h);

  // Soft concrete apron
  ctx.fillStyle = '#d4c9be';
  ctx.fillRect(0, 0, w, h);

  // Warm terracotta multi-purpose basketball court
  const mx = 52;
  const my = 42;
  const cw = w - mx * 2;
  const ch = h - my * 2;
  ctx.fillStyle = '#e17f4d';
  ctx.fillRect(mx, my, cw, ch);

  // Painted key zones (slightly darker warm coral)
  const keyW = cw * 0.19;
  const keyH = ch * 0.36;
  ctx.fillStyle = '#c85a32';
  ctx.fillRect(mx, (h - keyH) / 2, keyW, keyH);
  ctx.fillRect(w - mx - keyW, (h - keyH) / 2, keyW, keyH);

  // Center circle inner fill
  ctx.fillStyle = '#3b82b6';
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 54, 0, Math.PI * 2);
  ctx.fill();

  // Crisp white lines
  ctx.strokeStyle = 'rgba(255,255,255,0.95)';
  ctx.lineWidth = 7;
  ctx.strokeRect(mx, my, cw, ch);

  // Half court line
  ctx.beginPath();
  ctx.moveTo(w / 2, my);
  ctx.lineTo(w / 2, h - my);
  ctx.stroke();

  // Center circle
  ctx.beginPath();
  ctx.arc(w / 2, h / 2, 54, 0, Math.PI * 2);
  ctx.stroke();

  // Keys + free throw arcs
  ctx.strokeRect(mx, (h - keyH) / 2, keyW, keyH);
  ctx.beginPath();
  ctx.arc(mx + keyW, h / 2, keyH / 2, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();

  ctx.strokeRect(w - mx - keyW, (h - keyH) / 2, keyW, keyH);
  ctx.beginPath();
  ctx.arc(w - mx - keyW, h / 2, keyH / 2, Math.PI / 2, -Math.PI / 2);
  ctx.stroke();

  // 3-point arcs
  ctx.beginPath();
  ctx.arc(mx + 44, h / 2, 168, -Math.PI * 0.44, Math.PI * 0.44);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(w - mx - 44, h / 2, 168, Math.PI * 0.56, Math.PI * 1.44);
  ctx.stroke();

  return finalizeTexture(canvas, anisotropy);
}

export function createRoofTileTexture(
  baseHex: string,
  darkHex: string,
  lightHex: string,
  anisotropy: number,
  repeatX = 4,
  repeatY = 2,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  const rows = 8;
  const cols = 8;
  const rw = 256 / cols;
  const rh = 256 / rows;

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (rw * 0.5);
    for (let c = -1; c <= cols; c++) {
      const x = c * rw + offset;
      const y = r * rh;
      ctx.fillStyle = (r + c) % 3 === 0 ? lightHex : (r + c) % 2 === 0 ? baseHex : darkHex;
      ctx.fillRect(x + 1, y + 1, rw - 2, rh - 3);
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillRect(x, y + rh - 3, rw, 3);
    }
  }

  return finalizeTexture(canvas, anisotropy, repeatX, repeatY);
}

export function createParkingTexture(anisotropy: number): THREE.CanvasTexture {
  const w = 512;
  const h = 256;
  const [canvas, ctx] = makeCanvas(w, h);

  ctx.fillStyle = '#aeb6bf';
  ctx.fillRect(0, 0, w, h);

  // Subtle asphalt grain
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.05)';
    ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
  }

  ctx.strokeStyle = 'rgba(255,255,255,0.88)';
  ctx.lineWidth = 5;
  const bays = 6;
  const bw = (w - 48) / bays;
  for (let i = 0; i <= bays; i++) {
    const x = 24 + i * bw;
    ctx.beginPath();
    ctx.moveTo(x, 18);
    ctx.lineTo(x, 118);
    ctx.stroke();
  }
  // Bottom horizontal edge line
  ctx.beginPath();
  ctx.moveTo(24, 18);
  ctx.lineTo(w - 24, 18);
  ctx.stroke();

  return finalizeTexture(canvas, anisotropy);
}

export function createThaiFlagTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(300, 200);
  // Thai flag ratio 1:1:2:1:1
  ctx.fillStyle = '#d62828';
  ctx.fillRect(0, 0, 300, 200);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 33, 300, 134);
  ctx.fillStyle = '#1d3b8b';
  ctx.fillRect(0, 66, 300, 68);
  return finalizeTexture(canvas, anisotropy);
}

export function createSchoolSignTexture(anisotropy: number): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(512, 128);
  // Royal navy / gold sign board
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(0, 0, 512, 128);

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 10;
  ctx.strokeRect(8, 8, 496, 112);

  ctx.fillStyle = '#fef08a';
  ctx.font = 'bold 42px "Kanit", "Sarabun", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('โรงเรียนสามพรานวิทยา', 256, 52);

  ctx.fillStyle = '#ffffff';
  ctx.font = '600 20px "Sarabun", sans-serif';
  ctx.fillText('SAM PRAN WITTAYA SCHOOL', 256, 94);

  return finalizeTexture(canvas, anisotropy);
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 62);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.42)');
  grad.addColorStop(0.6, 'rgba(15, 23, 42, 0.18)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createSkyGradientTexture(
  topHex: string,
  midHex: string,
  bottomHex: string,
): THREE.CanvasTexture {
  const [canvas, ctx] = makeCanvas(32, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.6, midHex);
  grad.addColorStop(1, bottomHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 32, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
