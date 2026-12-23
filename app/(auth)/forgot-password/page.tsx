"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Loader2,
} from "lucide-react";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";

import { AuthShell } from "@/components/auth/AuthShell";
import { AuthInput } from "@/components/auth/AuthInput";
import { iconTile, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: authError } = await authClient.requestPasswordReset({
      email,
      redirectTo: `${window.location.origin}/reset-password`,
    });

    if (authError) {
      setError(authError.message ?? "Something went wrong. Please try again.");
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Password recovery"
      eyebrowIcon={KeyRound}
      tint="orange"
      title={success ? "Check your email" : "Forgot password?"}
      subtitle={
        success
          ? `We've sent a password reset link to ${email}. If it doesn't arrive soon, check your spam folder.`
          : "No problem. Enter your email and we'll send you a link to reset it."
      }
    >
      {success ? (
        <div className="flex flex-col">
          <span
            className={cn(
              iconTile,
              "size-12 rounded-xl bg-green-400 text-green-900",
            )}
          >
            <CheckCircle2 className="size-5" strokeWidth={2.5} />
          </span>
          <Link
            className={cn(primaryBtn, "mt-6 h-10 w-full px-5 text-sm")}
            href="/sign-in"
          >
            Back to sign in
            <ArrowRight className="size-4" />
          </Link>
        </div>
      ) : (
        <>
          <form onSubmit={handleSubmit} className="space-y-4">
            <AuthInput
              label="Email Address"
              id="email"
              placeholder="name@company.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              disabled={loading}
            />

            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                <AlertCircle className="mt-px size-3.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              className={cn(
                primaryBtn,
                "mt-2 h-10 w-full px-5 text-sm disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-black disabled:hover:ring-0",
              )}
              type="submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Sending link...
                </>
              ) : (
                <>
                  Send reset link
                  <ArrowRight className="size-4" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-neutral-500">
            Remember your password?{" "}
            <Link
              className="font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
              href="/sign-in"
            >
              Sign in
            </Link>
          </p>
        </>
      )}
    </AuthShell>
  );
}
