import type { Board as BoardType } from '../types/index'
import { Column } from './Column'

interface BoardProps {
  board: BoardType
}

export function Board({ board }: BoardProps) {
  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-200 px-6 py-4 shadow-sm">
        <h1 className="text-3xl font-bold text-gray-900">Kanban Board</h1>
      </header>
      <main className="flex-1 overflow-x-auto p-6">
        <div className="flex gap-6 h-fit">
          {board.columns.map((column) => (
            <Column key={column.id} column={column} cards={board.cards} />
          ))}
        </div>
      </main>
    </div>
  )
}
