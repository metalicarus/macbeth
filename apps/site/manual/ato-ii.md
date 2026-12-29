---
part: ato-2
title: 'Ato II: Escrever'
---

A peça é feita de **elementos**: ato, cena, rubrica e fala. A fala tem três partes: o nome do personagem, o parentético opcional (como "baixo" ou "para Banquo") e o texto.

Você não precisa escolher o elemento: <kbd>Enter</kbd> e <kbd>Tab</kbd> fazem isso.

## Enter e Tab

::: tip
Enter anda para a frente na peça; Tab anda para dentro da fala.
:::

- <kbd>Enter</kbd> no fim de um elemento cria o próximo, na ordem natural: ato → cena → rubrica → fala → outra fala.
- <kbd>Enter</kbd> no nome do personagem ou no parentético vai para o texto da fala.
- <kbd>Tab</kbd> avança dentro da fala: personagem → parentético → texto. Numa rubrica, <kbd>Tab</kbd> a transforma em fala, e o que estava escrito vira o nome do personagem.
- <kbd>Shift</kbd>+<kbd>Tab</kbd> volta para o nome do personagem; numa fala vazia, ela volta a ser rubrica.
- <kbd>Shift</kbd>+<kbd>Enter</kbd> quebra o verso sem sair da fala.
- <kbd>(</kbd> no nome vazio transforma a fala em rubrica; no texto vazio da fala, abre o parentético.

## Atalhos no estilo Fountain

Numa rubrica, escreva "Ato II", "Cena 3" ou um nome em maiúsculas, como "MACBETH", e aperte <kbd>Enter</kbd>. A rubrica vira ato, cena ou fala.

::: tip
Quem já escreve em Fountain não precisa mudar de hábito.
:::

Ao digitar o nome do personagem, o Macbeth sugere os que já existem. Use <kbd>↑</kbd> e <kbd>↓</kbd> para escolher, <kbd>Enter</kbd> para aceitar e ir ao texto, ou <kbd>Tab</kbd> para aceitar e ir ao parentético.

## Localizar e substituir

*A partir da versão 1.2.*

<kbd>Ctrl</kbd>+<kbd>F</kbd> abre a busca no alto da página; <kbd>Ctrl</kbd>+<kbd>H</kbd> abre também o campo **Substituir por**. No macOS, substituir é <kbd>⌥</kbd>+<kbd>⌘</kbd>+<kbd>F</kbd>.

- A busca passa por títulos, rubricas, nomes, parentéticos e falas. "voce" também encontra "Você"; o botão **Áa** diferencia maiúsculas e acentos.
- <kbd>Enter</kbd> vai para o próximo achado e <kbd>Shift</kbd>+<kbd>Enter</kbd> para o anterior. <kbd>Esc</kbd> fecha a busca e deixa o cursor no achado.
- **Trocar este** troca o achado em destaque e passa ao seguinte; **Trocar todos** troca a peça inteira de uma vez. <kbd>Ctrl</kbd>+<kbd>Z</kbd> desfaz.
- Nomes de personagens não são trocados pela busca. Para isso, renomeie o personagem no painel **Peça**.

## Corretor ortográfico

As palavras desconhecidas ficam sublinhadas, no idioma da peça. Clique com o botão direito numa delas para ver sugestões, ignorar a palavra até fechar o app ou acrescentá-la ao **dicionário da peça**. Esse dicionário fica no painel **Peça** e vai junto com o arquivo. Os nomes dos personagens são aceitos automaticamente.

## Personagens

Ao escrever um nome novo numa fala, o personagem é cadastrado sozinho. No painel **Peça**, em **Personagens**, você pode:

- cadastrar personagens antes de escrever;
- renomear: o nome muda em todas as falas;
- trocar a cor, usada na tabela de cenas e no ensaio;
- escrever uma descrição curta, que aparece na página de personagens do PDF;
- remover quem não tem falas.

::: tip
Renomeou? Todas as falas mudam juntas.
:::

## Formatação e idioma da peça

No painel **Peça**:

- **Formatação:** **Em linha**, o padrão das edições brasileiras (nome, travessão e fala na mesma linha), ou **Centralizado**, o padrão em inglês (nome centralizado sobre a fala). Vale para a tela e para o PDF.
- **Idioma do texto:** a língua em que a peça está escrita. Ele decide o corretor ortográfico e como os nomes vão para maiúsculas. É independente da língua da interface.
- **Folha de rosto:** título, subtítulo e autoria. Com título, o PDF ganha folha de rosto e página de personagens.
