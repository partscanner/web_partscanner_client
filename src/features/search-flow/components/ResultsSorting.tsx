// import React from 'react';
// import { useTranslation } from 'react-i18next';
// import { RefreshCw, Grid3X3, SortAsc, SortDesc } from 'lucide-react';

// interface ResultsSortingProps {
//     sortBy: 'price' | 'rating' | 'delivery' | 'platform';
//     sortOrder: 'asc' | 'desc';
//     resultsCount: number;
//     isLoading: boolean;
//     onSortChange: (sortBy: 'price' | 'rating' | 'delivery' | 'platform') => void;
//     onSortOrderChange: (order: 'asc' | 'desc') => void;
//     onRefresh: () => void;
// }

// export default function ResultsSorting({
//     sortBy,
//     sortOrder,
//     resultsCount,
//     isLoading,
//     onSortChange,
//     onSortOrderChange,
//     onRefresh
// }: ResultsSortingProps) {
//     const { t } = useTranslation();

//     return (
//         <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl p-6">
//             <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
//                 <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
//                     <span className="text-lg font-semibold text-gray-800 flex items-center gap-2">
//                         <Grid3X3 className="w-5 h-5 text-blue-600" />
//                         {t('results.sortBy')}
//                     </span>

//                     <div className="flex flex-wrap items-center gap-3">
//                         <select
//                             value={sortBy}
//                             onChange={(e) => onSortChange(e.target.value as any)}
//                             aria-label={t('results.sortBy')}
//                             className="border-2 border-gray-300 rounded-xl px-4 py-3 bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 font-medium text-gray-700 min-w-[140px]"
//                         >
//                             <option value="price">{t('results.sortOptions.price')}</option>
//                             <option value="rating">{t('results.sortOptions.rating')}</option>
//                             <option value="delivery">{t('results.sortOptions.delivery')}</option>
//                             <option value="platform">{t('results.sortOptions.platform')}</option>
//                         </select>

//                         <button
//                             onClick={() => onSortOrderChange(sortOrder === 'asc' ? 'desc' : 'asc')}
//                             className="flex items-center gap-2 px-4 py-3 border-2 border-gray-300 rounded-xl bg-white hover:bg-gray-50 transition-all duration-200 font-medium text-gray-700"
//                         >
//                             {sortOrder === 'asc' ? (
//                                 <SortAsc className="w-5 h-5 text-gray-600" />
//                             ) : (
//                                 <SortDesc className="w-5 h-5 text-gray-600" />
//                             )}
//                             <span>{t(`results.sortOrder.${sortOrder}`)}</span>
//                         </button>
//                     </div>
//                 </div>

//                 <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
//                     <button
//                         onClick={onRefresh}
//                         disabled={isLoading}
//                         className="flex items-center gap-2 px-4 py-3 text-blue-600 hover:text-blue-700 disabled:opacity-50 rounded-xl hover:bg-blue-50 transition-all duration-200 font-medium"
//                     >
//                         <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
//                         <span>{t('results.refresh')}</span>
//                     </button>

//                     <div className="flex items-center gap-2 text-gray-700 bg-white px-4 py-3 rounded-xl border-2 border-gray-200">
//                         <span className="text-2xl font-bold text-blue-600">{resultsCount}</span>
//                         <span className="font-semibold">{t('results.resultsFound')}</span>
//                     </div>
//                 </div>
//             </div>
//         </div>
//     );
// }
