import { useState, useRef, useEffect } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Column as ColumnType, Card as CardType } from '../types/index'
import { Card } from './Card'

interface ColumnProps {
  column: ColumnType
  cards: Record<string, CardType>
  onAddCard?: (columnId: string, title: string, description?: string) => void
  onDeleteCard?: (cardId: string) => void
}

export function Column({ column, cards, onAddCard, onDeleteCard }: ColumnProps) {
  const { setNodeRef } = useDroppable({
    id: column.id,
  })

  const [isAddingCard, setIsAddingCard] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const titleInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isAddingCard && titleInputRef.current) {
      titleInputRef.current.focus()
    }
  }, [isAddingCard])

  const handleAddCard = () => {
    if (title.trim()) {
      onAddCard?.(column.id, title.trim(), description.trim() || undefined)
      setTitle('')
      setDescription('')
      setIsAddingCard(false)
    }
  }

  const handleCancel = () => {
    setTitle('')
    setDescription('')
    setIsAddingCard(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleAddCard()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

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
            <Card
              key={cardId}
              card={cards[cardId]}
              onDelete={onDeleteCard}
            />
          ))}
        </div>
      </SortableContext>

      {isAddingCard ? (
        <div className="mt-3 bg-white rounded-lg p-3 space-y-2 border border-gray-300">
          <input
            ref={titleInputRef}
            type="text"
            placeholder="Card title..."
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full px-2 py-1 text-sm border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <textarea
            placeholder="Description (optional)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full px-2 py-1 text-xs border border-gray-200 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none h-16"
          />
          <div className="flex gap-2">
            <button
              onClick={handleAddCard}
              className="flex-1 px-2 py-1 text-sm font-medium text-white bg-blue-500 rounded hover:bg-blue-600 transition-colors"
            >
              Add
            </button>
            <button
              onClick={handleCancel}
              className="flex-1 px-2 py-1 text-sm font-medium text-gray-700 bg-gray-200 rounded hover:bg-gray-300 transition-colors"
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsAddingCard(true)}
          className="w-full mt-3 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-200 rounded hover:bg-gray-300 transition-colors flex items-center justify-center gap-2"
        >
          <span>+</span>
          <span>Add card</span>
        </button>
      )}
    </div>
  )
}
