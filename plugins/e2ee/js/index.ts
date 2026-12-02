import sodium from './lib/libsodium/libsodium-wrappers.mjs'
import { addPublicKey } from './3y3.ts'
import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { after, before } from '@valenced/patcher'

async function init() {
    await sodium.ready
}

interface StorageData {
    encryptionPublicKey: string
    encryptionPrivateKey: string
}

export default plugin<{ jsonStorage: StorageData }>({
    jsonStorage() {
        return {
            load: true,
            default: {
                encryptionPublicKey: '',
                encryptionPrivateKey: '',
            }
        }
    },

    start({ jsonStorage, cleanup }) {
        const settings = jsonStorage.cache

        if (!settings?.encryptionPrivateKey || !settings?.encryptionPublicKey) {
            const keys = sodium.crypto_box_keypair()

            jsonStorage.set({
                encryptionPublicKey: sodium.to_base64(keys.publicKey),
                encryptionPrivateKey: sodium.to_base64(keys.privateKey)
            })
        }
    }
})