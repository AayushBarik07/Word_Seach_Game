# Word Search Game 🔍

A modern, responsive Word Search Game built with React, Vite, and Tailwind CSS.

## Features

✨ **Interactive Gameplay**

- Click and drag to select letters
- Words can be found horizontally, vertical, or diagonally
- Visual feedback on selected letters
- Found words are highlighted on the grid

🎨 **Modern UI**

- Clean, responsive design with Tailwind CSS
- Gradient background
- Smooth animations and transitions
- Mobile-friendly layout

⚡ **Performance**

- Built with Vite for fast development and production bundling
- React functional components with Hooks
- Optimized re-renders

🎮 **Game Features**

- 12x12 letter grid
- 10 words to find
- Progress tracking
- Game completion detection
- New Game button to play again

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Installation

1. Clone or navigate to the project directory:

```bash
cd "Word Search Game"
```

2. Install dependencies:

```bash
npm install
```

3. Start the development server:

```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## Available Scripts

- `npm run dev` - Start the development server with hot reload
- `npm run build` - Build the project for production
- `npm run preview` - Preview the production build locally

## Project Structure

```
src/
├── components/
│   ├── WordGrid.jsx      # Main game grid with selection logic
│   ├── WordList.jsx      # Word list display with progress
│   └── GameBoard.jsx     # Game orchestrator component
├── utils/
│   └── generateGrid.js   # Grid generation and word placement
├── App.jsx               # Root application component
├── App.css               # Application styles (minimal)
└── index.css             # Global styles (Tailwind directives)
```

## How to Play

1. When you load the game, a 12x12 grid of letters appears
2. The word list shows you which words to find
3. Click and drag across the grid to select letters
4. Words can run:
   - Left to right (horizontal)
   - Top to bottom (vertical)
   - Diagonally in any direction
5. When you select a valid word, it will be:
   - Marked as found in the word list
   - Highlighted in green on the grid
6. Find all words to complete the game!

## Technical Details

### Technologies

- **React** - UI library for building interactive components
- **Vite** - Modern build tool for development and production
- **Tailwind CSS** - Utility-first CSS framework
- **PostCSS** - CSS transformation tool
- **Autoprefixer** - Adds vendor prefixes automatically

### Word Placement Algorithm

The game uses a custom algorithm to:

1. Generate an empty grid
2. Place words in random positions
3. Check for valid placement (within bounds, no conflicts)
4. Fill remaining cells with random letters
5. Maintain a record of word positions for validation

### Selection Detection

The game detects valid selections by:

1. Capturing start and end positions of mouse drag
2. Calculating the direction (horizontal, vertical, or diagonal)
3. Extracting letters along the selection path
4. Matching against the list of placed words

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Future Enhancements

- Difficulty levels (easy, medium, hard)
- Custom word lists
- Timer/score system
- Multiplayer support
- Word statistics and analytics
- Dark mode
- Sound effects

## License

MIT

## Author

Created with ❤️ using React and Vite
