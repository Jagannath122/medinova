import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize OpenRouter API with server-side environment variables
const apiKey = process.env.OPENROUTER_API_KEY;

// AI Clinical Assistant proxy endpoint using OpenRouter
app.post('/api/gemini/consult', async (req: Request, res: Response) => {
  const { symptoms, history, age, gender, role } = req.body;

  if (!symptoms) {
    res.status(400).json({ error: 'Symptoms are required for clinical advisory.' });
    return;
  }

  if (!apiKey) {
    res.status(500).json({ error: 'OpenRouter API key not configured.' });
    return;
  }

  try {
    let prompt = '';
    if (role === 'doctor') {
      prompt = `You are an elite AI Clinical Consultant. Provide a highly detailed, professional, structured clinical second-opinion for a medical professional.
Patient Profile: ${age} years old, ${gender}.
Symptom Description: ${symptoms}
Clinical History/Notes: ${history || 'None provided'}

Your response should include:
1. Potential Differential Diagnoses (prioritized).
2. Recommended Diagnostic Tests / Imaging to confirm.
3. Suggested Clinical Treatment Strategy & Medication Protocols.
4. Red Flags / Critical Warning Signs to monitor.

Ensure your advice is objective, evidence-based, and highly technical. Use appropriate medical terminology. Use Markdown. Add a disclaimer that this is a smart AI-generated advisor and the attending physician makes final decisions.`;
    } else {
      prompt = `You are a warm, highly empathetic, and exceptionally clear AI Medical Guide at MediNova Nexus Pvt. Ltd.
A patient is looking for preliminary guidance.
Patient Profile: ${age} years old, ${gender}.
Symptom Description: ${symptoms}
Prior Conditions: ${history || 'None provided'}

Provide a clear, reassuring, and structured response in simple, easy-to-understand terms:
1. Understanding the Symptoms: Explain what these symptoms might indicate in simple language.
2. Recommended Action Steps: Should they see a specialist immediately (and what kind of doctor, e.g., Cardiologist, Neurologist), or is it something manageable at home for now?
3. Questions to Prepare for the Doctor: What questions should they write down to ask their doctor at MediNova Nexus?
4. Emergency Red Flags: Immediate warning signs where they must come to the ER right away.

Use Markdown with clean spacing, lists, and bold headers. Keep the tone comforting, logical, and helpful. Always end with a reassurance and a gentle disclaimer. Include reference to contacting MediNova Nexus at 9692711070 for immediate critical response.`;
    }

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'openai/gpt-3.5-turbo',
        messages: [
          { role: 'system', content: 'You are a helpful medical AI assistant.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.7,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`OpenRouter API error: ${response.status} - ${JSON.stringify(errorData)}`);
    }

    const data = await response.json();
    const aiResponseText = data.choices?.[0]?.message?.content || "Unable to formulate response. Please consult a physical practitioner immediately.";
    res.json({ response: aiResponseText });
  } catch (error: any) {
    console.error('OpenRouter API Integration Error:', error);
    res.status(500).json({
      error: 'The AI consultation service is momentarily preparing. Please consult our support team or call our main hotline.',
      details: error?.message || 'Unknown error',
    });
  }
});

// Exchange rates endpoint
app.get('/api/exchange-rates', async (req: Request, res: Response) => {
  try {
    const apiRes = await fetch('https://open.er-api.com/v6/latest/INR');
    if (!apiRes.ok) {
      throw new Error(`Failed to fetch exchange rates, status: ${apiRes.status}`);
    }
    const data = await apiRes.json();
    if (data.result === 'success' && data.rates) {
      res.json({
        success: true,
        rates: {
          INR: 1.0,
          USD: data.rates.USD || 0.012,
          EUR: data.rates.EUR || 0.011,
          GBP: data.rates.GBP || 0.0095,
        },
        provider: 'Open Exchange Rate API (er-api.com)',
        updatedAt: data.time_last_update_utc || new Date().toISOString()
      });
      return;
    }
    throw new Error('Invalid response structure from exchange rate provider.');
  } catch (err: any) {
    console.warn('Could not fetch external exchange rates. Using local fallback. Reason:', err.message);
    res.json({
      success: false,
      rates: {
        INR: 1.0,
        USD: 0.012,
        EUR: 0.011,
        GBP: 0.0095,
      },
      provider: 'MediNova Local Fallback',
      updatedAt: new Date().toISOString(),
      error: err.message
    });
  }
});

// Serve Vite dev server middleware in development
const isProduction = process.env.NODE_ENV === 'production';

async function setupServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static assets
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[MediNova Nexus] Server running at http://localhost:${PORT} [ENV: ${process.env.NODE_ENV || 'development'}]`);
  });
}

setupServer();
