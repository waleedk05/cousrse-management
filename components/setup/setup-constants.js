export const SETUP_STEPS = [
  { id: 1, key: "welcome", title: "Welcome" },
  { id: 2, key: "schoolInfo", title: "School Info" },
  { id: 3, key: "courseInfo", title: "Course Info" },
  { id: 4, key: "workingSchedule", title: "Working Schedule" },
  { id: 5, key: "breakSettings", title: "Break Settings" },
  { id: 6, key: "instructors", title: "Instructors" },
  { id: 7, key: "studentsImport", title: "Students Import" },
  { id: 8, key: "initialSchedule", title: "Initial Schedule" },
  { id: 9, key: "review", title: "Review" },
  { id: 10, key: "complete", title: "Complete" },
];

export const DEFAULT_WIZARD_VALUES = {
  schoolInfo: {
    schoolName: "",
    schoolAddress: "",
    schoolPhone: "",
    schoolEmail: "",
    logo: "",
  },
  courseInfo: {
    courseName: "",
    description: "",
    startDate: "",
    endDate: "",
    plannedHours: 0,
  },
  workingSchedule: {
    workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    dayStart: "09:00",
    dayEnd: "17:00",
    defaultSessionLength: 60,
  },
  breakSettings: {
    defaultBreakLength: 15,
    lunchDuration: 45,
    prayerBreakDuration: 20,
  },
  instructors: [{ name: "", email: "", phone: "", role: "" }],
  studentsImport: {
    csvText: "",
    preview: [],
    summary: null,
  },
  initialSchedule: {
    events: [],
  },
};
