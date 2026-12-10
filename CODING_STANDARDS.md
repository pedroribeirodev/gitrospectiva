# Padrões de código

Lido na revisão de código. As decisões de arquitetura e de teste ficam no `SPEC.md` ("Implementation Decisions" e "Testing Decisions") e valem como padrão; aqui estão só as regras que o SPEC não diz.

## O SPEC acompanha o código

Um diff que diverge do `SPEC.md` atualiza o SPEC no mesmo commit, com o motivo. Vale para regra de negócio (limiares, prioridades, o que conta como sinal), para a lista de módulos e para o que tem teste automatizado.

Na revisão: para cada comportamento novo ou alterado, ache a linha do SPEC que o descreve. Se a linha diz outra coisa e o diff não a altera, é violação.

## Todo texto é verdadeiro para quem o lê

Um texto de `src/content` que afirma algo sobre o perfil (um hábito, uma quantidade, uma ausência) é verdadeiro para todo perfil que pode recebê-lo, inclusive o que chega ali pelo caminho mais fraco: fallback, empate, amostra mínima.

Na revisão: para cada texto novo, ache no construtor a condição que leva até ele e teste a frase contra o perfil mais fraco que satisfaz essa condição. Exemplo que já aconteceu: a frase do Maratonista de Streak ("Dia sem commit? Não conhece.") chegava a perfis com streak de um dia.

Uma ausência é o caso mais traiçoeiro: o site vê uma amostra, e só reconhece o que está nas suas listas. O texto diz o que foi visto ("não vimos", "que a gente reconheça"), e é testado contra três perfis: o que tem o sinal fora da amostra (além do limite de commits ou de repositórios), o que tem o sinal numa forma que o site não reconhece (ferramenta fora de `AI_TOOLS`) e o que tem algo parecido que não é o sinal (coautor humano). Exemplo que já aconteceu: "Nenhuma IA assinou" e "Zero coautoria na amostra" falhavam nos três.

Mexeu na escolha de persona? `pnpm persona:sample` mostra a distribuição numa amostra fixa de perfis reais; compare antes e depois.

## O cache muda de versão com o formato

Um diff que acrescenta, remove ou muda o sentido de um campo de `Retrospective` (`src/lib/retrospective/types.ts`) sobe o `CACHE_VERSION` em `src/lib/retrospective/get.ts`. Mudar só o valor que um campo recebe para o mesmo perfil (um limiar, uma pontuação) também sobe: o cache guardaria a resposta antiga por 24 horas.
