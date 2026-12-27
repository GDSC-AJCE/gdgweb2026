"use client";

import React, { useState } from "react";
import { Search, UserCheck, Shield, Award, Edit3, Filter } from "lucide-react";
import ChangeUserRoleModal from "../modals/ChangeUserRoleModal";
import CreativeProfileAvatar from "@/components/ui/CreativeProfileAvatar";
import { resolveName } from "@/lib/utils";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/base/buttons/button";
import { Badge } from "@/components/ui/Badge";

interface UsersManagementTabProps {
  users: any[];
  onRefresh: () => void;
  adminName?: string;
  onOpenAddExecom?: (user: any) => void;
}

export default function UsersManagementTab({
  users,
  onRefresh,
  adminName = "Admin",
  onOpenAddExecom,
}: UsersManagementTabProps) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"all" | "core" | "admin" | "member">("all");
  const [selectedUser, setSelectedUser] = useState<any | null>(null);

  const filteredUsers = users.filter((u) => {
    const term = search.toLowerCase();
    const matchesSearch =
      (u.displayName || u.name || "").toLowerCase().includes(term) ||
      (u.email || "").toLowerCase().includes(term) ||
      (u.department || u.dept || "").toLowerCase().includes(term);

    if (!matchesSearch) return false;

    if (roleFilter === "core") return ["core", "core-manage", "ex-core"].includes(u.role);
    if (roleFilter === "admin") return Boolean(u.isAdmin || u.is_admin);
    if (roleFilter === "member") return !u.role || u.role === "member";
    return true;
  });

  return (
    <div className="space-y-6 select-none">
      {/* TOOLBAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-[32px] bg-background-primary-default border border-separator-border shadow-xs">
        <div>
          <h3 className="text-base font-bold text-text-primary">
            Member Directory ({users.length})
          </h3>
          <p className="text-xs text-text-tertiary">
            Search, verify student profiles, and assign administrative roles.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {/* Search Input */}
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-text-tertiary pointer-events-none" />
            <Input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, email, dept..."
              className="pl-9 h-9 w-56 sm:w-64 bg-background-primary-default rounded-xl border-separator-border text-xs text-text-primary"
            />
          </div>

          {/* Role Filter Pills */}
          <div className="flex items-center p-1 rounded-full bg-background-secondary-default border border-separator-border">
            {(["all", "core", "admin", "member"] as const).map((r) => (
              <button type="button"
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition ${
                  roleFilter === r
                    ? "bg-background-primary-default text-text-primary shadow-xs"
                    : "text-text-tertiary hover:text-text-primary"
                }`}
              >
                {r === "all" ? "All Users" : r}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* USERS TABLE */}
      <div className="rounded-[32px] bg-background-primary-default border border-separator-border shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-background-secondary-default border-b border-separator-border font-mono text-text-tertiary uppercase">
              <tr>
                <th className="px-6 py-3.5">User</th>
                <th className="px-6 py-3.5">Academic Department</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Badges / Pts</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-separator-border">
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-xs text-text-tertiary">
                    No members found matching your search.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isAdminUser = Boolean(u.isAdmin || u.is_admin);
                  const isCore = ["core", "core-manage"].includes(u.role);

                  return (
                    <tr key={u.id} className="hover:bg-background-primary-hover/50 transition">
                      <td className="px-6 py-4 flex items-center gap-3">
                        <CreativeProfileAvatar
                          src={u.photoURL}
                          name={resolveName(u.name, u.displayName, u.fullName, u.email, "Community Member")}
                          size="sm"
                        />
                        <div>
                          <p className="font-bold text-text-primary">
                            {resolveName(u.name, u.displayName, u.fullName, u.email, "Community Member")}
                          </p>
                          <p className="text-[11px] text-text-tertiary truncate max-w-[200px]">
                            {u.email}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge
                          variant="tag-outline"
                          className="whitespace-nowrap bg-background-secondary-default border-separator-border font-mono text-[10px] font-bold text-text-primary px-2.5 py-0.5"
                        >
                          {u.department || u.dept || "Campus Member"}
                        </Badge>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge
                          variant={
                            isAdminUser
                              ? "coral"
                              : isCore
                              ? "sky"
                              : u.role === "ex-core"
                              ? "warning"
                              : "secondary"
                          }
                          className={`whitespace-nowrap font-mono text-[10px] font-bold capitalize px-2.5 py-0.5 ${
                            u.role === "ex-core" && !isAdminUser && !isCore ? "text-[#b08000]" : ""
                          }`}
                        >
                          {isAdminUser ? "Super Admin" : u.role || "Member"}
                        </Badge>
                      </td>

                      <td className="px-6 py-4 font-mono text-xs text-text-primary">
                        {u.points || 0} pts
                      </td>

                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button type="button" variant="primary" size="small" leadingIcon={Edit3} onClick={() => setSelectedUser(u)}>
Change Role
</Button>
                          {onOpenAddExecom && (
                            <Button type="button" variant="secondary" size="small" leadingIcon={Shield} onClick={() => onOpenAddExecom(u)} title="Add to Execom">
To Execom
</Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ROLE CHANGE MODAL */}
      <ChangeUserRoleModal
        isOpen={Boolean(selectedUser)}
        onClose={() => setSelectedUser(null)}
        user={selectedUser}
        onRoleUpdated={onRefresh}
        adminName={adminName}
      />
    </div>
  );
}
