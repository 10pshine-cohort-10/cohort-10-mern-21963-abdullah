/* global FileReader */
// jsdom does not provide TextEncoder, which React Router needs at import time
const { TextDecoder, TextEncoder } = require('node:util');

Object.assign(global, { TextDecoder, TextEncoder });

// jsdom's Blob has no text(), which every supported browser provides
Blob.prototype.text ??= function text() {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsText(this);
  });
};
