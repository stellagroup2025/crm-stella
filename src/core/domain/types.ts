export type UserRole = 'admin' | 'manager' | 'sales';

export interface User {
    id: string;
    email: string;
    fullName: string | null;
    avatarUrl: string | null;
    role: UserRole;
    createdAt: Date;
}

export interface Account {
    id: string;
    name: string;
    industry: string | null;
    size: string | null;
    website: string | null;
    country: string | null;
    city: string | null;
    status: 'active' | 'churned' | 'prospect';
    assignedTo: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface Contact {
    id: string;
    accountId: string | null;
    firstName: string;
    lastName: string | null;
    email: string | null;
    phone: string | null;
    position: string | null;
    assignedTo: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface Lead {
    id: string;
    firstName: string;
    lastName: string | null;
    companyName: string | null;
    email: string | null;
    phone: string | null;
    status: 'new' | 'contacted' | 'qualified' | 'converted' | 'junk';
    source: string | null;
    assignedTo: string | null;
    convertedAccountId: string | null;
    convertedContactId: string | null;
    createdAt: Date;
}

export interface Deal {
    id: string;
    title: string;
    accountId: string | null;
    stageId: string | null;
    value: number;
    currency: string;
    closeDate: Date | null;
    probability: number | null;
    assignedTo: string | null;
    createdAt: Date;
    updatedAt: Date;
}

export interface DealStage {
    id: string;
    name: string;
    order: number;
    probability: number;
}
