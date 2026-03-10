const comparisonSet = (day, week, year) => ({
  day_over_day: day,
  week_over_week: week,
  year_over_year: year,
});

const segment = (key, label, current, day, week, year, extra = {}) => ({
  key,
  label,
  current,
  previous: comparisonSet(day, week, year),
  ...extra,
});

export const mockDataset = {
  meta: {
    source: "mock",
    propertyId: "demo-property",
    generatedAt: "2026-03-10T10:30:00+09:00",
    periods: {
      current: {
        start: "2026-03-03",
        end: "2026-03-09",
      },
      day_over_day: {
        start: "2026-02-24",
        end: "2026-03-02",
      },
      week_over_week: {
        start: "2026-02-24",
        end: "2026-03-02",
      },
      year_over_year: {
        start: "2025-03-03",
        end: "2025-03-09",
      },
    },
  },
  summary: {
    current: {
      sessions: 1200,
      users: 980,
      conversions: 32,
      cvr: 0.0267,
    },
    previous: {
      day_over_day: {
        sessions: 2520,
        users: 1940,
        conversions: 76,
        cvr: 0.0302,
      },
      week_over_week: {
        sessions: 2440,
        users: 1830,
        conversions: 70,
        cvr: 0.0287,
      },
      year_over_year: {
        sessions: 1880,
        users: 1510,
        conversions: 54,
        cvr: 0.0287,
      },
    },
  },
  dimensions: {
    landing_page: [
      segment(
        "/guides/ga4-drop-diagnosis",
        "/guides/ga4-drop-diagnosis",
        { sessions: 140, users: 110, conversions: 4, cvr: 0.0286 },
        { sessions: 450, users: 325, conversions: 15, cvr: 0.0333 },
        { sessions: 380, users: 300, conversions: 12, cvr: 0.0316 },
        { sessions: 320, users: 255, conversions: 10, cvr: 0.0313 }
      ),
      segment(
        "/blog/seo/ga4-traffic-drops",
        "/blog/seo/ga4-traffic-drops",
        { sessions: 190, users: 160, conversions: 7, cvr: 0.0368 },
        { sessions: 410, users: 330, conversions: 17, cvr: 0.0415 },
        { sessions: 360, users: 300, conversions: 15, cvr: 0.0417 },
        { sessions: 290, users: 240, conversions: 12, cvr: 0.0414 }
      ),
      segment(
        "/templates/weekly-summary",
        "/templates/weekly-summary",
        { sessions: 85, users: 70, conversions: 3, cvr: 0.0353 },
        { sessions: 182, users: 145, conversions: 8, cvr: 0.044 },
        { sessions: 168, users: 132, conversions: 7, cvr: 0.0417 },
        { sessions: 120, users: 100, conversions: 4, cvr: 0.0333 }
      ),
    ],
    source_medium: [
      segment(
        "google / organic",
        "google / organic",
        { sessions: 260, users: 220, conversions: 10, cvr: 0.0385 },
        { sessions: 780, users: 620, conversions: 29, cvr: 0.0372 },
        { sessions: 690, users: 560, conversions: 24, cvr: 0.0348 },
        { sessions: 610, users: 500, conversions: 21, cvr: 0.0344 }
      ),
      segment(
        "newsletter / email",
        "newsletter / email",
        { sessions: 165, users: 130, conversions: 8, cvr: 0.0485 },
        { sessions: 150, users: 120, conversions: 7, cvr: 0.0467 },
        { sessions: 148, users: 118, conversions: 7, cvr: 0.0473 },
        { sessions: 142, users: 112, conversions: 6, cvr: 0.0423 }
      ),
      segment(
        "linkedin / referral",
        "linkedin / referral",
        { sessions: 70, users: 60, conversions: 2, cvr: 0.0286 },
        { sessions: 135, users: 108, conversions: 5, cvr: 0.037 },
        { sessions: 125, users: 100, conversions: 4, cvr: 0.032 },
        { sessions: 102, users: 84, conversions: 3, cvr: 0.0294 }
      ),
    ],
    device: [
      segment(
        "mobile",
        "Mobile",
        { sessions: 430, users: 350, conversions: 9, cvr: 0.0209 },
        { sessions: 1020, users: 780, conversions: 27, cvr: 0.0265 },
        { sessions: 970, users: 740, conversions: 24, cvr: 0.0247 },
        { sessions: 760, users: 610, conversions: 20, cvr: 0.0263 }
      ),
      segment(
        "desktop",
        "Desktop",
        { sessions: 610, users: 500, conversions: 20, cvr: 0.0328 },
        { sessions: 1030, users: 820, conversions: 33, cvr: 0.032 },
        { sessions: 1005, users: 790, conversions: 31, cvr: 0.0308 },
        { sessions: 840, users: 670, conversions: 25, cvr: 0.0298 }
      ),
      segment(
        "tablet",
        "Tablet",
        { sessions: 160, users: 130, conversions: 3, cvr: 0.0188 },
        { sessions: 470, users: 340, conversions: 16, cvr: 0.034 },
        { sessions: 465, users: 320, conversions: 15, cvr: 0.0323 },
        { sessions: 280, users: 230, conversions: 9, cvr: 0.0321 }
      ),
    ],
    country: [
      segment(
        "Japan",
        "Japan",
        { sessions: 300, users: 245, conversions: 10, cvr: 0.0333 },
        { sessions: 750, users: 560, conversions: 25, cvr: 0.0333 },
        { sessions: 710, users: 530, conversions: 22, cvr: 0.031 },
        { sessions: 500, users: 390, conversions: 16, cvr: 0.032 }
      ),
      segment(
        "United States",
        "United States",
        { sessions: 460, users: 380, conversions: 14, cvr: 0.0304 },
        { sessions: 920, users: 710, conversions: 28, cvr: 0.0304 },
        { sessions: 900, users: 690, conversions: 27, cvr: 0.03 },
        { sessions: 720, users: 570, conversions: 22, cvr: 0.0306 }
      ),
      segment(
        "Germany",
        "Germany",
        { sessions: 90, users: 74, conversions: 2, cvr: 0.0222 },
        { sessions: 230, users: 170, conversions: 6, cvr: 0.0261 },
        { sessions: 210, users: 158, conversions: 5, cvr: 0.0238 },
        { sessions: 150, users: 112, conversions: 4, cvr: 0.0267 }
      ),
    ],
    new_returning: [
      segment(
        "new",
        "New",
        { sessions: 520, users: 470, conversions: 12, cvr: 0.0231 },
        { sessions: 1280, users: 1100, conversions: 38, cvr: 0.0297 },
        { sessions: 1180, users: 1020, conversions: 35, cvr: 0.0297 },
        { sessions: 980, users: 850, conversions: 30, cvr: 0.0306 }
      ),
      segment(
        "returning",
        "Returning",
        { sessions: 680, users: 510, conversions: 20, cvr: 0.0294 },
        { sessions: 1240, users: 840, conversions: 38, cvr: 0.0306 },
        { sessions: 1260, users: 810, conversions: 35, cvr: 0.0278 },
        { sessions: 900, users: 660, conversions: 24, cvr: 0.0267 }
      ),
    ],
    campaign: [
      segment(
        "spring-launch",
        "spring-launch",
        { sessions: 95, users: 82, conversions: 4, cvr: 0.0421 },
        { sessions: 265, users: 210, conversions: 11, cvr: 0.0415 },
        { sessions: 240, users: 188, conversions: 9, cvr: 0.0375 },
        { sessions: 210, users: 168, conversions: 8, cvr: 0.0381 }
      ),
      segment(
        "always-on-content",
        "always-on-content",
        { sessions: 330, users: 280, conversions: 9, cvr: 0.0273 },
        { sessions: 860, users: 690, conversions: 24, cvr: 0.0279 },
        { sessions: 770, users: 620, conversions: 22, cvr: 0.0286 },
        { sessions: 610, users: 500, conversions: 16, cvr: 0.0262 }
      ),
      segment(
        "newsletter-retention",
        "newsletter-retention",
        { sessions: 175, users: 140, conversions: 8, cvr: 0.0457 },
        { sessions: 180, users: 142, conversions: 8, cvr: 0.0444 },
        { sessions: 172, users: 136, conversions: 7, cvr: 0.0407 },
        { sessions: 150, users: 120, conversions: 6, cvr: 0.04 }
      ),
    ],
    default_channel_group: [
      segment(
        "Organic Search",
        "Organic Search",
        { sessions: 310, users: 258, conversions: 12, cvr: 0.0387 },
        { sessions: 890, users: 700, conversions: 31, cvr: 0.0348 },
        { sessions: 810, users: 650, conversions: 27, cvr: 0.0333 },
        { sessions: 720, users: 590, conversions: 24, cvr: 0.0333 }
      ),
      segment(
        "Email",
        "Email",
        { sessions: 170, users: 134, conversions: 8, cvr: 0.0471 },
        { sessions: 160, users: 126, conversions: 7, cvr: 0.0438 },
        { sessions: 158, users: 124, conversions: 7, cvr: 0.0443 },
        { sessions: 149, users: 118, conversions: 6, cvr: 0.0403 }
      ),
      segment(
        "Referral",
        "Referral",
        { sessions: 120, users: 100, conversions: 3, cvr: 0.025 },
        { sessions: 250, users: 195, conversions: 8, cvr: 0.032 },
        { sessions: 240, users: 188, conversions: 7, cvr: 0.0292 },
        { sessions: 195, users: 150, conversions: 5, cvr: 0.0256 }
      ),
    ],
    content_group: [
      segment(
        "GA4 Guides",
        "GA4 Guides",
        { sessions: 260, users: 220, conversions: 7, cvr: 0.0269 },
        { sessions: 730, users: 560, conversions: 22, cvr: 0.0301 },
        { sessions: 650, users: 510, conversions: 19, cvr: 0.0292 },
        { sessions: 590, users: 470, conversions: 17, cvr: 0.0288 }
      ),
      segment(
        "SEO Content",
        "SEO Content",
        { sessions: 210, users: 170, conversions: 6, cvr: 0.0286 },
        { sessions: 430, users: 335, conversions: 14, cvr: 0.0326 },
        { sessions: 400, users: 314, conversions: 12, cvr: 0.03 },
        { sessions: 325, users: 260, conversions: 10, cvr: 0.0308 }
      ),
      segment(
        "Templates",
        "Templates",
        { sessions: 120, users: 96, conversions: 5, cvr: 0.0417 },
        { sessions: 255, users: 198, conversions: 10, cvr: 0.0392 },
        { sessions: 240, users: 185, conversions: 10, cvr: 0.0417 },
        { sessions: 188, users: 148, conversions: 7, cvr: 0.0372 }
      ),
    ],
  },
  granularities: {
    page_path: [
      segment(
        "/guides/ga4-drop-diagnosis",
        "/guides/ga4-drop-diagnosis",
        { sessions: 140, users: 110, conversions: 4, cvr: 0.0286 },
        { sessions: 450, users: 325, conversions: 15, cvr: 0.0333 },
        { sessions: 380, users: 300, conversions: 12, cvr: 0.0316 },
        { sessions: 320, users: 255, conversions: 10, cvr: 0.0313 },
        {
          articleGroup: "GA4 Guides",
          directory: "/guides",
          drivers: ["google / organic", "Mobile", "Japan"],
        }
      ),
      segment(
        "/blog/seo/ga4-traffic-drops",
        "/blog/seo/ga4-traffic-drops",
        { sessions: 190, users: 160, conversions: 7, cvr: 0.0368 },
        { sessions: 410, users: 330, conversions: 17, cvr: 0.0415 },
        { sessions: 360, users: 300, conversions: 15, cvr: 0.0417 },
        { sessions: 290, users: 240, conversions: 12, cvr: 0.0414 },
        {
          articleGroup: "SEO Content",
          directory: "/blog/seo",
          drivers: ["Organic Search", "Desktop", "United States"],
        }
      ),
      segment(
        "/templates/weekly-summary",
        "/templates/weekly-summary",
        { sessions: 85, users: 70, conversions: 3, cvr: 0.0353 },
        { sessions: 182, users: 145, conversions: 8, cvr: 0.044 },
        { sessions: 168, users: 132, conversions: 7, cvr: 0.0417 },
        { sessions: 120, users: 100, conversions: 4, cvr: 0.0333 },
        {
          articleGroup: "Templates",
          directory: "/templates",
          drivers: ["spring-launch", "Tablet", "Japan"],
        }
      ),
      segment(
        "/compare/ga4-vs-search-console",
        "/compare/ga4-vs-search-console",
        { sessions: 60, users: 48, conversions: 1, cvr: 0.0167 },
        { sessions: 155, users: 120, conversions: 5, cvr: 0.0323 },
        { sessions: 140, users: 110, conversions: 4, cvr: 0.0286 },
        { sessions: 128, users: 104, conversions: 4, cvr: 0.0313 },
        {
          articleGroup: "GA4 Guides",
          directory: "/compare",
          drivers: ["google / organic", "Tablet", "Germany"],
        }
      ),
      segment(
        "/newsletter/retention-playbook",
        "/newsletter/retention-playbook",
        { sessions: 115, users: 88, conversions: 6, cvr: 0.0522 },
        { sessions: 118, users: 90, conversions: 5, cvr: 0.0424 },
        { sessions: 120, users: 92, conversions: 5, cvr: 0.0417 },
        { sessions: 100, users: 76, conversions: 4, cvr: 0.04 },
        {
          articleGroup: "Retention",
          directory: "/newsletter",
          drivers: ["newsletter / email", "Returning", "United States"],
        }
      ),
    ],
    article_group: [
      segment(
        "GA4 Guides",
        "GA4 Guides",
        { sessions: 260, users: 220, conversions: 7, cvr: 0.0269 },
        { sessions: 730, users: 560, conversions: 22, cvr: 0.0301 },
        { sessions: 650, users: 510, conversions: 19, cvr: 0.0292 },
        { sessions: 590, users: 470, conversions: 17, cvr: 0.0288 }
      ),
      segment(
        "SEO Content",
        "SEO Content",
        { sessions: 210, users: 170, conversions: 6, cvr: 0.0286 },
        { sessions: 430, users: 335, conversions: 14, cvr: 0.0326 },
        { sessions: 400, users: 314, conversions: 12, cvr: 0.03 },
        { sessions: 325, users: 260, conversions: 10, cvr: 0.0308 }
      ),
      segment(
        "Templates",
        "Templates",
        { sessions: 120, users: 96, conversions: 5, cvr: 0.0417 },
        { sessions: 255, users: 198, conversions: 10, cvr: 0.0392 },
        { sessions: 240, users: 185, conversions: 10, cvr: 0.0417 },
        { sessions: 188, users: 148, conversions: 7, cvr: 0.0372 }
      ),
    ],
    directory: [
      segment(
        "/guides",
        "/guides",
        { sessions: 215, users: 176, conversions: 6, cvr: 0.0279 },
        { sessions: 590, users: 460, conversions: 19, cvr: 0.0322 },
        { sessions: 540, users: 420, conversions: 17, cvr: 0.0315 },
        { sessions: 500, users: 390, conversions: 15, cvr: 0.03 }
      ),
      segment(
        "/blog/seo",
        "/blog/seo",
        { sessions: 210, users: 170, conversions: 6, cvr: 0.0286 },
        { sessions: 430, users: 335, conversions: 14, cvr: 0.0326 },
        { sessions: 400, users: 314, conversions: 12, cvr: 0.03 },
        { sessions: 325, users: 260, conversions: 10, cvr: 0.0308 }
      ),
      segment(
        "/templates",
        "/templates",
        { sessions: 120, users: 96, conversions: 5, cvr: 0.0417 },
        { sessions: 255, users: 198, conversions: 10, cvr: 0.0392 },
        { sessions: 240, users: 185, conversions: 10, cvr: 0.0417 },
        { sessions: 188, users: 148, conversions: 7, cvr: 0.0372 }
      ),
    ],
  },
};
