"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  DeleteDialog,
  EmptyState,
  FieldWrapper,
  Input,
  RightDrawer,
  SectionHeader,
  TextArea,
} from "@/components/ui";
import {
  createScheduleItemAction,
  deleteScheduleItemAction,
  updateScheduleItemAction,
} from "@/app/(dashboard)/management-actions";
import { showErrorToast, showSuccessToast } from "@/components/ui/feedback/toast-presets";

const VIEW_OPTIONS = ["daily", "weekly", "monthly"];
const TYPE_OPTIONS = ["Class", "Exam", "Holiday", "Event", "Meeting"];

function todayDate() {
  return new Date().toISOString().slice(0, 10);
}

export function ScheduleModule({ items, query, courseIdFallback }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [deletingId, setDeletingId] = useState("");
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [draft, setDraft] = useState({
    type: "Class",
    color: "#0f4c81",
    date: todayDate(),
  });

  const grouped = useMemo(() => {
    const map = new Map();
    for (const item of items) {
      if (!map.has(item.date)) map.set(item.date, []);
      map.get(item.date).push(item);
    }
    return Array.from(map.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, [items]);

  const onQueryChange = (patch) => {
    const params = new URLSearchParams();
    const next = { ...query, ...patch };
    Object.entries(next).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      params.set(key, String(value));
    });
    router.push(`/schedule?${params.toString()}`);
  };

  const onSave = () => {
    const payload = {
      ...draft,
      courseId: draft.courseId || courseIdFallback,
      sortOrder: Number(draft.sortOrder || 0),
    };

    if (!payload.courseId) {
      showErrorToast(
        "No course found",
        "Complete setup and create a course before adding schedule items.",
      );
      return;
    }

    startTransition(async () => {
      const result = editing
        ? await updateScheduleItemAction(editing.id, payload)
        : await createScheduleItemAction(payload);

      if (!result.success) {
        showErrorToast("Failed to save schedule item", result.error.message);
        return;
      }

      showSuccessToast(editing ? "Schedule item updated" : "Schedule item created");
      setIsDrawerOpen(false);
      setEditing(null);
      setDraft({ type: "Class", color: "#0f4c81", date: query.date || todayDate() });
      router.refresh();
    });
  };

  const onDelete = () => {
    startTransition(async () => {
      const result = await deleteScheduleItemAction(deletingId);
      if (!result.success) {
        showErrorToast("Failed to delete schedule item", result.error.message);
        return;
      }
      showSuccessToast("Schedule item deleted");
      setIsDeleteOpen(false);
      setDeletingId("");
      router.refresh();
    });
  };

  return (
    <Card>
      <CardHeader>
        <SectionHeader
          title="Schedule"
          subtitle="Daily, weekly, and monthly planning for operations"
          action={
            <Button
              icon={Plus}
              onClick={() => {
                setEditing(null);
                setDraft({
                  type: "Class",
                  color: "#0f4c81",
                  date: query.date || todayDate(),
                });
                setIsDrawerOpen(true);
              }}
            >
              Add Item
            </Button>
          }
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <select
            className="h-10 rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
            value={query.view}
            onChange={(event) => onQueryChange({ view: event.target.value })}
          >
            {VIEW_OPTIONS.map((item) => (
              <option key={item} value={item}>
                {item[0].toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>
          <Input
            type="date"
            value={query.date}
            onChange={(event) => onQueryChange({ date: event.target.value })}
          />
        </div>

        {grouped.length === 0 ? (
          <EmptyState
            title="No schedule items"
            description="Add your first entry for this time window."
          />
        ) : (
          <div className="space-y-3">
            {grouped.map(([date, dateItems]) => (
              <section
                key={date}
                className="rounded-md border border-border bg-background p-3"
              >
                <h3 className="mb-2 text-sm font-semibold text-heading">
                  {new Date(`${date}T00:00:00`).toDateString()}
                </h3>
                <div className="space-y-2">
                  {dateItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-wrap items-center gap-2 rounded-md border border-border/70 bg-muted/20 p-2"
                    >
                      <Badge>{item.type}</Badge>
                      <p className="text-sm font-medium text-heading">{item.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {item.startTime} - {item.endTime}
                      </p>
                      <div className="ml-auto flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditing(item);
                            setDraft(item);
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
                            setDeletingId(item.id);
                            setIsDeleteOpen(true);
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}
      </CardContent>

      <RightDrawer
        open={isDrawerOpen}
        onOpenChange={setIsDrawerOpen}
        title={editing ? "Edit Schedule Item" : "Add Schedule Item"}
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
          <FieldWrapper label="Type">
            <select
              className="h-10 w-full rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
              value={draft.type || "Class"}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, type: event.target.value }))
              }
            >
              {TYPE_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </FieldWrapper>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldWrapper label="Date" required>
              <Input
                type="date"
                value={draft.date || ""}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, date: event.target.value }))
                }
              />
            </FieldWrapper>
            <FieldWrapper label="Color">
              <Input
                type="color"
                value={draft.color || "#0f4c81"}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, color: event.target.value }))
                }
              />
            </FieldWrapper>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldWrapper label="Start Time" required>
              <Input
                type="time"
                value={draft.startTime || ""}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, startTime: event.target.value }))
                }
              />
            </FieldWrapper>
            <FieldWrapper label="End Time" required>
              <Input
                type="time"
                value={draft.endTime || ""}
                onChange={(event) =>
                  setDraft((prev) => ({ ...prev, endTime: event.target.value }))
                }
              />
            </FieldWrapper>
          </div>
          <FieldWrapper label="Room">
            <Input
              value={draft.room || ""}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, room: event.target.value }))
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
          <Button loading={isPending} onClick={onSave} className="w-full">
            {editing ? "Save Changes" : "Create Item"}
          </Button>
        </div>
      </RightDrawer>

      <DeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Schedule Item"
        message="Delete this schedule item permanently?"
        onDelete={onDelete}
      />
    </Card>
  );
}
