import * as mammoth from "mammoth";
import * as pdfjs from "pdfjs-dist";

// Use a more reliable worker URL from unpkg or cdnjs
// Ensure the version matches the one in package.json
const PDFJS_VERSION = "5.6.205";
pdfjs.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${PDFJS_VERSION}/build/pdf.worker.min.mjs`;

export async function parseFile(file: File): Promise<string> {
  const extension = file.name.split(".").pop()?.toLowerCase();
  
  console.log(`Parsing file: ${file.name} (${file.type})`);

  try {
    if (extension === "pdf") {
      return await parsePDF(file);
    } else if (extension === "docx") {
      return await parseWord(file);
    } else if (extension === "doc") {
      throw new Error("目前仅支持 .docx 格式的 Word 文档，请将 .doc 另存为 .docx 后再尝试。");
    } else if (extension === "txt") {
      return await file.text();
    } else {
      throw new Error(`暂不支持 ${extension} 格式。请上传 PDF, DOCX 或 TXT 文件。`);
    }
  } catch (error) {
    console.error(`Error parsing ${file.name}:`, error);
    if (error instanceof Error) {
      throw error;
    }
    throw new Error(`解析文件 ${file.name} 时发生未知错误`);
  }
}

async function parseWord(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const result = await mammoth.extractRawText({ arrayBuffer });
    
    if (!result.value || result.value.trim().length === 0) {
      throw new Error("Word 文档内容似乎为空或包含无法解析的格式。");
    }
    
    return result.value;
  } catch (err) {
    if (err instanceof Error && err.message.includes("docx")) {
      throw new Error("该文件可能不是有效的 .docx 格式。如果是旧版 Word 文档(.doc)，请先转换为 .docx。");
    }
    throw err;
  }
}

async function parsePDF(file: File): Promise<string> {
  try {
    const arrayBuffer = await file.arrayBuffer();
    const loadingTask = pdfjs.getDocument({ 
      data: arrayBuffer,
      useWorkerFetch: true,
      isEvalSupported: false,
    });
    
    const pdf = await loadingTask.promise;
    let fullText = "";

    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const textContent = await page.getTextContent();
      
      const pageText = textContent.items
        .map((item: any) => {
          // Check for 'str' property which contains the text
          if ('str' in item) {
            return item.str;
          }
          return "";
        })
        .join(" ");
      
      fullText += pageText + "\n";
    }

    if (fullText.trim().length === 0) {
      throw new Error("PDF 文件中未检出文本内容。该 PDF 可能是扫描件或纯图片格式，请提供可搜索文本的版本。");
    }

    return fullText;
  } catch (err) {
    console.error("PDF.js error detail:", err);
    throw new Error("解析 PDF 失败。如果文件有密码保护或已损坏，请解除保护后再试。");
  }
}
