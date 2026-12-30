import Ajv from 'ajv'
import schema from '../pattern.schema.json' with { type: 'json' }

export default new Ajv({ strict: true }).compile(schema)
