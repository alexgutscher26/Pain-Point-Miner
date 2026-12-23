"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FileText,
  Settings,
  CreditCard,
  Plus,
  History,
} from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command";

interface Report {
  id: string;
  niche: string;
  date: string;
  status: string;
}

export function CommandPalette() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reports, setReports] = useState<Report[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState("");

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("recent_scans");
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved).slice(0, 5));
      } catch (e) {
        console.error("Failed to parse recent scans", e);
      }
    }
  }, []);

  // Fetch reports for the palette
  const fetchReports = useCallback(async () => {
    if (reports.length > 0) return;
    setIsLoading(true);
    try {
      const response = await fetch("/api/reports?days=all");
      if (response.ok) {
        const data = await response.json();
        setReports(data.slice(0, 50));
      }
    } catch (e) {
      console.error("Failed to fetch reports for command palette", e);
    } finally {
      setIsLoading(false);
    }
  }, [reports.length]);

  // Handle keyboard shortcut
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((open) => !open);
      }
    };

    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  // Allow buttons elsewhere in the dashboard to open the palette
  useEffect(() => {
    const openPalette = () => setOpen(true);
    window.addEventListener("threddiq:open-command-palette", openPalette);
    return () =>
      window.removeEventListener("threddiq:open-command-palette", openPalette);
  }, []);

  // Fetch reports when the palette is opened
  useEffect(() => {
    if (open) {
      fetchReports();
    }
  }, [open, fetchReports]);

  const runCommand = (command: () => void) => {
    setOpen(false);
    setInputValue("");
    command();
  };

  const handleScan = (keyword: string) => {
    // Save to recent searches
    const updated = [
      keyword,
      ...recentSearches.filter((k) => k !== keyword),
    ].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("recent_scans", JSON.stringify(updated));
    router.push(`/dashboard/search?q=${encodeURIComponent(keyword)}`);
  };

  const handleSelectReport = (id: string) => {
    runCommand(() => router.push(`/dashboard/reports/${id}`));
  };

  const handleSelectScan = () => {
    if (!inputValue) {
      runCommand(() => router.push("/dashboard/search"));
    } else {
      runCommand(() => handleScan(inputValue));
    }
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      className="[&_[data-slot=command-input-wrapper]]:border-[#e5e5e5] [&_[data-slot=command-input]]:font-sans [&_[data-slot=command-input]]:text-sm [&_[data-slot=command-input]]:font-normal [&_[data-slot=command-input]]:text-neutral-900 [&_[data-slot=command-input]]:normal-case [&_[data-slot=command-input]]:placeholder:text-neutral-400 [&_[data-slot=command]]:rounded-xl [&_[data-slot=command]]:border [&_[data-slot=command]]:border-[#e5e5e5] [&_[data-slot=command]]:bg-white [&_[data-slot=command]]:text-neutral-900 [&_[data-slot=command]]:shadow-xl"
    >
      <CommandInput
        placeholder="Type / to scan or search reports..."
        value={inputValue}
        onValueChange={setInputValue}
        className="font-sans text-sm font-normal tracking-normal text-neutral-900 normal-case placeholder:text-neutral-400"
      />
      <CommandList className="[&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-2 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-neutral-500">
        <CommandEmpty className="text-neutral-500">
          No results found.
        </CommandEmpty>

        {inputValue && (
          <CommandGroup heading="Actions">
            <CommandItem
              onSelect={handleSelectScan}
              className="gap-2 rounded-lg px-3 py-2.5 font-sans text-sm font-medium tracking-normal text-neutral-900 data-selected:bg-neutral-100 data-selected:text-neutral-900 data-selected:shadow-none"
            >
              <Search className="size-4 text-neutral-500" />
              <span>
                Scan for <strong className="font-medium">"{inputValue}"</strong>
              </span>
              <CommandShortcut className="text-neutral-400">⏎</CommandShortcut>
            </CommandItem>
          </CommandGroup>
        )}

        <CommandGroup heading="Commands">
          <CommandItem
            onSelect={() => runCommand(() => router.push("/dashboard/search"))}
            className="gap-2 rounded-lg px-3 py-2.5 font-sans text-sm font-medium tracking-normal text-neutral-700 data-selected:bg-neutral-100 data-selected:text-neutral-900 data-selected:shadow-none"
          >
            <Plus className="size-4 text-neutral-500" />
            <span>New Scan</span>
            <CommandShortcut className="text-neutral-400">
              /scan
            </CommandShortcut>
          </CommandItem>
          <CommandItem
            onSelect={() =>
              runCommand(() => router.push("/dashboard/settings"))
            }
            className="gap-2 rounded-lg px-3 py-2.5 font-sans text-sm font-medium tracking-normal text-neutral-700 data-selected:bg-neutral-100 data-selected:text-neutral-900 data-selected:shadow-none"
          >
            <Settings className="size-4 text-neutral-500" />
            <span>Settings</span>
            <CommandShortcut className="text-neutral-400">
              /settings
            </CommandShortcut>
          </CommandItem>
          <CommandItem
            onSelect={() => runCommand(() => router.push("/dashboard/billing"))}
            className="gap-2 rounded-lg px-3 py-2.5 font-sans text-sm font-medium tracking-normal text-neutral-700 data-selected:bg-neutral-100 data-selected:text-neutral-900 data-selected:shadow-none"
          >
            <CreditCard className="size-4 text-neutral-500" />
            <span>Billing</span>
            <CommandShortcut className="text-neutral-400">
              /billing
            </CommandShortcut>
          </CommandItem>
        </CommandGroup>

        <CommandSeparator className="bg-[#e5e5e5]" />

        {recentSearches.length > 0 && !inputValue && (
          <CommandGroup heading="Recent Searches">
            {recentSearches.map((keyword) => (
              <CommandItem
                key={keyword}
                onSelect={() => runCommand(() => handleScan(keyword))}
                className="gap-2 rounded-lg px-3 py-2.5 font-sans text-sm font-medium tracking-normal text-neutral-700 data-selected:bg-neutral-100 data-selected:text-neutral-900 data-selected:shadow-none"
              >
                <History className="size-4 text-neutral-500" />
                <span>{keyword}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {reports.length > 0 && (
          <CommandGroup heading="Investigations">
            {reports.map((report) => (
              <CommandItem
                key={report.id}
                onSelect={() => handleSelectReport(report.id)}
                value={report.niche + " " + report.id}
                className="gap-2 rounded-lg px-3 py-2.5 font-sans text-sm font-medium tracking-normal text-neutral-700 data-selected:bg-neutral-100 data-selected:text-neutral-900 data-selected:shadow-none"
              >
                <FileText className="size-4 text-neutral-500" />
                <span className="truncate font-medium text-neutral-900">
                  {report.niche}
                </span>
                <span className="ml-auto text-xs text-neutral-400">
                  {report.status === "Completed" ? report.date : report.status}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
