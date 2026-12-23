// Node 22.18+ поддерживает импорт TypeScript без дополнительных зависимостей.
import { writeFile } from 'node:fs/promises';
import { CHANGELOG } from '../../SVOD/src/shared/config/changelog.ts';

const updates = CHANGELOG.map(({ title, date, changes }) => ({ title, date, changes }));
const target = new URL('../src/data/updates.json', import.meta.url);
await writeFile(target, JSON.stringify(updates, null, 2) + '\n');
console.log('Обновлено записей:', updates.length);
