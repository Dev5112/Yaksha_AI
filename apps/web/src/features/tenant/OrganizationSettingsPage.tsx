import { useState } from "react";
import { useTenant } from "./TenantContext";
import { useCreateOrganization, useCreateWorkspace, useInviteMember, useMembers } from "./useTenant";
import { Button, Input } from "@/components/ui/index";
import { UserRole, OrganizationRole } from "@yaksha/shared";
import { Building2, Briefcase, Users, Plus, Mail } from "lucide-react";

export function OrganizationSettingsPage() {
  const { activeOrganizationId, organizations, workspaces } = useTenant();
  const createOrg = useCreateOrganization();
  const createWorkspace = useCreateWorkspace();
  const inviteMember = useInviteMember();
  
  const { data: members = [] } = useMembers(activeOrganizationId);

  const [newOrgName, setNewOrgName] = useState("");
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<OrganizationRole>(OrganizationRole.MEMBER);

  const handleCreateOrg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;
    await createOrg.mutateAsync({ name: newOrgName, slug: newOrgName.toLowerCase().replace(/[^a-z0-9]+/g, '-') });
    setNewOrgName("");
  };

  const handleCreateWorkspace = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName.trim() || !activeOrganizationId) return;
    await createWorkspace.mutateAsync({ 
      orgId: activeOrganizationId, 
      data: { name: newWorkspaceName, slug: newWorkspaceName.toLowerCase().replace(/[^a-z0-9]+/g, '-') } 
    });
    setNewWorkspaceName("");
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim() || !activeOrganizationId) return;
    await inviteMember.mutateAsync({
      orgId: activeOrganizationId,
      data: { email: inviteEmail, role: inviteRole }
    });
    setInviteEmail("");
  };

  const activeOrg = organizations.find(o => o.id === activeOrganizationId);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Organization Settings</h1>
          <p className="text-muted-foreground mt-1">Manage your organizations, workspaces, and members.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Orgs & Workspaces */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Building2 className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">Organizations</h2>
            </div>
            
            <form onSubmit={handleCreateOrg} className="flex gap-2 mb-4">
              <Input 
                placeholder="New organization..." 
                value={newOrgName}
                onChange={(e) => setNewOrgName(e.target.value)}
                className="h-9"
              />
              <Button type="submit" size="sm" disabled={createOrg.isPending}>
                <Plus className="w-4 h-4" />
              </Button>
            </form>
            
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {organizations.map(org => (
                <div key={org.id} className="p-3 border border-border rounded-lg flex items-center justify-between group hover:border-primary/50 transition-colors">
                  <span className="font-medium text-sm truncate">{org.name}</span>
                  {activeOrganizationId === org.id && (
                    <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded-full font-medium">Active</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <Briefcase className="w-5 h-5 text-primary" />
              <h2 className="text-lg font-semibold">Workspaces</h2>
            </div>
            
            {!activeOrganizationId ? (
              <p className="text-sm text-muted-foreground">Select an organization first.</p>
            ) : (
              <>
                <form onSubmit={handleCreateWorkspace} className="flex gap-2 mb-4">
                  <Input 
                    placeholder="New workspace..." 
                    value={newWorkspaceName}
                    onChange={(e) => setNewWorkspaceName(e.target.value)}
                    className="h-9"
                  />
                  <Button type="submit" size="sm" disabled={createWorkspace.isPending}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </form>
                
                <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                  {workspaces.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No workspaces yet.</p>
                  ) : (
                    workspaces.map(ws => (
                      <div key={ws.id} className="p-3 border border-border rounded-lg flex items-center justify-between group hover:border-primary/50 transition-colors">
                        <span className="font-medium text-sm truncate">{ws.name}</span>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Column: Members */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-semibold">
                  Members {activeOrg ? `in ${activeOrg.name}` : ''}
                </h2>
              </div>
            </div>

            {!activeOrganizationId ? (
              <p className="text-sm text-muted-foreground">Select an organization first.</p>
            ) : (
              <>
                <form onSubmit={handleInvite} className="flex gap-3 items-end mb-6 bg-accent/50 p-4 rounded-xl border border-border">
                  <div className="flex-1 space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input 
                        type="email"
                        placeholder="colleague@company.com" 
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        className="pl-9 bg-background"
                      />
                    </div>
                  </div>
                  <div className="w-[140px] space-y-1.5">
                    <label className="text-xs font-medium text-muted-foreground">Role</label>
                    <select 
                      className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm"
                      value={inviteRole} 
                      onChange={(e) => setInviteRole(e.target.value as OrganizationRole)}
                    >
                      <option value={OrganizationRole.MEMBER}>Member</option>
                      <option value={OrganizationRole.ADMIN}>Admin</option>
                      <option value={OrganizationRole.OWNER}>Owner</option>
                    </select>
                  </div>
                  <Button type="submit" disabled={inviteMember.isPending}>
                    Invite
                  </Button>
                </form>

                <div className="border border-border rounded-xl overflow-hidden">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-accent/50 text-muted-foreground text-xs uppercase font-medium">
                      <tr>
                        <th className="px-4 py-3">User</th>
                        <th className="px-4 py-3">Role</th>
                        <th className="px-4 py-3">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {members.map(member => (
                        <tr key={member.id} className="hover:bg-accent/30 transition-colors">
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                                {member.user?.name?.[0]?.toUpperCase() || '?'}
                              </div>
                              <div>
                                <div className="font-medium text-foreground">{member.user?.name || 'Unknown'}</div>
                                <div className="text-xs text-muted-foreground">{member.user?.email || 'No email'}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span className="capitalize text-xs font-medium px-2 py-1 bg-accent rounded-full border border-border">
                              {member.role}
                            </span>
                          </td>
                          <td className="px-4 py-3 text-muted-foreground text-xs">
                            {new Date(member.createdAt).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                      {members.length === 0 && (
                        <tr>
                          <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                            No members found.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
