export async function askTutorAI(
  subject: string,
  question: string,
  difficulty: "easy" | "medium" | "hard",
  difficultyPrompt: string
): Promise<string> {
  // Mock AI response for now
  return `นี่คือคำตอบสำหรับคำถามของคุณเกี่ยวกับ ${subject} เรื่อง "${question}" ที่ความยากระดับ ${difficulty}. ${difficultyPrompt}. \n\n(นี่เป็นคำตอบตัวอย่างเพื่อการทดสอบ)`;
}

export function getDemoAnswer(
  subject: string,
  question: string,
  difficulty: "easy" | "medium" | "hard"
): string {
  return `(โหมดทดสอบ) คำตอบสำหรับวิชา ${subject} เรื่อง "${question}" ที่ความยากระดับ ${difficulty}. \n\nนี่คือคำตอบตัวอย่างในโหมดทดสอบเนื่องจากระบบกำลังมีผู้ใช้งานจำนวนมาก`;
}
