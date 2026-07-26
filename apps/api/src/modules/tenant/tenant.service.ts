import Organization from "../../models/Organization";
import Workspace from "../../models/Workspace";
import OrganizationMember, { OrganizationRole } from "../../models/OrganizationMember";
import { User } from "../../models/User";
import { Types } from "mongoose";
import { AppError } from "../../middleware/errorHandler";

export class TenantService {
  static async createOrganization(userId: string, data: { name: string; slug: string }) {
    const existingOrg = await Organization.findOne({ slug: data.slug });
    if (existingOrg) throw new AppError(400, "Organization slug already in use");

    const org = await Organization.create(data);
    await OrganizationMember.create({
      organizationId: org._id,
      userId,
      role: OrganizationRole.OWNER,
    });
    
    return org;
  }

  static async getUserOrganizations(userId: string) {
    const memberships = await OrganizationMember.find({ userId }).populate("organizationId");
    return memberships.map((m: any) => m.organizationId);
  }

  static async createWorkspace(orgId: string, data: { name: string; slug: string; description?: string }) {
    const existing = await Workspace.findOne({ organizationId: orgId, slug: data.slug });
    if (existing) throw new AppError(400, "Workspace slug already in use in this organization");

    const workspace = await Workspace.create({ ...data, organizationId: orgId });
    return workspace;
  }

  static async getWorkspaces(orgId: string) {
    return Workspace.find({ organizationId: orgId });
  }

  static async inviteMember(orgId: string, inviterId: string, email: string, role: OrganizationRole) {
    // Check if inviter is owner/admin
    const inviterMember = await OrganizationMember.findOne({ organizationId: orgId, userId: inviterId });
    if (!inviterMember || (inviterMember.role !== OrganizationRole.OWNER && inviterMember.role !== OrganizationRole.ADMIN)) {
      throw new AppError(403, "Not authorized to invite members");
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      throw new AppError(404, "User not found. They must sign up first."); // In a real app, send an invite email
    }

    const existingMember = await OrganizationMember.findOne({ organizationId: orgId, userId: user._id });
    if (existingMember) throw new AppError(400, "User is already a member of this organization");

    return OrganizationMember.create({
      organizationId: orgId,
      userId: user._id,
      role,
    });
  }

  static async getMembers(orgId: string) {
    return OrganizationMember.find({ organizationId: orgId }).populate("userId", "name email avatarUrl");
  }
}
