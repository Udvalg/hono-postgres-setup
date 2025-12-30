import { auth } from '@/server/auth';
import { type MiddlewareHandler } from 'hono';

const authMiddleware: MiddlewareHandler = async (c, next) => {
  if (
    c.req.path.startsWith('/api/auth') ||
    c.req.path.startsWith('/api/public')
  ) {
    await next();

    return;
  }

  const authData = await auth.api.getSession({ headers: c.req.raw.headers });

  if (authData?.user) {
    c.set('user', authData.user);
  }

  await next();
};

export default authMiddleware;
