import { getDeals, getStages } from '@/application/actions/deal-actions'
import { KanbanBoard } from '@/ui/deals/kanban-board'
import { CreateDealDialog } from '@/ui/deals/create-deal-dialog'

export default async function DealsPage() {
    const deals = await getDeals()
    const stages = await getStages()

    return (
        <div className="flex flex-col gap-4 h-full">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight">Deals Workflow</h1>
                <CreateDealDialog stages={stages} />
            </div>
            <KanbanBoard initialDeals={deals} stages={stages} />
        </div>
    )
}
