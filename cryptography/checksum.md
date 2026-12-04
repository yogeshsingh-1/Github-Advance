# Checksum in Cryptography

## 1. What is a checksum?

A **checksum** is a value calculated from data to help verify its integrity. It helps detect whether data has changed or been corrupted during transmission or storage.

A cryptographic checksum, such as a SHA-256 digest, acts like a digital fingerprint of the data.

## 2. How does a checksum work?

```mermaid
flowchart TD
    A[Original data] --> B[Generate checksum]
    A --> C[Transmit data]
    C --> D[Received data]
    D --> E[Generate new checksum]
    B --> F{Checksums match?}
    E --> F
    F -->|Yes| G[Integrity check passed]
    F -->|No| H[Data changed or corrupted]
```

1. The sender generates a checksum from the original data.
2. The receiver obtains the data and the expected checksum.
3. The receiver calculates a checksum from the received data.
4. Both checksums are compared.
5. If they differ, the data has changed. If they match, the integrity check passes, assuming the expected checksum is trusted and the algorithm is suitable.

## 3. Generate a checksum using Node.js and TypeScript

Node.js provides the built-in `node:crypto` module. No external package is required.

```typescript
import { createHash } from "node:crypto";

function generateChecksum(data: string): string {
  return createHash("sha256").update(data, "utf8").digest("hex");
}

const original = generateChecksum("Hello");
const received = generateChecksum("Hello");
const modified = generateChecksum("hello");

console.log(original);
console.log(original === received); // true
console.log(original === modified); // false
```

SHA-256 produces a 256-bit (32-byte) digest, represented by 64 hexadecimal characters.

Even a small change to the input typically produces a completely different-looking cryptographic hash. This is known as the **avalanche effect**.

## 4. Types of checksum algorithms

| Algorithm | Output size | Suitable for cryptographic integrity? |
| --------- | ----------: | ------------------------------------- |
| CRC32     |     32 bits | No                                    |
| Adler-32  |     32 bits | No                                    |
| MD5       |    128 bits | No; collision attacks exist           |
| SHA-1     |    160 bits | No; collision attacks exist           |
| SHA-256   |    256 bits | Yes, with a trusted expected digest   |
| SHA-512   |    512 bits | Yes, with a trusted expected digest   |

Traditional checksums such as CRC32 are designed to detect accidental corruption. Cryptographic hashes such as SHA-256 are also designed to resist attacks such as finding collisions and second preimages.

## 5. Checksum vs Hash vs HMAC vs Encryption

| Technique            | Main purpose                              | Secret key required?                                                                              |
| -------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Traditional checksum | Detect accidental corruption              | No                                                                                                |
| Cryptographic hash   | Verify integrity against a trusted digest | No                                                                                                |
| HMAC                 | Verify integrity and authenticity         | Yes, shared secret                                                                                |
| Encryption           | Protect confidentiality                   | Symmetric encryption uses a secret key; asymmetric encryption can use a public key for encryption |

Authenticated encryption (such as AES-GCM) also provides integrity and authenticity when used correctly.

## 6. Real-world use cases

- File download verification
- File upload verification
- Network packet error detection
- Database backup verification
- Software distribution
- Storage systems

### File checksum example

```typescript
import { createHash } from "node:crypto";
import { createReadStream } from "node:fs";

async function getFileChecksum(path: string): Promise<string> {
  const hash = createHash("sha256");

  for await (const chunk of createReadStream(path)) {
    hash.update(chunk);
  }

  return hash.digest("hex");
}

// Inside an async function or an ES module:
console.log(await getFileChecksum("backup.zip"));
```

Streaming avoids loading the entire file into memory.

## 7. Limitation of a plain checksum

Suppose an API request contains the following data:

```json
{
  "Amount": 1000,
  "Checksum": "original_hash"
}
```

An attacker who can modify both the data and the checksum could change `Amount` to `5000` and calculate a new checksum. Since no secret key is required, the server cannot distinguish this modified request from a legitimate one using the checksum alone.

A plain checksum does not authenticate the sender. A cryptographic hash can verify integrity when the expected digest is obtained from a trusted source.

## 8. HMAC for secure request verification

**HMAC (Hash-based Message Authentication Code)** combines a cryptographic hash function with a shared secret key to verify message integrity and authenticity.

```typescript
import { createHmac, timingSafeEqual } from "node:crypto";

function generateSignature(data: string, secretKey: string): string {
  return createHmac("sha256", secretKey).update(data, "utf8").digest("hex");
}

function verifySignature(
  data: string,
  signature: string,
  secretKey: string,
): boolean {
  if (!/^[a-f0-9]{64}$/i.test(signature)) return false;

  const expected = Buffer.from(generateSignature(data, secretKey), "hex");
  const received = Buffer.from(signature, "hex");

  return timingSafeEqual(expected, received);
}

const secretKey = process.env.HMAC_SECRET;
if (!secretKey) throw new Error("HMAC_SECRET is required");

const payload = JSON.stringify({ Amount: 1000 });
const signature = generateSignature(payload, secretKey);

console.log(verifySignature(payload, signature, secretKey)); // true
console.log(verifySignature('{"Amount":5000}', signature, secretKey)); // false
```

Production considerations:

- Use a strong, randomly generated secret and store it securely.
- Sign and verify the exact same bytes, such as the raw HTTP request body.
- Use constant-time comparison for signatures.
- Include a signed timestamp and a nonce or unique request ID, and enforce freshness and replay protection when necessary.
- Use HTTPS. HMAC does not encrypt the data.

## 9. Summary

- **Checksum:** Has the data changed accidentally?
- **Cryptographic hash:** Does the data match a trusted digest?
- **HMAC:** Is the message intact and authenticated by someone who possesses the shared secret?
- **Encryption:** Is the data protected from unauthorized reading?

A checksum is useful for integrity checking, but it is not a replacement for authentication or encryption.
