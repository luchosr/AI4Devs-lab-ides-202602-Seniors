import prisma from '../infrastructure/prismaClient';

export class WorkExperience {
  company: string;
  position: string;
  description?: string;
  startDate: Date;
  endDate?: Date;
  candidateId?: number;

  constructor(
    company: string,
    position: string,
    description: string | undefined,
    startDate: Date,
    endDate?: Date,
    candidateId?: number
  ) {
    if (!company || company.trim().length === 0) {
      throw new Error('Validation: company is required');
    }
    if (company.trim().length > 100) {
      throw new Error('Validation: company must not exceed 100 characters');
    }
    if (!position || position.trim().length === 0) {
      throw new Error('Validation: position is required');
    }
    if (position.trim().length > 100) {
      throw new Error('Validation: position must not exceed 100 characters');
    }
    if (description !== undefined && description !== '' && description.trim().length > 200) {
      throw new Error('Validation: description must not exceed 200 characters');
    }
    if (!startDate || isNaN(startDate.getTime())) {
      throw new Error('Validation: startDate is required and must be a valid date');
    }

    this.company = company.trim();
    this.position = position.trim();
    this.description = description?.trim();
    this.startDate = startDate;
    this.endDate = endDate;
    this.candidateId = candidateId;
  }

  async save() {
    return await prisma.workExperience.create({
      data: {
        company: this.company,
        position: this.position,
        description: this.description,
        startDate: this.startDate,
        endDate: this.endDate,
        candidateId: this.candidateId as number,
      },
    });
  }
}
