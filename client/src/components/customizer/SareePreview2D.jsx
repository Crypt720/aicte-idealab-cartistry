import { useId } from 'react';

/**
 * Live Layered 2D Saree Visualizer
 * Renders fabric sheen, colourway, work motif, border weave, pallu drape, and blouse silhouette.
 */
export function SareePreview2D({ resolved, viewMode = 'drape' }) {
  const uid = useId().replace(/:/g, '');
  const { fabric, colour, border, work, pallu, blouse } = resolved;

  const blouseHex = blouse.hexOverride || colour.hex;
  const borderThickness =
    border.width === 'broad' ? 28 : border.width === 'medium' ? 18 : 9;
  const isZoom = viewMode === 'closeup';

  const isLightBody =
    colour.id === 'warm-ivory' || colour.id === 'warm-sand' || colour.id === 'antique-champagne';
  const motifColor = isLightBody ? '#8C6B3B' : border.hex;

  return (
    <div className="preview-2d-stage">
      <svg
        viewBox={isZoom ? '110 210 260 330' : '0 0 480 640'}
        className="preview-2d-svg"
        role="img"
        aria-label={`Live 2D preview of ${colour.name} ${fabric.name} saree with ${border.name}`}
      >
        <defs>
          {/* Architectural studio backdrop */}
          <linearGradient id={`studio-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8F5EF" />
            <stop offset="100%" stopColor="#E6DCCE" />
          </linearGradient>

          {/* Silk body gradient */}
          <linearGradient id={`silk-${uid}`} x1="0.1" y1="0" x2="0.9" y2="0.6">
            <stop offset="0%" stopColor={colour.hex} />
            <stop offset="52%" stopColor={colour.shade} />
            <stop offset="100%" stopColor={colour.hex} />
          </linearGradient>

          {/* Soft vertical pleat sheen */}
          <linearGradient id={`pleat-${uid}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(41,35,33,0.18)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.15)" />
            <stop offset="100%" stopColor="rgba(41,35,33,0.14)" />
          </linearGradient>

          {/* Fabric texture overlay */}
          <pattern id={`weave-${uid}`} width="8" height="8" patternUnits="userSpaceOnUse">
            {fabric.id === 'tussar-silk' ? (
              <>
                <line x1="0" y1="2" x2="8" y2="2" stroke="rgba(255,255,255,0.13)" strokeWidth="1" />
                <line x1="0" y1="6" x2="8" y2="6" stroke="rgba(41,35,33,0.08)" strokeWidth="0.9" />
              </>
            ) : (
              <path
                d="M0 4H8M4 0V8"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="0.6"
              />
            )}
          </pattern>

          {/* Body work pattern */}
          <pattern id={`work-${uid}`} width="36" height="36" patternUnits="userSpaceOnUse">
            {work.pattern === 'buti' && (
              <g fill={motifColor} opacity="0.72">
                <circle cx="18" cy="18" r="2.6" />
                <circle cx="18" cy="12" r="1.1" />
                <circle cx="24" cy="18" r="1.1" />
                <circle cx="18" cy="24" r="1.1" />
                <circle cx="12" cy="18" r="1.1" />
              </g>
            )}
            {work.pattern === 'diamond' && (
              <path
                d="M18 11 L24 18 L18 25 L12 18 Z"
                fill="none"
                stroke={motifColor}
                strokeWidth="1.2"
                opacity="0.7"
              />
            )}
            {work.pattern === 'jaal' && (
              <path
                d="M0 18 L18 0 L36 18 L18 36 Z"
                fill="none"
                stroke={motifColor}
                strokeWidth="0.85"
                opacity="0.45"
              />
            )}
          </pattern>

          {/* Zari border geometry */}
          <pattern id={`borderpat-${uid}`} width="24" height="24" patternUnits="userSpaceOnUse">
            {border.pattern === 'temple' && (
              <path
                d="M0 20 L6 8 L12 20 L18 8 L24 20"
                fill="none"
                stroke="rgba(248,245,239,0.58)"
                strokeWidth="1.4"
              />
            )}
            {border.pattern === 'korvai' && (
              <g stroke="rgba(248,245,239,0.52)" strokeWidth="1.2" fill="none">
                <rect x="3" y="4" width="18" height="16" />
                <circle cx="12" cy="12" r="3" />
              </g>
            )}
            {border.pattern === 'narali' && (
              <path
                d="M0 12 L12 2 L24 12 L12 22 Z"
                fill="none"
                stroke="rgba(248,245,239,0.55)"
                strokeWidth="1.2"
              />
            )}
            {border.pattern === 'selvedge' && (
              <line
                x1="0"
                y1="12"
                x2="24"
                y2="12"
                stroke="rgba(248,245,239,0.45)"
                strokeWidth="1"
              />
            )}
          </pattern>

          <clipPath id={`skirtclip-${uid}`}>
            <path d="M168 258 C215 248 275 248 312 260 L345 588 C275 606 200 606 136 586 Z" />
          </clipPath>
          <clipPath id={`palluclip-${uid}`}>
            <path d="M174 118 L248 118 L322 396 L282 438 L156 276 Z" />
          </clipPath>
        </defs>

        {/* Backdrop & subtle arch */}
        <rect width="480" height="640" fill={`url(#studio-${uid})`} />
        <path
          d="M90 640 V200 C90 105 158 56 240 56 C322 56 390 105 390 200 V640 Z"
          fill="rgba(41,35,33,0.038)"
        />

        {/* Minimal Atelier Silhouette */}
        <g fill="#D9C8B8" opacity="0.72">
          <ellipse cx="240" cy="76" rx="18" ry="23" />
          <rect x="231" y="96" width="18" height="22" rx="6" />
          {/* Waist midriff hint */}
          <path d="M188 225 L292 225 L302 262 L178 262 Z" fill="#D5C2B0" />
          {/* Subtle arms */}
          <path d="M174 122 C156 168 152 220 156 270 L170 270 C170 222 174 176 186 138 Z" />
          <path d="M306 122 C324 168 328 220 324 270 L310 270 C310 222 306 176 294 138 Z" />
        </g>

        {/* LAYER 1: Blouse Silhouette */}
        <g>
          <path
            d={
              blouse.neckline === 'collar'
                ? 'M222 106 L258 106 L264 118 L308 126 L296 226 L184 226 L172 126 L216 118 Z'
                : 'M212 114 L268 114 L308 126 L296 226 L184 226 L172 126 Z'
            }
            fill={blouseHex}
            style={{ transition: 'fill 320ms ease' }}
          />
          {/* Sleeves (hidden for sleeveless) */}
          {blouse.id !== 'sleeveless-sculpted' && (
            <g fill={blouseHex} style={{ transition: 'fill 320ms ease' }}>
              <path d="M175 125 L153 182 L176 190 L189 144 Z" />
              <path d="M305 125 L327 182 L304 190 L291 144 Z" />
              {/* Sleeve zari cuff */}
              <line x1="154" y1="180" x2="175" y2="188" stroke={border.hex} strokeWidth="3.5" />
              <line x1="326" y1="180" x2="305" y2="188" stroke={border.hex} strokeWidth="3.5" />
            </g>
          )}
          {/* Neckline cutout */}
          {blouse.neckline === 'square' && (
            <path d="M214 114 L266 114 L264 148 L216 148 Z" fill="#D9C8B8" opacity="0.85" />
          )}
          {blouse.neckline === 'scoop' && (
            <path d="M212 114 Q240 156 268 114 Z" fill="#D9C8B8" opacity="0.85" />
          )}
          {blouse.neckline === 'boat' && (
            <path d="M206 114 Q240 132 274 114 Z" fill="#D9C8B8" opacity="0.85" />
          )}
        </g>

        {/* LAYER 2: Pleated Saree Skirt Body */}
        <g clipPath={`url(#skirtclip-${uid})`} opacity={fabric.opacity}>
          <rect x="120" y="240" width="240" height="380" fill={`url(#silk-${uid})`} />
          <rect x="120" y="240" width="240" height="380" fill={`url(#weave-${uid})`} />
          {work.pattern !== 'none' && (
            <rect x="120" y="240" width="240" height="380" fill={`url(#work-${uid})`} />
          )}

          {/* Central pleats */}
          <path d="M206 254 L196 600" stroke={`url(#pleat-${uid})`} strokeWidth="18" />
          <path d="M236 252 L233 602" stroke={`url(#pleat-${uid})`} strokeWidth="16" />
          <path d="M266 254 L270 600" stroke={`url(#pleat-${uid})`} strokeWidth="16" />

          {/* Lower Border */}
          <rect
            x="120"
            y={594 - borderThickness}
            width="240"
            height={borderThickness + 12}
            fill={border.hex}
            opacity="0.94"
          />
          <rect
            x="120"
            y={594 - borderThickness}
            width="240"
            height={borderThickness + 12}
            fill={`url(#borderpat-${uid})`}
          />
          <line
            x1="120"
            y1={590 - borderThickness}
            x2="360"
            y2={590 - borderThickness}
            stroke={border.hex}
            strokeWidth="2"
          />
        </g>

        {/* LAYER 3: Diagonal Pallu Drape + Pallu Endpiece */}
        <g clipPath={`url(#palluclip-${uid})`} opacity={fabric.opacity}>
          <rect x="140" y="110" width="200" height="340" fill={`url(#silk-${uid})`} />
          <rect x="140" y="110" width="200" height="340" fill={`url(#weave-${uid})`} />
          {work.pattern !== 'none' && (
            <rect x="140" y="110" width="200" height="340" fill={`url(#work-${uid})`} />
          )}

          {/* Pallu fold shadow */}
          <path
            d="M196 122 L292 415"
            stroke="rgba(41,35,33,0.16)"
            strokeWidth="16"
            fill="none"
          />

          {/* Pallu Style Treatment */}
          {pallu.style === 'bands' && (
            <g stroke={border.hex} strokeWidth="4" opacity="0.88">
              <line x1="230" y1="330" x2="320" y2="275" />
              <line x1="242" y1="355" x2="332" y2="300" />
              <line x1="254" y1="380" x2="344" y2="325" />
            </g>
          )}
          {pallu.style === 'grand' && (
            <g>
              <path d="M235 320 L330 260 L345 435 L265 445 Z" fill={border.hex} opacity="0.85" />
              <path d="M235 320 L330 260 L345 435 L265 445 Z" fill={`url(#borderpat-${uid})`} />
            </g>
          )}
          {pallu.style === 'tapestry' && (
            <g>
              <path d="M238 332 L332 274 L345 435 L268 445 Z" fill={border.hex} opacity="0.72" />
              <g fill="rgba(248,245,239,0.72)">
                <polygon points="282,340 296,356 282,372 268,356" />
                <polygon points="306,368 320,384 306,400 292,384" />
              </g>
            </g>
          )}
          {pallu.style === 'minimal' && (
            <g stroke={border.hex} strokeWidth="2.5" opacity="0.9">
              <line x1="255" y1="378" x2="336" y2="328" />
              <line x1="262" y1="390" x2="342" y2="340" />
            </g>
          )}

          {/* Pallu Outer Zari Border */}
          <path
            d="M174 118 L322 396"
            stroke={border.hex}
            strokeWidth={borderThickness * 0.72}
            fill="none"
            opacity="0.95"
          />
          <path
            d="M168 124 L316 402"
            stroke="rgba(248,245,239,0.42)"
            strokeWidth="1.2"
            strokeDasharray="4 4"
            fill="none"
          />
        </g>

        {/* Hand-knotted Pallu Tassels */}
        <g stroke={border.hex} strokeWidth="1.6" opacity="0.88">
          <line x1="285" y1="436" x2="290" y2="452" />
          <line x1="294" y1="427" x2="300" y2="443" />
          <line x1="303" y1="418" x2="309" y2="434" />
          <line x1="312" y1="409" x2="318" y2="425" />
        </g>
      </svg>
    </div>
  );
}
