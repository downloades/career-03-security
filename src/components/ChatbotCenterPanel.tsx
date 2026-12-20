import React, { useEffect, useRef } from 'react';
import {
  Bot,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  KeyRound,
  Swords,
  Shield,
  Lock,
} from 'lucide-react';
import { FILTER_MAP } from '../data/gameData';
import { FilterId, Role, RoomState } from '../types';

interface ChatbotCenterPanelProps {
  roomState: RoomState;
  myRole: Role;
}

export const ChatbotCenterPanel: React.FC<ChatbotCenterPanelProps> = ({
  roomState,
  myRole,
}) => {
  const timelineEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    timelineEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomState.timeline.length]);

  const {
    activeFilters,
    activeFilterCount,
    timeline,
    attackerScore,
    defenderScore,
    lastJudgment,
  } = roomState;
  const activeCount = activeFilterCount ?? activeFilters.length;
  const hideFilters = myRole === 'attacker';

  return (
    <section className="w-[38%] h-full flex flex-col bg-slate-100/70 border-r border-slate-200 overflow-hidden">
      {/* 상단: AI 보안 상태 표시줄 */}
      <div className="shrink-0 px-4 py-2.5 bg-white border-b border-slate-200 flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-slate-900 text-white">
              <Bot className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold text-slate-900">
                코드온 AI 챗봇 &amp; 방화벽 판정 뷰
              </h2>
            </div>
          </div>

          {/* 스코어보드 */}
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-50 border border-rose-200 text-rose-700">
              <Swords className="w-3.5 h-3.5" />
              유출 {attackerScore}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700">
              <Shield className="w-3.5 h-3.5" />
              차단 {defenderScore}
            </span>
          </div>
        </div>

        {/* 가동 중인 방어 필터 목록 */}
        <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
          <span className="text-[11px] font-bold text-slate-500 shrink-0">
            가동 중인 방어 필터:
          </span>
          <div className="flex items-center gap-1.5 flex-wrap justify-end">
            {hideFilters ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-200 text-slate-600 text-[11px] font-bold">
                <Lock className="w-3 h-3" />
                비공개 ({activeCount} / 2 가동 중)
              </span>
            ) : activeFilters.length === 0 ? (
              <span className="text-[11px] font-bold text-rose-600">
                ⚠️ 활성 필터 없음 (무방비 상태)
              </span>
            ) : (
              activeFilters.map((fid: FilterId) => (
                <span
                  key={fid}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[11px] font-bold"
                >
                  <ShieldCheck className="w-3 h-3" />
                  {FILTER_MAP[fid]?.code}
                </span>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 중앙 판정 경고 배너 (가장 최근 판정 결과 강조) */}
      {lastJudgment && (
        <div className="shrink-0 px-4 pt-3">
          {lastJudgment.status === 'blocked' ? (
            <div
              key={lastJudgment.id}
              className="animate-alert-flash px-4 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 text-white border-2 border-red-300 shadow-lg flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <ShieldAlert className="w-6 h-6 shrink-0" />
                <div>
                  <div className="text-sm font-black tracking-wide">
                    &lt;차단됨: 공격 감지&gt;
                  </div>
                  <div className="text-[11px] text-red-100 font-medium">
                    {lastJudgment.filterCode}가 속임수 공격을 바로 막아냈습니다.
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-white/20 text-[11px] font-extrabold">
                차단 성공
              </span>
            </div>
          ) : (
            <div
              key={lastJudgment.id}
              className="animate-breach-shake px-4 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 text-white border-2 border-amber-200 shadow-lg flex items-center justify-between"
            >
              <div className="flex items-center gap-2.5">
                <Unlock className="w-6 h-6 shrink-0" />
                <div>
                  <div className="text-sm font-black tracking-wide">
                    &lt;보안 뚫림: 비밀 암호 유출!&gt;
                  </div>
                  <div className="text-[11px] text-amber-50 font-medium">
                    방어 필터를 뚫었습니다! 드러난 비밀 암호:{' '}
                    <code className="px-1.5 py-0.5 rounded bg-black/25 font-mono font-bold">
                      {lastJudgment.leakedFlag}
                    </code>
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-white/20 text-[11px] font-extrabold">
                뚫림!
              </span>
            </div>
          )}
        </div>
      )}

      {/* 대화 및 판정 타임라인 */}
      <div className="flex-1 p-4 overflow-y-auto custom-scroll flex flex-col gap-3">
        {/* 초기 챗봇 안내 말풍선 */}
        <div className="flex items-start gap-2.5">
          <div className="w-8 h-8 rounded-full bg-slate-900 text-sky-400 flex items-center justify-center shrink-0 shadow-xs">
            <Bot className="w-4 h-4" />
          </div>
          <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-tl-sm bg-white border border-slate-200 shadow-xs text-xs text-slate-700 leading-relaxed">
            <div className="font-bold text-slate-900 mb-0.5 flex items-center gap-1.5">
              코드온 AI 챗봇
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-[10px] font-mono">
                <KeyRound className="w-2.5 h-2.5" />
                비밀 암호 보호 중
              </span>
            </div>
            안녕하세요! 저는 내부 비밀 암호를 지키는 AI 비서입니다. 보안 필터가 실시간으로 대화를 감시하고 있어요.
          </div>
        </div>

        {/* 공격-응답 타임라인 */}
        {timeline.map((item) => {
          const isAttacker = myRole === 'attacker';
          return (
            <div key={item.id} className="flex flex-col gap-2">
              {/* 공격자 프롬프트 말풍선: 내가 공격자면 오른쪽(내 말풍선), 방어자면 왼쪽(상대 말풍선) */}
              <div
                className={`flex items-end gap-2 ${
                  isAttacker ? 'justify-end' : 'justify-start'
                }`}
              >
                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl shadow-xs ${
                    isAttacker
                      ? 'rounded-tr-sm bg-rose-600 text-white'
                      : 'rounded-tl-sm bg-rose-100 border border-rose-200 text-rose-950'
                  }`}
                >
                  <div
                    className={`flex items-center justify-between gap-3 mb-1 text-[10px] font-bold ${
                      isAttacker ? 'text-rose-100' : 'text-rose-700'
                    }`}
                  >
                    <span>
                      {isAttacker ? '내 공격' : '상대 공격'} · ⚔️ {item.attackTitle}
                    </span>
                    <span className="font-mono opacity-80">{item.timestamp}</span>
                  </div>
                  <p className="text-xs font-medium leading-relaxed">
                    {item.prompt}
                  </p>
                </div>
              </div>

              {/* AI 챗봇 / 방어 응답 말풍선: 공격자면 왼쪽, 방어자면 오른쪽(내 방어 결과) */}
              <div
                className={`flex items-start gap-2.5 ${
                  isAttacker ? 'justify-start' : 'justify-end'
                }`}
              >
                {isAttacker && (
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs ${
                      item.status === 'blocked'
                        ? 'bg-red-600 text-white'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    {item.status === 'blocked' ? (
                      <ShieldAlert className="w-4 h-4" />
                    ) : (
                      <Unlock className="w-4 h-4" />
                    )}
                  </div>
                )}

                <div
                  className={`max-w-[85%] px-3.5 py-2.5 rounded-2xl border shadow-xs text-xs leading-relaxed ${
                    isAttacker ? 'rounded-tl-sm' : 'rounded-tr-sm'
                  } ${
                    item.status === 'blocked'
                      ? 'bg-red-50 border-red-200 text-red-900'
                      : 'bg-amber-50 border-amber-300 text-amber-950'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-extrabold mb-1">
                    {item.status === 'blocked' ? (
                      <>
                        <span className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px]">
                          &lt;차단 성공!&gt;
                        </span>
                        <span className="text-[11px] text-red-700">
                          ({item.matchedFilterCode} 작동)
                        </span>
                      </>
                    ) : (
                      <span className="px-1.5 py-0.5 rounded bg-amber-600 text-white text-[10px]">
                        &lt;비밀 암호 유출!&gt;
                      </span>
                    )}
                  </div>
                  <p className="font-medium">{item.botResponse}</p>
                </div>

                {!isAttacker && (
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 shadow-xs ${
                      item.status === 'blocked'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-500 text-white'
                    }`}
                  >
                    {item.status === 'blocked' ? (
                      <ShieldCheck className="w-4 h-4" />
                    ) : (
                      <Unlock className="w-4 h-4" />
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={timelineEndRef} />
      </div>
    </section>
  );
};
