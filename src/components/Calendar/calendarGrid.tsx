// @/components/Calendar/calendarGrid.tsx
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  isSameDay,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
  getYear,
  getMonth,
  setMonth,
  setYear,
} from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Calendar as CalendarIcon,
  Plus,
  Grid,
  List,
  Clock,
} from "lucide-react";
import {
  CalendarDay,
  CalendarEvent,
  CalendarView,
} from "@/components/Calendar/types";
import { EVENT_TYPES } from "@/components/Calendar/eventTypes";

const colors = {
  primary: "#993300", // brand reddish-brown
  surface: "#FFFFFF", // pure white
  border: "#E5E7EB", // light gray border
  divider: "#F3F4F6", // light gray divider
  textPrimary: "#111827", // gray-900
  textSecondary: "#4B5563", // gray-700
  textTertiary: "#9CA3AF", // gray-400
  success: "#10B981", // green
  warning: "#F59E0B", // amber
  danger: "#EF4444", // red
  gradientPrimary: "linear-gradient(135deg, #993300, #CC4400)",
  gradientSuccess: "linear-gradient(135deg, #10B981, #34D399)",
};

interface CalendarGridProps {
  currentDate: Date;
  setCurrentDate: (date: Date) => void;
  view: CalendarView;
  setView: (view: CalendarView) => void;
  events: CalendarEvent[];
  onDateClick: (date: Date) => void;
  onEventClick: (event: CalendarEvent) => void;
  onAddEvent: (date: Date) => void;
}

const WEEK_DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const CalendarGrid: React.FC<CalendarGridProps> = ({
  currentDate,
  setCurrentDate,
  view,
  setView,
  events,
  onDateClick,
  onEventClick,
  onAddEvent,
}) => {
  const [showMonthPicker, setShowMonthPicker] = useState(false);
  const [showYearPicker, setShowYearPicker] = useState(false);
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null);

  const nextPeriod = () => {
    if (view === "month") setCurrentDate(addMonths(currentDate, 1));
    if (view === "week") setCurrentDate(addWeeks(currentDate, 1));
    if (view === "day") setCurrentDate(addDays(currentDate, 1));
    if (view === "year") setCurrentDate(addMonths(currentDate, 12));
  };

  const prevPeriod = () => {
    if (view === "month") setCurrentDate(subMonths(currentDate, 1));
    if (view === "week") setCurrentDate(subWeeks(currentDate, 1));
    if (view === "day") setCurrentDate(subDays(currentDate, 1));
    if (view === "year") setCurrentDate(subMonths(currentDate, 12));
  };

  const nextYear = () => setCurrentDate(addMonths(currentDate, 12));
  const prevYear = () => setCurrentDate(subMonths(currentDate, 12));
  const goToToday = () => setCurrentDate(new Date());

  const getDaysToDisplay = (): CalendarDay[] => {
    if (view === "month") {
      const monthStart = startOfMonth(currentDate);
      const monthEnd = endOfMonth(currentDate);
      const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
      const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });

      return eachDayOfInterval({ start: calendarStart, end: calendarEnd }).map(
        (date) => ({
          date,
          events: events.filter((event) => isSameDay(event.startDate, date)),
          isCurrentMonth: isSameMonth(date, currentDate),
          isToday: isToday(date),
          isSelected: isSameDay(date, currentDate),
        }),
      );
    }

    if (view === "week") {
      const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 });
      const weekEnd = endOfWeek(currentDate, { weekStartsOn: 1 });

      return eachDayOfInterval({ start: weekStart, end: weekEnd }).map(
        (date) => ({
          date,
          events: events.filter((event) => isSameDay(event.startDate, date)),
          isCurrentMonth: true,
          isToday: isToday(date),
          isSelected: isSameDay(date, currentDate),
        }),
      );
    }

    if (view === "day") {
      return [
        {
          date: currentDate,
          events: events.filter((event) =>
            isSameDay(event.startDate, currentDate),
          ),
          isCurrentMonth: true,
          isToday: isToday(currentDate),
          isSelected: true,
        },
      ];
    }

    return [];
  };

  const days = getDaysToDisplay();
  const currentYear = getYear(currentDate);
  const years = Array.from({ length: 21 }, (_, i) => currentYear - 10 + i);

  return (
    <div className="flex flex-col h-full bg-white rounded-2xl p-6 shadow-sm border border-gray-200">
      
      {/* Calendar Control Header */}
      <div className="flex items-center justify-between mb-4 pb-4 border-b border-gray-100 shrink-0">
        <div className="flex items-center gap-3">
          
          {/* Nav Controls */}
          <div className="flex items-center gap-0.5 bg-gray-100 p-0.5 rounded-lg border border-gray-200">
            <button
              onClick={prevYear}
              className="p-1 rounded text-gray-600 hover:bg-white hover:text-gray-900 transition-all"
              title="Previous Year"
            >
              <ChevronsLeft className="w-4 h-4" />
            </button>
            <button
              onClick={prevPeriod}
              className="p-1 rounded text-gray-600 hover:bg-white hover:text-gray-900 transition-all"
              title="Previous"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={goToToday}
              className="px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-white rounded hover:text-gray-900 transition-all"
            >
              Today
            </button>
            <button
              onClick={nextPeriod}
              className="p-1 rounded text-gray-600 hover:bg-white hover:text-gray-900 transition-all"
              title="Next"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
            <button
              onClick={nextYear}
              className="p-1 rounded text-gray-600 hover:bg-white hover:text-gray-900 transition-all"
              title="Next Year"
            >
              <ChevronsRight className="w-4 h-4" />
            </button>
          </div>

          {/* Date Picker Header */}
          <div className="flex items-center gap-1.5 ml-1">
            <button
              className="text-lg font-bold text-gray-900 hover:text-[#993300] transition-colors cursor-pointer select-none"
              onClick={() => {
                setShowMonthPicker(!showMonthPicker);
                setShowYearPicker(false);
              }}
            >
              {view === "year"
                ? format(currentDate, "yyyy")
                : format(currentDate, "MMMM")}
            </button>
            {view !== "year" && (
              <button
                className="text-sm font-medium text-gray-500 hover:text-[#993300] transition-colors cursor-pointer select-none"
                onClick={() => {
                  setShowYearPicker(!showYearPicker);
                  setShowMonthPicker(false);
                }}
              >
                {format(currentDate, "yyyy")}
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          
          {/* View Toggle Tabs */}
          <div className="flex p-0.5 rounded-lg bg-gray-100 border border-gray-200">
            {[
              { value: "month", label: "Month", icon: Grid },
              { value: "week", label: "Week", icon: List },
              { value: "day", label: "Day", icon: Clock },
              { value: "year", label: "Year", icon: CalendarIcon },
            ].map((v) => (
              <button
                key={v.value}
                onClick={() => setView(v.value as CalendarView)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-all ${
                  view === v.value
                    ? "bg-white text-gray-900 shadow-sm"
                    : "text-gray-500 hover:text-gray-800 hover:bg-white/40"
                }`}
              >
                <v.icon className="w-3.5 h-3.5" />
                <span>{v.label}</span>
              </button>
            ))}
          </div>

          {/* Direct Actions */}
          <button
            onClick={() => onAddEvent(currentDate)}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-xs font-semibold text-white transition-all shadow-sm hover:shadow-md bg-[#993300] hover:bg-[#802B00]"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Event</span>
          </button>
        </div>
      </div>

      {/* Month/Year Selection Popovers */}
      <div className="relative shrink-0">
        <AnimatePresence>
          {showMonthPicker && view !== "year" && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute left-16 top-0 w-64 p-3 rounded-xl z-20 bg-white border border-gray-200 shadow-xl"
            >
              <div className="grid grid-cols-4 gap-1">
                {MONTHS.map((month, index) => (
                  <button
                    key={month}
                    onClick={() => {
                      setCurrentDate(setMonth(currentDate, index));
                      setShowMonthPicker(false);
                    }}
                    className={`py-2 px-1 rounded-lg text-xs font-semibold transition-all ${
                      getMonth(currentDate) === index
                        ? "bg-[#993300] text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {month}
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {showYearPicker && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute left-36 top-0 w-64 p-3 rounded-xl z-20 bg-white border border-gray-200 shadow-xl max-h-56 overflow-y-auto"
            >
              <div className="grid grid-cols-4 gap-1">
                {years.map((year) => (
                  <button
                    key={year}
                    onClick={() => {
                      setCurrentDate(setYear(currentDate, year));
                      setShowYearPicker(false);
                    }}
                    className={`py-2 px-1 rounded-lg text-xs font-semibold transition-all ${
                      getYear(currentDate) === year
                        ? "bg-[#993300] text-white"
                        : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Weekday Labels Header */}
      {(view === "month" || view === "week") && (
        <div className="grid grid-cols-7 gap-px bg-gray-100 border border-gray-100 rounded-t-xl shrink-0">
          {WEEK_DAYS.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-bold py-3 text-gray-500 uppercase tracking-wider bg-gray-50"
            >
              {day}
            </div>
          ))}
        </div>
      )}

      {/* Main Grid View Container */}
      <div
        className={`flex-1 grid gap-px bg-gray-200 border-l border-r border-b border-gray-200 rounded-b-xl overflow-hidden min-h-0 ${
          view === "month"
            ? "grid-cols-7 grid-rows-6"
            : view === "week"
              ? "grid-cols-7 grid-rows-1"
              : view === "day"
                ? "grid-cols-1 border-t rounded-xl"
                : "grid-cols-4 grid-rows-3 gap-2 border-t rounded-xl p-2 bg-gray-50"
        }`}
      >
        {view === "year"
          ? MONTHS.map((month, index) => {
              const monthDate = new Date(currentDate.getFullYear(), index, 1);
              const monthEvents = events.filter(
                (e) =>
                  getMonth(e.startDate) === index &&
                  getYear(e.startDate) === getYear(currentDate),
              );

              return (
                <button
                  key={month}
                  onClick={() => {
                    setCurrentDate(monthDate);
                    setView("month");
                  }}
                  className="relative p-3 rounded-xl flex flex-col items-start justify-between bg-white border border-gray-100 hover:shadow-sm hover:border-[#993300]/20 transition-all text-left"
                >
                  <div>
                    <span className="text-sm font-bold text-gray-800">{month}</span>
                    <span className="block text-[10px] text-gray-400 mt-0.5">{monthEvents.length} events</span>
                  </div>
                  {monthEvents.length > 0 && (
                    <div className="flex gap-1 mt-2">
                      {Array.from(new Set(monthEvents.map((e) => e.type)))
                        .slice(0, 3)
                        .map((type, i) => (
                          <div
                            key={i}
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ backgroundColor: EVENT_TYPES[type]?.color }}
                          />
                        ))}
                    </div>
                  )}
                </button>
              );
            })
          : days.map((day) => (
              <div
                key={day.date.toString()}
                onClick={() => onDateClick(day.date)}
                className={`relative p-2 flex flex-col justify-between hover:bg-gray-50/50 transition-colors cursor-pointer select-none overflow-hidden ${
                  day.isCurrentMonth ? "bg-white" : "bg-gray-50/60"
                }`}
                onMouseEnter={() => setHoveredDate(day.date)}
                onMouseLeave={() => setHoveredDate(null)}
              >
                {/* Cell Header */}
                <div className="flex items-center justify-between shrink-0 mb-1">
                  <div
                    className={`text-xs font-semibold w-6 h-6 rounded-full flex items-center justify-center ${
                      day.isToday
                        ? "bg-[#993300] text-white font-bold"
                        : day.isSelected
                          ? "bg-[#993300]/10 text-[#993300] border border-[#993300]/20 font-bold"
                          : day.isCurrentMonth
                            ? "text-gray-900"
                            : "text-gray-400"
                    }`}
                  >
                    {format(day.date, "d")}
                  </div>

                  {/* Cell Hover Plus Trigger */}
                  {hoveredDate && isSameDay(hoveredDate, day.date) && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddEvent(day.date);
                      }}
                      className="w-5 h-5 rounded-full bg-[#993300]/10 text-[#993300] hover:bg-[#993300] hover:text-white flex items-center justify-center transition-all border border-[#993300]/20"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  )}
                </div>

                {/* Event badging list */}
                <div className="flex-1 overflow-y-auto space-y-1 mt-0.5 max-h-[85px] scrollbar-thin">
                  {day.events.slice(0, view === "day" ? undefined : 2).map((event) => {
                    const EventIcon = EVENT_TYPES[event.type]?.icon || CalendarIcon;
                    const eventColor = EVENT_TYPES[event.type]?.color || colors.primary;

                    return (
                      <button
                        key={event.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEventClick(event);
                        }}
                        className="w-full flex items-center gap-1 px-1.5 py-1 rounded text-left truncate transition-all border-l-4"
                        style={{
                          backgroundColor: `${eventColor}10`,
                          borderColor: eventColor,
                        }}
                      >
                        <span style={{ color: eventColor }} className="flex items-center shrink-0">
                        <EventIcon className="w-2.5 h-2.5" />
                      </span>
                        <span
                          className="text-[9px] font-semibold truncate flex-1"
                          style={{ color: "#111827" }}
                        >
                          {event.title}
                        </span>
                      </button>
                    );
                  })}

                  {day.events.length > 2 && view !== "day" && (
                    <div
                      className="text-[9px] font-bold text-gray-500 pl-1.5"
                    >
                      +{day.events.length - 2} more
                    </div>
                  )}
                </div>
              </div>
            ))}
      </div>

      {/* Legend Indicator Footer */}
      <div
        className="mt-4 pt-4 flex items-center justify-between text-[10px] shrink-0 border-t border-gray-100"
      >
        <div className="flex items-center gap-3">
          <span className="font-bold text-gray-400 uppercase tracking-wider">Legend:</span>
          {Object.entries(EVENT_TYPES).map(([key, config]) => (
            <div key={key} className="flex items-center gap-1 bg-gray-50 px-2 py-0.5 rounded border border-gray-100">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: config.color }}
              />
              <span className="font-semibold text-gray-600">{config.label}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-[#993300]" />
            <span className="font-semibold text-gray-600">Today</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full border border-[#993300]/20 bg-[#993300]/10" />
            <span className="font-semibold text-gray-600">Selected</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarGrid;