import { AppError } from "../../common/errors/app-error.js";
import { MessageType } from "../../generated/prisma/enums.js";
import { chatRepository } from "./chat-repository.js";

export const chatService = {
  // helper
  ensureConversationParticipant: async (
    conversationId: string,
    userId: string,
  ) => {
    const participant = await chatRepository.findParticipant(
      conversationId,
      userId,
    );

    if (!participant) {
      throw new AppError("You are not a participant in this conversation", 403);
    }

    return participant;
  },

  getMyConversationsService: async (userId: string) => {
    return chatRepository.findConversationsByUserId(userId);
  },

  getConversationMessagesService: async (
    conversationId: string,
    userId: string,
    limit: number,
    cursor?: string,
  ) => {
    await chatService.ensureConversationParticipant(conversationId, userId);

    return chatRepository.findMessagesByConversationId(
      conversationId,
      limit,
      cursor,
    );
  },

  sendMessageService: async (
    conversationId: string,
    userId: string,
    data: {
      content?: string;
      messageType: MessageType;
      attachmentUrl?: string;
    },
  ) => {
    await chatService.ensureConversationParticipant(conversationId, userId);

    return chatRepository.createMessage({
      conversationId,
      senderId: userId,
      ...data,
    });
  },

  markConversationAsReadService: async (
    conversationId: string,
    userId: string,
  ) => {
    await chatService.ensureConversationParticipant(conversationId, userId);

    return chatRepository.updateLastReadAt(conversationId, userId);
  },

  getUnreadMessageCountService: async (
    conversationId: string,
    userId: string,
  ) => {
    const participant = await chatService.ensureConversationParticipant(
      conversationId,
      userId,
    );

    return chatRepository.countUnreadMessages(
      conversationId,
      userId,
      participant.lastReadAt,
    );
  },

  editMessageService: async (
    messageId: string,
    conversationId: string,
    userId: string,
    content: string,
  ) => {
    await chatService.ensureConversationParticipant(conversationId, userId);

    const message = await chatRepository.findMessageById(messageId);

    if (!message || message.conversationId !== conversationId) {
      throw new AppError("Message not found", 404);
    }

    if (message.senderId !== userId) {
      throw new AppError("You can only edit your own messages", 403);
    }

    return chatRepository.updateMessage(messageId, userId, content);
  },

  deleteMessageService: async (
    messageId: string,
    conversationId: string,
    userId: string,
  ) => {
    await chatService.ensureConversationParticipant(conversationId, userId);

    const message = await chatRepository.findMessageById(messageId);

    if (!message || message.conversationId !== conversationId) {
      throw new AppError("Message not found", 404);
    }

    if (message.senderId !== userId) {
      throw new AppError("You can only delete your own messages", 403);
    }

    return chatRepository.deleteMessage(messageId, userId);
  },
};
