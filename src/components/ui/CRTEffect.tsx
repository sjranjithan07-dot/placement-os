import React from 'react';
import './CRTEffect.css';

/**
 * CRTEffect — full-screen fixed overlay that gives a retro CRT monitor vibe:
 *  • horizontal scanlines
 *  • phosphor flicker
 *  • subtle RGB chromatic fringe
 *  • curved vignette edges
 *  • animated noise static
 */
export const CRTEffect: React.FC = () => {
  return (
    <div className="crt-root" aria-hidden="true">
      {/* Scanline layer */}
      <div className="crt-scanlines" />

      {/* Phosphor flicker */}
      <div className="crt-flicker" />

      {/* Curved edge vignette */}
      <div className="crt-vignette" />

      {/* RGB chromatic fringe on edges */}
      <div className="crt-rgb-fringe" />

      {/* Noise static */}
      <div className="crt-noise" />
    </div>
  );
};

export default CRTEffect;
