"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { format } from "date-fns";

function getGreetingByHour(hour) {
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

export function LiveClock({ schoolName, courseName }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const greeting = useMemo(() => getGreetingByHour(now.getHours()), [now]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="rounded-[var(--radius-lg)] border border-border bg-card p-4 shadow-sm"
    >
      <p className="text-sm font-medium text-muted-foreground" suppressHydrationWarning>
        {greeting}
      </p>
      <h2 className="mt-1 text-2xl font-semibold text-heading">{schoolName}</h2>
      <p className="text-sm text-muted-foreground">{courseName}</p>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
        <p
          className="text-3xl font-semibold tracking-tight text-heading"
          suppressHydrationWarning
        >
          {format(now, "hh:mm:ss a")}
        </p>
        <p className="text-sm text-muted-foreground" suppressHydrationWarning>
          {format(now, "EEEE, MMM d, yyyy")}
        </p>
      </div>
    </motion.div>
  );
}
