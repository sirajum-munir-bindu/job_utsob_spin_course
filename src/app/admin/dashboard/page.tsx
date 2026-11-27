"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  Users,
  Disc,
  Percent,
  Trophy,
  Download,
  Search,
  Filter,
  RefreshCw,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle,
  FileSpreadsheet,
  Trash2,
  Loader2,
} from "lucide-react";

interface Participant {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  discountPercentage: number | null;
  hasSpun: boolean;
  createdAt: string;
  spunAt: string | null;
}

interface Stats {
  totalParticipants: number;
  totalSpins: number;
  pendingSpins: number;
  averageDiscount: number;
  highestDiscount: number;
}

export default function AdminDashboardPage() {
  const router = useRouter();

  // State
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [stats, setStats] = useState<Stats>({
    totalParticipants: 0,
    totalSpins: 0,
    pendingSpins: 0,
    averageDiscount: 0,
    highestDiscount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Filters & Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [discountFilter, setDiscountFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("createdAt_desc");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const fetchParticipants = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        search: searchTerm,
        discount: discountFilter,
        sort: sortOrder,
        page: page.toString(),
        limit: limit.toString(),
      });

      const res = await fetch(`/api/admin/participants?${params.toString()}`);

      if (res.status === 401) {
        router.push("/admin/login");
        return;
      }

      const data = await res.json();
      if (data.success) {
        setParticipants(data.data);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.totalCount);
        if (data.stats) {
          setStats(data.stats);
        }
      }
    } catch (err) {
      console.error("Failed to load participants:", err);
    } finally {
      setLoading(false);
    }
  }, [searchTerm, discountFilter, sortOrder, page, limit, router]);

  useEffect(() => {
    fetchParticipants();
  }, [fetchParticipants]);

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const handleDeleteParticipant = async (id: string, name: string) => {
    if (
      !confirm(
        `Are you sure you want to delete participant "${name}"?\n\nThis will remove their spin record from the database and allow their email/phone to participate again.`
      )
    ) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/participants?id=${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        fetchParticipants();
      } else {
        alert(data.error || "Failed to delete participant.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      alert("Network error while deleting participant.");
    } finally {
      setDeletingId(null);
    }
  };

  const handleExportExcel = async () => {
    setExporting(true);
    try {
      const params = new URLSearchParams({
        search: searchTerm,
        discount: discountFilter,
      });

      const response = await fetch(`/api/admin/export?${params.toString()}`);
      if (!response.ok) {
        throw new Error("Export request failed");
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      const timestamp = new Date().toISOString().slice(0, 10);
      link.download = `Participants_Discount_Export_${timestamp}.xlsx`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error("Export error:", err);
      alert("Failed to download Excel file. Please try again.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-16">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md px-4 py-3 sm:px-6 lg:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center">
              <Image
                src="/logo.webp"
                alt="skill.jobs"
                width={140}
                height={36}
                className="h-8 w-auto object-contain"
                priority
              />
            </Link>
            <div className="border-l border-slate-300 pl-3">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight">
                Campaign Admin Dashboard
              </h1>
              <p className="text-[10px] text-slate-500">
                Participant Management & Reports
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 hover:text-red-600"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <main className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Participants */}
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Participants
              </span>
              <div className="rounded-xl bg-blue-50 p-2.5 text-primary">
                <Users className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">
                {stats.totalParticipants}
              </span>
              <span className="text-xs text-slate-500">registered</span>
            </div>
          </div>

          {/* Total Spins */}
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Total Spins Completed
              </span>
              <div className="rounded-xl bg-purple-50 p-2.5 text-secondary">
                <Disc className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">
                {stats.totalSpins}
              </span>
              <span className="text-xs text-slate-500">
                ({stats.pendingSpins} pending)
              </span>
            </div>
          </div>

          {/* Average Discount */}
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Average Discount
              </span>
              <div className="rounded-xl bg-amber-50 p-2.5 text-amber-600">
                <Percent className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-slate-900">
                {stats.averageDiscount}%
              </span>
              <span className="text-xs text-slate-500">across spins</span>
            </div>
          </div>

          {/* Highest Discount Awarded */}
          <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                Highest Awarded
              </span>
              <div className="rounded-xl bg-rose-50 p-2.5 text-rose-600">
                <Trophy className="h-5 w-5" />
              </div>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold text-rose-600">
                {stats.highestDiscount}% OFF
              </span>
              <span className="text-xs text-slate-500">jackpot</span>
            </div>
          </div>
        </div>

        {/* Toolbar & Filters */}
        <div className="mt-8 rounded-2xl bg-white p-4 shadow-sm border border-slate-200 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-10 pr-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>

          {/* Dropdown Filters & Actions */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Discount Filter */}
            <div className="flex items-center gap-1.5 text-xs">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <select
                value={discountFilter}
                onChange={(e) => {
                  setDiscountFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-medium text-slate-700 focus:bg-white focus:outline-none"
              >
                <option value="all">All Discounts</option>
                <option value="pending">Pending (Not Spun)</option>
                <option value="5">5% OFF</option>
                <option value="10">10% OFF</option>
                <option value="15">15% OFF</option>
                <option value="20">20% OFF</option>
                <option value="25">25% OFF</option>
                <option value="30">30% OFF</option>
                <option value="50">50% OFF</option>
                <option value="65">65% OFF</option>
                <option value="70">70% OFF</option>
                <option value="80">80% OFF</option>
              </select>
            </div>

            {/* Sort Order */}
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 py-2 px-3 text-xs font-medium text-slate-700 focus:bg-white focus:outline-none"
            >
              <option value="createdAt_desc">Newest First</option>
              <option value="createdAt_asc">Oldest First</option>
              <option value="discount_desc">Highest Discount</option>
              <option value="discount_asc">Lowest Discount</option>
            </select>

            {/* Refresh Button */}
            <button
              type="button"
              onClick={fetchParticipants}
              disabled={loading}
              title="Refresh Records"
              className="rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-600 hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            </button>

            {/* Excel Export Button */}
            <button
              type="button"
              onClick={handleExportExcel}
              disabled={exporting}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 active:scale-95 disabled:opacity-60"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-100" />
              <span>{exporting ? "Generating..." : "Download Excel"}</span>
            </button>
          </div>
        </div>

        {/* Participant Data Table */}
        <div className="mt-6 overflow-hidden rounded-2xl bg-white shadow-sm border border-slate-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-100/80 text-[11px] font-bold uppercase tracking-wider text-slate-600 border-b border-slate-200">
                <tr>
                  <th scope="col" className="px-4 py-3.5 text-center w-12">
                    SL
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Student Full Name
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Email Address
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Phone Number
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-center">
                    Discount
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Registration Date
                  </th>
                  <th scope="col" className="px-4 py-3.5">
                    Spin Date
                  </th>
                  <th scope="col" className="px-4 py-3.5 text-center w-16">
                    Action
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={8} className="px-4 py-4 text-center text-slate-400">
                        Loading record...
                      </td>
                    </tr>
                  ))
                ) : participants.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-12 text-center text-slate-500">
                      No matching participants found.
                    </td>
                  </tr>
                ) : (
                  participants.map((p, idx) => {
                    const serialNumber = (page - 1) * limit + idx + 1;
                    return (
                      <tr
                        key={p.id}
                        className="hover:bg-slate-50/80 transition-colors"
                      >
                        {/* Serial Number */}
                        <td className="px-4 py-3.5 text-center font-mono text-xs text-slate-400">
                          {serialNumber}
                        </td>

                        {/* Name */}
                        <td className="px-4 py-3.5 font-bold text-slate-900">
                          {p.fullName}
                        </td>

                        {/* Email */}
                        <td className="px-4 py-3.5 text-slate-600">
                          {p.email}
                        </td>

                        {/* Phone */}
                        <td className="px-4 py-3.5 font-mono text-slate-600">
                          {p.phone}
                        </td>

                        {/* Discount Badge */}
                        <td className="px-4 py-3.5 text-center">
                          {p.hasSpun && p.discountPercentage !== null ? (
                            <span
                              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold ${
                                p.discountPercentage >= 50
                                  ? "bg-rose-100 text-rose-800 border border-rose-200"
                                  : p.discountPercentage >= 25
                                  ? "bg-amber-100 text-amber-800 border border-amber-200"
                                  : "bg-blue-100 text-blue-800 border border-blue-200"
                              }`}
                            >
                              <CheckCircle className="h-3 w-3" />
                              <span>{p.discountPercentage}% OFF</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500 border border-slate-200">
                              <Clock className="h-3 w-3 text-slate-400" />
                              <span>Not Spun</span>
                            </span>
                          )}
                        </td>

                        {/* Registration Date */}
                        <td className="px-4 py-3.5 text-xs text-slate-500">
                          {new Date(p.createdAt).toLocaleString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </td>

                        {/* Spin Date */}
                        <td className="px-4 py-3.5 text-xs text-slate-500">
                          {p.spunAt ? (
                            new Date(p.spunAt).toLocaleString("en-US", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          ) : (
                            <span className="text-slate-400 italic">Pending</span>
                          )}
                        </td>

                        {/* Action: Delete Operation */}
                        <td className="px-4 py-3.5 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteParticipant(p.id, p.fullName)}
                            disabled={deletingId === p.id}
                            title={`Delete ${p.fullName}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition active:scale-95 disabled:opacity-50"
                          >
                            {deletingId === p.id ? (
                              <Loader2 className="h-4 w-4 animate-spin text-rose-600" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 px-4 py-3 bg-slate-50 text-xs text-slate-600">
            <div>
              Showing{" "}
              <span className="font-semibold text-slate-900">
                {totalCount === 0 ? 0 : (page - 1) * limit + 1}
              </span>{" "}
              to{" "}
              <span className="font-semibold text-slate-900">
                {Math.min(page * limit, totalCount)}
              </span>{" "}
              of <span className="font-semibold text-slate-900">{totalCount}</span> participants
            </div>

            <div className="flex items-center gap-2">
              <select
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-700"
              >
                <option value={10}>10 per page</option>
                <option value={25}>25 per page</option>
                <option value={50}>50 per page</option>
              </select>

              <button
                type="button"
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page <= 1}
                className="rounded-lg border border-slate-300 bg-white p-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>

              <span className="font-medium">
                Page {page} of {totalPages}
              </span>

              <button
                type="button"
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page >= totalPages}
                className="rounded-lg border border-slate-300 bg-white p-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
