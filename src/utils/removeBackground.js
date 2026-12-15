/**
 * In-Browser Automatic Background Removal Utility
 * Removes background from uploaded food images using multi-sample edge detection
 * and adaptive color-distance alpha feathering.
 */

export async function removeImageBackground(fileOrUrl, options = {}) {
  const {
    feather = 4,
    tolerance = 42,
    edgeSensitivity = 1.2
  } = options;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        // Set dimensions (cap to 800px max for speed & crisp rendering)
        const maxDim = 800;
        let width = img.width;
        let height = img.height;

        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }

        canvas.width = width;
        canvas.height = height;

        ctx.drawImage(img, 0, 0, width, height);

        const imgData = ctx.getImageData(0, 0, width, height);
        const data = imgData.data;

        // Sample background colors from all 4 borders & corners
        const bgSamples = [];
        const sampleStep = Math.max(1, Math.floor(Math.min(width, height) / 20));

        // Top and Bottom borders
        for (let x = 0; x < width; x += sampleStep) {
          const topIdx = (0 * width + x) * 4;
          const btmIdx = ((height - 1) * width + x) * 4;
          bgSamples.push([data[topIdx], data[topIdx + 1], data[topIdx + 2]]);
          bgSamples.push([data[btmIdx], data[btmIdx + 1], data[btmIdx + 2]]);
        }

        // Left and Right borders
        for (let y = 0; y < height; y += sampleStep) {
          const lftIdx = (y * width + 0) * 4;
          const rgtIdx = (y * width + (width - 1)) * 4;
          bgSamples.push([data[lftIdx], data[lftIdx + 1], data[lftIdx + 2]]);
          bgSamples.push([data[rgtIdx], data[rgtIdx + 1], data[rgtIdx + 2]]);
        }

        // Calculate average background color
        let avgR = 0, avgG = 0, avgB = 0;
        bgSamples.forEach(([r, g, b]) => {
          avgR += r;
          avgG += g;
          avgB += b;
        });
        avgR = Math.round(avgR / bgSamples.length);
        avgG = Math.round(avgG / bgSamples.length);
        avgB = Math.round(avgB / bgSamples.length);

        // Distance function
        const getBgDist = (r, g, b) => {
          let minDist = 999;
          // check against average
          const dr = r - avgR;
          const dg = g - avgG;
          const db = b - avgB;
          const distAvg = Math.sqrt(dr * dr + dg * dg + db * db);
          if (distAvg < minDist) minDist = distAvg;

          // Also check against dark background threshold (most food photos have dark borders)
          const darkDist = Math.sqrt(r * r + g * g + b * b);
          if (darkDist < minDist) minDist = darkDist;

          return minDist;
        };

        // Compute alpha mask based on color distance from background & distance from center
        const centerX = width / 2;
        const centerY = height / 2;
        const maxDistCenter = Math.sqrt(centerX * centerX + centerY * centerY);

        const alphaChannel = new Uint8ClampedArray(width * height);

        for (let i = 0; i < data.length; i += 4) {
          const pixelIdx = i / 4;
          const px = pixelIdx % width;
          const py = Math.floor(pixelIdx / width);

          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];

          const bgDist = getBgDist(r, g, b);

          // Distance factor: pixels closer to center are more likely subject
          const dCenter = Math.sqrt((px - centerX) ** 2 + (py - centerY) ** 2) / maxDistCenter;
          const centerBonus = Math.max(0, (1 - dCenter) * 18);

          const effectiveDist = bgDist + centerBonus;

          if (effectiveDist < tolerance) {
            alphaChannel[pixelIdx] = 0; // Pure background
          } else if (effectiveDist < tolerance + feather * edgeSensitivity) {
            // Feathered soft edge
            const t = (effectiveDist - tolerance) / (feather * edgeSensitivity);
            alphaChannel[pixelIdx] = Math.round(t * 255);
          } else {
            alphaChannel[pixelIdx] = 255; // Solid subject
          }
        }

        // Apply alpha back to image data
        for (let i = 0; i < alphaChannel.length; i++) {
          data[i * 4 + 3] = alphaChannel[i];
        }

        ctx.putImageData(imgData, 0, 0);

        // Export clean transparent PNG
        const transparentDataUrl = canvas.toDataURL('image/png');
        resolve(transparentDataUrl);
      } catch (err) {
        reject(err);
      }
    };

    img.onerror = (e) => reject(new Error('Failed to load image for background removal'));

    if (typeof fileOrUrl === 'string') {
      img.src = fileOrUrl;
    } else {
      const reader = new FileReader();
      reader.onload = (e) => {
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(fileOrUrl);
    }
  });
}
