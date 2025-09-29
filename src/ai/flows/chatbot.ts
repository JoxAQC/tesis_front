'use server';
/**
 * @fileOverview Chatbot para procesar resultados del dashboard.
 *
 * - chatbot - función principal que maneja preguntas y resúmenes.
 * - ChatbotInput - entrada del chatbot (contexto en texto).
 * - ChatbotOutput - salida del chatbot (respuestas en español).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const ChatbotInputSchema = z.object({
  reviews: z.string().describe('Contexto textual de los gráficos o pregunta del usuario'),
});
export type ChatbotInput = z.infer<typeof ChatbotInputSchema>;

const ChatbotOutputSchema = z.object({
  keyPhrases: z
    .array(z.string())
    .describe('Respuesta generada en español, estructurada en frases.'),
});
export type ChatbotOutput = z.infer<typeof ChatbotOutputSchema>;

/**
 * Punto de entrada principal del chatbot
 */
export async function chatbot(input: ChatbotInput): Promise<ChatbotOutput> {
  return chatbotFlow(input);
}

/**
 * Prompt principal
 */
const prompt = ai.definePrompt({
  name: 'chatbotPrompt',
  input: { schema: ChatbotInputSchema },
  output: { schema: ChatbotOutputSchema },
  prompt: `Eres un analista experto en interpretar gráficos de análisis de sentimiento.

Contexto:
{{{reviews}}}

Tu tarea:
1. Resume en español los hallazgos principales de los gráficos mencionados (Lexicon, BETO, etc.).
2. Da una recomendación breve y clara para la empresa.
3. Si el usuario hace preguntas, respóndelas en español basándote en este contexto.

Responde en un JSON con un arreglo de frases (strings).`,
});

/**
 * Flow del chatbot
 */
const chatbotFlow = ai.defineFlow(
  {
    name: 'chatbotFlow',
    inputSchema: ChatbotInputSchema,
    outputSchema: ChatbotOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
