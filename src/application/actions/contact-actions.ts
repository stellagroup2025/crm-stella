'use server'

import { SupabaseContactRepository, ContactService } from '@/application/services/contact-service'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'

const contactSchema = z.object({
    firstName: z.string().min(2),
    lastName: z.string().optional(),
    email: z.string().email().optional().or(z.literal('')),
    phone: z.string().optional(),
    position: z.string().optional(),
    accountId: z.string().optional(),
})

const getService = () => new ContactService(new SupabaseContactRepository())

export async function getContacts(query?: string) {
    return await getService().getContacts(query)
}

export async function createContact(formData: FormData) {
    const raw = {
        firstName: formData.get('firstName'),
        lastName: formData.get('lastName'),
        email: formData.get('email'),
        phone: formData.get('phone'),
        position: formData.get('position'),
    }

    const val = contactSchema.safeParse(raw);
    if (!val.success) return { errors: val.error.flatten().fieldErrors }

    try {
        await getService().createContact({
            ...val.data,
            accountId: null, // Basic MVP, can link to account logic later
        })
        revalidatePath('/dashboard/contacts')
        return { success: true }
    } catch (e) {
        return { message: 'Failed to create contact' }
    }
}
