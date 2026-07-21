"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { format, formatDistanceStrict } from "date-fns";
import { Badge, Card, CardContent, CardHeader, EmptyState } from "@/components/ui";

const typeIconMap = {
  Session: "▶",
  Break: "☕",
  Lunch: "🍽",
  Prayer: "🕌",
  "Custom Event": "✨",
  End: "🏁",
};

const statusLabelMap = {
  completed: "Completed",
  current: "In Progress",
  upcoming: "Upcoming",
};

function computeStatus(now, item) {
  const start = new Date(item.startTime);
  const end = new Date(item.endTime);

  if (now > end) return "completed";
  if (now >= start && now <= end) return "current";
  return "upcoming";
}

export function LiveTimelineEngine({ items = [] }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const timeline = useMemo(() => {
    return items.map((item) => {
      const start = new Date(item.startTime);
      const end = new Date(item.endTime);
      const status = computeStatus(now, item);
      const timeToStart = now < start ? formatDistanceStrict(start, now) : null;

      return {
        ...item,
        status,
        startLabel: format(start, "hh:mm a"),
        endLabel: format(end, "hh:mm a"),
        timeToStart,
      };
    });
  }, [items, now]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold text-heading">Live Timeline Engine</h3>
          <Badge variant="primary">Auto Updating</Badge>
        </div>
      </CardHeader>
      <CardContent>
        {timeline.length === 0 ? (
          <EmptyState
            title="No schedule for today"
            description="Generate or add schedule events to activate the live timeline engine."
          />
        ) : (
          <ol className="space-y-3">
            {timeline.map((item, index) => (
              <motion.li
                key={item.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.04 }}
                className="rounded-[var(--radius-md)] border border-border bg-background p-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-heading">
                      {typeIconMap[item.type] || "•"} {item.title}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {item.startLabel} - {item.endLabel}
                      {item.room ? ` · Room ${item.room}` : ""}
                      {item.instructorName ? ` · ${item.instructorName}` : ""}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge
                      variant={
                        item.status === "current"
                          ? "primary"
                          : item.status === "completed"
                            ? "success"
                            : "neutral"
                      }
                    >
                      {statusLabelMap[item.status]}
                    </Badge>
                    {item.status === "upcoming" && item.timeToStart ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Starts in {item.timeToStart}
                      </p>
                    ) : null}
                  </div>
                </div>
              </motion.li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}
