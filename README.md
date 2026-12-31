# ft_transcendence

**The final exam of 42: a 3D Pong with everything a real website needs.**

42 Urduliz · 2025 – 2026 · In a group, with [Nerea Gastanaga](https://www.linkedin.com/in/nereagastanagaartetxe/) and [Uxue](https://www.linkedin.com/in/uxueml/) · TypeScript, Fastify, SQLite, Docker · In Spanish, Basque and English

![A match of 3D Pong inside a page that looks like a code editor](.github/cover.webp)

## The last project

At 42 everything ends in ft_transcendence. The brief asks for a Pong on the web and, around it, everything a real product would have:
users, statistics, tournaments, security, and starting up with a single command.

## What you can do

- Play in 3D, two or four people on the same keyboard.
- Play against an AI, or set up a tournament with its bracket.
- Look at your matches and statistics.

## Try it

You only need [Docker](https://docs.docker.com/get-started/get-docker/): Docker Desktop on Windows and macOS, or Docker Engine on Linux.

```bash
git clone https://github.com/enekomb/ft_transcendence.git
cd ft_transcendence
docker compose up
```

The first time it takes a few minutes. Then open <https://localhost:8443/transcendence/>. The browser warns about the certificate
because it is created on your own computer: that is expected. `docker compose down -v` deletes everything.

## How it fits together

Everything before it comes together here. The server is an API built with Fastify, data goes to SQLite and NGINX shares out the
traffic over HTTPS, all of it in containers, as in [Inception](https://github.com/enekomb/inception).

| Container | What it does |
|---|---|
| `nginx` | Receives every request over HTTPS and sends it to the API or the client |
| `frontend` | Serves the client: TypeScript without a framework, Vite and Babylon.js |
| `backend` | API made with Fastify: players, matches and statistics |
| `database` | Creates the SQLite database the first time and ends |

The four kinds of Pong share the same code. `rules.ts` says what changes between them, `rally.ts` moves the ball and the paddles, `match.ts` keeps the score, and only `courtScene.ts` draws in 3D. That is why the game can be tested without a browser.

The API answers errors with a code, such as `invalidNickname`, and the client shows its text in the current language.

## Music

The three songs are original and have no recordings or samples: `frontend/music/scores.ts` has the notes and `composeMusic.ts` calculates every sound. To make them again, with Node.js 22.18 or later and FFmpeg:

```sh
cd frontend
node music/composeMusic.ts /tmp
ffmpeg -i /tmp/night-shift.wav -b:a 128k public/assets/music/night-shift.mp3
```

## Working on it

`make help` lists the commands. `make test` runs the tests of the API and of the game: it needs Node.js 22.18 or later.

To work on the client with instant reloading, start the API (`npm start` in `backend`, with the variables `JWT_KEY` and
`DATABASE_FILE`) and run `npm run dev` in `frontend`.

## The code

```
backend/source/     API: one file for each group of routes
database/           Tables of the database
frontend/music/      Scores of the music, and the program that turns them into sound
frontend/src/
  i18n/             Current language and every text of the application
  layout/           Frame of the page: explorer, search, settings and terminal
  pong/             The game
  tournament/       Pairings, rounds and winners
  views/            The rest of the pages
nginx/              Proxy
```

---

After handing it in I have gone over it with the help of AI (Claude Code). If you are at 42, read it to
understand it, but write your own: that is what the project is for.

[MIT](LICENSE) · Eneko Muñoz Bordona, with Nerea Gastanaga and Uxue
