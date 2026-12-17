import api from "./axiosConfig";
import type {
  Association,
  AssociationFilter,
  AssociationInput,
  AssociationCreateInput,
  AssociationPage,
} from "../types/association";

const BASE_URL = "/v1/associations";

/**
 * Fetch a paginated list of associations.
 */
export async function getAssociations(
  filters: AssociationFilter = {},
  page = 0,
  size = 10,
  sort?: string | string[]
): Promise<AssociationPage> {
  const response = await api.get<AssociationPage>(BASE_URL, {
    params: {
      ...filters,
      page,
      size,
      sort,
    },
  });

  return response.data;
}

/**
 * Fetch all accessible associations using server-side pagination.
 */
export async function getAllAssociations(
  filters: AssociationFilter = {}
): Promise<Association[]> {
  const associations: Association[] = [];
  let page = 0;

  while (true) {
    const data = await getAssociations(
      filters,
      page,
      100,
      "id,asc"
    );

    associations.push(...data.content);

    if (
      data.last ||
      data.content.length === 0 ||
      page + 1 >= data.totalPages
    ) {
      break;
    }

    page++;
  }

  return associations;
}

/**
 * Fetch a single association by ID.
 */
export async function getAssociationById(
  id: number
): Promise<Association> {
  const response = await api.get<Association>(
    `${BASE_URL}/${id}`
  );

  return response.data;
}

/**
 * Create an independent association or a section.
 */
export async function createAssociation(
  payload: AssociationCreateInput
): Promise<Association> {
  const response = await api.post<Association>(
    BASE_URL,
    payload
  );

  return response.data;
}

/**
 * Update an existing association.
 */
export async function updateAssociation(
  id: number,
  payload: AssociationInput
): Promise<Association> {
  const response = await api.put<Association>(
    `${BASE_URL}/${id}`,
    payload
  );

  return response.data;
}

/**
 * Delete an association.
 */
export async function deleteAssociation(
  id: number
): Promise<void> {
  await api.delete<void>(`${BASE_URL}/${id}`);
}

export const associationService = {
  getAssociations,
  getAllAssociations,
  getAssociationById,
  createAssociation,
  updateAssociation,
  deleteAssociation,
};