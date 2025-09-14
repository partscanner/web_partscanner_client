// import { useState, useCallback } from 'react';
// import { DebugLog } from '../components/DebugPanel';

// export const useDebugLogger = () => {
//   const [logs, setLogs] = useState<DebugLog[]>([]);

//   const addLog = useCallback((
//     type: DebugLog['type'],
//     message: string,
//     platform?: string,
//     data?: any
//   ) => {
//     const newLog: DebugLog = {
//       id: `${Date.now()}-${Math.random()}`,
//       timestamp: new Date(),
//       type,
//       platform,
//       message,
//       data
//     };

//     setLogs(prevLogs => [...prevLogs, newLog]);
    
//     // גם הדפסה לקונסול
//     const icon = type === 'search' ? '🔍' : 
//                  type === 'api' ? '📡' : 
//                  type === 'oem' ? '🤖' : 
//                  type === 'result' ? '✅' : 
//                  type === 'error' ? '❌' : '📝';
    
//     const platformIcon = platform === 'amazon' ? '📦' : 
//                         platform === 'ebay' ? '🏪' : 
//                         platform === 'aliexpress' ? '🛒' : 
//                         platform === 'chatgpt' ? '🤖' : '';
    
//     console.log(`${icon} ${platformIcon} ${message}`, data || '');
//   }, []);

//   const clearLogs = useCallback(() => {
//     setLogs([]);
//   }, []);

//   return {
//     logs,
//     addLog,
//     clearLogs
//   };
// };