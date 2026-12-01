import { describe, expect, it } from 'vitest'
import { formatFileSize, mimeFromName, validateFile } from './fileValidation'

const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34] // %PDF-1.4
const JPEG = [0xff, 0xd8, 0xff, 0xe0, 0, 0x10]
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0]

function file(bytes, name, type) {
  return new File([new Uint8Array(bytes)], name, { type })
}

describe('validateFile (RF05, RF06)', () => {
  it.each([
    [PDF, 'fatura.pdf', 'application/pdf'],
    [JPEG, 'talao.jpg', 'image/jpeg'],
    [JPEG, 'TALAO.JPEG', 'image/jpeg'],
    [PNG, 'recibo.png', 'image/png'],
    [PDF, 'sem-mime.pdf', ''], // alguns sistemas não preenchem o MIME
  ])('aceita %#: %s', async (bytes, name, type) => {
    const result = await validateFile(file(bytes, name, type))
    expect(result).toMatchObject({ ok: true })
  })

  it('devolve o MIME a partir da extensão', async () => {
    expect(await validateFile(file(PDF, 'x.pdf', ''))).toEqual({
      ok: true,
      mimeType: 'application/pdf',
    })
  })

  it('rejeita formatos não suportados com 415', async () => {
    const result = await validateFile(file([0x47, 0x49, 0x46], 'a.gif', 'image/gif'))
    expect(result).toMatchObject({ ok: false, reason: 'unsupported', status: 415 })
    expect(result.message).toBe('Formato não suportado. Use PDF, JPEG ou PNG.')
  })

  it('rejeita MIME que não bate com a extensão', async () => {
    const result = await validateFile(file(PDF, 'fatura.pdf', 'image/png'))
    expect(result).toMatchObject({ ok: false, reason: 'unsupported' })
  })

  it('rejeita conteúdo que não corresponde à extensão (assinatura)', async () => {
    const fake = file([0x4d, 0x5a, 0x90, 0x00], 'fatura.pdf', 'application/pdf') // executável
    const result = await validateFile(fake)
    expect(result).toMatchObject({ ok: false, reason: 'mismatch', status: 415 })
  })

  it('rejeita ficheiros vazios', async () => {
    const result = await validateFile(file([], 'vazio.pdf', 'application/pdf'))
    expect(result).toMatchObject({ ok: false, reason: 'empty', status: 400 })
  })

  it('rejeita ficheiros acima de 10 MB com 413', async () => {
    const big = new File([new Uint8Array(10 * 1024 * 1024 + 1)], 'grande.pdf', {
      type: 'application/pdf',
    })
    const result = await validateFile(big)
    expect(result).toMatchObject({ ok: false, reason: 'too_large', status: 413 })
  })

  it('aceita exatamente 10 MB', async () => {
    const bytes = new Uint8Array(10 * 1024 * 1024)
    bytes.set(PDF)
    const result = await validateFile(new File([bytes], 'limite.pdf', { type: 'application/pdf' }))
    expect(result.ok).toBe(true)
  })
})

describe('mimeFromName', () => {
  it('reconhece as extensões aceites', () => {
    expect(mimeFromName('a.PDF')).toBe('application/pdf')
    expect(mimeFromName('a.jpeg')).toBe('image/jpeg')
    expect(mimeFromName('a.png')).toBe('image/png')
    expect(mimeFromName('a.tiff')).toBeUndefined()
    expect(mimeFromName('sem-extensao')).toBeUndefined()
  })
})

describe('formatFileSize', () => {
  const plain = (text) => text.replace(/\s/g, ' ')
  it('mostra B, KB e MB em pt-PT', () => {
    expect(formatFileSize(512)).toBe('512 B')
    expect(plain(formatFileSize(182340))).toBe('178 KB')
    expect(plain(formatFileSize(1.5 * 1024 * 1024))).toBe('1,5 MB')
  })
})
