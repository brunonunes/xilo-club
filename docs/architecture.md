# Arquitetura

O Xilo Club é uma aplicação estática organizada em módulos ES. Vite cuida do desenvolvimento e do build; não há framework nem dependências de execução. A interface usa HTML semântico, CSS e Web Components nativos.

## Responsabilidades e dependências

- `domain/` contém funções puras sobre músicas e tempo, sem importar DOM, áudio ou módulos de interface. O lint impede dependências do domínio e do controlador de reprodução em componentes, infraestrutura e utilitários de interface.
- `data/scores/*.musicxml` é a fonte única de repertório, partituras, letras e ícone e ordem opcionais. `import.meta.glob` descobre todos os arquivos durante o build; o leitor usa DOMParser nativo e deriva os identificadores dos nomes de arquivo. Não existe uma lista de registro em código. Ordem explícita é opcional; por padrão, os títulos são ordenados em português.
- `features/library/` valida dados persistidos, ignora entradas sem notas tocáveis, combina a biblioteca com o catálogo e implementa a busca. A leitura recebe o storage como dependência, permitindo testar erros sem navegador.
- `features/player/player.js` controla reprodução, pausa, velocidade, contagem e conclusão. Recebe áudio e agendador como dependências; publica eventos nativos `change`, `reset`, `frame`, `strike` e `error`.
- `features/player/player-view.js` traduz os eventos em DOM e os controles em comandos. Não sintetiza áudio nem calcula a linha do tempo.
- `infrastructure/audio.js` sintetiza PCM WAV e encapsula `HTMLAudioElement`. Seu relógio é a referência para o guia visual e a melodia, evitando dois relógios divergentes. A síntese é feita sob demanda e os object URLs são liberados ao substituir ou descartar o áudio.
- `components/` contém elementos visuais. `note-highway` compõe a pista e as teclas no mesmo componente: ambas usam oito colunas iguais e a borda inferior da nota chega ao topo da tecla no instante marcado pelo áudio. `KEY_LAYOUT` define uma única ordem visual, do vermelho maior à esquerda ao roxo menor à direita; os números musicais e as frequências permanecem associados às mesmas notas. O fundo das faixas cobre toda a pista, inclusive atrás das teclas; apenas a camada de notas é recortada no ponto de chegada. O controlador envia os destaques ao componente, sem consultar suas teclas internas. Reset e troca de música limpam os destaques e seus temporizadores. Importar os módulos registra os Web Components. Regras de negócio ficam fora deles.
- `features/lyrics/` apresenta uma linha por vez e destaca palavras e posiciona uma bolinha que salta entre seus centros a partir dos tempos em beats obtidos do MusicXML. A bolinha usa o mesmo frame de áudio, sem animação ou temporizador independente; pausa congela sua posição e reset, intervalos e faixas instrumentais a ocultam. ResizeObserver recalcula os centros quando o texto muda de tamanho. A preferência nativa por movimento reduzido mantém o marcador estático sobre a palavra atual. O tempo musical é `(audio.currentTime - contagem) × bpm × velocidade / 60`; não existe um segundo relógio de karaokê.
- `features/preferences/` restaura o som-guia antes do primeiro render e grava apenas mudanças dessa opção. O storage é injetado e falhas não interrompem o aplicativo.
- `main.js` instancia e conecta os módulos uma única vez.

## Ciclo de reprodução

1. Selecionar música ou velocidade interrompe a operação anterior e redefine a linha do tempo.
2. O clique de reprodução gera o áudio se necessário e chama `play()` durante o gesto do usuário.
3. Cada frame lê `audio.currentTime`. A mesma linha do tempo define notas, pausas e progresso.
4. Pausar conserva o áudio e a posição; recomeçar invalida a faixa preparada.
5. Cada operação assíncrona possui um identificador. Uma promessa antiga de `play()` não pode iniciar a música depois de uma troca, reset ou pausa.
6. Ocultar a página pausa a reprodução. O descarte libera os recursos de áudio.

## Novas funcionalidades

Implemente regras e transformações como funções sem DOM; coloque o fluxo em uma feature e componha a inicialização em `main.js`. Compartilhe componentes somente quando houver reutilização real. Uma nova tela ou controle não deve conhecer detalhes da síntese WAV.

O contrato atual de uma música é `{ id, title, artist, emoji, bpm, notes, lyrics }`. As notas em memória usam `[tecla, tempos]`, com tecla 0 para pausa e 1–8 para o instrumento; são derivadas do MusicXML, incluindo a união de segmentos ligados. Cada palavra em `lyrics` tem `{ text, start, end, line }` em beats, calculados das sílabas da partitura. O parser rejeita explicitamente estruturas não suportadas, como acordes, repetições e transposição. `validateSong()` é a fronteira para registros externos: limita andamento, tamanho, duração e ícones, normaliza metadados e copia as notas. Os limites são 2.000 eventos e 10 minutos no andamento original. As velocidades da interface são 0,6×, 0,8×, 1× e 1,2×.

Qualquer recurso futuro de escrita deve validar entradas e preservar a compatibilidade da chave `xilo-club-songs-v1`, ou implementar uma migração explícita. Conteúdo dinâmico usa `textContent`; templates que incluem texto externo usam `escapeHTML()`.

## Verificação

Os testes nativos do Node cobrem áudio, regras, armazenamento e estados de reprodução, incluindo cancelamento de operações pendentes. A CI valida também todos os arquivos no XSD oficial MusicXML 4.0, e um teste de migração compara o hash das notas e do andamento com as sequências originais. Playwright verifica o build em Chromium desktop e celular: catálogo, busca, velocidade, som, reprodução, pausa, retomada, karaokê, persistência do som-guia, compatibilidade dos dados salvos e alinhamento das oito faixas com as teclas em desktop, celular e tela cheia. A CI executa ambos os conjuntos.

Para desenvolvimento simples, não há contêiner, banco, serviço remoto ou configuração de ambiente.
