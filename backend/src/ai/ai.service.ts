import { Injectable } from '@nestjs/common';
const Groq = require('groq-sdk');

export interface QuestionEvaluation {
  score: number;
  feedback: string;
  strengths: string[];
  weaknesses: string[];
}

export interface RoadmapItem {
  topic: string;
  reason: string;
  resources: string[];
}

@Injectable()
export class AiService {
  private groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
  private model = 'llama-3.3-70b-versatile';

  private async ask(systemPrompt: string, userPrompt: string): Promise<string> {
    const completion = await this.groq.chat.completions.create({
      model: this.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      temperature: 0.7,
      max_tokens: 2048,
    });
    return completion.choices[0]?.message?.content || '';
  }

 async generateQuestions(params: {
  role: string;
  level: string;
  resumeText?: string;
  skills?: string[];
  count?: number;
}): Promise<string[]> {
  const { role, level, resumeText, skills = [], count = 5 } = params;

  const resumeSection = resumeText
    ? `Candidate Resume:\n${resumeText.slice(0, 3000)}`
    : '';

  const skillsSection = skills.length > 0
    ? `Candidate's key skills: ${skills.join(', ')}`
    : '';

  const system = `You are a senior technical interviewer. Return ONLY a valid JSON array of strings, no markdown, no explanation.`;

  const user = `Generate ${count} technical interview questions for a ${level} ${role} position.
${resumeSection}
${skillsSection}
${resumeText ? 'IMPORTANT: Base questions on the candidate resume and their specific experience.' : ''}
Output example: ["Question 1?", "Question 2?"]`;

  const raw = await this.ask(system, user);
  console.log('Questions raw:', raw);
  try {
    return JSON.parse(raw.replace(/```json|```/g, '').trim());
  } catch {
    return raw
      .split('\n')
      .filter((l: string) => l.trim().length > 10)
      .slice(0, count)
      .map((l: string) =>
        l.replace(/^[\d\.\-\*"]+\s*/, '').replace(/",$/, '').trim(),
      );
  }
}

  async streamFollowUp(params: {
    role: string;
    conversationSoFar: { question: string; answer: string }[];
    onToken: (token: string) => void;
  }): Promise<string> {
    const { role, conversationSoFar, onToken } = params;

    const history = conversationSoFar
      .map((c) => `Q: ${c.question}\nA: ${c.answer}`)
      .join('\n\n');

    const text = await this.ask(
      `You are conducting a live technical interview for a ${role} position. Ask concise follow-up questions.`,
      history + '\n\nNext question:',
    );

    for (const char of text) onToken(char);
    return text;
  }

  async evaluateAnswer(
    question: string,
    answerText: string,
    role: string,
  ): Promise<QuestionEvaluation> {
    const system = `You are grading a technical interview answer. Return ONLY valid JSON, no markdown:
{"score": 75, "feedback": "string", "strengths": ["string"], "weaknesses": ["string"]}`;

    const raw = await this.ask(
      system,
      `Role: ${role}\nQuestion: ${question}\nAnswer: ${answerText}`,
    );
    try {
      return JSON.parse(raw.replace(/```json|```/g, '').trim());
    } catch {
      return { score: 50, feedback: raw, strengths: [], weaknesses: [] };
    }
  }

  async buildFinalReport(params: {
    role: string;
    level: string;
    evaluations: QuestionEvaluation[];
  }): Promise<{
    overallScore: number;
    strengths: string[];
    weaknesses: string[];
    roadmap: RoadmapItem[];
  }> {
    const { role, level, evaluations } = params;

    const overallScore =
      evaluations.reduce((sum, e) => sum + e.score, 0) / (evaluations.length || 1);
    const weaknesses = [...new Set(evaluations.flatMap((e) => e.weaknesses))];
    const strengths = [...new Set(evaluations.flatMap((e) => e.strengths))];

    const system = `You are a career coach. Return ONLY valid JSON, no markdown:
{"roadmap": [{"topic": "string", "reason": "string", "resources": ["string"]}]}`;

    const raw = await this.ask(
      system,
      `${level} ${role} candidate weaknesses: ${weaknesses.join(', ')}. Build a 3-5 item learning roadmap.`,
    );

    try {
      const { roadmap } = JSON.parse(raw.replace(/```json|```/g, '').trim());
      return { overallScore: Math.round(overallScore * 10) / 10, strengths, weaknesses, roadmap };
    } catch {
      return { overallScore: Math.round(overallScore * 10) / 10, strengths, weaknesses, roadmap: [] };
    }
  }
}