import { useEffect, useRef, useState } from "react";
import styles from "./AnimatedNumber.module.css";

type Direction = "up" | "down";

interface AnimatedNumberProps {
  value: number;
  ariaLabel?: string;
}

export function AnimatedNumber({ value, ariaLabel }: AnimatedNumberProps) {
  const prev = useRef<number>(value);
  const [direction, setDirection] = useState<Direction>("up");

  useEffect(() => {
    if (value === prev.current) return;
    setDirection(value > prev.current ? "up" : "down");
    prev.current = value;
  }, [value]);

  return (
    <span className={styles.numeric} aria-label={ariaLabel} aria-live="polite" aria-atomic="true">
      <span
        key={value}
        className={direction === "up" ? styles.innerUp : styles.innerDown}
      >
        {value}
      </span>
    </span>
  );
}
