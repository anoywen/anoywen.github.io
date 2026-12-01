import { Wrench } from 'lucide-react';
import { useState } from 'react';

interface PartImageProps {
  src?: string | null;
  alt: string;
  className?: string;
}

export function PartImage({ src, alt, className = '' }: PartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#14171D] text-zinc-500 border border-[#242934] ${className}`}
        role="img"
        aria-label={alt}
      >
        <Wrench className="w-8 h-8 mb-2 text-amber-500/60" aria-hidden="true" />
        <span className="text-xs px-3 text-center line-clamp-2 text-zinc-400">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
