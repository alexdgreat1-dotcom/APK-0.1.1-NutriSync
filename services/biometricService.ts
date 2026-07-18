/**
 * MOCK BIOMETRIC SERVICE
 * Mimics expo-local-authentication for web environment
 */
export const LocalAuthentication = {
  hasHardwareAsync: async () => {
    // Simulate hardware check
    return true;
  },
  
  isEnrolledAsync: async () => {
    return true;
  },

  authenticateAsync: async (options: { promptMessage: string, fallbackLabel?: string }) => {
    console.log(`[BIOMETRIC_PROTOCOL]: ${options.promptMessage}`);
    
    // Simulate network/processing delay
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // 80% success rate for simulation
    const success = Math.random() > 0.2;
    
    return {
      success,
      error: success ? null : 'user_cancel'
    };
  }
};
