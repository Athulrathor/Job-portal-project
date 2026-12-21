import { prisma } from "../../common/database/prisma-service.js";
import {
  Prisma,
  PrismaClient,
  ReelStatus,
  ReelType,
} from "../../generated/prisma/client.js";

export const reelsRepository = {
  createReel: (data: Prisma.ReelUncheckedCreateInput) =>
    prisma.reel.create({ data }),

  findReelById: (reelId: string) =>
    prisma.reel.findUnique({
      where: { id: reelId },
    }),

  updateReel: (reelId: string, data: Prisma.ReelUpdateInput) =>
    prisma.reel.update({
      where: { id: reelId },
      data,
    }),

  updateReelStatus: (reelId: string, status: ReelStatus) =>
    prisma.reel.update({
      where: { id: reelId },
      data: {
        status,
        publishedAt: status === ReelStatus.PUBLISHED ? new Date() : undefined,
      },
    }),

  // Reel listing
  getPublishedReels: (params: {
    userId: string;
    skip: number;
    take: number;
    type?: ReelType;
  }) =>
    prisma.reel.findMany({
      where: {
        status: ReelStatus.PUBLISHED,
        ...(params.type && { type: params.type }),
      },

      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }, { id: "desc" }],

      skip: params.skip,
      take: params.take,

      select: {
        id: true,
        type: true,
        videoUrl: true,
        thumbnailUrl: true,
        caption: true,
        durationSeconds: true,
        viewCount: true,
        likeCount: true,
        commentCount: true,
        publishedAt: true,

        likes: {
          where: { userId: params.userId },
          select: { id: true },
          take: 1,
        },

        candidateProfile: {
          select: {
            id: true,
            fullName: true,
            profileImageUrl: true,
          },
        },

        company: {
          select: {
            id: true,
            name: true,
            logoUrl: true,
          },
        },

        job: {
          select: {
            id: true,
            title: true,
            employmentType: true,
            workplaceType: true,
            location: true,
            minSalary: true,
            maxSalary: true,
            currency: true,
          },
        },
      },
    }),

  countPublishedReels: (type?: Prisma.EnumReelTypeFilter["equals"]) =>
    prisma.reel.count({
      where: {
        status: ReelStatus.PUBLISHED,
        ...(type && { type }),
      },
    }),

  incrementViewCount: (reelId: string) =>
    prisma.reel.update({
      where: { id: reelId },
      data: {
        viewCount: { increment: 1 },
      },
    }),

  // Likes
  findReelLike: (reelId: string, userId: string) =>
    prisma.reelLike.findUnique({
      where: {
        reelId_userId: { reelId, userId },
      },
    }),

  createReelLike: (reelId: string, userId: string) =>
    prisma.$transaction(async (tx) => {
      await tx.reelLike.create({
        data: { reelId, userId },
      });

      const reel = await tx.reel.update({
        where: { id: reelId },
        data: { likeCount: { increment: 1 } },
        select: { likeCount: true },
      });

      return {
        isLiked: true,
        likeCount: reel.likeCount,
      };
    }),

  deleteReelLike: (reelId: string, userId: string) =>
    prisma.$transaction(async (tx) => {
      await tx.reelLike.delete({
        where: {
          reelId_userId: { reelId, userId },
        },
      });

      const reel = await tx.reel.update({
        where: { id: reelId },
        data: { likeCount: { decrement: 1 } },
        select: { likeCount: true },
      });

      return {
        isLiked: false,
        likeCount: reel.likeCount,
      };
    }),

  // Comments
  createComment: (data: Prisma.ReelCommentUncheckedCreateInput) =>
    prisma.$transaction(async (tx) => {
      const comment = await tx.reelComment.create({ data });

      await tx.reel.update({
        where: { id: data.reelId },
        data: { commentCount: { increment: 1 } },
      });

      if (data.parentId) {
        await tx.reelComment.update({
          where: { id: data.parentId },
          data: { replyCount: { increment: 1 } },
        });
      }

      return comment;
    }),

  findCommentById: (commentId: string) =>
    prisma.reelComment.findUnique({
      where: { id: commentId },
    }),

  getReelComments: (
    reelId: string,
    userId: string,
    skip: number,
    take: number,
  ) =>
    prisma.reelComment.findMany({
      where: {
        reelId,
        parentId: null,
        deletedAt: null,
      },
      orderBy: { createdAt: "desc" },
      skip,
      take,
      select: {
        id: true,
        reelId: true,
        userId: true,
        parentId: true,
        content: true,
        likeCount: true,
        replyCount: true,
        createdAt: true,
        updatedAt: true,

        likes: {
          where: { userId },
          select: { id: true },
          take: 1,
        },

        user: {
          select: {
            id: true,
            role: true,

            candidateProfile: {
              select: {
                fullName: true,
                profileImageUrl: true,
              },
            },

            companyMemberships: {
              where: {
                status: "ACTIVE",
                company: {
                  deletedAt: null,
                },
              },
              select: {
                role: true,
                company: {
                  select: {
                    id: true,
                    name: true,
                    logoUrl: true,
                  },
                },
              },
              take: 1,
            },
          },
        },
      },
    }),

  getCommentReplies: (
    parentId: string,
    userId: string,
    skip: number,
    take: number,
  ) =>
    prisma.reelComment.findMany({
      where: {
        parentId,
        deletedAt: null,
      },
      orderBy: { createdAt: "asc" },
      skip,
      take,
      select: {
        id: true,
        reelId: true,
        userId: true,
        parentId: true,
        content: true,
        likeCount: true,
        replyCount: true,
        createdAt: true,
        updatedAt: true,

        likes: {
          where: { userId },
          select: { id: true },
          take: 1,
        },

        user: {
          select: {
            id: true,
            role: true,

            candidateProfile: {
              select: {
                fullName: true,
                profileImageUrl: true,
              },
            },

            companyMemberships: {
              where: {
                status: "ACTIVE",
                company: {
                  deletedAt: null,
                },
              },
              select: {
                role: true,
                company: {
                  select: {
                    id: true,
                    name: true,
                    logoUrl: true,
                  },
                },
              },
              take: 1,
            },
          },
        },
      },
    }),

  // Comment Like
  findCommentLike: (commentId: string, userId: string) =>
    prisma.commentLike.findUnique({
      where: {
        commentId_userId: { commentId, userId },
      },
    }),

  createCommentLike: (commentId: string, userId: string) =>
    prisma.$transaction(async (tx) => {
      await tx.commentLike.create({
        data: { commentId, userId },
      });

      const reel = await tx.reelComment.update({
        where: { id: commentId },
        data: { likeCount: { increment: 1 } },
        select: { likeCount: true },
      });

      return {
        isLiked: true,
        likeCount: reel.likeCount,
      };
    }),

  deleteCommentLike: (commentId: string, userId: string) =>
    prisma.$transaction(async (tx) => {
      await tx.commentLike.delete({
        where: {
          commentId_userId: { commentId, userId },
        },
      });

      const reel = await tx.reelComment.update({
        where: { id: commentId },
        data: { likeCount: { decrement: 1 } },
        select: { likeCount: true },
      });

      return {
        isLiked: false,
        likeCount: reel.likeCount,
      };
    }),

  updateComment: (commentId: string, content: string) =>
    prisma.reelComment.update({
      where: { id: commentId },
      data: { content },
    }),

  softDeleteComment: (commentId: string) =>
    prisma.$transaction(async (tx) => {
      const comment = await tx.reelComment.update({
        where: { id: commentId },
        data: {
          deletedAt: new Date(),
          content: "This comment was deleted.",
        },
      });

      await tx.reel.update({
        where: { id: comment.reelId },
        data: { commentCount: { decrement: 1 } },
      });

      if (comment.parentId) {
        await tx.reelComment.update({
          where: { id: comment.parentId },
          data: { replyCount: { decrement: 1 } },
        });
      }

      return comment;
    }),
};
