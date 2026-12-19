import { Download } from 'lucide-react';
import { useInstallPrompt } from '../pwa/install';

export function InstallAppButton() {
  const { canInstall, install } = useInstallPrompt();
  if (!canInstall) return null;

  return (
    <button type="button" className="install-app-button" onClick={() => void install()}>
      <Download size={16} aria-hidden="true" />
      Install CapLens
    </button>
  );
}
