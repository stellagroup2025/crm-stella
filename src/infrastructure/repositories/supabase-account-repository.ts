import { AccountRepository } from '@/core/repositories/account-repository'
import { Account } from '@/core/domain/types'
import { createClient } from '@/infrastructure/supabase/server'

export class SupabaseAccountRepository implements AccountRepository {
    async getById(id: string): Promise<Account | null> {
        const supabase = await createClient()
        const { data, error } = await supabase
            .from('accounts')
            .select('*')
            .eq('id', id)
            .single()

        if (error) return null;
        return this.mapToDomain(data);
    }

    async getAll(filter?: any): Promise<Account[]> {
        const supabase = await createClient()
        let query = supabase.from('accounts').select('*')
        // Apply filters if needed
        if (filter?.search) {
            query = query.ilike('name', `%${filter.search}%`)
        }
        const { data, error } = await query

        if (error) throw error;
        return data.map(this.mapToDomain);
    }

    async create(account: Omit<Account, 'id' | 'createdAt' | 'updatedAt' | 'assignedTo'>): Promise<Account> {
        const supabase = await createClient()
        const { data, error } = await supabase
            .from('accounts')
            .insert({
                name: account.name,
                industry: account.industry,
                size: account.size,
                website: account.website,
                country: account.country,
                city: account.city,
                status: account.status,
                // assigned_to: Defaults to RLS or trigger, or we set it? 
                // Database defaults assigned_to to null or logic?
                // For MVP, assigned_to is often the creator or explicit.
                // We'll let database handle defaults or trigger for now.
            })
            .select()
            .single()

        if (error) throw error;
        return this.mapToDomain(data);
    }

    async update(id: string, account: Partial<Account>): Promise<Account> {
        const supabase = await createClient()
        const { data, error } = await supabase
            .from('accounts')
            .update({
                ...account,
                updated_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single()

        if (error) throw error;
        return this.mapToDomain(data);
    }

    async delete(id: string): Promise<void> {
        const supabase = await createClient()
        const { error } = await supabase
            .from('accounts')
            .delete()
            .eq('id', id)

        if (error) throw error;
    }

    private mapToDomain(row: any): Account {
        return {
            id: row.id,
            name: row.name,
            industry: row.industry,
            size: row.size,
            website: row.website,
            country: row.country,
            city: row.city,
            status: row.status,
            assignedTo: row.assigned_to,
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at),
        }
    }
}
