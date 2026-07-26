import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Plus, Search, Filter, BookOpen, ThumbsUp, Bookmark, ChevronDown } from "lucide-react";
import api from "@/lib/axios";
import { useAuth } from "@/features/auth/AuthContext";
import { Card, CardContent, Button, Badge, Spinner } from "@/components/ui/index";
import { formatRelativeTime, cn } from "@/lib/utils";
import type { FAQDTO, CategoryDTO } from "@yaksha/shared";
import { UserRole } from "@yaksha/shared";
import { useTenant } from "@/features/tenant/TenantContext";

export function FAQListPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<"createdAt" | "votes">("votes");

  const { data: categories } = useQuery<CategoryDTO[]>({
    queryKey: ["categories"],
    queryFn: () => api.get("/faqs/categories").then((r) => r.data),
  });

  const { activeWorkspaceId } = useTenant();

  const { data, isLoading } = useQuery({
    queryKey: ["faqs", { search, selectedCategory, page, sortBy, activeWorkspaceId }],
    queryFn: () =>
      api
        .get("/faqs", {
          params: {
            q: search || undefined,
            categoryId: selectedCategory || undefined,
            page,
            sortBy,
            limit: 20,
          },
        })
        .then((r) => r.data),
  });

  const voteMutation = useMutation({
    mutationFn: ({ id, value }: { id: string; value: number }) =>
      api.post(`/faqs/${id}/vote`, { value }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["faqs"] }),
  });

  const bookmarkMutation = useMutation({
    mutationFn: (id: string) => api.post(`/faqs/${id}/bookmark`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["faqs"] }),
  });

  const canCreate = user?.role === UserRole.ADMIN || user?.role === UserRole.MODERATOR || user;

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-primary" />
            </div>
            FAQ Library
          </h1>
          <p className="text-muted-foreground mt-1">
            Browse curated answers to common questions
          </p>
        </div>
        {canCreate && (
          <Button onClick={() => navigate("/faqs/new")}>
            <Plus className="w-4 h-4" />
            New FAQ
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            placeholder="Search FAQs…"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="w-full h-10 pl-9 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring transition-colors"
          />
        </div>

        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <select
            value={selectedCategory}
            onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
            className="h-10 pl-9 pr-8 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring appearance-none cursor-pointer"
          >
            <option value="">All Categories</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>

        <div className="flex rounded-xl border border-input overflow-hidden">
          {(["votes", "createdAt"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setSortBy(s)}
              className={cn(
                "px-4 h-10 text-sm font-medium transition-colors",
                sortBy === s
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-accent"
              )}
            >
              {s === "votes" ? "Top" : "Latest"}
            </button>
          ))}
        </div>
      </div>

      {/* FAQ list */}
      {isLoading ? (
        <div className="flex justify-center py-16">
          <Spinner className="w-8 h-8" />
        </div>
      ) : (
        <div className="space-y-3">
          {(data?.data ?? []).map((faq: FAQDTO, i: number) => (
            <motion.div
              key={faq.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
            >
              <Card hoverable onClick={() => navigate(`/faqs/${faq.id}`)}>
                <CardContent className="p-5">
                  <div className="flex gap-4">
                    {/* Vote column */}
                    <div className="flex flex-col items-center gap-1 shrink-0">
                      <button
                        className={cn("vote-btn", faq.userVote === 1 && "upvoted")}
                        onClick={(e) => {
                          e.stopPropagation();
                          if (user) voteMutation.mutate({ id: faq.id, value: faq.userVote === 1 ? 0 : 1 });
                        }}
                      >
                        <ThumbsUp className="w-4 h-4" />
                      </button>
                      <span className="text-sm font-bold">{faq.votes}</span>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-base leading-snug mb-1 hover:text-primary transition-colors line-clamp-2">
                        {faq.title}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mb-3">
                        {faq.body.replace(/[#*`]/g, "").slice(0, 160)}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        {faq.category && (
                          <Badge variant="secondary">{faq.category.name}</Badge>
                        )}
                        {faq.tags.slice(0, 4).map((tag) => (
                          <span key={tag} className="tag-pill">{tag}</span>
                        ))}
                        <span className="text-xs text-muted-foreground ml-auto">
                          {formatRelativeTime(faq.createdAt)}
                        </span>
                      </div>
                    </div>

                    {/* Bookmark */}
                    <button
                      className={cn(
                        "shrink-0 p-2 rounded-xl transition-colors",
                        faq.isBookmarked
                          ? "text-primary bg-primary/10"
                          : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                      )}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (user) bookmarkMutation.mutate(faq.id);
                      }}
                    >
                      <Bookmark className={cn("w-4 h-4", faq.isBookmarked && "fill-current")} />
                    </button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {data?.data?.length === 0 && (
            <div className="text-center py-16 text-muted-foreground">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No FAQs found. Try adjusting your filters.</p>
            </div>
          )}
        </div>
      )}

      {/* Pagination */}
      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-sm text-muted-foreground">
            Page {page} of {data.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page === data.totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
