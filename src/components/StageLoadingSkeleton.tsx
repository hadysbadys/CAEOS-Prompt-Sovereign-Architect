import React from "react";

type SkeletonVariant = "analysis" | "questions" | "decision" | "constitution" | "blueprint" | "projects";

interface StageLoadingSkeletonProps {
  variant: SkeletonVariant;
  locale?: "ar" | "en";
}

const Pulse: React.FC<{ className?: string }> = ({ className = "" }) => (
  <div className={`animate-pulse rounded bg-emerald-900/20 ${className}`} />
);

function AnalysisSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="p-4 rounded-xl border border-emerald-900/30 bg-[#09101f]/60 space-y-2">
            <Pulse className="h-3 w-24" />
            <Pulse className="h-4 w-full" />
            <Pulse className="h-4 w-3/4" />
          </div>
        ))}
      </div>
      <div className="p-4 rounded-xl border border-emerald-900/30 bg-[#09101f]/60 space-y-2">
        <Pulse className="h-3 w-20" />
        <div className="flex flex-wrap gap-2">
          {[...Array(5)].map((_, i) => (
            <Pulse key={i} className="h-6 w-20 rounded-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

function QuestionsSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="p-5 rounded-xl border border-emerald-900/30 bg-[#09101f]/60 space-y-3">
          <div className="flex items-center gap-2">
            <Pulse className="h-7 w-7 rounded-full flex-shrink-0" />
            <Pulse className="h-4 w-3/4" />
          </div>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Pulse className="h-14 rounded-lg" />
            <Pulse className="h-14 rounded-lg" />
          </div>
        </div>
      ))}
    </div>
  );
}

function DecisionSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="p-5 rounded-xl border border-emerald-900/30 bg-[#09101f]/60 space-y-3">
          <div className="flex items-center justify-between">
            <Pulse className="h-5 w-36" />
            <Pulse className="h-6 w-24 rounded-full" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Pulse className="h-4 w-full" />
              <Pulse className="h-4 w-5/6" />
              <Pulse className="h-3 w-1/2" />
            </div>
            <div className="space-y-2">
              <Pulse className="h-4 w-full" />
              <Pulse className="h-4 w-5/6" />
              <Pulse className="h-3 w-1/2" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function ConstitutionSkeleton() {
  return (
    <div className="space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="p-5 rounded-xl border border-emerald-900/30 bg-[#09101f]/60 space-y-3">
          <div className="flex items-center gap-3">
            <Pulse className="h-10 w-10 rounded-lg flex-shrink-0" />
            <div className="flex-1 space-y-2">
              <Pulse className="h-4 w-2/3" />
              <Pulse className="h-3 w-1/3" />
            </div>
          </div>
          <Pulse className="h-4 w-full" />
          <Pulse className="h-4 w-5/6" />
          <Pulse className="h-4 w-3/4" />
        </div>
      ))}
    </div>
  );
}

function BlueprintSkeleton() {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        {[...Array(6)].map((_, i) => (
          <Pulse key={i} className="h-8 rounded-lg" />
        ))}
      </div>
      {[...Array(2)].map((_, i) => (
        <div key={i} className="p-5 rounded-xl border border-emerald-900/30 bg-[#09101f]/60 space-y-2">
          <div className="flex items-center gap-2">
            <Pulse className="h-5 w-5 rounded flex-shrink-0" />
            <Pulse className="h-4 w-40" />
          </div>
          <Pulse className="h-3 w-full" />
          <Pulse className="h-3 w-full" />
          <Pulse className="h-3 w-3/4" />
          <Pulse className="h-3 w-5/6" />
          <Pulse className="h-3 w-full" />
        </div>
      ))}
    </div>
  );
}

function ProjectsSkeleton() {
  return (
    <div className="space-y-3">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="p-4 rounded-xl border border-emerald-900/30 bg-[#09101f]/60 flex items-center gap-3">
          <Pulse className="h-10 w-10 rounded-lg flex-shrink-0" />
          <div className="flex-1 space-y-2">
            <Pulse className="h-4 w-1/2" />
            <Pulse className="h-3 w-3/4" />
          </div>
          <Pulse className="h-7 w-20 rounded-lg" />
        </div>
      ))}
    </div>
  );
}

export const StageLoadingSkeleton: React.FC<StageLoadingSkeletonProps> = ({ variant }) => {
  const map: Record<SkeletonVariant, React.ReactNode> = {
    analysis: <AnalysisSkeleton />,
    questions: <QuestionsSkeleton />,
    decision: <DecisionSkeleton />,
    constitution: <ConstitutionSkeleton />,
    blueprint: <BlueprintSkeleton />,
    projects: <ProjectsSkeleton />,
  };

  return (
    <div className="w-full" role="status" aria-label="Loading...">
      {map[variant]}
    </div>
  );
};

export default StageLoadingSkeleton;
