import Batch from '../batch/batch.model.js';
import Crop from '../crop/crop.model.js';
export class AiServiceError extends Error {
    statusCode;
    constructor(message, statusCode = 500) {
        super(message);
        this.name = 'AiServiceError';
        this.statusCode = statusCode;
    }
}
function getGeminiApiKey() {
    const apiKey = process.env.GEMINI_API_KEY || process.env.GEMENI_API_KEY;
    if (!apiKey) {
        throw new AiServiceError('AI service is not configured on the server.', 503);
    }
    return apiKey;
}
async function callGemini(systemInstruction, userPrompt) {
    const apiKey = getGeminiApiKey();
    const models = [
        'gemini-3-flash-preview',
        'gemini-flash-lite-latest',
        'gemini-3.1-flash-lite-preview',
        'gemini-2.5-flash',
    ];
    let lastError = null;
    for (const model of models) {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
        let response;
        try {
            response = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    systemInstruction: {
                        parts: [{ text: systemInstruction }],
                    },
                    contents: [
                        {
                            role: 'user',
                            parts: [{ text: userPrompt }],
                        },
                    ],
                    generationConfig: {
                        temperature: 0.6,
                        maxOutputTokens: 700,
                    },
                }),
            });
        }
        catch {
            lastError = new AiServiceError('Could not reach the AI service. Please try again.', 502);
            continue;
        }
        const payload = (await response.json().catch(() => null));
        if (!response.ok) {
            if (response.status === 429) {
                throw new AiServiceError('AI free-tier rate limit reached. Please wait a few seconds and try again.', 429);
            }
            const apiMessage = payload?.error?.message;
            if (response.status === 404 || response.status === 503) {
                lastError = new AiServiceError(apiMessage || 'AI model is temporarily busy. Please try again.', response.status === 503 ? 503 : 502);
                continue;
            }
            throw new AiServiceError(apiMessage || 'AI request failed. Please try again.', response.status >= 400 && response.status < 500 ? 400 : 502);
        }
        const text = payload?.candidates?.[0]?.content?.parts
            ?.map((part) => part.text ?? '')
            .join('')
            .trim() ?? '';
        if (!text) {
            throw new AiServiceError('AI returned an empty response. Please try rephrasing.', 502);
        }
        return text;
    }
    throw (lastError ??
        new AiServiceError('AI service is currently unavailable.', 502));
}
export async function askHarvestAssistant(message) {
    const [openBatches, activeCrops] = await Promise.all([
        Batch.find({ status: 'open', availableKg: { $gt: 0 } })
            .sort({ harvestDate: 1 })
            .limit(25)
            .select('title cropName category district harvestDate availableKg pricePerKg minOrderKg farmName')
            .lean(),
        Crop.find({ isActive: true }).select('name category season').lean(),
    ]);
    const batchSummary = openBatches.map((batch) => ({
        id: String(batch._id),
        title: batch.title,
        cropName: batch.cropName,
        category: batch.category,
        district: batch.district,
        harvestDate: new Date(batch.harvestDate).toISOString().slice(0, 10),
        availableKg: batch.availableKg,
        pricePerKg: batch.pricePerKg,
        minOrderKg: batch.minOrderKg,
        farmName: batch.farmName,
    }));
    const systemInstruction = [
        'You are the KrishiHaat Harvest Assistant, a helpful, concise AI assistant for a Bangladeshi farm-to-home harvest pre-order platform.',
        'Only answer questions related to KrishiHaat, its open harvest batches, crops, pricing in BDT, districts, pre-ordering, storage, or produce tips.',
        'If the user asks something unrelated to farming, produce, or KrishiHaat, politely steer them back to KrishiHaat.',
        'Always base batch recommendations strictly on the real OPEN_BATCHES JSON provided below. Never invent batches, prices, or stock.',
        'When recommending a batch, mention its title, crop, district, price (BDT/kg), available kg, and harvest date clearly.',
        'Keep responses concise and easy to scan.',
    ].join(' ');
    const prompt = [
        `ACTIVE_CROPS: ${JSON.stringify(activeCrops)}`,
        `OPEN_BATCHES: ${JSON.stringify(batchSummary)}`,
        `USER_QUESTION: ${message}`,
    ].join('\n\n');
    const reply = await callGemini(systemInstruction, prompt);
    const normalized = message.toLowerCase();
    const matchedBatches = batchSummary
        .filter((batch) => {
        const hay = `${batch.title} ${batch.cropName} ${batch.category} ${batch.district}`.toLowerCase();
        return normalized
            .split(/\s+/)
            .some((word) => word.length >= 3 && hay.includes(word));
    })
        .slice(0, 3);
    const recommendations = matchedBatches.length > 0 ? matchedBatches : batchSummary.slice(0, 3);
    return {
        reply,
        recommendations,
    };
}
export async function getCropStorageTips(input) {
    let cropName = input.cropName?.trim() || '';
    let category = input.category?.trim() || '';
    let district = '';
    if (input.batchId) {
        const batch = await Batch.findById(input.batchId)
            .select('cropName category district')
            .lean();
        if (batch) {
            cropName = batch.cropName;
            category = batch.category;
            district = batch.district;
        }
    }
    if (!cropName) {
        throw new AiServiceError('Crop name or batchId is required.', 400);
    }
    const systemInstruction = [
        'You are the KrishiHaat Produce Care Assistant for Bangladeshi buyers.',
        'Provide practical, concise storage tips to keep fresh farm produce fresh at home, plus 2 simple, appetizing recipe ideas suitable for Bangladesh.',
        'Keep formatting clean with short bullet points and no overly long paragraphs.',
    ].join(' ');
    const prompt = `Crop: ${cropName}${category ? ` (${category})` : ''}${district ? ` from ${district}` : ''}. Give 3 storage tips and 2 quick recipe ideas.`;
    const tips = await callGemini(systemInstruction, prompt);
    return {
        cropName,
        tips,
    };
}
export async function runOperatorHelper(input) {
    const cropName = input.cropName.trim();
    if (!cropName) {
        throw new AiServiceError('Crop type is required.', 400);
    }
    if (input.mode === 'description') {
        const systemInstruction = [
            'You are the KrishiHaat Operator Writing Assistant.',
            'Write a short, trustworthy, buyer-friendly harvest batch description (2 to 3 sentences, plain text, no markdown headings or bullet lists) for a Bangladeshi farmer group.',
            'Highlight freshness, origin district, and farm-direct quality without making false organic/medical claims.',
        ].join(' ');
        const prompt = [
            `Crop: ${cropName}`,
            input.district ? `District: ${input.district}` : '',
            input.harvestDate ? `Expected Harvest Date: ${input.harvestDate}` : '',
            input.pricePerKg ? `Price: BDT ${input.pricePerKg}/kg` : '',
            input.farmName ? `Farm/Group: ${input.farmName}` : '',
        ]
            .filter(Boolean)
            .join('\n');
        const text = await callGemini(systemInstruction, prompt);
        return { text };
    }
    const similarBatches = await Batch.find({
        status: 'open',
        availableKg: { $gt: 0 },
    })
        .select('cropName category district pricePerKg')
        .limit(30)
        .lean();
    const systemInstruction = [
        'You are the KrishiHaat Pricing Advisor for Bangladeshi farmer operators.',
        'Suggest a fair farm-direct price per kg in BDT based on the crop, district, and current open batches on KrishiHaat.',
        'Respond concisely in 2 sentences with a clear BDT/kg price range and brief reasoning.',
    ].join(' ');
    const prompt = [
        `Target Crop: ${cropName}`,
        input.district ? `District: ${input.district}` : '',
        `Current Open Batches on KrishiHaat: ${JSON.stringify(similarBatches)}`,
    ]
        .filter(Boolean)
        .join('\n');
    const text = await callGemini(systemInstruction, prompt);
    return { text };
}
