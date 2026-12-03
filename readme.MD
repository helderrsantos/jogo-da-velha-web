## Primeiro Projeto

Esse é um jogo da velha inspirado no Harry Potter, onde foi utilizado apenas HTML, CSS e JavaScript.

Projeto com alguns detalhes:

-tela de seleção: cada jogador digita o nome e escolhe seu personagem (Harry, Rony, Hermione ou Voldemort);

-sorteio para inicio da partida;

-imagem dos personagens conforme a jogada;

-indicador de quem é a vez;

-botão reiniciar a partida;

-mudança de cor da borda dos inputs (vitória), nas casas iguais;

-modal comemorativa ao fim da partida (vitória ou empate), mostrando o vencedor;

-ranking de vitórias por jogador, salvo no navegador (localStorage);

-trilha sonora do tema (botão para ligar/desligar).

## Como adicionar um novo personagem

1. Coloque a imagem (de preferência quadrada) na pasta `imagens/`;
2. Adicione uma linha no array `PERSONAGENS` no início de `game.js`, informando `id`, `nome`, `img` e `lema`.

A galeria de seleção se monta automaticamente a partir desse array.

## Tecnologias Utilizadas

HTML, CSS e JS

