
"use client";

import Link from "next/link";
import { useState, useEffect, useRef } from "react";
import { useTheme } from "next-themes";
import { useRouter, usePathname } from "next/navigation";
import { authClient } from "@/lib/auth-client";

import {
  HeartHandshake,
  Sun,
  Moon,
  Menu,
  X,
  ArrowRight,
  User,
  PlusCircle,
  CalendarDays,
  Users,
  LogOut,
  ChevronDown,
} from "lucide-react";

export default function Navbar() {
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();

  const { data: session, isPending } = authClient.useSession();

  const [mounted, setMounted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Close menus after route change
  useEffect(() => {
    setMenuOpen(false);
    setProfileOpen(false);
  }, [pathname]);

  const user = session?.user;
  const isLoggedIn = !!user;

  const toggleTheme = () => {
    setTheme(theme === "dark" ? "light" : "dark");
  };

  const handleLogout = async () => {
    try {
      await authClient.signOut();
      setProfileOpen(false);
      setMenuOpen(false);
      router.push("/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Profile Menu Links
  const profileLinks = [
    {
      name: "My Profile",
      href: "/profile",
      icon: User,
    },
    {
      name: "Create Event",
      href: "/create-event",
      icon: PlusCircle,
    },
    {
      name: "Manage Events",
      href: "/manage-events",
      icon: CalendarDays,
    },
    {
      name: "Joined Events",
      href: "/joined-events",
      icon: Users,
    },
  ];

  const isActive = (href) => {
    if (href === "/upcoming-events") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const navLinkClass = (href) =>
    `rounded-full px-5 py-2.5 text-sm font-semibold transition ${
      isActive(href)
        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
        : "text-gray-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-gray-300 dark:hover:bg-emerald-950 dark:hover:text-emerald-400"
    }`;

  return (
    <header className="sticky top-0 z-50 border-b border-gray-200/70 bg-white/90 backdrop-blur-xl dark:border-gray-800 dark:bg-slate-950/90">
      <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/20">
            <HeartHandshake size={25} />
          </div>

          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              Kind<span className="text-emerald-600">Connect</span>
            </h1>
            <p className="text-[10px] font-medium tracking-[2px] text-gray-500 dark:text-gray-400">
              MAKE A DIFFERENCE
            </p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center md:flex">
          <Link
            href="/upcoming-events"
            className={navLinkClass("/upcoming-events")}
          >
            Upcoming Events
          </Link>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">

          {/* Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            disabled={!mounted}
            aria-label="Toggle theme"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-slate-800"
          >
            {mounted && theme === "dark" ? (
              <Sun size={19} />
            ) : (
              <Moon size={19} />
            )}
          </button>

          {/* Authentication */}
          {!isPending && (
            <>
              {isLoggedIn ? (
                /* Desktop Profile Dropdown */
                <div
                  ref={profileRef}
                  className="relative hidden sm:block"
                >
                  <button
                    type="button"
                    onClick={() => setProfileOpen(!profileOpen)}
                    title={user.name || user.email}
                    aria-expanded={profileOpen}
                    className="flex items-center gap-2 rounded-full border border-gray-200 py-1.5 pl-1.5 pr-3 transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-slate-800"
                  >
                    {user.image ? (
                      <img
                        src={user.image}
                        alt={user.name || "Profile"}
                        className="h-9 w-9 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                        {user.name?.charAt(0)?.toUpperCase() || (
                          <User size={19} />
                        )}
                      </div>
                    )}

                    <span className="max-w-28 truncate text-sm font-semibold text-gray-700 dark:text-gray-200">
                      {user.name || "My Account"}
                    </span>

                    <ChevronDown
                      size={16}
                      className={`text-gray-500 transition ${
                        profileOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 mt-3 w-60 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-slate-900">

                      {/* User Info */}
                      <div className="border-b border-gray-100 px-4 py-3 dark:border-gray-800">
                        <p className="truncate text-sm font-bold text-gray-900 dark:text-white">
                          {user.name || "User"}
                        </p>
                        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                          {user.email}
                        </p>
                      </div>

                      {/* Profile Links */}
                      <div className="p-2">
                        {profileLinks.map((item) => {
                          const Icon = item.icon;
                          const active = isActive(item.href);

                          return (
                            <Link
                              key={item.href}
                              href={item.href}
                              onClick={() => setProfileOpen(false)}
                              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                                active
                                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                                  : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 dark:text-gray-300 dark:hover:bg-emerald-950 dark:hover:text-emerald-400"
                              }`}
                            >
                              <Icon size={18} />
                              {item.name}
                            </Link>
                          );
                        })}
                      </div>

                      {/* Logout */}
                      <div className="border-t border-gray-100 p-2 dark:border-gray-800">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 dark:hover:bg-red-950/40"
                        >
                          <LogOut size={18} />
                          Logout
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="hidden items-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition hover:bg-emerald-700 sm:inline-flex"
                >
                  Login
                  <ArrowRight size={16} />
                </Link>
              )}
            </>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-gray-200 text-gray-700 md:hidden dark:border-gray-700 dark:text-white"
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="border-t border-gray-200 bg-white px-5 py-4 md:hidden dark:border-gray-800 dark:bg-slate-950">
          <div className="flex flex-col gap-2">

            <Link
              href="/upcoming-events"
              onClick={() => setMenuOpen(false)}
              className={`rounded-lg px-4 py-3 text-sm font-semibold ${
                isActive("/upcoming-events")
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                  : "text-gray-700 hover:bg-emerald-50 dark:text-gray-200 dark:hover:bg-slate-800"
              }`}
            >
              Upcoming Events
            </Link>

            {!isPending && (
              <>
                {isLoggedIn ? (
                  <>
                    {/* Mobile User Info */}
                    <div className="flex items-center gap-3 border-y border-gray-100 py-3 dark:border-gray-800">
                      {user.image ? (
                        <img
                          src={user.image}
                          alt={user.name || "Profile"}
                          className="h-11 w-11 rounded-full object-cover"
                        />
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
                          {user.name?.charAt(0)?.toUpperCase() || (
                            <User size={20} />
                          )}
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-gray-900 dark:text-white">
                          {user.name || "User"}
                        </p>
                        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    {/* Mobile Profile Links */}
                    {profileLinks.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(item.href);

                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMenuOpen(false)}
                          className={`flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-semibold ${
                            active
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                              : "text-gray-700 hover:bg-emerald-50 dark:text-gray-200 dark:hover:bg-slate-800"
                          }`}
                        >
                          <Icon size={18} />
                          {item.name}
                        </Link>
                      );
                    })}

                    {/* Mobile Logout */}
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex items-center justify-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/50"
                    >
                      <LogOut size={18} />
                      Logout
                    </button>
                  </>
                ) : (
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700"
                  >
                    Login
                    <ArrowRight size={16} />
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
