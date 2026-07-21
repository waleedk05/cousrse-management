"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw, Save } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  EmptyState,
  SectionHeader,
} from "@/components/ui";
import {
  resetAttendanceAction,
  upsertAttendanceAction,
} from "@/app/(dashboard)/management-actions";
import {
  showErrorToast,
  showSuccessToast,
  showUndoToast,
} from "@/components/ui/feedback/toast-presets";

const STATUS_OPTIONS = ["Present", "Absent", "Late", "Excused"];

export function AttendanceModule({ sessions, selectedSessionId, attendanceData }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [rows, setRows] = useState(attendanceData?.studentAttendance || []);

  const summary = attendanceData?.summary || {
    total: 0,
    present: 0,
    absent: 0,
    attendanceRate: 0,
  };

  const selectedSession = useMemo(
    () => sessions.find((item) => item.id === selectedSessionId) || null,
    [selectedSessionId, sessions],
  );

  const onSessionChange = (sessionId) => {
    const params = new URLSearchParams();
    if (sessionId) params.set("sessionId", sessionId);
    router.push(`/attendance?${params.toString()}`);
  };

  const markAllPresent = () => {
    setRows((prev) => prev.map((item) => ({ ...item, status: "Present" })));
  };

  const onSave = () => {
    if (!selectedSessionId) return;

    startTransition(async () => {
      const payload = rows.map((item) => ({
        studentId: item.studentId,
        status: item.status,
        remarks: item.remarks || "",
      }));

      const result = await upsertAttendanceAction(selectedSessionId, payload);
      if (!result.success) {
        showErrorToast("Failed to save attendance", result.error.message);
        return;
      }

      showSuccessToast("Attendance updated");
      setRows(result.data.studentAttendance);
      router.refresh();
    });
  };

  const onReset = () => {
    if (!selectedSessionId) return;

    const previous = rows;
    startTransition(async () => {
      const result = await resetAttendanceAction(selectedSessionId);
      if (!result.success) {
        showErrorToast("Failed to reset attendance", result.error.message);
        return;
      }

      setRows(result.data.studentAttendance);
      showSuccessToast("Attendance reset");
      showUndoToast("Attendance cleared", async () => {
        await upsertAttendanceAction(
          selectedSessionId,
          previous.map((item) => ({
            studentId: item.studentId,
            status: item.status,
            remarks: item.remarks || "",
          })),
        );
        router.refresh();
      });
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <SectionHeader
            title="Attendance"
            subtitle="Track session participation and maintain attendance history"
          />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <select
              className="h-10 rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
              value={selectedSessionId || ""}
              onChange={(event) => onSessionChange(event.target.value)}
            >
              <option value="">Select Session</option>
              {sessions.map((session) => (
                <option key={session.id} value={session.id}>
                  {session.title}
                </option>
              ))}
            </select>
            <Button
              variant="outline"
              onClick={markAllPresent}
              disabled={!selectedSessionId}
            >
              Mark All Present
            </Button>
            <div className="flex gap-2 sm:ml-auto">
              <Button
                variant="outline"
                icon={RotateCcw}
                onClick={onReset}
                disabled={!selectedSessionId || isPending}
              >
                Reset
              </Button>
              <Button
                icon={Save}
                onClick={onSave}
                disabled={!selectedSessionId}
                loading={isPending}
              >
                Save
              </Button>
            </div>
          </div>

          {selectedSession ? (
            <div className="rounded-md border border-border bg-muted/30 p-3 text-sm">
              <p className="font-medium text-heading">{selectedSession.title}</p>
              <p className="text-muted-foreground">
                {selectedSession.startTime
                  ? new Date(selectedSession.startTime).toLocaleString()
                  : "--"}
              </p>
            </div>
          ) : null}

          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Card className="p-3">
              <p className="text-xs text-muted-foreground">Total</p>
              <p className="text-lg font-semibold text-heading">{summary.total}</p>
            </Card>
            <Card className="p-3">
              <p className="text-xs text-muted-foreground">Present</p>
              <p className="text-lg font-semibold text-heading">{summary.present}</p>
            </Card>
            <Card className="p-3">
              <p className="text-xs text-muted-foreground">Absent</p>
              <p className="text-lg font-semibold text-heading">{summary.absent}</p>
            </Card>
            <Card className="p-3">
              <p className="text-xs text-muted-foreground">Rate</p>
              <p className="text-lg font-semibold text-heading">
                {summary.attendanceRate}%
              </p>
            </Card>
          </div>

          {rows.length === 0 ? (
            <EmptyState
              title="No students available"
              description="Create students first, then mark attendance."
            />
          ) : (
            <div className="overflow-x-auto rounded-md border border-border">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr className="bg-muted/40 text-left text-label uppercase text-muted-foreground">
                    <th className="px-3 py-3">Student</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, index) => (
                    <tr key={row.studentId} className="border-t border-border/70">
                      <td className="px-3 py-3">
                        <p className="text-sm font-medium text-heading">{row.fullName}</p>
                        <p className="text-xs text-muted-foreground">#{row.rollNumber}</p>
                      </td>
                      <td className="px-3 py-3">
                        <select
                          className="h-9 rounded-[var(--radius-md)] border border-input bg-surface px-2 text-sm"
                          value={row.status}
                          onChange={(event) => {
                            const status = event.target.value;
                            setRows((prev) =>
                              prev.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, status } : item,
                              ),
                            );
                          }}
                        >
                          {STATUS_OPTIONS.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-3 py-3">
                        <input
                          className="h-9 w-full rounded-[var(--radius-md)] border border-input bg-surface px-2 text-sm"
                          value={row.remarks || ""}
                          onChange={(event) => {
                            const remarks = event.target.value;
                            setRows((prev) =>
                              prev.map((item, itemIndex) =>
                                itemIndex === index ? { ...item, remarks } : item,
                              ),
                            );
                          }}
                          placeholder="Optional note"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Badge variant="primary">
              Present and Late count toward attendance rate.
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
