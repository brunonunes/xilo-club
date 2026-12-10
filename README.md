# Xilo Club

[Abrir o aplicativo](https://brunonunes.github.io/xilo-club/)

[![CI](https://github.com/brunonunes/xilo-club/actions/workflows/ci.yml/badge.svg)](https://github.com/brunonunes/xilo-club/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Guia para tocar cantigas em um xilofone físico de oito teclas. Siga as notas por cor e número, ajuste a velocidade e acompanhe o som-guia sintetizado no navegador. A letra aparece uma linha por vez, com destaque da palavra cantada. A preferência de som-guia é lembrada ao reabrir.

JavaScript nativo, Web Components e nenhum serviço externo ou dependência de execução. A interface está em português. Não exige conta, chave de API, banco de dados ou variáveis de ambiente.

## Começar

Requisitos: **Node.js 22.13+** e npm. O arquivo `.nvmrc` seleciona Node 22.

```sh
git clone https://github.com/brunonunes/xilo-club.git
cd xilo-club
npm ci
npm run dev
```

Abra [127.0.0.1:4173](http://127.0.0.1:4173). Escolha uma cantiga, prepare o xilofone e toque em **Vamos tocar**. A tecla de espaço pausa ou retoma a reprodução quando o foco está fora dos controles.

## Comandos

| Comando                  | Finalidade                                            |
| ------------------------ | ----------------------------------------------------- |
| `npm run dev`            | Desenvolvimento com atualização automática            |
| `npm run check`          | Lint, formatação, testes unitários e build            |
| `npm run test:e2e`       | Testes da aplicação compilada em desktop e celular    |
| `npm run check:musicxml` | Valida o schema oficial MusicXML 4.0 (curl e xmllint) |
| `npm run build`          | Gera o site estático em `dist/`                       |
| `npm run preview`        | Serve o build localmente                              |
| `npm run format`         | Formata o projeto                                     |

Antes do primeiro teste de interface, instale o navegador de teste:

```sh
npx playwright install chromium
npm run test:e2e
```

## Publicação

O site é publicado automaticamente no [GitHub Pages](https://brunonunes.github.io/xilo-club/) após cada push na branch `main`, quando lint, formatação, testes, validação MusicXML e build passam. Pull requests executam as verificações sem publicar. O mesmo workflow de CI envia `dist/` e publica pelo ambiente `github-pages`, usando as ações oficiais do GitHub, sem tokens personalizados.

Para hospedar em outro serviço:

```sh
npm ci
npm run build
```

Publique o conteúdo de `dist/` em qualquer hospedagem estática. Os caminhos relativos permitem servir em subdiretórios. Não há rotas no servidor nem backend. `dist/` é gerado e não é versionado.

## Organização

```text
src/
  domain/          # Regras de músicas, teclas e linha do tempo; sem DOM
  data/scores/     # Um MusicXML por música; catálogo descoberto automaticamente
  features/
    library/       # Busca e leitura compatível da biblioteca local
    player/        # Estado de reprodução e conexão com a interface
    help/          # Ajuda sobre o instrumento
    lyrics/        # Karaokê por palavra, sincronizado com o áudio
    preferences/   # Preferência de som-guia em localStorage
  components/      # Web Components reutilizáveis
  infrastructure/  # Leitura de MusicXML, síntese WAV e áudio nativo
  shared/          # HTML seguro, diálogos e notificações
  main.js          # Inicialização e composição dos módulos
  styles.css       # Estilos e regras responsivas
public/            # Arquivos copiados sem transformação
tests/            # Testes unitários e de interface
```

Para adicionar uma música, coloque um novo arquivo `.musicxml` em `src/data/scores/`. O catálogo descobre os arquivos automaticamente no build; não há registro em código. Ao enviar o arquivo para a branch `main`, a CI valida e publica a atualização no GitHub Pages. Para uma nova funcionalidade, crie um módulo em `src/features/`, mantenha as regras independentes do DOM e conecte-o em `src/main.js`. Veja [arquitetura](docs/architecture.md) e [como contribuir](CONTRIBUTING.md).

## Repertório e dados locais

O repertório usa arquivos **MusicXML 4.0 `score-partwise`** em `src/data/scores/`. Cada arquivo é a fonte única para título, autoria, andamento, notas e letras. O nome do arquivo define o identificador estável. Categoria, ícone, descrição e ordem são opcionais e ficam no próprio MusicXML; sem eles, o aplicativo usa valores padrão. Os arquivos podem ser abertos em editores compatíveis com MusicXML.

O leitor suporta uma parte monofônica de Dó4 a Dó5, pausas, durações em `divisions`, ligaduras, andamento constante e a primeira estrofe. Escreva repetições por extenso; acordes, transposição e múltiplas partes não são suportados. Confira a afinação e a ordem das teclas do instrumento.

As letras usam os elementos padrão `<lyric>`, `<syllabic>`, `<text>`, `<elision>`, `<extend>` e `<end-line>`. O aplicativo agrupa as sílabas em palavras e calcula o destaque pelo relógio do áudio, considerando a velocidade. Não há letras ou tempos de karaokê duplicados em outro formato. Veja [o formato e os créditos do repertório](docs/repertoire.md).

O catálogo contém cantigas com sequências para oito teclas. Apenas partituras com notas tocáveis entram na biblioteca; arquivos vazios ou contendo somente pausas são rejeitados na validação.

A letra brasileira de **Parabéns a você**, de Bertha Celeste Homem de Mello, não integra a licença do projeto; **Feliz Aniversário** permanece instrumental. As letras tradicionais incluídas nas demais cantigas são sincronizadas a partir do MusicXML.

Bibliotecas salvas por versões anteriores continuam sendo lidas de `localStorage` pela chave `xilo-club-songs-v1`. Registros inválidos, vazios ou contendo apenas pausas são ignorados sem apagar os dados. Esta versão não oferece controles de edição ou importação. A preferência de som-guia fica separada, na chave `xilo-club-preferences-v1`. Se o armazenamento estiver bloqueado, o aplicativo continua funcionando, mas a preferência não persiste. O aplicativo não envia a biblioteca nem as preferências para servidores e não inclui telemetria.

## Licença e créditos

O código e os arranjos originais do projeto usam a [licença MIT](LICENSE). Obras de terceiros conservam seus respectivos direitos. Contribuições de repertório devem informar a fonte e a licença ou a justificativa de domínio público; não inclua letras, partituras ou gravações protegidas sem permissão.

Referências do repertório original: [Cifra Visual](https://cifravisual.com.br/flauta-doce/categoria/folclore-brasileiro), [Portal Brasil Sonoro](https://brasilsonoro.com/wp-content/uploads/2015/01/PortalBrasilSonoro-album-de-partituras-para-flauta-doce-pdf.pdf) e [note-noodle](https://www.note-noodle.com/credits). O som-guia é sintetizado pelo próprio aplicativo.
