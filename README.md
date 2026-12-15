# David — Designing Trust Calibration in Conversational AI

Standalone research demo by Farah Zainab. This public presentation explores confidence cues, AI answer explanations, and verification prompts in a conversational interface.


## Research question and design rationale

How can confidence cues, explanations and opportunities for verification help people judge when to rely on a conversational AI answer? The interface explores calibrated reliance rather than maximizing trust. Prepared scenarios make the interaction repeatable without pretending to evaluate a live model.

### Technical overview

React, TypeScript, Vite, Tailwind CSS and Lucide icons. GitHub Actions defines a Pages build and deployment workflow. The package scripts provide development and production builds; no automated test script is declared. This demonstration does not establish empirical effectiveness or accessibility conformance.


## What the visitor can try
- Choose a prepared scenario: climate, health, history, or subjective questions.
- Read a scripted AI answer, confidence indicator, rationale, and verification cue.
- Explore the design questions about uncertainty, explainability, and human judgment.
- Enter custom text to see a clearly unsupported-scenario response. **No live model is called.**

## Important interpretation
- This is a **research demonstration**, not a production chatbot.
- The displayed confidence values for prepared questions are illustrative UI content, **not measured model probabilities**.
- A typed prompt outside the prepared scenarios receives a boundary response with a 0% placeholder, not a fabricated randomized confidence score.
- The source file included three numerical study claims without a linked methodology. Those claims have been withheld from the public standalone interface pending verification of the original study report. Add published/verified findings and citations only once available.
- The original code is preserved in `src/components/DavidSection.tsx`, with targeted changes for the standalone experience and clearer demo boundaries.

## Run locally

```bash
npm install
npm run dev
npm run build
```

## Publish via GitHub Pages

1. Create a **public** GitHub repository named `david-ai-trust-calibration` (other names require updating the `base` property in `vite.config.ts`).
2. Upload the **contents** of this folder to the repository root, not the enclosing folder.
3. In repository **Settings → Pages**, choose **GitHub Actions** as the build source.
4. Open **Actions** to watch the `Publish David research demo` workflow.
5. Upon success, visit `https://farah-zainab.github.io/david-ai-trust-calibration/`.

GitHub Pages is free for public repositories on GitHub Free and does not use Netlify build credits.
