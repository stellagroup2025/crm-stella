import { getContacts } from '@/application/actions/contact-actions'
import { columns } from '@/ui/contacts/columns'
import { ContactDataTable } from '@/ui/contacts/data-table'

export default async function ContactsPage() {
    const contacts = await getContacts()

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight">Contacts</h1>
            </div>
            <ContactDataTable columns={columns} data={contacts} />
        </div>
    )
}
