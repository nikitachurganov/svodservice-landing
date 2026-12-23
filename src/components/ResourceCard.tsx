import type { ReactNode } from 'react';
import { ArrowUpRight } from 'lucide-react';

type ResourceCardProps = {
  title: string;
  category: string;
  date?: ReactNode;
  children: ReactNode;
};

export function ResourceCard({ title, category, date, children }: ResourceCardProps) {
  return (
    <>
      <span className="resource-cover" aria-hidden="true">
        <span className="resource-image">{children}</span>
        <span className="resource-arrow"><ArrowUpRight size={16}/></span>
      </span>
      <span className="resource-meta">{category}{date}</span>
      <span className="resource-title">{title}</span>
    </>
  );
}
