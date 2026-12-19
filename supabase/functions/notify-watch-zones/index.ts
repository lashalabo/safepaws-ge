// Supabase Edge Function: notify-watch-zones
// Verifies the alert in public.alerts, matches saved Watch Zones via Haversine distance
// for Web Push (VAPID), and optionally broadcasts instant bilingual dispatches to a shared
// Telegram Channel / Supergroup so scattered Facebook rescue groups receive live updates.
//
// Required Supabase Edge Function Secrets (Web Push):
//   SUPABASE_URL (built-in)
//   SUPABASE_SERVICE_ROLE_KEY (built-in)
//   VAPID_SUBJECT (e.g. mailto:alerts@safepaws.ge)
//   VAPID_PUBLIC_KEY
//   VAPID_PRIVATE_KEY
//
// Optional Telegram Bot Dispatch Secrets ($0/month unlimited):
//   TELEGRAM_BOT_TOKEN (from @BotFather)
//   TELEGRAM_CHAT_ID (e.g. @SafePawsGE_Alerts or numeric channel/group ID -100...)
//   TELEGRAM_THREAD_ID (optional supergroup topic message_thread_id)
//   APP_PUBLIC_URL (defaults to https://kursha.pages.dev)

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';
import webpush from 'npm:web-push@3.6.7';

interface AlertPayload {
  alertId: string;
  eventType?: 'created' | 'status_updated';
}

interface WatchZoneMatch {
  id: string;
  label: string;
  push_subscription: webpush.PushSubscription;
  distance_km: number;
}

interface AlertRow {
  id: string;
  lat: number;
  lng: number;
  witnesses_needed: boolean;
  note: string | null;
  source_post_url: string | null;
  resolution_status: 'active' | 'dog_safe_indoors' | 'van_left' | null;
  expires_at: string;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function sendTelegramDispatch(
  alertRow: AlertRow,
  eventType: 'created' | 'status_updated',
): Promise<{ sent: boolean; error?: string }> {
  const botToken = Deno.env.get('TELEGRAM_BOT_TOKEN')?.trim() ?? '';
  const chatId = Deno.env.get('TELEGRAM_CHAT_ID')?.trim() ?? '';
  if (!botToken || !chatId) {
    return { sent: false, error: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID' };
  }

  const threadIdRaw = Deno.env.get('TELEGRAM_THREAD_ID')?.trim();
  const threadId = threadIdRaw ? Number(threadIdRaw) : undefined;
  const appBase = (
    Deno.env.get('APP_PUBLIC_URL')?.trim() || 'https://kursha.pages.dev'
  ).replace(/\/+$/, '');

  const lat = Number(alertRow.lat).toFixed(5);
  const lng = Number(alertRow.lng).toFixed(5);
  const mapsUrl = `https://maps.google.com/?q=${lat},${lng}`;
  const liveAlertUrl = `${appBase}/#alert=${encodeURIComponent(String(alertRow.id))}`;
  const note = typeof alertRow.note === 'string' ? alertRow.note.trim() : '';
  const status = alertRow.resolution_status ?? 'active';

  let headline = alertRow.witnesses_needed
    ? '🚨 <b>მოწმეები საჭიროა / WITNESSES NEEDED</b>'
    : '⚠️ <b>დამჭერი მანქანა / CAPTURE VAN SIGHTING</b>';

  if (eventType === 'status_updated' || status !== 'active') {
    if (status === 'dog_safe_indoors') {
      headline = '✅ <b>სტატუსი განახლდა: ძაღლი უსაფრთხოდაა / DOG SAFE INDOORS</b>';
    } else if (status === 'van_left') {
      headline = 'ℹ️ <b>სტატუსი განახლდა: მანქანა წავიდა / VAN LEFT AREA</b>';
    } else {
      headline = '🔄 <b>სიგნალი კვლავ აქტიურია / ALERT RE-OPENED</b>';
    }
  }

  const lines = [
    headline,
    `📍 <code>${lat}, ${lng}</code>`,
    note ? `📝 ${escapeHtml(note)}` : '',
    alertRow.source_post_url
      ? `💬 Source post: ${escapeHtml(alertRow.source_post_url)}`
      : '',
    '⚖️ <i>დაიცავით დისტანცია — ნუ შეეხებით მანქანას ან თანამშრომლებს (მოერიდეთ 2,000 ₾ ჯარიმას).</i>',
  ].filter(Boolean);

  const payload: Record<string, unknown> = {
    chat_id: chatId,
    text: lines.join('\n'),
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: {
      inline_keyboard: [
        [
          { text: '🐾 ყურშა Live Pin', url: liveAlertUrl },
          { text: '🗺️ Google Maps', url: mapsUrl },
        ],
      ],
    },
  };

  if (threadId && !Number.isNaN(threadId)) {
    payload.message_thread_id = threadId;
  }

  const res = await fetch(
    `https://api.telegram.org/bot${botToken}/sendMessage`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
  );
  if (!res.ok) {
    const errText = await res.text().catch(() => '');
    const sanitized = errText.replace(botToken, '[REDACTED]').slice(0, 300);
    console.error('Telegram API error:', res.status, sanitized);
    return { sent: false, error: `HTTP ${res.status}: ${sanitized}` };
  }
  return { sent: true };
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const body = (await req.json()) as Partial<AlertPayload>;
    if (!body.alertId || typeof body.alertId !== 'string') {
      return new Response(
        JSON.stringify({ error: 'alertId is required' }),
        {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    const eventType: 'created' | 'status_updated' =
      body.eventType === 'status_updated' ? 'status_updated' : 'created';

    const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const vapidSubject =
      Deno.env.get('VAPID_SUBJECT') ?? 'mailto:alerts@safepaws.ge';
    const vapidPublic = Deno.env.get('VAPID_PUBLIC_KEY') ?? '';
    const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY') ?? '';

    if (!supabaseUrl || !serviceKey || !vapidPublic || !vapidPrivate) {
      return new Response(
        JSON.stringify({
          error: 'Missing Supabase or VAPID secrets in Edge Function environment',
        }),
        {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceKey);

    const { data: alertRow, error: alertErr } = await supabaseAdmin
      .from('alerts')
      .select(
        'id, lat, lng, witnesses_needed, note, source_post_url, resolution_status, expires_at',
      )
      .eq('id', body.alertId)
      .gt('expires_at', new Date().toISOString())
      .single();

    if (alertErr || !alertRow) {
      return new Response(
        JSON.stringify({ error: 'Active alert not found' }),
        {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    const typedAlert = alertRow as AlertRow;
    let telegramSent = false;
    let telegramError: string | undefined;
    try {
      const tg = await sendTelegramDispatch(typedAlert, eventType);
      telegramSent = tg.sent;
      telegramError = tg.error;
    } catch (err) {
      telegramSent = false;
      telegramError = err instanceof Error ? err.message : 'Telegram dispatch error';
    }

    // Only dispatch Web Push wakeups on initial alert creation (avoid notification fatigue on resolution)
    if (eventType === 'status_updated') {
      return new Response(
        JSON.stringify({
          matched: 0,
          sent: 0,
          pruned: 0,
          telegramSent,
          ...(telegramError ? { telegramError } : {}),
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      );
    }

    webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

    const { data: matches, error } = await supabaseAdmin.rpc(
      'find_matching_watch_zones',
      {
        p_lat: Number(typedAlert.lat),
        p_lng: Number(typedAlert.lng),
      },
    );

    if (error) {
      return new Response(JSON.stringify({ error: error.message }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const zones = (matches ?? []) as WatchZoneMatch[];
    let sentCount = 0;
    const expiredIds: string[] = [];

    await Promise.all(
      zones.map(async (zone) => {
        const noteText =
          typeof typedAlert.note === 'string' ? typedAlert.note.trim() : '';
        const notificationPayload = JSON.stringify({
          title: typedAlert.witnesses_needed
            ? `🚨 ყურშა: მოწმეები საჭიროა (${zone.label})`
            : `⚠️ ყურშა: დამჭერი მანქანა (${zone.label})`,
          body:
            noteText ||
            `Sighting ~${zone.distance_km.toFixed(1)} km from your Watch Zone. Tap to open Rapid Witness Checklist.`,
          alertId: typedAlert.id,
          lat: Number(typedAlert.lat),
          lng: Number(typedAlert.lng),
          url: `/#alert=${encodeURIComponent(String(typedAlert.id))}`,
        });

        try {
          await webpush.sendNotification(
            zone.push_subscription,
            notificationPayload,
          );
          sentCount += 1;
        } catch (err) {
          const statusCode =
            typeof err === 'object' && err !== null && 'statusCode' in err
              ? Number((err as { statusCode: number }).statusCode)
              : 0;
          if (statusCode === 404 || statusCode === 410) {
            expiredIds.push(zone.id);
          }
        }
      }),
    );

    if (expiredIds.length > 0) {
      await supabaseAdmin.from('watch_zones').delete().in('id', expiredIds);
    }

    return new Response(
      JSON.stringify({
        matched: zones.length,
        sent: sentCount,
        pruned: expiredIds.length,
        telegramSent,
        ...(telegramError ? { telegramError } : {}),
      }),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: err instanceof Error ? err.message : 'Unexpected error',
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});
