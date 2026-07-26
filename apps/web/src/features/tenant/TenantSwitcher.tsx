import React, { useState } from "react";
import { ChevronDown, Building2, Briefcase, Plus } from "lucide-react";
import { useTenant } from "./TenantContext";
import { cn } from "@/lib/utils";

export function TenantSwitcher({ collapsed }: { collapsed?: boolean }) {
  const {
    activeOrganizationId,
    activeWorkspaceId,
    setActiveOrganizationId,
    setActiveWorkspaceId,
    organizations,
    workspaces,
    isLoading
  } = useTenant();

  const [isOpen, setIsOpen] = useState(false);

  const orgList = Array.isArray(organizations) ? organizations : [];
  const wsList = Array.isArray(workspaces) ? workspaces : [];

  const activeOrg = orgList.find((o) => o.id === activeOrganizationId);
  const activeWorkspace = wsList.find((w) => w.id === activeWorkspaceId);

  if (isLoading && orgList.length === 0) {
    return (
      <div className="h-14 flex items-center justify-center">
        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (orgList.length === 0) {
    return (
      <div className="p-3 text-sm text-muted-foreground text-center">
        {!collapsed && "No organizations"}
      </div>
    );
  }

  return (
    <div className="relative p-2 border-b border-border">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "w-full flex items-center gap-2 p-2 rounded-xl transition-colors",
          "hover:bg-accent hover:text-foreground",
          isOpen ? "bg-accent" : ""
        )}
      >
        <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
          <Building2 className="w-4 h-4" />
        </div>
        {!collapsed && (
          <>
            <div className="flex-1 text-left min-w-0">
              <div className="text-sm font-medium truncate">
                {activeOrg?.name || "Select Organization"}
              </div>
              <div className="text-xs text-muted-foreground truncate">
                {activeWorkspace?.name || "Select Workspace"}
              </div>
            </div>
            <ChevronDown className="w-4 h-4 text-muted-foreground" />
          </>
        )}
      </button>

      {isOpen && !collapsed && (
        <div className="absolute top-full left-2 right-2 mt-1 bg-card border border-border rounded-xl shadow-lg shadow-black/5 p-2 z-50 flex flex-col gap-1 max-h-64 overflow-y-auto">
          <div className="text-xs font-semibold text-muted-foreground px-2 py-1 uppercase tracking-wider">
            Organizations
          </div>
          {orgList.map((org) => (
            <button
              key={org.id}
              onClick={() => {
                setActiveOrganizationId(org.id);
                setIsOpen(false);
              }}
              className={cn(
                "flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm text-left transition-colors",
                activeOrganizationId === org.id
                  ? "bg-primary/10 text-primary font-medium"
                  : "hover:bg-accent text-foreground"
              )}
            >
              <Building2 className="w-4 h-4 opacity-70" />
              <span className="truncate">{org.name}</span>
            </button>
          ))}

          {wsList.length > 0 && activeOrganizationId && (
            <>
              <div className="w-full h-px bg-border my-1" />
              <div className="text-xs font-semibold text-muted-foreground px-2 py-1 uppercase tracking-wider">
                Workspaces
              </div>
              {wsList.map((workspace) => (
                <button
                  key={workspace.id}
                  onClick={() => {
                    setActiveWorkspaceId(workspace.id);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "flex items-center gap-2 px-2 py-1.5 rounded-lg text-sm text-left transition-colors",
                    activeWorkspaceId === workspace.id
                      ? "bg-primary/10 text-primary font-medium"
                      : "hover:bg-accent text-foreground"
                  )}
                >
                  <Briefcase className="w-4 h-4 opacity-70" />
                  <span className="truncate">{workspace.name}</span>
                </button>
              ))}
            </>
          )}
        </div>
      )}
    </div>
  );
}
