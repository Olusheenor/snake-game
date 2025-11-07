# Classic Snake (JavaScript)

Simple classic Snake game written in plain HTML/CSS/JavaScript. Open `index.html` in your browser to play.

Features
- Arrow keys or WASD to move
- Score and high score saved to localStorage
- Speed increases slightly as you collect food
- Start and Restart buttons

How to run
1. Open `snake-game/index.html` in your browser (double-click or 'Open File').
2. Click Start and use arrow keys or WASD to play.

Optional: run a local server (recommended for some browsers)

In PowerShell you can run:

```powershell
# from inside the `snake-game` folder
python -m http.server 8000
# then open http://localhost:8000 in your browser
```

Notes
- The game ends on wall collision (classic behavior). You can modify `script.js` if you'd like wrap-around behavior.
- File locations:
  - `index.html` - page and UI
  - `style.css` - styling
  - `script.js` - game logic
