import { storage } from "../repositories/storage";

export const adaptiveLearningService = {
  async getLearningAnalytics(subject: string) {
    const analytics = await storage.getLearningAnalytics(subject);
    const recommendedNextDifficulty = this.recommendNextDifficulty(analytics.accuracy);
    return {
      ...analytics,
      recommendedNextDifficulty,
    };
  },

  recommendNextDifficulty(accuracy: number): "easy" | "medium" | "hard" {
    if (accuracy > 0.8) return "hard";
    if (accuracy < 0.4) return "easy";
    return "medium";
  },

  getDifficultyPromptModifier(difficulty: "easy" | "medium" | "hard"): string {
    switch (difficulty) {
      case "easy":
        return "โปรดอธิบายแบบง่ายที่สุดพร้อมยกตัวอย่างประกอบ";
      case "medium":
        return "โปรดอธิบายตามปกติ";
      case "hard":
        return "โปรดอธิบายแบบละเอียดและลงลึกในเชิงเทคนิค";
      default:
        return "";
    }
  },

  getEncouragementMessage(analytics: { totalQuestions: number; accuracy: number }): string {
    if (analytics.totalQuestions === 0) {
      return "เริ่มต้นเส้นทางการเรียนรู้ของคุณได้เลย!";
    }
    if (analytics.accuracy > 0.8) {
      return "เยี่ยมมาก! คุณกำลังทำได้ดีมาก ลองคำถามที่ท้าทายขึ้นดูสิ";
    }
    if (analytics.accuracy < 0.4) {
      return "ไม่เป็นไรนะ การเรียนรู้ต้องใช้เวลา ลองทบทวนอีกนิดแล้วไปต่อกัน!";
    }
    return "ไปต่อได้เลย! คุณกำลังเรียนรู้และพัฒนาขึ้นในทุกๆ คำถาม";
  },

  async updateLearningProgress(
    subject: string,
    userResponse: "understood" | "confused" | "need_help",
    responseTime?: number
  ) {
    // This is a placeholder. In a real app, you would store and analyze this data.
    console.log(`Updating progress for ${subject}: ${userResponse} in ${responseTime}s`);
    return { status: "success" };
  },
};
