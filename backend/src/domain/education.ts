import prisma from '../infrastructure/prismaClient';

export class Education {
  institution: string;
  title: string;
  startDate: Date;
  endDate?: Date;
  candidateId?: number;

  constructor(
    institution: string,
    title: string,
    startDate: Date,
    endDate?: Date,
    candidateId?: number
  ) {
    if (!institution || institution.trim().length === 0) {
      throw new Error('Validation: institution is required');
    }
    if (institution.trim().length > 100) {
      throw new Error('Validation: institution must not exceed 100 characters');
    }
    if (!title || title.trim().length === 0) {
      throw new Error('Validation: title is required');
    }
    if (title.trim().length > 250) {
      throw new Error('Validation: title must not exceed 250 characters');
    }
    if (!startDate || isNaN(startDate.getTime())) {
      throw new Error('Validation: startDate is required and must be a valid date');
    }

    this.institution = institution.trim();
    this.title = title.trim();
    this.startDate = startDate;
    this.endDate = endDate;
    this.candidateId = candidateId;
  }

  async save() {
    return await prisma.education.create({
      data: {
        institution: this.institution,
        title: this.title,
        startDate: this.startDate,
        endDate: this.endDate,
        candidateId: this.candidateId as number,
      },
    });
  }
}
