import { BookOpen, CalendarClock, CheckCircle2, Clock3, TrendingUp } from "lucide-react";
import {
  Badge,
  Card,
  CardContent,
  CardHeader,
  DataTable,
  EmptyState,
  LinearProgress,
  PageHeader,
  SectionHeader,
  StatCard,
} from "@/components/ui";

function toNumber(value) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

export function CourseProgressModule({ rows = [] }) {
  const totals = rows.reduce(
    (acc, row) => ({
      totalHours: acc.totalHours + toNumber(row.totalHours),
      completedHours: acc.completedHours + toNumber(row.completedHours),
      remainingHours: acc.remainingHours + toNumber(row.remainingHours),
      completedSessions: acc.completedSessions + toNumber(row.completedSessions),
      upcomingSessions: acc.upcomingSessions + toNumber(row.upcomingSessions),
    }),
    {
      totalHours: 0,
      completedHours: 0,
      remainingHours: 0,
      completedSessions: 0,
      upcomingSessions: 0,
    },
  );

  const overallProgress =
    totals.totalHours > 0
      ? Math.round((totals.completedHours / totals.totalHours) * 100)
      : 0;

  const tableRows = rows.map((row) => ({
    id: row.id,
    courseName: row.courseName || "Untitled Course",
    status: row.status || "Planned",
    totalHours: toNumber(row.totalHours),
    completedHours: toNumber(row.completedHours),
    remainingHours: toNumber(row.remainingHours),
    completedSessions: toNumber(row.completedSessions),
    upcomingSessions: toNumber(row.upcomingSessions),
    progress: `${toNumber(row.progressPercentage)}%`,
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Progress"
        description="Track completion velocity, remaining effort, and delivery health"
        actions={<Badge variant="secondary">Live Analytics</Badge>}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Overall Progress"
          value={`${overallProgress}%`}
          trend="Across all active courses"
          icon={TrendingUp}
        />
        <StatCard
          title="Completed Hours"
          value={totals.completedHours.toFixed(1)}
          trend={`${totals.totalHours.toFixed(1)} total planned`}
          icon={CheckCircle2}
        />
        <StatCard
          title="Remaining Hours"
          value={totals.remainingHours.toFixed(1)}
          trend="Estimated instructional effort left"
          icon={Clock3}
        />
        <StatCard
          title="Session Throughput"
          value={`${totals.completedSessions}/${Math.max(totals.completedSessions + totals.upcomingSessions, 0)}`}
          trend={`${totals.upcomingSessions} upcoming sessions`}
          icon={CalendarClock}
        />
      </div>

      <Card>
        <CardHeader>
          <SectionHeader
            title="Progress Overview"
            subtitle="Visual progress by course"
            action={<Badge>{rows.length} course(s)</Badge>}
          />
        </CardHeader>
        <CardContent className="space-y-4">
          {rows.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No course data available"
              description="Configure your course in setup and run sessions to generate progress analytics."
            />
          ) : (
            rows.map((row) => (
              <div
                key={row.id}
                className="space-y-2 rounded-[var(--radius-md)] border border-border/70 bg-card p-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-sm font-medium text-heading">{row.courseName}</p>
                  <Badge variant="outline">{row.status || "Planned"}</Badge>
                </div>
                <LinearProgress value={toNumber(row.progressPercentage)} />
                <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span>{toNumber(row.completedHours).toFixed(1)}h completed</span>
                  <span>{toNumber(row.remainingHours).toFixed(1)}h remaining</span>
                  <span>{toNumber(row.completedSessions)} sessions completed</span>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <DataTable
        title="Course Progress Records"
        subtitle="Detailed planning and completion metrics"
        columns={[
          { key: "courseName", label: "Course" },
          { key: "status", label: "Status" },
          { key: "totalHours", label: "Total Hours" },
          { key: "completedHours", label: "Completed" },
          { key: "remainingHours", label: "Remaining" },
          { key: "completedSessions", label: "Completed Sessions" },
          { key: "upcomingSessions", label: "Upcoming Sessions" },
          { key: "progress", label: "Progress" },
        ]}
        rows={tableRows}
      />
    </div>
  );
}
