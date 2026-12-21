import { PAINTINGS, SYMBOLS } from './room-state.js';
import { objectPosition } from './gravity-slots.js';
// The room is authored in a 1000 × 440 orthographic plane. Every architectural
// mark is drawn in that plane, then the entire plane turns around its centre.
const P = {
  ink: '#25383b', deep: '#183034', bone: '#f4ead3', wall: '#dfcba8', light: '#ffe7a0',
  rust: '#c65e3a', gold: '#e0aa43', teal: '#46696a', shade: '#64716d', wood: '#a66d45',
};
const cx = 640;
const cy = 375;
function roomScaleXFor(state) { return state.orientation % 2 ? .94 : 2.1; }
function roomScaleYFor(state) { return 1.08; }
function path(ctx, points, fill, stroke = P.ink, width = 4) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
  }
}
function rounded(ctx, x, y, w, h, r, fill, stroke = P.ink, width = 4) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
  }
}
function line(ctx, x1, y1, x2, y2, color = P.ink, width = 3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}
function circle(ctx, x, y, r, fill, stroke = P.ink, width = 3) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke;
  ctx.lineWidth = width;
  ctx.stroke();
  }
}
function roomText(ctx, value, x, y, size, color = P.ink, align = 'center', weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}
function withShadow(ctx, gravity, color = 'rgba(20,38,39,.34)', blur = 8) {
  ctx.shadowColor = color;
  ctx.shadowBlur = blur;
  ctx.shadowOffsetX = gravity[0] * 15;
  ctx.shadowOffsetY = gravity[1] * 15;
}
function clearShadow(ctx) { ctx.shadowColor = 'transparent';
ctx.shadowBlur = 0;
ctx.shadowOffsetX = 0;
ctx.shadowOffsetY = 0;
}
function drawWallpaper(ctx) {
  ctx.fillStyle = '#e9d8b8';
  ctx.fillRect(0, 0, 1000, 440);
  for (let x = 0; x < 1000; x += 42) {
    ctx.fillStyle = x % 84 ? 'rgba(184,110,68,.10)' : 'rgba(250,237,208,.32)';
    ctx.fillRect(x, 0, 18, 440);
  }
  // Printed tiny diamond repeat adds material without competing with the props.
  ctx.fillStyle = 'rgba(83,103,96,.15)';
  for (let y = 16; y < 286; y += 32) for (let x = 10 + (y % 64 ? 0 : 16); x < 1000; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, y - 3);
    ctx.lineTo(x + 3, y);
    ctx.lineTo(x, y + 3);
    ctx.lineTo(x - 3, y);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#b99670';
  ctx.fillRect(0, 287, 1000, 12);
  ctx.fillStyle = '#c8ae88';
  ctx.fillRect(0, 299, 1000, 125);
  for (let x = 12; x < 1000; x += 83) {
    rounded(ctx, x, 310, 70, 96, 4, '#d8c19d', '#aa8d6b', 2);
    line(ctx, x + 7, 317, x + 7, 398, '#ead9b9', 2);
  }
  ctx.fillStyle = '#8a6d50';
  ctx.fillRect(0, 422, 1000, 18);
  ctx.fillStyle = '#c8aa7b';
  ctx.fillRect(0, 422, 1000, 5);
}
function drawFloorboards(ctx) {
  ctx.fillStyle = '#8d6c4b';
  ctx.fillRect(0, 360, 1000, 80);
  for (let row = 0; row < 4; row += 1) {
    const y = 362 + row * 19;
    line(ctx, 0, y, 1000, y, '#5e503f', 2);
    const offset = row % 2 ? 55 : 0;
    for (let x = offset; x < 1000; x += 145) {
      line(ctx, x, y, x, y + 19, '#66533e', 2);
      line(ctx, x + 16, y + 9, x + 35, y + 9, 'rgba(245,207,147,.4)', 1);
    }
  }
  rounded(ctx, 18, 328, 964, 19, 5, '#9d7753', P.ink, 3);
  line(ctx, 25, 333, 975, 333, '#dbb987', 3);
}
function drawArchitecture(ctx, state) {
  drawWallpaper(ctx);
  drawFloorboards(ctx);
  drawWindow(ctx);
  drawClock(ctx);
  drawDoor(ctx, state);
  drawResetLever(ctx);
}
function drawWindow(ctx) {
  // An oversized moon sits slightly too close to the glass: quiet unease.
  rounded(ctx, 58, 44, 138, 150, 15, '#775842', P.ink, 6);
  rounded(ctx, 68, 54, 118, 130, 54, '#25434a', '#e8d4ae', 4);
  circle(ctx, 128, 107, 38, '#e4cb8d', '#f3e5bb', 3);
  circle(ctx, 115, 96, 35, '#25434a', null);
  circle(ctx, 90, 78, 3, '#fff2ce', null);
  circle(ctx, 162, 76, 2, '#fff2ce', null);
  circle(ctx, 161, 133, 3, '#fff2ce', null);
  circle(ctx, 93, 148, 2, '#fff2ce', null);
  line(ctx, 127, 56, 127, 183, '#dbbd83', 4);
  line(ctx, 69, 119, 185, 119, '#dbbd83', 4);
  rounded(ctx, 49, 188, 156, 12, 4, '#a77850', P.ink, 3);
}
function drawClock(ctx) {
  circle(ctx, 831, 75, 39, '#8b6448', P.ink, 5);
  circle(ctx, 831, 75, 31, '#f2e5c7', '#543f31', 2);
  for (let i = 0; i < 12; i += 1) {
    const a = i * Math.PI / 6;
    line(ctx, 831 + Math.cos(a) * 24, 75 + Math.sin(a) * 24, 831 + Math.cos(a) * 28, 75 + Math.sin(a) * 28, '#614c39', 2);
  }
  line(ctx, 831, 75, 831, 53, P.ink, 3);
  line(ctx, 831, 75, 848, 83, P.rust, 4);
  circle(ctx, 831, 75, 4, P.gold, P.ink, 1);
}
function drawDoor(ctx, state) {
  const x = 842;
  const y = 113;
  rounded(ctx, x - 10, y - 12, 133, 254, 5, '#72503b', P.ink, 7);
  if (state.solved) {
    // The open leaf turns edge-on while warm spill lands across the floor plane.
    ctx.save();
    ctx.globalAlpha = .9;
    path(ctx, [[x - 2, 129], [x + 106, 143], [x + 245, 339], [x + 20, 347]], 'rgba(255,222,145,.53)', null);
    ctx.restore();
    path(ctx, [[x + 5, y + 8], [x + 22, y + 15], [x + 23, y + 222], [x + 5, y + 233]], '#b17b4c', P.ink, 4);
    roomText(ctx, 'MORNING', x + 126, y + 130, 15, '#fff1c0');
    return;
  }
  rounded(ctx, x + 2, y + 2, 109, 230, 4, '#9b6844', '#3b4140', 4);
  rounded(ctx, x + 13, y + 15, 87, 82, 5, '#b47d50', '#684b36', 3);
  rounded(ctx, x + 13, y + 112, 87, 102, 5, '#b47d50', '#684b36', 3);
  line(ctx, x + 20, y + 22, x + 91, y + 22, '#d39b65', 2);
  circle(ctx, x + 31, y + 127, 24, '#4e4840', '#d6b374', 5);
  circle(ctx, x + 31, y + 127, 10, '#182527', '#cba562', 3);
  // Four brass tumbler lamps and symbol buttons sit on the fitted plate.
  rounded(ctx, x + 47, y + 108, 72, 124, 8, '#d0ad6c', '#493e31', 3);
  SYMBOLS.forEach((symbol, i) => {
    const yy = y + 124 + i * 28;
    const entered = state.dial[i] === symbol;
    circle(ctx, x + 83, yy, 19, entered ? '#e0aa43' : '#6e755f', '#463f32', 3);
    circle(ctx, x + 83, yy, 15, entered ? '#f0c55d' : '#817d60', '#d5bd83', 2);
    roomText(ctx, symbol, x + 83, yy, 22, entered ? '#493d2f' : '#fff0c9');
    circle(ctx, x + 98, yy - 13, 5, i < state.dial.length ? '#ffd66a' : '#3d4542', '#463f32', 1);
  });
  // Key-bow clue is a stamped brass plaque physically fixed to the panel.
  rounded(ctx, x + 45, y + 164, 13, 35, 3, '#d7b773', '#483c30', 2);
  roomText(ctx, '✳', x + 51, y + 181, 12, '#493d2f');
  circle(ctx, x + 110, y + 115, 4, '#f5dfa9', null);
  circle(ctx, x + 110, y + 225, 4, '#f5dfa9', null);
  circle(ctx, x + 90, y + 226, 6, P.gold, P.ink, 2);
}
function drawResetLever(ctx) {
  rounded(ctx, 774, 341, 77, 48, 6, '#4b5d5b', P.ink, 4);
  for (let x = 783; x < 841; x += 12) line(ctx, x, 349, x, 380, '#c6c5ad', 3);
  circle(ctx, 858, 363, 13, P.rust, P.ink, 3);
  line(ctx, 858, 363, 876, 343, '#e8c68b', 7);
  circle(ctx, 877, 342, 7, P.gold, P.ink, 2);
  roomText(ctx, 'DRAIN', 812, 401, 13, P.ink);
  roomText(ctx, 'RESET', 876, 368, 12, P.ink);
}
function drawRug(ctx) {
  rounded(ctx, 360, 310, 335, 91, 20, '#ba6c4a', '#293b3b', 5);
  rounded(ctx, 374, 320, 307, 70, 14, '#dfb783', '#f0d5a5', 3);
  rounded(ctx, 386, 330, 283, 50, 10, '#55706c', '#8b583d', 3);
  for (let x = 398; x < 660; x += 24) {
    circle(ctx, x, 355, 4, '#e4b35e', null);
  }
  for (let y = 322; y < 389; y += 10) { line(ctx, 364, y, 354, y, '#dfb783', 2);
  line(ctx, 691, y, 701, y, '#dfb783', 2);
  }
}
function drawBookcase(ctx, x, y, revealed, gravity) {
  ctx.save();
  withShadow(ctx, gravity);
  rounded(ctx, x - 56, y - 78, 112, 156, 6, '#815638', P.ink, 5);
  clearShadow(ctx);
  rounded(ctx, x - 47, y - 68, 94, 139, 3, '#533f32', '#41362e', 2);
  const colors = ['#355d61', '#d2603c', '#e0b149', '#7b6350', '#496a52', '#d48c4e', '#654c66'];
  for (let row = 0; row < 4; row += 1) {
    const top = y - 65 + row * 34;
    for (let i = 0; i < 7; i += 1) {
      const bx = x - 43 + i * 13;
      const bh = 23 + ((i + row) % 3) * 3;
      rounded(ctx, bx, top + (27 - bh), 10, bh, 2, colors[(i + row * 2) % colors.length], '#342f29', 1);
      line(ctx, bx + 3, top + 5, bx + 7, top + 5, '#f1cf8d', 1);
    }
    line(ctx, x - 49, top + 29, x + 49, top + 29, '#d4ae76', 4);
  }
  ctx.restore();
}
function drawVent(ctx, x, y, revealed, hasScrewdriver, gravity) {
  ctx.save();
  withShadow(ctx, gravity, 'rgba(20,38,39,.28)', 6);
  rounded(ctx, x, y, 91, 53, 5, '#828a7d', P.ink, 4);
  clearShadow(ctx);
  rounded(ctx, x + 6, y + 6, 79, 41, 3, '#394745', '#b6b29c', 2);
  for (let i = 0; i < 5; i += 1) line(ctx, x + 12, y + 12 + i * 7, x + 79, y + 12 + i * 7, '#c1bda6', 3);
  for (const [sx, sy] of [[8, 8], [83, 8], [8, 45], [83, 45]]) {
    circle(ctx, x + sx, y + sy, 3, '#e3d3ad', '#393f3d', 1);
    line(ctx, x + sx - 1, y + sy, x + sx + 1, y + sy, '#4d5148', 1);
  }
  roomText(ctx, 'VENT', x + 45, y + 67, 13, '#364746');
  if (revealed && !hasScrewdriver) drawScrewdriver(ctx, x + 50, y + 24, -0.56, .78);
  ctx.restore();
}
function drawScrewdriver(ctx, x, y, angle = -.55, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  rounded(ctx, -7, -38, 14, 49, 4, '#c95e3b', P.ink, 3);
  line(ctx, -3, -29, 3, -29, '#edaa77', 2);
  rounded(ctx, -4, 9, 8, 32, 2, '#bec5b8', P.ink, 2);
  path(ctx, [[-4, 39], [4, 39], [0, 47]], '#dfe2d4', P.ink, 2);
  ctx.restore();
}
function drawTable(ctx, x, y, gravity) {
  ctx.save();
  withShadow(ctx, gravity);
  rounded(ctx, x - 68, y - 30, 136, 19, 8, '#bd8051', P.ink, 5);
  clearShadow(ctx);
  rounded(ctx, x - 54, y - 12, 12, 59, 3, '#81583d', P.ink, 3);
  rounded(ctx, x + 42, y - 12, 12, 59, 3, '#81583d', P.ink, 3);
  line(ctx, x - 49, y + 30, x + 49, y + 30, '#d0a06a', 3);
  ctx.restore();
}
function drawChair(ctx, x, y, gravity) {
  ctx.save();
  withShadow(ctx, gravity, 'rgba(20,38,39,.32)', 7);
  rounded(ctx, x - 33, y - 66, 66, 60, 10, '#bc593d', P.ink, 5);
  rounded(ctx, x - 43, y - 15, 86, 25, 8, '#d27a50', P.ink, 5);
  clearShadow(ctx);
  rounded(ctx, x - 37, y + 7, 10, 41, 3, '#7e5239', P.ink, 3);
  rounded(ctx, x + 27, y + 7, 10, 41, 3, '#7e5239', P.ink, 3);
  ctx.restore();
}
function drawCushion(ctx, x, y, keyVisible, time, gravity) {
  ctx.save();
  withShadow(ctx, gravity, 'rgba(25,37,34,.3)', 7);
  rounded(ctx, x - 58, y - 28, 116, 56, 18, '#e3ac55', P.ink, 5);
  clearShadow(ctx);
  rounded(ctx, x - 46, y - 19, 92, 38, 14, '#f2c96f', '#9d693e', 2);
  for (let k = -1; k <= 1; k += 1) circle(ctx, x + k * 28, y, 2, '#a87043', null);
  if (keyVisible) drawBrassKey(ctx, x - 44, y - 5, time);
  ctx.restore();
}
function drawBrassKey(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x + Math.sin(time * 3) * 1.5, y);
  ctx.shadowColor = '#ffdf75';
  ctx.shadowBlur = 18;
  // 100 px long silhouette: bow, star stamp, shaft, and two distinct teeth.
  circle(ctx, 0, 0, 19, '#d69a32', '#63482a', 4);
  circle(ctx, 0, 0, 11, '#f0c55d', '#9c682a', 2);
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = -Math.PI / 2 + i * Math.PI / 4;
    const r = i % 2 ? 4 : 9;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = '#805421';
  ctx.fill();
  rounded(ctx, 16, -5, 66, 10, 4, '#e5af42', '#674a28', 3);
  path(ctx, [[57, -4], [68, -4], [68, 8], [63, 8], [63, 3], [57, 3]], '#d89e35', '#674a28', 2);
  path(ctx, [[72, -4], [82, -4], [82, 8], [76, 8], [76, 3], [72, 3]], '#d89e35', '#674a28', 2);
  ctx.shadowBlur = 0;
  line(ctx, -13, -13, -18, -18, '#fff4c1', 3);
  line(ctx, 6, -17, 10, -19, '#fff4c1', 2);
  ctx.restore();
}
function drawPlant(ctx, x, y, gravity) {
  ctx.save();
  withShadow(ctx, gravity);
  path(ctx, [[x - 28, y - 2], [x + 28, y - 2], [x + 22, y + 34], [x - 22, y + 34]], '#bd6544', P.ink, 4);
  clearShadow(ctx);
  line(ctx, x, y + 2, x, y - 66, '#486b51', 5);
  for (let i = -2; i <= 2; i += 1) {
    const yy = y - 18 - Math.abs(i) * 10;
    ctx.beginPath();
    ctx.ellipse(x + i * 14, yy, 15, 7, i * -.35, 0, Math.PI * 2);
    ctx.fillStyle = i % 2 ? '#547756' : '#66835e';
    ctx.fill();
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2;
    ctx.stroke();
    line(ctx, x + i * 14 - 8, yy, x + i * 14 + 8, yy, '#a7ad79', 1);
  }
  ctx.restore();
}
function drawLamp(ctx, x, y, lit, gravity) {
  ctx.save();
  // Warm pool is clipped to the room and follows the rotated coordinate plane.
  if (lit) {
    const glow = ctx.createRadialGradient(x, y + 20, 8, x, y + 30, 196);
    glow.addColorStop(0, 'rgba(255,222,138,.42)');
    glow.addColorStop(1, 'rgba(255,222,138,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.moveTo(x, y + 12);
    ctx.lineTo(x - 176, 344);
    ctx.lineTo(x + 176, 344);
    ctx.closePath();
    ctx.fill();
  }
  rounded(ctx, x - 16, 5, 32, 17, 4, '#55625d', P.ink, 3);
  for (const dx of [-10, 10]) { circle(ctx, x + dx, 13, 2.5, '#d9c48f', '#33413f', 1);
  }
  line(ctx, x, 21, x, y - 36, '#394746', 5);
  line(ctx, x - 2, 24, x + 2, y - 39, '#82908a', 1);
  ctx.save();
  withShadow(ctx, gravity, 'rgba(20,38,39,.3)', 6);
  path(ctx, [[x - 49, y - 40], [x + 49, y - 40], [x + 36, y - 9], [x + 25, y + 1], [x - 25, y + 1], [x - 36, y - 9]], '#d9a642', P.ink, 5);
  clearShadow(ctx);
  ctx.restore();
  rounded(ctx, x - 43, y - 43, 86, 8, 4, '#f1d88e', '#514533', 2);
  circle(ctx, x, y - 19, 4, '#fff1b7', null);
  ctx.restore();
}
function drawPaintingScene(ctx, type) {
  if (type === 0) {
    circle(ctx, 0, -15, 18, '#e5a43d', '#8a5731', 2);
    path(ctx, [[-35, 27], [-11, -1], [6, 18], [21, -8], [39, 27]], '#668267', '#3d574c', 2);
    path(ctx, [[-39, 28], [-25, 12], [-7, 25], [9, 8], [39, 28]], '#42686a', '#3d574c', 2);
  } else if (type === 1) {
    path(ctx, [[-38, 30], [-5, -28], [34, 30]], '#71827a', '#3b514e', 3);
    path(ctx, [[-5, -28], [6, -5], [-1, -9]], '#edd8ae', '#3b514e', 1);
    path(ctx, [[-5, -28], [8, -2], [0, -7]], '#d18b50', '#3b514e', 1);
    path(ctx, [[-41, 30], [0, 4], [39, 30]], '#46686a', '#3b514e', 2);
  } else {
    ctx.fillStyle = '#30474e';
    ctx.fillRect(-42, -40, 84, 80);
    circle(ctx, 15, -19, 17, '#eedbaf', null);
    circle(ctx, 21, -23, 15, '#30474e', null);
    path(ctx, [[-40, 14], [-21, 7], [-8, 13], [5, 7], [19, 14], [41, 8], [41, 40], [-40, 40]], '#557679', '#263f45', 2);
    line(ctx, -34, 26, -12, 26, '#b5b48e', 2);
    line(ctx, 18, 32, 37, 32, '#b5b48e', 2);
    circle(ctx, -23, -18, 2, '#fff0c6', null);
    circle(ctx, 31, -7, 2, '#fff0c6', null);
  }
}
function drawPainting(ctx, painting, index, orientation, time, gravity) {
  const positions = [[319, 120], [493, 120], [667, 120]];
  const [x, y] = positions[index];
  const upright = orientation === painting.upright;
  ctx.save();
  ctx.translate(x, y);
  // Frame and picture turn with the wall; their authored mounts set the clue angle.
  // Frame follows room rotation. The picture's authored mounting angle cancels
  // only at its clue orientation, so one image reads level at a time.
  ctx.rotate(-painting.upright * Math.PI / 2);
  if (upright) { ctx.shadowColor = '#ffd268';
  ctx.shadowBlur = 17;
  }
  rounded(ctx, -57, -53, 114, 106, 4, '#a66b40', P.ink, 5);
  clearShadow(ctx);
  rounded(ctx, -47, -43, 94, 86, 2, '#dfc79b', '#684a35', 2);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-42, -38, 84, 76);
  ctx.clip();
  drawPaintingScene(ctx, index);
  ctx.restore();
  circle(ctx, 0, 0, 14, '#f1d39a', '#503e31', 2);
  roomText(ctx, painting.symbol, 0, 0, 20, '#344549');
  ctx.restore();
  if (upright) {
    rounded(ctx, x - 44, y + 61, 88, 22, 8, '#fff0bd', '#a85e38', 2);
    roomText(ctx, 'UPRIGHT', x, y + 72, 12, '#743c2a');
  }
}
function rotateProgress(state) {
  if (!state.anim) return 1;
  const raw = Math.min(1, state.anim.time / state.anim.duration);
  // Cubic ease with a damped settle tail. 90° reads clearly while retaining mass.
  const ease = 1 - (1 - raw) ** 3;
  return ease + Math.sin(raw * Math.PI * 3) * (1 - raw) * .014;
}
function visualAngle(state) {
  const progress = rotateProgress(state);
  if (!state.anim) return state.orientation * Math.PI / 2;
  if (state.anim.direction > 0) {
    const from = (state.orientation + 3) % 4;
    const wrappedFrom = state.orientation === 0 ? 3 : from;
    const target = state.orientation === 0 ? 4 : state.orientation;
    return (wrappedFrom + (target - wrappedFrom) * progress) * Math.PI / 2;
  }
  const from = state.orientation + 1;
  return (from - progress) * Math.PI / 2;
}
function mapRoomPoint(x, y, angle, state) {
  const dx = (x - 500) * roomScaleXFor(state) * .5;
  const dy = (y - 220) * roomScaleYFor(state);
  return [cx + dx * Math.cos(angle) - dy * Math.sin(angle), cy + dx * Math.sin(angle) + dy * Math.cos(angle)];
}
function gravityFor(state) {
  // Shadows are authored toward the room's floor, then rotate with the room.
  // Gravity remains local-down and the room transform carries it to screen space.
  return [0, 1];
}
function drawRoomContents(ctx, state, time) {
  const gravity = gravityFor(state);
  drawArchitecture(ctx, state);
  drawRug(ctx);
  const progress = rotateProgress(state);
  const pos = (id) => {
    const pair = objectPosition(id, state.orientation, progress, state.anim?.direction ?? 1);
    return [pair[0] + 90, pair[1] - 82];
  };
  const [bx, by] = pos('bookcase');
  drawBookcase(ctx, bx, by, state.orientation === 1, gravity);
  const [tx, ty] = pos('table');
  drawTable(ctx, tx, ty, gravity);
  const [cx0, cy0] = pos('chair');
  drawChair(ctx, cx0, cy0, gravity);
  const [px, py] = pos('cushion');
  drawCushion(ctx, px, py, state.hasKey, time, gravity);
  const [plantX, plantY] = pos('plant');
  drawPlant(ctx, plantX, plantY, gravity);
  const lamp = pos('lamp');
  drawLamp(ctx, lamp[0], lamp[1], state.keyDropped && !state.hasKey && !state.keyAtDrain, gravity);
  if (state.orientation === 1) {
    const [vx, vy] = pos('vent');
    drawVent(ctx, vx - 44, vy - 62, true, state.hasScrewdriver, gravity);
  }
  PAINTINGS.forEach((painting, index) => drawPainting(ctx, painting, index, state.orientation, time, gravity));
  if (state.keyAtDrain) {
    const [dx, dy] = mapRoomPoint(817, 363, visualAngle(state), state);
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(visualAngle(state));
    drawBrassKey(ctx, 0, 0, time);
    ctx.restore();
  }
}
function roomClip(ctx) {
  ctx.beginPath();
  ctx.roundRect(91, 128, 1098, 494, 22);
  ctx.clip();
}
function drawSideInstrumentWall(ctx, state) {
  // At 90/270 the rotated room is a tall strip; the flanking wall becomes an
  // authored instrument wall: gravity arrows, chains and a compass dial.
  if (state.orientation % 2 === 0) return;
  const dir = state.orientation === 1 ? -1 : 1;
  for (const sideX of [150, 1030]) {
    ctx.save();
    ctx.fillStyle = '#21383c'; ctx.fillRect(sideX, 140, 100, 474);
    ctx.strokeStyle = '#101f22'; ctx.lineWidth = 3; ctx.strokeRect(sideX, 140, 100, 474);
    for (let y = 168; y < 600; y += 54) {
      circle(ctx, sideX + 16, y, 4, '#8a6b3f', '#101f22', 2);
      circle(ctx, sideX + 84, y, 4, '#8a6b3f', '#101f22', 2);
    }
    for (let i = 0; i < 4; i += 1) {
      const ay = 215 + i * 92;
      path(ctx, [[sideX + 50 + dir * 30, ay], [sideX + 50 - dir * 8, ay - 22], [sideX + 50 - dir * 8, ay - 8],
        [sideX + 50 - dir * 30, ay - 8], [sideX + 50 - dir * 30, ay + 8], [sideX + 50 - dir * 8, ay + 8],
        [sideX + 50 - dir * 8, ay + 22]], '#c65e3a', '#101f22', 3);
    }
    circle(ctx, sideX + 50, 560, 30, '#f4ead3', '#101f22', 4);
    line(ctx, sideX + 50, 560, sideX + 50 + dir * 20, 560, '#c65e3a', 5);
    circle(ctx, sideX + 50, 560, 5, '#25383b', '#101f22', 2);
    ctx.restore();
  }
}
function drawRoomFrame(ctx, state, time) {
  ctx.save();
  roomClip(ctx);
  ctx.fillStyle = '#192d31';
  ctx.fillRect(100, 130, 1080, 520);
  drawSideInstrumentWall(ctx, state);
  ctx.translate(cx, cy);
  ctx.rotate(visualAngle(state));
  ctx.scale(roomScaleXFor(state) * .5, roomScaleYFor(state));
  ctx.translate(-500, -220);
  drawRoomContents(ctx, state, time);
  ctx.restore();
  rounded(ctx, 90, 126, 1100, 498, 22, 'rgba(0,0,0,0)', '#22383b', 7);
}
function roomHitRect(id, x, y, w, h, angle) {
  const points = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([px, py]) => mapRoomPoint(px, py, angle, roomHitRect.state));
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return { id, x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
}
function roomTargets(state) {
  roomHitRect.state = state;
  const a = visualAngle(state);
  const progress = rotateProgress(state);
  const pos = (id) => { const p = objectPosition(id, state.orientation, progress, state.anim?.direction ?? 1);
  return [p[0] + 90, p[1] - 82];
  };
  const cushion = pos('cushion');
  const lamp = pos('lamp');
  const vent = pos('vent');
  return [
    roomHitRect('vent', vent[0] - 52, vent[1] - 70, 106, 91, a),
    roomHitRect('lamp', lamp[0] - 56, lamp[1] - 48, 112, 67, a),
    roomHitRect('cushion', cushion[0] - 60, cushion[1] - 31, 120, 62, a),
    roomHitRect('drain', 765, 337, 123, 75, a),
    roomHitRect('door', 832, 100, 130, 260, a),
    ...SYMBOLS.map((symbol, index) => roomHitRect(`dial-${symbol}`, 906, 218 + index * 28, 38, 38, a)),
  ];
}
export function drawRoom(ctx, state, time) {
  // A code-native deep vignette and slate cast frame the bone room.
  const backdrop = ctx.createLinearGradient(0, 120, 0, 660);
  backdrop.addColorStop(0, '#34464a');
  backdrop.addColorStop(.45, '#26393d');
  backdrop.addColorStop(1, '#172a2d');
  ctx.fillStyle = backdrop;
  ctx.fillRect(0, 120, 1280, 540);
  ctx.save();
  ctx.shadowColor = 'rgba(5,17,18,.46)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 14;
  rounded(ctx, 100, 130, 1080, 520, 22, '#ddc8a4', '#15292c', 8);
  ctx.restore();
  drawRoomFrame(ctx, state, time);
  return roomTargets(state);
}
