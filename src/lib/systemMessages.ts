export type MessageRotation = 'refresh' | 'daily';

// Change to 'daily' to keep the selected message until the next local calendar day.
export const SYSTEM_MESSAGE_ROTATION: MessageRotation = 'refresh';

export const SYSTEM_MESSAGE_LISTS = {
  hydration: [
    'Existem dois tipos de jogadores: os que bebem água e os que estão prestes a descobrir o que é uma dor de cabeça.',
    'Não importa quantas batalhas você venceu. Seus rins estão acompanhando suas estatísticas.',
    'Não confie em pessoas que dizem que água não tem gosto. Elas são perigosas.',
    'Sua garrafa não vai se esvaziar sozinha. Bem, tecnicamente vai, mas você entendeu.',
    'Missão concluída: você realizou a tarefa mais básica da biologia humana. Parabéns, soldado.',
    'Um copo de água por vez. Roma não foi construída em um dia, mas provavelmente seus habitantes bebiam água.',
    'A sede é o modo educado do seu corpo pedir socorro.',
    'Não existe respawn para seus rins. Cuide deles.',
    'Seu corpo possui aproximadamente 37 trilhões de células. E todas elas dependem das suas decisões questionáveis.',
    'Você não precisa ser um herói. Precisa apenas parar de tratar a água como conteúdo opcional.',
  ],
  ranking: [
    'O ranking não mente. Mas certamente julga.',
    'Sua patente não determina seu valor como pessoa. Mas determina quem pode rir de quem.',
    'O topo do ranking é reservado para aqueles que compreenderam o poder da torneira.',
    'Lembre-se: alguém está bebendo água neste exato momento. Provavelmente seu maior rival.',
    'Não é sobre vencer. É sobre garantir que seu amigo termine abaixo de você.',
    'A medalha é virtual. A satisfação de ser superior é absolutamente real.',
    'A diferença entre você e uma lenda é de aproximadamente três copos de água.',
    'O respeito é conquistado. A hidratação também. O ranking registra ambos.',
  ],
  operations: [
    'Operação H2O: porque aparentemente sobreviver exige planejamento.',
    'Sua patente não determina seu valor como pessoa. Mas determina quem pode rir de quem.',
    'Parabéns pela promoção. Seu salário continua o mesmo, mas agora você tem mais responsabilidades hidráulicas.',
    'Não existe amizade no campo de batalha. Especialmente quando o segundo colocado está apenas 200 ml atrás.',
  ],
  regional: [
    'O mate não é apenas uma bebida. É um compromisso social que envolve uma cuia e uma quantidade preocupante de opiniões.',
  ],
} as const;

const STORAGE_PREFIX = 'hme:system-message';

function getDateKey(): string {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
}

function pickMessage(messages: readonly string[], previous?: string): string {
  const alternatives = messages.length > 1 ? messages.filter((message) => message !== previous) : messages;
  return alternatives[Math.floor(Math.random() * alternatives.length)] ?? messages[0] ?? '';
}

/**
 * Selects a message from one or more tagged lists.
 * "refresh" changes on each page load; "daily" keeps the same message for the local calendar day.
 */
export function getSystemMessage(
  tags: readonly (keyof typeof SYSTEM_MESSAGE_LISTS)[] = Object.keys(SYSTEM_MESSAGE_LISTS) as (keyof typeof SYSTEM_MESSAGE_LISTS)[],
  rotation: MessageRotation = 'refresh',
): string {
  const key = [...tags].sort().join('+') || 'all';
  const messages = [...new Set(tags.flatMap((tag) => SYSTEM_MESSAGE_LISTS[tag] ?? []))];
  if (messages.length === 0) return '';

  const storageKey = `${STORAGE_PREFIX}:${key}`;
  const previousKey = `${storageKey}:previous`;

  try {
    if (rotation === 'daily') {
      const saved = localStorage.getItem(storageKey);
      const today = getDateKey();
      if (saved) {
        const parsed = JSON.parse(saved) as { date?: string; message?: string };
        if (parsed.date === today && parsed.message && messages.includes(parsed.message)) return parsed.message;
      }

      const previous = saved ? (JSON.parse(saved) as { message?: string }).message : undefined;
      const message = pickMessage(messages, previous);
      localStorage.setItem(storageKey, JSON.stringify({ date: today, message }));
      return message;
    }

    const previous = sessionStorage.getItem(previousKey) ?? undefined;
    const message = pickMessage(messages, previous);
    sessionStorage.setItem(previousKey, message);
    return message;
  } catch {
    return pickMessage(messages);
  }
}
