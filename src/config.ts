import { lilconfig } from 'lilconfig'
import type { Options } from 'prettier'

export interface MycatConfig {
  prettier?: Options
  theme?: string
  language?: string
  format?: boolean
  highlight?: boolean
}

export async function loadConfig(): Promise<MycatConfig> {
  const result = await lilconfig('mycat').search()
  if (result) {
    return result.config
  }
  return {}
}
