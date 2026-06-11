import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const logStep = (step: string, details?: unknown) => {
  const d = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[SUBMIT-PAYMENT-REQUEST] ${step}${d}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const { email } = await req.json();
    if (!email || typeof email !== "string" || !/^[^@]+@[^@]+\.[^@]+$/.test(email)) {
      return new Response(
        JSON.stringify({ error: "Email inválido" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Check for existing pending or approved request
    const { data: existing } = await supabase
      .from("payment_requests")
      .select("id, status")
      .eq("email", email.toLowerCase().trim())
      .in("status", ["pending", "approved"])
      .single();

    if (existing) {
      if (existing.status === "approved") {
        return new Response(
          JSON.stringify({ error: "Este email ya tiene una suscripción activa. Comprueba tu correo para el código de activación." }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      // Already pending — resend admin notification email
      logStep("Already pending, re-sending admin notification", { id: existing.id, email });
      const resendKey2 = Deno.env.get("RESEND_API_KEY");
      const adminEmail2 = Deno.env.get("ADMIN_EMAIL");
      if (resendKey2 && adminEmail2) {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${resendKey2}`, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: "OKFoto.es <onboarding@resend.dev>",
            to: adminEmail2,
            subject: `🔔 [RECORDATORIO] Pago Bizum pendiente — ${email}`,
            html: `
              <div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:24px;background:#0f172a;color:#e2e8f0;border-radius:12px;">
                <h2 style="color:#F59E0B;margin-bottom:8px;">Recordatorio: pago Bizum pendiente</h2>
                <p style="color:#94a3b8;margin-bottom:20px;">Este usuario ya había enviado una solicitud y la ha repetido.</p>
                <table style="width:100%;border-collapse:collapse;">
                  <tr><td style="padding:10px 0;color:#64748b;font-size:13px;">Email</td><td style="padding:10px 0;color:#f1f5f9;font-weight:600;">${email}</td></tr>
                  <tr><td style="padding:10px 0;color:#64748b;font-size:13px;">ID solicitud</td><td style="padding:10px 0;color:#f1f5f9;font-family:monospace;font-size:12px;">${existing.id}</td></tr>
                </table>
                <p style="margin-top:16px;color:#e2e8f0;font-size:13px;">① Verifica el pago en Bizum (10€ · concepto: email del usuario)<br>② Ve a <strong>okfoto.onspace.build/admin</strong><br>③ Haz clic en <strong>Aprobar</strong></p>
              </div>
            `,
          }),
        });
        logStep("Reminder notification sent");
      }
      return new Response(
        JSON.stringify({ requestId: existing.id, alreadyPending: true }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Insert new request
    const { data: inserted, error: insertError } = await supabase
      .from("payment_requests")
      .insert({ email: email.toLowerCase().trim(), status: "pending" })
      .select("id")
      .single();

    if (insertError) throw insertError;
    logStep("Request created", { id: inserted.id, email });

    // Send admin notification email via Resend
    const resendKey = Deno.env.get("RESEND_API_KEY");
    const adminEmail = Deno.env.get("ADMIN_EMAIL");

    if (resendKey && adminEmail) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "OKFoto.es <onboarding@resend.dev>",
          to: adminEmail,
          subject: `🔔 Nuevo pago único Bizum (10€) — ${email}`,
          html: `
            <div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:24px;background:#0f172a;color:#e2e8f0;border-radius:12px;">
              <h2 style="color:#F59E0B;margin-bottom:8px;">Nuevo pago Bizum recibido</h2>
              <p style="color:#94a3b8;margin-bottom:20px;">Un usuario ha declarado haber enviado el pago único de 10€ por Bizum y está esperando activación PRO de por vida.</p>
              <table style="width:100%;border-collapse:collapse;">
                <tr>
                  <td style="padding:10px 0;color:#64748b;font-size:13px;">Email</td>
                  <td style="padding:10px 0;color:#f1f5f9;font-weight:600;">${email}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;color:#64748b;font-size:13px;">Fecha</td>
                  <td style="padding:10px 0;color:#f1f5f9;">${new Date().toLocaleString("es-ES")}</td>
                </tr>
                <tr>
                  <td style="padding:10px 0;color:#64748b;font-size:13px;">ID solicitud</td>
                  <td style="padding:10px 0;color:#f1f5f9;font-family:monospace;font-size:12px;">${inserted.id}</td>
                </tr>
              </table>
              <div style="margin-top:24px;padding:16px;background:#1e293b;border-radius:8px;border:1px solid #334155;">
                <p style="margin:0 0 8px;color:#94a3b8;font-size:13px;">Pasos a seguir:</p>
                <p style="margin:0 0 4px;color:#e2e8f0;font-size:13px;">① Verifica el pago en tu app Bizum (10€ · concepto: email del usuario)</p>
                <p style="margin:0 0 4px;color:#e2e8f0;font-size:13px;">② Accede al <strong>Panel Admin</strong> en okfoto.onspace.build/admin</p>
                <p style="margin:0;color:#e2e8f0;font-size:13px;">③ Haz clic en <strong>Aprobar</strong> — se enviará el código al usuario automáticamente</p>
              </div>
            </div>
          `,
        }),
      });
      if (!emailRes.ok) {
        const errText = await emailRes.text();
        logStep("Admin email failed (non-critical)", { errText });
      } else {
        logStep("Admin notification sent");
      }
    } else {
      logStep("Resend not configured — skipping admin notification");
    }

    return new Response(
      JSON.stringify({ requestId: inserted.id }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    logStep("Error", { msg });
    return new Response(
      JSON.stringify({ error: msg }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
