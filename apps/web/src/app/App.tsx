import { useEffect, useMemo, useReducer, useRef, useState } from 'react';

import type { RoomSummary, ServerMessage } from '@mk/protocol';

import { CharacterSelectView } from './CharacterSelectView.js';
import { AudioEngine } from '../audio/audio-engine.js';
import { installAudioPageLifecycle } from '../audio/audio-lifecycle.js';
import {
  AUDIO_SETTINGS_STORAGE_KEY,
  decodeAudioSettings,
  loadAudioDefinition,
  type AudioCueId,
  type AudioSettings,
} from '../audio/audio-definition.js';
import {
  CHARACTER_SELECTION_STORAGE_KEY,
  characterSelectReducer,
  decodeCharacterSelection,
  encodeCharacterSelection,
  initialCharacterSelectState,
} from '../game/character-select.js';
import type {
  FighterAssetTelemetry,
  GraphicsPath,
  PrimitiveScene,
} from '../game/primitive-scene.js';
import { loadRosterManifest, type RosterManifest } from '../game/roster-definition.js';
import { basisFromYaw, type CameraBasis } from '../input/camera-controller.js';
import { CombatInputMapper, type CombatInputAction } from '../input/combat-input.js';
import { CameraRelativeInputSampler } from '../input/movement-input.js';
import {
  initialPointerLockState,
  transitionPointerLock,
  type PointerLockEvent,
} from '../input/pointer-lock.js';
import {
  DevPointerLockTelemetry,
  type PointerLockElementIdentity,
  type PointerLockTelemetrySnapshot,
} from '../input/pointer-lock-telemetry.js';
import { NetworkClient, resolveServerUrl, type ConnectionStatus } from '../net/network-client.js';
import { ClientReplica } from '../net/replica/client-replica.js';

type Screen = 'entry' | 'select' | 'lobby' | 'waiting' | 'match';

interface MatchViewProps {
  readonly client: NetworkClient;
  readonly replica: ClientReplica;
  readonly connectionStatus: ConnectionStatus;
  readonly latency: number;
  readonly revision: number;
  readonly audioProvider: () => AudioEngine | undefined;
  readonly playUiAudio: (cueId: AudioCueId) => void;
}

interface MovementDebugTelemetry {
  readonly cameraYaw: number;
  readonly basis: CameraBasis;
  readonly rawForward: number;
  readonly rawRight: number;
  readonly intendedVelocity: { readonly x: number; readonly z: number };
  readonly predictedVelocity: { readonly x: number; readonly z: number };
  readonly authoritativeVelocity: { readonly x: number; readonly z: number };
}

const CAMERA_SHAKE_PREFERENCE_KEY = 'mk-camera-shake';
const CAMERA_SENSITIVITY_PREFERENCE_KEY = 'mk-camera-sensitivity';

function initialMovementDebugTelemetry(): MovementDebugTelemetry {
  return {
    cameraYaw: 0,
    basis: basisFromYaw(0),
    rawForward: 0,
    rawRight: 0,
    intendedVelocity: { x: 0, z: 0 },
    predictedVelocity: { x: 0, z: 0 },
    authoritativeVelocity: { x: 0, z: 0 },
  };
}

function pointerLockElementIdentity(
  element: Element | null,
  canvas: HTMLCanvasElement,
): PointerLockElementIdentity {
  if (element === canvas) return 'canvas';
  return element === null ? 'none' : 'other';
}

function readCameraShakePreference(): boolean {
  const queryPreference = new URLSearchParams(window.location.search).get('cameraShake');
  if (queryPreference !== null) return queryPreference !== '0';
  try {
    return window.localStorage.getItem(CAMERA_SHAKE_PREFERENCE_KEY) !== 'off';
  } catch {
    return true;
  }
}

function readCameraSensitivity(fallback: number, minimum: number, maximum: number): number {
  try {
    const stored = Number(window.localStorage.getItem(CAMERA_SENSITIVITY_PREFERENCE_KEY));
    return Number.isFinite(stored) && stored >= minimum && stored <= maximum ? stored : fallback;
  } catch {
    return fallback;
  }
}

function readCharacterSelectionPreference() {
  try {
    return decodeCharacterSelection(window.localStorage.getItem(CHARACTER_SELECTION_STORAGE_KEY));
  } catch {
    return undefined;
  }
}

function readAudioSettingsPreference(): AudioSettings {
  try {
    return decodeAudioSettings(window.localStorage.getItem(AUDIO_SETTINGS_STORAGE_KEY));
  } catch {
    return decodeAudioSettings(null);
  }
}

function isEditableTarget(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || target.matches('input, textarea, select, button'))
  );
}

function MatchView({
  client,
  replica,
  connectionStatus,
  latency,
  revision,
  audioProvider,
  playUiAudio,
}: MatchViewProps) {
  void revision;
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<PrimitiveScene | undefined>(undefined);
  const movementInput = useRef(new CameraRelativeInputSampler());
  const combatInput = useRef(new CombatInputMapper());
  const pointerLockRef = useRef(initialPointerLockState);
  const pointerTelemetryRef = useRef(new DevPointerLockTelemetry());
  const movementDebugRef = useRef<MovementDebugTelemetry>(initialMovementDebugTelemetry());
  const requestPointerLockRef = useRef<() => void>(() => undefined);
  const [graphicsPath, setGraphicsPath] = useState<GraphicsPath>();
  const [graphicsError, setGraphicsError] = useState('');
  const [fps, setFps] = useState(0);
  const [fighterAsset, setFighterAsset] = useState<FighterAssetTelemetry>();
  const [cameraShakeEnabled, setCameraShakeEnabled] = useState(readCameraShakePreference);
  const initialCameraShakeEnabled = useRef(cameraShakeEnabled);
  const [pointerLockState, setPointerLockState] = useState(initialPointerLockState);
  const [hasCapturedPointer, setHasCapturedPointer] = useState(false);
  const [devPointerTelemetry, setDevPointerTelemetry] = useState<PointerLockTelemetrySnapshot>(
    () => pointerTelemetryRef.current.snapshot,
  );
  const [devMovementTelemetry, setDevMovementTelemetry] = useState<MovementDebugTelemetry>(
    initialMovementDebugTelemetry,
  );
  const [cameraSensitivity, setCameraSensitivity] = useState(() =>
    readCameraSensitivity(
      replica.config.camera.sensitivity,
      replica.config.camera.minSensitivity,
      replica.config.camera.maxSensitivity,
    ),
  );
  const [audioSettings, setAudioSettings] = useState(readAudioSettingsPreference);
  const initialAudioSettings = useRef(audioSettings);
  const cameraSensitivityRef = useRef(cameraSensitivity);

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
          () => ({
            matchId: replica.roomId,
            match: replica.match,
            serverTick: replica.serverTick,
            tickRate: replica.config.tickRate,
            events: replica.drainPresentationEvents(),
            participants: replica.authoritativeParticipants(),
          }),
          audioProvider,
          replica.config.arenaHalfWidth,
          replica.config.arenaHalfDepth,
          replica.config.camera,
          replica.localTransform.facing,
          initialCameraShakeEnabled.current,
        ),
      )
      .then((scene) => {
        if (disposed) {
          scene.dispose();
          return;
        }
        sceneRef.current = scene;
        scene.setAudioSettings(initialAudioSettings.current);
        setGraphicsPath(scene.graphicsPath);
      })
      .catch((error: unknown) =>
        setGraphicsError(error instanceof Error ? error.message : 'Не удалось создать 3D-сцену.'),
      );
    return () => {
      disposed = true;
      sceneRef.current?.dispose();
    };
  }, [audioProvider, replica]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas === null) return;
    const telemetry = pointerTelemetryRef.current;
    const currentMovementBasis = (): CameraBasis =>
      sceneRef.current?.movementBasis() ?? basisFromYaw(0);
    const combatContext = (editable = false) => ({
      captured:
        pointerLockRef.current.phase === 'captured' && document.pointerLockElement === canvas,
      fighting: replica.match.phase === 'fighting',
      editable,
    });
    const dispatchCombat = (actions: readonly CombatInputAction[]): void => {
      if (replica.match.phase !== 'fighting') return;
      for (const action of actions) {
        if (action === 'light' || action === 'heavy') {
          client.sendCombat(
            replica.createCombatCommand(action, currentMovementBasis().forward, performance.now()),
          );
        } else {
          client.sendCombat(replica.createCombatCommand(action, performance.now()));
        }
      }
    };
    const clearHeldInput = (): void => {
      movementInput.current.clear();
      dispatchCombat(combatInput.current.clear());
      sceneRef.current?.stopCameraMotion();
    };
    const applyPointerLockEvent = (event: PointerLockEvent) => {
      const transition = transitionPointerLock(pointerLockRef.current, event);
      pointerLockRef.current = transition.state;
      setPointerLockState(transition.state);
      if (transition.effects.clearHeldInput === true) clearHeldInput();
      return transition.effects;
    };
    const logPointerTelemetry = (label: string): void => {
      if (!import.meta.env.DEV) return;
      console.debug(`[MK-006C Pointer Lock] ${label}`, telemetry.snapshot);
    };
    const keyDown = (event: KeyboardEvent): void => {
      if (event.code === 'Escape') {
        if (combatContext().captured) {
          telemetry.recordEscapeIntent(performance.now());
          logPointerTelemetry('native Escape requested');
        }
        return;
      }
      const editable = isEditableTarget(event.target);
      const combatActions = combatInput.current.keyDown(
        event.code,
        event.repeat,
        combatContext(editable),
      );
      if (combatActions.length > 0) {
        event.preventDefault();
        dispatchCombat(combatActions);
      }
      const arenaInput =
        !editable &&
        combatContext().captured &&
        (replica.match.phase === 'waiting' || replica.match.phase === 'fighting');
      if (arenaInput && movementInput.current.press(event.code)) {
        event.preventDefault();
      }
    };
    const keyUp = (event: KeyboardEvent): void => {
      combatInput.current.keyUp(event.code);
      if (movementInput.current.release(event.code)) {
        event.preventDefault();
      }
    };
    const pointerLockError = (): void => {
      telemetry.recordPointerLockError(performance.now());
      applyPointerLockEvent({ type: 'capture_error' });
      logPointerTelemetry('pointerlockerror');
    };
    const requestPointerLock = (): void => {
      if (document.pointerLockElement === canvas) return;
      void sceneRef.current?.unlockAudio();
      const effects = applyPointerLockEvent({ type: 'primary_down' });
      if (effects.requestCapture !== true) return;
      try {
        void canvas.requestPointerLock().catch(() => {
          applyPointerLockEvent({ type: 'capture_error' });
          logPointerTelemetry('requestPointerLock rejected');
        });
      } catch {
        applyPointerLockEvent({ type: 'capture_error' });
        logPointerTelemetry('requestPointerLock threw');
      }
    };
    requestPointerLockRef.current = requestPointerLock;
    const pointerDown = (event: PointerEvent): void => {
      if (event.button === 0 && document.pointerLockElement !== canvas) {
        event.preventDefault();
        requestPointerLock();
        return;
      }
      if (!combatContext().captured) return;
      if (event.button === 0) {
        const effects = applyPointerLockEvent({ type: 'primary_down' });
        if (effects.allowPrimaryCombat !== true) return;
      }
      if (event.button === 2) {
        event.preventDefault();
      }
      dispatchCombat(combatInput.current.pointerDown(event.button, combatContext()));
    };
    const pointerUp = (event: PointerEvent): void => {
      dispatchCombat(combatInput.current.pointerUp(event.button, combatContext()));
    };
    const pointerMove = (event: MouseEvent): void => {
      if (combatContext().captured) {
        telemetry.recordMovement(event.movementX, event.movementY, performance.now());
        sceneRef.current?.addCameraPointerDelta(
          event.movementX,
          event.movementY,
          cameraSensitivityRef.current,
        );
      }
    };
    const pointerLockChange = (): void => {
      const identity = pointerLockElementIdentity(document.pointerLockElement, canvas);
      telemetry.recordPointerLockChange(identity, performance.now());
      if (identity === 'canvas') setHasCapturedPointer(true);
      applyPointerLockEvent({
        type: 'capture_changed',
        captured: identity === 'canvas',
      });
      logPointerTelemetry(`pointerlockchange → ${identity}`);
    };
    const blur = (): void => {
      telemetry.recordEnvironment('blur', performance.now());
      applyPointerLockEvent({ type: 'blur' });
      logPointerTelemetry('window.blur observed; lock retained by application');
    };
    const visibilityChange = (): void => {
      telemetry.recordEnvironment('visibilitychange', performance.now());
      if (document.visibilityState === 'hidden') applyPointerLockEvent({ type: 'blur' });
      logPointerTelemetry(`visibilitychange → ${document.visibilityState}`);
    };
    const pointerLeave = (): void => {
      telemetry.recordEnvironment('pointerleave', performance.now());
      logPointerTelemetry('canvas.pointerleave observed; lock retained by application');
    };
    const mouseLeave = (): void => {
      telemetry.recordEnvironment('mouseleave', performance.now());
      logPointerTelemetry('canvas.mouseleave observed; lock retained by application');
    };
    const preventContextMenu = (event: MouseEvent): void => {
      if (combatContext().captured) event.preventDefault();
    };
    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', blur);
    document.addEventListener('mousemove', pointerMove);
    document.addEventListener('pointerlockchange', pointerLockChange);
    document.addEventListener('pointerlockerror', pointerLockError);
    document.addEventListener('visibilitychange', visibilityChange);
    canvas.addEventListener('pointerdown', pointerDown);
    canvas.addEventListener('pointerup', pointerUp);
    canvas.addEventListener('pointerleave', pointerLeave);
    canvas.addEventListener('mouseleave', mouseLeave);
    canvas.addEventListener('contextmenu', preventContextMenu);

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
        combatContext().captured &&
        sceneRef.current !== undefined &&
        (replica.match.phase === 'waiting' || replica.match.phase === 'fighting');
      const basis = currentMovementBasis();
      const { move, facing } = movementInput.current.sample(
        basis,
        replica.localTransform.facing,
        movementAllowed,
      );
      const axes = movementInput.current.axes;
      movementDebugRef.current = {
        cameraYaw: sceneRef.current?.cameraTelemetry.yaw ?? 0,
        basis,
        rawForward: axes.forward,
        rawRight: axes.right,
        intendedVelocity: {
          x: move.x * replica.config.moveSpeed,
          z: move.z * replica.config.moveSpeed,
        },
        predictedVelocity: { ...replica.localMotion.velocity },
        authoritativeVelocity: {
          ...(replica.authoritativeMotion?.velocity ?? replica.localMotion.velocity),
        },
      };
      if (!client.gameplayAvailable || replica.pendingCount >= replica.config.maxPendingInputs) {
        simulationFrame = window.requestAnimationFrame(sampleInput);
        return;
      }
      client.sendInput(replica.predict({ move, facing }, now));
      movementDebugRef.current = {
        ...movementDebugRef.current,
        predictedVelocity: { ...replica.localMotion.velocity },
      };
      lastInputAt = now;
      sentAt.push(now);
      simulationFrame = window.requestAnimationFrame(sampleInput);
    };
    simulationFrame = window.requestAnimationFrame(sampleInput);

    const observations = window.setInterval(() => {
      setFps(sceneRef.current?.fps ?? 0);
      setFighterAsset(sceneRef.current?.assetTelemetry);
      if (import.meta.env.DEV) {
        telemetry.observeElement(pointerLockElementIdentity(document.pointerLockElement, canvas));
        const angles = sceneRef.current?.cameraTelemetry;
        if (angles !== undefined) telemetry.recordAngles(angles.yaw, angles.pitch);
        setDevPointerTelemetry(telemetry.snapshot);
        setDevMovementTelemetry({
          ...movementDebugRef.current,
          basis: {
            forward: { ...movementDebugRef.current.basis.forward },
            right: { ...movementDebugRef.current.basis.right },
          },
          predictedVelocity: { ...replica.localMotion.velocity },
          authoritativeVelocity: {
            ...(replica.authoritativeMotion?.velocity ?? replica.localMotion.velocity),
          },
        });
      }
    }, 250);
    return () => {
      requestPointerLockRef.current = () => undefined;
      simulationActive = false;
      window.cancelAnimationFrame(simulationFrame);
      window.clearInterval(observations);
      window.removeEventListener('keydown', keyDown);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', blur);
      document.removeEventListener('mousemove', pointerMove);
      document.removeEventListener('pointerlockchange', pointerLockChange);
      document.removeEventListener('pointerlockerror', pointerLockError);
      document.removeEventListener('visibilitychange', visibilityChange);
      canvas.removeEventListener('pointerdown', pointerDown);
      canvas.removeEventListener('pointerup', pointerUp);
      canvas.removeEventListener('pointerleave', pointerLeave);
      canvas.removeEventListener('mouseleave', mouseLeave);
      canvas.removeEventListener('contextmenu', preventContextMenu);
      clearHeldInput();
      if (document.pointerLockElement === canvas) {
        telemetry.recordExplicitExit('arena_dispose', performance.now());
        logPointerTelemetry('explicit arena disposal exit');
        document.exitPointerLock();
      }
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
  const updateCameraSensitivity = (value: number): void => {
    const bounded = Math.min(
      replica.config.camera.maxSensitivity,
      Math.max(replica.config.camera.minSensitivity, value),
    );
    cameraSensitivityRef.current = bounded;
    setCameraSensitivity(bounded);
    try {
      window.localStorage.setItem(CAMERA_SENSITIVITY_PREFERENCE_KEY, String(bounded));
    } catch {
      // The in-memory preference remains effective when storage is unavailable.
    }
  };
  const updateAudioSettings = (next: AudioSettings): void => {
    setAudioSettings(next);
    sceneRef.current?.setAudioSettings(next);
    try {
      window.localStorage.setItem(AUDIO_SETTINGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // The in-memory preference remains effective when storage is unavailable.
    }
  };
  const sceneReady =
    graphicsPath !== undefined && fighterAsset !== undefined && fighterAsset.status !== 'loading';

  return (
    <main className={`match-shell fighting-shell pointer-${pointerLockState.phase}`}>
      <canvas ref={canvasRef} className="game-canvas" aria-label="Сетевая 3D-арена" />
      {!sceneReady && graphicsError.length === 0 && (
        <section className="arena-loading-overlay" data-testid="arena-readiness" aria-live="polite">
          <div className="loader" />
          <strong>Подготавливаем Broken Meridian</strong>
          <small>Проверяем arena, fighters и presentation package…</small>
        </section>
      )}
      {pointerLockState.phase !== 'captured' && (
        <section className="pointer-lock-prompt" aria-live="polite">
          <button
            type="button"
            className="pointer-lock-action"
            disabled={pointerLockState.phase === 'requesting'}
            onClick={() => requestPointerLockRef.current()}
          >
            {pointerLockState.phase === 'requesting'
              ? 'Захватываем курсор…'
              : hasCapturedPointer
                ? 'Нажмите, чтобы продолжить'
                : 'Нажмите, чтобы начать'}
          </button>
          <small>Esc освобождает курсор · первый клик не атакует</small>
          {pointerLockState.message !== undefined && <em>{pointerLockState.message}</em>}
        </section>
      )}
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
                  {participant.fighterId.replace('-', ' ')} · {participant.paletteId} ·{' '}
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
      <details className="match-telemetry" aria-label="Состояние соединения">
        <summary>Runtime diagnostics</summary>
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
        <span data-testid="pointer-lock-status">
          POINTER {pointerLockState.phase.toUpperCase()} · SENS {cameraSensitivity.toFixed(2)}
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
        {orderedParticipants.map((participant) => (
          <span key={`profile-${participant.participantId}`}>
            {participant.fighterId.toUpperCase()} · {participant.profileId} · SPD{' '}
            {participant.moveSpeed.toFixed(1)}
          </span>
        ))}
        <span data-testid="fighter-asset-status">
          ASSET {fighterAsset?.status.toUpperCase() ?? 'LOADING'} ·{' '}
          {fighterAsset?.assetId ?? 'kestrel-vale'}@{fighterAsset?.assetVersion ?? 'pending'}
          {' · '}ROSTER {fighterAsset?.rosterVersion ?? 'pending'}
        </span>
        <span data-testid="arena-runtime-metrics">
          ARENA {fighterAsset?.arena.status.toUpperCase() ?? 'LOADING'} ·{' '}
          {fighterAsset?.arena.arenaId ?? 'broken-meridian'}@
          {fighterAsset?.arena.version ?? 'pending'}
          {' · '}MESH {fighterAsset?.arena.meshCount ?? 0} · MAT{' '}
          {fighterAsset?.arena.materialCount ?? 0} · TRI{' '}
          {fighterAsset?.arena.approximateTriangles ?? 0}
        </span>
        <span data-testid="audio-runtime-metrics">
          AUDIO {fighterAsset?.audio?.state.toUpperCase() ?? 'LOADING'} · PLAY{' '}
          {fighterAsset?.audio?.played ?? 0} · SUP {fighterAsset?.audio?.suppressedDuplicates ?? 0}{' '}
          · FAIL {fighterAsset?.audio?.failedCues ?? 0} · SRC{' '}
          {fighterAsset?.audio?.activeVoices ?? 0} · AMB{' '}
          {fighterAsset?.audio?.ambientState.toUpperCase() ?? 'STOPPED'} · START{' '}
          {fighterAsset?.audio?.ambientStarts ?? 0} · PAUSE{' '}
          {fighterAsset?.audio?.ambientPauses ?? 0} · RESUME{' '}
          {fighterAsset?.audio?.ambientResumes ?? 0} · STOP {fighterAsset?.audio?.ambientStops ?? 0}{' '}
          · DISPOSE {fighterAsset?.audio?.disposals ?? 0} · DUPLOOP{' '}
          {fighterAsset?.audio?.duplicateAmbientStarts ?? 0}
        </span>
        <span data-testid="frame-performance-metrics">
          FRAME MED {fighterAsset?.performance.medianFps.toFixed(1) ?? '0.0'} FPS · MIN{' '}
          {fighterAsset?.performance.minimumFps.toFixed(1) ?? '0.0'} FPS · P95{' '}
          {fighterAsset?.performance.frameTimeP95Ms.toFixed(1) ?? '0.0'} MS · P99{' '}
          {fighterAsset?.performance.frameTimeP99Ms.toFixed(1) ?? '0.0'} MS · SUB30{' '}
          {fighterAsset?.performance.longestBelow30Ms.toFixed(0) ?? '0'} MS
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
          {fighterAsset?.presentation?.markerCount ?? 0} · IDS{' '}
          {fighterAsset?.presentation?.authoritativeCueIds.join(',') || 'none'} · FX{' '}
          {fighterAsset?.presentation?.maxConcurrentEffects ?? 0} ·{' '}
          {fighterAsset?.renderer ?? 'RENDERER'}
        </span>
        {fighterAsset?.error !== undefined && (
          <span data-testid="fighter-asset-error">{fighterAsset.error}</span>
        )}
      </details>
      {import.meta.env.DEV && (
        <section className="dev-control-telemetry" data-testid="dev-control-telemetry">
          <strong>MK-006C CONTROL DEV</strong>
          <span data-testid="pointer-lock-element">
            LOCK {devPointerTelemetry.elementIdentity.toUpperCase()} · CHG{' '}
            {devPointerTelemetry.pointerLockChangeCount}@
            {devPointerTelemetry.lastPointerLockChangeAt?.toFixed(0) ?? '—'} · ERR{' '}
            {devPointerTelemetry.pointerLockErrorCount}
          </span>
          <span>
            LAST {devPointerTelemetry.lastEvent} · EXIT {devPointerTelemetry.lastExitReason} ·
            EXPLICIT {devPointerTelemetry.lastExplicitExitReason}
          </span>
          <span data-testid="pointer-relative-history">
            RELATIVE[20]{' '}
            {devPointerTelemetry.movementHistory
              .map(({ movementX, movementY }) => `${movementX}/${movementY}`)
              .join(' · ') || '—'}
          </span>
          <span>
            YAW {devPointerTelemetry.yaw.toFixed(3)} · PITCH {devPointerTelemetry.pitch.toFixed(3)}{' '}
            · ABS COORDS {devPointerTelemetry.clientCoordinatesAffectCamera ? 'USED' : 'IGNORED'}
          </span>
          <span>
            ENV blur:{devPointerTelemetry.environment.blur} vis:
            {devPointerTelemetry.environment.visibilitychange} pointerleave:
            {devPointerTelemetry.environment.pointerleave} mouseleave:
            {devPointerTelemetry.environment.mouseleave}
          </span>
          <span data-testid="movement-debug-vectors">
            MOVE yaw:{devMovementTelemetry.cameraYaw.toFixed(3)} raw:
            {devMovementTelemetry.rawForward}/{devMovementTelemetry.rawRight} fwd:
            {devMovementTelemetry.basis.forward.x.toFixed(2)}/
            {devMovementTelemetry.basis.forward.z.toFixed(2)} right:
            {devMovementTelemetry.basis.right.x.toFixed(2)}/
            {devMovementTelemetry.basis.right.z.toFixed(2)} intent:
            {devMovementTelemetry.intendedVelocity.x.toFixed(2)}/
            {devMovementTelemetry.intendedVelocity.z.toFixed(2)} predicted:
            {devMovementTelemetry.predictedVelocity.x.toFixed(2)}/
            {devMovementTelemetry.predictedVelocity.z.toFixed(2)} authoritative:
            {devMovementTelemetry.authoritativeVelocity.x.toFixed(2)}/
            {devMovementTelemetry.authoritativeVelocity.z.toFixed(2)}
          </span>
        </section>
      )}
      <section className="match-controls">
        <p>
          Мышь — камера · W/S/A/D — camera-relative движение · ЛКМ — light · ПКМ — block · E — heavy
          · Esc — курсор · {roundSeconds}s
        </p>
        <div>
          <label className="camera-sensitivity-control">
            Sensitivity {cameraSensitivity.toFixed(2)}
            <input
              type="range"
              min={replica.config.camera.minSensitivity}
              max={replica.config.camera.maxSensitivity}
              step={replica.config.camera.sensitivityStep}
              value={cameraSensitivity}
              onChange={(event) => updateCameraSensitivity(Number(event.target.value))}
            />
          </label>
          <button
            type="button"
            className="secondary camera-shake-toggle"
            data-testid="camera-shake-toggle"
            aria-pressed={cameraShakeEnabled}
            onClick={toggleCameraShake}
          >
            Camera shake: {cameraShakeEnabled ? 'ON' : 'OFF'}
          </button>
          <label className="audio-volume-control">
            Master {Math.round(audioSettings.master * 100)}
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audioSettings.master}
              onChange={(event) =>
                updateAudioSettings({ ...audioSettings, master: Number(event.target.value) })
              }
            />
          </label>
          <label className="audio-volume-control">
            Music {Math.round(audioSettings.music * 100)}
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audioSettings.music}
              onChange={(event) =>
                updateAudioSettings({ ...audioSettings, music: Number(event.target.value) })
              }
            />
          </label>
          <label className="audio-volume-control">
            SFX {Math.round(audioSettings.sfx * 100)}
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={audioSettings.sfx}
              onChange={(event) =>
                updateAudioSettings({ ...audioSettings, sfx: Number(event.target.value) })
              }
            />
          </label>
          <button
            type="button"
            className="secondary audio-mute-toggle"
            data-testid="audio-mute-toggle"
            aria-pressed={audioSettings.muted}
            onClick={() => updateAudioSettings({ ...audioSettings, muted: !audioSettings.muted })}
          >
            Audio: {audioSettings.muted ? 'MUTED' : 'ON'}
          </button>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              playUiAudio('ui.navigate');
              client.forceReconnect();
            }}
          >
            Проверить переподключение
          </button>
          <button
            type="button"
            className="danger"
            onClick={() => {
              audioProvider()?.stopAll('return-to-lobby');
              client.leaveRoom();
            }}
          >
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
              <button
                type="button"
                onClick={() => {
                  playUiAudio('ui.confirm');
                  client.requestRematch();
                }}
              >
                Реванш
              </button>
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  audioProvider()?.stopAll('return-to-lobby');
                  client.leaveRoom();
                }}
              >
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
  const [roster, setRoster] = useState<RosterManifest>();
  const [rosterError, setRosterError] = useState('');
  const [selection, dispatchSelection] = useReducer(characterSelectReducer, undefined, () =>
    initialCharacterSelectState(readCharacterSelectionPreference()),
  );
  const audioEngineRef = useRef<AudioEngine | undefined>(undefined);
  const uiAudioSequenceRef = useRef(0);
  const audioProvider = useMemo(() => () => audioEngineRef.current, []);

  useEffect(() => {
    let active = true;
    void loadAudioDefinition()
      .then((definition) => {
        if (active) audioEngineRef.current = new AudioEngine(definition);
      })
      .catch(() => {
        // UI and gameplay remain complete through the documented silence fallback.
      });
    return () => {
      active = false;
      void audioEngineRef.current?.dispose('app-unmount');
      audioEngineRef.current = undefined;
    };
  }, []);

  useEffect(() => installAudioPageLifecycle(audioProvider), [audioProvider]);

  useEffect(() => {
    if (status === 'reconnecting' || status === 'closed') {
      audioEngineRef.current?.stopAll(`network-${status}`);
    }
  }, [status]);

  const playUiAudio = (cueId: AudioCueId): void => {
    const audio = audioEngineRef.current;
    if (audio === undefined) return;
    uiAudioSequenceRef.current += 1;
    const identity = `ui:${cueId}:${uiAudioSequenceRef.current}`;
    void audio.unlock().then((unlocked) => {
      if (unlocked) audio.play(cueId, identity);
    });
  };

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
                setScreen('select');
              }
              break;
            case 'room_list':
              setRooms(message.payload.rooms);
              break;
            case 'room_joined':
              setScreen('waiting');
              break;
            case 'slice_started':
              {
                const local = message.payload.snapshot.participants.find(
                  (participant) => participant.participantId === message.payload.participantId,
                );
                if (local !== undefined) {
                  dispatchSelection({
                    type: 'server_sync',
                    selection: { fighterId: local.fighterId, paletteId: local.paletteId },
                  });
                }
              }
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
              audioEngineRef.current?.stopAll('room-closed');
              setReplica(undefined);
              dispatchSelection({ type: 'return_to_select' });
              setScreen('select');
              break;
            case 'error':
              setError(message.payload.message);
              dispatchSelection({ type: 'submit_error', message: message.payload.message });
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

  useEffect(() => {
    let active = true;
    void loadRosterManifest()
      .then((loaded) => {
        if (active) setRoster(loaded);
      })
      .catch(() => {
        if (active) setRosterError('Roster manifest не прошёл проверку.');
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (selection.confirmed === undefined) return;
    try {
      window.localStorage.setItem(
        CHARACTER_SELECTION_STORAGE_KEY,
        encodeCharacterSelection(selection.confirmed),
      );
    } catch {
      // Selection remains valid in memory when local storage is unavailable.
    }
  }, [selection.confirmed]);

  if (screen === 'match' && replica !== undefined) {
    return (
      <MatchView
        client={client}
        replica={replica}
        connectionStatus={status}
        latency={latency}
        revision={revision}
        audioProvider={audioProvider}
        playUiAudio={playUiAudio}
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
    playUiAudio('ui.confirm');
    client.connect(normalized);
  };

  const goToLobby = (): void => {
    if (selection.confirmed === undefined) return;
    setError('');
    setScreen('lobby');
    window.setTimeout(() => client.listRooms(), 0);
  };

  const createRoom = (): void => {
    if (selection.confirmed === undefined) return;
    dispatchSelection({ type: 'submit' });
    playUiAudio('ui.confirm');
    client.createRoom(selection.confirmed);
  };

  const joinRoom = (roomId: string): void => {
    if (selection.confirmed === undefined) return;
    dispatchSelection({ type: 'submit' });
    playUiAudio('ui.confirm');
    client.joinRoom(roomId, selection.confirmed);
  };

  return (
    <main className="app-shell fighting-shell">
      <header className="brand-block">
        <span className="eyebrow">MK-006D · BROKEN MERIDIAN LOCAL MVP</span>
        <h1>Mortal Combat</h1>
        <p>Original Roster // Authoritative Duel Protocol</p>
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

      {screen === 'select' && roster !== undefined && (
        <CharacterSelectView
          roster={roster}
          state={selection}
          dispatch={dispatchSelection}
          onContinue={goToLobby}
          onAudioCue={playUiAudio}
        />
      )}

      {screen === 'select' && roster === undefined && (
        <section className="panel waiting-panel">
          <div className="loader" />
          <h2>Загрузка roster</h2>
          <p>{rosterError || 'Проверяем четыре оригинальных fighter definitions…'}</p>
        </section>
      )}

      {screen === 'lobby' && (
        <section className="panel lobby-panel">
          <div className="panel-heading">
            <div>
              <h2>Открытые комнаты</h2>
              <p>
                Locked: {selection.confirmed?.fighterId ?? 'none'} /{' '}
                {selection.confirmed?.paletteId ?? 'none'}
              </p>
            </div>
            <span className={`status-chip status-${status}`}>{status}</span>
          </div>
          <div className="primary-actions">
            <button type="button" onClick={createRoom} disabled={selection.confirmed === undefined}>
              Создать игру
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                playUiAudio('ui.navigate');
                client.listRooms();
              }}
            >
              Найти игру
            </button>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                playUiAudio('ui.cancel');
                setScreen('select');
              }}
            >
              Изменить бойца
            </button>
          </div>
          <div className="room-list">
            {rooms.length === 0 && <p className="empty-state">Открытых комнат пока нет.</p>}
            {rooms.map((room) => (
              <article key={room.roomId} className="room-card">
                <div>
                  <strong>{room.creatorName}</strong>
                  <span>
                    {room.fighterId} / {room.paletteId} · {room.mode} · {room.occupancy}/
                    {room.capacity}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={!room.joinable}
                  title={room.unavailableReason}
                  onClick={() => joinRoom(room.roomId)}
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
          <p>
            {selection.confirmed?.fighterId} / {selection.confirmed?.paletteId} locked · комната
            открыта в «Найти игру».
          </p>
          <button
            type="button"
            className="secondary"
            onClick={() => {
              audioEngineRef.current?.stopAll('cancel-waiting-room');
              client.leaveRoom();
            }}
          >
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
