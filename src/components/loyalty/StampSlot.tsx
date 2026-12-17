"use client";

import { AnimatePresence, motion } from "motion/react";
import { useId } from "react";
import { DurumPaths, GiftIcon } from "./icons";

/** Hand-stamped look: every slot sits at its own slight angle. */
const ANGLES = [-11, 7, -4, 13, -8, 5];

type StampSlotProps = {
  index: number;
  filled: boolean;
  /** Play the press animation (only for the stamp just earned). */
  press: boolean;
  isGift: boolean;
};

export function StampSlot({ index, filled, press, isGift }: StampSlotProps) {
  return (
    <div className="slot" data-filled={filled ? "true" : "false"}>
      <span className="slot__empty" aria-hidden>
        {isGift ? <GiftIcon size={26} /> : <span>{index + 1}</span>}
      </span>
      <AnimatePresence>
        {filled ? <Stamp key="stamp" index={index} press={press} /> : null}
      </AnimatePresence>
    </div>
  );
}

function Stamp({ index, press }: { index: number; press: boolean }) {
  const id = useId().replace(/:/g, "");
  const angle = ANGLES[index % ANGLES.length];

  return (
    <>
      {press ? (
        <motion.span
          className="slot__splash"
          aria-hidden
          initial={{ scale: 0.4, opacity: 0 }}
          animate={{ scale: [0.4, 0.4, 1.9], opacity: [0, 0.75, 0] }}
          transition={{ duration: 0.95, times: [0, 0.4, 1], ease: "easeOut" }}
        />
      ) : null}
      <motion.div
        className="stamp"
        style={{ rotate: angle }}
        initial={press ? { scale: 2.6, opacity: 0, y: -36 } : false}
        animate={
          press
            ? { scale: [2.6, 0.84, 1.06, 1], opacity: [0, 1, 1, 1], y: [-36, 0, 0, 0] }
            : { scale: 1, opacity: 1, y: 0 }
        }
        transition={
          press
            ? { duration: 0.62, times: [0, 0.48, 0.74, 1], ease: "easeOut" }
            : { duration: 0 }
        }
        exit={{
          scale: 0.4,
          opacity: 0,
          rotate: angle - 40,
          transition: { duration: 0.4, delay: index * 0.07, ease: "backIn" },
        }}
      >
        <svg viewBox="0 0 100 100" className="stamp__svg" aria-hidden>
          <defs>
            <filter id={`ink-${id}`} x="-10%" y="-10%" width="120%" height="120%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.9"
                numOctaves="2"
                seed={index + 3}
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="1.8"
                xChannelSelector="R"
                yChannelSelector="G"
                result="rough"
              />
              <feColorMatrix
                in="noise"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.6 1.62"
                result="specks"
              />
              <feComposite in="rough" in2="specks" operator="in" />
            </filter>
            <path
              id={`arc-${id}`}
              d="M50 50m-33 0a33 33 0 1 1 66 0a33 33 0 1 1-66 0"
            />
          </defs>
          <g filter={`url(#ink-${id})`} className="stamp__ink">
            <circle cx="50" cy="50" r="45" fill="currentColor" opacity="0.14" />
            <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="3.2" />
            <circle cx="50" cy="50" r="27" fill="none" stroke="currentColor" strokeWidth="1.4" />
            <text className="stamp__text">
              <textPath href={`#arc-${id}`} startOffset="2%">
                GUYTU · DÖNER · GUYTU · DÖNER ·
              </textPath>
            </text>
            <DurumPaths transform="translate(25 25.5) scale(1.04)" />
          </g>
        </svg>
      </motion.div>
    </>
  );
}
