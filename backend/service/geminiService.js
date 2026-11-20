const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const CANDIDATE_MODELS = [
    'gemini-3.5-flash',
    'gemini-3.8-flash'
];

async function callGeminiWithFallback(prompt, config) {
    let lastError = null;

    for (const MODEL_NAME of CANDIDATE_MODELS) {
        try {

            const res = await ai.models.generateContent({
                model: MODEL_NAME,
                contents: prompt,
                config: config
            });

            return res.text;

        } catch (error) {
            lastError = error;
        }
    }
    throw new Error(`제미나이 모델 호출 실패: ${lastError ? lastError.message : 'Unknown error'}`);
}

async function callWithRetry(fn, maxRetries = 3, delayMs = 1000) {
    let lastError;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;

            if (attempt < maxRetries) {
                // 점진적으로 대기 시간 증가 (1초, 2초...)
                await new Promise(resolve => setTimeout(resolve, delayMs * attempt));
            }
        }
    }
    throw lastError;
}

// 키워드 추출
async function extractKeywords(text, retries = 3) {
    const prompt = `해당 질문의 제목과 내용을 분석해서 핵심 키워드 3개를 JSON 배열로 추출해줘: ${text}`;

    console.log(text);
    const config = {
        responseMimeType: 'application/json',
        responseSchema: {
            type: "ARRAY",
            items: { type: "STRING" }
        }
    };

    return await callWithRetry(async () => {
        try {

            const responseText = await callGeminiWithFallback(prompt, config);
            console.log("aaa")
            console.log(responseText);
            let keywords = JSON.parse(responseText);
            console.log("bbb")
            if (!Array.isArray(keywords)) {
                keywords = [];
            }

            if (keywords.length === 0) {
                return [];
            }

            return keywords.slice(0, 3);
        } catch (e) {
            console.log("에러입니다!@#$!@#$!@#$!@#$#@")
            console.log(e, "ㅎ")
            throw e
        }
    }, retries);


};

async function extractFAQContents(contentsList) {
    // be 에서 보내준 키워드들의 본내용 합치기
    console.log("너가 범인이냐.", contentsList)
    const combinedText = contentsList.map((c, i) => `[관련 내용 ${i + 1}] ${c}`).join('\n\n');
    const prompt = `
    다음은 특정 공통 키워드 그룹에서, 실제 질문자들에게 '채택'되어 검증된 베스트 답변 4개의 내용이야. 
    이 내용들은 유사한 문제 상황에서 실제로 유효하다고 인정받은 실속 있는 해결책들이야. 
    이를 종합하여, 앞으로 비슷한 문제를 겪을 다른 유저들이 단번에 원인과 해결 방법을 파악할 수 있는 
    '가장 정확하고 대표적인 실전 FAQ(질문과 답변)' 형태로 요약 및 작성해줘.

    [대상 내용 목록]
    ${combinedText}
    `;

    const config = {
        responseMimeType: 'application/json',
        responseSchema: {
            type: "OBJECT",
            properties: {
                question: { type: "STRING", description: "FAQ 질문 제목" },
                answer: { type: "STRING", description: "FAQ 답변 내용" }
            },
            required: ["question", "answer"]
        }
    };

    return await callWithRetry(async () => {
        try {
            const responseText = await callGeminiWithFallback(prompt, config);
            return JSON.parse(responseText);
        } catch (e) {
            throw new Error(`FAQ 자동 생성 중 AI 처리 실패: ${e.message}`);
        }
    })

}

async function compareQuestion(questionText, faqList) {
   const prompt = `
    다음 대상 질문(제목 및 내용)과 기존 FAQ 목록(각 항목의 제목과 내용)을 분석해서, 의미가 가장 유사한 FAQ를 찾아줘.
    
    [대상 질문]
    ${questionText}

    [기존 FAQ 목록]
    ${JSON.stringify(faqList)}
    `;

    const config = {
        responseMimeType: 'application/json',
        responseSchema: {
            type: "OBJECT",
            properties: {
                matchedIndex: { type: "NUMBER", description: "가장 유사한 FAQ의 인덱스 (없으면 -1)" },
                similarityScore: { type: "NUMBER", description: "유사 정도를 0부터 100 사이의 숫자로 표현 (없으면 0)" },
                reason: { type: "STRING", description: "예: '기존 질문과 85% 비슷합니다' 처럼 간단하게 요약된 문구" }
            },
            required: ["matchedIndex", "similarityScore", "reason"]
        }
    };

    return await callWithRetry(async () => {
        try {
            const responseText = await callGeminiWithFallback(prompt, config);
            let result = JSON.parse(responseText);
            
            return {
                matchedIndex: typeof result.matchedIndex === 'number' ? result.matchedIndex : -1,
                similarityScore: typeof result.similarityScore === 'number' ? result.similarityScore : 0,
                reason: result.reason || ""
            };
        } catch (e) {
            return { matchedIndex: -1, similarityScore: 0, reason: "Error parsing AI response" };
        }
    });
}

module.exports = {
    extractKeywords,
    extractFAQContents,
    compareQuestion
}