import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ThumbsUp, ThumbsDown, Check, MessageSquare, Flag } from "lucide-react";
import api from "@/lib/axios";
import { useAuth } from "@/features/auth/AuthContext";
import { Button, Textarea, Card, CardContent, Avatar, Badge, Spinner } from "@/components/ui/index";
import { formatRelativeTime, cn } from "@/lib/utils";
import { UserRole } from "@yaksha/shared";

function AnswerCard({ answer, questionAuthorId, questionId }: any) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const [showComment, setShowComment] = useState(false);
  const [commentBody, setCommentBody] = useState("");

  const voteMutation = useMutation({
    mutationFn: (value: number) => api.post(`/community/answers/${answer.id}/vote`, { value }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["question", questionId] }),
  });

  const acceptMutation = useMutation({
    mutationFn: () => api.post(`/community/answers/${answer.id}/accept`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["question", questionId] }),
  });

  const commentMutation = useMutation({
    mutationFn: () => api.post(`/community/answer/${answer.id}/comments`, { body: commentBody }),
    onSuccess: () => {
      setCommentBody("");
      setShowComment(false);
      qc.invalidateQueries({ queryKey: ["question", questionId] });
    },
  });

  const isOwner = user?.id === questionAuthorId;

  return (
    <div className={cn("rounded-2xl border p-6", answer.isAccepted ? "border-emerald-500/30 bg-emerald-500/5" : "border-border bg-card")}>
      {answer.isAccepted && (
        <div className="flex items-center gap-2 text-emerald-600 text-sm font-semibold mb-4">
          <Check className="w-4 h-4" />
          Accepted Answer
        </div>
      )}

      <div
        className="prose-yaksha text-sm"
        dangerouslySetInnerHTML={{
          __html: answer.body.replace(/\n/g, "<br/>").replace(/`([^`]+)`/g, "<code>$1</code>"),
        }}
      />

      {/* Answer footer */}
      <div className="flex flex-wrap items-center gap-3 mt-6 pt-4 border-t border-border">
        <div className="flex items-center gap-2">
          <button
            className={cn("vote-btn", answer.userVote === 1 && "upvoted")}
            onClick={() => user && voteMutation.mutate(answer.userVote === 1 ? 0 : 1)}
            disabled={!user}
          >
            <ThumbsUp className="w-4 h-4" />
            <span className="font-bold">{answer.votes}</span>
          </button>
          <button
            className={cn("vote-btn", answer.userVote === -1 && "downvoted")}
            onClick={() => user && voteMutation.mutate(answer.userVote === -1 ? 0 : -1)}
            disabled={!user}
          >
            <ThumbsDown className="w-4 h-4" />
          </button>
        </div>

        {isOwner && !answer.isAccepted && (
          <Button
            size="sm"
            variant="outline"
            className="text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10"
            onClick={() => acceptMutation.mutate()}
            isLoading={acceptMutation.isPending}
          >
            <Check className="w-4 h-4" />
            Accept Answer
          </Button>
        )}

        <button
          onClick={() => setShowComment((s) => !s)}
          className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          Add comment
        </button>

        <div className="flex items-center gap-1.5 ml-auto text-xs text-muted-foreground">
          <Avatar name={answer.authorName} src={answer.authorAvatar} size="sm" />
          <span>{answer.authorName}</span>
          <span>·</span>
          <span>{formatRelativeTime(answer.createdAt)}</span>
        </div>
      </div>

      {/* Comment form */}
      <AnimatePresence>
        {showComment && user && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 overflow-hidden"
          >
            <div className="flex gap-2">
              <input
                placeholder="Add a comment…"
                value={commentBody}
                onChange={(e) => setCommentBody(e.target.value)}
                className="flex-1 h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button
                size="sm"
                onClick={() => commentMutation.mutate()}
                isLoading={commentMutation.isPending}
              >
                Post
              </Button>
              <Button size="sm" variant="outline" onClick={() => setShowComment(false)}>
                Cancel
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function QuestionDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [answerBody, setAnswerBody] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["question", id],
    queryFn: () => api.get(`/community/questions/${id}`).then((r) => r.data),
    enabled: !!id,
  });

  const voteQuestion = useMutation({
    mutationFn: (value: number) => api.post(`/community/questions/${id}/vote`, { value }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["question", id] }),
  });

  const answerMutation = useMutation({
    mutationFn: () =>
      api.post(`/community/questions/${id}/answers`, { body: answerBody }),
    onSuccess: () => {
      setAnswerBody("");
      qc.invalidateQueries({ queryKey: ["question", id] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  const { question, answers, comments } = data ?? {};

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to questions
        </button>

        {/* Question */}
        <Card>
          <CardContent className="p-8">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {question?.tags?.map((tag: string) => (
                <span key={tag} className="tag-pill">{tag}</span>
              ))}
              {question?.acceptedAnswerId && (
                <Badge variant="success" className="ml-auto">
                  <Check className="w-3 h-3 mr-1" />
                  Answered
                </Badge>
              )}
            </div>

            <h1 className="text-2xl font-bold mb-4">{question?.title}</h1>

            <div
              className="prose-yaksha text-sm"
              dangerouslySetInnerHTML={{
                __html: (question?.body ?? "").replace(/\n/g, "<br/>"),
              }}
            />

            {/* Question footer */}
            <div className="flex items-center gap-3 mt-6 pt-4 border-t border-border">
              <button
                className={cn("vote-btn", question?.userVote === 1 && "upvoted")}
                onClick={() => user && voteQuestion.mutate(question?.userVote === 1 ? 0 : 1)}
                disabled={!user}
              >
                <ThumbsUp className="w-4 h-4" />
                <span className="font-bold">{question?.votes}</span>
              </button>
              <button
                className={cn("vote-btn", question?.userVote === -1 && "downvoted")}
                onClick={() => user && voteQuestion.mutate(question?.userVote === -1 ? 0 : -1)}
                disabled={!user}
              >
                <ThumbsDown className="w-4 h-4" />
              </button>

              <div className="flex items-center gap-1.5 ml-auto text-xs text-muted-foreground">
                <Avatar name={question?.authorName ?? ""} src={question?.authorAvatar} size="sm" />
                <span>{question?.authorName}</span>
                <span>·</span>
                <span>{formatRelativeTime(question?.createdAt)}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Answers */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">
            {answers?.length ?? 0} Answer{answers?.length !== 1 ? "s" : ""}
          </h2>

          {(answers ?? []).map((answer: any) => (
            <AnswerCard
              key={answer._id}
              answer={{ ...answer, id: answer._id }}
              questionAuthorId={question?.authorId}
              questionId={id}
            />
          ))}
        </div>

        {/* Answer form */}
        {user ? (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold">Your Answer</h3>
            <Textarea
              id="answer-body"
              placeholder="Write your answer here. Be clear and provide examples where helpful."
              value={answerBody}
              onChange={(e) => setAnswerBody(e.target.value)}
              className="min-h-[200px]"
            />
            <Button
              onClick={() => answerMutation.mutate()}
              isLoading={answerMutation.isPending}
              disabled={answerBody.trim().length < 20}
            >
              Post Answer
            </Button>
          </div>
        ) : (
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-muted-foreground mb-4">
                You must be logged in to post an answer.
              </p>
              <Button onClick={() => navigate("/login")}>Sign in to answer</Button>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </div>
  );
}
