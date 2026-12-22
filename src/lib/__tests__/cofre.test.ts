import { describe, it, expect } from 'vitest';
import { cifrarComChave, decifrarComChave, ehCifrado } from '../cofre';

describe('cofre local (ESP-13)', () => {
  it('cifra e decifra com AES-GCM; texto claro não vaza no salvo', async () => {
    const chave = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    const salvo = await cifrarComChave(chave, '{"nome":"Empresa Secreta"}');
    expect(ehCifrado(salvo)).toBe(true);
    expect(salvo).not.toContain('Empresa Secreta');
    expect(await decifrarComChave(chave, salvo)).toBe('{"nome":"Empresa Secreta"}');
    expect(ehCifrado('{"nome":"x"}')).toBe(false);
  });
});

import { cifrarTexto, decifrarTexto } from '../cofre';

describe('cofre: degradação sem IndexedDB', () => {
  it('texto em claro não é cifrado e decifrar devolve null', async () => {
    expect(ehCifrado('lixo')).toBe(false);
    expect(await decifrarTexto('{"a":1}', 'cofre-teste')).toBeNull();
    const salvo = await cifrarTexto('{"a":1}', 'cofre-teste');
    expect(typeof salvo).toBe('string');
    expect(salvo.length).toBeGreaterThan(0);
  });
});

describe('cofre: chave do aparelho no IndexedDB', () => {
  it('cifra, persiste a chave e decifra de volta', async () => {
    const fake = await import('fake-indexeddb');
    Object.defineProperty(globalThis, 'indexedDB', {
      value: fake.indexedDB, configurable: true,
    });
    Object.defineProperty(globalThis, 'IDBKeyRange', {
      value: fake.IDBKeyRange, configurable: true,
    });
    const salvo = await cifrarTexto('{"empresa":"Segredo"}', 'cofre-teste-idb');
    expect(ehCifrado(salvo)).toBe(true);
    expect(salvo).not.toContain('Segredo');
    expect(await decifrarTexto(salvo, 'cofre-teste-idb')).toBe('{"empresa":"Segredo"}');
    const salvo2 = await cifrarTexto('{"empresa":"Outra"}', 'cofre-teste-idb');
    expect(await decifrarTexto(salvo2, 'cofre-teste-idb')).toBe('{"empresa":"Outra"}');
  });
});
