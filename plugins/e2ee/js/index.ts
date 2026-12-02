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

    start({ api }) {
        const settings = api.jsonStorage.use();
        const { cleanup } = api
        
        init()

        if (!settings?.encryptionPrivateKey || !settings?.encryptionPublicKey) {
            const encryptionKeys = sodium.crypto_box_keypair();
            api.jsonStorage.set({
                encryptionPublicKey: sodium.to_base64(encryptionKeys.publicKey),
                encryptionPrivateKey: sodium.to_base64(encryptionKeys.privateKey)
            });
        }
	    
	    cleanup(
		    getModules(
		        withProps<any>('sendMessage', 'revealMessage'),
		        mod => {
		            cleanup(
		                before(mod, 'sendMessage', args => {
		                    const msg = args[1]
		                    if (msg?.content)
		                        args[1] = { ...msg, content: addPublicKey(msg.content, settings.encryptionPublicKey) }
		                    return args
		                })
		            )
		        },
		        { max: 1 }
		    )
		)
    }
})