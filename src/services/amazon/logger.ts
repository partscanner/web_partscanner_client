// Logger opcional compartido por los módulos del servicio Amazon

export type DebugLogger = (
  type: any,
  message: string,
  platform?: string,
  data?: any
) => void;

let globalAddLog: DebugLogger | null = null;

export const setAmazonDebugLogger = (addLog: DebugLogger) => {
  globalAddLog = addLog;
};

export const logAmazon = (
  type: any,
  message: string,
  data?: any,
  platform: string = 'amazon'
) => {
  try {
    globalAddLog?.(type, message, platform, data);
  } catch {
    // Silenciar errores del logger para no romper el flujo
  }
};

