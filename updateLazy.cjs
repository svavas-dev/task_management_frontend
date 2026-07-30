const fs = require('fs');
const path = require('path');

const appTsxPath = path.join(__dirname, 'src', 'App.tsx');
let content = fs.readFileSync(appTsxPath, 'utf8');

// Add lazyWithRetry definition right after the imports
const lazyWithRetryDefinition = `
const lazyWithRetry = (componentImport: () => Promise<any>) =>
  lazy(async () => {
    const pageHasAlreadyBeenForceRefreshed = JSON.parse(
      window.sessionStorage.getItem('page-has-been-force-refreshed') || 'false'
    );
    try {
      const component = await componentImport();
      window.sessionStorage.setItem('page-has-been-force-refreshed', 'false');
      return component;
    } catch (error: any) {
      if (!pageHasAlreadyBeenForceRefreshed) {
        window.sessionStorage.setItem('page-has-been-force-refreshed', 'true');
        return window.location.reload();
      }
      throw error;
    }
  });
`;

if (!content.includes('lazyWithRetry')) {
  // Find the last import
  const lastImportIndex = content.lastIndexOf('import ');
  const endOfLastImport = content.indexOf('\n', lastImportIndex);
  
  content = content.slice(0, endOfLastImport + 1) + lazyWithRetryDefinition + content.slice(endOfLastImport + 1);

  // Replace lazy(() => with lazyWithRetry(() =>
  // But be careful not to replace the word lazy inside the import statement itself
  // We can use a regex: /const \w+ = lazy\(\(\) =>/g
  content = content.replace(/lazy\(\(\) => import/g, 'lazyWithRetry(() => import');
  
  fs.writeFileSync(appTsxPath, content);
  console.log('App.tsx updated successfully');
} else {
  console.log('lazyWithRetry already exists');
}
