'use strict'

const { once } = require('events')
const { text } = require('stream/consumers')
const test = require('ava')

const { create } = require('..')

const PRINT_ARGV = 'process.stdout.write(JSON.stringify(process.argv.slice(1)))'

const SUBPROCESS_MEMBERS = [
  'addListener',
  'connected',
  'emit',
  'eventNames',
  'exitCode',
  'getMaxListeners',
  'kill',
  'killed',
  'listenerCount',
  'listeners',
  'off',
  'on',
  'once',
  'pid',
  'prependListener',
  'prependOnceListener',
  'rawListeners',
  'ref',
  'removeAllListeners',
  'removeListener',
  'setMaxListeners',
  'signalCode',
  'spawnargs',
  'spawnfile',
  'stderr',
  'stdin',
  'stdio',
  'stdout',
  'unref'
]

test('access to subprocess object', async t => {
  const url = 'https://example.com/watch?v=1'
  const subprocess = create(process.execPath).exec(url, { eval: PRINT_ARGV })

  t.deepEqual(
    SUBPROCESS_MEMBERS.filter(member => !(member in subprocess)),
    []
  )
  t.is(typeof subprocess.then, 'function')
  t.true(Number.isInteger(subprocess.pid))

  const [stdout, stderr, closed, result] = await Promise.all([
    text(subprocess.stdout),
    text(subprocess.stderr),
    once(subprocess, 'close'),
    subprocess
  ])

  t.deepEqual(JSON.parse(stdout), [url])
  t.is(stderr, '')
  t.deepEqual(closed, [0, null])
  t.is(result.exitCode, 0)
})
