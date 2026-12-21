import { prisma } from "../../common/database/prisma-service.js";
import {
  CompanyRole,
  CompanyStatus,
  VerificationStatus,
  type Prisma,
} from "../../generated/prisma/client.js";

export const companyRepository = {
  createCompany: (
    referencerId: string,
    data: Prisma.CompanyCreateWithoutMembersInput,
  ) => {
    const now = new Date();

    return prisma.company.create({
      data: {
        ...data,
        referencerId,
        members: {
          create: {
            userId: referencerId,
            role: CompanyRole.ROOT_HR,
            status: CompanyStatus.ACTIVE,
            createdAt: now,
            updatedAt: now,
          },
        },
      },
      include: {
        members: true,
      },
    });
  },

  createCompanyMembership: (companyId: string, userId: string) => {
    return prisma.companyMember.create({
      data: {
        companyId,
        userId,
        role: CompanyRole.HR_EXECUTIVE,
        status: CompanyStatus.ACTIVE,
        joinedAt: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    });
  },
  findCompanyByReferencerId: (referencerId: string) => {
    return prisma.company.findFirst({
      where: {
        referencerId,
        deletedAt: null,
      },
    });
  },

  findCompanyByRefercode: (refercode: string) => {
    return prisma.company.findFirst({
      where: {
        refercode,
        verificationStatus: VerificationStatus.VERIFIED,
        deletedAt: null,
      },
    });
  },

  findCompanyMembership: (companyId: string, userId: string) => {
    return prisma.companyMember.findUnique({
      where: {
        companyId_userId: {
          companyId,
          userId,
        },
      },
    });
  },

  findActiveMembershipsByUser: (userId: string) => {
    return prisma.companyMember.findMany({
      where: {
        userId,
        status: CompanyStatus.ACTIVE,
        company: {
          deletedAt: null,
        },
      },
      include: {
        company: true,
      },
    });
  },

  getCompanyByReferencerId: (referencerId: string) => {
    return prisma.company.findFirst({
      where: {
        referencerId,
        deletedAt: null,
      },
      include: {
        members: {
          where: {
            status: CompanyStatus.ACTIVE,
          },
          select: {
            id: true,
            userId: true,
            role: true,
            status: true,
            joinedAt: true,
          },
        },
      },
    });
  },

  getPendingCompanies: () => {
    return prisma.company.findMany({
      where: {
        verificationStatus: VerificationStatus.PENDING,
        deletedAt: null,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  },

  getCompanyVerificationDocument: (companyId: string) => {
    return prisma.company.findFirst({
      where: {
        id: companyId,
        deletedAt: null,
      },
      select: {
        id: true,
        name: true,
        verificationStatus: true,
        verificationDocumentUrl: true,
      },
    });
  },

  updateCompany: (
    referencerId: string,
    data: Prisma.CompanyUpdateManyMutationInput,
  ) => {
    return prisma.company.updateMany({
      where: {
        referencerId,
        deletedAt: null,
      },
      data,
    });
  },

  updateCompanyLogo: (referencerId: string, logoUrl: string) => {
    return prisma.company.updateMany({
      where: {
        referencerId,
        deletedAt: null,
      },
      data: {
        logoUrl,
      },
    });
  },

  updateCompanyVerificationDocument: (
    referencerId: string,
    documentUrl: string,
  ) => {
    return prisma.company.updateMany({
      where: {
        referencerId,
        deletedAt: null,
      },
      data: {
        verificationDocumentUrl: documentUrl,
        verificationStatus: VerificationStatus.PENDING,
      },
    });
  },

  updateCompanyVerificationStatus: (
    companyId: string,
    status: "VERIFIED" | "REJECTED",
  ) => {
    return prisma.company.updateMany({
      where: {
        id: companyId,
        deletedAt: null,
        verificationStatus: VerificationStatus.PENDING,
      },
      data: {
        verificationStatus: status,
      },
    });
  },
};
