import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import type { Question } from "@/schema";
import { Helmet } from "react-helmet-async";

const subjects = [
  { id: "คณิตศาสตร์", name: "คณิตศาสตร์", icon: "fas fa-calculator", color: "text-edu-blue" },
  { id: "วิทยาศาสตร์", name: "วิทยาศาสตร์", icon: "fas fa-microscope", color: "text-edu-green" },
  { id: "ภาษาอังกฤษ", name: "ภาษาอังกฤษ", icon: "fas fa-language", color: "text-edu-orange" },
  { id: "สังคมศึกษา", name: "สังคมศึกษา", icon: "fas fa-globe", color: "text-edu-blue" },
  { id: "ภาษาไทย", name: "ภาษาไทย", icon: "fas fa-pen-fancy", color: "text-edu-orange" },
];

const popularQuestions = [
  "สูตรการหาพื้นที่รูปสามเหลี่ยมคืออะไร",
  "อธิบายวงจรเลือดในร่างกายมนุษย์",
  "ความแตกต่างระหว่าง Present Simple และ Present Continuous",
  "สาเหตุของสงครามโลกครั้งที่ 1",
];

export default function Home() {
  const [selectedSubject, setSelectedSubject] = useState("");
  const [question, setQuestion] = useState("");
  const [aiResponse, setAiResponse] = useState("");
  const [showAnswer, setShowAnswer] = useState(false);
  const [isDemo, setIsDemo] = useState(false);
  const [currentQuestionId, setCurrentQuestionId] = useState("");
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [analytics, setAnalytics] = useState<any>(null);
  const [encouragement, setEncouragement] = useState("");
  const [responseStartTime, setResponseStartTime] = useState<number>(0);
  const { toast } = useToast();

  // Get recent questions
  const { data: recentQuestions } = useQuery({
    queryKey: ["questions", "recent"],
    queryFn: () => apiRequest("GET", "/api/questions/recent").then(res => res.json()),
  });

  // Ask AI mutation
  const askMutation = useMutation({
    mutationFn: async (data: { subject: string; question: string }) => {
      const response = await apiRequest("POST", "/api/ask", data);
      return response.json();
    },
    onSuccess: (data) => {
      setAiResponse(data.answer);
      setIsDemo(data.isDemo || false);
      setCurrentQuestionId(data.questionId);
      setDifficulty(data.difficulty || "medium");
      setAnalytics(data.analytics);
      setEncouragement(data.encouragement || "");
      setShowAnswer(true);
      setResponseStartTime(Date.now());
      queryClient.invalidateQueries({ queryKey: ["questions", "recent"] });

      // Scroll to answer section
      setTimeout(() => {
        document.getElementById("answerSection")?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      }, 100);
    },
    onError: (error) => {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: error instanceof Error ? error.message : "ไม่สามารถส่งคำถามได้",
        variant: "destructive",
      });
    },
  });

  const handleSubjectSelect = (subject: string) => {
    setSelectedSubject(subject);
  };

  const handleQuickQuestion = (questionText: string) => {
    setQuestion(questionText);
  };

  const handleSubmit = () => {
    if (!selectedSubject) {
      toast({
        title: "กรุณาเลือกวิชา",
        description: "กรุณาเลือกวิชาก่อนถามคำถาม",
        variant: "destructive",
      });
      return;
    }

    if (!question.trim()) {
      toast({
        title: "กรุณาพิมพ์คำถาม",
        description: "กรุณาพิมพ์คำถามก่อนส่ง",
        variant: "destructive",
      });
      return;
    }

    askMutation.mutate({ subject: selectedSubject, question: question.trim() });
  };

  const copyAnswer = async () => {
    try {
      await navigator.clipboard.writeText(aiResponse);
      toast({
        title: "คัดลอกแล้ว!",
        description: "คัดลอกคำตอบไปยังคลิปบอร์ดแล้ว",
      });
    } catch (error) {
      toast({
        title: "เกิดข้อผิดพลาด",
        description: "ไม่สามารถคัดลอกข้อความได้",
        variant: "destructive",
      });
    }
  };

  const askFollowUp = () => {
    setQuestion("");
    setShowAnswer(false);
    setCurrentQuestionId("");
    document.getElementById("questionInput")?.focus();
  };

  // Feedback mutation
  const feedbackMutation = useMutation({
    mutationFn: async (data: {
      questionId: string;
      userResponse: "understood" | "confused" | "need_help";
      responseTime?: number;
    }) => {
      const response = await apiRequest("POST", "/api/feedback", data);
      return response.json();
    },
    onSuccess: (data) => {
      setAnalytics(data.analytics);
      setEncouragement(data.encouragement);
      toast({
        title: "ขอบคุณสำหรับความคิดเห็น!",
        description: data.encouragement,
      });
    },
  });

  const submitFeedback = (userResponse: "understood" | "confused" | "need_help") => {
    if (!currentQuestionId) return;

    const responseTime = responseStartTime > 0 ?
      Math.round((Date.now() - responseStartTime) / 1000) :
      undefined;

    feedbackMutation.mutate({
      questionId: currentQuestionId,
      userResponse,
      responseTime,
    });
  };

  const getDifficultyColor = (diff: "easy" | "medium" | "hard") => {
    switch (diff) {
      case "easy": return "text-green-600 bg-green-100";
      case "medium": return "text-yellow-600 bg-yellow-100";
      case "hard": return "text-red-600 bg-red-100";
    }
  };

  const getDifficultyLabel = (diff: "easy" | "medium" | "hard") => {
    switch (diff) {
      case "easy": return "ง่าย 🟢";
      case "medium": return "ปานกลาง 🟡";
      case "hard": return "ยาก 🔴";
    }
  };

  return (
    <>
    <Helmet>
        <title>ติวเตอร์จ๋า.ai - ครูปัญญาประดิษฐ์ส่วนตัวของคุณ</title>
        <meta name="description" content="ถามคำถามการบ้าน ได้คำตอบในไม่กี่วินาที เรียนรู้ได้ทุกที่ทุกเวลา ด้วยครูปัญญาประดิษฐ์ที่พร้อมช่วยอธิบายเนื้อหาให้เข้าใจง่าย" />
    </Helmet>
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 min-h-screen font-thai">
      {/* Header Section */}
      <header className="bg-white shadow-sm border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-edu-blue to-blue-600 rounded-xl flex items-center justify-center">
                <i className="fas fa-graduation-cap text-white text-lg"></i>
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">ติวเตอร์จ๋า.ai</h1>
                <p className="text-sm text-edu-gray">ครูปัญญาประดิษฐ์ส่วนตัว</p>
              </div>
            </div>
            <div className="hidden md:flex items-center space-x-4 text-sm text-edu-gray">
              <span className="flex items-center space-x-1">
                <i className="fas fa-users text-edu-green"></i>
                <span>นักเรียน 10,000+ คน</span>
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-8">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            ถามคำถาม ได้คำตอบใน<span className="text-edu-orange">ไม่กี่วินาที</span>
          </h2>
          <p className="text-lg text-edu-gray max-w-2xl mx-auto">
            เรียนรู้ได้ทุกที่ทุกเวลา ด้วยครูปัญญาประดิษฐ์ที่พร้อมช่วยอธิบายเนื้อหาให้เข้าใจง่าย
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-edu-green/10 rounded-lg flex items-center justify-center">
                <i className="fas fa-clock text-edu-green"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">24/7</p>
                <p className="text-sm text-edu-gray">พร้อมตอบคำถาม</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-edu-orange/10 rounded-lg flex items-center justify-center">
                <i className="fas fa-book text-edu-orange"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">15+</p>
                <p className="text-sm text-edu-gray">วิชาเรียน</p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-edu-blue/10 rounded-lg flex items-center justify-center">
                <i className="fas fa-brain text-edu-blue"></i>
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">AI</p>
                <p className="text-sm text-edu-gray">ล้ำสมัย</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Question Form */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-edu-blue to-blue-600 px-6 py-4">
            <h3 className="text-xl font-semibold text-white flex items-center space-x-2">
              <i className="fas fa-question-circle"></i>
              <span>ถามคำถามของคุณ</span>
            </h3>
          </div>

          <div className="p-6 space-y-6">
            {/* Subject Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center space-x-2">
                <i className="fas fa-book-open text-edu-blue"></i>
                <span>เลือกวิชาที่ต้องการเรียน</span>
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                {subjects.map((subject) => (
                  <button
                    key={subject.id}
                    onClick={() => handleSubjectSelect(subject.id)}
                    data-testid={`button-subject-${subject.id}`}
                    className={`p-3 rounded-xl border-2 transition-all duration-200 flex flex-col items-center space-y-2 group ${
                      selectedSubject === subject.id
                        ? "border-edu-blue bg-blue-50"
                        : "border-gray-200 hover:border-edu-blue hover:bg-blue-50"
                    }`}
                  >
                    <i className={`${subject.icon} text-2xl transition-colors ${
                      selectedSubject === subject.id
                        ? "text-edu-blue"
                        : "text-gray-400 group-hover:text-edu-blue"
                    }`}></i>
                    <span className={`text-sm font-medium transition-colors ${
                      selectedSubject === subject.id
                        ? "text-edu-blue"
                        : "text-gray-700 group-hover:text-edu-blue"
                    }`}>
                      {subject.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Question Input */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center space-x-2">
                <i className="fas fa-edit text-edu-orange"></i>
                <span>พิมพ์คำถามของคุณ</span>
              </label>
              <div className="relative">
                <Textarea
                  id="questionInput"
                  data-testid="textarea-question"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  rows={5}
                  maxLength={500}
                  className="w-full border-2 border-gray-200 rounded-xl p-4 focus:border-edu-blue focus:ring-4 focus:ring-blue-50 transition-all duration-200 resize-none"
                  placeholder="เช่น สูตรการหาพื้นที่วงกลมคืออะไร และอธิบายวิธีการใช้สูตรด้วยค่ะ..."
                />
                <div className="absolute bottom-3 right-3 text-xs text-gray-400">
                  <span data-testid="text-char-count">{question.length}</span>/500
                </div>
              </div>
            </div>

            {/* Quick Question Suggestions */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3 flex items-center space-x-2">
                <i className="fas fa-lightbulb text-yellow-500"></i>
                <span>คำถามยอดนิยม</span>
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {popularQuestions.map((q, index) => (
                  <button
                    key={index}
                    onClick={() => handleQuickQuestion(q)}
                    data-testid={`button-quick-question-${index}`}
                    className="p-3 text-left rounded-lg border border-gray-200 hover:border-edu-orange hover:bg-orange-50 transition-all duration-200 text-sm text-gray-700 hover:text-edu-orange"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <Button
              onClick={handleSubmit}
              disabled={askMutation.isPending}
              data-testid="button-submit"
              className="w-full bg-gradient-to-r from-edu-blue to-blue-600 text-white py-4 rounded-xl font-semibold text-lg hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center space-x-2 shadow-lg"
            >
              {askMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  <span>กำลังประมวลผล...</span>
                </>
              ) : (
                <>
                  <i className="fas fa-rocket"></i>
                  <span>ถามครู AI ตอนนี้เลย!</span>
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Answer Display Section */}
        {showAnswer && (
          <div id="answerSection" className="mt-8">
            <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
              <div className="bg-gradient-to-r from-edu-green to-green-600 px-6 py-4">
                <h3 className="text-xl font-semibold text-white flex items-center space-x-2">
                  <i className="fas fa-chalkboard-teacher"></i>
                  <span>คำตอบจากติวเตอร์จ๋า</span>
                </h3>
              </div>

              <div className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 bg-edu-green/10 rounded-full flex items-center justify-center">
                        <i className="fas fa-check text-edu-green text-sm"></i>
                      </div>
                      <span className="text-sm font-medium text-edu-green" data-testid="text-answer-subject">
                        คำตอบสำหรับวิชา{selectedSubject}
                      </span>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(difficulty)}`}>
                        {getDifficultyLabel(difficulty)}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {analytics && analytics.totalQuestions > 0 && (
                        <div className="text-xs text-gray-500">
                          ความแม่นยำ: {Math.round(analytics.accuracy * 100)}%
                        </div>
                      )}
                      {isDemo && (
                        <div className="flex items-center space-x-1 bg-orange-100 text-orange-800 px-2 py-1 rounded-full">
                          <i className="fas fa-flask text-xs"></i>
                          <span className="text-xs font-medium">โหมดทดสอบ</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Learning Progress Encouragement */}
                  {encouragement && (
                    <div className="mb-4 p-3 bg-green-100 border border-green-300 rounded-lg">
                      <p className="text-sm text-green-800 font-medium">
                        {encouragement}
                      </p>
                    </div>
                  )}

                  <div className="prose max-w-none text-gray-700 leading-relaxed" data-testid="text-answer-content">
                    {aiResponse.split('\n').map((line, index) => (
                      <p key={index} className="mb-2">{line}</p>
                    ))}
                  </div>
                </div>
              </div>

              {/* Feedback Section */}
              <div className="border-t border-gray-100 px-6 py-4 bg-gray-50">
                <p className="text-sm text-gray-600 mb-3 text-center">
                  คุณเข้าใจคำอธิบายนี้หรือไม่?
                </p>
                <div className="flex justify-center gap-3 mb-4">
                  <button
                    onClick={() => submitFeedback("understood")}
                    data-testid="button-feedback-understood"
                    disabled={feedbackMutation.isPending}
                    className="flex items-center space-x-2 px-4 py-2 bg-white border border-green-300 rounded-lg hover:bg-green-50 transition-colors text-green-600"
                  >
                    <i className="fas fa-check text-sm"></i>
                    <span className="text-sm">เข้าใจแล้ว</span>
                  </button>
                  <button
                    onClick={() => submitFeedback("confused")}
                    data-testid="button-feedback-confused"
                    disabled={feedbackMutation.isPending}
                    className="flex items-center space-x-2 px-4 py-2 bg-white border border-yellow-300 rounded-lg hover:bg-yellow-50 transition-colors text-yellow-600"
                  >
                    <i className="fas fa-question-circle text-sm"></i>
                    <span className="text-sm">งงอยู่</span>
                  </button>
                  <button
                    onClick={() => submitFeedback("need_help")}
                    data-testid="button-feedback-need-help"
                    disabled={feedbackMutation.isPending}
                    className="flex items-center space-x-2 px-4 py-2 bg-white border border-red-300 rounded-lg hover:bg-red-50 transition-colors text-red-600"
                  >
                    <i className="fas fa-hands-helping text-sm"></i>
                    <span className="text-sm">ต้องการความช่วยเหลือ</span>
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-wrap gap-3 justify-center border-t pt-3">
                  <button
                    onClick={copyAnswer}
                    data-testid="button-copy-answer"
                    className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <i className="fas fa-copy text-edu-gray"></i>
                    <span className="text-sm text-edu-gray">คัดลอกคำตอบ</span>
                  </button>
                  <button
                    onClick={askFollowUp}
                    data-testid="button-ask-followup"
                    className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <i className="fas fa-plus text-edu-gray"></i>
                    <span className="text-sm text-edu-gray">ถามต่อ</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Recent Questions */}
        {recentQuestions?.questions && recentQuestions.questions.length > 0 && (
          <div className="mt-8">
            <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center space-x-2">
              <i className="fas fa-history text-edu-blue"></i>
              <span>คำถามล่าสุด</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(recentQuestions as any).questions?.slice(0, 4).map((q: Question) => (
                <div key={q.id} className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-edu-blue/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <i className={`${subjects.find(s => s.id === q.subject)?.icon || 'fas fa-question'} text-edu-blue text-sm`}></i>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900 mb-1 line-clamp-2">{q.question}</p>
                      <p className="text-xs text-edu-gray">
                        {q.subject} • {q.createdAt ? new Date(q.createdAt).toLocaleString('th-TH') : 'เมื่อสักครู่'}
                      </p>
                    </div>
                    <button
                      onClick={() => handleQuickQuestion(q.question)}
                      className="text-edu-gray hover:text-edu-blue transition-colors"
                    >
                      <i className="fas fa-redo text-sm"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-100 mt-16">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-gradient-to-r from-edu-blue to-blue-600 rounded-lg flex items-center justify-center">
                  <i className="fas fa-graduation-cap text-white text-sm"></i>
                </div>
                <span className="font-semibold text-gray-900">ติวเตอร์จ๋า.ai</span>
              </div>
              <p className="text-sm text-edu-gray">
                ครูปัญญาประดิษฐ์ที่ช่วยให้การเรียนรู้เป็นเรื่องง่าย สนุก และมีประสิทธิภาพ
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">วิชาเรียน</h4>
              <ul className="space-y-2 text-sm text-edu-gray">
                <li>คณิตศาสตร์</li>
                <li>วิทยาศาสตร์</li>
                <li>ภาษาอังกฤษ</li>
                <li>สังคมศึกษา</li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">ติดต่อเรา</h4>
              <div className="space-y-2 text-sm text-edu-gray">
                <p>อีเมล: hello@tutorja.ai</p>
                <p>โทรศัพท์: 02-xxx-xxxx</p>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-100 mt-8 pt-6 text-center text-sm text-edu-gray">
            <p>&copy; 2024 ติวเตอร์จ๋า.ai สงวนลิขสิทธิ์</p>
          </div>
        </div>
      </footer>
    </div>
    </>
  );
}
