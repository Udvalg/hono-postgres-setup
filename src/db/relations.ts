import { relations } from 'drizzle-orm';
import { account, users } from './schema';

export const usersRelations = relations(users, ({ many }) => ({
  accounts: many(account),
}));

export const accountRelations = relations(account, ({ one }) => ({
  users: one(users, {
    fields: [account.userId],
    references: [users.id],
  }),
}));
