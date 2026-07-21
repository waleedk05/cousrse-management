import { Plus } from "lucide-react";
import { Button, DataTable, PageHeader, SectionHeader } from "@/components/ui";
import {
  ActivityWidget,
  AnnouncementsWidget,
  AttendanceWidget,
  CalendarWidget,
  CourseProgressWidget,
  NotificationsWidget,
  QuickActionsWidget,
  SessionWidget,
  StatisticsWidget,
  TodaysTimelineWidget,
  UpcomingEventsWidget,
} from "@/components/dashboard/widgets";

export default function DashboardPage() {
  const tableColumns = [
    { key: "module", label: "Module" },
    { key: "owner", label: "Owner" },
    { key: "status", label: "Status" },
    { key: "updated", label: "Updated" },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard"
        description="Enterprise command center shell with reusable widgets, table patterns, and navigation components."
        actions={<Button icon={Plus}>Quick Action</Button>}
      />

      <section>
        <StatisticsWidget />
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <QuickActionsWidget />
        <AnnouncementsWidget />
        <ActivityWidget />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TodaysTimelineWidget />
        <CourseProgressWidget />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <AttendanceWidget />
        <SessionWidget />
        <CalendarWidget />
      </section>

      <section className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <UpcomingEventsWidget />
        <NotificationsWidget />
      </section>

      <section className="space-y-4">
        <SectionHeader
          title="Data Display Patterns"
          subtitle="Sticky header, search, filtering and pagination placeholder interactions."
        />
        <DataTable columns={tableColumns} rows={[]} />
      </section>
    </div>
  );
}
