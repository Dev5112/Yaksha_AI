import { useState, useEffect } from "react";
import { AuditLogService } from "./AuditLogService";
import { AuditLogDTO, AuditLogListResponse } from "@yaksha/shared";
import { Card, CardHeader, CardContent, Input, Button, Spinner, Badge } from "../../components/ui";

export function AuditLogViewer() {
  const [logs, setLogs] = useState<AuditLogDTO[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const limit = 20;

  // Filters
  const [actionFilter, setActionFilter] = useState("");
  const [targetTypeFilter, setTargetTypeFilter] = useState("");
  const [actorIdFilter, setActorIdFilter] = useState("");

  const fetchLogs = async () => {
    setIsLoading(true);
    try {
      const response = await AuditLogService.getAuditLogs({
        page,
        limit,
        action: actionFilter || undefined,
        targetType: targetTypeFilter || undefined,
        actorId: actorIdFilter || undefined,
      });
      setLogs(response.data);
      setTotal(response.total);
    } catch (error) {
      console.error("Failed to fetch audit logs", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [page, actionFilter, targetTypeFilter, actorIdFilter]);

  const totalPages = Math.ceil(total / limit);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Audit Logs</h2>
        <p className="text-muted-foreground">View system activity and changes.</p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex gap-4 flex-wrap">
            <Input
              placeholder="Filter by Action (e.g. UPDATE)"
              value={actionFilter}
              onChange={(e) => {
                setActionFilter(e.target.value);
                setPage(1);
              }}
              className="w-full max-w-xs"
            />
            <Input
              placeholder="Filter by Target Type (e.g. FAQ)"
              value={targetTypeFilter}
              onChange={(e) => {
                setTargetTypeFilter(e.target.value);
                setPage(1);
              }}
              className="w-full max-w-xs"
            />
            <Input
              placeholder="Filter by Actor ID"
              value={actorIdFilter}
              onChange={(e) => {
                setActorIdFilter(e.target.value);
                setPage(1);
              }}
              className="w-full max-w-xs"
            />
            <Button variant="outline" onClick={() => {
              setActionFilter("");
              setTargetTypeFilter("");
              setActorIdFilter("");
              setPage(1);
            }}>
              Clear Filters
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 rounded-tl-lg">Date</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Action</th>
                    <th className="px-4 py-3">Target</th>
                    <th className="px-4 py-3 rounded-tr-lg">Changes</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                        No logs found matching your criteria.
                      </td>
                    </tr>
                  ) : (
                    logs.map((log) => (
                      <tr key={log.id} className="border-b border-border hover:bg-muted/30">
                        <td className="px-4 py-3 whitespace-nowrap">
                          {new Date(log.createdAt).toLocaleString()}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <Badge variant={log.actorType === "user" ? "default" : "secondary"}>
                              {log.actorType}
                            </Badge>
                            <span className="font-mono text-xs">{log.actorId}</span>
                          </div>
                        </td>
                        <td className="px-4 py-3 font-medium">
                          {log.action}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold">{log.targetType}</span>
                          <br />
                          <span className="font-mono text-xs text-muted-foreground">{log.targetId}</span>
                        </td>
                        <td className="px-4 py-3">
                          <details className="cursor-pointer text-primary">
                            <summary>View Data</summary>
                            <div className="mt-2 p-2 bg-muted rounded-md text-xs font-mono overflow-auto max-w-sm max-h-32">
                              {log.beforeState && (
                                <div className="mb-2">
                                  <strong>Before:</strong>
                                  <pre>{JSON.stringify(log.beforeState, null, 2)}</pre>
                                </div>
                              )}
                              {log.afterState && (
                                <div>
                                  <strong>After:</strong>
                                  <pre>{JSON.stringify(log.afterState, null, 2)}</pre>
                                </div>
                              )}
                            </div>
                          </details>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!isLoading && totalPages > 1 && (
            <div className="flex items-center justify-between mt-6">
              <span className="text-sm text-muted-foreground">
                Showing {(page - 1) * limit + 1} to {Math.min(page * limit, total)} of {total} entries
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
