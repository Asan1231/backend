const path = require('path');

const PORT = Number(process.env.PORT) || 3000;

const STUDENT = {
  fullName: 'Assan Dairabayev',
  group: 'SE-2533',
  variant: 4,
};

const RESOURCE = {
  name: 'products',
  singular: 'Product',
  basePath: '/api/products',
  filterField: 'category',
};

// Validation rules for the variant's fields. Fields not listed here are ignored.
const FIELDS = {
  name: { type: 'string', required: true },
  category: { type: 'string', required: true },
  price: { type: 'number', required: true, min: 0 },
  inStock: { type: 'boolean', required: false },
};

const DATA_FILE = path.join(__dirname, '..', 'data', `${RESOURCE.name}.json`);

module.exports = { PORT, STUDENT, RESOURCE, FIELDS, DATA_FILE };
