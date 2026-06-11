import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { corsHeaders } from "../_shared/cors.ts";

const logStep = (step: string, details?: any) => {
  const d = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[CREATE-CHECKOUT] ${step}${d}`);
};

// Finds or creates the OKFoto PRO monthly price (€1/month)
async function getOrCreatePrice(stripe: Stripe): Promise<string> {
  // Search for existing price by lookup_key
  const prices = await stripe.prices.list({
    lookup_keys: ["okfoto_pro_monthly"],
    expand: ["data.product"],
    limit: 1,
  });

  if (prices.data.length > 0) {
    logStep("Existing price found", { priceId: prices.data[0].id });
    return prices.data[0].id;
  }

  logStep("Creating new product and price");

  // Create product
  const product = await stripe.products.create({
    name: "OKFoto PRO",
    description: "Suscripción mensual — fotos ilimitadas, imágenes interactivas y descarga PNG sin límites.",
    metadata: { app: "okfoto" },
  });

  // Create recurring price €1/month
  const price = await stripe.prices.create({
    product: product.id,
    unit_amount: 100, // €1.00 in cents
    currency: "eur",
    recurring: { interval: "month" },
    lookup_key: "okfoto_pro_monthly",
    metadata: { app: "okfoto" },
  });

  logStep("Product and price created", { productId: product.id, priceId: price.id });
  return price.id;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Function started");

    const stripeKey = Deno.env.get("STRIPE_SECRET_KEY");
    if (!stripeKey) throw new Error("STRIPE_SECRET_KEY not set");

    const { email } = await req.json();
    if (!email || typeof email !== "string") {
      return new Response(
        JSON.stringify({ error: "Email requerido" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    logStep("Creating checkout for email", { email });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Get or create the price
    const priceId = await getOrCreatePrice(stripe);

    // Reuse existing customer if present
    const customers = await stripe.customers.list({ email, limit: 1 });
    let customerId: string | undefined;
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Existing customer found", { customerId });

      // Check if already subscribed
      const subs = await stripe.subscriptions.list({
        customer: customerId,
        status: "active",
        limit: 1,
      });
      if (subs.data.length > 0) {
        return new Response(
          JSON.stringify({ error: "Ya tienes una suscripción activa" }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    }

    const origin = req.headers.get("origin") || "https://okfoto.es";

    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      customer_email: customerId ? undefined : email,
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${origin}/upgrade?success=1&email=${encodeURIComponent(email)}`,
      cancel_url: `${origin}/upgrade`,
      locale: "es",
      allow_promotion_codes: true,
    });

    logStep("Checkout session created", { sessionId: session.id, url: session.url });

    return new Response(
      JSON.stringify({ url: session.url }),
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
