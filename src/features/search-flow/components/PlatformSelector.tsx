// import React from 'react';
// import { useTranslation } from 'react-i18next';
// import { Platform } from '../../../services/platform-search/types';

// interface ProgressEntry {
//     isSearching: boolean;
//     isComplete: boolean;
//     resultsCount: number;
//     error?: string;
// }

// interface PlatformSelectorProps {
//     platforms: Platform[];
//     selectedPlatforms: string[];
//     searchProgress: Record<string, ProgressEntry>;
//     onTogglePlatform: (platformId: string) => void;
// }

// export default function PlatformSelector({
//     platforms,
//     selectedPlatforms,
//     searchProgress,
//     onTogglePlatform
// }: PlatformSelectorProps) {
//     const { t } = useTranslation();

//     return (
//         // <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8 mb-6">
//             {/* <h2 className="text-xl font-bold text-gray-800 mb-6">{t('results.searchPlatforms')}</h2> */}

//             {/* <div className="flex flex-wrap gap-3">
//                 {platforms.map((platform) => (
//                     <button
//                         key={platform.id}
//                         onClick={() => onTogglePlatform(platform.id)}
//                         className={`flex items-center gap-3 px-5 py-3 rounded-xl border-2 transition-all duration-200 ${selectedPlatforms.includes(platform.id)
//                             ? 'border-blue-500 bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 shadow-md'
//                             : 'border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50'
//                             }`}
//                     >
//                         <span className="text-xl">{platform.logo}</span>
//                         <span className="font-semibold">{platform.name}</span>
//                         {searchProgress[platform.id]?.isComplete && (
//                             <span className="text-sm bg-white px-3 py-1 rounded-full font-medium">
//                                 {searchProgress[platform.id].resultsCount}
//                             </span>
//                         )}
//                     </button>
//                 ))}
//             </div> */}
//         // </div>
//     );
// }
