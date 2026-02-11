import { useLocalStorage } from './hooks/useLocalStorage'
import { seedBoard } from './data/seed'
import { Board } from './components/Board'

export function App() {
  const [board] = useLocalStorage('kanban-board', seedBoard)

  return <Board board={board} />
}
