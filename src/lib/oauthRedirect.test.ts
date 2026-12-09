import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_PRODUCTION_APP_URL,
  formatOAuthConfigHint,
  isLocalHostname,
  resolveOAuthRedirectUrl,
} from './oauthRedirect';

function walkFiles(dirPath: string): string[] {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkFiles(fullPath));
    } else if (entry.isFile()) {
      files.push(fullPath);
    }
  }
  return files;
}

test('isLocalHostname identifica hosts locais corretamente', () => {
  assert.equal(isLocalHostname('localhost'), true);
  assert.equal(isLocalHostname('127.0.0.1'), true);
  assert.equal(isLocalHostname('0.0.0.0'), true);
  assert.equal(isLocalHostname('[::1]'), true);
  assert.equal(isLocalHostname('app.lembrei.art'), false);
  assert.equal(isLocalHostname('www.lembrei.art'), false);
  assert.equal(isLocalHostname('lembrei-art.vercel.app'), false);
});

test('resolveOAuthRedirectUrl preserva domínios Vercel de produção e preview', () => {
  assert.equal(
    resolveOAuthRedirectUrl({ currentOrigin: 'https://app.lembrei.art' }),
    'https://app.lembrei.art'
  );
  assert.equal(
    resolveOAuthRedirectUrl({ currentOrigin: 'https://www.lembrei.art' }),
    'https://www.lembrei.art'
  );
  assert.equal(
    resolveOAuthRedirectUrl({ currentOrigin: 'https://lembrei-art-preview.vercel.app' }),
    'https://lembrei-art-preview.vercel.app'
  );
});

test('resolveOAuthRedirectUrl normaliza paths e query strings para apenas origin', () => {
  assert.equal(
    resolveOAuthRedirectUrl({ currentOrigin: 'https://app.lembrei.art/alguma-rota?code=123#hash' }),
    'https://app.lembrei.art'
  );
});

test('resolveOAuthRedirectUrl preserva localhost apenas quando em desenvolvimento local (requisito PKCE)', () => {
  assert.equal(
    resolveOAuthRedirectUrl({ currentOrigin: 'http://localhost:3000' }),
    'http://localhost:3000'
  );
});

test('resolveOAuthRedirectUrl rejeita protocolos inseguros e usa fallback seguro', () => {
  assert.equal(
    resolveOAuthRedirectUrl({
      currentOrigin: 'javascript:alert(1)',
      configuredAppUrl: 'https://www.lembrei.art',
    }),
    'https://www.lembrei.art'
  );
  assert.equal(
    resolveOAuthRedirectUrl({
      currentOrigin: 'file:///etc/passwd',
      configuredAppUrl: 'invalid-url',
    }),
    DEFAULT_PRODUCTION_APP_URL
  );
  assert.equal(resolveOAuthRedirectUrl({}), DEFAULT_PRODUCTION_APP_URL);
});

test('formatOAuthConfigHint orienta configuração gratuita no Supabase URL Configuration', () => {
  const hint = formatOAuthConfigHint();
  assert.match(hint, /URL Configuration/);
  assert.match(hint, /Vercel/);
});

test('auditoria estática: src/ não possui referências a Firebase nem localhost hardcoded em AuthContext', () => {
  const srcRoot = path.resolve(process.cwd(), 'src');
  const files = walkFiles(srcRoot).filter((file) => !file.endsWith('.test.ts'));

  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(
      /firebase/i.test(content),
      false,
      `Referência inesperada a Firebase encontrada em ${path.relative(process.cwd(), file)}`
    );
  }

  const authContextContent = fs.readFileSync(path.join(srcRoot, 'contexts', 'AuthContext.tsx'), 'utf8');
  assert.equal(authContextContent.includes('http://localhost'), false);
  assert.equal(authContextContent.includes('resolveOAuthRedirectUrl'), true);
});

