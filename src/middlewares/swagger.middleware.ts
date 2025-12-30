import { Hono } from 'hono';

const health = new Hono().get('/', async (c) => {
  return c.json('ok');
});

export default health;
