// @/pages/User/Calendar/components/eventModal.tsx
import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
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
  primary: "#993300", // brand reddish-brown
  surface: "#FFFFFF", // pure white
  border: "#E5E7EB", // light gray border
  divider: "#F3F4F6", // light gray divider
  shadowStrong: "rgba(0, 0, 0, 0.1)",
  textPrimary: "#111827", // gray-900
  textSecondary: "#4B5563", // gray-700
  textTertiary: "#9CA3AF", // gray-400
  gradientSuccess: "linear-gradient(135deg, #10B981, #34D399)", // green gradient
  gradientPrimary: "linear-gradient(135deg, #993300, #CC4400)", // brand reddish gradient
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
    scope: "team" as "team" | "mentor" | "personal",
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
        scope: event.scope || "team",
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
        scope: "team",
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

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            className="relative w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border bg-white border-gray-200"
          >
            {/* Header */}
            <div
              className="px-6 py-4 border-b flex items-center justify-between border-gray-100"
            >
              <h2
                className="text-xl font-semibold text-gray-900"
              >
                {event ? "Edit Event" : "Create New Event"}
              </h2>
              <button
                onClick={onClose}
                className="p-2 rounded-lg transition-colors hover:bg-gray-100 text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs */}
            <div
              className="flex px-6 pt-4 gap-2 border-b border-gray-100"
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
                    activeTab === tab.id 
                      ? "border-b-2 border-[#993300] text-[#993300]" 
                      : "text-gray-500 hover:text-gray-700 border-b-2 border-transparent"
                  }`}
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
                      className="block text-sm font-medium mb-1 text-gray-700"
                    >
                      Event Title *
                    </label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) =>
                        setFormData({ ...formData, title: e.target.value })
                      }
                      className="w-full px-4 py-2.5 rounded-xl text-sm border border-gray-300 focus:ring-2 focus:ring-[#993300]/20 focus:border-[#993300] text-gray-900"
                      placeholder="Enter event title"
                    />
                  </div>

                  {/* Date & Time */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label
                        className="block text-sm font-medium mb-1 text-gray-700"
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
                        className="w-full px-4 py-2.5 rounded-xl text-sm border border-gray-300 focus:ring-2 focus:ring-[#993300]/20 focus:border-[#993300] text-gray-900"
                      />
                    </div>
                    <div>
                      <label
                        className="block text-sm font-medium mb-1 text-gray-700"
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
                        className="w-full px-4 py-2.5 rounded-xl text-sm border border-gray-300 focus:ring-2 focus:ring-[#993300]/20 focus:border-[#993300] text-gray-900"
                      />
                    </div>
                  </div>

                  {/* Event Type, Priority & Audience Scope */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label
                        className="block text-sm font-medium mb-1 text-gray-700"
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
                        className="w-full px-4 py-2.5 rounded-xl text-sm border border-gray-300 focus:ring-2 focus:ring-[#993300]/20 focus:border-[#993300] text-gray-900 bg-white"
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
                        className="block text-sm font-medium mb-1 text-gray-700"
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
                        className="w-full px-4 py-2.5 rounded-xl text-sm border border-gray-300 focus:ring-2 focus:ring-[#993300]/20 focus:border-[#993300] text-gray-900 bg-white"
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
                    <div>
                      <label
                        className="block text-sm font-medium mb-1 text-gray-700"
                      >
                        Audience Scope
                      </label>
                      <select
                        value={formData.scope}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            scope: e.target.value as "team" | "mentor" | "personal",
                          })
                        }
                        className="w-full px-4 py-2.5 rounded-xl text-sm border border-gray-300 focus:ring-2 focus:ring-[#993300]/20 focus:border-[#993300] text-gray-900 bg-white"
                      >
                        <option value="team">Team (Shared)</option>
                        <option value="mentor">Mentor (Reviews/Sync)</option>
                        <option value="personal">Personal (Private)</option>
                      </select>
                    </div>
                  </div>

                  {/* Location/Meeting Link */}
                  <div>
                    <label
                      className="block text-sm font-medium mb-1 text-gray-700"
                    >
                      Location
                    </label>
                    <div className="flex gap-4">
                      <div className="flex-1 relative">
                        <MapPin
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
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
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border border-gray-300 focus:ring-2 focus:ring-[#993300]/20 focus:border-[#993300] text-gray-900"
                          placeholder="Add location"
                        />
                      </div>
                      <div className="flex-1 relative">
                        <Video
                          className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400"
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
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm border border-gray-300 focus:ring-2 focus:ring-[#993300]/20 focus:border-[#993300] text-gray-900"
                          placeholder="Meeting link"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  <div>
                    <label
                      className="block text-sm font-medium mb-1 text-gray-700"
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
                      className="w-full px-4 py-2.5 rounded-xl text-sm resize-none border border-gray-300 focus:ring-2 focus:ring-[#993300]/20 focus:border-[#993300] text-gray-900"
                      placeholder="Add event description"
                    />
                  </div>

                  {/* Recurring */}
                  <div className="flex items-center gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.recurring}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            recurring: e.target.checked,
                          })
                        }
                        className="rounded text-[#993300] focus:ring-[#993300] w-4 h-4"
                      />
                      <span
                        className="text-sm font-medium text-gray-700"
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
                        className="px-3 py-1.5 rounded-lg text-sm border border-gray-300 text-gray-900 bg-white"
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
                    className="text-sm text-gray-500"
                  >
                    Add team members to this event
                  </p>
                  <div
                    className="p-8 text-center rounded-xl bg-gray-50 border border-dashed border-gray-200"
                  >
                    <Users
                      className="w-12 h-12 mx-auto mb-3 text-gray-400"
                    />
                    <p className="text-sm text-gray-600">
                      Participant management coming soon
                    </p>
                  </div>
                </div>
              )}

              {activeTab === "notifications" && (
                <div className="space-y-4">
                  <p
                    className="text-sm text-gray-500"
                  >
                    Set reminders for this event
                  </p>
                  <div className="space-y-2">
                    {[5, 15, 30, 60].map((minutes) => (
                      <label
                        key={minutes}
                        className="flex items-center gap-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer border border-gray-100"
                      >
                        <input
                          type="checkbox"
                          className="rounded text-[#993300] focus:ring-[#993300] w-4 h-4"
                        />
                        <span
                          className="text-sm text-gray-700 font-medium"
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
              className="px-6 py-4 border-t flex items-center justify-end gap-3 border-gray-100"
            >
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmit}
                disabled={!formData.title.trim() || isSubmitting}
                className="px-6 py-2 rounded-lg text-sm font-medium text-white transition-all hover:shadow-md disabled:opacity-50"
                style={{
                  background: colors.gradientPrimary,
                  boxShadow: "0 4px 12px rgba(153, 51, 0, 0.25)",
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
    </AnimatePresence>,
    document.body
  );
};

export default EventModal;
