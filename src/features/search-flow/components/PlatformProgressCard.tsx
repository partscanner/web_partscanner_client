// import React from 'react';
// import { CheckCircle, Loader2 } from 'lucide-react';
// import type { Platform } from '../../../services/platformSearchService';

// export default function PlatformProgressCard({
//   platform,
//   progress
// }: {
//   platform: Platform;
//   progress: { isSearching: boolean; isComplete: boolean; resultsCount: number };
// }) {
//   const stateCls = progress.isComplete
//     ? 'border-emerald-200 bg-emerald-50'
//     : progress.isSearching
//     ? 'border-blue-200 bg-blue-50'
//     : 'border-gray-200 bg-gray-50';

//   return (
//     <div className={`p-4 rounded-xl border ${stateCls} shadow-sm`}>
//       <div className="flex items-center justify-between mb-2">
//         <div className="flex items-center gap-2">
//           <span className="text-xl">{platform.logo}</span>
//           <span className="font-semibold text-sm">{platform.name}</span>
//         </div>
//         {progress.isSearching && <Loader2 className="w-4 h-4 animate-spin text-blue-600" />}
//         {progress.isComplete && <CheckCircle className="w-4 h-4 text-emerald-600" />}
//       </div>
//       <div className="text-xs text-gray-600">
//         {progress.isComplete ? `${progress.resultsCount} תוצאות נמצאו` : progress.isSearching ? 'מחפש...' : 'ממתין'}
//       </div>
//     </div>
//   );
// }
