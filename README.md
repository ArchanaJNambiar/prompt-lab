# PromptLab: AI Prompt Optimizer & System Evaluator
**PromptLab** is a premium, local-first engineering workbench designed for AI developers to systematically optimize, benchmark, and evaluate system instructions and LLM prompts. 
Developed as a capstone project for the **Google Kaggle 5-Day AI Agents Intensive Course**, this single-page web workbench runs entirely in the browser with zero external dependencies.
---
## 📖 Table of Contents
* [Key Features](#-key-features)
* [Visual Aesthetic](#-visual-aesthetic)
* [File Structure](#-file-structure)
* [Getting Started](#-getting-started)
* [How to Use](#-how-to-use)
* [Submission Tracks](#-submission-tracks)
---
## ⚡ Key Features
* 🛠️ **Prompt Architect & AI Refiner**: Refines standard prompts into robust system instructions (utilizing XML tags, schemas, and few-shot formatting rules) powered by `gemini-2.5-flash`.
* 🧪 **Benchmark Test Suite**: Allows developers to construct regression test suites with inputs and expected outputs to verify prompt stability across edge cases.
* ⚖️ **LLM-as-a-Judge Evaluator**: Executes test cases side-by-side using both base and optimized prompts, grading them dynamically on **Relevance**, **Clarity**, and **Conciseness** (on a decimal scale of 1.0 to 5.0).
* 🗂️ **Prompt Version Control**: Logs manual checkpoints and automatic backups (`Auto-Opt`, `Auto-Eval`) in a persistent local history stack (up to 10 versions), permitting one-click restores.
* 📈 **Interactive Benchmarks**: Displays response comparisons side-by-side and visualizes average evaluations in an outlines-filled SVG bar chart resembling architectural blueprints.
* 🔑 **Dual-Mode execution**: Syncs your Google AI Studio API key via secure browser cache (shared with the Task Catalyst companion app) or falls back to an interactive sandbox simulator for instant testing.
---
## 🎨 Visual Aesthetic
PromptLab features a custom **Archival Dark Editorial** layout:
* **Tactile Canvas**: A dark charcoal workspace backdrop (`#121110`) styled with a subtle print-shop grid texture.
* **Obsidian Sheet Panels**: Panels and card interfaces resemble stacked cards of heavy obsidian paper (`#1c1a18`) with deep card borders.
* **Alabaster Inks**: Clean typography printed in soft alabaster cream (`#eae6df`) and silver gray (`#8e877e`).
* **Vibrant Archival Accents**: High-contrast, silk-screened ink accent swatches (Crimson, Prussian Indigo, Terracotta, Sage Green, and Plum) configured directly from the settings menu.
* **Filing-Card Tabs**: A left-aligned tabbed navigation system that eliminates screen congestion, sliding between workspaces with clean layout transitions.
---
## 📂 File Structure
* 📄 **`index.html`**: Structured semantic markup defining the tab sections, input fields, test case manager, split scorecard blocks, and modal overlays.
* 🎨 **`styles.css`**: Defines typography rules (Playfair Display and Lora), the warm charcoal grid design system, flat button stamp effects, and responsiveness rules.
* ⚙️ **`app.js`**: Controls the local state engine, version history stack, audio synthesizers, Gemini API communications, and SVG chart animations.
---
## 🚀 Getting Started
PromptLab requires no local servers, package managers, or build setups. 
1. Download or clone this repository.
2. Double-click **`index.html`** to launch the workbench in any web browser.
3. (Optional) Click the **Gear Icon** in the top right to paste your Google AI Studio API Key and unlock live Gemini evaluations.
---
## 🛠️ How to Use
1. **Write Prompts**: Input your role rules in the *System Context* and write your query in *Base Prompt*.
2. **Optimize**: Click **Optimize Prompt** to let the AI refiner structure your prompt.
3. **Build Benchmarks**: Go to the **Test Suite** tab and add representative inputs and expected outputs.
4. **Evaluate**: Click **Run Eval Suite** in the header. PromptLab automatically switches to the **Evaluation Metrics** tab to present side-by-side responses, scorecard ratings, and performance charts.
5. **Revert Checkpoints**: Review the **Version History** list under the editors and click **Restore** to jump back to any previous prompt state.
