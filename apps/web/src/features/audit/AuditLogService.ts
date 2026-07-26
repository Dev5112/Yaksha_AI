import api from "../../lib/axios";
import { AuditLogListResponse, AuditLogQuery } from "@yaksha/shared";

export const AuditLogService = {
  getAuditLogs: async (params: AuditLogQuery): Promise<AuditLogListResponse> => {
    const { data } = await api.get<AuditLogListResponse>("/audit", { params });
    return data;
  },
};
