"use client";

import { useState } from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, Sparkles } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { RoleGuard } from "@/components/auth/role-guard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { FormError, HelperText, Label } from "@/components/ui/field";
import { Textarea } from "@/components/ui/textarea";
import { useAiAssistant } from "@/hooks/use-ai-assistant";
import { formatDate, formatMoney, formatQuantity } from "@/lib/utils";
import { aiQuestionSchema } from "@/lib/validators";
import type { AiAssistantData } from "@/lib/types";

type AiInput = z.input<typeof aiQuestionSchema>;
type AiOutput = z.output<typeof aiQuestionSchema>;

function AssistantContent() {
  const [result, setResult] = useState<AiAssistantData | null>(null);
  const askMut = useAiAssistant();

  const { register, handleSubmit, control, formState: { errors, isSubmitting } } =
    useForm<AiInput, unknown, AiOutput>({
      resolver: zodResolver(aiQuestionSchema),
      defaultValues: { message: "" },
    });

  const messageValue = useWatch({ control, name: "message" });
  const messageLength = messageValue?.length ?? 0;

  const onSubmit = handleSubmit(async (values) => {
    setResult(null);
    try {
      const data = await askMut.mutateAsync(values.message);
      setResult(data);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not get a recommendation");
    }
  });

  const suggested = result?.suggestedBatches ?? [];

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:space-y-8 sm:px-6 sm:py-12 lg:px-8">
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-forest/10 text-forest">
          <Sparkles className="h-6 w-6" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-foreground sm:text-3xl">Harvest Assistant</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-muted">
          Ask for harvest recommendations in plain language. The assistant checks real open batches and suggests the closest matches.
        </p>
      </div>

      <Card>
        <CardContent className="p-4 sm:p-6">
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="message">What are you looking for?</Label>
              <Textarea
                id="message"
                rows={4}
                maxLength={500}
                placeholder="e.g. I need 10 kg of mango near Rajshahi this week"
                {...register("message")}
              />
              <FormError message={errors.message?.message} />
              <HelperText>{messageLength}/500 characters. Available to every signed-in account.</HelperText>
            </div>
            <Button type="submit" className="w-full sm:w-auto" loading={isSubmitting || askMut.isPending}>
              Get recommendation
            </Button>
          </form>
        </CardContent>
      </Card>

      {(isSubmitting || askMut.isPending) ? (
        <div className="space-y-3">
          <Skeleton className="h-32 w-full rounded-2xl" />
          <Skeleton className="h-48 w-full rounded-2xl" />
        </div>
      ) : !result ? (
        <EmptyState
          title="No recommendation yet"
          description="Ask a question above to see matching harvest batches."
        />
      ) : (
        <div className="space-y-5">
          <div className="rounded-2xl border border-border bg-surface p-4 shadow-sm sm:p-6">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-leaf/10 text-leaf">
                <Bot className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <h2 className="font-bold text-foreground">Assistant reply</h2>
                <p className="mt-2 whitespace-pre-line break-words text-sm leading-7 text-foreground/90">{result.reply}</p>
                {typeof result.totalOpenBatchesConsidered === "number" ? (
                  <p className="mt-3 text-xs text-muted">
                    Checked {result.totalOpenBatchesConsidered} open batches.
                  </p>
                ) : null}
              </div>
            </div>
          </div>

          {suggested.length === 0 ? (
            <EmptyState
              title="No matching batches"
              description="Try a different crop, quantity, or district."
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {suggested.map((batch) => (
                <Card
                  key={batch.id}
                  className="group relative transition hover:border-forest/40 hover:shadow-sm"
                >
                  <Link
                    href={`/batches/${batch.id}`}
                    aria-label={`Open ${batch.title || batch.cropName || "harvest batch"}`}
                    className="block rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest"
                  >
                    <CardContent className="p-4 sm:p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="break-words font-bold text-foreground group-hover:text-forest">
                            {batch.title || batch.cropName || "Harvest batch"}
                          </h3>
                          <p className="mt-1 text-sm text-muted">
                            {batch.cropName || "—"}{batch.category ? ` • ${batch.category}` : ""}
                          </p>
                        </div>
                        {batch.status ? (
                          <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold capitalize text-emerald-700">
                            {batch.status}
                          </span>
                        ) : null}
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                        <div>
                          <p className="text-xs text-muted">Price</p>
                          <p className="font-semibold text-foreground">
                            {batch.pricePerKg !== undefined ? `${formatMoney(batch.pricePerKg)}/kg` : "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted">Min order</p>
                          <p className="font-semibold text-foreground">
                            {batch.minOrderKg !== undefined ? formatQuantity(batch.minOrderKg) : "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted">Available</p>
                          <p className="font-semibold text-foreground">
                            {batch.availableKg !== undefined ? formatQuantity(batch.availableKg) : "—"}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted">Harvest</p>
                          <p className="font-semibold text-foreground">{formatDate(batch.harvestDate)}</p>
                        </div>
                      </div>

                      <p className="mt-3 break-words text-xs text-muted">
                        {batch.district || "—"}{batch.farmName ? ` • ${batch.farmName}` : ""}
                        {batch.deliveryWindow ? ` • ${batch.deliveryWindow}` : ""}
                      </p>

                      <span className="mt-4 inline-flex items-center gap-1 rounded-lg bg-forest px-3.5 py-2 text-sm font-semibold text-white transition group-hover:bg-forest/90">
                        View batch →
                      </span>
                    </CardContent>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function AiAssistantPage() {
  return (
    <RoleGuard roles={["user", "operator", "admin"]}>
      <AssistantContent />
    </RoleGuard>
  );
}
