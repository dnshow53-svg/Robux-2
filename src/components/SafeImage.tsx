import { useState } from 'react';
import { Gem } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-indigo-950/80 via-zinc-900 to-violet-950/70 text-zinc-300 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Gem className="w-8 h-8 text-indigo-400 mb-2" />
        <span className="text-xs font-medium text-zinc-400 px-3 text-center">
          {fallbackLabel || alt}
        </span>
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
