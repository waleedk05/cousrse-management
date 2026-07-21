"use client";

import { motion } from "framer-motion";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  SectionHeader,
} from "@/components/ui";

function ChartCard({ title, subtitle, children }) {
  return (
    <Card>
      <CardHeader>
        <SectionHeader title={title} subtitle={subtitle} />
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function AttendanceOverviewChart({ percentage = 0, present = 0, absent = 0 }) {
  return (
    <ChartCard
      title="Overall Attendance"
      subtitle="Present/Late as percentage of all attendance marks"
    >
      <div className="space-y-3">
        <p className="text-3xl font-semibold text-heading">{percentage}%</p>
        <div className="h-3 overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full bg-primary"
            initial={{ width: 0 }}
            animate={{ width: `${percentage}%` }}
            transition={{ duration: 0.45 }}
          />
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="success">Present/Late: {present}</Badge>
          <Badge variant="danger">Absent: {absent}</Badge>
        </div>
      </div>
    </ChartCard>
  );
}

export function DailyTrendChart({ rows = [] }) {
  return (
    <ChartCard title="Daily Attendance Trend" subtitle="Rate by date range">
      {!rows.length ? (
        <EmptyState
          title="No trend data"
          description="Attendance marks are needed for trend visualization."
        />
      ) : (
        <div className="space-y-2">
          {rows.map((row, index) => (
            <div key={`${row.date}-${index}`}>
              <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                <span>{row.date}</span>
                <span>{row.attendanceRate}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full bg-secondary"
                  initial={{ width: 0 }}
                  animate={{ width: `${row.attendanceRate}%` }}
                  transition={{ duration: 0.35, delay: index * 0.03 }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </ChartCard>
  );
}

export function SessionComparisonChart({ rows = [] }) {
  return (
    <ChartCard
      title="Session Attendance Comparison"
      subtitle="Top sessions by attendance rate"
    >
      {!rows.length ? (
        <EmptyState
          title="No sessions"
          description="Session attendance appears here when data exists."
        />
      ) : (
        <div className="space-y-2">
          {rows.map((row, index) => (
            <div
              key={row.sessionId}
              className="rounded-md border border-border bg-background p-2"
            >
              <div className="mb-1 flex items-center justify-between text-xs">
                <span className="font-medium text-heading">{row.title}</span>
                <span className="text-muted-foreground">{row.attendanceRate}%</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <motion.div
                  className="h-full bg-primary"
                  initial={{ width: 0 }}
                  animate={{ width: `${row.attendanceRate}%` }}
                  transition={{ duration: 0.35, delay: index * 0.02 }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </ChartCard>
  );
}

export function PresentAbsentChart({ present = 0, absent = 0 }) {
  const total = Math.max(1, present + absent);
  const presentWidth = Math.round((present / total) * 100);
  const absentWidth = 100 - presentWidth;

  return (
    <ChartCard title="Present vs Absent" subtitle="Distribution across selected records">
      <div className="space-y-3">
        <div className="flex h-4 overflow-hidden rounded-full bg-muted">
          <motion.div
            className="h-full bg-success"
            initial={{ width: 0 }}
            animate={{ width: `${presentWidth}%` }}
            transition={{ duration: 0.45 }}
          />
          <motion.div
            className="h-full bg-danger"
            initial={{ width: 0 }}
            animate={{ width: `${absentWidth}%` }}
            transition={{ duration: 0.45 }}
          />
        </div>
        <div className="flex gap-2 text-xs text-muted-foreground">
          <Badge variant="success">Present/Late {present}</Badge>
          <Badge variant="danger">Absent {absent}</Badge>
        </div>
      </div>
    </ChartCard>
  );
}

export function StudentRankingChart({ rows = [] }) {
  return (
    <ChartCard
      title="Student Attendance Ranking"
      subtitle="Top performers by attendance rate"
    >
      {!rows.length ? (
        <EmptyState
          title="No ranking data"
          description="Student attendance ranking appears here."
        />
      ) : (
        <ol className="space-y-2">
          {rows.map((row) => (
            <li
              key={row.studentId}
              className="rounded-md border border-border bg-background px-3 py-2"
            >
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-heading">
                  #{row.rank || "-"} {row.fullName}
                </span>
                <span className="text-muted-foreground">{row.attendanceRate}%</span>
              </div>
            </li>
          ))}
        </ol>
      )}
    </ChartCard>
  );
}

export function AttendanceHeatmapChart({ rows = [] }) {
  return (
    <ChartCard title="Attendance Heatmap" subtitle="Rate by weekday and time slot">
      {!rows.length ? (
        <EmptyState
          title="No heatmap data"
          description="Attendance timeline density appears here."
        />
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-7">
          {rows.map((row, index) => (
            <motion.div
              key={`${row.day}-${row.slot}`}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.15, delay: index * 0.01 }}
              className="rounded-md border border-border p-2 text-center"
              style={{
                backgroundColor: `rgba(15, 76, 129, ${Math.max(0.1, row.rate / 100)})`,
              }}
            >
              <p className="text-[11px] font-medium text-white">{row.day}</p>
              <p className="text-[10px] text-white/90">{row.slot}</p>
              <p className="text-xs font-semibold text-white">{row.rate}%</p>
            </motion.div>
          ))}
        </div>
      )}
    </ChartCard>
  );
}
