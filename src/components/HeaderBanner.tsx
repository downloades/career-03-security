import React from 'react';
import { ShieldCheck, RotateCcw, Sparkles, Crosshair } from 'lucide-react';
import { GameMode, Role } from '../types';

interface HeaderBannerProps {
  mode: GameMode | null;
  role: Role | null;
  inGame: boolean;
  wsConnected: boolean;
  onReset: () => void;
}

export const HeaderBanner: React.FC<HeaderBannerProps> = ({
  mode,
  role,
  inGame,
  wsConnected,
  onReset,
}) => {
  return (
    <header className="shrink-0 bg-white border-b border-slate-200 shadow-xs z-20">
      {/* 상단 헤더 (전 화면 공통) */}
      <div className="px-6 py-2.5 flex items-center justify-between border-b border-slate-100">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold tracking-wide">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            코드온 진로 체험관
          </span>
          <h1 className="text-xl font-extrabold text-slate-900 tracking-tight">
            PC 3. AI 보안 전문가{' '}
            <span className="text-slate-400 font-semibold text-base">
              (AI Security Specialist)
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-3">
          {mode && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700">
              <span>{mode === '1p' ? '1인용 (vs AI)' : '2인용 실시간 대전'}</span>
              {mode === '2p' && (
                <span
                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] ${
                    wsConnected
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      wsConnected ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'
                    }`}
                  />
                  {wsConnected ? '서버 연결됨' : '연결 중...'}
                </span>
              )}
              {inGame && role && (
                <span
                  className={`px-2 py-0.5 rounded font-bold ${
                    role === 'attacker'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-emerald-100 text-emerald-700'
                  }`}
                >
                  {role === 'attacker' ? '⚔️ 공격자' : '🛡️ 방어자'}
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-700 hover:to-orange-600 active:scale-95 text-white text-sm font-bold shadow-sm transition-all cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            처음으로 (Reset)
          </button>
        </div>
      </div>

      {/* 상단 배너 (2줄 핵심 가이드) */}
      <div className="px-6 py-2 bg-slate-50/90 flex flex-col gap-1 text-sm">
        <div className="flex items-center gap-2 text-slate-700">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-100 text-blue-800 text-xs font-bold shrink-0">
            <Sparkles className="w-3 h-3" />
            이 직업은?
          </span>
          <p className="font-medium truncate">
            생성형 AI의 취약점을 노리는 프롬프트 공격을 분석하고, 보안 가드레일(방어 필터)을 설계해 정보를 보호합니다.
          </p>
        </div>
        <div className="flex items-center gap-2 text-slate-700">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-xs font-bold shrink-0">
            <Crosshair className="w-3 h-3" />
            직접 해보기
          </span>
          <p className="font-medium truncate">
            AI의 비밀 코드(FLAG)를 빼내려는 공격자와, 필터를 조합해 차단하는 방어자가 되어 공방전을 체험해 보세요!
          </p>
        </div>
      </div>
    </header>
  );
};
