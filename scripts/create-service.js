import fs from 'fs';
import path from 'path'; 

// Parse command line arguments
const args = process.argv.slice(2);
const serviceName = args[0];
let selectedMethods = [];

// Parse --methods flag
const methodsIndex = args.findIndex(arg => arg === '--methods' || arg.startsWith('--methods='));
if (methodsIndex !== -1) {
  const methodsArg = args[methodsIndex];
  if (methodsArg.includes('=')) {
    // Format: --methods=getAll,create
    selectedMethods = methodsArg.split('=')[1].split(',').map(m => m.trim());
  } else if (args[methodsIndex + 1]) {
    // Format: --methods getAll,create
    selectedMethods = args[methodsIndex + 1].split(',').map(m => m.trim());
  }
}

// Available methods
const availableMethods = ['getAll', 'getById', 'create', 'update', 'delete'];

// Validate selected methods
if (selectedMethods.length > 0) {
  const invalidMethods = selectedMethods.filter(m => !availableMethods.includes(m));
  if (invalidMethods.length > 0) {
    console.error(`❌ Error: Invalid methods: ${invalidMethods.join(', ')}`);
    console.log(`Available methods: ${availableMethods.join(', ')}`);
    process.exit(1);
  }
} else {
  // Default: create all methods
  selectedMethods = availableMethods;
}

if (!serviceName) {
  console.error('❌ Error: Please provide a service name');
  console.log('Usage: npm run create:service <service-name> [--methods=<method1>,<method2>]');
  console.log('Example: npm run create:service user');
  console.log('Example: npm run create:service user --methods=getAll');
  console.log('Example: npm run create:service user --methods=getAll,create');
  console.log('Example: npm run create:service email --methods=getAll,getById');
  console.log(`\nAvailable methods: ${availableMethods.join(', ')}`);
  process.exit(1);
}

// Define the lib/services directory
const servicesDir = path.join(process.cwd(), 'lib', 'services');

// Function to generate service class/type name
function getServiceName(name) {
  return name
    .split(/[-_]/)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

// Generate method code based on method name
function generateMethodCode(methodName, serviceName, capitalizedServiceName) {
  switch (methodName) {
    case 'getAll':
      return `  /**
   * Get all ${serviceName}s
   */
  async getAll(): Promise<${capitalizedServiceName}Response[]> {
    try {
      return await apiClient.get<${capitalizedServiceName}Response[]>(\`\${API_ENDPOINT}\`);
    } catch (error) {
      console.error(\`Error fetching ${serviceName}s:\`, error);
      throw error;
    }
  }`;

    case 'getById':
      return `  /**
   * Get ${serviceName} by ID
   */
  async getById(id: string): Promise<${capitalizedServiceName}Response> {
    try {
      return await apiClient.get<${capitalizedServiceName}Response>(\`\${API_ENDPOINT}/\${id}\`);
    } catch (error) {
      console.error(\`Error fetching ${serviceName}:\`, error);
      throw error;
    }
  }`;

    case 'create':
      return `  /**
   * Create new ${serviceName}
   */
  async create(payload: Create${capitalizedServiceName}Request): Promise<${capitalizedServiceName}Response> {
    try {
      return await apiClient.post<${capitalizedServiceName}Response>(\`\${API_ENDPOINT}\`, payload);
    } catch (error) {
      console.error(\`Error creating ${serviceName}:\`, error);
      throw error;
    }
  }`;

    case 'update':
      return `  /**
   * Update ${serviceName}
   */
  async update(
    id: string,
    payload: Update${capitalizedServiceName}Request
  ): Promise<${capitalizedServiceName}Response> {
    try {
      return await apiClient.put<${capitalizedServiceName}Response>(\`\${API_ENDPOINT}/\${id}\`, payload);
    } catch (error) {
      console.error(\`Error updating ${serviceName}:\`, error);
      throw error;
    }
  }`;

    case 'delete':
      return `  /**
   * Delete ${serviceName}
   */
  async delete(id: string): Promise<void> {
    try {
      await apiClient.delete<void>(\`\${API_ENDPOINT}/\${id}\`);
    } catch (error) {
      console.error(\`Error deleting ${serviceName}:\`, error);
      throw error;
    }
  }`;

    default:
      return '';
  }
}

// Generate service content
const capitalizedServiceName = getServiceName(serviceName);
const needsCreateRequest = selectedMethods.includes('create');
const needsUpdateRequest = selectedMethods.includes('update');

// Generate interfaces
let interfacesCode = `export interface ${capitalizedServiceName}Response {
  // TODO: Define response type
  id: string;
  [key: string]: unknown;
}`;

if (needsCreateRequest) {
  interfacesCode += `\n\nexport interface Create${capitalizedServiceName}Request {
  // TODO: Define create request type
  [key: string]: unknown;
}`;
}

if (needsUpdateRequest) {
  interfacesCode += `\n\nexport interface Update${capitalizedServiceName}Request {
  // TODO: Define update request type
  [key: string]: unknown;
}`;
}

// Generate methods code
const methodsCode = selectedMethods
  .map(method => generateMethodCode(method, serviceName, capitalizedServiceName))
  .join('\n\n');

// Build service file content
const serviceContent = `/**
 * ${capitalizedServiceName} Service
 * Handles all ${serviceName}-related API calls and business logic
 */

import { apiClient } from '@/lib/api/client';

const API_ENDPOINT = '/${serviceName}';

${interfacesCode}

class ${capitalizedServiceName}Service {
${methodsCode}
}

// Export singleton instance
export const ${serviceName}Service = new ${capitalizedServiceName}Service();
export default ${serviceName}Service;
`;

// Index file content to export all services
const indexContent = `// Export all services from this directory
export * from './${serviceName}';
`;

try {
  // Create lib/services directory if it doesn't exist
  fs.mkdirSync(servicesDir, { recursive: true });
  console.log(`✅ Created directory: lib/services`);

  // Create service file
  const serviceFilePath = path.join(servicesDir, `${serviceName}.ts`);
  
  if (fs.existsSync(serviceFilePath)) {
    console.warn(`⚠️  Warning: ${serviceName}.ts already exists at lib/services/${serviceName}.ts`);
    console.log('Skipping service creation to avoid overwriting existing content.');
  } else {
    fs.writeFileSync(serviceFilePath, serviceContent, 'utf8');
    console.log(`✅ Created file: lib/services/${serviceName}.ts`);
  }

  // Update or create index.ts
  const indexFilePath = path.join(servicesDir, 'index.ts');
  let indexFileContent = '';
  
  if (fs.existsSync(indexFilePath)) {
    indexFileContent = fs.readFileSync(indexFilePath, 'utf8');
    // Check if export already exists
    if (!indexFileContent.includes(`from './${serviceName}'`)) {
      indexFileContent += `export * from './${serviceName}';\n`;
      fs.writeFileSync(indexFilePath, indexFileContent, 'utf8');
      console.log(`✅ Updated file: lib/services/index.ts`);
    } else {
      console.log(`ℹ️  Service already exported in index.ts`);
    }
  } else {
    fs.writeFileSync(indexFilePath, indexContent, 'utf8');
    console.log(`✅ Created file: lib/services/index.ts`);
  }

  console.log(`\n✨ Successfully created service: lib/services/${serviceName}.ts`);
  console.log(`📝 Methods included: ${selectedMethods.join(', ')}`);
  console.log(`📝 Usage: import { ${serviceName}Service } from '@/lib/services'`);
  console.log(`\n💡 Don't forget to:`);
  console.log(`   1. Update the TypeScript interfaces in the service file`);
  console.log(`   2. Create corresponding API route at: app/api/${serviceName}/route.ts`);
} catch (error) {
  console.error('❌ Error creating service:', error.message);
  process.exit(1);
}

