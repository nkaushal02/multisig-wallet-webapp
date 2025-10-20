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

// Provide a lightweight mock for react-router-dom in the Jest environment.
// This ensures tests that import components which depend on routing work in Node/Jest.
/* eslint-disable global-require */
// Use a virtual mock so Jest won't attempt to resolve the real package during setup.
jest.mock(
	'react-router-dom',
	() => {
		const React = require('react');
		return {
			BrowserRouter: ({ children }) => React.createElement(React.Fragment, null, children),
			Routes: ({ children }) => React.createElement(React.Fragment, null, children),
			Route: (props) => null,
			Link: ({ children }) => React.createElement(React.Fragment, null, children),
			NavLink: ({ children }) => React.createElement(React.Fragment, null, children),
			useNavigate: () => jest.fn(),
			useLocation: () => ({ pathname: '/' }),
			useParams: () => ({}),
		};
	},
	{ virtual: true }
);

// Provide a lightweight virtual mock for 'supra-l1-sdk' so Jest doesn't attempt to
// import the real ESM package (which can include untranspiled ESM modules like axios).
jest.mock('supra-l1-sdk', () => {
	// Minimal BCS helper used in ArgumentSerializer tests
	const BCS = {
		Serializer: class {
			constructor() {
				this.chunks = [];
			}
			writeBytes(bytes) {
				const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
				this.chunks.push(arr);
			}
			getBytes() {
				const total = this.chunks.reduce((sum, c) => sum + c.length, 0);
				const out = new Uint8Array(total);
				let offset = 0;
				for (const c of this.chunks) {
					out.set(c, offset);
					offset += c.length;
				}
				return out;
			}
		},
		serializeVector: (elems, serializer) => {
			// write length as a single zero byte for tests' simplicity
			serializer.writeBytes(new Uint8Array([elems.length]));
			for (const el of elems) {
				if (el && typeof el.toUint8Array === 'function') {
					serializer.writeBytes(el.toUint8Array());
				} else if (el instanceof Uint8Array) {
					serializer.writeBytes(el);
				}
			}
		},
		bcsSerializeU8: (n) => new Uint8Array([Number(n) & 0xff]),
		bcsSerializeU16: (n) => new Uint8Array([Number(n) & 0xff, (Number(n) >> 8) & 0xff]),
		bcsSerializeU32: (n) => new Uint8Array([Number(n) & 0xff, (Number(n) >> 8) & 0xff, (Number(n) >> 16) & 0xff, (Number(n) >> 24) & 0xff]),
		bcsSerializeUint64: (n) => {
			// naive little-endian 8-byte representation
			const bn = BigInt(n);
			const out = new Uint8Array(8);
			let v = bn;
			for (let i = 0; i < 8; i++) {
				out[i] = Number(v & 0xffn);
				v = v >> 8n;
			}
			return out;
		},
		bcsSerializeU128: (n) => new Uint8Array(16),
		bcsSerializeU256: (n) => new Uint8Array(32),
		bcsSerializeBytes: (bytes) => (bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || [])),
		bcsSerializeBool: (b) => new Uint8Array([b ? 1 : 0]),
		bcsSerializeStr: (s) => new TextEncoder().encode(String(s)),
	};

	class HexString {
		constructor(s) {
			this.s = String(s || '');
		}
		toUint8Array() {
			let hex = this.s.startsWith('0x') ? this.s.slice(2) : this.s;
			if (hex.length % 2 === 1) hex = '0' + hex;
			const out = new Uint8Array(hex.length / 2);
			for (let i = 0; i < out.length; i++) {
				out[i] = parseInt(hex.substr(i * 2, 2), 16) || 0;
			}
			return out;
		}
	}

	const TxnBuilderTypes = {
		AccountAddress: class {
			constructor(bytes) {
				this.bytes = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes || []);
			}
			toUint8Array() {
				return this.bytes;
			}
		}
	};

	return { BCS, HexString, TxnBuilderTypes };
}, { virtual: true });

// Provide a lightweight virtual mock for 'ribbit-wallet-connect' so Jest doesn't
// attempt to resolve heavy node-native dependencies (aptos clients, got, etc.).
jest.mock('ribbit-wallet-connect', () => {
	// Minimal in-test SDK stub used by wallet handlers during unit tests
	function makeSdk() {
		let walletInfo = { connected: false, walletAddress: null };

		return {
			getWalletInfo: () => walletInfo,
			connectToWallet: async (meta) => {
				// Simulate user acceptance
				walletInfo = { connected: true, walletAddress: '0xabc123', meta };
				return walletInfo;
			},
			createRawTransactionBuffer: async (payload) => {
				// Return a base64 string placeholder
				return 'raw-txn-buffer-base64';
			},
			signAndSendRawTransaction: async ({ rawTxn }) => {
				return { txHash: '0xdeadbeef' };
			},
			disconnect: async () => {
				walletInfo = { connected: false, walletAddress: null };
			},
		};
	}

	return {
		initSdk: () => makeSdk(),
	};
}, { virtual: true });
