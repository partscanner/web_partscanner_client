// import React, { useState, useEffect } from 'react';
// import { X, Eye, EyeOff, ChevronDown, ChevronUp } from 'lucide-react';

// export interface DebugLog {
//   id: string;
//   timestamp: Date;
//   type: 'search' | 'api' | 'oem' | 'result' | 'error';
//   platform?: string;
//   message: string;
//   data?: any;
// }

// interface DebugPanelProps {
//   logs: DebugLog[];
//   onClear: () => void;
// }

// export const DebugPanel: React.FC<DebugPanelProps> = ({ logs, onClear }) => {
//   const [isVisible, setIsVisible] = useState(true);
//   const [isExpanded, setIsExpanded] = useState(true);
//   const [selectedTypes, setSelectedTypes] = useState<Set<string>>(
//     new Set(['search', 'api', 'oem', 'result', 'error'])
//   );

//   const filteredLogs = logs.filter(log => selectedTypes.has(log.type));

//   const getTypeIcon = (type: string) => {
//     switch (type) {
//       case 'search': return '🔍';
//       case 'api': return '📡';
//       case 'oem': return '🤖';
//       case 'result': return '✅';
//       case 'error': return '❌';
//       default: return '📝';
//     }
//   };

//   const getTypeColor = (type: string) => {
//     switch (type) {
//       case 'search': return 'text-blue-600';
//       case 'api': return 'text-purple-600';
//       case 'oem': return 'text-green-600';
//       case 'result': return 'text-emerald-600';
//       case 'error': return 'text-red-600';
//       default: return 'text-gray-600';
//     }
//   };

//   const getPlatformIcon = (platform?: string) => {
//     switch (platform) {
//       case 'amazon': return '📦';
//       case 'ebay': return '🏪';
//       case 'aliexpress': return '🛒';
//       case 'chatgpt': return '🤖';
//       default: return '';
//     }
//   };

//   const toggleTypeFilter = (type: string) => {
//     const newTypes = new Set(selectedTypes);
//     if (newTypes.has(type)) {
//       newTypes.delete(type);
//     } else {
//       newTypes.add(type);
//     }
//     setSelectedTypes(newTypes);
//   };

//   if (!isVisible) {
//     return (
//       <button
//         onClick={() => setIsVisible(true)}
//         className="fixed left-4 top-1/2 transform -translate-y-1/2 bg-blue-600 text-white p-2 rounded-r-lg shadow-lg z-50 hover:bg-blue-700 transition-colors"
//         title="הצג חלונית דיבוג"
//       >
//         <Eye className="w-4 h-4" />
//       </button>
//     );
//   }

//   return (
//     <div className="fixed left-0 top-0 h-full w-80 bg-white border-r border-gray-200 shadow-lg z-40 flex flex-col">
//       {/* Header */}
//       <div className="bg-gray-50 p-3 border-b border-gray-200 flex items-center justify-between">
//         <div className="flex items-center space-x-2">
//           <span className="font-semibold text-gray-800">דיבוג חיפוש</span>
//           <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
//             {filteredLogs.length}
//           </span>
//         </div>
//         <div className="flex items-center space-x-1">
//           <button
//             onClick={() => setIsExpanded(!isExpanded)}
//             className="p-1 hover:bg-gray-200 rounded"
//             title={isExpanded ? "כווץ" : "הרחב"}
//           >
//             {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
//           </button>
//           <button
//             onClick={() => setIsVisible(false)}
//             className="p-1 hover:bg-gray-200 rounded"
//             title="הסתר חלונית"
//           >
//             <EyeOff className="w-4 h-4" />
//           </button>
//         </div>
//       </div>

//       {isExpanded && (
//         <>
//           {/* Filters */}
//           <div className="p-3 border-b border-gray-200 bg-gray-50">
//             <div className="text-xs text-gray-600 mb-2">סינון לפי סוג:</div>
//             <div className="flex flex-wrap gap-1">
//               {[
//                 { type: 'search', label: 'חיפוש' },
//                 { type: 'api', label: 'API' },
//                 { type: 'oem', label: 'OEM' },
//                 { type: 'result', label: 'תוצאות' },
//                 { type: 'error', label: 'שגיאות' }
//               ].map(({ type, label }) => (
//                 <button
//                   key={type}
//                   onClick={() => toggleTypeFilter(type)}
//                   className={`text-xs px-2 py-1 rounded transition-colors ${
//                     selectedTypes.has(type)
//                       ? 'bg-blue-100 text-blue-800 border border-blue-200'
//                       : 'bg-gray-100 text-gray-600 border border-gray-200'
//                   }`}
//                 >
//                   {getTypeIcon(type)} {label}
//                 </button>
//               ))}
//             </div>
//           </div>

//           {/* Controls */}
//           <div className="p-3 border-b border-gray-200 flex justify-between items-center">
//             <button
//               onClick={onClear}
//               className="text-xs bg-red-100 text-red-700 px-3 py-1 rounded hover:bg-red-200 transition-colors"
//             >
//               נקה הכל
//             </button>
//             <div className="text-xs text-gray-500">
//               עדכון אחרון: {logs.length > 0 ? logs[logs.length - 1].timestamp.toLocaleTimeString('he-IL') : 'אין'}
//             </div>
//           </div>

//           {/* Logs */}
//           <div className="flex-1 overflow-y-auto p-3 space-y-2">
//             {filteredLogs.length === 0 ? (
//               <div className="text-center text-gray-500 text-sm py-8">
//                 אין לוגים להצגה
//               </div>
//             ) : (
//               filteredLogs.map((log) => (
//                 <div
//                   key={log.id}
//                   className="bg-gray-50 rounded-lg p-3 border border-gray-200 hover:bg-gray-100 transition-colors"
//                 >
//                   <div className="flex items-start justify-between mb-1">
//                     <div className="flex items-center space-x-2">
//                       <span className="text-sm">
//                         {getTypeIcon(log.type)}
//                         {log.platform && getPlatformIcon(log.platform)}
//                       </span>
//                       <span className={`text-xs font-medium ${getTypeColor(log.type)}`}>
//                         {log.platform?.toUpperCase() || log.type.toUpperCase()}
//                       </span>
//                     </div>
//                     <span className="text-xs text-gray-500">
//                       {log.timestamp.toLocaleTimeString('he-IL')}
//                     </span>
//                   </div>
                  
//                   <div className="text-sm text-gray-800 mb-2 break-words">
//                     {log.message}
//                   </div>
                  
//                   {log.data && (
//                     <details className="text-xs">
//                       <summary className="cursor-pointer text-gray-600 hover:text-gray-800">
//                         פרטים נוספים
//                       </summary>
//                       <pre className="mt-2 bg-gray-100 p-2 rounded text-xs overflow-x-auto whitespace-pre-wrap">
//                         {typeof log.data === 'string' ? log.data : JSON.stringify(log.data, null, 2)}
//                       </pre>
//                     </details>
//                   )}
//                 </div>
//               ))
//             )}
//           </div>
//         </>
//       )}
//     </div>
//   );
// };