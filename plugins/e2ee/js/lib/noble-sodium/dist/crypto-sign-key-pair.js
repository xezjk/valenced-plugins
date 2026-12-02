import { ed25519 } from "@noble/curves/ed25519.js";
export function cryptoSignKeyPair() {
    const privateKey = ed25519.utils.randomSecretKey();
    const publicKey = ed25519.getPublicKey(privateKey);
    const sodiumPrivateKey = new Uint8Array([...privateKey, ...publicKey]);
    return { keyType: "ed25519", publicKey, privateKey: sodiumPrivateKey };
}
//# sourceMappingURL=crypto-sign-key-pair.js.map