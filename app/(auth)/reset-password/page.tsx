"use client";

import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
} from "lucide-react";
import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

import { AuthShell } from "@/components/auth/AuthShell";
import { AuthInput } from "@/components/auth/AuthInput";
import { iconTile, primaryBtn } from "@/components/landing/primitives";
import { cn } from "@/lib/utils";

const RESET_SHELL_PROPS = {
  eyebrow: "Password reset",
} as const;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!token) {
      setError("Missing or invalid token. Please request a new reset link.");
      return;
    }

    setLoading(true);

    const { error: authError } = await authClient.resetPassword({
      newPassword: password,
      token,
    });

    if (authError) {
      setError(authError.message ?? "Failed to reset password.");
      setLoading(false);
    } else {
      setSuccess(true);
      setLoading(false);
      setTimeout(() => {
        router.push("/sign-in");
      }, 3000);
    }
  }

  if (success) {
    return (
      <AuthShell
        {...RESET_SHELL_PROPS}
        eyebrowIcon={RotateCcw}
        tint="green"
        title="Password updated"
        subtitle="Your password has been successfully reset. Redirecting you to sign in..."
      >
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
            Go to sign in now
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      {...RESET_SHELL_PROPS}
      eyebrowIcon={RotateCcw}
      tint="orange"
      title="Set new password"
      subtitle="Choose a strong password you haven't used before."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <AuthInput
          label="New Password"
          id="password"
          placeholder="••••••••"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          disabled={loading}
        />

        <AuthInput
          label="Confirm Password"
          id="confirmPassword"
          placeholder="••••••••"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          disabled={loading}
        />

        {error && (
          <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
            <AlertCircle className="mt-px size-3.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!token && (
          <div className="flex items-start gap-2 rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-xs font-medium text-neutral-600">
            <AlertCircle className="mt-px size-3.5 shrink-0 text-[#c2410c]" />
            <span>
              No reset token found. Please use the link from your email.
            </span>
          </div>
        )}

        <button
          className={cn(
            primaryBtn,
            "mt-2 h-10 w-full px-5 text-sm disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:bg-black disabled:hover:ring-0",
          )}
          type="submit"
          disabled={loading || !token}
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Updating password...
            </>
          ) : (
            <>
              Update password
              <ArrowRight className="size-4" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <AuthShell
          {...RESET_SHELL_PROPS}
          eyebrowIcon={RotateCcw}
          tint="orange"
          title="Set new password"
          subtitle="Choose a strong password you haven't used before."
        >
          <div className="flex items-center gap-2 text-sm text-neutral-500">
            <Loader2 className="size-4 animate-spin text-[#c2410c]" />
            Loading reset form...
          </div>
        </AuthShell>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
