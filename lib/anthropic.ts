import Anthropic from '@anthropic-ai/sdk';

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

const client = new Anthropic({
  apiKey: process.env.NEXT_PUBLIC_ANTHROPIC_API_KEY || '',
  dangerouslyAllowBrowser: true, // For client-side usage
});

export async function analyzeImage(
  imageBase64: string,
  objectQuery: string,
  mediaType: 'image/jpeg' | 'image/png' | 'image/webp' = 'image/jpeg'
): Promise<AnalysisResult> {
  const prompt = `You are an expert image analyst specializing in object detection and counting.

TASK: Count all instances of "${objectQuery}" in the provided image.

REQUIREMENTS:
1. Identify and count every visible instance of the specified object
2. For each object, determine:
   - Bounding box as percentage coordinates (x%, y%, width%, height%)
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
- Return ONLY valid JSON, no additional text`;

  try {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 4096,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: imageBase64,
              },
            },
            {
              type: 'text',
              text: prompt,
            },
          ],
        },
      ],
    });

    // Extract JSON from response
    const content = response.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    // Parse the JSON response
    const result = JSON.parse(content.text) as AnalysisResult;
    return result;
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
