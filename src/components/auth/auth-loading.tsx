import { Loader2 } from "lucide-react";

export function AuthLoading({
  label = "Checking your session...",
}: {
  label?: string;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-forest">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
        <p className="text-sm font-semibold text-muted">{label}</p>
      </div>
    </main>
  );
}
