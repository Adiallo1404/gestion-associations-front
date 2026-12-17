/**
 * Generic shape for Spring Data paginated responses.
 */
export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  empty?: boolean;
  numberOfElements?: number;
}

/**
 * Association supporting independent and hierarchical organizations.
 */
export interface Association {
  id: number;
  name: string;
  description?: string | null;
  city?: string | null;
  dateCreation: string;
  referenceCurrency?: string | null;
  parentAssociationId?: number | null;
  parentAssociationName?: string | null;
}

/**
 * Payload for association creation.
 */
export interface AssociationCreateInput {
  name: string;
  description?: string | null;
  city?: string | null;
  referenceCurrency: string;
  parentAssociationId?: number | null;
}

/**
 * Payload for association updates.
 */
export interface AssociationInput {
  name: string;
  description?: string | null;
  city?: string | null;
  referenceCurrency?: string | null;
  parentAssociationId?: number | null;
}

/**
 * Query filters for GET /v1/associations.
 */
export interface AssociationFilter {
  name?: string;
  city?: string;
  dateCreationFrom?: string;
  dateCreationTo?: string;
  parentAssociationId?: number;
}

export type AssociationPage = PageResponse<Association>;