# Macbeth

Editor de texto feito para o teatro: escrever, dirigir e ensaiar uma peça a partir do mesmo arquivo.

A peça é tratada como estrutura (atos, cenas, rubricas, falas e personagens), e não como texto corrido. A formatação acontece sozinha enquanto se digita.

## O que já faz

- **Escrever:** editor estruturado, com Enter, Tab e atalhos no estilo Fountain; cadastro de personagens, com sugestão do nome e renomear em todo o texto; corretor ortográfico na língua da peça, com dicionário próprio de cada peça.
- **Formatar:** "Em linha" (o padrão das edições brasileiras) ou "Centralizado" (o padrão em inglês), escolhida por peça.
- **Dirigir:** cortes que podem ser desfeitos, notas pessoais na margem e revisões coloridas, que marcam o que mudou em cada rodada (e podem ser excluídas, se começadas por engano).
- **Organizar:** sumário de atos e cenas e a tabela de quem fala em cada cena (modo Estrutura).
- **Ensaiar:** o ator escolhe o personagem e passa o texto com as próprias falas ocultas ou só com as primeiras letras, a partir da deixa.
- **Arquivos:** abrir e salvar `.mbth` (também com duplo clique), salvamento automático, arquivos recentes, cópia de segurança do que não foi salvo e importação de `.docx`, `.odt` e Fountain.
- **PDF:** folha de rosto, página de personagens, versão do espetáculo (sem os cortes) e cópia da direção (com os cortes riscados), com asterisco nas linhas revisadas.
- **Interface:** visuais Papel (claro) e Coxia (escuro), em português, inglês e espanhol, com zoom no texto, guia de boas-vindas, peça de exemplo e [manual](https://metalicarus.github.io/macbeth/manual/).

## Próximos passos

**Versão gratuita (no próprio computador)**

- Localizar e substituir no texto (Ctrl+F e Ctrl+H).
- Exportar a peça em Fountain, o formato de texto puro usado por outros editores.
- Pontos de extensão, para que novos modos, painéis e itens de menu possam ser acrescentados sem mexer no núcleo.
- Testar e ajustar as versões de Windows e macOS, que até agora só foram compiladas.
- Assinar digitalmente os instaladores de Windows e macOS.

**Mais adiante**

Dependem de um servidor ou de um pacote à parte, e não fazem parte deste repositório.

- Dobras de elenco: sugerir quais papéis um mesmo ator pode fazer.
- Modo Palco: planta baixa com as marcações ligadas às deixas.
- Importação de `.docx` com mais fidelidade.
- Sincronização entre aparelhos e salvamento no Google Drive.
- Colaboração em tempo real, com permissões (quem edita, quem comenta, quem só lê).
- Notas da direção compartilhadas com o elenco.
- Ensaiar no celular, com a peça distribuída pela produção ao elenco.

## Como instalar

Baixe o instalador do seu sistema na página de [releases](https://github.com/metalicarus/macbeth/releases/latest):

| Sistema | Arquivo |
|---|---|
| Windows | `.msi` ou `-setup.exe` |
| macOS (Apple Silicon: M1 em diante) | `_aarch64.dmg` |
| macOS (Intel) | `_x64.dmg` |
| Linux (Debian, Ubuntu, Mint…) | `.deb` |
| Linux (Fedora, openSUSE…) | `.rpm` |
| Linux (qualquer distribuição) | `.AppImage` |

Os instaladores ainda não são assinados digitalmente, então o sistema avisa na primeira vez:

- **Windows:** na janela "O Windows protegeu o computador", clique em **Mais informações** e depois em **Executar assim mesmo**.
- **macOS:** arraste o Macbeth para Aplicativos. Na primeira vez, clique nele com o botão direito, escolha **Abrir** e confirme. Se o sistema disser que o app "está danificado", rode no Terminal `xattr -dr com.apple.quarantine /Applications/Macbeth.app`.
- **Linux (.AppImage):** dê permissão de execução (`chmod +x Macbeth_*.AppImage`) e abra.

Depois de instalado, o Macbeth se atualiza sozinho: ao abrir, ele avisa quando há uma versão nova e pergunta antes de instalar.

## Primeiros passos

1. Na primeira vez, o Macbeth abre a peça de exemplo (Macbeth inteira, em inglês) e um guia rápido da tela.
2. Clique em **Novo** para começar a sua peça. No texto, Enter cria o próximo elemento (ato, cena, rubrica, fala) e Tab passa do nome do personagem para a fala.
3. Salve como `.mbth` e exporte o PDF quando quiser.

O manual completo está no [site do Macbeth](https://metalicarus.github.io/macbeth/manual/) (também em [inglês](https://metalicarus.github.io/macbeth/en/manual/) e [espanhol](https://metalicarus.github.io/macbeth/es/manual/)). Dentro do app, ele abre pelo menu **?**.

## Estrutura do repositório

```
packages/core/   regras da peça em TypeScript puro, sem dependência de Vue
packages/ui/     componentes Vue compartilhados
apps/web/        o aplicativo Vue
apps/desktop/    casca de desktop com Tauri 2
```

## Como rodar

Requisitos: Node 22 ou mais novo, pnpm (via `corepack enable`) e, para o desktop, Rust e as [dependências do Tauri](https://v2.tauri.app/start/prerequisites/) do seu sistema.

```bash
pnpm install
pnpm desktop     # abre o app de desktop
pnpm dev         # abre só a versão web, em http://localhost:1420
pnpm test        # roda os testes
```

Para gerar os instaladores na sua máquina (`pnpm -C apps/desktop tauri build`), as atualizações precisam ser assinadas: defina `TAURI_SIGNING_PRIVATE_KEY` (o caminho da chave privada) e `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. No GitHub Actions, os dois são segredos do repositório.

## Licença

[GNU Affero General Public License v3.0](LICENSE). Veja também [CONTRIBUTING.md](CONTRIBUTING.md).
