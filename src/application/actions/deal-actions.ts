'use server'

import { SupabaseDealRepository, DealService } from '@/application/services/deal-service'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const dealSchema = z.object({
    title: z.string().min(2),
    value: z.coerce.number().min(0), // coerce because formData is string
    stageId: z.string().uuid(),
    accountId: z.string().uuid().optional(),
})

const getService = () => new DealService(new SupabaseDealRepository())

export async function getDeals() {
    return await getService().getDeals()
}

export async function getStages() {
    return await getService().getStages()
}

export async function updateDealStageAction(dealId: string, stageId: string) {
    try {
        await getService().updateDealStage(dealId, stageId)
        revalidatePath('/dashboard/deals')
        return { success: true }
    } catch (e) {
        return { error: 'Failed to update stage' }
    }
}

export async function createDeal(formData: FormData) {
    const raw = {
        title: formData.get('title'),
        value: formData.get('value'),
        stageId: formData.get('stageId'),
        accountId: formData.get('accountId'),
    }

    const val = dealSchema.safeParse(raw)
    if (!val.success) return { errors: val.error.flatten().fieldErrors }

    try {
        await getService().createDeal({
            ...val.data,
            currency: 'USD', // Default
            probability: 50, // Default or logic based on stage
        })
        revalidatePath('/dashboard/deals')
        return { success: true }
    } catch (e) {
        return { message: 'Failed to create deal' }
    }
}
