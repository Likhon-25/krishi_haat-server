import { AiServiceError, askHarvestAssistant, getCropStorageTips, runOperatorHelper, } from './ai.service.js';
function handleAiError(res, error) {
    if (error instanceof AiServiceError) {
        res.status(error.statusCode).json({ message: error.message });
        return;
    }
    console.error('AI handler error:', error);
    res.status(500).json({ message: 'Failed to process AI request' });
}
export async function harvestAssistantHandler(req, res) {
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message) {
        res.status(400).json({ message: 'Please enter a question.' });
        return;
    }
    try {
        const result = await askHarvestAssistant(message);
        res.status(200).json(result);
    }
    catch (error) {
        handleAiError(res, error);
    }
}
export async function storageTipsHandler(req, res) {
    const batchId = typeof req.body?.batchId === 'string' ? req.body.batchId.trim() : undefined;
    const cropName = typeof req.body?.cropName === 'string'
        ? req.body.cropName.trim()
        : undefined;
    const category = typeof req.body?.category === 'string'
        ? req.body.category.trim()
        : undefined;
    try {
        const result = await getCropStorageTips({ batchId, cropName, category });
        res.status(200).json(result);
    }
    catch (error) {
        handleAiError(res, error);
    }
}
export async function operatorHelperHandler(req, res) {
    const mode = req.body?.mode === 'price' ? 'price' : 'description';
    const cropName = typeof req.body?.cropName === 'string' ? req.body.cropName.trim() : '';
    if (!cropName) {
        res.status(400).json({ message: 'Enter a crop type first.' });
        return;
    }
    try {
        const result = await runOperatorHelper({
            mode,
            cropName,
            district: typeof req.body?.district === 'string'
                ? req.body.district.trim()
                : undefined,
            harvestDate: typeof req.body?.harvestDate === 'string'
                ? req.body.harvestDate.trim()
                : undefined,
            pricePerKg: typeof req.body?.pricePerKg === 'number'
                ? req.body.pricePerKg
                : undefined,
            farmName: typeof req.body?.farmName === 'string'
                ? req.body.farmName.trim()
                : undefined,
        });
        res.status(200).json(result);
    }
    catch (error) {
        handleAiError(res, error);
    }
}
