from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("tg", "0006_device_provisioning"),
    ]

    operations = [
        migrations.AddField(
            model_name="company",
            name="billing_meta",
            field=models.JSONField(
                blank=True,
                default=dict,
                help_text=(
                    "Stripe customer/subscription cache, invoice summaries for billing UI. "
                    "Updated by /api/billing/stripe-webhook/ when STRIPE_WEBHOOK_SECRET is set."
                ),
            ),
        ),
    ]
