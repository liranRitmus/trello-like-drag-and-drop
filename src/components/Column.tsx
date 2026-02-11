import { useState, useRef, useEffect } from 'react'
import { useDroppable } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import type { Column as ColumnType, Card as CardType, ColumnAccent } from '../types/index'
import { Card } from './Card'

interface ColumnProps {
  column: ColumnType
  cards: Record<string, CardType>
  accent: ColumnAccent
  onAddCard?: (columnId: string, title: string, description?: string) => void
  onDeleteCard?: (cardId: string) => void
  onDeleteColumn?: (columnId: string) => void
}

const ACCENT_STYLES: Record<ColumnAccent, {
  strip: string
  badge: string
  badgeText: string
  ring: string
  icon: string
}> = {
  todo: {
    strip: 'bg-gradient-to-r from-indigo-500 to-indigo-400',
    badge: 'bg-indigo-50 ring-1 ring-indigo-200/60',
    badgeText: 'text-indigo-700',
    ring: 'focus:ring-indigo-400',
    icon: 'text-indigo-400',
  },
  progress: {
    strip: 'bg-gradient-to-r from-amber-500 to-amber-400',
    badge: 'bg-amber-50 ring-1 ring-amber-200/60',
    badgeText: 'text-amber-700',
    ring: 'focus:ring-amber-400',
    icon: 'text-amber-400',
  },
  done: {
    strip: 'bg-gradient-to-r from-emerald-500 to-emerald-400',
    badge: 'bg-emerald-50 ring-1 ring-emerald-200/60',
    badgeText: 'text-emerald-700',
    ring: 'focus:ring-emerald-400',
    icon: 'text-emerald-400',
  },
}

export function Column({ column, cards, accent, onAddCard, onDeleteCard, onDeleteColumn }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
  })

  const [isAddingCard, setIsAddingCard] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const titleInputRef = useRef<HTMLInputElement>(null)

  const styles = ACCENT_STYLES[accent]

  useEffect(() => {
    if (isAddingCard && titleInputRef.current) {
      titleInputRef.current.focus()
    }
  }, [isAddingCard])

  const handleAddCard = () => {
    if (title.trim() && !isSubmitting) {
      setIsSubmitting(true)
      onAddCard?.(column.id, title.trim(), description.trim() || undefined)
      setTimeout(() => {
        setTitle('')
        setDescription('')
        setIsAddingCard(false)
        setIsSubmitting(false)
      }, 150)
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

  const handleDeleteColumn = () => {
    const confirmed = window.confirm(
      `Delete column "${column.title}" and its ${column.cardIds.length} card${column.cardIds.length !== 1 ? 's' : ''}?`
    )
    if (confirmed) {
      onDeleteColumn?.(column.id)
    }
  }

  const isEmpty = column.cardIds.length === 0

  return (
    <div
      ref={setNodeRef}
      className={`
        board-column column-enter animate-fade-in-up
        flex-shrink-0 w-80 rounded-xl overflow-hidden
        bg-white/60 backdrop-blur-sm
        border border-slate-200/60
        shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.02)]
        transition-all duration-200
        ${isOver ? 'ring-2 ring-slate-300/60 shadow-md scale-[1.01]' : ''}
      `}
    >
      {/* Accent strip */}
      <div className={`h-1 ${styles.strip}`} />

      <div className="p-4">
        {/* Column header */}
        <div className="group flex items-center justify-between mb-4">
          <h2 className="font-semibold text-slate-800 text-sm tracking-wide uppercase">
            {column.title}
          </h2>
          <div className="flex items-center gap-2">
            <span className={`
              inline-flex items-center justify-center
              min-w-[1.5rem] h-6 px-2
              text-xs font-semibold rounded-full
              ${styles.badge} ${styles.badgeText}
            `}>
              {column.cardIds.length}
            </span>
            <button
              onClick={handleDeleteColumn}
              className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg opacity-0 group-hover:opacity-100 transition-all duration-200"
              title="Delete column"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>

        {/* Cards */}
        <SortableContext
          items={column.cardIds}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2.5 min-h-[2rem]">
            {column.cardIds.map((cardId) => (
              <Card
                key={cardId}
                card={cards[cardId]}
                accent={accent}
                onDelete={onDeleteCard}
              />
            ))}
          </div>
        </SortableContext>

        {/* Empty state */}
        {isEmpty && !isAddingCard && (
          <div className="empty-state-pattern rounded-lg py-8 flex flex-col items-center justify-center">
            <div className={`w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mb-2 ${styles.icon}`}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
            </div>
            <p className="text-xs text-slate-400">No cards yet</p>
          </div>
        )}

        {/* Add card form */}
        {isAddingCard ? (
          <div className="mt-3 animate-slide-down bg-white rounded-lg p-3 space-y-2.5 border border-slate-200 shadow-sm">
            <input
              ref={titleInputRef}
              type="text"
              placeholder="Card title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              className={`w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 ${styles.ring} focus:border-transparent transition-shadow`}
            />
            <textarea
              placeholder="Description (optional)..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              onKeyDown={handleKeyDown}
              className={`w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 ${styles.ring} focus:border-transparent resize-none h-16 transition-shadow`}
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddCard}
                disabled={isSubmitting || !title.trim()}
                className={`
                  flex-1 px-3 py-1.5 text-sm font-medium text-white rounded-lg
                  ${accent === 'todo' ? 'bg-indigo-500 hover:bg-indigo-600' : ''}
                  ${accent === 'progress' ? 'bg-amber-500 hover:bg-amber-600' : ''}
                  ${accent === 'done' ? 'bg-emerald-500 hover:bg-emerald-600' : ''}
                  transition-colors shadow-sm
                  disabled:opacity-60 disabled:cursor-not-allowed
                  flex items-center justify-center gap-1.5
                `}
              >
                {isSubmitting ? (
                  <>
                    <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Adding...
                  </>
                ) : (
                  'Add Card'
                )}
              </button>
              <button
                onClick={handleCancel}
                className="flex-1 px-3 py-1.5 text-sm font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={() => setIsAddingCard(true)}
            className="w-full mt-3 px-4 py-2.5 text-sm font-medium text-slate-500 bg-slate-50 rounded-lg hover:bg-slate-100 hover:text-slate-700 transition-all flex items-center justify-center gap-1.5 border border-transparent hover:border-slate-200"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            <span>Add card</span>
          </button>
        )}
      </div>
    </div>
  )
}
