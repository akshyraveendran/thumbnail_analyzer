
import React from 'react';
import { ThumbnailStats } from '../types';

interface AnalysisResultProps {
  stats: ThumbnailStats | null;
}

const AnalysisResult: React.FC<AnalysisResultProps> = ({ stats }) => {
  const formatScore = (score: number | undefined) => {
    return score !== undefined ? `${score}/100` : '--';
  };

  // Helper for Badge Colors
  const getBadgeColor = (color: 'red' | 'yellow' | 'green' | 'blue' | 'gray') => {
    switch (color) {
      case 'red': return 'bg-red-100 text-red-700 border-red-200';
      case 'yellow': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'green': return 'bg-green-100 text-green-700 border-green-200';
      case 'blue': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  // Brightness Logic
  const getBrightnessInfo = (score: number) => {
    if (score <= 30) return { label: 'Too Dark', color: 'red' as const };
    if (score <= 70) return { label: 'Good', color: 'green' as const };
    return { label: 'Too Bright', color: 'yellow' as const };
  };

  // Contrast Logic
  const getContrastInfo = (score: number) => {
    if (score <= 25) return { label: 'Low Contrast', color: 'red' as const };
    if (score <= 70) return { label: 'Good Contrast', color: 'green' as const };
    return { label: 'High Contrast', color: 'blue' as const };
  };

  // Readability Logic
  const getReadabilityInfo = (score: number) => {
    if (score <= 39) return { label: 'Hard to Read', color: 'red' as const };
    if (score <= 69) return { label: 'Acceptable', color: 'yellow' as const };
    return { label: 'Highly Readable', color: 'green' as const };
  };

  // Clickability Logic
  const getClickabilityInfo = (score: number) => {
    if (score <= 39) return { label: 'Low', color: 'red' as const };
    if (score <= 69) return { label: 'Average', color: 'yellow' as const };
    return { label: 'High', color: 'green' as const };
  };

  // --- Final Summary Logic ---
  const getActionableItems = (s: ThumbnailStats) => {
    const items = [];
    if (s.brightnessScore < 30) items.push("The image is too dark. Increase exposure or add a lighter background.");
    if (s.brightnessScore > 80) items.push("The image is too bright. Add shadows or darken the background.");
    if (s.contrastScore < 25) items.push("Low contrast reduces clarity. Add stronger color separation.");
    if (s.readabilityScore < 40) items.push("Text is hard to read. Increase size, contrast, or remove clutter.");
    if (s.colorPopScore < 30) items.push("Colors look dull. Add more saturation or a bold accent color.");
    
    // Add a positive note if clickability is high but we have items, just to be balanced? 
    // Actually prompt says "Generate a combined Overall Recommendation". We'll handle that separately.
    
    return items;
  };

  const getOverallStatus = (overall: number) => {
    if (overall >= 70) return { text: "Strong Thumbnail", color: 'green' as const, desc: "Strong thumbnail with high potential." };
    if (overall >= 40) return { text: "Needs Improvements", color: 'yellow' as const, desc: "Decent but could be improved." };
    return { text: "Low Quality", color: 'red' as const, desc: "Needs significant improvements." };
  };

  const bInfo = stats ? getBrightnessInfo(stats.brightnessScore) : null;
  const cInfo = stats ? getContrastInfo(stats.contrastScore) : null;
  const rInfo = stats ? getReadabilityInfo(stats.readabilityScore) : null;
  const clkInfo = stats ? getClickabilityInfo(stats.clickabilityScore) : null;

  // Calculate Overall Score
  const overallScore = stats 
    ? Math.round((stats.brightnessScore + stats.contrastScore + stats.readabilityScore + stats.clickabilityScore) / 4) 
    : 0;
  
  const overallStatus = stats ? getOverallStatus(overallScore) : null;
  const actionItems = stats ? getActionableItems(stats) : [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Brightness Card */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden">
          <div className="flex items-start justify-between mb-4">
            <div>
               <h3 className="text-lg font-bold text-gray-800">Brightness</h3>
               <span className="text-sm text-gray-500">Light Distribution</span>
            </div>
            {bInfo && (
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBadgeColor(bInfo.color)}`}>
                {bInfo.label}
              </span>
            )}
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mb-3">
            {stats ? formatScore(stats.brightnessScore) : '--'}
          </div>
          <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
            <div 
              className={`h-full transition-all duration-1000 ease-out ${bInfo ? getBadgeColor(bInfo.color).split(' ')[0].replace('bg-', 'bg-').replace('-100', '-500') : 'bg-gray-300'}`} 
              style={{ width: stats ? `${stats.brightnessScore}%` : '0%' }}
            ></div>
          </div>
        </div>

        {/* Contrast Card */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-800">Contrast</h3>
              <span className="text-sm text-gray-500">Visual Pop</span>
            </div>
            {cInfo && (
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBadgeColor(cInfo.color)}`}>
                {cInfo.label}
              </span>
            )}
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mb-3">
            {stats ? formatScore(stats.contrastScore) : '--'}
          </div>
          <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
             <div 
              className={`h-full transition-all duration-1000 ease-out ${cInfo ? getBadgeColor(cInfo.color).split(' ')[0].replace('bg-', 'bg-').replace('-100', '-500') : 'bg-gray-300'}`} 
              style={{ width: stats ? `${stats.contrastScore}%` : '0%' }}
            ></div>
          </div>
        </div>

        {/* Readability Card */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h3 className="text-lg font-bold text-gray-800">Text Readability</h3>
              <span className="text-sm text-gray-500">Clarity & Edges</span>
            </div>
            {rInfo && (
              <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBadgeColor(rInfo.color)}`}>
                {rInfo.label}
              </span>
            )}
            {!rInfo && <span className="text-xs font-medium bg-gray-100 text-gray-500 px-2 py-1 rounded">Pending</span>}
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mb-3">
            {stats ? formatScore(stats.readabilityScore) : '--'}
          </div>
          <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
            <div 
               className={`h-full transition-all duration-1000 ease-out ${rInfo ? getBadgeColor(rInfo.color).split(' ')[0].replace('bg-', 'bg-').replace('-100', '-500') : 'bg-gray-300'}`} 
               style={{ width: stats ? `${stats.readabilityScore}%` : '0%' }}
            ></div>
          </div>
        </div>

        {/* Clickability Card */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div>
               <h3 className="text-lg font-bold text-gray-800">Clickability</h3>
               <span className="text-sm text-gray-500">Overall Impact</span>
            </div>
            {clkInfo && (
               <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBadgeColor(clkInfo.color)}`}>
                 {clkInfo.label}
               </span>
            )}
            {!clkInfo && <span className="text-xs font-medium bg-gray-100 text-gray-500 px-2 py-1 rounded">Pending</span>}
          </div>
          <div className="text-3xl font-extrabold text-gray-900 mb-3">
             {stats ? formatScore(stats.clickabilityScore) : '--'}
          </div>
          <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
            <div 
               className={`h-full transition-all duration-1000 ease-out ${clkInfo ? getBadgeColor(clkInfo.color).split(' ')[0].replace('bg-', 'bg-').replace('-100', '-500') : 'bg-gray-300'}`} 
               style={{ width: stats ? `${stats.clickabilityScore}%` : '0%' }}
            ></div>
          </div>
        </div>
      </div>

      {/* FINAL SUMMARY & RECOMMENDATIONS SECTION */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-8 rounded-2xl border border-gray-200 shadow-md">
        <h3 className="text-2xl font-extrabold text-gray-900 mb-6 flex items-center gap-2">
          Final Summary
        </h3>

        {stats && overallStatus ? (
          <div className="flex flex-col md:flex-row gap-8">
            {/* Left: Overall Score & Status */}
            <div className="flex-shrink-0 flex flex-col items-center justify-center bg-white p-6 rounded-xl shadow-sm border border-gray-200 min-w-[200px]">
              <div className="relative w-32 h-32 flex items-center justify-center">
                <svg className="w-full h-full" viewBox="0 0 36 36">
                  <path
                    className="text-gray-100"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                  />
                  <path
                    className={`${getBadgeColor(overallStatus.color).split(' ')[1].replace('text-', 'text-')}`}
                    strokeDasharray={`${overallScore}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute flex flex-col items-center">
                  <span className="text-4xl font-black text-gray-900">{overallScore}</span>
                  <span className="text-xs uppercase font-bold text-gray-400">Overall</span>
                </div>
              </div>
              <div className={`mt-4 px-4 py-1.5 rounded-full text-sm font-bold border ${getBadgeColor(overallStatus.color)}`}>
                {overallStatus.text}
              </div>
            </div>

            {/* Right: Recommendations & Action Items */}
            <div className="flex-grow space-y-4">
              <p className="text-lg text-gray-700 font-medium">
                {overallStatus.desc}
              </p>

              {/* Action Items / What to Fix */}
              {actionItems.length > 0 ? (
                <div className="bg-white rounded-lg p-5 border border-red-100 shadow-sm">
                  <h4 className="text-sm font-bold text-red-600 uppercase tracking-wider mb-3">What to Fix</h4>
                  <ul className="space-y-2">
                    {actionItems.map((item, idx) => (
                      <li key={idx} className="flex items-start gap-3 text-gray-600">
                         <span className="mt-1 flex-shrink-0 w-1.5 h-1.5 rounded-full bg-red-400"></span>
                         <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="bg-green-50 rounded-lg p-5 border border-green-100">
                  <h4 className="text-sm font-bold text-green-700 uppercase tracking-wider mb-2">Great Job!</h4>
                  <p className="text-green-800">
                    Your thumbnail hits all the key metrics. It has strong contrast, readable text, and good color saturation. High potential for a strong Click-Through Rate!
                  </p>
                </div>
              )}
              
              {/* Positive Reinforcement (Optional) */}
              {actionItems.length > 0 && stats.clickabilityScore > 70 && (
                <p className="text-sm text-green-600 font-medium mt-2">
                  <span className="mr-2">✓</span>
                  Despite some issues, your overall clickability potential is still strong!
                </p>
              )}
            </div>
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            Waiting for analysis results...
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalysisResult;