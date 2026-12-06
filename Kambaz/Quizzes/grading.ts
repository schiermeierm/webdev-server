// Grading and answer-key helpers shared by the quiz and attempt routes.

type Choice = { _id?: string; text?: string; correct?: boolean };
type Question = {
  _id?: string;
  type?: string;
  title?: string;
  points?: number;
  choices: Choice[];
  correctAnswer?: boolean;
  answers: string[];
  caseInsensitive?: boolean;
};
type Quiz = { questions: Question[] };
export type SubmittedAnswers = Record<string, string>; // questionId -> answer

export const totalPoints = (quiz: Quiz) =>
  quiz.questions.reduce((sum, q) => sum + (Number(q.points) || 0), 0);

export function isCorrect(question: Question, answer: string | undefined) {
  if (answer === undefined || answer === null || answer === "") return false;
  switch (question.type) {
    case "MULTIPLE_CHOICE":
      return question.choices.some((c) => c._id === answer && c.correct);
    case "TRUE_FALSE":
      return String(question.correctAnswer) === answer;
    case "FILL_IN_BLANK": {
      const typed = answer.trim();
      return question.answers.some((accepted) => {
        const a = accepted.trim();
        return question.caseInsensitive ? a.toLowerCase() === typed.toLowerCase() : a === typed;
      });
    }
    default:
      return false;
  }
}

export function grade(quiz: Quiz, submitted: SubmittedAnswers) {
  const answers = quiz.questions.map((question) => {
    const answer = submitted?.[String(question._id)] ?? "";
    const correct = isCorrect(question, answer);
    return {
      questionId: String(question._id),
      answer: String(answer),
      correct,
      pointsEarned: correct ? Number(question.points) || 0 : 0,
    };
  });
  return {
    answers,
    score: answers.reduce((sum, a) => sum + a.pointsEarned, 0),
    totalPoints: totalPoints(quiz),
  };
}

// The quiz as students may see it: no correct choices, true/false key, or blank answers.
export function withoutAnswerKey(quiz: any) {
  return {
    ...quiz,
    accessCode: quiz.accessCode ? "required" : "",
    questions: quiz.questions.map((q: Question) => ({
      ...q,
      choices: q.choices.map(({ _id, text }) => ({ _id, text, correct: false })),
      correctAnswer: undefined,
      answers: [],
    })),
  };
}

// questionId -> the correct answer written out, for showing after an attempt.
export function answerKey(quiz: Quiz) {
  const key: Record<string, string> = {};
  for (const q of quiz.questions) {
    if (q.type === "MULTIPLE_CHOICE") {
      key[q._id as string] = q.choices.find((c) => c.correct)?.text ?? "";
    } else if (q.type === "TRUE_FALSE") {
      key[q._id as string] = q.correctAnswer ? "True" : "False";
    } else {
      key[q._id as string] = q.answers.join(", ");
    }
  }
  return key;
}
