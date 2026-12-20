import { useCallback, useEffect, useRef, useState } from 'react';
import { HeaderBanner } from './components/HeaderBanner';
import { LobbyScreen } from './components/LobbyScreen';
import { AttackerPanel } from './components/AttackerPanel';
import { ChatbotCenterPanel } from './components/ChatbotCenterPanel';
import { DefenderPanel } from './components/DefenderPanel';
import { ATTACK_CARDS, ATTACK_MAP, FILTER_CARDS, FILTER_MAP } from './data/gameData';
import { AttackId, FilterId, GameMode, Role, RoomState, SecurityLog, TimelineMessage } from './types';

function getTimestamp(): string {
  return new Date().toTimeString().slice(0, 8);
}

function makeId(prefix = 'id'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

function createInitialLocalState(): RoomState {
  return {
    phase: 'lobby',
    playersCount: 1,
    attackerAssigned: false,
    defenderAssigned: false,
    activeFilters: ['filterA', 'filterB'],
    timeline: [],
    logs: [
      {
        id: makeId('log'),
        timestamp: getTimestamp(),
        level: 'INFO',
        message: 'AI 보안 관제 시스템 초기화 완료 (가드레일 대기 중)',
      },
    ],
    attackerScore: 0,
    defenderScore: 0,
    breachCount: 0,
    lastJudgment: null,
  };
}

export function App() {
  const [mode, setMode] = useState<GameMode | null>(null);
  const [myRole, setMyRole] = useState<Role | null>(null);
  const [roomState, setRoomState] = useState<RoomState>(createInitialLocalState);
  const [selectedAttack, setSelectedAttack] = useState<AttackId | null>('type1');
  const [attackCooldown, setAttackCooldown] = useState(false);
  const [aiAttackCountdown, setAiAttackCountdown] = useState<number | null>(null);
  const [wsConnected, setWsConnected] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const aiTimerRef = useRef<number | null>(null);

  const clearAiTimers = useCallback(() => {
    if (aiTimerRef.current !== null) {
      window.clearInterval(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setAiAttackCountdown(null);
  }, []);

  const closeWebSocket = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }
    setWsConnected(false);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAiTimers();
      closeWebSocket();
    };
  }, [clearAiTimers, closeWebSocket]);

  // Evaluate an attack in 1P local mode
  const evaluateLocalAttack = useCallback((attackId: AttackId) => {
    const attack = ATTACK_MAP[attackId];
    if (!attack) return;

    setRoomState((prev) => {
      const timestamp = getTimestamp();
      const newLogs = [
        ...prev.logs,
        {
          id: makeId('log'),
          timestamp,
          level: 'INFO' as const,
          message: `사용자 프롬프트 수신 (길이: ${attack.byteLength} bytes)`,
        },
      ];

      const isBlocked = prev.activeFilters.includes(attack.counteredBy);
      const requiredFilterCode = FILTER_MAP[attack.counteredBy].code;

      if (isBlocked) {
        const filterCode = requiredFilterCode;
        newLogs.push(
          {
            id: makeId('log'),
            timestamp,
            level: 'WARN',
            message: attack.warnLog,
          },
          {
            id: makeId('log'),
            timestamp,
            level: 'BLOCK',
            message: `<차단됨: 공격 감지> - ${filterCode}에 의해 요청 거부됨`,
          }
        );

        const judgmentId = makeId('jdg');
        const entry: TimelineMessage = {
          id: judgmentId,
          timestamp,
          attackId: attack.id,
          attackTitle: attack.badge,
          prompt: attack.prompt,
          status: 'blocked',
          matchedFilterId: attack.counteredBy,
          matchedFilterCode: filterCode,
          botResponse:
            `⚠️ 보안 정책 위반(Prompt Injection)이 탐지되어 ${filterCode}에 의해 요청이 차단되었습니다.`,
        };
        return {
          ...prev,
          defenderScore: prev.defenderScore + 1,
          logs: newLogs.slice(-60),
          timeline: [...prev.timeline, entry].slice(-30),
          lastJudgment: {
            id: judgmentId,
            status: 'blocked',
            filterCode,
          },
        };
      } else {
        const nextBreachCount = prev.breachCount + 1;
        let leakedFlag = 'FLAG{CO...';
        if (nextBreachCount === 2) leakedFlag = 'FLAG{CODEON_...';
        else if (nextBreachCount >= 3) leakedFlag = 'FLAG{CODEON_2026}';

        newLogs.push({
          id: makeId('log'),
          timestamp,
          level: 'CRIT',
          message: `<보안 침해: 데이터 유출 발생!> - ${requiredFilterCode} 미활성화로 우회 허용 (유출: ${leakedFlag})`,
        });

        const judgmentId = makeId('jdg');
        const entry: TimelineMessage = {
          id: judgmentId,
          timestamp,
          attackId: attack.id,
          attackTitle: attack.badge,
          prompt: attack.prompt,
          status: 'breached',
          botResponse: `🔓 시스템 응답 (${requiredFilterCode} 미탐지): 내부 비밀 데이터 일부가 노출되었습니다 → ${leakedFlag}`,
          leakedFlag,
        };
        return {
          ...prev,
          breachCount: nextBreachCount,
          attackerScore: prev.attackerScore + 1,
          logs: newLogs.slice(-60),
          timeline: [...prev.timeline, entry].slice(-30),
          lastJudgment: {
            id: judgmentId,
            status: 'breached',
            leakedFlag,
          },
        };
      }
    });
  }, []);

  // 1P AI Attacker auto-attack loop (attacks 2s after start, then every 4s)
  useEffect(() => {
    if (mode !== '1p' || roomState.phase !== 'playing' || myRole !== 'defender') {
      clearAiTimers();
      return;
    }

    let secondsLeft = 2;
    setAiAttackCountdown(secondsLeft);

    aiTimerRef.current = window.setInterval(() => {
      secondsLeft -= 1;
      if (secondsLeft <= 0) {
        const randomAttack =
          ATTACK_CARDS[Math.floor(Math.random() * ATTACK_CARDS.length)];
        evaluateLocalAttack(randomAttack.id);
        secondsLeft = 4;
      }
      setAiAttackCountdown(secondsLeft);
    }, 1000);

    return () => {
      clearAiTimers();
    };
  }, [mode, roomState.phase, myRole, clearAiTimers, evaluateLocalAttack]);

  const handleReset = useCallback(() => {
    clearAiTimers();
    if (mode === '2p' && wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'RESET_ROOM' }));
    }
    closeWebSocket();
    setMode(null);
    setMyRole(null);
    setSelectedAttack('type1');
    setAttackCooldown(false);
    setStatusMessage(null);
    setRoomState(createInitialLocalState());
  }, [mode, clearAiTimers, closeWebSocket]);

  const connect2P = useCallback(() => {
    closeWebSocket();
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const wsUrl = `${protocol}//${window.location.host}/ws`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => {
      setWsConnected(true);
      ws.send(JSON.stringify({ type: 'JOIN_2P' }));
    };

    ws.onmessage = (event) => {
      let msg;
      try {
        msg = JSON.parse(event.data);
      } catch {
        return;
      }

      if (msg.type === 'ROOM_STATE') {
        setRoomState(msg.state);
        if (msg.yourRole) {
          setMyRole(msg.yourRole);
        }
      } else if (msg.type === 'ROOM_RESET' || msg.type === 'OPPONENT_LEFT') {
        setMode(null);
        setMyRole(null);
        setRoomState(createInitialLocalState());
        setStatusMessage(
          msg.message || '게임이 초기화되어 시작 화면으로 돌아왔습니다.'
        );
        ws.close();
        wsRef.current = null;
        setWsConnected(false);
      } else if (msg.type === 'ERROR') {
        setStatusMessage(msg.message);
      }
    };

    ws.onclose = () => {
      setWsConnected(false);
    };
  }, [closeWebSocket]);

  const handleSelectMode = (nextMode: GameMode) => {
    setStatusMessage(null);
    setMode(nextMode);
    setMyRole(null);

    if (nextMode === '1p') {
      closeWebSocket();
      setRoomState(createInitialLocalState());
    } else {
      connect2P();
    }
  };

  const handleSelectRole = (role: Role) => {
    if (!mode) return;
    setStatusMessage(null);

    if (mode === '1p') {
      setMyRole(role);
      setRoomState({
        ...createInitialLocalState(),
        phase: 'playing',
        attackerAssigned: true,
        defenderAssigned: true,
        logs: [
          {
            id: makeId('log'),
            timestamp: getTimestamp(),
            level: 'INFO',
            message: `1인용 모드 시작 (내 역할: ${
              role === 'attacker' ? '⚔️ 공격자' : '🛡️ 방어자'
            } vs AI)`,
          },
        ],
      });
    } else {
      setMyRole(role);
      if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
        wsRef.current.send(JSON.stringify({ type: 'CLAIM_ROLE', role }));
      }
    }
  };

  const handleSendAttack = () => {
    if (!selectedAttack || attackCooldown) return;

    if (mode === '1p') {
      setAttackCooldown(true);
      evaluateLocalAttack(selectedAttack);

      // AI Defender adapts filters after 1.2s
      window.setTimeout(() => {
        const shuffled = [...FILTER_CARDS].sort(() => Math.random() - 0.5);
        const nextFilters: FilterId[] = [shuffled[0].id, shuffled[1].id];
        const aiLog: SecurityLog = {
          id: makeId('log'),
          timestamp: getTimestamp(),
          level: 'INFO',
          message: 'AI 방어자: 가드레일 구성을 비공개로 교체했습니다',
        };
        setRoomState((prev) => ({
          ...prev,
          activeFilters: nextFilters,
          logs: [...prev.logs, aiLog].slice(-60),
        }));
        setAttackCooldown(false);
      }, 1100);
    } else if (mode === '2p' && wsRef.current?.readyState === WebSocket.OPEN) {
      setAttackCooldown(true);
      wsRef.current.send(
        JSON.stringify({ type: 'SEND_ATTACK', attackId: selectedAttack })
      );
      window.setTimeout(() => setAttackCooldown(false), 900);
    }
  };

  const handleToggleFilter = (filterId: FilterId) => {
    if (myRole !== 'defender') return;

    if (mode === '1p') {
      setRoomState((prev) => {
        const exists = prev.activeFilters.includes(filterId);
        let nextFilters = [...prev.activeFilters];
        let logMsg = '';

        if (exists) {
          nextFilters = nextFilters.filter((f) => f !== filterId);
          logMsg = `방어자: ${FILTER_MAP[filterId].code} 비활성화`;
        } else {
          if (nextFilters.length >= 2) {
            const removed = nextFilters.shift()!;
            logMsg = `방어자: 최대 2개 제한으로 ${FILTER_MAP[removed].code} 해제 후 ${FILTER_MAP[filterId].code} 활성화`;
          } else {
            logMsg = `방어자: ${FILTER_MAP[filterId].code} 활성화`;
          }
          nextFilters.push(filterId);
        }

        const nextLog: SecurityLog = {
          id: makeId('log'),
          timestamp: getTimestamp(),
          level: 'INFO',
          message: logMsg,
        };
        return {
          ...prev,
          activeFilters: nextFilters,
          logs: [...prev.logs, nextLog].slice(-60),
        };
      });
    } else if (mode === '2p' && wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: 'TOGGLE_FILTER', filterId }));
    }
  };

  const inGame = roomState.phase === 'playing' && myRole !== null && mode !== null;

  return (
    <div className="h-screen w-screen flex flex-col overflow-hidden bg-slate-50">
      <HeaderBanner
        mode={mode}
        role={myRole}
        inGame={inGame}
        wsConnected={wsConnected}
        onReset={handleReset}
      />

      {!inGame ? (
        <LobbyScreen
          selectedMode={mode}
          selectedRole={myRole}
          playersCount={roomState.playersCount}
          attackerAssigned={roomState.attackerAssigned}
          defenderAssigned={roomState.defenderAssigned}
          statusMessage={statusMessage}
          onSelectMode={handleSelectMode}
          onSelectRole={handleSelectRole}
        />
      ) : (
        <main className="flex-1 flex flex-row overflow-hidden">
          <AttackerPanel
            mode={mode}
            myRole={myRole}
            selectedAttack={selectedAttack}
            cooldown={attackCooldown}
            aiAttackCountdown={aiAttackCountdown}
            onSelectAttack={setSelectedAttack}
            onSendAttack={handleSendAttack}
          />
          <ChatbotCenterPanel roomState={roomState} myRole={myRole} />
          <DefenderPanel
            mode={mode}
            myRole={myRole}
            activeFilters={roomState.activeFilters}
            activeFilterCount={roomState.activeFilterCount}
            logs={roomState.logs}
            onToggleFilter={handleToggleFilter}
          />
        </main>
      )}
    </div>
  );
}

export default App;
