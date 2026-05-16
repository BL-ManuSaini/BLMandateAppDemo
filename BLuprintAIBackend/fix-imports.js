const fs = require('fs');
const path = require('path');

// Fix imports in mandate service
const mandateServiceDir = 'D:\\manu\\bridgelabz\\BLMandate3\\BLuprintAIBackend\\services\\mandate-service\\src';
const hiringDriveServiceDir = 'D:\\manu\\bridgelabz\\BLMandate3\\BLuprintAIBackend\\services\\hiring-drive-service\\src';

function fixImportsInDir(dir) {
  const files = fs.readdirSync(dir, { recursive: true });

  for (const file of files) {
    const filePath = path.join(dir, file);
    if (!filePath.endsWith('.ts')) continue;

    try {
      let content = fs.readFileSync(filePath, 'utf8');
      const originalContent = content;

      // Fix relative imports of shared package
      content = content.replace(/from '\.\.\/\.\.\/\.\.\/shared\/src\/'/g, "from 'shared/");
      content = content.replace(/from "\.\.\/\.\.\/\.\.\/shared\/src\/"/g, 'from "shared/');
      content = content.replace(/import .* from '\.\.\/\.\.\/\.\.\/shared\/src\/enums'/g, "from 'shared'");
      content = content.replace(/import .* from "\.\.\/\.\.\/\.\.\/shared\/src\/enums"/g, 'from "shared"');
      content = content.replace(/import .* from '\.\.\/\.\.\/\.\.\/shared\/src\/types'/g, "from 'shared'");
      content = content.replace(/import .* from "\.\.\/\.\.\/\.\.\/shared\/src\/types"/g, 'from "shared"');
      content = content.replace(/import .* from '\.\.\/\.\.\/\.\.\/shared\/src\/constants'/g, "from 'shared'");
      content = content.replace(/import .* from "\.\.\/\.\.\/\.\.\/shared\/src\/constants"/g, 'from "shared"');

      if (content !== originalContent) {
        fs.writeFileSync(filePath, content);
        console.log(`Fixed: ${filePath}`);
      }
    } catch (err) {
      // Skip directories
    }
  }
}

console.log('Fixing imports in mandate service...');
fixImportsInDir(mandateServiceDir);

console.log('Fixing imports in hiring drive service...');
fixImportsInDir(hiringDriveServiceDir);

console.log('Done!');