// A small toolkit used by a release dashboard: CLI flags, version checks,
// settings merge, a health endpoint and a live-update socket.
const _ = require('lodash');
const semver = require('semver');
const minimist = require('minimist');
const express = require('express');
const WebSocket = require('ws');

function parseFlags(argv) {
  const flags = minimist(argv, { boolean: ['dry-run'], default: { env: 'staging' } });
  return { env: flags.env, dryRun: flags['dry-run'], rest: flags._ };
}

function nextRelease(current, kind) {
  if (!semver.valid(current)) throw new Error(`not a version: ${current}`);
  return semver.inc(current, kind);
}

const isCompatible = (version, range) => semver.satisfies(version, range);

function mergeSettings(defaults, overrides) {
  return _.merge({}, defaults, overrides);
}

function createApp(info) {
  const app = express();
  app.get('/health', (req, res) => res.json({ ok: true, version: info.version }));
  return app;
}

function createLiveServer(server) {
  const wss = new WebSocket.Server({ server });
  wss.on('connection', (socket) => socket.send(JSON.stringify({ type: 'hello' })));
  return wss;
}

module.exports = { parseFlags, nextRelease, isCompatible, mergeSettings, createApp, createLiveServer };
