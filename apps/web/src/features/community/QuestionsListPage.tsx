import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Plus, MessageSquare, ThumbsUp, Check, Search, Clock, TrendingUp } from "lucide-react";
import api from "@/lib/axios";
import { useAuth } from "@/features/auth/AuthContext";
import { Card, CardContent, Button, Badge, Spinner, Avatar } from "@/components/ui/index";
import { formatRelativeTime, cn } from "@/lib/utils";
import type { QuestionDTO } from "@yaksha/shared";
import { useTenant } from "@/features/tenant/TenantContext";

export function QuestionsListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"createdAt" | "votes" | "activity">("createdAt");
  const [page, setPage] = useState(1);

  const { activeWorkspaceId } = useTenant();

  const { data, isLoading } = useQuery({
    queryKey: ["questions", { search, sortBy, page, activeWorkspaceId }],
    queryFn: () =>
      api
        .get("/community/questions", {
          params: { q: search || undefined, sortBy, page, limit: 20, order: "desc" },
        })
        .then((r) => r.data),
  });

  const sortOptions = [
    { key: "createdAt", label: "Newest", icon: Clock },
    { key: "votes", label: "Top", icon: TrendingUp },
    { key: "activity", label: "Active", icon: MessageSquare },
  ] as const;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Community Q&A</h1>
          <p className="text-muted-foreground mt-1">
            {data?.total ?? 0} questions asked
          </p>
        </div>
        {user && (
          <Button onClick={() => navigate("/community/ask")}>
            <Plus className="w-4 h-4" />
            Ask Question
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            placeholder="Search questions…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
          />
        </div>
        <div className="flex rounded-xl border border-input overflow-hidden">
          {sortOptions.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => setSortBy(key)}
              className={cn(
                "flex items-center gap-2 px-4 h-10 text-sm font-medium transition-colors",
                sortBy === key
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Questions list */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner className="w-8 h-8" />
        </div>
      ) : (
        <div className="space-y-3">
          {(data?.data ?? []).map((q: QuestionDTO, i: number) => (
            <motion.div
              key={q.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card hoverable onClick={() => navigate(`/community/${q.id}`)}>
                <CardContent className="p-5">
                  <div className="flex gap-4">
                    {/* Stats column */}
                    <div className="flex flex-col items-center gap-2 shrink-0 min-w-[52px]">
                      <div className={cn(
                        "flex flex-col items-center p-2 rounded-xl text-center",
                        q.acceptedAnswerId
                          ? "bg-emerald-500/10 text-emerald-600"
                          : "bg-muted text-muted-foreground"
                      )}>
                        {q.acceptedAnswerId && <Check className="w-3.5 h-3.5 mb-0.5" />}
                        <span className="text-sm font-bold">{q.answerCount}</span>
                        <span className="text-xs">ans</span>
                      </div>
                      <div className="flex items-center gap-1 text-muted-foreground text-xs">
                        <ThumbsUp className="w-3 h-3" />
                        {q.votes}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base leading-snug mb-1 hover:text-primary transition-colors line-clamp-2">
                        {q.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {q.body.replace(/[#*`]/g, "").slice(0, 150)}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {q.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="tag-pill">{tag}</span>
                        ))}
                        <div className="flex items-center gap-1.5 ml-auto text-xs text-muted-foreground">
                          <Avatar name={q.authorName} src={q.authorAvatar} size="sm" />
                          <span>{q.authorName}</span>
                          <span>·</span>
                          <span>{formatRelativeTime(q.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {data?.data?.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No questions found. Be the first to ask!</p>
              {user && (
                <Button className="mt-4" onClick={() => navigate("/community/ask")}>
                  <Plus className="w-4 h-4" />
                  Ask a question
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button variant="outline" size="sm" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {data.totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page === data.totalPages} onClick={() => setPage(p => p + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
