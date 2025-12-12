import { createHighlighter, type Highlighter } from 'shiki'
import { Chalk } from 'chalk'

// Force TrueColor (level 3) to ensure ANSI codes are generated even if piped
const chalk = new Chalk({ level: 3 })

let highlighter: Highlighter | null = null

export async function getHighlighterInstance(
    themes: string[] = ['vitesse-dark']
) {
    if (!highlighter) {
        highlighter = await createHighlighter({
            themes,
            langs: [
                'javascript',
                'typescript',
                'html',
                'css',
                'json',
                'bash',
                'markdown',
                'yaml',
                'xml',
                'python',
            ], // Preload common langs
        })
    }
    return highlighter
}

export async function highlightCode(
    code: string,
    lang: string,
    theme: string = 'vitesse-dark'
): Promise<string> {
    const h = await getHighlighterInstance([theme])

    if (!h.getLoadedLanguages().includes(lang)) {
        try {
            await h.loadLanguage(lang as any)
        } catch (e) {
            console.warn(`Language '${lang}' not found, falling back to 'txt'`)
            return code
        }
    }

    if (!h.getLoadedThemes().includes(theme)) {
        await h.loadTheme(theme as any)
    }

    const result = h.codeToTokens(code, {
        lang: lang as any,
        theme: theme as any,
    })

    return result.tokens
        .map((line) =>
            line
                .map((token) => {
                    if (token.color) {
                        return chalk.hex(token.color)(token.content)
                    }
                    return token.content
                })
                .join('')
        )
        .join('\n')
}
