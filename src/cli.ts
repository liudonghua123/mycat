import { Command } from 'commander'
import { readStdin, readFileContent } from './io'
import { formatCode } from './formatter'
import { highlightCode } from './highlighter'
import { loadConfig } from './config'
import { inferLanguage } from './inference'
import { writeFile } from 'node:fs/promises'
import chalk from 'chalk'
import path from 'node:path'

// Get version using require or import (Bun can import json)
// import packageJson from '../package.json' // This might need assertion in some ts configs, or just hardcode/read file.

export async function run() {
  const program = new Command()
  const config = await loadConfig()

  program
    .name('mycat')
    .description('CLI tool to format and highlight code')
    .version('1.0.0') // TODO: Read from package.json
    .argument('[files...]', 'Files to process')
    .option(
      '-p, --parser <parser>',
      'Prettier parser to use (e.g. babel, html, css)'
    )
    .option(
      '-t, --theme <theme>',
      'Shiki theme to use',
      config.theme || 'vitesse-dark'
    )
    .option(
      '-l, --language <lang>',
      'Language for syntax highlighting (forced)'
    )
    .option('-o, --output <file>', 'Output to file instead of stdout')
    .option('--no-format', 'Disable formatting', config.format !== false)
    .option(
      '--no-highlight',
      'Disable highlighting',
      config.highlight !== false
    )
    .action(async (files, options) => {
      try {
        const inputs = []

        if (files.length > 0) {
          for (const file of files) {
            inputs.push({
              content: await readFileContent(file),
              filename: file,
              language: options.language,
            })
          }
        } else {
          // Read from stdin
          const content = await readStdin()
          inputs.push({
            content,
            filename: undefined,
            language: options.language,
          })
        }

        for (const input of inputs) {
          let output = input.content

          // Inference from content if needed
          let parserToUse = options.parser
          let langToUse = options.language

          if (!parserToUse && !langToUse && !input.filename) {
            const inferred = inferLanguage(output)
            if (inferred) {
              parserToUse = inferred.parser
              langToUse = inferred.language
            }
          }

          // 1. Format
          if (options.format) {
            try {
              output = await formatCode(output, input.filename, {
                parser: parserToUse,
                ...config.prettier,
              })
            } catch (e: any) {
              console.warn(
                chalk.yellow(
                  `Warning: Formatting failed for ${input.filename || 'stdin'}: ${e.message}`
                )
              )
              // Continue with unformatted code
            }
          }

          // 2. Highlight
          const shouldHighlight = options.highlight && !options.output

          if (shouldHighlight) {
            // Infer language
            let lang = langToUse

            if (!lang && input.filename) {
              const ext = path.extname(input.filename).slice(1)
              lang = ext
            }

            if (!lang && parserToUse) {
              // map parser to lang?
              const map: Record<string, string> = {
                babel: 'javascript',
                'babel-ts': 'typescript',
                typescript: 'typescript',
                json: 'json',
                css: 'css',
                html: 'html',
                markdown: 'markdown',
                yaml: 'yaml',
              }
              lang = map[parserToUse] || parserToUse
            }

            if (lang) {
              output = await highlightCode(output, lang, options.theme)
            }
          }

          // 3. Output
          if (options.output) {
            await writeFile(options.output, output)
          } else {
            console.log(output)
          }
        }
      } catch (error: any) {
        console.error(chalk.red(`Error: ${error.message}`))
        process.exit(1)
      }
    })

  program.parse()
}
