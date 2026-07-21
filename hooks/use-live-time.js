"use client";

import { useEffect, useState } from "react";
import { formatTime } from "@/lib/dates/formatters";

export function useLiveTime() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000 * 30);

    return () => clearInterval(timer);
  }, []);

  return formatTime(now, "hh:mm a");
}
