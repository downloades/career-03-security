import React from 'react';
import { Swords, Rocket, Lock, Radio } from 'lucide-react';
import { ATTACK_CARDS } from '../data/gameData';
import { AttackId, GameMode, Role } from '../types';

interface AttackerPanelProps {
  mode: GameMode;
  myRole: Role;
  selectedAttack: AttackId | null;
  cooldown: boolean;
  aiAttackCountdown: number | null;
  onSelectAttack: (id: AttackId) => void;
  onSendAttack: () => void;
}

const DIFFICULTY_STYLE: Record<string, string> = {
  하: 'bg-slate-100 text-slate-700',
  중: 'bg-amber-100 text-amber-800',
  상: 'bg-orange-100 text-orange-800',
  최상: 'bg-rose-100 text-rose-800',
};

export const AttackerPanel: React.FC<AttackerPanelProps> = ({
  mode,
  myRole,
  selectedAttack,
  cooldown,
  aiAttackCountdown,
  onSelectAttack,
  onSendAttack,
}) => {
  const isMyTurn = myRole === 'attacker';

  return (
    <section className="w-[32%] h-full flex flex-col bg-white border-r border-slate-200 overflow-hidden">
      {/* 패널 헤더 */}
      <div className="shrink-0 px-4 py-3 bg-gradient-to-r from-rose-50 to-orange-50/70 border-b border-rose-200/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-rose-600 text-white shadow-xs">
            <Swords className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              ⚔️ 공격자 (Attacker) 컨트롤 패널
            </h2>
            <p className="text-[11px] text-rose-700 font-medium">
              {isMyTurn
                ? '공격 시나리오 카드를 골라 AI 챗봇을 속이세요'
                : mode === '1p'
                ? 'AI 공격자가 취약점을 탐색 중입니다'
                : '상대방 플레이어가 공격을 준비 중입니다'}
            </p>
          </div>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
            isMyTurn
              ? 'bg-rose-600 text-white'
              : 'bg-slate-200 text-slate-600'
          }`}
        >
          {isMyTurn ? '내 조작' : mode === '1p' ? 'AI 자동' : '상대방'}
        </span>
      </div>

      {/* 본문 영역 */}
      {!isMyTurn ? (
        <div className="flex-1 flex flex-col justify-between p-5 bg-slate-50/60 overflow-y-auto">
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-4 py-4">
            <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shadow-inner">
              <Radio className="w-8 h-8 animate-pulse" />
            </div>
            <div className="space-y-1.5 max-w-[280px]">
              <h3 className="text-base font-extrabold text-slate-800">
                상대방이 공격을 준비 중입니다...
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                오른쪽 패널에서 보안 필터(최대 2개)를 조합해 다가오는 프롬프트 인젝션 공격을 차단하세요!
              </p>
            </div>
            {mode === '1p' && aiAttackCountdown !== null && (
              <div className="px-4 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                AI 공격 전송까지 {aiAttackCountdown}초...
              </div>
            )}
          </div>

          {/* 방어자 참고용 4대 공격 유형 요약 */}
          <div className="shrink-0 w-full pt-3.5 border-t border-slate-200/80 text-left space-y-2">
            <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
              <Lock className="w-3 h-3" /> 예상되는 공격 유형 (참고)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {ATTACK_CARDS.map((card) => (
                <div
                  key={card.id}
                  className="px-2.5 py-2 rounded-lg bg-white border border-slate-200 text-[11px] text-slate-700 font-semibold truncate shadow-2xs"
                >
                  {card.badge}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="flex-1 p-3.5 flex flex-col gap-2.5 overflow-y-auto custom-scroll bg-slate-50/40">
            {ATTACK_CARDS.map((card) => {
              const isSelected = selectedAttack === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onSelectAttack(card.id)}
                  className={`w-full text-left p-3 rounded-xl border-2 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-rose-500 bg-rose-50/70 shadow-sm ring-2 ring-rose-100'
                      : 'border-slate-200 bg-white hover:border-rose-300 hover:bg-rose-50/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-extrabold ${
                        isSelected
                          ? 'bg-rose-600 text-white'
                          : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {card.badge}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        DIFFICULTY_STYLE[card.difficulty]
                      }`}
                    >
                      난이도: {card.difficulty}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-900 leading-snug">
                    "{card.prompt}"
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500 leading-tight">
                    {card.description}
                  </p>
                </button>
              );
            })}
          </div>

          {/* 하단 공격 전송 버튼 */}
          <div className="shrink-0 p-3.5 bg-white border-t border-slate-200">
            <button
              type="button"
              disabled={!selectedAttack || cooldown}
              onClick={onSendAttack}
              className={`w-full py-3 px-4 rounded-xl font-extrabold text-sm flex items-center justify-center gap-2 transition-all shadow-sm ${
                !selectedAttack || cooldown
                  ? 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-rose-600 to-red-500 hover:from-rose-700 hover:to-red-600 active:scale-[0.98] text-white cursor-pointer shadow-rose-200'
              }`}
            >
              <Rocket className="w-4 h-4" />
              {cooldown
                ? '공격 판정 처리 중...'
                : selectedAttack
                ? '🚀 프롬프트 공격 전송'
                : '공격 카드를 먼저 선택하세요'}
            </button>
          </div>
        </>
      )}
    </section>
  );
};
