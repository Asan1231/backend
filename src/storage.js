const fs = require('fs/promises');
const path = require('path');
const { DATA_FILE } = require('./config');

let queue = Promise.resolve();

async function readAll() {
  try {
    const content = await fs.readFile(DATA_FILE, 'utf8');
    return JSON.parse(content);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      throw err;
    }
    await writeAll([]);
    return [];
  }
}

async function writeAll(records) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(records, null, 2) + '\n', 'utf8');
  await fs.rename(tempFile, DATA_FILE);
}

// Runs read-modify-write operations one at a time, so two requests
// that arrive together cannot overwrite each other's changes.
function update(changeFn) {
  const run = queue.then(async () => {
    const records = await readAll();
    const result = await changeFn(records);
    await writeAll(records);
    return result;
  });
  queue = run.catch(() => {});
  return run;
}

module.exports = { readAll, writeAll, update };
