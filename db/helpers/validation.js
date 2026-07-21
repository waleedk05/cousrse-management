import {
  ATTENDANCE_STATUSES,
  ANNOUNCEMENT_PRIORITIES,
  COURSE_STATUSES,
  SESSION_STATUSES,
  SESSION_TYPES,
  THEMES,
  WORKING_DAYS,
} from "@/db/helpers/constants";
import { ValidationError } from "@/db/helpers/errors";

export function assertRequired(value, fieldName) {
  if (value === undefined || value === null || value === "") {
    throw new ValidationError(`${fieldName} is required`);
  }
}

export function assertOneOf(value, validValues, fieldName) {
  if (!validValues.includes(value)) {
    throw new ValidationError(`${fieldName} must be one of: ${validValues.join(", ")}`);
  }
}

export function validateAttendanceStatus(value) {
  assertOneOf(value, ATTENDANCE_STATUSES, "attendance.status");
}

export function validateSessionType(value) {
  assertOneOf(value, SESSION_TYPES, "schedules.type");
}

export function validateSessionStatus(value) {
  assertOneOf(value, SESSION_STATUSES, "sessions.status");
}

export function validateAnnouncementPriority(value) {
  assertOneOf(value, ANNOUNCEMENT_PRIORITIES, "announcements.priority");
}

export function validateCourseStatus(value) {
  assertOneOf(value, COURSE_STATUSES, "course.status");
}

export function validateTheme(value) {
  assertOneOf(value, THEMES, "settings.theme");
}

export function validateWorkingDays(values = []) {
  const invalid = values.filter((day) => !WORKING_DAYS.includes(day));
  if (invalid.length > 0) {
    throw new ValidationError(`Invalid workingDays: ${invalid.join(", ")}`);
  }
}
