import React, { useRef, useState } from "react";
import { motion } from "framer-motion";

export function TiltCard({ children, className = "", style = {}, onClick }) {
  const ref = useRef(null);
  const [transform, setTransform] = useState("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)");
  const [spot, setSpot] = useState({ x: 50, y: 50 });
  const [hovered, setHovered] = useState(false);

  const onMove = (e) => {
    if (!ref.current) return;
    const r = ref.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    const rx = ((y - r.height / 2) / (r.height / 2)) * -4.5;
    const ry = ((x - r.width / 2) / (r.width / 2)) * 4.5;
    setSpot({ x: (x / r.width) * 100, y: (y / r.height) * 100 });
    setTransform(`perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale3d(1.012,1.012,1.012)`);
  };

  const onLeave = () => {
    setHovered(false);
    setTransform("perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)");
  };

  return (
    <div
      ref={ref}
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className={`tilt-card ${className}`}
      style={{
        ...style,
        transform,
        transition: hovered ? "transform 0.1s ease-out, box-shadow 0.25s ease" : "transform 0.45s cubic-bezier(0.22,1,0.36,1), box-shadow 0.25s ease",
        position: "relative",
        overflow: "hidden"
      }}
    >
      <div
        style={{
          pointerEvents: "none",
          position: "absolute",
          inset: 0,
          opacity: hovered ? 1 : 0,
          transition: "opacity 0.3s ease",
          background: `radial-gradient(380px circle at ${spot.x}% ${spot.y}%, rgba(20,184,166,0.14), transparent 65%)`
        }}
      />
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}

export function AnimatedPage({ children, pageKey }) {
  return (
    <motion.div
      key={pageKey}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}
