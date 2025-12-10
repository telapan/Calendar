import { NextRequest, NextResponse } from 'next/server';
import { readDb, writeDb } from '@/lib/db';
import { CalendarEvent } from '@/types';
import { generateId } from '@/lib/utils';

const CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
const REDIRECT_URI = process.env.GOOGLE_REDIRECT_URI;

async function exchangeCodeForToken(code: string) {
  if (!CLIENT_ID || !CLIENT_SECRET || !REDIRECT_URI) {
    throw new Error('Google OAuth is not configured.');
  }

  const body = new URLSearchParams({
    code,
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    redirect_uri: REDIRECT_URI,
    grant_type: 'authorization_code',
  });

  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body,
  });

  if (!response.ok) {
    throw new Error('Failed to exchange authorization code.');
  }

  return response.json() as Promise<{
    access_token: string;
    refresh_token?: string;
  }>;
}

async function fetchGoogleEvents(accessToken: string) {
  const now = new Date().toISOString();
  const params = new URLSearchParams({
    calendarId: 'primary',
    singleEvents: 'true',
    orderBy: 'startTime',
    timeMin: now,
    maxResults: '100',
  });

  const response = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params.toString()}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );

  if (!response.ok) {
    throw new Error('Failed to fetch Google Calendar events.');
  }

  const data = await response.json();
  return data.items ?? [];
}

function normalizeEvent(event: any): CalendarEvent | null {
  const startDate = event.start?.dateTime || (event.start?.date ? `${event.start.date}T00:00:00` : null);
  const endDate = event.end?.dateTime || (event.end?.date ? `${event.end.date}T23:59:59` : null);

  if (!startDate || !endDate) {
    return null;
  }

  return {
    id: generateId(),
    title: event.summary || 'Google Event',
    description: event.description,
    start: startDate,
    end: endDate,
    allDay: Boolean(event.start?.date),
    color: '#6F9CFF',
    source: 'google',
    externalId: event.id,
  };
}

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');

  if (error) {
    return NextResponse.json({ error }, { status: 400 });
  }

  if (!code) {
    return NextResponse.json({ error: 'Authorization code is missing.' }, { status: 400 });
  }

  try {
    const { access_token } = await exchangeCodeForToken(code);
    const googleEvents = await fetchGoogleEvents(access_token);

    const normalizedEvents = googleEvents
      .map(normalizeEvent)
      .filter((event: CalendarEvent | null): event is CalendarEvent => Boolean(event));

    const db = await readDb();
    const existing = db.calendarEvents ?? [];

    const newEvents = normalizedEvents.filter(
      (event: CalendarEvent) =>
        !existing.some((existingEvent: CalendarEvent) => existingEvent.externalId === event.externalId)
    );

    if (newEvents.length) {
      db.calendarEvents = [...existing, ...newEvents];
      await writeDb(db);
    }

    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>Import Complete</title>
        <style>
          body { font-family: sans-serif; text-align: center; padding: 40px; background: #fdf6ff; color: #1b1233; }
          h1 { font-size: 1.5rem; }
        </style>
      </head>
      <body>
        <h1>Google Calendar import complete!</h1>
        <p>${newEvents.length} new event${newEvents.length === 1 ? '' : 's'} imported.</p>
        <p>You can close this window.</p>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'google-import-success', imported: ${newEvents.length} }, '*');
          }
          setTimeout(() => window.close(), 1500);
        </script>
      </body>
      </html>
    `;

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unexpected error';
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>Import Failed</title>
        <style>
          body { font-family: sans-serif; text-align: center; padding: 40px; background: #fff0f0; color: #5b1414; }
          h1 { font-size: 1.5rem; }
        </style>
      </head>
      <body>
        <h1>Google Calendar import failed</h1>
        <p>${message}</p>
        <p>You can close this window and try again.</p>
        <script>
          if (window.opener) {
            window.opener.postMessage({ type: 'google-import-error', message: ${JSON.stringify(message)} }, '*');
          }
        </script>
      </body>
      </html>
    `;

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
      },
      status: 500,
    });
  }
}


