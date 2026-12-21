import {
  CompanyStatus,
  ReelStatus,
  ReelType,
} from "../../generated/prisma/client.js";

import { AppError } from "../../common/errors/app-error.js";

import { reelsRepository } from "./reel-repository.js";
import type {
  CreateReelInput,
  UpdateReelInput,
  GetReelsQuery,
  CreateReelCommentInput,
  UpdateReelCommentInput,
} from "./reel-validation.js";
import { companyRepository } from "../companies/company-repository.js";
import { candidateService } from "../candidates/candidate-service.js";
import { jobsService } from "../jobs/job-service.js";

export const reelsService = {
  getReelOrThrow: async (reelId: string) => {
    const reel = await reelsRepository.findReelById(reelId);

    if (!reel || reel.status === ReelStatus.REMOVED) {
      throw new AppError("Reel not found", 404);
    }

    return reel;
  },

  getCommentOrThrow: async (commentId: string) => {
    const comment = await reelsRepository.findCommentById(commentId);

    if (!comment) {
      throw new AppError("Reel not found", 404);
    }

    return comment;
  },

  ensureCompanyMembership: async (companyId: string, userId: string) => {
    const membership = await companyRepository.findCompanyMembership(
      companyId,
      userId,
    );

    if (!membership || membership.status !== CompanyStatus.ACTIVE) {
      throw new AppError("Active company membership required", 403);
    }

    return membership;
  },

  ensureReelOwner: async (reel: any, userId: string) => {
    const candidateTypes: ReelType[] = [
      ReelType.SKILL,
      ReelType.INTRODUCTION,
      ReelType.PROJECT,
      ReelType.CAREER_JOURNEY,
    ];

    const companyTypes: ReelType[] = [
      ReelType.JOB,
      ReelType.COMPANY,
      ReelType.CULTURE,
      ReelType.ACHIEVEMENT,
    ];

    // Candidate ownership
    if (candidateTypes.includes(reel.type)) {
      if (!reel.candidateProfileId || reel.companyId) {
        throw new AppError("Invalid reel ownership", 403);
      }

      const profile = await candidateService.getCandidateProfileService(userId);

      if (reel.candidateProfileId !== profile.id) {
        throw new AppError("You cannot manage this reel", 403);
      }

      return;
    }

    // Company ownership
    if (companyTypes.includes(reel.type)) {
      if (!reel.companyId || reel.candidateProfileId) {
        throw new AppError("Invalid reel ownership", 403);
      }

      await reelsService.ensureCompanyMembership(reel.companyId, userId);

      return;
    }

    throw new AppError("Invalid reel ownership", 403);
  },

  createReelService: async (userId: string, data: CreateReelInput) => {
    const candidateTypes: ReelType[] = [
      ReelType.SKILL,
      ReelType.INTRODUCTION,
      ReelType.PROJECT,
      ReelType.CAREER_JOURNEY,
    ];

    const companyTypes: ReelType[] = [
      ReelType.JOB,
      ReelType.COMPANY,
      ReelType.CULTURE,
      ReelType.ACHIEVEMENT,
    ];

    // Candidate reel
    if (candidateTypes.includes(data.type)) {
      const profile = await candidateService.getCandidateProfileService(userId);

      return reelsRepository.createReel({
        type: data.type,
        title: data.title,
        description: data.description,
        candidateProfileId: profile.id,
        companyId: null,
        jobId: null,
        videoUrl: data.videoUrl,
        thumbnailUrl: data.thumbnailUrl,
        caption: data.caption,
        durationSeconds: data.durationSeconds,
      });
    }

    // Company / HR reel
    if (companyTypes.includes(data.type)) {
      if (!data.companyId) {
        throw new AppError("Company ID is required", 400);
      }

      await reelsService.ensureCompanyMembership(data.companyId, userId);

      let jobId: string | null = null;

      if (data.type === ReelType.JOB || data.jobId) {
        if (!data.jobId) {
          throw new AppError("Job ID is required for JOB reels", 400);
        }

        const job = await jobsService.getJobByIdService(data.jobId);

        if (job.companyId !== data.companyId) {
          throw new AppError("Job does not belong to this company", 400);
        }

        jobId = job.id;
      }

      return reelsRepository.createReel({
        type: data.type,
        title: data.title,
        description: data.description,
        candidateProfileId: null,
        companyId: data.companyId,
        jobId,
        videoUrl: data.videoUrl,
        thumbnailUrl: data.thumbnailUrl,
        caption: data.caption,
        durationSeconds: data.durationSeconds,
      });
    }

    throw new AppError("Invalid reel type", 400);
  },

  // UPDATE REEL
  updateReelService: async (
    userId: string,
    reelId: string,
    data: UpdateReelInput,
  ) => {
    const reel = await reelsService.getReelOrThrow(reelId);

    if (reel.status === ReelStatus.REMOVED) {
      throw new AppError("Reel is already removed", 400);
    }

    await reelsService.ensureReelOwner(reel, userId);

    if (reel.status !== ReelStatus.DRAFT) {
      throw new AppError("Only draft reels can be updated", 403);
    }

    return reelsRepository.updateReel(reelId, data);
  },

  // PUBLISH REEL
  publishReelService: async (userId: string, reelId: string) => {
    const reel = await reelsService.getReelOrThrow(reelId);

    await reelsService.ensureReelOwner(reel, userId);

    if (reel.status === ReelStatus.PUBLISHED) {
      throw new AppError("Reel is already published", 409);
    }

    if (reel.status === ReelStatus.HIDDEN) {
      throw new AppError("Unhide the reel before publishing", 400);
    }

    if (reel.type === ReelType.JOB && reel.jobId) {
      await jobsService.getJobByIdService(reel.jobId);
    }

    return reelsRepository.updateReelStatus(reelId, ReelStatus.PUBLISHED);
  },

  // HIDE REEL
  hideReelService: async (userId: string, reelId: string) => {
    const reel = await reelsService.getReelOrThrow(reelId);

    await reelsService.ensureReelOwner(reel, userId);

    if (reel.status !== ReelStatus.PUBLISHED) {
      throw new AppError("Only published reels can be hidden", 400);
    }

    return reelsRepository.updateReelStatus(reelId, ReelStatus.HIDDEN);
  },

  // UNHIDE REEL
  unhideReelService: async (userId: string, reelId: string) => {
    const reel = await reelsService.getReelOrThrow(reelId);

    await reelsService.ensureReelOwner(reel, userId);

    if (reel.status !== ReelStatus.HIDDEN) {
      throw new AppError("Only hidden reels can be restored", 400);
    }

    if (reel.type === ReelType.JOB && reel.jobId) {
      await jobsService.getJobByIdService(reel.jobId);
    }

    return reelsRepository.updateReelStatus(reelId, ReelStatus.PUBLISHED);
  },

  // DELETE REEL (SOFT DELETE)
  deleteReelService: async (userId: string, reelId: string) => {
    const reel = await reelsService.getReelOrThrow(reelId);

    await reelsService.ensureReelOwner(reel, userId);

    return reelsRepository.updateReelStatus(reelId, ReelStatus.REMOVED);
  },

  // PUBLIC REEL FEED
  getReelsService: async (query: GetReelsQuery) => {
    const skip = (query.page - 1) * query.limit;

    const [reels, total] = await Promise.all([
      reelsRepository.getPublishedReels({
        userId: query.userId,
        skip,
        take: query.limit,
        type: query.type,
      }),

      reelsRepository.countPublishedReels(query.type),
    ]);

    const formattedReels = reels.map((reel) => ({
      id: reel.id,
      type: reel.type,

      videoUrl: reel.videoUrl,
      thumbnailUrl: reel.thumbnailUrl,
      caption: reel.caption,
      durationSeconds: reel.durationSeconds,
      viewCount: reel.viewCount,
      likeCount: reel.likeCount,
      commentCount: reel.commentCount,
      publishedAt: reel.publishedAt,

      creator: reel.candidateProfile
        ? {
            id: reel.candidateProfile.id,
            name: reel.candidateProfile.fullName,
            image: reel.candidateProfile.profileImageUrl,
            type: "CANDIDATE" as const,
          }
        : reel.company
          ? {
              id: reel.company.id,
              name: reel.company.name,
              image: reel.company.logoUrl,
              type: "COMPANY" as const,
            }
          : null,

      job: reel.job,
    }));

    return {
      reels: formattedReels,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
        hasNextPage: query.page * query.limit < total,
      },
    };
  },

  // INCREMENT VIEW COUNT
  viewReelService: async (reelId: string) => {
    const reel = await reelsService.getReelOrThrow(reelId);

    if (reel.status !== ReelStatus.PUBLISHED) {
      throw new AppError("Published reel not found", 404);
    }

    return reelsRepository.incrementViewCount(reelId);
  },

  // LIKE REEL
  likeReelService: async (userId: string, reelId: string) => {
    const reel = await reelsService.getReelOrThrow(reelId);

    if (reel.status !== ReelStatus.PUBLISHED) {
      throw new AppError("Published reel not found", 404);
    }

    const existingLike = await reelsRepository.findReelLike(reelId, userId);

    if (existingLike) {
      throw new AppError("Reel already liked", 409);
    }

    return reelsRepository.createReelLike(reelId, userId);
  },

  // UNLIKE REEL
  unlikeReelService: async (userId: string, reelId: string) => {
    const reel = await reelsService.getReelOrThrow(reelId);

    const existingLike = await reelsRepository.findReelLike(reelId, userId);

    if (!existingLike) {
      throw new AppError("Reel like not found", 404);
    }

    return reelsRepository.deleteReelLike(reelId, userId);
  },

  // CREATE COMMENT OR REPLY
  createReelCommentService: async (
    userId: string,
    reelId: string,
    data: CreateReelCommentInput,
  ) => {
    const reel = await reelsService.getReelOrThrow(reelId);

    if (reel.status !== ReelStatus.PUBLISHED) {
      throw new AppError("Published reel not found", 404);
    }

    if (data.parentId) {
      const parent = await reelsRepository.findCommentById(data.parentId);

      if (!parent || parent.reelId !== reelId || parent.deletedAt) {
        throw new AppError("Parent comment not found", 404);
      }
    }

    return reelsRepository.createComment({
      reelId,
      userId,
      content: data.content,
      parentId: data.parentId ?? null,
    });
  },

  // GET REEL COMMENTS
  getReelCommentsService: async (
    reelId: string,
    userId: string,
    page: number,
    limit: number,
  ) => {
    const reel = await reelsService.getReelOrThrow(reelId);

    if (reel.status !== ReelStatus.PUBLISHED) {
      throw new AppError("Published reel not found", 404);
    }

    const comments = await reelsRepository.getReelComments(
      reel.id,
      userId,
      (page - 1) * limit,
      limit,
    );

    return comments.map(({ likes, ...comment }) => ({
      ...comment,
      isLiked: likes.length > 0,
    }));
  },

  // GET COMMENT REPLIES
  getCommentRepliesService: async (
    commentId: string,
    userId: string,
    page: number,
    limit: number,
  ) => {
    const comment = await reelsRepository.findCommentById(commentId);

    if (!comment || comment.deletedAt || comment.parentId !== null) {
      throw new AppError("Comment not found", 404);
    }

    const replies = await reelsRepository.getCommentReplies(
      commentId,
      userId,
      (page - 1) * limit,
      limit,
    );

    return replies.map(({ likes, ...reply }) => ({
      ...reply,
      isLiked: likes.length > 0,
    }));
  },

  // LIKE REEL
  likeCommentService: async (userId: string, commentId: string) => {
    const comment = await reelsService.getCommentOrThrow(commentId);

    const existingLike = await reelsRepository.findCommentLike(
      comment.id,
      userId,
    );

    if (existingLike) {
      throw new AppError("Comment already liked", 409);
    }

    return reelsRepository.createCommentLike(comment.id, userId);
  },

  // UNLIKE REEL
  unlikeCommentService: async (userId: string, commentId: string) => {
    const comment = await reelsService.getCommentOrThrow(commentId);

    const existingLike = await reelsRepository.findCommentLike(
      comment.id,
      userId,
    );

    if (!existingLike) {
      throw new AppError("comment like not found", 404);
    }

    return reelsRepository.deleteCommentLike(comment.id, userId);
  },

  // UPDATE COMMENT
  updateReelCommentService: async (
    userId: string,
    commentId: string,
    data: UpdateReelCommentInput,
  ) => {
    const comment = await reelsRepository.findCommentById(commentId);

    if (!comment || comment.deletedAt) {
      throw new AppError("Comment not found", 404);
    }

    if (comment.userId !== userId) {
      throw new AppError("You cannot edit this comment", 403);
    }

    return reelsRepository.updateComment(commentId, data.content);
  },

  // DELETE COMMENT (SOFT DELETE)
  deleteReelCommentService: async (userId: string, commentId: string) => {
    const comment = await reelsRepository.findCommentById(commentId);

    if (!comment || comment.deletedAt) {
      throw new AppError("Comment not found", 404);
    }

    if (comment.userId !== userId) {
      throw new AppError("You cannot delete this comment", 403);
    }

    return reelsRepository.softDeleteComment(commentId);
  },
};
