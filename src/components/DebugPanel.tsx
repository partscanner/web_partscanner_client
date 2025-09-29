// import React, { useState } from 'react';
// import { X, Eye, EyeOff, ChevronDown, ChevronUp, Car } from 'lucide-react';
// import { useSearchContext } from '../features/search-flow/context/SearchProvider';
// import { VehicleDTO } from '../services/gov/types';

// interface DebugPanelProps {
//   // Optional: if you want to pass logs, but for now we'll focus on vehicle info
// }

// // 🚨 DEV ONLY: Vehicle Debug Panel for development verification
// export const DebugPanel: React.FC<DebugPanelProps> = () => {
//   const [isVisible, setIsVisible] = useState(false);
//   const [isExpanded, setIsExpanded] = useState(true);
//   const { state } = useSearchContext();

//   // Only show in development
//   if (process.env.NODE_ENV === 'production') {
//     return null;
//   }

//   const vehicleInfo: VehicleDTO | null = state.vehicleInfo;

//   const formatVehicleInfo = (vehicle: VehicleDTO | null) => {
//     if (!vehicle) return null;
    
//     return {
//       manufacturer: vehicle.manufacturer || 'undefined',
//       model: vehicle.model || 'undefined', 
//       year: vehicle.year || 'undefined',
//       color: vehicle.color || 'undefined',
//       licenseNumber: vehicle.licenseNumber || 'undefined',
//       vinMasked: vehicle.vin ? `${vehicle.vin.substring(0, 4)}****` : 'undefined',
//       engine: vehicle.engine || 'undefined',
//       // Guardrail checks
//       isSuspicious: !!(vehicle.manufacturer && vehicle.model && vehicle.manufacturer === vehicle.model),
//       hasMissingManufacturer: !vehicle.manufacturer && !!vehicle.model
//     };
//   };

//   const formattedVehicle = formatVehicleInfo(vehicleInfo);

//   if (!isVisible) {
//     return (
//       <button
//         onClick={() => setIsVisible(true)}
//         className="fixed right-4 top-20 bg-blue-600 text-white p-2 rounded-l-lg shadow-lg z-50 hover:bg-blue-700 transition-colors"
//         title="Show Vehicle Debug Panel"
//       >
//         <Car className="w-4 h-4" />
//       </button>
//     );
//   }

//   return (
//     <div className="fixed right-0 top-16 w-80 bg-white border-l border-gray-200 shadow-lg z-40 flex flex-col max-h-96">
//       {/* Header */}
//       <div className="bg-gray-50 p-3 border-b border-gray-200 flex items-center justify-between">
//         <div className="flex items-center space-x-2">
//           <Car className="w-4 h-4 text-blue-600" />
//           <span className="font-semibold text-gray-800">Vehicle Debug</span>
//           <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
//             DEV
//           </span>
//         </div>
//         <div className="flex items-center space-x-1">
//           <button
//             onClick={() => setIsExpanded(!isExpanded)}
//             className="p-1 hover:bg-gray-200 rounded"
//             title={isExpanded ? "Collapse" : "Expand"}
//           >
//             {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
//           </button>
//           <button
//             onClick={() => setIsVisible(false)}
//             className="p-1 hover:bg-gray-200 rounded"
//             title="Hide Panel"
//           >
//             <X className="w-4 h-4" />
//           </button>
//         </div>
//       </div>

//       {isExpanded && (
//         <div className="flex-1 overflow-y-auto p-3">
//           {!vehicleInfo ? (
//             <div className="text-center text-gray-500 text-sm py-4">
//               No vehicle info loaded
//             </div>
//           ) : (
//             <div className="space-y-3">
//               {/* Vehicle Basic Info */}
//               <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
//                 <div className="text-sm font-medium text-gray-800 mb-2">Vehicle Information</div>
//                 <div className="space-y-1 text-xs">
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Manufacturer:</span>
//                     <span className="font-mono">{formattedVehicle?.manufacturer}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Model:</span>
//                     <span className="font-mono">{formattedVehicle?.model}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Year:</span>
//                     <span className="font-mono">{formattedVehicle?.year}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Color:</span>
//                     <span className="font-mono">{formattedVehicle?.color}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">License:</span>
//                     <span className="font-mono">{formattedVehicle?.licenseNumber}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">VIN (masked):</span>
//                     <span className="font-mono text-blue-600">{formattedVehicle?.vinMasked}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-gray-600">Engine:</span>
//                     <span className="font-mono">{formattedVehicle?.engine}</span>
//                   </div>
//                 </div>
//               </div>

//               {/* Guardrail Warnings */}
//               {formattedVehicle && (formattedVehicle.isSuspicious || formattedVehicle.hasMissingManufacturer) && (
//                 <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
//                   <div className="text-sm font-medium text-yellow-800 mb-2">⚠️ Data Quality Warnings</div>
//                   {formattedVehicle.isSuspicious && (
//                     <div className="text-xs text-yellow-700 mb-1">
//                       • Manufacturer === Model (suspicious mapping)
//                     </div>
//                   )}
//                   {formattedVehicle.hasMissingManufacturer && (
//                     <div className="text-xs text-yellow-700 mb-1">
//                       • Missing manufacturer but has model
//                     </div>
//                   )}
//                   <div className="text-xs text-yellow-600 mt-2">
//                     Check backend data mapping
//                   </div>
//                 </div>
//               )}

//               {/* Context Info */}
//               <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
//                 <div className="text-sm font-medium text-blue-800 mb-2">Context Status</div>
//                 <div className="space-y-1 text-xs">
//                   <div className="flex justify-between">
//                     <span className="text-blue-600">Current Step:</span>
//                     <span className="font-mono">{state.currentStep}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-blue-600">Has Vehicle:</span>
//                     <span className="font-mono">{vehicleInfo ? '✅' : '❌'}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-blue-600">Has VIN:</span>
//                     <span className="font-mono">{vehicleInfo?.vin ? '✅' : '❌'}</span>
//                   </div>
//                   <div className="flex justify-between">
//                     <span className="text-blue-600">Has Engine:</span>
//                     <span className="font-mono">{vehicleInfo?.engine ? '✅' : '❌'}</span>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// };