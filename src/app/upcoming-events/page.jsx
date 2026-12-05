
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  MapPin,
  Loader2,
  Share2,
  Users,
  Plus,
  Search,
  ArrowUpDown,
  Filter,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const DEFAULT_CATEGORIES = [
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

export default function UpcomingEventsPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [joiningId, setJoiningId] = useState("");
  const [joinedEvents, setJoinedEvents] = useState({});
  const [joinMessages, setJoinMessages] = useState({});

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("latest");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch all events
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        setLoading(true);
        setError("");

        if (!API_URL) {
          throw new Error("API URL is missing. Check your environment variables.");
        }

        const response = await fetch(`${API_URL}/api/events`);
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Failed to load events");
        }

        setEvents(result.events || []);
      } catch (err) {
        console.error("Fetch Events Error:", err);
        setError(err.message || "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Restore Joined status after page load / refresh
  useEffect(() => {
    let cancelled = false;

    const fetchJoinedEvents = async () => {
      if (!session?.user) {
        setJoinedEvents({});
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
          console.error("Could not restore joined events:", response.status);
          return;
        }

        const result = await response.json();

        if (!cancelled && result.success && Array.isArray(result.events)) {
          const joinedMap = {};

          result.events.forEach((event) => {
            const eventId =
              typeof event === "string"
                ? event
                : event._id || event.eventId;

            if (eventId) {
              joinedMap[String(eventId)] = true;
            }
          });

          setJoinedEvents(joinedMap);
        }
      } catch (err) {
        console.error("Fetch Joined Events Error:", err);
      }
    };

    fetchJoinedEvents();

    return () => {
      cancelled = true;
    };
  }, [session]);

  // Categories with event counts
  const categories = useMemo(() => {
    const counts = {};

    events.forEach((event) => {
      const category = event.type?.trim() || "Other";
      counts[category] = (counts[category] || 0) + 1;
    });

    const extraCategories = Object.keys(counts).filter(
      (category) =>
        !DEFAULT_CATEGORIES.some(
          (defaultCategory) =>
            defaultCategory.toLowerCase() === category.toLowerCase()
        )
    );

    const allCategories = [...DEFAULT_CATEGORIES, ...extraCategories];

    return [
      { name: "All", count: events.length },
      ...allCategories.map((name) => ({
        name,
        count:
          counts[
            Object.keys(counts).find(
              (key) => key.toLowerCase() === name.toLowerCase()
            )
          ] || 0,
      })),
    ];
  }, [events]);

  // Filter, search and sort events
  const filteredEvents = useMemo(() => {
    let result = [...events];

    if (selectedCategory !== "All") {
      result = result.filter((event) => {
        const category = event.type?.trim() || "Other";
        return category.toLowerCase() === selectedCategory.toLowerCase();
      });
    }

    if (searchTerm.trim()) {
      result = result.filter((event) =>
        event.title
          ?.toLowerCase()
          .includes(searchTerm.trim().toLowerCase())
      );
    }

    result.sort((a, b) => {
      const dateA = new Date(`${a.eventDate}T00:00:00`).getTime();
      const dateB = new Date(`${b.eventDate}T00:00:00`).getTime();

      if (sortBy === "oldest") return dateA - dateB;

      if (sortBy === "az") {
        return (a.title || "").localeCompare(b.title || "");
      }

      return dateB - dateA;
    });

    return result;
  }, [events, selectedCategory, sortBy, searchTerm]);

  // Join Event - same API and token method
  const handleJoin = async (event) => {
    if (!session?.user) {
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

      if (tokenResponse?.error || !token) {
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
        <div className="mb-10 flex flex-col items-center justify-between gap-5 sm:flex-row">
          <div className="text-center sm:text-left">
            <p className="mb-3 font-semibold tracking-wider text-green-600">
              MAKE A DIFFERENCE
            </p>

            <h1 className="text-3xl font-bold text-gray-900 dark:text-white md:text-4xl">
              Upcoming Events
            </h1>

            <p className="mt-3 text-gray-600 dark:text-gray-400">
              Discover events and join your community.
            </p>
          </div>

          <Link
            href="/create-event"
            className="flex shrink-0 items-center gap-2 rounded-xl bg-green-600 px-6 py-3 font-semibold text-white shadow-md transition hover:bg-green-700"
          >
            <Plus size={20} />
            Create Event
          </Link>
        </div>

        {/* Loading / Error */}
        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-green-600" size={36} />
          </div>
        ) : error ? (
          <p className="py-12 text-center text-red-500">{error}</p>
        ) : (
          <>
            {/* Category Filter */}
            <section className="mb-8 rounded-2xl bg-white p-5 shadow-sm dark:bg-slate-900">
              <div className="mb-4 flex items-center gap-2">
                <Filter size={19} className="text-green-600" />
                <h2 className="font-bold text-gray-900 dark:text-white">
                  Explore Event Categories
                </h2>
              </div>

              <div className="flex flex-wrap gap-3">
                {categories.map((category) => (
                  <button
                    key={category.name}
                    onClick={() => setSelectedCategory(category.name)}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                      selectedCategory === category.name
                        ? "border-green-600 bg-green-600 text-white"
                        : "border-gray-200 bg-gray-50 text-gray-700 hover:border-green-500 hover:text-green-600 dark:border-slate-700 dark:bg-slate-800 dark:text-gray-300"
                    }`}
                  >
                    {category.name}
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        selectedCategory === category.name
                          ? "bg-white/20 text-white"
                          : "bg-green-100 text-green-700"
                      }`}
                    >
                      {category.count}
                    </span>
                  </button>
                ))}
              </div>

              <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
                Can't find your event category? Choose Other when creating an event.
              </p>
            </section>

            {/* Search and Sort */}
            <div className="mb-7 flex flex-col gap-4 sm:flex-row">
              <div className="relative flex-1">
                <Search
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={20}
                />

                <input
                  type="text"
                  placeholder="Search events by title..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-12 pr-4 text-gray-800 outline-none transition focus:border-green-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="relative sm:w-56">
                <ArrowUpDown
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                  size={18}
                />

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-gray-700 outline-none focus:border-green-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                >
                  <option value="latest">Latest Date First</option>
                  <option value="oldest">Oldest Date First</option>
                  <option value="az">Name: A to Z</option>
                </select>
              </div>
            </div>

            {/* Results Count */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Showing{" "}
                <span className="font-bold text-green-600">
                  {filteredEvents.length}
                </span>{" "}
                of {events.length} events
              </p>

              {(selectedCategory !== "All" ||
                searchTerm ||
                sortBy !== "latest") && (
                <button
                  onClick={() => {
                    setSelectedCategory("All");
                    setSearchTerm("");
                    setSortBy("latest");
                  }}
                  className="text-sm font-semibold text-green-600 hover:underline"
                >
                  Clear Filters
                </button>
              )}
            </div>

            {/* Empty Events */}
            {events.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-sm dark:bg-slate-900">
                <CalendarDays
                  className="mx-auto mb-4 text-green-600"
                  size={42}
                />

                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  No Upcoming Events
                </h2>

                <p className="mt-2 text-gray-500">
                  Be the first to create an event!
                </p>

                <Link
                  href="/create-event"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-green-600 px-6 py-3 text-white transition hover:bg-green-700"
                >
                  <Plus size={18} />
                  Create Event
                </Link>
              </div>
            ) : filteredEvents.length === 0 ? (
              <div className="rounded-2xl bg-white p-12 text-center shadow-sm dark:bg-slate-900">
                <Search className="mx-auto mb-4 text-gray-400" size={36} />

                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  No Events Found
                </h2>

                <p className="mt-2 text-gray-500">
                  Try another category or search keyword.
                </p>
              </div>
            ) : (
              <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
                {filteredEvents.map((event) => (
                  <article
                    key={event._id}
                    className="overflow-hidden rounded-2xl bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:bg-slate-900"
                  >
                    <img
                      src={event.thumbnail}
                      alt={event.title}
                      className="h-52 w-full object-cover"
                    />

                    <div className="p-5">
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                        {event.type || "Other"}
                      </span>

                      <h2 className="mt-4 text-xl font-bold text-gray-900 dark:text-white">
                        {event.title}
                      </h2>

                      <p className="mt-2 line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                        {event.description}
                      </p>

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

                      <Link
                        href={`/events/${event._id}`}
                        className="mt-5 block w-full rounded-lg bg-green-600 py-3 text-center font-semibold text-white transition hover:bg-green-700"
                      >
                        View Event
                      </Link>

                      <div className="mt-3 grid grid-cols-2 gap-3">
                        <button
                          onClick={() => handleJoin(event)}
                          disabled={
                            joiningId === event._id ||
                            !!joinedEvents[event._id]
                          }
                          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                        >
                          {joiningId === event._id ? (
                            <Loader2 size={18} className="animate-spin" />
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

                        <button
                          onClick={() => handleShare(event)}
                          className="flex items-center justify-center gap-2 rounded-lg border border-green-600 px-3 py-3 font-semibold text-green-600 transition hover:bg-green-50 dark:hover:bg-slate-800"
                        >
                          <Share2 size={18} />
                          <span className="text-sm">Share</span>
                        </button>
                      </div>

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
          </>
        )}
      </div>
    </main>
  );
}
