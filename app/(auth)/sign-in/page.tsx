"use client";

import Link from "next/link";
import { AlertCircle, ArrowRight, Loader2, LogIn } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "@/lib/auth-client";

import { AuthShell } from "@/components/auth/AuthShell";
import { AuthInput } from "@/components/auth/AuthInput";
import { GithubIcon } from "@/components/auth/GithubIcon";
import { primaryBtn, secondaryBtn } from "@/components/landing/primitives";
import {
  getSafeNextPath,
  SIGN_IN_FALLBACK_PATH,
  withNextParam,
} from "@/lib/auth-redirect";
import { useNextParam } from "@/lib/use-next-param";
import { cn } from "@/lib/utils";

export default function SignInPage() {
  const router = useRouter();
  const rawNext = useNextParam();
  const nextPath = getSafeNextPath(rawNext, SIGN_IN_FALLBACK_PATH);
  const signUpHref = withNextParam("/sign-up", rawNext);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [githubLoading, setGithubLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: authError } = await signIn.email({
      email,
      password,
      callbackURL: nextPath,
    });

    if (authError) {
      setError(authError.message ?? "Invalid email or password.");
      setLoading(false);
    } else {
      router.push(nextPath);
    }
  }

  async function handleGithubSignIn() {
    try {
      setError("");
      setGithubLoading(true);
      const res = await signIn.social({
        provider: "github",
        callbackURL: nextPath,
      });
      if (res?.error) {
        setError(res.error.message ?? "Failed to sign in with GitHub.");
        setGithubLoading(false);
      }
    } catch {
      setError("An unexpected error occurred with GitHub authentication.");
      setGithubLoading(false);
    }
  }

  return (
    <AuthShell
      eyebrow="Account access"
      eyebrowIcon={LogIn}
      tint="orange"
      title="Welcome back"
      subtitle="Sign in to continue mining insights."
    >
      {/* GitHub OAuth Button */}
      <button
        type="button"
        onClick={handleGithubSignIn}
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
            <span>Continue with GitHub</span>
          </>
        )}
      </button>

      <div className="relative my-6 flex items-center justify-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-neutral-200" />
        </div>
        <span className="relative bg-white px-3 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
          Or continue with email
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-4">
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
            placeholder="••••••••"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading || githubLoading}
            forgotPassword
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            <AlertCircle className="mt-px size-3.5 shrink-0" />
            {error}
          </div>
        )}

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
              Signing in...
            </>
          ) : (
            <>
              Sign in
              <ArrowRight className="size-4" />
            </>
          )}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-neutral-500">
        Don&apos;t have an account?{" "}
        <Link
          className="font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
          href={signUpHref}
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}
