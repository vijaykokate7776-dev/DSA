# Wormsurve – Worm Survival

A browser-based DSA activity demonstrating the Queue (FIFO) data structure.

## Requirements
- Visual Studio Code
- Google Chrome, Microsoft Edge, or another modern browser

No packages or installations are required.

## Run the game
1. Extract the project ZIP.
2. Open the `Wormsurve` folder in VS Code.
3. Open `index.html` in your browser.
   - Recommended: install the **Live Server** extension in VS Code.
   - Right-click `index.html` and select **Open with Live Server**.

## Controls
- Arrow keys or W A S D: move
- Space: pause / resume
- Restart: reset the game

## Queue implementation
The `Queue` class in `game.js` stores worm segments from oldest to newest:
- `enqueue(next)` adds the new head at the rear.
- `dequeue()` removes the oldest segment from the front.
- If food is not eaten, one segment is dequeued after enqueueing, so length stays constant.
- If food is eaten, no segment is dequeued, so the worm grows.
- When the head hits a wall or boundary, the oldest segment is dequeued.

The status panel shows the queue from FRONT (oldest segment) to REAR (head).
