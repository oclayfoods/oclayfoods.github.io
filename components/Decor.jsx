// Hand-drawn style spice illustrations used as floating decoration.
export function Chilli({ className = "", style }) {
  return (
    <svg viewBox="0 0 120 60" className={className} style={style} aria-hidden="true">
      <path d="M14 30c18-14 52-22 86-8 6 3 8 9 2 12-30 14-62 10-86 4-8-2-8-5-2-8Z" fill="#D92D20" />
      <path d="M22 30c22-8 48-12 74-4" stroke="#FF6B5E" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".7" />
      <path d="M102 22c6-2 10-8 9-14" stroke="#2E7D32" strokeWidth="5" strokeLinecap="round" fill="none" />
      <path d="M96 24c4-4 10-5 14-3" stroke="#2E7D32" strokeWidth="7" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function Leaf({ className = "", style, color = "#2F9E44" }) {
  return (
    <svg viewBox="0 0 80 80" className={className} style={style} aria-hidden="true">
      <path d="M10 70C10 34 32 10 72 8c-2 40-26 62-62 62Z" fill={color} />
      <path d="M12 68C30 50 44 36 64 16" stroke="#fff" strokeOpacity=".55" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function StarAnise({ className = "", style }) {
  const arms = Array.from({ length: 8 }, (_, i) => i * 45);
  return (
    <svg viewBox="0 0 80 80" className={className} style={style} aria-hidden="true">
      {arms.map((a) => (
        <g key={a} transform={`rotate(${a} 40 40)`}>
          <path d="M40 40c-5-8-5-22 0-32 5 10 5 24 0 32Z" fill="#7A3414" />
          <ellipse cx="40" cy="22" rx="2.6" ry="4" fill="#C98A4B" />
        </g>
      ))}
      <circle cx="40" cy="40" r="5" fill="#5A240C" />
    </svg>
  );
}

export function Seeds({ className = "", style, color = "#B5893F" }) {
  const dots = [[12, 14, 7], [34, 8, 6], [26, 30, 8], [50, 24, 6], [44, 44, 7], [16, 44, 5], [62, 40, 5]];
  return (
    <svg viewBox="0 0 72 56" className={className} style={style} aria-hidden="true">
      {dots.map(([x, y, r], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={r} fill={color} />
          <path d={`M${x - r * 0.5} ${y}h${r}`} stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
        </g>
      ))}
    </svg>
  );
}

export function Turmeric({ className = "", style }) {
  return (
    <svg viewBox="0 0 110 60" className={className} style={style} aria-hidden="true">
      <path d="M8 34c6-14 22-18 34-12 8-10 24-12 34-4 10-6 24-2 26 10 2 10-8 16-18 14-8 8-22 8-30 2-10 6-26 8-38 0-8-2-10-5-8-10Z" fill="#C8730A" />
      <path d="M20 32c14-4 30-2 44 2M60 28c10-2 20 0 30 4" stroke="#E9A23B" strokeWidth="3" strokeLinecap="round" fill="none" />
      <ellipse cx="78" cy="36" rx="9" ry="6" fill="#FFB703" />
    </svg>
  );
}

export function Squiggle({ className = "", color = "#FFB703" }) {
  return (
    <svg viewBox="0 0 220 18" className={className} aria-hidden="true" preserveAspectRatio="none">
      <path d="M2 12C30 2 50 16 80 8s52 6 80-2 46 6 58 2" stroke={color} strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  );
}
