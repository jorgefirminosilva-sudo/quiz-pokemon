const pokeImg = document.getElementById('pokemon-img');
const loadingText = document.getElementById('loading');
const optionsContainer = document.getElementById('options-container');
const feedbackMsg = document.getElementById('feedback-msg');
const nextBtn = document.getElementById('next-btn');
const scoreDisplay = document.getElementById('score');

let score = 0;
let correctPokemon = null;

// Gera um número aleatório entre 1 e 493
function getRandomId() {
  return Math.floor(Math.random() * 493) + 1;
}

// Busca os dados de um Pokémon pelo ID na PokéAPI
async function fetchPokemon(id) {
  const response = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
  return await response.json();
}

async function startNewRound() {
  // Reseta a tela para a nova rodada
  pokeImg.classList.add('hidden', 'silhouette');
  loadingText.classList.remove('hidden');
  optionsContainer.innerHTML = '';
  feedbackMsg.textContent = '';
  nextBtn.classList.add('hidden');

  // Sorteia 4 IDs únicos
  const ids = new Set();
  while (ids.size < 4) {
    ids.add(getRandomId());
  }

  // Busca os 4 Pokémon em paralelo na API
  const pokemonList = await Promise.all(
    Array.from(ids).map(id => fetchPokemon(id))
  );

  // Escolhe aleatoriamente qual dos 4 será o correto
  const correctIndex = Math.floor(Math.random() * 4);
  correctPokemon = pokemonList[correctIndex];

  // Carrega a imagem do Pokémon correto
  pokeImg.src =
    correctPokemon.sprites.other['official-artwork'].front_default ||
    correctPokemon.sprites.front_default;

  pokeImg.onload = () => {
    loadingText.classList.add('hidden');
    pokeImg.classList.remove('hidden');
  };

  // Cria os 4 botões de resposta
  pokemonList.forEach(pokemon => {
    const button = document.createElement('button');
    button.classList.add('option-btn');
    button.textContent = pokemon.name;
    button.addEventListener('click', () => checkAnswer(button, pokemon.name));
    optionsContainer.appendChild(button);
  });
}

function checkAnswer(selectedBtn, selectedName) {
  // Revela as cores do Pokémon
  pokeImg.classList.remove('silhouette');

  const allButtons = document.querySelectorAll('.option-btn');
  allButtons.forEach(btn => {
    btn.disabled = true; // Trava os cliques após responder
    if (btn.textContent === correctPokemon.name) {
      btn.classList.add('correct'); // Marca o certo em verde
    }
  });

  if (selectedName === correctPokemon.name) {
    score += 10;
    scoreDisplay.textContent = score;
    feedbackMsg.textContent = `Acertou! É o ${correctPokemon.name.toUpperCase()}!`;
    feedbackMsg.style.color = '#28a745';
  } else {
    selectedBtn.classList.add('wrong'); // Marca o erro em vermelho
    feedbackMsg.textContent = `Errou! Era o ${correctPokemon.name.toUpperCase()}.`;
    feedbackMsg.style.color = '#dc3545';
  }

  nextBtn.classList.remove('hidden');
}

nextBtn.addEventListener('click', startNewRound);

// Inicia a primeira rodada ao abrir a página
startNewRound();