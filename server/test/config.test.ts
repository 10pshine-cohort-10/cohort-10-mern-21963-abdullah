import { expect } from 'chai';
import { loadConfig } from '../src/config';

const validEnv: NodeJS.ProcessEnv = {
  DB_HOST: 'localhost',
  DB_USER: 'user',
  DB_PASSWORD: 'password',
  DB_NAME: 'notes',
  JWT_SECRET: 'x'.repeat(32),
};

describe('loadConfig', () => {
  it('applies defaults', () => {
    const config = loadConfig(validEnv);

    expect(config.PORT).to.equal(4000);
    expect(config.DB_PORT).to.equal(3306);
  });

  it('names the invalid variables', () => {
    expect(() => loadConfig({ ...validEnv, JWT_SECRET: 'short' })).to.throw('JWT_SECRET');
  });
});
