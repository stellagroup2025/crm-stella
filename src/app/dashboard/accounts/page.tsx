import { getAccounts } from '@/application/actions/account-actions'
import { columns } from '@/ui/accounts/columns'
import { DataTable } from '@/ui/accounts/data-table'
import { CreateAccountDialog } from '@/ui/accounts/create-account-dialog'

export default async function AccountsPage() {
    const accounts = await getAccounts()

    return (
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight">Accounts</h1>
                <CreateAccountDialog />
            </div>
            {/** Pass [] as default if null, though service returns [] **/}
            <DataTable columns={columns} data={accounts} />
        </div>
    )
}
