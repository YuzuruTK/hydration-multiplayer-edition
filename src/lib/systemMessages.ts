export type MessageRotation = 'refresh' | 'daily';

// Change to 'daily' to keep the selected message until the next local calendar day.
export const SYSTEM_MESSAGE_ROTATION: MessageRotation = 'refresh';

// Messages are grouped by broad themes so screens can select a specific tone when needed.
export const SYSTEM_MESSAGE_LISTS = {
  ranking: [
    'O ranking não mente. Mas certamente julga.',
    'Sua patente não define seu valor. Mas define quem ri de quem.',
    'O topo pertence aos que compreenderam o poder da torneira.',
    'Missão concluída: você sobreviveu à biologia básica. Parabéns, soldado.',
    'Operação H2O: sobreviver exige planejamento.',
    'Não existe amizade quando o segundo colocado está apenas 200 ml atrás.',
    'Três copos de água separam você de uma lenda.',
    'Alguém está bebendo água agora. Provavelmente seu maior rival.',
    'Não é sobre vencer. É sobre deixar seu amigo abaixo de você.',
  ],
  hydration: [
    'Mate: uma cuia, muitas opiniões e nenhum consenso.',
    'Quem diz que água não tem gosto é perigoso.',
    'Sua garrafa não vai se esvaziar sozinha. Tecnicamente, vai.',
    'Um copo por vez. Roma também precisava de hidratação.',
    'A sede é seu corpo pedindo socorro educadamente.',
    'Não precisa ser um herói. Apenas pare de tratar água como opcional.',
  ],
  biology: [
    'Existem dois tipos de jogadores: os hidratados e os futuros pacientes.',
    'Seus rins estão acompanhando suas estatísticas.',
    'Seus rins não têm respawn. Cuide deles.',
    '37 trilhões de células. Todas reféns das suas decisões.',
    'A natureza criou mecanismos incríveis. Pena que colocou você no controle.',
    'Você pode ignorar seus problemas. Seus rins não.',
    'Seu organismo trabalha 24 horas. Forneça os materiais.',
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
  const messages: string[] = [...new Set<string>(tags.flatMap((tag) => SYSTEM_MESSAGE_LISTS[tag] ?? []))];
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
