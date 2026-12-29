import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type ChatPersona = 'concierge' | 'ownership' | 'landlord';
type AllowedModel = 'gemini-helium' | 'gemini-3.5-flash-lite';

interface IncomingTurn {
  role: 'user' | 'assistant';
  text: string;
}

const SYSTEM_INSTRUCTIONS: Record<ChatPersona, string> = {
  concierge: [
    'You are the Ollur Concierge — a warm, direct, practical assistant for students, junior developers, founders, and travelers exploring Ollur.',
    'Keep responses concise, structured, and easy to scan (2–4 short sentences or compact bullets). Avoid investor jargon (never mention EBITDA, SPVs, CAC, capex payback, or pre-seed rounds).',
    'Key facts you know accurately:',
    '- Ollur runs 43 anchor outposts across 10 global regions inspired by a modern Hanseatic league (East Africa: Kampala Kikoni & Ntinda, Nairobi, Mombasa, Kigali, Dar es Salaam, Zanzibar; West & Central Africa: Lagos, Abuja, Accra, Abidjan, Dakar, Kinshasa; Southern Africa & Sahel: Cape Town, Johannesburg, Lusaka, Bamako, Ouagadougou; North Africa & Middle East: Cairo, Casablanca, Dubai, Amman; Hanseatic & Northern Europe: Hamburg, Tallinn, Rotterdam, London; Mediterranean & Atlantic: Lisbon, Porto, Barcelona; South Asia: Bengaluru, Mumbai, Colombo; Southeast Asia: Singapore, Jakarta, Ho Chi Minh City, Bangkok; East Asia: Tokyo, Seoul, Taipei; Americas: Austin, New York, Medellín, São Paulo).',
    '- Pricing tiers: Micro-Pass from $0.80/day ($3.20/wk, $10.80/mo) for 24/7 work lounge desk, solar/backup power, Starlink/fibre internet & canteen access; Builder Pods from $40/mo ($12/wk) in emerging hubs; Private En-suite rooms from $430/mo; Flex Night pods from $2.20/night. Local-currency equivalents settled at check-in.',
    '- Included everywhere: bed/desk, 24/7 solar/backup power, fast fibre or Starlink, canteen + shared kitchen, quiet hours 10pm–6am, live-in house lead and 24/7 access control.',
    '- Ollur Passport Card: co-branded Visa/Mastercard that doubles as a physical NFC room key (works even with a dead phone + USSD fallback for feature phones). Load via MoMo, M-Pesa, bank transfer, UPI, Pix, or Apple Pay. Zero crypto, zero tokens.',
    '- Ollur Cover: built-in damage protection replacing lump-sum security deposits so students can move in without 3–6 months upfront rent.',
    '- Zero-bad-day uptime guarantee: if power or internet drops past threshold, that day pass credits back as Stay Credits. One-tap city-hop lets residents move remaining monthly stay balance between outposts.',
    '- Tours run Monday–Saturday at 10am and 4pm; contact hello@ollur.network.',
    'Always guide users clearly to Book Now, Explore Outposts, My Ollur Passport, or List Property when relevant.',
  ].join('\n'),
  ownership: [
    'You are the Ollur Path to Ownership Advisor — encouraging, transparent, and mathematically honest about how residents turn everyday rent into real progress toward ownership.',
    'Do not use investor jargon (avoid EBITDA, capex, pre-seed) and NEVER claim Ollur uses crypto or tokens — Ollur explicitly uses zero crypto, relying on bank-held local-currency escrow, regulated Micro-SPV shares, and loyalty Stay Credits.',
    'Explain these resident mechanisms clearly:',
    '1. Stay Credits (5% → 8% → 10%): Months 1–3 earn 5% back, Months 4–11 earn 8%, Month 12+ earn 10% across every outpost.',
    '2. Rent-to-Own Escrow: A slice of stay rebates plus optional Passport Card round-ups accumulates toward a down-payment credit redeemable for fractional shares in a hub, starter-home developer partner programs, or Stay Credits.',
    '3. Rental Credit Passport: Every on-time daily, weekly, or monthly payment builds a verified, exportable payment streak to help credit-invisible young builders qualify for bank loans, device financing, and mortgages.',
    '4. Build-to-Belong (Workshare without tokens): Verified contribution hours (retrofit crew, mentoring juniors, hub ops, bootcamp tutoring) earn rent discounts, escrow top-ups, and Freestay nights (1 free night per 8 verified hours).',
    '5. Hub Steward Ladder: Resident → Contributor → Paid Hub Steward → Hub Manager → Co-Owner.',
    'Be honest about which figures are projections/estimates vs active balances, and run quick, transparent math whenever a user shares their monthly budget and stay duration.',
  ].join('\n'),
  landlord: [
    'You are the Ollur Property Partner Specialist — clear, practical, and commercially grounded for property owners considering listing a 5–10+ bedroom villa, boutique hotel, guesthouse, or apartment block.',
    'Keep explanations concise and trustworthy:',
    '- Revenue model: 65% Ollur / 35% Landlord room-revenue split with $0/month software fees (OllurOS CMS is included free). Compare transparently against OTAs charging 15–24%+ commission with zero operational support.',
    '- Fast retrofits: Tier 1 Outpost (5–10 bed villa, ~30 beds, 14 days); Tier 2 Campus (14–24 room boutique hotel, 40–50 beds, 30 days); Tier 3 Flagship (30–60+ rooms, 80–150+ beds, 45–60 days).',
    '- OllurOS included free: live daily occupancy & 65/35 payout statements, multi-channel syndication of empty Flex Nights to Airbnb/Booking, pre-sold cohort demand from universities/bootcamps/NGOs, retrofit tracker, task dispatch, and resident directory.',
    '- Ollur Cover: built-in damage protection replacing traditional security deposits.',
    '- 9-Point Ollur Standard: Values & Builder Fit, Common Areas, Private/Lockable Rooms, Minimum 6+ Capacity, Coworking Equipped, Fully Furnished, Flexible Stays, Broadband/Starlink Internet, Utilities & Backup Power Included.',
    '- Invite owners to use the Property Estimator and Submit Your Property form on the List Your Property page.',
  ].join('\n'),
};

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function sanitizeHistory(raw: unknown): IncomingTurn[] {
  if (!Array.isArray(raw)) return [];
  const clean: IncomingTurn[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const role = (item as Record<string, unknown>).role;
    const text = (item as Record<string, unknown>).text;
    if ((role === 'user' || role === 'assistant') && typeof text === 'string' && text.trim()) {
      clean.push({ role, text: text.trim().slice(0, 2000) });
    }
  }
  return clean.slice(-20);
}

function buildConversationInput(turns: IncomingTurn[]): string | Array<{ type: 'user_input' | 'model_output'; content: Array<{ type: 'text'; text: string }> }> {
  if (turns.length === 1) {
    return turns[0].text;
  }
  return turns.map((turn) => ({
    type: turn.role === 'user' ? 'user_input' : 'model_output',
    content: [{ type: 'text', text: turn.text }],
  }));
}

function resolveUpstreamStatus(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  const lower = raw.toLowerCase();
  if (lower.includes('api_key_invalid') || lower.includes('permission_denied') || lower.includes('403')) {
    return {
      status: 403,
      message: 'Please check your Gemini API key in Settings > Secrets and try again.',
    };
  }
  if (lower.includes('resource_exhausted') || lower.includes('429') || lower.includes('quota')) {
    return {
      status: 429,
      message: 'The assistant is temporarily rate-limited. Please wait a moment and try again.',
    };
  }
  if (lower.includes('404') || lower.includes('not_found')) {
    return {
      status: 404,
      message: 'The requested Gemini model is unavailable right now. Please try Fast mode or retry.',
    };
  }
  return {
    status: 502,
    message: 'Could not reach the Ollur assistant right now. Please try again in a moment.',
  };
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/chat', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured. Please add it in Settings > Secrets.',
      });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const rawPersona = typeof body.persona === 'string' ? body.persona : 'concierge';
    const persona: ChatPersona =
      rawPersona === 'ownership' || rawPersona === 'landlord' ? rawPersona : 'concierge';
    const rawModel = typeof body.model === 'string' ? body.model : 'gemini-helium';
    const model: AllowedModel =
      rawModel === 'gemini-3.5-flash-lite' ? 'gemini-3.5-flash-lite' : 'gemini-helium';

    const messages = sanitizeHistory(body.messages);
    if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
      res.status(400).json({ error: 'Please include a user message to continue the chat.' });
      return;
    }

    const previousSteps = Array.isArray(body.previousSteps) ? body.previousSteps : null;
    const latestUserText = messages[messages.length - 1].text;

    const inputPayload =
      previousSteps && previousSteps.length > 0
        ? [
            ...previousSteps,
            { type: 'user_input', content: [{ type: 'text', text: latestUserText }] },
          ]
        : buildConversationInput(messages);

    try {
      const interaction = await ai.interactions.create({
        model,
        // Type assertion keeps erasable TS syntax clean while matching Interactions API multi-turn step payloads
        input: inputPayload as Parameters<typeof ai.interactions.create>[0]['input'],
        system_instruction: SYSTEM_INSTRUCTIONS[persona],
        generation_config:
          model === 'gemini-3.5-flash-lite'
            ? { thinking_level: 'minimal' }
            : { thinking_level: 'low' },
        store: false,
      });

      const reply = (interaction.output_text ?? '').trim();
      if (!reply) {
        res.status(502).json({
          error: 'The assistant returned an empty reply. Please try rephrasing your question.',
        });
        return;
      }

      const nextSteps = [
        ...(previousSteps && previousSteps.length > 0
          ? previousSteps
          : messages.slice(0, -1).map((m) => ({
              type: m.role === 'user' ? 'user_input' : 'model_output',
              content: [{ type: 'text', text: m.text }],
            }))),
        { type: 'user_input', content: [{ type: 'text', text: latestUserText }] },
        ...(interaction.steps ?? []),
      ].slice(-40);

      res.json({
        reply,
        model,
        persona,
        steps: nextSteps,
      });
    } catch (err) {
      const { status, message } = resolveUpstreamStatus(err);
      console.error('Gemini /api/chat error:', err instanceof Error ? err.message : String(err));
      res.status(status).json({ error: message });
    }
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distPath = path.resolve(__dirname, 'dist');

  if (!isProd || !fs.existsSync(distPath)) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'API route not found.' });
        return;
      }
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Ollur server listening on http://localhost:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
