import { Megaphone, NotebookTabs, SearchX, Timer, UserX } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";

function makePreset(icon, title, description) {
  return function Preset({ action }) {
    return (
      <EmptyState icon={icon} title={title} description={description} action={action} />
    );
  };
}

export const NoStudentsState = makePreset(
  UserX,
  "No students yet",
  "Student records will appear here when onboarding is enabled in future milestones.",
);

export const NoAttendanceState = makePreset(
  NotebookTabs,
  "No attendance records",
  "Attendance snapshots are not available in this foundation-only milestone.",
);

export const NoScheduleState = makePreset(
  Timer,
  "No scheduled sessions",
  "Upcoming schedules will show here once scheduling features are enabled.",
);

export const NoReportsState = makePreset(
  NotebookTabs,
  "No reports generated",
  "Analytics exports and KPI reports will populate in future implementation phases.",
);

export const NoAnnouncementsState = makePreset(
  Megaphone,
  "No announcements",
  "Broadcast messages and notices will appear here for admins and faculty.",
);

export const NoSessionsState = makePreset(
  Timer,
  "No sessions available",
  "Session inventory is empty until session management workflows are introduced.",
);

export const NoSearchResultsState = makePreset(
  SearchX,
  "No results found",
  "Try adjusting your search terms or removing active filters.",
);
