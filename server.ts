import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  app.use(express.json());

  const isProduction = process.env.NODE_ENV === 'production';
  let vite: any;

  // Initialize Gemini AI client if GEMINI_API_KEY is available
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

  // API Endpoint to fetch OpenGraph metadata / caption from social link
  app.post('/api/fetch-caption', async (req, res) => {
    try {
      let { url } = req.body;
      if (!url || typeof url !== 'string') {
        return res.json({ caption: '' });
      }

      if (!url.startsWith('http')) {
        url = `https://${url}`;
      }

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);

      const response = await fetch(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5,ko;q=0.9'
        },
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        return res.json({ caption: '', message: 'Não foi possível acessar a URL diretamente.' });
      }

      const html = await response.text();

      // Extract og:description or description meta tags
      const ogDescMatch = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["'][^>]*>/i) ||
                          html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:description["'][^>]*>/i);
      
      const ogTitleMatch = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["'][^>]*>/i) ||
                           html.match(/<meta[^>]*content=["']([^"']+)["'][^>]*property=["']og:title["'][^>]*>/i);

      let extractedText = '';
      if (ogDescMatch && ogDescMatch[1]) {
        extractedText = ogDescMatch[1];
      } else if (ogTitleMatch && ogTitleMatch[1]) {
        extractedText = ogTitleMatch[1];
      }

      // Decode basic HTML entities
      extractedText = extractedText
        .replace(/&amp;/g, '&')
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;/g, "'");

      return res.json({ caption: extractedText.trim() });
    } catch (error: any) {
      console.error('Fetch caption error:', error);
      return res.json({ caption: '', error: 'Falha ao buscar metadados do link.' });
    }
  });

  // API Endpoint for caption translation and adaptation
  app.post('/api/translate', async (req, res) => {
    const caption = req.body?.caption || '';
    try {
      const { tone, glossary } = req.body;

      if (!caption || typeof caption !== 'string' || !caption.trim()) {
        return res.json({ translated: '' });
      }

      if (!ai) {
        // Fallback if API key is not present
        return res.json({ 
          translated: caption,
          warning: 'GEMINI_API_KEY não configurada. Retornando texto original.' 
        });
      }

      const toneInstructions = {
        natural: 'Traduza e adapte a legenda para o português brasileiro natural, caloroso e amigável usado por fãs de K-pop (fã-portais), mantendo todas as gírias, emojis, pontuação expressiva e kaomojis originais intactos.',
        literal: 'Faça uma tradução mais literal e fiel ao texto original, mantendo emojis e kaomojis originais intactos.',
        fofo: 'Traduza e adapte a legenda com um tom muito fofo, carinhoso, animado e descontraído, com jeitinho de fã apaixonado, mantendo emojis e kaomojis originais intactos.'
      }[tone as string] || 'Traduza e adapte para o português brasileiro natural de fã-clube.';

      const glossaryContext = glossary && Array.isArray(glossary) && glossary.length > 0
        ? `Glossário e termos oficiais do AHOF para referência:\n` + glossary.map((g: any) => `- ${g.term}: ${g.meaning}`).join('\n')
        : '';

      const prompt = `Você é o tradutor oficial do fã-portal brasileiro @portal_ahof (AHOF - 아홉).
Sua tarefa é traduzir a legenda de um post de Instagram ou TikTok do grupo K-pop AHOF para o português brasileiro.

REGRAS ESTRITAS (OBRIGATÓRIO):
1. NUNCA adicione, invente, tire ou modifique nenhuma palavra, informação, pontuação extra ou emojis que não estejam presentes na legenda original.
2. Traduza exatamente como está na descrição, sem tirar ou acrescentar nenhuma palavra ou emoji extra.
3. Mantenha 100% dos emojis, pontuações expressivas e kaomojis originais exatamente como no texto original.
4. Se a legenda consistir APENAS em emojis ou kaomojis, retorne-os exatamente como estavam.
5. Não adicione saudações extras, hashtags (#AHOF #아홉) ou @AHOF_official na resposta (isso será adicionado pelo app). Apenas a tradução exata.
6. Tom desejado: ${toneInstructions}
${glossaryContext}

Legenda original:
"""
${caption}
"""

Responda APENAS com o texto da legenda traduzida pronta entre aspas ou sem aspas (o app colocará as aspas), sem explicações adicionais.`;

      const response = await ai.models.generateContent({
        model: 'models/gemini-3.5-flash-lite',
        contents: prompt,
      });

      let translatedText = response.text ? response.text.trim() : caption;
      // Remove wrapping quotes if AI added them
      if (translatedText.startsWith('"') && translatedText.endsWith('"')) {
        translatedText = translatedText.slice(1, -1).trim();
      }

      return res.json({ translated: translatedText });
    } catch (error: any) {
      console.error('Gemini translation error:', error);
      return res.json({ 
        translated: caption, 
        warning: error.message || 'Erro ao traduzir. Retornando texto original.' 
      });
    }
  });

  if (!isProduction) {
    vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const port = process.env.PORT || 3000;
  app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
  });
}

startServer();
