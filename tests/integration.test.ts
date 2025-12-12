import { describe, test, expect } from 'bun:test'
import { spawn } from 'bun'
import { join } from 'node:path'
import { unlink, readFile, exists } from 'node:fs/promises'

const CLI_PATH = join(import.meta.dir, '../src/bin.ts')
const FIXTURES_DIR = join(import.meta.dir, 'fixtures')

// Regex to match ANSI escape codes
const ANSI_REGEX =
    /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g

function stripAnsi(str: string) {
    return str.replace(ANSI_REGEX, '')
}

async function runMyCat(args: string[], stdin?: string) {
    const proc = spawn([process.execPath, 'run', CLI_PATH, ...args], {
        stdin: stdin ? 'pipe' : 'ignore',
        stdout: 'pipe',
        stderr: 'pipe',
        env: { ...process.env, FORCE_COLOR: '3' },
    })

    if (stdin) {
        proc.stdin.write(stdin)
        proc.stdin.close()
    }

    const stdout = await new Response(proc.stdout).text()
    const stderr = await new Response(proc.stderr).text()
    const exitCode = await proc.exited

    if (exitCode !== 0 || stderr.includes('[DEBUG]'))
        console.error('STDERR:', stderr)

    return { stdout, stderr, exitCode }
}

describe('MyCat Integration Tests', () => {
    test('File Input: Formats and Highlights JS', async () => {
        const { stdout, exitCode } = await runMyCat([
            join(FIXTURES_DIR, 'sample.js'),
        ])
        expect(exitCode).toBe(0)
        // Verify ANSI is present
        expect(stdout).toMatch(ANSI_REGEX)
        // Verify content (stripped)
        const clean = stripAnsi(stdout)
        expect(clean).toContain('hello')
        expect(clean).toContain('console.log')
    })

    test('Stdin Input: Formats and Highlights HTML', async () => {
        const input = '<div><p>hello</p></div>'
        const { stdout, exitCode } = await runMyCat(['--parser', 'html'], input)
        expect(exitCode).toBe(0)

        expect(stdout).toMatch(ANSI_REGEX)
        const clean = stripAnsi(stdout)
        expect(clean).toContain('<div>')
        expect(clean).toContain('<p>')
    })

    test('File Output: functionality', async () => {
        const outFile = join(FIXTURES_DIR, 'output.js')
        if (await exists(outFile)) await unlink(outFile)

        const { exitCode } = await runMyCat([
            join(FIXTURES_DIR, 'sample.js'),
            '-o',
            outFile,
        ])
        expect(exitCode).toBe(0)

        const content = await readFile(outFile, 'utf8')
        expect(content).toContain('console.log')
        // File output should NOT have ANSI
        expect(content).not.toMatch(ANSI_REGEX)

        await unlink(outFile)
    })

    test('Flag: --no-format', async () => {
        const ugly = 'function   fn ( ) { return 1;}'
        const { stdout } = await runMyCat(
            ['--no-format', '--parser', 'babel'],
            ugly
        )

        expect(stdout).toMatch(ANSI_REGEX)
        const clean = stripAnsi(stdout)
        // Should still contain the ugly whitespace
        expect(clean).toContain('   fn ( )')
    })

    test('Flag: --no-highlight', async () => {
        const { stdout } = await runMyCat([
            join(FIXTURES_DIR, 'sample.js'),
            '--no-highlight',
        ])
        expect(stdout).not.toMatch(ANSI_REGEX)
        // Should still be formatted
        expect(stdout).toContain('console.log')
    })

    test('Specific Language Override', async () => {
        const { stdout } = await runMyCat([
            join(FIXTURES_DIR, 'sample.css'),
            '--language',
            'css',
        ])

        expect(stdout).toMatch(ANSI_REGEX)
        const clean = stripAnsi(stdout)
        expect(clean).toContain('color: red')
    })

    const languages = [
        { file: 'sample.html', check: 'doctype' },
        { file: 'sample.py', check: 'def greet' },
        { file: 'sample.md', check: '# Sample Markdown' },
        { file: 'sample.json', check: '"name": "mycat"' }
    ]

    for (const lang of languages) {
        test(`Language Support: ${lang.file}`, async () => {
            const { stdout, exitCode } = await runMyCat([join(FIXTURES_DIR, lang.file)])
            expect(exitCode).toBe(0)
            expect(stdout).toMatch(ANSI_REGEX)
            const clean = stripAnsi(stdout)
            expect(clean).toContain(lang.check)
        })
    }

    test('Inference: JSON from Stdin', async () => {
        const input = '{"inferred": true}'
        const { stdout } = await runMyCat([], input)
        expect(stdout).toMatch(ANSI_REGEX)
        // Highlighting for key "inferred" should be present (color codes)
        const clean = stripAnsi(stdout)
        expect(clean).toContain('"inferred"')
    })

    test('Inference: HTML from Stdin', async () => {
        const input = '<!DOCTYPE html><html></html>'
        const { stdout } = await runMyCat([], input)
        expect(stdout).toMatch(ANSI_REGEX)
        // HTML highlight should be detected
    })
})
