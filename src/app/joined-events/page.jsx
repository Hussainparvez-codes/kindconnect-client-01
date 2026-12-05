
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

  // Fetch Joined Events
  const fetchJoinedEvents = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const tokenResponse = await authClient.token();
      const token = tokenResponse?.data?.token;

      if (!token) {
        throw new Error("Authentication token পাওয়া যায়নি।");
      }

      const response = await fetch(`${API_URL}/api/joined-events`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Joined events load করা যায়নি।"
        );
      }

      setEvents(result.events || []);
    } catch (err) {
      console.error("Fetch Joined Events Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Check Login and Load Events
  useEffect(() => {
    if (isPending) return;

    if (!session) {
      router.push("/login");
      return;
    }

    fetchJoinedEvents();
  }, [session, isPending, router, fetchJoinedEvents]);

  // Leave Event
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

      if (!token) {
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
          result.message || "Event থেকে leave করা যায়নি।"
        );
      }

      setEvents((previousEvents) =>
        previousEvents.filter(
          (item) => item._id !== event._id
        )
      );

      setSuccess("You have successfully left the event!");
    } catch (err) {
      console.error("Leave Event Error:", err);
      setError(err.message || "Something went wrong.");
    } finally {
      setLeavingId(null);
    }
  };

  // Loading State
  if (isPending || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            My Joined Events
          </h1>

          <p className="mt-2 text-gray-600">
            Manage all the events you have joined.
          </p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-6 rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Empty State */}
        {events.length === 0 ? (
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
            <div className="mb-4 text-5xl">📅</div>

            <h2 className="text-xl font-bold text-gray-800">
              No Joined Events Yet
            </h2>

            <p className="mt-2 text-gray-500">
              You have not joined any events yet.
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

          /* Events Grid */
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (

              <div
                key={event._id}
                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md"
              >

                {/* Event Image */}
                <div className="h-48 overflow-hidden bg-gray-100">
                  {event.thumbnail ? (
                    <img
                      src={event.thumbnail}
                      alt={event.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-5xl">
                      🤝
                    </div>
                  )}
                </div>

                {/* Event Content */}
                <div className="p-5">

                  {/* Event Type */}
                  {event.type && (
                    <span className="inline-block rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      {event.type}
                    </span>
                  )}

                  {/* Event Title */}
                  <h2 className="mt-3 line-clamp-2 text-xl font-bold text-gray-900">
                    {event.title}
                  </h2>

                  {/* Event Information */}
                  <div className="mt-4 space-y-3 text-sm text-gray-600">

                    {/* Correct Date Field */}
                    <p className="flex items-center gap-2">
                      <CalendarDays
                        size={17}
                        className="shrink-0 text-green-600"
                      />

                      {event.eventDate
                        ? new Date(event.eventDate).toLocaleDateString(
                            "en-GB",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                            }
                          )
                        : "Date not available"}
                    </p>

                    {/* Location */}
                    <p className="flex items-center gap-2">
                      <MapPin
                        size={17}
                        className="shrink-0 text-green-600"
                      />

                      <span className="line-clamp-1">
                        {event.location || "Location not available"}
                      </span>
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-5 flex items-center gap-3">

                    {/* View Details */}
                    <Link
                      href={`/events/${event._id}`}
                      className="inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
                    >
                      View Details
                      <ArrowRight size={16} />
                    </Link>

                    {/* Leave Event */}
                    <button
                      onClick={() => handleLeaveEvent(event)}
                      disabled={leavingId === event._id}
                      className="inline-flex min-w-0 flex-1 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {leavingId === event._id ? (
                        <>
                          <Loader2
                            size={16}
                            className="animate-spin"
                          />
                          Leaving...
                        </>
                      ) : (
                        <>
                          <LogOut size={16} />
                          Leave Event
                        </>
                      )}
                    </button>

                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
