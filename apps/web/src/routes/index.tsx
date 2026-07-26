import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { AppShell } from "@/components/layout/AppShell";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Spinner } from "@/components/ui/index";
import { UserRole } from "@yaksha/shared";
import { useAuth } from "@/features/auth/AuthContext";

// Auth pages (small — no lazy loading needed)
import { LoginPage } from "@/features/auth/LoginPage";
import { SignupPage } from "@/features/auth/SignupPage";
import { ForgotPasswordPage } from "@/features/auth/ForgotPasswordPage";

// Lazy-loaded feature pages
const FAQListPage = lazy(() =>
  import("@/features/faq/FAQListPage").then((m) => ({ default: m.FAQListPage }))
);
const FAQDetailPage = lazy(() =>
  import("@/features/faq/FAQDetailPage").then((m) => ({ default: m.FAQDetailPage }))
);
const CreateFAQPage = lazy(() =>
  import("@/features/faq/CreateFAQPage").then((m) => ({ default: m.CreateFAQPage }))
);
const QuestionsListPage = lazy(() =>
  import("@/features/community/QuestionsListPage").then((m) => ({ default: m.QuestionsListPage }))
);
const QuestionDetailPage = lazy(() =>
  import("@/features/community/QuestionDetailPage").then((m) => ({ default: m.QuestionDetailPage }))
);
const AskQuestionPage = lazy(() =>
  import("@/features/community/AskQuestionPage").then((m) => ({ default: m.AskQuestionPage }))
);
const ChatPage = lazy(() =>
  import("@/features/chatbot/ChatPage").then((m) => ({ default: m.ChatPage }))
);
const AgentListPage = lazy(() =>
  import("@/features/agent/AgentListPage").then((m) => ({ default: m.AgentListPage }))
);
const AgentBuilderPage = lazy(() =>
  import("@/features/agent/AgentBuilderPage").then((m) => ({ default: m.AgentBuilderPage }))
);
const AdminDashboard = lazy(() =>
  import("@/features/admin/AdminDashboard").then((m) => ({ default: m.AdminDashboard }))
);
const OrganizationSettingsPage = lazy(() =>
  import("@/features/tenant/OrganizationSettingsPage").then((m) => ({ default: m.OrganizationSettingsPage }))
);
const LeaderboardPage = lazy(() =>
  import("@/features/community/LeaderboardPage").then((m) => ({ default: m.LeaderboardPage }))
);
const AnalyticsPage = lazy(() =>
  import("@/features/analytics/AnalyticsPage").then((m) => ({ default: m.AnalyticsPage }))
);
const QuizzesPage = lazy(() =>
  import("@/features/quiz/QuizzesPage").then((m) => ({ default: m.QuizzesPage }))
);
const DocumentsPage = lazy(() =>
  import("@/features/document/DocumentsPage").then((m) => ({ default: m.DocumentsPage }))
);
const KnowledgeGapsPage = lazy(() =>
  import("@/features/analytics/KnowledgeGapsPage").then((m) => ({ default: m.KnowledgeGapsPage }))
);
const MeetingPage = lazy(() =>
  import("@/features/community/MeetingPage").then((m) => ({ default: m.MeetingPage }))
);

function PageLoader() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 h-64">
      <Spinner className="w-12 h-12" />
      <p className="text-base text-muted-foreground font-medium">Loading page…</p>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Public auth routes */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />

        {/* OAuth callback — handled by backend redirect */}
        <Route
          path="/oauth/callback"
          element={<OAuthCallback />}
        />

        {/* App shell — authenticated routes */}
        <Route
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="/faqs" replace />} />

          {/* FAQ routes */}
          <Route path="/faqs" element={<FAQListPage />} />
          <Route path="/faqs/new" element={<CreateFAQPage />} />
          <Route path="/faqs/:id" element={<FAQDetailPage />} />
          <Route path="/faqs/:id/edit" element={<CreateFAQPage />} />

          {/* Community routes */}
          <Route path="/community" element={<QuestionsListPage />} />
          <Route path="/community/ask" element={<AskQuestionPage />} />
          <Route path="/community/:id" element={<QuestionDetailPage />} />

          {/* Chatbot & Agents */}
          <Route path="/chat" element={<ChatPage />} />
          <Route path="/agents" element={<AgentListPage />} />
          <Route path="/agents/builder" element={<AgentBuilderPage />} />
          <Route path="/agents/builder/:id" element={<AgentBuilderPage />} />
          <Route path="/documents" element={<DocumentsPage />} />

          {/* Additional Features */}
          <Route path="/quizzes" element={<QuizzesPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/knowledge-gaps" element={<KnowledgeGapsPage />} />
          <Route path="/meeting/:roomId" element={<MeetingPage />} />

          {/* Admin — admin+ role required */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole={UserRole.MODERATOR}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/organization"
            element={
              <ProtectedRoute requiredRole={UserRole.MODERATOR}>
                <OrganizationSettingsPage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/faqs" replace />} />
      </Routes>
    </Suspense>
  );
}

// Handle Google OAuth callback — extract token from URL query
function OAuthCallback() {
  const { setTokenAndUser } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const accessToken = params.get("access_token");

    if (accessToken) {
      fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${accessToken}` },
      })
        .then((r) => r.json())
        .then(({ user }) => {
          setTokenAndUser(accessToken, user);
          navigate("/faqs", { replace: true });
        })
        .catch(() => navigate("/login?error=oauth_failed", { replace: true }));
    } else {
      navigate("/login?error=oauth_failed", { replace: true });
    }
  }, []);

  return (
    <div className="flex items-center justify-center h-screen">
      <Spinner className="w-8 h-8" />
    </div>
  );
}
