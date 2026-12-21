import { prisma } from "../../common/database/prisma-service.js";
import { MessageType } from "../../generated/prisma/enums.js";

export const chatRepository = {
  createMessage: (data: {
    conversationId: string;
    senderId: string;
    content?: string;
    messageType: MessageType;
    attachmentUrl?: string;
  }) => {
    return prisma.message.create({
      data: {
        conversationId: data.conversationId,
        senderId: data.senderId,
        content: data.content,
        messageType: data.messageType,
        attachmentUrl: data.attachmentUrl,
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  },

  findConversationByApplicationId: (applicationId: string) => {
    return prisma.conversation.findUnique({
      where: { applicationId },
      include: {
        participants: true,
      },
    });
  },

  findParticipant: (conversationId: string, userId: string) => {
    return prisma.conversationParticipant.findUnique({
      where: {
        conversationId_userId: {
          conversationId,
          userId,
        },
      },
    });
  },

  findConversationsByUserId: (userId: string) => {
    return prisma.conversation.findMany({
      where: {
        participants: {
          some: { userId },
        },
      },
      include: {
        participants: true,
        application: {
          include: {
            job: {
              select: {
                id: true,
                title: true,
              },
            },
            candidateProfile: {
              select: {
                id: true,
                fullName: true,
              },
            },
          },
        },
      },
      orderBy: {
        updatedAt: "desc",
      },
    });
  },

  findMessagesByConversationId: (
    conversationId: string,
    limit: number,
    cursor?: string,
  ) => {
    return prisma.message.findMany({
      where: {
        conversationId,
        deletedAt: null,
      },
      take: limit,
      ...(cursor && {
        skip: 1,
        cursor: { id: cursor },
      }),
      orderBy: {
        createdAt: "desc",
      },
      include: {
        sender: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  },

  updateLastReadAt: (conversationId: string, userId: string) => {
    return prisma.conversationParticipant.update({
      where: {
        conversationId_userId: {
          conversationId,
          userId,
        },
      },
      data: {
        lastReadAt: new Date(),
      },
    });
  },

  updateMessage: (messageId: string, senderId: string, content: string) => {
    return prisma.message.updateMany({
      where: {
        id: messageId,
        senderId,
        deletedAt: null,
      },
      data: {
        content,
      },
    });
  },

  deleteMessage: (messageId: string, senderId: string) => {
    return prisma.message.updateMany({
      where: {
        id: messageId,
        senderId,
        deletedAt: null,
      },
      data: {
        deletedAt: new Date(),
      },
    });
  },

  countUnreadMessages: (
    conversationId: string,
    userId: string,
    lastReadAt: Date | null,
  ) => {
    return prisma.message.count({
      where: {
        conversationId,
        senderId: { not: userId },
        deletedAt: null,
        createdAt: {
          gt: lastReadAt ?? new Date(0),
        },
      },
    });
  },

  findMessageById: (messageId: string) => {
    return prisma.message.findUnique({
      where: { id: messageId },
    });
  },
};
