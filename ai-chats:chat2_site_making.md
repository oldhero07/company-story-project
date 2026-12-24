**You:**

data_analysis.md

create a workspace named company-story-project, here is details pasted by company.

# A company’s story

Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Saturday, 26 December at 11:59 pm India time.

## The task: tell a company’s story

Companies file forms every year, and the raw list is hard to read. Build a page that turns one made-up company’s filings into a story a business owner understands in a minute. It should:

* Show what happened to the company, year by year
* Show how revenue and profit changed
* Find the problems hidden in the data, and tell the reader how you handled them
* Make it work as well on a phone as on a laptop

[Download the filings (JSON)](https://careers.filesure.in/public/data/filings.json)

Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

Design counts as much as the code. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

* How clear and pleasant it is to use, the first time, with no instructions
* Layout, typography, spacing and colour
* How it looks and works on a phone as well as on a laptop
* What it shows when the input is empty, wrong, or very long

## What to send

1. Live link to the page. It must open for anyone, without signing in.
2. Code repository. A public GitHub link, with all your code pushed.
3. Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats. For Claude Code, Cursor or another editor, export the chat history, put the files in your repository and link to that folder.
4. A video, 10 minutes or less, with your screen, face and voice. Show the page working, explain one design decision you are proud of, walk through the code, and show at least one place the AI got something wrong and how you caught it.

Without the AI chats and the video, the project is not reviewed.

## The next round: live, with your AI tools

If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.

## What we look at

* Does it work? We know every problem we put in the data. We’ll check which ones you found.
* Is it well designed? Would a first-time visitor understand it and enjoy it?
* How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
* Do you understand what you built? Can you explain it simply?

data analysis is done, help me move towards preparing other things for github

* * *

**ChatGPT:**

I’ll use the Cloud environment skill to check the workspace, then review your analysis and set up company-story-project for GitHub. I’ll keep publication and submission separate from the local work.

* * *

**ChatGPT:**

Can you attach the original filings.json? The company download returned HTTP 403. I can build from your analysis now, but need the JSON to verify all 19 source rows. 6:41 AM

* * *

**ChatGPT:**

I found the nine financial years and filing timeline in your analysis. I’ll use them for the first version and label the source clearly. The page will keep the missing year visible and flag the uncertain 2023–24 figures wherever they affect comparisons.

* * *

**You:**

Can you attach the original filings.json? The company download returned HTTP 403. I can build from your analysis now, but need the JSON to verify all 19 source rows.

yes, and i have a notebook file to attach and ai-chats folder also

* * *

**ChatGPT:**

Please attach filings.json, the notebook, and ai-chats as a ZIP or individual files. I’ll keep the notebook and chats outside the published site folder. The current checkout is ai-study, so I’ll also prepare a standalone project archive that excludes your other work.

* * *

**ChatGPT:**

The page layout is in place. I’m wiring up the revenue and profit chart so selecting a year shows its figures and filing ID. The timeline will use filing dates, which keeps the January 2021 filing from filling the gap in FY 2020–21.

* * *

**ChatGPT:**

The first version now runs from a structured copy of your analysis. I’ll test the calculations and check the layout at phone and laptop widths, including how the page handles missing or malformed data.

* * *

**ChatGPT:**

Six automated tests passed, and Chromium checks passed at four widths from 320 to 1280 pixels. I also caught a problem in my first version. The headline had fixed amounts that could disagree with the chart after a data change. It now reads from the same figures as the chart, and I’ll verify that with a changed input.

* * *

**You:**

data_analysis.md

filings.json

chat1_data_analysis.md

[https://github.com/oldhero07/company-story-project](https://github.com/oldhero07/company-story-project)

* * *

**ChatGPT:**

The linked GitHub repository is public. Your request was to prepare the project, so I need your approval before making files public. What should I publish there? 6:46 AM

* * *

**ChatGPT:**

I received the filings, analysis, and first chat export. The notebook wasn’t among the uploads. I’ll connect the chart directly to the original JSON and test the duplicate, revision, and loan dates against those records. I also confirmed that your linked GitHub repository is public.

* * *

**You:**

The linked GitHub repository is public. Your request was to prepare the project, so I need your approval before making files public. What should I publish there?

local for now for review, but prepare to publish

* * *

**ChatGPT:**

I’ll keep everything local. All eight tests passed against the uploaded filings, including the 19-to-18 record reconciliation and the 204-day loan discrepancy. I’ll update the release instructions for your existing repository and package the files for review.

* * *

**ChatGPT:**

Created **company-story-project** and prepared it for GitHub publication. Everything remains local for your review. Nothing has been pushed or published.

Download the complete project ZIP (./company-story-project.zip)

### Website preview

View mobile preview (/workspace/oldhero07/ai-study/company-story-project/previews/mobile.png)

### What's ready

| Component | Status |
| --- | --- |
| Responsive website | ✅ Complete |
| Interactive revenue and profit charts | ✅ Complete |
| Filing timeline and anomaly explanations | ✅ Complete |
| Original JSON and analysis | ✅ Included |
| First AI chat export | ✅ Included unchanged |
| Automated tests | ✅ 8 passed |
| README and GitHub Pages workflow | ✅ Prepared |
| Analysis notebook | ⏳ Awaiting upload |
| Remaining AI chats and video | ⏳ Pending |

### Review these files

* Project workspace (/workspace/oldhero07/ai-study/company-story-project)
* README (/workspace/oldhero07/ai-study/company-story-project/README.md)
* Submission checklist and video outline (/workspace/oldhero07/ai-study/company-story-project/SUBMISSION.md)

I used plain HTML, CSS and JavaScript to keep the project easy to understand, explain and modify during your live interview.

Your [GitHub repository](https://github.com/oldhero07/company-story-project) is confirmed public and currently empty.

**Next step:** Upload your .ipynb notebook so we can integrate it, verify its calculations and finish the repository review before publishing.

* * *

**You:**

company_data_analysis.ipynb

we are going to present it to ca, lawers and business owners, we can start with simple story presentation from our current data as also mentioned in notebook, update our website  
and is it possible we can take inspiration from best design websites like this [https://dribbble.com/shots/25980595-Fianance-Landing-Page?utm_source=Clipboard_Shot&utm_campaign=ghulaam-rasool&utm_content=Fianance%20Landing%20Page&utm_medium=Social_Share&utm_source=Clipboard_Shot&utm_campaign=ghulaam-rasool&utm_content=Fianance%20Landing%20Page&utm_medium=Social_Share](https://dribbble.com/shots/25980595-Fianance-Landing-Page?utm_source=Clipboard_Shot&utm_campaign=ghulaam-rasool&utm_content=Fianance%20Landing%20Page&utm_medium=Social_Share&utm_source=Clipboard_Shot&utm_campaign=ghulaam-rasool&utm_content=Fianance%20Landing%20Page&utm_medium=Social_Share)

* * *

**ChatGPT:**

Yes. I’ll review the notebook and the Dribbble reference, then update the local site so readers can follow the company’s story before digging into the numbers.

* * *

**ChatGPT:**

The notebook passed all its checks, and its embedded data matches the website’s JSON. Dribbble returned HTTP 403, so I couldn’t see the specific design. I’ll use an original finance-style layout with a short opening story, three turning points, and links to the supporting filings.

* * *

**You:**

0bf5f0f56389a5cbfec06fcda2c70c52.mp4

i mean start with story video type scrolling we can creaet using some plugin and best data visualisation, remake site

* * *

**ChatGPT:**

I’ll use the video-understanding skill to study the reference, then remake the opening as a scroll-driven story. I’ll keep the financials and filings easy to reach for anyone who wants to check a figure.

* * *

**ChatGPT:**

The clip opens with a split-screen image, then uses soft green transitions and animated charts. I’ll adapt that pacing for Tarangini. Readers will be able to scroll through the chapters, press Play for a hands-free presentation, or jump straight to the financials.

* * *

**ChatGPT:**

The five chapters now run from incorporation through the ₹1 crore profit milestone. I’ll check the transitions and chart labels on desktop and mobile, especially the missing year and the possible unit error.

* * *

**ChatGPT:**

I caught a chart label wrapping one digit per line in the recorded preview and fixed it. The layout checks passed at six screen sizes. On short landscape screens, the chapters stack so the controls don’t cover the story. I’ll record a fresh preview and check the result.

* * *

**ChatGPT:**

The new recording shows the corrected labels and all five chapters. I’ll also package a standalone HTML version so you can open the interactive site directly in a browser without starting a server.

* * *

**ChatGPT:**

I’ve remade the website as an **interactive, scroll-driven company story**, inspired by your uploaded video.

Watch the 25-second preview (/workspace/oldhero07/ai-study/company-story-preview.mp4) · Open the interactive website (/workspace/oldhero07/ai-study/company-story-project/company-story.html)

### The storytelling experience

* **Chapter 1:** Introducing Tarangini Packaging.
* **Chapter 2:** Early growth and first profit.
* **Chapter 3:** Financial losses and missing accounts.
* **Chapter 4:** Recovery and revised financial statements.
* **Chapter 5:** The ₹1 crore profit milestone and questionable reporting units.

Readers can scroll, use chapter controls, or press **Play story** for an automatic presentation.

The design uses cinematic imagery, green gradients, editorial typography and animated financial charts. Detailed filings and data-quality explanations remain available for CAs and lawyers.

### Project files

* Download the complete updated project (/workspace/oldhero07/ai-study/company-story-project.zip)
* Mobile preview (/workspace/oldhero07/ai-study/company-story-project/previews/mobile.png)
* Financial dashboard (/workspace/oldhero07/ai-study/company-story-project/previews/financials.png)

Your notebook is included and its analysis passed validation. All eight automated tests passed, along with responsive layout checks at six screen sizes.

**Everything remains local for your review.** Nothing has been published to GitHub.

* * *

**You:**

using framework in our reel-studio project can we make animated videos explaining the story and add on to our website on play story, i didn't like just a simple photo, add github link also somewhere and one special for data-analysis notebook and md file, and we need live link for presentation any type of presentation

* * *

**ChatGPT:**

I’ll check how reel-studio renders video, then use that approach for the story player and add links to GitHub, the notebook, and the analysis. I’ll also check which live presentation options are available.

* * *

**ChatGPT:**

You previously asked to keep GitHub local for review. For the live presentation, may I publish the site, video, notebook, analysis and project code to oldhero07/company-story-project and enable GitHub Pages? I’ll exclude chats and private Reel Studio files. 7:09 AM

* * *

**ChatGPT:**

Reel Studio uses a question, a visual demonstration, and a reveal. I’ll build the film around why the apparent jump in sales is misleading, then show the two-year comparison. I’ll use the audio-generation skill for narration and include captions.

* * *

**You:**

You previously asked to keep GitHub local for review. For the live presentation, may I publish the site, video, notebook, analysis and project code to oldhero07/company-story-project and enable GitHub Pages? I’ll exclude chats and private Reel Studio files.

wait till our presentation/site ready like use video and it scrolls with frames in website that i mean

* * *

**ChatGPT:**

I’ll hold off on publishing. I understand the interaction now. Scrolling should move the film frame by frame, including in reverse. Play Story will run the same film with narration, and scrolling again will return control to the reader.

* * *

**ChatGPT:**

The 60-second narration is ready. I’ve built 12 animated scenes, including the revised accounts and a comparison that leaves the questionable year visible before moving to the two endpoints. I’m now connecting the video’s playback time to scroll position.

* * *

**ChatGPT:**

The browser test caught a playback issue. While the film was running, it could override a manual scroll. I’ll fix that handoff and add support for seeking directly to a video segment. I’ll also keep the notebook and report readable in the browser, with separate downloads for the originals.

* * *

**ChatGPT:**

The scroll-controlled film and site are ready. This environment has no private live preview, and you asked me to wait until the site was ready. May I now publish the site, source, film, notebook and analysis to your public GitHub repo and enable Pages? Chats and private Reel Studio files will stay out. 7:18 AM

* * *

**ChatGPT:**

The site now passes forward and reverse scrubbing tests at six screen sizes. You can open the standalone presentation or watch the narrated film. The private preview service is unavailable here, so I’ve kept publication on hold.

* * *

**You:**

The scroll-controlled film and site are ready. This environment has no private live preview, and you asked me to wait until the site was ready. May I now publish the site, source, film, notebook and analysis to your public GitHub repo and enable Pages? Chats and private Reel Studio files will stay out.

Yes, publish and verify the live link

* * *

**ChatGPT:**

I’ll publish the approved files to oldhero07/company-story-project and enable GitHub Pages. I’ll leave out the chats and private Reel Studio files, then check the public page, video playback, and research links.

* * *

**ChatGPT:**

The public GitHub push succeeded. GitHub denied the integration permission to enable Pages, so I’ll use the Sites skill to check whether I can publish and verify the same presentation there.

* * *

**ChatGPT:**

The site is uploaded to Sites with public access enabled. I’ll check the deployment result and confirm which URL you can share. The GitHub repository is public, and its tests passed.

* * *

**ChatGPT:**

Sites reports the [presentation](https://tarangini-company-story.solarturtle256.chatgpt.site) is active and public. This environment’s network blocked a separate signed-out check, so I can confirm the deployment and access setting, but not external playback. I’ll add the live link to GitHub and make Pages deployment manual so routine tests don’t fail while Pages is disabled.

* * *

**ChatGPT:**

**Your animated company story is live!**

* [Live presentation](https://tarangini-company-story.solarturtle256.chatgpt.site)
* [Public GitHub repository](https://github.com/oldhero07/company-story-project)
* Watch the 60-second animated film (/workspace/oldhero07/ai-study/company-story-project/site/story.mp4)

### What's new

* Original animations inspired by your Reel Studio framework.
* AI narration with synchronized captions.
* Scroll forward or backward to control video frames.
* Play, pause, mute and fullscreen controls.
* Dedicated [analysis notebook](https://tarangini-company-story.solarturtle256.chatgpt.site/research/notebook.html) and [research report](https://tarangini-company-story.solarturtle256.chatgpt.site/research/analysis.html).

All 10 automated tests passed. GitHub Actions also passed.

**Hosting note:** GitHub denied permission to enable Pages, so I published through ChatGPT Sites. The deployment is confirmed active and public. Independent signed-out playback verification was blocked by this environment's network.

Your private Reel Studio files and AI chats remain unpublished.

Tarangini Packaging • Company storyVisible to everyone

Share

* * *

**You:**

yes good, but can you add one image at last of video, scroll for more type something

* * *

**ChatGPT:**

I’ll add a closing frame that invites viewers to scroll into the financials, then update the live site and GitHub copy.

* * *

**ChatGPT:**

The film now ends with a three-second “Scroll for more” card. I verified on phone and desktop layouts that tapping the card takes viewers directly to the financials. I’ll publish the update now.

* * *

**ChatGPT:**

Added a **“Scroll for more ↓”** closing image to the video. It stays visible after playback and takes viewers directly to the financials when tapped.

[View the updated live website](https://tarangini-company-story.solarturtle256.chatgpt.site)

Published successfully and pushed to GitHub. Tested on mobile and desktop layouts.

Tarangini Packaging • Company storyVisible to everyone

Share

* * *

**You:**

also in the video we didn't mentioned change in directors please take care of that in site

* * *

**ChatGPT:**

I’ll check the director filings and add the change to the site’s main story alongside the relevant part of the video.

* * *

**ChatGPT:**

Filings S1130 and S1131 record Arvind Rao leaving and Farah Khan joining the board. I’ll show both names in the film and the 2019–21 chapter, with 2 December 2020 labeled as the filing date.

* * *

**ChatGPT:**

Updated the [live website](https://tarangini-company-story.solarturtle256.chatgpt.site) and GitHub repository.

At **00:30 in the video**, a new animated scene shows both director filings dated 2 December 2020.

* **Arvind Rao** — Left the board (S1130)
* **Farah Khan** — Joined the board (S1131)

The change also appears in the story chapter and filing timeline. The existing narration remains unchanged.

All tests passed, and the update is live.

Tarangini Packaging • Company storyVisible to everyone

Share