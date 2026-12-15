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

export async function checkVerifiedAdult(sessionId) {
  const client = getStripe();

  const session = await client.identity.verificationSessions.retrieve(
    sessionId,
    {
      expand: ["verified_outputs.dob"],
    }
  );

  if (session.status !== "verified") {
    return null;
  }

  const dob = session.verified_outputs?.dob;

  if (!dob?.year || !dob?.month || !dob?.day) {
    return null;
  }

  const birthDate = new Date(
    Date.UTC(dob.year, dob.month - 1, dob.day)
  );

  const now = new Date();

  if (
    birthDate.getUTCFullYear() !== dob.year ||
    birthDate.getUTCMonth() !== dob.month - 1 ||
    birthDate.getUTCDate() !== dob.day ||
    birthDate > now
  ) {
    return null;
  }

  let age = now.getUTCFullYear() - dob.year;

  const monthDifference =
    now.getUTCMonth() + 1 - dob.month;

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && now.getUTCDate() < dob.day)
  ) {
    age--;
  }

  return age >= 18;
}
