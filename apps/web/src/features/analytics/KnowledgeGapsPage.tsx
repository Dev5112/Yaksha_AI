import { useState } from "react";
import { Lightbulb, AlertCircle, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui";

export function KnowledgeGapsPage() {
  const [loading] = useState(false);

  const gaps = [
    {
      topic: "GraphQL Subscriptions",
      count: 24,
      description: "Multiple users asked about how to set up WebSocket subscriptions for GraphQL but there is no FAQ or document covering this.",
      status: "high",
    },
    {
      topic: "Docker Swarm Deployment",
      count: 15,
      description: "Users are asking for deployment guides for Docker Swarm, but our current docs only cover Kubernetes.",
      status: "medium",
    },
    {
      topic: "Stripe Webhook Errors",
      count: 9,
      description: "Recent increase in questions about debugging Stripe webhook signature verification.",
      status: "low",
    },
  ];

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-yellow-500/10 rounded-xl">
            <Lightbulb className="h-8 w-8 text-yellow-500" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Knowledge Gaps</h1>
            <p className="text-muted-foreground mt-1">
              Topics frequently asked by users that have no answers.
            </p>
          </div>
        </div>
        <Button className="gap-2">
          Generate Missing Content
          <ArrowRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="space-y-4">
        {gaps.map((gap, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-5 shadow-sm flex items-start gap-4 hover:border-primary/50 transition-colors">
            <div className={`mt-1 p-2 rounded-full ${gap.status === 'high' ? 'bg-rose-500/10 text-rose-500' : gap.status === 'medium' ? 'bg-amber-500/10 text-amber-500' : 'bg-blue-500/10 text-blue-500'}`}>
              <AlertCircle className="h-5 w-5" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-start">
                <h3 className="font-semibold text-lg">{gap.topic}</h3>
                <span className="text-sm font-medium bg-muted px-2 py-1 rounded-md">
                  {gap.count} requests
                </span>
              </div>
              <p className="text-muted-foreground mt-1 text-sm">{gap.description}</p>
              
              <div className="mt-4 flex gap-3">
                <Button variant="outline" size="sm">Create FAQ</Button>
                <Button variant="outline" size="sm">Create Document</Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
