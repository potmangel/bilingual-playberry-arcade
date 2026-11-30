export function Mascot({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-hidden="true">
      <ellipse cx="100" cy="185" rx="55" ry="8" fill="var(--foreground)" opacity="0.08" />
      <path d="M100 40c-6-14-20-22-34-18 10 4 17 10 20 20-14-6-30-3-38 8 14-1 24 3 32 10" fill="var(--mint-deep)" />
      <path d="M100 40c6-14 20-22 34-18-10 4-17 10-20 20 14-6 30-3 38 8-14-1-24 3-32 10" fill="var(--mint)" />
      <path d="M100 52c40 0 66 28 66 64 0 36-30 60-66 60s-66-24-66-60c0-36 26-64 66-64z" fill="var(--peach)" />
      <path d="M60 80q10-14 26-16" stroke="var(--card)" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.7" />
      {[[70, 130], [130, 132], [100, 150], [82, 100], [124, 100]].map(([x, y]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="3" ry="4.5" fill="var(--butter)" />
      ))}
      <circle cx="80" cy="115" r="7" fill="var(--foreground)" />
      <circle cx="120" cy="115" r="7" fill="var(--foreground)" />
      <circle cx="82.5" cy="112" r="2.4" fill="var(--card)" />
      <circle cx="122.5" cy="112" r="2.4" fill="var(--card)" />
      <path d="M90 128q10 9 20 0" stroke="var(--foreground)" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <ellipse cx="66" cy="128" rx="9" ry="6" fill="var(--berry)" opacity="0.35" />
      <ellipse cx="134" cy="128" rx="9" ry="6" fill="var(--berry)" opacity="0.35" />
    </svg>
  );
}
