export interface Product {
    id?: string;
    ownerId?: string;
    title: string;
    description: string;
    minimalValue: number;
    currentPrice?: number;
    expireDate: string;
    photos: string[];
    status?: string;
}