
import { useEffect, useState } from "react";

const AnimatedNumber = ({
  value,
  duration = 900,
  prefix = "",
  suffix = "",
  decimals,
  formatter,
}) => {
  const target = Number(value);

  const isValid =
    value !== null &&
    value !== undefined &&
    value !== "" &&
    Number.isFinite(target);

  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    if (!isValid) {
      setDisplayValue(0);
      return;
    }

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const animationDuration = Number(duration);

    if (
      reducedMotion ||
      !Number.isFinite(animationDuration) ||
      animationDuration <= 0 ||
      target === 0
    ) {
      setDisplayValue(target);
      return;
    }

    let frameId;
    const startTime = performance.now();

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;

      const progress = Math.min(
        elapsed / animationDuration,
        1
      );

      const easedProgress =
        1 - Math.pow(1 - progress, 3);

      setDisplayValue(target * easedProgress);

      if (progress < 1) {
        frameId = requestAnimationFrame(animate);
      }
    };

    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [target, duration, isValid]);

  if (!isValid) {
    return <span>—</span>;
  }

  const fractionDigits =
    Number.isInteger(decimals) &&
    decimals >= 0 &&
    decimals <= 20
      ? decimals
      : Number.isInteger(target)
      ? 0
      : 1;

  return (
    <span className="tabular-nums">
      {typeof formatter === "function" ? formatter(displayValue) : <> {prefix}

      {displayValue.toLocaleString(undefined, {
        minimumFractionDigits: fractionDigits,
        maximumFractionDigits: fractionDigits,
      })}

      {suffix}</>}
    </span>
  );
};

export default AnimatedNumber;
