import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/cors.ts";

const logStep = (step: string, details?: unknown) => {
  const d = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[APPROVE-PAYMENT] ${step}${d}`);
};

function generateCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
    if (i === 3) code += "-";
  }
  return code; // e.g. ABCD-EFGH
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    // Simple secret auth
    const authHeader = req.headers.get("Authorization") ?? "";
    const adminSecret = Deno.env.get("ADMIN_SECRET") ?? "";
    if (!adminSecret || authHeader !== `Bearer ${adminSecret}`) {
      return new Response(
        JSON.stringify({ error: "No autorizado" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { requestId } = await req.json();
    if (!requestId) {
      return new Response(
        JSON.stringify({ error: "requestId requerido" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Get the request
    const { data: request, error: reqError } = await supabase
      .from("payment_requests")
      .select("*")
      .eq("id", requestId)
      .single();

    if (reqError || !request) {
      return new Response(
        JSON.stringify({ error: "Solicitud no encontrada" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (request.status === "approved") {
      return new Response(
        JSON.stringify({ error: "Esta solicitud ya fue aprobada" }),
        { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Generate unique activation code
    let code = generateCode();
    let tries = 0;
    while (tries < 10) {
      const { data: existing } = await supabase
        .from("activation_codes")
        .select("code")
        .eq("code", code)
        .single();
      if (!existing) break;
      code = generateCode();
      tries++;
    }

    // Save code to activation_codes
    const { error: codeError } = await supabase
      .from("activation_codes")
      .insert({ code, note: `Auto · ${request.email} · ${new Date().toISOString().slice(0, 10)}` });

    if (codeError) throw codeError;
    logStep("Code created", { code, email: request.email });

    // Mark request as approved
    const { error: updateError } = await supabase
      .from("payment_requests")
      .update({ status: "approved", approved_at: new Date().toISOString(), notes: code })
      .eq("id", requestId);

    if (updateError) throw updateError;

    // Send activation code email to user via Resend
    const resendKey = Deno.env.get("RESEND_API_KEY");
    let emailSent = false;
    let emailError = "";
    if (resendKey) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "OKFoto.es <onboarding@resend.dev>",
          to: request.email,
          subject: "🎉 Tu código de activación PRO — OKFoto.es",
          html: `
            <div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:24px;background:#0f172a;color:#e2e8f0;border-radius:12px;">
              <h2 style="color:#F59E0B;margin-bottom:8px;">¡Tu suscripción PRO está lista!</h2>
              <p style="color:#94a3b8;margin-bottom:24px;">Hemos verificado tu pago único de 10€. Usa el código de abajo para activar OKFoto PRO de por vida.</p>
              <div style="background:#1e293b;border:2px solid #F59E0B;border-radius:12px;padding:24px;text-align:center;margin-bottom:24px;">
                <p style="margin:0 0 8px;color:#64748b;font-size:13px;">Tu código de activación</p>
                <p style="margin:0;font-size:32px;font-weight:800;letter-spacing:0.15em;color:#F59E0B;font-family:monospace;">${code}</p>
              </div>
              <div style="background:#1e293b;border-radius:8px;padding:16px;margin-bottom:20px;">
                <p style="margin:0 0 8px;color:#94a3b8;font-size:13px;">Cómo activar:</p>
                <p style="margin:0 0 4px;color:#e2e8f0;font-size:13px;">① Ve a <a href="https://okfoto.onspace.build/upgrade" style="color:#F59E0B;">okfoto.onspace.build/upgrade</a></p>
                <p style="margin:0 0 4px;color:#e2e8f0;font-size:13px;">② Introduce tu email y el código</p>
                <p style="margin:0;color:#e2e8f0;font-size:13px;">③ ¡Listo! El PRO se activa al instante</p>
              </div>
              <p style="color:#475569;font-size:12px;text-align:center;">
                Si tienes algún problema escríbenos a soporte@okfoto.es<br>
                Acceso PRO de por vida · Pago único · Sin mensualidades.
              </p>
            </div>
          `,
        }),
      });
      if (!emailRes.ok) {
        const errText = await emailRes.text();
        logStep("User email failed", { errText });
        try {
          const parsed = JSON.parse(errText);
          emailError = parsed.message ?? errText;
        } catch {
          emailError = errText;
        }
      } else {
        emailSent = true;
        logStep("Activation code sent to user");
      }
    }

    return new Response(
      JSON.stringify({ success: true, code, emailSent, emailError: emailSent ? undefined : emailError }),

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
