import { machineHeaders, SITE_URL, SITE_NAME } from '@/lib/machine-content';

export const revalidate = 3600;

// Mirrors the facts on /about. Kept as prose here (rather than parsed from the
// page) because the About page is presentational JSX, not CMS content — but the
// claims must stay in sync with what the page actually says.
const ABOUT_MARKDOWN = `---
title: "About ${SITE_NAME}"
canonical: "${SITE_URL}/about"
---

# About ${SITE_NAME}

${SITE_NAME} is an independent media and education platform documenting Bitcoin
adoption, innovation, and impact across the African continent.

We are not an exchange, and we do not sell tokens. We tell Africa's Bitcoin story
through journalism, podcasts, education, and community reporting.

## Mission

To accelerate Bitcoin adoption in Africa through education, community empowerment,
grassroots initiatives, and storytelling — all aimed at making Bitcoin practical
for everyday Africans.

## Vision

To build a financially empowered Africa where individuals, families, and communities
understand Bitcoin, use Bitcoin, and benefit from its freedom, transparency, and
opportunity.

## What we do

- **Education** — Practical Bitcoin training for schools, youth, merchants, and
  communities, helping people understand and use Bitcoin confidently.
- **Storytelling** — Real stories of Bitcoin adoption across Africa, highlighting
  the people, challenges, and progress in each community.
- **Community Development** — Supporting communities in building sustainable Bitcoin
  circular economies through merchant onboarding, local spending, and hands-on guidance.
- **Research and Insights** — Studying Bitcoin usage, community needs, and adoption
  patterns to guide our programs and share insights with the ecosystem.

## Milestones

- **2024** — Started teaching Bitcoin to local communities in Nigeria; did community
  outreach in Ikorodu, Lagos; reached our
  first 100 students; extended programs to Ghana, Kenya, and South Africa.
- **2025** — Built a network of 300+ community members; ran four online Bitcoin
  Diploma cohorts; hosted many meetups and other Bitcoin events; launched Bitcoin Ikorodu.
- **2026** — Published 100 stories; mapped 100+ African Bitcoin communities,
  companies, and builders in our directory; launched the Bitcoin Africa Story
  Podcast; ran Bitcoin Diploma cohorts 7 and 8; hosted more meetups, live education sessions and
  grassroots-focused X Spaces; Bitcoin Ikorodu grew to 6+ merchants; opened our stories and podcast
  under CC BY-SA 4.0.

## Independence

${SITE_NAME} is independent and volunteer-led. Funding comes from community
donations, documented publicly at ${SITE_URL}/donate.

## Reusing our work

Our original stories and podcast episodes are free to reuse under CC BY-SA 4.0
(https://creativecommons.org/licenses/by-sa/4.0/), with credit and a link back.
Details: ${SITE_URL}/terms#licence

---

Source: [${SITE_NAME}](${SITE_URL}/about)
`;

export async function GET() {
  return new Response(ABOUT_MARKDOWN, {
    headers: machineHeaders('text/markdown; charset=utf-8'),
  });
}
