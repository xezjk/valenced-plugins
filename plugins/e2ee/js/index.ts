import { crypto_box_keypair } from './lib/noble-sodium/dist/wrappers.js'
import { addPublicKey } from './3y3'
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
        const settings = await jsonStorage.get()

        let publicKey = settings.encryptionPublicKey

        if (!settings.encryptionPrivateKey || !publicKey) {
            const keys = crypto_box_keypair('base64')

            publicKey = keys.publicKey

            await jsonStorage.set({
                encryptionPublicKey: keys.publicKey,
                encryptionPrivateKey: keys.privateKey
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
                                    content: addPublicKey(msg.content, publicKey)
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