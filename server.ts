import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { requireAuth } from './src/middleware/auth.ts';
import type { AuthRequest } from './src/middleware/auth.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

type CategoryKey = 'hospital' | 'pharmacy' | 'police_civil' | 'shelter' | 'custom';

const CATEGORY_PROMPTS: Record<CategoryKey, Record<string, string>> = {
  hospital: {
    ar: 'أقرب المستشفيات وأقسام الطوارئ والإسعاف المفتوحة الآن',
    en: 'nearest emergency hospitals, trauma centers, and urgent care open now',
    de: 'nächstgelegene Notaufnahmen, Krankenhäuser und Unfallkliniken',
    it: 'ospedali e pronto soccorso più vicini aperti ora',
    ko: '가장 가까운 응급실 및 병원',
    fr: 'hôpitaux et services d’urgence les plus proches ouverts maintenant',
  },
  pharmacy: {
    ar: 'أقرب الصيدليات وصيدليات المناوبة ٢٤ ساعة',
    en: 'nearest 24-hour or currently open pharmacies',
    de: 'nächstgelegene geöffnete oder 24h-Apotheken',
    it: 'farmacie più vicine aperte ora o 24 ore',
    ko: '가장 가까운 24시간 또는 영업 중인 약국',
    fr: 'pharmacies les plus proches ouvertes maintenant ou 24h/24',
  },
  police_civil: {
    ar: 'أقرب مراكز الدفاع المدني والإطفاء وأقسام الشرطة',
    en: 'nearest civil defense, fire stations, and police stations',
    de: 'nächstgelegene Feuerwehr, Katastrophenschutz und Polizeiwachen',
    it: 'vigili del fuoco, protezione civile e stazioni di polizia più vicine',
    ko: '가장 가까운 소방서, 민방위 및 경찰서',
    fr: 'casernes de pompiers, protection civile et commissariats les plus proches',
  },
  shelter: {
    ar: 'أقرب نقاط الإخلاء والملاجئ والمراكز الآمنة والمساجد أو المدارس الكبرى القريبة',
    en: 'nearest emergency shelters, assembly points, community centers, or large safe public sites',
    de: 'nächstgelegene Notunterkünfte, Sammelpunkte und sichere öffentliche Einrichtungen',
    it: 'punti di raccolta, rifugi di emergenza e centri sicuri più vicini',
    ko: '가장 가까운 대피소 및 안전 집결지',
    fr: 'refuges d’urgence, points de rassemblement et centres sûrs les plus proches',
  },
  custom: {
    ar: 'خدمات الطوارئ القريبة',
    en: 'nearby emergency services',
    de: 'nahegelegene Notfalldienste',
    it: 'servizi di emergenza vicini',
    ko: '주변 응급 서비스',
    fr: 'services d’urgence à proximité',
  },
};

const LANG_LABEL: Record<string, string> = {
  ar: 'Arabic',
  en: 'English',
  de: 'German',
  it: 'Italian',
  ko: 'Korean',
  fr: 'French',
};

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new Error('GEMINI_API_KEY is not configured');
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.post('/api/maps/nearby', requireAuth, async (req: AuthRequest, res) => {
    try {
      const body = req.body ?? {};
      const lat = typeof body.lat === 'number' ? body.lat : Number(body.lat);
      const lng = typeof body.lng === 'number' ? body.lng : Number(body.lng);

      if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) {
        res.status(400).json({ error: 'Valid latitude and longitude coordinates are required.' });
        return;
      }

      const rawCategory = typeof body.category === 'string' ? body.category : 'hospital';
      const category: CategoryKey =
        rawCategory === 'hospital' ||
        rawCategory === 'pharmacy' ||
        rawCategory === 'police_civil' ||
        rawCategory === 'shelter' ||
        rawCategory === 'custom'
          ? rawCategory
          : 'hospital';

      const lang = typeof body.lang === 'string' && LANG_LABEL[body.lang] ? body.lang : 'ar';
      const customQuery = typeof body.query === 'string' ? body.query.trim().slice(0, 200) : '';

      if (category === 'custom' && !customQuery) {
        res.status(400).json({ error: 'Search query is required for custom search.' });
        return;
      }

      const topic = customQuery
        ? `${customQuery} (${CATEGORY_PROMPTS[category][lang] || CATEGORY_PROMPTS[category].ar})`
        : CATEGORY_PROMPTS[category][lang] || CATEGORY_PROMPTS[category].ar;

      const ai = getGeminiClient();

      const prompt =
        lang === 'ar'
          ? `أنت مساعد عمليات ميدانية لفريق طوارئ. ابحث عن ${topic} بالقرب من الإحداثيات (${lat.toFixed(5)}, ${lng.toFixed(5)}).
اذكر أبرز 4 إلى 6 مواقع مرتبة بالأقرب والأكثر جاهزية، مع العنوان المختصر والمسافة التقريبية أو الاتجاه وحالة العمل أو رقم الهاتف إن وُجد في بيانات الخرائط.`
          : `You are a field operations assistant for an emergency response team. Find ${topic} near coordinates (${lat.toFixed(5)}, ${lng.toFixed(5)}).
List the top 4 to 6 closest and most relevant locations with brief address, approximate distance/direction, and operating hours or phone number if available from Google Maps. Respond in ${LANG_LABEL[lang]}.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Provide concise, factual, emergency-ready location guidance grounded in Google Maps results. Never invent addresses, phone numbers, or places not returned by Google Maps.',
          tools: [{ googleMaps: {} }],
          toolConfig: {
            retrievalConfig: {
              latLng: {
                latitude: lat,
                longitude: lng,
              },
            },
          },
        },
      });

      const candidate = response.candidates?.[0];
      const groundingMetadata = candidate?.groundingMetadata as any;
      const rawChunks = Array.isArray(groundingMetadata?.groundingChunks)
        ? groundingMetadata.groundingChunks
        : [];

      const seenUris = new Set<string>();
      const places: Array<{
        title: string;
        uri: string;
        placeId: string;
        snippets: Array<{ text: string; uri: string; author: string }>;
      }> = [];

      for (const chunk of rawChunks) {
        const m = chunk?.maps;
        if (!m) continue;
        const uri = typeof m.uri === 'string' ? m.uri : '';
        const title = typeof m.title === 'string' ? m.title : '';
        const placeId = typeof m.placeId === 'string' ? m.placeId : '';
        const snippets = Array.isArray(m.placeAnswerSources?.reviewSnippets)
          ? m.placeAnswerSources.reviewSnippets
              .map((s: any) => ({
                text:
                  typeof s?.reviewText === 'string'
                    ? s.reviewText
                    : typeof s?.snippet === 'string'
                      ? s.snippet
                      : '',
                uri: typeof s?.googleMapsUri === 'string' ? s.googleMapsUri : '',
                author:
                  typeof s?.authorAttribution?.displayName === 'string'
                    ? s.authorAttribution.displayName
                    : '',
              }))
              .filter((s: { text: string; uri: string }) => s.text || s.uri)
          : [];

        if (uri && seenUris.has(uri)) continue;
        if (uri) seenUris.add(uri);

        if (title || uri) {
          places.push({
            title: title || uri,
            uri,
            placeId,
            snippets,
          });
        }
      }

      res.json({
        text: response.text || '',
        places,
        lat,
        lng,
      });
    } catch (error: any) {
      console.error('Maps grounding error:', error);
      const status = typeof error?.status === 'number' && error.status >= 400 ? error.status : 500;
      const message =
        error instanceof Error ? error.message : 'Failed to fetch nearby emergency services';
      res.status(status).json({ error: message });
    }
  });

  app.all('/api/*', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found' });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Emergency Team server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
