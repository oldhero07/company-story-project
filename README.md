# Tarangini Packaging Private Limited

[Watch the live presentation](https://tarangini-company-story.solarturtle256.chatgpt.site) · [Play the MP4](https://tarangini-company-story.solarturtle256.chatgpt.site/story.mp4)

A single-page story of a fictional Indian company, from its 2016 incorporation through its 2025 filings. Scroll forward or backward through a 63-second captioned film, or choose Play story to hear the narration. Below the story, select any financial year, compare coverage and inspect the evidence in the filing timeline.

[Film storyboard](previews/film.jpg) · [Notebook](notebooks/company_data_analysis.ipynb) · [Desktop preview](previews/desktop.png) · [Mobile preview](previews/mobile.png) · [Chapter preview](previews/chapter.png) · [Financials](previews/financials.png) · [Analysis](data_analysis.md)

## Run locally

From the project root, run `node serve.mjs` and open [localhost](http://localhost:3000). The local server supports byte ranges for video seeking. No build step or package installation is needed.

For an offline copy, run `node preview.mjs` and open `company-story.html`. Regenerate it after changes.

Run `node --test` with Node 22 or later for calculation and data checks.

## How it works

- [filings.json](site/data/filings.json) preserves the 19 original synthetic records from [FileSure](https://careers.filesure.in/public/data/filings.json). The chart and headline amounts load directly from this file.
- [model.mjs](site/model.mjs) normalizes dates, checks duplicate IDs, converts amounts to lakhs, selects the documented revision, leaves a gap for FY 2020–21 and calculates margins and consecutive-year changes.
- [story.json](site/story.json) contains the editorial timeline and explanations based on [the analysis](data_analysis.md). These are specific to this company and period. Review the copy whenever the source changes.
- [app.js](site/app.js) presents fiscal years by ending year, with a separate filing-date timeline. It compares FY 2022–23 and FY 2024–25 directly because the intervening year's unit is uncertain. The chart keeps the reported values.
- [presentation.js](site/presentation.js) maps scroll distance to video time. During playback the video controls the page. Scrolling pauses narration and lets the reader move to a particular frame. The opening conveyor loop respects reduced motion.
- [render.py](film/render.py) draws 12 timed scenes and a closing card in Python, with captions and an AI-generated English narration track. The film is a snapshot of the supplied filings. Review the script and render it again if the source changes.
- The [notebook](notebooks/company_data_analysis.ipynb) uses a snapshot of the original filings and includes its own assertions. Its Python dependencies are NumPy, pandas, matplotlib and IPython.

The tests reconcile the 19 records to 18 distinct IDs and check their filing years against the timeline. They also cover the loan date discrepancy, unit conversions, missing data, conflicts, revisions and the two-year growth rate.

## Rebuild the film

The site ships with all media. To regenerate the assets on Linux, install Python with Pillow 11 or later and NumPy, FFmpeg with libx264, and DejaVu fonts. From the repository root run

```sh
python3 film/render.py --proof
python3 film/render.py
ffmpeg -y -i site/story.mp4 -t 5 -an -vf 'crop=900:680:0:0,scale=720:-2' -crf 22 -movflags +faststart site/conveyor.mp4
```

The report and notebook have HTML reading copies under `site/research` generated with Pandoc. Refresh them and the original downloads when editing the analysis.

## Hosting

The public presentation is hosted on ChatGPT Sites. Changes to this repository do not update that deployment automatically. The [workflow](.github/workflows/pages.yml) tests pushes and pull requests. To deploy an additional copy on GitHub Pages, select GitHub Actions as the Pages source and run the workflow manually on `main`. Only `site/` is deployed.
