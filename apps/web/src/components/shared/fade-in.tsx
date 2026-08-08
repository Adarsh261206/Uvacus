"use client";

import { useRef } from "react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type Direction = "up" | "down" | "left" | "right" | "none";

interface FadeInProps {
  children: ReactNode;
  className?: string;
  direction?: Direction;
  delay?: number;
  duration?: number;
  as?: "div" | "section" | "article" | "span";
  once?: boolean;
}

const directionClasses: Record<Direction, string> = {
  up: "translate-y-6",
  down: "-translate-y-6",
  left: "translate-x-6",
  right: "-translate-x-6",
  none: "",
};

function FadeIn({
  children,
  className,
  direction = "up",
  delay = 0,
  duration = 500,
  as: Tag = "div",
  once: _once = true,
}: FadeInProps) {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <Tag
      ref={ref}
      className={cn("animate-fade-in opacity-0", directionClasses[direction], className)}
      style={{
        animationDelay: `${delay}ms`,
        animationDuration: `${duration}ms`,
        animationFillMode: "forwards",
        animationTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {children}
    </Tag>
  );
}

interface FadeInStaggerProps {
  children: ReactNode[];
  className?: string;
  itemClassName?: string;
  direction?: Direction;
  staggerDelay?: number;
  duration?: number;
  as?: "div" | "section";
}

function FadeInStagger({
  children,
  className,
  itemClassName,
  direction = "up",
  staggerDelay = 100,
  duration = 500,
  as: Tag = "div",
}: FadeInStaggerProps) {
  return (
    <Tag className={className}>
      {children.map((child, i) => (
        <FadeIn
          key={`fade-${i}`} /* eslint-disable-line react/no-array-index-key */
          direction={direction}
          delay={i * staggerDelay}
          duration={duration}
          className={itemClassName}
        >
          {child}
        </FadeIn>
      ))}
    </Tag>
  );
}

export { FadeIn, FadeInStagger, type Direction, type FadeInProps, type FadeInStaggerProps };
