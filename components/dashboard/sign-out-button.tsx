"use client";

import { signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

export function SignOutButton() {
  const router = useRouter();

  const handleSignOut = async () => {
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/sign-in");
        },
      },
    });
  };

  return (
    <button
      onClick={handleSignOut}
      className="group flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-neutral-600 transition-colors hover:bg-red-50 hover:text-red-600"
    >
      <LogOut className="size-4 text-neutral-400 transition-colors group-hover:text-red-600" />
      Logout
    </button>
  );
}
