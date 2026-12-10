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
npx playwright install chromium
npm run test:e2e
```

A CI verifica as mesmas regras. Versione `package-lock.json` quando mudar dependências e mantenha `dist/`, relatórios e capturas fora do Git.

## Código e funcionalidades

Siga a [arquitetura](docs/architecture.md). Separe regras, integrações e interface; use APIs nativas e prefira o menor módulo que resolva o problema. Documente mudanças no uso ou nos contratos dos módulos. Adicione testes para comportamento novo, correções ou fronteiras relevantes.

Dados externos passam por validação. Use `textContent` para texto dinâmico ou `escapeHTML()` quando o template exigir HTML. Não inclua serviços de terceiros ou dependências de execução sem justificar a necessidade.

## Cantigas

Adicione a entrada em `src/data/songs.js`. Use um `id` único e estável, indique título, autoria, categoria, andamento e descrição. `emoji` aceita `cake`, `sun`, `bird`, `flower` ou `balloon`. Cada evento é `[tecla, tempos]`; teclas válidas são 0–8 e durações válidas são 0,25, 0,5, 1, 1,5, 2, 3 e 4 tempos.

Informe no pull request a fonte, a licença ou a justificativa de domínio público e quaisquer adaptações de oitava. Verifique a sequência em um instrumento de oito teclas. Mantenha obras sem autorização apenas como referências de metadados, sem notas, letras ou áudio.

## Pull requests

Explique o problema, o comportamento final e os testes executados. Enviar uma contribuição implica disponibilizá-la sob a licença MIT do projeto, respeitando direitos de terceiros.
