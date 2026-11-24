/**
 * Simulated Payment Service for Frontend Demo Mode
 * Note: Clearly simulates escrow and digital checkout. No real financial credentials or transactions are used.
 */
export const paymentService = {
  async processSimulatedPayment(paymentDetails) {
    await new Promise((resolve) => setTimeout(resolve, 800));

    return {
      success: true,
      transactionId: `TXN-DEMO-${Date.now()}`,
      method: paymentDetails.method,
      amount: paymentDetails.amount,
      status: paymentDetails.method.includes('Escrow') ? 'held_in_escrow' : 'demo_authorized',
      message: 'Simulated payment completed successfully in test sandbox mode.'
    };
  }
};
