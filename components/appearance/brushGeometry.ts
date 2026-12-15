type Corner = [number, number];
type Corners = [Corner, Corner, Corner, Corner];

export const temporaryPortal = '.MuiModal-root, .MuiPopover-root, [role="dialog"], [role="menu"]';

export function readBrushCorners(style: CSSStyleDeclaration, width: number, height: number): Corners {
  const pixels = (value: string, size: number) => (Number.parseFloat(value) || 0) * (value.endsWith('%') ? size / 100 : 1);
  const read = (value: string): Corner => {
    const [x, y = x] = value.trim().split(/\s+/);
    return [pixels(x, width), pixels(y, height)];
  };
  return [read(style.borderTopLeftRadius), read(style.borderTopRightRadius),
    read(style.borderBottomRightRadius), read(style.borderBottomLeftRadius)];
}

export function roundedBrushPath(bounds: DOMRect, corners: Corners, inset: number, reverse: boolean) {
  const { width, height } = bounds;
  if (Math.min(width, height) <= inset * 2) return '';
  const w = width - inset * 2;
  const h = height - inset * 2;
  const radii = corners.map(([x, y]) => [Math.max(0, x - inset), Math.max(0, y - inset)]);
  const [tl, tr, br, bl] = radii;
  const scale = Math.min(1, w / (tl[0] + tr[0]), w / (bl[0] + br[0]), h / (tl[1] + bl[1]), h / (tr[1] + br[1]));
  const [a, b, c, d] = radii.map(([x, y]) => [x * scale, y * scale]);
  const l = bounds.left + inset, t = bounds.top + inset;
  const r = l + w, bottom = t + h;
  const arc = ([x, y]: number[], sweep: number, endX: number, endY: number) => `A ${x} ${y} 0 0 ${sweep} ${endX} ${endY}`;
  if (reverse) {
    return `M ${r - b[0]} ${t} H ${l + a[0]} ${arc(a, 0, l, t + a[1])} V ${bottom - d[1]} ${arc(d, 0, l + d[0], bottom)} H ${r - c[0]} ${arc(c, 0, r, bottom - c[1])} V ${t + b[1]} ${arc(b, 0, r - b[0], t)} Z`;
  }
  return `M ${l + a[0]} ${t} H ${r - b[0]} ${arc(b, 1, r, t + b[1])} V ${bottom - c[1]} ${arc(c, 1, r - c[0], bottom)} H ${l + d[0]} ${arc(d, 1, l, bottom - d[1])} V ${t + a[1]} ${arc(a, 1, l + a[0], t)} Z`;
}
