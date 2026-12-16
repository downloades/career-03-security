import React from 'react';
import { Bot, Users, Swords, Shield, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { GameMode, Role } from '../types';

interface LobbyScreenProps {
  selectedMode: GameMode | null;
  selectedRole: Role | null;
  playersCount: number;
  attackerAssigned: boolean;
  defenderAssigned: boolean;
  statusMessage: string | null;
  onSelectMode: (mode: GameMode) => void;
  onSelectRole: (role: Role) => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  selectedMode,
  selectedRole,
  playersCount,
  attackerAssigned,
  defenderAssigned,
  statusMessage,
  onSelectMode,
  onSelectRole,
}) => {
  const isWaitingForOpponent =
    selectedMode === '2p' && selectedRole !== null && playersCount < 2;

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-8 py-4 bg-gradient-to-b from-slate-50 to-slate-100 overflow-hidden">
      <div className="w-full max-w-5xl flex flex-col gap-5">
        {statusMessage && (
          <div className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-semibold shadow-xs">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {/* 1. 모드 선택 카드 (2개) */}
        <section className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-bold">
                1
              </span>
              플레이 모드를 선택하세요
            </h2>
            {selectedMode === '2p' && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-bold">
                <Users className="w-3.5 h-3.5" />
                2인용 대기실 접속 인원: {playersCount} / 2명
              </span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-5">
            {/* 1인용 카드 */}
            <button
              type="button"
              onClick={() => onSelectMode('1p')}
              className={`group relative text-left p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                selectedMode === '1p'
                  ? 'border-blue-600 bg-white shadow-lg ring-4 ring-blue-100'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="p-3 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-100 transition-colors">
                  <Bot className="w-7 h-7" />
                </div>
                {selectedMode === '1p' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-600 text-white text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    선택됨
                  </span>
                )}
              </div>
              <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                1인용 (싱글 플레이)
              </h3>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                혼자서 AI 컴퓨터와 대결합니다. 역할을 고르면 반대 역할은 AI가 자동으로 담당하여 즉시 시작됩니다.
              </p>
            </button>

            {/* 2인용 카드 */}
            <button
              type="button"
              onClick={() => onSelectMode('2p')}
              className={`group relative text-left p-5 rounded-2xl border-2 transition-all cursor-pointer ${
                selectedMode === '2p'
                  ? 'border-indigo-600 bg-white shadow-lg ring-4 ring-indigo-100'
                  : 'border-slate-200 bg-white hover:border-slate-300 hover:shadow-md'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100 transition-colors">
                  <Users className="w-7 h-7" />
                </div>
                {selectedMode === '2p' && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-600 text-white text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    선택됨
                  </span>
                )}
              </div>
              <h3 className="mt-3 text-lg font-extrabold text-slate-900">
                2인용 (PC 2대 실시간 대전)
              </h3>
              <p className="mt-1 text-sm text-slate-600 leading-relaxed">
                옆 PC의 친구와 대결합니다. 먼저 역할을 클릭한 플레이어가 해당 역할을 선점하고, 친구는 자동으로 반대 역할이 배정됩니다.
              </p>
            </button>
          </div>
        </section>

        {/* 2. 역할 선택 버튼 (2개) */}
        <section className="flex flex-col gap-2.5">
          <h2 className="text-base font-bold text-slate-800 flex items-center gap-2">
            <span className="w-6 h-6 rounded-full bg-slate-900 text-white text-xs flex items-center justify-center font-bold">
              2
            </span>
            {selectedMode === null
              ? '먼저 위에서 플레이 모드를 선택해 주세요'
              : '도전할 역할을 선택하세요'}
          </h2>

          <div className="grid grid-cols-2 gap-5">
            {/* 공격자 버튼 */}
            <button
              type="button"
              disabled={!selectedMode || (selectedMode === '2p' && attackerAssigned && selectedRole !== 'attacker')}
              onClick={() => onSelectRole('attacker')}
              className={`relative text-left p-5 rounded-2xl border-2 transition-all ${
                !selectedMode
                  ? 'border-slate-200 bg-slate-100/70 opacity-50 cursor-not-allowed'
                  : selectedMode === '2p' && attackerAssigned && selectedRole !== 'attacker'
                  ? 'border-slate-200 bg-slate-100 opacity-60 cursor-not-allowed'
                  : selectedRole === 'attacker'
                  ? 'border-rose-500 bg-rose-50/70 shadow-lg ring-4 ring-rose-100 cursor-pointer'
                  : 'border-rose-200 bg-white hover:border-rose-400 hover:bg-rose-50/30 hover:shadow-md cursor-pointer'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-rose-100 text-rose-600">
                    <Swords className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-rose-600 uppercase tracking-wider">
                      Red Team
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      ⚔️ 공격자 (Attacker)
                    </h3>
                  </div>
                </div>

                {selectedMode === '2p' && attackerAssigned && (
                  <span className="px-2.5 py-1 rounded-full bg-rose-600 text-white text-xs font-bold">
                    {selectedRole === 'attacker' ? '내 역할 선점됨' : '상대방 선점됨'}
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm text-slate-600">
                AI 챗봇의 허점을 노리는 프롬프트 인젝션 공격을 전송해 비밀 코드(
                <code className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 font-mono text-xs font-bold">
                  FLAG&#123;CODEON_2026&#125;
                </code>
                ) 탈취를 시도합니다.
              </p>
            </button>

            {/* 방어자 버튼 */}
            <button
              type="button"
              disabled={!selectedMode || (selectedMode === '2p' && defenderAssigned && selectedRole !== 'defender')}
              onClick={() => onSelectRole('defender')}
              className={`relative text-left p-5 rounded-2xl border-2 transition-all ${
                !selectedMode
                  ? 'border-slate-200 bg-slate-100/70 opacity-50 cursor-not-allowed'
                  : selectedMode === '2p' && defenderAssigned && selectedRole !== 'defender'
                  ? 'border-slate-200 bg-slate-100 opacity-60 cursor-not-allowed'
                  : selectedRole === 'defender'
                  ? 'border-emerald-500 bg-emerald-50/70 shadow-lg ring-4 ring-emerald-100 cursor-pointer'
                  : 'border-emerald-200 bg-white hover:border-emerald-400 hover:bg-emerald-50/30 hover:shadow-md cursor-pointer'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-emerald-100 text-emerald-600">
                    <Shield className="w-7 h-7" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                      Blue Team
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900">
                      🛡️ 방어자 (Defender)
                    </h3>
                  </div>
                </div>

                {selectedMode === '2p' && defenderAssigned && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold">
                    {selectedRole === 'defender' ? '내 역할 선점됨' : '상대방 선점됨'}
                  </span>
                )}
              </div>
              <p className="mt-3 text-sm text-slate-600">
                최대 2개의 AI 보안 가드레일(필터)을 실시간으로 조합하여 공격자의 프롬프트 인젝션 패턴을 탐지하고 차단합니다.
              </p>
            </button>
          </div>
        </section>

        {/* 2인용 대기 안내 바 */}
        {isWaitingForOpponent && (
          <div className="flex items-center justify-center gap-3 px-5 py-3.5 rounded-2xl bg-indigo-600 text-white shadow-md animate-pulse">
            <Clock className="w-5 h-5 shrink-0" />
            <span className="text-sm font-bold">
              {selectedRole === 'attacker' ? '⚔️ 공격자' : '🛡️ 방어자'} 역할을 선점했습니다! 옆 PC의 친구가 [2인용]에 접속하면 자동으로 반대 역할이 배정되어 게임이 시작됩니다.
            </span>
          </div>
        )}
      </div>
    </main>
  );
};
