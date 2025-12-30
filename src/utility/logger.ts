import config from '@/config';
import winston from 'winston';
import { getRequestContext, getRequestId, getUserId } from './request-context';

const levels = {
  error: 0,
  warn: 1,
  info: 2,
  http: 3,
  debug: 4,
};

const injectContext = winston.format((info: any) => {
  const context = getRequestContext();

  if (info.level !== 'http' && context) {
    if (context.requestId) {
      info.requestId = context.requestId;
    }
    if (context.userId) {
      info.userId = context.userId;
    }
    if (context.contractNoteId) {
      info.contractNoteId = context.contractNoteId;
    }
    if (context.txId) {
      info.txId = context.txId;
    }
  }

  return info;
});

const logger = winston.createLogger({
  levels,
  level: config.logLevel.toLowerCase(),
  transports: [
    // for all other logs - json format
    new winston.transports.Console({
      format: winston.format.combine(
        winston.format((info: any) => {
          if (info.level === 'http') {
            return false;
          }
          return info;
        })(),
        injectContext(),
        winston.format.timestamp({
          format: 'YYYY-MM-DD HH:mm:ss',
        }),
        winston.format.errors({ stack: true }),
        winston.format.json()
      ),
    }),
    new winston.transports.Console({
      level: 'http',
      format: winston.format.combine(
        winston.format((info: any) => {
          if (
            info.level === 'http' &&
            typeof info.message === 'object' &&
            info.message.event &&
            info.message.data
          ) {
            return info;
          }
          return false; // Skip non-HTTP logs in this transport
        })(),
        winston.format.printf(({ message }: { message: any }) => {
          const { event, data } = message;
          const { status, ms, ip, userAgent, body } = data;

          const { requestId, userId } = getRequestContext() || {};

          // ANSI color codes
          const ansiColors = {
            green: '\x1b[32m',
            yellow: '\x1b[33m',
            red: '\x1b[31m',
            gray: '\x1b[90m',
            cyan: '\x1b[36m',
            reset: '\x1b[0m',
            pink: '\x1b[95m',
          } as const;

          let coloredStatus: string;
          const statusNum = parseInt(status);
          if (statusNum >= 200 && statusNum < 300) {
            coloredStatus = `${ansiColors.green}${status}${ansiColors.reset}`;
          } else if (statusNum >= 300 && statusNum < 400) {
            coloredStatus = `${ansiColors.yellow}${status}${ansiColors.reset}`;
          } else {
            coloredStatus = `${ansiColors.red}${status}${ansiColors.reset}`;
          }

          let logLine = `${event} ${coloredStatus} ${ms}`;

          if (userId) {
            logLine += ` ${ansiColors.gray}${userId}${ansiColors.reset}`;
          }

          if (ip && ip !== '-') {
            logLine += ` ${ansiColors.gray}${ip}${ansiColors.reset}`;
          }

          if (userAgent) {
            logLine += ` ${ansiColors.gray}${userAgent}${ansiColors.reset}`;
          }

          if (requestId && requestId !== 'unknown') {
            logLine += ` ${ansiColors.pink}${requestId}${ansiColors.reset}`;
          }

          if (body && body.trim()) {
            logLine += ` ${ansiColors.cyan}${body}${ansiColors.reset}`;
          }

          return logLine;
        })
      ),
    }),
  ],
});

type LogExceptionInput = {
  event: string;
  error: any;
  captureException?: boolean;
  traceHeaders?: {
    requestId: string;
  };
};

export const logException = ({
  event,
  error,
  captureException,
  traceHeaders,
}: LogExceptionInput) => {
  const requestId = traceHeaders?.requestId ?? getRequestId();
  const userId = getUserId();

  if (error instanceof Error) {
    logger.error({
      event: `${event}.exception`,
      data: {
        name: error.name,
        message: error.message,
        stack: error.stack,
        ...(requestId && requestId !== 'unknown' && { requestId }),
        ...(userId && { userId }),
      },
    });
    logger.debug({
      event: `${event}.exception`,
      data: {
        errStack: error.stack,
        ...(requestId && requestId !== 'unknown' && { requestId }),
        ...(userId && { userId }),
      },
    });
  } else {
    logger.error({
      event: `${event}.exception`,
      data: {
        error,
        ...(requestId && requestId !== 'unknown' && { requestId }),
        ...(userId && { userId }),
      },
    });
  }
};

export default logger;
