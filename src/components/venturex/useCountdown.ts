import { useEffect, useState } from "react";

export function useCountdown(target: Date) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const d = Math.max(0, target.getTime() - now);
  return {
    days: Math.floor(d / 864e5),
    hours: Math.floor((d % 864e5) / 36e5),
    mins: Math.floor((d % 36e5) / 6e4),
    secs: Math.floor((d % 6e4) / 1e3),
    done: d === 0,
  };
}

export const pad = (n: number, l = 2) => String(n).padStart(l, "0");
