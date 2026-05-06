import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const MODELS = {
  primary: "gemini-3-flash-preview",
  reasoning: "gemini-3-flash-preview", // Temporary override for higher stability
};

export async function analyzeExperience(text: string) {
  const result = await ai.models.generateContent({
    model: MODELS.primary,
    contents: `请分析以下用户提供的工作经历和简历信息，总结其核心优势、职业能力、项目亮点，并给出3-5个适合的岗位或公司建议。
    
    用户信息：
    ${text}
    
    请以JSON格式输出，结构如下：
    {
      "strengths": ["优势1", "优势2"],
      "capabilities": ["能力1", "能力2"],
      "highlights": ["亮点1", "亮点2"],
      "suggestions": [
        { "role": "岗位名称", "reason": "推荐理由" }
      ],
      "summary": "一段简短的个人画像总结"
    }`,
    config: {
      responseMimeType: "application/json",
    }
  });
  try {
    const text = result.text || "{}";
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse analysis result:", e);
    // Return a basic fallback structure if parsing fails
    return {
      strengths: [],
      capabilities: [],
      highlights: [],
      suggestions: [],
      summary: "画像分析中遇到格式挑战，请尝试刷新或补充更多经历内容。"
    };
  }
}

export async function tailorResume(experience: string, jd: string, onChunk?: (text: string) => void) {
  const prompt = `你是一个资深的职业顾问和高级HR，擅长根据目标岗位JD挖掘候选人价值并优化简历。
    
    请根据用户的【真实经历】和【目标岗位JD】，完成以下任务：
    
    1. **JD核心要求分析**：识别JD中的核心关键词、硬技能要求、软素质要求。
    2. **经历比对与优化建议**：将用户的经历与JD要求进行深度比对。请具体指出简历中的哪些部分需要修改、如何应用【STAR原则】重新描述、以及如何提炼【量化成果】以增强竞争力。
    3. **生成优化后的简历初稿**：基于上述分析，生成一份结构清晰、表达专业、与JD高度对齐的Markdown格式简历初稿。
    
    **关键准则**：
    - 必须基于用户的真实经历，允许表达方式的优化，但【严禁捏造】不存在的经历或技能。
    - 重点突出用户与JD高度重合的经验。
    - 语言干练、专业、有力量感。
    
    用户过往简历/经历：
    ${experience}
    
    目标岗位JD：
    ${jd}
    
    请在回复中清晰地划分出“JD分析与修改建议”和“优化后简历初稿”两个模块。`;

  try {
    const result = await ai.models.generateContentStream({
      model: MODELS.reasoning,
      contents: prompt,
    });

    let fullText = "";
    for await (const chunk of result) {
      const chunkText = chunk.text || "";
      fullText += chunkText;
      if (onChunk) onChunk(fullText);
    }
    return fullText;
  } catch (error) {
    console.error("Reasoning model failed in tailorResume, falling back to primary:", error);
    const result = await ai.models.generateContentStream({
      model: MODELS.primary,
      contents: prompt,
    });

    let fullText = "";
    for await (const chunk of result) {
      const chunkText = chunk.text || "";
      fullText += chunkText;
      if (onChunk) onChunk(fullText);
    }
    return fullText;
  }
}

export async function prepareInterview(resume: string, jd: string, onChunk?: (text: string) => void) {
  const prompt = `根据以下简历和目标岗位JD，为用户生成一套深度的【AI模拟面试题及回答攻略】。

    请生成至少10个面试问题，要求覆盖以下类型：
    - **行为面试题 (Behavioral Questions)**：基于过去行为预测未来表现。
    - **技术/专业问题 (Technical/Domain Questions)**：考察JD要求的核心技能。
    - **情景模拟题 (Situational Questions)**：考察压力下的应对和解决问题的思路。
    
    对于每一个问题，请提供：
    1. **回答思路**：如何应用【STAR原则】（情境、任务、行动、结果）进行组织。
    2. **参考答案**：结合用户简历中的具体内容给出一个高质量的示范回答。
    3. **回答关键点/注意事项**：面试官在考核什么，避免踩哪些坑。
    
    最后，请提供关于如何准备和应对这些面试问题的【总体优化建议】（如个人介绍、心态调节、反向面试等）。
    
    用户简历：
    ${resume}
    
    目标岗位JD：
    ${jd}
    
    请以精美的Markdown格式输出。`;

  try {
    const result = await ai.models.generateContentStream({
      model: MODELS.reasoning,
      contents: prompt,
    });

    let fullText = "";
    for await (const chunk of result) {
      const chunkText = chunk.text || "";
      fullText += chunkText;
      if (onChunk) onChunk(fullText);
    }
    return fullText;
  } catch (error) {
    console.error("Reasoning model failed in prepareInterview, falling back to primary:", error);
    // Fallback to primary model
    const result = await ai.models.generateContentStream({
      model: MODELS.primary,
      contents: prompt,
    });

    let fullText = "";
    for await (const chunk of result) {
      const chunkText = chunk.text || "";
      fullText += chunkText;
      if (onChunk) onChunk(fullText);
    }
    return fullText;
  }
}

export async function reviewInterview(transcript: string, onChunk?: (text: string) => void) {
  const result = await ai.models.generateContentStream({
    model: MODELS.primary,
    contents: `请复盘以下面试记录（转写或笔记录入）。
    分析：
    1. 用户回答得好的地方。
    2. 需要改进的地方（逻辑、表达、案例选择等）。
    3. 如果再次面试同类岗位，应该如何优化回答。
    
    面试记录：
    ${transcript}
    
    请以友好、专业的教练语气进行分析。`,
  });

  let fullText = "";
  for await (const chunk of result) {
    const chunkText = chunk.text || "";
    fullText += chunkText;
    if (onChunk) onChunk(fullText);
  }
  return fullText;
}
