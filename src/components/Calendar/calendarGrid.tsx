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
  Filter,
  Download,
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

// Color palette
const colors = {
  primary: "rgb(139, 105, 73)",
  primaryLight: "rgb(168, 135, 105)",
  primaryDark: "rgb(109, 84, 60)",
  secondary: "rgb(181, 153, 127)",
  tertiary: "rgb(198, 175, 154)",
  background: "rgb(245, 240, 233)",
  surface: "rgb(255, 253, 250)",
  cardBg: "rgb(251, 247, 242)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  textLight: "rgb(198, 175, 154)",
  accentWarm: "rgb(206, 158, 106)",
  accentCool: "rgb(156, 141, 124)",
  success: "rgb(135, 157, 115)",
  warning: "rgb(204, 160, 85)",
  danger: "rgb(200, 130, 120)",
  info: "rgb(138, 158, 188)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadow: "rgba(0, 0, 0, 0.03)",
  shadowStrong: "rgba(0, 0, 0, 0.08)",
  highlight: "rgba(245, 240, 233, 0.6)",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
  gradientSecondary:
    "linear-gradient(135deg, rgb(168, 135, 105), rgb(206, 158, 106))",
  gradientSuccess:
    "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientLight:
    "linear-gradient(to right, rgba(251, 247, 242, 0.9), rgba(245, 240, 233, 0.7))",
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

  // Navigation functions with smooth transitions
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

  // Get days based on view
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

  // Years for year picker
  const currentYear = getYear(currentDate);
  const years = Array.from({ length: 21 }, (_, i) => currentYear - 10 + i);

  return (
    <div className="flex flex-col h-full">
      {/* Calendar Header - More Compact */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {/* Navigation buttons - Smaller */}
          <div className="flex items-center gap-1">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={prevYear}
              className="p-1.5 rounded-lg transition-colors"
              style={{
                color: colors.textSecondary,
                backgroundColor: `${colors.primary}08`,
              }}
            >
              <ChevronsLeft className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={prevPeriod}
              className="p-1.5 rounded-lg transition-colors"
              style={{
                color: colors.textSecondary,
                backgroundColor: `${colors.primary}08`,
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </motion.button>
          </div>

          {/* Date Display - Refined Typography */}
          <div className="flex items-center gap-2 ml-1">
            <motion.button
              whileHover={{ y: -1 }}
              className="text-xl font-semibold tracking-tight cursor-pointer"
              style={{ color: colors.textPrimary }}
              onClick={() => setShowMonthPicker(!showMonthPicker)}
            >
              {view === "year"
                ? format(currentDate, "yyyy")
                : format(currentDate, "MMMM")}
            </motion.button>
            {view !== "year" && (
              <motion.button
                whileHover={{ y: -1 }}
                className="text-base font-medium cursor-pointer"
                style={{ color: colors.textSecondary }}
                onClick={(e) => {
                  e.stopPropagation();
                  setShowYearPicker(!showYearPicker);
                }}
              >
                {format(currentDate, "yyyy")}
              </motion.button>
            )}
          </div>

          <div className="flex items-center gap-1 ml-1">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={nextPeriod}
              className="p-1.5 rounded-lg transition-colors"
              style={{
                color: colors.textSecondary,
                backgroundColor: `${colors.primary}08`,
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={nextYear}
              className="p-1.5 rounded-lg transition-colors"
              style={{
                color: colors.textSecondary,
                backgroundColor: `${colors.primary}08`,
              }}
            >
              <ChevronsRight className="w-4 h-4" />
            </motion.button>
          </div>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={goToToday}
            className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: colors.gradientSuccess,
              color: "white",
              boxShadow: `0 2px 6px ${colors.success}40`,
            }}
          >
            Today
          </motion.button>
        </div>

        <div className="flex items-center gap-2">
          {/* View Toggle - More Compact */}
          <div
            className="flex p-0.5 rounded-lg"
            style={{ backgroundColor: colors.cardBg }}
          >
            {[
              { value: "month", icon: Grid },
              { value: "week", icon: List },
              { value: "day", icon: Clock },
              { value: "year", icon: CalendarIcon },
            ].map((v) => (
              <motion.button
                key={v.value}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setView(v.value as CalendarView)}
                className={`p-1.5 rounded-md transition-all ${
                  view === v.value ? "shadow-sm" : ""
                }`}
                style={{
                  color:
                    view === v.value
                      ? colors.primaryDark
                      : colors.textSecondary,
                  backgroundColor:
                    view === v.value ? colors.surface : "transparent",
                  boxShadow:
                    view === v.value ? `0 1px 3px ${colors.shadow}` : "none",
                }}
                title={v.value.charAt(0).toUpperCase() + v.value.slice(1)}
              >
                <v.icon className="w-3.5 h-3.5" />
              </motion.button>
            ))}
          </div>

          {/* Actions - Smaller */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onAddEvent(currentDate)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: colors.gradientPrimary,
              color: "white",
              boxShadow: `0 2px 6px ${colors.primary}40`,
            }}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-1.5 rounded-lg transition-colors"
            style={{
              color: colors.textSecondary,
              backgroundColor: `${colors.primary}08`,
            }}
          >
            <Filter className="w-4 h-4" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="p-1.5 rounded-lg transition-colors"
            style={{
              color: colors.textSecondary,
              backgroundColor: `${colors.primary}08`,
            }}
          >
            <Download className="w-4 h-4" />
          </motion.button>
        </div>
      </div>

      {/* Month/Year Pickers - Better positioned */}
      <AnimatePresence>
        {showMonthPicker && view !== "year" && (
          <motion.div
            initial={{ opacity: 0, y: -5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-20 left-64 w-64 p-3 rounded-xl z-50"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 8px 16px ${colors.shadowStrong}`,
            }}
          >
            <div className="grid grid-cols-4 gap-1.5">
              {MONTHS.map((month, index) => (
                <motion.button
                  key={month}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setCurrentDate(setMonth(currentDate, index));
                    setShowMonthPicker(false);
                  }}
                  className="py-2 px-1 rounded-lg text-xs font-medium transition-all"
                  style={{
                    backgroundColor:
                      getMonth(currentDate) === index
                        ? colors.gradientSuccess
                        : "transparent",
                    color:
                      getMonth(currentDate) === index
                        ? "white"
                        : colors.textPrimary,
                  }}
                >
                  {month}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {showYearPicker && (
          <motion.div
            initial={{ opacity: 0, y: -5, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -5, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute top-20 left-96 w-64 p-3 rounded-xl z-50 max-h-64 overflow-y-auto"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 8px 16px ${colors.shadowStrong}`,
            }}
          >
            <div className="grid grid-cols-4 gap-1.5">
              {years.map((year) => (
                <motion.button
                  key={year}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    setCurrentDate(setYear(currentDate, year));
                    setShowYearPicker(false);
                  }}
                  className="py-2 px-1 rounded-lg text-xs font-medium transition-all"
                  style={{
                    backgroundColor:
                      getYear(currentDate) === year
                        ? colors.gradientSuccess
                        : "transparent",
                    color:
                      getYear(currentDate) === year
                        ? "white"
                        : colors.textPrimary,
                  }}
                >
                  {year}
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Week Days Header - More Compact */}
      {(view === "month" || view === "week") && (
        <div className="grid grid-cols-7 gap-1 mb-1">
          {WEEK_DAYS.map((day) => (
            <div
              key={day}
              className="text-center text-xs font-medium py-2"
              style={{ color: colors.textSecondary }}
            >
              {day}
            </div>
          ))}
        </div>
      )}

      {/* Calendar Grid - Squeezed to fit */}
      <div
        className={`flex-1 grid gap-1 ${
          view === "month"
            ? "grid-cols-7 grid-rows-6"
            : view === "week"
              ? "grid-cols-7 grid-rows-1"
              : view === "day"
                ? "grid-cols-1"
                : "grid-cols-4 grid-rows-3 gap-2"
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
                <motion.button
                  key={month}
                  whileHover={{ y: -2, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    setCurrentDate(monthDate);
                    setView("month");
                  }}
                  className="relative p-2 rounded-xl flex flex-col items-start transition-all"
                  style={{
                    backgroundColor: colors.cardBg,
                    border: `1px solid ${colors.border}`,
                  }}
                >
                  <span
                    className="text-base font-semibold"
                    style={{ color: colors.textPrimary }}
                  >
                    {month}
                  </span>
                  <span
                    className="text-[10px] mt-0.5"
                    style={{ color: colors.textSecondary }}
                  >
                    {monthEvents.length} events
                  </span>
                  {monthEvents.length > 0 && (
                    <div className="absolute bottom-2 right-2 flex gap-0.5">
                      {Array.from(new Set(monthEvents.map((e) => e.type)))
                        .slice(0, 3)
                        .map((type, i) => {
                          const EventIcon =
                            EVENT_TYPES[type]?.icon || CalendarIcon;
                          const eventColor =
                            EVENT_TYPES[type]?.color || colors.primary;
                          return (
                            <div
                              key={i}
                              className="w-5 h-5 rounded-full flex items-center justify-center"
                              style={{ backgroundColor: `${eventColor}15` }}
                            >
                              <div style={{ color: eventColor }}>
                                <EventIcon className="w-3 h-3 flex-shrink-0" />
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </motion.button>
              );
            })
          : days.map((day, index) => (
              <motion.div
                key={day.date.toString()}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: index * 0.005 }}
                className={`relative rounded-lg p-1.5 transition-all ${
                  view === "day" ? "col-span-1" : "min-h-[90px]"
                } ${day.isCurrentMonth ? "" : "opacity-40"}`}
                style={{
                  backgroundColor: day.isSelected
                    ? `${colors.primary}04`
                    : colors.cardBg,
                  border: `1px solid ${day.isSelected ? colors.primary : colors.border}`,
                  boxShadow: day.isSelected
                    ? `0 0 0 1px ${colors.primary}20`
                    : "none",
                }}
                onMouseEnter={() => setHoveredDate(day.date)}
                onMouseLeave={() => setHoveredDate(null)}
              >
                {/* Date Header */}
                <div className="flex items-center justify-between mb-1">
                  <motion.div
                    whileHover={{ scale: 1.1 }}
                    className={`text-xs font-medium ${
                      day.isToday
                        ? "w-5 h-5 rounded-full flex items-center justify-center"
                        : ""
                    }`}
                    style={{
                      color: day.isToday
                        ? "white"
                        : day.isSelected
                          ? colors.primary
                          : colors.textPrimary,
                      backgroundColor: day.isToday
                        ? colors.gradientSuccess
                        : "transparent",
                    }}
                  >
                    {format(day.date, "d")}
                  </motion.div>

                  {/* Quick Add Button */}
                  {hoveredDate && isSameDay(hoveredDate, day.date) && (
                    <motion.button
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddEvent(day.date);
                      }}
                      className="w-5 h-5 rounded-full flex items-center justify-center"
                      style={{
                        backgroundColor: colors.primary,
                        color: "white",
                      }}
                    >
                      <Plus className="w-2.5 h-2.5" />
                    </motion.button>
                  )}
                </div>

                {/* Events - Compact */}
                <div className="space-y-0.5">
                  {day.events.slice(0, view === "day" ? undefined : 2).map((event) => {
                    const EventIcon =
                      EVENT_TYPES[event.type]?.icon || CalendarIcon;
                    const eventColor =
                      EVENT_TYPES[event.type]?.color || colors.primary;

                    return (
                      <motion.button
                        key={event.id}
                        whileHover={{ x: 1 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onEventClick(event);
                        }}
                        className="w-full flex items-center gap-1 p-1 rounded transition-all"
                        style={{
                          backgroundColor: `${eventColor}08`,
                          borderLeft: `2px solid ${eventColor}`,
                        }}
                      >
                        <div style={{ color: eventColor }}>
                          <EventIcon className="w-2.5 h-2.5 flex-shrink-0" />
                        </div>
                        <span
                          className="text-[10px] font-medium truncate flex-1 text-left"
                          style={{ color: colors.textPrimary }}
                        >
                          {event.title}
                        </span>
                        {event.priority === "high" && (
                          <span
                            className="w-1 h-1 rounded-full flex-shrink-0"
                            style={{ backgroundColor: colors.danger }}
                          />
                        )}
                      </motion.button>
                    );
                  })}

                  {day.events.length > 2 && view !== "day" && (
                    <motion.button
                      whileHover={{ x: 1 }}
                      onClick={() => onDateClick(day.date)}
                      className="text-[9px] font-medium px-1 py-0.5 rounded transition-colors w-full text-left"
                      style={{ color: colors.textSecondary }}
                    >
                      +{day.events.length - 2} more
                    </motion.button>
                  )}
                </div>
              </motion.div>
            ))}
      </div>

      {/* Legend - More Compact */}
      <div
        className="mt-2 pt-2 flex items-center justify-between text-[10px]"
        style={{ borderTop: `1px solid ${colors.divider}` }}
      >
        <div className="flex items-center gap-2">
          <span style={{ color: colors.textTertiary }}>Types:</span>
          {Object.entries(EVENT_TYPES).map(([key, config]) => (
            <div key={key} className="flex items-center gap-1">
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: config.color }}
              />
              <span style={{ color: colors.textSecondary }}>
                {config.label}
              </span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: colors.success }}
            />
            <span style={{ color: colors.textSecondary }}>Today</span>
          </div>
          <div className="flex items-center gap-1">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: colors.primary }}
            />
            <span style={{ color: colors.textSecondary }}>Selected</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CalendarGrid;