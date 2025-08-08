import { Question, questionSchema } from "@shared/schema";
import { randomUUID } from "crypto";

// In-memory store for simplicity
const questions: Question[] = [];

export const storage = {
  async createQuestion(data: {
    subject: string;
    question: string;
    difficulty: "easy" | "medium" | "hard";
  }): Promise<Question> {
    const newQuestion: Question = {
      id: randomUUID(),
      ...data,
      createdAt: new Date().toISOString(),
    };
    questions.unshift(newQuestion); // Add to the beginning of the array
    return newQuestion;
  },

  async getRecentQuestions(limit: number, page: number): Promise<{ questions: Question[], total: number }> {
    const start = (page - 1) * limit;
    const end = start + limit;
    return {
        questions: questions.slice(start, end),
        total: questions.length
    };
  },

  async getQuestionsBySubject(subject: string): Promise<Question[]> {
    return questions.filter((q) => q.subject === subject);
  },

  async updateQuestionFeedback(
    questionId: string,
    userResponse: "understood" | "confused" | "need_help",
    responseTime?: string
  ): Promise<Question | null> {
    const questionIndex = questions.findIndex((q) => q.id === questionId);
    if (questionIndex === -1) {
      return null;
    }
    questions[questionIndex].feedback = userResponse;
    questions[questionIndex].responseTime = responseTime;
    return questions[questionIndex];
  },

  async getLearningAnalytics(subject: string) {
    const subjectQuestions = questions.filter(q => q.subject === subject);
    const totalQuestions = subjectQuestions.length;
    const understoodCount = subjectQuestions.filter(q => q.feedback === 'understood').length;
    const accuracy = totalQuestions > 0 ? understoodCount / totalQuestions : 0;

    return {
      totalQuestions,
      understoodCount,
      accuracy,
    };
  }
};
