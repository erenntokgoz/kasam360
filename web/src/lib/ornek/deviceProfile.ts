// Cihazın 3B sahneyi ne kadar kaldırabileceğini açılışta bir kez tahmin eder.
// Amaç zayıf kasada ya da eski telefonda sayfanın takılmaması; tahmin yanlışsa sahne çalışırken kendini düşürür.

export interface DeviceProfile {
  webgl: boolean;
  lowPower: boolean;
  reducedMotion: boolean;
}

interface NavigatorHints {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
}

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    return context !== null;
  } catch {
    return false;
  }
}

export function readDeviceProfile(): DeviceProfile {
  const hints = navigator as Navigator & NavigatorHints;
  const cores = navigator.hardwareConcurrency ?? 4;
  const memory = hints.deviceMemory ?? 8;
  const saveData = hints.connection?.saveData === true;
  return {
    webgl: hasWebGL(),
    lowPower: cores <= 4 || memory <= 4 || saveData,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  };
}
