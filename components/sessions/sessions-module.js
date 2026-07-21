"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  DeleteDialog,
  EmptyState,
  FieldWrapper,
  Input,
  RightDrawer,
  SearchInput,
  SectionHeader,
  TextArea,
} from "@/components/ui";
import {
  createSessionAction,
  deleteSessionAction,
  updateSessionAction,
} from "@/app/(dashboard)/management-actions";
import { showErrorToast, showSuccessToast } from "@/components/ui/feedback/toast-presets";

const STATUS_OPTIONS = ["Upcoming", "Active", "Completed", "Cancelled"];

function toInputDateTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60 * 1000);
  return local.toISOString().slice(0, 16);
}

function toIso(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString();
}

export function SessionsModule({ data, query, instructors, courseIdFallback }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [draft, setDraft] = useState({ status: "Upcoming" });

  const totalPages = Math.max(
    1,
    Math.ceil(data.pagination.total / data.pagination.pageSize),
  );

  const onQueryChange = (patch) => {
    const params = new URLSearchParams();
    const next = { ...query, ...patch };

    Object.entries(next).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      params.set(key, String(value));
    });

    router.push(`/sessions?${params.toString()}`);
  };

  const onSubmit = () => {
    const payload = {
      ...draft,
      courseId: draft.courseId || courseIdFallback,
      startTime: toIso(draft.startTime),
      endTime: toIso(draft.endTime),
      duration: Number(draft.duration || 0),
    };

    if (!payload.courseId) {
      showErrorToast(
        "No course found",
        "Complete setup and create a course before creating sessions.",
      );
      return;
    }

    startTransition(async () => {
      const result = editing
        ? await updateSessionAction(editing.id, payload)
        : await createSessionAction(payload);

      if (!result.success) {
        showErrorToast("Failed to save session", result.error.message);
        return;
      }

      showSuccessToast(editing ? "Session updated" : "Session created");
      setIsDrawerOpen(false);
      setEditing(null);
      setDraft({ status: "Upcoming" });
      router.refresh();
    });
  };

  const onDelete = () => {
    startTransition(async () => {
      const result = await deleteSessionAction(deletingId);
      if (!result.success) {
        showErrorToast("Failed to delete session", result.error.message);
        return;
      }
      showSuccessToast("Session deleted");
      setIsDeleteOpen(false);
      setDeletingId("");
      router.refresh();
    });
  };

  return (
    <Card>
      <CardHeader>
        <SectionHeader
          title="Sessions"
          subtitle="Plan and manage classroom session execution"
          action={
            <Button
              icon={Plus}
              onClick={() => {
                setEditing(null);
                setDraft({ status: "Upcoming" });
                setIsDrawerOpen(true);
              }}
            >
              Add Session
            </Button>
          }
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchInput
            placeholder="Search title or description"
            defaultValue={query.search || ""}
            onKeyDown={(event) => {
              if (event.key === "Enter")
                onQueryChange({ search: event.currentTarget.value, page: 1 });
            }}
          />
          <select
            className="h-10 rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
            value={query.status || "all"}
            onChange={(event) => onQueryChange({ status: event.target.value, page: 1 })}
          >
            <option value="all">All Status</option>
            {STATUS_OPTIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {data.rows.length === 0 ? (
          <EmptyState
            title="No sessions found"
            description="Create the first session to begin attendance operations."
          />
        ) : (
          <>
            <div className="hidden overflow-x-auto rounded-md border border-border md:block">
              <table className="min-w-full border-collapse">
                <thead>
                  <tr className="bg-muted/40 text-left text-label uppercase text-muted-foreground">
                    <th className="px-3 py-3">Title</th>
                    <th className="px-3 py-3">Instructor</th>
                    <th className="px-3 py-3">Timing</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row) => (
                    <tr key={row.id} className="border-t border-border/70">
                      <td className="px-3 py-3">
                        <p className="text-sm font-medium text-heading">{row.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {row.description || "--"}
                        </p>
                      </td>
                      <td className="px-3 py-3 text-sm text-muted-foreground">
                        {row.instructorName || "--"}
                      </td>
                      <td className="px-3 py-3 text-sm text-muted-foreground">
                        {new Date(row.startTime).toLocaleString()}
                        <br />
                        {new Date(row.endTime).toLocaleString()}
                      </td>
                      <td className="px-3 py-3 text-sm">{row.status}</td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              setEditing(row);
                              setDraft({
                                ...row,
                                startTime: toInputDateTime(row.startTime),
                                endTime: toInputDateTime(row.endTime),
                              });
                              setIsDrawerOpen(true);
                            }}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            icon={Trash2}
                            onClick={() => {
                              setDeletingId(row.id);
                              setIsDeleteOpen(true);
                            }}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-3 md:hidden">
              {data.rows.map((row) => (
                <div
                  key={row.id}
                  className="rounded-md border border-border bg-background p-3"
                >
                  <p className="text-sm font-medium text-heading">{row.title}</p>
                  <p className="text-xs text-muted-foreground">
                    {row.status} · {new Date(row.startTime).toLocaleString()}
                  </p>
                  <div className="mt-2 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditing(row);
                        setDraft({
                          ...row,
                          startTime: toInputDateTime(row.startTime),
                          endTime: toInputDateTime(row.endTime),
                        });
                        setIsDrawerOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => {
                        setDeletingId(row.id);
                        setIsDeleteOpen(true);
                      }}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs text-muted-foreground">
                Page {data.pagination.page} of {totalPages}
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={data.pagination.page <= 1}
                  onClick={() => onQueryChange({ page: data.pagination.page - 1 })}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={data.pagination.page >= totalPages}
                  onClick={() => onQueryChange({ page: data.pagination.page + 1 })}
                >
                  Next
                </Button>
              </div>
            </div>
          </>
        )}
      </CardContent>

      <RightDrawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        title={editing ? "Edit Session" : "Add Session"}
      >
        <div className="space-y-3">
          <FieldWrapper label="Title" required>
            <Input
              value={draft.title || ""}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, title: event.target.value }))
              }
            />
          </FieldWrapper>
          <FieldWrapper label="Description">
            <TextArea
              value={draft.description || ""}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, description: event.target.value }))
              }
            />
          </FieldWrapper>
          <FieldWrapper label="Instructor">
            <select
              className="h-10 w-full rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
              value={draft.instructorId || ""}
              onChange={(event) =>
                setDraft((prev) => ({
                  ...prev,
                  instructorId: event.target.value || null,
                }))
              }
            >
              <option value="">Unassigned</option>
              {instructors.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </FieldWrapper>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldWrapper label="Start Time" required>
              <Input
                type="datetime-local"
                value={draft.startTime || ""}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, startTime: event.target.value }))
                }
              />
            </FieldWrapper>
            <FieldWrapper label="End Time" required>
              <Input
                type="datetime-local"
                value={draft.endTime || ""}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, endTime: event.target.value }))
                }
              />
            </FieldWrapper>
          </div>
          <FieldWrapper label="Duration (minutes)">
            <Input
              type="number"
              min="0"
              value={draft.duration || 0}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, duration: event.target.value }))
              }
            />
          </FieldWrapper>
          <FieldWrapper label="Status">
            <select
              className="h-10 w-full rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
              value={draft.status || "Upcoming"}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, status: event.target.value }))
              }
            >
              {STATUS_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </FieldWrapper>
          <Button loading={isPending} onClick={onSubmit} className="w-full">
            {editing ? "Save Changes" : "Create Session"}
          </Button>
        </div>
      </RightDrawer>

      <DeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Session"
        message="Delete this session permanently?"
        onDelete={onDelete}
      />
    </Card>
  );
}
