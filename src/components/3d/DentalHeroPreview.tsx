import { lazy, Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { useDentalModel } from '@/hooks/useDentalModel';

const DentalScene3D = lazy(() => import('@/components/3d/DentalScene3D'));

export function DentalHeroPreview() {
  const { teeth, selectTooth } = useDentalModel();

  return (
    <Suspense
      fallback={
        <div className="flex h-full items-center justify-center bg-[hsl(var(--viewer-background))]">
          <Loader2 className="h-7 w-7 animate-spin text-primary" aria-label="Loading 3D dental model" />
        </div>
      }
    >
      <DentalScene3D
        teeth={teeth}
        selectedToothId={null}
        onSelectTooth={selectTooth}
        currentTool="select"
        visibleArch="both"
        currentView="front"
      />
    </Suspense>
  );
}