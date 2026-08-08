"use client";

import { animate, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";

const EASE = [0.83, 0, 0.17, 1] as const;

export function Preloader({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    const controls = animate(0, 100, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setCount(Math.round(v)),
      onComplete: () => {
        if (!doneRef.current) {
          doneRef.current = true;
          window.setTimeout(onDone, 750);
        }
      },
    });
    return () => controls.stop();
  }, [onDone]);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center overflow-hidden bg-bg-primary"
      exit={{ y: "-100%" }}
      transition={{ duration: 0.9, ease: EASE }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(255,90,31,0.07),transparent_55%)]" />

      <div className="flex items-center overflow-hidden">
        {"UVACAS".split("").map((ch, i) => (
          <motion.span
            key={`${ch}-${i}`} // eslint-disable-line react/no-array-index-key
            initial={{ y: "110%" }}
            animate={{ y: 0 }}
            transition={{ delay: 0.15 + i * 0.07, duration: 0.8, ease: EASE }}
            className="font-condensed text-4xl tracking-[0.18em] text-white sm:text-6xl"
          >
            {ch}
          </motion.span>
        ))}
      </div>

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5, duration: 0.6, ease: EASE }}
        className="mt-4 text-[10px] font-medium uppercase tracking-[0.42em] text-white/35"
      >
        Premium corporate gifting
      </motion.p>

      <div className="absolute bottom-12 left-1/2 w-64 -translate-x-1/2 sm:w-80">
        <div className="h-px w-full bg-white/10">
          <motion.div
            className="h-px bg-brand-500"
            style={{ width: `${count}%` }}
          />
        </div>
        <div className="mt-4 flex items-end justify-between">
          <span className="text-[10px] font-medium uppercase tracking-[0.3em] text-white/30">
            Loading experience
          </span>
          <span className="font-condensed text-3xl leading-none text-white">
            {count}
          </span>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="absolute bottom-0 left-0 right-0 h-[2px] origin-left bg-gradient-to-r from-brand-500 to-brand-400"
        style={{ scaleX: count / 100 }}
      />
    </motion.div>
  );
}
