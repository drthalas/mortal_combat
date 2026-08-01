import { useEffect, useMemo, useRef, useState } from 'react';

import type { RoomSummary, ServerMessage } from '@mk/protocol';

import type { GraphicsPath, PrimitiveScene } from '../game/primitive-scene.js';
import { NetworkClient, resolveServerUrl, type ConnectionStatus } from '../net/network-client.js';
import { ClientReplica } from '../net/replica/client-replica.js';

type Screen = 'entry' | 'lobby' | 'waiting' | 'match';

interface MatchViewProps {
  readonly client: NetworkClient;
  readonly replica: ClientReplica;
  readonly connectionStatus: ConnectionStatus;
  readonly latency: number;
}

function MatchView({ client, replica, connectionStatus, latency }: MatchViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<PrimitiveScene | undefined>(undefined);
  const keys = useRef(new Set<string>());
  const [graphicsPath, setGraphicsPath] = useState<GraphicsPath>();
  const [graphicsError, setGraphicsError] = useState('');
  const [fps, setFps] = useState(0);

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
    const keyDown = (event: KeyboardEvent): void => {
      if (
        [
          'KeyW',
          'KeyA',
          'KeyS',
          'KeyD',
          'ArrowUp',
          'ArrowDown',
          'ArrowLeft',
          'ArrowRight',
        ].includes(event.code)
      ) {
        event.preventDefault();
        keys.current.add(event.code);
      }
    };
    const keyUp = (event: KeyboardEvent): void => {
      keys.current.delete(event.code);
    };
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);

    const inputIntervalMs = 1_000 / replica.config.tickRate;
    let lastInputAt = 0;
    const sentAt: number[] = [];
    let simulationFrame: number;
    const sampleInput = (now: number): void => {
      while (sentAt[0] !== undefined && sentAt[0] <= now - 1_000) sentAt.shift();
      if (now - lastInputAt < inputIntervalMs - 2 || sentAt.length >= replica.config.tickRate) {
        simulationFrame = window.requestAnimationFrame(sampleInput);
        return;
      }
      const forwardAxis =
        (keys.current.has('KeyW') || keys.current.has('ArrowUp') ? 1 : 0) -
        (keys.current.has('KeyS') || keys.current.has('ArrowDown') ? 1 : 0);
      const rightAxis =
        (keys.current.has('KeyD') || keys.current.has('ArrowRight') ? 1 : 0) -
        (keys.current.has('KeyA') || keys.current.has('ArrowLeft') ? 1 : 0);
      const basis = sceneRef.current?.movementBasis() ?? {
        forward: { x: 0, z: 1 },
        right: { x: 1, z: 0 },
      };
      const move = {
        x: basis.forward.x * forwardAxis + basis.right.x * rightAxis,
        z: basis.forward.z * forwardAxis + basis.right.z * rightAxis,
      };
      const facing = move.x === 0 && move.z === 0 ? replica.localTransform.facing : move;
      client.sendInput(replica.predict({ move, facing }, now));
      lastInputAt = now;
      sentAt.push(now);
      simulationFrame = window.requestAnimationFrame(sampleInput);
    };
    simulationFrame = window.requestAnimationFrame(sampleInput);

    const observations = window.setInterval(() => setFps(sceneRef.current?.fps ?? 0), 250);
    return () => {
      window.cancelAnimationFrame(simulationFrame);
      window.clearInterval(observations);
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
    };
  }, [client, replica]);

  const participants = [...replica.renderParticipants(Date.now()).values()];

  return (
    <main className="match-shell">
      <canvas ref={canvasRef} className="game-canvas" aria-label="Примитивная 3D-арена" />
      <section className="match-hud" aria-live="polite">
        <div>
          <span className={`status-dot status-${connectionStatus}`} />
          {connectionStatus === 'connected' ? 'Соединение активно' : 'Переподключение…'}
        </div>
        <div>{Math.round(latency)} ms</div>
        <div>
          {Math.round(fps)} FPS · {graphicsPath?.toUpperCase() ?? 'GRAPHICS'}
        </div>
        <div>
          Corrections: {replica.correctionCount} · p95 {replica.correctionP95.toFixed(2)} m
        </div>
      </section>
      <section className="participants-panel">
        {participants.map((participant) => (
          <div
            key={participant.participantId}
            className={`participant participant-${participant.avatar}`}
          >
            <strong>{participant.displayName}</strong>
            <span>
              {participant.participantId === replica.localParticipantId ? 'Вы' : 'Соперник'}
            </span>
            <span data-testid={`position-${participant.participantId}`}>
              x {participant.position.x.toFixed(2)} · z {participant.position.z.toFixed(2)}
            </span>
          </div>
        ))}
      </section>
      <section className="match-controls">
        <p>WASD / стрелки — движение относительно камеры</p>
        <div>
          <button type="button" className="secondary" onClick={() => client.forceReconnect()}>
            Проверить переподключение
          </button>
          <button type="button" className="danger" onClick={() => client.leaveRoom()}>
            Вернуться в lobby
          </button>
        </div>
      </section>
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
              setReplica(
                new ClientReplica(
                  message.payload.participantId,
                  message.payload.snapshot,
                  message.payload.config,
                ),
              );
              setScreen('match');
              setError('');
              break;
            case 'snapshot':
              setReplica((current) => {
                current?.applySnapshot(message.payload);
                return current;
              });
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
      <MatchView client={client} replica={replica} connectionStatus={status} latency={latency} />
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
    <main className="app-shell">
      <header className="brand-block">
        <span className="eyebrow">MK-004 · NETWORK PROOF</span>
        <h1>Mortal Combat</h1>
        <p>Primitive two-client arena slice</p>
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
