/**
 * Обновляет снимок прайса src/data/plans.json из сервиса. Цены и состав тарифов живут только
 * в каталоге сервиса (backend/app/constants/billing_plans.py в репозитории SVOD); снимок нужен
 * пререндеру, в браузере лендинг всё равно перезапрашивает /api/billing/plans.
 *
 *   npm run sync-plans                                  # с боя
 *   PLANS_URL=http://localhost:8000/billing/plans npm run sync-plans
 *
 * Без сети снимок можно получить из кода: python backend/scripts/export_plans.py в репозитории SVOD.
 */
import { writeFile } from 'node:fs/promises';
import path from 'node:path';

const url = process.env.PLANS_URL || 'https://surveys.svodservice.ru/api/billing/plans';
const target = path.resolve(import.meta.dirname, '..', 'src', 'data', 'plans.json');

const response = await fetch(url);
if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
const data = await response.json();
if (!Array.isArray(data.plans) || !data.pack) throw new Error(`${url}: это не ответ /billing/plans`);

await writeFile(target, `${JSON.stringify(data, null, 2)}\n`);
console.log(`sync-plans: ${path.relative(process.cwd(), target)} обновлён из ${url}`);
