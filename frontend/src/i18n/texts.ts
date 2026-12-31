// Every text of the application, in Spanish, Basque and English.
import { type Message, translate } from "./language.ts";

export const TEXTS = {
  app: {
    title: {
      es: "ft_transcendence · Pong 3D",
      eu: "ft_transcendence · Pong 3D",
      en: "ft_transcendence · 3D Pong",
    },
    skipToContent: { es: "Saltar al contenido", eu: "Edukira joan", en: "Skip to content" },
    language: { es: "Idioma", eu: "Hizkuntza", en: "Language" },
    close: { es: "Cerrar", eu: "Itxi", en: "Close" },
  },
  workbench: {
    tools: { es: "Herramientas", eu: "Tresnak", en: "Tools" },
    explorer: { es: "Explorador", eu: "Arakatzailea", en: "Explorer" },
    search: { es: "Buscar", eu: "Bilatu", en: "Search" },
    searchExample: {
      es: "Buscar juegos y páginas…",
      eu: "Bilatu jokoak eta orriak…",
      en: "Search games and pages…",
    },
    noResults: { es: "Sin resultados", eu: "Emaitzarik ez", en: "No results" },
    settings: { es: "Ajustes", eu: "Ezarpenak", en: "Settings" },
    signOut: { es: "Cerrar sesión", eu: "Saioa itxi", en: "Sign out" },
    confirmSignOut: {
      es: "¿Cerrar sesión? La próxima vez empezarás con un jugador nuevo.",
      eu: "Saioa itxi? Hurrengoan jokalari berri batekin hasiko zara.",
      en: "Sign out? Next time you will start with a new player.",
    },
    terminal: { es: "Terminal", eu: "Terminala", en: "Terminal" },
    playFolder: { es: "jugar", eu: "jokatu", en: "play" },
  },
  files: {
    instructions: { es: "instrucciones.txt", eu: "argibideak.txt", en: "instructions.txt" },
    home: { es: "inicio.ts", eu: "hasiera.ts", en: "home.ts" },
    statistics: { es: "estadisticas.ts", eu: "estatistikak.ts", en: "statistics.ts" },
    machine: { es: "contra-la-maquina.ts", eu: "makinaren-aurka.ts", en: "against-the-machine.ts" },
    duel: { es: "duelo.ts", eu: "dueloa.ts", en: "duel.ts" },
    fourPlayers: { es: "cuatro-jugadores.ts", eu: "lau-jokalari.ts", en: "four-players.ts" },
    ticTacToe: { es: "tres-en-raya.ts", eu: "hiru-marran.ts", en: "tic-tac-toe.ts" },
    tournament: { es: "torneo.ts", eu: "txapelketa.ts", en: "tournament.ts" },
  },
  instructions: {
    title: { es: "Instrucciones", eu: "Argibideak", en: "Instructions" },
    summary: {
      es: "Un editor de código que en realidad es una sala de juegos: varias formas de jugar al Pong en una sola página.",
      eu: "Kode-editore bat, benetan joko-aretoa dena: Pongean jokatzeko hainbat modu orri bakarrean.",
      en: "A code editor that is really an arcade: several ways to play Pong on a single page.",
    },
    howToStart: { es: "Cómo empezar", eu: "Nola hasi", en: "How to start" },
    steps: [
      {
        es: "Elige un juego en el explorador o en el inicio.",
        eu: "Aukeratu joko bat arakatzailean edo hasieran.",
        en: "Choose a game in the explorer or on the home page.",
      },
      {
        es: "Apunta a los demás jugadores: todos jugáis en este mismo equipo.",
        eu: "Gehitu gainerako jokalariak: denok gailu honetan bertan jokatzen duzue.",
        en: "Add the other players: everyone plays on this same device.",
      },
      {
        es: "Empieza la partida. Gana quien llegue antes a 3 puntos.",
        eu: "Hasi partida. 3 puntura lehenengo iristen denak irabazten du.",
        en: "Start the match. The first to reach 3 points wins.",
      },
    ],
    footer: { es: "Hecho en 42 Urduliz", eu: "42 Urdulizen egina", en: "Made at 42 Urduliz" },
  },
  signIn: {
    title: { es: "Entrar a jugar", eu: "Sartu jokatzera", en: "Sign in to play" },
    introduction: {
      es: "Elige un apodo para jugar y guardar tus estadísticas. No hace falta contraseña.",
      eu: "Aukeratu ezizen bat jokatzeko eta zure estatistikak gordetzeko. Ez da pasahitzik behar.",
      en: "Choose a nickname to play and keep your statistics. No password needed.",
    },
    submit: { es: "Entrar", eu: "Sartu", en: "Sign in" },
  },
  players: {
    nickname: { es: "Apodo", eu: "Ezizena", en: "Nickname" },
    player: { es: "Jugador {number}", eu: "{number}. jokalaria", en: "Player {number}" },
    add: { es: "Añadir jugador", eu: "Jokalaria gehitu", en: "Add player" },
    change: { es: "Cambiar jugador", eu: "Jokalaria aldatu", en: "Change player" },
    remove: { es: "Quitar a {nickname}", eu: "Kendu {nickname}", en: "Remove {nickname}" },
    machine: { es: "Máquina", eu: "Makina", en: "Machine" },
    threeRivals: { es: "Tres rivales", eu: "Hiru aurkari", en: "Three rivals" },
    startMatch: { es: "Empezar partida", eu: "Hasi partida", en: "Start match" },
    waiting: {
      es: "Podrás empezar cuando estén todos los jugadores.",
      eu: "Jokalari guztiak daudenean hasi ahal izango zara.",
      en: "You can start once every player is here.",
    },
    ready: { es: "Todo listo para jugar.", eu: "Dena prest jokatzeko.", en: "Everything is ready to play." },
  },
  home: {
    title: { es: "¡A jugar!", eu: "Jokatzera!", en: "Let’s play!" },
    introduction: {
      es: "Elige un juego para empezar.",
      eu: "Aukeratu joko bat hasteko.",
      en: "Choose a game to start.",
    },
  },
  games: {
    machine: {
      title: { es: "Contra la máquina", eu: "Makinaren aurka", en: "Against the machine" },
      description: {
        es: "Tú solo contra un rival con tres dificultades.",
        eu: "Zu bakarrik, hiru zailtasun dituen aurkari baten aurka.",
        en: "On your own against a rival with three difficulties.",
      },
    },
    duel: {
      title: { es: "Duelo", eu: "Dueloa", en: "Duel" },
      description: {
        es: "Dos jugadores con las reglas clásicas del Pong.",
        eu: "Bi jokalari, Pongaren arau klasikoekin.",
        en: "Two players with the classic rules of Pong.",
      },
    },
    fourPlayers: {
      title: { es: "Cuatro jugadores", eu: "Lau jokalari", en: "Four players" },
      description: {
        es: "Todos contra todos: el punto es para quien tocó la bola el último.",
        eu: "Denak denen aurka: puntua pilota azkena ukitu duenarentzat da.",
        en: "Everyone for themselves: the point goes to the last one who hit the ball.",
      },
    },
    tournament: {
      title: { es: "Torneo", eu: "Txapelketa", en: "Tournament" },
      description: {
        es: "Eliminatorias de 3 a 12 jugadores.",
        eu: "Kanporaketak, 3 eta 12 jokalari artean.",
        en: "Knockout rounds for 3 to 12 players.",
      },
    },
    ticTacToe: {
      title: { es: "Tres en raya", eu: "Hiru marran", en: "Tic-tac-toe" },
      description: {
        es: "Para descansar del Pong: gana quien piense mejor.",
        eu: "Pongetik atseden hartzeko: hobeto pentsatzen duenak irabazten du.",
        en: "A break from Pong: the best thinker wins.",
      },
    },
    statistics: {
      title: { es: "Tus estadísticas", eu: "Zure estatistikak", en: "Your statistics" },
      description: {
        es: "Tus victorias, tus rachas y tus últimas partidas.",
        eu: "Zure garaipenak, boladak eta azken partidak.",
        en: "Your wins, your streaks and your latest matches.",
      },
    },
  },
  difficulty: {
    choose: { es: "Elige la dificultad", eu: "Aukeratu zailtasuna", en: "Choose the difficulty" },
    easy: { es: "Fácil", eu: "Erraza", en: "Easy" },
    normal: { es: "Normal", eu: "Normala", en: "Normal" },
    hard: { es: "Difícil", eu: "Zaila", en: "Hard" },
    easyDescription: {
      es: "Bola lenta y un rival que tarda en reaccionar.",
      eu: "Pilota motela eta erreakzionatzeko denbora behar duen aurkaria.",
      en: "A slow ball and a rival who takes time to react.",
    },
    normalDescription: {
      es: "Equilibrada, para una partida de verdad.",
      eu: "Orekatua, benetako partida baterako.",
      en: "Balanced, for a proper match.",
    },
    hardDescription: {
      es: "Bola rápida y un rival con muchos reflejos.",
      eu: "Pilota azkarra eta erreflexu handiko aurkaria.",
      en: "A fast ball and a rival with quick reflexes.",
    },
  },
  match: {
    exit: { es: "Salir", eu: "Irten", en: "Exit" },
    changeBackground: { es: "Cambiar el fondo", eu: "Atzeko planoa aldatu", en: "Change the background" },
    board: { es: "Pista de juego", eu: "Joko-zelaia", en: "Court" },
    clickToStart: {
      es: "Pulsa la pista o la barra espaciadora para empezar",
      eu: "Sakatu zelaia edo zuriune-barra hasteko",
      en: "Press the court or the space bar to start",
    },
    clickToContinue: {
      es: "Pulsa la pista o la barra espaciadora para seguir",
      eu: "Sakatu zelaia edo zuriune-barra jarraitzeko",
      en: "Press the court or the space bar to continue",
    },
    clickToRepeat: {
      es: "Pulsa la pista o la barra espaciadora para jugar otra",
      eu: "Sakatu zelaia edo zuriune-barra beste bat jokatzeko",
      en: "Press the court or the space bar to play again",
    },
    backToTournament: {
      es: "Volviendo al torneo…",
      eu: "Txapelketara itzultzen…",
      en: "Back to the tournament…",
    },
    paused: { es: "Pausa", eu: "Pausa", en: "Paused" },
    go: { es: "¡Ya!", eu: "Aurrera!", en: "Go!" },
    victory: { es: "¡Has ganado! 🏆", eu: "Irabazi duzu! 🏆", en: "You win! 🏆" },
    defeat: { es: "Has perdido", eu: "Galdu duzu", en: "You lose" },
    winner: { es: "¡Gana {nickname}! 🏆", eu: "Irabazlea: {nickname}! 🏆", en: "{nickname} wins! 🏆" },
    machineHelp: {
      es: "W: subir · S: bajar · Espacio: pausa. En el móvil, toca la mitad de arriba o la de abajo.",
      eu: "W: gora · S: behera · Zuriunea: pausa. Mugikorrean, ukitu goiko edo beheko erdia.",
      en: "W: up · S: down · Space: pause. On a phone, touch the top or the bottom half.",
    },
    duelHelp: {
      es: "{first}: W y S · {second}: I y K · Espacio: pausa. En el móvil, toca arriba o abajo en tu lado.",
      eu: "{first}: W eta S · {second}: I eta K · Zuriunea: pausa. Mugikorrean, ukitu goian edo behean zure aldean.",
      en: "{first}: W and S · {second}: I and K · Space: pause. On a phone, touch the top or bottom of your side.",
    },
    fourPlayersHelp: {
      es: "{first}: W y S · {second}: I y K · {third}: C y V · {fourth}: L y Ñ · Espacio: pausa",
      eu: "{first}: W eta S · {second}: I eta K · {third}: C eta V · {fourth}: L eta Ñ · Zuriunea: pausa",
      en: "{first}: W and S · {second}: I and K · {third}: C and V · {fourth}: L and ; (Ñ) · Space: pause",
    },
    keyboardOnly: {
      es: "Este juego necesita un teclado: sois cuatro a la vez.",
      eu: "Joko honek teklatua behar du: lau zarete aldi berean.",
      en: "This game needs a keyboard: four people play at once.",
    },
  },
  ticTacToe: {
    cell: { es: "Casilla {number}", eu: "{number}. laukia", en: "Square {number}" },
    turn: {
      es: "Turno de {nickname} ({mark})",
      eu: "{nickname} jokalariaren txanda ({mark})",
      en: "{nickname}’s turn ({mark})",
    },
    draw: { es: "¡Empate!", eu: "Berdinketa!", en: "It’s a draw!" },
    again: { es: "Jugar otra", eu: "Beste bat jokatu", en: "Play again" },
  },
  tournament: {
    start: { es: "Empezar torneo", eu: "Hasi txapelketa", en: "Start tournament" },
    restart: { es: "Empezar de cero", eu: "Hasi berriro", en: "Start over" },
    count: {
      es: "Jugadores: {count} de {max} (mínimo {min})",
      eu: "Jokalariak: {count} / {max} (gutxienez {min})",
      en: "Players: {count} of {max} (at least {min})",
    },
    round: { es: "Ronda {number}", eu: "{number}. kanporaketa", en: "Round {number}" },
    match: {
      es: "Ronda {round} · Partida {match} de {total}",
      eu: "{round}. kanporaketa · {match}. partida, guztira {total}",
      en: "Round {round} · Match {match} of {total}",
    },
    pairing: { es: "{first} contra {second}", eu: "{first} vs {second}", en: "{first} vs {second}" },
    noRival: {
      es: "{nickname} pasa sin jugar",
      eu: "{nickname} jokatu gabe pasatzen da",
      en: "{nickname} goes on without playing",
    },
    winner: { es: "Gana {nickname}", eu: "Irabazlea: {nickname}", en: "Winner: {nickname}" },
    toBeDecided: { es: "Por decidir", eu: "Erabakitzeke", en: "To be decided" },
    playMatch: { es: "Jugar partida", eu: "Partida jokatu", en: "Play match" },
    goOn: { es: "Pasar de ronda", eu: "Hurrengo kanporaketara", en: "Go to the next round" },
    champion: { es: "Campeón", eu: "Txapelduna", en: "Champion" },
  },
  statistics: {
    results: { es: "Resultados", eu: "Emaitzak", en: "Results" },
    winRate: { es: "Victorias: {percentage} %", eu: "Garaipenak: % {percentage}", en: "Wins: {percentage}%" },
    played: { es: "Jugadas", eu: "Jokatuak", en: "Played" },
    won: { es: "Ganadas", eu: "Irabaziak", en: "Won" },
    lost: { es: "Perdidas", eu: "Galduak", en: "Lost" },
    points: { es: "Puntos", eu: "Puntuak", en: "Points" },
    scored: { es: "A favor", eu: "Alde", en: "Scored" },
    received: { es: "En contra", eu: "Kontra", en: "Received" },
    streaks: { es: "Victorias seguidas", eu: "Jarraian irabaziak", en: "Wins in a row" },
    current: { es: "Ahora", eu: "Orain", en: "Now" },
    best: { es: "Récord", eu: "Marka", en: "Record" },
    recent: { es: "Últimas partidas", eu: "Azken partidak", en: "Latest matches" },
    noMatches: {
      es: "Aún no has jugado ninguna partida.",
      eu: "Oraindik ez duzu partidarik jokatu.",
      en: "You have not played any matches yet.",
    },
    victory: { es: "Victoria", eu: "Garaipena", en: "Win" },
    defeat: { es: "Derrota", eu: "Porrota", en: "Loss" },
    loading: { es: "Cargando…", eu: "Kargatzen…", en: "Loading…" },
  },
  settings: {
    textSize: { es: "Tamaño del texto", eu: "Testuaren tamaina", en: "Text size" },
    smallerText: {
      es: "Texto más pequeño (Alt+Mayús+−)",
      eu: "Testu txikiagoa (Alt+Maius+−)",
      en: "Smaller text (Alt+Shift+−)",
    },
    defaultText: {
      es: "Tamaño normal (Alt+Mayús+0)",
      eu: "Tamaina normala (Alt+Maius+0)",
      en: "Default size (Alt+Shift+0)",
    },
    largerText: {
      es: "Texto más grande (Alt+Mayús++)",
      eu: "Testu handiagoa (Alt+Maius++)",
      en: "Larger text (Alt+Shift++)",
    },
    contrast: {
      es: "Contraste alto (Alt+Mayús+H)",
      eu: "Kontraste handia (Alt+Maius+H)",
      en: "High contrast (Alt+Shift+H)",
    },
    contrastLabel: { es: "Contraste", eu: "Kontrastea", en: "Contrast" },
    theme: { es: "Tema", eu: "Itxura", en: "Theme" },
    music: { es: "Música", eu: "Musika", en: "Music" },
    playMusic: {
      es: "Poner música (Alt+Mayús+K)",
      eu: "Musika jarri (Alt+Maius+K)",
      en: "Play music (Alt+Shift+K)",
    },
    pauseMusic: {
      es: "Parar música (Alt+Mayús+K)",
      eu: "Musika gelditu (Alt+Maius+K)",
      en: "Pause music (Alt+Shift+K)",
    },
    nextTrack: {
      es: "Siguiente canción (Alt+Mayús+M)",
      eu: "Hurrengo abestia (Alt+Maius+M)",
      en: "Next track (Alt+Shift+M)",
    },
  },
  themes: {
    classic: { es: "Clásico", eu: "Klasikoa", en: "Classic" },
    vscode: { es: "Editor", eu: "Editorea", en: "Editor" },
    neon: { es: "Neón", eu: "Neoia", en: "Neon" },
    vapor: { es: "Vaporwave", eu: "Vaporwave", en: "Vaporwave" },
    earth: { es: "Tierra", eu: "Lurra", en: "Earth" },
    space: { es: "Espacio", eu: "Espazioa", en: "Space" },
    matrix: { es: "Matrix", eu: "Matrix", en: "Matrix" },
  },
  log: {
    welcome: { es: "Hola, {nickname}", eu: "Kaixo, {nickname}", en: "Hello, {nickname}" },
    page: { es: "Página: {route}", eu: "Orria: {route}", en: "Page: {route}" },
    playerJoined: { es: "Se apunta {nickname}", eu: "{nickname} gehitu da", en: "{nickname} joins" },
    matchStarts: {
      es: "Empieza la partida: {players}",
      eu: "Partida hasi da: {players}",
      en: "The match starts: {players}",
    },
    point: {
      es: "Punto de {nickname}: {score}",
      eu: "Puntua: {nickname} ({score})",
      en: "Point for {nickname}: {score}",
    },
    matchEnds: {
      es: "Gana {nickname}: {score}",
      eu: "Irabazlea: {nickname} ({score})",
      en: "{nickname} wins: {score}",
    },
    maxSpeed: {
      es: "¡La bola va a máxima velocidad!",
      eu: "Pilota abiadura maximoan doa!",
      en: "The ball is at full speed!",
    },
    machineBoost: {
      es: "La máquina se defiende: pala más grande durante un minuto",
      eu: "Makina defendatzen ari da: erraketa handiagoa minutu batez",
      en: "The machine fights back: a larger paddle for one minute",
    },
    matchSaved: { es: "Partida guardada", eu: "Partida gordeta", en: "Match saved" },
    matchNotSaved: {
      es: "No se ha podido guardar: {reason}",
      eu: "Ezin izan da gorde: {reason}",
      en: "Could not save it: {reason}",
    },
    draw: {
      es: "Empate en el tres en raya",
      eu: "Berdinketa hiru marran jokoan",
      en: "Tic-tac-toe ends in a draw",
    },
  },
  notFound: {
    title: { es: "Esta página no existe", eu: "Orri hau ez da existitzen", en: "This page does not exist" },
    goHome: { es: "Volver al inicio", eu: "Itzuli hasierara", en: "Back to the home page" },
  },
  errors: {
    offline: {
      es: "No se puede conectar con el servidor. Comprueba tu conexión.",
      eu: "Ezin da zerbitzariarekin konektatu. Egiaztatu zure konexioa.",
      en: "Could not reach the server. Check your connection.",
    },
    unexpected: {
      es: "Algo ha fallado. Inténtalo de nuevo.",
      eu: "Zerbaitek huts egin du. Saiatu berriro.",
      en: "Something went wrong. Please try again.",
    },
    tooManyRequests: {
      es: "Demasiados intentos seguidos. Espera un minuto.",
      eu: "Saiakera gehiegi jarraian. Itxaron minutu bat.",
      en: "Too many attempts in a row. Wait a minute.",
    },
    sessionExpired: {
      es: "Tu sesión ha terminado. Vuelve a entrar.",
      eu: "Zure saioa amaitu da. Sartu berriro.",
      en: "Your session has ended. Please sign in again.",
    },
    invalidNickname: {
      es: "El apodo debe tener entre 2 y 20 caracteres.",
      eu: "Ezizenak 2 eta 20 karaktere artean izan behar ditu.",
      en: "The nickname must have 2 to 20 characters.",
    },
    unknownRival: {
      es: "Ese rival ya no existe. Vuelve a apuntarlo.",
      eu: "Aurkari hori ez da existitzen jada. Gehitu berriro.",
      en: "That rival no longer exists. Add them again.",
    },
    rivalSessionExpired: {
      es: "La sesión de tu rival ha terminado. Vuelve a apuntarlo.",
      eu: "Zure aurkariaren saioa amaitu da. Gehitu berriro.",
      en: "Your rival's session has ended. Add them again.",
    },
  },
} as const;

/** Text of an error code of the API. */
export function describeErrorCode(code: string): string {
  const messages: Record<string, Message> = TEXTS.errors;
  return translate(messages[code] ?? TEXTS.errors.unexpected);
}
