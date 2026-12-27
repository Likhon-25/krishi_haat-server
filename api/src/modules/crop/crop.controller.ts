import type { Request, Response } from 'express';
import {
  createCrop,
  deleteCrop,
  getAllCrops,
  getCropById,
  updateCrop,
} from './crop.service.ts';

export async function listCrops(req: Request, res: Response) {
  const crops = await getAllCrops();
  res.status(200).json(crops);
}

export async function getCrop(req: Request, res: Response) {
  const id = req.params.id as string;
  const crop = await getCropById(id);

  if (!crop) {
    res.status(404).json({ message: 'Crop not found' });
    return;
  }

  res.status(200).json(crop);
}

export async function createCropHandler(req: Request, res: Response) {
  const crop = await createCrop(req.body);
  res.status(201).json(crop);
}

export async function updateCropHandler(req: Request, res: Response) {
  const id = req.params.id as string;
  const crop = await updateCrop(id, req.body);

  if (!crop) {
    res.status(404).json({ message: 'Crop not found' });
    return;
  }

  res.status(200).json(crop);
}

export async function deleteCropHandler(req: Request, res: Response) {
  const id = req.params.id as string;
  const result = await deleteCrop(id);

  if (result.deleted) {
    res.status(200).json({ message: 'Crop deleted' });
    return;
  }

  if ('message' in result && result.message === 'Crop not found') {
    res.status(404).json({ message: 'Crop not found' });
    return;
  }

  res.status(400).json({
    message: 'message' in result ? result.message : 'Crop is used by existing batches',
  });
}
