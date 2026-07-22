"use client";

import React, { useMemo } from "react";

const SCHEDULE = [
  {
    slotNumber: 1,
    type: "Assembly",
    startTime: "07:00",
    endTime: "07:15",
    periodName: "Assembly",
    subject: null,
  },
  {
    slotNumber: 2,
    type: "Regular",
    startTime: "07:15",
    endTime: "08:00",
    periodName: "Period 1",
    subject: "English",
  },
  {
    slotNumber: 3,
    type: "Regular",
    startTime: "08:00",
    endTime: "08:45",
    periodName: "Period 2",
    subject: "Urdu",
  },
  {
    slotNumber: 4,
    type: "Regular",
    startTime: "08:45",
    endTime: "09:30",
    periodName: "Period 3",
    subject: "Mathematics",
  },
  {
    slotNumber: 5,
    type: "Break",
    startTime: "09:30",
    endTime: "09:45",
    periodName: "Break",
    subject: null,
  },
  {
    slotNumber: 6,
    type: "AI",
    startTime: "09:45",
    endTime: "10:45",
    periodName: "AI Session 1",
    subject: "AI Fundamentals",
  },
  {
    slotNumber: 7,
    type: "AI",
    startTime: "10:45",
    endTime: "11:45",
    periodName: "AI Session 2",
    subject: "Machine Learning Basics",
  },
  {
    slotNumber: 8,
    type: "AI",
    startTime: "11:45",
    endTime: "12:45",
    periodName: "AI Session 3",
    subject: "Natural Language Processing",
  },
  {
    slotNumber: 9,
    type: "AI",
    startTime: "12:45",
    endTime: "13:45",
    periodName: "AI Session 4",
    subject: "Data Analysis",
  },
  {
    slotNumber: 10,
    type: "Review",
    startTime: "13:45",
    endTime: "14:00",
    periodName: "Review",
    subject: null,
  },
];

export default function StaticTimetable({ onSlotSelect = null, selectedSlot = null }) {
  const currentSlot = useMemo(() => {
    const now = new Date();
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    return SCHEDULE.find((slot) => currentTime >= slot.startTime && currentTime < slot.endTime);
  }, []);

  const getSlotBg = (slot) => {
    if (currentSlot && slot.slotNumber === currentSlot.slotNumber) {
      return "bg-blue-100 border-2 border-blue-400";
    }
    if (selectedSlot && slot.slotNumber === selectedSlot) {
      return "bg-amber-50 border border-amber-300";
    }
    return "bg-white border border-gray-200";
  };

  const getTypeBadgeColor = (type) => {
    switch (type) {
      case "Assembly":
        return "bg-indigo-100 text-indigo-700";
      case "Regular":
        return "bg-green-100 text-green-700";
      case "Break":
        return "bg-gray-100 text-gray-700";
      case "AI":
        return "bg-purple-100 text-purple-700";
      case "Review":
        return "bg-orange-100 text-orange-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="space-y-2">
      {currentSlot && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg mb-3">
          <div className="text-sm font-semibold text-blue-900">
            Current: {currentSlot.periodName}
            {currentSlot.subject && ` - ${currentSlot.subject}`}
          </div>
          <div className="text-xs text-blue-700 mt-1">
            {currentSlot.startTime} - {currentSlot.endTime}
          </div>
        </div>
      )}

      {SCHEDULE.map((slot) => (
        <div
          key={slot.slotNumber}
          onClick={() => onSlotSelect?.(slot)}
          className={`p-3 rounded-lg cursor-pointer transition-colors ${getSlotBg(slot)}`}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`px-2 py-0.5 text-xs font-semibold rounded ${getTypeBadgeColor(slot.type)}`}>
                  {slot.type}
                </span>
                <span className="font-medium text-gray-900 text-sm">{slot.periodName}</span>
              </div>
              {slot.subject && <div className="text-sm text-gray-600 mt-1">{slot.subject}</div>}
            </div>
            <div className="text-right flex-shrink-0">
              <div className="text-xs font-mono text-gray-600">{slot.startTime}</div>
              <div className="text-xs font-mono text-gray-500">{slot.endTime}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
