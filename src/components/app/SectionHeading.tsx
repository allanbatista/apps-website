import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionHeadingProps {
  children: ReactNode;
  id?: string;
  className?: string;
}

export function SectionHeading({ children, id, className }: SectionHeadingProps) {
  return (
    <h2
      id={id}
      className={cn(
        'font-display text-2xl leading-[1.2] font-bold tracking-[-0.01em] text-text-hi lg:text-[32px]',
        className,
      )}
    >
      {children}
    </h2>
  );
}
