import { AccountRepository } from '@/core/repositories/account-repository'
import { Account } from '@/core/domain/types'

export class AccountService {
    constructor(private accountRepository: AccountRepository) { }

    async getAccounts(query?: string): Promise<Account[]> {
        return this.accountRepository.getAll({ search: query });
    }

    async getAccountById(id: string): Promise<Account | null> {
        return this.accountRepository.getById(id);
    }

    async createAccount(data: Omit<Account, 'id' | 'createdAt' | 'updatedAt' | 'assignedTo'>): Promise<Account> {
        // Business logic validations could go here
        return this.accountRepository.create(data);
    }

    async updateAccount(id: string, data: Partial<Account>): Promise<Account> {
        return this.accountRepository.update(id, data);
    }
}
