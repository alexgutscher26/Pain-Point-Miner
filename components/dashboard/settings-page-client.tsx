/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  Bot,
  ChevronRight,
  Key,
  Loader2,
  Shield,
  SlidersHorizontal,
  User2,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { signOut } from "@/lib/auth-client";

import {
  generateScoreExplanation,
  ScoringWeights,
  toOpportunityScore,
} from "@/lib/dashboard-metrics";
import { Slider } from "@/components/ui/slider";
import {
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";
import { PlanGate } from "@/components/dashboard/plan-gate";
import {
  IntegrationSettings,
  type PublicIntegrationsState,
} from "@/components/dashboard/integration-settings";
import {
  AgentAccessSettings,
  type AgentApiKey,
} from "@/components/dashboard/agent-access-settings";
import type { BillingPlan } from "@/lib/plan-entitlements";
import { trackFunnelEvent } from "@/lib/analytics";
import { cn } from "@/lib/utils";

export interface SettingsFormValues {
  fullName: string;
  email: string;
  company: string;
  role: string;
  weeklyDigest: boolean;
  scanCompletionAlerts: boolean;
  billingNotifications: boolean;
  defaultSubredditCount: number;
  minimumOpportunityScore: number;
  defaultLocale: string;
  scoringWeights: ScoringWeights;
  customApiKey: string;
}

export function SettingsPageClient({
  initialValues,
  sampleOpportunities = [],
  currentPlan,
  byokEnabled,
  hasNotionExport,
  hasOutboundWebhooks,
  initialIntegrations,
  initialApiKeys = [],
  maxActiveApiKeys = 10,
  defaultApiKeyRateLimit = 120,
}: {
  initialValues: SettingsFormValues;
  sampleOpportunities?: any[];
  currentPlan: BillingPlan;
  byokEnabled: boolean;
  hasNotionExport: boolean;
  hasOutboundWebhooks: boolean;
  initialIntegrations: PublicIntegrationsState;
  initialApiKeys?: AgentApiKey[];
  maxActiveApiKeys?: number;
  defaultApiKeyRateLimit?: number;
}) {
  const router = useRouter();
  const [values, setValues] = useState<SettingsFormValues>(initialValues);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [revokeOtherSessions, setRevokeOtherSessions] = useState(true);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isSessionsOpen, setIsSessionsOpen] = useState(false);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [isRevokingToken, setIsRevokingToken] = useState<string | null>(null);
  const [sessions, setSessions] = useState<
    Array<{
      id: string;
      createdAt: string;
      expiresAt: string;
      ipAddress: string | null;
      userAgent: string | null;
    }>
  >([]);

  const sectionLinks = [
    { id: "profile", label: "Profile", icon: User2 },
    { id: "security", label: "Security", icon: Shield },
    { id: "byok", label: "BYOK", icon: Key },
    { id: "integrations", label: "Integrations", icon: Zap },
    { id: "agent-access", label: "AI Agents", icon: Bot },
    { id: "scoring", label: "Scoring Engine", icon: SlidersHorizontal },
    { id: "notifications", label: "Notifications", icon: Bell },
    { id: "scan-defaults", label: "Scan Defaults", icon: SlidersHorizontal },
    { id: "danger-zone", label: "Danger Zone", icon: AlertTriangle },
  ];
  const [activeSection, setActiveSection] = useState("profile");

  useEffect(() => {
    const sections = sectionLinks
      .map((link) => document.getElementById(`settings-${link.id}`))
      .filter((element): element is HTMLElement => Boolean(element));
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          )[0];
        if (visible?.target.id) {
          setActiveSection(visible.target.id.replace("settings-", ""));
        }
      },
      { rootMargin: "-96px 0px -65% 0px", threshold: 0 },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scrollToSection = (id: string) => {
    setActiveSection(id);
    document
      .getElementById(`settings-${id}`)
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const payload = {
      ...values,
      fullName: values.fullName.trim(),
      email: values.email.trim(),
      company: values.company.trim(),
      role: values.role.trim(),
      defaultLocale: values.defaultLocale.trim(),
    };

    if (!payload.fullName) {
      setErrorMessage("Full name is required.");
      toast.error("Full name is required.");
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const fallbackMessage = "Unable to update settings.";
        const responseText = await response.text();
        let message = fallbackMessage;
        if (responseText) {
          try {
            const parsed = JSON.parse(responseText) as { message?: string };
            if (parsed.message) {
              message = parsed.message;
            }
          } catch {
            message = fallbackMessage;
          }
        }
        throw new Error(message);
      }

      const updated = (await response.json()) as SettingsFormValues;
      setValues(updated);
      toast.success("Settings saved.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to update settings.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (deleteConfirmation !== "DELETE" || isDeleting) {
      return;
    }

    setIsDeleting(true);
    try {
      const response = await fetch("/api/settings/account", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ confirmation: deleteConfirmation }),
      });

      if (!response.ok) {
        const fallbackMessage = "Unable to delete account.";
        const responseText = await response.text();
        let message = fallbackMessage;
        if (responseText) {
          try {
            const parsed = JSON.parse(responseText) as { message?: string };
            if (parsed.message) {
              message = parsed.message;
            }
          } catch {
            message = fallbackMessage;
          }
        }
        throw new Error(message);
      }

      toast.success("Account deleted.");
      await signOut().catch(() => undefined);
      router.replace("/sign-in");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to delete account.";
      toast.error(message);
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleChangePassword() {
    if (isChangingPassword) return;

    if (!currentPassword.trim() || !newPassword.trim()) {
      toast.error("Current password and new password are required.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmNewPassword) {
      toast.error("New password confirmation does not match.");
      return;
    }

    setIsChangingPassword(true);
    try {
      const response = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword,
          newPassword,
          revokeOtherSessions,
        }),
      });

      if (!response.ok) {
        const fallbackMessage = "Unable to change password.";
        const responseText = await response.text();
        let message = fallbackMessage;
        if (responseText) {
          try {
            const parsed = JSON.parse(responseText) as {
              message?: string;
              error?: string;
            };
            message = parsed.message || parsed.error || fallbackMessage;
          } catch {
            message = fallbackMessage;
          }
        }
        throw new Error(message);
      }

      toast.success("Password updated.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setIsChangePasswordOpen(false);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to change password.";
      toast.error(message);
    } finally {
      setIsChangingPassword(false);
    }
  }

  async function loadSessions() {
    setIsLoadingSessions(true);
    try {
      const response = await fetch("/api/auth/sessions");
      if (!response.ok) {
        throw new Error("Unable to fetch sessions.");
      }

      const sessionsData = (await response.json()) as Array<{
        id: string;
        createdAt: string | number | Date;
        expiresAt: string | number | Date;
        ipAddress: string | null;
        userAgent: string | null;
      }>;

      const normalized = sessionsData.map((item) => ({
        id: item.id,
        createdAt: new Date(item.createdAt).toISOString(),
        expiresAt: new Date(item.expiresAt).toISOString(),
        ipAddress: item.ipAddress || null,
        userAgent: item.userAgent || null,
      }));

      setSessions(normalized);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to fetch sessions.";
      toast.error(message);
    } finally {
      setIsLoadingSessions(false);
    }
  }

  async function handleRevokeSession(sessionId: string) {
    if (!sessionId || isRevokingToken) return;

    setIsRevokingToken(sessionId);
    try {
      const response = await fetch("/api/auth/sessions", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: sessionId }),
      });

      if (!response.ok) {
        throw new Error("Unable to revoke session.");
      }

      setSessions((prev) => prev.filter((session) => session.id !== sessionId));
      toast.success("Session revoked.");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unable to revoke session.";
      toast.error(message);
    } finally {
      setIsRevokingToken(null);
    }
  }

  const weightSum =
    values.scoringWeights.w1 +
    values.scoringWeights.w2 +
    values.scoringWeights.w3 +
    values.scoringWeights.w4;

  return (
    <div className="w-full bg-white font-sans text-neutral-900 antialiased selection:bg-orange-500/10 selection:text-[#c2410c]">
      {/* Page Header */}
      <header className="relative overflow-hidden">
        <div
          aria-hidden
          className="dub-hero-grid pointer-events-none absolute inset-x-0 top-0 h-[460px]"
        />

        <div className="relative px-4 pt-5 pb-10 sm:px-10 sm:pt-8 sm:pb-14">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(iconTile, "bg-orange-400 text-neutral-900")}
                >
                  <SlidersHorizontal className="size-2.5" strokeWidth={2.5} />
                </span>
                <span className="text-xs font-medium text-neutral-600">
                  Dashboard Settings
                </span>
              </div>
              <h1 className="font-display mt-3 text-3xl leading-[1.15] font-medium text-pretty text-neutral-900 sm:text-4xl md:text-5xl">
                Settings
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-neutral-500 sm:text-lg">
                Manage your account preferences, notifications, and scan
                defaults.
              </p>
            </div>

            <button
              type="submit"
              form="settings-form"
              disabled={isSaving}
              className={cn(
                primaryBtn,
                "h-10 shrink-0 px-5 text-sm disabled:cursor-not-allowed disabled:opacity-60",
              )}
            >
              {isSaving && <Loader2 className="size-4 animate-spin" />}
              {isSaving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </header>

      {/* Section switcher strip */}
      <div className="sticky top-14 z-10 border-y border-[#e5e5e5] bg-neutral-50">
        <div className="px-4 py-4 sm:px-10 sm:py-5">
          <nav
            aria-label="Settings sections"
            className="flex items-center gap-2"
          >
            <span className="mr-1 hidden shrink-0 font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase sm:block">
              Sections
            </span>
            <div className="scrollbar-none flex min-w-0 flex-1 items-center gap-2 overflow-x-auto">
              {sectionLinks.map((link) => {
                const LinkIcon = link.icon;
                const isActive = activeSection === link.id;
                return (
                  <button
                    key={link.id}
                    type="button"
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => scrollToSection(link.id)}
                    className={cn(
                      "flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-sm leading-none font-medium whitespace-nowrap transition-colors duration-150",
                      isActive
                        ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                        : "border-transparent bg-neutral-100 text-neutral-600 hover:text-neutral-800",
                    )}
                  >
                    <LinkIcon className="size-3.5" />
                    {link.label}
                  </button>
                );
              })}
            </div>
          </nav>
        </div>
      </div>

      <div className="px-4 py-10 sm:px-10 sm:py-14">
        {errorMessage && (
          <div className="mb-8 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {errorMessage}
          </div>
        )}

        <form
          id="settings-form"
          onSubmit={handleSubmit}
          className="space-y-10 sm:space-y-12"
        >
          {/* Profile */}
          <section
            id="settings-profile"
            className="scroll-mt-32 border-t border-neutral-200 pt-8 first:border-t-0 first:pt-0 sm:pt-10"
          >
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
                <User2 className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium text-neutral-600">
                Your account
              </span>
            </div>
            <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
              Profile
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500">
              Your personal details and contact information.
            </p>

            <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Field
                  label="Full Name"
                  value={values.fullName}
                  onChange={(value) =>
                    setValues((prev) => ({ ...prev, fullName: value }))
                  }
                />
                <Field
                  label="Email"
                  type="email"
                  value={values.email}
                  onChange={(value) =>
                    setValues((prev) => ({ ...prev, email: value }))
                  }
                />
                <Field
                  label="Company"
                  value={values.company}
                  onChange={(value) =>
                    setValues((prev) => ({ ...prev, company: value }))
                  }
                />
                <Field
                  label="Role"
                  value={values.role}
                  onChange={(value) =>
                    setValues((prev) => ({ ...prev, role: value }))
                  }
                />
              </div>
            </div>
          </section>

          {/* Security */}
          <section
            id="settings-security"
            className="scroll-mt-32 border-t border-neutral-200 pt-8 sm:pt-10"
          >
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
                <Shield className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium text-neutral-600">
                Access control
              </span>
            </div>
            <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
              Security
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500">
              Password and active session controls.
            </p>

            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <ActionButton
                label="Change Password"
                onClick={() => setIsChangePasswordOpen(true)}
              />
              <ActionButton
                label="View Active Sessions"
                onClick={() => {
                  setIsSessionsOpen(true);
                  void loadSessions();
                }}
              />
            </div>
          </section>

          {/* BYOK (Bring Your Own Key) */}
          <section
            id="settings-byok"
            className="scroll-mt-32 border-t border-neutral-200 pt-8 sm:pt-10"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(iconTile, "bg-purple-400 text-purple-900")}
                  >
                    <Key className="size-2.5" strokeWidth={2.5} />
                  </span>
                  <span className="text-xs font-medium text-neutral-600">
                    Bring your own key
                  </span>
                </div>
                <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-pretty text-neutral-900 sm:text-3xl">
                  BYOK — Bring Your Own AI Key (OpenRouter)
                </h2>
              </div>
              <span
                className={cn(
                  "inline-flex w-fit shrink-0 items-center rounded-md px-2.5 py-1 font-mono text-[11px] font-medium",
                  byokEnabled
                    ? "bg-[#e8f5ec] text-[#1c6e30]"
                    : "border border-orange-200 bg-orange-50 text-[#9a3412]",
                )}
              >
                {byokEnabled
                  ? "Monthly scan credit limit waived"
                  : "Paid plan feature"}
              </span>
            </div>

            {byokEnabled ? (
              <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
                <p className="max-w-3xl text-sm leading-relaxed text-neutral-600 sm:text-base">
                  Add your personal{" "}
                  <a
                    href="https://openrouter.ai/keys"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-neutral-900 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-[#c2410c]"
                  >
                    OpenRouter API key
                  </a>
                  . All AI extraction and embedding costs will be billed
                  directly to your OpenRouter account at cost (fractions of a
                  cent per scan). While a valid key is saved, your monthly scan
                  limit is waived.
                </p>

                <div className="mt-5 max-w-xl">
                  <label className="block font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                    OpenRouter API Key
                  </label>
                  <div className="mt-2 flex gap-3">
                    <input
                      type="password"
                      placeholder="sk-or-v1-..."
                      value={values.customApiKey}
                      onChange={(e) =>
                        setValues((prev) => ({
                          ...prev,
                          customApiKey: e.target.value,
                        }))
                      }
                      className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 transition-all outline-none placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200"
                    />
                    {values.customApiKey && (
                      <button
                        type="button"
                        onClick={() =>
                          setValues((prev) => ({ ...prev, customApiKey: "" }))
                        }
                        className={secondaryBtn}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-neutral-500">
                    Your key is stored in your personal settings and used only
                    for your own mining runs.
                  </p>
                </div>
              </div>
            ) : (
              <PlanGate
                currentPlan={currentPlan}
                minPlan="founder"
                title="BYOK is a paid feature"
                description="Add your own OpenRouter AI key and waive your monthly scan credit limit. Available on Founder Pass and Studio Master lifetime plans."
                className="mt-6"
                onUpgradeClick={() =>
                  trackFunnelEvent("upgrade_clicked", {
                    location: "settings_byok",
                    plan: "founder",
                  })
                }
              />
            )}
          </section>

          {/* Integrations */}
          <IntegrationSettings
            initialIntegrations={initialIntegrations}
            currentPlan={currentPlan}
            hasNotionExport={hasNotionExport}
            hasOutboundWebhooks={hasOutboundWebhooks}
          />

          {/* AI Agents & MCP */}
          <AgentAccessSettings
            initialKeys={initialApiKeys}
            maxActiveKeys={maxActiveApiKeys}
            defaultRateLimitPerMinute={defaultApiKeyRateLimit}
          />

          {/* Opportunity Scoring Engine */}
          <section
            id="settings-scoring"
            className="scroll-mt-32 border-t border-neutral-200 pt-8 sm:pt-10"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className={cn(iconTile, "bg-green-400 text-green-900")}>
                    <SlidersHorizontal className="size-2.5" strokeWidth={2.5} />
                  </span>
                  <span className="text-xs font-medium text-neutral-600">
                    Scoring engine
                  </span>
                </div>
                <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
                  Opportunity Scoring Engine
                </h2>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-500">
                  Fine-tune the weights for the Opportunity Score. Changes are
                  applied dynamically to all extracted insights.
                </p>
              </div>
              <span className="hidden shrink-0 rounded-md border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-neutral-600 sm:inline-flex">
                Pro Feature
              </span>
            </div>

            <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
                <div className="space-y-8">
                  <WeightSlider
                    label="Pain Intensity (w1)"
                    value={values.scoringWeights.w1}
                    description="How severe is the problem being described?"
                    onChange={(v) =>
                      setValues((prev) => ({
                        ...prev,
                        scoringWeights: { ...prev.scoringWeights, w1: v },
                      }))
                    }
                  />
                  <WeightSlider
                    label="Monetization Score (w2)"
                    value={values.scoringWeights.w2}
                    description="Willingness to pay and budget indicators."
                    onChange={(v) =>
                      setValues((prev) => ({
                        ...prev,
                        scoringWeights: { ...prev.scoringWeights, w2: v },
                      }))
                    }
                  />
                  <WeightSlider
                    label="Urgency (w3)"
                    value={values.scoringWeights.w3}
                    description="How soon does the user need a solution?"
                    onChange={(v) =>
                      setValues((prev) => ({
                        ...prev,
                        scoringWeights: { ...prev.scoringWeights, w3: v },
                      }))
                    }
                  />
                  <WeightSlider
                    label="Market Maturity (w4)"
                    value={values.scoringWeights.w4}
                    description="Level of existing solution saturation."
                    onChange={(v) =>
                      setValues((prev) => ({
                        ...prev,
                        scoringWeights: { ...prev.scoringWeights, w4: v },
                      }))
                    }
                  />

                  <div className="border-t border-neutral-200 pt-4">
                    <div className="flex items-center justify-between">
                      <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                        Total Weight Sum
                      </p>
                      <p
                        className={cn(
                          "font-mono text-sm font-medium",
                          Math.abs(weightSum - 1.0) < 0.01
                            ? "text-[#1c6e30]"
                            : "text-rose-600",
                        )}
                      >
                        {weightSum.toFixed(2)} / 1.00
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-5 sm:p-6">
                  <div className="mb-6 flex items-center gap-2">
                    <span
                      className={cn(iconTile, "bg-orange-400 text-neutral-900")}
                    >
                      <SlidersHorizontal
                        className="size-2.5"
                        strokeWidth={2.5}
                      />
                    </span>
                    <span className="text-xs font-medium text-neutral-600">
                      Live Opportunity Preview
                    </span>
                  </div>
                  <div className="space-y-4">
                    {sampleOpportunities.length === 0 ? (
                      <div className="py-12 text-center text-sm text-neutral-500">
                        No opportunities found to preview.
                      </div>
                    ) : (
                      sampleOpportunities.map((opp) => {
                        const score = toOpportunityScore(
                          [opp],
                          values.scoringWeights,
                        );
                        const explanation = generateScoreExplanation(
                          opp,
                          values.scoringWeights,
                        );
                        return (
                          <div
                            key={opp.id}
                            className="space-y-3 rounded-lg border border-neutral-200 bg-white p-4"
                          >
                            <div className="flex items-start justify-between gap-4">
                              <p className="text-sm leading-snug font-medium text-neutral-900">
                                {opp.title}
                              </p>
                              <span className="shrink-0 font-mono text-2xl leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
                                {score}
                              </span>
                            </div>
                            <p className="text-xs leading-relaxed text-neutral-500 italic">
                              &quot;{explanation}&quot;
                            </p>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Notifications */}
          <section
            id="settings-notifications"
            className="scroll-mt-32 border-t border-neutral-200 pt-8 sm:pt-10"
          >
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className={cn(iconTile, "bg-blue-400 text-blue-900")}>
                    <Bell className="size-2.5" strokeWidth={2.5} />
                  </span>
                  <span className="text-xs font-medium text-neutral-600">
                    Alerts
                  </span>
                </div>
                <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
                  Notifications
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                  Choose which updates reach your inbox.
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center rounded-md border border-neutral-200 bg-white px-2.5 py-1 font-mono text-[11px] font-medium text-neutral-600">
                Coming Soon
              </span>
            </div>

            <fieldset
              disabled
              className="pointer-events-none mt-6 space-y-3 opacity-60"
            >
              <ToggleRow
                title="Weekly market digest"
                description="Receive top trends and highest-value pain points every Monday."
                checked={values.weeklyDigest}
                onCheckedChange={(checked) =>
                  setValues((prev) => ({ ...prev, weeklyDigest: checked }))
                }
              />
              <ToggleRow
                title="Scan completion alerts"
                description="Get notified when your background analysis is complete."
                checked={values.scanCompletionAlerts}
                onCheckedChange={(checked) =>
                  setValues((prev) => ({
                    ...prev,
                    scanCompletionAlerts: checked,
                  }))
                }
              />
              <ToggleRow
                title="Billing notifications"
                description="Receive invoices and plan usage alerts."
                checked={values.billingNotifications}
                onCheckedChange={(checked) =>
                  setValues((prev) => ({
                    ...prev,
                    billingNotifications: checked,
                  }))
                }
              />
            </fieldset>
          </section>

          {/* Scan Defaults */}
          <section
            id="settings-scan-defaults"
            className="scroll-mt-32 border-t border-neutral-200 pt-8 sm:pt-10"
          >
            <div className="flex items-center gap-2">
              <span className={cn(iconTile, "bg-orange-400 text-neutral-900")}>
                <SlidersHorizontal className="size-2.5" strokeWidth={2.5} />
              </span>
              <span className="text-xs font-medium text-neutral-600">
                Preferences
              </span>
            </div>
            <h2 className="font-display mt-3 text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
              Scan Defaults
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-500">
              Pre-filled values for new scans.
            </p>

            <div className="mt-6 rounded-xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <Field
                  label="Default Subreddit Count"
                  type="number"
                  min={1}
                  max={25}
                  value={values.defaultSubredditCount.toString()}
                  onChange={(value) =>
                    setValues((prev) => ({
                      ...prev,
                      defaultSubredditCount: clampNumber(
                        value,
                        1,
                        25,
                        prev.defaultSubredditCount,
                      ),
                    }))
                  }
                />
                <Field
                  label="Minimum Opportunity Score"
                  type="number"
                  min={0}
                  max={100}
                  value={values.minimumOpportunityScore.toString()}
                  onChange={(value) =>
                    setValues((prev) => ({
                      ...prev,
                      minimumOpportunityScore: clampNumber(
                        value,
                        0,
                        100,
                        prev.minimumOpportunityScore,
                      ),
                    }))
                  }
                />
                <Field
                  label="Default Locale"
                  value={values.defaultLocale}
                  onChange={(value) =>
                    setValues((prev) => ({ ...prev, defaultLocale: value }))
                  }
                />
              </div>
              <p className="mt-4 text-xs leading-relaxed text-neutral-500">
                Need higher limits?{" "}
                <Link
                  href="/dashboard/billing"
                  className="inline-flex items-center gap-1 text-sm font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
                >
                  Upgrade your plan
                </Link>
                .
              </p>
            </div>
          </section>
        </form>

        {/* Danger Zone */}
        <section
          id="settings-danger-zone"
          className="mt-10 scroll-mt-32 rounded-xl border border-rose-200 bg-white p-5 shadow-xs sm:mt-12 sm:p-6"
        >
          <div className="flex items-start gap-3">
            <span className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-rose-200 bg-rose-50 text-rose-600">
              <AlertTriangle className="size-4" />
            </span>
            <div>
              <h2 className="font-display text-2xl leading-[1.2] font-medium text-neutral-900 sm:text-3xl">
                Danger Zone
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-neutral-500">
                Deleting your account removes all reports, scans, and team
                workspaces permanently.
              </p>
            </div>
          </div>
          <div className="mt-6 border-t border-neutral-200 pt-5">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <button
                  type="button"
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-rose-600 bg-rose-600 px-5 py-2 text-sm font-medium text-white shadow-xs transition-colors hover:bg-rose-700"
                >
                  Delete Account
                </button>
              </AlertDialogTrigger>
              <AlertDialogContent className="max-w-md rounded-xl border border-neutral-200 bg-white text-neutral-900 shadow-xl">
                <AlertDialogHeader className="place-items-start text-left">
                  <AlertDialogTitle className="font-display font-medium text-rose-700">
                    Delete your account?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-neutral-500">
                    This action is permanent and removes your account and all
                    associated data. Type{" "}
                    <span className="font-medium text-neutral-900">DELETE</span>{" "}
                    to continue.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <input
                  type="text"
                  value={deleteConfirmation}
                  onChange={(event) =>
                    setDeleteConfirmation(event.target.value)
                  }
                  placeholder="Type DELETE"
                  className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 transition-all outline-none focus:border-rose-500"
                />
                <AlertDialogFooter>
                  <AlertDialogCancel
                    className="rounded-lg border border-neutral-200 bg-white text-neutral-800 hover:bg-neutral-50"
                    onClick={() => setDeleteConfirmation("")}
                  >
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={(event) => {
                      event.preventDefault();
                      void handleDeleteAccount();
                    }}
                    disabled={deleteConfirmation !== "DELETE" || isDeleting}
                    className="rounded-lg bg-rose-600 text-white hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {isDeleting ? "Deleting..." : "Delete Account"}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </section>
      </div>

      {/* Change Password Dialog */}
      <Dialog
        open={isChangePasswordOpen}
        onOpenChange={setIsChangePasswordOpen}
      >
        <DialogContent className="max-w-md rounded-xl border border-neutral-200 bg-white text-neutral-900">
          <DialogHeader>
            <DialogTitle className="font-display font-medium text-neutral-900">
              Change Password
            </DialogTitle>
            <DialogDescription className="text-neutral-500">
              Update your password. Use at least 8 characters.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <Field
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={setCurrentPassword}
            />
            <Field
              label="New Password"
              type="password"
              value={newPassword}
              onChange={setNewPassword}
            />
            <Field
              label="Confirm New Password"
              type="password"
              value={confirmNewPassword}
              onChange={setConfirmNewPassword}
            />
            <label className="flex cursor-pointer items-center gap-3 text-sm text-neutral-700">
              <input
                type="checkbox"
                checked={revokeOtherSessions}
                onChange={(event) =>
                  setRevokeOtherSessions(event.target.checked)
                }
                className="size-4 rounded border-neutral-300 bg-white accent-neutral-900 focus:ring-neutral-400"
              />
              Revoke other active sessions
            </label>
          </div>
          <DialogFooter>
            <button
              type="button"
              onClick={() => setIsChangePasswordOpen(false)}
              className={secondaryBtn}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleChangePassword()}
              disabled={isChangingPassword}
              className={cn(primaryBtn, "disabled:opacity-60")}
            >
              {isChangingPassword ? "Updating..." : "Update Password"}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Active Sessions Dialog */}
      <Dialog open={isSessionsOpen} onOpenChange={setIsSessionsOpen}>
        <DialogContent className="rounded-xl border border-neutral-200 bg-white text-neutral-900 sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display font-medium text-neutral-900">
              Active Sessions
            </DialogTitle>
            <DialogDescription className="text-neutral-500">
              Review and revoke active sessions for this account.
            </DialogDescription>
          </DialogHeader>
          <div className="max-h-[360px] space-y-3 overflow-y-auto pr-1">
            {isLoadingSessions ? (
              <div className="py-8 text-center text-sm text-neutral-500">
                Loading sessions...
              </div>
            ) : sessions.length === 0 ? (
              <div className="py-8 text-center text-sm text-neutral-500">
                No active sessions found.
              </div>
            ) : (
              sessions.map((session) => (
                <div
                  key={session.id}
                  className="flex items-start justify-between gap-4 rounded-lg border border-neutral-200 bg-neutral-50 p-4"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-neutral-900">
                      {session.userAgent || "Unknown device"}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      IP: {session.ipAddress || "Unknown"} | Started:{" "}
                      {session.createdAt
                        ? new Date(session.createdAt).toLocaleString()
                        : "Unknown"}
                    </p>
                    <p className="mt-1 text-xs text-neutral-500">
                      Expires:{" "}
                      {session.expiresAt
                        ? new Date(session.expiresAt).toLocaleString()
                        : "Unknown"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleRevokeSession(session.id)}
                    disabled={isRevokingToken === session.id}
                    className="shrink-0 cursor-pointer rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 disabled:opacity-60"
                  >
                    {isRevokingToken === session.id ? "Revoking..." : "Revoke"}
                  </button>
                </div>
              ))
            )}
          </div>
          <DialogFooter>
            <button
              type="button"
              onClick={() => {
                void loadSessions();
              }}
              className={secondaryBtn}
            >
              Refresh
            </button>
            <button
              type="button"
              onClick={() => setIsSessionsOpen(false)}
              className={primaryBtn}
            >
              Close
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function clampNumber(
  value: string,
  min: number,
  max: number,
  fallback: number,
) {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) {
    return fallback;
  }
  return Math.min(max, Math.max(min, Math.round(parsed)));
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  min,
  max,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "email" | "number" | "password";
  min?: number;
  max?: number;
}) {
  return (
    <label className="block">
      <span className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
        {label}
      </span>
      <input
        type={type}
        value={value}
        min={min}
        max={max}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-10 w-full rounded-lg border border-neutral-200 bg-white px-3 text-sm text-neutral-900 transition-all outline-none placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200"
      />
    </label>
  );
}

function ToggleRow({
  title,
  description,
  checked,
  onCheckedChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-neutral-200 bg-neutral-50 p-4">
      <div>
        <p className="text-sm font-medium text-neutral-900">{title}</p>
        <p className="mt-1 text-xs leading-relaxed text-neutral-500">
          {description}
        </p>
      </div>
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onCheckedChange(event.target.checked)}
        className="mt-1 size-4 rounded border-neutral-300 bg-white accent-neutral-900 focus:ring-neutral-400"
      />
    </label>
  );
}

function ActionButton({
  label,
  onClick,
}: {
  label: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-white px-5 py-4 text-left text-sm font-medium text-neutral-900 shadow-xs transition-all hover:border-neutral-400"
    >
      {label}
      <ChevronRight className="size-4 shrink-0 text-neutral-400" />
    </button>
  );
}

function WeightSlider({
  label,
  value,
  description,
  onChange,
}: {
  label: string;
  value: number;
  description: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-neutral-900">{label}</p>
          <p className="mt-1 text-xs leading-relaxed text-neutral-500">
            {description}
          </p>
        </div>
        <p className="font-mono text-lg leading-none font-medium tracking-[-0.03em] text-[#c2410c]">
          {(value * 100).toFixed(0)}%
        </p>
      </div>
      <Slider
        value={[value * 100]}
        max={100}
        step={5}
        onValueChange={(vals) => onChange(vals[0] / 100)}
        className="**:[[role=slider]]:border-neutral-900 **:[[role=slider]]:bg-neutral-900"
      />
    </div>
  );
}
