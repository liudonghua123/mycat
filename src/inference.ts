export interface InferredType {
    language: string
    parser: string
}

export function inferLanguage(content: string, filename?: string): InferredType | null {
    const trimmed = content.trimStart()

    // 1. Check for Shebang
    if (content.startsWith('#!')) {
        const firstLine = content.split('\n')[0]
        if (firstLine) {
            if (firstLine.includes('node') || firstLine.includes('bun')) return { language: 'javascript', parser: 'babel' }
            if (firstLine.includes('python')) return { language: 'python', parser: 'babel' } // Prettier doesn't format python, but highlighter works
            if (firstLine.includes('bash') || firstLine.includes('sh')) return { language: 'bash', parser: 'babel' } // Prettier doesn't support bash native either
        }
    }

    // 2. Check for XML/HTML
    if (trimmed.startsWith('<')) {
        if (trimmed.toLowerCase().startsWith('<!doctype html') || trimmed.toLowerCase().startsWith('<html')) {
            return { language: 'html', parser: 'html' }
        }
        if (trimmed.startsWith('<?xml')) {
            return { language: 'xml', parser: 'html' } // Use html parser for xml often works or just highlight
        }
        // Generic XML-like
        // A bit risky for things like `<T>(...)` in TS, but usually TS starts with imports.
        // Let's be safer: check tag validity regex? Too complex.
        // Assume if it starts with <tag... it might be html/xml.
        if (/^<[a-zA-Z0-9_\-]+/.test(trimmed)) {
            return { language: 'html', parser: 'html' }
        }
    }

    // 3. Check for JSON
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
            JSON.parse(content)
            return { language: 'json', parser: 'json' }
        } catch (e) {
            // Might be JSONC or just partial.
            // If it looks like JSON strongly?
        }
    }

    // 4. Code Patterns
    if (trimmed.includes('import ') && (trimmed.includes('from') || trimmed.includes('require('))) {
        return { language: 'javascript', parser: 'babel' }
    }
    if (trimmed.includes('function ') || trimmed.includes('const ') || trimmed.includes('let ') || trimmed.includes('=>')) {
        return { language: 'javascript', parser: 'babel' }
    }
    if (trimmed.includes('def ') && trimmed.includes(':')) {
        return { language: 'python', parser: 'babel' } // Again, no formatter, but lang ok
    }
    if (trimmed.startsWith('# ') || trimmed.includes('## ')) {
        return { language: 'markdown', parser: 'markdown' }
    }

    return null
}
