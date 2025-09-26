let todasAsPecas = [];
let maoJogador = [];
let maoBots = [];
let mesa = [];

const tabuleiro = document.getElementById("tabuleiro");
const maoJogadorDiv = document.getElementById("mao-jogador");
const mensagens = document.getElementById("mensagens");

const menuDiv = document.getElementById("menu");
const jogoDiv = document.getElementById("jogo");
const botaoIniciar = document.getElementById("botao-iniciar");
const opcoesBotDiv = document.getElementById("opcoes-bot");
const botaoReiniciar = document.getElementById("botao-reiniciar");

let numeroDeBots = 1;
let jogoAtivo = false;

const nomesBots = ["Pombal", "Alex", "Guizin"];

botaoIniciar.onclick = () => {
  opcoesBotDiv.style.display = "block";
};

document.querySelectorAll(".botao-bots").forEach(btn => {
  btn.onclick = () => {
    numeroDeBots = parseInt(btn.dataset.bots);
    iniciarJogo();
    menuDiv.style.display = "none";
    jogoDiv.style.display = "block";

    // Mostrar ou esconder áreas dos bots conforme número escolhido
    for(let i=0; i<3; i++) {
      const areaBot = document.getElementById(`mao-bot-${i}`)?.parentElement;
      if(areaBot) areaBot.style.display = i < numeroDeBots ? 'flex' : 'none';
    }
  };
});

botaoReiniciar.onclick = () => {
  menuDiv.style.display = "block";
  jogoDiv.style.display = "none";
  opcoesBotDiv.style.display = "none";
  resetarJogo();
};

function resetarJogo() {
  todasAsPecas = [];
  maoJogador = [];
  maoBots = [];
  mesa = [];
  mensagens.innerText = "";
  jogoAtivo = false;
}

function criarPecas() {
  todasAsPecas = [];
  for (let i = 0; i <= 6; i++) {
    for (let j = i; j <= 6; j++) {
      todasAsPecas.push([i, j]);
    }
  }
}

function embaralhar(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
}

function distribuir() {
  embaralhar(todasAsPecas);
  maoJogador = todasAsPecas.splice(0, 7);
  maoBots = [];
  for (let i = 0; i < numeroDeBots; i++) {
    maoBots.push(todasAsPecas.splice(0, 7));
  }
}

function renderizarPeca(peca) {
  const div = document.createElement("div");
  div.classList.add("domino");
  div.innerHTML = `${peca[0]}<hr>${peca[1]}`;
  return div;
}

function atualizarMesa() {
  tabuleiro.innerHTML = "";
  mesa.forEach(peca => {
    const div = renderizarPeca(peca);
    div.classList.add("na-mesa");
    tabuleiro.appendChild(div);
  });
}

function atualizarMaoBots() {
  for(let i = 0; i < 3; i++) {
    const maoBotDiv = document.getElementById(`mao-bot-${i}`);
    if(!maoBotDiv) continue;
    if(i >= numeroDeBots) {
      maoBotDiv.innerHTML = "";
      continue;
    }
    maoBotDiv.innerHTML = "";
    maoBots[i].forEach(peca => {
      const div = renderizarPeca(peca);
      div.style.cursor = "default";
      maoBotDiv.appendChild(div);
    });
  }
}

function atualizarMao() {
  maoJogadorDiv.innerHTML = "";
  let podeJogar = false;
  maoJogador.forEach((peca, index) => {
    const div = renderizarPeca(peca);

    if (pecaPodeSerJogada(peca)) {
      podeJogar = true;
      div.onclick = () => {
        if (!jogoAtivo) return;
        jogarPeca(peca, index, "jogador");
      };
    } else {
      div.classList.add("invalido");
    }

    maoJogadorDiv.appendChild(div);
  });

  if(!podeJogar && jogoAtivo) {
    mensagens.innerText = "Você não tem peça válida. Pulando sua vez...";
    setTimeout(() => jogadaBots(0), 1000);
  } else if(podeJogar && jogoAtivo) {
    mensagens.innerText = "Sua vez!";
  }
}

function atualizarMaoCompleta() {
  atualizarMao();
  atualizarMaoBots();
}

function pecaPodeSerJogada(peca) {
  if (mesa.length === 0) return true;
  const esquerda = mesa[0][0];
  const direita = mesa[mesa.length - 1][1];
  return (
    peca[0] === esquerda ||
    peca[1] === esquerda ||
    peca[0] === direita ||
    peca[1] === direita
  );
}

function jogarPeca(peca, index, jogador) {
  if (mesa.length === 0) {
    mesa.push(peca);
  } else {
    const esquerda = mesa[0][0];
    const direita = mesa[mesa.length - 1][1];

    if (peca[1] === esquerda) {
      mesa.unshift(peca);
    } else if (peca[0] === esquerda) {
      mesa.unshift([peca[1], peca[0]]);
    } else if (peca[0] === direita) {
      mesa.push(peca);
    } else if (peca[1] === direita) {
      mesa.push([peca[1], peca[0]]);
    } else {
      return;
    }
  }

  if (jogador === "jogador") {
    maoJogador.splice(index, 1);
  } else {
    maoBots[jogador].splice(index, 1);
  }

  atualizarMesa();
  atualizarMaoCompleta();
  checarVitoria();

  if (jogador === "jogador" && jogoAtivo) {
    setTimeout(() => jogadaBots(0), 800);
  }
}

function jogadaBots(botIndex) {
  if (!jogoAtivo) return;

  if (botIndex >= numeroDeBots) {
    mensagens.innerText = "Sua vez!";
    atualizarMao();
    return;
  }

  const mao = maoBots[botIndex];
  for (let i = 0; i < mao.length; i++) {
    if (pecaPodeSerJogada(mao[i])) {
      mensagens.innerText = `${nomesBots[botIndex]} jogou.`;
      jogarPeca(mao[i], i, botIndex);
      setTimeout(() => jogadaBots(botIndex + 1), 800);
      return;
    }
  }

  mensagens.innerText = `${nomesBots[botIndex]} passou a vez.`;
  setTimeout(() => jogadaBots(botIndex + 1), 800);
}

function checarVitoria() {
  if (maoJogador.length === 0) {
    mensagens.innerText = "Você venceu!";
    finalizarJogo();
    return;
  }

  for (let i = 0; i < numeroDeBots; i++) {
    if (maoBots[i].length === 0) {
      mensagens.innerText = `${nomesBots[i]} venceu!`;
      finalizarJogo();
      return;
    }
  }
}

function finalizarJogo() {
  jogoAtivo = false;
  const pecas = document.querySelectorAll(".domino");
  pecas.forEach(p => (p.onclick = null));
  botaoReiniciar.style.display = "inline-block";
}

function iniciarJogo() {
  resetarJogo();
  criarPecas();
  distribuir();
  atualizarMesa();
  atualizarMaoCompleta();
  jogoAtivo = true;
  mensagens.innerText = "Sua vez!";
  botaoReiniciar.style.display = "none";

  // Ajustar áreas dos bots conforme número de bots
  for(let i=0; i<3; i++) {
    const areaBot = document.getElementById(`mao-bot-${i}`)?.parentElement;
    if(areaBot) areaBot.style.display = i < numeroDeBots ? 'flex' : 'none';
  }
}
