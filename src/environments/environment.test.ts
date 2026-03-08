/**
 * Environnement de test
 * Configuration pour les tests unitaires et e2e
 * Utilise des données mock pour éviter les appels API réels
 */
export const environment = {
  production: false,
  appUrl: 'http://localhost:4200',
  apiUrl: 'http://localhost:3000/api',
  apiBaseUrl: 'http://localhost:3000',
  environment: 'test',
  logLevel: 'warn',
  enableMockData: true,
  enableLogging: false,
  features: {
    analytics: false,
    logging: false,
    errorTracking: false,
  },
  timeouts: {
    request: 5000, // Plus court pour les tests
    session: 1800000,
  },
  cache: {
    enabled: false, // Désactiver le cache pour les tests
    duration: 0,
  },
};
