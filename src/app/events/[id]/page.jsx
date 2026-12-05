
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  CalendarDays,
  MapPin,
  User,
  Share2,
  Loader2,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function EventDetailsPage() {
  const { id } = useParams();
  const router = useRouter();

  const { data: session } = authClient.useSession();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [joining, setJoining] = useState(false);
  const [joined, setJoined] = useState(false);
  const [joinMessage, setJoinMessage] = useState("");
  const [joinError, setJoinError] = useState("");

  // Fetch Event Details
  useEffect(() => {
    let cancelled = false;

    const fetchEvent = async () => {
      try {
        const response = await fetch(`${API_URL}/api/events/${id}`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Event not found");
        }

        if (!cancelled) {
          setEvent(result.event);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Something went wrong");
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    if (id) fetchEvent();

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Restore Joined status after page load / refresh
  useEffect(() => {
    let cancelled = false;

    const fetchJoinedStatus = async () => {
      if (!session?.user || !id) {
        setJoined(false);
        setJoinMessage("");
        return;
      }

      try {
        const tokenResponse = await authClient.token();
        const token = tokenResponse?.data?.token;

        if (!token) return;

        const response = await fetch(`${API_URL}/api/joined-events`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          console.error("Could not restore joined status:", response.status);
          return;
        }

        const result = await response.json();

        if (!cancelled && result.success && Array.isArray(result.events)) {
          const alreadyJoined = result.events.some((item) => {
            const eventId =
              typeof item === "string"
                ? item
                : item._id || item.eventId;

            return String(eventId) === String(id);
          });

          setJoined(alreadyJoined);

          if (alreadyJoined) {
            setJoinMessage("You have already joined this event.");
          }
        }
      } catch (err) {
        console.error("Fetch Joined Events Error:", err);
      }
    };

    fetchJoinedStatus();

    return () => {
      cancelled = true;
    };
  }, [session, id]);

  // Share Event
  const handleShare = async () => {
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({
          title: event.title,
          text: `Join this event: ${event.title}`,
          url,
        });
      } else {
        await navigator.clipboard.writeText(url);
        alert("Event link copied!");
      }
    } catch (err) {
      if (err.name !== "AbortError") {
        alert("Unable to share event.");
      }
    }
  };

  // Join Event - Same API and token method
  const handleJoin = async () => {
    setJoinMessage("");
    setJoinError("");

    if (!session?.user) {
      router.push("/login");
      return;
    }

    try {
      setJoining(true);

      const tokenResponse = await authClient.token();
      const token = tokenResponse?.data?.token;

      if (tokenResponse?.error || !token) {
        throw new Error(
          "Unable to get authentication token. Please login again."
        );
      }

      const response = await fetch(
        `${API_URL}/api/events/${id}/join`,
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
        setJoined(true);
        setJoinMessage("You have already joined this event.");
        return;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || "Failed to join event.");
      }

      setJoined(true);
      setJoinMessage(
        result.message || "You have successfully joined the event!"
      );
    } catch (err) {
      setJoinError(err.message || "Something went wrong.");
    } finally {
      setJoining(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="animate-spin text-green-600" size={38} />
      </div>
    );
  }

  // Event Not Found
  if (error || !event) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-5">
        <h2 className="text-2xl font-bold dark:text-white">
          Event Not Found
        </h2>

        <p className="text-gray-500">{error}</p>

        <Link
          href="/upcoming-events"
          className="rounded-lg bg-green-600 px-6 py-3 text-white"
        >
          Back to Events
        </Link>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-5 py-12 dark:bg-slate-950">
      <div className="mx-auto max-w-5xl">
        <Link
          href="/upcoming-events"
          className="mb-7 inline-flex items-center gap-2 text-green-600 hover:underline"
        >
          <ArrowLeft size={18} />
          Back to Events
        </Link>

        <article className="overflow-hidden rounded-2xl bg-white shadow-sm dark:bg-slate-900">
          <img
            src={event.thumbnail}
            alt={event.title}
            className="h-64 w-full object-cover md:h-96"
          />

          <div className="p-6 md:p-10">
            <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700">
              {event.type}
            </span>

            <h1 className="mt-5 text-3xl font-bold text-gray-900 dark:text-white md:text-4xl">
              {event.title}
            </h1>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 dark:bg-slate-800">
                <CalendarDays className="text-green-600" />
                <div>
                  <p className="text-sm text-gray-500">Event Date</p>
                  <p className="font-semibold dark:text-white">
                    {new Date(
                      `${event.eventDate}T00:00:00`
                    ).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 dark:bg-slate-800">
                <MapPin className="text-green-600" />
                <div>
                  <p className="text-sm text-gray-500">Location</p>
                  <p className="font-semibold dark:text-white">
                    {event.location}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4 dark:bg-slate-800 sm:col-span-2">
                <User className="text-green-600" />
                <div>
                  <p className="text-sm text-gray-500">Organized By</p>
                  <p className="font-semibold dark:text-white">
                    {event.creatorEmail || "Community Organizer"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-9">
              <h2 className="text-xl font-bold dark:text-white">
                About This Event
              </h2>

              <p className="mt-3 whitespace-pre-line leading-8 text-gray-600 dark:text-gray-300">
                {event.description}
              </p>
            </div>

            {/* Join Success Message */}
            {joinMessage && (
              <div className="mt-6 flex items-center gap-2 rounded-lg bg-green-50 p-4 text-green-700 dark:bg-green-950 dark:text-green-300">
                <CheckCircle size={20} />
                <p>{joinMessage}</p>
              </div>
            )}

            {/* Join Error Message */}
            {joinError && (
              <div className="mt-6 rounded-lg bg-red-50 p-4 text-red-600 dark:bg-red-950 dark:text-red-300">
                {joinError}
              </div>
            )}

            {/* Action Buttons */}
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleShare}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-green-600 py-3 font-semibold text-green-600 hover:bg-green-50 dark:hover:bg-slate-800"
              >
                <Share2 size={18} />
                Share Event
              </button>

              <button
                type="button"
                onClick={handleJoin}
                disabled={joining || joined}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-600 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
              >
                {joining ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Joining...
                  </>
                ) : joined ? (
                  <>
                    <CheckCircle size={18} />
                    Joined
                  </>
                ) : (
                  "Join Event"
                )}
              </button>
            </div>
          </div>
        </article>
      </div>
    </main>
  );
}
