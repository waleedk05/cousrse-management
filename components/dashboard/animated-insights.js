"use client";

import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Badge, Card, CardContent, CardHeader } from "@/components/ui";

function useAnimatedNumber(target, durationMs = 900) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    let rafId = null;
    const startedAt = performance.now();

    const tick = (timestamp) => {
      const elapsed = timestamp - startedAt;
      const progress = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(target * eased);

      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [target, durationMs]);

  return value;
}

export function AnimatedInsights({ progress, attendance }) {
  const completedHours = useAnimatedNumber(progress.completedHours || 0);
  const remainingHours = useAnimatedNumber(progress.remainingHours || 0);
  const dailyRate = useAnimatedNumber(attendance.todayRate || 0);
  const weeklyRate = useAnimatedNumber(attendance.weeklyRate || 0);

  const sessionsPercent = useMemo(() => {
    if (!progress.sessionsTotalToday) return 0;
    return Math.round(
      (progress.sessionsCompletedToday / progress.sessionsTotalToday) * 100,
    );
  }, [progress.sessionsCompletedToday, progress.sessionsTotalToday]);

  const presentCount = attendance.todayPresent || 0;
  const absentCount = attendance.todayAbsent || 0;
  const attendanceTotal = Math.max(1, presentCount + absentCount);
  const presentWidth = Math.round((presentCount / attendanceTotal) * 100);
  const absentWidth = 100 - presentWidth;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-heading">Course Progress</h3>
            <Badge variant="secondary">Live</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-border bg-background p-3">
              <p className="text-xs text-muted-foreground">Completed Hours</p>
              <p className="mt-1 text-2xl font-semibold text-heading">
                {completedHours.toFixed(1)}
              </p>
            </div>
            <div className="rounded-md border border-border bg-background p-3">
              <p className="text-xs text-muted-foreground">Remaining Hours</p>
              <p className="mt-1 text-2xl font-semibold text-heading">
                {remainingHours.toFixed(1)}
              </p>
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
              <span>Sessions Completed Today</span>
              <span>
                {progress.sessionsCompletedToday}/{progress.sessionsTotalToday}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <motion.div
                className="h-full bg-primary"
                initial={{ width: 0 }}
                animate={{ width: `${sessionsPercent}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <h3 className="text-lg font-semibold text-heading">Attendance Metrics</h3>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-md border border-border bg-background p-3">
              <p className="text-xs text-muted-foreground">Today</p>
              <p className="mt-1 text-2xl font-semibold text-heading">
                {Math.round(dailyRate)}%
              </p>
            </div>
            <div className="rounded-md border border-border bg-background p-3">
              <p className="text-xs text-muted-foreground">Weekly Avg</p>
              <p className="mt-1 text-2xl font-semibold text-heading">
                {Math.round(weeklyRate)}%
              </p>
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
              <span>Present vs Absent</span>
              <span>
                {presentCount} / {absentCount}
              </span>
            </div>
            <div className="flex h-3 overflow-hidden rounded-full bg-muted">
              <motion.div
                className="h-full bg-success"
                initial={{ width: 0 }}
                animate={{ width: `${presentWidth}%` }}
                transition={{ duration: 0.5 }}
              />
              <motion.div
                className="h-full bg-danger"
                initial={{ width: 0 }}
                animate={{ width: `${absentWidth}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          <div className="space-y-2">
            {attendance.weeklyTrend.map((point, idx) => (
              <div key={`${point.date}-${idx}`}>
                <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>{point.label}</span>
                  <span>{point.attendanceRate}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-muted">
                  <motion.div
                    className="h-full bg-secondary"
                    initial={{ width: 0 }}
                    animate={{ width: `${point.attendanceRate}%` }}
                    transition={{ duration: 0.45, delay: idx * 0.04 }}
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
