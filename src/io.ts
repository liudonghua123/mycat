import { readFile } from 'node:fs/promises'
import { stdin } from 'node:process'

export async function readStdin(): Promise<string> {
  const chunks = []
  for await (const chunk of stdin) {
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString('utf8')
}

export async function readFileContent(filepath: string): Promise<string> {
  return await readFile(filepath, 'utf8')
}
