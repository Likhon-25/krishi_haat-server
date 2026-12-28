import Batch from '../batch/batch.model.ts';

export async function getOperatorStats(operatorEmail: string) {
  const results = await Batch.aggregate([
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
  ]);

  const stats = results[0];

  return {
    totalBatches: stats?.totalBatches ?? 0,
    openBatches: stats?.openBatches ?? 0,
    totalKgSold: stats?.totalKgSold ?? 0,
  };
}
