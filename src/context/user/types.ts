import type { users } from '@/db/schema';

export type CreateUserInput = typeof users.$inferInsert & {
  password: string;
};
