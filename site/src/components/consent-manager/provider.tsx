"use client";

import { type ReactNode } from "react";
import { ConsentManagerProvider, ConsentDialog } from "@c15t/nextjs";

import { CustomConsentBanner } from "./custom-consent-banner";

export function ConsentManagerClient({
  children,
}: {
  children: ReactNode;
}) {
  const overrideCountry = process.env.NEXT_PUBLIC_CONSENT_OVERRIDE_COUNTRY;
  const allowOverride =
    process.env.NODE_ENV !== "production" && Boolean(overrideCountry);

  return (
    <ConsentManagerProvider
      options={{
        mode: "hosted",
        backendURL: "/api/c15t",
        consentCategories: [
          "necessary",
          "functionality",
          "measurement",
          "marketing",
        ],
        i18n: {
          locale: "en",
          messages: {
            en: {
              consentTypes: {
                necessary: {
                  title: "Required",
                  description:
                    "Authentication and security cookies needed to sign in and use StatRelay.",
                },
                functionality: {
                  title: "Optional features",
                  description:
                    "Optional embedded content or convenience features. Theme and account preferences are stored with your user account, not in browser cookies.",
                },
                measurement: {
                  title: "Analytics",
                  description:
                    "Helps us understand how visitors use the site so we can improve it.",
                },
                marketing: {
                  title: "Advertising",
                  description:
                    "Used to deliver and measure ads when we run advertising or remarketing.",
                },
              },
            },
          },
        },
        ...(allowOverride && {
          overrides: { country: overrideCountry },
        }),
        theme: {
          slots: {
            consentBanner: {
              style: {
                right: 0,
                left: 'auto',
                alignItems: 'flex-end',
              },
            },
            consentBannerFooter: {
              style: {
                justifyContent: 'flex-end',
                alignItems: 'flex-end',
                flexDirection: 'row',
                gap: '0.75rem',
              },
            },
            consentBannerFooterSubGroup: {
              style: {
                justifyContent: 'flex-end',
                gap: '0.5rem',
                width: 'auto',
              },
            },
            consentWidgetFooter: {
              style: {
                justifyContent: 'flex-end',
                alignItems: 'flex-end',
                flexDirection: 'row',
                gap: '0.75rem',
              },
            },
            consentWidgetFooterSubGroup: {
              style: {
                justifyContent: 'flex-end',
                gap: '0.5rem',
                width: 'auto',
              },
            },
          },
        },
      }}
    >
      <CustomConsentBanner />
      <ConsentDialog hideBranding />
      {children}
    </ConsentManagerProvider>
  );
}
