import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Users,
  MessageSquare,
  BookOpen,
  Bot,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  ShieldCheck,
  ChevronDown,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import api from "@/lib/axios";
import { Card, CardContent, CardHeader, Badge, Button, Spinner, Select } from "@/components/ui/index";
import { cn, formatDate } from "@/lib/utils";
import { UserRole } from "@yaksha/shared";
import type { AdminAnalytics } from "@yaksha/shared";
import { AuditLogViewer } from "../audit/AuditLogViewer";

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  delay = 0,
}: {
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
    >
      <Card className="relative overflow-hidden">
        <CardContent className="p-6">
          <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center mb-4", color)}>
            <Icon className="w-6 h-6" />
          </div>
          <div className="text-3xl font-bold mb-1">{value.toLocaleString()}</div>
          <div className="text-sm text-muted-foreground">{title}</div>
        </CardContent>
        <div className={cn("absolute -right-4 -bottom-4 w-24 h-24 rounded-full opacity-10", color)} />
      </Card>
    </motion.div>
  );
}

function UsersTab() {
  const qc = useQueryClient();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery({
    queryKey: ["admin-users", { search, page }],
    queryFn: () =>
      api
        .get("/admin/users", { params: { q: search || undefined, page, limit: 20 } })
        .then((r) => r.data),
  });

  const updateRole = useMutation({
    mutationFn: ({ id, role }: { id: string; role: string }) =>
      api.put(`/admin/users/${id}/role`, { role }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-users"] }),
  });

  const roleOptions = [
    { value: UserRole.USER, label: "User" },
    { value: UserRole.MODERATOR, label: "Moderator" },
    { value: UserRole.ADMIN, label: "Admin" },
  ];

  return (
    <div className="space-y-4">
      <input
        placeholder="Search users by name or email…"
        value={search}
        onChange={(e) => { setSearch(e.target.value); setPage(1); }}
        className="w-full max-w-md h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      />
      <div className="rounded-2xl border border-border overflow-hidden">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border bg-muted/50">
              <th className="text-left px-4 py-3 text-sm font-medium">User</th>
              <th className="text-left px-4 py-3 text-sm font-medium">Email</th>
              <th className="text-left px-4 py-3 text-sm font-medium">Role</th>
              <th className="text-left px-4 py-3 text-sm font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {isLoading ? (
              <tr><td colSpan={4} className="py-8 text-center"><Spinner className="mx-auto" /></td></tr>
            ) : (
              (data?.data ?? []).map((user: any) => (
                <tr key={user._id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-xs font-semibold text-primary">
                        {user.name[0].toUpperCase()}
                      </div>
                      <span className="text-sm font-medium">{user.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{user.email}</td>
                  <td className="px-4 py-3">
                    <select
                      value={user.role}
                      onChange={(e) => updateRole.mutate({ id: user._id, role: e.target.value })}
                      className="text-sm rounded-lg border border-input bg-background px-2 py-1 focus:outline-none focus:ring-1 focus:ring-ring"
                    >
                      {roleOptions.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </td>
                  <td className="px-4 py-3 text-sm text-muted-foreground">{formatDate(user.createdAt)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</Button>
          <span className="text-sm text-muted-foreground">Page {page} of {data.totalPages}</span>
          <Button variant="outline" size="sm" disabled={page === data.totalPages} onClick={() => setPage(p => p + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
}

function ReportsTab() {
  const qc = useQueryClient();
  const [status, setStatus] = useState("pending");

  const { data, isLoading } = useQuery({
    queryKey: ["admin-reports", status],
    queryFn: () =>
      api.get("/admin/reports", { params: { status, limit: 50 } }).then((r) => r.data),
  });

  const updateReport = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      api.put(`/admin/reports/${id}`, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-reports"] }),
  });

  return (
    <div className="space-y-4">
      <div className="flex rounded-xl border border-input overflow-hidden w-fit">
        {["pending", "resolved", "dismissed"].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={cn(
              "px-4 h-9 text-sm font-medium capitalize transition-colors",
              status === s
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-accent"
            )}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {isLoading ? (
          <div className="flex justify-center py-8"><Spinner /></div>
        ) : (data?.data ?? []).length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <ShieldCheck className="w-10 h-10 mx-auto mb-2 opacity-30" />
            <p>No {status} reports</p>
          </div>
        ) : (
          (data?.data ?? []).map((report: any) => (
            <Card key={report._id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={report.status === "pending" ? "destructive" : "secondary"}>
                        {report.targetType}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Reported by {report.reporterId?.name ?? "Unknown"} · {formatDate(report.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm">{report.reason}</p>
                  </div>
                  {report.status === "pending" && (
                    <div className="flex gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateReport.mutate({ id: report._id, status: "resolved" })}
                      >
                        Resolve
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => updateReport.mutate({ id: report._id, status: "dismissed" })}
                      >
                        Dismiss
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

export function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"overview" | "users" | "reports" | "audit">("overview");

  const { data: analytics, isLoading } = useQuery<AdminAnalytics>({
    queryKey: ["admin-analytics"],
    queryFn: () => api.get("/admin/analytics").then((r) => r.data),
  });

  const tabs = [
    { key: "overview", label: "Overview" },
    { key: "users", label: "Users" },
    { key: "reports", label: "Reports" },
    { key: "audit", label: "Audit Logs" },
  ] as const;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Admin Dashboard</h1>
        <Badge variant="destructive">Admin</Badge>
      </div>

      {/* Tabs */}
      <div className="flex rounded-xl border border-border overflow-hidden w-fit">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={cn(
              "px-5 h-10 text-sm font-medium transition-colors",
              activeTab === key
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:text-foreground hover:bg-accent"
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {isLoading ? (
            <div className="flex justify-center py-16"><Spinner className="w-8 h-8" /></div>
          ) : (
            <>
              {/* Stat cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard title="Total Users" value={analytics?.totalUsers ?? 0} icon={Users} color="bg-blue-500/10 text-blue-500" delay={0} />
                <StatCard title="Questions" value={analytics?.totalQuestions ?? 0} icon={MessageSquare} color="bg-violet-500/10 text-violet-500" delay={0.05} />
                <StatCard title="FAQs" value={analytics?.totalFAQs ?? 0} icon={BookOpen} color="bg-emerald-500/10 text-emerald-500" delay={0.1} />
                <StatCard title="Pending Reports" value={analytics?.pendingReports ?? 0} icon={AlertTriangle} color="bg-amber-500/10 text-amber-500" delay={0.15} />
              </div>

              {/* Daily active users chart */}
              <Card>
                <CardHeader className="pb-4">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-primary" />
                    Daily Active Users (Last 30 days)
                  </h2>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={analytics?.dailyActiveUsers ?? []}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 12 }}
                        tickFormatter={(v) => v.slice(5)} // MM-DD
                        className="text-muted-foreground"
                      />
                      <YAxis tick={{ fontSize: 12 }} className="text-muted-foreground" />
                      <Tooltip
                        contentStyle={{
                          background: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "12px",
                          fontSize: "12px",
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        dot={false}
                        name="Active Users"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* AI usage */}
              <Card>
                <CardHeader className="pb-2">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <Bot className="w-5 h-5 text-primary" />
                    AI Usage & Cost
                  </h2>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[
                      { label: "Total Requests", value: analytics?.aiUsage.totalRequests ?? 0 },
                      { label: "Input Tokens", value: (analytics?.aiUsage.totalInputTokens ?? 0).toLocaleString() },
                      { label: "Output Tokens", value: (analytics?.aiUsage.totalOutputTokens ?? 0).toLocaleString() },
                      { label: "Estimated Cost", value: `$${analytics?.aiUsage.estimatedCostUSD ?? 0}` },
                    ].map((item) => (
                      <div key={item.label} className="p-4 rounded-xl bg-muted/50 text-center">
                        <div className="text-xl font-bold text-primary">{item.value}</div>
                        <div className="text-xs text-muted-foreground mt-1">{item.label}</div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>
      )}

      {activeTab === "users" && <UsersTab />}
      {activeTab === "reports" && <ReportsTab />}
      {activeTab === "audit" && <AuditLogViewer />}
    </div>
  );
}
