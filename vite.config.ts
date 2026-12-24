import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        engAdultMain: resolve(__dirname, "eng-adult/main/index.html"),
        engAdultLp1: resolve(__dirname, "eng-adult/lp1/index.html"),
        engAdultLp1Tg: resolve(__dirname, "eng-adult/lp1-tg/index.html"),
        engAdultLpPains: resolve(__dirname, "eng-adult/lp_pains/index.html"),
        comboLeadMagnit: resolve(
          __dirname,
          "free-products/combo-lead-magnit/index.html",
        ),
        astroEnglish: resolve(
          __dirname,
          "free-products/astro-english/index.html",
        ),
        bloggerLp1: resolve(__dirname, "blogger/lp1/index.html"),
        engAdultLpJsAdult: resolve(
          __dirname,
          "eng-adult/lp-js-adult/index.html",
        ),
        engChildQuizBoV1: resolve(__dirname, "eng-child/quiz-bo-v1/index.html"),
        engChildQuizBoV1White: resolve(
          __dirname,
          "eng-child/quiz-bo-v1-white/index.html",
        ),
        engChildQuizBoV2: resolve(__dirname, "eng-child/quiz-bo-v2/index.html"),
        engChildLpJsChild: resolve(
          __dirname,
          "eng-child/lp-js-child/index.html",
        ),
        engAdultLpCheckUp: resolve(
          __dirname,
          "eng-adult/lp-check-up/index.html",
        ),
        engAdultLpCheckUpDark: resolve(
          __dirname,
          "eng-adult/lp-check-up-dark/index.html",
        ),
        engAdultLpReviews: resolve(
          __dirname,
          "eng-adult/lp-reviews/index.html",
        ),
        engAdultQuizPlan: resolve(
          __dirname,
          "eng-adult/quiz-plan/index.html",
        ),
        engAdultLp120Days: resolve(
          __dirname,
          "eng-adult/120-days/index.html",
        ),
        progQuizPlan: resolve(
          __dirname,
          "prog/quiz-plan/index.html",
        ),
        engChildQuizPlan: resolve(
          __dirname,
          "eng-child/quiz-plan/index.html",
        ),
        engAdultQuizPlanV2: resolve(
          __dirname,
          "eng-adult/quiz-plan-v2/index.html",
        ),
        engAdultMainCopy: resolve(
          __dirname,
          "eng-adult/main_page_copy/index.html",
        ),
        engAdultB2bUkrsib: resolve(
          __dirname,
          "eng-adult/b2b_ukrsib/index.html",
        ),
        engAdultB2bEvo: resolve(
          __dirname,
          "eng-adult/b2b_evo/index.html",
        ),
        engAdultB2bKyivstar: resolve(
          __dirname,
          "eng-adult/b2b_kyivstar/index.html",
        ),
        engAdultB2bMetinvest: resolve(
          __dirname,
          "eng-adult/b2b_metinvest/index.html",
        ),
        engAdultB2bBrsm: resolve(
          __dirname,
          "eng-adult/b2b_brsm/index.html",
        ),
        engAdultLpTest1: resolve(
          __dirname,
          "eng-adult/lp_test1/index.html",
        ),
        jobJusttech: resolve(__dirname, "job_justtech/index.html"),
        bloggerHalloween: resolve(__dirname, "blogger/halloween/index.html"),
        splitter: resolve(__dirname, "splitter/index.html"),
        creativeRadar: resolve(__dirname, "creative-radar/index.html"),
        resizer: resolve(__dirname, "resizer/index.html"),
        b2bCalc: resolve(__dirname, "b2b_calc/index.html"),
        engAdultBlackFriday: resolve(
          __dirname,
          "eng-adult/black-friday/index.html",
        ),
        engAdultBlackFriday50: resolve(
          __dirname,
          "eng-adult/black-friday-50/index.html",
        ),
        engAdultNewYear: resolve(
          __dirname,
          "eng-adult/new-year/index.html",
        ),
        engAdultNewYear3: resolve(
          __dirname,
          "eng-adult/new-year-3/index.html",
        ),
        engAdultPrivateClub: resolve(
          __dirname,
          "eng-adult/private-club/index.html",
        ),
        engAdultFluentCity: resolve(
          __dirname,
          "eng-adult/fluent-city/index.html",
        ),
        engAdultAdultsOffer: resolve(
          __dirname,
          "eng-adult/adults-offer/index.html",
        ),
        engAdultEmailWinter: resolve(
          __dirname,
          "eng-adult/email-winter/index.html",
        ),
        engChildSeason90: resolve(
          __dirname,
          "eng-child/season-90/index.html",
        ),
        engAdultBrainFitness: resolve(
          __dirname,
          "eng-adult/brain-fitness/index.html",
        ),
        engAdultNyWindows: resolve(
          __dirname,
          "eng-adult/ny-windows/index.html",
        ),
      },
    },
  },
});
// Force redeploy Tue Sep 22 12:38:00 +04 2026
// Trigger deploy
// Force redeploy Wed Apr 15 21:50:33 +04 2026
// Force redeploy Fri Apr 17 17:47:37 +04 2026
// Force redeploy Tue Jun 16 19:47:49 +04 2026
// Force redeploy Mon Jun 22 12:00:00 +04 2026
// Force redeploy Thu Aug 27 15:52:45 +04 2026
// Force redeploy Tue Sep 08 14:33:20 +04 2026
// Force redeploy Tue Sep 08 14:41:40 +04 2026
// Force redeploy Thu Sep 17 13:28:00 +04 2026
// Force redeploy Thu Sep 17 16:21:00 +04 2026
// Force redeploy Sun Sep 20 23:17:00 +04 2026
// Force redeploy Mon Sep 28 13:40:00 +04 2026 - job_justtech
// Force redeploy Mon Sep 28 13:53:00 +04 2026 - disable creatio deals for b2b_ukrsib
// Force redeploy Tue Sep 29 09:48:00 +04 2026 - update age range to 16-25 in job_justtech



