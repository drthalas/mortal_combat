import { useEffect, useMemo, useRef, useState } from 'react';

import type { RoomSummary, ServerMessage } from '@mk/protocol';

import type {
  FighterAssetTelemetry,
  GraphicsPath,
  PrimitiveScene,
} from '../game/primitive-scene.js';
import { basisFromFacing, CameraRelativeInputSampler } from '../input/movement-input.js';
import { NetworkClient, resolveServerUrl, type ConnectionStatus } from '../net/network-client.js';
import { ClientReplica } from '../net/replica/client-replica.js';

type Screen = 'entry' | 'lobby' | 'waiting' | 'match';

interface MatchViewProps {
  readonly client: NetworkClient;
  readonly replica: ClientReplica;
  readonly connectionStatus: ConnectionStatus;
  readonly latency: number;
  readonly revision: number;
}

const CAMERA_SHAKE_PREFERENCE_KEY = 'mk-camera-shake';

function readCameraShakePreference(): boolean {
  const queryPreference = new URLSearchParams(window.location.search).get('cameraShake');
  if (queryPreference !== null) return queryPreference !== '0';
  try {
    return window.localStorage.getItem(CAMERA_SHAKE_PREFERENCE_KEY) !== 'off';
  } catch {
    return true;
  }
}

function MatchView({ client, replica, connectionStatus, latency, revision }: MatchViewProps) {
  void revision;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<PrimitiveScene | undefined>(undefined);
  const movementInput = useRef(new CameraRelativeInputSampler());
  const blockHeld = useRef(false);
  const [graphicsPath, setGraphicsPath] = useState<GraphicsPath>();
  const [graphicsError, setGraphicsError] = useState('');
  const [fps, setFps] = useState(0);
  const [fighterAsset, setFighterAsset] = useState<FighterAssetTelemetry>();
  const [cameraShakeEnabled, setCameraShakeEnabled] = useState(readCameraShakePreference);
  const initialCameraShakeEnabled = useRef(cameraShakeEnabled);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    let disposed = false;
    void import('../game/primitive-scene.js')
      .then(({ PrimitiveScene }) =>
        PrimitiveScene.create(
          canvas,
          replica.localParticipantId,
          () => replica.renderParticipants(Date.now()),
          replica.config.arenaHalfWidth,
          replica.config.arenaHalfDepth,
          initialCameraShakeEnabled.current,
        ),
      )
      .then((scene) => {
        if (disposed) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        setGraphicsPath(scene.graphicsPath);
      })
      .catch((error: unknown) =>
        setGraphicsError(error instanceof Error ? error.message : 'Не удалось создать 3D-сцену.'),
      );
    return () => {
      disposed = true;
      sceneRef.current?.dispose();
    };
  }, [replica]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const currentMovementBasis = () =>
      sceneRef.current?.movementBasis() ?? basisFromFacing(replica.localTransform.facing);
    const keyDown = (event: KeyboardEvent): void => {
      if (event.code === 'ShiftLeft') {
        event.preventDefault();
        if (!blockHeld.current && replica.match.phase === 'fighting') {
          blockHeld.current = true;
          client.sendCombat(replica.createCombatCommand('block_start', performance.now()));
        }
        return;
      }
      if (movementInput.current.press(event.code, currentMovementBasis())) {
        event.preventDefault();
      }
    };
    const keyUp = (event: KeyboardEvent): void => {
      if (event.code === 'ShiftLeft' && blockHeld.current) {
        event.preventDefault();
        blockHeld.current = false;
        if (replica.match.phase === 'fighting') {
          client.sendCombat(replica.createCombatCommand('block_end', performance.now()));
        }
        return;
      }
      if (movementInput.current.release(event.code, currentMovementBasis())) {
        event.preventDefault();
      }
    };
    const clearKeys = (): void => {
      if (blockHeld.current && replica.match.phase === 'fighting') {
        client.sendCombat(replica.createCombatCommand('block_end', performance.now()));
      }
      blockHeld.current = false;
      movementInput.current.clear();
    };
    const pointerDown = (event: PointerEvent): void => {
      if (replica.match.phase !== 'fighting') return;
      if (event.button === 0) {
        client.sendCombat(replica.createCombatCommand('light', performance.now()));
      } else if (event.button === 2) {
        event.preventDefault();
        client.sendCombat(replica.createCombatCommand('heavy', performance.now()));
      }
    };
    const preventContextMenu = (event: MouseEvent): void => event.preventDefault();
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', clearKeys);
    canvas?.addEventListener('pointerdown', pointerDown);
    canvas?.addEventListener('contextmenu', preventContextMenu);

    const inputIntervalMs = 1_000 / replica.config.tickRate;
    let lastInputAt = 0;
    let simulationActive = true;
    const sentAt: number[] = [];
    let simulationFrame: number;
    const sampleInput = (now: number): void => {
      if (!simulationActive) return;
      while (sentAt[0] !== undefined && sentAt[0] <= now - 1_000) sentAt.shift();
      if (now - lastInputAt < inputIntervalMs - 2 || sentAt.length >= replica.config.tickRate) {
        simulationFrame = window.requestAnimationFrame(sampleInput);
        return;
      }
      const movementAllowed =
        replica.match.phase === 'waiting' || replica.match.phase === 'fighting';
      const { move, facing } = movementInput.current.sample(
        replica.localTransform.facing,
        movementAllowed,
      );
      if (!client.gameplayAvailable || replica.pendingCount >= replica.config.maxPendingInputs) {
        simulationFrame = window.requestAnimationFrame(sampleInput);
        return;
      }
      client.sendInput(replica.predict({ move, facing }, now));
      lastInputAt = now;
      sentAt.push(now);
      simulationFrame = window.requestAnimationFrame(sampleInput);
    };
    simulationFrame = window.requestAnimationFrame(sampleInput);

    const observations = window.setInterval(() => {
      setFps(sceneRef.current?.fps ?? 0);
      setFighterAsset(sceneRef.current?.assetTelemetry);
    }, 250);
    return () => {
      simulationActive = false;
      window.cancelAnimationFrame(simulationFrame);
      window.clearInterval(observations);
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', clearKeys);
      canvas?.removeEventListener('pointerdown', pointerDown);
      canvas?.removeEventListener('contextmenu', preventContextMenu);
    };
  }, [client, replica]);

  const participants = [...replica.renderParticipants(Date.now()).values()];
  const orderedParticipants = [...participants].sort((left, right) =>
    left.avatar.localeCompare(right.avatar),
  );
  const match = replica.match;
  const countdown =
    match.phase === 'countdown' && match.countdownEndsAtTick !== undefined
      ? Math.max(
          1,
          Math.ceil((match.countdownEndsAtTick - replica.serverTick) / replica.config.tickRate),
        )
      : undefined;
  const phaseMessage =
    match.phase === 'waiting'
      ? 'Ожидание соперника'
      : match.phase === 'countdown'
        ? String(countdown)
        : match.phase === 'fighting' &&
            match.fightBannerEndsAtTick !== undefined &&
            replica.serverTick < match.fightBannerEndsAtTick
          ? 'FIGHT'
          : undefined;
  const roundSeconds =
    match.phase === 'fighting' && match.roundEndsAtTick !== undefined
      ? Math.max(
          0,
          Math.ceil((match.roundEndsAtTick - replica.serverTick) / replica.config.tickRate),
        )
      : 90;
  const winner = participants.find(
    (participant) => participant.participantId === match.winnerParticipantId,
  );
  const toggleCameraShake = (): void => {
    const enabled = !cameraShakeEnabled;
    setCameraShakeEnabled(enabled);
    sceneRef.current?.setCameraShakeEnabled(enabled);
    try {
      window.localStorage.setItem(CAMERA_SHAKE_PREFERENCE_KEY, enabled ? 'on' : 'off');
    } catch {
      // The in-memory preference remains effective when storage is unavailable.
    }
  };

  return (
    <main className="match-shell fighting-shell">
      <canvas ref={canvasRef} className="game-canvas" aria-label="Сетевая 3D-арена" />
      <section className="duel-hud" aria-live="polite">
        {orderedParticipants.map((participant, index) => (
          <article
            key={participant.participantId}
            className={`hud-fighter hud-${participant.avatar} ${index === 1 ? 'hud-opponent' : ''}`}
          >
            <header className="fighter-label">
              <div>
                <small>
                  {participant.participantId === replica.localParticipantId ? 'YOU' : 'RIVAL'} ·{' '}
                  {participant.action.type.replace('_', ' ')}
                </small>
                <strong>{participant.displayName}</strong>
              </div>
              <div
                className="round-pips"
                aria-label={`${participant.roundWins} выигранных раундов`}
              >
                {[0, 1].map((round) => (
                  <span key={round} className={round < participant.roundWins ? 'round-won' : ''} />
                ))}
              </div>
            </header>
            <div
              className="resource-track health-track"
              aria-label={`${participant.displayName}: Health ${participant.health}`}
            >
              <span style={{ width: `${participant.health}%` }} />
            </div>
            <div className="resource-caption">
              <span>HEALTH</span>
              <b>{Math.round(participant.health)}</b>
            </div>
            <div
              className="resource-track guard-track"
              aria-label={`${participant.displayName}: Guard ${participant.guard}`}
            >
              <span style={{ width: `${participant.guard}%` }} />
            </div>
            <div className="resource-caption">
              <span>GUARD</span>
              <b>{Math.round(participant.guard)}</b>
            </div>
          </article>
        ))}
        <div className="arena-clock">
          <span>ROUND {match.roundNumber}</span>
          <strong>{roundSeconds}</strong>
          <small>{match.suddenDeath ? 'SUDDEN DEATH' : match.phase.replace('_', ' ')}</small>
        </div>
      </section>
      <section className="match-telemetry" aria-label="Состояние соединения">
        <span>
          <i className={`status-dot status-${connectionStatus}`} />
          {connectionStatus === 'connected' ? 'ONLINE' : 'RECONNECTING'}
        </span>
        <span>{Math.round(latency)} MS</span>
        <span data-testid="graphics-path">
          {Math.round(fps)} FPS · {graphicsPath?.toUpperCase() ?? 'GRAPHICS'}
        </span>
        <span>
          CORR {replica.correctionCount} · P95 {replica.correctionP95.toFixed(2)} M
        </span>
        {orderedParticipants.map((participant) => (
          <span
            key={participant.participantId}
            data-testid={`position-${participant.participantId}`}
          >
            {participant.avatar.toUpperCase()} {participant.position.x.toFixed(2)} /{' '}
            {participant.position.z.toFixed(2)}
          </span>
        ))}
        <span data-testid="fighter-asset-status">
          ASSET {fighterAsset?.status.toUpperCase() ?? 'LOADING'} ·{' '}
          {fighterAsset?.assetId ?? 'kestrel-vale'}@{fighterAsset?.assetVersion ?? 'pending'}
        </span>
        <span data-testid="fighter-asset-loads">
          LOAD {fighterAsset?.loadCount ?? 0} · FETCH {fighterAsset?.fetchCount ?? 0} · INST{' '}
          {fighterAsset?.instanceCount ?? 0}
        </span>
        <span data-testid="fighter-asset-metrics">
          READY {fighterAsset?.readyMs === undefined ? 'pending' : fighterAsset.readyMs.toFixed(1)}{' '}
          MS
          {' · '}GLB {fighterAsset?.glbBytes ?? 0} B · XFER {fighterAsset?.transferredBytes ?? 0} B
        </span>
        <span data-testid="fighter-active-clips">
          CLIPS{' '}
          {fighterAsset === undefined
            ? 'pending'
            : Object.entries(fighterAsset.activeClips)
                .map(([participantId, clip]) => `${participantId.slice(0, 4)}:${clip}`)
                .join(',') || 'none'}
        </span>
        <span data-testid="fighter-presentation-metrics">
          CUE {fighterAsset?.presentation?.emittedCues ?? 0} · DUP{' '}
          {fighterAsset?.presentation?.duplicateCues ?? 0} · SUP{' '}
          {fighterAsset?.presentation?.suppressedRepeatedSnapshots ?? 0} · HOLD{' '}
          {fighterAsset?.presentation?.maxHitStopMs ?? 0} MS · SHAKE{' '}
          {(fighterAsset?.presentation?.maxCameraShakeMeters ?? 0).toFixed(3)} M · OFF{' '}
          {(fighterAsset?.presentation?.cameraShakeOffMaxMeters ?? 0).toFixed(3)} M
        </span>
        <span data-testid="fighter-presentation-hooks">
          AUDIO {fighterAsset?.presentation?.audioHooksSeen.join(',') || 'none'} · MARKERS{' '}
          {fighterAsset?.presentation?.markerCount ?? 0} · {fighterAsset?.renderer ?? 'RENDERER'}
        </span>
        {fighterAsset?.error !== undefined && (
          <span data-testid="fighter-asset-error">{fighterAsset.error}</span>
        )}
      </section>
      <section className="match-controls">
        <p>
          WASD / стрелки — движение · ЛКМ — light · ПКМ — heavy · Left Shift — block ·{' '}
          {roundSeconds}s
        </p>
        <div>
          <button
            type="button"
            className="secondary camera-shake-toggle"
            data-testid="camera-shake-toggle"
            aria-pressed={cameraShakeEnabled}
            onClick={toggleCameraShake}
          >
            Camera shake: {cameraShakeEnabled ? 'ON' : 'OFF'}
          </button>
          <button type="button" className="secondary" onClick={() => client.forceReconnect()}>
            Проверить переподключение
          </button>
          <button type="button" className="danger" onClick={() => client.leaveRoom()}>
            Вернуться в lobby
          </button>
        </div>
      </section>
      {phaseMessage !== undefined && (
        <section className={`phase-overlay phase-${match.phase}`} aria-live="assertive">
          <span>{phaseMessage}</span>
          {match.phase === 'waiting' && <small>Комната открыта · движение доступно</small>}
        </section>
      )}
      {(match.phase === 'round_result' || match.phase === 'match_result') && (
        <section className="result-overlay" aria-live="assertive">
          <span className="eyebrow">
            {match.phase === 'match_result' ? 'MATCH COMPLETE' : `ROUND ${match.roundNumber}`}
          </span>
          <h2>
            {winner === undefined
              ? match.resultReason === 'double_ko'
                ? 'DOUBLE KO'
                : 'ROUND REPLAY'
              : `${winner.displayName} WINS`}
          </h2>
          {match.phase === 'match_result' && (
            <div>
              <button type="button" onClick={() => client.requestRematch()}>
                Реванш
              </button>
              <button type="button" className="secondary" onClick={() => client.leaveRoom()}>
                Вернуться в lobby
              </button>
            </div>
          )}
        </section>
      )}
      {graphicsError.length > 0 && <div className="fatal-overlay">{graphicsError}</div>}
    </main>
  );
}

export function App() {
  const [screen, setScreen] = useState<Screen>('entry');
  const [displayName, setDisplayName] = useState('');
  const [rooms, setRooms] = useState<RoomSummary[]>([]);
  const [error, setError] = useState('');
  const [status, setStatus] = useState<ConnectionStatus>('idle');
  const [latency, setLatency] = useState(0);
  const [replica, setReplica] = useState<ClientReplica>();
  const [revision, setRevision] = useState(0);

  const client = useMemo(
    () =>
      new NetworkClient(resolveServerUrl(), {
        onStatus: setStatus,
        onLatency: setLatency,
        onClockOffset: (offsetMs) =>
          setReplica((current) => {
            current?.setClockOffset(offsetMs);
            return current;
          }),
        onMessage: (message: ServerMessage) => {
          switch (message.type) {
            case 'welcome':
              if (!message.payload.resumed) {
                setScreen('lobby');
                window.setTimeout(() => client.listRooms(), 0);
              }
              break;
            case 'room_list':
              setRooms(message.payload.rooms);
              break;
            case 'room_joined':
              setScreen('waiting');
              break;
            case 'slice_started':
              setReplica((current) => {
                if (current?.localParticipantId === message.payload.participantId) {
                  current.applySnapshot(message.payload.snapshot);
                  return current;
                }
                return new ClientReplica(
                  message.payload.participantId,
                  message.payload.snapshot,
                  message.payload.config,
                );
              });
              setRevision((current) => current + 1);
              setScreen('match');
              setError('');
              break;
            case 'snapshot':
              setReplica((current) => {
                current?.applySnapshot(message.payload);
                return current;
              });
              setRevision((current) => current + 1);
              break;
            case 'room_closed':
              setReplica(undefined);
              setScreen('lobby');
              window.setTimeout(() => client.listRooms(), 0);
              break;
            case 'error':
              setError(message.payload.message);
              if (
                message.payload.code === 'RECONNECT_EXPIRED' ||
                message.payload.code === 'RECONNECT_INVALID'
              ) {
                setScreen('entry');
              }
              break;
            case 'session_status':
            case 'pong':
              break;
          }
        },
      }),
    [],
  );

  useEffect(() => () => client.stop(), [client]);

  if (screen === 'match' && replica !== undefined) {
    return (
      <MatchView
        client={client}
        replica={replica}
        connectionStatus={status}
        latency={latency}
        revision={revision}
      />
    );
  }

  const submitName = (): void => {
    const normalized = displayName.trim();
    if ([...normalized].length < 1 || [...normalized].length > 24) {
      setError('Имя должно содержать от 1 до 24 символов.');
      return;
    }
    setError('');
    client.connect(normalized);
  };

  return (
    <main className="app-shell fighting-shell">
      <header className="brand-block">
        <span className="eyebrow">MK-006B · ROSTER FIGHTER</span>
        <h1>Mortal Combat</h1>
        <p>Kestrel Vale // Authoritative Duel Protocol</p>
      </header>

      {screen === 'entry' && (
        <section className="panel entry-panel">
          <h2>Войти как гость</h2>
          <p>Введите временное имя. Аккаунт и пароль не нужны.</p>
          <label>
            Временное имя
            <input
              value={displayName}
              maxLength={24}
              autoComplete="off"
              onChange={(event) => setDisplayName(event.target.value)}
              onKeyDown={(event) => event.key === 'Enter' && submitName()}
            />
          </label>
          <button type="button" onClick={submitName} disabled={status === 'connecting'}>
            {status === 'connecting' ? 'Подключение…' : 'Продолжить'}
          </button>
        </section>
      )}

      {screen === 'lobby' && (
        <section className="panel lobby-panel">
          <div className="panel-heading">
            <div>
              <h2>Открытые комнаты</h2>
              <p>Создайте комнату или найдите ожидающего игрока.</p>
            </div>
            <span className={`status-chip status-${status}`}>{status}</span>
          </div>
          <div className="primary-actions">
            <button type="button" onClick={() => client.createRoom()}>
              Создать игру
            </button>
            <button type="button" className="secondary" onClick={() => client.listRooms()}>
              Найти игру
            </button>
          </div>
          <div className="room-list">
            {rooms.length === 0 && <p className="empty-state">Открытых комнат пока нет.</p>}
            {rooms.map((room) => (
              <article key={room.roomId} className="room-card">
                <div>
                  <strong>{room.creatorName}</strong>
                  <span>
                    {room.mode} · {room.occupancy}/{room.capacity}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!room.joinable}
                  title={room.unavailableReason}
                  onClick={() => client.joinRoom(room.roomId)}
                >
                  {room.joinable ? 'Подключиться' : 'Игра началась'}
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      {screen === 'waiting' && (
        <section className="panel waiting-panel">
          <div className="loader" />
          <h2>Ожидание второго игрока</h2>
          <p>Комната открыта и отображается в «Найти игру».</p>
          <button type="button" className="secondary" onClick={() => client.leaveRoom()}>
            Отменить
          </button>
        </section>
      )}

      {error.length > 0 && <aside className="error-banner">{error}</aside>}
      <footer>
        Server: {resolveServerUrl()} · Latency: {Math.round(latency)} ms
      </footer>
    </main>
  );
}
