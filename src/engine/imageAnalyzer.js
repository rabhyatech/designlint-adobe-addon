/**
 * Client-side image analysis for simulated intelligent design auditing.
 * Uses canvas pixel sampling — no AI, no backend.
 */

export const DESIGN_TYPES = [
  {
    id: 'social-media-post',
    label: 'Social Media Post',
    aspectRatio: 1,
    tolerance: 0.08,
    minWidth: 1080,
    minHeight: 1080,
    description: 'Square format optimized for feeds (1080×1080)',
  },
  {
    id: 'marketing-banner',
    label: 'Marketing Banner',
    aspectRatio: 3.2,
    tolerance: 0.35,
    minWidth: 1200,
    minHeight: 400,
    description: 'Wide banner format for web and display ads',
  },
  {
    id: 'presentation',
    label: 'Presentation',
    aspectRatio: 16 / 9,
    tolerance: 0.06,
    minWidth: 1920,
    minHeight: 1080,
    description: '16:9 slide format for presentations',
  },
  {
    id: 'ui-mockup',
    label: 'UI Mockup',
    aspectRatio: null,
    tolerance: null,
    minWidth: 375,
    minHeight: 667,
    description: 'Mobile or desktop interface mockups',
  },
  {
    id: 'instagram-story',
    label: 'Instagram Story',
    aspectRatio: 9 / 16,
    tolerance: 0.06,
    minWidth: 1080,
    minHeight: 1920,
    description: 'Vertical 9:16 format for stories and reels',
  },
];

const DESIGN_TYPE_PROFILES = {
  'social-media-post': {
    priorityCategories: ['hierarchy', 'accessibility', 'readability'],
    clutterThreshold: 55,
    balanceWeight: 1.3,
    contrastWeight: 1.1,
  },
  'marketing-banner': {
    priorityCategories: ['hierarchy', 'readability', 'accessibility'],
    clutterThreshold: 65,
    contrastWeight: 1.25,
    hierarchyWeight: 1.2,
  },
  presentation: {
    priorityCategories: ['spacing', 'readability', 'hierarchy'],
    textDensityThreshold: 72,
    whitespaceIdeal: 0.35,
  },
  'ui-mockup': {
    priorityCategories: ['alignment', 'spacing', 'hierarchy'],
    uiDensityThreshold: 45,
    clutterThreshold: 50,
    alignmentWeight: 1.25,
  },
  'instagram-story': {
    priorityCategories: ['readability', 'accessibility', 'hierarchy'],
    balanceWeight: 1.2,
    contrastWeight: 1.15,
  },
};

function getDesignType(id) {
  return DESIGN_TYPES.find((t) => t.id === id) || DESIGN_TYPES[0];
}

function getOrientation(width, height) {
  const ratio = width / height;
  if (ratio > 1.12) return 'landscape';
  if (ratio < 0.88) return 'portrait';
  return 'square';
}

function luminance(r, g, b) {
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function saturation(r, g, b) {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  if (max === 0) return 0;
  return (max - min) / max;
}

function contrastRatio(l1, l2) {
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function percentile(sorted, p) {
  if (!sorted.length) return 0;
  const idx = Math.floor((sorted.length - 1) * p);
  return sorted[idx];
}

function analyzePixels(imageData, actualWidth, actualHeight) {
  const { data, width, height } = imageData;
  const luminances = [];
  const saturations = [];
  const scaleX = actualWidth / width;
  const scaleY = actualHeight / height;

  let borderEdgeCount = 0;
  let totalEdgeStrength = 0;
  let edgeCount = 0;
  let horizontalEdges = 0;
  let verticalEdges = 0;
  let uiMicroEdges = 0;
  const gridHits = { x: {}, y: {} };
  const quadrantEdgeMass = [0, 0, 0, 0];
  const quadrantLums = [0, 0, 0, 0];
  const quadrantCounts = [0, 0, 0, 0];
  const colorBuckets = new Set();
  const horizontalBands = new Set();
  let minLocalContrast = Infinity;
  let smallestTextRegion = actualHeight;
  let whitespacePixels = 0;
  let sampledPixels = 0;

  for (let y = 1; y < height - 1; y += 2) {
    for (let x = 1; x < width - 1; x += 2) {
      const i = (y * width + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const a = data[i + 3];

      if (a < 128) continue;

      sampledPixels++;
      const lum = luminance(r, g, b);
      const sat = saturation(r, g, b);
      luminances.push(lum);
      saturations.push(sat);

      if (lum > 0.88 || (lum > 0.8 && sat < 0.08)) whitespacePixels++;

      colorBuckets.add(
        `${Math.round(r / 24)}-${Math.round(g / 24)}-${Math.round(b / 24)}`
      );

      const q = (y < height / 2 ? 0 : 2) + (x < width / 2 ? 0 : 1);
      quadrantLums[q] += lum;
      quadrantCounts[q]++;

      const iUp = ((y - 1) * width + x) * 4;
      const iDown = ((y + 1) * width + x) * 4;
      const iLeft = (y * width + (x - 1)) * 4;
      const iRight = (y * width + (x + 1)) * 4;

      const lumUp = luminance(data[iUp], data[iUp + 1], data[iUp + 2]);
      const lumDown = luminance(data[iDown], data[iDown + 1], data[iDown + 2]);
      const lumLeft = luminance(data[iLeft], data[iLeft + 1], data[iLeft + 2]);
      const lumRight = luminance(data[iRight], data[iRight + 1], data[iRight + 2]);

      const gx = Math.abs(lumRight - lumLeft);
      const gy = Math.abs(lumDown - lumUp);
      const edgeStrength = Math.sqrt(gx * gx + gy * gy);

      if (edgeStrength > 0.08) {
        totalEdgeStrength += edgeStrength;
        edgeCount++;
        quadrantEdgeMass[q] += edgeStrength;

        if (gy >= gx * 1.2) {
          horizontalEdges++;
          horizontalBands.add(Math.round(y / 4));
        } else if (gx >= gy * 1.2) {
          verticalEdges++;
        }

        const gridX = Math.round(x * scaleX) % 8;
        const gridY = Math.round(y * scaleY) % 8;
        gridHits.x[gridX] = (gridHits.x[gridX] || 0) + 1;
        gridHits.y[gridY] = (gridHits.y[gridY] || 0) + 1;

        if (edgeStrength > 0.12 && edgeStrength < 0.28 && gx > 0.04 && gy > 0.04) {
          uiMicroEdges++;
        }

        if (edgeStrength > 0.15) {
          const localContrast = contrastRatio(lum, lumRight);
          if (localContrast < minLocalContrast) minLocalContrast = localContrast;

          if (edgeStrength > 0.2 && gy > gx) {
            const regionHeight = Math.round(2 * scaleY);
            if (regionHeight < smallestTextRegion) smallestTextRegion = regionHeight;
          }
        }
      }

      if (x <= 2 || x >= width - 3 || y <= 2 || y >= height - 3) {
        if (edgeStrength > 0.12) borderEdgeCount++;
      }
    }
  }

  luminances.sort((a, b) => a - b);

  const darkLum = percentile(luminances, 0.08) || 0;
  const lightLum = percentile(luminances, 0.92) || 1;
  const estimatedContrastRatio = parseFloat(
    contrastRatio(lightLum, darkLum).toFixed(1)
  );

  const avgQuadrantLums = quadrantLums.map((sum, i) =>
    quadrantCounts[i] ? sum / quadrantCounts[i] : 0
  );
  const lumMean = avgQuadrantLums.reduce((s, v) => s + v, 0) / 4;
  const lumVariance =
    avgQuadrantLums.reduce((acc, l) => acc + (l - lumMean) ** 2, 0) / 4;

  const totalEdgeMass = quadrantEdgeMass.reduce((s, v) => s + v, 0) || 1;
  const quadrantShares = quadrantEdgeMass.map((m) => m / totalEdgeMass);
  const balanceDeviation =
    quadrantShares.reduce((acc, share) => acc + Math.abs(share - 0.25), 0) / 4;
  const visualBalanceScore = Math.round(Math.max(20, 100 - balanceDeviation * 320));

  const edgeDensityPerK = sampledPixels
    ? Math.round((edgeCount / sampledPixels) * 1000)
    : 0;
  const uiElementDensity = Math.round(
    Math.min(100, (uiMicroEdges / Math.max(sampledPixels, 1)) * 800)
  );
  const textBandCount = horizontalBands.size;
  const textDensityScore = Math.round(
    Math.min(100, textBandCount * 6 + horizontalEdges / Math.max(sampledPixels / 100, 1))
  );

  const satMean =
    saturations.reduce((s, v) => s + v, 0) / Math.max(saturations.length, 1);
  const satVariance =
    saturations.reduce((s, v) => s + (v - satMean) ** 2, 0) /
    Math.max(saturations.length, 1);

  const whitespaceRatio = sampledPixels ? whitespacePixels / sampledPixels : 0;

  const visualHierarchyScore = Math.round(
    Math.min(
      100,
      35 +
        lumVariance * 900 +
        satVariance * 120 +
        (edgeCount > 40 ? 18 : 8) -
        (colorBuckets.size > 70 ? 12 : 0)
    )
  );

  const gridAlignmentScore = () => {
    if (edgeCount === 0) return 72;
    const xKeys = Object.keys(gridHits.x).length;
    const yKeys = Object.keys(gridHits.y).length;
    const gridCoverage = (xKeys + yKeys) / 16;
    const hvBalance = Math.abs(horizontalEdges - verticalEdges) / Math.max(edgeCount, 1);
    const uiPenalty = uiElementDensity > 50 ? hvBalance * 25 : hvBalance * 10;
    const alignmentBonus = gridCoverage > 0.5 ? 22 : gridCoverage > 0.3 ? 12 : 0;
    return Math.round(
      Math.min(100, Math.max(35, 52 + alignmentBonus - uiPenalty + (gridHits.x[0] ? 8 : 0)))
    );
  };

  const spacingConsistencyScore = () => {
    if (edgeCount === 0) return 78;
    const avgEdge = totalEdgeStrength / edgeCount;
    const regularity = avgEdge > 0.1 && avgEdge < 0.38 ? 18 : 5;
    const colorPenalty = colorBuckets.size > 90 ? -18 : colorBuckets.size > 60 ? -10 : 0;
    const whitespaceBonus = whitespaceRatio > 0.25 && whitespaceRatio < 0.55 ? 12 : 0;
    return Math.round(
      Math.min(100, Math.max(38, 58 + regularity + colorPenalty + whitespaceBonus))
    );
  };

  const estimatedTextSize = Math.max(
    8,
    Math.min(72, Math.round(smallestTextRegion) || 14)
  );

  const borderDensity = edgeCount > 0 ? borderEdgeCount / edgeCount : 0;
  const contentOverflow = borderDensity > 0.32;

  return {
    estimatedContrastRatio,
    estimatedTextSize,
    alignmentScore: gridAlignmentScore(),
    spacingConsistencyScore: spacingConsistencyScore(),
    visualHierarchyScore,
    visualBalanceScore,
    textDensityScore,
    contentOverflow,
    borderDensity: parseFloat(borderDensity.toFixed(3)),
    colorComplexity: colorBuckets.size,
    edgeDensity: edgeCount,
    edgeDensityPerK,
    uiElementDensity,
    horizontalEdgeRatio: edgeCount ? horizontalEdges / edgeCount : 0,
    verticalEdgeRatio: edgeCount ? verticalEdges / edgeCount : 0,
    whitespaceRatio: parseFloat(whitespaceRatio.toFixed(3)),
    saturationVariance: parseFloat(satVariance.toFixed(4)),
    minLocalContrast: minLocalContrast === Infinity ? estimatedContrastRatio : minLocalContrast,
    textBandCount,
  };
}

function inferContentProfile(signals, designTypeId, orientation) {
  const scores = {
    'ui-screenshot': 0,
    'marketing-poster': 0,
    'presentation-slide': 0,
    'social-creative': 0,
  };

  if (signals.uiElementDensity > 35) scores['ui-screenshot'] += 3;
  if (signals.edgeDensityPerK > 120) scores['ui-screenshot'] += 2;
  if (signals.verticalEdgeRatio > 0.28 && signals.horizontalEdgeRatio > 0.28) {
    scores['ui-screenshot'] += 2;
  }
  if (designTypeId === 'ui-mockup') scores['ui-screenshot'] += 2;

  if (signals.estimatedContrastRatio >= 4 && signals.saturationVariance > 0.02) {
    scores['marketing-poster'] += 2;
  }
  if (orientation === 'landscape' && signals.visualHierarchyScore > 55) {
    scores['marketing-poster'] += 2;
  }
  if (designTypeId === 'marketing-banner') scores['marketing-poster'] += 3;

  if (signals.whitespaceRatio > 0.3) scores['presentation-slide'] += 3;
  if (signals.textBandCount >= 4) scores['presentation-slide'] += 2;
  if (signals.horizontalEdgeRatio > 0.45) scores['presentation-slide'] += 2;
  if (designTypeId === 'presentation') scores['presentation-slide'] += 3;

  if (orientation === 'square' || designTypeId === 'social-media-post') {
    scores['social-creative'] += 2;
  }
  if (signals.visualBalanceScore < 75 || signals.visualBalanceScore > 82) {
    scores['social-creative'] += 1;
  }
  if (designTypeId === 'instagram-story' || designTypeId === 'social-media-post') {
    scores['social-creative'] += 2;
  }

  const ranked = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const [profile, topScore] = ranked[0];
  const [, secondScore] = ranked[1] || ['', 0];

  return topScore >= 3 && topScore > secondScore + 1 ? profile : 'mixed';
}

function calibrateForDesignType(metrics, designTypeId, profile) {
  const typeProfile = DESIGN_TYPE_PROFILES[designTypeId] || {};
  const calibrated = { ...metrics };

  if (designTypeId === 'ui-mockup' || profile === 'ui-screenshot') {
    calibrated.alignmentScore = Math.round(
      metrics.alignmentScore * (typeProfile.alignmentWeight ? 0.92 : 0.95)
    );
    if (metrics.uiElementDensity > 40) {
      calibrated.spacingConsistencyScore = Math.round(metrics.spacingConsistencyScore * 0.88);
      calibrated.visualHierarchyScore = Math.round(metrics.visualHierarchyScore * 0.9);
    }
  }

  if (designTypeId === 'marketing-banner' || profile === 'marketing-poster') {
    if (metrics.estimatedContrastRatio < 5) {
      calibrated.estimatedContrastRatio = Math.min(
        metrics.estimatedContrastRatio,
        parseFloat((metrics.estimatedContrastRatio * 0.95).toFixed(1))
      );
    }
    calibrated.visualHierarchyScore = Math.round(
      metrics.visualHierarchyScore * (metrics.visualHierarchyScore < 80 ? 0.93 : 1)
    );
  }

  if (designTypeId === 'presentation' || profile === 'presentation-slide') {
    if (metrics.textDensityScore > 55) {
      calibrated.spacingConsistencyScore = Math.round(metrics.spacingConsistencyScore * 0.9);
    }
    if (metrics.whitespaceRatio < 0.22) {
      calibrated.readabilityPenalty = true;
      calibrated.estimatedTextSize = Math.min(metrics.estimatedTextSize, 13);
    }
  }

  if (
    designTypeId === 'social-media-post' ||
    designTypeId === 'instagram-story' ||
    profile === 'social-creative'
  ) {
    if (metrics.visualBalanceScore < 70) {
      calibrated.accessibilityPenalty = metrics.estimatedContrastRatio < 4.8;
    }
  }

  if (designTypeId === 'instagram-story' && metrics.orientation === 'portrait') {
    if (metrics.contentOverflow || metrics.borderDensity > 0.25) {
      calibrated.contentOverflow = true;
    }
  }

  return calibrated;
}

function checkAspectRatio(actualRatio, designType) {
  if (!designType.aspectRatio) return { match: true, score: 90 };

  const diff = Math.abs(actualRatio - designType.aspectRatio) / designType.aspectRatio;
  const match = diff <= designType.tolerance;

  return {
    match,
    score: match ? 95 : Math.max(30, Math.round(95 - diff * 100)),
    diff: parseFloat((diff * 100).toFixed(1)),
  };
}

function checkResolution(width, height, designType) {
  const scale = Math.min(width / designType.minWidth, height / designType.minHeight);

  return {
    sufficient: width >= designType.minWidth && height >= designType.minHeight,
    score: Math.round(Math.min(100, scale * 100)),
    scale: parseFloat(scale.toFixed(2)),
  };
}

/**
 * Analyze an uploaded design image and derive audit metrics.
 * @param {string} imageUrl - Object URL or data URL of the image
 * @param {string} designTypeId - Selected design type id
 * @returns {Promise<Object>} Analysis results with derived metrics
 */
export function analyzeImage(imageUrl, designTypeId) {
  const designType = getDesignType(designTypeId);

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true });

      const maxDim = 480;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

      const pixelAnalysis = analyzePixels(imageData, img.width, img.height);
      const aspectRatio = img.width / img.height;
      const orientation = getOrientation(img.width, img.height);
      const aspectCheck = checkAspectRatio(aspectRatio, designType);
      const resolutionCheck = checkResolution(img.width, img.height, designType);

      const contentProfile = inferContentProfile(
        pixelAnalysis,
        designTypeId,
        orientation
      );

      const baseMetrics = {
        width: img.width,
        height: img.height,
        aspectRatio: parseFloat(aspectRatio.toFixed(3)),
        orientation,
        designType: designTypeId,
        designTypeLabel: designType.label,
        contentProfile,
        ...pixelAnalysis,
        aspectRatioMatch: aspectCheck.match,
        aspectRatioScore: aspectCheck.score,
        aspectRatioDiff: aspectCheck.diff,
        resolutionScore: resolutionCheck.score,
        resolutionSufficient: resolutionCheck.sufficient,
        resolutionScale: resolutionCheck.scale,
        accessibilityEnabled: true,
      };

      const metrics = calibrateForDesignType(baseMetrics, designTypeId, contentProfile);

      resolve(metrics);
    };

    img.onerror = () => reject(new Error('Failed to load image for analysis'));
    img.src = imageUrl;
  });
}

export { DESIGN_TYPE_PROFILES, getOrientation };
