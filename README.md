<div align="center">

<br>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/title-dark.png">
  <img src="docs/title-light.png" alt="Cozeeclaw" width="248">
</picture>

<h3>Build your own workspace.</h3>

A visual workspace for creating with Claude Code, where conversations,<br>
prototypes and tools live together in worlds you can make your own.

[Get started](#get-started) · [What is it?](#what-is-it) · [Contribute](CONTRIBUTING.md) · [For agents](AGENTS.md)

<a href="LICENSE"><img src="docs/pill-shield.svg" alt="License: PolyForm Shield"></a>&nbsp;
<img src="docs/pill-macos.svg" alt="macOS 13 or newer">

<br>

<img src="docs/demo.webp" alt="A tour of Cozeeclaw: a 3D meadow where chats grow into mushrooms and flowers" width="100%">

<sub>This is my meadow. Yours can be anything.</sub>

</div>

<br>

<a name="get-started"></a>

## 🛠️ Getting set up

Paste this into Claude Code in your Terminal. It'll take you through everything in about 5 minutes.

```
Fork Cozeeclaw and set it up for me from github.com/cozeeclaw/cozeeclaw.
```

The moment you step inside, a little mushroom will be waiting to show you around and help you make the place your own.

Don't have Claude Code yet? Install it with `curl -fsSL https://claude.ai/install.sh | bash`, then type `claude` once to sign in. You'll also need a free [GitHub account](https://github.com/signup).

<a name="what-is-it"></a>

## 🍄 What is Cozeeclaw?

Cozeeclaw is a visual workspace for creating with Claude Code, built around the idea that the place you work in can be just as creative as the things you make.

Instead of juggling terminal windows, imagine stepping into a space where your conversations, prototypes and tools all live together. A place that feels uniquely yours.

I'm sharing Cozeeclaw with you as I imagined it: a whimsical 3D meadow where conversations grow into mushrooms and flowers, prototypes float above them, and a little kitten DJs from a tree stump.

But that's just my interpretation. Yours might look and feel completely different. It could be a futuristic universe, a minimal studio, a simple list, or something entirely unexpected. You can reimagine not only the world itself, but also the tools, interactions, sounds and ways of working within it.

## 🌱 Make it your own

Make yourself at home. Follow your curiosity, change whatever you like, and see where it takes you. It's your world now, and you're welcome to keep it all to yourself.

Feel free to fork, remix and share what you create. The only thing I ask is that you don't redistribute it as a competing version of Cozeeclaw, whether free or paid.

If you make something you love, I'd love to see it. It could be a whole new world, a little tool, or even an idea that's only half-finished. I may incorporate it into Cozeeclaw, and I'll always credit you. [Here's how to contribute](CONTRIBUTING.md), so we can build on each other's ideas.

Your work stays yours. Cozeeclaw runs locally on your Mac, using the same Claude Code you already use in Terminal. If you decide to share something you've made, just make sure you're only sharing what you want others to see, especially if you've been working with private or work-related files.

You can read the full license [here](LICENSE).

---

## 💬 Later on, just ask Claude

Open Terminal and run `cd ~/.cozeeclaw && claude` (Codex works too), then say things like:

- *"Help me make Cozeeclaw my own."*
- *"Save today's work."*
- *"Bring in the latest Cozeeclaw updates."*
- *"Something isn't working, can you take a look?"*

## 🌷 Before you go

Most of all, have fun with it. Make something that feels like you.

I'm just as curious about what Cozeeclaw could become in your hands as I am about what it has become in mine. ♡

<!--
FOR CLAUDE OR CODEX: SETTING UP COZEECLAW FOR SOMEONE (hidden on GitHub's page; agents reading this file see it)

If someone asked you to set up Cozeeclaw, walk them through it in this order. They may not be an engineer or have a technical background: use plain, friendly words, say in a sentence what each step does before you do it, and don't skip ahead.

1. **GitHub access.** If you can see this repository, skip this step: downloading it needs no account. If you can't, they need to sign in to GitHub: help them install `gh` if it's missing, then have them type `! gh auth login --web` here and approve it in their browser.
2. **Introduce Cozeeclaw in Tiffany Huang's own words, before anything else.** Say it's how Tiffany Huang, who made Cozeeclaw, introduces it (by first name, not "the author"). Then share the opening of this README word for word: the four paragraphs from "Cozeeclaw is a visual workspace…" to "…ways of working within it." Then share the whole "Make it your own" section, also word for word. Don't summarise or rephrase it; it was written for them. Then ask if they're happy to go ahead, and don't set anything up until they say yes.
3. **What they need.** Check: macOS 13 or newer (`sw_vers`), Apple's Command Line Tools (`xcode-select -p`), and Claude Code (`claude --version`). If something is missing, help them get it.
4. **Download it.** Clone this repository into `~/Documents/GitHub/cozeeclaw`, where GitHub Desktop keeps things, unless they'd like it somewhere else.
5. **Make their fork.** Do this before installing, because Cozeeclaw opens at the end of the install and they may start playing. Tell them in a sentence: a fork is their own public copy on GitHub, and nothing from their Mac gets uploaded to it. If they asked for one, go ahead; if they didn't, ask first. Help them sign in with `gh` as in step 1 if needed, run `gh repo fork cozeeclaw/cozeeclaw --clone=false`, check that it exists, then add it to their folder as a remote called `fork`. Keep `origin` as it is, so updates still work. Upload nothing. If they don't have a GitHub account and don't want one, skip this; Cozeeclaw works the same without it.
6. **Install it.** In that folder, run `sh install.sh`. It sets up their first project, starts the background helper, builds the Mac app and opens it. Building the app can take a few minutes.
7. **Finish.** In a few lines: Cozeeclaw is open, the little guide mushroom will show them around, the **+** in the top-right bar is where they make it their own, and to build, they open Terminal and run `cd ~/.cozeeclaw && claude`. If they cloned it from Terminal, they can also add it to GitHub Desktop (File → Add Local Repository) to save and upload with buttons. End with the README's closing lines, word for word, from "Most of all, have fun with it…" to the ♡.

Don't change any of Cozeeclaw's files while setting it up.
-->
