"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, MapPin, Package, Truck } from "lucide-react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { FormError, HelperText, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/components/providers/auth-provider";
import { DISTRICTS } from "@/constants/districts";
import { useBatch } from "@/hooks/use-batch";
import { SimilarBatches } from "@/components/batches/similar-batches";
import { apiPost } from "@/lib/api";
import { formatDate, formatMoney, formatQuantity } from "@/lib/utils";
import { orderSchema, type OrderValues } from "@/lib/validators";

type CreateOrderData = { checkoutUrl: string; sessionId?: string };

export function BatchDetails() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const { data: batch, isLoading, isError } = useBatch(id);

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof orderSchema>, unknown, OrderValues>({
    resolver: zodResolver(orderSchema),
    defaultValues: { quantityKg: 1, phone: "", district: "", address: "" },
  });

  useEffect(() => {
    if (!batch) return;
    reset({
      quantityKg: Math.max(1, batch.minOrderKg || 1),
      phone: user?.phone ?? "",
      district: user?.district ?? "",
      address: user?.address ?? "",
    });
  }, [batch, user, reset]);

  const quantityValue = useWatch({ control, name: "quantityKg" });
  const qty = Number(quantityValue || 0);
  const canOrder =
    !!batch &&
    batch.status === "open" &&
    batch.availableKg > 0 &&
    batch.availableKg >= (batch.minOrderKg || 1);

  const onSubmit = handleSubmit(async (values) => {
    if (!batch) return;
    if (!isAuthenticated) {
      router.push(`/login?next=/batches/${batch._id}`);
      return;
    }
    if (user?.role !== "user") {
      toast.error("Only buyer accounts can place pre-orders.");
      return;
    }
    try {
      const data = await apiPost<CreateOrderData>("/api/orders", {
        batchId: batch._id,
        quantityKg: values.quantityKg,
        phone: values.phone,
        address: `${values.address.trim()}, ${values.district}`,
      });
      if (!data?.checkoutUrl) throw new Error("Could not start secure payment. Please try again.");
      toast.success("Order created. Redirecting to secure payment...");
      window.location.assign(data.checkoutUrl);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not place pre-order");
    }
  });

  if (isLoading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <Skeleton className="h-72 w-full rounded-2xl sm:h-96 lg:h-[420px]" />
      </div>
    );
  }

  if (isError || !batch) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <EmptyState
          title="Batch not found"
          description="This harvest batch may have been removed or the link is invalid."
          action={<Link href="/batches" className="text-sm font-bold text-forest hover:underline">Back to batches</Link>}
        />
      </div>
    );
  }

  const total = qty > 0 ? qty * batch.pricePerKg : 0;
  const rawAddress = batch.location?.address?.trim();
  const rawDistrict = (batch.district ?? batch.location?.district)?.trim();
  const locationValue =
    rawAddress && rawDistrict && !rawAddress.toLowerCase().includes(rawDistrict.toLowerCase())
      ? `${rawAddress}, ${rawDistrict}`
      : rawAddress || rawDistrict || "-";

  return (
    <>
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 sm:pb-10 sm:pt-14 lg:px-8 lg:pb-12 lg:pt-16">
      <Link href="/batches" className="inline-flex min-h-11 items-center text-sm font-semibold text-forest hover:underline">← Back to batches</Link>

      <div className="mt-4 grid gap-6 sm:mt-6 lg:grid-cols-2 lg:gap-8">
        <div>
          <div className="overflow-hidden rounded-2xl border border-border bg-emerald-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={batch.image || "/placeholders/batch.svg"} alt={batch.title} className="h-64 w-full object-cover sm:h-80 lg:h-[420px]" />
          </div>
          <div className="mt-5 space-y-4 sm:mt-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-forest">{batch.category ?? batch.cropName}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold capitalize text-slate-700">{batch.status}</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-leaf">{batch.cropName}{batch.farmName ? ` • ${batch.farmName}` : ""}</p>
              <h1 className="mt-2 break-words text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{batch.title}</h1>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <Info icon={<MapPin className="h-4 w-4" />} label="Location" value={locationValue} />
              <Info icon={<CalendarDays className="h-4 w-4" />} label="Harvest date" value={formatDate(batch.harvestDate)} />
              <Info icon={<Package className="h-4 w-4" />} label="Availability" value={`${formatQuantity(batch.availableKg)} available / ${formatQuantity(batch.totalKg)} total`} />
              <Info icon={<Truck className="h-4 w-4" />} label="Delivery window" value={batch.deliveryWindow || "After harvest (operator confirms)"} />
            </div>
          </div>
        </div>

        <Card className="h-fit">
          <CardContent className="p-4 sm:p-6">
            <p className="text-sm font-semibold text-muted">Price per kg</p>
            <p className="mt-1 text-2xl font-bold text-foreground sm:text-3xl">{formatMoney(batch.pricePerKg)}</p>
            <p className="mt-2 text-sm text-muted">
              Min order: {formatQuantity(batch.minOrderKg)}
            </p>

            {!canOrder ? (
              <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                This batch is not available for new pre-orders right now.
              </div>
            ) : null}

            <form className="mt-6 space-y-4" onSubmit={onSubmit}>
              <div>
                <Label htmlFor="quantityKg">Quantity (kg)</Label>
                <Input id="quantityKg" type="number" min={batch.minOrderKg || 1} max={batch.availableKg} step={1} error={!!errors.quantityKg} {...register("quantityKg")} />
                <HelperText>Available: {formatQuantity(batch.availableKg)}</HelperText>
                <FormError message={errors.quantityKg?.message} />
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input id="phone" error={!!errors.phone} {...register("phone")} />
                <FormError message={errors.phone?.message} />
              </div>
              <div>
                <Label htmlFor="district">Delivery district</Label>
                <Select id="district" error={!!errors.district} {...register("district")}>
                  <option value="">Select district</option>
                  {DISTRICTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </Select>
                <FormError message={errors.district?.message} />
              </div>
              <div>
                <Label htmlFor="address">Delivery address</Label>
                <Textarea id="address" rows={3} error={!!errors.address} {...register("address")} />
                <FormError message={errors.address?.message} />
              </div>

              <div className="rounded-xl bg-background p-3 text-sm sm:p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-muted">Estimated total</span>
                  <span className="font-bold text-foreground">{formatMoney(total || batch.pricePerKg)}</span>
                </div>
                <p className="mt-1 text-xs text-muted">You’ll see and confirm the final total on the secure payment page before you pay.</p>
              </div>

              {!authLoading && !isAuthenticated ? (
                <Button type="button" className="w-full" onClick={() => router.push(`/login?next=/batches/${batch._id}`)}>
                  Login to pre-order
                </Button>
              ) : !authLoading && user?.role !== "user" ? (
                <div className="rounded-xl border border-border bg-background p-3 text-sm text-muted">
                  Pre-orders are only available to buyer accounts. You’re signed in as {user?.role === "admin" ? "an admin" : "an operator"}.
                </div>
              ) : (
                <Button type="submit" className="w-full" loading={isSubmitting} disabled={!canOrder || authLoading}>
                  Pre-order &amp; pay securely
                </Button>
              )}
            </form>
          </CardContent>
        </Card>
      </div>
    </section>
    <SimilarBatches batch={batch} />
    </>
  );
}

function Info({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-surface p-3 sm:p-4">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-muted">{icon}{label}</div>
      <p className="mt-2 break-words text-sm font-medium text-foreground">{value}</p>
    </div>
  );
}
