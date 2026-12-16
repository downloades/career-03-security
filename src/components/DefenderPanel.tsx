import React, { useEffect, useRef } from 'react';
import { Shield, Terminal, CheckCircle2, Circle } from 'lucide-react';
import { FILTER_CARDS } from '../data/gameData';
import { FilterId, GameMode, Role, SecurityLog } from '../types';

interface DefenderPanelProps {
  mode: GameMode;
  myRole: Role;
  activeFilters: FilterId[];
  logs: SecurityLog[];
  onToggleFilter: (id: FilterId) => void;
}

const LOG_LEVEL_STYLE: Record<SecurityLog['level'], string> = {
  INFO: 'text-sky-400',
  WARN: 'text-amber-400',
  BLOCK: 'text-emerald-400 font-bold',
  CRIT: 'text-rose-400 font-bold',
};

export const DefenderPanel: React.FC<DefenderPanelProps> = ({
  mode,
  myRole,
  activeFilters,
  logs,
  onToggleFilter,
}) => {
  const logsEndRef = useRef<HTMLDivElement | null>(null);
  const isMyTurn = myRole === 'defender';

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs.length]);

  return (
    <section className="w-[30%] h-full flex flex-col bg-white overflow-hidden">
      {/* 상단: 방어자 보안 필터 선택 패널 */}
      <div className="shrink-0 px-4 py-3 bg-gradient-to-r from-emerald-50 to-sky-50/70 border-b border-emerald-200/80 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-600 text-white shadow-xs">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900">
              🛡️ 방어자 (Defender) 보안 필터
            </h2>
            <p className="text-[11px] text-emerald-700 font-medium">
              {isMyTurn
                ? '최대 2개까지 동시 활성화 가능 (클릭하여 전환)'
                : mode === '1p'
                ? 'AI 방어자가 자동으로 가드레일을 운영 중입니다'
                : '상대방 방어자가 보안 필터를 설정 중입니다'}
            </p>
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-bold">
          {activeFilters.length} / 2 활성
        </span>
      </div>

      {/* 필터 카드 리스트 */}
      <div className="p-3 flex flex-col gap-2 bg-slate-50/40 border-b border-slate-200 shrink-0">
        {FILTER_CARDS.map((filter) => {
          const isActive = activeFilters.includes(filter.id);
          return (
            <button
              key={filter.id}
              type="button"
              disabled={!isMyTurn}
              onClick={() => isMyTurn && onToggleFilter(filter.id)}
              className={`w-full text-left px-3 py-2 rounded-xl border-2 transition-all flex items-center justify-between gap-2 ${
                isActive
                  ? 'border-emerald-500 bg-emerald-50/80 shadow-xs'
                  : 'border-slate-200 bg-white'
              } ${
                isMyTurn
                  ? 'hover:border-emerald-400 cursor-pointer'
                  : 'opacity-85 cursor-default'
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span
                    className={`px-1.5 py-0.5 rounded text-[10px] font-extrabold ${
                      isActive
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-600'
                    }`}
                  >
                    {filter.code}
                  </span>
                  <span className="text-xs font-extrabold text-slate-900 truncate">
                    {filter.title}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500 truncate">
                  {filter.description}
                </p>
              </div>

              <div className="shrink-0">
                {isActive ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <Circle className="w-5 h-5 text-slate-300" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* 하단: 실시간 보안 관제 로그 터미널 (검은 배경 콘솔) */}
      <div className="flex-1 flex flex-col bg-slate-950 text-slate-200 overflow-hidden">
        <div className="shrink-0 px-3.5 py-2 bg-slate-900 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>실시간 보안 관제 로그 (SOC Terminal)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[10px] font-mono text-emerald-400 font-bold">
              LIVE
            </span>
          </div>
        </div>

        <div className="flex-1 p-3 overflow-y-auto custom-scroll-dark font-mono text-[11px] leading-relaxed space-y-1.5">
          {logs.map((log) => (
            <div key={log.id} className="break-all">
              <span className="text-slate-500">[{log.timestamp}]</span>{' '}
              <span className={LOG_LEVEL_STYLE[log.level]}>
                [{log.level}]
              </span>{' '}
              <span className="text-slate-200">{log.message}</span>
            </div>
          ))}
          <div ref={logsEndRef} />
        </div>
      </div>
    </section>
  );
};
