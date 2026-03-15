import prisma from '../infrastructure/prismaClient';

export class Resume {
  filePath: string;
  fileType: string;
  candidateId: number;

  constructor(filePath: string, fileType: string, candidateId: number) {
    if (!filePath || filePath.trim().length === 0) {
      throw new Error('Validation: filePath is required');
    }
    if (filePath.trim().length > 500) {
      throw new Error('Validation: filePath must not exceed 500 characters');
    }
    if (!fileType || fileType.trim().length === 0) {
      throw new Error('Validation: fileType is required');
    }
    if (fileType.trim().length > 50) {
      throw new Error('Validation: fileType must not exceed 50 characters');
    }
    if (!candidateId || typeof candidateId !== 'number') {
      throw new Error('Validation: candidateId is required');
    }

    this.filePath = filePath.trim();
    this.fileType = fileType.trim();
    this.candidateId = candidateId;
  }

  async save() {
    return await prisma.resume.create({
      data: {
        filePath: this.filePath,
        fileType: this.fileType,
        candidateId: this.candidateId,
      },
    });
  }
}
