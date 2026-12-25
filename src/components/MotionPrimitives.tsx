import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';

export const EASE_CORPORATE = [0.22, 1, 0.36, 1] as const;

/**
 * Scroll-triggered fade-and-rise reveal used sparingly for section cadence.
 */
export const FadeInSection: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
}> = ({ children, className = '', delay = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={{ duration: 0.55, delay, ease: EASE_CORPORATE }}
    className={className}
  >
    {children}
  </motion.div>
);

/**
 * Lightweight hardware-accelerated 3D tilt card for featured destination cards.
 * Uses pure CSS transform (no WebGL overhead), smooth on ordinary laptops and phones.
 */
export const Tilt3DCard: React.FC<{
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}> = ({ children, className = '', onClick }) => {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState(
    'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)'
  );

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotY = (x - 0.5) * 7; // subtle max ±3.5deg
    const rotX = (0.5 - y) * 6;
    setTransform(
      `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(
        2
      )}deg) translateZ(6px)`
    );
  };

  const handleLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0)');
  };

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transform,
        transition: 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)',
        willChange: 'transform',
      }}
      className={className}
    >
      {children}
    </div>
  );
};

/**
 * Subtle animated Ethiopian intercity route arc overlay rendered in crisp SVG.
 * Represents Addis Ababa hub radiating to Bahir Dar, Gondar, Mekelle, Dire Dawa, Hawassa, and Jimma.
 */
export const AnimatedRouteNetwork: React.FC<{ className?: string }> = ({
  className = '',
}) => (
  <svg
    viewBox="0 0 640 360"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    {/* Subtle concentric radar rings around Addis Ababa hub */}
    <circle
      cx="300"
      cy="195"
      r="64"
      stroke="#F5C242"
      strokeOpacity="0.14"
      strokeDasharray="4 6"
    />
    <circle
      cx="300"
      cy="195"
      r="128"
      stroke="#FFFFFF"
      strokeOpacity="0.09"
      strokeDasharray="3 8"
    />

    {/* Radiating intercity corridor arcs */}
    {[
      'M300 195 Q 250 115 210 92', // Bahir Dar
      'M300 195 Q 260 95 245 48', // Gondar
      'M300 195 Q 345 100 385 52', // Mekelle
      'M300 195 Q 405 160 478 168', // Dire Dawa
      'M300 195 Q 290 250 282 292', // Hawassa
      'M300 195 Q 225 235 168 258', // Jimma
    ].map((d, i) => (
      <path
        key={i}
        d={d}
        stroke="#F5C242"
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeDasharray="6 6"
        className="animate-route-dash"
      />
    ))}

    {/* City Nodes */}
    {[
      { cx: 210, cy: 92, label: 'Bahir Dar' },
      { cx: 245, cy: 48, label: 'Gondar' },
      { cx: 385, cy: 52, label: 'Mekelle' },
      { cx: 478, cy: 168, label: 'Dire Dawa' },
      { cx: 282, cy: 292, label: 'Hawassa' },
      { cx: 168, cy: 258, label: 'Jimma' },
    ].map((node) => (
      <g key={node.label}>
        <circle cx={node.cx} cy={node.cy} r="4.5" fill="#F5C242" />
        <circle
          cx={node.cx}
          cy={node.cy}
          r="9"
          stroke="#F5C242"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        <text
          x={node.cx + 11}
          y={node.cy + 4}
          fill="#FFFFFF"
          fillOpacity="0.88"
          fontSize="11"
          fontWeight="600"
        >
          {node.label}
        </text>
      </g>
    ))}

    {/* Central Hub: Addis Ababa */}
    <g>
      <circle cx="300" cy="195" r="7" fill="#F5C242" />
      <circle
        cx="300"
        cy="195"
        r="14"
        stroke="#F5C242"
        strokeOpacity="0.6"
        strokeWidth="1.5"
      />
      <text
        x="318"
        y="200"
        fill="#F5C242"
        fontSize="12"
        fontWeight="800"
        letterSpacing="0.5"
      >
        ADDIS ABABA
      </text>
    </g>
  </svg>
);
