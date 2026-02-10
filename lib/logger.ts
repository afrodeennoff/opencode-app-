import pino from 'pino';

const isDevelopment = process.env.NODE_ENV === 'development';

const logger = pino({
  level: process.env.LOG_LEVEL || 'info',
  transport: isDevelopment
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      }
    : undefined,
  formatters: {
    level: (label) => {
      return { level: label };
    },
  },
  timestamp: pino.stdTimeFunctions.isoTime,
});

export function createLogger(context: string) {
  const childLogger = logger.child({ context });
  
  return {
    info: (message: string, meta?: any) => childLogger.info(meta || {}, message),
    warn: (message: string, meta?: any) => childLogger.warn(meta || {}, message),
    error: (message: string, meta?: any) => childLogger.error(meta || {}, message),
    debug: (message: string, meta?: any) => childLogger.debug(meta || {}, message),
  };
}

export { logger };
