const fs = require('fs');
const path = require('path');

const localImages = [
  '/images/banarasi.png',
  '/images/kanjeevaram.png',
  '/images/chiffon.png',
  '/images/cotton.png',
  '/images/model.png',
  '/images/fabric.png'
];

let imgIndex = 0;

function getNextImage() {
  const img = localImages[imgIndex];
  imgIndex = (imgIndex + 1) % localImages.length;
  return img;
}

function processDirectory(dirPath) {
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    
    if (entry.isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      
      // Regex to match Unsplash URLs including query params
      const regex = /https:\/\/images\.unsplash\.com\/photo-[a-zA-Z0-9\-]+(\?[a-zA-Z0-9=&]+)?/g;
      
      if (regex.test(content)) {
        let count = 0;
        const newContent = content.replace(regex, (match) => {
          count++;
          return getNextImage();
        });
        
        fs.writeFileSync(fullPath, newContent, 'utf8');
        console.log(`Updated ${count} URLs in ${fullPath}`);
      }
    }
  }
}

processDirectory('./src');
console.log('All images replaced!');
