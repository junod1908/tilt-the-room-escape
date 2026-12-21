import { SYMBOLS } from './room-state.js';
const H = { ink: '#23383b', rust: '#c65e3a', bone: '#f5ecd8', dark: '#1c3034', gold: '#e3b04b', muted: '#aeb8ad' };
function label(ctx, value, x, y, size, color = H.ink, align = 'left', weight = 700) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}
function box(ctx, x, y, w, h, fill, stroke = H.ink, radius = 12, width = 3) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
}
function iconScrewdriver(ctx, x, y, active) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-.52);
  box(ctx, -7, -20, 14, 29, active ? '#c75c3d' : '#65726c', H.ink, 4, 2);
  box(ctx, -3, 8, 6, 25, '#c8cabb', H.ink, 2, 2);
  ctx.beginPath();
  ctx.moveTo(-3, 32);
  ctx.lineTo(3, 32);
  ctx.lineTo(0, 39);
  ctx.closePath();
  ctx.fillStyle = '#edf0e2';
  ctx.fill();
  ctx.strokeStyle = H.ink;
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}
function iconKey(ctx, x, y, active) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = active ? '#e2ae43' : '#748078';
  ctx.fillStyle = active ? '#e2ae43' : '#748078';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(-13, 0, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-1, 0);
  ctx.lineTo(26, 0);
  ctx.lineTo(26, 8);
  ctx.lineTo(19, 8);
  ctx.lineTo(19, 4);
  ctx.lineTo(13, 4);
  ctx.lineTo(13, 9);
  ctx.lineTo(6, 9);
  ctx.stroke();
  ctx.font = 'bold 10px system-ui';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#493c2d';
  ctx.fillText('✳', -13, 0);
  ctx.restore();
}
function drawTitle(ctx, state) {
  ctx.fillStyle = H.bone;
  ctx.fillRect(0, 0, 1280, 126);
  ctx.fillStyle = '#cfb88f';
  ctx.fillRect(0, 121, 1280, 5);
  label(ctx, 'TILT THE ROOM', 40, 42, 35, H.ink, 'left', 900);
  label(ctx, 'GRAVITY IS A LOCK', 42, 79, 17, H.rust, 'left', 900);
  label(ctx, state.message, 42, 107, 14, '#34484a', 'left', 650);
  // Compact compass states the wall direction with words and an arrow, not colour alone.
  box(ctx, 812, 32, 213, 69, '#e4d4b5', '#87765d', 12, 2);
  label(ctx, 'GRAVITY PULLS', 829, 49, 12, '#5a645e', 'left', 800);
  const direction = [['↓', 'FLOOR'], ['←', 'LEFT WALL'], ['↑', 'CEILING'], ['→', 'RIGHT WALL']][state.orientation];
  label(ctx, direction[0], 843, 77, 29, H.rust, 'center', 900);
  label(ctx, direction[1], 867, 78, 16, H.ink, 'left', 900);
  box(ctx, 1042, 32, 194, 69, '#e4d4b5', '#87765d', 12, 2);
  label(ctx, 'TILTS', 1060, 50, 12, '#5a645e', 'left', 800);
  label(ctx, String(state.tilts).padStart(2, '0'), 1060, 78, 24, H.ink, 'left', 900);
  label(ctx, 'TIME', 1137, 50, 12, '#5a645e', 'left', 800);
  label(ctx, clockText(state.elapsed), 1137, 78, 20, H.ink, 'left', 900);
}
function clockText(value) {
  const seconds = Math.floor(value);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
function drawTiltButtons(ctx) {
  box(ctx, 18, 343, 66, 88, '#f8f0df', '#21383a', 4, 4);
  label(ctx, '◀', 51, 378, 35, H.rust, 'center', 900);
  label(ctx, 'A', 51, 412, 16, H.ink, 'center', 900);
  box(ctx, 1196, 343, 66, 88, '#f8f0df', '#21383a', 4, 4);
  label(ctx, '▶', 1229, 378, 35, H.rust, 'center', 900);
  label(ctx, 'D', 1229, 412, 16, H.ink, 'center', 900);
}
function drawControlsHint(ctx, state) {
  // The hint is a clear locked affordance until the game's stall rule unlocks it.
  box(ctx, 899, 567, 156, 46, state.hintVisible ? '#f7e8c4' : '#34494a', state.hintVisible ? '#966744' : '#96a197', 10, 2);
  label(ctx, state.hintVisible ? 'H  HINT' : 'H  HINT  🔒', 977, 590, 14, state.hintVisible ? H.ink : '#e0ddcf', 'center', 850);
  box(ctx, 1068, 567, 130, 46, '#34494a', '#96a197', 10, 2);
  label(ctx, state.muted ? 'M  SOUND OFF' : 'M  SOUND ON', 1133, 590, 14, '#f5ecd8', 'center', 800);
}
function drawInventory(ctx, state) {
  // The footer sits below every scene and prompt so its text stays clear.
  ctx.fillStyle = H.dark;
  ctx.fillRect(0, 624, 1280, 96);
  ctx.fillStyle = '#8a7254';
  ctx.fillRect(0, 624, 1280, 4);
  label(ctx, 'INVENTORY', 30, 647, 13, '#e0cda6', 'left', 900);
  box(ctx, 30, 658, 254, 50, state.hasScrewdriver ? '#f5ecd8' : '#32484a', state.hasScrewdriver ? '#d7c69f' : '#70817b', 9, 2);
  iconScrewdriver(ctx, 62, 682, state.hasScrewdriver);
  label(ctx, state.hasScrewdriver ? 'SCREWDRIVER' : 'EMPTY SLOT', 91, 684, 15, state.hasScrewdriver ? H.ink : '#c3c7b9', 'left', 850);
  box(ctx, 298, 658, 254, 50, state.hasKey ? '#f1d69a' : '#32484a', state.hasKey ? '#fff0c4' : '#70817b', 9, 2);
  iconKey(ctx, 332, 683, state.hasKey);
  label(ctx, state.hasKey ? 'BRASS KEY  ✳' : 'EMPTY SLOT', 364, 684, 15, state.hasKey ? H.ink : '#c3c7b9', 'left', 850);
  label(ctx, 'CLICK OBJECTS', 593, 653, 14, '#f1e6cc', 'left', 850);
  label(ctx, 'A / D OR  ← →  TILT', 593, 682, 14, '#f1e6cc', 'left', 750);
  label(ctx, 'R  RESET', 811, 682, 14, '#d8c39b', 'left', 750);
  drawControlsHint(ctx, state);
}
function drawSolved(ctx, state) {
  if (!state.solved) return;
  ctx.fillStyle = 'rgba(16,31,33,.42)';
  ctx.fillRect(0, 0, 1280, 720);
  box(ctx, 150, 250, 460, 250, '#f5ecd8', '#bd673e', 22, 5);
  label(ctx, 'THE ROOM LETS GO', 380, 300, 17, H.rust, 'center', 900);
  label(ctx, 'YOU ESCAPED', 380, 352, 40, H.ink, 'center', 900);
  label(ctx, `TIME  ${clockText(state.elapsed)}     ·     TILTS  ${state.tilts}`, 380, 404, 19, H.ink, 'center', 850);
  box(ctx, 240, 432, 280, 48, H.rust, '#753d2a', 10, 3);
  label(ctx, 'CLICK TO PLAY AGAIN', 380, 456, 15, '#fff2d7', 'center', 900);
}
export function drawHud(ctx, state) {
  drawTitle(ctx, state);
  drawTiltButtons(ctx);
  drawInventory(ctx, state);
  drawSolved(ctx, state);
  return [
    { id: 'hint', x: 899, y: 567, w: 156, h: 46 },
    { id: 'mute', x: 1068, y: 567, w: 130, h: 46 },
  ];
}
