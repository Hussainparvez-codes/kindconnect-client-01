
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function EditEventPage() {
  const router = useRouter();
  const { id } = useParams();
  const { data: session, isPending } = authClient.useSession();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    type: "",
    thumbnail: "",
    location: "",
    eventDate: "",
  });

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.push("/login");
      return;
    }

    const fetchEvent = async () => {
      try {
        const tokenResponse = await authClient.token();
        const token = tokenResponse.data?.token;

        if (tokenResponse.error || !token) {
          throw new Error("Authentication token পাওয়া যায়নি।");
        }

        const response = await fetch(`${API_URL}/api/my-events`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Events load করা যায়নি।");
        }

        const event = (result.events || []).find(
          (item) => item._id === id
        );

        if (!event) {
          throw new Error("Event পাওয়া যায়নি অথবা এটি তোমার তৈরি করা নয়।");
        }

        setFormData({
          title: event.title || "",
          description: event.description || "",
          type: event.type || "",
          thumbnail: event.thumbnail || "",
          location: event.location || "",
          eventDate: event.eventDate
            ? String(event.eventDate).slice(0, 10)
            : "",
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchEvent();
  }, [session, isPending, router, id]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    const { title, description, type, thumbnail, location, eventDate } =
      formData;

    if (
      !title.trim() ||
      !description.trim() ||
      !type.trim() ||
      !thumbnail.trim() ||
      !location.trim() ||
      !eventDate
    ) {
      setError("সবগুলো ঘর পূরণ করো।");
      return;
    }

    if (new Date(`${eventDate}T00:00:00`) < new Date(new Date().toDateString())) {
      setError("আগের তারিখ নির্বাচন করা যাবে না।");
      return;
    }

    try {
      setSaving(true);

      const tokenResponse = await authClient.token();
      const token = tokenResponse.data?.token;

      if (tokenResponse.error || !token) {
        throw new Error("Authentication token পাওয়া যায়নি।");
      }

      const response = await fetch(`${API_URL}/api/events/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Event update করা যায়নি।");
      }

      setSuccess("Event সফলভাবে update হয়েছে!");

      setTimeout(() => {
        router.push("/manage-events");
      }, 1000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/manage-events"
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-600 hover:text-green-600 dark:text-gray-300"
        >
          <ArrowLeft size={18} />
          Back to Manage Events
        </Link>

        <div className="rounded-2xl bg-white p-6 shadow-sm dark:bg-gray-900 sm:p-8">
          <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
            Edit Event
          </h1>
          <p className="mb-7 text-sm text-gray-500 dark:text-gray-400">
            তোমার Event-এর তথ্য পরিবর্তন করো।
          </p>

          {error && (
            <p className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950">
              {error}
            </p>
          )}

          {success && (
            <p className="mb-5 rounded-lg bg-green-50 p-3 text-sm text-green-700 dark:bg-green-950">
              {success}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-medium dark:text-white">
                Event Title
              </label>
              <input
                name="title"
                value={formData.title}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-transparent p-3 outline-none focus:border-green-500 dark:border-gray-700 dark:text-white"
                placeholder="Enter event title"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium dark:text-white">
                Description
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={5}
                className="w-full rounded-lg border border-gray-300 bg-transparent p-3 outline-none focus:border-green-500 dark:border-gray-700 dark:text-white"
                placeholder="Describe your event"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium dark:text-white">
                Event Type
              </label>
              <input
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-transparent p-3 outline-none focus:border-green-500 dark:border-gray-700 dark:text-white"
                placeholder="e.g. Charity, Education, Environment"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium dark:text-white">
                Thumbnail Image URL
              </label>
              <input
                name="thumbnail"
                type="url"
                value={formData.thumbnail}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-transparent p-3 outline-none focus:border-green-500 dark:border-gray-700 dark:text-white"
                placeholder="https://example.com/image.jpg"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium dark:text-white">
                Location
              </label>
              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-transparent p-3 outline-none focus:border-green-500 dark:border-gray-700 dark:text-white"
                placeholder="Enter event location"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium dark:text-white">
                Event Date
              </label>
              <input
                name="eventDate"
                type="date"
                min={new Date().toLocaleDateString("en-CA")}
                value={formData.eventDate}
                onChange={handleChange}
                className="w-full rounded-lg border border-gray-300 bg-transparent p-3 outline-none focus:border-green-500 dark:border-gray-700 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <Save size={18} />
              )}
              {saving ? "Updating..." : "Update Event"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
