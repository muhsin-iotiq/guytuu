"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";

type ModalProps = {
  /** Changing the key swaps the panel with an animation. */
  panelKey: string | null;
  labelledBy: string;
  children: ReactNode;
};

export function Modal({ panelKey, labelledBy, children }: ModalProps) {
  return (
    <AnimatePresence>
      {panelKey ? (
        <motion.div
          key="backdrop"
          className="lmodal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.22 } }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={panelKey}
              className="lmodal__panel"
              role="dialog"
              aria-modal="true"
              aria-labelledby={labelledBy}
              initial={{ opacity: 0, y: 36, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 32 }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
