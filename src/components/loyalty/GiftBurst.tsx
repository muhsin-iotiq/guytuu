"use client";

import { motion } from "motion/react";
import { StarIcon } from "./icons";

const SPARKS = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2 + (i % 2 ? 0.2 : 0);
  const distance = i % 2 ? 78 : 104;
  return {
    x: Math.cos(angle) * distance,
    y: Math.sin(angle) * distance,
    size: i % 3 === 0 ? 9 : 6,
    delay: 0.32 + (i % 4) * 0.04,
  };
});

/** The reward star: rays turn behind it and sparks fly out as it lands. */
export function GiftBurst() {
  return (
    <div className="burst" aria-hidden>
      <motion.span
        className="burst__rays"
        initial={{ opacity: 0, scale: 0.4 }}
        animate={{ opacity: 1, scale: 1, rotate: 360 }}
        transition={{
          opacity: { duration: 0.5, delay: 0.2 },
          scale: { duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] },
          rotate: { duration: 24, repeat: Infinity, ease: "linear" },
        }}
      />
      <motion.span
        className="burst__glow"
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: [0, 1, 0.75], scale: [0.5, 1.15, 1] }}
        transition={{ duration: 1, delay: 0.25 }}
      />
      {SPARKS.map((spark, i) => (
        <motion.span
          key={i}
          className="burst__spark"
          style={{ width: spark.size, height: spark.size }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
          animate={{
            x: spark.x,
            y: spark.y,
            opacity: [0, 1, 0],
            scale: [0.4, 1, 0.6],
          }}
          transition={{ duration: 1.1, delay: spark.delay, ease: "easeOut" }}
        />
      ))}
      <motion.span
        className="burst__star"
        initial={{ scale: 0, rotate: -200 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 180, damping: 12, delay: 0.15 }}
      >
        <motion.span
          className="burst__star-inner"
          animate={{ scale: [1, 1.06, 1] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut", delay: 1.4 }}
        >
          <StarIcon size={84} />
        </motion.span>
      </motion.span>
    </div>
  );
}
