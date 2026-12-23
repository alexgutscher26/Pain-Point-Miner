import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface SystemBannerProps {
  message: string;
  type?: "warning" | "error" | "info";
  isVisible?: boolean;
}

export function SystemBanner({
  message,
  type = "warning",
  isVisible = false,
}: SystemBannerProps) {
  if (!isVisible) return null;

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-2 border-b border-[#e5e5e5] px-4 py-2.5 text-sm font-medium",
        type === "warning" && "bg-orange-50 text-orange-700",
        type === "error" && "bg-red-50 text-red-700",
        type === "info" && "bg-blue-50 text-blue-700",
      )}
    >
      <AlertCircle className="size-4" />
      <span>{message}</span>
    </div>
  );
}
