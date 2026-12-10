# MusicXML e letras

Para adicionar uma música, coloque um arquivo `.musicxml` em `src/data/scores/`. Nenhuma alteração em código ou arquivo de registro é necessária. O catálogo é descoberto durante o build; um push na branch `main` executa a validação e publica automaticamente no GitHub Pages.

O repertório contém somente sequências tocáveis. O nome do arquivo, sem a extensão, é o identificador estável usado para compatibilidade com bibliotecas locais. Prefira nomes simples, como `minha-cantiga.musicxml`, e preserve o nome ao corrigir a mesma música.

## Metadados opcionais

Título, autoria, andamento, notas e letras usam os elementos MusicXML padrão. Para personalizar a apresentação, use os campos de extensão previstos pelo formato, dentro de `identification/miscellaneous`:

```xml
<miscellaneous>
  <miscellaneous-field name="xilo-club:tag">Cantiga de roda</miscellaneous-field>
  <miscellaneous-field name="xilo-club:icon">flower</miscellaneous-field>
  <miscellaneous-field name="xilo-club:description">Uma cantiga para tocar devagar.</miscellaneous-field>
  <miscellaneous-field name="xilo-club:order">10</miscellaneous-field>
</miscellaneous>
```

Todos são opcionais. Sem eles, a categoria é **Cantigas**, o ícone é `flower` e a descrição é **Siga as cores e toque no seu xilofone.** Os ícones disponíveis são `cake`, `sun`, `bird`, `flower` e `balloon`. A ordem explícita vem primeiro; músicas sem ordem são organizadas alfabeticamente por título.

## Perfil do aplicativo

Use `score-partwise`, uma parte monofônica, notas naturais de Dó4 a Dó5 e andamento constante entre 30 e 200 BPM em `sound/@tempo`. Durações são positivas e usam a unidade `divisions` da partitura. As ligaduras unem segmentos que representam uma única nota sustentada; pausas permanecem silenciosas. As notas e os andamentos das sequências anteriores foram preservados na migração. Arquivos sem notas tocáveis ou contendo apenas pausas são rejeitados; o diretório não aceita referências vazias de repertório.

Escreva repetições por extenso. Acordes, transposição, notas de graça, mudanças de andamento, múltiplas partes e vozes simultâneas não fazem parte deste perfil. O leitor sinaliza as estruturas não suportadas em vez de produzir uma versão musical diferente silenciosamente.

## Letras sincronizadas

MusicXML possui suporte nativo a letras. Use `<lyric number="1">` para a estrofe cantada e divida as palavras entre as notas com `syllabic`:

```xml
<lyric number="1">
  <syllabic>begin</syllabic>
  <text xml:lang="pt-BR">Ci</text>
</lyric>
```

Nas duas notas seguintes, use `middle` / `ran` e `end` / `da`. O player reunirá a palavra **Ciranda** e a destacará durante as três notas. `single` identifica uma palavra sem divisão entre notas. `<elision>` permite mais de uma sílaba na mesma nota; `<extend>` indica a continuação em outras notas. `<end-line>` marca o fim de uma frase.

Esses são elementos do [padrão MusicXML 4.0](https://www.w3.org/2021/06/musicxml40/musicxml-reference/elements/lyric/), incluindo marcações de linha usadas na interoperabilidade com letras MIDI. MusicXML armazena a relação entre música e texto; o aplicativo implementa a apresentação de karaokê.

A interface mostra uma linha, com palavras anteriores em texto escuro, a palavra atual em azul e palavras seguintes em cinza. Contagem, pausas, retomada, reset e velocidade compartilham o relógio nativo do áudio. Não há arquivo paralelo LRC, JSON de letras ou tempos manuais.

## Fontes e créditos

As letras incluídas são versões populares das cantigas tradicionais, ajustadas às frases das sequências existentes com elisões e sustentações explícitas. Tradição oral admite variações de palavras e segmentação; não foram incorporadas gravações ou arranjos comerciais. Fontes de referência:

- [TV Cultura: Borboletinha](https://cultura.uol.com.br/infantil/noticias/2020/08/18/24_poti-poti-perna-de-pau-saiba-qual-e-o-sentido-da-musica-infantil-borboletinha.html).
- [Tudo Sala de Aula: Peixe Vivo, cantiga popular](https://www.tudosaladeaula.com/2021/05/atividade-de-portugues-cantiga-popular-peixe-vivo-2o-ano-3o-ano-interpretacao-de-texto/).
- [Brasil Escola: a cantiga Nana, Neném e o folclore](https://brasilescola.uol.com.br/folclore/bichopapao.htm).
- [CNEC: repertório de cantigas](https://www.cneconline.com.br/apoio-pedagogico/conteudo-multimidia/cantigas/).

**Feliz Aniversário** permanece instrumental: a letra brasileira de **Parabéns a você**, de Bertha Celeste Homem de Mello, possui direitos próprios e não é distribuída neste repositório. [Contexto sobre a versão brasileira](https://crb6.org.br/materias/parabens-a-voce-segue-protegida-mesmo-apos-cancao-original-cair-em-dominio-publico-nos-eua/).

A licença MIT do código não concede direitos sobre obras de terceiros. Novas contribuições devem indicar sua fonte e licença ou justificar o domínio público.

## Validação

```sh
npm run check:musicxml
npm test
npm run test:e2e
```

A validação XSD usa curl e xmllint. O script baixa o schema oficial da versão 4.0, resolve seus imports localmente e valida os arquivos com a rede desabilitada. Os testes de execução verificam também o perfil do instrumento, a preservação das melodias e a montagem das palavras.
