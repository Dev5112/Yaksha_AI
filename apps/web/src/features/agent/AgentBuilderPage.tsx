import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAgent, useCreateAgent, useUpdateAgent } from "./useAgent";
import api from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import { Button, Card, CardContent, CardHeader, CardTitle, CardDescription, Label, Input, Textarea, Spinner } from "@/components/ui/index";
import { ArrowLeft, Save } from "lucide-react";

export function AgentBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = !!id;

  const { data: agent, isLoading: isLoadingAgent } = useAgent(id);
  const { data: documents, isLoading: isLoadingDocs } = useQuery({
    queryKey: ["chatbot-documents"],
    queryFn: () => api.get("/chatbot/documents").then((r) => r.data),
  });
  
  const createAgent = useCreateAgent();
  const updateAgent = useUpdateAgent();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    prompt: "",
    personality: "",
    modelSelection: "claude-3-haiku-20240307",
    temperature: 0.7,
    knowledgeSources: [] as string[],
    isPublished: false,
  });

  useEffect(() => {
    if (agent) {
      setFormData({
        name: agent.name,
        description: agent.description || "",
        prompt: agent.prompt,
        personality: agent.personality || "",
        modelSelection: agent.modelSelection || "claude-3-haiku-20240307",
        temperature: agent.temperature ?? 0.7,
        knowledgeSources: agent.knowledgeSources || [],
        isPublished: agent.isPublished,
      });
    }
  }, [agent]);

  if (isEditing && isLoadingAgent) {
    return (
      <div className="flex justify-center items-center h-64">
        <Spinner className="w-8 h-8" />
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isEditing) {
      await updateAgent.mutateAsync({ id, data: formData });
    } else {
      await createAgent.mutateAsync(formData);
    }
    navigate("/agents");
  };

  const toggleDocument = (docId: string) => {
    setFormData((prev) => ({
      ...prev,
      knowledgeSources: prev.knowledgeSources.includes(docId)
        ? prev.knowledgeSources.filter((id) => id !== docId)
        : [...prev.knowledgeSources, docId],
    }));
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/agents")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{isEditing ? "Edit Agent" : "Build AI Agent"}</h1>
          <p className="text-muted-foreground mt-1">
            Configure identity, behavior, and knowledge sources.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>Identity</CardTitle>
            <CardDescription>Basic details about your agent.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>Name</Label>
              <Input
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. HR Assistant"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="What does this agent do?"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Behavior</CardTitle>
            <CardDescription>Define how the agent thinks and acts.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label>System Prompt</Label>
              <Textarea
                required
                value={formData.prompt}
                onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                placeholder="You are a helpful HR assistant. Always answer politely..."
                rows={6}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Model</Label>
                <select
                  className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.modelSelection}
                  onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setFormData({ ...formData, modelSelection: e.target.value })}
                >
                  <option value="claude-3-haiku-20240307">Claude 3 Haiku (Fast)</option>
                  <option value="claude-3-sonnet-20240229">Claude 3 Sonnet (Balanced)</option>
                  <option value="claude-3-opus-20240229">Claude 3 Opus (Powerful)</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label>Temperature: {formData.temperature}</Label>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={formData.temperature}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, temperature: parseFloat(e.target.value) })}
                  className="w-full h-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Knowledge Sources</CardTitle>
            <CardDescription>Select documents this agent can access.</CardDescription>
          </CardHeader>
          <CardContent>
            {isLoadingDocs ? (
              <Spinner className="w-5 h-5" />
            ) : documents?.length === 0 ? (
              <p className="text-sm text-muted-foreground">No documents uploaded yet.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-64 overflow-y-auto p-1">
                {documents?.map((doc: any) => (
                  <label
                    key={doc.id}
                    className="flex items-center gap-3 p-3 rounded-lg border cursor-pointer hover:bg-accent/50"
                  >
                    <input
                      type="checkbox"
                      checked={formData.knowledgeSources.includes(doc.id)}
                      onChange={() => toggleDocument(doc.id)}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <span className="text-sm font-medium line-clamp-1">{doc.originalName}</span>
                  </label>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => navigate("/agents")}>
            Cancel
          </Button>
          <Button type="submit" disabled={createAgent.isPending || updateAgent.isPending}>
            <Save className="w-4 h-4 mr-2" />
            {isEditing ? "Save Changes" : "Create Agent"}
          </Button>
        </div>
      </form>
    </div>
  );
}
