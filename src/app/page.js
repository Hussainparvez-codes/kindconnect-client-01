
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HeartHandshake,
  Users,
  CalendarDays,
  ArrowRight,
  MapPin,
  Mail,
  Loader2,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const features = [
  {
    icon: HeartHandshake,
    title: "Make a Difference",
    description:
      "Be part of meaningful activities and create positive change in your community.",
  },
  {
    icon: Users,
    title: "Build Connections",
    description:
      "Meet like-minded people, work together and build a stronger community.",
  },
  {
    icon: CalendarDays,
    title: "Join Events",
    description:
      "Discover upcoming social events and participate in activities you care about.",
  },
];

const galleryImages = [
  {
    image:
      "https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=700",
    title: "Community Support",
  },
  {
    image:
      "https://images.unsplash.com/photo-1559027615-cd4628902d4a?w=700",
    title: "Helping Others",
  },
  {
    image:
      "https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?w=700",
    title: "Together We Grow",
  },
  {
    image:
      "https://images.unsplash.com/photo-1593113598332-cd288d649433?w=700",
    title: "Volunteer Activities",
  },
];

export default function Home() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const [joiningId, setJoiningId] = useState("");
  const [joinedEvents, setJoinedEvents] = useState({});
  const [joinMessages, setJoinMessages] = useState({});

  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [newsletterLoading, setNewsletterLoading] = useState(false);

  // Fetch Recent Upcoming Events
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await fetch(`${API_URL}/api/recent-events`);
        const result = await response.json();

        if (response.ok && result.success) {
          setEvents(result.events || []);
        }
      } catch (error) {
        console.error("Failed to load events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Fetch Already Joined Events
  useEffect(() => {
    const fetchJoinedEvents = async () => {
      if (!session) {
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

        const result = await response.json();

        if (response.ok && result.success) {
          const joinedMap = {};

          (result.events || []).forEach((event) => {
            joinedMap[event._id] = true;
          });

          setJoinedEvents(joinedMap);
        }
      } catch (error) {
        console.error("Fetch Joined Events Error:", error);
      }
    };

    fetchJoinedEvents();
  }, [session]);

  // Join Event - Same as Upcoming Events Page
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
    } catch (error) {
      setJoinMessages((prev) => ({
        ...prev,
        [event._id]: error.message || "Unable to join event.",
      }));
    } finally {
      setJoiningId("");
    }
  };

  // Newsletter Subscription
  const handleNewsletter = async (e) => {
    e.preventDefault();

    setMessage("");
    setMessageType("");

    if (!email.trim()) {
      setMessage("Please enter your email address.");
      setMessageType("error");
      return;
    }

    try {
      setNewsletterLoading(true);

      const response = await fetch(`${API_URL}/api/newsletter`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Subscription failed. Please try again."
        );
      }

      setMessage(result.message || "Thank you for subscribing!");
      setMessageType("success");
      setEmail("");
    } catch (error) {
      setMessage(
        error.message || "Something went wrong. Please try again."
      );
      setMessageType("error");
    } finally {
      setNewsletterLoading(false);
    }
  };

  return (
    <main className="overflow-hidden bg-white dark:bg-slate-950">
      {/* Hero Section */}
      <section className="relative isolate min-h-[600px]">
        <div
          className="absolute inset-0 -z-20 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1531206715517-5c0ba140b2b8?w=1800')",
          }}
        />

        <div className="absolute inset-0 -z-10 bg-slate-950/70" />

        <div className="mx-auto flex min-h-[600px] max-w-7xl items-center px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-300 backdrop-blur">
              <HeartHandshake size={17} />
              Together We Can Make a Difference
            </span>

            <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
              Small Actions,
              <span className="block text-emerald-400">
                Big Changes.
              </span>
            </h1>

            <p className="mt-6 max-w-2xl text-base leading-8 text-gray-200 sm:text-lg">
              Connect with your community, discover meaningful events,
              and become part of something bigger. Every helping hand
              creates a better tomorrow.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/upcoming-events"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-600 px-7 py-3.5 font-semibold text-white transition hover:bg-emerald-700"
              >
                Explore Events
                <ArrowRight size={18} />
              </Link>

              <Link
                href="/register"
                className="inline-flex items-center gap-2 rounded-full border border-white/50 px-7 py-3.5 font-semibold text-white transition hover:bg-white hover:text-slate-900"
              >
                Become a Volunteer
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <span className="font-semibold uppercase tracking-widest text-emerald-600">
              What We Do
            </span>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Make Your Community Better
            </h2>

            <p className="mt-4 leading-7 text-gray-600 dark:text-gray-400">
              KindConnect brings people together to support causes
              that matter.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <div
                  key={feature.title}
                  className="rounded-2xl border border-gray-100 bg-gray-50 p-8 transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-slate-900"
                >
                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                    <Icon size={27} />
                  </div>

                  <h3 className="mb-3 text-xl font-bold text-gray-900 dark:text-white">
                    {feature.title}
                  </h3>

                  <p className="leading-7 text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent Events */}
      <section className="bg-gray-50 px-4 py-20 dark:bg-slate-900/50 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-5">
            <div>
              <span className="font-semibold uppercase tracking-widest text-emerald-600">
                Get Involved
              </span>

              <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
                Recent Upcoming Events
              </h2>

              <p className="mt-3 text-gray-600 dark:text-gray-400">
                Find an event and start making a difference.
              </p>
            </div>

            <Link
              href="/upcoming-events"
              className="inline-flex items-center gap-2 font-semibold text-emerald-600 hover:text-emerald-700"
            >
              View All Events
              <ArrowRight size={18} />
            </Link>
          </div>

          {loading ? (
            <div className="py-16 text-center text-gray-500">
              Loading events...
            </div>
          ) : events.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 py-16 text-center dark:border-gray-700">
              <CalendarDays
                size={40}
                className="mx-auto mb-4 text-gray-400"
              />

              <p className="font-medium text-gray-700 dark:text-gray-300">
                No upcoming events available right now.
              </p>
            </div>
          ) : (
            <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <div
                  key={event._id}
                  className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-gray-800 dark:bg-slate-900"
                >
                  <img
                    src={event.thumbnail}
                    alt={event.title}
                    className="h-52 w-full object-cover"
                  />

                  <div className="p-6">
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400">
                      {event.type}
                    </span>

                    <h3 className="mt-4 line-clamp-1 text-xl font-bold text-gray-900 dark:text-white">
                      {event.title}
                    </h3>

                    <p className="mt-3 line-clamp-2 text-sm leading-6 text-gray-600 dark:text-gray-400">
                      {event.description}
                    </p>

                    <div className="mt-5 space-y-2 text-sm text-gray-500 dark:text-gray-400">
                      <p className="flex items-center gap-2">
                        <CalendarDays size={16} />
                        {event.eventDate}
                      </p>

                      <p className="flex items-center gap-2">
                        <MapPin size={16} />
                        {event.location}
                      </p>
                    </div>

                    {/* View Details & Join */}
                    <div className="mt-6 grid grid-cols-2 gap-3">
                      <Link
                        href={`/events/${event._id}`}
                        className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
                      >
                        View Details
                        <ArrowRight size={16} />
                      </Link>

                      <button
                        onClick={() => handleJoin(event)}
                        disabled={
                          joiningId === event._id ||
                          joinedEvents[event._id]
                        }
                        className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-3 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                      >
                        {joiningId === event._id ? (
                          <Loader2
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <Users size={17} />
                        )}

                        <span>
                          {joiningId === event._id
                            ? "Joining..."
                            : joinedEvents[event._id]
                            ? "Joined"
                            : "Join"}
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
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Gallery */}
      <section className="px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <span className="font-semibold uppercase tracking-widest text-emerald-600">
              Our Moments
            </span>

            <h2 className="mt-3 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
              Moments of Kindness
            </h2>

            <p className="mt-4 text-gray-600 dark:text-gray-400">
              A little kindness can create beautiful memories.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {galleryImages.map((item) => (
              <div
                key={item.title}
                className="group relative overflow-hidden rounded-2xl"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  className="h-48 w-full object-cover transition duration-500 group-hover:scale-110 sm:h-64"
                />

                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/70 to-transparent p-4">
                  <p className="font-semibold text-white">
                    {item.title}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="px-4 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl overflow-hidden rounded-3xl bg-emerald-700 px-6 py-14 text-center sm:px-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-white">
            <Mail size={27} />
          </div>

          <h2 className="mt-6 text-3xl font-bold text-white sm:text-4xl">
            Stay Connected With Us
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-emerald-100">
            Get updates about upcoming events, community activities
            and opportunities to make a difference.
          </p>

          <form
            onSubmit={handleNewsletter}
            className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email address"
              disabled={newsletterLoading}
              className="min-w-0 flex-1 rounded-full border border-white/20 bg-white px-5 py-3.5 text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed disabled:opacity-70"
            />

            <button
              type="submit"
              disabled={newsletterLoading}
              className="rounded-full bg-slate-950 px-7 py-3.5 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {newsletterLoading ? "Subscribing..." : "Subscribe"}
            </button>
          </form>

          {message && (
            <p
              role="status"
              className={`mt-4 text-sm font-medium ${
                messageType === "success"
                  ? "text-emerald-100"
                  : "text-red-200"
              }`}
            >
              {message}
            </p>
          )}
        </div>
      </section>
    </main>
  );
}
