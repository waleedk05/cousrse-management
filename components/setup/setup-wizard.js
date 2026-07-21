"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { CheckCircle2, Sparkles, Upload } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Collapsible,
  DataTable,
  EmptyState,
  Input,
  PageHeader,
  SearchInput,
  SectionHeader,
  TextArea,
} from "@/components/ui";
import { WORKING_DAYS } from "@/db/helpers/constants";
import { SETUP_STEPS, DEFAULT_WIZARD_VALUES } from "@/components/setup/setup-constants";
import {
  completeSetupAction,
  generateWeekScheduleAction,
  getReviewDataAction,
  importStudentsAction,
  saveBreakSettingsAction,
  saveCourseInfoAction,
  saveDraftAction,
  saveInitialScheduleAction,
  saveInstructorsAction,
  saveSchoolInfoAction,
  saveWorkingScheduleAction,
} from "@/app/setup/actions";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";

const stepTransition = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.24 },
};

function mergeInitialValues(initialState) {
  return {
    ...DEFAULT_WIZARD_VALUES,
    ...(initialState?.draft || {}),
  };
}

export function SetupWizard({ initialState, canEdit = false }) {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(initialState?.currentStep || 1);
  const [values, setValues] = useState(() => mergeInitialValues(initialState));
  const [reviewData, setReviewData] = useState(null);
  const [instructorsDirty, setInstructorsDirty] = useState(false);
  const [isPending, startTransition] = useTransition();

  const stepProgress = Math.round((currentStep / SETUP_STEPS.length) * 100);
  const isLastStep = currentStep === SETUP_STEPS.length;

  const schoolForm = useForm({ defaultValues: values.schoolInfo });
  const courseForm = useForm({ defaultValues: values.courseInfo });
  const scheduleForm = useForm({ defaultValues: values.workingSchedule });
  const breakForm = useForm({ defaultValues: values.breakSettings });
  const studentsForm = useForm({ defaultValues: values.studentsImport });
  const initialScheduleForm = useForm({ defaultValues: values.initialSchedule });
  const watchedWorkingDays =
    useWatch({ control: scheduleForm.control, name: "workingDays" }) || [];
  const watchedEvents =
    useWatch({ control: initialScheduleForm.control, name: "events" }) || [];

  const stepMeta = useMemo(
    () => SETUP_STEPS.find((step) => step.id === currentStep) || SETUP_STEPS[0],
    [currentStep],
  );

  const hasUnsavedChanges = useMemo(() => {
    if (currentStep === 2) return schoolForm.formState.isDirty;
    if (currentStep === 3) return courseForm.formState.isDirty;
    if (currentStep === 4) return scheduleForm.formState.isDirty;
    if (currentStep === 5) return breakForm.formState.isDirty;
    if (currentStep === 6) return instructorsDirty;
    if (currentStep === 7) return studentsForm.formState.isDirty;
    if (currentStep === 8) return initialScheduleForm.formState.isDirty;
    return false;
  }, [
    currentStep,
    schoolForm.formState.isDirty,
    courseForm.formState.isDirty,
    scheduleForm.formState.isDirty,
    breakForm.formState.isDirty,
    instructorsDirty,
    studentsForm.formState.isDirty,
    initialScheduleForm.formState.isDirty,
  ]);

  useUnsavedChanges(
    hasUnsavedChanges,
    "You have unsaved setup changes. Leave this page?",
  );

  const persistDraft = (step, payload) => {
    startTransition(async () => {
      await saveDraftAction(step, payload);
    });
  };

  const updateLocalValue = (key, payload) => {
    setValues((prev) => ({
      ...prev,
      [key]: payload,
    }));
  };

  const goToStep = (stepId, { skipDirtyCheck = false } = {}) => {
    if (stepId < 1 || stepId > SETUP_STEPS.length) return;
    if (stepId !== currentStep && hasUnsavedChanges && !skipDirtyCheck) {
      const shouldProceed = window.confirm(
        "You have unsaved changes. Continue without saving?",
      );
      if (!shouldProceed) return;
    }
    setCurrentStep(stepId);
    persistDraft(stepId, { _meta: { currentStep: stepId } });
  };

  const nextStep = (options) =>
    goToStep(Math.min(currentStep + 1, SETUP_STEPS.length), options);
  const prevStep = () => goToStep(Math.max(currentStep - 1, 1));

  const onSaveSchoolInfo = schoolForm.handleSubmit((data) => {
    startTransition(async () => {
      const result = await saveSchoolInfoAction(data);
      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      updateLocalValue("schoolInfo", data);
      schoolForm.reset(data);
      persistDraft(2, { schoolInfo: data });
      toast.success("School information saved");
      nextStep({ skipDirtyCheck: true });
    });
  });

  const onSaveCourseInfo = courseForm.handleSubmit((data) => {
    startTransition(async () => {
      const result = await saveCourseInfoAction(data);
      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      updateLocalValue("courseInfo", data);
      courseForm.reset(data);
      persistDraft(3, { courseInfo: data });
      toast.success("Course information saved");
      nextStep({ skipDirtyCheck: true });
    });
  });

  const onSaveWorkingSchedule = scheduleForm.handleSubmit((data) => {
    startTransition(async () => {
      const result = await saveWorkingScheduleAction(data);
      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      updateLocalValue("workingSchedule", data);
      scheduleForm.reset(data);
      persistDraft(4, { workingSchedule: data });
      toast.success("Working schedule saved");
      nextStep({ skipDirtyCheck: true });
    });
  });

  const onSaveBreakSettings = breakForm.handleSubmit((data) => {
    startTransition(async () => {
      const result = await saveBreakSettingsAction(data);
      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      updateLocalValue("breakSettings", data);
      breakForm.reset(data);
      persistDraft(5, { breakSettings: data });
      toast.success("Break settings saved");
      nextStep({ skipDirtyCheck: true });
    });
  });

  const onSaveInstructors = () => {
    startTransition(async () => {
      const filtered = (values.instructors || []).filter((entry) => entry.name?.trim());
      const result = await saveInstructorsAction(filtered);
      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      persistDraft(6, { instructors: filtered });
      setInstructorsDirty(false);
      toast.success("Instructors saved");
      nextStep({ skipDirtyCheck: true });
    });
  };

  const onImportStudents = studentsForm.handleSubmit((data) => {
    startTransition(async () => {
      const result = await importStudentsAction(data.csvText || "");
      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      const nextValue = {
        ...data,
        summary: result.data,
        preview: result.data.preview,
      };

      updateLocalValue("studentsImport", nextValue);
      studentsForm.reset(nextValue);
      persistDraft(7, { studentsImport: nextValue });
      toast.success("Students imported");
    });
  });

  const onSaveInitialSchedule = initialScheduleForm.handleSubmit((data) => {
    startTransition(async () => {
      const result = await saveInitialScheduleAction(data.events || []);
      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      updateLocalValue("initialSchedule", data);
      initialScheduleForm.reset(data);
      persistDraft(8, { initialSchedule: data });
      toast.success("Initial schedule saved");
      nextStep({ skipDirtyCheck: true });
    });
  });

  const onGenerateSchedule = () => {
    startTransition(async () => {
      const payload = {
        ...values.workingSchedule,
        ...values.breakSettings,
        ...values.courseInfo,
      };

      const result = await generateWeekScheduleAction(payload);
      if (!result.success) {
        toast.error(result.error.message);
        return;
      }

      const nextEvents = result.data.events;
      const nextValue = { events: nextEvents };
      updateLocalValue("initialSchedule", nextValue);
      initialScheduleForm.setValue("events", nextEvents, { shouldDirty: true });
      toast.success("Week schedule generated");
    });
  };

  const loadReview = () => {
    startTransition(async () => {
      const result = await getReviewDataAction();
      if (!result.success) {
        toast.error(result.error.message);
        return;
      }
      setReviewData(result.data);
    });
  };

  const completeSetup = () => {
    startTransition(async () => {
      const result = await completeSetupAction();
      if (!result.success) {
        toast.error(result.error.message);
        return;
      }
      toast.success("Setup completed. Redirecting to dashboard...");
      router.push("/dashboard");
      router.refresh();
    });
  };

  const stepContent = {
    1: (
      <Card>
        <CardContent className="space-y-6 py-8">
          <p className="text-body-lg text-muted-foreground">
            Welcome to the AI Bootcamp Management System setup wizard. This guided flow
            configures your school, course, schedule templates, instructors, and initial
            student import.
          </p>
          <div className="flex items-center gap-3">
            <Button icon={Sparkles} onClick={nextStep}>
              Start Setup
            </Button>
            {canEdit ? <Badge variant="secondary">Edit Mode</Badge> : null}
          </div>
        </CardContent>
      </Card>
    ),
    2: (
      <form onSubmit={onSaveSchoolInfo} className="space-y-4">
        <Card>
          <CardContent className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-2">
            <Input
              placeholder="School Name"
              {...schoolForm.register("schoolName", { required: true })}
            />
            <Input placeholder="School Phone" {...schoolForm.register("schoolPhone")} />
            <Input
              placeholder="School Email"
              type="email"
              {...schoolForm.register("schoolEmail")}
            />
            <Input
              placeholder="Logo URL (placeholder)"
              {...schoolForm.register("logo")}
            />
            <div className="sm:col-span-2">
              <TextArea
                placeholder="School Address"
                {...schoolForm.register("schoolAddress")}
              />
            </div>
          </CardContent>
        </Card>
      </form>
    ),
    3: (
      <form onSubmit={onSaveCourseInfo} className="space-y-4">
        <Card>
          <CardContent className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-2">
            <Input
              placeholder="Course Name"
              {...courseForm.register("courseName", { required: true })}
            />
            <Input
              type="number"
              placeholder="Planned Hours"
              {...courseForm.register("plannedHours")}
            />
            <Input type="date" {...courseForm.register("startDate")} />
            <Input type="date" {...courseForm.register("endDate")} />
            <div className="sm:col-span-2">
              <TextArea
                placeholder="Course Description"
                {...courseForm.register("description")}
              />
            </div>
          </CardContent>
        </Card>
      </form>
    ),
    4: (
      <form onSubmit={onSaveWorkingSchedule} className="space-y-4">
        <Card>
          <CardContent className="space-y-5 py-6">
            <SectionHeader title="Working Days" subtitle="Select your operating days" />
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {WORKING_DAYS.map((day) => {
                const selected = watchedWorkingDays.includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    className={`rounded-md border px-3 py-2 text-sm ${selected ? "border-primary bg-primary/10 text-primary" : "border-border"}`}
                    onClick={() => {
                      const existing = scheduleForm.getValues("workingDays") || [];
                      const next = existing.includes(day)
                        ? existing.filter((item) => item !== day)
                        : [...existing, day];
                      scheduleForm.setValue("workingDays", next, {
                        shouldDirty: true,
                      });
                      updateLocalValue("workingSchedule", {
                        ...values.workingSchedule,
                        workingDays: next,
                      });
                      persistDraft(4, {
                        workingSchedule: { ...values.workingSchedule, workingDays: next },
                      });
                    }}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input type="time" {...scheduleForm.register("dayStart")} />
              <Input type="time" {...scheduleForm.register("dayEnd")} />
              <Input
                type="number"
                placeholder="Default Session Length"
                {...scheduleForm.register("defaultSessionLength")}
              />
            </div>
          </CardContent>
        </Card>
      </form>
    ),
    5: (
      <form onSubmit={onSaveBreakSettings} className="space-y-4">
        <Card>
          <CardContent className="grid grid-cols-1 gap-4 py-6 sm:grid-cols-3">
            <Input
              type="number"
              placeholder="Break Duration"
              {...breakForm.register("defaultBreakLength")}
            />
            <Input
              type="number"
              placeholder="Lunch Duration"
              {...breakForm.register("lunchDuration")}
            />
            <Input
              type="number"
              placeholder="Prayer Break Duration"
              {...breakForm.register("prayerBreakDuration")}
            />
          </CardContent>
        </Card>
      </form>
    ),
    6: (
      <Card>
        <CardContent className="space-y-4 py-6">
          {(values.instructors || []).map((instructor, index) => (
            <div
              key={index}
              className="grid grid-cols-1 gap-3 rounded-md border border-border p-3 sm:grid-cols-4"
            >
              <Input
                placeholder="Name"
                value={instructor.name}
                onChange={(event) => {
                  const next = [...values.instructors];
                  next[index] = { ...next[index], name: event.target.value };
                  updateLocalValue("instructors", next);
                  setInstructorsDirty(true);
                  persistDraft(6, { instructors: next });
                }}
              />
              <Input
                placeholder="Email"
                value={instructor.email}
                onChange={(event) => {
                  const next = [...values.instructors];
                  next[index] = { ...next[index], email: event.target.value };
                  updateLocalValue("instructors", next);
                  setInstructorsDirty(true);
                  persistDraft(6, { instructors: next });
                }}
              />
              <Input
                placeholder="Phone"
                value={instructor.phone}
                onChange={(event) => {
                  const next = [...values.instructors];
                  next[index] = { ...next[index], phone: event.target.value };
                  updateLocalValue("instructors", next);
                  setInstructorsDirty(true);
                  persistDraft(6, { instructors: next });
                }}
              />
              <Input
                placeholder="Role"
                value={instructor.role}
                onChange={(event) => {
                  const next = [...values.instructors];
                  next[index] = { ...next[index], role: event.target.value };
                  updateLocalValue("instructors", next);
                  setInstructorsDirty(true);
                  persistDraft(6, { instructors: next });
                }}
              />
            </div>
          ))}

          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => {
                const next = [
                  ...values.instructors,
                  { name: "", email: "", phone: "", role: "" },
                ];
                updateLocalValue("instructors", next);
                setInstructorsDirty(true);
                persistDraft(6, { instructors: next });
              }}
            >
              Add Instructor
            </Button>
            <Button onClick={onSaveInstructors}>Save Instructors</Button>
          </div>
        </CardContent>
      </Card>
    ),
    7: (
      <form onSubmit={onImportStudents} className="space-y-4">
        <Card>
          <CardContent className="space-y-4 py-6">
            <div className="rounded-lg border border-dashed border-border bg-muted/30 p-5 text-center">
              <Upload className="mx-auto h-6 w-6 text-muted-foreground" />
              <p className="mt-2 text-sm text-muted-foreground">
                Paste CSV content or upload parser-ready CSV text.
              </p>
            </div>
            <TextArea
              placeholder="rollNumber,fullName,email,phone,parentPhone,school,className,status,notes"
              {...studentsForm.register("csvText", { required: true })}
            />
            <div className="flex items-center gap-2">
              <Button type="submit">Import Students</Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const template =
                    "rollNumber,fullName,email,phone,parentPhone,school,className,status,notes\n";
                  navigator.clipboard.writeText(template);
                  toast.success("CSV template copied");
                }}
              >
                Copy Template
              </Button>
            </div>

            {values.studentsImport?.summary ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <Badge>Total: {values.studentsImport.summary.total}</Badge>
                <Badge variant="success">
                  Success: {values.studentsImport.summary.successful}
                </Badge>
                <Badge variant="danger">
                  Failed: {values.studentsImport.summary.failed}
                </Badge>
                <Badge>Dup(File): {values.studentsImport.summary.duplicatesInFile}</Badge>
                <Badge>
                  Dup(DB): {values.studentsImport.summary.duplicatesInDatabase}
                </Badge>
              </div>
            ) : null}

            {values.studentsImport?.preview?.length > 0 ? (
              <DataTable
                columns={[
                  { key: "rollNumber", label: "Roll Number" },
                  { key: "fullName", label: "Full Name" },
                  { key: "email", label: "Email" },
                ]}
                rows={values.studentsImport.preview}
                title="CSV Preview"
                subtitle="First 10 rows from import payload"
              />
            ) : null}
          </CardContent>
        </Card>
      </form>
    ),
    8: (
      <form onSubmit={onSaveInitialSchedule} className="space-y-4">
        <Card>
          <CardContent className="space-y-4 py-6">
            <div className="flex flex-wrap gap-2">
              <Button type="button" variant="secondary" onClick={onGenerateSchedule}>
                Generate Week Schedule
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const existing = initialScheduleForm.getValues("events") || [];
                  const next = [
                    ...existing,
                    {
                      date: values.courseInfo?.startDate || "",
                      startTime: "09:00",
                      endTime: "10:00",
                      title: "Custom Event",
                      type: "Custom Event",
                      room: "",
                      description: "",
                      color: "#0f4c81",
                    },
                  ];
                  initialScheduleForm.setValue("events", next, { shouldDirty: true });
                  updateLocalValue("initialSchedule", { events: next });
                  persistDraft(8, { initialSchedule: { events: next } });
                }}
              >
                Add Event
              </Button>
            </div>

            {watchedEvents.length === 0 ? (
              <EmptyState
                title="No schedule events yet"
                description="Generate a weekly schedule or add custom events manually."
              />
            ) : (
              <div className="space-y-3">
                {watchedEvents.map((event, index) => (
                  <div
                    key={index}
                    className="grid grid-cols-1 gap-2 rounded-md border border-border p-3 sm:grid-cols-6"
                  >
                    <Input
                      type="date"
                      value={event.date}
                      onChange={(e) => {
                        const next = [...initialScheduleForm.getValues("events")];
                        next[index] = { ...next[index], date: e.target.value };
                        initialScheduleForm.setValue("events", next, {
                          shouldDirty: true,
                        });
                        updateLocalValue("initialSchedule", { events: next });
                        persistDraft(8, { initialSchedule: { events: next } });
                      }}
                    />
                    <Input
                      type="time"
                      value={event.startTime}
                      onChange={(e) => {
                        const next = [...initialScheduleForm.getValues("events")];
                        next[index] = { ...next[index], startTime: e.target.value };
                        initialScheduleForm.setValue("events", next, {
                          shouldDirty: true,
                        });
                        updateLocalValue("initialSchedule", { events: next });
                        persistDraft(8, { initialSchedule: { events: next } });
                      }}
                    />
                    <Input
                      type="time"
                      value={event.endTime}
                      onChange={(e) => {
                        const next = [...initialScheduleForm.getValues("events")];
                        next[index] = { ...next[index], endTime: e.target.value };
                        initialScheduleForm.setValue("events", next, {
                          shouldDirty: true,
                        });
                        updateLocalValue("initialSchedule", { events: next });
                        persistDraft(8, { initialSchedule: { events: next } });
                      }}
                    />
                    <SearchInput
                      placeholder="Title"
                      value={event.title}
                      onChange={(e) => {
                        const next = [...initialScheduleForm.getValues("events")];
                        next[index] = { ...next[index], title: e.target.value };
                        initialScheduleForm.setValue("events", next, {
                          shouldDirty: true,
                        });
                        updateLocalValue("initialSchedule", { events: next });
                        persistDraft(8, { initialSchedule: { events: next } });
                      }}
                    />
                    <Input
                      placeholder="Type"
                      value={event.type}
                      onChange={(e) => {
                        const next = [...initialScheduleForm.getValues("events")];
                        next[index] = { ...next[index], type: e.target.value };
                        initialScheduleForm.setValue("events", next, {
                          shouldDirty: true,
                        });
                        updateLocalValue("initialSchedule", { events: next });
                        persistDraft(8, { initialSchedule: { events: next } });
                      }}
                    />
                    <Button
                      type="button"
                      variant="danger"
                      onClick={() => {
                        const next = [...initialScheduleForm.getValues("events")];
                        next.splice(index, 1);
                        initialScheduleForm.setValue("events", next, {
                          shouldDirty: true,
                        });
                        updateLocalValue("initialSchedule", { events: next });
                        persistDraft(8, { initialSchedule: { events: next } });
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </form>
    ),
    9: (
      <Card>
        <CardHeader>
          <SectionHeader
            title="Review Setup"
            subtitle="Confirm all setup sections before completion"
            action={
              <Button variant="outline" onClick={loadReview}>
                Refresh Summary
              </Button>
            }
          />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <Collapsible title="School Information">
              <pre className="overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
                {JSON.stringify(values.schoolInfo, null, 2)}
              </pre>
            </Collapsible>
            <Collapsible title="Course Information">
              <pre className="overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
                {JSON.stringify(values.courseInfo, null, 2)}
              </pre>
            </Collapsible>
            <Collapsible title="Working and Break Settings">
              <pre className="overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
                {JSON.stringify(
                  { ...values.workingSchedule, ...values.breakSettings },
                  null,
                  2,
                )}
              </pre>
            </Collapsible>
            <Collapsible title="Instructors">
              <pre className="overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
                {JSON.stringify(values.instructors, null, 2)}
              </pre>
            </Collapsible>
            <Collapsible title="Students Import Summary">
              <pre className="overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
                {JSON.stringify(values.studentsImport.summary || {}, null, 2)}
              </pre>
            </Collapsible>
            <Collapsible title="Initial Events">
              <pre className="overflow-auto whitespace-pre-wrap text-xs text-muted-foreground">
                {JSON.stringify(values.initialSchedule.events || [], null, 2)}
              </pre>
            </Collapsible>
          </div>

          {reviewData ? (
            <div className="rounded-md border border-border bg-muted/30 p-3 text-sm text-muted-foreground">
              Snapshot: {reviewData.studentsCount} students,{" "}
              {reviewData.instructors?.length || 0} instructors,{" "}
              {reviewData.schedulesCount} schedule events.
            </div>
          ) : null}

          <div className="flex gap-2">
            <Button onClick={completeSetup}>Complete Setup</Button>
            <Button variant="outline" onClick={() => goToStep(2)}>
              Edit Steps
            </Button>
          </div>
        </CardContent>
      </Card>
    ),
    10: (
      <Card>
        <CardContent className="space-y-6 py-10 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success/15"
          >
            <CheckCircle2 className="h-8 w-8 text-success" />
          </motion.div>
          <h2 className="text-2xl font-semibold text-heading">Setup Complete</h2>
          <p className="text-muted-foreground">
            Your workspace is configured. Continue to dashboard.
          </p>
          <div>
            <Button onClick={completeSetup}>Go to Dashboard</Button>
          </div>
        </CardContent>
      </Card>
    ),
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Setup Wizard"
        description="First-time onboarding for AI Bootcamp Management System"
        actions={<Badge>{stepProgress}% Complete</Badge>}
      />

      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <motion.div
          className="h-full bg-primary"
          animate={{ width: `${stepProgress}%` }}
          transition={{ duration: 0.25 }}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[260px_1fr]">
        <aside className="rounded-[var(--radius-lg)] border border-border bg-card p-4">
          <ol className="space-y-2">
            {SETUP_STEPS.map((step) => (
              <li key={step.id}>
                <button
                  type="button"
                  className={`w-full rounded-md px-3 py-2 text-left text-sm transition-colors ${currentStep === step.id ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`}
                  onClick={() => goToStep(step.id)}
                >
                  {step.id}. {step.title}
                </button>
              </li>
            ))}
          </ol>
        </aside>

        <div className="space-y-4">
          <SectionHeader title={`Step ${stepMeta.id}: ${stepMeta.title}`} />

          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={stepTransition.initial}
              animate={stepTransition.animate}
              exit={stepTransition.exit}
              transition={stepTransition.transition}
            >
              {stepContent[currentStep]}
            </motion.div>
          </AnimatePresence>

          <div className="flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={prevStep}
              disabled={currentStep === 1 || isPending}
            >
              Back
            </Button>

            <div className="flex gap-2">
              {currentStep >= 2 && currentStep <= 5 ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    const stepValues = {
                      2: schoolForm.getValues(),
                      3: courseForm.getValues(),
                      4: scheduleForm.getValues(),
                      5: breakForm.getValues(),
                    };

                    const keyMap = {
                      2: "schoolInfo",
                      3: "courseInfo",
                      4: "workingSchedule",
                      5: "breakSettings",
                    };

                    const key = keyMap[currentStep];
                    const payload = stepValues[currentStep];
                    updateLocalValue(key, payload);
                    persistDraft(currentStep, { [key]: payload });
                    toast.success("Progress auto-saved");
                  }}
                >
                  Save Draft
                </Button>
              ) : null}

              {currentStep === 1 ? <Button onClick={nextStep}>Start Setup</Button> : null}

              {currentStep === 2 ? (
                <Button onClick={onSaveSchoolInfo} disabled={isPending}>
                  Next
                </Button>
              ) : null}
              {currentStep === 3 ? (
                <Button onClick={onSaveCourseInfo} disabled={isPending}>
                  Next
                </Button>
              ) : null}
              {currentStep === 4 ? (
                <Button onClick={onSaveWorkingSchedule} disabled={isPending}>
                  Next
                </Button>
              ) : null}
              {currentStep === 5 ? (
                <Button onClick={onSaveBreakSettings} disabled={isPending}>
                  Next
                </Button>
              ) : null}
              {currentStep === 6 ? (
                <Button onClick={onSaveInstructors} disabled={isPending}>
                  Next
                </Button>
              ) : null}
              {currentStep === 7 ? (
                <Button onClick={nextStep} disabled={isPending}>
                  Continue
                </Button>
              ) : null}
              {currentStep === 8 ? (
                <Button onClick={onSaveInitialSchedule} disabled={isPending}>
                  Next
                </Button>
              ) : null}
              {currentStep === 9 ? (
                <Button onClick={completeSetup} disabled={isPending}>
                  Complete Setup
                </Button>
              ) : null}
              {isLastStep ? (
                <Button onClick={completeSetup}>Go to Dashboard</Button>
              ) : null}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-md border border-border bg-muted/20 p-3 text-xs text-muted-foreground">
        Leaving this flow before completion may redirect you back to setup until
        onboarding is complete.
      </div>
    </div>
  );
}
