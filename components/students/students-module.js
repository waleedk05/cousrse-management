"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Eye, Plus, Trash2 } from "lucide-react";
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
  createStudentAction,
  deleteStudentsAction,
  updateStudentAction,
} from "@/app/(dashboard)/management-actions";
import { showErrorToast, showSuccessToast } from "@/components/ui/feedback/toast-presets";

const STUDENT_STATUS_OPTIONS = ["Active", "Inactive", "Graduated", "Suspended"];

function StudentForm({ value, onChange }) {
  const data = value || {};

  return (
    <div className="space-y-3">
      <FieldWrapper label="Full Name" required>
        <Input
          value={data.fullName || ""}
          onChange={(e) => onChange({ ...data, fullName: e.target.value })}
        />
      </FieldWrapper>
      <FieldWrapper label="Roll Number" required>
        <Input
          value={data.rollNumber || ""}
          onChange={(e) => onChange({ ...data, rollNumber: e.target.value })}
        />
      </FieldWrapper>
      <FieldWrapper label="Email">
        <Input
          type="email"
          value={data.email || ""}
          onChange={(e) => onChange({ ...data, email: e.target.value })}
        />
      </FieldWrapper>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FieldWrapper label="Phone">
          <Input
            value={data.phone || ""}
            onChange={(e) => onChange({ ...data, phone: e.target.value })}
          />
        </FieldWrapper>
        <FieldWrapper label="Parent Phone">
          <Input
            value={data.parentPhone || ""}
            onChange={(e) => onChange({ ...data, parentPhone: e.target.value })}
          />
        </FieldWrapper>
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FieldWrapper label="School">
          <Input
            value={data.school || ""}
            onChange={(e) => onChange({ ...data, school: e.target.value })}
          />
        </FieldWrapper>
        <FieldWrapper label="Class">
          <Input
            value={data.className || ""}
            onChange={(e) => onChange({ ...data, className: e.target.value })}
          />
        </FieldWrapper>
      </div>
      <FieldWrapper label="Status">
        <select
          className="h-10 w-full rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
          value={data.status || "Active"}
          onChange={(e) => onChange({ ...data, status: e.target.value })}
        >
          {STUDENT_STATUS_OPTIONS.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </FieldWrapper>
      <FieldWrapper label="Notes">
        <TextArea
          value={data.notes || ""}
          onChange={(e) => onChange({ ...data, notes: e.target.value })}
        />
      </FieldWrapper>
    </div>
  );
}

function ProfilePanel({ profile }) {
  if (!profile?.student) {
    return (
      <EmptyState
        title="No student selected"
        description="Choose a student to inspect profile details."
      />
    );
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <SectionHeader
            title={profile.student.fullName}
            subtitle={`Roll #${profile.student.rollNumber}`}
          />
        </CardHeader>
        <CardContent className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-muted-foreground">Email</p>
            <p>{profile.student.email || "--"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Phone</p>
            <p>{profile.student.phone || "--"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Attendance</p>
            <p>{profile.attendancePercentage}%</p>
          </div>
          <div>
            <p className="text-muted-foreground">Sessions Attended</p>
            <p>{profile.sessionsAttended}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <SectionHeader title="Attendance History" />
        </CardHeader>
        <CardContent>
          {profile.attendanceHistory.length === 0 ? (
            <p className="text-sm text-muted-foreground">No attendance entries yet.</p>
          ) : (
            <ol className="space-y-2">
              {profile.attendanceHistory.slice(0, 10).map((item) => (
                <li
                  key={item.id}
                  className="rounded-md border border-border bg-background p-2 text-sm"
                >
                  <p className="font-medium text-heading">
                    {item.sessionTitle || "Session"}
                  </p>
                  <p className="text-muted-foreground">
                    {item.status} ·{" "}
                    {item.sessionStart
                      ? new Date(item.sessionStart).toLocaleString()
                      : "--"}
                  </p>
                </li>
              ))}
            </ol>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export function StudentsModule({ data, profile, query }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [selectedIds, setSelectedIds] = useState([]);
  const [editingStudent, setEditingStudent] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [draft, setDraft] = useState({ status: "Active" });

  const totalPages = Math.max(
    1,
    Math.ceil(data.pagination.total / data.pagination.pageSize),
  );

  const selectedCount = selectedIds.length;

  const hasRows = data.rows.length > 0;

  const onQueryChange = (patch) => {
    const params = new URLSearchParams();
    const next = {
      ...query,
      ...patch,
    };

    Object.entries(next).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      params.set(key, String(value));
    });

    router.push(`/students?${params.toString()}`);
  };

  const toggleSelected = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const allSelected = useMemo(
    () => hasRows && data.rows.every((row) => selectedIds.includes(row.id)),
    [data.rows, hasRows, selectedIds],
  );

  const onSaveStudent = () => {
    startTransition(async () => {
      const result = editingStudent
        ? await updateStudentAction(editingStudent.id, draft)
        : await createStudentAction(draft);

      if (!result.success) {
        showErrorToast("Unable to save student", result.error.message);
        return;
      }

      showSuccessToast(editingStudent ? "Student updated" : "Student created");
      setIsDrawerOpen(false);
      setEditingStudent(null);
      setDraft({ status: "Active" });
      router.refresh();
    });
  };

  const onBulkDelete = () => {
    startTransition(async () => {
      const result = await deleteStudentsAction(selectedIds);
      if (!result.success) {
        showErrorToast("Unable to delete students", result.error.message);
        return;
      }
      showSuccessToast("Students deleted", `${result.data} record(s) removed`);
      setSelectedIds([]);
      setIsDeleteOpen(false);
      router.refresh();
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader>
            <SectionHeader
              title="Students"
              subtitle="Manage enrollment, profile data, and cohort status"
              action={
                <Button
                  icon={Plus}
                  onClick={() => {
                    setEditingStudent(null);
                    setDraft({ status: "Active" });
                    setIsDrawerOpen(true);
                  }}
                >
                  Add Student
                </Button>
              }
            />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row">
              <SearchInput
                placeholder="Search by name, roll number, email, phone"
                defaultValue={query.search || ""}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    onQueryChange({ search: event.currentTarget.value, page: 1 });
                  }
                }}
              />
              <select
                className="h-10 rounded-[var(--radius-md)] border border-input bg-surface px-3 text-body-sm"
                value={query.status || "all"}
                onChange={(event) =>
                  onQueryChange({ status: event.target.value, page: 1 })
                }
              >
                <option value="all">All Status</option>
                {STUDENT_STATUS_OPTIONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {selectedCount > 0 ? (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center justify-between rounded-md border border-border bg-muted/50 px-3 py-2"
              >
                <p className="text-sm text-muted-foreground">{selectedCount} selected</p>
                <Button
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={() => setIsDeleteOpen(true)}
                >
                  Delete Selected
                </Button>
              </motion.div>
            ) : null}

            {!hasRows ? (
              <EmptyState
                title="No students found"
                description="Try adjusting filters or add your first student."
              />
            ) : (
              <>
                <div className="hidden overflow-x-auto rounded-md border border-border md:block">
                  <table className="min-w-full border-collapse">
                    <thead>
                      <tr className="bg-muted/40 text-left text-label uppercase text-muted-foreground">
                        <th className="px-3 py-3">
                          <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={() => {
                              if (allSelected) {
                                setSelectedIds([]);
                              } else {
                                setSelectedIds(data.rows.map((row) => row.id));
                              }
                            }}
                          />
                        </th>
                        <th className="px-3 py-3">Student</th>
                        <th className="px-3 py-3">Contact</th>
                        <th className="px-3 py-3">School/Class</th>
                        <th className="px-3 py-3">Status</th>
                        <th className="px-3 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.rows.map((row) => (
                        <tr
                          key={row.id}
                          className="border-t border-border/70 hover:bg-card-hover"
                        >
                          <td className="px-3 py-3">
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(row.id)}
                              onChange={() => toggleSelected(row.id)}
                            />
                          </td>
                          <td className="px-3 py-3">
                            <p className="text-sm font-medium text-heading">
                              {row.fullName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              #{row.rollNumber}
                            </p>
                          </td>
                          <td className="px-3 py-3 text-sm text-muted-foreground">
                            {row.email || "--"}
                            <br />
                            {row.phone || "--"}
                          </td>
                          <td className="px-3 py-3 text-sm text-muted-foreground">
                            {row.school || "--"}
                            <br />
                            {row.className || "--"}
                          </td>
                          <td className="px-3 py-3">
                            <Badge>{row.status}</Badge>
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                icon={Eye}
                                onClick={() =>
                                  router.push(
                                    `/students?${new URLSearchParams({ ...query, studentId: row.id }).toString()}`,
                                  )
                                }
                              >
                                View
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => {
                                  setEditingStudent(row);
                                  setDraft(row);
                                  setIsDrawerOpen(true);
                                }}
                              >
                                Edit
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
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-medium text-heading">
                            {row.fullName}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            #{row.rollNumber}
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          checked={selectedIds.includes(row.id)}
                          onChange={() => toggleSelected(row.id)}
                        />
                      </div>
                      <p className="mt-2 text-xs text-muted-foreground">
                        {row.email || "--"} · {row.phone || "--"}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <Badge>{row.status}</Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingStudent(row);
                            setDraft(row);
                            setIsDrawerOpen(true);
                          }}
                        >
                          Edit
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
        </Card>

        <ProfilePanel profile={profile} />
      </div>

      <RightDrawer
        open={isDrawerOpen}
        onOpenChange={(value) => {
          setIsDrawerOpen(value);
          if (!value) setEditingStudent(null);
        }}
        title={editingStudent ? "Edit Student" : "Add Student"}
      >
        <div className="space-y-4">
          <StudentForm value={draft} onChange={setDraft} />
          <Button onClick={onSaveStudent} loading={isPending} className="w-full">
            {editingStudent ? "Save Changes" : "Create Student"}
          </Button>
        </div>
      </RightDrawer>

      <DeleteDialog
        open={isDeleteOpen}
        onOpenChange={setIsDeleteOpen}
        title="Delete Students"
        message={`Delete ${selectedCount} selected student(s)? This action cannot be undone.`}
        onDelete={onBulkDelete}
      />
    </div>
  );
}
