import { defineConfig } from 'vitest/config';

const project = (name: string, timeout = 20000) => ({
  test: { name, include: [`cong-cu/test/${name}/**/*.test.ts`], environment: 'node' as const, testTimeout: timeout },
});

export default defineConfig({
  test: { projects: [project('luat'), project('quy-chuan'), project('csdl', 60000), project('can-bang', 600000)] },
});
