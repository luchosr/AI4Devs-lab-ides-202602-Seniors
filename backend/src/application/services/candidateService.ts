/// <reference types="multer" />

import { CandidateInput, validateCandidateData } from '../validators/candidateValidator';
import { Candidate } from '../../domain/candidate';
import { Resume } from '../../domain/resume';

const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

export interface AddCandidateResult {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string | null;
  address?: string | null;
  educations: object[];
  workExperiences: object[];
  resumes?: object[];
}

export async function addCandidate(
  data: CandidateInput,
  cvFile?: Express.Multer.File
): Promise<AddCandidateResult> {
  try {
    // Step 1: validate input — throws if invalid
    validateCandidateData(data);

    // Step 2: validate CV mime type before any DB operation
    if (cvFile && !ALLOWED_MIME_TYPES.includes(cvFile.mimetype)) {
      throw new Error('Validation: only PDF and DOCX files are allowed');
    }

    // Step 3: convert date strings to Date objects for educations
    const educationsForPrisma = data.educations
      ? data.educations.map((edu) => ({
          institution: edu.institution,
          title: edu.title,
          startDate: new Date(edu.startDate),
          endDate: edu.endDate ? new Date(edu.endDate) : undefined,
        }))
      : [];

    // Step 4: convert date strings to Date objects for workExperiences
    const workExperiencesForPrisma = data.workExperiences
      ? data.workExperiences.map((exp) => ({
          company: exp.company,
          position: exp.position,
          description: exp.description,
          startDate: new Date(exp.startDate),
          endDate: exp.endDate ? new Date(exp.endDate) : undefined,
        }))
      : [];

    // Step 5: create Candidate entity and persist with nested records
    const candidate = new Candidate(
      data.firstName,
      data.lastName,
      data.email,
      data.phone,
      data.address
    );
    const savedCandidate = await candidate.save(educationsForPrisma, workExperiencesForPrisma);

    // Step 6: save CV resume if provided
    if (cvFile) {
      const resume = new Resume(cvFile.path, cvFile.mimetype, savedCandidate.id);
      await resume.save();
    }

    // Step 7: fetch full candidate with relations and return
    const fullCandidate = await Candidate.findOne(savedCandidate.id);
    if (!fullCandidate) {
      throw new Error('Failed to retrieve created candidate');
    }

    return fullCandidate as AddCandidateResult;
  } catch (error: any) {
    if (error?.code === 'P2002') {
      throw new Error('Email already exists');
    }
    throw error;
  }
}
