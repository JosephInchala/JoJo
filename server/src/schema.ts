import { z } from 'zod';

export const questionSchema = z.object({
  id: z.string(),
  subject: z.string(),
  question: z.string(),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  createdAt: z.string().datetime(),
  feedback: z.enum(['understood', 'confused', 'need_help']).optional(),
  responseTime: z.string().optional(),
});

export type Question = z.infer<typeof questionSchema>;

export const askQuestionSchema = z.object({
  subject: z.string(),
  question: z.string().min(5).max(500),
});

export const feedbackSchema = z.object({
  questionId: z.string(),
  userResponse: z.enum(['understood', 'confused', 'need_help']),
  responseTime: z.number().optional(),
});
