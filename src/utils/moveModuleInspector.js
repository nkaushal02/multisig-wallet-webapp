// Move Module Inspector - Fetch and parse Move module function signatures
// This will get the actual function signatures from the blockchain instead of guessing

export class MoveModuleInspector {
  constructor(rpcUrl) {
    this.rpcUrl = rpcUrl;
    this.moduleCache = new Map();
  }

  // Fetch module ABI from blockchain
  async fetchModuleABI(moduleAddress, moduleName) {
    const cacheKey = `${moduleAddress}::${moduleName}`;
    
    // Check cache first
    if (this.moduleCache.has(cacheKey)) {
      console.log('📋 Using cached module ABI for:', cacheKey);
      return this.moduleCache.get(cacheKey);
    }

    try {
      console.log('🌐 Fetching module ABI from blockchain:', cacheKey);
      
      const url = `${this.rpcUrl}/rpc/v1/accounts/${moduleAddress}/modules/${moduleName}`;
      console.log('🔗 Request URL:', url);
      
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch module ABI: ${response.status} ${response.statusText}`);
      }
      
      const moduleData = await response.json();
      console.log('📦 Raw module data:', moduleData);
      
      // Cache the result
      this.moduleCache.set(cacheKey, moduleData);
      
      return moduleData;
      
    } catch (error) {
      console.error('❌ Failed to fetch module ABI:', error);
      throw new Error(`Could not fetch module ${cacheKey}: ${error.message}`);
    }
  }

  // Parse function signature from module ABI
  async getFunctionSignature(moduleAddress, moduleName, functionName) {
    try {
      console.log('🔍 Getting function signature for:', `${moduleAddress}::${moduleName}::${functionName}`);
      
      const moduleData = await this.fetchModuleABI(moduleAddress, moduleName);
      
      // Parse the module ABI to find the function
      const functions = this.parseModuleFunctions(moduleData);
      console.log('📋 Available functions in module:', Object.keys(functions));
      
      const functionSig = functions[functionName];
      if (!functionSig) {
        throw new Error(`Function '${functionName}' not found in module ${moduleName}. Available functions: ${Object.keys(functions).join(', ')}`);
      }
      
      console.log('✅ Function signature found:', functionSig);
      return functionSig;
      
    } catch (error) {
      console.error('❌ Failed to get function signature:', error);
      throw error;
    }
  }

  // Parse Move module data to extract function signatures
  parseModuleFunctions(moduleData) {
    const functions = {};
    
    try {
      // The exact structure depends on Supra's RPC response format
      // This might need adjustment based on the actual response structure
      
      if (moduleData.abi && moduleData.abi.exposed_functions) {
        // Parse exposed functions
        moduleData.abi.exposed_functions.forEach(func => {
          const funcName = func.name;
          const params = this.parseParameters(func.params || []);
          const typeParams = func.generic_type_params || [];
          
          functions[funcName] = {
            name: funcName,
            parameters: params,
            typeParameters: typeParams,
            visibility: func.visibility || 'public',
            isEntry: func.is_entry || false,
            isView: func.is_view || false
          };
          
          console.log(`📝 Parsed function ${funcName}:`, functions[funcName]);
        });
      } else if (moduleData.exposed_functions) {
        // Alternative structure
        moduleData.exposed_functions.forEach(func => {
          const funcName = func.name;
          const params = this.parseParameters(func.params || []);
          
          functions[funcName] = {
            name: funcName,
            parameters: params,
            typeParameters: func.generic_type_params || [],
            visibility: func.visibility || 'public'
          };
        });
      } else {
        console.warn('⚠️  Unknown module data structure:', moduleData);
      }
      
    } catch (error) {
      console.error('❌ Failed to parse module functions:', error);
      throw new Error(`Failed to parse module functions: ${error.message}`);
    }
    
    return functions;
  }

  // Parse function parameters to get types
  parseParameters(params) {
    return params.map((param, index) => {
      let type = 'unknown';
      
      if (typeof param === 'string') {
        type = param;
      } else if (param.type) {
        type = param.type;
      } else if (param.type_tag) {
        type = this.parseTypeTag(param.type_tag);
      }
      
      return {
        index,
        type: this.normalizeType(type),
        originalType: param
      };
    });
  }

  // Parse Move type tags to readable format
  parseTypeTag(typeTag) {
    if (typeof typeTag === 'string') {
      return typeTag;
    }
    
    if (typeTag.Vector) {
      const innerType = this.parseTypeTag(typeTag.Vector);
      return `vector<${innerType}>`;
    }
    
    if (typeTag.Struct) {
      const struct = typeTag.Struct;
      return `${struct.address}::${struct.module}::${struct.name}`;
    }
    
    if (typeTag.U8) return 'u8';
    if (typeTag.U64) return 'u64';
    if (typeTag.U128) return 'u128';
    if (typeTag.Bool) return 'bool';
    if (typeTag.Address) return 'address';
    
    return 'unknown';
  }

  // Normalize type names for our serialization functions
  normalizeType(type) {
    if (!type || typeof type !== 'string') return 'auto';
    
    // Normalize common types
    const normalized = type.toLowerCase().trim();
    
    if (normalized.includes('address')) return 'address';
    if (normalized === 'u8') return 'u8';
    if (normalized === 'u64') return 'u64';
    if (normalized === 'u128') return 'u128';
    if (normalized === 'bool') return 'bool';
    if (normalized.startsWith('vector<')) return type; // Keep vector types as-is
    if (normalized.includes('string')) return 'string';
    
    return type;
  }

  // Get argument types for serialization
  async getArgumentTypes(moduleAddress, moduleName, functionName) {
    try {
      const funcSig = await this.getFunctionSignature(moduleAddress, moduleName, functionName);
      
      const argTypes = funcSig.parameters.map(param => param.type);
      console.log('🎯 Argument types for serialization:', argTypes);
      
      return argTypes;
      
    } catch (error) {
      console.warn('⚠️  Could not get argument types from blockchain, falling back to defaults:', error.message);
      // Fallback to our existing type mapping
      return this.getFallbackArgumentTypes(functionName);
    }
  }

  // Fallback to our existing type mappings if blockchain fetch fails
  getFallbackArgumentTypes(functionName) {
    const functionTypeMap = {
      'create_wallet': ['vector<address>', 'u64', 'u64', 'vector<u8>'],
      'submit_transaction': ['address', 'address', 'u64', 'vector<u8>'],
      'confirm_transaction': ['address', 'u64'],
      'execute_transaction': ['address', 'u64'],
      'add_owner': ['address', 'address'],
      'remove_owner': ['address', 'address'],
      'change_threshold': ['address', 'u64'],
    };
    
    return functionTypeMap[functionName] || [];
  }

  // Clear cache (useful for development)
  clearCache() {
    this.moduleCache.clear();
    console.log('🧹 Module ABI cache cleared');
  }
}

// Create global instance
let moduleInspector = null;

export const getModuleInspector = (rpcUrl) => {
  if (!moduleInspector || moduleInspector.rpcUrl !== rpcUrl) {
    moduleInspector = new MoveModuleInspector(rpcUrl);
  }
  return moduleInspector;
};

// Helper function to get argument types for a specific function
export const getBlockchainArgumentTypes = async (rpcUrl, moduleAddress, moduleName, functionName) => {
  const inspector = getModuleInspector(rpcUrl);
  return await inspector.getArgumentTypes(moduleAddress, moduleName, functionName);
};