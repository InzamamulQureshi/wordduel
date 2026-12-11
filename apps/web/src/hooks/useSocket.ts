import type {
  ClientToServerEvents,
  CreateRoomPayload,
  JoinRoomPayload,
  ServerToClientEvents,
  StartSoloPayload,
} from '@wordduel/shared';
import { useCallback, useEffect, useRef } from 'react';
import { type Socket, io } from 'socket.io-client';
import { type GameAction, loadActiveSession } from '../store/gameStore';

export type ClientSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

export function resolveServerUrl(): string {
  const configured = import.meta.env.VITE_SERVER_URL?.trim();
  if (configured) return configured;

  // In Vite dev mode, connect to same origin so the Vite /socket.io proxy handles forwarding.
  if (import.meta.env.DEV) {
    return window.location.origin;
  }

  return window.location.origin;
}

interface UseSocketOptions {
  dispatch: React.Dispatch<GameAction>;
  onAccepted?: () => void;
  onPenalty?: () => void;
  onGameOver?: (won: boolean) => void;
}

export function useSocket({ dispatch, onAccepted, onPenalty, onGameOver }: UseSocketOptions) {
  const socketRef = useRef<ClientSocket | null>(null);
  const callbacksRef = useRef({ onAccepted, onPenalty, onGameOver });
  callbacksRef.current = { onAccepted, onPenalty, onGameOver };

  useEffect(() => {
    const socket: ClientSocket = io(resolveServerUrl(), {
      transports: ['websocket', 'polling'],
      autoConnect: true,
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      dispatch({ type: 'CONNECTED' });
      const activeSession = loadActiveSession();
      if (activeSession) {
        socket.emit('reconnectSession', activeSession);
      }
    });

    socket.on('disconnect', () => {
      dispatch({ type: 'DISCONNECTED' });
    });

    socket.on('roomCreated', (payload) => {
      dispatch({ type: 'ROOM_CREATED', payload });
    });

    socket.on('gameStart', (payload) => {
      dispatch({ type: 'GAME_START', payload });
    });

    socket.on('gameSync', (payload) => {
      dispatch({ type: 'GAME_SYNC', payload });
    });

    socket.on('wordAccepted', (payload) => {
      dispatch({ type: 'WORD_ACCEPTED', payload });
      callbacksRef.current.onAccepted?.();
    });

    socket.on('wordDefinition', ({ word, definition }) => {
      dispatch({ type: 'WORD_DEFINITION', word, definition });
    });

    socket.on('penalty', (payload) => {
      dispatch({ type: 'PENALTY', payload });
      callbacksRef.current.onPenalty?.();
    });

    socket.on('wordError', (message) => {
      dispatch({ type: 'WORD_ERROR', message });
    });

    socket.on('endGameRequest', ({ from }) => {
      dispatch({ type: 'END_GAME_REQUEST', from });
    });

    socket.on('endGameDeclined', ({ by }) => {
      dispatch({ type: 'END_GAME_DECLINED', by });
    });

    socket.on('rematchPending', () => {
      dispatch({ type: 'REMATCH_PENDING' });
    });

    socket.on('rematchRequested', ({ from }) => {
      dispatch({ type: 'REMATCH_REQUESTED', from });
    });

    socket.on('rematchDeclined', ({ reason }) => {
      dispatch({ type: 'REMATCH_DECLINED', reason });
    });

    socket.on('playerConnectionChanged', (payload) => {
      dispatch({
        type: 'PLAYER_CONNECTION',
        playerName: payload.playerName,
        connected: payload.connected,
        graceSeconds: payload.graceSeconds,
      });
    });

    socket.on('gameOver', (payload) => {
      dispatch({ type: 'GAME_OVER', payload });
      callbacksRef.current.onGameOver?.(!payload.isSolo && !!payload.winner);
    });

    socket.on('actionError', ({ code, message }) => {
      if (code === 'SESSION_EXPIRED') {
        dispatch({ type: 'RESET_TO_LOBBY' });
      }
      dispatch({ type: 'SHOW_SNACKBAR', snackbar: { message, tone: 'error' } });
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [dispatch]);

  const startSolo = useCallback((payload: StartSoloPayload) => {
    socketRef.current?.emit('startSolo', payload);
  }, []);

  const createRoom = useCallback((payload: CreateRoomPayload) => {
    socketRef.current?.emit('createRoom', payload);
  }, []);

  const joinRoom = useCallback((payload: JoinRoomPayload) => {
    socketRef.current?.emit('joinRoom', payload);
  }, []);

  const submitWord = useCallback((word: string) => {
    socketRef.current?.emit('submitWord', { word });
  }, []);

  const giveUp = useCallback(() => {
    socketRef.current?.emit('giveUp');
  }, []);

  const requestEndGame = useCallback(() => {
    socketRef.current?.emit('requestEndGame');
    dispatch({
      type: 'SHOW_SNACKBAR',
      snackbar: { message: 'End game request sent — waiting for opponent.', tone: 'info' },
    });
  }, [dispatch]);

  const acceptEndGame = useCallback(() => {
    dispatch({ type: 'CLEAR_END_REQUEST' });
    socketRef.current?.emit('acceptEndGame');
  }, [dispatch]);

  const declineEndGame = useCallback(() => {
    dispatch({ type: 'CLEAR_END_REQUEST' });
    socketRef.current?.emit('declineEndGame');
  }, [dispatch]);

  const requestRematch = useCallback(() => {
    socketRef.current?.emit('requestRematch');
  }, []);

  const leaveRoom = useCallback(() => {
    socketRef.current?.emit('leaveRoom');
    dispatch({ type: 'RESET_TO_LOBBY' });
  }, [dispatch]);

  return {
    startSolo,
    createRoom,
    joinRoom,
    submitWord,
    giveUp,
    requestEndGame,
    acceptEndGame,
    declineEndGame,
    requestRematch,
    leaveRoom,
  };
}
