import fs from 'fs';
import path from 'path';

// Get the route path from command line arguments
const routePath = process.argv[2];

if (!routePath) {
  console.error('❌ Error: Please provide a route path');
  console.log('Usage: npm run create:app <route-path>');
  console.log('Example: npm run create:app auth/login');
  process.exit(1);
}

// Define the app directory
const appDir = path.join(process.cwd(), 'app');

// Split the route path and create full directory path
const routeParts = routePath.split('/').filter(Boolean);
const targetDir = path.join(appDir, ...routeParts);

// Function to generate component name from route path
function getComponentName(parts, suffix = 'Page') {
  return parts
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('') + suffix;
}

// Create the layout.tsx content
const layoutContent = `export default function ${getComponentName(routeParts, 'Layout')}({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen">
      {children}
    </div>
  );
}
`;

// Create the page.tsx content
const pageContent = `export default function ${getComponentName(routeParts)}() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-3xl font-bold">${routeParts[routeParts.length - 1]}</h1>
      <p className="mt-4 text-gray-600">This is the ${routePath} page</p>
    </div>
  );
}
`;

try {
  // Create directories recursively
  fs.mkdirSync(targetDir, { recursive: true });
  console.log(`✅ Created directory: app/${routePath}`);

  // Create layout.tsx file
  const layoutPath = path.join(targetDir, 'layout.tsx');
  
  if (fs.existsSync(layoutPath)) {
    console.warn(`⚠️  Warning: layout.tsx already exists at app/${routePath}/layout.tsx`);
    console.log('Skipping layout.tsx creation to avoid overwriting existing content.');
  } else {
    fs.writeFileSync(layoutPath, layoutContent, 'utf8');
    console.log(`✅ Created file: app/${routePath}/layout.tsx`);
  }

  // Create page.tsx file
  const pagePath = path.join(targetDir, 'page.tsx');
  
  if (fs.existsSync(pagePath)) {
    console.warn(`⚠️  Warning: page.tsx already exists at app/${routePath}/page.tsx`);
    console.log('Skipping page.tsx creation to avoid overwriting existing content.');
  } else {
    fs.writeFileSync(pagePath, pageContent, 'utf8');
    console.log(`✅ Created file: app/${routePath}/page.tsx`);
  }

  console.log(`\n✨ Successfully created route: app/${routePath}`);
  console.log(`   - Layout: app/${routePath}/layout.tsx`);
  console.log(`   - Page: app/${routePath}/page.tsx`);
  console.log(`📍 Access it at: http://localhost:3000/${routePath}`);
} catch (error) {
  console.error('❌ Error creating route:', error.message);
  process.exit(1);
}