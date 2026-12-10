# Xilo Club

[![CI](https://github.com/brunonunes/xilo-club/actions/workflows/ci.yml/badge.svg)](https://github.com/brunonunes/xilo-club/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)

Guia para tocar cantigas em um xilofone físico de oito teclas. Siga as notas por cor e número, ajuste a velocidade e acompanhe o som-guia sintetizado no navegador.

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

| Comando            | Finalidade                                         |
| ------------------ | -------------------------------------------------- |
| `npm run dev`      | Desenvolvimento com atualização automática         |
| `npm run check`    | Lint, formatação, testes unitários e build         |
| `npm run test:e2e` | Testes da aplicação compilada em desktop e celular |
| `npm run build`    | Gera o site estático em `dist/`                    |
| `npm run preview`  | Serve o build localmente                           |
| `npm run format`   | Formata o projeto                                  |

Antes do primeiro teste de interface, instale o navegador de teste:

```sh
npx playwright install chromium
npm run test:e2e
```

## Publicação

```sh
npm ci
npm run build
```

Publique o conteúdo de `dist/` em qualquer hospedagem estática. Os caminhos relativos permitem servir em subdiretórios. Não há rotas no servidor nem backend. `dist/` é gerado e não é versionado.

## Organização

```text
src/
  domain/          # Regras de músicas, teclas e linha do tempo; sem DOM
  data/            # Repertório incluído no projeto
  features/
    library/       # Busca e leitura compatível da biblioteca local
    player/        # Estado de reprodução e conexão com a interface
    help/          # Ajuda sobre o instrumento
  components/      # Web Components reutilizáveis
  infrastructure/  # Síntese WAV e integração com HTMLAudioElement
  shared/          # HTML seguro, diálogos e notificações
  main.js          # Inicialização e composição dos módulos
  styles.css       # Estilos e regras responsivas
public/            # Arquivos copiados sem transformação
tests/            # Testes unitários e de interface
```

Para adicionar uma música, altere `src/data/songs.js`. Para uma nova funcionalidade, crie um módulo em `src/features/`, mantenha as regras independentes do DOM e conecte-o em `src/main.js`. Veja [arquitetura](docs/architecture.md) e [como contribuir](CONTRIBUTING.md).

## Repertório e dados locais

Cada evento é `[tecla, duraçãoEmTempos]`. As teclas de 1 a 8 correspondem a Dó, Ré, Mi, Fá, Sol, Lá, Si e Dó agudo; 0 representa uma pausa. Cada faixa define seu andamento em BPM. Confira a afinação e a ordem das teclas do seu instrumento antes de tocar.

O catálogo contém cantigas tradicionais adaptadas para oito teclas. **Aquarela do Brasil**, **Asa Branca** e **Xote das Meninas** são referências por título e autoria, sem notas ou áudio.

Bibliotecas salvas por versões anteriores continuam sendo lidas de `localStorage` pela chave `xilo-club-songs-v1`. Registros inválidos são ignorados sem apagar os dados. Esta versão não oferece controles de edição ou importação. O aplicativo não envia a biblioteca para servidores nem inclui telemetria.

## Licença e créditos

O código e os arranjos originais do projeto usam a [licença MIT](LICENSE). Obras de terceiros conservam seus respectivos direitos. Contribuições de repertório devem informar a fonte e a licença ou a justificativa de domínio público; não inclua letras, partituras ou gravações protegidas sem permissão.

Referências do repertório original: [Cifra Visual](https://cifravisual.com.br/flauta-doce/categoria/folclore-brasileiro), [Portal Brasil Sonoro](https://brasilsonoro.com/wp-content/uploads/2015/01/PortalBrasilSonoro-album-de-partituras-para-flauta-doce-pdf.pdf) e [note-noodle](https://www.note-noodle.com/credits). O som-guia é sintetizado pelo próprio aplicativo.
