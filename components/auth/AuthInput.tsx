import Link from "next/link";

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  id: string;
  forgotPassword?: boolean;
}

export function AuthInput({
  label,
  id,
  forgotPassword,
  ...props
}: AuthInputProps) {
  return (
    <div suppressHydrationWarning>
      <div className="mb-1.5 flex items-center justify-between gap-3">
        <label
          className="font-mono text-[11px] tracking-[0.12em] text-neutral-500 uppercase"
          htmlFor={id}
        >
          {label}
        </label>
        {forgotPassword && (
          <Link
            className="text-xs font-medium text-neutral-900 transition-colors hover:text-[#c2410c]"
            href="/forgot-password"
          >
            Forgot password?
          </Link>
        )}
      </div>
      <input
        className="h-10 w-full rounded-lg border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 shadow-xs transition-all outline-none placeholder:text-neutral-400 focus:border-neutral-400 focus:ring-4 focus:ring-neutral-200 disabled:cursor-not-allowed disabled:opacity-60"
        id={id}
        {...props}
      />
    </div>
  );
}
