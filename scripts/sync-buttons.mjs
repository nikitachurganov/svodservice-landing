// Snapshot the actual SVOD components so deploying Landing does not require the app checkout.
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const source = new URL('../../SVOD/src/', import.meta.url);
const target = new URL('../src/ds/svod/', import.meta.url);
const read = path => readFile(new URL(path, source), 'utf8').then(text => text.replaceAll('\r\n', '\n'));
const write = (name, text) => writeFile(new URL(name, target), text);
await mkdir(target, { recursive: true });

for (const path of [
  'shared/ui/AppButton.tsx', 'components/ui/button.tsx', 'components/ui/icon-button.tsx', 'components/ui/tabs.tsx',
  'components/ui/tag.tsx', 'components/billing/team-plan-cards.css',
  'shared/ui/AiButton.tsx', 'shared/ui/AiGlow.tsx', 'shared/ui/AiGlow.css',
  'components/ui/input.tsx', 'shared/ui/form-builder/AutoGrowInput.tsx', 'shared/hooks/useElementWidth.ts',
  'shared/ui/fieldBackground.ts', 'checkbox-check.svg',
  'shared/ui/fieldSize.ts', 'lib/utils.ts', 'figma-color-tokens.css', 'brand-tokens.css',
]) {
  const text = await read(path);
  await write(path.split('/').pop(), text
    .replaceAll('@/shared/config/design', '../design')
    .replaceAll('../config/design', '../design')
    .replaceAll('@/components/ui/button', './button')
    .replaceAll('@/shared/ui/fieldSize', './fieldSize')
    .replaceAll('@/shared/ui/fieldBackground', './fieldBackground')
    .replaceAll("'../fieldBackground'", "'./fieldBackground'")
    .replaceAll("'../fieldSize'", "'./fieldSize'")
    .replaceAll('../../hooks/useElementWidth', './useElementWidth')
    .replaceAll('@/lib/utils', './utils')
    .replace('import { Tabs as TabsPrimitive } from "radix-ui"', 'import * as TabsPrimitive from "@radix-ui/react-tabs"')
    .replace('import { Slot } from "radix-ui"', 'import * as Slot from "@radix-ui/react-slot"'));
}

const styles = await read('shadcn.css');
if (!styles.includes('.sv-control-lg,') || !styles.includes('.sv-field') || !styles.includes('.ant-checkbox-wrapper')) {
  throw new Error('Проверьте стили элементов управления в src/shadcn.css СВОДа');
}
await write('buttons.css', styles.trimEnd()
  .replace('layer(utilities) important;', 'layer(utilities) important source(none);')
  .replace('@import "tw-animate-css";', '@source "./";\n@source "../TileButton.tsx";') + '\n');
