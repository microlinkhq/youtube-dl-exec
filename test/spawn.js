'use strict'

const { rmSync } = require('fs')
const test = require('ava')

const { create } = require('..')
const echoArgvBinary = require('./helpers/echo-argv-binary')

test('passes url and flags as argv when the binary path has spaces', async t => {
  const { dir, binary } = echoArgvBinary()
  t.teardown(() => rmSync(dir, { recursive: true, force: true }))

  const url = 'https://example.com/watch?v=1&foo=bar'
  const { stdout, spawnfile } = await create(binary).exec(url, {
    skipDownload: true,
    output: url
  })

  t.is(spawnfile, binary)
  t.deepEqual(JSON.parse(stdout), [
    '--skip-download',
    '--output',
    url,
    '--',
    url
  ])
})

test('places an option-shaped url after -- so it stays positional', async t => {
  const { dir, binary } = echoArgvBinary()
  t.teardown(() => rmSync(dir, { recursive: true, force: true }))

  const url = '--version'
  const subprocess = create(binary).exec(url, { skipDownload: true })
  t.deepEqual(subprocess.spawnargs, [binary, '--skip-download', '--', url])

  const { stdout } = await subprocess
  t.deepEqual(JSON.parse(stdout), ['--skip-download', '--', url])
})
