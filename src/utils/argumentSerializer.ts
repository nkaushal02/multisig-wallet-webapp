/* eslint-disable no-undef */
// BigInt is a built-in JavaScript feature (ES2020+)

// Common Wallet Argument Serialization Utilities
import { BCS, HexString, TxnBuilderTypes } from 'supra-l1-sdk';

// Ensure hex strings are even-length (pad with leading zero when needed)
function normalizeHexString(input) {
    if (typeof input !== 'string') return input;
    const prefix = input.startsWith('0x') ? '0x' : '';
    let hex = prefix ? input.slice(2) : input;
    // Remove any leading whitespace
    hex = hex.trim();
    if (hex.length % 2 === 1) {
        hex = '0' + hex;
    }
    return (prefix ? '0x' : '') + hex;
}

export class ArgumentSerializer {
    /**
     * Function argument type mapping for Move functions
     */
    static getTypeMap() {
        return {
            'create_wallet': ['vector<address>', 'u64', 'u64', 'vector<u8>'],
            'initialize': ['vector<address>', 'u64'],
            'submit_transaction': ['address', 'address', 'u64', 'vector<u8>'],
            'confirm_transaction': ['address', 'u64'],
            'execute_transaction': ['address', 'u64'],
            'revoke_confirmation': ['address', 'u64'],
            'cancel_transaction': ['address', 'u64'],
            'add_owner': ['address', 'address'],
            'remove_owner': ['address', 'address'],
            'propose_change_threshold': ['address', 'u64'],
            'is_owner': ['address', 'address'],
            'propose_increase_limit': ['address', 'u64'],
            'set_fee_tier': ['address', 'u64'],
            'get_wallet_info': ['address'],
            'get_transaction': ['address', 'u64'],
            'get_confirmations': ['address', 'u64'],
            'vote_proposal': ['address', 'u64'],
            'execute_proposal': ['address', 'u64'],
            'initialize_subscriptions': ['address'],
            'create_subscription': ['address', 'address', 'u64', 'u64', 'u64', 'vector<u8>', 'bool', 'u8', 'u64', 'u64', 'u64', 'bool'],
            'approve_subscription': ['address', 'u64'],
            'execute_payment': ['address', 'u64', 'u64'], // wallet_address, subscription_id, current_price
            'pause_subscription': ['address', 'u64'],
            'resume_subscription': ['address', 'u64'],
            'cancel_subscription': ['address', 'u64'],
            'get_subscription': ['address', 'u64'],
            'get_active_subscriptions': ['address'],
            'get_all_subscriptions': ['address'],
            'get_price_feed': ['address', 'string'], // wallet_address, coin_type
            'register_automation': ['address', 'u64', 'u64'],
        };
    }

    /**
     * Serialize arguments for both Starkey and Ribbit wallets
     * @param {Array} args - Array of arguments to serialize
     * @param {string} functionName - Name of the Move function
     * @returns {Array} Serialized arguments
     */
    static serializeArguments(args, functionName) {
        const typeMap = ArgumentSerializer.getTypeMap();
        const argTypes = typeMap[functionName] || [];

        return args.map((arg, index) => {
            const type = argTypes[index];

            // Already serialized (Uint8Array)? But NOT a regular array!
            if ((arg instanceof Uint8Array) ||
                (typeof arg === 'object' && arg !== null && '0' in arg && !Array.isArray(arg))) {
                const converted = arg instanceof Uint8Array ? arg : Uint8Array.from(Object.values(arg));
                return converted;
            }

            const normalizedType = String(type || 'auto').toLowerCase().replace(/\s+/g, '');

            switch (normalizedType) {
                case 'address':
                    return new HexString(normalizeHexString(arg)).toUint8Array();

                case 'vector<address>': {
                    const serializer = new BCS.Serializer();
                    const elems = arg.map((a) => {
                        if (typeof a === "string") return new TxnBuilderTypes.AccountAddress(new HexString(normalizeHexString(a)).toUint8Array());
                        if (a instanceof HexString) return new TxnBuilderTypes.AccountAddress(a.toUint8Array());
                        return new TxnBuilderTypes.AccountAddress(Uint8Array.from(a));
                    });

                    // Uses SDK helper to serialize a vector into the serializer (writes length + elements)
                    BCS.serializeVector(elems, serializer);
                    // Return encoded bytes for Move vector<address>
                    return serializer.getBytes();
                }

                case 'u8':
                    return BCS.bcsSerializeU8(Number(arg));
                case 'u16':
                    return BCS.bcsSerializeU16(Number(arg));
                case 'u32':
                    return BCS.bcsSerializeU32(Number(arg));
                case 'u64':
                    return BCS.bcsSerializeUint64(BigInt(arg));
                case 'u128':
                    return BCS.bcsSerializeU128(BigInt(arg));
                case 'u256':
                    return BCS.bcsSerializeU256(BigInt(arg));

                case 'vector<u8>':
                    if (typeof arg === 'string' && arg.startsWith('0x')) {
                        return BCS.bcsSerializeBytes(new HexString(normalizeHexString(arg)).toUint8Array());
                    }
                    if (typeof arg === 'string') {
                        const bytes = new TextEncoder().encode(arg);
                        return BCS.bcsSerializeBytes(bytes);
                    }
                    if (Array.isArray(arg) || arg instanceof Uint8Array) {
                        return BCS.bcsSerializeBytes(Uint8Array.from(arg));
                    }
                    return BCS.bcsSerializeBytes(new Uint8Array());

                case 'bool':
                    return BCS.bcsSerializeBool(Boolean(arg));

                case 'string':
                    return BCS.bcsSerializeStr(String(arg));

                default:
                                        // Auto-detect
                    if (Array.isArray(arg) && arg.length > 0 && typeof arg[0] === 'string' && arg[0].startsWith('0x')) {
                        const uint8Arrays = arg.map(addr => {
                            return new HexString(normalizeHexString(addr)).toUint8Array();
                        });
                        const length = BCS.bcsSerializeUint64(BigInt(uint8Arrays.length));
                        const totalLength = length.length + uint8Arrays.reduce((sum, arr) => sum + arr.length, 0);
                        const result = new Uint8Array(totalLength);
                        result.set(length, 0);
                        let offset = length.length;
                        for (const arr of uint8Arrays) {
                            result.set(arr, offset);
                            offset += arr.length;
                        }
                        return result;
                    }
                    if (typeof arg === 'string' && arg.startsWith('0x')) {
                        return new HexString(normalizeHexString(arg)).toUint8Array();
                    }
                    if (typeof arg === 'number' || typeof arg === 'bigint') {
                        return BCS.bcsSerializeUint64(BigInt(arg));
                    }
                    if (typeof arg === 'boolean') {
                        return BCS.bcsSerializeBool(arg);
                    }
                    if (typeof arg === 'string') {
                        return BCS.bcsSerializeStr(arg);
                    }
                    return arg;
            }
        });
    }
}