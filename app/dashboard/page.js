"use client";

import React, { useState, useMemo } from "react";
import StaticTimetable from "@/components/timetable/static-timetable";

// Hardcoded 30 students
const STUDENTS = Array.from({ length: 30 }, (_, i) => ({
  id: `student-${i + 1}`,
  rollNumber: i + 1,
  fullName: `Student ${i + 1}`,
  status: "Active",
}));

const SCHEDULE = [
  {
    slotNumber: 1,
    type: "Assembly",
    startTime: "07:00",
    endTime: "07:15",
    periodName: "Assembly",
  },
  {
    slotNumber: 2,
    type: "Regular",
    startTime: "07:15",
    endTime: "08:00",
    periodName: "Period 1",
  },
  {
    slotNumber: 3,
    type: "Regular",
    startTime: "08:00",
    endTime: "08:45",
    periodName: "Period 2",
  },
  {
    slotNumber: 4,
    type: "Regular",
    startTime: "08:45",
    endTime: "09:30",
    periodName: "Period 3",
  },
  {
    slotNumber: 5,
    type: "Break",
    startTime: "09:30",
    endTime: "09:45",
    periodName: "Break",
  },
  {
    slotNumber: 6,
    type: "AI",
    startTime: "09:45",
    endTime: "10:45",
    periodName: "AI Session 1",
  },
  {
    slotNumber: 7,
    type: "AI",
    startTime: "10:45",
    endTime: "11:45",
    periodName: "AI Session 2",
  },
  {
    slotNumber: 8,
    type: "AI",
    startTime: "11:45",
    endTime: "12:45",
    periodName: "AI Session 3",
  },
  {
    slotNumber: 9,
    type: "AI",
    startTime: "12:45",
    endTime: "13:45",
    periodName: "AI Session 4",
  },
  {
    slotNumber: 10,
    type: "Review",
    startTime: "13:45",
    endTime: "14:00",
    periodName: "Review",
  },
];

export default function DashboardPage() {
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [attendanceStates, setAttendanceStates] = useState({});

  const currentSlot = useMemo(() => {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;

    return SCHEDULE.find((slot) => {
      return currentTime >= slot.startTime && currentTime < slot.endTime;
    });
  }, []);

  const handleAttendanceToggle = (studentRollNumber, status) => {
    const key = `${currentSlot?.slotNumber || 0}-${studentRollNumber}`;
    setAttendanceStates((prev) => ({
      ...prev,
      [key]: prev[key] === status ? null : status,
    }));
  };

  const getAttendanceStatus = (studentRollNumber) => {
    const key = `${currentSlot?.slotNumber || 0}-${studentRollNumber}`;
    return attendanceStates[key] || null;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-3xl font-bold text-gray-900">Grade 8 Pilot Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Attendance tracking and timetable management system
        </p>
      </div>

      {/* Current Period Alert */}
      {currentSlot && (
        <div className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg">
          <div className="text-lg font-semibold text-blue-900">
            ⏰ Currently in: {currentSlot.periodName}
          </div>
          <div className="text-sm text-blue-700 mt-1">
            {currentSlot.startTime} - {currentSlot.endTime}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Timetable */}
        <div className="lg:col-span-1 bg-white p-6 rounded-lg border border-gray-200">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Today's Schedule</h2>
          <StaticTimetable onSlotSelect={setSelectedSlot} selectedSlot={selectedSlot} />
        </div>

        {/* Attendance */}
        <div className="lg:col-span-2 bg-white p-6 rounded-lg border border-gray-200">
          <div className="mb-6">
            <h2 className="text-xl font-bold text-gray-900 mb-2">Student Attendance</h2>
            {currentSlot ? (
              <p className="text-sm text-gray-600">
                Mark attendance for {currentSlot.periodName} ({currentSlot.startTime} -{" "}
                {currentSlot.endTime})
              </p>
            ) : (
              <p className="text-sm text-gray-600">School hours: 07:00 - 14:00</p>
            )}
          </div>

          {currentSlot ? (
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {STUDENTS.map((student) => {
                const status = getAttendanceStatus(student.rollNumber);
                return (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-100"
                  >
                    <div>
                      <div className="font-semibold text-gray-900">
                        {student.rollNumber}. {student.fullName}
                      </div>
                      <div className="text-xs text-gray-500">{student.id}</div>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          handleAttendanceToggle(student.rollNumber, "Present")
                        }
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          status === "Present"
                            ? "bg-green-500 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-green-100"
                        }`}
                      >
                        Present
                      </button>
                      <button
                        onClick={() =>
                          handleAttendanceToggle(student.rollNumber, "Absent")
                        }
                        className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                          status === "Absent"
                            ? "bg-red-500 text-white"
                            : "bg-gray-200 text-gray-700 hover:bg-red-100"
                        }`}
                      >
                        Absent
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 bg-gray-50 rounded-lg text-center text-gray-600">
              School is currently closed. Hours: 07:00 - 14:00
            </div>
          )}
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-gray-900">{STUDENTS.length}</div>
          <div className="text-sm text-gray-600">Total Students</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-green-600">
            {Object.values(attendanceStates).filter((s) => s === "Present").length}
          </div>
          <div className="text-sm text-gray-600">Present (Today)</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-red-600">
            {Object.values(attendanceStates).filter((s) => s === "Absent").length}
          </div>
          <div className="text-sm text-gray-600">Absent (Today)</div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-gray-200">
          <div className="text-2xl font-bold text-gray-900">{SCHEDULE.length}</div>
          <div className="text-sm text-gray-600">Daily Slots</div>
        </div>
      </div>
    </div>
  );
}
