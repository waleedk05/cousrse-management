"use client";

import { useMemo, useState, useTransition } from "react";
import { Save } from "lucide-react";
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  Input,
  PageHeader,
  SectionHeader,
  showErrorToast,
  showSuccessToast,
} from "@/components/ui";
import { WORKING_DAYS } from "@/db/helpers/constants";
import { saveAppSettingsAction } from "@/app/(dashboard)/settings-actions";
import { useUnsavedChanges } from "@/hooks/use-unsaved-changes";

const TIMEZONE_OPTIONS = [
  "UTC",
  "Asia/Karachi",
  "Asia/Dubai",
  "Asia/Riyadh",
  "Europe/London",
  "America/New_York",
];

const DATE_FORMAT_OPTIONS = [
  { value: "yyyy-MM-dd", label: "YYYY-MM-DD" },
  { value: "dd/MM/yyyy", label: "DD/MM/YYYY" },
  { value: "MM/dd/yyyy", label: "MM/DD/YYYY" },
];

function normalizeNumber(value, fallback) {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
}

export function SettingsModule({ initialSettings }) {
  const [isPending, startTransition] = useTransition();
  const [formState, setFormState] = useState(initialSettings);
  const [lastSaved, setLastSaved] = useState(initialSettings);

  const hasUnsavedChanges = useMemo(
    () => JSON.stringify(formState) !== JSON.stringify(lastSaved),
    [formState, lastSaved],
  );

  useUnsavedChanges(
    hasUnsavedChanges,
    "You have unsaved settings changes. Leave this page?",
  );

  const updateSchoolProfile = (key, value) => {
    setFormState((prev) => ({
      ...prev,
      schoolProfile: {
        ...prev.schoolProfile,
        [key]: value,
      },
    }));
  };

  const updateCourseDefaults = (key, value) => {
    setFormState((prev) => ({
      ...prev,
      courseDefaults: {
        ...prev.courseDefaults,
        [key]: value,
      },
    }));
  };

  const updateSystem = (key, value) => {
    setFormState((prev) => ({
      ...prev,
      system: {
        ...prev.system,
        [key]: value,
      },
    }));
  };

  const toggleWorkingDay = (day) => {
    const existing = formState.courseDefaults.workingDays || [];
    const next = existing.includes(day)
      ? existing.filter((item) => item !== day)
      : [...existing, day];
    updateCourseDefaults("workingDays", next);
  };

  const onSave = () => {
    startTransition(async () => {
      const payload = {
        schoolProfile: {
          name: formState.schoolProfile.name || "",
          logo: formState.schoolProfile.logo || "",
          schoolPhone: formState.schoolProfile.schoolPhone || "",
          schoolEmail: formState.schoolProfile.schoolEmail || "",
        },
        courseDefaults: {
          defaultSessionLength: normalizeNumber(
            formState.courseDefaults.defaultSessionLength,
            60,
          ),
          workingDays: formState.courseDefaults.workingDays || [],
          defaultBreakLength: normalizeNumber(
            formState.courseDefaults.defaultBreakLength,
            15,
          ),
          lunchDuration: normalizeNumber(formState.courseDefaults.lunchDuration, 45),
        },
        appearance: {
          theme: "white",
        },
        system: {
          timezone: formState.system.timezone || "UTC",
          dateFormat: formState.system.dateFormat || "yyyy-MM-dd",
        },
      };

      const result = await saveAppSettingsAction(payload);
      if (!result.success) {
        showErrorToast("Save failed", result.error.message);
        return;
      }

      setFormState(result.data);
      setLastSaved(result.data);
      showSuccessToast("Settings saved", "All changes have been persisted.");
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Manage school profile, defaults, appearance, and system preferences"
        actions={<Badge variant="secondary">Configuration</Badge>}
      />

      <Card>
        <CardHeader>
          <SectionHeader
            title="School Profile"
            subtitle="Name, logo, and contact details"
          />
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            aria-label="School name"
            placeholder="School Name"
            value={formState.schoolProfile.name || ""}
            onChange={(event) => updateSchoolProfile("name", event.target.value)}
          />
          <Input
            aria-label="School logo URL"
            placeholder="Logo URL"
            value={formState.schoolProfile.logo || ""}
            onChange={(event) => updateSchoolProfile("logo", event.target.value)}
          />
          <Input
            aria-label="School contact phone"
            placeholder="Contact Phone"
            value={formState.schoolProfile.schoolPhone || ""}
            onChange={(event) => updateSchoolProfile("schoolPhone", event.target.value)}
          />
          <Input
            aria-label="School contact email"
            type="email"
            placeholder="Contact Email"
            value={formState.schoolProfile.schoolEmail || ""}
            onChange={(event) => updateSchoolProfile("schoolEmail", event.target.value)}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <SectionHeader
            title="Course Defaults"
            subtitle="Session duration, working days, and break policy"
          />
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <Input
              aria-label="Default session duration"
              type="number"
              min="1"
              placeholder="Default Session Duration (minutes)"
              value={formState.courseDefaults.defaultSessionLength || ""}
              onChange={(event) =>
                updateCourseDefaults("defaultSessionLength", event.target.value)
              }
            />
            <Input
              aria-label="Default break duration"
              type="number"
              min="1"
              placeholder="Break Duration (minutes)"
              value={formState.courseDefaults.defaultBreakLength || ""}
              onChange={(event) =>
                updateCourseDefaults("defaultBreakLength", event.target.value)
              }
            />
            <Input
              aria-label="Lunch duration"
              type="number"
              min="1"
              placeholder="Lunch Duration (minutes)"
              value={formState.courseDefaults.lunchDuration || ""}
              onChange={(event) =>
                updateCourseDefaults("lunchDuration", event.target.value)
              }
            />
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-heading">Working Days</p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7">
              {WORKING_DAYS.map((day) => {
                const selected = (formState.courseDefaults.workingDays || []).includes(
                  day,
                );
                return (
                  <button
                    key={day}
                    type="button"
                    className={`rounded-md border px-3 py-2 text-sm transition-colors ${selected ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted"}`}
                    onClick={() => toggleWorkingDay(day)}
                    aria-pressed={selected}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>


      <Card>
        <CardHeader>
          <SectionHeader title="System" subtitle="Timezone and date format preferences" />
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <select
            className="h-10 rounded-[var(--radius-md)] border border-border bg-background px-3 text-sm text-foreground"
            aria-label="Timezone"
            value={formState.system.timezone || "UTC"}
            onChange={(event) => updateSystem("timezone", event.target.value)}
          >
            {TIMEZONE_OPTIONS.map((timezone) => (
              <option key={timezone} value={timezone}>
                {timezone}
              </option>
            ))}
          </select>

          <select
            className="h-10 rounded-[var(--radius-md)] border border-border bg-background px-3 text-sm text-foreground"
            aria-label="Date format"
            value={formState.system.dateFormat || "yyyy-MM-dd"}
            onChange={(event) => updateSystem("dateFormat", event.target.value)}
          >
            {DATE_FORMAT_OPTIONS.map((format) => (
              <option key={format.value} value={format.value}>
                {format.label}
              </option>
            ))}
          </select>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button icon={Save} onClick={onSave} disabled={isPending || !hasUnsavedChanges}>
          {isPending ? "Saving..." : "Save Settings"}
        </Button>
      </div>
    </div>
  );
}
