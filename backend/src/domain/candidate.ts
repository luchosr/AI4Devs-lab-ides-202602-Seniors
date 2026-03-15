import prisma from '../infrastructure/prismaClient';

const NAME_REGEX = /^[a-zA-ZáéíóúüñÁÉÍÓÚÜÑ]+$/;
const EMAIL_REGEX = /^[a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,}$/;
const PHONE_REGEX = /^[679]\d{8}$/;

export class Candidate {
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;

  constructor(
    firstName: string,
    lastName: string,
    email: string,
    phone?: string,
    address?: string
  ) {
    if (!firstName || firstName.trim().length < 2 || firstName.trim().length > 100 || !NAME_REGEX.test(firstName.trim())) {
      throw new Error('Validation: firstName must be 2-100 characters and contain only letters (including accented characters)');
    }
    if (!lastName || lastName.trim().length < 2 || lastName.trim().length > 100 || !NAME_REGEX.test(lastName.trim())) {
      throw new Error('Validation: lastName must be 2-100 characters and contain only letters (including accented characters)');
    }
    if (!email || !EMAIL_REGEX.test(email.trim())) {
      throw new Error('Validation: invalid email format');
    }
    if (phone !== undefined && phone !== '' && !PHONE_REGEX.test(phone.trim())) {
      throw new Error('Validation: phone must match format (6|7|9)XXXXXXXX');
    }
    if (address !== undefined && address !== '' && address.trim().length > 100) {
      throw new Error('Validation: address must not exceed 100 characters');
    }

    this.firstName = firstName.trim();
    this.lastName = lastName.trim();
    this.email = email.trim();
    this.phone = phone?.trim();
    this.address = address?.trim();
  }

  async save(educations?: any[], workExperiences?: any[]) {
    const data: any = {
      firstName: this.firstName,
      lastName: this.lastName,
      email: this.email,
      phone: this.phone,
      address: this.address,
    };

    if (educations && educations.length > 0) {
      data.educations = { create: educations };
    }
    if (workExperiences && workExperiences.length > 0) {
      data.workExperiences = { create: workExperiences };
    }

    return await prisma.candidate.create({ data });
  }

  static async findOne(id: number) {
    return await prisma.candidate.findUnique({
      where: { id },
      include: {
        educations: true,
        workExperiences: true,
        resumes: true,
      },
    });
  }
}
