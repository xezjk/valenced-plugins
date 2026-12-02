export function encode3y3(text: string): string {
  return [...text].map(char => {
    const code = char.codePointAt(0)!

    return code > 0 && code < 0x7f
      ? String.fromCodePoint(code + 0xe0000)
      : char
  }).join('')
}

export function decode3y3(text: string): string {
  return [...text].map(char => {
    const code = char.codePointAt(0)!

    return code > 0xe0000 && code < 0xe007f
      ? String.fromCodePoint(code - 0xe0000)
      : char
  }).join('')
}

export function addPublicKey(content: string, publicKey: string): string {
    return content + '\u2063' + encode3y3(publicKey)
}