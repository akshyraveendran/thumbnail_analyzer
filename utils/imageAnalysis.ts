
export interface AnalysisResults {
  brightness: number;
  contrast: number;
  readability: number;
  clickability: number;
  colorPop: number;
}

export const analyzeImage = (imageSrc: string): Promise<AnalysisResults> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = imageSrc;

    img.onload = () => {
      // Create off-screen canvas
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        reject(new Error("Could not get canvas context"));
        return;
      }

      // Resize logic to keep processing fast (max 500px width/height)
      const MAX_SIZE = 500;
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > MAX_SIZE) {
          height *= MAX_SIZE / width;
          width = MAX_SIZE;
        }
      } else {
        if (height > MAX_SIZE) {
          width *= MAX_SIZE / height;
          height = MAX_SIZE;
        }
      }

      canvas.width = width;
      canvas.height = height;

      // Draw image to canvas
      ctx.drawImage(img, 0, 0, width, height);
      
      try {
        const imageData = ctx.getImageData(0, 0, width, height);
        const data = imageData.data;
        const pixelCount = width * height;
        
        // Buffers for calculations
        const luminanceBuffer = new Uint8Array(pixelCount);
        
        let totalBrightness = 0;
        let totalSaturation = 0;
        let minLum = 255;
        let maxLum = 0;

        // Pass 1: Brightness, Contrast, Saturation, and Grayscale Buffer
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          // Perceived brightness (Luma) formula
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          
          // Store for edge detection
          const pixelIndex = i / 4;
          luminanceBuffer[pixelIndex] = lum;

          totalBrightness += lum;
          
          if (lum < minLum) minLum = lum;
          if (lum > maxLum) maxLum = lum;

          // Saturation Calculation (HSL)
          const rN = r / 255;
          const gN = g / 255;
          const bN = b / 255;
          const max = Math.max(rN, gN, bN);
          const min = Math.min(rN, gN, bN);
          const delta = max - min;
          
          let saturation = 0;
          if (delta !== 0) {
            const l = (max + min) / 2;
            saturation = delta / (1 - Math.abs(2 * l - 1));
          }
          totalSaturation += saturation;
        }

        // --- Metric 1: Brightness ---
        const avgBrightness = totalBrightness / pixelCount;
        const brightnessScore = Math.round((avgBrightness / 255) * 100);
        
        // --- Metric 2: Contrast ---
        const contrastRaw = maxLum - minLum;
        const contrastScore = Math.round((contrastRaw / 255) * 100);

        // --- Metric 3: Readability (Edge Detection) ---
        // Pass 2: Edge Detection (Sobel Operator)
        let totalEdgeMag = 0;
        
        for (let y = 1; y < height - 1; y++) {
          for (let x = 1; x < width - 1; x++) {
            const idx = y * width + x;
            
            // Neighbors
            const tl = luminanceBuffer[idx - width - 1];
            const t  = luminanceBuffer[idx - width];
            const tr = luminanceBuffer[idx - width + 1];
            const l  = luminanceBuffer[idx - 1];
            const r  = luminanceBuffer[idx + 1];
            const bl = luminanceBuffer[idx + width - 1];
            const b  = luminanceBuffer[idx + width];
            const br = luminanceBuffer[idx + width + 1];

            // Sobel Kernels
            const gx = (-1 * tl) + (1 * tr) + (-2 * l) + (2 * r) + (-1 * bl) + (1 * br);
            const gy = (-1 * tl) + (-2 * t) + (-1 * tr) + (1 * bl) + (2 * b) + (1 * br);

            const mag = Math.sqrt(gx * gx + gy * gy);
            totalEdgeMag += mag;
          }
        }

        const numInnerPixels = (width - 2) * (height - 2);
        const avgEdgeStrength = totalEdgeMag / numInnerPixels;
        
        // Heuristic mapping for edges
        const edgeScore = Math.min(100, (avgEdgeStrength / 50) * 100);

        // Weighted average for Readability: Sharpness 60% + Contrast 40%
        let readability = (edgeScore * 0.6) + (contrastScore * 0.4);
        if (contrastScore < 30) {
          readability *= 0.5; // Heavy penalty for low contrast
        }
        const readabilityScore = Math.round(Math.max(0, Math.min(100, readability)));

        // --- Metric 4: Clickability (Color Pop & Composite) ---
        const avgSaturation = totalSaturation / pixelCount;
        let colorPopScore = 0;
        
        // Piecewise mapping for Color Pop
        if (avgSaturation >= 0.6) {
             // 0.6 to 1.0 maps to 80-100
             colorPopScore = 80 + ((avgSaturation - 0.6) / 0.4) * 20;
        } else if (avgSaturation >= 0.3) {
             // 0.3 to 0.6 maps to 50-79
             colorPopScore = 50 + ((avgSaturation - 0.3) / 0.3) * 29;
        } else {
             // 0.0 to 0.3 maps to 0-49
             colorPopScore = (avgSaturation / 0.3) * 49;
        }
        colorPopScore = Math.min(100, Math.max(0, colorPopScore));

        // Final Clickability Formula
        // brightness(20%) + contrast(30%) + readability(30%) + colorPop(20%)
        const clickability = 
          (brightnessScore * 0.20) + 
          (contrastScore * 0.30) + 
          (readabilityScore * 0.30) + 
          (colorPopScore * 0.20);

        resolve({
          brightness: Math.max(0, Math.min(100, brightnessScore)),
          contrast: Math.max(0, Math.min(100, contrastScore)),
          readability: readabilityScore,
          clickability: Math.round(Math.max(0, Math.min(100, clickability))),
          colorPop: Math.round(colorPopScore)
        });
      } catch (e) {
        reject(e);
      }
    };

    img.onerror = (err) => {
      reject(new Error("Failed to load image for analysis"));
    };
  });
};