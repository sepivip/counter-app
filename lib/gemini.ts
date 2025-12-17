import { GoogleGenerativeAI } from '@google/generative-ai';

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetectedObject {
  id: number;
  bbox: BoundingBox;
  confidence: number;
  size: 'small' | 'medium' | 'large';
  position: string;
  notes?: string;
}

export interface AnalysisResult {
  query: string;
  total: number;
  confidence: number;
  distribution: string;
  objects: DetectedObject[];
  analysis: {
    summary: string;
    clusters: string;
    recommendations: string;
  };
}

const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GOOGLE_API_KEY || '');

export async function analyzeImage(
  imageBase64: string,
  objectQuery: string,
  mediaType: 'image/jpeg' | 'image/png' | 'image/webp' = 'image/jpeg'
): Promise<AnalysisResult> {
  const prompt = `You are an expert image analyst specializing in object detection and counting.

TASK: Count all instances of "${objectQuery}" in the provided image.

REQUIREMENTS:
1. Identify and count every visible instance of the specified object
2. For each object, determine PRECISE bounding boxes:
   - x: percentage from left edge to LEFT side of object
   - y: percentage from top edge to TOP side of object
   - width: percentage width that TIGHTLY fits the object
   - height: percentage height that TIGHTLY fits the object
   - The box should EXACTLY contain the object with minimal empty space
   - Measure carefully - accuracy is critical
3. Also provide:
   - Confidence score (0-100) for the detection
   - Relative size (small/medium/large compared to image)
   - Position in frame (e.g., "top-left", "center", "bottom-right")

3. Handle edge cases:
   - Partially visible objects: Include if >50% visible, note as "partial"
   - Overlapping objects: Count separately if distinguishable
   - Ambiguous objects: Include with lower confidence score
   - Very small/distant: Include if identifiable, mark as "small"

4. Provide overall analysis:
   - Total count
   - Overall confidence (average of individual scores)
   - Distribution summary (clusters, spread pattern)
   - Any notable observations

OUTPUT FORMAT (strict JSON):
{
  "query": "${objectQuery}",
  "total": <number>,
  "confidence": <number 0-100>,
  "distribution": "<description>",
  "objects": [
    {
      "id": <number starting at 1>,
      "bbox": {
        "x": <percentage 0-100>,
        "y": <percentage 0-100>,
        "width": <percentage 0-100>,
        "height": <percentage 0-100>
      },
      "confidence": <number 0-100>,
      "size": "small" | "medium" | "large",
      "position": "<position description>",
      "notes": "<optional: partial, occluded, etc.>"
    }
  ],
  "analysis": {
    "summary": "<brief description of findings>",
    "clusters": "<description of groupings if any>",
    "recommendations": "<tips for better results if applicable>"
  }
}

IMPORTANT:
- Be thorough but accurate - don't overcount or undercount
- Bounding boxes should tightly fit each object
- When uncertain, err on the side of inclusion with lower confidence
- Return ONLY valid JSON, no additional text
- Do not include markdown code blocks, just raw JSON`;

  try {
    // Use Gemini 3 Pro Image Preview for precise object detection
    const model = genAI.getGenerativeModel({
      model: 'gemini-3-pro-image-preview',
      generationConfig: {
        temperature: 0.4,
        topK: 32,
        topP: 0.95,
        maxOutputTokens: 8192,
      },
    });

    const imagePart = {
      inlineData: {
        data: imageBase64,
        mimeType: mediaType,
      },
    };

    const result = await model.generateContent([prompt, imagePart]);
    const response = await result.response;
    const text = response.text();

    // Clean up response - remove markdown code blocks if present
    let jsonText = text.trim();
    if (jsonText.startsWith('```json')) {
      jsonText = jsonText.replace(/^```json\n/, '').replace(/\n```$/, '');
    } else if (jsonText.startsWith('```')) {
      jsonText = jsonText.replace(/^```\n/, '').replace(/\n```$/, '');
    }

    // Parse the JSON response
    const analysisResult = JSON.parse(jsonText) as AnalysisResult;
    return analysisResult;
  } catch (error) {
    console.error('Error analyzing image:', error);
    throw new Error('Failed to analyze image. Please try again.');
  }
}

export function imageToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function getMediaType(file: File): 'image/jpeg' | 'image/png' | 'image/webp' {
  if (file.type === 'image/png') return 'image/png';
  if (file.type === 'image/webp') return 'image/webp';
  return 'image/jpeg';
}
