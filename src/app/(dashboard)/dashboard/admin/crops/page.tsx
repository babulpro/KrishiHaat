"use client";

import { useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { FormError, HelperText, Label } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCrops, useCreateCrop, useDeleteCrop, useUpdateCrop } from "@/hooks/use-crops";
import { CROP_CATEGORIES } from "@/lib/constants";
import type { Crop } from "@/lib/types";

const schema = z.object({
  name: z.string().trim().min(2, "Crop name is required"),
  category: z.enum(CROP_CATEGORIES, { message: "Select a category" }),
  image: z.union([z.string().trim().url("Enter a valid image URL"), z.literal("")]).optional(),
  season: z.string().trim().optional(),
  description: z.string().trim().optional(),
  isActive: z.boolean(),
});

type FormInput = z.input<typeof schema>;
type Values = z.output<typeof schema>;

const defaultValues: FormInput = {
  name: "",
  category: "Fruit",
  image: "",
  season: "",
  description: "",
  isActive: true,
};

export default function AdminCropsPage() {
  const activeQuery = useCrops({ isActive: true });
  const inactiveQuery = useCrops({ isActive: false });
  const isLoading = activeQuery.isLoading || inactiveQuery.isLoading;
  const isError = activeQuery.isError || inactiveQuery.isError;
  const crops = [
    ...(activeQuery.data?.crops ?? []),
    ...(inactiveQuery.data?.crops ?? []),
  ];
  const createMut = useCreateCrop();
  const updateMut = useUpdateCrop();
  const deleteMut = useDeleteCrop();
  const [editing, setEditing] = useState<Crop | null>(null);

  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<FormInput, unknown, Values>({
    resolver: zodResolver(schema),
    defaultValues,
  });

  const startEdit = (crop: Crop) => {
    setEditing(crop);
    reset({
      name: crop.name,
      category: crop.category,
      image: crop.image ?? "",
      season: crop.season ?? "",
      description: crop.description ?? "",
      isActive: crop.isActive,
    });
  };

  const cancelEdit = () => {
    setEditing(null);
    reset(defaultValues);
  };

  const onSubmit = handleSubmit(async (values) => {
    const payload = {
      name: values.name,
      category: values.category,
      image: values.image || undefined,
      season: values.season || undefined,
      description: values.description || undefined,
      isActive: values.isActive,
    };
    try {
      if (editing) {
        await updateMut.mutateAsync({ id: editing._id, payload });
        toast.success("Crop updated.");
      } else {
        await createMut.mutateAsync(payload);
        toast.success("Crop created.");
      }
      cancelEdit();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not save crop");
    }
  });

  const onDelete = async (crop: Crop) => {
    if (!confirm(`Deactivate "${crop.name}"? This soft-deletes the crop (sets inactive).`)) return;
    try {
      await deleteMut.mutateAsync(crop._id);
      toast.success("Crop deactivated.");
      if (editing?._id === crop._id) cancelEdit();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not deactivate crop");
    }
  };

  const onReactivate = async (crop: Crop) => {
    try {
      await updateMut.mutateAsync({ id: crop._id, payload: { isActive: true } });
      toast.success("Crop reactivated.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not reactivate crop");
    }
  };

  const busy = isSubmitting || createMut.isPending || updateMut.isPending || deleteMut.isPending;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Crops</h1>
        <p className="mt-1 text-sm text-muted">Manage the crop catalog used by operators when creating batches.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <Card>
          <CardContent className="p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-foreground">{editing ? "Edit crop" : "Create crop"}</h2>
              {editing ? <Button variant="ghost" size="sm" onClick={cancelEdit}>Cancel</Button> : null}
            </div>
            <form onSubmit={onSubmit} className="mt-4 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Crop name *</Label>
                <Input id="name" {...register("name")} />
                <FormError message={errors.name?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category *</Label>
                <Select id="category" {...register("category")}>
                  {CROP_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </Select>
                <FormError message={errors.category?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="image">Image URL</Label>
                <Input id="image" {...register("image")} placeholder="https://..." />
                <FormError message={errors.image?.message} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="season">Season</Label>
                <Input id="season" {...register("season")} placeholder="Summer" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="description">Description</Label>
                <Textarea id="description" rows={3} {...register("description")} />
              </div>
              <label className="flex items-center gap-2 text-sm text-foreground">
                <input type="checkbox" className="h-4 w-4 rounded border-border" {...register("isActive")} />
                Active (visible for operators)
              </label>
              <HelperText>Delete uses the backend soft-delete and marks the crop inactive.</HelperText>
              <Button type="submit" className="w-full" loading={isSubmitting || createMut.isPending || updateMut.isPending} disabled={busy}>
                {editing ? "Save changes" : "Create crop"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <div>
          {isLoading ? (
            <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20 w-full rounded-2xl" />)}</div>
          ) : isError ? (
            <EmptyState title="Could not load crops" description="Please try again in a moment." />
          ) : crops.length === 0 ? (
            <EmptyState title="No crops yet" description="Create the first crop so operators can list batches." />
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm">
              <table className="min-w-full text-left text-sm">
                <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-4 py-3">Crop</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Season</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {crops.map((crop) => (
                    <tr key={crop._id} className="border-b border-border align-top last:border-0">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{crop.name}</p>
                        {crop.description ? <p className="mt-1 max-w-md text-xs text-muted line-clamp-2">{crop.description}</p> : null}
                      </td>
                      <td className="px-4 py-3 text-muted">{crop.category}</td>
                      <td className="px-4 py-3 text-muted">{crop.season || "—"}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${crop.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-700"}`}>
                          {crop.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm" onClick={() => startEdit(crop)} disabled={busy}>Edit</Button>
                          {crop.isActive ? (
                            <Button variant="ghost" size="sm" onClick={() => onDelete(crop)} disabled={busy}
                              loading={deleteMut.isPending && deleteMut.variables === crop._id}>
                              Deactivate
                            </Button>
                          ) : (
                            <Button variant="primary" size="sm" onClick={() => onReactivate(crop)} disabled={busy}
                              loading={updateMut.isPending && updateMut.variables?.id === crop._id}>
                              Reactivate
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
