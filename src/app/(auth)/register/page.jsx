"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import {
  HeartHandshake,
  User,
  Mail,
  Lock,
  Image,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";

export default function RegisterPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");
    setMessage("");

    const form = e.target;

    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const photoURL = form.photoURL.value.trim();
    const password = form.password.value;

    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasMinimumLength = password.length >= 6;

    if (!hasUppercase || !hasLowercase || !hasMinimumLength) {
      setError(
        "Password must contain uppercase, lowercase and at least 6 characters."
      );
      setLoading(false);
      return;
    }

    try {
      const { error } = await authClient.signUp.email({
        name,
        email,
        password,
        image: photoURL,
        callbackURL: "/",
      });

      if (error) {
        setError(error.message || "Registration failed.");
        return;
      }

      setMessage("Account created successfully!");

      setTimeout(() => {
        router.replace("/login");
      }, 1200);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex flex-1 items-center justify-center bg-gray-50 px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-7 shadow-xl sm:p-9 dark:border-slate-800 dark:bg-slate-900">

        <div className="mb-7 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white">
            <HeartHandshake size={30} />
          </div>

          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white">
            Create Account
          </h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Join our community and make a difference.
          </p>
        </div>

        {message && (
          <div role="status" className="mb-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            {message}
          </div>
        )}

        {error && (
          <div role="alert" className="mb-5 rounded-xl bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
              Full Name
            </label>

            <div className="flex items-center rounded-xl border border-gray-200 px-4 focus-within:border-emerald-500 dark:border-slate-700">
              <User size={19} className="text-gray-400" />
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                required
                autoComplete="name"
                className="w-full bg-transparent px-3 py-3 text-sm text-gray-900 outline-none dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
              Email Address
            </label>

            <div className="flex items-center rounded-xl border border-gray-200 px-4 focus-within:border-emerald-500 dark:border-slate-700">
              <Mail size={19} className="text-gray-400" />
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                required
                autoComplete="email"
                className="w-full bg-transparent px-3 py-3 text-sm text-gray-900 outline-none dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
              Profile Photo URL
            </label>

            <div className="flex items-center rounded-xl border border-gray-200 px-4 focus-within:border-emerald-500 dark:border-slate-700">
              <Image size={19} className="text-gray-400" />
              <input
                type="url"
                name="photoURL"
                placeholder="https://example.com/photo.jpg"
                required
                className="w-full bg-transparent px-3 py-3 text-sm text-gray-900 outline-none dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-200">
              Password
            </label>

            <div className="flex items-center rounded-xl border border-gray-200 px-4 focus-within:border-emerald-500 dark:border-slate-700">
              <Lock size={19} className="text-gray-400" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                required
                autoComplete="new-password"
                className="w-full bg-transparent px-3 py-3 text-sm text-gray-900 outline-none dark:text-white"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
                className="text-gray-400"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>

            <p className="mt-2 text-xs text-gray-400">
              At least 6 characters, including uppercase and lowercase letters.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3.5 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {loading ? "Creating Account..." : "Create Account"}
            {!loading && <ArrowRight size={18} />}
          </button>
        </form>

        <p className="mt-7 text-center text-sm text-gray-500 dark:text-gray-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-bold text-emerald-600 hover:underline"
          >
            Login
          </Link>
        </p>
      </div>
    </section>
  );
}