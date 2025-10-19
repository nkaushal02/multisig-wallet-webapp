// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Provide TextEncoder in Jest/node environments where it's not available.
if (typeof global.TextEncoder === 'undefined') {
	// Node v11+ has util.TextEncoder
	try {
		// eslint-disable-next-line global-require
		const { TextEncoder } = require('util');
		global.TextEncoder = TextEncoder;
	} catch (e) {
		// Last resort: tiny polyfill (works for simple UTF-8 encoding needs in tests)
		global.TextEncoder = class TextEncoder {
			encode(s) { return Buffer.from(String(s), 'utf8'); }
		};
	}
	}
