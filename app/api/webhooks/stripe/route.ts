import { NextResponse } from "next/server";
import Stripe from "stripe";
import { headers } from "next/headers";
import { createOrUpdateSubscription, updateUserPoints } from "@/utils/db/actions";

// Extend Stripe Subscription type to include missing properties
interface ExtendedStripeSubscription extends Stripe.Subscription {
  current_period_start: number;
  current_period_end: number;
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
   
});
export async function POST(req: Request) {
  const body = await req.text();
  const signature = (await headers()).get("Stripe-Signature") as string;
  
  if (!signature) {
    console.error("No Stripe signature found");
    return NextResponse.json({ error: "No Stripe signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error: unknown) {
    const message =
    error instanceof Error ? error.message : "Unexpected error";
    console.error(`Webhook signature verification failed: ${message}`);
    return NextResponse.json(
      { error: `Webhook Error: ${message}` },
      { status: 400 }
    );
  }

  console.log(`Received event type: ${event.type}`);

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.client_reference_id;
    const subscriptionId = session.subscription as string;
    
    if (!userId || !subscriptionId) {
      console.error("Missing userId or subscriptionId in session", { session });
      return NextResponse.json(
        { error: "Invalid session data" },
        { status: 400 }
      );
    }

    try {
      console.log(`Retrieving subscription: ${subscriptionId}`);
      const subscription : Stripe.Subscription = await stripe.subscriptions.retrieve(subscriptionId);
      console.log("Retrieved subscription:", subscription);

      if (!subscription.items.data.length) {
        console.error("No items found in subscription", { subscription });
        return NextResponse.json(
          { error: "Invalid subscription data" },
          { status: 400 }
        );
      }
       const sub: Stripe.Subscription = subscription;
      const priceId = subscription.items.data[0].price.id;
      console.log(`Price ID: ${priceId}`);

      let plan: string;
      let pointsToAdd: number;

      // Map price IDs to plan names and points
      switch (priceId) {
        case "price_1S52ZxKBRK4ONvqDNJDEz4Tl":
          plan = "Basic";
          pointsToAdd = 100;
          break;
        case "price_1S52ojKBRK4ONvqDkpCAJXji":
          plan = "Pro";
          pointsToAdd = 500;
          break;
        default:
          console.error("Unknown price ID", { priceId });
          return NextResponse.json(
            { error: "Unknown price ID" },
            { status: 400 }
          );
      }
      
      console.log(`Creating/updating subscription for user ${userId}`);
      const start = new Date((sub as ExtendedStripeSubscription).current_period_start * 1000);
      const end   = new Date((sub as ExtendedStripeSubscription).current_period_end   * 1000);
       
const updatedSubscription = await createOrUpdateSubscription(
        userId,  
        subscriptionId,
        plan,
        "active",
        start,
        end
      );

      if (!updatedSubscription) {
        console.error("Failed to create or update subscription");
        return NextResponse.json(
          { error: "Failed to create or update subscription" },
          { status: 500 }
        );
      }

      console.log(`Updating points for user ${userId}: +${pointsToAdd}`);
      await updateUserPoints(userId, pointsToAdd);

      console.log(`Successfully processed subscription for user ${userId}`);
    } catch (error: unknown) {
      const message =
            error instanceof Error ? error.message : "Unexpected error";
      console.error("Error processing subscription:", message);
      return NextResponse.json(
        { error: "Error processing subscription", details:message },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ received: true });
}      