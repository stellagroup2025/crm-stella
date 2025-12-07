import { Deal, DealStage } from '@/core/domain/types'
import { createClient } from '@/infrastructure/supabase/server'

// Interfaces
export interface DealRepository {
    getAll(filter?: any): Promise<Deal[]>;
    getStages(): Promise<DealStage[]>;
    create(deal: Omit<Deal, 'id' | 'createdAt' | 'updatedAt' | 'assignedTo'>): Promise<Deal>;
    update(id: string, deal: Partial<Deal>): Promise<Deal>;
    updateStage(id: string, stageId: string): Promise<Deal>;
}

// Implementation
export class SupabaseDealRepository implements DealRepository {
    async getAll(filter?: any): Promise<Deal[]> {
        const supabase = await createClient()
        // Join with stages if needed, or just sort by them
        const { data, error } = await supabase.from('deals').select('*').order('created_at', { ascending: false })
        if (error) throw error
        return data.map(this.mapToDomain)
    }

    async getStages(): Promise<DealStage[]> {
        const supabase = await createClient()
        const { data, error } = await supabase.from('deal_stages').select('*').order('order')
        if (error) throw error
        return data as DealStage[]
    }

    async create(deal: any): Promise<Deal> {
        const supabase = await createClient()
        const { data, error } = await supabase.from('deals').insert(deal).select().single()
        if (error) throw error
        return this.mapToDomain(data)
    }

    async update(id: string, deal: Partial<Deal>): Promise<Deal> {
        const supabase = await createClient()
        const { data, error } = await supabase.from('deals').update({
            ...deal,
            updated_at: new Date().toISOString()
        }).eq('id', id).select().single()
        if (error) throw error
        return this.mapToDomain(data)
    }

    async updateStage(id: string, stageId: string): Promise<Deal> {
        const supabase = await createClient()
        const { data, error } = await supabase.from('deals').update({
            stage_id: stageId,
            updated_at: new Date().toISOString()
        }).eq('id', id).select().single()
        if (error) throw error
        return this.mapToDomain(data)
    }

    private mapToDomain(row: any): Deal {
        return {
            id: row.id,
            title: row.title,
            accountId: row.account_id,
            stageId: row.stage_id,
            value: row.value,
            currency: row.currency,
            closeDate: row.close_date ? new Date(row.close_date) : null,
            probability: row.probability,
            assignedTo: row.assigned_to,
            createdAt: new Date(row.created_at),
            updatedAt: new Date(row.updated_at),
        }
    }
}

// Service
export class DealService {
    constructor(private repo: DealRepository) { }
    async getDeals() { return this.repo.getAll() }
    async getStages() { return this.repo.getStages() }
    async createDeal(data: any) { return this.repo.create(data) }
    async updateDealStage(id: string, stageId: string) { return this.repo.updateStage(id, stageId) }
}
