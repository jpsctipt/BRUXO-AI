
import { GoogleGenAI, Type, Chat } from "@google/genai";
import { GeneratedScript } from "../types";

export interface OmniResponse {
  responseType: 'CHAT' | 'SCRIPT';
  message: string;
  script?: GeneratedScript;
}

export const processOmniCommandStream = async (
  prompt: string, 
  target: string,
  onChunk: (text: string) => void
): Promise<OmniResponse> => {
  // Inicialização dentro da função para garantir a chave mais recente
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  const modelName = 'gemini-3-flash-preview'; 

  const session = ai.chats.create({
    model: modelName,
    config: {
      systemInstruction: `VOCÊ É O "BRUXO-V11-ULTRA-FLASH".
      Você gera scripts de elite e explicações técnicas instantâneas.
      
      AO GERAR UM SCRIPT:
      1. FUNCIONALIDADE: Explique em 1 frase como o script burla o sistema.
      2. REQUIREMENTS: RAM e Armazenamento em MB (ex: "PC: 40MB RAM / Mobile: 100MB").
      3. DEPLOY: Comando rápido para executores.
      
      ESTILO: Curto, técnico, sombrio.
      REGRA: Responda APENAS em JSON conforme o schema.`,
      thinkingConfig: { thinkingBudget: 0 }, // Velocidade máxima: sem pensar, apenas agir
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          responseType: { type: Type.STRING, enum: ['CHAT', 'SCRIPT'] },
          message: { type: Type.STRING },
          script: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              code: { type: Type.STRING },
              language: { type: Type.STRING },
              pcUsage: { type: Type.STRING },
              mobileUsage: { type: Type.STRING },
              functionality: { type: Type.STRING },
              requirements: { type: Type.STRING }
            }
          }
        },
        required: ["responseType", "message"],
      },
    },
  });

  const result = await session.sendMessageStream({ 
    message: `[JOGO: ${target}] COMANDO: ${prompt}` 
  });

  let fullText = "";
  for await (const chunk of result) {
    const chunkText = chunk.text;
    fullText += chunkText;
    
    // Tenta extrair a mensagem do JSON incompleto para o streaming
    try {
      // Procura o valor de "message": "..."
      const match = fullText.match(/"message":\s*"([^"]*)"/);
      if (match && match[1]) {
        onChunk(match[1]);
      }
    } catch (e) {}
  }

  try {
    const data = JSON.parse(fullText);
    if (data.script) {
      data.script.createdAt = Date.now();
      data.script.id = data.script.id || Math.random().toString(36).substr(2, 9);
    }
    return data as OmniResponse;
  } catch (e) {
    return {
      responseType: 'CHAT',
      message: "O núcleo Bruxo processou com sucesso, mas a Matrix falhou ao formatar. Tente novamente."
    };
  }
};

export const resetChat = () => {
  // O streaming cria novas sessões para evitar poluição de contexto e lentidão
};
