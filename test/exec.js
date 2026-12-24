'use strict'

const { rmSync } = require('fs')
const { text } = require('stream/consumers')
const test = require('ava')

const { create } = require('..')
const echoArgvBinary = require('./helpers/echo-argv-binary')

test('access to subprocess object', async t => {
  const { dir, binary } = echoArgvBinary()
  t.teardown(() => rmSync(dir, { recursive: true, force: true }))

  const url = 'https://example.com/watch?v=1'
  const subprocess = create(binary).exec(url, { dumpSingleJson: true })

  t.true(Number.isInteger(subprocess.pid))
  t.is(typeof subprocess.kill, 'function')

  const [stdout, stderr, result] = await Promise.all([
    text(subprocess.stdout),
    text(subprocess.stderr),
    subprocess
  ])

  t.deepEqual(JSON.parse(stdout), ['--dump-single-json', '--', url])
  t.is(stderr, '')
  t.is(result.exitCode, 0)
})
