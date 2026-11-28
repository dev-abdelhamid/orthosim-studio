import OrthodonticPlatform from './OrthodonticPlatform';
import { SaasHeader } from '@/components/layout/SaasHeader';

export default function WorkspacePage() {
  return (
    <div className="flex h-screen min-h-0 flex-col overflow-hidden bg-background">
      <SaasHeader />
      <div className="min-h-0 flex-1">
        <OrthodonticPlatform />
      </div>
    </div>
  );
}