import Provider from "../models/providerModel.js";
import { constructWebhookEvent } from "../services/ageVerificationService.js";

export async function stripeIdentityWebhook(req, res) {
  try {
    const signature = req.headers["stripe-signature"];
    const event = constructWebhookEvent(req.body, signature);

    if (event.livemode !== true) {
      return res.json({
        received: true,
        skipped: true,
        reason: "Test-mode event"
      });
    }

    const session = event.data.object;

    const provider = session.id
      ? await Provider.findByVerificationSessionId(session.id)
      : null;

    if (!provider) {
      return res.json({ received: true, skipped: true });
    }

    if (event.type === "identity.verification_session.verified") {
      await Provider.markAgeVerificationApproved(provider.id);
    }

    if (event.type === "identity.verification_session.requires_input") {
      await Provider.markAgeVerificationNeedsReview(
        provider.id,
        "Verification requires more input or retry"
      );
    }

    if (event.type === "identity.verification_session.canceled") {
      await Provider.markAgeVerificationDeclined(
        provider.id,
        "Verification session canceled"
      );
    }

    return res.json({ received: true });
  } catch (error) {
    console.error("Stripe Identity webhook processing failed");
    return res.status(400).json({ message: "Webhook processing failed" });
  }
}