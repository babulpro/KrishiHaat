"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { EmptyState, Skeleton } from "@/components/ui/feedback";
import { Select } from "@/components/ui/select";
import { useAdminUsers, useVerifyOperator } from "@/hooks/use-admin";
import { formatDate } from "@/lib/utils";
import type { Role, User } from "@/lib/types";

const ROLE_OPTIONS: Array<{ value: "" | Role; label: string }> = [
  { value: "", label: "All roles" },
  { value: "user", label: "Users" },
  { value: "operator", label: "Operators" },
  { value: "admin", label: "Admins" },
];

function userId(user: User) {
  return user._id ?? user.id ?? "";
}

export default function AdminUsersPage() {
  const [role, setRole] = useState<"" | Role>("");
  const { data, isLoading, isError } = useAdminUsers(role);
  const verifyMut = useVerifyOperator();
  const users = data?.users ?? [];

  const onVerify = async (user: User, isVerified: boolean) => {
    const id = userId(user);
    if (!id) return;
    try {
      await verifyMut.mutateAsync({ id, isVerified });
      toast.success(isVerified ? "Operator verified." : "Operator marked unverified.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update verification");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground sm:text-2xl">Users</h1>
          <p className="mt-1 text-sm text-muted">Review platform users and verify operators.</p>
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
              const pending = verifyMut.isPending && verifyMut.variables?.id === id;
              return (
                <div key={id || `${u.email}-${idx}`} className="rounded-2xl border border-border bg-surface p-4 shadow-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="break-words font-bold text-foreground">{u.name || "-"}</p>
                      <p className="mt-0.5 break-all text-xs text-muted">{u.email}</p>
                    </div>
                    <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold capitalize text-slate-700">
                      {u.role}
                    </span>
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

                  {u.role === "operator" && id ? (
                    <Button
                      variant={u.isVerified ? "outline" : "primary"}
                      size="sm"
                      className="mt-3 w-full"
                      loading={pending}
                      disabled={verifyMut.isPending}
                      onClick={() => onVerify(u, !u.isVerified)}
                    >
                      {u.isVerified ? "Unverify" : "Verify"}
                    </Button>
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
                  const pending = verifyMut.isPending && verifyMut.variables?.id === id;
                  return (
                    <tr key={id || `${u.email}-${idx}`} className="border-b border-border align-top last:border-0">
                      <td className="px-4 py-3">
                        <p className="font-medium text-foreground">{u.name || "-"}</p>
                        <p className="text-xs text-muted">{u.email}</p>
                        {u.farmName ? <p className="mt-1 text-xs text-muted">Farm: {u.farmName}</p> : null}
                      </td>
                      <td className="px-4 py-3 capitalize text-muted">{u.role}</td>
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
                        {u.role === "operator" && id ? (
                          <Button
                            variant={u.isVerified ? "outline" : "primary"}
                            size="sm"
                            loading={pending}
                            disabled={verifyMut.isPending}
                            onClick={() => onVerify(u, !u.isVerified)}
                          >
                            {u.isVerified ? "Unverify" : "Verify"}
                          </Button>
                        ) : (
                          <span className="text-muted">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
