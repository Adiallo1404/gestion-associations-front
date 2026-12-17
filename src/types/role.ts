export type Permission =
  | "USER_CREATE"
  | "USER_READ"
  | "USER_UPDATE"
  | "USER_DELETE"
  | "ASSOCIATION_CREATE"
  | "ASSOCIATION_READ"
  | "ASSOCIATION_UPDATE"
  | "ASSOCIATION_DELETE"
  | "MEMBER_READ"
  | "MEMBER_CREATE"
  | "MEMBER_UPDATE"
  | "MEMBER_DELETE"
  | "PERSONAL_PROFILE_READ"
  | "PERSONAL_STATISTICS_READ"
  | "PERSONAL_CONTRIBUTION_READ"
  | "CONTRIBUTION_READ"
  | "CONTRIBUTION_CREATE"
  | "CONTRIBUTION_UPDATE"
  | "CONTRIBUTION_DELETE"
  | "UNPAID_MEMBER_READ"
  | "PROJECT_READ"
  | "PROJECT_CREATE"
  | "PROJECT_UPDATE"
  | "PROJECT_DELETE"
  | "PROJECT_EXPENSE_READ"
  | "ASSOCIATION_STATISTICS_READ"
  | "ASSOCIATION_ANALYSIS"
  | "ASSOCIATION_FINANCIAL_READ"
  | "GENERAL_REMINDER_SEND"
  | "PAYMENT_REMINDER_SEND"
  | "AI_CHAT";

export const PERMISSION_OPTIONS: Permission[] = [
  "USER_CREATE",
  "USER_READ",
  "USER_UPDATE",
  "USER_DELETE",
  "ASSOCIATION_CREATE",
  "ASSOCIATION_READ",
  "ASSOCIATION_UPDATE",
  "ASSOCIATION_DELETE",
  "MEMBER_READ",
  "MEMBER_CREATE",
  "MEMBER_UPDATE",
  "MEMBER_DELETE",
  "PERSONAL_PROFILE_READ",
  "PERSONAL_STATISTICS_READ",
  "PERSONAL_CONTRIBUTION_READ",
  "CONTRIBUTION_READ",
  "CONTRIBUTION_CREATE",
  "CONTRIBUTION_UPDATE",
  "CONTRIBUTION_DELETE",
  "UNPAID_MEMBER_READ",
  "PROJECT_READ",
  "PROJECT_CREATE",
  "PROJECT_UPDATE",
  "PROJECT_DELETE",
  "PROJECT_EXPENSE_READ",
  "ASSOCIATION_STATISTICS_READ",
  "ASSOCIATION_ANALYSIS",
  "ASSOCIATION_FINANCIAL_READ",
  "GENERAL_REMINDER_SEND",
  "PAYMENT_REMINDER_SEND",
  "AI_CHAT",
];

export const PERMISSION_LABELS: Record<Permission, string> = {
  USER_CREATE: "Créer un utilisateur",
  USER_READ: "Lire un utilisateur",
  USER_UPDATE: "Modifier un utilisateur",
  USER_DELETE: "Supprimer un utilisateur",

  ASSOCIATION_CREATE: "Créer une association",
  ASSOCIATION_READ: "Lire une association",
  ASSOCIATION_UPDATE: "Modifier une association",
  ASSOCIATION_DELETE: "Supprimer une association",
  MEMBER_READ: "Member read",
  MEMBER_CREATE: "Member create",
  MEMBER_UPDATE: "Member update",
  MEMBER_DELETE: "Member delete",
  PERSONAL_PROFILE_READ: "Personal profile read",
  PERSONAL_STATISTICS_READ: "Personal statistics read",
  PERSONAL_CONTRIBUTION_READ: "Personal contribution read",
  CONTRIBUTION_READ: "Contribution read",
  CONTRIBUTION_CREATE: "Contribution create",
  CONTRIBUTION_UPDATE: "Contribution update",
  CONTRIBUTION_DELETE: "Contribution delete",
  UNPAID_MEMBER_READ: "Unpaid member read",
  PROJECT_READ: "Project read",
  PROJECT_CREATE: "Project create",
  PROJECT_UPDATE: "Project update",
  PROJECT_DELETE: "Project delete",
  PROJECT_EXPENSE_READ: "Project expense read",
  ASSOCIATION_STATISTICS_READ: "Association statistics read",
  ASSOCIATION_ANALYSIS: "Association analysis",
  ASSOCIATION_FINANCIAL_READ: "Association financial read",
  GENERAL_REMINDER_SEND: "General reminder send",
  PAYMENT_REMINDER_SEND: "Payment reminder send",
  AI_CHAT: "Ai chat",
};

export interface RoleDto {
  id?: number;
  name: string;
  description?: string;
  externalReference?: string;
  permissions?: Permission[];
  creationDate?: string;
  modificationDate?: string;
}

// Alias for create operations
export type CreateRoleRequest = Omit<RoleDto, 'id' | 'creationDate' | 'modificationDate'>

// Alias for update operations
export type UpdateRoleRequest = Partial<CreateRoleRequest>

// Filter shape for role list queries
export interface RoleFilter {
  name?: string
  permissions?: Permission[]
  page?: number
  size?: number
  sort?: string | string[]
}

export interface RolePageResponse {
  content: RoleDto[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  empty?: boolean;
}