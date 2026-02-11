import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragOverEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import type { Board as BoardType, Card as CardType } from '../types/index'
import { Column } from './Column'
import { Card } from './Card'

interface BoardProps {
  board: BoardType
  onBoardChange: (board: BoardType) => void
}

export function Board({ board, onBoardChange }: BoardProps) {
  const [activeCard, setActiveCard] = useState<CardType | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  )

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event
    const cardId = active.id as string
    setActiveCard(board.cards[cardId] || null)
  }

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event

    if (!over) return

    const activeCardId = active.id as string
    const overItemId = over.id as string

    const activeColumn = board.columns.find((col) =>
      col.cardIds.includes(activeCardId)
    )
    const overColumn = board.columns.find((col) =>
      col.cardIds.includes(overItemId)
    )

    if (!activeColumn || !overColumn) return

    if (activeColumn.id === overColumn.id) return

    const newBoard = {
      ...board,
      columns: board.columns.map((col) => {
        if (col.id === activeColumn.id) {
          return {
            ...col,
            cardIds: col.cardIds.filter((id) => id !== activeCardId),
          }
        }
        if (col.id === overColumn.id) {
          const overIndex = col.cardIds.indexOf(overItemId)
          const newCardIds = [...col.cardIds]
          newCardIds.splice(overIndex + 1, 0, activeCardId)
          return {
            ...col,
            cardIds: newCardIds,
          }
        }
        return col
      }),
    }

    onBoardChange(newBoard)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveCard(null)

    if (!over) return

    const activeCardId = active.id as string
    const overItemId = over.id as string

    if (activeCardId === overItemId) return

    const activeColumn = board.columns.find((col) =>
      col.cardIds.includes(activeCardId)
    )

    if (!activeColumn) return

    const activeIndex = activeColumn.cardIds.indexOf(activeCardId)
    const overIndex = activeColumn.cardIds.indexOf(overItemId)

    if (activeIndex === overIndex) return

    const newBoard = {
      ...board,
      columns: board.columns.map((col) => {
        if (col.id === activeColumn.id) {
          return {
            ...col,
            cardIds: arrayMove(col.cardIds, activeIndex, overIndex),
          }
        }
        return col
      }),
    }

    onBoardChange(newBoard)
  }

  const handleAddCard = (columnId: string, title: string, description?: string) => {
    const newCardId = crypto.randomUUID()
    const newCard: CardType = {
      id: newCardId,
      title,
      description,
    }

    const newBoard: BoardType = {
      ...board,
      cards: { ...board.cards, [newCardId]: newCard },
      columns: board.columns.map((col) =>
        col.id === columnId
          ? { ...col, cardIds: [...col.cardIds, newCardId] }
          : col
      ),
    }

    onBoardChange(newBoard)
  }

  const handleDeleteCard = (cardId: string) => {
    const newBoard: BoardType = {
      ...board,
      cards: Object.fromEntries(
        Object.entries(board.cards).filter(([id]) => id !== cardId)
      ),
      columns: board.columns.map((col) => ({
        ...col,
        cardIds: col.cardIds.filter((id) => id !== cardId),
      })),
    }

    onBoardChange(newBoard)
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="h-screen bg-gray-50 flex flex-col">
        <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
          <h1 className="text-3xl font-bold text-gray-900">Kanban Board</h1>
        </header>
        <main className="flex-1 overflow-x-auto p-6">
          <div className="flex gap-6 h-fit">
            {board.columns.map((column) => (
              <Column
                key={column.id}
                column={column}
                cards={board.cards}
                onAddCard={handleAddCard}
                onDeleteCard={handleDeleteCard}
              />
            ))}
          </div>
        </main>
      </div>
      <DragOverlay>
        {activeCard ? <Card card={activeCard} /> : null}
      </DragOverlay>
    </DndContext>
  )
}
