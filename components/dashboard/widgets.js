import { AlertCircle } from "lucide-react";
import {
  AnnouncementCard,
  DashboardCard,
  EmptyStateCard,
  ProgressCard,
  StatisticsCard,
  TimelineCard,
} from "@/components/ui/cards/card-variants";
import { LinearProgress } from "@/components/ui/feedback/status-elements";
import { DashboardSkeleton } from "@/components/ui/loaders/skeleton-presets";

function WidgetState({ loading, error, isEmpty, emptyTitle, children }) {
  if (loading) return <DashboardSkeleton />;

  if (error) {
    return (
      <EmptyStateCard
        title="Unable to load widget"
        description={error}
        action={<AlertCircle className="mx-auto h-4 w-4 text-danger" />}
      />
    );
  }

  if (isEmpty) {
    return (
      <EmptyStateCard
        title={emptyTitle}
        description="No records available in this view yet."
      />
    );
  }

  return children;
}

export function StatisticsWidget({ loading, error, isEmpty }) {
  return (
    <WidgetState
      loading={loading}
      error={error}
      isEmpty={isEmpty}
      emptyTitle="No statistics yet"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatisticsCard
          title="Total Students"
          value="--"
          trend="Pending data integration"
        />
        <StatisticsCard
          title="Attendance Rate"
          value="--"
          trend="Pending data integration"
        />
        <StatisticsCard
          title="Active Sessions"
          value="--"
          trend="Pending data integration"
        />
        <StatisticsCard title="Completion" value="--" trend="Pending data integration" />
      </div>
    </WidgetState>
  );
}

export function QuickActionsWidget() {
  return (
    <DashboardCard>
      <h3 className="text-heading-sm text-heading">Quick Actions</h3>
      <p className="mt-2 text-body-sm text-muted-foreground">
        Action buttons and keyboard shortcuts are plugged in during feature milestones.
      </p>
    </DashboardCard>
  );
}

export function TodaysTimelineWidget() {
  return (
    <TimelineCard
      title="Today's Timeline"
      items={[
        { id: "1", title: "Morning Cohort Standup", meta: "09:00 AM" },
        { id: "2", title: "Mentor Office Hours", meta: "12:30 PM" },
        { id: "3", title: "Project Reviews", meta: "04:00 PM" },
      ]}
    />
  );
}

export function AnnouncementsWidget() {
  return (
    <AnnouncementCard
      meta="System"
      title="Foundation milestone complete"
      body="Reusable component architecture and visual token strategy are active across the workspace."
    />
  );
}

export function ActivityWidget() {
  return (
    <DashboardCard>
      <h3 className="text-heading-sm text-heading">Recent Activity</h3>
      <p className="mt-2 text-body-sm text-muted-foreground">
        Operational activity stream placeholder for admins, mentors, and coordinators.
      </p>
    </DashboardCard>
  );
}

export function CourseProgressWidget() {
  return (
    <ProgressCard
      title="Course Progress"
      progress={42}
      note="Foundation placeholder progress"
    />
  );
}

export function AttendanceWidget() {
  return (
    <DashboardCard>
      <h3 className="text-heading-sm text-heading">Attendance Overview</h3>
      <div className="mt-3 space-y-2">
        <LinearProgress value={68} />
        <p className="text-caption text-muted-foreground">
          68% placeholder attendance trend
        </p>
      </div>
    </DashboardCard>
  );
}

export function SessionWidget() {
  return (
    <DashboardCard>
      <h3 className="text-heading-sm text-heading">Session Health</h3>
      <p className="mt-2 text-body-sm text-muted-foreground">
        Session quality metrics placeholder.
      </p>
    </DashboardCard>
  );
}

export function CalendarWidget() {
  return (
    <DashboardCard>
      <h3 className="text-heading-sm text-heading">Calendar</h3>
      <div className="mt-3 h-32 rounded-md bg-muted" />
    </DashboardCard>
  );
}

export function UpcomingEventsWidget() {
  return (
    <DashboardCard>
      <h3 className="text-heading-sm text-heading">Upcoming Events</h3>
      <p className="mt-2 text-body-sm text-muted-foreground">
        Upcoming events list placeholder.
      </p>
    </DashboardCard>
  );
}

export function NotificationsWidget() {
  return (
    <DashboardCard>
      <h3 className="text-heading-sm text-heading">Notifications</h3>
      <p className="mt-2 text-body-sm text-muted-foreground">
        Alerts and system notification center placeholder.
      </p>
    </DashboardCard>
  );
}
