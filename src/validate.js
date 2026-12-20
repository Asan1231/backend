const { FIELDS } = require('./config');

// Returns an error message for one field, or null if the value is valid.
function checkField(name, value, rule) {
  switch (rule.type) {
    case 'string':
      if (typeof value !== 'string') return `${name} must be a string`;
      if (value.trim() === '') return `${name} must not be empty`;
      return null;
    case 'number':
      if (typeof value !== 'number' || !Number.isFinite(value)) return `${name} must be a number`;
      if (rule.min !== undefined && value < rule.min) return `${name} must be >= ${rule.min}`;
      return null;
    case 'boolean':
      if (typeof value !== 'boolean') return `${name} must be a boolean`;
      return null;
    default:
      throw new Error(`Unknown rule type "${rule.type}" for field ${name}`);
  }
}

// Checks a request body against FIELDS.
// partial = false (POST, PUT): every required field must be present.
// partial = true (PATCH): only the fields that were sent are checked.
// Returns the list of problems and an object with only the allowed fields.
function validate(body, { partial = false } = {}) {
  const errors = [];
  const value = {};

  for (const [name, rule] of Object.entries(FIELDS)) {
    if (!(name in body)) {
      if (rule.required && !partial) {
        errors.push(`${name} is required`);
      }
      continue;
    }

    const error = checkField(name, body[name], rule);
    if (error) {
      errors.push(error);
    } else {
      value[name] = typeof body[name] === 'string' ? body[name].trim() : body[name];
    }
  }

  const sentAnyField = Object.keys(FIELDS).some((name) => name in body);
  if (partial && !sentAnyField) {
    errors.push(`body must contain at least one of: ${Object.keys(FIELDS).join(', ')}`);
  }

  return { errors, value };
}

module.exports = { validate };
