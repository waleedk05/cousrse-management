"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Archive, Pin, Plus, Trash2 } from "lucide-react";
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
  SearchInput,
  SectionHeader,
  TextArea,
} from "@/components/ui";
import {
  archiveAnnouncementAction,
  createAnnouncementAction,
  deleteAnnouncementAction,
  updateAnnouncementAction,
} from "@/app/(dashboard)/management-actions";
import { showErrorToast, showSuccessToast } from "@/components/ui/feedback/toast-presets";

const PRIORITY_OPTIONS = ["Normal", "Important", "Urgent"];

export function AnnouncementsModule({ data, query }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deletingId, setDeletingId] = useState("");
  const [draft, setDraft] = useState({ priority: "Normal", isPinned: false });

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
    router.push(`/announcements?${params.toString()}`);
  };

  const onSave = () => {
    startTransition(async () => {
      const result = editing
        ? await updateAnnouncementAction(editing.id, draft)
        : await createAnnouncementAction(draft);

      if (!result.success) {
        showErrorToast("Failed to save announcement", result.error.message);
        return;
      }

      showSuccessToast(editing ? "Announcement updated" : "Announcement created");
      setIsDrawerOpen(false);
      setEditing(null);
      setDraft({ priority: "Normal", isPinned: false });
      router.refresh();
    });
  };

  const onArchive = (id) => {
    startTransition(async () => {
      const result = await archiveAnnouncementAction(id);
      if (!result.success) {
        showErrorToast("Failed to archive announcement", result.error.message);
        return;
      }
      showSuccessToast("Announcement archived");
      router.refresh();
    });
  };

  const onDelete = () => {
    startTransition(async () => {
      const result = await deleteAnnouncementAction(deletingId);
      if (!result.success) {
        showErrorToast("Failed to delete announcement", result.error.message);
        return;
      }
      showSuccessToast("Announcement deleted");
      setIsDeleteOpen(false);
      setDeletingId("");
      router.refresh();
    });
  };

  return (
    <Card>
      <CardHeader>
        <SectionHeader
          title="Announcements"
          subtitle="Broadcast updates, alerts, and notices"
          action={
            <Button
              icon={Plus}
              onClick={() => {
                setEditing(null);
                setDraft({ priority: "Normal", isPinned: false });
                setIsDrawerOpen(true);
              }}
            >
              New Announcement
            </Button>
          }
        />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row">
          <SearchInput
            placeholder="Search title or content"
            defaultValue={query.search || ""}
            onKeyDown={(event) => {
              if (event.key === "Enter")
                onQueryChange({ search: event.currentTarget.value, page: 1 });
            }}
          />
          <select
            className="h-10 rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
            value={query.priority || "all"}
            onChange={(event) => onQueryChange({ priority: event.target.value, page: 1 })}
          >
            <option value="all">All Priorities</option>
            {PRIORITY_OPTIONS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {data.rows.length === 0 ? (
          <EmptyState
            title="No announcements found"
            description="Create an announcement to communicate with students."
          />
        ) : (
          <>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {data.rows.map((row) => (
                <article
                  key={row.id}
                  className="rounded-md border border-border bg-background p-4"
                >
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-heading">{row.title}</p>
                      <div className="flex items-center gap-2">
                        <Badge>{row.priority}</Badge>
                        {row.isPinned ? <Badge variant="primary">Pinned</Badge> : null}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {row.publishedAt
                        ? new Date(row.publishedAt).toLocaleDateString()
                        : "--"}
                    </p>
                  </div>
                  <p className="mb-3 text-sm text-muted-foreground">{row.content}</p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditing(row);
                        setDraft({
                          title: row.title,
                          content: row.content,
                          priority: row.priority,
                          isPinned: Boolean(row.isPinned),
                        });
                        setIsDrawerOpen(true);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={Archive}
                      onClick={() => onArchive(row.id)}
                    >
                      Archive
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
                </article>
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
        title={editing ? "Edit Announcement" : "New Announcement"}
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
          <FieldWrapper label="Content" required>
            <TextArea
              value={draft.content || ""}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, content: event.target.value }))
              }
            />
          </FieldWrapper>
          <FieldWrapper label="Priority">
            <select
              className="h-10 w-full rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
              value={draft.priority || "Normal"}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, priority: event.target.value }))
              }
            >
              {PRIORITY_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </FieldWrapper>
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={Boolean(draft.isPinned)}
              onChange={(event) =>
                setDraft((prev) => ({ ...prev, isPinned: event.target.checked }))
              }
            />
            <span className="inline-flex items-center gap-1 text-muted-foreground">
              <Pin className="h-4 w-4" /> Pin this announcement
            </span>
          </label>
          <Button loading={isPending} onClick={onSave} className="w-full">
            {editing ? "Save Changes" : "Publish Announcement"}
          </Button>
        </div>
      </RightDrawer>

      <DeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Announcement"
        message="Delete this announcement permanently?"
        onDelete={onDelete}
      />
    </Card>
  );
}
