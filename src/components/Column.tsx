import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Column as ColumnType, Card as CardType } from '../types/index'
import { Card } from './Card'

interface ColumnProps {
  column: ColumnType
  cards: Record<string, CardType>
}

export function Column({ column, cards }: ColumnProps) {
  const { setNodeRef } = useDroppable({
    id: column.id,
  })

  return (
    <div
      ref={setNodeRef}
      className="flex-shrink-0 w-80 bg-gray-100 rounded-lg p-4"
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-bold text-gray-900">{column.title}</h2>
        <span className="inline-block bg-gray-300 text-gray-700 text-xs font-semibold px-2 py-1 rounded-full">
          {column.cardIds.length}
        </span>
      </div>
      <SortableContext
        items={column.cardIds}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2">
          {column.cardIds.map((cardId) => (
            <Card key={cardId} card={cards[cardId]} />
          ))}
        </div>
      </SortableContext>
    </div>
  )
}
