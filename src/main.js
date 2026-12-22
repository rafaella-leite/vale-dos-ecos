
import './style.css';

// ========================================
// ELEMENTOS DA INTERFACE
// ========================================

const canvas = document.querySelector('#game');
const ctx = canvas.getContext('2d');

const startScreen = document.querySelector('#start-screen');
const gameScreen = document.querySelector('#game-screen');
const endingScreen = document.querySelector('#ending-screen');
const modal = document.querySelector('#letter-modal');
const hint = document.querySelector('#hint');

const foundCount = document.querySelector('#found-count');
const totalCount = document.querySelector('#total-count');
const journalCount = document.querySelector('#journal-count');

// ========================================
// CONFIGURAÇÕES
// ========================================

const ROOM_WIDTH = 1800;
const GRAVITY = 1800;
const MOVE_SPEED = 270;
const ACCELERATION = 1800;
const FRICTION = 2200;
const JUMP_SPEED = 750;

const COYOTE_TIME = 0.12;
const JUMP_BUFFER_TIME = 0.14;

const keys = {};

let cameraX = 0;
let lastTime = 0;
let gameRunning = false;
let isPaused = false;
let nearLetter = null;
let nearDoor = null;
let letterOpenedFromJournal = false;

let coyoteTimer = 0;
let jumpBufferTimer = 0;

let currentRoom = 0;
let transitionAlpha = 0;
let transitionTimer = 0;
let transitionTarget = null;
let transitionDirection = 0;

const ROOM_NAMES = [
  'Encruzilhada Esquecida',
  'Cidade das Lágrimas',
  'Caminho Verde',
  'Cânion da Névoa',
  'Ninho Profundo'
];

// ========================================
// AMBIENTES
// Cada sala possui plataformas próprias.
// ========================================

const rooms = [
  {
    name: ROOM_NAMES[0],
    colors: ['#172b40', '#102337', '#091522'],
    glow: '#70cbd0',
    ground: '#263f50',
    platform: '#36576a',
    decoration: 'ruins',

    platforms: [
      { x: 0, y: 455, w: 450, h: 100 },
      { x: 510, y: 405, w: 260, h: 150 },
      { x: 830, y: 455, w: 350, h: 100 },
      { x: 1240, y: 390, w: 260, h: 165 },
      { x: 1550, y: 455, w: 250, h: 100 },

      { x: 260, y: 345, w: 130, h: 18 },
      { x: 610, y: 300, w: 130, h: 18 },
      { x: 960, y: 350, w: 140, h: 18 },
      { x: 1320, y: 285, w: 130, h: 18 },

      { x: 320, y: 350, w: 115, h: 16 },
      { x: 455, y: 285, w: 110, h: 16 },
      { x: 590, y: 220, w: 110, h: 16 },
      { x: 730, y: 155, w: 140, h: 16 },
      { x: 900, y: 215, w: 100, h: 16 }
    ]
  },

  {
    name: ROOM_NAMES[1],
    colors: ['#282044', '#1b1735', '#100e25'],
    glow: '#b99aff',
    ground: '#393052',
    platform: '#62517e',
    decoration: 'crystals',

    platforms: [
      { x: 0, y: 455, w: 380, h: 100 },
      { x: 440, y: 400, w: 240, h: 155 },
      { x: 740, y: 455, w: 330, h: 100 },
      { x: 1130, y: 390, w: 250, h: 165 },
      { x: 1440, y: 455, w: 360, h: 100 },

      { x: 190, y: 330, w: 130, h: 18 },
      { x: 520, y: 285, w: 130, h: 18 },
      { x: 850, y: 345, w: 140, h: 18 },
      { x: 1200, y: 280, w: 130, h: 18 },
      { x: 1510, y: 345, w: 140, h: 18 },

      { x: 250, y: 350, w: 110, h: 16 },
      { x: 390, y: 285, w: 110, h: 16 },
      { x: 530, y: 220, w: 110, h: 16 },
      { x: 680, y: 155, w: 140, h: 16 },
      { x: 850, y: 220, w: 100, h: 16 }
    ]
  },

  {
    name: ROOM_NAMES[2],
    colors: ['#183b35', '#102d2b', '#091c20'],
    glow: '#8ed9a5',
    ground: '#244d43',
    platform: '#3e7560',
    decoration: 'garden',

    platforms: [
      { x: 0, y: 455, w: 420, h: 100 },
      { x: 480, y: 390, w: 230, h: 165 },
      { x: 770, y: 455, w: 350, h: 100 },
      { x: 1180, y: 385, w: 250, h: 170 },
      { x: 1490, y: 455, w: 310, h: 100 },

      { x: 220, y: 330, w: 140, h: 18 },
      { x: 550, y: 275, w: 130, h: 18 },
      { x: 880, y: 340, w: 140, h: 18 },
      { x: 1240, y: 275, w: 130, h: 18 },
      { x: 1530, y: 340, w: 140, h: 18 },

      { x: 300, y: 330, w: 110, h: 16 },
      { x: 440, y: 265, w: 110, h: 16 },
      { x: 580, y: 200, w: 110, h: 16 },
      { x: 730, y: 135, w: 140, h: 16 },
      { x: 900, y: 200, w: 100, h: 16 }
    ]
  },

  {
    name: ROOM_NAMES[3],
    colors: ['#1b3045', '#152538', '#0b1728'],
    glow: '#9bc9e8',
    ground: '#30485c',
    platform: '#49647b',
    decoration: 'mist',

    platforms: [
      { x: 0, y: 455, w: 350, h: 100 },
      { x: 410, y: 405, w: 260, h: 150 },
      { x: 730, y: 455, w: 350, h: 100 },
      { x: 1140, y: 390, w: 250, h: 165 },
      { x: 1450, y: 455, w: 350, h: 100 },

      { x: 170, y: 335, w: 130, h: 18 },
      { x: 500, y: 290, w: 130, h: 18 },
      { x: 840, y: 340, w: 140, h: 18 },
      { x: 1190, y: 280, w: 130, h: 18 },
      { x: 1500, y: 340, w: 140, h: 18 },

      { x: 250, y: 345, w: 110, h: 16 },
      { x: 390, y: 280, w: 110, h: 16 },
      { x: 530, y: 215, w: 110, h: 16 },
      { x: 680, y: 150, w: 140, h: 16 },
      { x: 850, y: 215, w: 100, h: 16 }
    ]
  },

  {
    name: ROOM_NAMES[4],
    colors: ['#302744', '#211b38', '#100f25'],
    glow: '#e4c58d',
    ground: '#51405d',
    platform: '#786184',
    decoration: 'stars',

    platforms: [
      { x: 0, y: 455, w: 400, h: 100 },
      { x: 460, y: 395, w: 250, h: 160 },
      { x: 770, y: 455, w: 330, h: 100 },
      { x: 1160, y: 385, w: 260, h: 170 },
      { x: 1480, y: 455, w: 320, h: 100 },

      { x: 200, y: 325, w: 130, h: 18 },
      { x: 530, y: 275, w: 130, h: 18 },
      { x: 860, y: 335, w: 140, h: 18 },
      { x: 1220, y: 270, w: 130, h: 18 },
      { x: 1530, y: 335, w: 140, h: 18 },

      { x: 280, y: 340, w: 110, h: 16 },
      { x: 420, y: 275, w: 110, h: 16 },
      { x: 560, y: 210, w: 110, h: 16 },
      { x: 710, y: 145, w: 140, h: 16 },
      { x: 880, y: 210, w: 100, h: 16 }
    ]
  }
];

// ========================================
// PERSONAGEM
// ========================================

const player = {
  x: 100,
  y: 300,
  width: 42,
  height: 66,
  vx: 0,
  vy: 0,
  grounded: false,
  facing: 1
};

// ========================================
// TALISMÃS E CARTAS
// requires indica o ID de outro talismã.
// ========================================

const letters = [
  {
    id: 1,
    room: 0,
    x: 800,
    y: 120,
    title: 'Onde tudo começou',
    text: '28 de Maio, dia da melhor escolha que eu já fiz na vida. Onde tudo começou, você não sabe mas fiquei muito tempo olhando sua foto antes de responder sua mensagem, eu sabia com certeza que estava começando algo novo, eu tive certeza que você não era qualquer um e que com você seria diferente do que eu já tinha experienciado na vida, eu não tava errada... Você se provou mesmo único... Eu não canso de agradecer a sorte que eu tenho pelo universo estar me permitindo viver nessa vida com você, é lindo te observar viver e é magico viver com você.',
    art: '♡',
    requires: null,
    found: false
  },

  {
    id: 2,
    room: 1,
    x: 750,
    y: 120,
    title: '13 de Junho',
    text: 'O dia que nos vimos pela primeira vez... e eu fiquei muito tempo para acreditar que você fosse real. Olhar pra você foi um sentimento único, mas ser vista por você é inexplicável. Engraçado reviver esse momento hoje, depois de tanta coisa, tanta intimidade criada, tantas lembranças e momentos que vivemos um com o outro... O comecinho de tudo. Lembro de pensar em o quão bonito você tava naquele dia e em todos os dias que se seguiram.',
    art: '✧',
    requires: null,
    found: false
  },

  {
    id: 3,
    room: 2,
    x: 800,
    y: 100,
    title: 'Algumas primeiras vezes',
    text: 'Lembra do nosso primeiro fim de semana juntos? Às vezes, quando volto àquele momento, o que mais me lemnro é eu olhando para você, tentando guardar cada detalhezinho e convencer minha cabeça de que estava mesmo acontecendo. Eu olhava para você e pensava em como era possível estar vivendo algo tão bom, tão leve e tão especial. A gente fez tudo aquilo de que gosta: conversou, se olhou, se sentiu, se ouviu e simplesmente aproveitou a companhia um do outro. Não precisava de muita coisa, porque estar ali já fazia tudo ser especial. E antes mesmo de ir embora, eu já estava contando as horas pra te ver de novo. Já sentia saudade enquanto ainda estava aqui com você. Percebi o quanto estava gostando de tudo aquilo e o quanto queria viver mais. Tal qual uma droga forte me viciei rapidinho, na sua presença, no seu jeito, nas nossas conversas e nessa sensação tão boa de ter você do meu lado.',
    art: '❀',
    requires: null,
    found: false
  },

  {
    id: 4,
    room: 3,
    x: 750,
    y: 115,
    title: 'Um sentimento mágico',
    text: 'Dali em diante foi mágica pura o tempo todo. Quero que você saiba que eu sou muito grata todos os dias por você, por nós dois, por poder estar viva hoje e vivendo a vida com você, por ser tão bem vista e cuidada por você, por sentir tanto e tanto com você. Deus abençoe o ser humano que dirigiu o caminhão que levou o concreto pra construir o hospital que você nasceu, minha maior benção nessa vida, meu bem mais precioso, Meu Bem.',
    art: '☾',
    requires: null,
    found: false
  },

  {
    id: 5,
    room: 4,
    x: 780,
    y: 110,
    title: 'Sempre nós',
    text: 'De todos os universos possíveis, gosto daquele em que nossas histórias se encontram. Preciso que saiba disso. Que ninguém no mundo é capaz de fazer o que você me faz sentir, eu te admiro muito, sou sua maior fã sempre. Te acho incrível como amigo, como profissional, como filho, como parceiro, como ser humano. É lindo presenciar sua existência, eu tenho muita muita sorte. Li você em vários livros e nunca pensei ser possível te encontrar na vida, dentre bilhões de pessoas a vida me deu a minha pessoa... Em 7 meses senti o que sei que não é todo mundo que tem o provilégio de sentir, é raro e é lindo demais. Quero unicamente que você sabia, não quero uma resposta, mas PRECISO que você saiba que eu amo você do jeitinho que você é e eu amo a vida com você. Obrigada por tudo e por tanto meu bem, eu sou eternamente grata por você e pela sua existência.',
    art: '✦',
    requires: null,
    found: false
  }
];

totalCount.textContent = letters.length;

// ========================================
// PORTAS
// ========================================

function getDoors() {
  const doors = [];

  if (currentRoom > 0) {
    doors.push({
      x: 75,
      target: currentRoom - 1,
      direction: -1,
      label: 'Voltar'
    });
  }

  if (currentRoom < rooms.length - 1) {
    doors.push({
      x: 1690,
      target: currentRoom + 1,
      direction: 1,
      label: 'Avançar'
    });
  }

  return doors;
}

// ========================================
// INICIAR E REINICIAR
// ========================================

function startGame() {
  startScreen.classList.add('hidden');
  endingScreen.classList.add('hidden');
  gameScreen.classList.remove('hidden');

  gameRunning = true;
  lastTime = 0;

  requestAnimationFrame(loop);
}

document.querySelector('#start-button')
  .addEventListener('click', startGame);

function resetGame() {
  player.x = 100;
  player.y = 300;
  player.vx = 0;
  player.vy = 0;
  player.grounded = false;
  player.facing = 1;

  currentRoom = 0;
  cameraX = 0;

  transitionAlpha = 0;
  transitionTimer = 0;
  transitionTarget = null;

  coyoteTimer = 0;
  jumpBufferTimer = 0;

  letters.forEach(letter => {
    letter.found = false;
  });

  updateCounters();
  startGame();
}

document.querySelector('#play-again')
  .addEventListener('click', resetGame);


// ========================================
// PAUSAR E RETOMAR
// ========================================

const pauseMenu = document.querySelector('#pause-menu');
const resumeButton = document.querySelector('#resume-button');
const returnToMenuButton = document.querySelector('#return-to-menu-button');

function pauseGame() {
  if (!gameRunning || isPaused || !modal.classList.contains('hidden')) {
    return;
  }

  isPaused = true;
  pauseMenu.classList.remove('hidden');

  // Evita que teclas pressionadas continuem ativas.
  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });
}

function resumeGame() {
  if (!isPaused) return;

  isPaused = false;
  pauseMenu.classList.add('hidden');

  // Reinicia a referência de tempo para evitar saltos.
  lastTime = 0;
}

function returnToMainMenu() {
  isPaused = false;
  gameRunning = false;

  pauseMenu.classList.add('hidden');
  gameScreen.classList.add('hidden');
  startScreen.classList.remove('hidden');

  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });

  lastTime = 0;
}

resumeButton.addEventListener('click', resumeGame);
returnToMenuButton.addEventListener('click', returnToMainMenu);

// ========================================
// CONTADORES
// ========================================

function updateCounters() {
  const count = letters.filter(letter => letter.found).length;

  foundCount.textContent = count;
  journalCount.textContent = count;
}

// ========================================
// CARTAS
// ========================================

function openLetter(letter, fromJournal = false) {
  if (!fromJournal) {
    letter.found = true;
  }

  letterOpenedFromJournal = fromJournal;

  document.querySelector('#letter-title').textContent = letter.title;
  document.querySelector('#letter-text').textContent = letter.text;
  document.querySelector('#letter-art').textContent = letter.art;

  modal.classList.remove('hidden');
  hint.style.display = 'none';

  updateCounters();
}

function closeLetter() {
  modal.classList.add('hidden');
  hint.style.display = 'block';

  // Se a carta foi aberta pelo diário, não encerra a aventura.
  if (letterOpenedFromJournal) {
    letterOpenedFromJournal = false;
    return;
  }

  if (letters.every(letter => letter.found)) {
    gameRunning = false;
    gameScreen.classList.add('hidden');
    endingScreen.classList.remove('hidden');
  }
}

document.querySelector('#close-letter')
  .addEventListener('click', closeLetter);

document.querySelector('#letter-ok')
  .addEventListener('click', closeLetter);

// ========================================
// DIÁRIO DE LEMBRANÇAS
// ========================================

const journalModal = document.querySelector('#journal-modal');
const journalLetters = document.querySelector('#journal-letters');
const closeJournal = document.querySelector('#close-journal');

function openJournal() {
  const foundLetters = letters.filter(letter => letter.found);

  journalLetters.innerHTML = '';

  if (foundLetters.length === 0) {
    journalLetters.innerHTML = `
      <p class="journal-empty">
        Seu diário ainda está vazio. Explore os ambientes
        para encontrar novas lembranças.
      </p>
    `;
  } else {
    foundLetters.forEach(letter => {
      const button = document.createElement('button');

      button.className = 'journal-letter';
      button.innerHTML = `
        <span class="journal-letter-art">${letter.art}</span>
        <span class="journal-letter-title">${letter.title}</span>
        <span class="journal-letter-arrow">›</span>
      `;

      button.addEventListener('click', () => {
        journalModal.classList.add('hidden');
        openLetter(letter, true);
      });

      journalLetters.appendChild(button);
    });
  }

  journalModal.classList.remove('hidden');
}

document.querySelector('#journal-button')
  .addEventListener('click', openJournal);

closeJournal.addEventListener('click', () => {
  journalModal.classList.add('hidden');
});

journalModal.addEventListener('click', event => {
  if (event.target === journalModal) {
    journalModal.classList.add('hidden');
  }
});

// ========================================
// TECLADO
// ========================================

function handleKeyDown(event) {
  const key = event.key.toLowerCase();

  if (
    ['arrowleft', 'arrowright', 'arrowup', ' ', 'a', 'd', 'w', 'e']
      .includes(key)
  ) {
    event.preventDefault();
  }

  keys[key] = true;

  if (key === 'e' && !event.repeat) {
    interact();
  }

  if (
    (key === ' ' || key === 'w' || key === 'arrowup') &&
    !event.repeat
  ) {
    jump();
  }

  if (key === 'escape') {
  if (!modal.classList.contains('hidden')) {
    closeLetter();
    return;
  }

  if (isPaused) {
    resumeGame();
    return;
  }

  pauseGame();
}
}

function handleKeyUp(event) {
  const key = event.key.toLowerCase();
  keys[key] = false;

  if (
    key === ' ' ||
    key === 'w' ||
    key === 'arrowup'
  ) {
    if (player.vy < -220) {
      player.vy = -220;
    }
  }
}

window.addEventListener('keydown', handleKeyDown);
window.addEventListener('keyup', handleKeyUp);

window.addEventListener('blur', () => {
  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });
});

// ========================================
// PULO
// ========================================

function jump() {
  if (
    gameRunning &&
    modal.classList.contains('hidden') &&
    transitionTarget === null
  ) {
    jumpBufferTimer = JUMP_BUFFER_TIME;
  }
}

// ========================================
// INTERAÇÃO
// ========================================

function interact() {
  if (
    !gameRunning ||
    !modal.classList.contains('hidden') ||
    transitionTarget !== null
  ) {
    return;
  }

  if (nearLetter && !nearLetter.found) {
    openLetter(nearLetter);
    return;
  }

  if (nearDoor) {
    changeRoom(nearDoor.target, nearDoor.direction);
  }
}

// ========================================
// CONTROLES MOBILE
// ========================================

document.querySelectorAll('[data-key]').forEach(button => {
  const key = button.dataset.key.toLowerCase();

  button.addEventListener('pointerdown', event => {
    event.preventDefault();
    keys[key] = true;
  });

  ['pointerup', 'pointerleave', 'pointercancel'].forEach(type => {
    button.addEventListener(type, () => {
      keys[key] = false;
    });
  });
});

document.querySelector('#mobile-jump')
  .addEventListener('pointerdown', event => {
    event.preventDefault();
    jump();
  });

document.querySelector('#mobile-interact')
  .addEventListener('pointerdown', event => {
    event.preventDefault();
    interact();
  });

// ========================================
// TROCA DE SALA
// ========================================

function changeRoom(target, direction) {
  if (target < 0 || target >= rooms.length) return;

  transitionTarget = target;
  transitionDirection = direction;
  transitionTimer = 0;
}

function updateTransition(dt) {
  transitionTimer += dt;

  transitionAlpha = Math.min(1, transitionTimer / 0.4);

  if (transitionTimer >= 0.4) {
    currentRoom = transitionTarget;

    player.x = transitionDirection > 0 ? 115 : 1580;
    player.y = 455 - player.height;

    player.vx = 0;
    player.vy = 0;
    player.grounded = true;

    cameraX = Math.max(
      0,
      Math.min(
        ROOM_WIDTH - canvas.width,
        player.x - canvas.width * 0.42
      )
    );

    transitionTarget = null;
    transitionTimer = 0;
    transitionAlpha = 1;

    coyoteTimer = 0;
    jumpBufferTimer = 0;

    hint.textContent = rooms[currentRoom].name + '...';
  }

  if (transitionTarget === null) {
    transitionAlpha = Math.max(0, transitionAlpha - dt * 2.5);
  }
}

// ========================================
// LOOP
// ========================================

function loop(timestamp) {
  if (!gameRunning) return;

  const dt = Math.min(
    (timestamp - (lastTime || timestamp)) / 1000,
    0.033
  );

  lastTime = timestamp;

  update(dt);
  draw();

  requestAnimationFrame(loop);
}

// ========================================
// ATUALIZAR
// ========================================

function update(dt) {
  if (isPaused || !modal.classList.contains('hidden')) return;

  if (transitionTarget !== null || transitionAlpha > 0) {
    updateTransition(dt);
    return;
  }

  const room = rooms[currentRoom];
  const left = keys['a'] || keys['arrowleft'];
  const right = keys['d'] || keys['arrowright'];

  const direction = (right ? 1 : 0) - (left ? 1 : 0);

  // MOVIMENTO

  if (direction !== 0) {
    player.vx += direction * ACCELERATION * dt;

    player.vx = Math.max(
      -MOVE_SPEED,
      Math.min(MOVE_SPEED, player.vx)
    );

    player.facing = direction;
  } else {
    if (player.vx > 0) {
      player.vx = Math.max(0, player.vx - FRICTION * dt);
    } else if (player.vx < 0) {
      player.vx = Math.min(0, player.vx + FRICTION * dt);
    }
  }

  const previousX = player.x;
  const previousY = player.y;
  const previousBottom = previousY + player.height;

  // MOVIMENTO HORIZONTAL

  player.x += player.vx * dt;

  for (const platform of room.platforms) {
    const verticalOverlap =
      player.y + player.height > platform.y &&
      player.y < platform.y + platform.h;

    if (!verticalOverlap) continue;

    const previousRight = previousX + player.width;
    const currentRight = player.x + player.width;

    if (
      player.vx > 0 &&
      previousRight <= platform.x &&
      currentRight > platform.x
    ) {
      player.x = platform.x - player.width;
      player.vx = 0;
    }

    if (
      player.vx < 0 &&
      previousX >= platform.x + platform.w &&
      player.x < platform.x + platform.w
    ) {
      player.x = platform.x + platform.w;
      player.vx = 0;
    }
  }

  player.x = Math.max(
    0,
    Math.min(ROOM_WIDTH - player.width, player.x)
  );

  // GRAVIDADE

  player.vy += GRAVITY * dt;
  player.y += player.vy * dt;

  player.grounded = false;

  // COLISÕES VERTICAIS

  for (const platform of room.platforms) {
    const horizontalOverlap =
      player.x + player.width > platform.x &&
      player.x < platform.x + platform.w;

    if (!horizontalOverlap) continue;

    const currentBottom = player.y + player.height;

    if (
      player.vy >= 0 &&
      previousBottom <= platform.y &&
      currentBottom >= platform.y
    ) {
      player.y = platform.y - player.height;
      player.vy = 0;
      player.grounded = true;
    }

    const platformBottom = platform.y + platform.h;

    if (
      player.vy < 0 &&
      previousY >= platformBottom &&
      player.y <= platformBottom
    ) {
      player.y = platformBottom;
      player.vy = 0;
    }
  }

  // PULO COM TOLERÂNCIA

  if (player.grounded) {
    coyoteTimer = COYOTE_TIME;
  } else {
    coyoteTimer = Math.max(0, coyoteTimer - dt);
  }

  jumpBufferTimer = Math.max(0, jumpBufferTimer - dt);

  if (jumpBufferTimer > 0 && coyoteTimer > 0) {
    player.vy = -JUMP_SPEED;
    player.grounded = false;

    jumpBufferTimer = 0;
    coyoteTimer = 0;
  }

  // QUEDA

  if (player.y > 700) {
    player.x = currentRoom === 0 ? 100 : 115;
    player.y = 250;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
  }

  // CÂMERA

  const targetCameraX = Math.max(
    0,
    Math.min(
      ROOM_WIDTH - canvas.width,
      player.x - canvas.width * 0.42
    )
  );

  cameraX += (targetCameraX - cameraX) * Math.min(1, 7 * dt);

  // DETECTAR TALISMÃS

  nearLetter = null;

  let closestLetter = Infinity;

  for (const letter of letters) {
    if (letter.room !== currentRoom || letter.found) continue;

    if (
      letter.requires !== null &&
      !letters.find(item => item.id === letter.requires)?.found
    ) {
      continue;
    }

    const distance = Math.hypot(
      player.x + player.width / 2 - letter.x,
      player.y + player.height / 2 - letter.y
    );

    if (distance < 78 && distance < closestLetter) {
      closestLetter = distance;
      nearLetter = letter;
    }
  }

  // DETECTAR PORTAS

  nearDoor = null;

  for (const door of getDoors()) {
    const distance = Math.abs(
      player.x + player.width / 2 - door.x
    );

    if (distance < 90) {
      nearDoor = door;
      break;
    }
  }

  if (isPaused) {
    hint.style.display = 'none';
  } else {
    hint.style.display = 'block';

    if (nearLetter) {
      hint.textContent = 'Pressione E para descobrir a lembrança';
    } else if (nearDoor) {
      hint.textContent = `Pressione E para ${nearDoor.label.toLowerCase()}`;
    } else {
      hint.textContent = rooms[currentRoom].name + ' | Explore o ambiente';
    }
  }
}

// ========================================
// DESENHAR CENA
// ========================================

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  drawBackground();

  ctx.save();
  ctx.translate(-cameraX, 0);

  drawEnvironment();
  drawDoors();
  drawPlatforms();
  drawLetters();
  drawPlayer();

  ctx.restore();

  // TRANSIÇÃO ESCURA

  if (transitionAlpha > 0) {
    ctx.save();
    ctx.globalAlpha = transitionAlpha;
    ctx.fillStyle = '#050812';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }
}

// ========================================
// FUNDO
// ========================================

function drawBackground() {
  const room = rooms[currentRoom];

  const gradient = ctx.createLinearGradient(
    0, 0, 0, canvas.height
  );

  gradient.addColorStop(0, room.colors[0]);
  gradient.addColorStop(0.55, room.colors[1]);
  gradient.addColorStop(1, room.colors[2]);

  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // BRILHO AMBIENTE

  const glow = ctx.createRadialGradient(
    canvas.width * 0.5,
    270,
    10,
    canvas.width * 0.5,
    270,
    500
  );

  glow.addColorStop(0, room.glow + '35');
  glow.addColorStop(1, 'rgba(0,0,0,0)');

  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // SILHUETAS DAS CAVERNAS

  for (let layer = 0; layer < 3; layer++) {
    const parallax = cameraX * (0.10 + layer * 0.12);

    ctx.fillStyle = [
      room.colors[0],
      room.colors[1],
      room.colors[2]
    ][layer];

    for (let i = -1; i < 10; i++) {
      const x = i * 270 - (parallax % 270);
      const h = 120 + Math.abs((i * 47 + layer * 29) % 100);

      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 75, 0);
      ctx.lineTo(x + 125, h);
      ctx.lineTo(x + 175, h * 0.65);
      ctx.lineTo(x + 225, 0);
      ctx.lineTo(x + 270, 0);
      ctx.lineTo(x + 270, 540);
      ctx.lineTo(x, 540);
      ctx.closePath();
      ctx.fill();
    }
  }

  // PARTÍCULAS

  for (let i = 0; i < 65; i++) {
    const x = ((i * 157) - cameraX * 0.25) % 1000;
    const y = 35 + ((i * 83) % 420);
    const pulse = 0.5 + Math.sin(performance.now() / 700 + i) * 0.5;

    ctx.fillStyle = room.glow;
    ctx.globalAlpha = 0.12 + pulse * 0.35;

    ctx.beginPath();
    ctx.arc(
      (x + 1000) % 1000,
      y,
      i % 5 === 0 ? 2.2 : 1.2,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

// ========================================
// DECORAÇÃO DOS AMBIENTES
// ========================================

function drawEnvironment() {
  const room = rooms[currentRoom];

  if (room.decoration === 'ruins') {
    drawRuins();
  }

  if (room.decoration === 'crystals') {
    drawCrystals();
  }

  if (room.decoration === 'garden') {
    drawGarden();
  }

  if (room.decoration === 'mist') {
    drawMist();
  }

  if (room.decoration === 'stars') {
    drawStars();
  }
}

function drawRuins() {
  const ruins = [
    { x: 180, y: 320, w: 70, h: 135 },
    { x: 750, y: 280, w: 80, h: 125 },
    { x: 1300, y: 325, w: 90, h: 130 },
    { x: 1510, y: 300, w: 75, h: 155 }
  ];

  ruins.forEach(ruin => {
    ctx.fillStyle = '#1b3446';
    ctx.fillRect(ruin.x, ruin.y, ruin.w, ruin.h);

    ctx.fillStyle = '#36566a';
    ctx.fillRect(ruin.x - 7, ruin.y, ruin.w + 14, 9);

    ctx.fillStyle = 'rgba(5,15,25,0.5)';
    ctx.fillRect(ruin.x + 15, ruin.y + 25, 12, ruin.h - 25);
    ctx.fillRect(ruin.x + 45, ruin.y + 25, 10, ruin.h - 25);
  });
}

function drawCrystals() {
  const positions = [
    [250, 420, 30],
    [700, 370, 42],
    [950, 420, 25],
    [1250, 350, 35],
    [1530, 420, 40]
  ];

  positions.forEach(([x, y, size]) => {
    ctx.save();
    ctx.translate(x, y);

    ctx.globalAlpha = 0.25;
    ctx.fillStyle = '#c7a6ff';
    ctx.shadowColor = '#c7a6ff';
    ctx.shadowBlur = 30;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#a58bd9';

    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(size * 0.45, -size * 0.2);
    ctx.lineTo(size * 0.3, size);
    ctx.lineTo(-size * 0.3, size);
    ctx.lineTo(-size * 0.45, -size * 0.2);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e2d3ff';
    ctx.beginPath();
    ctx.moveTo(0, -size);
    ctx.lineTo(0, size * 0.6);
    ctx.lineTo(-size * 0.3, size);
    ctx.lineTo(-size * 0.45, -size * 0.2);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  });
}

function drawGarden() {
  const plants = [120, 340, 700, 950, 1200, 1500, 1700];

  plants.forEach(x => {
    const sway = Math.sin(performance.now() / 900 + x) * 4;

    ctx.strokeStyle = '#5a9b79';
    ctx.lineWidth = 4;

    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x, 455);
      ctx.quadraticCurveTo(
        x + i * 12 + sway,
        425,
        x + i * 18 + sway,
        390
      );
      ctx.stroke();

      ctx.fillStyle = i === 0 ? '#a5e3b0' : '#66b88d';

      ctx.beginPath();
      ctx.ellipse(
        x + i * 18 + sway,
        400,
        7,
        14,
        i * 0.5,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  });

  for (let i = 0; i < 9; i++) {
    const x = 100 + i * 195;
    ctx.fillStyle = '#a3e6a8';
    ctx.globalAlpha = 0.6;

    ctx.beginPath();
    ctx.arc(x, 360 + Math.sin(performance.now() / 700 + i) * 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

function drawMist() {
  for (let i = 0; i < 6; i++) {
    const x = ((i * 350 - cameraX * 0.15) % 2100 + 2100) % 2100;

    ctx.fillStyle = 'rgba(170,205,225,0.06)';
    ctx.beginPath();
    ctx.ellipse(
      x,
      340 + i * 20,
      180,
      35,
      0,
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
}

function drawStars() {
  for (let i = 0; i < 55; i++) {
    const x = 40 + ((i * 137) % ROOM_WIDTH);
    const y = 35 + ((i * 73) % 310);
    const pulse = 0.4 + Math.sin(performance.now() / 500 + i) * 0.4;

    ctx.globalAlpha = 0.3 + pulse * 0.7;
    ctx.fillStyle = '#f5d9a5';

    ctx.beginPath();
    ctx.arc(x, y, i % 4 === 0 ? 2.5 : 1.4, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.globalAlpha = 1;
}

// ========================================
// PLATAFORMAS
// ========================================

function drawPlatforms() {
  const room = rooms[currentRoom];

  room.platforms.forEach(platform => {
    ctx.fillStyle = room.ground;
    ctx.fillRect(
      platform.x,
      platform.y,
      platform.w,
      platform.h
    );

    ctx.fillStyle = room.platform;
    ctx.fillRect(
      platform.x,
      platform.y,
      platform.w,
      8
    );

    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(
      platform.x,
      platform.y + 12,
      platform.w,
      5
    );
  });
}

// ========================================
// PORTAS
// ========================================

function drawDoors() {
  const room = rooms[currentRoom];

  getDoors().forEach(door => {
    const x = door.x;
    const pulse = 0.5 + Math.sin(performance.now() / 450) * 0.5;

    ctx.save();

    // ESTRUTURA

    ctx.fillStyle = room.ground;
    ctx.fillRect(x - 42, 315, 84, 140);

    // ABERTURA

    ctx.fillStyle = '#080f1b';
    ctx.beginPath();
    ctx.moveTo(x - 27, 455);
    ctx.lineTo(x - 27, 365);
    ctx.arc(x, 365, 27, Math.PI, 0);
    ctx.lineTo(x + 27, 455);
    ctx.closePath();
    ctx.fill();

    // LUZ DO PORTAL

    ctx.globalAlpha = 0.3 + pulse * 0.3;
    ctx.fillStyle = room.glow;
    ctx.shadowColor = room.glow;
    ctx.shadowBlur = 30;

    ctx.beginPath();
    ctx.ellipse(x, 405, 21, 45, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.shadowBlur = 10;
    ctx.strokeStyle = room.glow;
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(x - 27, 455);
    ctx.lineTo(x - 27, 365);
    ctx.arc(x, 365, 27, Math.PI, 0);
    ctx.lineTo(x + 27, 455);
    ctx.stroke();

    ctx.restore();
  });
}

// ========================================
// TALISMÃS
// ========================================

function drawLetters() {
  for (const letter of letters) {
    if (letter.room !== currentRoom || letter.found) continue;

    if (
      letter.requires !== null &&
      !letters.find(item => item.id === letter.requires)?.found
    ) {
      continue;
    }

    const pulse = 0.5 + Math.sin(
      performance.now() / 400 + letter.id
    ) * 0.5;

    ctx.save();

    ctx.globalAlpha = 0.2 + pulse * 0.2;
    ctx.fillStyle = rooms[currentRoom].glow;
    ctx.shadowColor = rooms[currentRoom].glow;
    ctx.shadowBlur = 25;

    ctx.beginPath();
    ctx.arc(letter.x, letter.y, 25 + pulse * 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.fillStyle = '#f6e8c9';
    ctx.shadowBlur = 12;

    ctx.beginPath();
    ctx.moveTo(letter.x, letter.y - 13);
    ctx.lineTo(letter.x + 11, letter.y);
    ctx.lineTo(letter.x, letter.y + 13);
    ctx.lineTo(letter.x - 11, letter.y);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#715c78';
    ctx.font = '15px serif';
    ctx.textAlign = 'center';
    ctx.fillText('✧', letter.x, letter.y + 5);

    ctx.restore();
  }
}

// ========================================
// PERSONAGEM
// ========================================


function drawPlayer() {
  const x = player.x + player.width / 2;
  const y = player.y;

  const moving = Math.abs(player.vx) > 0;

  const bob = player.grounded && moving
    ? Math.sin(performance.now() / 75) * 2
    : 0;

  ctx.save();

  ctx.translate(x, y + 19 + bob);
  ctx.scale(0.72, 0.72);

  if (player.facing < 0) {
    ctx.scale(-1, 1);
  }

  // CAPA
  ctx.fillStyle = '#202638';

  ctx.beginPath();
  ctx.moveTo(-11, 27);
  ctx.quadraticCurveTo(-29, 40, -24, 62);
  ctx.lineTo(-15, 56);
  ctx.lineTo(-8, 64);
  ctx.lineTo(0, 56);
  ctx.lineTo(9, 64);
  ctx.lineTo(16, 55);
  ctx.lineTo(24, 61);
  ctx.quadraticCurveTo(29, 39, 11, 27);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#526078';
  ctx.lineWidth = 2;
  ctx.stroke();

  // MÁSCARA
  ctx.fillStyle = '#ecebe4';

  ctx.beginPath();
  ctx.moveTo(-18, 28);
  ctx.quadraticCurveTo(-23, 10, -16, -4);
  ctx.lineTo(-25, -19);
  ctx.quadraticCurveTo(-26, -26, -20, -22);
  ctx.lineTo(-10, -10);
  ctx.quadraticCurveTo(0, -15, 10, -10);
  ctx.lineTo(20, -23);
  ctx.quadraticCurveTo(27, -27, 25, -17);
  ctx.lineTo(17, -3);
  ctx.quadraticCurveTo(23, 13, 17, 28);
  ctx.quadraticCurveTo(0, 39, -18, 28);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#aeb8c0';
  ctx.lineWidth = 2;
  ctx.stroke();

  // OLHOS
  ctx.fillStyle = '#18202c';

  ctx.beginPath();
  ctx.ellipse(-8, 13, 3.7, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.ellipse(8, 13, 3.7, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // PÉS
  ctx.fillStyle = '#151c29';
  ctx.fillRect(-12, 60, 9, 5);
  ctx.fillRect(4, 60, 9, 5);

  ctx.restore();
}


// ========================================
// INICIALIZAÇÃO
// ========================================

updateCounters();

// ========================================
// MÚSICA DE FUNDO
// ========================================

const backgroundMusic = document.querySelector('#background-music');

if (backgroundMusic) {
  backgroundMusic.volume = 0.25;

  backgroundMusic.addEventListener('error', () => {
    console.error('Erro ao carregar a música:', backgroundMusic.error);
  });

  backgroundMusic.addEventListener('canplay', () => {
    console.log('Música carregada e pronta para tocar!');
  });
} else {
  console.error('Elemento de áudio não encontrado no HTML.');
}

function playBackgroundMusic() {
  if (!backgroundMusic) return;

  backgroundMusic.volume = 0.25;

  if (!backgroundMusic.paused) return;

  backgroundMusic.play()
    .then(() => {
      console.log('Música reproduzindo:', backgroundMusic.currentSrc);
    })
    .catch(error => {
      console.error('Erro ao iniciar música:', error);
    });
}

function pauseBackgroundMusic() {
  if (!backgroundMusic) return;

  backgroundMusic.pause();
}
startScreen.addEventListener('click', () => {
  playBackgroundMusic();
});


// ========================================
// MENU INICIAL
// ========================================

const howToButton = document.querySelector('#how-to-button');
const howToModal = document.querySelector('#how-to-modal');
const closeHowTo = document.querySelector('#close-how-to');

const exitButton = document.querySelector('#exit-button');
const exitMessage = document.querySelector('#exit-message');
const returnMenu = document.querySelector('#return-menu');

howToButton.addEventListener('click', () => {
  howToModal.classList.remove('hidden');
});

closeHowTo.addEventListener('click', () => {
  howToModal.classList.add('hidden');
});

exitButton.addEventListener('click', () => {
  exitMessage.classList.remove('hidden');
});

if (returnMenu) {
  returnMenu.addEventListener('click', () => {
    exitMessage.classList.add('hidden');
  });
}

howToModal.addEventListener('click', event => {
  if (event.target === howToModal) {
    howToModal.classList.add('hidden');
  }
});

// Inicia a música no primeiro clique em qualquer opção do menu
document.addEventListener('click', function startMusicOnce() {
  playBackgroundMusic();

  document.removeEventListener('click', startMusicOnce);
});
