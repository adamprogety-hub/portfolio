'use client';

/**
 * EdgeGlassLens — Real 3D optical glass refraction borders + curved lens sheen
 * along viewport edges (inspired by Zenrixa liquid glass refraction).
 */
export default function EdgeGlassLens() {
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 8500,
      }}
    >
      {/* Real optical refraction displacement filter */}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <defs>
          <filter id="optical-edge-refract" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.008 0.04"
              numOctaves="2"
              seed="3"
              result="warp"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="warp"
              scale="10"
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      {/* Left 3D curved glass lens rim */}
      <div className="lens-edge lens-edge--left" style={{ filter: 'url(#optical-edge-refract)' }} />
      {/* Right 3D curved glass lens rim */}
      <div className="lens-edge lens-edge--right" style={{ filter: 'url(#optical-edge-refract)' }} />
      {/* Bottom curved liquid glass horizon refraction */}
      <div className="lens-edge lens-edge--bottom" style={{ filter: 'url(#optical-edge-refract)' }} />
    </div>
  );
}
