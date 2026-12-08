# 🌱 Contributing to Cozeeclaw

I made a meadow. I'd love to see what you make.

Your copy of Cozeeclaw is yours, so change whatever you like. If you make something you love, here's how to submit it.

## What you can submit

| Type | For example | Good to know |
|---|---|---|
| 🌍 **Worlds** | A pixel pond, outer space, a tiny city | What I'm most excited to see! |
| 🐈 **Things for the meadow** | A bunny, a new flower, rain sounds | Keep it cozy and calm |
| 🛠️ **Tools** | A new way to organize chats | Keep it simple and easy to use |
| 🐛 **Fixes** | A button that doesn't work | Small fixes are easiest to add |

**Dreaming up something big, like an entirely new tool?** I'd love to see it! [Share it with me](https://github.com/cozeeclaw/cozeeclaw/issues/new?title=Idea%3A%20) at any stage, even if it's just an idea.

## How to submit

**1. Open Terminal and run:**

```
cd ~/.cozeeclaw && claude
```

**2. Paste this:**

```
Help me submit what I made to Cozeeclaw. Follow CONTRIBUTING.md.
```

**3. Pick one thing to submit.** Claude will separate it from your other changes and make sure it works.

**4. Say yes.** Claude will show you everything before it sends it to me as a pull request on GitHub.

## What happens next

I'll try it out and reply on GitHub. I might:

- **Add it** to Cozeeclaw and credit you
- **Ask for a few changes** first
- **Pass on it** if it's not quite the right fit, but it's still yours to keep

## Before you submit

- [ ] **It works.** You've tried it yourself.
- [ ] **It's just one thing.** Submit a world and a fix separately.
- [ ] **Nothing private is in it.** Leave out chats, project files and anything from your job.
- [ ] **It's yours to share.** You made the art, music and fonts, or have permission to use them.

## When you submit something

**You still own what you make, and I'll always credit you.** By submitting it, you're saying it's yours to share and letting me use, change and share it however I'd like as part of Cozeeclaw and anything it grows into, for free and for good.

## Need help?

Stuck, or found something broken? [Tell me here](https://github.com/cozeeclaw/cozeeclaw/issues/new).

Most of all, have fun with it. ♡

Tiffany

<!--
FOR CLAUDE OR CODEX: HELPING SOMEONE SUBMIT WHAT THEY MADE (hidden on GitHub's page)

Use plain, friendly words; they may not be an engineer or have a technical background. Never change or discard anything in their own copy while doing this.

Changes to how Cozeeclaw runs Claude on someone's Mac (`serve.py`, `guard.py`, `install.sh`) aren't being accepted right now. If that's what they want to submit, help them open a GitHub issue describing it instead.

1. Fetch `origin`, compare their copy with `origin/main` (including uncommitted files), list what they changed in plain words, and ask which ONE thing to submit.
2. Make a separate, fresh clone of github.com/cozeeclaw/cozeeclaw in a new folder, on a new branch named after the thing. Copy over only what that thing needs. A world is its folder in `cozeeclaw/worlds/` plus the four places in "Adding a world" in AGENTS.md. Don't copy `MY-CHANGES.md`.
3. Test it there on a spare port (`python3 serve.py 8610`), never by restarting the helper they're using. Check that Meadow still works too, and run `node tools/check.js`.
4. Do the "Before every upload" check in AGENTS.md. Look inside screenshots and other pictures too. Ask where any art, sound, font or model came from. Set the commit's author to their GitHub noreply address, so their real email isn't made public.
5. Show them the screenshot, the list of files, and the pull request's words. Also show them the "When you submit something" section word for word. Send nothing until they say yes to all of it, and say in the pull request that they agreed to it.
6. With `gh`, fork the repository to their account, push the branch to the fork, and open a pull request to `main`. Never push to `main`. Say what it adds, what else in Cozeeclaw it changes (ideally nothing), where the art and sounds came from, and how they'd like to be credited.
-->
