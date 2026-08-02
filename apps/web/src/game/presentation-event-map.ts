import type { CombatEvent, FighterId, MatchSnapshot } from '@mk/protocol';

import type { FighterAccent, PresentationRole } from './presentation-definition.js';

export interface PresentationIdentity {
  readonly key: string;
  readonly role: PresentationRole;
  readonly source: 'event' | 'phase';
  readonly subjectParticipantId?: string;
  readonly actorParticipantId?: string;
  readonly attack?: 'light' | 'heavy';
  readonly accent?: FighterAccent;
}

const accentByFighter: Readonly<Record<FighterId, FighterAccent>> = {
  'aster-rime': 'frost',
  'kestrel-vale': 'flame',
  'orun-coil': 'storm',
  'sena-gale': 'blade',
};

function eventRole(event: CombatEvent): PresentationRole | undefined {
  switch (event.type) {
    case 'hit':
      return event.attack === 'heavy' ? 'impact-heavy' : 'impact-light';
    case 'blocked':
      return 'block';
    case 'guard_broken':
      return 'guard-break';
    case 'knockout':
      return 'ko';
    case 'round_ended':
      return 'round-result';
    case 'match_ended':
      return 'round-result';
    case 'round_started':
    case 'rematch_started':
      return 'reset';
    case 'attack_started':
      return undefined;
  }
}

export function mapCombatEvent(
  matchId: string,
  event: CombatEvent,
  fighterByParticipant: ReadonlyMap<string, FighterId>,
): PresentationIdentity | undefined {
  const role = eventRole(event);
  if (role === undefined) return undefined;
  const accentOwner = event.actorParticipantId ?? event.targetParticipantId;
  const fighter = accentOwner === undefined ? undefined : fighterByParticipant.get(accentOwner);
  return {
    key: `${matchId}:event:${event.eventSequence}:${role}`,
    role,
    source: 'event',
    ...(event.targetParticipantId === undefined
      ? {}
      : { subjectParticipantId: event.targetParticipantId }),
    ...(event.actorParticipantId === undefined
      ? {}
      : { actorParticipantId: event.actorParticipantId }),
    ...(event.attack === undefined ? {} : { attack: event.attack }),
    ...(fighter === undefined ? {} : { accent: accentByFighter[fighter] }),
  };
}

export function mapMatchPhase(
  matchId: string,
  match: MatchSnapshot,
  serverTick: number,
  tickRate: number,
  participantIds: readonly string[] = [],
): readonly PresentationIdentity[] {
  if (match.phase === 'countdown' && match.countdownEndsAtTick !== undefined) {
    const remaining = Math.max(1, Math.ceil((match.countdownEndsAtTick - serverTick) / tickRate));
    return [
      {
        key: `${matchId}:phase:countdown:${match.roundNumber}:${remaining}`,
        role: 'countdown',
        source: 'phase',
      },
    ];
  }
  if (
    match.phase === 'fighting' &&
    match.fightBannerEndsAtTick !== undefined &&
    serverTick < match.fightBannerEndsAtTick
  ) {
    return [
      {
        key: `${matchId}:phase:fight:${match.roundNumber}:${match.phaseStartedAtTick}`,
        role: 'fight',
        source: 'phase',
      },
    ];
  }
  if (match.phase === 'match_result' && match.winnerParticipantId !== undefined) {
    return [
      {
        key: `${matchId}:phase:victory:${match.roundNumber}:${match.winnerParticipantId}`,
        role: 'victory',
        source: 'phase',
        subjectParticipantId: match.winnerParticipantId,
      },
      ...participantIds
        .filter((participantId) => participantId !== match.winnerParticipantId)
        .map((participantId) => ({
          key: `${matchId}:phase:defeat:${match.roundNumber}:${participantId}`,
          role: 'defeat' as const,
          source: 'phase' as const,
          subjectParticipantId: participantId,
        })),
    ];
  }
  return [];
}

export class PresentationIdentityLedger {
  private readonly keys = new Set<string>();
  private suppressed = 0;

  public get suppressedCount(): number {
    return this.suppressed;
  }

  public accept(identity: PresentationIdentity): boolean {
    if (this.keys.has(identity.key)) {
      this.suppressed += 1;
      return false;
    }
    this.keys.add(identity.key);
    return true;
  }

  public clear(): void {
    this.keys.clear();
    this.suppressed = 0;
  }
}
