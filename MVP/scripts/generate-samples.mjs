// Gera os documentos de exemplo (fictícios) em public/samples/ a partir de
// src/services/api/mock/fixtures.js.
//
//   node scripts/generate-samples.mjs
//
// PDFs: escritos à mão (PDF 1.4, uma página, Helvetica), sem dependências.
// Imagens (PNG/JPEG): o PDF é convertido com `sips`, que só existe em macOS. Noutros sistemas
// as imagens já versionadas no repositório mantêm-se.

import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SAMPLE_DOCUMENTS, SAMPLE_NOTICE } from '../src/services/api/mock/fixtures.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'public', 'samples')

// WinAnsiEncoding: latin1 cobre os acentos portugueses; o € e o · precisam de mapeamento
const WIN_ANSI = { '€': 0x80, '·': 0xb7, '–': 0x96, '—': 0x97 }

function encodeText(text) {
  const bytes = []
  for (const char of text) {
    const code = WIN_ANSI[char] ?? char.codePointAt(0)
    if (code > 0xff) throw new Error(`Carácter fora de WinAnsi: ${char}`)
    // escapar ( ) \ e bytes não ASCII em octal dentro de strings literais PDF
    if (char === '(' || char === ')' || char === '\\') bytes.push(`\\${char}`)
    else if (code < 0x20 || code > 0x7e) bytes.push(`\\${code.toString(8).padStart(3, '0')}`)
    else bytes.push(char)
  }
  return bytes.join('')
}

function pdfDocument(lines) {
  const content = [
    'BT',
    '/F1 9 Tf 0.55 0.1 0.1 rg 56 800 Td',
    `(${encodeText(SAMPLE_NOTICE)}) Tj`,
    'ET',
    'BT',
    '/F2 18 Tf 0.04 0.11 0.19 rg 56 750 Td',
    `(${encodeText(lines[0])}) Tj`,
    '/F1 12 Tf 0 -30 Td',
    ...lines.slice(1).flatMap((line) => [`(${encodeText(line)}) Tj`, '0 -20 Td']),
    'ET',
    // linha separadora
    '0.75 0.78 0.82 RG 1 w 56 735 m 539 735 l S',
  ].join('\n')

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R ' +
      '/Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
    `<< /Length ${Buffer.byteLength(content, 'latin1')} >>\nstream\n${content}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>',
  ]

  let pdf = '%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'
  const offsets = []
  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf, 'latin1'))
    pdf += `${index + 1} 0 obj\n${body}\nendobj\n`
  })
  const xref = Buffer.byteLength(pdf, 'latin1')
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  pdf += offsets.map((offset) => `${String(offset).padStart(10, '0')} 00000 n \n`).join('')
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(pdf, 'latin1')
}

function hasSips() {
  try {
    execFileSync('sips', ['--help'], { stdio: 'ignore' })
    return true
  } catch {
    return false
  }
}

mkdirSync(outDir, { recursive: true })
const tmp = mkdtempSync(join(tmpdir(), 'payperless-samples-'))
const canConvert = hasSips()

try {
  for (const sample of SAMPLE_DOCUMENTS) {
    const pdf = pdfDocument(sample.lines)
    const target = join(outDir, sample.name)

    if (sample.mimeType === 'application/pdf') {
      writeFileSync(target, pdf)
      console.log(`✓ ${sample.name}`)
      continue
    }

    if (!canConvert) {
      console.warn(`… ${sample.name}: sem sips (macOS), mantém-se a imagem existente`)
      continue
    }
    const source = join(tmp, `${sample.name}.pdf`)
    writeFileSync(source, pdf)
    const format = sample.mimeType === 'image/png' ? 'png' : 'jpeg'
    const args = ['-s', 'format', format, '-Z', '1100']
    if (format === 'jpeg') args.push('-s', 'formatOptions', '25') // baixa qualidade: "ilegível"
    execFileSync('sips', [...args, source, '--out', target], { stdio: 'ignore' })
    console.log(`✓ ${sample.name}`)
  }
} finally {
  rmSync(tmp, { recursive: true, force: true })
}
