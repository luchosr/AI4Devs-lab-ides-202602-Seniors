// Mock the Prisma singleton before any module imports that use it
jest.mock('../infrastructure/prismaClient', () => ({
  __esModule: true,
  default: {
    candidate: {
      create: jest.fn(),
      findUnique: jest.fn(),
    },
    education: {
      create: jest.fn(),
    },
    workExperience: {
      create: jest.fn(),
    },
    resume: {
      create: jest.fn(),
    },
  },
}));

import prisma from '../infrastructure/prismaClient';
import { addCandidate } from '../application/services/candidateService';
import { CandidateInput } from '../application/validators/candidateValidator';

const mockPrisma = prisma as any;

const validCandidateInput: CandidateInput = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '612345678',
  address: '123 Main St',
  educations: [],
  workExperiences: [],
};

const mockSavedCandidate = {
  id: 1,
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: '612345678',
  address: '123 Main St',
};

const mockFullCandidate = {
  ...mockSavedCandidate,
  educations: [],
  workExperiences: [],
  resumes: [],
};

describe('CandidateService - addCandidate', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('should_return_candidate_when_valid_data_provided', () => {
    it('should return created candidate with id on happy path', async () => {
      // Arrange
      mockPrisma.candidate.create.mockResolvedValue(mockSavedCandidate);
      mockPrisma.candidate.findUnique.mockResolvedValue(mockFullCandidate);

      // Act
      const result = await addCandidate(validCandidateInput);

      // Assert
      expect(result).toHaveProperty('id', 1);
      expect(result.firstName).toBe('John');
      expect(result.lastName).toBe('Doe');
      expect(result.email).toBe('john.doe@example.com');
      expect(mockPrisma.candidate.create).toHaveBeenCalledTimes(1);
      expect(mockPrisma.candidate.findUnique).toHaveBeenCalledWith({
        where: { id: 1 },
        include: { educations: true, workExperiences: true, resumes: true },
      });
    });
  });

  describe('should_throw_email_exists_when_P2002_error', () => {
    it('should throw Error with message "Email already exists" when Prisma returns P2002', async () => {
      // Arrange
      const prismaError = Object.assign(new Error('Unique constraint failed'), { code: 'P2002' });
      mockPrisma.candidate.create.mockRejectedValue(prismaError);

      // Act & Assert
      await expect(addCandidate(validCandidateInput)).rejects.toThrow('Email already exists');
    });
  });

  describe('should_throw_validation_error_when_firstName_too_short', () => {
    it('should throw validation error if firstName has fewer than 2 characters', async () => {
      // Arrange
      const invalidInput: CandidateInput = { ...validCandidateInput, firstName: 'J' };

      // Act & Assert
      await expect(addCandidate(invalidInput)).rejects.toThrow(/Validation/);
    });
  });

  describe('should_throw_validation_error_when_email_invalid', () => {
    it('should throw validation error for bad email format', async () => {
      // Arrange
      const invalidInput: CandidateInput = { ...validCandidateInput, email: 'not-an-email' };

      // Act & Assert
      await expect(addCandidate(invalidInput)).rejects.toThrow(/Validation/);
    });
  });

  describe('should_throw_validation_error_when_more_than_3_educations', () => {
    it('should throw validation error when educations array has more than 3 entries', async () => {
      // Arrange
      const tooManyEducations = [
        { institution: 'Uni A', title: 'BSc', startDate: '2010-01-01' },
        { institution: 'Uni B', title: 'MSc', startDate: '2012-01-01' },
        { institution: 'Uni C', title: 'PhD', startDate: '2015-01-01' },
        { institution: 'Uni D', title: 'MBA', startDate: '2018-01-01' },
      ];
      const invalidInput: CandidateInput = { ...validCandidateInput, educations: tooManyEducations };

      // Act & Assert
      await expect(addCandidate(invalidInput)).rejects.toThrow(/Validation/);
    });
  });

  describe('should_create_resume_when_cv_file_provided', () => {
    it('should create a Resume record when a valid cvFile is provided', async () => {
      // Arrange
      mockPrisma.candidate.create.mockResolvedValue(mockSavedCandidate);
      mockPrisma.candidate.findUnique.mockResolvedValue(mockFullCandidate);
      mockPrisma.resume.create.mockResolvedValue({
        id: 10,
        filePath: 'uploads/cv-123.pdf',
        fileType: 'application/pdf',
        candidateId: 1,
      });

      const fakeFile = {
        path: 'uploads/cv-123.pdf',
        mimetype: 'application/pdf',
        originalname: 'cv.pdf',
        fieldname: 'cv',
        encoding: '7bit',
        size: 1024,
        destination: 'uploads/',
        filename: 'cv-123.pdf',
        buffer: Buffer.alloc(0),
        stream: null,
      } as any as Express.Multer.File;

      // Act
      const result = await addCandidate(validCandidateInput, fakeFile);

      // Assert
      expect(mockPrisma.resume.create).toHaveBeenCalledTimes(1);
      expect(mockPrisma.resume.create).toHaveBeenCalledWith({
        data: {
          filePath: 'uploads/cv-123.pdf',
          fileType: 'application/pdf',
          candidateId: 1,
        },
      });
      expect(result).toHaveProperty('id', 1);
    });
  });

  describe('should_throw_validation_error_when_invalid_file_type', () => {
    it('should throw validation error if CV MIME type is not PDF or DOCX', async () => {
      // Arrange
      const invalidFile = {
        path: 'uploads/photo.jpg',
        mimetype: 'image/jpeg',
        originalname: 'photo.jpg',
        fieldname: 'cv',
        encoding: '7bit',
        size: 2048,
        destination: 'uploads/',
        filename: 'photo.jpg',
        buffer: Buffer.alloc(0),
        stream: null,
      } as any as Express.Multer.File;

      // Act & Assert
      await expect(addCandidate(validCandidateInput, invalidFile)).rejects.toThrow(/Validation/);
    });
  });
});
