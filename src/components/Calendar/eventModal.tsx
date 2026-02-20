// @/pages/User/Calendar/components/eventModal.tsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Calendar, Users, MapPin, Video, Bell } from "lucide-react";
import { format } from "date-fns";
import {
  EventModalProps,
  EventType,
  EventPriority,
} from "@/components/Calendar/types";
import { EVENT_TYPES, PRIORITY_COLORS } from "@/components/Calendar/eventTypes";

const colors = {
  primary: "rgb(139, 105, 73)",
  surface: "rgb(255, 253, 250)",
  border: "rgba(139, 105, 73, 0.15)",
  divider: "rgba(139, 105, 73, 0.08)",
  shadowStrong: "rgba(0, 0, 0, 0.1)",
  textPrimary: "rgb(79, 60, 42)",
  textSecondary: "rgb(124, 94, 66)",
  textTertiary: "rgb(156, 133, 109)",
  gradientSuccess:
    "linear-gradient(135deg, rgb(135, 157, 115), rgb(156, 141, 124))",
  gradientPrimary:
    "linear-gradient(135deg, rgb(139, 105, 73), rgb(181, 153, 127))",
};

const EventModal: React.FC<EventModalProps> = ({
  isOpen,
  onClose,
  onSave,
  event,
  selectedDate,
}) => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    startDate: selectedDate || new Date(),
    deadline: selectedDate || new Date(),
    type: "meeting" as EventType,
    priority: "medium" as EventPriority,
    location: "",
    meetingLink: "",
    participants: [] as string[],
    recurring: false,
    recurrencePattern: undefined as
      | "daily"
      | "weekly"
      | "monthly"
      | "yearly"
      | undefined,
    reminders: [] as { time: number; type: "email" | "push" | "sms" }[],
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState<
    "details" | "participants" | "notifications"
  >("details");

  useEffect(() => {
    if (event) {
      setFormData({
        title: event.title,
        description: event.description || "",
        startDate: event.startDate,
        deadline: event.deadline,
        type: event.type,
        priority: event.priority,
        location: event.location || "",
        meetingLink: event.meetingLink || "",
        participants: event.participants || [],
        recurring: event.recurring || false,
        recurrencePattern: event.recurrencePattern,
        reminders:
          event.notifications?.map((n) => ({ time: n.time, type: n.type })) ||
          [],
      });
    } else if (selectedDate) {
      const deadline = new Date(selectedDate);
      deadline.setHours(deadline.getHours() + 1);
      setFormData((prev) => ({
        ...prev,
        startDate: selectedDate,
        deadline: deadline,
      }));
    }
  }, [event, selectedDate]);

  const handleSubmit = async () => {
    if (!formData.title.trim()) return;

    setIsSubmitting(true);
    try {
      await onSave({
        ...formData,
        id: event?.id,
        createdAt: event?.createdAt || new Date(),
        updatedAt: new Date(),
        createdBy: event?.createdBy || "current-user",
      });
      onClose();
    } catch (error) {
      console.error("Failed to save event:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "rgba(79, 60, 42, 0.6)" }}
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative w-full max-w-2xl rounded-2xl overflow-hidden"
            style={{
              backgroundColor: colors.surface,
              border: `1px solid ${colors.border}`,
              boxShadow: `0 24px 48px ${colors.shadowStrong}`,
            }}
          >
            {/* Header */}
            <div
              className="px-6 py-4 border-b flex items-center justify-between"
              style={{ borderColor: colors.divider }}
            >
              <h2
                className="text-xl font-semibold"
                style={{ color: colors.textPrimary }}
              >
                {event ? "Edit Event" : "Create New Event"}
              </h2>
              <button
                onClick={onClose}
                className="p-2 rounded-lg transition-colors hover:bg-opacity-30"
                style={{ color: colors.textSecondary }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div
              className="flex px-6 pt-4 gap-2"
              style={{ borderBottom: `1px solid ${colors.divider}` }}
            >
              {[
                { id: "details" as const, label: "Details", icon: Calendar },
                { id: "participants" as const, label: "Participants", icon: Users },
                { id: "notifications" as const, label: "Reminders", icon: Bell },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-t-lg text-sm font-medium transition-all ${
                    activeTab === tab.id ? "border-b-2" : ""
                  }`}
                  style={{
                    color:
                      activeTab === tab.id
                        ? colors.primary
                        : colors.textSecondary,
                    borderBottomColor: colors.primary,
                  }}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Form */}
            <div className="p-6 max-h-[60vh] overflow-y-auto">
              {activeTab === "details" && (
                <div className="space-y-4">
                  {/* Title */}
                  <div>
                    <label
                      className="block text-sm font-medium mb-1"
                      style={{ color: colors.textSecondary }}
                    >
                      Event Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-xl text-sm"
                      style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        color: colors.textPrimary,
                      }}
                      placeholder="Enter event title"
                    />
                  </div>

                  {/* Date & Time */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        className="block text-sm font-medium mb-1"
                        style={{ color: colors.textSecondary }}
                      >
                        Start Date
                      </label>
                      <input
                        type="datetime-local"
                        value={format(formData.startDate, "yyyy-MM-dd'T'HH:mm")}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            startDate: new Date(e.target.value),
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl text-sm"
                        style={{
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary,
                        }}
                      />
                    </div>
                    <div>
                      <label
                        className="block text-sm font-medium mb-1"
                        style={{ color: colors.textSecondary }}
                      >
                        End Date
                      </label>
                      <input
                        type="datetime-local"
                        value={format(formData.deadline, "yyyy-MM-dd'T'HH:mm")}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            deadline: new Date(e.target.value),
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl text-sm"
                        style={{
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary,
                        }}
                      />
                    </div>
                  </div>

                  {/* Event Type & Priority */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        className="block text-sm font-medium mb-1"
                        style={{ color: colors.textSecondary }}
                      >
                        Event Type
                      </label>
                      <select
                        value={formData.type}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            type: e.target.value as EventType,
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl text-sm"
                        style={{
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary,
                        }}
                      >
                        {Object.entries(EVENT_TYPES).map(([key, config]) => (
                          <option key={key} value={key}>
                            {config.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        className="block text-sm font-medium mb-1"
                        style={{ color: colors.textSecondary }}
                      >
                        Priority
                      </label>
                      <select
                        value={formData.priority}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            priority: e.target.value as EventPriority,
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl text-sm"
                        style={{
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary,
                        }}
                      >
                        {Object.entries(PRIORITY_COLORS).map(
                          ([key, config]) => (
                            <option key={key} value={key}>
                              {config.label}
                            </option>
                          ),
                        )}
                      </select>
                    </div>
                  </div>

                  {/* Location/Meeting Link */}
                  <div>
                    <label
                      className="block text-sm font-medium mb-1"
                      style={{ color: colors.textSecondary }}
                    >
                      Location
                    </label>
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <MapPin
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
                          style={{ color: colors.textTertiary }}
                        />
                        <input
                          type="text"
                          value={formData.location}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              location: e.target.value,
                            })
                          }
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
                          style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            color: colors.textPrimary,
                          }}
                          placeholder="Add location"
                        />
                      </div>
                      <div className="flex-1 relative">
                        <Video
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4"
                          style={{ color: colors.textTertiary }}
                        />
                        <input
                          type="url"
                          value={formData.meetingLink}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              meetingLink: e.target.value,
                            })
                          }
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm"
                          style={{
                            backgroundColor: colors.surface,
                            border: `1px solid ${colors.border}`,
                            color: colors.textPrimary,
                          }}
                          placeholder="Meeting link"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label
                      className="block text-sm font-medium mb-1"
                      style={{ color: colors.textSecondary }}
                    >
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      rows={4}
                      className="w-full px-4 py-2.5 rounded-xl text-sm resize-none"
                      style={{
                        backgroundColor: colors.surface,
                        border: `1px solid ${colors.border}`,
                        color: colors.textPrimary,
                      }}
                      placeholder="Add event description"
                    />
                  </div>

                  {/* Recurring */}
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={formData.recurring}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            recurring: e.target.checked,
                          })
                        }
                        className="rounded"
                        style={{ accentColor: colors.primary }}
                      />
                      <span
                        className="text-sm"
                        style={{ color: colors.textPrimary }}
                      >
                        Recurring event
                      </span>
                    </label>
                    {formData.recurring && (
                      <select
                        value={formData.recurrencePattern}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            recurrencePattern: e.target.value as "daily" | "weekly" | "monthly" | "yearly" | undefined,
                          })
                        }
                        className="px-3 py-1.5 rounded-lg text-sm"
                        style={{
                          backgroundColor: colors.surface,
                          border: `1px solid ${colors.border}`,
                          color: colors.textPrimary,
                        }}
                      >
                        <option value="daily">Daily</option>
                        <option value="weekly">Weekly</option>
                        <option value="monthly">Monthly</option>
                        <option value="yearly">Yearly</option>
                      </select>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "participants" && (
                <div className="space-y-4">
                  <p
                    className="text-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    Add team members to this event
                  </p>
                  {/* Participant selection UI would go here */}
                  <div
                    className="p-8 text-center rounded-xl"
                    style={{ backgroundColor: `${colors.primary}04` }}
                  >
                    <Users
                      className="w-12 h-12 mx-auto mb-3"
                      style={{ color: colors.textTertiary }}
                    />
                    <p style={{ color: colors.textSecondary }}>
                      Participant management coming soon
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "notifications" && (
                <div className="space-y-4">
                  <p
                    className="text-sm"
                    style={{ color: colors.textSecondary }}
                  >
                    Set reminders for this event
                  </p>
                  <div className="space-y-2">
                    {[5, 15, 30, 60].map((minutes) => (
                      <label
                        key={minutes}
                        className="flex items-center gap-3 p-3 rounded-lg"
                        style={{ backgroundColor: `${colors.primary}04` }}
                      >
                        <input
                          type="checkbox"
                          className="rounded"
                          style={{ accentColor: colors.primary }}
                        />
                        <span
                          className="text-sm"
                          style={{ color: colors.textPrimary }}
                        >
                          {minutes} minutes before
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div
              className="px-6 py-4 border-t flex items-center justify-end gap-3"
              style={{ borderColor: colors.divider }}
            >
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                style={{ color: colors.textSecondary }}
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!formData.title.trim() || isSubmitting}
                className="px-6 py-2 rounded-lg text-sm font-medium text-white transition-all hover:shadow-md disabled:opacity-50"
                style={{
                  background: colors.gradientPrimary,
                  boxShadow: `0 4px 12px ${colors.primary}30`,
                }}
              >
                {isSubmitting
                  ? "Saving..."
                  : event
                    ? "Update Event"
                    : "Create Event"}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default EventModal;
