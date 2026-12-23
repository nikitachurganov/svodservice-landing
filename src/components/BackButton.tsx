import type { MouseEvent } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from '../ds';

function returnToPreviousPage(event: MouseEvent) {
  if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  if (!document.referrer || window.history.length < 2) return;
  const previous = new URL(document.referrer);
  if (previous.origin !== location.origin || previous.pathname === location.pathname) return;
  event.preventDefault();
  // После перехода к #questions предыдущей записью может быть эта же страница.
  if (location.hash) window.location.replace(previous.href);
  else window.history.back();
}

export function BackButton({ fallback, showIcon = true }: { fallback: string; showIcon?: boolean }) {
  return <Button type="outline" href={fallback} icon={showIcon ? <ArrowLeft/> : undefined} onClick={returnToPreviousPage}>Вернуться назад</Button>;
}
