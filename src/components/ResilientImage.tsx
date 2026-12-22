import { useState } from 'react';
import { Building2 } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackGradient?: string;
  fallbackLabel?: string;
  loading?: 'eager' | 'lazy';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackGradient = 'from-[#201F1F] to-[#0aa3a9]',
  fallbackLabel,
  loading = 'lazy',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br ${fallbackGradient} text-white select-none overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_30%_20%,#B7FFBF,transparent_55%)]" />
        <Building2 className="w-8 h-8 opacity-80 mb-2 relative z-10" />
        {fallbackLabel && (
          <span className="font-display text-xs uppercase tracking-[0.18em] opacity-90 px-4 text-center relative z-10">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
