
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  ImagePlus,
  PlusCircle,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Tag,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const EVENT_CATEGORIES = [
  "Education",
  "Environment",
  "Health",
  "Blood Donation",
  "Technology",
  "Sports",
  "Arts & Culture",
  "Animal Welfare",
  "Social Work",
  "Community Development",
  "Disaster Relief",
  "Fundraising",
  "Youth Development",
  "Women Empowerment",
  "Human Rights",
  "Other",
];

export default function CreateEventPage() {
  const router = useRouter();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "",
    customType: "",
    thumbnail: "",
    location: "",
    eventDate: "",
  });

  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
      ...(name === "type" && value !== "Other"
        ? { customType: "" }
        : {}),
    }));

    setMessage({ type: "", text: "" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!API_URL) {
      setMessage({
        type: "error",
        text: "API URL is not configured.",
      });
      return;
    }

    const finalType =
      formData.type === "Other"
        ? formData.customType.trim()
        : formData.type;

    if (!finalType) {
      setMessage({
        type: "error",
        text: "Please select or enter an event category.",
      });
      return;
    }

    if (
      new Date(`${formData.eventDate}T00:00:00`) <=
      new Date(new Date().toDateString())
    ) {
      setMessage({
        type: "error",
        text: "Please select a future event date.",
      });
      return;
    }

    try {
      setLoading(true);

      // Get JWT token from Better Auth
      const tokenResponse = await authClient.token();

      if (tokenResponse.error || !tokenResponse.data?.token) {
        throw new Error(
          "Authentication failed. Please login again."
        );
      }

      // Prepare event data
      const eventData = {
        title: formData.title,
        description: formData.description,
        type: finalType,
        thumbnail: formData.thumbnail,
        location: formData.location,
        eventDate: formData.eventDate,
      };

      // Send event data to Express API
      const response = await fetch(`${API_URL}/api/events`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${tokenResponse.data.token}`,
        },
        body: JSON.stringify(eventData),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(
          result.message || "Failed to create event."
        );
      }

      setMessage({
        type: "success",
        text: "Event created successfully! Redirecting...",
      });

      setFormData({
        title: "",
        description: "",
        type: "",
        customType: "",
        thumbnail: "",
        location: "",
        eventDate: "",
      });

      setTimeout(() => {
        router.push("/upcoming-events");
      }, 1500);
    } catch (error) {
      console.error("Create event error:", error);

      setMessage({
        type: "error",
        text:
          error.message ||
          "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="min-h-screen bg-gray-50 px-4 py-12 dark:bg-slate-950 sm:px-6">
      <div className="mx-auto max-w-3xl">

        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40">
            <PlusCircle size={28} />
          </div>

          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white sm:text-4xl">
            Create an Event
          </h1>

          <p className="mt-3 text-sm text-gray-500 dark:text-gray-400 sm:text-base">
            Bring your community together and make a positive difference.
          </p>
        </div>

        {/* Form Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-slate-900 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Event Title */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                Event Title
              </label>

              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter your event title"
                maxLength={100}
                required
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {/* Description */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                Event Description
              </label>

              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your event..."
                rows={5}
                maxLength={2000}
                required
                className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {/* Event Category */}
            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                <Tag size={17} className="text-emerald-600" />
                Event Category
              </label>

              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">Select event category</option>

                {EVENT_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              {/* Custom Category */}
              {formData.type === "Other" && (
                <div className="mt-4">
                  <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                    Enter Your Event Category
                  </label>

                  <input
                    type="text"
                    name="customType"
                    value={formData.customType}
                    onChange={handleChange}
                    placeholder="Example: Food Distribution, Road Safety..."
                    maxLength={50}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20 dark:border-gray-700 dark:bg-slate-800 dark:text-white"
                  />

                  <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                    Enter any category that is not listed above.
                  </p>
                </div>
              )}
            </div>

            {/* Thumbnail */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                Thumbnail Image URL
              </label>

              <div className="relative">
                <ImagePlus
                  size={19}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="url"
                  name="thumbnail"
                  value={formData.thumbnail}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                  required
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 dark:border-gray-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            {/* Location and Date */}
            <div className="grid gap-6 sm:grid-cols-2">

              {/* Location */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Location
                </label>

                <div className="relative">
                  <MapPin
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Event location"
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 dark:border-gray-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>

              {/* Event Date */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
                  Event Date
                </label>

                <div className="relative">
                  <CalendarDays
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  />

                  <input
                    type="date"
                    name="eventDate"
                    min={new Date().toLocaleDateString("en-CA")}
                    value={formData.eventDate}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-3 text-sm outline-none transition focus:border-emerald-500 dark:border-gray-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Success / Error Message */}
            {message.text && (
              <div
                role="status"
                className={`flex items-start gap-2 rounded-xl p-4 text-sm ${
                  message.type === "success"
                    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300"
                    : "bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-300"
                }`}
              >
                {message.type === "success" ? (
                  <CheckCircle2 size={19} className="shrink-0" />
                ) : (
                  <AlertCircle size={19} className="shrink-0" />
                )}

                <span>{message.text}</span>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 size={19} className="animate-spin" />
                  Creating Event...
                </>
              ) : (
                <>
                  <PlusCircle size={19} />
                  Create Event
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
