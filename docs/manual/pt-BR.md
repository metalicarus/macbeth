# Manual do Macbeth

[English](en.md) · [Español](es.md)

O Macbeth é um editor de texto feito para o teatro. A peça é guardada como estrutura (atos, cenas, rubricas, falas e personagens), e a formatação acontece sozinha enquanto você digita. Do mesmo arquivo saem o texto para ler, o PDF para imprimir, a tabela de cenas e o ensaio.

- [Primeiros passos](#primeiros-passos)
- [A tela](#a-tela)
- [Escrever](#escrever)
- [Personagens](#personagens)
- [Formatação e idioma da peça](#formatação-e-idioma-da-peça)
- [Dirigir: cortes, notas e revisões](#dirigir-cortes-notas-e-revisões)
- [Estrutura](#estrutura)
- [Ensaiar](#ensaiar)
- [Arquivos](#arquivos)
- [PDF](#pdf)
- [Visual, língua e atualizações](#visual-língua-e-atualizações)
- [Atalhos](#atalhos)

## Primeiros passos

Para instalar, veja [Como instalar](../../README.md#como-instalar) no README.

Na primeira vez, o Macbeth abre a **peça de exemplo**, Macbeth inteira em inglês, e mostra um guia rápido da tela. Mexa à vontade no exemplo: ele não é salvo a menos que você peça. Para vê-lo de novo, use o menu **?** → **Abrir peça de exemplo**; para rever o guia, **?** → **Guia de boas-vindas**.

Para começar a sua peça, clique em **Novo** (Ctrl+N). A peça nova já vem com um ato e uma cena.

## A tela

- **Barra do alto:** os modos (**Escrever**, **Estrutura**, **Ensaiar**), os arquivos (**Novo**, **Abrir**, **Importar**, **Exportar PDF**, **Salvar**), o visual (**Papel** ou **Coxia**), os botões que mostram ou escondem o **Sumário** e o painel **Peça**, a língua da interface e o menu **?**.
- **Sumário**, à esquerda: atos e cenas da peça, com quantas falas há em cada cena. Clique numa cena para ir até ela. Embaixo, **Nesta cena** mostra quem fala na cena onde está o cursor.
- **Página**, no centro: o texto da peça.
- **Painel Peça**, à direita: folha de rosto, idioma e formatação, revisões, notas, personagens e o dicionário da peça.

**Zoom.** Para ler maior ou ver mais texto de uma vez, use o controle **− 100% +** no alto da página, **Ctrl+=** e **Ctrl+−**, ou Ctrl + rodinha do mouse. Clique no número, ou aperte **Ctrl+0**, para voltar a 100%. O zoom vai de 50% a 200%, muda só a tela (o PDF continua igual) e fica guardado neste computador.

## Escrever

A peça é feita de **elementos**: ato, cena, rubrica e fala. A fala tem três partes: o nome do personagem, o parentético opcional (como "baixo" ou "para Banquo") e o texto.

Você não precisa escolher o elemento: **Enter** e **Tab** fazem isso.

- **Enter** no fim de um elemento cria o próximo, na ordem natural: ato → cena → rubrica → fala → outra fala.
- **Enter** no nome do personagem ou no parentético vai para o texto da fala.
- **Tab** avança dentro da fala: personagem → parentético → texto. Numa rubrica, **Tab** a transforma em fala, e o que estava escrito vira o nome do personagem.
- **Shift+Tab** volta para o nome do personagem; numa fala vazia, ela volta a ser rubrica.
- **Shift+Enter** quebra o verso sem sair da fala.
- **(** no nome vazio transforma a fala em rubrica; no texto vazio da fala, abre o parentético.

Atalhos no estilo Fountain: numa rubrica, escreva "Ato II", "Cena 3" ou um nome em maiúsculas, como "MACBETH", e aperte Enter. A rubrica vira ato, cena ou fala.

Ao digitar o nome do personagem, o Macbeth sugere os que já existem. Use ↑ e ↓ para escolher, Enter para aceitar e ir ao texto, ou Tab para aceitar e ir ao parentético.

**Corretor ortográfico.** As palavras desconhecidas ficam sublinhadas, no idioma da peça. Clique com o botão direito numa delas para ver sugestões, ignorar a palavra até fechar o app ou acrescentá-la ao **dicionário da peça**. Esse dicionário fica no painel Peça e vai junto com o arquivo. Os nomes dos personagens são aceitos automaticamente.

## Personagens

Ao escrever um nome novo numa fala, o personagem é cadastrado sozinho. No painel Peça, em **Personagens**, você pode:

- cadastrar personagens antes de escrever;
- renomear: o nome muda em todas as falas;
- trocar a cor, usada na tabela de cenas e no ensaio;
- escrever uma descrição curta, que aparece na página de personagens do PDF;
- remover quem não tem falas.

## Formatação e idioma da peça

No painel Peça:

- **Formatação:** **Em linha**, o padrão das edições brasileiras (nome, travessão e fala na mesma linha), ou **Centralizado**, o padrão em inglês (nome centralizado sobre a fala). Vale para a tela e para o PDF.
- **Idioma do texto:** a língua em que a peça está escrita. Ele decide o corretor ortográfico e como os nomes vão para maiúsculas. É independente da língua da interface.
- **Folha de rosto:** título, subtítulo e autoria. Com título, o PDF ganha folha de rosto e página de personagens.

## Dirigir: cortes, notas e revisões

**Cortes.** Selecione um trecho e aperte **Ctrl+Shift+X** (ou o botão **Cortar**). Sem seleção, corta a fala ou rubrica inteira. O trecho fica riscado em vermelho, mas o texto continua guardado: repita o atalho para desfazer o corte. A opção **Mostrar cortes** esconde ou mostra os trechos cortados na tela.

**Notas.** Com o cursor numa fala ou rubrica, aperte **Ctrl+Alt+M** (ou **Nova nota** no painel). A nota aparece como um alfinete numerado na margem e fica listada no painel, onde pode ser editada, marcada como resolvida ou apagada. As notas não vão para o PDF.

**Revisões coloridas.** Depois de distribuir a peça, abra **Revisões** no painel e clique em **Nova revisão**. A partir daí, o que você mudar fica marcado na cor da revisão, com uma barra na margem. As cores seguem a sequência usada em teatro e cinema: azul, rosa, amarela, verde, dourada, bege, salmão e cereja. No PDF, as linhas alteradas ganham um asterisco na margem, cada página traz a revisão no alto e a folha de rosto lista todas elas.

- Só a revisão atual fica marcada. Ao começar a próxima, as marcas da anterior saem do texto e ela fica no histórico.
- Desfazer uma mudança tira a marca dela.
- Cortes e notas não contam como mudança.

## Estrutura

O modo **Estrutura** mostra uma tabela: um personagem por linha, uma cena por coluna, e um quadrado onde o personagem fala. Clique num nome para destacá-lo, ou num quadrado para ir à cena no texto. Serve para ver quem está em cena, quanto cada um fala e quais papéis nunca se cruzam.

## Ensaiar

No modo **Ensaiar**, escolha o personagem em **Estou ensaiando** e o trecho (uma cena ou a peça inteira). As suas falas aparecem **ocultas**, só com as **primeiras letras** ou **visíveis**. A deixa (o fim da fala anterior, ou a fala inteira) aparece destacada.

Em **Tamanho do texto**, aumente ou diminua a letra do ensaio (também com Ctrl+= e Ctrl+−), independente do zoom do Escrever.

Diga a sua fala e confira: clique nela ou aperte **Espaço** (ou Enter) para mostrá-la. O contador mostra quantas falas você já conferiu; **Recomeçar** volta ao início.

## Arquivos

- **Salvar** (Ctrl+S) grava a peça num arquivo `.mbth`. **Salvar como** (Ctrl+Shift+S) grava com outro nome.
- **Abrir** (Ctrl+O) abre um `.mbth`. No computador, também dá para abrir com duplo clique no arquivo. A setinha ao lado de **Abrir** mostra os **arquivos recentes**.
- **Importar** (Ctrl+I) traz uma peça de `.docx` (Word), `.odt` (LibreOffice) ou Fountain. O Macbeth tenta reconhecer atos, cenas, personagens e falas; confira o resultado e salve como `.mbth`.
- **Cópia de segurança:** enquanto há alterações não salvas, o Macbeth guarda uma cópia a cada poucos segundos. Se o app ou o computador cair, ele oferece recuperar o trabalho na próxima abertura. O seu arquivo não é tocado.

O arquivo `.mbth` guarda tudo: texto, personagens, cortes, notas, revisões e o dicionário da peça.

## PDF

**Exportar PDF** (Ctrl+P) gera o PDF em A4, com fonte Courier Prime e páginas numeradas. Com título, ele começa com a folha de rosto e a página de personagens, na ordem em que cada um entra em cena.

Se a peça tiver cortes, há duas versões:

- **PDF do espetáculo** (Ctrl+P): sem os trechos cortados.
- **PDF da direção** (Ctrl+Shift+P): com os cortes riscados.

## Visual, língua e atualizações

- **Papel** é o visual claro, para escrever de dia; **Coxia** é o escuro, para a sala de ensaio.
- A língua da interface (português, inglês ou espanhol) fica no botão ao lado do menu **?**. Por padrão, segue a do sistema.
- No computador, o Macbeth procura versões novas ao abrir e pergunta antes de instalar. O trabalho não salvo vai para a cópia de segurança e volta depois da atualização.

## Atalhos

O menu **?** → **Atalhos de teclado** (ou Ctrl+/ ou F1) mostra a lista completa. No macOS, use ⌘ no lugar de Ctrl.

| Atalho | O que faz |
|---|---|
| Ctrl+N | Nova peça |
| Ctrl+O | Abrir |
| Ctrl+I | Importar `.docx`, `.odt` ou Fountain |
| Ctrl+S / Ctrl+Shift+S | Salvar / Salvar como |
| Ctrl+P / Ctrl+Shift+P | PDF do espetáculo / PDF da direção |
| Enter | Próximo elemento |
| Tab / Shift+Tab | Avança / volta dentro da fala |
| Shift+Enter | Quebra o verso |
| Ctrl+Z / Ctrl+Shift+Z | Desfazer / Refazer |
| Ctrl+Shift+X | Cortar ou descortar |
| Ctrl+Alt+M | Nova nota |
| Ctrl+= / Ctrl+− / Ctrl+0 | Aumenta / diminui / volta a 100% o zoom |
| Espaço | No ensaio, mostra a próxima fala sua |
| Ctrl+/ ou F1 | Atalhos de teclado |
