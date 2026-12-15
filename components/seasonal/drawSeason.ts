import type { Season } from './season';

export type ParticleKind = 'snow' | 'petal' | 'spark' | 'leaf' | 'apple';

type SceneContext = CanvasRenderingContext2D;

const lightLeaves = ['#ae493d', '#d77d38', '#ab792a', '#a35a36'];
const darkLeaves = ['#d86c54', '#eb9f55', '#dcb463', '#bf7957'];

const ink: Record<Season, [string, string, string, string]> = {
  winter: ['#5884a8', '#d3e7f4', '#92bbda', '#eaf6ff'],
  spring: ['#527d61', '#bb678e', '#9fbd91', '#e9a6c7'],
  summer: ['#387d79', '#c98b31', '#76b3a7', '#f1cf7e'],
  autumn: ['#985045', '#d48d3e', '#d87553', '#f2b764'],
};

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

export function drawPaintEdge(ctx: SceneContext, season: Season, left: number, top: number, width: number, height: number, progress: number, dark: boolean) {
  if (width < 8 || height < 2) return;
  const [base, accent] = dark ? ink[season].slice(2) : ink[season];
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, width, height);
  ctx.clip();
  const horizontal = Math.min(175, width);
  const bottom = top + height;
  const weight = Math.min(height * .35, horizontal * .14, 16);
  brush(ctx, left + horizontal * .04, bottom - weight * .52, horizontal * .94 * progress, weight, -.025, base, .28);
  const secondPass = Math.max(0, (progress - .23) / .77);
  brush(ctx, left + horizontal * .19, bottom - weight * .8, horizontal * .79 * secondPass, weight * .58, -.045, accent, .48);
  brush(ctx, left + horizontal * .02, bottom - weight * .27, horizontal * .68 * secondPass, weight * .37, -.09, base, .42);
  ctx.restore();
}

export function drawMovingInk(ctx: SceneContext, season: Season, x: number, y: number, size: number, angle: number, strength: number, dark: boolean) {
  const palette = ink[season];
  const tone = palette[dark ? 3 : 0];
  const length = size * (2.3 + strength * 5.1);
  const endX = x - Math.cos(angle) * length;
  const endY = y - Math.sin(angle) * length;
  brush(ctx, endX, endY, length, size * (.35 + strength * .29), angle, tone, strength * .57);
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
  ctx.fillStyle = dark ? '#ef9bb7' : '#ce6f90';
  ctx.fill();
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

function drift(ctx: SceneContext, width: number, rise: number, dark: boolean) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(width * .19, -rise * .21, width * .24, -rise * 1.25, width * .57, -rise * .82);
  ctx.bezierCurveTo(width * .83, -rise * .56, width * .87, -rise * .21, width, 0);
  ctx.fillStyle = dark ? '#7e9fbb' : '#aec8dc';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(width * .2, -rise * .45, width * .25, -rise * 1.19, width * .57, -rise * .82);
  ctx.quadraticCurveTo(width * .84, -rise * .55, width, 0);
  ctx.quadraticCurveTo(width * .68, -rise * .62, width * .49, -rise * .46);
  ctx.quadraticCurveTo(width * .27, -rise * .19, 0, 0);
  ctx.fillStyle = dark ? '#d5e6f2' : '#e3f0f9';
  ctx.fill();
  brush(ctx, width * .29, -rise * .49, width * .48, Math.max(.4, rise * .12), -rise / width * .16,
    dark ? '#eff9ff' : '#fbfeff', .8);
  brush(ctx, width * .42, -rise * .17, width * .47, Math.max(.4, rise * .16), rise / width * .1,
    dark ? '#99b7cc' : '#bad3e5', .66);
  for (let index = 0; index < 5; index++) {
    const position = .28 + index * .12;
    const weight = Math.max(.35, rise * (.047 + (index % 2) * .021));
    oval(ctx, width * position, -rise * (.12 + Math.sin(index * .71) * .27), weight * 1.6, weight,
      dark ? '#edf8ff' : '#fafdff');
  }
}

function stem(ctx: SceneContext, x: number, y: number, height: number, bend: number, color: string) {
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + height * bend * .2, y - height * .66, x + height * bend, y - height);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(.7, height * .057);
  ctx.stroke();
}

function flower(ctx: SceneContext, x: number, y: number, height: number, index: number, dark: boolean) {
  const bend = index % 2 === 0 ? -.29 : .24;
  const headX = x + height * bend;
  const headY = y - height;
  const foliage = dark ? '#93b395' : '#5e825f';
  const colors = dark ? ['#eaa7bb', '#e8c486', '#bda8de'] : ['#c76f8f', '#bd8b37', '#8870ad'];
  const tint = dark ? '#f4ced9' : '#e8a7b5';
  stem(ctx, x, y, height, bend, foliage);
  leaf(ctx, x + height * .07, y - height * .31, height * .13, index % 2 ? -.76 : .68, foliage, dark ? '#c4daa9' : '#94b386');
  const radius = height * .13;
  if (index % 3 === 2) {
    // A loose violet spike alternates with the broad, open blossoms.
    for (let tier = 0; tier < 4; tier++) {
      const level = headY + radius * (.6 - tier * .61);
      const length = radius * (1.45 - tier * .17);
      brush(ctx, headX, level, length, radius, -.5 - tier * .15, colors[2], .9);
      brush(ctx, headX, level, length * .8, radius * .75, -2.6 + tier * .12, tint, .68);
    }
    return;
  }
  const petals = index % 3 === 0 ? 5 : 7;
  for (let petalIndex = 0; petalIndex < petals; petalIndex++) {
    const angle = petalIndex * 2 * Math.PI / petals + index * .44;
    const petalX = headX + Math.cos(angle) * radius * .36;
    const petalY = headY + Math.sin(angle) * radius * .36;
    brush(ctx, petalX, petalY, radius * (1.78 + petalIndex % 2 * .26), radius * 1.3, angle, colors[index % 3], .91);
    if (petalIndex % 2 === 0) {
      brush(ctx, petalX, petalY, radius * 1.31, radius * .51, angle - .14, tint, .73);
    }
  }
  oval(ctx, headX, headY, radius * .55, radius * .55, dark ? '#f7e3aa' : '#f8d98e');
  oval(ctx, headX - radius * .16, headY - radius * .12, radius * .19, radius * .22, dark ? '#99663f' : '#ab683c');
}

function leafPile(ctx: SceneContext, width: number, height: number, dark: boolean) {
  const colors = dark ? darkLeaves : lightLeaves;
  brush(ctx, width * .04, -height * .14, width * .92, height * .65, -.018, colors[3], .26);
  for (let index = 0; index < 16; index++) {
    const position = ((index * 7) % 17 + 1) / 18;
    const rise = Math.sin(Math.PI * position) * ((index % 4) + 1) * height / 4;
    const size = height * (.2 + (index % 3) * .06);
    const silhouette = index % 3 === 0 ? maple : leaf;
    silhouette(ctx, width * position, -rise, size, index * 1.63, colors[index % colors.length], dark ? '#ffe1b97a' : '#763c2c85');
  }
}

function summerTuft(ctx: SceneContext, x: number, y: number, height: number, dark: boolean) {
  const greens = dark ? ['#70aa91', '#95ad70', '#4d8f7e'] : ['#548d72', '#75944f', '#3e8376'];
  for (let blade = 0; blade < 7; blade++) {
    const bend = (blade - 3) * .24;
    const rise = height * (.48 + ((blade * 3) % 7) * .08);
    const base = x + (blade - 3) * height * .09;
    const length = Math.hypot(rise, rise * bend);
    brush(ctx, base, y, length, Math.max(.65, height * .11), Math.atan2(-rise, rise * bend), greens[blade % greens.length], .82);
    if (blade % 3 === 1) {
      const tip = base + rise * bend;
      const gold = dark ? '#dfca85' : '#ab7b32';
      brush(ctx, tip, y - rise, height * .2, height * .11, -1.24, gold, .88);
      brush(ctx, tip, y - rise * .94, height * .15, height * .085, -2.28, gold, .69);
    }
  }
}

export function drawShelf(ctx: SceneContext, season: Season, left: number, top: number, width: number, amount: number, dark: boolean) {
  if (width < 8 || amount <= 0) return;
  const intensity = Math.min(amount, 1);
  const ornamentWidth = Math.min(width, 42 + intensity * 57);
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top - 16, width, 16);
  ctx.clip();
  ctx.translate(left + width - ornamentWidth, top);
  if (season === 'winter') {
    drift(ctx, ornamentWidth, 4 + intensity * 11, dark);
    ctx.translate(-Math.max(0, width - ornamentWidth), 0);
    ctx.globalAlpha *= .75;
    drift(ctx, ornamentWidth * .43, 3 + intensity * 4, dark);
  } else if (season === 'spring') {
    const count = 2 + Math.floor(intensity * 4);
    for (let index = 0; index < count; index++) {
      flower(ctx, ornamentWidth * (index + 1) / (count + 1), 1, 6 + ((index * 5) % 6) + intensity * 3, index, dark);
    }
  } else if (season === 'summer') {
    summerTuft(ctx, ornamentWidth * .78, 1, 7 + intensity * 8, dark);
    drawParticle(ctx, 'spark', ornamentWidth * .5, -7, 1.55, 0, .75, dark);
  } else {
    leafPile(ctx, ornamentWidth, 4 + intensity * 6, dark);
  }
  ctx.restore();
}

export function drawHangingVine(ctx: SceneContext, left: number, top: number, width: number, dark: boolean) {
  if (width < 7) return;
  const spread = Math.min(15, width);
  const stemColor = dark ? '#91ad75' : '#51734f';
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top - 1, spread, 42);
  ctx.clip();
  ctx.translate(left, top);
  ctx.strokeStyle = stemColor;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(0, 1);
  ctx.bezierCurveTo(spread, 5, spread * .19, 17, spread * .61, 34);
  ctx.stroke();
  leaf(ctx, spread * .56, 12, 3.5, -.44, stemColor, dark ? '#c5cc97' : '#a6b574');
  leaf(ctx, spread * .30, 23, 3, 2.8, stemColor, dark ? '#c5cc97' : '#a6b574');
  flower(ctx, spread * .63, 38, 6, 2, dark);
  ctx.restore();
}

function pumpkin(ctx: SceneContext, x: number, y: number, size: number, dark: boolean, carved: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  stem(ctx, .02, -.73, .27, .39, dark ? '#ab9a63' : '#6d6843');
  const shadow = dark ? '#b45138' : '#ae452b';
  const rind = dark ? '#e78a43' : '#c96a33';
  oval(ctx, -.25, -.41, .39, .39, shadow);
  oval(ctx, .25, -.41, .39, .39, shadow);
  oval(ctx, -.13, -.43, .37, .42, rind);
  oval(ctx, .13, -.43, .37, .42, rind);
  oval(ctx, 0, -.43, .25, .43, dark ? '#ef9f52' : '#de813c');
  brush(ctx, -.3, -.79, .43, .13, 1.5, dark ? '#f5ba71' : '#ffc37b', .82);
  brush(ctx, .26, -.78, .56, .11, 1.67, shadow, .57);
  brush(ctx, -.19, -.05, .44, .1, -.16, shadow, .44);
  if (carved) {
    ctx.fillStyle = dark ? '#ffdc7c' : '#733922';
    ctx.beginPath();
    ctx.moveTo(-.32, -.42);
    ctx.lineTo(-.21, -.59);
    ctx.lineTo(-.12, -.43);
    ctx.closePath();
    ctx.moveTo(.12, -.43);
    ctx.lineTo(.21, -.59);
    ctx.lineTo(.32, -.42);
    ctx.closePath();
    ctx.moveTo(-.34, -.31);
    ctx.quadraticCurveTo(0, -.14, .34, -.31);
    ctx.quadraticCurveTo(.19, -.05, 0, -.12);
    ctx.quadraticCurveTo(-.19, -.05, -.34, -.31);
    ctx.fill();
  }
  ctx.restore();
}

function appleTree(ctx: SceneContext, x: number, y: number, height: number, dark: boolean) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(height, height);
  ctx.beginPath();
  ctx.moveTo(-.12, 0);
  ctx.quadraticCurveTo(.03, -.22, -.065, -.53);
  ctx.lineTo(.14, -.63);
  ctx.quadraticCurveTo(.02, -.29, .12, 0);
  ctx.closePath();
  ctx.fillStyle = dark ? '#b88a68' : '#885a42';
  ctx.fill();
  const canopy = dark ? ['#b88755', '#94584a', '#d6a459', '#b9764e'] : ['#ad784a', '#a45d3f', '#d59d4e', '#c97840'];
  brush(ctx, -.48, -.49, .81, .34, -.41, canopy[0], .85);
  brush(ctx, -.32, -.52, .83, .35, -.09, canopy[1], .81);
  brush(ctx, -.43, -.69, .82, .38, -.23, canopy[2], .9);
  brush(ctx, -.33, -.8, .69, .34, -.17, canopy[3], .77);
  for (let index = 0; index < 7; index++) {
    const x = -.29 + index * .098;
    const y = -.59 - Math.sin((index + 1) * .43) * .25;
    brush(ctx, x, y, .14, .103, index * .67, canopy[(index + 2) % 4], .77);
  }
  apple(ctx, -.23, -.66, .056, dark);
  apple(ctx, .13, -.82, .063, dark);
  apple(ctx, .27, -.57, .055, dark);
  ctx.restore();
}

export function drawGround(ctx: SceneContext, season: Season, left: number, top: number, width: number, height: number, amount: number, dark: boolean) {
  if (width <= 0 || height <= 0 || amount <= 0) return;
  const intensity = Math.min(amount, 1);
  const patchWidth = Math.min(width, 200);
  const size = Math.min(height, width * .36, 70);
  ctx.save();
  ctx.beginPath();
  ctx.rect(left, top, width, height);
  ctx.clip();
  ctx.translate(left, top + height);
  const [wash] = dark ? ink[season].slice(2) : ink[season];
  brush(ctx, patchWidth * .025, -size * .07, patchWidth * .94, size * .2, -.025, wash, .29);
  if (season === 'winter') {
    drift(ctx, width, size * (.28 + intensity * .5), dark);
    ctx.translate(width * .37, 0);
    drift(ctx, width * .63, size * (.16 + intensity * .24), dark);
  } else if (season === 'spring') {
    summerTuft(ctx, patchWidth * .19, 0, size * .43, dark);
    summerTuft(ctx, patchWidth * .59, 0, size * .26, dark);
    const count = 4 + Math.floor(intensity * 4);
    for (let index = 0; index < count; index++) {
      const position = ((index * 5) % 9 + 1) / 10;
      flower(ctx, patchWidth * position, 1, size * (.29 + ((index * 3) % 7) * .061), index, dark);
    }
  } else if (season === 'summer') {
    const count = 2 + Math.floor(intensity * 3);
    for (let index = 0; index < count; index++) {
      const position = (index + 1) / (count + 1);
      summerTuft(ctx, patchWidth * position, 0, size * (.37 + (index % 3) * .14), dark);
      drawParticle(ctx, 'spark', patchWidth * (position - .07), -size * (.49 + (index % 3) * .14), Math.max(1.3, size * .029), 0, .8, dark);
    }
  } else {
    appleTree(ctx, patchWidth * .73, 1, size, dark);
    ctx.save();
    ctx.translate(patchWidth * .06, 2);
    leafPile(ctx, patchWidth * .86, size * (.09 + intensity * .15), dark);
    ctx.restore();
    pumpkin(ctx, patchWidth * .29, 0, size * .48, dark, true);
    pumpkin(ctx, patchWidth * .42, 1, size * .31, dark, false);
  }
  ctx.restore();
}

export function drawSquirrel(ctx: SceneContext, x: number, y: number, size: number, facing: number, phase: number, dark: boolean) {
  if (size <= 0) return;
  const fur = dark ? '#d48d65' : '#a76446';
  const highlight = dark ? '#edb488' : '#d28d61';
  const belly = dark ? '#f2c7a2' : '#e9aa7d';
  const hop = Math.sin(phase) * .05;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing < 0 ? -size : size, size);
  ctx.translate(0, -Math.abs(hop));
  ctx.beginPath();
  ctx.moveTo(-.13, -.18);
  ctx.bezierCurveTo(-.69, -.08, -.9, -.46, -.71, -.8 + hop);
  ctx.bezierCurveTo(-.56, -1.09 + hop, -.17, -.93 + hop, -.37, -.68);
  ctx.bezierCurveTo(-.53, -.46, -.45, -.26, -.13, -.34);
  ctx.fillStyle = fur;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-.56, -.82 + hop);
  ctx.bezierCurveTo(-.77, -.62, -.59, -.29, -.33, -.27);
  ctx.strokeStyle = highlight;
  ctx.lineWidth = .043;
  ctx.lineCap = 'round';
  ctx.stroke();
  oval(ctx, -.03, -.27, .29, .22, fur);
  oval(ctx, .11, -.24, .16, .15, belly);
  oval(ctx, .21, -.46, .2, .17, fur);
  oval(ctx, .15, -.64, .065, .11, fur);
  oval(ctx, .15, -.66, .035, .06, highlight);
  oval(ctx, .31, -.41, .13, .075, belly);
  oval(ctx, .27, -.49, .035, .036, '#432921');
  oval(ctx, .28, -.5, .012, .012, '#fff4de');
  oval(ctx, .43, -.43, .025, .03, '#432921');
  oval(ctx, -.08 + hop * 2, -.06, .13, .045, fur);
  oval(ctx, .19 - hop * 2, -.07, .11, .04, fur);
  ctx.restore();
}
