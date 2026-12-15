export type ParticleKind = 'snow' | 'petal' | 'spark' | 'leaf' | 'apple';

type SceneContext = CanvasRenderingContext2D;

const lightLeaves = ['#ae493d', '#d77d38', '#ab792a', '#a35a36'];
const darkLeaves = ['#d86c54', '#eb9f55', '#dcb463', '#bf7957'];

// Each pass has a weighted belly and a dry, split tip. Shortening the mark
// reveals the contour from the loaded end as the brush moves along the edge.
function brush(ctx: SceneContext, x: number, y: number, length: number, weight: number, tilt: number, color: string, opacity: number) {
  if (length <= 0 || weight <= 0 || opacity <= 0) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(length, weight);
  ctx.globalAlpha *= opacity;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(.11, -.76, .28, -.99, .5, -.63);
  ctx.bezierCurveTo(.68, -.42, .75, -.34, 1, -.12);
  ctx.lineTo(.81, .03);
  ctx.lineTo(.94, .18);
  ctx.bezierCurveTo(.63, .02, .42, .64, .15, .37);
  ctx.quadraticCurveTo(.04, .3, 0, 0);
  ctx.fill();
  ctx.globalAlpha *= .58;
  ctx.beginPath();
  ctx.moveTo(.24, .46);
  ctx.quadraticCurveTo(.52, .59, .95, .3);
  ctx.quadraticCurveTo(.78, .54, .51, .59);
  ctx.lineTo(.24, .46);
  ctx.moveTo(.49, -.72);
  ctx.quadraticCurveTo(.66, -.73, 1.02, -.25);
  ctx.quadraticCurveTo(.63, -.52, .49, -.72);
  ctx.moveTo(.12, -.55);
  ctx.quadraticCurveTo(.26, -.92, .43, -.94);
  ctx.quadraticCurveTo(.32, -.75, .12, -.55);
  ctx.fill();
  ctx.restore();
}

function oval(ctx: SceneContext, x: number, y: number, rx: number, ry: number, color: string) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

function leaf(ctx: SceneContext, x: number, y: number, size: number, angle: number, color: string, vein: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(-1, .27);
  ctx.bezierCurveTo(-.82, -.32, -.42, -.16, -.38, -.64);
  ctx.bezierCurveTo(-.13, -.52, .41, -.83, 1, -.6);
  ctx.bezierCurveTo(.78, -.24, .59, .06, .24, .13);
  ctx.bezierCurveTo(.38, .25, -.34, .56, -1, .27);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-1.2, .37);
  ctx.quadraticCurveTo(-.28, .04, .57, -.41);
  ctx.strokeStyle = vein;
  ctx.lineWidth = .105;
  ctx.stroke();
  ctx.restore();
}

function maple(ctx: SceneContext, x: number, y: number, size: number, angle: number, color: string, vein: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(0, .61);
  ctx.quadraticCurveTo(-.79, .63, -.93, .28);
  ctx.lineTo(-.52, .13);
  ctx.quadraticCurveTo(-.83, -.11, -.8, -.56);
  ctx.lineTo(-.34, -.42);
  ctx.quadraticCurveTo(-.27, -.66, -.04, -.98);
  ctx.quadraticCurveTo(.21, -.69, .28, -.41);
  ctx.lineTo(.76, -.62);
  ctx.quadraticCurveTo(.82, -.11, .49, .12);
  ctx.lineTo(.91, .22);
  ctx.quadraticCurveTo(.73, .58, 0, .61);
  ctx.fillStyle = color;
  ctx.fill();
  brush(ctx, -.16, .51, .92, .27, -1.66, vein, .44);
  ctx.beginPath();
  ctx.moveTo(.03, .91);
  ctx.quadraticCurveTo(-.03, .26, -.04, -.69);
  ctx.moveTo(0, .43);
  ctx.quadraticCurveTo(-.23, .13, -.62, -.31);
  ctx.moveTo(0, .43);
  ctx.quadraticCurveTo(.27, .19, .59, -.32);
  ctx.strokeStyle = vein;
  ctx.lineWidth = .092;
  ctx.stroke();
  ctx.restore();
}

function apple(ctx: SceneContext, x: number, y: number, size: number, dark: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.beginPath();
  ctx.moveTo(0, -.51);
  ctx.bezierCurveTo(-1.43, -1.22, -.97, 1.04, -.35, .91);
  ctx.quadraticCurveTo(0, .79, .33, .91);
  ctx.bezierCurveTo(.96, .99, 1.36, -1.26, 0, -.51);
  ctx.fillStyle = dark ? '#e57a5b' : '#b84940';
  ctx.fill();
  oval(ctx, -.32, -.16, .18, .26, dark ? '#f1a17c' : '#e58062');
  ctx.beginPath();
  ctx.moveTo(0, -.49);
  ctx.quadraticCurveTo(-.09, -.85, .09, -1.06);
  ctx.lineWidth = .15;
  ctx.strokeStyle = dark ? '#e5b483' : '#70412e';
  ctx.stroke();
  leaf(ctx, .37, -.87, .32, -.2, dark ? '#aab56e' : '#6a793f', dark ? '#d3d296' : '#acaa6a');
  ctx.restore();
}

function petal(ctx: SceneContext, size: number, dark: boolean) {
  ctx.beginPath();
  ctx.moveTo(-size * .8, 0);
  ctx.bezierCurveTo(-size * .35, -size * 1.2, size * .76, -size * .88, size, -size * .14);
  ctx.bezierCurveTo(size * .47, size * .25, size * .23, size * .7, -size * .42, size * .5);
  ctx.quadraticCurveTo(-size * .7, size * .42, -size * .8, 0);
  const violet = Math.floor(size * 3) % 3 === 0;
  ctx.fillStyle = violet ? (dark ? '#c4a5df' : '#a47aaf') : dark ? '#ef9bb7' : '#ce6f90';
  ctx.fill();
  ctx.save();
  ctx.clip();
  brush(ctx, -size * .73, -size * .02, size * 1.5, size * .42, -.2, violet ? '#e0c4e8' : '#ffd4da', .65);
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-size * .58, size * .16);
  ctx.quadraticCurveTo(size * .05, -size * .09, size * .67, -size * .19);
  ctx.strokeStyle = dark ? '#ffd4da' : '#f3b8c8';
  ctx.lineWidth = size * .13;
  ctx.stroke();
}

export function drawParticle(ctx: SceneContext, kind: ParticleKind, x: number, y: number, size: number, rotation: number, alpha: number, dark: boolean) {
  if (size <= 0 || alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha *= Math.min(alpha, 1);
  ctx.translate(x, y);
  ctx.rotate(rotation);
  switch (kind) {
    case 'snow':
      if (size < 3) {
        oval(ctx, 0, 0, size * .67, size * .67, dark ? '#dbeaf6' : '#769ab6');
        break;
      }
      ctx.beginPath();
      for (let arm = 0; arm < 6; arm++) {
        const angle = arm * Math.PI / 3;
        const dx = Math.cos(angle) * size;
        const dy = Math.sin(angle) * size;
        ctx.moveTo(0, 0);
        ctx.lineTo(dx, dy);
        ctx.moveTo(dx * .43 - dy * .22, dy * .43 + dx * .22);
        ctx.lineTo(dx * .69, dy * .69);
        ctx.lineTo(dx * .43 + dy * .22, dy * .43 - dx * .22);
      }
      ctx.strokeStyle = dark ? '#e5f4ff' : '#7a9db9';
      ctx.lineWidth = Math.max(.8, size * .14);
      ctx.lineCap = 'round';
      ctx.stroke();
      break;
    case 'petal':
      petal(ctx, size, dark);
      break;
    case 'spark':
      oval(ctx, 0, 0, size * 1.55, size * 1.55, dark ? '#b5a95740' : '#e4b84242');
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.quadraticCurveTo(size * .18, -size * .12, size * .73, 0);
      ctx.quadraticCurveTo(size * .16, size * .21, 0, size * .87);
      ctx.quadraticCurveTo(-size * .14, size * .18, -size, 0);
      ctx.quadraticCurveTo(-size * .17, -size * .13, 0, -size);
      ctx.fillStyle = dark ? '#f8e19a' : '#a87722';
      ctx.fill();
      break;
    case 'leaf': {
      const colors = dark ? darkLeaves : lightLeaves;
      const index = Math.floor(Math.abs(size * 5.7)) % colors.length;
      const silhouette = index % 2 === 0 ? maple : leaf;
      silhouette(ctx, 0, 0, size, 0, colors[index], dark ? '#ffe3a8a0' : '#653b307f');
      break;
    }
    case 'apple':
      apple(ctx, 0, 0, size, dark);
      break;
  }
  ctx.restore();
}
