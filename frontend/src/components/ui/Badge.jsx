import { cn } from '../../utils/cn';

const tones = {
  terracotta: 'bg-[#F7E6DE] text-[#963E1F] border-[#EBCAB9]',
  forest: 'bg-[#E2ECE8] text-[#1F3B34] border-[#C5D8D0]',
  zari: 'bg-[#F4EBD9] text-[#7D5B26] border-[#E5D3B0]',
  neutral: 'bg-[#F2ECE1] text-[#52493F] border-[#E3D9C8]',
  dark: 'bg-[#FAF7F2]/12 text-[#FAF7F2] border-[#FAF7F2]/20',
};

export function Badge({ tone = 'neutral', icon: Icon, className, children }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-[0.02em]',
        tones[tone],
        className
      )}
    >
      {Icon && <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
      <span>{children}</span>
    </span>
  );
}
