/**
 * Environnement de staging
 * Configuration pour tester l'environnement de production sans affecter les données réelles
 */
export const environment = {
  production: false,
  appUrl: 'https://soutarah-staging.vercel.app',
  apiUrl: 'https://api-staging.soutarah.com/api',
  apiBaseUrl: 'https://api-staging.soutarah.com',
  environment: 'staging',
  logLevel: 'info',
  enableMockData: false,
  enableLogging: true,
  features: {
    analytics: true,
    logging: true,
    errorTracking: true,
  },
  timeouts: {
    request: 30000,
    session: 3600000,
  },
  cache: {
    enabled: true,
    duration: 600000, // 10 minutes
  },
};
