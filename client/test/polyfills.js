// jsdom does not provide TextEncoder, which React Router needs at import time
const { TextDecoder, TextEncoder } = require('node:util');

Object.assign(global, { TextDecoder, TextEncoder });
