import { AsyncLocalStorage } from 'async_hooks';

export type RequestContext = {
  requestId: string;
  userId?: string;
  contractNoteId?: string;
  txId?: string;
};

export const requestContext = new AsyncLocalStorage<RequestContext>();

export const getRequestContext = (): RequestContext | undefined => {
  return requestContext.getStore();
};

export const getRequestId = (): string => {
  return requestContext.getStore()?.requestId ?? 'unknown';
};

export const getUserId = (): string | undefined => {
  return requestContext.getStore()?.userId;
};
