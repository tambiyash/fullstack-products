import { useEffect, useRef, useState } from "react";

type Direction = "up" | "down";

interface AnimatedNumberProps {
  value: number;
  className?: string;
  ariaLabel?: string;
}

export function AnimatedNumber({ value, className, ariaLabel }: AnimatedNumberProps) {
  const prev = useRef<number>(value);
  const [direction, setDirection] = useState<Direction>("up");

  useEffect(() => {
    if (value === prev.current) return;
    setDirection(value > prev.current ? "up" : "down");
    prev.current = value;
  }, [value]);

  return (
    <span
      className={className}
      aria-label={ariaLabel}
      aria-live="polite"
      aria-atomic="true"
    >
      <span
        key={value}
        className={direction === "up" ? "animate-count-up" : "animate-count-down"}
      >
        {value}
      </span>
    </span>
  );
}

