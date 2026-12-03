/* ===================== CONFIGURAÇÃO DE PERSONAGENS =====================
   Para adicionar um personagem novo:
   1. Coloque a imagem (quadrada, ~200x200) em ./imagens/
   2. Adicione um objeto no array abaixo com id único, nome, img e lema.
   A galeria de seleção se monta sozinha a partir deste array.          */
const PERSONAGENS = [
	{ id: 'harry',     nome: 'Harry',    img: './imagens/harry.jpg',     lema: 'A magia do bem prevaleceu! ⚡' },
	{ id: 'rony',      nome: 'Rony',     img: './imagens/rony.png',      lema: 'Coragem e lealdade venceram! 🦁' },
	{ id: 'hermione',  nome: 'Hermione', img: './imagens/hermione.png',  lema: 'Conhecimento é poder! 📚' },
	{ id: 'voldemort', nome: 'Voldemort',img: './imagens/voldemort.jpg', lema: 'As Artes das Trevas triunfaram... 🐍' },
];

const personagemPorId = (id) => PERSONAGENS.find(p => p.id === id);


/* ===================== ESTADO DO JOGO ===================== */
const casas = document.querySelectorAll('.casa');
let turno = 1;          // jogador da vez: 1 ou 2
let vencedor = '_';     // id do personagem vencedor, ou '_' se não há vencedor

const jogadores = {
	1: { nome: '', charId: null },
	2: { nome: '', charId: null },
};


/* ===================== SELEÇÃO DE DUELISTAS (SETUP) ===================== */
const setup = document.getElementById('setup');
const tabuleiro = document.getElementById('tabuleiro');
const elVez = document.getElementById('vez');
const setupErro = document.getElementById('setup-erro');

//Monta as galerias de avatares para os dois jogadores a partir de PERSONAGENS
function montarGalerias() {
	[1, 2].forEach(n => {
		const galeria = document.getElementById('galeria' + n);
		galeria.innerHTML = '';
		PERSONAGENS.forEach(p => {
			const btn = document.createElement('button');
			btn.type = 'button';
			btn.className = 'avatar';
			btn.dataset.char = p.id;
			btn.innerHTML = `<img src="${p.img}" alt="${p.nome}" onerror="this.classList.add('sem-img')"><span>${p.nome}</span>`;
			btn.addEventListener('click', () => selecionarPersonagem(n, p.id));
			galeria.appendChild(btn);
		});
	});
}

//Registra a escolha de personagem de um jogador e destaca o avatar escolhido
function selecionarPersonagem(n, charId) {
	jogadores[n].charId = charId;
	const galeria = document.getElementById('galeria' + n);
	galeria.querySelectorAll('.avatar').forEach(a => {
		a.classList.toggle('selecionado', a.dataset.char === charId);
	});
	setupErro.textContent = '';
}

//Valida as escolhas e inicia a partida
function comecarDuelo() {
	const c1 = jogadores[1].charId;
	const c2 = jogadores[2].charId;

	if (!c1 || !c2) {
		setupErro.textContent = 'Cada jogador precisa escolher um personagem.';
		return;
	}
	if (c1 === c2) {
		setupErro.textContent = 'Os jogadores devem escolher personagens diferentes.';
		return;
	}

	jogadores[1].nome = document.getElementById('nome1').value.trim() || personagemPorId(c1).nome;
	jogadores[2].nome = document.getElementById('nome2').value.trim() || personagemPorId(c2).nome;

	setup.classList.add('oculto');
	tabuleiro.classList.remove('oculto');
	elVez.classList.remove('oculto');
	reiniciarPartida();
}

document.getElementById('btn-comecar').addEventListener('click', comecarDuelo);


/* ===================== JOGO ===================== */

//Resposta ao clique em cada casa do tabuleiro
casas.forEach(casa => {
	casa.addEventListener('click', () => {
		//ignora se a casa já está preenchida ou se a partida acabou
		if (casa.value !== '_' || vencedor !== '_') return;

		const personagem = personagemPorId(jogadores[turno].charId);
		casa.value = personagem.id;                       // marca a casa com o id do personagem
		casa.style.backgroundImage = `url('${personagem.img}')`;
		casa.style.backgroundSize = 'cover';              // preenche sem distorcer (recorta se necessário)
		casa.style.backgroundPosition = 'center';
		casa.style.backgroundRepeat = 'no-repeat';

		vencedor = vitoria();

		if (vencedor !== '_') {
			finalizarVitoria(vencedor);
		} else if (tabuleiroCheio()) {
			mostrarEmpate();
		} else {
			turno = (turno === 1) ? 2 : 1;                // passa a vez
			atualizarVez();
		}
	});
});

//Reinicia o tabuleiro, sorteia quem começa e esconde o overlay
function reiniciarPartida() {
	casas.forEach(casa => {
		casa.value = '_';
		casa.style.color = '#ffffff00';
		casa.style.backgroundColor = '#ffffff25';
		casa.style.backgroundImage = 'none';
		casa.style.borderColor = '#000';
	});

	vencedor = '_';
	esconderOverlay();
	turno = (Math.random() < 0.5) ? 1 : 2;                // sorteia o jogador inicial
	atualizarVez();
}

//Atualiza o indicador de "vez do jogador"
function atualizarVez() {
	const jog = jogadores[turno];
	const p = personagemPorId(jog.charId);
	elVez.innerHTML = `Vez de <strong>${escaparHtml(jog.nome)}</strong> ` +
		`<img class="vez-avatar" src="${p.img}" alt="" onerror="this.style.display='none'">`;
}

//Verifica se todas as casas foram preenchidas (empate)
function tabuleiroCheio() {
	for (let i = 0; i < 9; i++) {
		if (casas[i].value === '_') return false;
	}
	return true;
}

//Verifica se há vitória, colore a linha vencedora e retorna o id do vencedor (ou '_')
function vitoria() {
	const linhas = [
		[0, 1, 2], [3, 4, 5], [6, 7, 8],   // horizontais
		[0, 3, 6], [1, 4, 7], [2, 5, 8],   // verticais
		[0, 4, 8], [2, 4, 6],              // diagonais
	];

	for (const [a, b, c] of linhas) {
		if (casas[a].value !== '_' &&
			casas[a].value === casas[b].value &&
			casas[b].value === casas[c].value) {
			[a, b, c].forEach(i => casas[i].style.borderColor = '#0F0');
			return casas[a].value;
		}
	}
	return '_';
}

//Descobre qual jogador venceu, registra no ranking e mostra o overlay
function finalizarVitoria(charId) {
	const jogadorVencedor = (jogadores[1].charId === charId) ? jogadores[1] : jogadores[2];
	registrarVitoria(jogadorVencedor.nome);
	mostrarVencedor(jogadorVencedor, personagemPorId(charId));
}


/* ===================== OVERLAY DE FIM DE PARTIDA ===================== */
const overlay = document.getElementById('overlay');
const overlayImg = document.getElementById('overlay-img');
const overlayTitulo = document.getElementById('overlay-titulo');
const overlaySub = document.getElementById('overlay-sub');
const overlayRanking = document.getElementById('overlay-ranking');

//Mostra o overlay comemorando o jogador vencedor
function mostrarVencedor(jogador, personagem) {
	overlayImg.src = personagem.img;
	overlayImg.alt = personagem.nome;
	overlayImg.style.display = 'block';
	overlayImg.onerror = () => { overlayImg.style.display = 'none'; };
	overlayTitulo.textContent = `${jogador.nome} venceu!`;
	overlaySub.textContent = `Jogando como ${personagem.nome} — ${personagem.lema}`;
	renderRanking(overlayRanking, 5);
	overlay.classList.remove('oculto');
}

//Mostra o overlay de empate (velha)
function mostrarEmpate() {
	overlayImg.style.display = 'none';
	overlayTitulo.textContent = 'Deu velha!';
	overlaySub.textContent = 'Nenhum bruxo levou a melhor. 🪄';
	renderRanking(overlayRanking, 5);
	overlay.classList.remove('oculto');
}

function esconderOverlay() {
	overlay.classList.add('oculto');
	btnResultado.classList.add('oculto');
}

//Botão flutuante para reabrir a modal de resultado
const btnResultado = document.getElementById('btn-resultado');

//Fecha a modal para ver a sequência vitoriosa no tabuleiro (sem reiniciar a partida)
document.getElementById('overlay-fechar').addEventListener('click', () => {
	overlay.classList.add('oculto');
	btnResultado.classList.remove('oculto');
});

//Reabre a modal de resultado com o mesmo conteúdo
btnResultado.addEventListener('click', () => {
	overlay.classList.remove('oculto');
	btnResultado.classList.add('oculto');
});

document.getElementById('overlay-jogar').addEventListener('click', reiniciarPartida);
document.getElementById('overlay-trocar').addEventListener('click', () => {
	esconderOverlay();
	tabuleiro.classList.add('oculto');
	elVez.classList.add('oculto');
	setup.classList.remove('oculto');
});


/* ===================== RANKING (localStorage) ===================== */
const RANKING_KEY = 'duelo-das-varinhas-ranking';

function carregarRanking() {
	try {
		return JSON.parse(localStorage.getItem(RANKING_KEY)) || {};
	} catch {
		return {};
	}
}

function salvarRanking(ranking) {
	localStorage.setItem(RANKING_KEY, JSON.stringify(ranking));
}

function registrarVitoria(nome) {
	const ranking = carregarRanking();
	ranking[nome] = (ranking[nome] || 0) + 1;
	salvarRanking(ranking);
}

//Retorna o ranking ordenado por número de vitórias (maior primeiro)
function rankingOrdenado() {
	return Object.entries(carregarRanking()).sort((a, b) => b[1] - a[1]);
}

//Renderiza o ranking dentro de um elemento; limite = nº máximo de linhas (opcional)
function renderRanking(elemento, limite) {
	const lista = rankingOrdenado();
	if (lista.length === 0) {
		elemento.innerHTML = '<p class="ranking-vazio">Nenhuma vitória registrada ainda.</p>';
		return;
	}
	const linhas = (limite ? lista.slice(0, limite) : lista).map(([nome, vitorias], i) => `
		<li>
			<span class="pos">${i + 1}º</span>
			<span class="nome">${escaparHtml(nome)}</span>
			<span class="vit">${vitorias} ${vitorias === 1 ? 'vitória' : 'vitórias'}</span>
		</li>`).join('');
	elemento.innerHTML = `<ol class="ranking-lista">${linhas}</ol>`;
}

//Overlay do ranking completo
const rankingOverlay = document.getElementById('ranking-overlay');
const rankingLista = document.getElementById('ranking-lista');

document.getElementById('btn-ranking').addEventListener('click', () => {
	renderRanking(rankingLista);
	rankingOverlay.classList.remove('oculto');
});
document.getElementById('ranking-fechar').addEventListener('click', () => {
	rankingOverlay.classList.add('oculto');
});
document.getElementById('ranking-limpar').addEventListener('click', () => {
	if (confirm('Tem certeza que deseja apagar todo o ranking?')) {
		localStorage.removeItem(RANKING_KEY);
		renderRanking(rankingLista);
	}
});

//Escapa texto para evitar que nomes de jogadores quebrem o HTML
function escaparHtml(texto) {
	const div = document.createElement('div');
	div.textContent = texto;
	return div.innerHTML;
}


/* ===================== MÚSICA (contorna o bloqueio de autoplay) ===================== */
const tema = document.getElementById('tema');
const btnMusica = document.getElementById('btn-musica');
let musicaLigada = false;

function atualizarIconeMusica() {
	btnMusica.textContent = musicaLigada ? '🔊' : '🔇';
}

btnMusica.addEventListener('click', () => {
	if (musicaLigada) {
		tema.pause();
		musicaLigada = false;
		atualizarIconeMusica();
	} else {
		tema.play().then(() => { musicaLigada = true; atualizarIconeMusica(); }).catch(() => {});
	}
});

//Inicia a música no primeiro clique em qualquer lugar (exigência dos navegadores)
function iniciarMusica() {
	tema.play().then(() => { musicaLigada = true; atualizarIconeMusica(); }).catch(() => {});
	document.removeEventListener('click', iniciarMusica);
}
document.addEventListener('click', iniciarMusica);


/* ===================== INICIALIZAÇÃO ===================== */
montarGalerias();
