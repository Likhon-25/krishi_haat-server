import Batch from '../batch/batch.model.ts';
import Payment from '../payment/payment.model.ts';

export async function getOperatorStats(operatorEmail: string) {
  const [results, revenueResults] = await Promise.all([
    Batch.aggregate([
      { $match: { operatorEmail } },
      {
        $group: {
          _id: null,
          totalBatches: { $sum: 1 },
          openBatches: {
            $sum: { $cond: [{ $eq: ['$status', 'open'] }, 1, 0] },
          },
          totalKgSold: { $sum: { $subtract: ['$totalKg', '$availableKg'] } },
        },
      },
    ]),
    Payment.aggregate([
      { $match: { operatorEmail, status: 'VALID' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$amount' },
        },
      },
    ]),
  ]);

  const stats = results[0];

  return {
    totalBatches: stats?.totalBatches ?? 0,
    openBatches: stats?.openBatches ?? 0,
    totalKgSold: stats?.totalKgSold ?? 0,
    totalRevenue: revenueResults[0]?.totalRevenue ?? 0,
  };
}
