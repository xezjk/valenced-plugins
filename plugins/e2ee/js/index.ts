import sodium from './lib/libsodium/libsodium-wrappers.mjs'
import { addPublicKey } from './3y3.ts'
import { getModules } from '@valenced/modules/finders'
import { withProps } from '@valenced/modules/finders/filters'
import { before } from '@valenced/patcher'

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

    async start({ jsonStorage, cleanup }) {
        await sodium.ready

        const settings = await jsonStorage.get()

        if (!settings.encryptionPrivateKey || !settings.encryptionPublicKey) {
            const keys = sodium.crypto_box_keypair()

            await jsonStorage.set({
                encryptionPublicKey: sodium.to_base64(keys.publicKey),
                encryptionPrivateKey: sodium.to_base64(keys.privateKey)
            })
        }

        cleanup(
            getModules(
                withProps<any>('sendMessage', 'revealMessage'),
                mod => {
                    cleanup(
                        before(mod, 'sendMessage', args => {
                            const msg = args[1]

                            if (msg?.content) {
                                args[1] = {
                                    ...msg,
                                    content: addPublicKey(msg.content, settings.encryptionPublicKey)
                                }
                            }

                            return args
                        })
                    )
                },
                { max: 1 }
            )
        )
    }
})