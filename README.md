# Brain Racers (Node.js)

A racing game where YOUR BRAIN drives the car:
- Maths race: solve calculations; the faster you answer, the bigger the speed boost.
- Typing race: type the shown word; every correct letter speeds you up.
- Solo (vs 3 computer cars) or Multiplayer (2-4 friends, live).

## Run on your computer
    npm install
    npm start
Open http://localhost:3000

## Play with friends
Choose "Play with friends" > "Create a new room", then press "Copy" and send the link.
Friends can also press "Join" and type your room code. The first player in the room is the host and picks Maths or Typing, then everyone races with the same questions.

## Deploy on Render
1. Put these files in a GitHub repo (server.js and package.json at the top level).
2. Render > New > Web Service > connect the repo.
3. Build command: npm install    Start command: npm start
4. Open your onrender.com URL. Free services sleep when idle; first load can take ~30-60 s.

## Files
- server.js          relay server (serves public/index.html + WebSocket sync)
- public/index.html  the whole game
- render.yaml        Render settings
