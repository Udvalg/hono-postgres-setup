import { auth } from '@/server/auth';
import logger, { logException } from '@/utility/logger';
import type { CreateUserInput } from './types';
import { HTTPException } from 'hono/http-exception';
import { APIError } from 'better-auth';
import { firstOrNull } from '@/db/utils';
import { drizzleDb } from '@/db';
import { users } from '@/db/schema';
import { eq } from 'drizzle-orm';

export const createUser = async ({ input }: { input: CreateUserInput }) => {
  try {
    const created = await auth.api.signUpEmail({
      body: {
        email: input.email,
        name: input.name,
        password: input.password,
      },
    });

    return created.user;
  } catch (error) {
    logException({
      event: 'CREATE_USER',
      error: error,
    });

    if (error instanceof APIError) {
      throw new HTTPException(422, {
        message: error.message,
      });
    }

    throw new HTTPException(422, {
      message: "Couldn't create user",
    });
  }
};

export const getUserByEmail = async (email: string) => {
  return firstOrNull(
    await drizzleDb.select().from(users).where(eq(users.email, email))
  );
};

export const signInUser = async ({
  email,
  password,
}: {
  email: string;
  password: string;
}) => {
  const user = await getUserByEmail(email.trim().toLowerCase());

  if (user === null) {
    throw new HTTPException(422, {
      message: 'Invalid email or password',
    });
  }

  try {
    const response = await auth.api.signInEmail({
      body: {
        email: email.trim(),
        password: password.trim(),
      },
      asResponse: true,
    });

    if (!response.ok) {
      const error = await response.json();

      logger.warn({
        event: 'login',
        msg: "couldn't authenticate",
        data: {
          error,
        },
      });

      throw new HTTPException(400, {
        message: 'Invalid email or password',
      });
    }

    const setCookie = response.headers.get('Set-Cookie');

    return {
      cookie: setCookie,
      user,
    };
  } catch (e) {
    if (e instanceof APIError) {
      throw new HTTPException(422, {
        message: e.message,
      });
    }

    throw new HTTPException(422, {
      message: "Couldn't sign in",
    });
  }
};
