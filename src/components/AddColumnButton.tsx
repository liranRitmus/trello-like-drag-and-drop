import { useState, useRef, useEffect } from 'react'

interface AddColumnButtonProps {
  onAddColumn: (title: string) => void
}

export function AddColumnButton({ onAddColumn }: AddColumnButtonProps) {
  const [isAdding, setIsAdding] = useState(false)
  const [title, setTitle] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const titleInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (isAdding && titleInputRef.current) {
      titleInputRef.current.focus()
    }
  }, [isAdding])

  const handleAddColumn = () => {
    if (title.trim() && !isSubmitting) {
      setIsSubmitting(true)
      onAddColumn(title.trim())
      setTimeout(() => {
        setTitle('')
        setIsAdding(false)
        setIsSubmitting(false)
      }, 150)
    }
  }

  const handleCancel = () => {
    setTitle('')
    setIsAdding(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAddColumn()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  if (isAdding) {
    return (
      <div className="flex-shrink-0 w-80 rounded-xl overflow-hidden bg-white/60 backdrop-blur-sm border border-slate-200/60 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.02)] animate-fade-in-up">
        <div className="h-1 bg-gradient-to-r from-slate-400 to-slate-300" />
        <div className="p-4">
          <div className="animate-slide-down bg-white rounded-lg p-3 space-y-2.5 border border-slate-200 shadow-sm">
            <input
              ref={titleInputRef}
              type="text"
              placeholder="Column title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-slate-400 focus:border-transparent transition-shadow"
            />
            <div className="flex gap-2">
              <button
                onClick={handleAddColumn}
                disabled={isSubmitting || !title.trim()}
                className="flex-1 px-3 py-1.5 text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 rounded-lg transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-1.5"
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
                  'Add Column'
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
        </div>
      </div>
    )
  }

  return (
    <button
      onClick={() => setIsAdding(true)}
      className="flex-shrink-0 w-80 h-fit rounded-xl bg-white/40 backdrop-blur-sm border border-slate-200/60 hover:border-slate-300/60 shadow-[0_1px_3px_rgba(0,0,0,0.04),0_1px_2px_rgba(0,0,0,0.02)] hover:shadow-md transition-all duration-200 p-4"
    >
      <div className="flex flex-col items-center justify-center gap-2.5 text-slate-500 hover:text-slate-700 transition-colors">
        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
        </svg>
        <span className="text-sm font-medium">Add Column</span>
      </div>
    </button>
  )
}
