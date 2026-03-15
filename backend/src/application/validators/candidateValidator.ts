const NAME_REGEX = /^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ][a-zA-ZáéíóúüñÁÉÍÓÚÜÑ ]{1,99}$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^\+?[\d\s\-().]{7,15}$/;

export interface EducationInput {
  institution: string;
  title: string;
  startDate: string;
  endDate?: string;
}

export interface WorkExperienceInput {
  company: string;
  position: string;
  description?: string;
  startDate: string;
  endDate?: string;
}

export interface CandidateInput {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
  educations?: EducationInput[];
  workExperiences?: WorkExperienceInput[];
}

function isValidDate(dateStr: string): boolean {
  const date = new Date(dateStr);
  return !isNaN(date.getTime());
}

function validateName(value: string, fieldName: string): void {
  if (!value || !NAME_REGEX.test(value.trim())) {
    throw new Error(
      `Validation: ${fieldName} must be 2-100 characters and contain only letters (including accented characters)`
    );
  }
}

function validateEducation(edu: EducationInput, index: number): void {
  if (!edu.institution || edu.institution.trim().length === 0) {
    throw new Error(`Validation: educations[${index}].institution is required`);
  }
  if (edu.institution.trim().length > 100) {
    throw new Error(`Validation: educations[${index}].institution must not exceed 100 characters`);
  }
  if (!edu.title || edu.title.trim().length === 0) {
    throw new Error(`Validation: educations[${index}].title is required`);
  }
  if (edu.title.trim().length > 250) {
    throw new Error(`Validation: educations[${index}].title must not exceed 250 characters`);
  }
  if (!edu.startDate || !isValidDate(edu.startDate)) {
    throw new Error(`Validation: educations[${index}].startDate must be a valid ISO 8601 date`);
  }
  if (edu.endDate !== undefined && edu.endDate !== '') {
    if (!isValidDate(edu.endDate)) {
      throw new Error(`Validation: educations[${index}].endDate must be a valid ISO 8601 date`);
    }
    if (new Date(edu.endDate) <= new Date(edu.startDate)) {
      throw new Error(`Validation: educations[${index}].endDate must be after startDate`);
    }
  }
}

function validateWorkExperience(exp: WorkExperienceInput, index: number): void {
  if (!exp.company || exp.company.trim().length === 0) {
    throw new Error(`Validation: workExperiences[${index}].company is required`);
  }
  if (exp.company.trim().length > 100) {
    throw new Error(`Validation: workExperiences[${index}].company must not exceed 100 characters`);
  }
  if (!exp.position || exp.position.trim().length === 0) {
    throw new Error(`Validation: workExperiences[${index}].position is required`);
  }
  if (exp.position.trim().length > 100) {
    throw new Error(`Validation: workExperiences[${index}].position must not exceed 100 characters`);
  }
  if (exp.description !== undefined && exp.description !== '' && exp.description.trim().length > 200) {
    throw new Error(`Validation: workExperiences[${index}].description must not exceed 200 characters`);
  }
  if (!exp.startDate || !isValidDate(exp.startDate)) {
    throw new Error(`Validation: workExperiences[${index}].startDate must be a valid ISO 8601 date`);
  }
  if (exp.endDate !== undefined && exp.endDate !== '') {
    if (!isValidDate(exp.endDate)) {
      throw new Error(`Validation: workExperiences[${index}].endDate must be a valid ISO 8601 date`);
    }
    if (new Date(exp.endDate) <= new Date(exp.startDate)) {
      throw new Error(`Validation: workExperiences[${index}].endDate must be after startDate`);
    }
  }
}

export function validateCandidateData(data: CandidateInput): void {
  validateName(data.firstName, 'firstName');
  validateName(data.lastName, 'lastName');

  if (!data.email || !EMAIL_REGEX.test(data.email.trim())) {
    throw new Error('Validation: invalid email format');
  }

  if (data.phone !== undefined && data.phone !== '' && !PHONE_REGEX.test(data.phone.trim())) {
    throw new Error('Validation: phone must match format (6|7|9)XXXXXXXX');
  }

  if (data.address !== undefined && data.address !== '' && data.address.trim().length > 100) {
    throw new Error('Validation: address must not exceed 100 characters');
  }

  if (data.educations !== undefined) {
    if (data.educations.length > 3) {
      throw new Error('Validation: educations must not exceed 3 entries');
    }
    data.educations.forEach((edu, i) => validateEducation(edu, i));
  }

  if (data.workExperiences !== undefined) {
    data.workExperiences.forEach((exp, i) => validateWorkExperience(exp, i));
  }
}
