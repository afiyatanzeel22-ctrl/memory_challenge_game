# memory_challenge_game
An interactive brain-training web game featuring Memory Card Matching, Colour Sequence, and Number Recall challenges, with multiple difficulty levels, score tracking, timers, and a responsive UI.

🧠 **MindBloom – Memory Challenge**

Train your brain, sharpen your focus, and test your memory!

MindBloom is an interactive browser-based memory game designed to make brain training fun through three exciting challenges: Memory Match, Colour Sequence, and Number Recall.
# MindBloom – Memory Challenge

A responsive browser-based brain-training game with three mini-games:
- **Memory Match:** Find matching emoji pairs.
- **Colour Sequence:** Watch and repeat an increasingly long colour pattern.
- **Number Recall:** Memorise a number before it disappears.

## Built with
HTML5, CSS3 and vanilla JavaScript. LocalStorage saves the best score on the current browser.

## Run locally
1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Choose a game mode and start playing.

No package installation or build step is required.

## Deploy with GitHub Pages
1. Push the project files to a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**.
4. Select `main` and `/ (root)`, then save.
5. Wait for GitHub Pages to publish the site.

## Project structure
```text
memory-challenge-game/
├── index.html
├── style.css
├── script.js
├── assets/
│   └── sounds/
└── README.md
```

## Notes
- Scores and personal best are stored in browser LocalStorage.
- This is a front-end project; the best score is local to each browser and is not a shared online leaderboard.
- The Google Fonts import requires an internet connection; system fonts will be used if unavailable.

## License
MIT
