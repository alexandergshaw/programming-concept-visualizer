import { createCipheriv, createDecipheriv, generateKeyPairSync, privateDecrypt, publicEncrypt, randomBytes, sign, verify } from 'node:crypto';
import { readFileSync, statSync, writeFileSync } from 'node:fs';

const [command, key, peer, label, input, output] = process.argv.slice(2);
const maxPlaintext = 24 * 1024 * 1024;
const read = (file, limit) => {
  if (statSync(file).size > limit) throw new Error('Mailbox file exceeds the size limit');
  return readFileSync(file);
};
const keyBytes = (file) => read(file, 16 * 1024);
const bytes = (value) => Buffer.from(value, 'base64');
const b64 = (value) => value.toString('base64');
const json = (value) => Buffer.from(JSON.stringify(value));
const write = (file, value) => writeFileSync(file, value, { mode: 0o600, flag: 'wx' });

if (command === 'keys' && key && !peer) {
  const { publicKey, privateKey } = generateKeyPairSync('rsa', {
    modulusLength: 3072,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  write(`${key}.private.pem`, privateKey);
  write(`${key}.public.pem`, publicKey);
} else {
  if (!key || !peer || !input || !output || !/^[A-Za-z0-9:._-]{1,180}$/.test(label ?? '')) {
    throw new Error('Use keys PREFIX, seal SIGNER_PRIVATE RECIPIENT_PUBLIC LABEL INPUT OUTPUT, or open RECIPIENT_PRIVATE SIGNER_PUBLIC LABEL INPUT OUTPUT');
  }
  if (command === 'seal') {
    const plaintext = read(input, maxPlaintext);
    const sessionKey = randomBytes(32);
    const nonce = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', sessionKey, nonce);
    cipher.setAAD(Buffer.from(label));
    const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    const wrapped = publicEncrypt({ key: keyBytes(peer), oaepHash: 'sha256' }, sessionKey);
    const frame = { version: 1, label, wrapped: b64(wrapped), nonce: b64(nonce), ciphertext: b64(ciphertext), tag: b64(cipher.getAuthTag()) };
    write(output, json({ ...frame, signature: b64(sign('sha256', json(frame), keyBytes(key))) }));
  } else if (command === 'open') {
    const envelope = JSON.parse(read(input, 34 * 1024 * 1024));
    const { version, label: suppliedLabel, wrapped, nonce, ciphertext, tag, signature } = envelope;
    if (version !== 1 || suppliedLabel !== label || ![wrapped, nonce, ciphertext, tag, signature].every((value) => typeof value === 'string')) {
      throw new Error('Mailbox envelope has the wrong schema or stage');
    }
    const frame = { version, label: suppliedLabel, wrapped, nonce, ciphertext, tag };
    if (!verify('sha256', json(frame), keyBytes(peer), bytes(signature))) throw new Error('Mailbox signature did not verify');
    const sessionKey = privateDecrypt({ key: keyBytes(key), oaepHash: 'sha256' }, bytes(wrapped));
    const decipher = createDecipheriv('aes-256-gcm', sessionKey, bytes(nonce));
    decipher.setAAD(Buffer.from(label));
    decipher.setAuthTag(bytes(tag));
    const plaintext = Buffer.concat([decipher.update(bytes(ciphertext)), decipher.final()]);
    if (plaintext.length > maxPlaintext) throw new Error('Mailbox plaintext exceeds the size limit');
    write(output, plaintext);
  } else {
    throw new Error('Unknown mailbox command');
  }
}
