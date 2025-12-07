import { AccountService } from '@/application/services/account-service'
import { SupabaseAccountRepository } from '@/infrastructure/repositories/supabase-account-repository'
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/card'
import { Badge } from '@/ui/badge'
import { Separator } from '@/ui/separator'

export default async function AccountDetailPage({ params }: { params: { id: string } }) {
    const repo = new SupabaseAccountRepository()
    const service = new AccountService(repo)
    // Await params in Next.js 15+ if needed, Next 14 is sync often but strict types say Promise.
    // Assuming Next 14/15 based on "ultima version estable".
    const { id } = await Promise.resolve(params) // Handle potential promise behavior
    const account = await service.getAccountById(id)

    if (!account) {
        return <div>Account not found</div>
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">{account.name}</h1>
                <Badge variant={account.status === 'active' ? 'default' : 'secondary'} className="text-md px-4 py-1">
                    {account.status}
                </Badge>
            </div>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                        <CardTitle>Company Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <div>
                            <span className="font-semibold text-gray-500">Industry:</span> {account.industry || 'N/A'}
                        </div>
                        <div>
                            <span className="font-semibold text-gray-500">Size:</span> {account.size || 'N/A'}
                        </div>
                        <div>
                            <span className="font-semibold text-gray-500">Website:</span> <a href={account.website || '#'} className="text-blue-500 hover:underline">{account.website || 'N/A'}</a>
                        </div>
                        <div>
                            <span className="font-semibold text-gray-500">Location:</span> {account.city}, {account.country}
                        </div>
                    </CardContent>
                </Card>

                {/** Placeholder for Related Contacts **/}
                <Card>
                    <CardHeader>
                        <CardTitle>Contacts</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Contact list would appear here.</p>
                    </CardContent>
                </Card>

                {/** Placeholder for Notes **/}
                <Card>
                    <CardHeader>
                        <CardTitle>Notes</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">Notes would appear here.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}
