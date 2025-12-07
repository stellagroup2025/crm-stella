import { Account } from '@/core/domain/types'

export interface AccountRepository {
    getById(id: string): Promise<Account | null>;
    getAll(filter?: any): Promise<Account[]>;
    create(account: Omit<Account, 'id' | 'createdAt' | 'updatedAt' | 'assignedTo'>): Promise<Account>;
    update(id: string, account: Partial<Account>): Promise<Account>;
    delete(id: string): Promise<void>;
}
