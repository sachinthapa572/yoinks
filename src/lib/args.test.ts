import assert from 'node:assert/strict'
import test from 'node:test'
import {parseArgs} from './args.js'
import {isThemeMode, nextThemeMode, themeFor} from '../theme.js'

test('parses a url and a spaced theme option without confusing the value for the url', () => {
  assert.deepEqual(parseArgs(['--theme', 'light', 'https://example.com/video']), {
    help: false,
    version: false,
    themeMode: 'light',
    initialUrl: 'https://example.com/video',
  })
})

test('parses an equals-style theme option after the url', () => {
  assert.deepEqual(parseArgs(['https://example.com/video', '--theme=dark']), {
    help: false,
    version: false,
    themeMode: 'dark',
    initialUrl: 'https://example.com/video',
  })
})

test('rejects missing, invalid, and unknown options', () => {
  assert.match(parseArgs(['--theme']).error ?? '', /needs a value/)
  assert.match(parseArgs(['--theme', 'sepia']).error ?? '', /unknown theme/)
  assert.match(parseArgs(['--wat']).error ?? '', /unknown option/)
  assert.match(parseArgs(['one', 'two']).error ?? '', /single url/)
  assert.match(parseArgs(['-o']).error ?? '', /needs a directory/)
  assert.match(parseArgs(['--out-dir']).error ?? '', /needs a directory/)
})

test('parses -o with a spaced value', () => {
  assert.deepEqual(parseArgs(['-o', '/tmp/videos', 'https://example.com/video']), {
    help: false,
    version: false,
    outDir: '/tmp/videos',
    initialUrl: 'https://example.com/video',
  })
})

test('parses --out-dir with a spaced value', () => {
  assert.deepEqual(parseArgs(['--out-dir', './downloads', 'https://example.com/video']), {
    help: false,
    version: false,
    outDir: './downloads',
    initialUrl: 'https://example.com/video',
  })
})

test('parses --out-dir= with equals syntax', () => {
  assert.deepEqual(parseArgs(['https://example.com/video', '--out-dir=/home/user/vids']), {
    help: false,
    version: false,
    outDir: '/home/user/vids',
    initialUrl: 'https://example.com/video',
  })
})

test('combines -o with --theme', () => {
  assert.deepEqual(parseArgs(['-o', './out', '--theme', 'dark', 'https://example.com/video']), {
    help: false,
    version: false,
    outDir: './out',
    themeMode: 'dark',
    initialUrl: 'https://example.com/video',
  })
})

test('recognizes only supported modes and cycles through all of them', () => {
  assert.equal(isThemeMode('auto'), true)
  assert.equal(isThemeMode('light'), true)
  assert.equal(isThemeMode('dark'), true)
  assert.equal(isThemeMode('sepia'), false)
  assert.equal(nextThemeMode('auto'), 'light')
  assert.equal(nextThemeMode('light'), 'dark')
  assert.equal(nextThemeMode('dark'), 'auto')
})

test('auto delegates to terminal colors while forced modes own the full surface', () => {
  assert.deepEqual(themeFor('auto'), {
    mode: 'auto',
    primary: undefined,
    gray: undefined,
    dark: undefined,
    background: undefined,
    dimSecondary: true,
    inverseButton: true,
  })

  assert.equal(themeFor('light').background, '#ffffff')
  assert.equal(themeFor('light').primary, '#18181b')
  assert.equal(themeFor('dark').background, '#18181b')
  assert.equal(themeFor('dark').primary, '#ffffff')
})
