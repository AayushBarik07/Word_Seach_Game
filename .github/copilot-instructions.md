# Word Search Game - Development Instructions

This is a React-based Word Search Game built with Vite and Tailwind CSS.

## Project Overview

- **Framework**: React with Vite
- **Styling**: Tailwind CSS
- **Components**: Functional components with React Hooks
- **Game Logic**: Custom word placement and selection algorithms

## Development Workflow

### Setup

1. Install dependencies: `npm install`
2. Start dev server: `npm run dev`
3. Open `http://localhost:5173` in your browser

### Project Structure

```
src/
├── components/
│   ├── WordGrid.jsx      - Displays the grid and handles selection
│   ├── WordList.jsx      - Shows words to find with progress
│   └── GameBoard.jsx     - Main game orchestrator
├── utils/
│   └── generateGrid.js   - Grid generation and word placement logic
└── App.jsx               - Root component
```

## Features

- Responsive grid-based word search game
- Mouse drag selection for finding words
- Word highlighting on grid
- Found words tracking with checkmarks
- Game completion detection
- Modern Tailwind CSS UI
- Support for horizontal, vertical, and diagonal word placement

## How to Play

1. A 12x12 grid of letters appears
2. Words are hidden horizontally, vertically, or diagonally
3. Click and drag to select letters
4. When a valid word is found, it's marked with a checkmark
5. Find all words to complete the game

## Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
