export function KolamCorner({ className = '' }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`pointer-events-none text-[#DFC07B] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      {/* Outer Kolam curve */}
      <path d="M4 36 C4 14, 14 4, 36 4" />
      <path d="M4 24 C10 18, 18 10, 24 4" strokeDasharray="2 2" />
      {/* Lotus Petal */}
      <path d="M12 12 C18 10, 22 14, 18 18 C14 22, 10 18, 12 12 Z" fill="currentColor" fillOpacity="0.22" />
      {/* Kolam Pulli (dots) */}
      <circle cx="8" cy="8" r="1.8" fill="currentColor" />
      <circle cx="20" cy="8" r="1.2" fill="currentColor" />
      <circle cx="8" cy="20" r="1.2" fill="currentColor" />
      <circle cx="28" cy="6" r="1" fill="currentColor" />
      <circle cx="6" cy="28" r="1" fill="currentColor" />
    </svg>
  );
}

export function KolamMandala({ className = '' }) {
  return (
    <svg
      viewBox="0 0 240 240"
      className={`pointer-events-none text-[#DFC07B] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
    >
      <circle cx="120" cy="120" r="108" strokeDasharray="5 5" />
      <circle cx="120" cy="120" r="88" />
      <circle cx="120" cy="120" r="64" strokeDasharray="3 4" />
      <circle cx="120" cy="120" r="22" />
      {/* 8-petal Kolam Lotus */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <g key={deg} transform={`rotate(${deg} 120 120)`}>
          <path d="M120 120 Q138 72 120 34 Q102 72 120 120" />
          <circle cx="120" cy="24" r="2.2" fill="currentColor" />
        </g>
      ))}
    </svg>
  );
}

export function FloralVineSide({ className = '' }) {
  return (
    <svg
      viewBox="0 0 120 260"
      className={`pointer-events-none text-[#DFC07B] ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.2"
    >
      <path d="M90 10 C55 55, 105 110, 60 160 C30 195, 85 225, 50 255" />
      <path d="M72 48 C50 42, 42 58, 60 66" fill="currentColor" fillOpacity="0.18" />
      <path d="M84 102 C106 94, 112 114, 92 120" fill="currentColor" fillOpacity="0.18" />
      <path d="M58 158 C36 150, 30 170, 48 176" fill="currentColor" fillOpacity="0.18" />
      <circle cx="66" cy="54" r="2" fill="currentColor" />
      <circle cx="88" cy="108" r="2" fill="currentColor" />
      <circle cx="52" cy="164" r="2" fill="currentColor" />
      <circle cx="54" cy="232" r="2" fill="currentColor" />
    </svg>
  );
}
