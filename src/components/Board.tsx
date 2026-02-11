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
import type { Board as BoardType, Card as CardType, Column as ColumnType, ColumnAccent } from '../types/index'
import { Column } from './Column'
import { Card } from './Card'
import { AddColumnButton } from './AddColumnButton'

interface BoardProps {
  board: BoardType
  onBoardChange: (board: BoardType) => void
}

const COLUMN_ACCENTS: Record<string, ColumnAccent> = {
  'column-1': 'todo',
  'column-2': 'progress',
  'column-3': 'done',
}

const ACCENT_ORDER: ColumnAccent[] = ['todo', 'progress', 'done']

function getColumnAccent(columnId: string, index: number): ColumnAccent {
  return COLUMN_ACCENTS[columnId] ?? ACCENT_ORDER[index % ACCENT_ORDER.length]
}

export function Board({ board, onBoardChange }: BoardProps) {
  const [activeCard, setActiveCard] = useState<CardType | null>(null)
  const [activeColumnId, setActiveColumnId] = useState<string | null>(null)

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
    const col = board.columns.find((c) => c.cardIds.includes(cardId))
    setActiveColumnId(col?.id ?? null)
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
    setActiveColumnId(null)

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

  const handleDeleteColumn = (columnId: string) => {
    if (board.columns.length <= 1) {
      return
    }

    const columnToDelete = board.columns.find((col) => col.id === columnId)
    if (!columnToDelete) return

    const cardsToDelete = new Set(columnToDelete.cardIds)

    const newBoard: BoardType = {
      ...board,
      columns: board.columns.filter((col) => col.id !== columnId),
      cards: Object.fromEntries(
        Object.entries(board.cards).filter(([id]) => !cardsToDelete.has(id))
      ),
    }

    onBoardChange(newBoard)
  }

  const handleAddColumn = (title: string) => {
    const newColumnId = crypto.randomUUID()
    const newColumn: ColumnType = {
      id: newColumnId,
      title,
      cardIds: [],
    }

    const newBoard: BoardType = {
      ...board,
      columns: [...board.columns, newColumn],
    }

    onBoardChange(newBoard)
  }

  const activeAccent = activeColumnId
    ? getColumnAccent(activeColumnId, board.columns.findIndex((c) => c.id === activeColumnId))
    : 'todo'

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="h-screen bg-gradient-to-br from-slate-50 via-slate-100 to-slate-50 flex flex-col">
        <header className="board-header bg-white/80 backdrop-blur-md border-b border-slate-200/60 px-8 py-5 shadow-[0_1px_3px_rgba(0,0,0,0.04)]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-sm">
              <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17V7m0 10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h2a2 2 0 012 2m0 10a2 2 0 002 2h2a2 2 0 002-2M9 7a2 2 0 012-2h2a2 2 0 012 2m0 10V7m0 10a2 2 0 002 2h2a2 2 0 002-2V7a2 2 0 00-2-2h-2a2 2 0 00-2 2" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Kanban Board</h1>
          </div>
        </header>
        <main className="board-main flex-1 overflow-x-auto board-scroll p-8">
          <div className="board-columns flex gap-6 h-fit">
            {board.columns.map((column, index) => (
              <Column
                key={column.id}
                column={column}
                cards={board.cards}
                accent={getColumnAccent(column.id, index)}
                onAddCard={handleAddCard}
                onDeleteCard={handleDeleteCard}
                onDeleteColumn={handleDeleteColumn}
              />
            ))}
            <AddColumnButton onAddColumn={handleAddColumn} />
          </div>
        </main>
      </div>
      <DragOverlay dropAnimation={null}>
        {activeCard ? (
          <div className="drag-overlay">
            <Card card={activeCard} accent={activeAccent} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
