/* Pomo d'oro: simple client-side navigation. No backend or saved data. */
const routes = ['home', 'drops', 'pomodoro', 'edital', 'concept', 'flashcard', 'questions', 'discursiva'];
const views = document.querySelectorAll('.view');
const navButtons = document.querySelectorAll('.nav-item');

function showView(route) {
  // Unknown routes return to Home.
  const destination = routes.includes(route) ? route : 'home';

  views.forEach((view) => {
    const selected = view.id === destination;
    view.hidden = !selected;
    view.classList.toggle('active', selected);
  });

  navButtons.forEach((button) => {
    const selected = button.dataset.go === destination;
    button.classList.toggle('active', selected);
    if (selected) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });

  // Update URL hash so browser Back/Forward and bookmarks work.
  if (window.location.hash !== `#${destination}`) {
    history.pushState(null, '', `#${destination}`);
  }
  window.scrollTo({ top: 0, behavior: 'instant' });
}

// Bottom navigation and dashboard shortcuts.
document.querySelectorAll('[data-go], [data-route]').forEach((control) => {
  control.addEventListener('click', (event) => {
    event.preventDefault();
    showView(control.dataset.go || control.dataset.route);
  });
});

// Respond to browser Back/Forward navigation.
window.addEventListener('popstate', () => {
  const route = window.location.hash.slice(1);
  showViewWithoutHistory(route);
});
window.addEventListener('hashchange', () => {
  showViewWithoutHistory(window.location.hash.slice(1));
});

function showViewWithoutHistory(route) {
  const destination = routes.includes(route) ? route : 'home';
  views.forEach((view) => {
    view.hidden = view.id !== destination;
    view.classList.toggle('active', view.id === destination);
  });
  navButtons.forEach((button) => {
    const selected = button.dataset.go === destination;
    button.classList.toggle('active', selected);
    if (selected) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}

// Show the correct view when the page first opens.
showViewWithoutHistory(window.location.hash.slice(1));

// Concept Drop sample data. Add new concepts here later.
const concepts = [
  {
    name: 'Taylorismo',
    category: 'Administração Geral',
    explanation: 'Modelo de administração científica associado a Frederick Taylor, baseado no estudo dos métodos e tempos de trabalho, na divisão das tarefas e na padronização de processos para aumentar a eficiência produtiva.'
  },
  {
    name: 'Gestão de Pessoas',
    category: 'Administração Geral',
    explanation: 'Conjunto de políticas e práticas para atrair, desenvolver, avaliar e manter pessoas em uma organização, buscando alinhar as necessidades dos trabalhadores aos objetivos organizacionais.'
  },
  {
    name: 'Anonimização',
    category: 'LGPD',
    explanation: 'Utilização de meios técnicos razoáveis e disponíveis no momento do tratamento pelos quais um dado perde a possibilidade de associação, direta ou indireta, a um indivíduo.'
  },
  {
    name: 'Princípio da Eficiência',
    category: 'Direito Administrativo',
    explanation: 'Princípio expresso no art. 37 da Constituição Federal que orienta a Administração Pública a atuar com qualidade, produtividade e bom uso dos recursos públicos, sem afastar a legalidade.'
  }
];

let currentConceptIndex = 0;
const reviewedConcepts = new Set(); // Temporary state, reset on refresh.
const conceptName = document.querySelector('#concept-name');
const conceptCategory = document.querySelector('#concept-category');
const conceptExplanation = document.querySelector('#concept-explanation');
const conceptCounter = document.querySelector('#concept-counter');
const conceptFeedback = document.querySelector('#concept-feedback');
const reviewedButton = document.querySelector('#mark-reviewed');

function renderConcept() {
  const concept = concepts[currentConceptIndex];
  conceptName.textContent = concept.name;
  conceptCategory.textContent = concept.category;
  conceptExplanation.textContent = concept.explanation;
  conceptCounter.textContent = `${currentConceptIndex + 1} de ${concepts.length}`;
  const alreadyReviewed = reviewedConcepts.has(currentConceptIndex);
  reviewedButton.disabled = alreadyReviewed;
  reviewedButton.textContent = alreadyReviewed ? '✓ Revisado' : '♡ Marcar como revisado';
  conceptFeedback.textContent = alreadyReviewed ? '✓ Este conceito já foi revisado.' : '';
}

reviewedButton.addEventListener('click', () => {
  reviewedConcepts.add(currentConceptIndex);
  renderConcept();
  conceptFeedback.textContent = '✓ Muito bem! Conceito marcado como revisado.';
});

document.querySelector('#next-concept').addEventListener('click', () => {
  // Cycle back to the first concept after the fourth.
  currentConceptIndex = (currentConceptIndex + 1) % concepts.length;
  renderConcept();
});

renderConcept();


// Flashcard Drop: demonstration content, independent from Concept Drops.
const flashcards = [
  { name: 'Taylorismo', category: 'Administração Geral', answer: 'Teoria da Administração Científica de Frederick Taylor, baseada na racionalização e padronização do trabalho para aumentar a eficiência.' },
  { name: 'Gestão de Pessoas', category: 'Administração Geral', answer: 'Conjunto de práticas voltadas à gestão, desenvolvimento e valorização das pessoas nas organizações.' },
  { name: 'Anonimização', category: 'LGPD', answer: 'Utilização de meios técnicos razoáveis e disponíveis para impedir que um dado seja associado a uma pessoa identificável.' },
  { name: 'Princípio da Eficiência', category: 'Direito Administrativo', answer: 'Princípio que exige da Administração Pública a busca pelos melhores resultados possíveis na prestação dos serviços públicos, com qualidade e uso adequado dos recursos.' }
];
let flashcardIndex = 0;
const flashcardAssessments = new Map(); // In-memory only.
const flipButton = document.querySelector('#flashcard-flip');
const assessmentArea = document.querySelector('#flashcard-assessment');
const flashFeedback = document.querySelector('#flashcard-feedback');
const prevFlash = document.querySelector('#flashcard-prev');
const nextFlash = document.querySelector('#flashcard-next');

function renderFlashcard() {
  const card = flashcards[flashcardIndex];
  document.querySelector('#flashcard-name').textContent = card.name;
  document.querySelector('#flashcard-category').textContent = card.category;
  document.querySelector('#flashcard-answer').textContent = card.answer;
  document.querySelector('#flashcard-counter').textContent = `Cartão ${flashcardIndex + 1} de ${flashcards.length}`;
  flipButton.classList.remove('is-flipped');
  flipButton.setAttribute('aria-pressed', 'false');
  flipButton.setAttribute('aria-label', `Revelar resposta: ${card.name}`);
  assessmentArea.hidden = true;
  flashFeedback.textContent = '';
  prevFlash.disabled = flashcardIndex === 0;
  nextFlash.disabled = flashcardIndex === flashcards.length - 1;
  nextFlash.textContent = nextFlash.disabled ? 'Último cartão ✓' : 'Próximo cartão →';
}

flipButton.addEventListener('click', () => {
  const revealed = flipButton.classList.toggle('is-flipped');
  flipButton.setAttribute('aria-pressed', String(revealed));
  flipButton.setAttribute('aria-label', revealed ? 'Voltar à frente do cartão' : `Revelar resposta: ${flashcards[flashcardIndex].name}`);
  assessmentArea.hidden = !revealed;
  flashFeedback.textContent = revealed && flashcardAssessments.has(flashcardIndex)
    ? flashcardAssessments.get(flashcardIndex) : '';
});

function assessFlashcard(message) {
  flashcardAssessments.set(flashcardIndex, message);
  flashFeedback.textContent = message;
}
document.querySelector('#flashcard-not-yet').addEventListener('click', () => assessFlashcard('♡ Tudo bem! Você pode revisar este cartão novamente.'));
document.querySelector('#flashcard-got-it').addEventListener('click', () => assessFlashcard('✓ Muito bem! Você lembrou deste conceito.'));
prevFlash.addEventListener('click', () => { if (flashcardIndex > 0) { flashcardIndex--; renderFlashcard(); } });
nextFlash.addEventListener('click', () => { if (flashcardIndex < flashcards.length - 1) { flashcardIndex++; renderFlashcard(); } });
renderFlashcard();

// Entire active Drop cards open their respective screens; buttons also work via data-go.
document.querySelectorAll('#home .drop-card:has([data-go]), #drops .drop-card:has([data-go])').forEach((card) => {
  card.addEventListener('click', (event) => {
    if (event.target.closest('button')) return;
    showView(card.querySelector('[data-go]').dataset.go);
  });
});

// Questão Drop: original demonstration questions, not past exam questions.
const questions = [
  {
    topic: 'Conceito de dado pessoal · Art. 5º, I',
    statement: 'De acordo com o art. 5º, I, da LGPD, dado pessoal é:',
    options: [
      'Informação relacionada a pessoa natural identificada ou identificável.',
      'Informação relacionada exclusivamente a pessoas jurídicas.',
      'Apenas informação classificada como dado pessoal sensível.',
      'Qualquer informação disponível publicamente na internet.'
    ],
    correct: 0,
    explanation: 'O art. 5º, I, define dado pessoal como informação relacionada a pessoa natural identificada ou identificável.'
  },
  {
    topic: 'Dados pessoais sensíveis · Art. 5º, II',
    statement: 'Qual das alternativas apresenta um exemplo de dado pessoal sensível segundo a LGPD?',
    options: [
      'A cor favorita de uma pessoa.',
      'Informação de saúde associada a um indivíduo.',
      'O endereço público de uma empresa.',
      'O número de identificação de um produto.'
    ],
    correct: 1,
    explanation: 'Dados referentes à saúde estão expressamente incluídos na definição de dado pessoal sensível do art. 5º, II.'
  },
  {
    topic: 'Anonimização · Art. 5º, XI',
    statement: 'De acordo com a LGPD, a anonimização consiste em:',
    options: [
      'Excluir todas as informações de um banco de dados.',
      'Criptografar informações sem alterar as possibilidades de identificação.',
      'Utilizar meios técnicos razoáveis e disponíveis no momento do tratamento para impedir a associação do dado a um indivíduo.',
      'Publicar informações pessoais sem identificar sua fonte.'
    ],
    correct: 2,
    explanation: 'O art. 5º, XI, define anonimização como a utilização de meios técnicos razoáveis e disponíveis no momento do tratamento pelos quais um dado perde a possibilidade de associação, direta ou indireta, a um indivíduo.'
  },
  {
    topic: 'Agentes de tratamento · Art. 5º, VI e VII',
    statement: 'Segundo a LGPD, qual é a diferença entre controlador e operador?',
    options: [
      'O controlador toma decisões sobre o tratamento de dados pessoais, enquanto o operador realiza o tratamento em nome do controlador.',
      'Ambos exercem exatamente a mesma função jurídica.',
      'O operador determina as finalidades do tratamento e o controlador apenas armazena dados.',
      'Nenhum deles participa do tratamento de dados pessoais.'
    ],
    correct: 0,
    explanation: 'O art. 5º, VI e VII, distingue o controlador, a quem competem as decisões referentes ao tratamento, do operador, que realiza o tratamento de dados pessoais em nome do controlador.'
  }
];
let questionIndex = 0;
let selectedOption = null;
let answerConfirmed = false;
let correctAnswers = 0;
const questionOptions = document.querySelector('#question-options');
const questionConfirm = document.querySelector('#question-confirm');
const questionResult = document.querySelector('#question-result');

function renderQuestion() {
  const question = questions[questionIndex];
  selectedOption = null;
  answerConfirmed = false;
  document.querySelector('#question-topic').textContent = `LGPD · ${question.topic}`;
  document.querySelector('#question-counter').textContent = `Questão ${questionIndex + 1} de ${questions.length}`;
  document.querySelector('#question-statement').textContent = question.statement;
  document.querySelector('.question-progress').setAttribute('aria-valuemax', String(questions.length));
  document.querySelector('.question-progress').setAttribute('aria-valuenow', String(questionIndex + 1));
  document.querySelector('#question-progress-fill').style.width = `${(questionIndex + 1) / questions.length * 100}%`;
  document.querySelector('#question-validation').textContent = '';
  questionResult.hidden = true;
  questionConfirm.hidden = false;
  questionConfirm.disabled = true;
  questionOptions.replaceChildren();

  question.options.forEach((text, index) => {
    const label = document.createElement('label');
    label.className = 'question-option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = 'answer';
    input.value = String(index);
    const letter = document.createElement('span');
    letter.className = 'option-letter';
    letter.textContent = `${'ABCD'[index]})`;
    const content = document.createElement('span');
    content.className = 'option-text';
    content.textContent = text;
    label.append(input, letter, content);
    input.addEventListener('change', () => {
      if (answerConfirmed) return;
      selectedOption = index;
      questionConfirm.disabled = false;
      document.querySelector('#question-validation').textContent = '';
    });
    questionOptions.append(label);
  });
}

questionConfirm.addEventListener('click', () => {
  if (answerConfirmed) return;
  if (selectedOption === null) {
    document.querySelector('#question-validation').textContent = 'Selecione uma alternativa antes de confirmar.';
    return;
  }
  answerConfirmed = true;
  const question = questions[questionIndex];
  const isCorrect = selectedOption === question.correct;
  if (isCorrect) correctAnswers++;
  questionOptions.querySelectorAll('.question-option').forEach((label, index) => {
    label.querySelector('input').disabled = true;
    label.classList.add('is-locked');
    if (index === question.correct) label.classList.add('is-correct');
    if (index === selectedOption && !isCorrect) label.classList.add('is-incorrect');
  });
  document.querySelector('#question-result-heading').textContent = isCorrect ? '✓ Você acertou!' : '♡ Vamos aprender com essa questão!';
  document.querySelector('#question-correct-answer').textContent = `Resposta correta: ${'ABCD'[question.correct]}) ${question.options[question.correct]}`;
  document.querySelector('#question-explanation').textContent = question.explanation;
  questionResult.hidden = false;
  questionConfirm.hidden = true;
  document.querySelector('#question-next').textContent = questionIndex === questions.length - 1 ? 'Ver resultado →' : 'Próxima questão →';
});

document.querySelector('#question-next').addEventListener('click', () => {
  if (!answerConfirmed) return;
  if (questionIndex < questions.length - 1) {
    questionIndex++;
    renderQuestion();
  } else {
    document.querySelector('#question-play').hidden = true;
    document.querySelector('#question-complete').hidden = false;
    document.querySelector('#question-score').textContent = `Você acertou ${correctAnswers} de ${questions.length} questões!`;
  }
});

document.querySelector('#question-retry').addEventListener('click', () => {
  questionIndex = 0;
  correctAnswers = 0;
  document.querySelector('#question-complete').hidden = true;
  document.querySelector('#question-play').hidden = false;
  renderQuestion();
});
renderQuestion();

// Discursiva Express: three original prompts and independent local drafts.
const writingChallenges = [
  { title: 'Proteção de dados pessoais', prompt: 'Explique a diferença entre dado pessoal e dado pessoal sensível, apresentando um exemplo de cada categoria conforme a Lei Geral de Proteção de Dados.' },
  { title: 'Princípios do tratamento', prompt: 'Explique dois princípios previstos na LGPD que devem orientar as atividades de tratamento de dados pessoais.' },
  { title: 'Direitos dos titulares', prompt: 'Apresente dois direitos dos titulares de dados pessoais previstos na LGPD e explique sua importância para a proteção da privacidade.' }
];
const writingStorageKey = 'pomo-doro-discursiva-express-v1';
let writingIndex = 0;
let writingDrafts = ['', '', ''];
let writingSaved = [false, false, false];
const writingAnswer = document.querySelector('#writing-answer');
const writingFeedback = document.querySelector('#writing-feedback');
const writingSaveState = document.querySelector('#writing-save-state');
const writingPrev = document.querySelector('#writing-prev');
const writingNext = document.querySelector('#writing-next');

// Storage may be unavailable in private or restricted browser environments.
try {
  const stored = JSON.parse(localStorage.getItem(writingStorageKey) || 'null');
  if (Array.isArray(stored) && stored.length === writingChallenges.length && stored.every(item => typeof item === 'string')) {
    writingDrafts = stored.slice();
    writingSaved = stored.map(() => true);
  }
} catch (error) { /* The editor still works without persistent storage. */ }

function countWritingWords(text) {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/u).length : 0;
}
function updateWritingStatus() {
  const count = countWritingWords(writingAnswer.value);
  document.querySelector('#writing-words').textContent = `${count} ${count === 1 ? 'palavra' : 'palavras'}`;
  writingSaveState.textContent = writingSaved[writingIndex] ? '✓ Salvo neste navegador' : 'Alterações não salvas';
}
function renderWritingChallenge() {
  const challenge = writingChallenges[writingIndex];
  document.querySelector('#writing-counter').textContent = `Desafio ${writingIndex + 1} de ${writingChallenges.length}`;
  document.querySelector('#writing-topic').textContent = challenge.title;
  document.querySelector('#writing-prompt').textContent = challenge.prompt;
  writingAnswer.value = writingDrafts[writingIndex];
  writingFeedback.textContent = '';
  writingPrev.disabled = writingIndex === 0;
  writingNext.disabled = writingIndex === writingChallenges.length - 1;
  updateWritingStatus();
}
writingAnswer.addEventListener('input', () => {
  writingDrafts[writingIndex] = writingAnswer.value;
  writingSaved[writingIndex] = false;
  writingFeedback.textContent = '';
  updateWritingStatus();
});
document.querySelector('#writing-clear').addEventListener('click', () => {
  writingAnswer.value = '';
  writingDrafts[writingIndex] = '';
  writingSaved[writingIndex] = false;
  writingFeedback.textContent = '♡ Resposta limpa. Você pode começar novamente.';
  updateWritingStatus();
  writingAnswer.focus();
});
document.querySelector('#writing-copy').addEventListener('click', async () => {
  if (!writingAnswer.value) { writingFeedback.textContent = 'Escreva uma resposta antes de copiar.'; return; }
  try {
    if (!navigator.clipboard || !window.isSecureContext) throw new Error('Clipboard unavailable');
    await navigator.clipboard.writeText(writingAnswer.value);
    writingFeedback.textContent = '✓ Resposta copiada!';
  } catch (error) {
    // Fallback for file:// pages and browsers without Clipboard API access.
    writingAnswer.focus();
    writingAnswer.select();
    try {
      if (!document.execCommand('copy')) throw new Error('Copy blocked');
      writingFeedback.textContent = '✓ Resposta copiada!';
    } catch (copyError) {
      writingFeedback.textContent = 'Selecione o texto e use Ctrl+C (ou Copiar no celular).';
    }
  }
});
document.querySelector('#writing-save').addEventListener('click', () => {
  writingDrafts[writingIndex] = writingAnswer.value;
  try {
    localStorage.setItem(writingStorageKey, JSON.stringify(writingDrafts));
    // All drafts are persisted together, including edits made in other challenges.
    writingSaved = writingSaved.map((saved, index) => index === writingIndex ? true : saved);
    writingFeedback.textContent = '✓ Resposta salva neste navegador!';
  } catch (error) {
    writingFeedback.textContent = 'Não foi possível salvar neste navegador. Copie sua resposta para não perdê-la.';
  }
  updateWritingStatus();
});
writingPrev.addEventListener('click', () => {
  if (writingIndex > 0) { writingIndex--; renderWritingChallenge(); }
});
writingNext.addEventListener('click', () => {
  if (writingIndex < writingChallenges.length - 1) { writingIndex++; renderWritingChallenge(); }
});
renderWritingChallenge();

// Pomo Timer: one interval, with Date.now() deadlines to avoid tab-throttling drift.
// Focus automatically leads to a 5-minute break; a finished break stops the cycle.
const timerModes = document.querySelectorAll('.timer-mode');
const timerCircle = document.querySelector('#timer-circle');
const timerDisplay = document.querySelector('#timer-display');
const timerPhase = document.querySelector('#timer-phase');
const timerSubtitle = document.querySelector('#timer-subtitle');
const timerMessage = document.querySelector('#timer-message');
const timerStart = document.querySelector('#timer-start');
const timerPause = document.querySelector('#timer-pause');
const timerResume = document.querySelector('#timer-resume');
const timerReset = document.querySelector('#timer-reset');
const BREAK_MS = 5 * 60 * 1000;
let focusMinutes = 25;
let timerStage = 'focus';
let timerState = 'idle'; // idle, running, paused, finished
let timerRemainingMs = focusMinutes * 60 * 1000;
let timerDeadline = null;
let timerInterval = null;

function stageDuration() { return timerStage === 'focus' ? focusMinutes * 60000 : BREAK_MS; }
function formatCountdown(ms) {
  const seconds = Math.ceil(Math.max(0, ms) / 1000);
  return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}
function updateTimerDisplay() {
  const duration = stageDuration();
  const percent = Math.max(0, Math.min(100, timerRemainingMs / duration * 100));
  timerDisplay.textContent = formatCountdown(timerRemainingMs);
  timerCircle.style.background = `conic-gradient(${timerStage === 'focus' ? 'var(--rose)' : 'var(--dark-lavender)'} ${percent}%, #f0e7f3 ${percent}%)`;
  timerCircle.setAttribute('aria-valuenow', String(Math.round(percent)));
  timerCircle.classList.toggle('break', timerStage === 'break');
  timerPhase.textContent = timerStage === 'focus' ? '✦ FOCO' : '♡ PAUSA';
  timerSubtitle.textContent = timerStage === 'focus' ? 'Um momento só seu ♡' : 'Respire e descanse ✧';
  timerStart.hidden = timerState !== 'idle' && timerState !== 'finished';
  timerPause.hidden = timerState !== 'running';
  timerResume.hidden = timerState !== 'paused';
  timerReset.hidden = false;
  timerStart.textContent = timerState === 'finished' ? 'Começar de novo' : 'Iniciar';
}
function stopTimerInterval() {
  if (timerInterval !== null) clearInterval(timerInterval);
  timerInterval = null;
}
function timerTick() {
  if (timerState !== 'running') return;
  const now = Date.now();
  // Use the deadline, not the number of callbacks, so inactive tabs do not slow time.
  if (now >= timerDeadline) {
    if (timerStage === 'focus') {
      const focusEndedAt = timerDeadline;
      timerStage = 'break';
      timerDeadline = focusEndedAt + BREAK_MS;
      timerMessage.textContent = '✳ Foco concluído! Sua pausa de 5 minutos começou.';
    }
    if (now >= timerDeadline && timerStage === 'break') {
      timerRemainingMs = 0;
      timerState = 'finished';
      stopTimerInterval();
      timerMessage.textContent = '✧ Pausa concluída! Que tal mais um ciclo?';
      updateTimerDisplay();
      return;
    }
  }
  timerRemainingMs = Math.max(0, timerDeadline - now);
  updateTimerDisplay();
}
function startTimer() {
  stopTimerInterval();
  if (timerState === 'finished') {
    timerStage = 'focus';
    timerRemainingMs = stageDuration();
  }
  timerState = 'running';
  timerDeadline = Date.now() + timerRemainingMs;
  timerMessage.textContent = timerStage === 'focus' ? '✦ Seu tempo de foco começou. Você consegue!' : '♡ Sua pausa começou.';
  timerTick();
  timerInterval = setInterval(timerTick, 250);
  updateTimerDisplay();
}
function resetTimer() {
  stopTimerInterval();
  timerStage = 'focus';
  timerState = 'idle';
  timerDeadline = null;
  timerRemainingMs = stageDuration();
  timerMessage.textContent = 'Pronta para começar? Um minuto de cada vez.';
  updateTimerDisplay();
}
timerStart.addEventListener('click', startTimer);
timerPause.addEventListener('click', () => {
  if (timerState !== 'running') return;
  timerTick(); // Capture the exact remaining time, including a possible phase transition.
  if (timerState !== 'running') return;
  timerRemainingMs = Math.max(0, timerDeadline - Date.now());
  timerState = 'paused';
  stopTimerInterval();
  timerMessage.textContent = 'Pausado. Retome quando estiver pronta. ♡';
  updateTimerDisplay();
});
timerResume.addEventListener('click', () => {
  if (timerState === 'paused') startTimer();
});
timerReset.addEventListener('click', resetTimer);
timerModes.forEach((button) => button.addEventListener('click', () => {
  const minutes = Number(button.dataset.minutes);
  if (minutes !== 25 && minutes !== 50) return;
  focusMinutes = minutes;
  timerModes.forEach((mode) => {
    const selected = mode === button;
    mode.classList.toggle('selected', selected);
    mode.setAttribute('aria-pressed', String(selected));
  });
  resetTimer(); // Switching modes starts a fresh focus period.
}));
// Refresh on returning to the tab; only one interval is ever active.
document.addEventListener('visibilitychange', () => { if (!document.hidden) timerTick(); });
updateTimerDisplay();

// Meu Edital: illustrative curriculum. Not an official ANPD syllabus.
const editalCatalog = [
  { id: 'lgpd', name: 'LGPD', topics: [
    ['dados', 'Dados pessoais e dados sensíveis'],
    ['anonimizacao', 'Anonimização'],
    ['principios', 'Princípios do tratamento'],
    ['agentes', 'Agentes de tratamento'],
    ['direitos', 'Direitos dos titulares']
  ] },
  { id: 'direito', name: 'Direito Administrativo', topics: [
    ['eficiencia', 'Princípio da eficiência'],
    ['atos', 'Atos administrativos'],
    ['poderes', 'Poderes administrativos']
  ] },
  { id: 'administracao', name: 'Administração Pública', topics: [
    ['taylorismo', 'Teorias da administração (Taylorismo)'],
    ['pessoas', 'Gestão de pessoas'],
    ['planejamento', 'Planejamento organizacional']
  ] },
  { id: 'governanca', name: 'Governança e Segurança da Informação', topics: [
    ['riscos', 'Gestão de riscos'],
    ['seguranca', 'Segurança da informação'],
    ['governanca', 'Governança de TI']
  ] }
];
const editalKey = 'pomo-doro-meu-edital-v1';
const defaultEdital = () => ({ concurso: 'ANPD', topics: { lgpd: ['dados', 'anonimizacao', 'principios', 'agentes', 'direitos'] } });
let savedEdital = defaultEdital();
try {
  const raw = JSON.parse(localStorage.getItem(editalKey) || 'null');
  if (raw && typeof raw.concurso === 'string' && raw.topics && typeof raw.topics === 'object' && !Array.isArray(raw.topics)) {
    savedEdital = {
      concurso: raw.concurso.slice(0, 120) || 'ANPD',
      topics: Object.fromEntries(editalCatalog.map(subject => [subject.id,
        subject.topics.filter(([id]) => Array.isArray(raw.topics[subject.id]) && raw.topics[subject.id].includes(id)).map(([id]) => id)
      ]))
    };
  }
} catch (error) { /* Fall back to the example if storage is unavailable. */ }
const editalForm = document.querySelector('#edital-form');
const editalSubjects = document.querySelector('#edital-subjects');
const editalFeedback = document.querySelector('#edital-feedback');

function buildEditalForm(values = savedEdital) {
  editalSubjects.replaceChildren();
  editalCatalog.forEach(subject => {
    const section = document.createElement('section');
    section.className = 'edital-subject';
    const header = document.createElement('label');
    header.className = 'edital-subject-head';
    const subjectCheck = document.createElement('input');
    subjectCheck.type = 'checkbox';
    subjectCheck.dataset.subject = subject.id;
    subjectCheck.checked = (values.topics[subject.id] || []).length > 0;
    header.append(subjectCheck, document.createTextNode(subject.name));
    const topics = document.createElement('div');
    topics.className = 'edital-topics';
    subject.topics.forEach(([id, title]) => {
      const label = document.createElement('label');
      const check = document.createElement('input');
      check.type = 'checkbox';
      check.dataset.topic = id;
      check.dataset.parent = subject.id;
      check.checked = (values.topics[subject.id] || []).includes(id);
      label.append(check, document.createTextNode(title));
      topics.append(label);
    });
    subjectCheck.addEventListener('change', () => {
      topics.querySelectorAll('input').forEach(check => { check.checked = subjectCheck.checked; });
      editalFeedback.textContent = 'Alterações não salvas.';
    });
    topics.addEventListener('change', () => {
      subjectCheck.checked = [...topics.querySelectorAll('input')].some(check => check.checked);
      editalFeedback.textContent = 'Alterações não salvas.';
    });
    section.append(header, topics);
    editalSubjects.append(section);
  });
  document.querySelector('#edital-concurso').value = values.concurso;
}
function selectedEditalTopics() {
  return new Set(Object.values(savedEdital.topics).flat());
}
function contentMatches(subject, topic) {
  const selected = selectedEditalTopics();
  const subjectSelected = (savedEdital.topics[subject] || []).length > 0;
  return subjectSelected && (topic === null || selected.has(topic));
}
// Metadata maps existing examples to the demonstration curriculum.
// Unmatched examples remain available, but are placed after matching ones.
const conceptMetadata = [
  ['administracao', 'taylorismo'], ['administracao', 'pessoas'],
  ['lgpd', 'anonimizacao'], ['direito', 'eficiencia']
];
const flashcardMetadata = conceptMetadata;
const questionMetadata = ['dados', 'dados', 'anonimizacao', 'agentes'];
const writingMetadata = ['dados', 'principios', 'direitos'];
function prioritizedIndices(metadata) {
  return metadata.map((entry, index) => ({ index, match: Array.isArray(entry)
    ? contentMatches(entry[0], entry[1]) : contentMatches('lgpd', entry) }))
    .sort((a, b) => Number(b.match) - Number(a.match))
    .map(item => item.index);
}
let conceptOrder = [0, 1, 2, 3];
let flashcardOrder = [0, 1, 2, 3];
let questionOrder = [0, 1, 2, 3];
let writingOrder = [0, 1, 2];
function refreshEditalIntegration() {
  document.querySelector('#home-exam-name').textContent = `Concurso: ${savedEdital.concurso}`;
  const chosen = editalCatalog.filter(subject => (savedEdital.topics[subject.id] || []).length);
  const count = chosen.reduce((sum, subject) => sum + savedEdital.topics[subject.id].length, 0);
  document.querySelector('#edital-summary-concurso').textContent = `Concurso: ${savedEdital.concurso}`;
  document.querySelector('#edital-summary-count').textContent = `${chosen.length} disciplina(s) · ${count} assunto(s) selecionado(s)`;
  const list = document.querySelector('#edital-summary-list');
  list.replaceChildren();
  chosen.forEach(subject => {
    const item = document.createElement('li');
    item.textContent = `${subject.name}: ${savedEdital.topics[subject.id].length} assunto(s)`;
    list.append(item);
  });
  if (!chosen.length) {
    const item = document.createElement('li'); item.textContent = 'Nenhuma disciplina selecionada.'; list.append(item);
  }
  conceptOrder = prioritizedIndices(conceptMetadata);
  flashcardOrder = prioritizedIndices(flashcardMetadata);
  questionOrder = prioritizedIndices(questionMetadata);
  writingOrder = prioritizedIndices(writingMetadata);
  const totalMatches = conceptMetadata.filter(([subject, topic]) => contentMatches(subject, topic)).length
    + flashcardMetadata.filter(([subject, topic]) => contentMatches(subject, topic)).length
    + questionMetadata.filter(topic => contentMatches('lgpd', topic)).length
    + writingMetadata.filter(topic => contentMatches('lgpd', topic)).length;
  document.querySelector('#drops-selection-note').textContent = totalMatches
    ? `✳ ${totalMatches} exemplos correspondem aos assuntos selecionados e aparecem primeiro nas atividades. Outros exemplos continuam disponíveis para exploração.`
    : '♡ Ainda não há Drops disponíveis para os assuntos selecionados. Os exemplos existentes continuam acessíveis, mas não correspondem à sua seleção.';
  // Reset sequence positions only when the saved preferences change.
  currentConceptIndex = conceptOrder[0]; renderConcept();
  flashcardIndex = flashcardOrder[0]; renderFlashcard();
  questionIndex = questionOrder[0]; correctAnswers = 0;
  document.querySelector('#question-complete').hidden = true;
  document.querySelector('#question-play').hidden = false;
  renderQuestion();
  writingIndex = writingOrder[0]; renderWritingChallenge();
}
function collectEditalForm() {
  const topics = {};
  editalCatalog.forEach(subject => {
    topics[subject.id] = [...editalSubjects.querySelectorAll(`input[data-parent="${subject.id}"]:checked`)].map(input => input.dataset.topic);
  });
  return { concurso: document.querySelector('#edital-concurso').value.trim(), topics };
}
editalForm.addEventListener('submit', event => {
  event.preventDefault();
  const next = collectEditalForm();
  if (!next.concurso) { editalFeedback.textContent = 'Informe o nome do concurso.'; return; }
  try {
    localStorage.setItem(editalKey, JSON.stringify(next));
  } catch (error) {
    editalFeedback.textContent = 'Não foi possível salvar neste navegador. Verifique as permissões de armazenamento.';
    return;
  }
  savedEdital = next;
  refreshEditalIntegration();
  editalFeedback.textContent = '✓ Seu edital foi salvo neste navegador!';
});
document.querySelector('#edital-concurso').addEventListener('input', () => { editalFeedback.textContent = 'Alterações não salvas.'; });
document.querySelector('#edital-reset').addEventListener('click', () => {
  buildEditalForm(defaultEdital());
  editalFeedback.textContent = 'Exemplo restaurado no formulário. Clique em Salvar meu edital para confirmar.';
});

// Sequence-aware navigation: matches first, while preserving all original examples.
// Existing render functions and answer logic are reused, not replaced.
function moveOrdered(current, order, delta) {
  const position = order.indexOf(current);
  return order[Math.max(0, Math.min(order.length - 1, position + delta))];
}
// Prioritization is applied when moving through examples via their existing controls.
// Rebind by cloning only the relevant navigation buttons, retaining other features.
function replaceClickHandler(id, handler) {
  const original = document.querySelector(id);
  const fresh = original.cloneNode(true);
  original.replaceWith(fresh);
  fresh.addEventListener('click', handler);
  return fresh;
}
replaceClickHandler('#next-concept', () => {
  const position = conceptOrder.indexOf(currentConceptIndex);
  currentConceptIndex = conceptOrder[(position + 1) % conceptOrder.length];
  renderConcept();
});
const prioritizedPrevFlash = replaceClickHandler('#flashcard-prev', () => {
  if (flashcardOrder.indexOf(flashcardIndex) > 0) { flashcardIndex = moveOrdered(flashcardIndex, flashcardOrder, -1); renderFlashcard(); }
});
const prioritizedNextFlash = replaceClickHandler('#flashcard-next', () => {
  if (flashcardOrder.indexOf(flashcardIndex) < flashcardOrder.length - 1) { flashcardIndex = moveOrdered(flashcardIndex, flashcardOrder, 1); renderFlashcard(); }
});
// Keep the original render function; correct boundary controls after rendering.
const originalRenderFlashcard = renderFlashcard;
renderFlashcard = function () {
  originalRenderFlashcard();
  prioritizedPrevFlash.disabled = flashcardOrder.indexOf(flashcardIndex) === 0;
  prioritizedNextFlash.disabled = flashcardOrder.indexOf(flashcardIndex) === flashcardOrder.length - 1;
  prioritizedNextFlash.textContent = prioritizedNextFlash.disabled ? 'Último cartão ✓' : 'Próximo cartão →';
};
replaceClickHandler('#question-next', () => {
  if (!answerConfirmed) return;
  const position = questionOrder.indexOf(questionIndex);
  if (position < questionOrder.length - 1) {
    questionIndex = questionOrder[position + 1]; renderQuestion();
  } else {
    document.querySelector('#question-play').hidden = true;
    document.querySelector('#question-complete').hidden = false;
    document.querySelector('#question-score').textContent = `Você acertou ${correctAnswers} de ${questions.length} questões!`;
  }
});
replaceClickHandler('#question-retry', () => {
  questionIndex = questionOrder[0]; correctAnswers = 0;
  document.querySelector('#question-complete').hidden = true;
  document.querySelector('#question-play').hidden = false;
  renderQuestion();
});
const prioritizedWritingPrev = replaceClickHandler('#writing-prev', () => {
  if (writingOrder.indexOf(writingIndex) > 0) { writingIndex = moveOrdered(writingIndex, writingOrder, -1); renderWritingChallenge(); }
});
const prioritizedWritingNext = replaceClickHandler('#writing-next', () => {
  if (writingOrder.indexOf(writingIndex) < writingOrder.length - 1) { writingIndex = moveOrdered(writingIndex, writingOrder, 1); renderWritingChallenge(); }
});
const originalRenderWriting = renderWritingChallenge;
renderWritingChallenge = function () {
  originalRenderWriting();
  prioritizedWritingPrev.disabled = writingOrder.indexOf(writingIndex) === 0;
  prioritizedWritingNext.disabled = writingOrder.indexOf(writingIndex) === writingOrder.length - 1;
  document.querySelector('#writing-counter').textContent = `Desafio ${writingOrder.indexOf(writingIndex) + 1} de ${writingChallenges.length}`;
};
const originalRenderQuestion = renderQuestion;
renderQuestion = function () {
  originalRenderQuestion();
  const position = questionOrder.indexOf(questionIndex);
  document.querySelector('#question-counter').textContent = `Questão ${position + 1} de ${questions.length}`;
  document.querySelector('.question-progress').setAttribute('aria-valuenow', String(position + 1));
  document.querySelector('#question-progress-fill').style.width = `${(position + 1) / questions.length * 100}%`;
};
// Match the final-question button to the personalized order.
const originalConfirm = document.querySelector('#question-confirm');
originalConfirm.addEventListener('click', () => {
  if (answerConfirmed) document.querySelector('#question-next').textContent = questionOrder.indexOf(questionIndex) === questionOrder.length - 1 ? 'Ver resultado →' : 'Próxima questão →';
});

buildEditalForm();
refreshEditalIntegration();
