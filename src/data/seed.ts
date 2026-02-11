import type { Board } from '../types/index'

export const seedBoard: Board = {
  columns: [
    {
      id: 'column-1',
      title: 'To Do',
      cardIds: ['card-1', 'card-2', 'card-3']
    },
    {
      id: 'column-2',
      title: 'In Progress',
      cardIds: ['card-4', 'card-5']
    },
    {
      id: 'column-3',
      title: 'Done',
      cardIds: ['card-6']
    }
  ],
  cards: {
    'card-1': {
      id: 'card-1',
      title: 'Set up project structure',
      description: 'Create initial project layout and configuration'
    },
    'card-2': {
      id: 'card-2',
      title: 'Design database schema',
      description: 'Plan data models and relationships'
    },
    'card-3': {
      id: 'card-3',
      title: 'Review API requirements',
      description: 'Understand API specifications and endpoints'
    },
    'card-4': {
      id: 'card-4',
      title: 'Implement authentication',
      description: 'Set up user login and session management'
    },
    'card-5': {
      id: 'card-5',
      title: 'Build dashboard UI',
      description: 'Create main dashboard components and layout'
    },
    'card-6': {
      id: 'card-6',
      title: 'Deploy to staging',
      description: 'Push changes to staging environment'
    }
  }
}
