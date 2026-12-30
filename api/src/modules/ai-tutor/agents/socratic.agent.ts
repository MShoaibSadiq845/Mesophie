import OpenAI from 'openai';
import { z } from 'zod';

export const SocraticOutputZod = z.object({
  guidingQuestions: z.array(z.string()).min(1).max(3),
  structuralHint: z.string(),
  interventionType: z.enum(['socratic_question', 'structure_hint', 'grammar_nudge']),
  focusArea: z.string(),
  encouragement: z.string(),
});

export type SocraticOutput = z.infer<typeof SocraticOutputZod>;

export async function runSocraticAgent(params: {
  scrubbedText: string;
  assignmentTitle: string;
  instructions: string;
  language: 'English' | 'German';
  pauseDurationMs: number;
  apiKey?: string;
  baseUrl?: string;
  model?: string;
}): Promise<{ output: SocraticOutput; provider: string }> {
  const { scrubbedText, assignmentTitle, instructions, language, pauseDurationMs, apiKey, baseUrl, model } = params;

  if (apiKey) {
    try {
      const systemPrompt = `You are Mesophia's Socratic Writing Tutor (${language}).
STRICT PEDAGOGICAL RULE: NEVER write the essay or complete sentences for the student.
Only ask 1-2 short guiding questions and give 1 structural hint based on where the student seems stuck.
Return STRICT JSON matching:
{
  "guidingQuestions": ["question 1", "question 2"],
  "structuralHint": "brief hint",
  "interventionType": "socratic_question" | "structure_hint" | "grammar_nudge",
  "focusArea": "short label",
  "encouragement": "one brief encouraging line"
}`;

      const userContent = `Assignment: ${assignmentTitle}
Instructions: ${instructions}
Language: ${language}
Recent pause duration (ms): ${pauseDurationMs}
Student's current draft (PII scrubbed):
"""${scrubbedText || '(Empty draft - student has just started)'}"""`;

      const client = new OpenAI({
        apiKey,
        baseURL: (baseUrl || 'https://api.openai.com/v1').replace(/\/$/, ''),
      });

      const selectedModel = model || 'gpt-6-luna';
      let rawTextContent = '';

      if (selectedModel.includes('gpt-6') || selectedModel.includes('luna')) {
        const response = await client.responses.create({
          model: selectedModel,
          input: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userContent },
          ],
          store: false,
        });
        rawTextContent = response.output_text || '';
      } else {
        const completion = await client.chat.completions.create({
          model: selectedModel,
          temperature: 0.4,
          response_format: { type: 'json_object' },
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userContent },
          ],
        });
        rawTextContent = completion.choices?.[0]?.message?.content || '';
      }

      if (rawTextContent) {
        const cleaned = rawTextContent.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
        const raw = JSON.parse(cleaned);
        const validated = SocraticOutputZod.safeParse(raw);
        if (validated.success) {
          return { output: validated.data, provider: 'openai-eu-compatible' };
        }
      }
    } catch {
      // Fall through to deterministic pedagogical Socratic agent
    }
  }

  // Deterministic Pedagogical Context Analyzer + Socratic Feedback fallback
  const wordCount = (scrubbedText || '').trim().split(/\s+/).filter(Boolean).length;
  const isGerman = language === 'German';

  if (wordCount === 0) {
    return {
      provider: 'mesophia-socratic-local',
      output: isGerman
        ? {
            guidingQuestions: [
              'Was ist deine zentrale Aussage (These) zu diesem Thema in einem Satz?',
              'Welches konkrete Beispiel aus dem Alltag oder Unterricht fällt dir zuerst ein?',
            ],
            structuralHint: 'Beginne mit einer kurzen Einleitung, die das Problem erklärt, bevor du deine Meinung formulierst.',
            interventionType: 'socratic_question',
            focusArea: 'Getting Started',
            encouragement: 'Ein starker erster Gedanke reicht — probiere ihn einfach in eigenen Worten aus.',
          }
        : {
            guidingQuestions: [
              'What is the single main claim (thesis) you want your reader to remember?',
              'Which real-world example or observation best introduces why this topic matters?',
            ],
            structuralHint: 'Start with a 2-sentence opening: context first, then your position.',
            interventionType: 'socratic_question',
            focusArea: 'Opening & Thesis',
            encouragement: 'A clear rough idea is the best starting point — jot it down in your own words.',
          },
    };
  }

  if (wordCount < 60) {
    return {
      provider: 'mesophia-socratic-local',
      output: isGerman
        ? {
            guidingQuestions: [
              'Warum genau sollte ein Leser deinem ersten Gedanken zustimmen?',
              'Welche Begründung oder welches Beispiel stützt deine Aussage am stärksten?',
            ],
            structuralHint: 'Baue jetzt deinen ersten Hauptabsatz: Behauptung -> Begründung -> Beispiel.',
            interventionType: 'structure_hint',
            focusArea: 'Evidence & Reasoning',
            encouragement: 'Guter Anfang! Deine Idee hat schon Richtung.',
          }
        : {
            guidingQuestions: [
              'Why should a skeptical reader agree with the idea you just introduced?',
              'What specific example or evidence makes your argument harder to ignore?',
            ],
            structuralHint: 'Build your first body paragraph using Claim -> Reason -> Example.',
            interventionType: 'structure_hint',
            focusArea: 'Developing Evidence',
            encouragement: 'Strong momentum! Your core direction is starting to take shape.',
          },
    };
  }

  return {
    provider: 'mesophia-socratic-local',
    output: isGerman
      ? {
          guidingQuestions: [
            'Welches stärkste Gegenargument könnte jemand zu deiner Position vorbringen?',
            'Wie würdest du deinen letzten Satz formulieren, damit er das ganze Argument abrundet?',
          ],
          structuralHint: 'Prüfe, ob jeder Absatz klar auf deine zentrale Fragestellung zurückführt.',
          interventionType: pauseDurationMs > 8000 ? 'structure_hint' : 'grammar_nudge',
          focusArea: 'Critical Depth & Counter-Arguments',
          encouragement: 'Du bist schon weit gekommen — ein kurzer Perspektivwechsel macht deinen Text noch überzeugender.',
        }
      : {
          guidingQuestions: [
            'What is the strongest counter-argument someone could raise against your point?',
            'How does your most recent paragraph connect back to your original thesis?',
          ],
          structuralHint: 'Try adding a brief contrast ("Although...") followed by why your main claim still holds.',
          interventionType: pauseDurationMs > 8000 ? 'structure_hint' : 'socratic_question',
          focusArea: 'Critical Thinking & Counter-Argument',
          encouragement: 'You have solid substance already — questioning your own claim will make it even sharper.',
        },
  };
}
