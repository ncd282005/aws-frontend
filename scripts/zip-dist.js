import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import archiver from 'archiver';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distPath = path.join(__dirname, '..', 'dist');
const zipPath = path.join(distPath, 'build.zip');

// Check if dist folder exists
if (!fs.existsSync(distPath)) {
  console.error('Error: dist folder does not exist. Please run "npm run build" first.');
  process.exit(1);
}

// Delete existing zip file if it exists
if (fs.existsSync(zipPath)) {
  fs.unlinkSync(zipPath);
  console.log('Removed existing build.zip');
}

// Create a file to stream archive data to
const output = fs.createWriteStream(zipPath);
const archive = archiver('zip', {
  zlib: { level: 9 } // Sets the compression level
});

// Listen for all archive data to be written
output.on('close', () => {
  const sizeInMB = (archive.pointer() / 1024 / 1024).toFixed(2);
  console.log(`✓ Successfully created dist/build.zip (${sizeInMB} MB)`);
  console.log(`  Total files: ${archive.pointer()} bytes`);
});

// Catch warnings (e.g. stat failures and other non-blocking errors)
archive.on('warning', (err) => {
  if (err.code === 'ENOENT') {
    console.warn('Warning:', err);
  } else {
    throw err;
  }
});

// Catch errors
archive.on('error', (err) => {
  console.error('Error creating zip:', err);
  process.exit(1);
});

// Pipe archive data to the file
archive.pipe(output);

// Function to recursively add files, excluding zip files
function addDirectory(dir, basePath = '') {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const relativePath = basePath ? path.join(basePath, file) : file;
    const stat = fs.statSync(filePath);
    
    // Skip zip files
    if (file.endsWith('.zip')) {
      return;
    }
    
    if (stat.isDirectory()) {
      addDirectory(filePath, relativePath);
    } else {
      archive.file(filePath, { name: relativePath });
    }
  });
}

// Add all files from dist directory, excluding zip files
addDirectory(distPath);

// Finalize the archive
archive.finalize();
