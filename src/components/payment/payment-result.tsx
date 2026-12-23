import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type Action = { href: string; label: string; variant?: "primary" | "outline" };

export function PaymentResult({
  icon: Icon,
  tone,
  title,
  message,
  detail,
  actions,
  children,
}: {
  icon: LucideIcon;
  tone: "success" | "warning" | "danger";
  title: string;
  message: string;
  detail?: string;
  actions: Action[];
  children?: ReactNode;
}) {
  const tones = {
    success: "bg-emerald-50 text-emerald-700",
    warning: "bg-amber-50 text-amber-700",
    danger: "bg-rose-50 text-rose-700",
  } as const;

  return (
    <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6 sm:py-20">
      <Card>
        <CardContent className="p-5 text-center sm:p-8">
          <div className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full ${tones[tone]}`}>
            <Icon className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">{title}</h1>
          <p className="mt-3 text-sm leading-7 text-muted">{message}</p>
          {detail ? <p className="mt-3 break-all rounded-xl bg-background px-4 py-3 text-xs text-muted">{detail}</p> : null}
          {children}
          <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:flex-wrap sm:justify-center">
            {actions.map((a) => (
              <Link key={a.href + a.label} href={a.href} className="block sm:inline-block">
                <Button variant={a.variant ?? "primary"} className="w-full sm:w-auto">{a.label}</Button>
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
