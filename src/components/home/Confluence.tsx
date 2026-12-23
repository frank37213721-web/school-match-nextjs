/** 首頁圖形：兩邊的河流匯在一起。 */
export function Confluence({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 560 400" fill="none" strokeLinecap="round" strokeWidth={8} aria-hidden className={className}>
      {[30, 80, 130, 270, 320, 370].map((y, i) => (
        <path
          key={y}
          d={`M14 ${y}C230 ${y} 250 ${188 + i * 5} 550 ${188 + i * 5}`}
          stroke={i < 3 ? "var(--primary)" : "#e8a23a"}
          opacity={[0.35, 0.65, 1, 1, 0.65, 0.35][i]}
        />
      ))}
    </svg>
  );
}
