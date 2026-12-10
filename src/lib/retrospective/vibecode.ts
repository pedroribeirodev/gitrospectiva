import type { AiTool, RawSampledRepository, VibecodeIndex, VibecodeLevel } from "./types";

/** Abaixo disso a amostra não sustenta uma porcentagem, e o índice sai sem dados. */
const SUFFICIENT_SAMPLE_COMMITS = 20;

/** Acima desta proporção de commits com coautoria de IA, o ano foi de vibe coder. */
const VIBE_THRESHOLD = 0.4;

/**
 * Ferramentas de IA reconhecidas e como cada uma assina o trailer de coautoria.
 * Os padrões olham o nome e o e-mail do coautor (já em minúsculas) e são
 * estreitos de propósito, presos ao domínio ou ao identificador da ferramenta:
 * uma pessoa chamada Claude, Devin ou Gemini não pode virar ferramenta.
 */
const AI_TOOLS: { name: string; signatures: RegExp[] }[] = [
  { name: "Claude", signatures: [/<noreply@anthropic\.com>/, /^claude code\b/] },
  { name: "Copilot", signatures: [/\+copilot@users\.noreply\.github\.com>/, /\bcopilot-swe-agent\b/, /^github copilot\b/] },
  { name: "Cursor", signatures: [/\bcursoragent\b/, /@cursor\.(com|sh)>/] },
  { name: "Codex", signatures: [/<noreply@openai\.com>/, /^codex\b.*@openai\.com>/, /\bchatgpt-codex-connector\b/] },
  { name: "Gemini", signatures: [/\bgemini-code-assist\b/, /\bgemini-cli\b/, /^gemini\b.*@google\.com>/] },
  { name: "Jules", signatures: [/\bgoogle-labs-jules\b/] },
  { name: "Devin", signatures: [/\bdevin-ai-integration\b/] },
  { name: "Aider", signatures: [/@aider\.chat>/] },
  { name: "Windsurf", signatures: [/@(windsurf|codeium)\.com>/] },
  { name: "Amp", signatures: [/@ampcode\.com>/] },
  { name: "opencode", signatures: [/@opencode\.ai>/] },
];

/** Ferramentas e arquivos de instrução listados; o que passar disso vira só uma contagem. */
const TOOLS_LIMIT = 3;
const AGENT_INSTRUCTION_FILES_LIMIT = 3;

/** Arquivos e pastas de instrução para agentes procurados na raiz dos repositórios, pelo nome canônico. */
const AGENT_INSTRUCTION_FILES = [
  "AGENTS.md",
  "CLAUDE.md",
  "GEMINI.md",
  ".cursorrules",
  ".cursor",
  ".windsurfrules",
  ".clinerules",
];

/** Linha de trailer de coautoria, sozinha na linha, em qualquer combinação de maiúsculas. */
const CO_AUTHOR_TRAILER = /^[ \t]*co-authored-by:[ \t]*(.+)$/gim;

/** Nomes das ferramentas de IA que assinam a mensagem como coautoras, sem repetição. */
function aiCoAuthorsOf(message: string): Set<string> {
  const tools = new Set<string>();
  for (const [, coAuthor = ""] of message.matchAll(CO_AUTHOR_TRAILER)) {
    const signature = coAuthor.trim().toLowerCase();
    for (const { name, signatures } of AI_TOOLS) {
      if (signatures.some((pattern) => pattern.test(signature))) tools.add(name);
    }
  }
  return tools;
}

/**
 * Arquivos de instrução para agentes presentes na raiz de algum repositório do
 * próprio perfil, em ordem alfabética. Repositórios de terceiros ficam de fora:
 * o `AGENTS.md` de um projeto alheio não diz nada sobre como a pessoa trabalha.
 */
function findAgentInstructionFiles(repositories: RawSampledRepository[], login: string): string[] {
  const ownPrefix = `${login.toLowerCase()}/`;
  const present = new Set(
    repositories
      .filter(({ nameWithOwner }) => nameWithOwner.toLowerCase().startsWith(ownPrefix))
      .flatMap(({ rootEntries }) => rootEntries.map((entry) => entry.toLowerCase())),
  );
  return AGENT_INSTRUCTION_FILES.filter((file) => present.has(file.toLowerCase())).sort((a, b) => a.localeCompare(b));
}

/** Leitura do índice medido, a partir da proporção de coautoria e do sinal secundário. */
function levelOf(fraction: number, hasAgentInstructions: boolean): VibecodeLevel {
  if (fraction > VIBE_THRESHOLD) return "vibe";
  if (fraction > 0) return "pair";
  return hasAgentInstructions ? "undercover" : "handmade";
}

/**
 * O Índice Vibecode de um perfil (`login`): que proporção dos commits amostrados
 * tem coautoria de IA, e quais ferramentas e arquivos de instrução para agentes apareceram.
 * Só usa sinais verificáveis; o estilo da mensagem não conta.
 */
export function buildVibecodeIndex(repositories: RawSampledRepository[] | null, login: string): VibecodeIndex {
  if (!repositories) return { kind: "no_data", reason: "sample_unavailable", sampledCommits: 0 };
  const sampledCommits = repositories.reduce((sum, { commits }) => sum + commits.length, 0);
  if (sampledCommits < SUFFICIENT_SAMPLE_COMMITS) {
    return { kind: "no_data", reason: "insufficient_sample", sampledCommits };
  }

  let aiCommits = 0;
  const commitsByTool = new Map<string, number>();
  for (const { commits } of repositories) {
    for (const { message } of commits) {
      const tools = aiCoAuthorsOf(message);
      if (tools.size > 0) aiCommits++;
      for (const tool of tools) commitsByTool.set(tool, (commitsByTool.get(tool) ?? 0) + 1);
    }
  }

  const ranked = [...commitsByTool].sort(([nameA, a], [nameB, b]) => b - a || nameA.localeCompare(nameB));
  const largest = ranked[0]?.[1] ?? 0;
  const tools: AiTool[] = ranked
    .slice(0, TOOLS_LIMIT)
    .map(([name, commits]) => ({ name, commits, share: commits / largest }));

  const agentInstructionFiles = findAgentInstructionFiles(repositories, login);
  const fraction = aiCommits / sampledCommits;

  return {
    kind: "measured",
    level: levelOf(fraction, agentInstructionFiles.length > 0),
    fraction,
    aiCommits,
    sampledCommits,
    sampledRepositories: repositories.filter(({ commits }) => commits.length > 0).length,
    tools,
    otherTools: ranked.length - tools.length,
    agentInstructionFiles: agentInstructionFiles.slice(0, AGENT_INSTRUCTION_FILES_LIMIT),
    otherAgentInstructionFiles: Math.max(0, agentInstructionFiles.length - AGENT_INSTRUCTION_FILES_LIMIT),
  };
}
