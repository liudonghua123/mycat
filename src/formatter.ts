import { format, type Options, getFileInfo, resolveConfig } from 'prettier'

export async function formatCode(
  code: string,
  filepath?: string,
  options: Options = {}
): Promise<string> {
  let parser = options.parser

  if (!parser && filepath) {
    const fileInfo = await getFileInfo(filepath)
    parser = fileInfo.inferredParser as any
  }

  const resolvedConfig = filepath
    ? await resolveConfig(filepath)
    : await resolveConfig(process.cwd())

  return await format(code, {
    ...resolvedConfig,
    ...options,
    filepath,
    parser: parser as any,
  })
}
