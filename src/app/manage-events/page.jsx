
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  Pencil,
  Trash2,
  Loader2,
  Plus,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function ManageEventsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.push("/login");
      return;
    }

    const fetchMyEvents = async () => {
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
          throw new Error(result.message || "Failed to fetch events.");
        }

        setEvents(result.events || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyEvents();
  }, [session, isPending, router]);

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this event?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);
      setError("");

      const tokenResponse = await authClient.token();
      const token = tokenResponse.data?.token;

      if (tokenResponse.error || !token) {
        throw new Error("Authentication token পাওয়া যায়নি।");
      }

      const response = await fetch(`${API_URL}/api/events/${id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to delete event.");
      }

      setEvents((previousEvents) =>
        previousEvents.filter((event) => event._id !== id)
      );

      alert("Event deleted successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  if (isPending || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-green-600" size={36} />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Manage Events
            </h1>
            <p className="mt-2 text-gray-500">
              Manage all the events you have created.
            </p>
          </div>

          <Link
            href="/create-event"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-5 py-3 font-semibold text-white hover:bg-green-700"
          >
            <Plus size={19} />
            Create Event
          </Link>
        </div>

        {error && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-600 dark:bg-red-950">
            {error}
          </div>
        )}

        {events.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm dark:bg-slate-900">
            <h2 className="text-xl font-bold dark:text-white">
              No Events Created Yet!
            </h2>

            <p className="mt-3 text-gray-500">
              You have not created any events yet.
            </p>

            <Link
              href="/create-event"
              className="mt-6 inline-flex rounded-lg bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
            >
              Create Your First Event
            </Link>
          </div>
        ) : (
          <>
            <p className="mb-5 font-medium text-gray-600 dark:text-gray-300">
              Total Events: {events.length}
            </p>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <article
                  key={event._id}
                  className="overflow-hidden rounded-xl bg-white shadow-sm dark:bg-slate-900"
                >
                  <img
                    src={event.thumbnail}
                    alt={event.title}
                    className="h-48 w-full object-cover"
                  />

                  <div className="p-5">
                    <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
                      {event.type}
                    </span>

                    <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
                      {event.title}
                    </h2>

                    <p className="mt-3 flex items-center gap-2 text-sm text-gray-500">
                      <CalendarDays size={17} />
                      {event.eventDate}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                      <MapPin size={17} />
                      {event.location}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <Link
                        href={`/manage-events/edit/${event._id}`}
                        className="flex items-center justify-center gap-2 rounded-lg border border-green-600 py-2.5 font-semibold text-green-600 hover:bg-green-50 dark:hover:bg-slate-800"
                      >
                        <Pencil size={17} />
                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() => handleDelete(event._id)}
                        disabled={deletingId === event._id}
                        className="flex items-center justify-center gap-2 rounded-lg bg-red-600 py-2.5 font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                      >
                        {deletingId === event._id ? (
                          <Loader2 size={17} className="animate-spin" />
                        ) : (
                          <Trash2 size={17} />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
