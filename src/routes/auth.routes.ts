import { createUser, signInUser } from '@/context/user';
import { zValidator } from '@/middlewares/zodValidator.middleware';
import { auth } from '@/server/auth';

import { Hono } from 'hono';
import { z } from 'zod';

const authRoutes = new Hono()
  .post(
    '/sign-up',
    zValidator(
      'json',
      z.object({
        email: z.string(),
        name: z.string(),
        password: z.string().min(8),
      })
    ),
    async (c) => {
      const input = c.req.valid('json');

      const user = await createUser({ input });

      return c.json(user);
    }
  )
  .post(
    '/sign-in',
    zValidator(
      'json',
      z.object({
        email: z.string(),
        password: z.string().min(8),
      })
    ),
    async (c) => {
      const { email, password } = c.req.valid('json');

      const response = await signInUser({ email, password });

      if (response.cookie) c.header('Set-Cookie', response.cookie);

      return c.json(response.user);
    }
  )
  .post('/sign-out', async (c) => {
    const response = await auth.api.signOut({ headers: c.req.raw.headers });

    return c.json(response.success === true);
  });

export default authRoutes;
