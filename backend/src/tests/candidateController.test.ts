// Mock the candidateService module before imports so controller never calls real service
jest.mock('../application/services/candidateService');

import request from 'supertest';
import { app } from '../index';
import { addCandidate } from '../application/services/candidateService';

const mockAddCandidate = addCandidate as jest.Mock;

const validBody = {
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
};

const mockCreatedCandidate = {
  id: 1,
  firstName: 'John',
  lastName: 'Doe',
  email: 'john.doe@example.com',
  phone: null,
  address: null,
  educations: [],
  workExperiences: [],
  resumes: [],
};

describe('CandidateController - POST /api/candidates', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('should_respond_201_when_valid_body_provided', () => {
    it('should respond 201 with created candidate data', async () => {
      // Arrange
      mockAddCandidate.mockResolvedValue(mockCreatedCandidate);

      // Act
      const response = await request(app)
        .post('/api/candidates')
        .send(validBody);

      // Assert
      expect(response.status).toBe(201);
      expect(response.body).toHaveProperty('id', 1);
      expect(response.body.firstName).toBe('John');
      expect(response.body.email).toBe('john.doe@example.com');
      expect(mockAddCandidate).toHaveBeenCalledTimes(1);
    });
  });

  describe('should_respond_400_when_email_is_invalid', () => {
    it('should respond 400 with error message when service throws validation error for email', async () => {
      // Arrange
      mockAddCandidate.mockRejectedValue(new Error('Validation: invalid email format'));

      // Act
      const response = await request(app)
        .post('/api/candidates')
        .send({ ...validBody, email: 'bad-email' });

      // Assert
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toMatch(/Validation/);
    });
  });

  describe('should_respond_400_when_firstName_is_missing', () => {
    it('should respond 400 with error message when service throws validation error for missing firstName', async () => {
      // Arrange
      mockAddCandidate.mockRejectedValue(
        new Error('Validation: firstName must be 2-100 characters and contain only letters')
      );

      // Act
      const response = await request(app)
        .post('/api/candidates')
        .send({ lastName: 'Doe', email: 'john@example.com' });

      // Assert
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error');
      expect(response.body.error).toMatch(/Validation/);
    });
  });

  describe('should_respond_500_when_unhandled_service_error', () => {
    it('should respond 500 when service throws an unexpected internal error', async () => {
      // Arrange
      mockAddCandidate.mockRejectedValue(new Error('Database connection lost'));

      // Act
      const response = await request(app)
        .post('/api/candidates')
        .send(validBody);

      // Assert
      expect(response.status).toBe(500);
      expect(response.body).toHaveProperty('error', 'Internal server error');
    });
  });

  describe('should_respond_400_when_email_already_exists', () => {
    it('should respond 400 when service throws Email already exists', async () => {
      // Arrange
      mockAddCandidate.mockRejectedValue(new Error('Email already exists'));

      // Act
      const response = await request(app)
        .post('/api/candidates')
        .send(validBody);

      // Assert
      expect(response.status).toBe(400);
      expect(response.body).toHaveProperty('error', 'Email already exists');
    });
  });
});
