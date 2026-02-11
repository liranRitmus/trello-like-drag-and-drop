import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import type { Card as CardType, ColumnAccent } from '../types/index'

interface CardProps {
  card: CardType
  accent?: ColumnAccent
  onDelete?: (cardId: string) => void
}

const CARD_ACCENT_CLASS: Record<ColumnAccent, string> = {
  todo: 'card-accent-todo',
  progress: 'card-accent-progress',
  done: 'card-accent-done',
}

export function Card({ card, accent = 'todo', onDelete }: CardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: card.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition: transition
      ? transition.replace(
          /(\d+)ms/,
          '250ms cubic-bezier(0.25, 1, 0.5, 1)'
        )
      : undefined,
  }

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation()
    onDelete?.(card.id)
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`
        group rounded-lg p-3.5
        transition-all duration-200 ease-out
        relative
        ${isDragging
          ? 'bg-slate-100/80 border-2 border-dashed border-slate-300 shadow-none'
          : `bg-white ${CARD_ACCENT_CLASS[accent]}
             shadow-[0_1px_3px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)]
             hover:shadow-[0_4px_12px_rgba(0,0,0,0.08),0_2px_4px_rgba(0,0,0,0.04)]
             hover:-translate-y-0.5
             cursor-grab active:cursor-grabbing`
        }
      `}
    >
      {isDragging ? (
        <div className="h-6" />
      ) : (
        <>
          {onDelete && (
            <button
              onClick={handleDelete}
              className="
                absolute top-2 right-2
                w-6 h-6 rounded-md
                flex items-center justify-center
                opacity-0 group-hover:opacity-100
                bg-transparent hover:bg-red-50
                text-slate-300 hover:text-red-500
                transition-all duration-150
              "
              title="Delete card"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          )}
          <h3 className="font-medium text-sm text-slate-800 leading-snug pr-6">{card.title}</h3>
          {card.description && (
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed line-clamp-2">{card.description}</p>
          )}
        </>
      )}
    </div>
  )
}
