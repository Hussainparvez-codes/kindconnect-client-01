
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  Loader2,
  ArrowRight,
  LogOut,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function JoinedEventsPage() {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [leavingId, setLeavingId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ======================================
  // FETCH MY JOINED EVENTS
  // ======================================

  const fetchJoinedEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const tokenResponse = await authClient.token();
      const token = tokenResponse?.data?.token;

      if (tokenResponse?.error || !token) {
        throw new Error("Authentication token পাওয়া যায়নি।");
      }

      const response = await fetch(
        `${API_URL}/api/joined-events`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load joined events."
        );
      }

      setEvents(result.events || []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  // ======================================
  // AUTHENTICATION & INITIAL FETCH
  // ======================================

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.push("/login");
      return;
    }

    fetchJoinedEvents();
  }, [session, isPending, router, fetchJoinedEvents]);

  // ======================================
  // LEAVE EVENT
  // ======================================

  const handleLeaveEvent = async (event) => {
    const confirmed = window.confirm(
      `Are you sure you want to leave "${event.title}"?`
    );

    if (!confirmed) return;

    try {
      setLeavingId(event._id);
      setError("");
      setSuccess("");

      const tokenResponse = await authClient.token();
      const token = tokenResponse?.data?.token;

      if (tokenResponse?.error || !token) {
        throw new Error("Authentication token পাওয়া যায়নি।");
      }

      const response = await fetch(
        `${API_URL}/api/events/${event._id}/leave`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to leave event."
        );
      }

      // Remove event from the current page
      setEvents((previousEvents) =>
        previousEvents.filter(
          (item) => item._id !== event._id
        )
      );

      setSuccess("You have successfully left the event!");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLeavingId(null);
    }
  };

  // ======================================
  // LOADING
  // ======================================

  if (isPending || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2
          className="animate-spin text-green-600"
          size={36}
        />
      </div>
    );
  }

  // ======================================
  // PAGE UI
  // ======================================

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl">

        {/* PAGE HEADER */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            My Joined Events
          </h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Events you have joined.
          </p>
        </div>

        {/* SUCCESS MESSAGE */}
        {success && (
          <div className="mb-6 rounded-xl bg-green-50 p-4 text-green-700 dark:bg-green-950 dark:text-green-300">
            {success}
          </div>
        )}

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-6 rounded-xl bg-red-50 p-5 text-red-600 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {/* EMPTY STATE */}
        {events.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center shadow-sm dark:bg-slate-900">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              No Joined Events Yet!
            </h2>

            <p className="mt-3 text-gray-500 dark:text-gray-400">
              You haven't joined any events yet.
            </p>

            <Link
              href="/upcoming-events"
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
            >
              Explore Events
              <ArrowRight size={18} />
            </Link>
          </div>
        ) : (

          /* JOINED EVENTS GRID */

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event._id}
                className="overflow-hidden rounded-xl bg-white shadow-sm transition hover:shadow-md dark:bg-slate-900"
              >

                {/* EVENT IMAGE */}
                <img
                  src={event.thumbnail}
                  alt={event.title}
                  className="h-48 w-full object-cover"
                />

                <div className="p-5">

                  {/* EVENT TYPE */}
                  <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700 dark:bg-green-900/40 dark:text-green-300">
                    {event.type}
                  </span>

                  {/* EVENT TITLE */}
                  <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
                    {event.title}
                  </h2>

                  {/* EVENT DATE */}
                  <p className="mt-3 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <CalendarDays size={17} />
                    {event.eventDate}
                  </p>

                  {/* EVENT LOCATION */}
                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <MapPin size={17} />
                    {event.location}
                  </p>

                  {/* VIEW DETAILS BUTTON */}
                  <Link
                    href={`/events/${event._id}`}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 py-3 font-semibold text-white transition hover:bg-green-700"
                  >
                    View Details
                    <ArrowRight size={18} />
                  </Link>

                  {/* LEAVE EVENT BUTTON */}
                  <button
                    type="button"
                    onClick={() => handleLeaveEvent(event)}
                    disabled={leavingId === event._id}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 bg-red-50 py-3 font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400 dark:hover:bg-red-950"
                  >
                    {leavingId === event._id ? (
                      <>
                        <Loader2
                          size={18}
                          className="animate-spin"
                        />
                        Leaving...
                      </>
                    ) : (
                      <>
                        <LogOut size={18} />
                        Leave Event
                      </>
                    )}
                  </button>

                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
