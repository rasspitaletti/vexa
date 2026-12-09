/** QR ilustrativo e determinístico — não é um QR Code Pix válido. */
export function FakeQr({ seed, className }: { seed: string; className?: string }) {
  const N = 25;
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const rand = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return (h >>> 0) / 4294967296;
  };
  const finder = (x: number, y: number) =>
    [[0, 0], [N - 7, 0], [0, N - 7]].some(([fx, fy]) => x >= fx && x < fx + 7 && y >= fy && y < fy + 7);
  const cells: string[] = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!finder(x, y) && rand() > 0.52) cells.push(`M${x} ${y}h1v1h-1z`);

  return (
    <svg viewBox={`-2 -2 ${N + 4} ${N + 4}`} className={className} role="img" aria-label="QR Code ilustrativo da demonstração">
      <rect x="-2" y="-2" width={N + 4} height={N + 4} rx="2" fill="#fff" />
      <path d={cells.join("")} fill="#14111c" />
      {[[0, 0], [N - 7, 0], [0, N - 7]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x + 0.5} y={y + 0.5} width="6" height="6" rx="1.6" fill="none" stroke="#14111c" strokeWidth="1" />
          <rect x={x + 2} y={y + 2} width="3" height="3" rx="0.8" fill="#5634f2" />
        </g>
      ))}
    </svg>
  );
}
