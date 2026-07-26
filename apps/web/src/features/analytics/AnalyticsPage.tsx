import { useEffect, useState } from "react";
import { BarChart3, Users, MessageSquare, BookOpen, BrainCircuit, FileText, Loader2 } from "lucide-react";
import { api } from "@/lib/axios";

interface AnalyticsData {
  totalUsers: number;
  totalQuestions: number;
  totalAnswers: number;
  totalConversations: number;
  totalDocuments: number;
  popularTopics: string[];
}

export function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/analytics")
      .then((res) => {
        setData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Failed to load analytics data.
      </div>
    );
  }

  const statCards = [
    { label: "Total Users", value: data.totalUsers, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Community Questions", value: data.totalQuestions, icon: BookOpen, color: "text-purple-500", bg: "bg-purple-500/10" },
    { label: "Community Answers", value: data.totalAnswers, icon: MessageSquare, color: "text-green-500", bg: "bg-green-500/10" },
    { label: "AI Conversations", value: data.totalConversations, icon: BrainCircuit, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Knowledge Documents", value: data.totalDocuments, icon: FileText, color: "text-rose-500", bg: "bg-rose-500/10" },
  ];

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      <div className="flex items-center gap-4">
        <div className="p-3 bg-primary/10 rounded-xl">
          <BarChart3 className="h-8 w-8 text-primary" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Analytics</h1>
          <p className="text-muted-foreground mt-1">
            Overview of platform usage and metrics
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat) => (
          <div key={stat.label} className="bg-card rounded-2xl border border-border p-6 shadow-sm flex items-center gap-6">
            <div className={`p-4 rounded-xl shrink-0 ${stat.bg}`}>
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
              <p className="text-3xl font-bold mt-1 tracking-tight">{stat.value.toLocaleString()}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
        <h2 className="text-xl font-bold mb-4">Popular Topics</h2>
        <div className="flex flex-wrap gap-2">
          {data.popularTopics.map((topic) => (
            <span key={topic} className="px-3 py-1 bg-muted text-foreground rounded-full text-sm font-medium border border-border">
              {topic}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
