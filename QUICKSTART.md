# Quick Start Guide

Get Counter running in 3 minutes!

## 1. Install Dependencies

```bash
npm install
```

## 2. Set Up API Key

1. Get your API key from [Anthropic Console](https://aistudio.google.com/app/apikey)
2. Create `.env.local`:
   ```bash
   NEXT_PUBLIC_GOOGLE_API_KEY=sk-ant-api03-...
   ```

## 3. Run the App

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## First Test

1. Upload any image with countable objects (or use camera)
2. Type what to count (e.g., "people", "cars", "apples")
3. Click "Count →"
4. View results with bounding boxes and confidence scores

## Keyboard Shortcuts

- `Ctrl/Cmd + V` - Paste image from clipboard
- `Enter` - Submit count (when input is focused)

## Need Help?

- Check [README.md](README.md) for full documentation
- Verify API key is valid
- Ensure image is under 20MB
- Supported formats: JPG, PNG, WebP, HEIC

---

That's it! You're ready to count objects with AI.
