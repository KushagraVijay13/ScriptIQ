"use client";

import React, { useState, useEffect } from "react";
import {
  Search,
  Filter,
  MoreVertical,
  Trash2,
  UserX,
  UserCheck,
  Key,
  LogOut,
  Eye,
  Download,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  FileText,
  User as UserIcon,
  Crown,
  Calendar,
  Layers,
  X,
  Activity
} from "lucide-react";
import { cn } from "@/lib/utils";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

interface User {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: string;
  status: "ACTIVE" | "DISABLED";
  createdAt: string;
  lastLogin: string | null;
  totalEvaluations: number;
  averageScore: number;
}

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Search, Filter, Sort, Pagination States
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(1);
  const limit = 10;
  const [totalPages, setTotalPages] = useState(1);
  const [totalRecords, setTotalRecords] = useState(0);

  // Selection & Modal States
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [userDetail, setUserDetail] = useState<any | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  
  const [actionMenuOpen, setActionMenuOpen] = useState<string | null>(null);
  const [resetPwdOpen, setResetPwdOpen] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const queryParams = new URLSearchParams({
        search,
        role,
        status,
        sortBy,
        sortOrder,
        page: String(page),
        limit: String(limit),
      });
      const res = await fetch(`/api/admin/users?${queryParams}`);
      if (res.ok) {
        const data = await res.json();
        setUsers(data.users);
        setTotalPages(data.pagination.totalPages);
        setTotalRecords(data.pagination.totalRecords);
      }
    } catch (e) {
      console.error("Error fetching users:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, role, status, sortBy, sortOrder, page, limit]);

  // Handle user actions
  const executeAction = async (action: string, userId: string, extraData?: any) => {
    if (action === "delete" && !confirm("Are you sure you want to permanently delete this user account? This deletes all evaluations and reports.")) {
      return;
    }
    
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, userId, extraData }),
      });
      
      if (res.ok) {
        setActionMenuOpen(null);
        setResetPwdOpen(null);
        setNewPassword("");
        fetchUsers();
        if (selectedUser?.id === userId) {
          fetchUserDetails(userId); // reload detail modal if active
        }
      } else {
        const data = await res.json();
        alert(data.error || "Action failed");
      }
    } catch (e) {
      console.error(e);
      alert("An error occurred");
    }
  };

  // Fetch detailed user profile
  const fetchUserDetails = async (userId: string) => {
    setLoadingDetail(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}/details`);
      if (res.ok) {
        const data = await res.json();
        setUserDetail(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleOpenDetail = (user: User) => {
    setSelectedUser(user);
    setUserDetail(null);
    fetchUserDetails(user.id);
  };

  // Export User Details to JSON file
  const handleExportUserData = (detail: any) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(detail, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `user_${detail.user.name.toLowerCase().replace(/ /g, "_")}_data.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Export filtered users to CSV/Excel
  const handleExportCSV = () => {
    let csvContent = "ID,Name,Email,Role,Status,Registration Date,Evaluations Count,Avg Score\n";

    users.forEach((u) => {
      const safeName = `"${(u.name || "").replace(/"/g, '""')}"`;
      const row = [
        u.id,
        safeName,
        u.email,
        u.role,
        u.status,
        new Date(u.createdAt).toLocaleDateString(),
        u.totalEvaluations,
        u.averageScore,
      ].join(",");
      csvContent += row + "\n";
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "scriptiq_users_report.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  // Export users to PDF using jsPDF and jspdf-autotable
  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("ScriptIQ Users Registry Report", 14, 20);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.text(`Total Records: ${totalRecords} | Date: ${new Date().toLocaleDateString()}`, 14, 26);

    const headers = [["Name", "Email", "Role", "Status", "Reg Date", "Evaluations", "Avg Score"]];
    const data = users.map(u => [
      u.name,
      u.email,
      u.role,
      u.status,
      new Date(u.createdAt).toLocaleDateString(),
      u.totalEvaluations,
      u.averageScore + "%"
    ]);

    autoTable(doc, {
      startY: 32,
      head: headers,
      body: data,
      theme: "striped",
      headStyles: { fillColor: [37, 99, 235] },
      styles: { fontSize: 9 },
    });

    doc.save("scriptiq_users_report.pdf");
  };

  // Handle Sort
  const requestSort = (field: string) => {
    let order: "asc" | "desc" = "asc";
    if (sortBy === field && sortOrder === "asc") {
      order = "desc";
    }
    setSortBy(field);
    setSortOrder(order);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Title & Bulk Actions Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-heading">User Directory</h1>
          <p className="text-xs text-slate-400 mt-1">Manage user account permissions, credentials, and review user evaluations history.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 py-2 px-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold text-slate-300 rounded-xl transition-all"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-400" />
            Excel/CSV Export
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 py-2 px-3 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold text-slate-300 rounded-xl transition-all"
          >
            <FileText className="h-3.5 w-3.5 text-red-400" />
            PDF Report Export
          </button>
        </div>
      </div>

      {/* Directory Search & Filters Panel */}
      <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        {/* Search */}
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search by name, email..."
            className="w-full pl-9 pr-4 py-2 bg-slate-950/80 border border-slate-800 rounded-xl text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs transition-all"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Filter Role */}
          <div className="flex items-center gap-2">
            <Filter className="h-3.5 w-3.5 text-slate-500" />
            <select
              value={role}
              onChange={(e) => { setRole(e.target.value); setPage(1); }}
              className="bg-slate-950/80 border border-slate-800 text-slate-300 py-1.5 px-3 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Roles</option>
              <option value="STUDENT">Student</option>
              <option value="TEACHER">Teacher</option>
              <option value="INSTITUTION">Institution</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>

          {/* Filter Status */}
          <select
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
            className="bg-slate-950/80 border border-slate-800 text-slate-300 py-1.5 px-3 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="DISABLED">Disabled</option>
          </select>
        </div>
      </div>

      {/* Directory Table */}
      <div className="bg-slate-900/20 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/60 border-b border-slate-850 text-slate-400 font-semibold text-[11px] uppercase tracking-wider">
                <th className="py-4 px-4 select-none cursor-pointer hover:text-slate-200" onClick={() => requestSort("name")}>User</th>
                <th className="py-4 px-4 select-none cursor-pointer hover:text-slate-200" onClick={() => requestSort("role")}>Role</th>
                <th className="py-4 px-4 select-none cursor-pointer hover:text-slate-200" onClick={() => requestSort("createdAt")}>Joined</th>
                <th className="py-4 px-4 select-none cursor-pointer hover:text-slate-200" onClick={() => requestSort("lastLogin")}>Last Login</th>
                <th className="py-4 px-4 text-center select-none cursor-pointer hover:text-slate-200" onClick={() => requestSort("totalEvaluations")}>Evaluations</th>
                <th className="py-4 px-4 text-center select-none cursor-pointer hover:text-slate-200" onClick={() => requestSort("averageScore")}>Avg Marks</th>
                <th className="py-4 px-4 select-none cursor-pointer hover:text-slate-200" onClick={() => requestSort("status")}>Status</th>
                <th className="py-4 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850 text-xs">
              {loading ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 font-medium">
                    <div className="w-6 h-6 border-2 border-slate-700 border-t-blue-500 rounded-full animate-spin mx-auto mb-2" />
                    Fetching user records...
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500 font-medium">
                    No users matched the criteria.
                  </td>
                </tr>
              ) : (
                users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-900/30 transition-colors">
                    {/* User profile detail */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold select-none text-[10px]">
                          {u.avatar ? (
                            <img src={u.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                          ) : (
                            u.name.slice(0, 2).toUpperCase()
                          )}
                        </div>
                        <div className="leading-tight">
                          <p className="font-semibold text-slate-200">{u.name}</p>
                          <p className="text-[10px] text-slate-500">{u.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role */}
                    <td className="py-3 px-4">
                      <span className={cn(
                        "text-[9px] font-bold px-2 py-0.5 rounded-full uppercase border",
                        u.role === "ADMIN" 
                          ? "text-red-400 bg-red-950/20 border-red-900/30"
                          : u.role === "TEACHER" 
                            ? "text-blue-400 bg-blue-950/20 border-blue-900/30"
                            : u.role === "INSTITUTION"
                              ? "text-purple-400 bg-purple-950/20 border-purple-900/30"
                              : "text-slate-400 bg-slate-950 border-slate-800"
                      )}>
                        {u.role}
                      </span>
                    </td>

                    {/* Reg Date */}
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>

                    {/* Last Login */}
                    <td className="py-3 px-4 text-slate-400">
                      {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : "Never"}
                    </td>

                    {/* Total Evaluations */}
                    <td className="py-3 px-4 text-center font-semibold text-slate-200">
                      {u.totalEvaluations}
                    </td>

                    {/* Average Marks */}
                    <td className="py-3 px-4 text-center font-bold text-slate-200">
                      {u.totalEvaluations > 0 ? `${u.averageScore}%` : "-"}
                    </td>

                    {/* Account Status */}
                    <td className="py-3 px-4">
                      <span className={cn(
                        "inline-flex items-center gap-1 text-[10px] font-semibold",
                        u.status === "ACTIVE" ? "text-emerald-400" : "text-red-500"
                      )}>
                        <span className={cn("w-1.5 h-1.5 rounded-full", u.status === "ACTIVE" ? "bg-emerald-400" : "bg-red-500")} />
                        {u.status}
                      </span>
                    </td>

                    {/* Actions Menu */}
                    <td className="py-3 px-4 text-right relative">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenDetail(u)}
                          title="View Details"
                          className="p-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-850 hover:border-slate-700 text-slate-400 hover:text-slate-200 rounded-lg transition-colors"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        
                        <div className="relative">
                          <button
                            onClick={() => setActionMenuOpen(actionMenuOpen === u.id ? null : u.id)}
                            className="p-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-850 hover:border-slate-700 text-slate-400 hover:text-slate-200 rounded-lg transition-colors"
                          >
                            <MoreVertical className="h-3.5 w-3.5" />
                          </button>

                          {actionMenuOpen === u.id && (
                            <>
                              <div className="fixed inset-0 z-30" onClick={() => setActionMenuOpen(null)} />
                              <div className="absolute right-0 mt-1 w-44 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl py-1 z-40 animate-fade-in text-left">
                                {u.status === "ACTIVE" ? (
                                  <button
                                    onClick={() => executeAction("disable", u.id)}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-slate-950 text-amber-400 transition-colors"
                                  >
                                    <UserX className="h-3.5 w-3.5" />
                                    Disable Account
                                  </button>
                                ) : (
                                  <button
                                    onClick={() => executeAction("enable", u.id)}
                                    className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-slate-950 text-emerald-400 transition-colors"
                                  >
                                    <UserCheck className="h-3.5 w-3.5" />
                                    Enable Account
                                  </button>
                                )}

                                <button
                                  onClick={() => { setResetPwdOpen(u.id); setActionMenuOpen(null); }}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-slate-950 text-slate-300 transition-colors"
                                >
                                  <Key className="h-3.5 w-3.5" />
                                  Reset Password
                                </button>

                                <button
                                  onClick={() => executeAction("force-logout", u.id)}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-slate-950 text-slate-300 transition-colors"
                                >
                                  <LogOut className="h-3.5 w-3.5" />
                                  Force Sign Out
                                </button>

                                <div className="border-t border-slate-800 my-1" />

                                <button
                                  onClick={() => executeAction("delete", u.id)}
                                  className="w-full flex items-center gap-2 px-3 py-2 text-xs hover:bg-red-950/20 text-red-500 transition-colors"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  Delete Account
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Reset password inline modal */}
                      {resetPwdOpen === u.id && (
                        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
                          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-2xl space-y-4 animate-fade-in text-left">
                            <div className="flex justify-between items-center">
                              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Reset Password</h4>
                              <button onClick={() => setResetPwdOpen(null)} className="text-slate-500 hover:text-slate-300">
                                <X className="h-4 w-4" />
                              </button>
                            </div>
                            <p className="text-[11px] text-slate-400">Reset credentials for <b className="text-slate-200">{u.name}</b>. Minimum 6 characters.</p>
                            <input
                              type="password"
                              value={newPassword}
                              onChange={(e) => setNewPassword(e.target.value)}
                              placeholder="Type new password..."
                              className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-slate-100 rounded-xl text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                            />
                            <button
                              onClick={() => executeAction("reset-password", u.id, { password: newPassword })}
                              className="w-full py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold transition-colors"
                            >
                              Update Credentials
                            </button>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        {!loading && totalPages > 1 && (
          <div className="bg-slate-950/40 px-4 py-3.5 border-t border-slate-850 flex items-center justify-between text-xs text-slate-400">
            <div>
              Showing page <b className="text-slate-200">{page}</b> of <b className="text-slate-200">{totalPages}</b> ({totalRecords} total users)
            </div>
            <div className="flex items-center gap-1.5">
              <button
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg transition-colors disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className="p-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-800 rounded-lg transition-colors disabled:opacity-40 disabled:pointer-events-none"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* User Details Sliding Modal */}
      {selectedUser && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/70 backdrop-blur-xs">
          <div className="fixed inset-0" onClick={() => setSelectedUser(null)} />
          <div className="relative w-full max-w-2xl h-full bg-slate-900 border-l border-slate-800 flex flex-col z-10 animate-slide-in shadow-2xl">
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-slate-950/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 flex items-center justify-center font-bold text-white shadow-lg shadow-blue-500/10">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-heading font-bold text-base text-slate-100">User Dossier</h3>
                  <p className="text-[10px] text-teal-400 font-bold uppercase tracking-wider mt-0.5">Administrative Profile</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {userDetail && (
                  <button
                    onClick={() => handleExportUserData(userDetail)}
                    title="Export User Dossier"
                    className="flex items-center gap-1 px-3 py-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-850 hover:border-slate-700 text-[10px] font-bold text-slate-300 rounded-lg transition-all"
                  >
                    <Download className="h-3 w-3" />
                    Export JSON
                  </button>
                )}
                <button
                  onClick={() => setSelectedUser(null)}
                  className="p-1.5 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-500 hover:text-slate-300"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {loadingDetail ? (
                <div className="py-24 text-center text-slate-500">
                  <div className="w-8 h-8 border-2 border-slate-700 border-t-blue-500 rounded-full animate-spin mx-auto mb-3" />
                  Compiling detailed metrics dossier...
                </div>
              ) : !userDetail ? (
                <div className="py-12 text-center text-slate-500">Failed to load dossier details.</div>
              ) : (
                <>
                  {/* Row 1: Profile & Subscription details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* User profile */}
                    <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-extrabold text-xs">
                        {userDetail.user.avatar ? (
                          <img src={userDetail.user.avatar} alt="" className="w-full h-full rounded-full object-cover" />
                        ) : (
                          userDetail.user.name.slice(0,2).toUpperCase()
                        )}
                      </div>
                      <div className="leading-tight">
                        <p className="text-sm font-bold text-white">{userDetail.user.name}</p>
                        <p className="text-[11px] text-slate-500">{userDetail.user.email}</p>
                        <span className="inline-block text-[9px] font-bold text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded mt-2 uppercase tracking-wide">
                          ID: {userDetail.user.id}
                        </span>
                      </div>
                    </div>

                    {/* Subscription */}
                    <div className="bg-slate-950/40 border border-slate-850 p-4 rounded-xl flex justify-between items-center">
                      <div className="space-y-1.5">
                        <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Credits Package</span>
                        <div className="flex items-center gap-1.5">
                          <Crown className="h-4 w-4 text-amber-500" />
                          <span className="text-sm font-extrabold text-slate-200">{userDetail.subscription.plan} PLAN</span>
                        </div>
                        <p className="text-[10px] text-slate-400">
                          Used: <b className="text-slate-300">{userDetail.subscription.usedCredits}</b> / {(userDetail.subscription.credits ?? 0) + (userDetail.subscription.usedCredits ?? 0)} evaluations
                        </p>
                      </div>
                      <div className="text-right leading-none">
                        <span className="text-xs font-bold text-teal-400">{Math.max(0, userDetail.subscription.credits ?? 0)}</span>
                        <span className="text-[9px] text-slate-500 block mt-1">Available Credits</span>
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Evaluation History */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5 mb-1">
                      <Layers className="h-4 w-4 text-blue-400" />
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Evaluation History</h4>
                    </div>

                    <div className="bg-slate-950/40 border border-slate-850 rounded-xl overflow-hidden">
                      <div className="max-h-56 overflow-y-auto divide-y divide-slate-900">
                        {userDetail.evaluations.length === 0 ? (
                          <div className="p-4 text-center text-xs text-slate-500">No evaluations submitted yet.</div>
                        ) : (
                          userDetail.evaluations.map((e: any) => (
                            <div key={e.id} className="p-3 hover:bg-slate-900/20 flex justify-between items-center text-left">
                              <div>
                                <p className="text-xs font-bold text-slate-200">{e.subject} ({e.grade})</p>
                                <div className="flex items-center gap-2 text-[10px] text-slate-500 mt-1">
                                  <span>{e.examType}</span>
                                  <span>•</span>
                                  <span>{new Date(e.createdAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                              <div className="text-right leading-tight">
                                <span className={cn(
                                  "text-xs font-extrabold block",
                                  e.status === "COMPLETED" ? "text-emerald-400" : "text-amber-500"
                                )}>
                                  {e.status === "COMPLETED" ? `${e.obtainedMarks} / ${e.totalMarks}` : e.status}
                                </span>
                                <span className="text-[9px] text-slate-500 block mt-0.5">
                                  {e.percentage ? `${parseFloat(e.percentage).toFixed(1)}%` : ""}
                                </span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Uploaded Files & Saved Reports */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Saved Reports */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-purple-400" />
                        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Saved Reports</h4>
                      </div>
                      <div className="bg-slate-950/40 border border-slate-850 rounded-xl overflow-hidden max-h-48 overflow-y-auto divide-y divide-slate-900">
                        {userDetail.reports.length === 0 ? (
                          <div className="p-3 text-center text-xs text-slate-500">No saved reports.</div>
                        ) : (
                          userDetail.reports.map((r: any) => (
                            <div key={r.id} className="p-2.5 flex justify-between items-center">
                              <span className="text-xs text-slate-300 font-medium truncate max-w-[180px]">{r.name}</span>
                              <span className="text-[9px] text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {/* Uploads */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-teal-400" />
                        <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Uploaded Documents</h4>
                      </div>
                      <div className="bg-slate-950/40 border border-slate-850 rounded-xl overflow-hidden max-h-48 overflow-y-auto divide-y divide-slate-900">
                        {userDetail.uploadedFiles.length === 0 ? (
                          <div className="p-3 text-center text-xs text-slate-500">No documents uploaded.</div>
                        ) : (
                          userDetail.uploadedFiles.map((f: any, idx: number) => (
                            <div key={idx} className="p-2.5 flex justify-between items-center text-left">
                              <div className="truncate max-w-[185px]">
                                <span className="text-xs text-slate-300 font-medium block truncate">{f.fileName}</span>
                                <span className="text-[8px] text-slate-500 block uppercase mt-0.5">{f.fileType}</span>
                              </div>
                              <span className="text-[9px] text-slate-500 shrink-0">{new Date(f.uploadedAt).toLocaleDateString()}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Row 4: Login logs */}
                  <div className="space-y-2">
                    <div className="flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5 text-blue-400" />
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Login Logs History</h4>
                    </div>
                    <div className="bg-slate-950/40 border border-slate-850 rounded-xl overflow-hidden max-h-44 overflow-y-auto divide-y divide-slate-900">
                      {userDetail.loginHistory.map((l: any, idx: number) => (
                        <div key={idx} className="p-2.5 flex justify-between items-center text-left text-slate-400">
                          <div>
                            <span className="text-xs text-slate-300 font-medium block">{l.device}</span>
                            <span className="text-[9px] text-slate-500 block mt-0.5">IP Address: {l.ipAddress}</span>
                          </div>
                          <div className="text-right leading-none shrink-0">
                            <span className="text-[9px] text-slate-500 block">{new Date(l.timestamp).toLocaleDateString()}</span>
                            <span className="text-[9px] text-slate-500 block mt-1">
                              {new Date(l.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>
            
            {/* Dossier Footer Actions */}
            {userDetail && (
              <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex justify-between gap-3">
                <button
                  onClick={() => executeAction("force-logout", userDetail.user.id)}
                  className="flex items-center justify-center gap-1.5 py-2 px-4 bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs font-semibold text-red-400 rounded-xl transition-all"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Force Logout
                </button>
                
                {userDetail.user.status === "ACTIVE" ? (
                  <button
                    onClick={() => executeAction("disable", userDetail.user.id)}
                    className="flex items-center justify-center gap-1.5 py-2 px-4 bg-amber-950/20 hover:bg-amber-950/40 border border-amber-900/30 text-xs font-semibold text-amber-400 rounded-xl transition-all"
                  >
                    <UserX className="h-3.5 w-3.5" />
                    Suspend User
                  </button>
                ) : (
                  <button
                    onClick={() => executeAction("enable", userDetail.user.id)}
                    className="flex items-center justify-center gap-1.5 py-2 px-4 bg-emerald-950/20 hover:bg-emerald-950/40 border border-emerald-900/30 text-xs font-semibold text-emerald-400 rounded-xl transition-all"
                  >
                    <UserCheck className="h-3.5 w-3.5" />
                    Activate User
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
