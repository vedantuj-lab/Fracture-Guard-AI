import { ReactNode } from 'react';
import { Reveal } from './Reveal';

interface SectionHeaderProps {
  indexLabel?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  action?: ReactNode;
  badgeClass?: string;
  titleClass?: string;
  descClass?: string;
}

export function SectionHeader({
  indexLabel,
  title,
  description,
  align = 'left',
  action,
  badgeClass = 'text-[#00D5FF]',
  titleClass = 'text-[#F4F7FA]',
  descClass = 'text-[#9BAAB7]',
}: SectionHeaderProps) {
  const isCentered = align === 'center';

  return (
    <Reveal>
      <div
        className={`flex flex-col gap-4 ${
          isCentered
            ? 'items-center text-center max-w-3xl mx-auto'
            : 'md:flex-row md:items-end md:justify-between'
        }`}
      >
        <div className={isCentered ? 'space-y-3' : 'space-y-3 max-w-2xl'}>
          {indexLabel && (
            <p className={`text-xs font-mono tracking-wider uppercase font-bold ${badgeClass}`}>
              {indexLabel}
            </p>
          )}
          <h2 className={`text-2xl sm:text-3xl lg:text-4xl font-bold leading-tight text-balance ${titleClass}`}>
            {title}
          </h2>
          {description && (
            <p className={`text-base leading-relaxed ${descClass}`}>
              {description}
            </p>
          )}
        </div>
        {action && !isCentered && <div className="shrink-0">{action}</div>}
      </div>
    </Reveal>
  );
}
