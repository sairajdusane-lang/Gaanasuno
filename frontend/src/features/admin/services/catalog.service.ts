import catalogAxiosInstance from "../../../api/catalogAxiosInstance";

export interface CatalogPerson {
    id: number;
    name: string;
    bio: string | null;
    profileImageUrl: string | null;
    roles: string[];
    createdAt: string;
    updatedAt: string;
}

export const searchCatalogPeople = async (
    name: string
): Promise<CatalogPerson[]> => {
    const response = await catalogAxiosInstance.get<CatalogPerson[]>(
        "/api/catalog/people/search",
        {
            params: { name },
        }
    );

    return response.data;
};

export interface CreateCatalogPersonRequest {
    name: string;
    bio?: string;
    profileImageUrl?: string;
    roles: string[];
}

export const createCatalogPerson = async (
    request: CreateCatalogPersonRequest
): Promise<CatalogPerson> => {
    const response = await catalogAxiosInstance.post<CatalogPerson>(
        "/api/catalog/people",
        request
    );

    return response.data;
};