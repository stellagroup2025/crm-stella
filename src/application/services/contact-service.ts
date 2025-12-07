import { Contact } from '@/core/domain/types'
import { createClient } from '@/infrastructure/supabase/server'

// Repository Interface
export interface ContactRepository {
    getAll(filter?: any): Promise<Contact[]>;
    create(contact: Omit<Contact, 'id' | 'createdAt' | 'updatedAt' | 'assignedTo'>): Promise<Contact>;
}

// Supabase Implementation
export class SupabaseContactRepository implements ContactRepository {
    async getAll(filter?: any): Promise<Contact[]> {
        const supabase = await createClient()
        let query = supabase.from('contacts').select('*')
        if (filter?.search) {
            query = query.ilike('first_name', `%${filter.search}%`) // Simplified search
        }
        const { data, error } = await query
        if (error) throw error
        return data.map(this.mapToDomain)
    }

    async create(contact: any): Promise<Contact> {
        const supabase = await createClient()
        const { data, error } = await supabase.from('contacts').insert(contact).select().single()
        if (error) throw error
        return this.mapToDomain(data)
    }

    private mapToDomain(row: any): Contact {
        return {
            id: row.id,
            accountId: row.account_id,
            firstName: row.first_name,
            lastName: row.last_name,
            email: row.email,
            phone: row.phone,
            position: row.position,
            assignedTo: row.assigned_to,
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at),
        }
    }
}

// Service
export class ContactService {
    constructor(private repo: ContactRepository) { }
    async getContacts(query?: string) { return this.repo.getAll({ search: query }) }
    async createContact(data: any) { return this.repo.create(data) }
}
