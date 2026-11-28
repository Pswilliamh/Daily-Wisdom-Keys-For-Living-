import 'dotenv/config';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response } from 'express';
import { GoogleGenAI, Type } from '@google/genai';
import type { Schema } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const SCROLLVAULT_URL = 'https://scrollvault-20.vercel.app';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured in server secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const bilingualDeckSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    book_id: { type: Type.STRING },
    title: { type: Type.STRING },
    title_ja: { type: Type.STRING },
    author: { type: Type.STRING },
    author_ja: { type: Type.STRING },
    category: { type: Type.STRING },
    category_ja: { type: Type.STRING },
    source_type: { type: Type.STRING },
    total_days: { type: Type.INTEGER },
    keys: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          day: { type: Type.INTEGER },
          arc_phase: { type: Type.STRING },
          chapter_ref: { type: Type.STRING },
          key_title_en: { type: Type.STRING },
          key_title_ja: { type: Type.STRING },
          insight_en: { type: Type.STRING },
          insight_ja: { type: Type.STRING },
          action_prompt_en: { type: Type.STRING },
          action_prompt_ja: { type: Type.STRING },
          topic_en: { type: Type.STRING },
          topic_ja: { type: Type.STRING },
        },
        required: [
          'day',
          'arc_phase',
          'chapter_ref',
          'key_title_en',
          'key_title_ja',
          'insight_en',
          'insight_ja',
          'action_prompt_en',
          'action_prompt_ja',
          'topic_en',
          'topic_ja',
        ],
      },
    },
  },
  required: [
    'book_id',
    'title',
    'title_ja',
    'author',
    'author_ja',
    'category',
    'category_ja',
    'source_type',
    'total_days',
    'keys',
  ],
};

function sanitizeString(val: unknown, maxLen: number, fallback = ''): string {
  if (typeof val !== 'string') return fallback;
  return val.trim().slice(0, maxLen) || fallback;
}

function sanitizeId(val: unknown, fallback: string): string {
  const cleaned = typeof val === 'string' ? val.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 120) : '';
  return cleaned.length > 0 ? cleaned : fallback;
}

const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '2mb' }));

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    ok: true,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'),
    scrollVaultHost: 'scrollvault-20.vercel.app',
  });
});

// Server-side Gemini 30-Day Bilingual Wisdom Keys Distiller
app.post('/api/distill', async (req: Request, res: Response) => {
  try {
    const body = req.body as Record<string, unknown>;
    const rawTitle = sanitizeString(body.title, 200);
    const rawAuthor = sanitizeString(body.author, 150, 'Unknown Author');
    const rawCategory = sanitizeString(body.category, 80, 'Personal Growth');
    const rawSourceType = body.sourceType === 'MASTER_VAULT' ? 'MASTER_VAULT' : 'USER_UPLOADED_BOOK';
    const rawSourceText = typeof body.sourceText === 'string' ? body.sourceText.trim() : '';

    if (!rawTitle || rawSourceText.length < 80) {
      res.status(400).json({
        error: 'Please provide a book title and at least 80 characters of source material to distill.',
      });
      return;
    }

    const bookId = sanitizeId(body.bookId, `book_${Date.now()}`);
    const boundedText = rawSourceText.slice(0, 120_000);
    const ai = getGeminiClient();

    const systemInstruction = `You are the Bilingual Wisdom Keys Knowledge Distiller (English & Japanese simultaneous).
Extract exactly 30 sequential daily Wisdom Keys (day 1 to 30) strictly grounded in the provided source text.
Provide natural, refined, literary-grade English AND idiomatic Japanese simultaneously for every single key, title, author, category, topic, insight, and action prompt.
Arc progression:
- Days 1-10: arc_phase = "Foundation" (core premises and worldview)
- Days 11-20: arc_phase = "Mechanics" (how systems, patterns, and principles work)
- Days 21-30: arc_phase = "Fruit" (practical application, stewardship, and lasting impact)
Keep each English insight concise (45-85 words), each Japanese insight concise and natural (90-180 Japanese characters), and each action_prompt to 1 concrete sentence in both languages.
Assign a concise topic_en (1-3 words) and matching topic_ja for archive categorization.`;

    const prompt = `Create a bilingual (English + Japanese) 30-day Wisdom Keys deck with these exact fields:
book_id: "${bookId}"
title: "${rawTitle}"
author: "${rawAuthor}"
category: "${rawCategory}"
source_type: "${rawSourceType}"
total_days: 30

Source material:
"""
${boundedText}
"""`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: bilingualDeckSchema,
      },
    });

    const rawText = response.text;
    if (!rawText) {
      res.status(502).json({ error: 'Empty response received from Wisdom Keys distiller.' });
      return;
    }

    const parsed = JSON.parse(rawText) as {
      book_id?: string;
      title?: string;
      title_ja?: string;
      author?: string;
      author_ja?: string;
      category?: string;
      category_ja?: string;
      keys?: Array<Record<string, unknown>>;
    };

    if (!Array.isArray(parsed.keys) || parsed.keys.length !== 30) {
      res.status(502).json({
        error: `Expected 30 daily keys from distiller, received ${parsed.keys?.length ?? 0}.`,
      });
      return;
    }

    const normalizedKeys = parsed.keys.slice(0, 30).map((item, idx) => {
      const day = idx + 1;
      const arc_phase: 'Foundation' | 'Mechanics' | 'Fruit' =
        day <= 10 ? 'Foundation' : day <= 20 ? 'Mechanics' : 'Fruit';
      return {
        day,
        arc_phase,
        chapter_ref: sanitizeString(item.chapter_ref, 120, `Section ${day}`),
        key_title_en: sanitizeString(item.key_title_en, 200, `Day ${day} Key`),
        key_title_ja: sanitizeString(item.key_title_ja, 200, `第${day}日の鍵`),
        insight_en: sanitizeString(item.insight_en, 1200, 'Distilled insight grounded in source text.'),
        insight_ja: sanitizeString(item.insight_ja, 1200, '原典に基づく洞察。'),
        action_prompt_en: sanitizeString(item.action_prompt_en, 400, 'Reflect on this principle today.'),
        action_prompt_ja: sanitizeString(item.action_prompt_ja, 400, '今日、この原則を実践してください。'),
        topic_en: sanitizeString(item.topic_en, 80, rawCategory),
        topic_ja: sanitizeString(item.topic_ja, 80, '学び'),
      };
    });

    res.json({
      book_id: bookId,
      title: sanitizeString(parsed.title, 200, rawTitle),
      title_ja: sanitizeString(parsed.title_ja, 200, rawTitle),
      author: sanitizeString(parsed.author, 150, rawAuthor),
      author_ja: sanitizeString(parsed.author_ja, 150, rawAuthor),
      category: sanitizeString(parsed.category, 80, rawCategory),
      category_ja: sanitizeString(parsed.category_ja, 80, rawCategory),
      source_type: rawSourceType,
      total_days: 30,
      keys: normalizedKeys,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to distill Wisdom Keys deck.';
    const status = message.includes('GEMINI_API_KEY') ? 503 : 500;
    res.status(status).json({ error: message });
  }
});

// Optional On-Demand Translation Endpoint (keeps UI English-first with one-click translation)
app.post('/api/translate', async (req: Request, res: Response) => {
  try {
    const body = req.body as {
      targetLanguage?: string;
      title?: string;
      insight?: string;
      actionPrompt?: string;
      topic?: string;
    };

    const targetLanguage = sanitizeString(body.targetLanguage, 40);
    const title = sanitizeString(body.title, 250);
    const insight = sanitizeString(body.insight, 1400);
    const actionPrompt = sanitizeString(body.actionPrompt, 500);
    const topic = sanitizeString(body.topic, 100);

    if (!targetLanguage || !title || !insight) {
      res.status(400).json({ error: 'Missing required fields for translation.' });
      return;
    }

    const ai = getGeminiClient();
    const translationSchema: Schema = {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        insight: { type: Type.STRING },
        actionPrompt: { type: Type.STRING },
        topic: { type: Type.STRING },
      },
      required: ['title', 'insight', 'actionPrompt', 'topic'],
    };

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Translate the following daily wisdom key naturally and inspirationally into ${targetLanguage}:
Title: ${title}
Topic: ${topic}
Insight: ${insight}
Action Prompt: ${actionPrompt}`,
      config: {
        systemInstruction:
          'You are a literary translator. Produce natural, warm, faithful translations preserving the inspirational tone and conciseness.',
        responseMimeType: 'application/json',
        responseSchema: translationSchema,
      },
    });

    const raw = response.text;
    if (!raw) {
      res.status(502).json({ error: 'Empty translation response.' });
      return;
    }

    const parsed = JSON.parse(raw) as {
      title?: string;
      insight?: string;
      actionPrompt?: string;
      topic?: string;
    };

    res.json({
      targetLanguage,
      title: sanitizeString(parsed.title, 250, title),
      insight: sanitizeString(parsed.insight, 1400, insight),
      actionPrompt: sanitizeString(parsed.actionPrompt, 500, actionPrompt),
      topic: sanitizeString(parsed.topic, 100, topic),
    });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Translation failed.',
    });
  }
});

// ScrollVault Site Reachability Check (zero-config, fixed allowlisted HTTPS host)
app.get('/api/scrollvault/status', async (_req: Request, res: Response) => {
  const start = Date.now();
  let rootReachable = false;
  let httpStatus = 0;

  try {
    const probe = await fetch(SCROLLVAULT_URL, {
      method: 'HEAD',
      signal: AbortSignal.timeout(5000),
    });
    rootReachable = probe.ok || probe.status < 500;
    httpStatus = probe.status;
  } catch {
    rootReachable = false;
  }

  res.json({
    targetHost: 'scrollvault-20.vercel.app',
    targetUrl: SCROLLVAULT_URL,
    rootReachable,
    httpStatus,
    latencyMs: Date.now() - start,
    checkedAt: new Date().toISOString(),
  });
});

async function startServer() {
  const httpServer = http.createServer(app);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const hmrDisabled = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: hmrDisabled ? false : { server: httpServer },
        ws: { server: httpServer },
        watch: hmrDisabled ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Wisdom Keys server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
