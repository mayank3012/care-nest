import { GoogleGenerativeAI } from '@google/generative-ai';
import { Injectable } from '@nestjs/common';
@Injectable()
export class GeminiService {
    constructor() {}
  private genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

  async generateGameRound() {
    const model = this.genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
      Generate a JSON object for a memory word game.
      Keys:
      - "paragraph": a short descriptive paragraph (3-4 sentences).
      - "matchingWords": an array of 8 unique important words from the paragraph.
      - "distractorWords": an array of 4 unrelated random words.
      Respond in pure JSON only.
    `;

    const result = await model.generateContent(prompt);
    return JSON.parse(result.response.text().trim().slice(7, -3));
//     const result = `{
//   "paragraph": "The ancient city of Petra, carved directly into vibrant sandstone cliffs, is a breathtaking archaeological wonder. Its iconic Treasury, with its elaborate Hellenistic facade, draws visitors from across the globe. This historical site, a UNESCO World Heritage gem, reveals the ingenuity of the Nabataeans. Exploring its narrow Siq, one can truly appreciate the monumental scale and enduring legacy of this magnificent civilization.",
//   "matchingWords": [
//     "Petra",
//     "sandstone",
//     "archaeological",
//     "Treasury",
//     "Hellenistic",
//     "UNESCO",
//     "Nabataeans",
//     "civilization"
//   ],
//   "distractorWords": [
//     "keyboard",
//     "ocean",
//     "umbrella",
//     "galaxy"
//   ]
// }`;
//     return JSON.parse(result);

  }

}
