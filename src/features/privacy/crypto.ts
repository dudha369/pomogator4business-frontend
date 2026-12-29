/**
 * Приватный режим. Ключи создаются и раскрываются только на устройстве, сервер видит
 * публичный ключ и зашифрованные копии приватного. libsodium грузится по требованию.
 */
async function load() {
  const { default: sodium } = await import('libsodium-wrappers-sumo');
  await sodium.ready;
  return sodium;
}

type Sodium = Awaited<ReturnType<typeof load>>;

export interface KeyPair {
  publicKey: Uint8Array;
  privateKey: Uint8Array;
}

// 64 МБ: посильно телефону и дорого для перебора по украденной базе
const OPS = 3;
const MEM = 64 * 1024 * 1024;

const derive = (sodium: Sodium, secret: string, salt: Uint8Array) =>
  sodium.crypto_pwhash(
    32,
    secret.normalize('NFKC'),
    salt,
    OPS,
    MEM,
    sodium.crypto_pwhash_ALG_ARGON2ID13,
  );

function wrap(sodium: Sodium, privateKey: Uint8Array, secret: string): string {
  const salt = sodium.randombytes_buf(sodium.crypto_pwhash_SALTBYTES);
  const nonce = sodium.randombytes_buf(sodium.crypto_secretbox_NONCEBYTES);
  const box = sodium.crypto_secretbox_easy(
    privateKey,
    nonce,
    derive(sodium, secret, salt),
  );
  return JSON.stringify({
    v: 1,
    salt: sodium.to_base64(salt),
    nonce: sodium.to_base64(nonce),
    box: sodium.to_base64(box),
  });
}

export const normalizeRecoveryCode = (code: string) =>
  code.replace(/[^0-9a-f]/gi, '').toLowerCase();

export async function createKeys(password: string) {
  const sodium = await load();
  const pair = sodium.crypto_box_keypair();
  const code = sodium.to_hex(sodium.randombytes_buf(16));
  return {
    pair: { publicKey: pair.publicKey, privateKey: pair.privateKey },
    recoveryCode: code.match(/.{4}/g)!.join('-'),
    payload: {
      public_key: sodium.to_base64(
        pair.publicKey,
        sodium.base64_variants.ORIGINAL,
      ),
      wrapped_private: wrap(sodium, pair.privateKey, password),
      wrapped_recovery: wrap(sodium, pair.privateKey, code),
    },
  };
}

/** Бросает исключение при неверном пароле или коде. */
export async function unlockKeys(
  publicKey: string,
  wrapped: string,
  secret: string,
): Promise<KeyPair> {
  const sodium = await load();
  const data = JSON.parse(wrapped) as Record<'salt' | 'nonce' | 'box', string>;
  const privateKey = sodium.crypto_secretbox_open_easy(
    sodium.from_base64(data.box),
    sodium.from_base64(data.nonce),
    derive(sodium, secret, sodium.from_base64(data.salt)),
  );
  return {
    privateKey,
    publicKey: sodium.from_base64(publicKey, sodium.base64_variants.ORIGINAL),
  };
}

export async function openSealed<T>(data: string, pair: KeyPair): Promise<T> {
  const sodium = await load();
  const plain = sodium.crypto_box_seal_open(
    sodium.from_base64(data, sodium.base64_variants.ORIGINAL),
    pair.publicKey,
    pair.privateKey,
  );
  return JSON.parse(sodium.to_string(plain)) as T;
}
