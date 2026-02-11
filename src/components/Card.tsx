import type { Card as CardType } from '../types/index'

interface CardProps {
  card: CardType
}

export function Card({ card }: CardProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm p-4 mb-3 hover:shadow-md transition-shadow cursor-grab active:cursor-grabbing">
      <h3 className="font-semibold text-sm text-gray-900 mb-1">{card.title}</h3>
      {card.description && (
        <p className="text-xs text-gray-600 line-clamp-2">{card.description}</p>
      )}
    </div>
  )
}
