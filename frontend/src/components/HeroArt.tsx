/** Minh hoạ tự vẽ: đường tròn lượng giác + đồ thị sin, tông tím phát sáng. */
export function HeroArt() {
  return (
    <svg className="hero-art" viewBox="0 0 420 360" role="img" aria-label="Minh hoạ đường tròn lượng giác và đồ thị hàm sin">
      <defs>
        <linearGradient id="ha-stroke" x1="0" x2="1">
          <stop offset="0" stopColor="#c770f0" />
          <stop offset="1" stopColor="#7c5cff" />
        </linearGradient>
        <radialGradient id="ha-glow">
          <stop offset="0" stopColor="#c770f0" stopOpacity=".35" />
          <stop offset="1" stopColor="#c770f0" stopOpacity="0" />
        </radialGradient>
        <filter id="ha-blur">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      <circle cx="120" cy="170" r="130" fill="url(#ha-glow)" />
      {/* trục */}
      <g stroke="#8a7aa8" strokeOpacity=".45" strokeWidth="1">
        <line x1="10" y1="170" x2="410" y2="170" />
        <line x1="120" y1="40" x2="120" y2="300" />
      </g>
      {/* đường tròn đơn vị */}
      <circle cx="120" cy="170" r="90" fill="none" stroke="url(#ha-stroke)" strokeWidth="2.5" />
      {/* góc α */}
      <line x1="120" y1="170" x2="183.6" y2="106.4" stroke="#e7c6ff" strokeWidth="2" />
      <line x1="183.6" y1="106.4" x2="183.6" y2="170" stroke="#c770f0" strokeDasharray="4 4" />
      <line x1="183.6" y1="106.4" x2="120" y2="106.4" stroke="#c770f0" strokeDasharray="4 4" strokeOpacity=".7" />
      <path d="M150 170 A30 30 0 0 0 141.2 148.8" fill="none" stroke="#ffd166" strokeWidth="2" />
      <circle cx="183.6" cy="106.4" r="5" fill="#ffd166" />
      <circle cx="183.6" cy="106.4" r="10" fill="#ffd166" opacity=".35" filter="url(#ha-blur)" />
      <text x="152" y="160" className="ha-label" fill="#ffd166">α</text>
      <text x="188" y="98" className="ha-label">M</text>

      {/* đồ thị sin */}
      <path
        className="ha-wave"
        d="M210 170 C 225 125, 240 80, 255 80 S 285 125, 300 170 S 330 260, 345 260 S 375 215, 390 170"
        fill="none"
        stroke="url(#ha-stroke)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <text x="330" y="70" className="ha-formula">y = sin x</text>

      {/* chip công thức */}
      <g className="ha-chip ha-chip-1">
        <rect x="226" y="286" width="184" height="40" rx="20" />
        <text x="318" y="311" textAnchor="middle">uₙ = u₁ + (n − 1)d</text>
      </g>
      <g className="ha-chip ha-chip-2">
        <rect x="6" y="16" width="176" height="40" rx="20" />
        <text x="94" y="41" textAnchor="middle">sin²α + cos²α = 1</text>
      </g>
    </svg>
  );
}
