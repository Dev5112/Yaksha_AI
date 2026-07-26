import React, { createContext, useContext, useState, useEffect } from "react";
import { OrganizationDTO, WorkspaceDTO } from "@yaksha/shared";
import { useOrganizations, useWorkspaces } from "./useTenant";
import { useAuth } from "../auth/AuthContext";

interface TenantContextValue {
  activeOrganizationId: string | null;
  activeWorkspaceId: string | null;
  setActiveOrganizationId: (id: string | null) => void;
  setActiveWorkspaceId: (id: string | null) => void;
  organizations: OrganizationDTO[];
  workspaces: WorkspaceDTO[];
  isLoading: boolean;
}

const TenantContext = createContext<TenantContextValue | undefined>(undefined);

export function TenantProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  
  const [activeOrganizationId, setActiveOrganizationIdState] = useState<string | null>(() => 
    localStorage.getItem("activeOrganizationId")
  );
  
  const [activeWorkspaceId, setActiveWorkspaceIdState] = useState<string | null>(() => 
    localStorage.getItem("activeWorkspaceId")
  );

  const setActiveOrganizationId = (id: string | null) => {
    setActiveOrganizationIdState(id);
    if (id) {
      localStorage.setItem("activeOrganizationId", id);
    } else {
      localStorage.removeItem("activeOrganizationId");
    }
    // Reset workspace when org changes
    setActiveWorkspaceId(null);
  };

  const setActiveWorkspaceId = (id: string | null) => {
    setActiveWorkspaceIdState(id);
    if (id) {
      localStorage.setItem("activeWorkspaceId", id);
    } else {
      localStorage.removeItem("activeWorkspaceId");
    }
  };

  const { data: rawOrgs, isLoading: isOrgsLoading } = useOrganizations();
  const { data: rawWorkspaces, isLoading: isWorkspacesLoading } = useWorkspaces(activeOrganizationId);

  const organizations: OrganizationDTO[] = Array.isArray(rawOrgs) ? rawOrgs : [];
  const workspaces: WorkspaceDTO[] = Array.isArray(rawWorkspaces) ? rawWorkspaces : [];

  // Auto-select first org if none selected
  useEffect(() => {
    if (!activeOrganizationId && organizations.length > 0) {
      setActiveOrganizationId(organizations[0].id);
    }
  }, [activeOrganizationId, organizations]);

  // Auto-select first workspace if none selected
  useEffect(() => {
    if (activeOrganizationId && !activeWorkspaceId && workspaces.length > 0) {
      setActiveWorkspaceId(workspaces[0].id);
    }
  }, [activeOrganizationId, activeWorkspaceId, workspaces]);

  // Clear context on logout
  useEffect(() => {
    if (!user) {
      setActiveOrganizationId(null);
      setActiveWorkspaceId(null);
    }
  }, [user]);

  const value = {
    activeOrganizationId,
    activeWorkspaceId,
    setActiveOrganizationId,
    setActiveWorkspaceId,
    organizations,
    workspaces,
    isLoading: isOrgsLoading || isWorkspacesLoading,
  };

  return (
    <TenantContext.Provider value={value}>
      {children}
    </TenantContext.Provider>
  );
}

export function useTenant() {
  const context = useContext(TenantContext);
  if (context === undefined) {
    throw new Error("useTenant must be used within a TenantProvider");
  }
  return context;
}
