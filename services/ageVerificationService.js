import Stripe from "stripe";

let stripe = null;

function getStripe() {
  if (!process.env.STRIPE_SECRET_KEY?.trim()) {
    const error = new Error("Age verification is currently unavailable.");
    error.status = 503;
    throw error;
  }

  if (!stripe) {
    stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
  }

  return stripe;
}

export async function createVerificationSession(provider) {
  const client = getStripe();

  if (!process.env.FRONTEND_URL) {
    throw new Error("FRONTEND_URL is not configured.");
  }

  return client.identity.verificationSessions.create({
    type: "document",
    client_reference_id: provider.public_id,
    metadata: {
      provider_id: String(provider.id),
      provider_public_id: provider.public_id,
    },
    options: {
      document: {
        require_matching_selfie: true,
        require_id_number: false,
      },
    },
    return_url: `${process.env.FRONTEND_URL}/verification-return?session_id={VERIFICATION_SESSION_ID}`,
  });
}

export function constructWebhookEvent(rawBody, signature) {
  const client = getStripe();

  if (!process.env.STRIPE_IDENTITY_WEBHOOK_SECRET?.trim()) {
    throw new Error("Stripe Identity webhook is not configured.");
  }

  return client.webhooks.constructEvent(
    rawBody,
    signature,
    process.env.STRIPE_IDENTITY_WEBHOOK_SECRET
  );
}
