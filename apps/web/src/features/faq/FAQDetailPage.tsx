import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, ThumbsUp, ThumbsDown, Bookmark, Edit2, Trash2, Tag } from "lucide-react";
import api from "@/lib/axios";
import { useAuth } from "@/features/auth/AuthContext";
import { Button, Badge, Spinner, Card, CardContent, Avatar } from "@/components/ui/index";
import { formatDate, cn } from "@/lib/utils";
import { UserRole } from "@yaksha/shared";

export function FAQDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const qc = useQueryClient();

  const { data: faq, isLoading } = useQuery({
    queryKey: ["faq", id],
    queryFn: () => api.get(`/faqs/${id}`).then((r) => r.data),
    enabled: !!id,
  });

  const voteMutation = useMutation({
    mutationFn: (value: number) => api.post(`/faqs/${id}/vote`, { value }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["faq", id] }),
  });

  const bookmarkMutation = useMutation({
    mutationFn: () => api.post(`/faqs/${id}/bookmark`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["faq", id] }),
  });

  const deleteMutation = useMutation({
    mutationFn: () => api.delete(`/faqs/${id}`),
    onSuccess: () => navigate("/faqs"),
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  if (!faq) return null;

  const canEdit =
    user?.role === UserRole.ADMIN ||
    user?.role === UserRole.MODERATOR ||
    user?.id === faq.authorId;

  return (
    <div className="max-w-3xl mx-auto p-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        {/* Back nav */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to FAQs
        </button>

        <Card>
          <CardContent className="p-8">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-6">
              <h1 className="text-2xl font-bold leading-snug">{faq.title}</h1>
              {canEdit && (
                <div className="flex gap-2 shrink-0">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate(`/faqs/${id}/edit`)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      if (confirm("Delete this FAQ?")) deleteMutation.mutate();
                    }}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>

            {/* Metadata */}
            <div className="flex flex-wrap items-center gap-3 mb-6">
              {faq.category && (
                <Badge variant="default">{faq.category.name}</Badge>
              )}
              {faq.tags?.map((tag: string) => (
                <span key={tag} className="tag-pill">
                  <Tag className="w-3 h-3" />
                  {tag}
                </span>
              ))}
              <span className="text-xs text-muted-foreground ml-auto">
                {formatDate(faq.createdAt)}
              </span>
            </div>

            {/* Body */}
            <div
              className="prose-yaksha"
              dangerouslySetInnerHTML={{
                __html: faq.body
                  .replace(/\n/g, "<br/>")
                  .replace(/```([\s\S]*?)```/g, "<pre><code>$1</code></pre>")
                  .replace(/`([^`]+)`/g, "<code>$1</code>")
                  .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>"),
              }}
            />

            {/* Footer */}
            <div className="flex items-center gap-4 mt-8 pt-6 border-t border-border">
              {/* Votes */}
              <div className="flex items-center gap-2">
                <button
                  className={cn("vote-btn", faq.userVote === 1 && "upvoted")}
                  onClick={() => user && voteMutation.mutate(faq.userVote === 1 ? 0 : 1)}
                  disabled={!user}
                >
                  <ThumbsUp className="w-4 h-4" />
                  <span className="text-sm font-bold">{faq.votes}</span>
                </button>
                <button
                  className={cn("vote-btn", faq.userVote === -1 && "downvoted")}
                  onClick={() => user && voteMutation.mutate(faq.userVote === -1 ? 0 : -1)}
                  disabled={!user}
                >
                  <ThumbsDown className="w-4 h-4" />
                </button>
              </div>

              {/* Bookmark */}
              <button
                className={cn(
                  "flex items-center gap-2 text-sm px-3 py-2 rounded-xl transition-colors",
                  faq.isBookmarked
                    ? "text-primary bg-primary/10"
                    : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                )}
                onClick={() => user && bookmarkMutation.mutate()}
                disabled={!user}
              >
                <Bookmark className={cn("w-4 h-4", faq.isBookmarked && "fill-current")} />
                {faq.bookmarkCount}
              </button>

              {/* Author */}
              <div className="flex items-center gap-2 ml-auto text-sm text-muted-foreground">
                <Avatar name={faq.authorName} size="sm" />
                <span>{faq.authorName}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
