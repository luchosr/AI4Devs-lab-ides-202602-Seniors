import { Request, Response } from 'express';
import { addCandidate } from '../../application/services/candidateService';

export async function createCandidate(req: Request, res: Response): Promise<void> {
  try {
    const data = {
      ...req.body,
      educations: Array.isArray(req.body.educations)
        ? req.body.educations
        : req.body.educations
        ? JSON.parse(req.body.educations)
        : [],
      workExperiences: Array.isArray(req.body.workExperiences)
        ? req.body.workExperiences
        : req.body.workExperiences
        ? JSON.parse(req.body.workExperiences)
        : [],
    };
    const candidate = await addCandidate(data, req.file);
    res.status(201).json(candidate);
  } catch (error: any) {
    if (error.message === 'Email already exists' || error.message.startsWith('Validation')) {
      res.status(400).json({ error: error.message });
    } else {
      res.status(500).json({ error: 'Internal server error' });
    }
  }
}
