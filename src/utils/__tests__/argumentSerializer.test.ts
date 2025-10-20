// Basic unit tests for ArgumentSerializer
// We mock `supra-l1-sdk` to avoid depending on the full SDK at test time.

jest.mock('supra-l1-sdk', () => ({
  BCS: {
    Serializer: class {
      _buf: any;
      constructor() { this._buf = []; }
      getBytes() { return new Uint8Array([]); }
    },
    serializeVector: jest.fn((elems, serializer) => {}),
    bcsSerializeU8: jest.fn((n) => new Uint8Array([n & 0xff])),
    bcsSerializeU16: jest.fn((n) => new Uint8Array([n & 0xff])),
    bcsSerializeU32: jest.fn((n) => new Uint8Array([n & 0xff])),
    bcsSerializeUint64: jest.fn((n) => new Uint8Array([0, 0, 0, 0, 0, 0, 0, Number(n % BigInt(256))])),
    bcsSerializeU128: jest.fn((n) => new Uint8Array([0])),
    bcsSerializeU256: jest.fn((n) => new Uint8Array([0])),
    bcsSerializeBytes: jest.fn((bytes) => (bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes))),
    bcsSerializeStr: jest.fn((s) => new TextEncoder().encode(s)),
    bcsSerializeBool: jest.fn((b) => new Uint8Array([b ? 1 : 0])),
  },
  HexString: class {
    _s: any;
    constructor(s: any) { this._s = s; }
    toUint8Array() { return new TextEncoder().encode(String(this._s)); }
  },
  TxnBuilderTypes: {
    AccountAddress: class {
      _bytes: any;
      constructor(bytes: any) { this._bytes = bytes; }
      toUint8Array() { return this._bytes; }
    }
  }
}));

import { ArgumentSerializer } from '../argumentSerializer';

describe('ArgumentSerializer', () => {
  test('serializes address string to Uint8Array', () => {
    const res = ArgumentSerializer.serializeArguments(['0xabc'], 'get_wallet_info');
    expect(Array.isArray(res)).toBe(true);
  expect(ArrayBuffer.isView(res[0])).toBe(true);
  });

  test('serializes vector<address> to Uint8Array', () => {
    const addresses = ['0x1', '0x2', '0x3'];
    const res = ArgumentSerializer.serializeArguments([addresses], 'create_wallet');
    expect(Array.isArray(res)).toBe(true);
  expect(ArrayBuffer.isView(res[0])).toBe(true);
  });

  test('serializes u64 to Uint8Array', () => {
    const res = ArgumentSerializer.serializeArguments([BigInt(123)], 'confirm_transaction');
    expect(Array.isArray(res)).toBe(true);
  expect(ArrayBuffer.isView(res[1] || res[0])).toBe(true);
  });

  test('serializes vector<u8> from hex string', () => {
    const hex = '0xdeadbeef';
    const res = ArgumentSerializer.serializeArguments([hex], 'create_subscription');
    expect(Array.isArray(res)).toBe(true);
  expect(ArrayBuffer.isView(res[5] || res[0])).toBe(true);
  });
});
