/**
 * Payment Service Interface (Stub / Demonstration Architecture)
 * 
 * IMPORTANT ARCHITECTURAL NOTE:
 * Genuine payment gateway integrations (such as Razorpay, Stripe, or Cashfree)
 * require a secure backend server to generate signed orders and verify payment signatures.
 * 
 * In accordance with strict security standards, API Secret Keys must NEVER be placed
 * in client-side frontend code. Therefore, this prototype provides a clean service
 * boundary stub without attempting fake or insecure client-side payments.
 * 
 * See docs/PAYMENTS.md for full details on genuine backend integration steps.
 */

export const paymentService = {
  /**
   * Placeholder payment session initiator
   * Returns a deliberate 'not_configured' status
   */
  async createPaymentSession(bookingDetails) {
    console.info('[TravelTales Payment Service] Simulated session creation requested for:', bookingDetails);
    
    // Simulate non-blocking async call
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          status: 'not_configured',
          provider: 'Razorpay (Simulated Interface)',
          message: 'Online payment gateway is not configured in this frontend-only prototype. Real transactions require a secure backend API with private API Secret keys.',
          timestamp: new Date().toISOString()
        });
      }, 300);
    });
  },

  /**
   * Helper returning current gateway readiness status
   */
  isConfigured() {
    return false;
  }
};
