import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [directory, receipt] = process.argv.slice(2);
const css = readdirSync(directory, { recursive: true }).filter((path) => path.endsWith('.css'));
const rule = /animation\s*:\s*brush-lettering\s+(?:710ms|0?\.71s)[^;}]*(?=[;}])/g;
const found = css.flatMap((file) => {
  const path = join(directory, file);
  const source = readFileSync(path, 'utf8');
  return [...source.matchAll(rule)].map(() => ({ file, path, source }));
});
if (found.length !== 1) throw Error(`Expected one compiled glyph animation, got ${found.length}`);
const [{ file, path, source }] = found;
const mutated = source.replace(rule, 'animation:none;clip-path:inset(0) fill-box;opacity:.74');
const sha = (data) => createHash('sha256').update(data).digest('hex');
writeFileSync(path, mutated);
writeFileSync(receipt, JSON.stringify({ file, original: sha(source), mutated: sha(mutated) }) + '\n');
