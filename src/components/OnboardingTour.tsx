import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Sparkles, X } from 'lucide-react';
import { GameMode, Role } from '../types';

interface OnboardingTourProps {
  myRole: Role;
  mode: GameMode;
  onClose: () => void;
}

interface TourStep {
  targetId: string;
  title: string;
  description: string;
  arrowSide: 'left' | 'right';
}

interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  myRole,
  mode,
  onClose,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState<Rect | null>(null);

  const isAttacker = myRole === 'attacker';
  const opponentLabel = mode === '1p' ? 'AI' : '상대방';

  const steps: TourStep[] = [
    {
      targetId: 'tour-left-panel',
      title: '1. 내 조작 화면 (왼쪽)',
      description: isAttacker
        ? '항상 왼쪽이 내 화면이에요! 공격 카드를 하나 고르고 맨 아래 버튼을 눌러 공격을 보내세요.'
        : '항상 왼쪽이 내 화면이에요! 보안 필터를 최대 2개까지 골라 켜두고, 아래 검은 창에서 보안 기록을 확인하세요.',
      arrowSide: 'left',
    },
    {
      targetId: 'tour-center-panel',
      title: '2. AI 챗봇 & 결과 화면 (가운데)',
      description:
        '공격이 막혔는지, 비밀 암호가 뚫렸는지 여기서 바로 확인해요! 내 말풍선은 왼쪽, 상대 말풍선은 오른쪽에 나타납니다.',
      arrowSide: 'left',
    },
    {
      targetId: 'tour-right-panel',
      title: `3. ${opponentLabel} 화면 (오른쪽)`,
      description: isAttacker
        ? `${opponentLabel}이 어떤 필터를 켰는지는 비밀이에요! 아래 보안 기록을 힌트 삼아 빈틈을 찾아보세요.`
        : `${opponentLabel}이 공격을 고르는 곳이에요. 아래 참고 목록을 보고 어떤 공격이 올지 예측해 필터를 고르세요!`,
      arrowSide: 'right',
    },
  ];

  const currentStep = steps[stepIndex];

  useEffect(() => {
    const updateRect = () => {
      const el = document.getElementById(currentStep.targetId);
      if (el) {
        const r = el.getBoundingClientRect();
        setTargetRect({
          top: r.top,
          left: r.left,
          width: r.width,
          height: r.height,
        });
      }
    };

    updateRect();
    window.addEventListener('resize', updateRect);
    return () => window.removeEventListener('resize', updateRect);
  }, [currentStep.targetId]);

  const handleNext = () => {
    if (stepIndex < steps.length - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      onClose();
    }
  };

  const handlePrev = () => {
    if (stepIndex > 0) {
      setStepIndex((prev) => prev - 1);
    }
  };

  if (!targetRect) return null;

  const tooltipWidth = 340;
  const tooltipTop = Math.max(
    targetRect.top + 36,
    Math.min(targetRect.top + targetRect.height * 0.28, window.innerHeight - 250)
  );
  const tooltipLeft =
    currentStep.arrowSide === 'left'
      ? Math.min(targetRect.left + targetRect.width + 20, window.innerWidth - tooltipWidth - 16)
      : Math.max(16, targetRect.left - tooltipWidth - 20);

  return (
    <div className="fixed inset-0 z-50">
      {/* 클릭 시 투어 종료용 투명 배경 */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* 하이라이트 박스 + 주변 어둡게 처리 */}
      <div
        className="absolute rounded-xl ring-4 ring-amber-400 pointer-events-none transition-all duration-300"
        style={{
          top: targetRect.top + 4,
          left: targetRect.left + 4,
          width: targetRect.width - 8,
          height: targetRect.height - 8,
          boxShadow: '0 0 0 9999px rgba(15, 23, 42, 0.62)',
        }}
      />

      {/* 화살표 + 설명 카드 */}
      <div
        className="absolute z-10 bg-white rounded-2xl shadow-2xl border-2 border-amber-400 p-5 transition-all duration-300"
        style={{
          top: tooltipTop,
          left: tooltipLeft,
          width: tooltipWidth,
        }}
      >
        {/* 가리키는 화살표 배지 */}
        {currentStep.arrowSide === 'left' ? (
          <div className="absolute -left-5 top-8 flex items-center">
            <div className="w-9 h-9 rounded-full bg-amber-400 text-slate-900 shadow-md flex items-center justify-center animate-bounce">
              <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
            </div>
          </div>
        ) : (
          <div className="absolute -right-5 top-8 flex items-center">
            <div className="w-9 h-9 rounded-full bg-amber-400 text-slate-900 shadow-md flex items-center justify-center animate-bounce">
              <ArrowRight className="w-5 h-5 stroke-[2.5]" />
            </div>
          </div>
        )}

        <div className="flex items-start justify-between gap-2 mb-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-extrabold">
            <Sparkles className="w-3.5 h-3.5" />
            화면 안내 ({stepIndex + 1} / {steps.length})
          </span>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-0.5 rounded cursor-pointer"
            aria-label="안내 닫기"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <h3 className="text-base font-extrabold text-slate-900 mb-1.5">
          {currentStep.title}
        </h3>
        <p className="text-sm text-slate-600 leading-relaxed mb-4">
          {currentStep.description}
        </p>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            건너뛰기
          </button>

          <div className="flex items-center gap-2">
            {stepIndex > 0 && (
              <button
                type="button"
                onClick={handlePrev}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                이전
              </button>
            )}
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1 px-4 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs cursor-pointer"
            >
              {stepIndex < steps.length - 1 ? (
                <>
                  다음
                  <ChevronRight className="w-3.5 h-3.5" />
                </>
              ) : (
                '시작하기!'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
