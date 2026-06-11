import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import Stripe from "https://esm.sh/stripe@18.5.0";
import { corsHeaders } from "../_shared/cors.ts";

const logStep = (step: string, details?: any) => {
  const d = details ? ` - ${JSON.stringify(details)}` : "";
  console.log(`[CREATE-SUBSCRIPTION] ${step}${d}`);
};

async function getOrCreatePrice(stripe: Stripe): Promise<string> {
  const prices = await stripe.prices.list({
    lookup_keys: ["okfoto_pro_monthly"],
    limit: 1,
  });
  if (prices.data.length > 0) {
    logStep("Existing price found", { priceId: prices.data[0].id });
    return prices.data[0].id;
  }

  logStep("Creating product and price");
  const product = await stripe.products.create({
    name: "OKFoto PRO",
    description: "Suscripción mensual — fotos ilimitadas e imágenes interactivas.",
    metadata: { app: "okfoto" },
  });
  const price = await stripe.prices.create({
    product: product.id,
    unit_amount: 100,
    currency: "eur",
    recurring: { interval: "month" },
    lookup_key: "okfoto_pro_monthly",
    metadata: { app: "okfoto" },
  });
  logStep("Created", { productId: product.id, priceId: price.id });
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

    logStep("Creating subscription for", { email });

    const stripe = new Stripe(stripeKey, { apiVersion: "2025-08-27.basil" });

    // Find or create customer
    let customerId: string;
    const customers = await stripe.customers.list({ email, limit: 1 });
    if (customers.data.length > 0) {
      customerId = customers.data[0].id;
      logStep("Existing customer", { customerId });

      // Check already subscribed
      const subs = await stripe.subscriptions.list({
        customer: customerId,
        status: "active",
        limit: 1,
      });
      if (subs.data.length > 0) {
        return new Response(
          JSON.stringify({ error: "Ya tienes una suscripción activa para este email." }),
          { status: 409, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
    } else {
      const customer = await stripe.customers.create({ email });
      customerId = customer.id;
      logStep("New customer created", { customerId });
    }

    const priceId = await getOrCreatePrice(stripe);

    // Create incomplete subscription — returns a payment intent client secret
    const subscription = await stripe.subscriptions.create({
      customer: customerId,
      items: [{ price: priceId }],
      payment_behavior: "default_incomplete",
      payment_settings: {
        save_default_payment_method: "on_subscription",
        payment_method_types: ["card"],
      },
      expand: ["latest_invoice.payment_intent"],
    });

    const invoice = subscription.latest_invoice as Stripe.Invoice;
    const paymentIntent = invoice?.payment_intent as Stripe.PaymentIntent;

    if (!paymentIntent?.client_secret) {
      throw new Error("No se pudo obtener el client_secret del pago.");
    }

    logStep("Subscription created", {
      subscriptionId: subscription.id,
      clientSecret: paymentIntent.client_secret.slice(0, 20) + "...",
    });

    return new Response(
      JSON.stringify({
        clientSecret: paymentIntent.client_secret,
        subscriptionId: subscription.id,
      }),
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
