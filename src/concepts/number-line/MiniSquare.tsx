/** A little hundred square, for the dock and the Concepts page. */
export default function MiniSquare({ size = 46 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      {Array.from({ length: 100 }, (_, k) => (
        <rect key={k} x={(k % 10) * 10 + 0.8} y={Math.floor(k / 10) * 10 + 0.8} width="8.4" height="8.4" rx="1.6"
          fill={(k + 1) % 10 === 4 ? '#FFD9B5' : k + 1 === 34 ? '#FFC531' : '#fff'} stroke="#C9C5DD" strokeWidth="1" />
      ))}
    </svg>
  );
}

