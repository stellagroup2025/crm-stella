'use server'

import { SupabaseAccountRepository } from '@/infrastructure/repositories/supabase-account-repository'
import { AccountService } from '@/application/services/account-service'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { z } from 'zod'

// Schema for validation
const accountSchema = z.object({
    name: z.string().min(2),
    industry: z.string().optional(),
    website: z.string().url().optional().or(z.literal('')),
    status: z.enum(['active', 'churned', 'prospect']).default('active'),
})

// Use Factory or Dependency Injection container in real app. For MVP, instantiate here.
const getService = () => {
    const repo = new SupabaseAccountRepository();
    return new AccountService(repo);
}

export async function getAccounts(query?: string) {
    const service = getService();
    return await service.getAccounts(query);
}

export async function createAccount(formData: FormData) {
    const rawData = {
        name: formData.get('name'),
        industry: formData.get('industry'),
        website: formData.get('website'),
        status: formData.get('status') || 'active',
    }

    // Validate
    const validatedFields = accountSchema.safeParse(rawData)

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
        }
    }

    const service = getService();
    try {
        await service.createAccount(validatedFields.data as any); // Cast needed due to types mismatch in Optional vs Null
    } catch (e) {
        return {
            message: 'Failed to create account',
        }
    }

    revalidatePath('/dashboard/accounts')
    return { success: true }
}
