// Run one isolated reproduction against the checked-out editor and Chrome harness.
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const root = path.resolve(__dirname, '../../../..');
const mode = process.argv[2];
if (!['decision', 'combined', 'handler', 'mixed'].includes(mode)) {
  throw Error('Use decision, combined, handler or mixed');
}
const files = [];
const prefix = 'julie-' + randomUUID();
function temporary(folder, suffix, content) {
  const file = path.join(root, 'tests', folder, prefix + suffix);
  fs.writeFileSync(file, content, {flag: 'wx'});
  files.push(file);
  return file;
}
const read = file => fs.readFileSync(file, 'utf8');
const browser = file => read(path.join(root, 'tests/browser', file));
function insert(source, token, replacement) {
  if (source.split(token).length !== 2) throw Error('Check browser harness compatibility: ' + token);
  return source.replace(token, () => replacement);
}
try {
  let args;
  if (mode === 'decision') {
    const test = temporary('activity', '.test.js', read(path.join(__dirname, 'decision.spec.txt')));
    args = ['node_modules/vitest/vitest.mjs', 'run', path.relative(root, test).split(path.sep).join('/')];
  } else {
    let scenario = read(path.join(__dirname, mode + '.snippet.js'));
    if (mode === 'handler') {
      const helper = insert(browser('activity-action-semantics.cjs'), "'activityData', 'activitySemantic'",
        "'activityHandlers','activityData', 'activitySemantic'");
      temporary('browser', '-helper.cjs', helper);
      scenario = insert(scenario, './julie-handler-helper.cjs', './' + prefix + '-helper.cjs');
    }
    const marker = "  if (process.argv.includes('--phase4')";
    const harness = insert(browser('activity-semantic-integration.cjs'), marker, scenario + '\n' + marker);
    args = [temporary('browser', '.cjs', harness), '--julie'];
  }
  const result = spawnSync(process.execPath, args, {cwd: root, stdio: 'inherit'});
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
} finally {
  for (const file of files) fs.unlinkSync(file);
}
