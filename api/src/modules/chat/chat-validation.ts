
import { z } from "zod";
import { MessageType } from "../../generated/prisma/client.js";

export const sendMessageSchema = z
  .object({
    content: z.string().trim().max(5000).optional(),
    messageType: z.enum(MessageType),
    attachmentUrl: z.string().url().optional(),
  })
  .refine(
    (data) =>
      data.messageType === MessageType.TEXT
        ? !!data.content
        : !!data.attachmentUrl,
    {
      message: "Text content or attachment is required",
    },
  );

export const editMessageSchema = z.object({
  content: z.string().trim().min(1).max(5000),
});

export const getConversationMessagesQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(100).default(30),
  cursor: z.string().uuid().optional(),
});

export type SendMessageInput = z.infer<typeof sendMessageSchema>;
export type EditMessageInput = z.infer<typeof editMessageSchema>;
export type GetConversationMessagesQuery = z.infer<
  typeof getConversationMessagesQuerySchema
>;
