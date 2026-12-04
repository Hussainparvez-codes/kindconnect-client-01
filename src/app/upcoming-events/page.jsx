"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  Loader2,
  Share2,
  Users,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function UpcomingEventsPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [joiningId, setJoiningId] = useState("");
  const [joinedEvents, setJoinedEvents] = useState({});
  const [joinMessages, setJoinMessages] = useState({});

  // Fetch upcoming events
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch(`${API_URL}/api/events`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load events");
        }

        setEvents(result.events || []);
      } catch (err) {
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Join Event
  const handleJoin = async (event) => {
    if (!session) {
      router.push("/login");
      return;
    }

    try {
      setJoiningId(event._id);

      setJoinMessages((prev) => ({
        ...prev,
        [event._id]: "",
      }));

      const tokenResponse = await authClient.token();
      const token = tokenResponse?.data?.token;

      if (!token) {
        throw new Error(
          "Authentication token not found. Please login again."
        );
      }

      const response = await fetch(
        `${API_URL}/api/events/${event._id}/join`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const result = await response.json();

      if (response.status === 409) {
        setJoinedEvents((prev) => ({
          ...prev,
          [event._id]: true,
        }));

        setJoinMessages((prev) => ({
          ...prev,
          [event._id]: "You have already joined this event.",
        }));

        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to join event");
      }

      setJoinedEvents((prev) => ({
        ...prev,
        [event._id]: true,
      }));

      setJoinMessages((prev) => ({
        ...prev,
        [event._id]: "Joined Successfully!",
      }));
    } catch (err) {
      setJoinMessages((prev) => ({
        ...prev,
        [event._id]: err.message || "Unable to join event.",
      }));
    } finally {
      setJoiningId("");
    }
  };

  // Share Event
  const handleShare = async (event) => {
    const eventURL = `${window.location.origin}/events/${event._id}`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: event.title,
          text: `Join this event: ${event.title}`,
          url: eventURL,
        });
      } else {
        await navigator.clipboard.writeText(eventURL);
        alert("Event link copied successfully!");
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        alert("Unable to share event.");
      }
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12 dark:bg-slate-950">
      <div className="mx-auto max-w-6xl">

        {/* Header */}
        <div className="mb-10 text-center">
          <p className="mb-3 font-semibold text-green-600">
            MAKE A DIFFERENCE
          </p>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white md:text-4xl">
            Upcoming Events
          </h1>

          <p className="mt-3 text-gray-600 dark:text-gray-400">
            Discover events and join your community.
          </p>
        </div>

        {/* Loading */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2
              className="animate-spin text-green-600"
              size={36}
            />
          </div>
        ) : error ? (
          <p className="py-12 text-center text-red-500">
            {error}
          </p>
        ) : events.length === 0 ? (
          /* Empty State */
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm dark:bg-slate-900">
            <h2 className="text-xl font-semibold dark:text-white">
              No Upcoming Events
            </h2>

            <p className="mt-2 text-gray-500">
              Be the first to create an event!
            </p>

            <Link
              href="/create-event"
              className="mt-5 inline-block rounded-lg bg-green-600 px-6 py-3 text-white transition hover:bg-green-700"
            >
              Create Event
            </Link>
          </div>
        ) : (
          /* Event Cards */
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <article
                key={event._id}
                className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:bg-slate-900"
              >
                {/* Event Image */}
                <img
                  src={event.thumbnail}
                  alt={event.title}
                  className="h-52 w-full object-cover"
                />

                <div className="p-5">

                  {/* Event Type */}
                  <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                    {event.type}
                  </span>

                  {/* Event Title */}
                  <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
                    {event.title}
                  </h2>

                  {/* Description */}
                  <p className="mt-2 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                    {event.description}
                  </p>

                  {/* Event Information */}
                  <div className="mt-4 space-y-2 text-sm text-gray-500">
                    <p className="flex items-center gap-2">
                      <CalendarDays size={16} />
                      {new Date(
                        `${event.eventDate}T00:00:00`
                      ).toLocaleDateString()}
                    </p>

                    <p className="flex items-center gap-2">
                      <MapPin size={16} />
                      {event.location}
                    </p>
                  </div>

                  {/* View Event - Full Width */}
                  <Link
                    href={`/events/${event._id}`}
                    className="mt-5 block w-full rounded-lg bg-green-600 py-3 text-center font-semibold text-white transition hover:bg-green-700"
                  >
                    View Event
                  </Link>

                  {/* Join & Share - Side by Side */}
                  <div className="mt-3 grid grid-cols-2 gap-3">

                    {/* Join Event */}
                    <button
                      onClick={() => handleJoin(event)}
                      disabled={
                        joiningId === event._id ||
                        joinedEvents[event._id]
                      }
                      className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                    >
                      {joiningId === event._id ? (
                        <Loader2
                          size={18}
                          className="animate-spin"
                        />
                      ) : (
                        <Users size={18} />
                      )}

                      <span className="text-sm">
                        {joiningId === event._id
                          ? "Joining..."
                          : joinedEvents[event._id]
                          ? "Joined"
                          : "Join"}
                      </span>
                    </button>

                    {/* Share Event */}
                    <button
                      onClick={() => handleShare(event)}
                      className="flex items-center justify-center gap-2 rounded-lg border border-green-600 px-3 py-3 font-semibold text-green-600 transition hover:bg-green-50 dark:hover:bg-slate-800"
                    >
                      <Share2 size={18} />
                      <span className="text-sm">
                        Share
                      </span>
                    </button>
                  </div>

                  {/* Join Message */}
                  {joinMessages[event._id] && (
                    <p className="mt-2 text-center text-sm text-green-600">
                      {joinMessages[event._id]}
                    </p>
                  )}

                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}