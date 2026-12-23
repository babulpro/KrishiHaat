"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Select } from "@/components/ui/select";
import { useAuth } from "@/components/providers/auth-provider";
import {
  useAdminUsers,
  useDeleteAdminUser,
  useUpdateUserRole,
  useVerifyOperator,
} from "@/hooks/use-admin";
import { formatDate } from "@/lib/utils";
import type { Role, User } from "@/lib/types";

const ROLE_OPTIONS: Array<{ value: "" | Role; label: string }> = [
  { value: "", label: "All roles" },
  { value: "user", label: "Users" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
];

const EDITABLE_ROLES: Role[] = ["user", "operator", "admin"];

function userId(user: User) {
  return user._id ?? user.id ?? "";
}

function roleLabel(role: Role) {
  return role === "user" ? "User" : role === "operator" ? "Operator" : "Admin";
}

function pluralize(count: number, singular: string, plural = `${singular}s`) {
  return `${count} ${count === 1 ? singular : plural}`;
}

function formatDeletedActivity(deleted: {
  batches: number;
  orders: number;
  payments: number;
}) {
  const parts: string[] = [];
  if (deleted.batches > 0) {
    parts.push(pluralize(deleted.batches, "batch", "batches"));
  }
  if (deleted.orders > 0) {
    parts.push(pluralize(deleted.orders, "order", "orders"));
  }
  if (deleted.payments > 0) {
    parts.push(pluralize(deleted.payments, "payment record", "payment records"));
  }
  if (parts.length === 0) return "";
  const last = parts.pop();
  return parts.length > 0 ? `${parts.join(", ")}, and ${last}` : last;
}

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [role, setRole] = useState<"" | Role>("");
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);
  const { data, isLoading, isError } = useAdminUsers(role);
  const verifyMut = useVerifyOperator();
  const roleMut = useUpdateUserRole();
  const deleteMut = useDeleteAdminUser();
  const users = data?.users ?? [];

  const currentEmail = currentUser?.email?.trim().toLowerCase();
  const isSelf = (user: User) =>
    Boolean(currentEmail && user.email?.trim().toLowerCase() === currentEmail);
  const isBusy =
    verifyMut.isPending || roleMut.isPending || deleteMut.isPending;

  const onVerify = async (user: User, isVerified: boolean) => {
    const id = userId(user);
    if (!id) return;
    try {
      await verifyMut.mutateAsync({ id, isVerified });
      toast.success(
        isVerified ? "Operator verified." : "Operator marked unverified.",
      );
    } catch (e) {
      toast.error(
        e instanceof Error ? e.message : "Could not update verification",
      );
    }
  };

  const onRoleChange = async (user: User, nextRole: Role) => {
    const id = userId(user);
    if (!id || nextRole === user.role) return;
    try {
      await roleMut.mutateAsync({ id, role: nextRole });
      toast.success(
        `${user.name || user.email} is now ${roleLabel(nextRole).toLowerCase()}${nextRole === "operator" ? " — verify them to allow batch management." : "."}`,
      );
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not change role");
    }
  };

  const onConfirmDelete = async () => {
    if (!deleteTarget) return;
    const id = userId(deleteTarget);
    if (!id) return;

    try {
      const result = await deleteMut.mutateAsync(id);
      const summary = result.deleted
        ? formatDeletedActivity(result.deleted)
        : "";
      toast.success(
        `${deleteTarget.name || deleteTarget.email} was deleted.${summary ? ` Removed ${summary}.` : ""}`,
      );
      setDeleteTarget(null);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not delete user");
    }
  };

  const renderRoleSelect = (user: User) => {
    const id = userId(user);
    const self = isSelf(user);
    return (
      <Select
        value={user.role}
        onChange={(e) => onRoleChange(user, e.target.value as Role)}
        disabled={!id || self || isBusy}
        aria-label={`Role for ${user.name || user.email}`}
        title={
          self
            ? "You cannot change your own role"
            : `Change role for ${user.name || user.email}`
        }
        className="h-9 min-w-28 text-xs"
      >
        {EDITABLE_ROLES.map((option) => (
          <option key={option} value={option}>
            {roleLabel(option)}
          </option>
        ))}
      </Select>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">Users</h1>
          <p className="mt-1 text-sm text-muted">
            Change roles, verify operators, and remove users along with all their
            activity.
          </p>
        </div>
        <div className="w-full sm:w-52">
          <Select value={role} onChange={(e) => setRole(e.target.value as "" | Role)}>
            {ROLE_OPTIONS.map((opt) => (
              <option key={opt.value || "all"} value={opt.value}>{opt.label}</option>
            ))}
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)}</div>
      ) : isError ? (
        <EmptyState title="Could not load users" description="Please try again in a moment." />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" description="Try a different role filter." />
      ) : (
        <>
          <div className="space-y-3 md:hidden">
            {users.map((u, idx) => {
              const id = userId(u);
              const self = isSelf(u);
              const verifyPending = verifyMut.isPending && verifyMut.variables?.id === id;
              const deletePending = deleteMut.isPending && deleteMut.variables === id;
              return (
                <div key={id || `${u.email}-${idx}`} className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words font-bold text-foreground">
                        {u.name || "-"}
                        {self ? (
                          <span className="ml-2 inline-flex rounded-full bg-forest/10 px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide text-forest">
                            You
                          </span>
                        ) : null}
                      </p>
                      <p className="mt-0.5 break-all text-xs text-muted">{u.email}</p>
                    </div>
                    <div className="shrink-0">{renderRoleSelect(u)}</div>
                  </div>

                  <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2.5 text-xs">
                    <div className="min-w-0">
                      <dt className="font-semibold uppercase tracking-wide text-muted">Phone</dt>
                      <dd className="mt-0.5 break-words text-foreground">{u.phone || "-"}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="font-semibold uppercase tracking-wide text-muted">District</dt>
                      <dd className="mt-0.5 break-words text-foreground">{u.district || "-"}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="font-semibold uppercase tracking-wide text-muted">Joined</dt>
                      <dd className="mt-0.5 text-foreground">{formatDate(u.createdAt)}</dd>
                    </div>
                    <div className="min-w-0">
                      <dt className="font-semibold uppercase tracking-wide text-muted">Verified</dt>
                      <dd className="mt-1">
                        {u.role === "operator" ? (
                          <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${u.isVerified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                            {u.isVerified ? "Verified" : "Unverified"}
                          </span>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </dd>
                    </div>
                  </dl>

                  {u.farmName ? (
                    <p className="mt-3 break-words text-xs text-muted">
                      <span className="font-semibold text-foreground">Farm:</span> {u.farmName}
                    </p>
                  ) : null}

                  {(u.role === "operator" && id) || (!self && id) ? (
                    <div className="mt-3 flex flex-col gap-2">
                      {u.role === "operator" && id ? (
                        <Button
                          variant={u.isVerified ? "outline" : "primary"}
                          size="sm"
                          className="w-full"
                          loading={verifyPending}
                          disabled={isBusy}
                          onClick={() => onVerify(u, !u.isVerified)}
                        >
                          {u.isVerified ? "Unverify" : "Verify"}
                        </Button>
                      ) : null}
                      {!self && id ? (
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full border-rose-300 text-rose-700 hover:bg-rose-50"
                          loading={deletePending}
                          disabled={isBusy}
                          onClick={() => setDeleteTarget(u)}
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete user &amp; activity
                        </Button>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          <div className="hidden overflow-x-auto rounded-2xl border border-border bg-surface shadow-sm md:block">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase tracking-wide text-muted">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Contact</th>
                  <th className="px-4 py-3">Verified</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, idx) => {
                  const id = userId(u);
                  const self = isSelf(u);
                  const verifyPending = verifyMut.isPending && verifyMut.variables?.id === id;
                  const deletePending = deleteMut.isPending && deleteMut.variables === id;
                  return (
                    <tr key={id || `${u.email}-${idx}`} className="border-b border-border align-top last:border-0">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">
                          {u.name || "-"}
                          {self ? (
                            <span className="ml-2 inline-flex rounded-full bg-forest/10 px-2 py-0.5 align-middle text-[10px] font-bold uppercase tracking-wide text-forest">
                              You
                            </span>
                          ) : null}
                        </p>
                        <p className="text-xs text-muted">{u.email}</p>
                        {u.farmName ? <p className="mt-1 text-xs text-muted">Farm: {u.farmName}</p> : null}
                      </td>
                      <td className="px-4 py-3">{renderRoleSelect(u)}</td>
                      <td className="px-4 py-3 text-muted">
                        <p>{u.phone || "-"}</p>
                        <p className="text-xs">{u.district || "-"}</p>
                      </td>
                      <td className="px-4 py-3">
                        {u.role === "operator" ? (
                          <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${u.isVerified ? "bg-emerald-50 text-emerald-700" : "bg-amber-50 text-amber-700"}`}>
                            {u.isVerified ? "Verified" : "Unverified"}
                          </span>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-muted">{formatDate(u.createdAt)}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-2">
                          {u.role === "operator" && id ? (
                            <Button
                              variant={u.isVerified ? "outline" : "primary"}
                              size="sm"
                              loading={verifyPending}
                              disabled={isBusy}
                              onClick={() => onVerify(u, !u.isVerified)}
                            >
                              {u.isVerified ? "Unverify" : "Verify"}
                            </Button>
                          ) : null}
                          {!self && id ? (
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-rose-300 text-rose-700 hover:bg-rose-50"
                              loading={deletePending}
                              disabled={isBusy}
                              onClick={() => setDeleteTarget(u)}
                              aria-label={`Delete ${u.name || u.email}`}
                            >
                              <Trash2 className="h-4 w-4" />
                              Delete
                            </Button>
                          ) : null}
                          {self ? <span className="text-xs text-muted">Current account</span> : null}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => {
          if (!deleteMut.isPending) setDeleteTarget(null);
        }}
        onConfirm={onConfirmDelete}
        title={`Delete ${deleteTarget?.name || deleteTarget?.email || "user"}?`}
        description={
          deleteTarget
            ? `This permanently removes ${deleteTarget.name || deleteTarget.email} (${roleLabel(deleteTarget.role)}) and ALL related activity: batches they created, orders they placed or received, payment records, and login sessions.`
            : ""
        }
        confirmLabel="Delete user & activity"
        loading={deleteMut.isPending}
        destructive
      />
    </div>
  );
}
