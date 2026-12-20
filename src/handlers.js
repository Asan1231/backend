const crypto = require('crypto');
const storage = require('./storage');
const { validate } = require('./validate');
const { STUDENT, RESOURCE } = require('./config');
const { HttpError, sendJson, sendNoContent, parseJsonBody } = require('./utils');

function notFound(id) {
  return new HttpError(404, `${RESOURCE.singular} with id ${id} not found`);
}

function findIndexOrThrow(records, id) {
  const index = records.findIndex((record) => record.id === id);
  if (index === -1) {
    throw notFound(id);
  }
  return index;
}

async function ensureExists(id) {
  const records = await storage.readAll();
  findIndexOrThrow(records, id);
}

async function readValidBody(req, options) {
  const body = await parseJsonBody(req);
  const { errors, value } = validate(body, options);
  if (errors.length > 0) {
    throw new HttpError(400, 'Validation failed', errors);
  }
  return value;
}

function getInfo(req, res) {
  const base = RESOURCE.basePath;
  sendJson(res, 200, {
    data: {
      student: STUDENT.fullName,
      group: STUDENT.group,
      variant: STUDENT.variant,
      resource: RESOURCE.name,
      endpoints: [
        'GET /',
        `GET ${base}`,
        `GET ${base}?${RESOURCE.filterField}=<value>`,
        `GET ${base}/:id`,
        `POST ${base}`,
        `PUT ${base}/:id`,
        `PATCH ${base}/:id`,
        `DELETE ${base}/:id`,
      ],
    },
  });
}

async function listRecords(req, res, { query }) {
  const records = await storage.readAll();
  const filterValue = query.get(RESOURCE.filterField);

  const result =
    filterValue === null
      ? records
      : records.filter(
          (record) =>
            String(record[RESOURCE.filterField] ?? '').toLowerCase() === filterValue.toLowerCase()
        );

  sendJson(res, 200, { count: result.length, data: result });
}

async function getRecord(req, res, { params }) {
  const records = await storage.readAll();
  const record = records[findIndexOrThrow(records, params.id)];
  sendJson(res, 200, { data: record });
}

async function createRecord(req, res) {
  const fields = await readValidBody(req, { partial: false });
  const now = new Date().toISOString();
  const record = { id: crypto.randomUUID(), ...fields, createdAt: now, updatedAt: now };

  await storage.update((records) => {
    records.push(record);
  });

  sendJson(res, 201, { data: record }, { Location: `${RESOURCE.basePath}/${record.id}` });
}

async function replaceRecord(req, res, { params }) {
  await ensureExists(params.id);
  const fields = await readValidBody(req, { partial: false });

  const record = await storage.update((records) => {
    const index = findIndexOrThrow(records, params.id);
    const { id, createdAt } = records[index];
    records[index] = { id, ...fields, createdAt, updatedAt: new Date().toISOString() };
    return records[index];
  });

  sendJson(res, 200, { data: record });
}

async function patchRecord(req, res, { params }) {
  await ensureExists(params.id);
  const fields = await readValidBody(req, { partial: true });

  const record = await storage.update((records) => {
    const index = findIndexOrThrow(records, params.id);
    records[index] = { ...records[index], ...fields, updatedAt: new Date().toISOString() };
    return records[index];
  });

  sendJson(res, 200, { data: record });
}

async function deleteRecord(req, res, { params }) {
  await storage.update((records) => {
    const index = findIndexOrThrow(records, params.id);
    records.splice(index, 1);
  });

  sendNoContent(res);
}

module.exports = {
  getInfo,
  listRecords,
  getRecord,
  createRecord,
  replaceRecord,
  patchRecord,
  deleteRecord,
};
