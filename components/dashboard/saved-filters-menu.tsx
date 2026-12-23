"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  Bookmark,
  BookmarkPlus,
  Check,
  Trash2,
  Sparkles,
  Loader2,
  X,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { SavedFilterPreset, DEFAULT_FILTER_PRESETS } from "@/lib/saved-filters";
import {
  iconTile,
  primaryBtn,
  secondaryBtn,
} from "@/components/landing/primitives";

interface SavedFiltersMenuProps {
  currentFilters: {
    days: string;
    status: string;
    minScore: string;
    savedOnly: string;
    category: string;
    searchTerm?: string;
  };
  onApplyPreset: (
    preset: SavedFilterPreset["filters"],
    presetName?: string,
  ) => void;
}

export function SavedFiltersMenu({
  currentFilters,
  onApplyPreset,
}: SavedFiltersMenuProps) {
  const [presets, setPresets] = useState<SavedFilterPreset[]>(
    DEFAULT_FILTER_PRESETS,
  );
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [isSavingModalOpen, setIsSavingModalOpen] = useState(false);
  const [presetNameInput, setPresetNameInput] = useState("");
  const [isPending, startTransition] = useTransition();
  const [isLoading, setIsLoading] = useState(true);

  // Load presets from server
  useEffect(() => {
    let mounted = true;
    async function loadPresets() {
      try {
        const res = await fetch("/api/settings/saved-filters");
        if (res.ok) {
          const data = await res.json();
          if (mounted && Array.isArray(data.presets)) {
            setPresets(data.presets);
          }
        }
      } catch (err) {
        console.error("Failed to load saved filter presets:", err);
      } finally {
        if (mounted) setIsLoading(false);
      }
    }
    loadPresets();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveCurrent = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = presetNameInput.trim();
    if (!trimmed) {
      toast.error("Please enter a name for the saved filter preset");
      return;
    }

    startTransition(async () => {
      try {
        const res = await fetch("/api/settings/saved-filters", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: trimmed,
            filters: currentFilters,
          }),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to save preset");
        }

        const data = await res.json();
        setPresets(data.presets);
        setActivePresetId(data.preset.id);
        setIsSavingModalOpen(false);
        setPresetNameInput("");
        toast.success(`Saved filter preset "${trimmed}"`);
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Error saving preset");
      }
    });
  };

  const handleDeletePreset = async (
    e: React.MouseEvent,
    preset: SavedFilterPreset,
  ) => {
    e.stopPropagation();
    if (preset.isDefault) return;

    try {
      const res = await fetch(`/api/settings/saved-filters?id=${preset.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const data = await res.json();
        setPresets(data.presets);
        if (activePresetId === preset.id) {
          setActivePresetId(null);
        }
        toast.success(`Removed preset "${preset.name}"`);
      }
    } catch {
      toast.error("Failed to delete preset");
    }
  };

  const activePreset = presets.find((p) => p.id === activePresetId);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="group flex cursor-pointer items-center gap-2 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm leading-none font-medium text-neutral-700 shadow-xs transition-colors outline-none hover:border-neutral-400">
            <Bookmark
              className={cn(
                "size-3.5 transition-colors",
                activePreset
                  ? "text-[#c2410c]"
                  : "text-neutral-400 group-hover:text-neutral-900",
              )}
            />
            <span>{activePreset ? activePreset.name : "Saved Views"}</span>
            {isLoading && (
              <Loader2 className="size-3 animate-spin text-neutral-400" />
            )}
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="w-72 rounded-xl border border-neutral-200 bg-white p-1.5 text-neutral-900 shadow-lg"
        >
          <div className="flex items-center justify-between px-2.5 py-1.5">
            <DropdownMenuLabel className="p-0 font-mono text-[11px] font-normal tracking-[0.12em] text-neutral-500 uppercase">
              Filter presets
            </DropdownMenuLabel>
            <button
              type="button"
              onClick={() => setIsSavingModalOpen(true)}
              className="flex cursor-pointer items-center gap-1 rounded-md border border-neutral-200 bg-white px-2 py-1 text-xs font-medium text-neutral-700 shadow-xs transition-colors hover:border-neutral-400 hover:text-neutral-900"
            >
              <BookmarkPlus className="size-3" />
              <span>Save Current</span>
            </button>
          </div>

          <DropdownMenuSeparator className="my-1 bg-neutral-200" />

          <div className="max-h-60 space-y-0.5 overflow-y-auto">
            {presets.map((preset) => {
              const isSelected = activePresetId === preset.id;
              return (
                <DropdownMenuItem
                  key={preset.id}
                  onClick={() => {
                    setActivePresetId(preset.id);
                    onApplyPreset(preset.filters, preset.name);
                    toast.info(`Applied view: ${preset.name}`);
                  }}
                  className={cn(
                    "group flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                    isSelected
                      ? "border-neutral-200 bg-white text-neutral-800 drop-shadow-xs"
                      : "border-transparent text-neutral-600 hover:bg-neutral-100 hover:text-neutral-800",
                  )}
                >
                  <div className="flex items-center gap-2 truncate">
                    {preset.isDefault ? (
                      <Sparkles className="size-3.5 shrink-0 text-[#c2410c]" />
                    ) : (
                      <Bookmark className="size-3.5 shrink-0 text-neutral-400 group-hover:text-neutral-900" />
                    )}
                    <span className="truncate">{preset.name}</span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    {isSelected && (
                      <Check className="size-3.5 text-[#c2410c]" />
                    )}
                    {!preset.isDefault && (
                      <button
                        type="button"
                        onClick={(e) => handleDeletePreset(e, preset)}
                        className="cursor-pointer rounded-md p-1 text-neutral-400 opacity-0 transition-all group-hover:opacity-100 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete custom preset"
                      >
                        <Trash2 className="size-3" />
                      </button>
                    )}
                  </div>
                </DropdownMenuItem>
              );
            })}
          </div>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Save Preset Modal */}
      {isSavingModalOpen && (
        <div className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 duration-200">
          <div className="w-full max-w-md rounded-xl border border-neutral-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3.5">
              <div className="flex items-center gap-2.5">
                <span
                  className={cn(
                    iconTile,
                    "size-8 rounded-lg bg-orange-400 text-neutral-900",
                  )}
                >
                  <BookmarkPlus className="size-4" strokeWidth={2.5} />
                </span>
                <h3 className="font-display text-lg leading-snug font-medium text-neutral-900">
                  Save Filter Preset
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSavingModalOpen(false)}
                className="cursor-pointer rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-900"
              >
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleSaveCurrent} className="mt-4 space-y-4">
              <div>
                <label className="mb-1.5 block font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Preset Name
                </label>
                <input
                  type="text"
                  value={presetNameInput}
                  onChange={(e) => setPresetNameInput(e.target.value)}
                  placeholder="e.g. High-Urgency Fintech (70+)"
                  autoFocus
                  className="w-full rounded-lg border border-neutral-200 bg-white px-3.5 py-2.5 text-sm text-neutral-900 shadow-xs transition-all outline-none placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200"
                />
              </div>

              <div className="space-y-2 rounded-lg border border-neutral-200 bg-neutral-50 p-4 text-xs text-neutral-500">
                <p className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase">
                  Included filters
                </p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-2">
                  <div>
                    Date:{" "}
                    <span className="font-medium text-neutral-900">
                      {currentFilters.days === "all"
                        ? "All Time"
                        : `${currentFilters.days}d`}
                    </span>
                  </div>
                  <div>
                    Status:{" "}
                    <span className="font-medium text-neutral-900">
                      {currentFilters.status}
                    </span>
                  </div>
                  <div>
                    Min Score:{" "}
                    <span className="font-medium text-neutral-900">
                      {currentFilters.minScore}+
                    </span>
                  </div>
                  <div>
                    Starred:{" "}
                    <span className="font-medium text-neutral-900">
                      {currentFilters.savedOnly === "true" ? "Yes" : "No"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSavingModalOpen(false)}
                  className={cn(secondaryBtn, "px-4 py-2 text-sm")}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending || !presetNameInput.trim()}
                  className={cn(
                    primaryBtn,
                    "px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-50",
                  )}
                >
                  {isPending && <Loader2 className="size-3.5 animate-spin" />}
                  <span>Save Preset</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
