import { ed25519 } from "@noble/curves/ed25519.js";
export function cryptoSignVerifyDetached({ signature, message, publicKey, }) {
    return ed25519.verify(signature, message, publicKey);
}
//# sourceMappingURL=crypto-sign-verify-detached.js.map