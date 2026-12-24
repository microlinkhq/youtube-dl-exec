'use strict'

const { chmodSync, copyFileSync, mkdtempSync, writeFileSync } = require('fs')
const { tmpdir } = require('os')
const path = require('path')

const echoArgvBinary = () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'yt dl-'))
  const script = path.join(dir, 'echo-args.js')
  writeFileSync(
    script,
    'process.stdout.write(JSON.stringify(process.argv.slice(2)))\n'
  )

  if (process.platform === 'win32') {
    const node = path.join(dir, path.basename(process.execPath))
    const binary = path.join(dir, 'yt-dlp.cmd')
    copyFileSync(process.execPath, node)
    writeFileSync(binary, `@echo off\r\n"${node}" "${script}" %*\r\n`)
    return { dir, binary }
  }

  const binary = path.join(dir, 'yt-dlp')
  writeFileSync(
    binary,
    `#!${process.execPath}\nprocess.stdout.write(JSON.stringify(process.argv.slice(2)))\n`
  )
  chmodSync(binary, 0o755)
  return { dir, binary }
}

module.exports = echoArgvBinary
