'use client'

import React, { useState } from 'react'
import { DndContext, DragOverlay, useDraggable, useDroppable, DragEndEvent } from '@dnd-kit/core'
import { Deal, DealStage } from '@/core/domain/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/ui/card'
import { updateDealStageAction } from '@/application/actions/deal-actions'
import { toast } from 'sonner'
import { Badge } from '@/ui/badge'

interface KanbanBoardProps {
    initialDeals: Deal[]
    stages: DealStage[]
}

export function KanbanBoard({ initialDeals, stages }: KanbanBoardProps) {
    const [deals, setDeals] = useState<Deal[]>(initialDeals)
    const [activeDeal, setActiveDeal] = useState<Deal | null>(null)

    const handleDragStart = (event: any) => {
        const deal = deals.find(d => d.id === event.active.id)
        if (deal) setActiveDeal(deal)
    }

    const handleDragEnd = async (event: DragEndEvent) => {
        const { active, over } = event
        setActiveDeal(null)

        if (!over) return

        const dealId = active.id as string
        const newStageId = over.id as string

        // Optimistic update
        const deal = deals.find((d) => d.id === dealId)
        if (!deal || deal.stageId === newStageId) return

        const oldStageId = deal.stageId
        setDeals((currentDeals) =>
            currentDeals.map((d) =>
                d.id === dealId ? { ...d, stageId: newStageId } : d
            )
        )

        // Server update
        const result = await updateDealStageAction(dealId, newStageId)
        if (result.error) {
            toast.error('Failed to move deal')
            // Revert
            setDeals((currentDeals) =>
                currentDeals.map((d) =>
                    d.id === dealId ? { ...d, stageId: oldStageId } : d
                )
            )
        }
    }

    return (
        <DndContext onDragEnd={handleDragEnd} onDragStart={handleDragStart}>
            <div className="flex bg-gray-100 p-4 rounded-lg overflow-x-auto h-[calc(100vh-120px)] gap-4">
                {stages.map((stage) => (
                    <KanbanColumn key={stage.id} stage={stage} deals={deals.filter(d => d.stageId === stage.id)} />
                ))}
            </div>
            <DragOverlay>
                {activeDeal ? <DealCard deal={activeDeal} /> : null}
            </DragOverlay>
        </DndContext>
    )
}

function KanbanColumn({ stage, deals }: { stage: DealStage; deals: Deal[] }) {
    const { setNodeRef } = useDroppable({
        id: stage.id,
    })

    return (
        <div
            ref={setNodeRef}
            className="flex flex-col w-[300px] min-w-[300px] bg-gray-50/50 rounded-lg border border-gray-200"
        >
            <div className="p-3 font-semibold border-b bg-white rounded-t-lg flex justify-between items-center">
                {stage.name}
                <Badge variant="secondary">{deals.length}</Badge>
            </div>
            <div className="flex-1 p-2 space-y-2 overflow-y-auto min-h-[100px]">
                {deals.map((deal) => (
                    <DraggableDealCard key={deal.id} deal={deal} />
                ))}
            </div>
        </div>
    )
}

function DraggableDealCard({ deal }: { deal: Deal }) {
    const { attributes, listeners, setNodeRef, transform } = useDraggable({
        id: deal.id,
    })

    const style = transform ? {
        transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    } : undefined;

    return (
        <div ref={setNodeRef} style={style} {...listeners} {...attributes}>
            <DealCard deal={deal} />
        </div>
    )
}

function DealCard({ deal }: { deal: Deal }) {
    return (
        <Card className="cursor-grab hover:shadow-md transition-shadow">
            <CardHeader className="p-3 pb-0">
                <CardTitle className="text-sm font-medium">{deal.title}</CardTitle>
            </CardHeader>
            <CardContent className="p-3 pt-2 text-xs text-muted-foreground">
                <div className="flex justify-between mt-2">
                    <span className="font-bold text-gray-900">${deal.value.toLocaleString()}</span>
                </div>
            </CardContent>
        </Card>
    )
}
