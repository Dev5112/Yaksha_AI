import { useNavigate } from "react-router-dom";
import { Plus, Bot, MoreVertical, Copy, Trash2, Edit2 } from "lucide-react";
import { useAgents, useDuplicateAgent, useDeleteAgent } from "./useAgent";
import { useAuth } from "@/features/auth/AuthContext";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
  Button,
  Badge,
  Avatar,
  Spinner,
} from "@/components/ui/index";

export function AgentListPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: agents, isLoading } = useAgents();
  const duplicateAgent = useDuplicateAgent();
  const deleteAgent = useDeleteAgent();

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">AI Agents</h1>
          <p className="text-muted-foreground mt-1">
            Build and manage custom AI assistants for your organization.
          </p>
        </div>
        <Button onClick={() => navigate("/agents/builder")}>
          <Plus className="w-4 h-4 mr-2" />
          Create Agent
        </Button>
      </div>

      {(!agents || agents.length === 0) ? (
        <div className="text-center py-16 text-muted-foreground border border-dashed rounded-xl">
          <Bot className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p>No agents created yet.</p>
          <Button className="mt-4" onClick={() => navigate("/agents/builder")}>
            <Plus className="w-4 h-4 mr-2" />
            Build your first AI Agent
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {agents.map((agent) => (
            <Card key={agent.id} className="flex flex-col">
              <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div className="flex gap-4 items-center">
                  <Avatar name={agent.name} src={agent.avatar} size="lg" className="rounded-xl" />
                  <div>
                    <CardTitle className="text-lg">{agent.name}</CardTitle>
                    {agent.isPublished ? (
                      <Badge variant="default" className="mt-1">Published</Badge>
                    ) : (
                      <Badge variant="secondary" className="mt-1">Draft</Badge>
                    )}
                  </div>
                </div>
                {agent.authorId === user?.id && (
                  <div className="flex items-center gap-1">
                    <Button variant="ghost" size="icon" onClick={() => navigate(`/agents/builder/${agent.id}`)} title="Edit">
                      <Edit2 className="w-4 h-4 text-muted-foreground" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => duplicateAgent.mutate(agent.id)} title="Duplicate">
                      <Copy className="w-4 h-4 text-muted-foreground" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => deleteAgent.mutate(agent.id)} title="Delete">
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent className="flex-1">
                <p className="text-sm text-muted-foreground line-clamp-3">
                  {agent.description || "No description provided."}
                </p>
                
                <div className="mt-4 flex flex-wrap gap-2">
                  <Badge variant="outline">{agent.modelSelection || "claude-3-haiku"}</Badge>
                  {agent.knowledgeSources?.length > 0 && (
                    <Badge variant="outline">{agent.knowledgeSources.length} docs</Badge>
                  )}
                </div>
              </CardContent>
              <CardFooter className="pt-4 border-t">
                <Button 
                  className="w-full" 
                  variant="secondary"
                  onClick={() => navigate(`/chat?agent=${agent.id}`)}
                >
                  <Bot className="w-4 h-4 mr-2" />
                  Chat with {agent.name}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
