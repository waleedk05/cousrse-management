"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Download, FileSpreadsheet, Printer, RefreshCcw, Upload } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  DataTable,
  EmptyState,
  Input,
  PageHeader,
  RightDrawer,
  SectionHeader,
  Tabs,
  TextArea,
} from "@/components/ui";
import {
  exportCsvAction,
  getCsvTemplateAction,
  getImportExportHistoryAction,
  importCsvAction,
  previewCsvImportAction,
} from "@/app/(dashboard)/reports-actions";
import { showErrorToast, showSuccessToast } from "@/components/ui/feedback/toast-presets";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";
import {
  AttendanceHeatmapChart,
  AttendanceOverviewChart,
  DailyTrendChart,
  PresentAbsentChart,
  SessionComparisonChart,
  StudentRankingChart,
} from "@/components/reports/reports-charts";

const REPORT_TABS = [
  { value: "attendance", label: "Attendance Reports" },
  { value: "students", label: "Student Reports" },
  { value: "sessions", label: "Session Reports" },
  { value: "schedule", label: "Schedule Reports" },
  { value: "course", label: "Course Progress Reports" },
];

const IMPORT_TYPES = ["students", "attendance", "schedule", "sessions"];
const EXPORT_TYPES = [
  "students",
  "attendance",
  "sessions",
  "schedule",
  "reports",
  "activity-logs",
  "course-progress",
];

function tableConfig(activeTab) {
  if (activeTab === "students") {
    return {
      columns: [
        { key: "rank", label: "Rank" },
        { key: "rollNumber", label: "Roll Number" },
        { key: "fullName", label: "Student" },
        { key: "attendanceRate", label: "Attendance %" },
        { key: "totalAttendance", label: "Total" },
      ],
      tableKey: "students",
    };
  }

  if (activeTab === "sessions") {
    return {
      columns: [
        { key: "title", label: "Session" },
        { key: "instructorName", label: "Instructor" },
        { key: "startTime", label: "Start" },
        { key: "status", label: "Status" },
        { key: "attendanceRate", label: "Attendance %" },
      ],
      tableKey: "sessions",
    };
  }

  if (activeTab === "schedule") {
    return {
      columns: [
        { key: "date", label: "Date" },
        { key: "title", label: "Title" },
        { key: "type", label: "Type" },
        { key: "startTime", label: "Start" },
        { key: "endTime", label: "End" },
      ],
      tableKey: "schedule",
    };
  }

  if (activeTab === "course") {
    return {
      columns: [
        { key: "courseName", label: "Course" },
        { key: "status", label: "Status" },
        { key: "totalHours", label: "Total Hours" },
        { key: "completedHours", label: "Completed" },
        { key: "remainingHours", label: "Remaining" },
        { key: "progressPercentage", label: "Progress %" },
      ],
      tableKey: "courseProgress",
    };
  }

  return {
    columns: [
      { key: "studentName", label: "Student" },
      { key: "sessionTitle", label: "Session" },
      { key: "instructorName", label: "Instructor" },
      { key: "status", label: "Status" },
      { key: "sessionStart", label: "Date" },
    ],
    tableKey: "attendance",
  };
}

function buildQueryPatch(query, patch) {
  const params = new URLSearchParams();
  const next = { ...query, ...patch };
  Object.entries(next).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    params.set(key, String(value));
  });
  return params.toString();
}

export function ReportsModule({ initialData, initialHistory, query }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [activeTab, setActiveTab] = useState(query.tab || "attendance");
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [importType, setImportType] = useState("students");
  const [csvText, setCsvText] = useState("");
  const [preview, setPreview] = useState(null);
  const [history, setHistory] = useState(initialHistory);
  const [exportType, setExportType] = useState("reports");
  const [exportScope, setExportScope] = useState("current");
  const [selectedIdsText, setSelectedIdsText] = useState("");
  const hasUnsavedImportDraft = isImportOpen && csvText.trim().length > 0;

  useUnsavedChanges(
    hasUnsavedImportDraft,
    "You have CSV import content that is not imported yet. Leave this page?",
  );

  const tableSettings = useMemo(() => tableConfig(activeTab), [activeTab]);
  const tableRows = initialData.tables[tableSettings.tableKey] || [];

  const onFilterChange = (patch) => {
    const queryString = buildQueryPatch(query, patch);
    router.push(`/reports?${queryString}`);
  };

  const onTabChange = (tab) => {
    setActiveTab(tab);
    onFilterChange({ tab });
  };

  const readDroppedFile = (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setCsvText(String(reader.result || ""));
      setPreview(null);
    };
    reader.readAsText(file);
  };

  const onPreviewImport = () => {
    startTransition(async () => {
      const result = await previewCsvImportAction(importType, csvText);
      if (!result.success) {
        showErrorToast("Preview failed", result.error.message);
        return;
      }
      setPreview(result.data);
      showSuccessToast("Preview ready", `Rows: ${result.data.totalRows}`);
    });
  };

  const onImport = () => {
    startTransition(async () => {
      const result = await importCsvAction(importType, csvText);
      if (!result.success) {
        showErrorToast("Import failed", result.error.message);
        return;
      }

      showSuccessToast(
        "Import completed",
        `Imported: ${result.data.imported}, Skipped: ${result.data.skipped}, Failed: ${result.data.failed}`,
      );

      const historyResult = await getImportExportHistoryAction(20);
      if (historyResult.success) setHistory(historyResult.data);

      setCsvText("");
      setPreview(null);
      router.refresh();
    });
  };

  const onDownloadTemplate = () => {
    startTransition(async () => {
      const result = await getCsvTemplateAction(importType);
      if (!result.success) {
        showErrorToast("Template failed", result.error.message);
        return;
      }

      const blob = new Blob([result.data.csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = result.data.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      showSuccessToast("Template downloaded");
    });
  };

  const onExport = () => {
    startTransition(async () => {
      const selectedIds = selectedIdsText
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);

      const options = {
        scope: exportScope,
        selectedIds,
        filters: query,
      };

      const result = await exportCsvAction(exportType, options);
      if (!result.success) {
        showErrorToast("Export failed", result.error.message);
        return;
      }

      const blob = new Blob([result.data.csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = result.data.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      showSuccessToast("Export completed", `${result.data.rowCount} rows exported`);
      const historyResult = await getImportExportHistoryAction(20);
      if (historyResult.success) setHistory(historyResult.data);
      router.refresh();
    });
  };

  const onRefreshHistory = () => {
    startTransition(async () => {
      const result = await getImportExportHistoryAction(20);
      if (!result.success) {
        showErrorToast("Unable to refresh history", result.error.message);
        return;
      }
      setHistory(result.data);
      showSuccessToast("History refreshed");
    });
  };

  const attendanceAnalytics = initialData.analytics.attendance;
  const courseAnalytics = initialData.analytics.course;

  return (
    <div className="space-y-6" id="reports-print-root">
      <PageHeader
        title="Reports and Analytics"
        description="Operational reporting with CSV import/export and printable summaries"
        actions={<Badge variant="primary">Milestone 7</Badge>}
      />

      <Card className="print:hidden">
        <CardHeader>
          <SectionHeader
            title="Report Filters"
            subtitle="Filter by date, student, session, instructor and status"
            action={
              <div className="flex items-center gap-2">
                <Button variant="outline" icon={Printer} onClick={() => window.print()}>
                  Print Reports
                </Button>
                <Button icon={Upload} onClick={() => setIsImportOpen(true)}>
                  CSV Import
                </Button>
              </div>
            }
          />
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <Input
            type="date"
            value={query.startDate || ""}
            onChange={(event) => onFilterChange({ startDate: event.target.value })}
          />
          <Input
            type="date"
            value={query.endDate || ""}
            onChange={(event) => onFilterChange({ endDate: event.target.value })}
          />

          <select
            aria-label="Filter by student"
            className="h-10 rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
            value={query.studentId || ""}
            onChange={(event) => onFilterChange({ studentId: event.target.value })}
          >
            <option value="">All Students</option>
            {initialData.filterOptions.students.map((item) => (
              <option key={item.id} value={item.id}>
                {item.fullName}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by session"
            className="h-10 rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
            value={query.sessionId || ""}
            onChange={(event) => onFilterChange({ sessionId: event.target.value })}
          >
            <option value="">All Sessions</option>
            {initialData.filterOptions.sessions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by instructor"
            className="h-10 rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
            value={query.instructorId || ""}
            onChange={(event) => onFilterChange({ instructorId: event.target.value })}
          >
            <option value="">All Instructors</option>
            {initialData.filterOptions.instructors.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            className="h-10 rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
            value={query.status || "all"}
            onChange={(event) => onFilterChange({ status: event.target.value })}
          >
            {initialData.filterOptions.statuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Attendance Records</p>
            <p className="text-2xl font-semibold text-heading">
              {initialData.summary.attendanceRecords}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Students</p>
            <p className="text-2xl font-semibold text-heading">
              {initialData.summary.studentsInScope}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Sessions</p>
            <p className="text-2xl font-semibold text-heading">
              {initialData.summary.sessionsInScope}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Schedule Items</p>
            <p className="text-2xl font-semibold text-heading">
              {initialData.summary.scheduleItemsInScope}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Overall Attendance</p>
            <p className="text-2xl font-semibold text-heading">
              {initialData.summary.overallAttendance}%
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <AttendanceOverviewChart
          percentage={attendanceAnalytics.overallAttendancePercentage}
          present={attendanceAnalytics.presentVsAbsent.present}
          absent={attendanceAnalytics.presentVsAbsent.absent}
        />
        <PresentAbsentChart
          present={attendanceAnalytics.presentVsAbsent.present}
          absent={attendanceAnalytics.presentVsAbsent.absent}
        />
        <DailyTrendChart rows={attendanceAnalytics.dailyTrend} />
        <SessionComparisonChart rows={attendanceAnalytics.sessionComparison} />
        <StudentRankingChart rows={attendanceAnalytics.studentRanking} />
        <AttendanceHeatmapChart rows={attendanceAnalytics.attendanceHeatmap} />
      </div>

      <Card>
        <CardHeader>
          <SectionHeader
            title="Course Analytics"
            subtitle="Hours, sessions and progress overview"
          />
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-muted-foreground">Total Hours</p>
            <p className="text-xl font-semibold text-heading">
              {courseAnalytics.totalCourseHours}
            </p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-muted-foreground">Completed Hours</p>
            <p className="text-xl font-semibold text-heading">
              {courseAnalytics.completedHours}
            </p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-muted-foreground">Remaining Hours</p>
            <p className="text-xl font-semibold text-heading">
              {courseAnalytics.remainingHours}
            </p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-muted-foreground">Completed Sessions</p>
            <p className="text-xl font-semibold text-heading">
              {courseAnalytics.completedSessions}
            </p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-muted-foreground">Upcoming Sessions</p>
            <p className="text-xl font-semibold text-heading">
              {courseAnalytics.upcomingSessions}
            </p>
          </div>
          <div className="rounded-md border border-border p-3">
            <p className="text-xs text-muted-foreground">Progress</p>
            <p className="text-xl font-semibold text-heading">
              {courseAnalytics.progressPercentage}%
            </p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <SectionHeader
            title="Reports"
            subtitle="Attendance, student, session, schedule and course-progress tables"
          />
        </CardHeader>
        <CardContent className="space-y-3">
          <Tabs items={REPORT_TABS} value={activeTab} onValueChange={onTabChange} />
          {!tableRows.length ? (
            <EmptyState
              title="No records"
              description="No report rows available for current filters."
            />
          ) : (
            <DataTable
              title={
                REPORT_TABS.find((tab) => tab.value === activeTab)?.label || "Report"
              }
              subtitle="Exportable report data"
              columns={tableSettings.columns}
              rows={tableRows}
            />
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-2 print:hidden">
        <Card>
          <CardHeader>
            <SectionHeader
              title="CSV Export"
              subtitle="Current filters, selected rows, or full data export"
            />
          </CardHeader>
          <CardContent className="space-y-3">
            <select
              aria-label="Export type"
              className="h-10 w-full rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
              value={exportType}
              onChange={(event) => setExportType(event.target.value)}
            >
              {EXPORT_TYPES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <select
              aria-label="Export scope"
              className="h-10 w-full rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
              value={exportScope}
              onChange={(event) => setExportScope(event.target.value)}
            >
              <option value="current">Current filters</option>
              <option value="selected">Selected rows</option>
              <option value="full">Full export</option>
            </select>
            {exportScope === "selected" ? (
              <Input
                placeholder="Comma-separated row ids"
                value={selectedIdsText}
                onChange={(event) => setSelectedIdsText(event.target.value)}
              />
            ) : null}
            <Button icon={Download} loading={isPending} onClick={onExport}>
              Export CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <SectionHeader
              title="Import/Export History"
              subtitle="Audit trail of CSV operations"
              action={
                <Button variant="outline" icon={RefreshCcw} onClick={onRefreshHistory}>
                  Refresh
                </Button>
              }
            />
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <p className="mb-2 text-sm font-semibold text-heading">Imports</p>
              {history.imports.length === 0 ? (
                <p className="text-xs text-muted-foreground">No imports logged yet.</p>
              ) : (
                <ol className="space-y-2 text-xs">
                  {history.imports.slice(0, 6).map((item) => (
                    <li key={item.id} className="rounded-md border border-border p-2">
                      <p className="font-medium text-heading">{item.fileName}</p>
                      <p className="text-muted-foreground">
                        {item.type} · success {item.successfulRows} · failed{" "}
                        {item.failedRows}
                      </p>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div>
              <p className="mb-2 text-sm font-semibold text-heading">Exports</p>
              {history.exports.length === 0 ? (
                <p className="text-xs text-muted-foreground">No exports logged yet.</p>
              ) : (
                <ol className="space-y-2 text-xs">
                  {history.exports.slice(0, 6).map((item) => (
                    <li key={item.id} className="rounded-md border border-border p-2">
                      <p className="font-medium text-heading">{item.type}</p>
                      <p className="text-muted-foreground">{item.exportedAt}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="hidden print:block">
        <CardHeader>
          <SectionHeader
            title="Printable Reports"
            subtitle="Attendance summary, student list, course progress, and schedule"
          />
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            Attendance Summary: {initialData.summary.overallAttendance}% overall
            attendance
          </p>
          <p>
            Student List: {initialData.summary.studentsInScope} students in current scope
          </p>
          <p>Course Progress: {courseAnalytics.progressPercentage}% progress</p>
          <p>Schedule: {initialData.summary.scheduleItemsInScope} schedule items</p>
        </CardContent>
      </Card>

      <RightDrawer open={isImportOpen} onOpenChange={setIsImportOpen} title="CSV Import">
        <div className="space-y-3">
          <select
            aria-label="Import type"
            className="h-10 w-full rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
            value={importType}
            onChange={(event) => setImportType(event.target.value)}
          >
            {IMPORT_TYPES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          <motion.label
            whileHover={{ scale: 1.01 }}
            className="block rounded-md border border-dashed border-border bg-muted/20 p-4 text-center"
            onDrop={(event) => {
              event.preventDefault();
              const file = event.dataTransfer.files?.[0];
              readDroppedFile(file);
            }}
            onDragOver={(event) => event.preventDefault()}
          >
            <p className="text-sm text-muted-foreground">Drag and drop CSV file here</p>
            <input
              type="file"
              accept=".csv,text/csv"
              className="mt-2 block w-full text-xs"
              onChange={(event) => readDroppedFile(event.target.files?.[0])}
            />
          </motion.label>

          <TextArea
            placeholder="Paste CSV content here"
            value={csvText}
            onChange={(event) => setCsvText(event.target.value)}
          />

          <div className="flex gap-2">
            <Button
              variant="outline"
              icon={FileSpreadsheet}
              loading={isPending}
              onClick={onDownloadTemplate}
            >
              Download Template
            </Button>
            <Button variant="outline" loading={isPending} onClick={onPreviewImport}>
              Preview
            </Button>
            <Button loading={isPending} onClick={onImport}>
              Import
            </Button>
          </div>

          {preview ? (
            <div className="space-y-2 rounded-md border border-border bg-background p-3">
              <p className="text-sm font-medium text-heading">Preview Summary</p>
              <p className="text-xs text-muted-foreground">
                Total: {preview.totalRows} · Ready: {preview.readyToImport} · Skipped:{" "}
                {preview.skippedRows} · Invalid: {preview.invalidRows.length}
              </p>
              {preview.invalidRows.length > 0 ? (
                <ol className="max-h-32 space-y-1 overflow-y-auto text-xs text-danger">
                  {preview.invalidRows.slice(0, 8).map((item) => (
                    <li key={`${item.rowNumber}-${item.reason}`}>
                      Row {item.rowNumber}: {item.reason}
                    </li>
                  ))}
                </ol>
              ) : (
                <Badge variant="success">No validation errors</Badge>
              )}
            </div>
          ) : null}
        </div>
      </RightDrawer>
    </div>
  );
}
