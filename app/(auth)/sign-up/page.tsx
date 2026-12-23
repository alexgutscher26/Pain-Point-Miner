"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, Loader2, UserPlus } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signUp, signIn } from "@/lib/auth-client";

import { AuthShell } from "@/components/auth/AuthShell";
import { AuthInput } from "@/components/auth/AuthInput";
import { GithubIcon } from "@/components/auth/GithubIcon";
import { primaryBtn, secondaryBtn } from "@/components/landing/primitives";
import { getSafeNextPath, withNextParam } from "@/lib/auth-redirect";
import { useNextParam } from "@/lib/use-next-param";
import { trackFunnelEvent } from "@/lib/analytics";
import {
  attributionEventProperties,
  getClientAttribution,
} from "@/lib/attribution";
import { cn } from "@/lib/utils";

export default function SignUpPage() {
  const router = useRouter();
  const rawNext = useNextParam();
  const nextPath = getSafeNextPath(rawNext, "/dashboard/search");
  const signInHref = withNextParam("/sign-in", rawNext);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    const attributionProps = attributionEventProperties(getClientAttribution());
    trackFunnelEvent("signup_started", {
      method: "email",
      ...attributionProps,
    });

    const { error: authError } = await signUp.email({
      email,
      password,
      name,
    });

    if (authError) {
      setError(
        authError.message ?? "Failed to create account. Please try again.",
      );
      setLoading(false);
    } else {
      trackFunnelEvent("signup_completed", {
        method: "email",
        ...attributionProps,
      });
      router.push(withNextParam("/onboarding/step-1", nextPath));
    }
  }

  async function handleGithubSignUp() {
    try {
      setError("");
      setGithubLoading(true);
      trackFunnelEvent("signup_started", {
        method: "github",
        ...attributionEventProperties(getClientAttribution()),
      });
      const res = await signIn.social({
        provider: "github",
        callbackURL: nextPath,
      });
      if (res?.error) {
        setError(res.error.message ?? "Failed to sign up with GitHub.");
        setGithubLoading(false);
      }
    } catch {
      setError("An unexpected error occurred with GitHub authentication.");
      setGithubLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="New account"
      eyebrowIcon={UserPlus}
      tint="blue"
      title="Create your account"
      subtitle="Start mining pain points in minutes."
    >
      {/* GitHub OAuth Button */}
      <button
        type="button"
        onClick={handleGithubSignUp}
        disabled={loading || githubLoading}
        className={cn(
          secondaryBtn,
          "h-10 w-full px-4 text-sm disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:border-neutral-200 disabled:hover:ring-0",
        )}
      >
        {githubLoading ? (
          <>
            <Loader2 className="size-4 animate-spin" />
            <span>Connecting to GitHub...</span>
          </>
        ) : (
          <>
            <GithubIcon />
            <span>Sign up with GitHub</span>
          </>
        )}
      </button>

      <div className="relative my-6 flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-neutral-200" />
        </div>
        <span className="relative bg-white px-3 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
          Or sign up with email
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          label="Full Name"
          id="name"
          placeholder="John Smith"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          disabled={loading || githubLoading}
        />

        <AuthInput
          label="Email Address"
          id="email"
          placeholder="name@company.com"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={loading || githubLoading}
        />

        <AuthInput
          label="Password"
          id="password"
          placeholder="Min. 8 characters"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading || githubLoading}
        />

        <AuthInput
          label="Confirm Password"
          id="confirm-password"
          placeholder="••••••••"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          disabled={loading || githubLoading}
        />

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            <AlertCircle className="mt-px size-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <p className="pt-1 text-xs leading-relaxed text-neutral-500">
          By creating an account you agree to our{" "}
          <Link
            href="/terms"
            className="font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
          >
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link
            href="/privacy"
            className="font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
          >
            Privacy Policy
          </Link>
          .
        </p>

        <button
          className={cn(
            primaryBtn,
            "h-10 w-full px-5 text-sm disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-black disabled:hover:ring-0",
          )}
          type="submit"
          disabled={loading || githubLoading}
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Creating account...
            </>
          ) : (
            <>
              Create Account
              <ArrowRight className="size-4" />
            </>
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-neutral-500">
        Already have an account?{" "}
        <Link
          className="font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
          href={signInHref}
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
