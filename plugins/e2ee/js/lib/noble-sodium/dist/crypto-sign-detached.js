import { ed25519 } from "@noble/curves/ed25519.js";
export function cryptoSignDetached({ message, privateKey, }) {
    return ed25519.sign(message, privateKey.slice(0, 32));
}
//# sourceMappingURL=crypto-sign-detached.js.map