/**
 * Environnement de développement
 * Configuration utilisée pendant le développement local
 * API: Locale sur localhost:3000 (mock data désactivable)
 */
export const environment = {
  production: false,
  appUrl: 'http://localhost:4200',
  apiUrl: 'http://localhost:3000/api',
  apiBaseUrl: 'http://localhost:3000',
  environment: 'development',
  logLevel: 'debug',
  enableMockData: true,
  enableLogging: true,
  features: {
    analytics: true,
    logging: true,
    errorTracking: false,
  },
  timeouts: {
    request: 30000,
    session: 3600000,
  },
  cache: {
    enabled: true,
    duration: 300000, // 5 minutes
  },
};
