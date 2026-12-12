/**
 * Ambrea logo components.
 * Destination in the repo: src/ui/brand/Logo.tsx
 *   - AmbreaSymbol  (A): amber drop with a parent-and-child silhouette. Welcome, empty states, album covers.
 *   - AmbreaMonogram (B): lowercase "a" in the drop on a tile. App icon, favicon (see public/favicon.svg).
 *   - AmbreaWordmark (C): "ambrea" in Fraunces, closed by a small amber drop. App bar.
 * Decorative by default (aria-hidden); pass `title` to expose it to screen readers.
 */
import { useId } from 'react';

type LogoProps = { size?: number; title?: string; className?: string };

const DROP = 'M100 10 C100 10 36 90 36 132 A64 64 0 0 0 164 132 C164 90 100 10 100 10 Z';

function a11y(title?: string) {
  return title ? { role: 'img' as const, 'aria-label': title } : { 'aria-hidden': true as const };
}

export function AmbreaSymbol({ size = 96, title, className }: LogoProps) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" className={className} {...a11y(title)}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="var(--amb-amber-light)" />
          <stop offset="0.55" stopColor="var(--amb-amber)" />
          <stop offset="1" stopColor="var(--amb-amber-deep)" />
        </linearGradient>
      </defs>
      <path d={DROP} fill={`url(#${id})`} />
      <g fill="var(--amb-resin)" opacity="0.82">
        <circle cx="86" cy="112" r="10" />
        <path d="M70 168 C70 138 76 126 86 126 C96 126 102 138 102 168 Z" />
        <circle cx="118" cy="132" r="7" />
        <path d="M106 170 C106 152 110 143 118 143 C126 143 130 152 130 170 Z" />
      </g>
      <ellipse
        cx="72"
        cy="96"
        rx="8"
        ry="16"
        fill="var(--amb-white)"
        opacity="0.45"
        transform="rotate(28 72 96)"
      />
    </svg>
  );
}

export function AmbreaMonogram({ size = 40, title, className }: LogoProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" className={className} {...a11y(title)}>
      <rect width="200" height="200" rx="44" fill="var(--amb-amber)" />
      <text
        x="100"
        y="140"
        textAnchor="middle"
        fontFamily="var(--amb-font-display)"
        fontWeight="600"
        fontSize="120"
        fill="var(--amb-ink)"
      >
        a
      </text>
    </svg>
  );
}

export function AmbreaWordmark({ size = 24, title = 'Ambrea', className }: LogoProps) {
  return (
    <span
      className={className}
      role="img"
      aria-label={title}
      style={{
        display: 'inline-flex',
        alignItems: 'flex-end',
        gap: size * 0.08,
        fontFamily: 'var(--amb-font-display)',
        fontSize: size,
        lineHeight: 1,
        letterSpacing: '-0.02em',
        color: 'var(--amb-ink)',
      }}
    >
      <span aria-hidden="true">ambrea</span>
      <svg
        aria-hidden="true"
        width={size * 0.26}
        height={size * 0.33}
        viewBox="0 0 200 260"
        style={{ marginBottom: size * 0.12 }}
      >
        <path
          d="M100 0 C100 0 10 110 10 170 A90 90 0 0 0 190 170 C190 110 100 0 100 0 Z"
          fill="var(--amb-amber)"
        />
      </svg>
    </span>
  );
}
