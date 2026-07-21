"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { differenceInSeconds, format, formatDistanceStrict } from "date-fns";
import { Badge, Card, CardContent, CardHeader, EmptyState } from "@/components/ui";

function formatSeconds(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }

  return `${minutes}m ${seconds}s`;
}

export function LiveSessionCards({ sessions = [] }) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const { currentSession, upcomingSession, currentState, currentRemaining } =
    useMemo(() => {
      const sorted = [...sessions].sort(
        (a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime(),
      );

      const active = sorted.find((item) => {
        const start = new Date(item.startTime);
        const end = new Date(item.endTime);
        return now >= start && now <= end;
      });

      const next = sorted.find((item) => new Date(item.startTime) > now);

      if (active) {
        return {
          currentSession: active,
          upcomingSession: next || null,
          currentState: "In Progress",
          currentRemaining: formatSeconds(
            differenceInSeconds(new Date(active.endTime), now),
          ),
        };
      }

      if (next) {
        const startsInSeconds = differenceInSeconds(new Date(next.startTime), now);
        return {
          currentSession: null,
          upcomingSession: next,
          currentState: startsInSeconds <= 600 ? "Starting Soon" : "None",
          currentRemaining: null,
        };
      }

      return {
        currentSession: null,
        upcomingSession: null,
        currentState: "Completed",
        currentRemaining: null,
      };
    }, [sessions, now]);

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-lg font-semibold text-heading">Current Session</h3>
            <Badge variant={currentSession ? "primary" : "neutral"}>{currentState}</Badge>
          </div>
        </CardHeader>
        <CardContent>
          {currentSession ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <p className="text-base font-semibold text-heading">
                {currentSession.title}
              </p>
              <p className="text-sm text-muted-foreground">
                {currentSession.instructorName || "TBD Instructor"}
                {currentSession.room ? ` · Room ${currentSession.room}` : ""}
              </p>
              <p className="text-sm text-muted-foreground">
                {format(new Date(currentSession.startTime), "hh:mm a")} -{" "}
                {format(new Date(currentSession.endTime), "hh:mm a")}
              </p>
              <p className="text-sm font-medium text-primary">
                Time Remaining: {currentRemaining}
              </p>
            </motion.div>
          ) : (
            <EmptyState
              title="No active class"
              description="There is no class currently in progress for this timeline."
            />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-heading">Upcoming Session</h3>
        </CardHeader>
        <CardContent>
          {upcomingSession ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2"
            >
              <p className="text-base font-semibold text-heading">
                {upcomingSession.title}
              </p>
              <p className="text-sm text-muted-foreground">
                {upcomingSession.instructorName || "TBD Instructor"}
                {upcomingSession.room ? ` · Room ${upcomingSession.room}` : ""}
              </p>
              <p className="text-sm text-muted-foreground">
                Starts at {format(new Date(upcomingSession.startTime), "hh:mm a")}
              </p>
              <p className="text-sm font-medium text-secondary">
                Starts in {formatDistanceStrict(new Date(upcomingSession.startTime), now)}
              </p>
            </motion.div>
          ) : (
            <EmptyState
              title="No upcoming classes"
              description="All sessions for the current timeline are complete."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
