// Supabase Edge Function: notify-watch-zones
// Verifies that the alert exists and is still active in public.alerts,
// matches saved Watch Zones via Haversine distance, and dispatches Web Push
// payloads using VAPID keys.
//
// Required Supabase Edge Function Secrets:
//   SUPABASE_URL (built-in)
//   SUPABASE_SERVICE_ROLE_KEY (built-in)
//   VAPID_SUBJECT (e.g. mailto:alerts@safepaws.ge)
//   VAPID_PUBLIC_KEY
//   VAPID_PRIVATE_KEY

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.47.10';
import webpush from 'npm:web-push@3.6.7';

interface AlertPayload {
  alertId: string;
}

interface WatchZoneMatch {
  id: string;
  label: string;
  push_subscription: webpush.PushSubscription;
  distance_km: number;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
};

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

    // Verify the alert actually exists in public.alerts and has not expired
    const { data: alertRow, error: alertErr } = await supabaseAdmin
      .from('alerts')
      .select('id, lat, lng, witnesses_needed, note, expires_at')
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

    webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate);

    const { data: matches, error } = await supabaseAdmin.rpc(
      'find_matching_watch_zones',
      {
        p_lat: Number(alertRow.lat),
        p_lng: Number(alertRow.lng),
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
          typeof alertRow.note === 'string' ? alertRow.note.trim() : '';
        const notificationPayload = JSON.stringify({
          title: alertRow.witnesses_needed
            ? `🚨 SafePaws GE: Witnesses Needed (${zone.label})`
            : `⚠️ SafePaws GE: Capture Van Alert (${zone.label})`,
          body:
            noteText ||
            `Sighting ~${zone.distance_km.toFixed(1)} km from your Watch Zone. Tap to open Rapid Witness Checklist.`,
          alertId: alertRow.id,
          lat: Number(alertRow.lat),
          lng: Number(alertRow.lng),
          url: `/#alert=${encodeURIComponent(String(alertRow.id))}`,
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
