/**
 * .dependency-cruiser.cjs — Katman sınırları (AGENTS.md §6.4)
 *
 * design-system → yalnız design-system + lib
 * screens        → design-system, stores, services, lib (başka ekran YASAK)
 * stores         → services, lib (screens ve design-system YASAK)
 * services       → lib + Tauri API (screens ve stores YASAK)
 * app            → her şey
 */
module.exports = {
  forbidden: [
    {
      name: 'design-system-screens-bilmez',
      comment: 'design-system katmanı ekranları bilemez (§6.4)',
      severity: 'error',
      from: { path: '^src/design-system/' },
      to: { path: '^src/(screens|stores|services)/' },
    },
    {
      name: 'stores-design-system-yasak',
      comment: 'stores design-system import edemez (§6.4)',
      severity: 'error',
      from: { path: '^src/stores/' },
      to: { path: '^src/design-system/' },
    },
    {
      name: 'services-ekran-yasak',
      comment: 'services screens/stores import edemez (§6.4)',
      severity: 'error',
      from: { path: '^src/services/' },
      to: { path: '^src/(screens|stores)/' },
    },
    {
      name: 'legacy-yasak',
      comment: 'legacy klasörü yeni koddan import edilemez — sıfırdan yazım',
      severity: 'error',
      from: { path: '^src/' },
      to: { path: '^legacy/' },
    },
    {
      name: 'no-circular',
      severity: 'warn',
      comment: 'Döngüsel bağımlılık',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
  },
};