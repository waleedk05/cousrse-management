import { formatDistanceToNow } from "date-fns";
import {
  Activity,
  CalendarClock,
  FileUp,
  Megaphone,
  Plus,
  UserPlus,
  WandSparkles,
} from "lucide-react";
import Link from "next/link";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  PageHeader,
  SectionHeader,
} from "@/components/ui";
import { LiveClock } from "@/components/dashboard/live-clock";
import { LiveTimelineEngine } from "@/components/dashboard/live-timeline-engine";
import { LiveSessionCards } from "@/components/dashboard/live-session-cards";
import { AnimatedInsights } from "@/components/dashboard/animated-insights";

function StatCard({ label, value, helper, variant = "neutral" }) {
  return (
    <Card className="hover:shadow-card transition-shadow">
      <CardContent className="space-y-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="text-2xl font-semibold text-heading">{value}</p>
        <p className="text-xs text-muted-foreground">{helper}</p>
        <Badge variant={variant}>{helper}</Badge>
      </CardContent>
    </Card>
  );
}

function AnnouncementPriorityBadge({ priority }) {
  const normalized = String(priority || "Medium").toLowerCase();
  const variant =
    normalized === "high" || normalized === "critical" ? "danger" : "primary";
  return <Badge variant={variant}>{priority || "Medium"}</Badge>;
}

export function DashboardCommandCenter({ data }) {
  const quickActions = [
    { label: "Add Student", href: "/students", icon: UserPlus },
    { label: "Take Attendance", href: "/attendance", icon: CalendarClock },
    { label: "Create Session", href: "/sessions", icon: Plus },
    { label: "Generate Schedule", href: "/setup?mode=edit", icon: WandSparkles },
    { label: "Import CSV", href: "/students", icon: FileUp },
    { label: "Export Report", href: "/reports", icon: Activity },
    { label: "Add Announcement", href: "/announcements", icon: Megaphone },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Admin Command Center"
        description="Operational cockpit for live schedule tracking, sessions, attendance insights, and communication."
        actions={<Badge variant="primary">Live</Badge>}
      />

      <LiveClock
        schoolName={data.metadata.schoolName}
        courseName={data.metadata.courseName}
      />

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Students"
          value={data.stats.totalStudents}
          helper={`${data.stats.presentStudents} Present / ${data.stats.absentStudents} Absent`}
          variant="success"
        />
        <StatCard
          label="Attendance"
          value={`${data.stats.attendanceRateToday}%`}
          helper="Today"
          variant="primary"
        />
        <StatCard
          label="Hours"
          value={`${data.stats.completedHours}/${data.stats.completedHours + data.stats.remainingHours}`}
          helper={`${data.stats.remainingHours}h remaining`}
          variant="secondary"
        />
        <StatCard
          label="Sessions"
          value={data.stats.totalSessions}
          helper={`${data.stats.upcomingSessions} upcoming`}
          variant="neutral"
        />
      </section>

      <LiveSessionCards sessions={data.sessions.today} />

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[1.5fr_1fr]">
        <LiveTimelineEngine items={data.timeline} />

        <Card>
          <CardHeader>
            <SectionHeader
              title="Quick Actions"
              subtitle="High-frequency operational shortcuts"
            />
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-1">
            {quickActions.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.label}
                  href={item.href}
                  prefetch={!item.href.startsWith("/setup")}
                >
                  <Button variant="outline" className="w-full justify-start">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </section>

      <AnimatedInsights progress={data.progress} attendance={data.attendance} />

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader>
            <SectionHeader
              title="Announcements"
              subtitle="Pinned and recent communications"
            />
          </CardHeader>
          <CardContent>
            {data.announcements.recent.length === 0 ? (
              <EmptyState
                title="No announcements yet"
                description="Pinned and recent announcements will appear here."
              />
            ) : (
              <div className="space-y-3">
                {data.announcements.recent.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-md border border-border bg-background p-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-heading">{item.title}</p>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {item.content}
                        </p>
                      </div>
                      <AnnouncementPriorityBadge priority={item.priority} />
                    </div>
                    {item.isPinned ? (
                      <Badge className="mt-2" variant="secondary">
                        Pinned
                      </Badge>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionHeader title="Recent Activity" subtitle="Operational event stream" />
          </CardHeader>
          <CardContent>
            {data.activity.length === 0 ? (
              <EmptyState
                title="No activity yet"
                description="Events like student imports and schedule updates will appear here."
              />
            ) : (
              <ol className="space-y-3">
                {data.activity.map((item) => (
                  <li
                    key={item.id}
                    className="rounded-md border border-border bg-background p-3"
                  >
                    <p className="text-sm font-medium text-heading">{item.action}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.description || "No description"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {formatDistanceToNow(new Date(item.timestamp), { addSuffix: true })}
                    </p>
                  </li>
                ))}
              </ol>
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
