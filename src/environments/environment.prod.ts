/**
 * Environnement de production
 * Configuration utilisée en production
 * Frontend: https://soutarahgroupfront.vercel.app/
 * API: À configurer une fois déployée
 */
export const environment = {
  production: true,
  appUrl: 'https://soutarahgroupfront.vercel.app',
  apiUrl: 'https://api.soutarah.com/api',
  apiBaseUrl: 'https://api.soutarah.com',
  environment: 'production',
  logLevel: 'error',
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
