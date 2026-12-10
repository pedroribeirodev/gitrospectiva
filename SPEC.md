# Gitrospectiva 2026

Retrospectiva anual do GitHub em formato de stories, em pt-BR, com persona de dev e Índice Vibecode.

## Problem Statement

Em dezembro, todo mundo compartilha a retrospectiva do ano em música, mas quem programa não tem um equivalente em português para o seu ano de código. As opções que existem são em inglês, genéricas e sem humor local, e nenhuma brinca com o assunto do ano entre devs: quanto do código foi escrito com IA.

Quem programa quer ver o próprio ano no GitHub contado de um jeito divertido, descobrir "que tipo de dev" foi em 2026 e postar isso no X e no LinkedIn sem precisar instalar nada, criar conta ou dar permissão de acesso.

## Solution

Um site mobile-first em que a pessoa digita um username do GitHub e assiste a uma sequência de stories em tela cheia sobre o ano daquele perfil: volume de contribuições, heatmap, streak, repositórios, linguagens, estrelas e o Índice Vibecode. A sequência termina com uma persona de dev (por exemplo, "Coruja" ou "Vibe Coder") e um card-resumo pronto para compartilhar.

Não há login. A retrospectiva de qualquer username público fica disponível em um link próprio (`/2026/username`), que mostra o card como pré-visualização quando colado no X ou no LinkedIn. O card também pode ser baixado como imagem.

O humor segue uma regra editorial: zoa hábitos, nunca competência. O texto precisa ser algo que a própria pessoa postaria rindo.

## User Stories

### Entrada

1. Como visitante, quero digitar um username do GitHub na página inicial, para ver a retrospectiva daquele perfil.
2. Como visitante, quero usar o site sem criar conta nem fazer login, para chegar ao resultado sem atrito.
3. Como visitante, quero entender em uma frase o que o site faz, para decidir se vale digitar meu username.
4. Como visitante, quero ver a retrospectiva de qualquer perfil público, para comparar com amigos e devs conhecidos.
5. Como visitante que chegou por um link compartilhado, quero um caminho óbvio para gerar a minha própria retrospectiva, para participar da brincadeira.
6. Como visitante, quero que a URL contenha o ano e o username, para poder guardar e reenviar o link.
7. Como visitante no celular, quero que tudo funcione bem em tela pequena, porque é onde vou abrir o link.

### Stories

8. Como visitante, quero ver a retrospectiva como slides em tela cheia, para ter a experiência de stories.
9. Como visitante, quero tocar para avançar e voltar entre os slides, para controlar o ritmo.
10. Como visitante, quero ver em que ponto da sequência estou, para saber quanto falta.
11. Como visitante, quero um slide de abertura com avatar e nome do perfil, para confirmar de quem é a retrospectiva.
12. Como visitante, quero ver o total de contribuições do ano, para ter a dimensão do volume.
13. Como visitante, quero ver esse total dividido em commits, pull requests, issues e reviews, para entender como o trabalho se distribuiu.
14. Como visitante, quero ver o heatmap do ano, para enxergar os períodos de mais e menos atividade.
15. Como visitante, quero saber qual foi o mês e o dia mais intensos, para lembrar o que estava acontecendo.
16. Como visitante, quero saber a maior sequência de dias seguidos com contribuição, para me gabar da constância.
17. Como visitante, quero saber o dia da semana em que mais contribuo, para rir do meu padrão.
18. Como visitante, quero saber em que horário mais commito, quando esse dado for confiável, para descobrir se sou madrugador ou coruja.
19. Como visitante, quero ver meus três repositórios com mais contribuições, para lembrar onde gastei o ano.
20. Como visitante, quero ver minhas linguagens mais usadas, para saber o que dominou meu ano.
21. Como visitante, quero ver quantas estrelas meus repositórios têm e quantos seguidores eu tenho, para medir alcance.
22. Como visitante, quero animações e tipografia marcantes em cada slide, para que a experiência pareça um evento e não um relatório.
23. Como visitante, quero que os textos tenham humor brasileiro, para que pareçam escritos para mim.

### Índice Vibecode

24. Como visitante, quero ver que proporção dos commits analisados teve coautoria de IA, para tirar onda (ou me defender) sobre vibecode.
25. Como visitante, quero saber quais ferramentas de IA apareceram como coautoras, para ver quem foi minha dupla do ano.
26. Como visitante, quero que a presença de arquivos de instrução para agentes nos meus repositórios conte como sinal, para que o índice reflita como eu realmente trabalho.
27. Como visitante, quero que o índice se baseie em sinais verificáveis, para não ser acusado de vibecode só por escrever bons commits.
28. Como visitante sem nenhum sinal de IA, quero um reconhecimento por isso, para ter o que postar também.
28a. Como visitante, quero ver quantos commits foram assinados por IA e quantos não, para ter o contraste em números crus e não só em porcentagem.
28b. Como visitante, quero ver a palavra que mais repeti nos títulos dos meus commits, para rir do meu "hit do ano".
29. Como visitante, quero que o slide deixe claro que só repositórios públicos e uma amostra de commits foram analisados, para não levar o número como verdade absoluta.
30. Como visitante, quero que o tom sobre IA seja celebratório e irônico, para poder compartilhar sem constrangimento.

### Persona

31. Como visitante, quero receber uma persona de dev no final, para ter uma identidade divertida para compartilhar.
32. Como visitante, quero que a persona tenha nome, visual e frase próprios, para ser reconhecível no card.
33. Como visitante, quero que a persona venha dos meus dados reais, para que faça sentido para quem me conhece.
34. Como visitante, quero receber sempre a mesma persona ao reabrir o link, para que o resultado seja consistente com o que postei.
35. Como visitante, quero que existam poucas personas bem definidas, para poder comparar "qual é a sua?" com amigos.
36. Como dono de um perfil, quero que a persona nunca zombe da qualidade ou da quantidade do meu trabalho, para não ser humilhado em uma página pública que eu não pedi.

### Compartilhamento

37. Como visitante, quero um card-resumo com os principais números e a persona, para ter uma única imagem que conta o ano.
38. Como visitante, quero baixar o card como imagem, para postar no Instagram, WhatsApp ou anexar no LinkedIn.
39. Como visitante, quero um botão que abra o X com um texto e o link já preenchidos, para postar em dois toques.
40. Como visitante, quero um botão equivalente para o LinkedIn, para compartilhar com minha rede profissional.
41. Como visitante, quero que o link colado em uma rede social mostre o card daquele perfil na pré-visualização, para que o post chame atenção sem eu anexar nada.
42. Como pessoa que vê o post de outra, quero que o link me leve direto à retrospectiva daquele perfil, para ver os detalhes.

### Casos-limite

43. Como visitante que digitou um username inexistente, quero uma mensagem clara e bem-humorada com o campo para tentar de novo, para corrigir sem me perder.
44. Como visitante que digitou o nome de uma organização, quero ser avisado de que o site funciona só para perfis de pessoas, para entender por que não deu certo.
45. Como dono de um perfil com pouca ou nenhuma atividade em 2026, quero uma persona simpática e um card digno, para não sair do site constrangido.
46. Como visitante de um perfil sem atividade, quero que os slides de ranking sejam pulados, para não ver telas vazias.
47. Como visitante de um perfil sem repositórios públicos com commits, quero que o Índice Vibecode seja omitido ou marcado como sem dados, para não ver um número sem base.
48. Como visitante, quero uma mensagem honesta quando o GitHub estiver indisponível ou o limite de requisições estourar, para saber que devo tentar mais tarde.
49. Como visitante de um perfil gigante, quero que a retrospectiva carregue em tempo razoável, para não desistir.
50. Como visitante que alterou o ano na URL para um valor não suportado, quero ser levado a uma página válida, para não ver um erro cru.

### Operação

51. Como mantenedor, quero que a retrospectiva de um perfil seja reaproveitada por 24 horas, para que um pico de acessos não esgote o limite da API do GitHub.
52. Como mantenedor, quero que o token do GitHub fique só no servidor, para que ele nunca chegue ao navegador.
53. Como mantenedor, quero métricas de acesso do site, para saber se o lançamento pegou.
54. Como mantenedor, quero que o ano seja um parâmetro, para reabrir o site em anos seguintes sem reescrever.
55. Como mantenedor, quero os textos separados da interface, para conseguir traduzir no futuro.
56. Como mantenedor, quero que a regra de escolha de persona seja testada automaticamente, para que uma mudança não troque a persona de quem já postou.

## Implementation Decisions

### Arquitetura

- Aplicação Next.js com App Router, hospedada na Vercel, estilizada com Tailwind e animada com Motion.
- Não há banco de dados. O único estado persistente é o cache de retrospectivas.
- Rotas: página inicial com o campo de username; página da retrospectiva por ano e username; rota de imagem do card por ano e username, usada tanto na pré-visualização social quanto no download.
- Apenas 2026 é aceito no lançamento; o ano já é parâmetro em todas as camadas.
- As variações do endereço de uma retrospectiva (ano não suportado, maiúsculas ou "@" no username) são redirecionadas para o endereço canônico no `proxy.ts`, antes de a página começar a responder. Dentro da página, o redirecionamento sairia no meio do streaming, como 200 com `meta refresh`, que os robôs do X e do LinkedIn não seguem: o link digitado com maiúsculas ficaria sem a pré-visualização do card. A regra é uma função pura do módulo de rotas, usada pelo proxy e, como rede de segurança, pela página.

### Módulos

- **Cliente do GitHub**: única parte que fala com a API GraphQL do GitHub. Recebe username e ano e devolve os dados brutos: perfil, coleção de contribuições do ano com calendário diário, contribuições por repositório, linguagens e estrelas dos repositórios, seguidores, e uma amostra do histórico de commits. Distingue usuário inexistente, organização e falha da API.
- **Construtor da retrospectiva**: função pura que recebe os dados brutos e o ano e devolve a retrospectiva completa (todas as métricas, o Índice Vibecode e a persona). Não faz I/O, não lê o relógio e não usa aleatoriedade. É o módulo profundo do projeto e o ponto de teste de comportamento (ver "Testing Decisions").
- **Rotas**: os endereços do site (retrospectiva, imagem do card, endereço público) e a regra do endereço canônico, em funções puras. O `proxy.ts` e a página só aplicam essa regra.
- **Catálogo de personas**: dados estáticos com nome, frase, cor e visual de cada persona, mais os textos de cada slide. Fica separado dos componentes.
- **Stories**: componentes de apresentação que recebem a retrospectiva pronta. Não calculam nada.
- **Card**: renderização do card-resumo como imagem, a partir da mesma retrospectiva.

### Dados e limites

- A API é consultada com um único token de servidor, fine-grained e somente leitura de dados públicos, de preferência de uma conta dedicada.
- Amostra de commits: até 100 commits do autor em 2026 em cada um dos 5 repositórios públicos com mais contribuições.
- Cache de 24 horas por par username e ano. O username é normalizado para minúsculas antes de virar chave.
- A página e a imagem do card dividem a mesma entrada do cache: quem chega primeiro consulta o GitHub, e a outra reaproveita. Para isso a função guardada é passada ao `unstable_cache` já vinculada (`.bind`), porque ele põe o texto da função na chave e as duas rotas são empacotadas com textos diferentes; sem isso cada perfil custava duas consultas completas, e o robô de uma rede social esperava a segunda para montar a pré-visualização. A chave depende só do `CACHE_VERSION`, do username e do ano.
- Projetado para milhares de perfis únicos por dia com um token. Volumes acima disso exigem um pool de tokens ou um GitHub App e ficam fora deste escopo.

### Métricas

- Total de contribuições e quebra em commits, pull requests, issues e reviews.
- Mês mais intenso, dia mais intenso, maior streak e dia da semana favorito, todos derivados do calendário diário.
- Top 3 repositórios por contribuições e top linguagens ponderadas pelos repositórios em que houve contribuição.
- Estrelas somadas dos repositórios próprios e número de seguidores.
- Hora do dia favorita, derivada da amostra de commits, no horário local do autor. O teste do fuso (abaixo) confirmou que ele é recuperável, então o dado e a persona Coruja ficam no lançamento.

### Teste do fuso do autor

Feito em 09/12/2026 na API GraphQL, com commits reais de `torvalds/linux`, `rails/rails`, `vercel/next.js`, `antfu/eslint-config`, `sindresorhus/awesome` e deste repositório, comparados com o `git log` local.

- `authoredDate` e `author.date` vêm sempre em UTC: o fuso do autor não é preservado na data de autoria. Um commit feito às 16h53 em Brasília (`-03:00` no git) chega como `19:53:37Z`.
- `committer.date` preserva o fuso de quem commitou (`16:53:37-03:00` no mesmo commit). Quando o committer é o próprio autor, esse é o fuso do autor, e foi consistente em todos os perfis testados (`-08:00` em 100 de 100 commits de um perfil, `+09:00` em 75 de 75 de outro, `-03:00` neste repositório).
- Quando o committer é o GitHub (merge, squash e edição pelo site) ou outra pessoa, o fuso não diz nada sobre o autor: no mesmo perfil apareceram `+01:00`, `+02:00`, `-04:00`, `-07:00` e `Z`.

Decisão: a hora local de um commit é o instante de autoria visto no fuso da data de commit, e só entram os commits em que o committer é o próprio autor. Com menos de 20 commits assim na amostra, a hora não aparece. Isso deixa de fora quem só trabalha por pull requests com merge pelo site, em vez de mostrar uma hora errada.

Limitações conhecidas: commits feitos em máquinas remotas configuradas em UTC (Codespaces, agentes na nuvem) entram com o fuso da máquina, não o da pessoa; e um commit refeito (amend ou rebase) em outro fuso leva o fuso novo. Nos perfis testados fora de UTC não apareceu nenhum commit do próprio autor em `Z`.

### Índice Vibecode

- Sinal principal: proporção dos commits amostrados cujas mensagens têm trailer de coautoria de ferramentas de IA (Claude, Copilot, Cursor e similares).
- Sinal secundário: presença de arquivos de instrução para agentes na raiz dos repositórios amostrados.
- Heurísticas de estilo (tamanho de commit, formatação da mensagem, emoji) não são usadas.
- Com amostra insuficiente, o índice é reportado como sem dados em vez de zero.
- O slide mostra, junto da porcentagem, o placar cru da amostra: quantos commits têm assinatura de IA e quantos não têm. O texto diz "sem assinatura", não "sem IA": a ausência do trailer não prova que não houve IA.
- Hit do ano: a palavra que aparece no título (primeira linha) de mais commits da amostra, sem diferenciar maiúsculas. Cada commit conta uma vez por palavra. Ficam de fora palavras com menos de três letras, artigos e preposições em português e inglês, e os títulos que o Git e o GitHub escrevem sozinhos (merge e revert). O empate fica com a primeira em ordem alfabética. Com menos de cinco commits para a palavra mais repetida, o hit não aparece. É o equivalente verificável do "prompt mais repetido", que não dá para medir.
- O que cede espaço no slide: com ferramentas e hit na tela, a lista de arquivos de instrução não é mostrada (o sinal continua valendo para o nível e a persona); nas telas de layout mínimo (ver "Experiência") o placar sai, e o hit também quando há ferramentas.

### Personas

- Oito personas: Modo Avião, Vibe Coder, Artesão, Coruja, Maratonista de Streak, Guerreiro de Fim de Semana, Revisor Implacável e Poliglota.
- A escolha é determinística, por prioridade:
  1. Modo Avião, para ano vazio ou quase vazio.
  2. Vibe Coder, com mais de 40% de commits com coautoria de IA.
  3. Coruja, Maratonista, Guerreiro de Fim de Semana, Revisor e Poliglota, nessa ordem, quando o sinal correspondente é forte.
  4. Artesão, com amostra suficiente e nenhum sinal de IA: exatamente 0% de coautoria e nenhum arquivo de instrução para agentes nos repositórios do perfil.
  5. Sem nada disso, vence o hábito de maior pontuação.
- O Artesão vinha no passo 2, antes dos hábitos, e a frase dele dizia que nenhuma IA tinha sido usada no ano. No dia do lançamento as pessoas reclamaram de receber Artesão usando IA todo dia: o site só enxerga a assinatura de coautoria no commit e os arquivos de instrução, e a maior parte do uso de IA não deixa nenhum dos dois. Não ver o sinal não prova a ausência. Por isso o Artesão passou para depois dos hábitos fortes, que são medidos, e a frase dele e a do nível "sem sinal de IA" do Índice Vibecode afirmam só o que a amostra mostra (nenhum commit visto com assinatura de IA) e admitem que a IA pode ter ajudado sem assinar.
- O reconhecimento de quem não tem sinal de IA (história 28) deixou de ser uma afirmação e virou uma condicional ("Se foi tudo na mão, respeito"): o site não tem como saber, e os textos do Artesão e do nível sem sinal dizem "que a gente reconheça" e "conhecida", porque uma ferramenta fora da lista assina sem ser reconhecida e a amostra tem limite.
- A pontuação de um hábito é quanto do caminho até o limiar o sinal já andou, a partir do ponto de partida de qualquer perfil. O fim de semana só pontua acima de dois sétimos das contribuições, que é o esperado de uma semana uniforme.
- Os hábitos medidos por fração têm amostra mínima, para que quatro contribuições num único sábado não virem um hábito: fim de semana e reviews só pontuam a partir de 20 contribuições, e a madrugada, a partir de 20 commits com fuso conhecido. A madrugada vai das 22h às 4h59, no horário local do autor.
- A persona escolhida no passo 5 é uma inclinação, não um sinal forte. Cada persona de hábito tem uma segunda frase para esse caso, que não afirma o hábito: um perfil com streak de um dia não pode ler que não conhece dia sem commit. Como o streak de todo perfil com atividade é de pelo menos um dia, o Maratonista é a inclinação de quem não se destaca em nada, e a segunda frase dele só afirma que há um quadradinho verde no calendário.
- Os limiares exatos de "sinal forte" e "amostra suficiente" são definidos na implementação e fixados pelos testes.
- Os textos são rascunhados na implementação e aprovados pelo dono do projeto antes do lançamento.

### Experiência

- Dez slides, nesta ordem: abertura; total de contribuições; heatmap; streak, dia da semana e hora; top repositórios; top linguagens; estrelas e seguidores; Índice Vibecode; persona; card-resumo com compartilhamento. O card ganhou um slide próprio, depois da persona: o visual, o nome e a frase da persona já ocupam a tela inteira nos celulares pequenos, e o card com os botões não caberia junto.
- Toque na metade direita avança e na esquerda volta; uma barra de progresso segmentada mostra a posição.
- Em tela larga (a partir de 768px) o player não estica: continua no formato de story, como um palco com moldura no centro da tela, com o fundo de quadradinhos ocupando a tela inteira e uma seta de cada lado. As setas são um atalho visual das áreas de toque, e as setas do teclado também trocam de slide. A dica do slide de abertura fala em clicar e em teclado quando o aparelho tem mouse. O palco é mais baixo que a janela, e por isso em tela larga os layouts compactos dos slides entram em alturas de janela maiores que no celular. A página inicial e as telas de erro usam o mesmo fundo de tela cheia, e a inicial ganha título maior.
- Os slides têm três layouts de altura: o normal a partir de 812px, o compacto (espaços mais apertados) de 667 a 811, e o mínimo (sem o que é acessório) abaixo de 667. Cada layout só vale a partir de uma altura em que o teste de navegador o mede. Os cortes eram em 700 e 600, e o teste só media 812, 667 e 568: nas alturas do meio, que são as de muitos celulares (740 ou 640 de área útil, por exemplo), valia um layout que só cabia mais acima, e o fim do slide ficava cortado. No palco de tela larga, que tem 48px a menos que a janela, os mesmos cortes ficam 48px acima (860 e 715 de janela): um notebook com 650 de área útil vê o layout mínimo. Largura de 320px só é garantida no layout mínimo, que é onde ela existe (320×568).
- Visual: fundo escuro, verde de contribuição como cor-âncora, tipografia grande e movimento ousado. Não usa o nome "Wrapped" nem a identidade do Spotify.
- Perfil com ano vazio: abertura, depois direto para a persona Modo Avião e o card.

### Compartilhamento

- A página da retrospectiva declara a imagem do card como pré-visualização social.
- Os botões do X e do LinkedIn abrem o intent de post da própria rede; não há integração de API com elas.
- Texto padrão do post: "Meu 2026 no GitHub: sou {persona} 🎯 Descubra a sua → {link} #Gitrospectiva2026".
- O download entrega a mesma imagem do card em PNG. O botão pede a imagem como anexo, porque os navegadores embutidos das redes ignoram o atributo de download do link; o toque longo na imagem também permite salvá-la.
- O card tem 1200×630, a proporção da pré-visualização de links no X e no LinkedIn, e mostra a persona (visual, nome e frase), o username, o nome "Gitrospectiva 2026" e os principais números: total de contribuições, maior sequência e Índice Vibecode, este só quando foi medido.
- O card do Modo Avião não leva números: um ano vazio ou quase vazio não vira placar.
- O slide do card mostra a própria imagem, os botões de download, X e LinkedIn, e um convite para quem chegou por um link gerar a própria retrospectiva. O link "Fazer a minha" do cabeçalho, presente em todos os slides, continua lá.
- O link compartilhado e a pré-visualização apontam sempre para o endereço público do site, mesmo quando a página é aberta em outro endereço (desenvolvimento, deploy de preview).
- A imagem do card pode ficar guardada na CDN e no navegador por uma hora, além das 24 horas do cache da retrospectiva. Esse cache não é estado do projeto: vale por deploy e não passa pelo `CACHE_VERSION`. O card de uma retrospectiva que saiu sem a amostra de commits não é guardado.
- Os endereços de intent do X e do LinkedIn ficam em um módulo próprio, pequeno, sem estado.
- A fonte do card (Space Grotesk, a mesma do site) fica versionada em `assets/fonts`, porque a imagem é desenhada no servidor, sem as fontes do navegador.

### Ordem de corte

Se o tempo apertar, nesta ordem: estrelas e seguidores viram uma linha no slide de total; repositórios e linguagens se fundem; heatmap e streak se fundem. O Índice Vibecode, o slide de persona e o do card não são cortados.

## Testing Decisions

- Um bom teste aqui verifica comportamento observável: dado um conjunto de dados brutos de um perfil, qual retrospectiva sai. Não verifica funções internas, ordem de chamadas nem estrutura de componentes.
- O único ponto de teste automatizado de comportamento é o construtor da retrospectiva. Por ser uma função pura, os testes usam dados brutos montados à mão e não precisam de rede, de mocks nem do relógio.
- Além dele, dois testes de dados, sem comportamento próprio: o catálogo de personas (cada visual é uma grade completa de pixels válidos, para o slide não precisar corrigi-la) e a tabela com a persona de cada perfil de fixture, que passa pelo construtor e acusa a mudança que trocar a persona de um perfil.
- Uma exceção pequena ao ponto único de teste: a regra do endereço canônico (para onde cada variação de ano e de username é redirecionada), também função pura, tem teste próprio, porque o que ela protege, a pré-visualização vista pelos robôs das redes, não aparece na verificação manual no navegador.
- Casos cobertos:
  - cada uma das oito personas é alcançada por um perfil representativo;
  - empates seguem a ordem de prioridade;
  - sem sinal forte, a persona de maior pontuação sai marcada como inclinação;
  - ano vazio resulta em Modo Avião;
  - streak que cruza virada de mês e streak interrompido;
  - dia mais intenso com empate;
  - Índice Vibecode com 0%, acima do limiar, e com amostra insuficiente;
  - trailers de coautoria em variações de maiúsculas e de ferramenta;
  - hit do ano: contagem por commit, só o título, palavras ignoradas, títulos gerados, empate e mínimo de commits;
  - hora favorita no fuso do autor, com commits sem fuso conhecido e com amostra insuficiente;
  - perfil sem repositórios públicos.
  - endereço canônico: maiúsculas e "@" no username, ano não suportado, username vazio, e o que não é retrospectiva passa sem redirecionar.
- O cliente do GitHub, os stories e o card não têm testes automatizados de comportamento neste escopo. São verificados manualmente no navegador, em viewport de celular, com três perfis: o do dono do projeto, um perfil muito grande e um perfil vazio.
- Exceção, só de layout e de fumaça: um teste de navegador (Playwright) abre cada perfil de fixture em nove tamanhos de tela de celular (cada layout de altura na menor altura em que vale e no meio da faixa, em larguras comuns) e em três de computador (uma para cada layout no palco; um teste unitário, `src/app/layout-heights.test.ts`, cobra que essa lista de telas acompanhe os cortes de altura do CSS e a margem do palco) e falha quando algum slide passa da área útil ou quando um link ou botão do slide ou do cabeçalho está coberto por outro elemento e não receberia o toque. Também pede a imagem do card de cada fixture e falha se ela não sair como PNG, porque o desenho do card só quebra em tempo de execução. E pede um endereço com maiúsculas sem seguir o redirecionamento, e falha se a resposta não for um redirecionamento HTTP para o endereço canônico: é o `proxy.ts` e o seu `matcher` que fazem isso, e o navegador não mostraria a falta. Ele não verifica conteúdo nem navegação além de avançar os slides, roda em um job próprio do CI e fica fora do pre-commit.
- A pré-visualização social é verificada colando o link de produção no X e no LinkedIn.
- Não há prior art: o projeto começa do zero.

## Out of Scope

- Login com GitHub e leitura de repositórios privados.
- Percentil ou ranking entre usuários ("top 5% do Brasil").
- Inglês ou qualquer outro idioma.
- Persona ou texto gerados por LLM.
- Níveis de roast escolhidos pelo usuário.
- Retrospectiva de organizações, times ou repositórios.
- Anos anteriores a 2026.
- Opt-out ou remoção de perfil.
- Pool de tokens, GitHub App e qualquer banco ou KV externo.
- Comparação entre dois perfis. É o primeiro item a entrar se sobrar tempo, mas não faz parte do compromisso.

## Further Notes

- Prazo: em produção em 10/12/2026.
- Lançamento em `gitrospectiva.vercel.app`. Os domínios `gitrospectiva.com.br` e `gitrospectiva.com` estavam livres em 09/12/2026 e o registro fica com o dono do projeto.
- Ficam com o dono do projeto: criar o token do GitHub e configurá-lo como variável de ambiente (nunca no chat nem no repositório), fazer o login e o deploy na Vercel, e aprovar os textos das personas.
- Definição de pronto: página inicial funcionando; os dez slides navegáveis no celular; link com pré-visualização do card no X e no LinkedIn; download do PNG; teste manual com os três perfis; analytics ligado; em produção.
- Limitação conhecida e comunicada na interface: o Índice Vibecode enxerga apenas repositórios públicos e uma amostra de commits.
