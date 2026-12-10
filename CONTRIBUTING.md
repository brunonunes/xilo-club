# Como contribuir

Abra uma issue com o comportamento esperado ou envie um pull request com uma alteração focada. Para bugs, inclua navegador, dispositivo, passos de reprodução e resultado observado. Não envie dados pessoais ou segredos.

## Ambiente

Use Node.js 22.13+ e npm:

```sh
npm ci
npm run dev
```

Antes de enviar:

```sh
npm run format
npm run check
npm run check:musicxml
npx playwright install chromium
npm run test:e2e
```

A CI verifica as mesmas regras. Versione `package-lock.json` quando mudar dependências e mantenha `dist/`, relatórios e capturas fora do Git.

## Código e funcionalidades

Siga a [arquitetura](docs/architecture.md). Separe regras, integrações e interface; use APIs nativas e prefira o menor módulo que resolva o problema. Documente mudanças no uso ou nos contratos dos módulos. Adicione testes para comportamento novo, correções ou fronteiras relevantes.

Dados externos passam por validação. Use `textContent` para texto dinâmico ou `escapeHTML()` quando o template exigir HTML. Não inclua serviços de terceiros ou dependências de execução sem justificar a necessidade.

## Cantigas

Adicione um arquivo `.musicxml` em `src/data/scores/`. Isso é suficiente para a música aparecer no próximo build, sem editar JavaScript ou listas de catálogo. O nome do arquivo é o identificador estável. Título, autoria, notas, andamento, letras e metadados visuais opcionais pertencem à partitura. Use uma parte monofônica de Dó4 a Dó5, andamento constante em `sound/@tempo` e repetições por extenso. Consulte o [formato do repertório](docs/repertoire.md).

Inclua as sílabas em `<lyric number="1">`, use `syllabic` para reconstruir palavras, `extend` para sustentação e `end-line` para as frases do karaokê. Não coloque letras em notas de pausa. Valide com `npm run check:musicxml` (curl e xmllint; no Ubuntu, pacote `libxml2-utils`).

Informe no pull request a fonte, a licença ou a justificativa de domínio público e quaisquer adaptações de oitava. Verifique a sequência em um instrumento de oito teclas. Não adicione obras sem autorização ou entradas sem uma sequência tocável ao diretório do repertório.

## Pull requests

Explique o problema, o comportamento final e os testes executados. Enviar uma contribuição implica disponibilizá-la sob a licença MIT do projeto, respeitando direitos de terceiros.
