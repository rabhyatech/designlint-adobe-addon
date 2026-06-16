/**
 * DesignLint Audit Engine
 * Design-type-aware issue detection with realistic severity distribution.
 */

export const QUALITY_STATUS = {
  excellent: { min: 90, label: 'Excellent', color: '#2ecc71' },
  good: { min: 75, label: 'Good', color: '#1473e6' },
  needsImprovement: { min: 50, label: 'Needs Improvement', color: '#f5a623' },
  poor: { min: 0, label: 'Poor', color: '#e34850' },
};

export const BEST_FOR = [
  'Social Media Graphics',
  'Marketing Creatives',
  'UI Mockups',
  'Presentations',
  'Adobe Express Designs',
];

const SEVERITY_RANK = { Critical: 0, High: 1, Medium: 2, Low: 3 };

const ISSUE_LIMITS = {
  excellent: { min: 0, max: 2 },
  good: { min: 1, max: 4 },
  needsImprovement: { min: 3, max: 6 },
  poor: { min: 5, max: 10 },
};

const CATEGORY_LABELS = {
  accessibility: 'Accessibility',
  alignment: 'Alignment',
  spacing: 'Spacing',
  hierarchy: 'Hierarchy',
  readability: 'Readability',
};

function clamp(value, min = 0, max = 100) {
  return Math.max(min, Math.min(max, Math.round(value)));
}

function getQualityStatus(score) {
  if (score >= QUALITY_STATUS.excellent.min) return QUALITY_STATUS.excellent;
  if (score >= QUALITY_STATUS.good.min) return QUALITY_STATUS.good;
  if (score >= QUALITY_STATUS.needsImprovement.min) return QUALITY_STATUS.needsImprovement;
  return QUALITY_STATUS.poor;
}

function getIssueLimits(score) {
  if (score >= 90) return ISSUE_LIMITS.excellent;
  if (score >= 75) return ISSUE_LIMITS.good;
  if (score >= 50) return ISSUE_LIMITS.needsImprovement;
  return ISSUE_LIMITS.poor;
}

function scoreTextSize(textSize) {
  if (textSize >= 16) return 100;
  if (textSize >= 14) return 85;
  if (textSize >= 12) return 65;
  if (textSize >= 10) return 40;
  return 20;
}

function scoreContrast(contrastRatio) {
  if (contrastRatio >= 7) return 100;
  if (contrastRatio >= 4.5) return 85;
  if (contrastRatio >= 3) return 55;
  return 25;
}

function softenSeverity(severity, gap, maxSeverity = 'Critical') {
  const order = ['Critical', 'High', 'Medium', 'Low'];
  let idx = order.indexOf(severity);
  const maxIdx = order.indexOf(maxSeverity);

  if (gap < 4) idx = Math.min(idx + 2, 3);
  else if (gap < 10) idx = Math.min(idx + 1, 3);

  idx = Math.max(idx, maxIdx);
  return order[Math.min(idx, 3)];
}

function detectUiAlignmentIssues(analysis) {
  const { alignmentScore, uiElementDensity, designTypeLabel } = analysis;
  if (alignmentScore >= 88 && uiElementDensity < 50) return null;

  const gap = Math.max(88 - alignmentScore, uiElementDensity - 45);
  if (gap < 3) return null;

  return {
    id: 'ui-alignment',
    type: 'Alignment Issues',
    severity: softenSeverity(gap > 20 ? 'High' : 'Medium', gap, 'Medium'),
    priority: gap + (uiElementDensity > 55 ? 15 : 0),
    description: `Grid alignment scored ${alignmentScore}% across ${uiElementDensity}% UI density — navigation bars, cards, and buttons may sit off the 8px grid.`,
    recommendation: 'Apply a consistent 8px spacing scale between interface elements and snap controls to column edges.',
    category: 'Alignment',
  };
}

function detectUiSpacing(analysis) {
  const { spacingConsistencyScore, uiElementDensity } = analysis;
  if (spacingConsistencyScore >= 82 || uiElementDensity < 35) return null;

  const gap = 82 - spacingConsistencyScore;
  if (gap < 4) return null;

  return {
    id: 'ui-button-spacing',
    type: 'Inconsistent Spacing',
    severity: softenSeverity(gap > 18 ? 'High' : 'Medium', gap, 'Medium'),
    priority: gap + 5,
    description: `Button and component padding varies across the layout (${spacingConsistencyScore}% spacing consistency).`,
    recommendation: 'Standardize button padding to 12–16px vertical and 20–24px horizontal across all interactive elements.',
    category: 'Spacing',
  };
}

function detectUiClutter(analysis) {
  const { uiElementDensity, edgeDensityPerK } = analysis;
  if (uiElementDensity < 42) return null;

  const gap = uiElementDensity - 42;
  return {
    id: 'ui-clutter',
    type: 'Visual Clutter',
    severity: softenSeverity(gap > 22 ? 'High' : 'Medium', gap, 'Medium'),
    priority: gap + 10,
    description: `Interface scan detected ${uiElementDensity}% element density (${edgeDensityPerK} edge regions) — the screen packs too many controls into view.`,
    recommendation: 'Group secondary actions into menus and increase whitespace between component groups by 16–24px.',
    category: 'Hierarchy',
  };
}

function detectUiAccessibility(analysis) {
  const { estimatedContrastRatio, estimatedTextSize } = analysis;
  const risks = [];
  if (estimatedContrastRatio < 4.5) risks.push('label contrast');
  if (estimatedTextSize < 12) risks.push('small UI labels');
  if (risks.length === 0) return null;

  const severity =
    estimatedContrastRatio < 3.2 || estimatedTextSize < 10
      ? 'High'
      : 'Medium';

  return {
    id: 'ui-accessibility',
    type: 'Accessibility Risks',
    severity,
    priority: severity === 'High' ? 30 : 18,
    description: `Accessibility review flagged ${risks.join(' and ')} in this UI mockup.`,
    recommendation: 'Raise label contrast to 4.5:1 minimum and set helper text to at least 12px for touch-target legibility.',
    category: 'Accessibility',
  };
}

function detectUiLayoutBalance(analysis) {
  const { visualBalanceScore, orientation } = analysis;
  if (visualBalanceScore >= 72) return null;

  const gap = 72 - visualBalanceScore;
  if (gap < 5) return null;

  return {
    id: 'ui-layout-balance',
    type: 'Layout Balance',
    severity: 'Low',
    priority: gap,
    description: `Visual weight skews toward one side of this ${orientation} UI canvas (${visualBalanceScore}% balance).`,
    recommendation: 'Redistribute primary actions and content blocks to create a more balanced vertical rhythm.',
    category: 'Alignment',
  };
}

function detectMarketingHierarchy(analysis) {
  const { visualHierarchyScore } = analysis;
  if (visualHierarchyScore >= 78) return null;

  const gap = 78 - visualHierarchyScore;
  if (gap < 3) return null;

  return {
    id: 'marketing-hierarchy',
    type: 'Poor Hierarchy',
    severity: softenSeverity(gap > 18 ? 'High' : 'Medium', gap, 'Medium'),
    priority: gap + 12,
    description: `Headline, subhead, and CTA levels scored ${visualHierarchyScore}% hierarchy clarity — offer messaging may not scan in under 2 seconds.`,
    recommendation: 'Increase heading size by 20–30% to strengthen visual hierarchy in this marketing banner.',
    category: 'Hierarchy',
  };
}

function detectMarketingContrast(analysis) {
  const { estimatedContrastRatio } = analysis;
  if (estimatedContrastRatio >= 4.8) return null;

  const gap = 4.8 - estimatedContrastRatio;
  if (gap < 0.15) return null;

  return {
    id: 'marketing-contrast',
    type: 'Low Contrast',
    severity: softenSeverity(estimatedContrastRatio < 3.5 ? 'High' : 'Medium', gap * 10, 'Medium'),
    priority: gap * 15 + 10,
    description: `CTA and headline zones estimate ${estimatedContrastRatio.toFixed(1)}:1 contrast — below the 4.8:1 threshold for banner readability.`,
    recommendation: 'Darken body text or lighten background panels behind CTAs to reach at least 4.8:1 contrast.',
    category: 'Accessibility',
  };
}

function detectMarketingClutter(analysis) {
  const { colorComplexity } = analysis;
  if (colorComplexity < 58) return null;

  const gap = colorComplexity - 58;
  if (gap < 5) return null;

  return {
    id: 'marketing-clutter',
    type: 'Visual Clutter',
    severity: softenSeverity(gap > 30 ? 'High' : 'Medium', gap, 'Medium'),
    priority: gap + 8,
    description: `${colorComplexity} distinct color regions compete for attention — decorative elements may dilute the primary message.`,
    recommendation: 'Limit the palette to 3 core colors and remove non-essential graphics near the call-to-action.',
    category: 'Hierarchy',
  };
}

function detectMarketingReadability(analysis) {
  const { estimatedTextSize, estimatedContrastRatio } = analysis;
  if (estimatedTextSize >= 14 && estimatedContrastRatio >= 4.5) return null;

  return {
    id: 'marketing-readability',
    type: 'Small Text',
    severity: estimatedTextSize < 11 ? 'High' : 'Medium',
    priority: estimatedTextSize < 11 ? 22 : 14,
    description: `Supporting copy averages ~${estimatedTextSize}px — banner subtext may be unreadable at typical ad display sizes.`,
    recommendation: 'Set supporting copy to 14px minimum and keep line length under 60 characters for banner formats.',
    category: 'Readability',
  };
}

function detectMarketingCtaVisibility(analysis) {
  const { visualHierarchyScore, saturationVariance, estimatedContrastRatio } = analysis;
  if (visualHierarchyScore >= 70 && estimatedContrastRatio >= 4.5) return null;
  if (saturationVariance < 0.015) return null;

  return {
    id: 'marketing-cta',
    type: 'CTA Visibility',
    severity: 'Medium',
    priority: 16,
    description: 'The call-to-action lacks sufficient size or color separation from surrounding content.',
    recommendation: 'Increase CTA button size by 15–20% and use a high-contrast fill color distinct from the background palette.',
    category: 'Hierarchy',
  };
}

function detectPresentationTextDensity(analysis) {
  const { textDensityScore, textBandCount } = analysis;
  if (textDensityScore < 62) return null;

  const gap = textDensityScore - 62;
  return {
    id: 'presentation-text-density',
    type: 'Text Density',
    severity: softenSeverity(gap > 22 ? 'High' : 'Medium', gap, 'Medium'),
    priority: gap + 14,
    description: `${textBandCount} text bands detected with ${textDensityScore}% content density — this slide exceeds recommended copy limits.`,
    recommendation: 'Limit each slide to one key idea, 6 bullet points maximum, and 30 words per bullet.',
    category: 'Readability',
  };
}

function detectPresentationSpacing(analysis) {
  const { spacingConsistencyScore, whitespaceRatio } = analysis;
  if (spacingConsistencyScore >= 80 && whitespaceRatio >= 0.22) return null;

  const gap = Math.max(80 - spacingConsistencyScore, (0.22 - whitespaceRatio) * 100);
  if (gap < 4) return null;

  return {
    id: 'presentation-spacing',
    type: 'Inconsistent Spacing',
    severity: softenSeverity(gap > 16 ? 'Medium' : 'Low', gap, 'Low'),
    priority: gap + 6,
    description: `Slide margins and bullet spacing scored ${spacingConsistencyScore}% — content blocks sit unevenly on the canvas.`,
    recommendation: 'Apply 48px outer margins and 24px vertical spacing between bullet groups for consistent slide rhythm.',
    category: 'Spacing',
  };
}

function detectPresentationHierarchy(analysis) {
  const { visualHierarchyScore } = analysis;
  if (visualHierarchyScore >= 76) return null;

  const gap = 76 - visualHierarchyScore;
  if (gap < 4) return null;

  return {
    id: 'presentation-hierarchy',
    type: 'Poor Hierarchy',
    severity: softenSeverity(gap > 15 ? 'Medium' : 'Low', gap, 'Low'),
    priority: gap + 5,
    description: `Information hierarchy scored ${visualHierarchyScore}% — slide title, body, and footnotes lack clear size differentiation.`,
    recommendation: 'Use a 32px slide title, 20px section headers, and 16px body text to establish a three-level hierarchy.',
    category: 'Hierarchy',
  };
}

function detectPresentationReadability(analysis) {
  const { estimatedTextSize, whitespaceRatio } = analysis;
  if (estimatedTextSize >= 16 && whitespaceRatio >= 0.2) return null;

  return {
    id: 'presentation-readability',
    type: 'Slide Readability',
    severity: estimatedTextSize < 13 ? 'Medium' : 'Low',
    priority: estimatedTextSize < 13 ? 12 : 6,
    description: `Body text regions estimate ~${estimatedTextSize}px with ${Math.round(whitespaceRatio * 100)}% whitespace — projected slides may strain audience reading distance.`,
    recommendation: 'Increase body text to 18–24px for presentation viewing and expand line spacing to 1.4×.',
    category: 'Readability',
  };
}

function detectPresentationOrganization(analysis) {
  const { textBandCount, horizontalEdgeRatio } = analysis;
  if (textBandCount < 6 || horizontalEdgeRatio < 0.4) return null;

  return {
    id: 'presentation-organization',
    type: 'Content Organization',
    severity: 'Medium',
    priority: 11,
    description: 'Multiple parallel text columns detected without clear visual grouping or section dividers.',
    recommendation: 'Split dense content across two slides or add section headers to organize information into scannable blocks.',
    category: 'Spacing',
  };
}

function detectSocialBalance(analysis) {
  const { visualBalanceScore, orientation } = analysis;
  if (visualBalanceScore >= 74) return null;

  const gap = 74 - visualBalanceScore;
  if (gap < 4) return null;

  return {
    id: 'social-balance',
    type: 'Visual Balance',
    severity: softenSeverity(gap > 16 ? 'Medium' : 'Low', gap, 'Low'),
    priority: gap + 10,
    description: `Composition weight is uneven across this ${orientation} social post (${visualBalanceScore}% balance score).`,
    recommendation: 'Center the primary subject and offset secondary text to achieve balanced visual weight in feed previews.',
    category: 'Hierarchy',
  };
}

function detectSocialContrast(analysis) {
  const { estimatedContrastRatio } = analysis;
  if (estimatedContrastRatio >= 4.5) return null;

  const gap = 4.5 - estimatedContrastRatio;
  if (gap < 0.1) return null;

  return {
    id: 'social-contrast',
    type: 'Low Contrast',
    severity: softenSeverity(estimatedContrastRatio < 3.2 ? 'High' : 'Medium', gap * 10, 'Medium'),
    priority: gap * 12 + 8,
    description: `Primary message areas estimate ${estimatedContrastRatio.toFixed(1)}:1 contrast — may wash out in mobile feed scrolling.`,
    recommendation: 'Add a semi-transparent overlay behind text or switch to high-contrast type colors for feed visibility.',
    category: 'Accessibility',
  };
}

function detectSocialReadability(analysis) {
  const { estimatedTextSize } = analysis;
  if (estimatedTextSize >= 14) return null;

  const gap = 14 - estimatedTextSize;
  if (gap < 1) return null;

  return {
    id: 'social-readability',
    type: 'Small Text',
    severity: softenSeverity(gap > 4 ? 'Medium' : 'Low', gap, 'Low'),
    priority: gap + 7,
    description: `Overlay text averages ~${estimatedTextSize}px — likely too small for mobile feed viewing at arm's length.`,
    recommendation: 'Set social post headline text to 24–32px and body copy to at least 16px for mobile readability.',
    category: 'Readability',
  };
}

function detectSocialComposition(analysis) {
  const { visualHierarchyScore, colorComplexity } = analysis;
  if (visualHierarchyScore >= 72 && colorComplexity < 55) return null;

  const gap = Math.max(72 - visualHierarchyScore, colorComplexity - 55);
  if (gap < 5) return null;

  return {
    id: 'social-composition',
    type: 'Composition',
    severity: 'Medium',
    priority: gap + 4,
    description: 'Focal point and supporting elements compete — the post may not communicate a single clear message at thumbnail size.',
    recommendation: 'Choose one hero element, crop tightly around it, and reduce secondary graphics to improve engagement potential.',
    category: 'Hierarchy',
  };
}

function detectSocialAccessibility(analysis) {
  const { estimatedContrastRatio, estimatedTextSize, visualBalanceScore } = analysis;
  const risks = [];
  if (estimatedContrastRatio < 4.5) risks.push('text contrast');
  if (estimatedTextSize < 13) risks.push('small overlay text');
  if (visualBalanceScore < 68) risks.push('composition imbalance');
  if (risks.length < 2) return null;

  return {
    id: 'social-accessibility',
    type: 'Accessibility Risks',
    severity: 'Medium',
    priority: 15,
    description: `Social accessibility check noted ${risks.join(' and ')} for this creative.`,
    recommendation: 'Test the post at thumbnail size and ensure text remains legible with sufficient contrast on both light and dark mode feeds.',
    category: 'Accessibility',
  };
}

function detectFormatMismatch(analysis) {
  if (analysis.aspectRatioMatch) return null;

  return {
    id: 'wrong-aspect-ratio',
    type: 'Format Mismatch',
    severity: analysis.designType === 'instagram-story' ? 'High' : 'Medium',
    priority: 25,
    description: `${analysis.orientation} canvas (${analysis.width}×${analysis.height}px) doesn't match ${analysis.designTypeLabel} export proportions.`,
    recommendation: `Resize your canvas to match ${analysis.designTypeLabel} specifications in Adobe Express before publishing.`,
    category: 'Alignment',
  };
}

function detectLowResolution(analysis) {
  if (analysis.resolutionSufficient) return null;

  return {
    id: 'low-resolution',
    type: 'Low Resolution',
    severity: analysis.resolutionScale < 0.55 ? 'High' : 'Medium',
    priority: analysis.resolutionScale < 0.55 ? 28 : 16,
    description: `Export at ${analysis.width}×${analysis.height}px is ${Math.round(analysis.resolutionScale * 100)}% of recommended size for ${analysis.designTypeLabel}.`,
    recommendation: 'Increase canvas dimensions to meet platform export requirements and avoid blurry output on high-DPI screens.',
    category: 'Readability',
  };
}

function detectContentOverflow(analysis) {
  if (!analysis.contentOverflow) return null;

  return {
    id: 'content-overflow',
    type: 'Content Overflow',
    severity: analysis.designType === 'instagram-story' ? 'High' : 'Medium',
    priority: 20,
    description:
      analysis.designType === 'instagram-story'
        ? 'Content extends into story safe-zone margins where platform UI overlays appear.'
        : 'Visual elements extend toward canvas edges and may clip on export.',
    recommendation:
      analysis.designType === 'instagram-story'
        ? 'Keep headlines and CTAs within the center 80% of a 9:16 canvas to avoid platform chrome overlap.'
        : 'Add 40px safe margins on all sides before exporting your design.',
    category: 'Readability',
  };
}

const DESIGN_TYPE_DETECTORS = {
  'ui-mockup': [
    detectUiAlignmentIssues,
    detectUiSpacing,
    detectUiClutter,
    detectUiAccessibility,
    detectUiLayoutBalance,
    detectFormatMismatch,
    detectLowResolution,
    detectContentOverflow,
  ],
  'marketing-banner': [
    detectMarketingHierarchy,
    detectMarketingContrast,
    detectMarketingClutter,
    detectMarketingReadability,
    detectMarketingCtaVisibility,
    detectFormatMismatch,
    detectLowResolution,
    detectContentOverflow,
  ],
  presentation: [
    detectPresentationTextDensity,
    detectPresentationSpacing,
    detectPresentationHierarchy,
    detectPresentationReadability,
    detectPresentationOrganization,
    detectFormatMismatch,
    detectLowResolution,
    detectContentOverflow,
  ],
  'social-media-post': [
    detectSocialBalance,
    detectSocialContrast,
    detectSocialReadability,
    detectSocialComposition,
    detectSocialAccessibility,
    detectFormatMismatch,
    detectLowResolution,
    detectContentOverflow,
  ],
  'instagram-story': [
    detectSocialBalance,
    detectSocialContrast,
    detectSocialReadability,
    detectSocialComposition,
    detectSocialAccessibility,
    detectFormatMismatch,
    detectLowResolution,
    detectContentOverflow,
  ],
};

function runDesignTypeDetectors(analysis) {
  const detectors = DESIGN_TYPE_DETECTORS[analysis.designType] || DESIGN_TYPE_DETECTORS['social-media-post'];
  return detectors.map((fn) => fn(analysis)).filter(Boolean);
}

function calibrateSeverities(issues, overallScore) {
  const limits = getIssueLimits(overallScore);
  let sorted = [...issues].sort((a, b) => (b.priority || 0) - (a.priority || 0));

  if (sorted.length > limits.max) {
    sorted = sorted.slice(0, limits.max);
  }

  let criticalCount = 0;
  const maxCritical = overallScore >= 75 ? 1 : overallScore >= 50 ? 2 : 3;

  return sorted.map((issue, index) => {
    let severity = issue.severity;

    if (severity === 'Critical') {
      if (criticalCount >= maxCritical) severity = 'High';
      else criticalCount++;
    }

    if (overallScore >= 88 && severity === 'High' && index > 0) {
      severity = 'Medium';
    }

    if (overallScore >= 90 && severity === 'Medium' && index > 0) {
      severity = 'Low';
    }

    const { priority, ...rest } = issue;
    return { ...rest, severity };
  });
}

function buildSmartSummary(analysis, categoryScores, issues) {
  const { designTypeLabel, orientation, width, height, contentProfile } = analysis;

  const profilePhrases = {
    'ui-screenshot': 'UI-heavy layout with dense interactive regions',
    'marketing-poster': 'marketing creative with headline and CTA focal zones',
    'presentation-slide': 'slide-style layout with structured text blocks',
    'social-creative': 'social feed creative with centered composition',
    mixed: 'mixed layout with varied content zones',
  };

  const layoutDesc = profilePhrases[contentProfile] || profilePhrases.mixed;
  const typeLabel = designTypeLabel.toLowerCase();

  const scores = Object.entries(categoryScores).map(([key, score]) => ({
    key,
    label: CATEGORY_LABELS[key],
    score,
  }));

  scores.sort((a, b) => b.score - a.score);
  const strong = scores.filter((s) => s.score >= 78).slice(0, 2);
  const weak = scores.filter((s) => s.score < 72).slice(-2).reverse();

  const strongText =
    strong.length > 0
      ? strong.map((s) => s.label.toLowerCase()).join(' and ')
      : null;
  const weakText =
    weak.length > 0 ? weak.map((s) => s.label.toLowerCase()).join(' and ') : null;

  let summary = `Analyzed a ${width}×${height}px ${orientation} ${typeLabel} with ${layoutDesc}.`;

  if (strongText && weakText) {
    summary += ` ${strongText.charAt(0).toUpperCase() + strongText.slice(1)} ${strong.length > 1 ? 'are' : 'is'} generally strong, but ${weakText} reduce overall quality`;
    if (issues.some((i) => i.category === 'Accessibility')) {
      summary += ' and accessibility';
    }
    summary += '.';
  } else if (weakText) {
    summary += ` Weak areas include ${weakText}`;
    if (issues.length > 0) {
      summary += `, with ${issues.length} issue${issues.length !== 1 ? 's' : ''} flagged for review`;
    }
    summary += '.';
  } else if (strongText) {
    summary += ` Strong ${strongText} support a polished, publish-ready design.`;
  } else {
    summary += ` ${issues.length} issue${issues.length !== 1 ? 's' : ''} were identified across layout and readability checks.`;
  }

  if (!analysis.aspectRatioMatch) {
    summary += ' Canvas proportions differ from the recommended export format.';
  }

  return summary;
}

function generateRecommendations(issues, analysis) {
  const recommendations = [];
  const seen = new Set();

  issues.forEach((issue) => {
    if (!seen.has(issue.recommendation)) {
      seen.add(issue.recommendation);
      recommendations.push({
        id: `rec-${issue.id}`,
        text: issue.recommendation,
        priority: issue.severity,
        category: issue.category,
      });
    }
  });

  return recommendations.sort(
    (a, b) => (SEVERITY_RANK[a.priority] ?? 3) - (SEVERITY_RANK[b.priority] ?? 3)
  );
}

function countBySeverity(issues) {
  return issues.reduce(
    (acc, issue) => {
      acc[issue.severity] = (acc[issue.severity] || 0) + 1;
      return acc;
    },
    { Critical: 0, High: 0, Medium: 0, Low: 0 }
  );
}

function computeCategoryScores(analysis) {
  const contrastRatio = analysis.estimatedContrastRatio;
  const textSize = analysis.estimatedTextSize;
  const designType = analysis.designType;

  let accessibility = clamp(
    (scoreContrast(contrastRatio) + scoreTextSize(textSize) + (analysis.resolutionScore ?? 85)) / 3
  );
  let alignment = clamp(
    ((analysis.alignmentScore ?? 70) + (analysis.aspectRatioScore ?? 90)) / 2
  );
  let spacing = scoreFromMetric(analysis.spacingConsistencyScore ?? 70);
  let hierarchy = clamp(
    ((analysis.visualHierarchyScore ?? 70) + (analysis.visualBalanceScore ?? 75)) / 2
  );
  let readability = clamp(
    (scoreTextSize(textSize) +
      (analysis.contentOverflow ? 35 : 100) +
      (analysis.resolutionScore ?? 85) -
      (analysis.textDensityScore > 65 ? 10 : 0)) /
      3
  );

  if (designType === 'ui-mockup') {
    alignment = clamp(alignment * 0.97 + (analysis.uiElementDensity > 50 ? -5 : 3));
    spacing = clamp(spacing * 0.96 + (analysis.uiElementDensity > 45 ? -4 : 2));
    hierarchy = clamp(hierarchy * 0.95);
  }

  if (designType === 'marketing-banner') {
    hierarchy = clamp(hierarchy * 0.94 + (analysis.saturationVariance > 0.02 ? 2 : 0));
    readability = clamp(readability * 0.96);
    accessibility = clamp(accessibility * 0.95 + (contrastRatio < 4.5 ? -5 : 3));
  }

  if (designType === 'presentation') {
    spacing = clamp(spacing * 0.93 + (analysis.whitespaceRatio < 0.2 ? -6 : 4));
    readability = clamp(readability * 0.94 - (analysis.textDensityScore > 60 ? 5 : 0));
    hierarchy = clamp(hierarchy * 0.96);
  }

  if (designType === 'social-media-post' || designType === 'instagram-story') {
    hierarchy = clamp((hierarchy + (analysis.visualBalanceScore ?? 75)) / 2);
    accessibility = clamp(accessibility * 0.96 + (contrastRatio < 4.5 ? -4 : 2));
    readability = clamp(readability * 0.97);
  }

  return { accessibility, alignment, spacing, hierarchy, readability };
}

function scoreFromMetric(value) {
  return clamp(value);
}

function buildAuditFromMetrics(metrics) {
  const categoryScores = computeCategoryScores(metrics);

  const overallScore = clamp(
    Object.values(categoryScores).reduce((s, v) => s + v, 0) /
      Object.keys(categoryScores).length
  );

  const rawIssues = runDesignTypeDetectors(metrics);
  const issues = calibrateSeverities(rawIssues, overallScore);
  const severityBreakdown = countBySeverity(issues);
  const recommendations = generateRecommendations(issues, metrics);
  const qualityStatus = getQualityStatus(overallScore);
  const analysisSummary = buildSmartSummary(metrics, categoryScores, issues);

  return {
    overallScore,
    qualityStatus,
    issueCount: issues.length,
    severityBreakdown,
    categoryScores,
    issues,
    recommendations,
    auditedAt: new Date().toISOString(),
    analysisSummary,
    designTypeLabel: metrics.designTypeLabel ?? null,
    imageDimensions: metrics.width
      ? { width: metrics.width, height: metrics.height }
      : null,
    metrics: { ...metrics },
  };
}

/**
 * Run a design audit from image analysis results.
 * @param {Object} analysis - Output from analyzeImage()
 * @returns {Object} Complete audit report
 */
export function runImageDesignAudit(analysis) {
  return buildAuditFromMetrics(analysis);
}
