<div align="center">
<h1>🌐 NextCommunity Developer Directory</h1>

[![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)
[![Built with Eleventy](https://img.shields.io/badge/Built%20with-Eleventy-black)](https://www.11ty.dev/)
[![Run JavaScript Everywhere](https://img.shields.io/badge/Run%20JavaScript%20Everywhere-yellow)](https://nodejs.org/en)
[![Built with Nunjucks](https://img.shields.io/badge/Built%20with-Nunjucks-darkgreen)](https://mozilla.github.io/nunjucks/)
[![Built with Tailwind CSS](https://img.shields.io/badge/Built%20with-Tailwind-blue)](https://tailwindcss.com/)

[![Super-Linter](https://github.com/NextCommunity/NextCommunity.github.io/actions/workflows/super-linter.yml/badge.svg?branch=main)](https://github.com/NextCommunity/NextCommunity.github.io/actions/workflows/super-linter.yml?query=branch%3Amain)
[![Audit hooks](https://github.com/NextCommunity/NextCommunity.github.io/actions/workflows/prek-audit.yml/badge.svg?branch=main)](https://github.com/NextCommunity/NextCommunity.github.io/actions/workflows/prek-audit.yml?query=branch%3Amain)
[![Manual hooks](https://github.com/NextCommunity/NextCommunity.github.io/actions/workflows/prek-manual.yml/badge.svg?branch=main)](https://github.com/NextCommunity/NextCommunity.github.io/actions/workflows/prek-manual.yml?query=branch%3Amain)
[![Standard hooks](https://github.com/NextCommunity/NextCommunity.github.io/actions/workflows/prek.yml/badge.svg?branch=main)](https://github.com/NextCommunity/NextCommunity.github.io/actions/workflows/prek.yml?query=branch%3Amain)
[![ls-lint](https://github.com/NextCommunity/NextCommunity.github.io/actions/workflows/ls-lint.yml/badge.svg?branch=main)](https://github.com/NextCommunity/NextCommunity.github.io/actions/workflows/ls-lint.yml?query=branch%3Amain)

[![Easter Eggs](https://img.shields.io/badge/Easter-Eggs-ff69b4?labelColor=9b59b6)](https://nextcommunity.github.io)

> A vibrant community directory showcasing open-source developers and software engineers from around the world.

**🔗 Live Site:** [https://nextcommunity.github.io](https://nextcommunity.github.io)

</div>

---

## 📋 Table of Contents

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [🎯 About the Project](#-about-the-project)
  - [🛠️ Tech Stack](#-tech-stack)
  - [✨ Features](#-features)
- [🚀 How to Add Yourself](#-how-to-add-yourself)
  - [Step 1: Fork the Repository](#step-1-fork-the-repository)
  - [Step 2: Clone Your Fork and Set Up Upstream](#step-2-clone-your-fork-and-set-up-upstream)
  - [Step 3: Create a Feature Branch](#step-3-create-a-feature-branch)
  - [Step 4: Create Your Profile File](#step-4-create-your-profile-file)
  - [Step 5: Fill In Your Details](#step-5-fill-in-your-details)
  - [Step 6: Test Locally (Optional but Recommended)](#step-6-test-locally-optional-but-recommended)
  - [Step 7: Commit Your Changes](#step-7-commit-your-changes)
  - [Step 8: Create a Pull Request](#step-8-create-a-pull-request)
  - [Step 9: Wait for Review ⏳](#step-9-wait-for-review-)
- [📝 YAML File Format](#-yaml-file-format)
  - [Required Fields](#required-fields)
  - [Optional Fields](#optional-fields)
  - [Field Guidelines](#field-guidelines)
  - [📚 Real Examples](#-real-examples)
- [💻 Local Development (Optional)](#-local-development-optional)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Build Commands](#build-commands)
  - [Quality Checks with prek](#quality-checks-with-prek)
  - [Project Structure](#project-structure)
- [🤝 Contribution Guidelines](#-contribution-guidelines)
  - [Code of Conduct](#code-of-conduct)
  - [PR Review Process](#pr-review-process)
  - [What Gets Approved?](#what-gets-approved)
  - [CI/CD Checks](#cicd-checks)
- [🔧 Troubleshooting & FAQ](#-troubleshooting--faq)
  - [Common Issues](#common-issues)
    - [❌ Build Fails: "Invalid YAML"](#-build-fails-invalid-yaml)
    - [❌ "GitHub username not found"](#-github-username-not-found)
    - [❌ My profile doesn't show up](#-my-profile-doesnt-show-up)
    - [❌ prek hooks fail](#-prek-hooks-fail)
  - [FAQ](#faq)
- [🔀 Git Workflow & Keeping in Sync](#-git-workflow--keeping-in-sync)
  - [The Golden Rules](#the-golden-rules)
  - [🛠️ Essential Git Commands for Contributors](#-essential-git-commands-for-contributors)
    - [1. `git remote` — Manage your remote connections](#1-git-remote--manage-your-remote-connections)
    - [2. `git fetch` — Download changes without merging](#2-git-fetch--download-changes-without-merging)
    - [3. `git pull` — Fetch and integrate in one step](#3-git-pull--fetch-and-integrate-in-one-step)
    - [4. `git checkout -b` — Create and switch to a feature branch](#4-git-checkout--b--create-and-switch-to-a-feature-branch)
    - [5. `git rebase` — Replay your commits on top of the latest upstream](#5-git-rebase--replay-your-commits-on-top-of-the-latest-upstream)
    - [6. `git stash` — Save work-in-progress without committing](#6-git-stash--save-work-in-progress-without-committing)
    - [7. `git log` — Explore commit history](#7-git-log--explore-commit-history)
  - [🔄 Full Day-to-Day Sync Workflow](#-full-day-to-day-sync-workflow)
- [🖥️ Contributing with GitHub CLI](#-contributing-with-github-cli)
  - [Step 1: Fork the Repository](#step-1-fork-the-repository-1)
  - [Step 2: Create a Feature Branch](#step-2-create-a-feature-branch)
  - [Step 3: Create Your Profile File](#step-3-create-your-profile-file)
  - [Step 4: Test Locally (Optional but Recommended)](#step-4-test-locally-optional-but-recommended)
  - [Step 5: Commit and Push](#step-5-commit-and-push)
  - [Step 6: Open a Pull Request with `gh`](#step-6-open-a-pull-request-with-gh)
  - [Step 7: Monitor CI and Respond to Feedback](#step-7-monitor-ci-and-respond-to-feedback)
- [📄 License](#-license)
  - [What this means](#what-this-means)
- [🙏 Acknowledgments](#-acknowledgments)
- [📞 Contact & Support](#-contact--support)

<!-- END doctoc -->

---

## 🎯 About the Project

NextCommunity is a static site directory built with Eleventy (11ty), JavaScript, Nunjucks and TailwindCSS.
NextCommunity celebrates the global developer community. Each developer gets their own profile page
showcasing their skills, bio, and social links.

### 🛠️ Tech Stack

- **Interactivity**: [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
- **Static Site Generator**: [Eleventy (11ty)](https://www.11ty.dev/)
- **Styling**: [TailwindCSS](https://tailwindcss.com/)
- **Templating**: [Nunjucks](https://mozilla.github.io/nunjucks/)
- **Data Format**: [JSON](https://www.json.org/json-en.html) / [YAML](https://yaml.org/)
- **Deployment**: [GitHub Pages](https://docs.github.com/en/pages)

### ✨ Features

- 🎲 Randomized display of developer profiles on build
- 🌓 Dark/Light/Random theme support
- 📱 Fully responsive design
- 🔍 Individual profile pages for each developer
- 🎨 Modern, premium UI with smooth animations

---

## 🚀 How to Add Yourself

Adding yourself to the directory is simple! Just follow these steps:

### Step 1: Fork the Repository

1. Click the **"Fork"** button at the top-right of this repository
2. This creates a copy of the repository under your GitHub account

### Step 2: Clone Your Fork and Set Up Upstream

```bash
# Clone your fork
git clone https://github.com/YOUR-USERNAME/NextCommunity.github.io.git
cd NextCommunity.github.io

# Add the original repo as "upstream" so you can sync future changes
git remote add upstream https://github.com/NextCommunity/NextCommunity.github.io.git

# Verify your remotes (you should see both origin and upstream)
git remote -v
```

Replace `YOUR-USERNAME` with your actual GitHub username.

### Step 3: Create a Feature Branch

**Never commit directly to `main`.** Always work on a dedicated feature branch:

```bash
# Make sure your local main is up to date first
git checkout main
git pull upstream main

# Create and switch to a new feature branch
git checkout -b my-feature-branch
```

Use a descriptive branch name that reflects your change, e.g. `add-jbampton` or `fix-yaml-typo`.

### Step 4: Create Your Profile File

1. Navigate to the `src/users/` directory
2. Create a new file named `your-github-username.yaml`
   - **Important**: Use your actual GitHub username in lowercase
   - Example: If your GitHub username is `JohnDoe`, create `johndoe.yaml`

### Step 5: Fill In Your Details

Copy the template below and customize it with your information:

```yaml
name: Your Full Name
github: your-github-username
website: https://yourwebsite.com
email: your.email@example.com
instagram: https://instagram.com/yourusername
twitter: https://twitter.com/yourhandle
linkedin: https://linkedin.com/in/yourprofile
country: Your Country
location: Your City
role: Your Professional Title
languages: JavaScript Python Go Rust
bio: |
  Write your professional bio here.
  You can use multiple lines.
  Share your experience, interests, and what you're passionate about.

  Add your skills, projects, or anything else you'd like to highlight!
```

> 💡 **Tip**: Check out existing files in `src/users/` for real examples!

### Step 6: Test Locally (Optional but Recommended)

```bash
# Install dependencies
bun install

# Start the development server
bun start
```

Visit `http://localhost:8080` to preview your profile before submitting.

### Step 7: Commit Your Changes

```bash
# Add your new file
git add src/users/your-github-username.yaml

# Commit with a descriptive message
git commit -m "Add [Your Name] to developer directory"

# Push your feature branch to your fork (NOT main!)
# Replace 'my-feature-branch' with the branch name you created in Step 3
git push origin my-feature-branch
```

### Step 8: Create a Pull Request

1. Go to your forked repository on GitHub
2. Click the **"Contribute"** button, then **"Open Pull Request"**
3. Make sure the **base** branch is `main` on `NextCommunity/NextCommunity.github.io` and the **compare** branch is your feature branch
4. Write a clear title: `Add [Your Name] to directory`
5. In the description, mention:

   ```markdown
   Fixes #213

   Adding my profile to the NextCommunity developer directory.
   ```

6. Click **"Create Pull Request"**

### Step 9: Wait for Review ⏳

- The maintainers will review your PR
- Automated checks will verify your YAML file
- You may receive feedback or requested changes
- Once approved, your profile will be merged and live! 🎉

---

## 📝 YAML File Format

### Required Fields

| Field       | Description                          | Example                    |
| ----------- | ------------------------------------ | -------------------------- |
| `name`      | Your full name                       | `John Bampton`             |
| `github`    | Your GitHub username (without @)     | `jbampton`                 |
| `country`   | Your country                         | `Australia`                |
| `location`  | Your city                            | `Brisbane`                 |
| `role`      | Your professional title              | `Scrum Master`             |
| `languages` | Space-separated list of technologies | `JavaScript Python Ruby`   |
| `bio`       | Multi-line biography                 | See template above         |

### Optional Fields

| Field       | Description                | Example                            |
| ----------- | -------------------------- | ---------------------------------- |
| `email`     | Your email address         | `you@example.com`                  |
| `instagram` | Full Instagram profile URL | `https://instagram.com/username`   |
| `linkedin`  | Full LinkedIn profile URL  | `https://linkedin.com/in/username` |
| `twitter`   | Full Twitter/X profile URL | `https://twitter.com/username`     |
| `website`   | Your personal website URL  | `https://yoursite.com`             |

### Field Guidelines

- **`name`**: Use your real name or preferred professional name
- **`github`**: Must match your actual GitHub username for links to work
- **`languages`**: Separate with spaces, not commas (e.g., `Python Java Go`)
- **`bio`**: Use the `|` syntax for multi-line text. Be professional and concise
- **`role`**: Keep it short and clear (e.g., "Full Stack Developer", "DevOps Engineer")

### 📚 Real Examples

**Example 1: Minimal Profile**

```yaml
name: Jane Smith
github: janesmith
country: USA
location: San Francisco
role: Backend Developer
languages: Python Django PostgreSQL
bio: |
  Passionate backend developer with 3 years of experience.
  Love working with Python and building scalable APIs.
```

**Example 2: Complete Profile**

```yaml
name: Carlos Rodriguez
github: carlosr
website: https://carlos.dev
email: carlos@example.com
twitter: https://twitter.com/carlos_codes
linkedin: https://linkedin.com/in/carlosrodriguez
country: Spain
location: Barcelona
role: Full Stack Engineer
languages: TypeScript React Node.js AWS
bio: |
  Full-stack engineer specializing in modern web technologies.

  Currently building cloud-native applications and contributing to open source.
  Passionate about clean code, testing, and developer experience.
```

---

## 💻 Local Development (Optional)

Want to contribute to the project code or test your profile locally? Here's how to set up the development environment.

### Prerequisites

- **Bun**: Version 1.2.x or higher ([Download](https://bun.sh/))
- **Node.js**: Version 22.x or higher ([Download](https://nodejs.org/)), used to run `node --test` unit tests; check the Node.js release EOL schedule at [endoflife.date/nodejs](https://endoflife.date/nodejs)
- **Python**: Optional; use version 3.13 or higher if you want to provide your own interpreter for the repository's `uv sync`-managed dev tools
- **uv**: Recommended for installing Python dev tools and can download a compatible Python version when needed
- **Git**: For version control

### Installation

```bash
# Clone the repository
git clone https://github.com/NextCommunity/NextCommunity.github.io.git
cd NextCommunity.github.io

# Install dependencies
bun install

# Start the development server
bun start
```

The site will be available at `http://localhost:8080` with live reload enabled.

### Build Commands

```bash
# Start development server with live reload
bun start

# Build for production
bun run build

# Run unit tests
bun run test
```

### Quality Checks with prek

This repository uses [prek](https://github.com/j178/prek) to run its local quality checks and Git hooks from `.pre-commit-config.yaml`.

If Python 3.13+ is not already installed, `uv` can download a compatible version for these commands.

```bash
# Install Python dev tools, including prek
uv sync --only-group dev

# Install Git hooks in your clone
uv run prek install

# Run the standard hooks across the repository
uv run prek run --all-files

# Run the manual hooks when needed
uv run prek run --all-files --hook-stage manual
```

### Project Structure

```text
NextCommunity.github.io/
├── .github/
│   ├── linters/
│   │   ├── .markdown-lint.yml         # Markdown linting rules
│   │   ├── .markdown-link-check.json  # Markdown link checker config
│   │   ├── .yaml-lint.yml             # YAML linting rules
│   │   ├── codespell.txt              # Accepted words for spell checks
│   │   └── zizmor.yml                 # GitHub Actions security lint config
│   ├── workflows/
│   │   ├── deploy.yml                         # Production deployment workflow
│   │   ├── firebase-hosting-merge.yml         # Firebase deploy on merge
│   │   ├── firebase-hosting-pull-request.yml  # Firebase preview deploys for PRs
│   │   ├── ls-lint.yml                        # File and directory naming workflow
│   │   ├── prek-audit.yml                     # prek audit workflow
│   │   ├── prek-manual.yml                    # Manual prek workflow
│   │   ├── prek.yml                           # Standard prek workflow
│   │   ├── super-linter.yml                   # Super-linter workflow
│   │   └── tests.yml                          # Node.js test workflow
│   ├── CODEOWNERS                     # Code ownership rules
│   ├── dependabot.yml                 # Dependabot configuration
│   └── FUNDING.yml                    # Sponsorship links
├── src/
│   ├── _data/                         # Site-wide data files
│   │   ├── build.js                   # Build metadata injected into templates
│   │   ├── levels.json                # XP level definitions for gamification
│   │   └── site.js                    # Global site metadata
│   ├── _includes/                     # Reusable Nunjucks templates
│   │   ├── bio.njk                    # Individual developer profile layout
│   │   ├── footer.njk                 # Site footer wrapper
│   │   ├── footer-details.njk         # Footer content (links, credits)
│   │   ├── game-modal.njk             # Modal overlay for mini-games
│   │   ├── game-stats.njk             # In-game XP / stats display
│   │   ├── github-ribbon.njk          # "Fork me on GitHub" ribbon include
│   │   ├── header.njk                 # Site header wrapper
│   │   ├── header-details.njk         # Header content (nav, theme toggle)
│   │   ├── layouts/
│   │   │   └── base.njk               # Base page layout wrapper
│   │   ├── matrix-overlay.njk         # Matrix rain easter egg overlay
│   │   ├── seo-meta.njk               # SEO/Open Graph metadata tags
│   │   ├── scripts.njk                # JS <script> tags included by footer
│   │   ├── skills-list.njk            # Renders a developer's skills/languages
│   │   ├── system-log.njk             # Scrolling system-log UI element
│   │   └── system-override.njk        # "System override" easter egg UI
│   ├── assets/
│   │   ├── css/
│   │   │   ├── style.css              # Custom styles
│   │   │   └── tailwind-input.css     # Tailwind CSS entry point
│   │   ├── img/
│   │   │   ├── favicon.ico            # Site favicon asset
│   │   │   ├── github-fork-me.png     # GitHub ribbon image asset
│   │   │   └── next.jpeg              # Site logo / avatar image
│   │   └── js/
│   │       ├── arcade.js              # Arcade mode interactions
│   │       ├── eggs.js                # Easter egg interactions
│   │       ├── game-stats.js          # Mini-game stats and XP
│   │       ├── phaser-init.js         # Phaser game engine bootstrap
│   │       ├── profile.js             # Developer profile interactions
│   │       ├── script.js              # Core interactivity & XP system
│   │       └── games/                 # Mini-game modules
│   │           ├── code-breaker.js    # Code puzzle mini-game
│   │           ├── config.js          # Shared game constants & CDN URL
│   │           ├── dev-duel.js        # Reflex mini-game
│   │           ├── game-manager.js    # Game lifecycle (load/create/destroy)
│   │           └── space-invaders.js  # Shooter mini-game
│   ├── users/                         # 👈 Developer profile YAML files
│   │   ├── users.json                 # Eleventy data file aggregating YAMLs
│   │   ├── jbampton.yaml
│   │   └── ...                        # One <github-username>.yaml per dev
│   ├── favicon.ico                    # Root favicon copied to the site
│   ├── games.njk                      # Games page template
│   ├── index.njk                      # Homepage template
│   ├── levels.njk                     # XP levels page template
│   ├── robots.njk                     # robots.txt template
│   └── sitemap.njk                    # XML sitemap template
├── tests/
│   └── external-scripts.test.js       # External script integration test
├── .editorconfig                      # Editor formatting rules
├── .eleventy.js                       # Eleventy configuration
├── .firebaserc                        # Firebase project alias config
├── .gitattributes                     # Git text normalization rules
├── .gitignore                         # Git ignored files
├── .ls-lint.yml                       # File and directory naming rules
├── .npmrc                             # npm compatibility config for legacy tooling
├── .pre-commit-config-audit.yaml      # prek audit config
├── .pre-commit-config.yaml            # prek hooks config
├── LICENSE                            # Project license
├── biome.json                         # Biome formatter / linter config
├── bun.lock                           # Locked Bun dependency versions
├── firebase.json                      # Firebase Hosting configuration
├── package.json                       # Bun-managed dependencies & scripts
├── postcss.config.js                  # PostCSS / Tailwind build config
├── pyproject.toml                     # Python tooling config for prek/uv
├── uv.lock                            # Locked Python dev dependencies
└── README.md                          # This documentation
```

---

## 🤝 Contribution Guidelines

### Code of Conduct

We're committed to providing a welcoming and inclusive environment. Please be respectful and professional in all interactions.

### PR Review Process

1. **Automated Checks**: Your PR will automatically run linting checks
2. **Manual Review**: A maintainer will review your submission
3. **Feedback**: You may be asked to make changes
4. **Merge**: Once approved, your PR will be merged!

### What Gets Approved?

✅ **Yes:**

- Complete, valid YAML files
- Professional bios and appropriate content
- Real GitHub profiles
- Accurate information

❌ **No:**

- Spam or promotional content
- Offensive or inappropriate material
- Fake or duplicate profiles
- Invalid YAML syntax

### CI/CD Checks

Every pull request runs automated checks:

- **Linting**: Ensures YAML syntax is correct
- **Build Test**: Verifies the site builds successfully
- **prek Hooks**: Checks code quality

If checks fail, you'll see error messages in the PR. Fix the issues and push again.

---

## 🔧 Troubleshooting & FAQ

### Common Issues

#### ❌ Build Fails: "Invalid YAML"

**Problem**: Your YAML file has syntax errors.

**Solution**:

- Check for proper indentation (use spaces, not tabs)
- Ensure colons have a space after them (`name: John`, not `name:John`)
- Use `|` for multi-line bio text
- Validate your YAML at [yamllint.com](http://www.yamllint.com/)

#### ❌ "GitHub username not found"

**Problem**: The `github` field doesn't match a real GitHub profile.

**Solution**:

- Ensure you're using your exact GitHub username
- Check for typos
- Username is case-sensitive in this field

#### ❌ My profile doesn't show up

**Problem**: File naming or format issue.

**Solution**:

- File must be in `src/users/` directory
- File must be named `username.yaml` (lowercase, with `.yaml` extension)
- All required fields must be filled in

#### ❌ prek hooks fail

**Problem**: Code quality checks didn't pass.

**Solution**:

```bash
# Install prek
uv sync --only-group dev

# Run checks manually
uv run prek run --all-files
```

### FAQ

**Q: Can I update my profile after it's merged?**
A: Yes! Just create a new PR with updates to your YAML file.

**Q: How long does review take?**
A: Usually within 24-48 hours, depending on maintainer availability.

**Q: Can I add multiple social links?**
A: Yes, all social fields (twitter, linkedin, instagram) are optional and independent.

**Q: What if I don't have a personal website?**
A: No problem! Just omit the `website` field or set it to your GitHub profile.

**Q: Can I use emojis in my profile?**
A: Yes, emojis are supported in the `name` and `bio` fields! 🎉

**Q: Is there a character limit for the bio?**
A: No hard limit, but keep it concise (2-4 paragraphs recommended).

---

## 🔀 Git Workflow & Keeping in Sync

Working with a forked repository means your copy can fall behind the upstream (the original NextCommunity repo) over time. This section explains the complete feature-branch workflow and the essential git commands every contributor should know.

### The Golden Rules

> 🚫 **Never push directly to `main`** in your fork.
> ✅ **Always work on a feature branch** and open a Pull Request.

---

### 🛠️ Essential Git Commands for Contributors

---

#### 1. `git remote` — Manage your remote connections

Your fork is connected to your own GitHub account (`origin`). To stay in sync with the original project, you also need a connection to the upstream repo.

```bash
# View all configured remotes
git remote -v

# Add the upstream remote (do this once, right after cloning)
git remote add upstream https://github.com/NextCommunity/NextCommunity.github.io.git

# After running the above, git remote -v should output:
# origin    https://github.com/YOUR-USERNAME/NextCommunity.github.io.git (fetch)
# origin    https://github.com/YOUR-USERNAME/NextCommunity.github.io.git (push)
# upstream  https://github.com/NextCommunity/NextCommunity.github.io.git (fetch)
# upstream  https://github.com/NextCommunity/NextCommunity.github.io.git (push)
```

---

#### 2. `git fetch` — Download changes without merging

`git fetch` downloads new commits and branches from a remote but does **not** touch your working files. It's a safe way to inspect what's changed upstream before deciding what to do.

```bash
# Fetch everything from the upstream repo
git fetch upstream

# Now you can inspect what changed without affecting your local branches
git log HEAD..upstream/main --oneline
```

---

#### 3. `git pull` — Fetch and integrate in one step

`git pull` is shorthand for `git fetch` followed by `git merge` (or `git rebase`, depending on your config). Use it to bring your local branch up to date.

```bash
# Sync your local main with upstream/main
git checkout main
git pull upstream main

# Keep your fork's main in sync too (pushes updated main to your fork on GitHub)
git push origin main
```

> 💡 **Tip**: Run this before creating every new feature branch so you always start from the latest code.

---

#### 4. `git checkout -b` — Create and switch to a feature branch

A feature branch isolates your work so that `main` stays clean and ready to sync. The `-b` flag creates the branch and switches to it in one command.

```bash
# Create a new branch and switch to it
git checkout -b my-feature-branch

# List all local branches (the active branch is marked with *)
git branch

# Switch between existing branches
git checkout main
git checkout my-feature-branch
```

Branch naming conventions used in this project:

| Prefix | When to use | Example |
|---|---|---|
| `add-` | Adding a new profile | `add-jbampton` |
| `fix-` | Fixing a bug or typo | `fix-yaml-typo` |
| `feat-` | Adding a new site feature | `feat-dark-mode` |
| `docs-` | Documentation changes | `docs-contributing-guide` |

---

#### 5. `git rebase` — Replay your commits on top of the latest upstream

When `main` has moved forward since you created your branch, `git rebase` re-applies your commits on top of the latest changes instead of creating a messy merge commit. This keeps the project history clean and linear.

```bash
# First, fetch the latest upstream changes
git fetch upstream

# Rebase your feature branch on top of upstream/main
git checkout my-feature-branch
git rebase upstream/main
```

If conflicts arise during a rebase:

```bash
# 1. Open the conflicting file(s), resolve the conflict markers (<<<<, ====, >>>>)
# 2. Stage the resolved file(s)
git add src/users/your-github-username.yaml

# 3. Continue the rebase
git rebase --continue

# If you want to abort and go back to before the rebase started
git rebase --abort
```

After rebasing, you'll need to force-push your feature branch because the commit history was rewritten:

```bash
# Force push — only safe on your own feature branch, NEVER on main
git push origin my-feature-branch --force-with-lease
```

> ⚠️ `--force-with-lease` is safer than `--force`: it fails if someone else has pushed to your branch since you last fetched, preventing accidental data loss.

---

#### 6. `git stash` — Save work-in-progress without committing

If you need to switch branches but aren't ready to commit your changes, `git stash` temporarily shelves them.

```bash
# Save all uncommitted changes
git stash

# Switch to another branch, do some work, then come back
git checkout main
git pull upstream main
git checkout my-feature-branch

# Restore your stashed changes
git stash pop

# View all stashes
git stash list

# Apply a specific stash without removing it from the stash list
git stash apply stash@{0}
```

---

#### 7. `git log` — Explore commit history

`git log` lets you understand what has changed and when. It's invaluable for debugging and understanding the project timeline.

```bash
# View the last 10 commits in a compact format
git log --oneline -10

# See a visual branch graph
git log --oneline --graph --decorate --all

# See all commits by a specific author
git log --author="Your Name" --oneline

# See what changed in the last commit
git log -1 --stat
```

---

### 🔄 Full Day-to-Day Sync Workflow

Here's the complete workflow to follow every time you start a new contribution:

```bash
# 1. Switch to main and pull the latest upstream changes
git checkout main
git fetch upstream
git merge upstream/main   # or: git pull upstream main

# 2. Push the updated main to your fork so GitHub is also up to date
git push origin main

# 3. Create a new feature branch from the freshly synced main
git checkout -b my-feature-branch

# 4. Make your changes, then stage and commit them
git add src/users/your-github-username.yaml
git commit -m "Add [Your Name] to developer directory"

# 5. Push your feature branch to your fork on GitHub
git push origin my-feature-branch

# 6. Open a Pull Request on GitHub from your feature branch → NextCommunity/main
```

If your feature branch gets out of date while you're working on it (because `main` received new commits), sync it with rebase:

```bash
git fetch upstream
git rebase upstream/main
git push origin my-feature-branch --force-with-lease
```

---

## 🖥️ Contributing with GitHub CLI

Prefer the terminal over the browser? The [GitHub CLI (`gh`)](https://cli.github.com/) lets you complete the entire contribution workflow without leaving your command line. Install it from <https://cli.github.com/> and authenticate once with `gh auth login`.

### Step 1: Fork the Repository

```bash
# Fork the repo and clone it locally in one command
gh repo fork NextCommunity/NextCommunity.github.io --clone=true --remote=true
cd NextCommunity.github.io
```

The `--remote=true` flag automatically adds the original repo as an `upstream` remote, so you stay in sync without any extra setup.

### Step 2: Create a Feature Branch

```bash
# Make sure your local main is up to date first
git checkout main
git pull upstream main

# Create and switch to a new feature branch
git checkout -b add-your-github-username
```

Use a descriptive branch name such as `add-jbampton` or `fix-yaml-typo`.

### Step 3: Create Your Profile File

```bash
# Navigate to the users directory and create your YAML file
cp src/users/_template.yaml src/users/your-github-username.yaml
```

Open `src/users/your-github-username.yaml` in your editor and fill in your details (see [YAML File Format](#-yaml-file-format) for the full field reference).

### Step 4: Test Locally (Optional but Recommended)

```bash
bun install
bun start
```

Visit `http://localhost:8080` to preview your profile before submitting.

### Step 5: Commit and Push

```bash
# Stage your new profile file
git add src/users/your-github-username.yaml

# Commit with a descriptive message
git commit -m "Add [Your Name] to developer directory"

# Push your feature branch to your fork
git push origin add-your-github-username
```

### Step 6: Open a Pull Request with `gh`

```bash
gh pr create \
  --base main \
  --title "Add [Your Name] to directory" \
  --body "Fixes #213

Adding my profile to the NextCommunity developer directory."
```

The command prints a URL to the newly created PR. That's it — no browser required!

### Step 7: Monitor CI and Respond to Feedback

```bash
# Watch the status of checks on your PR
gh pr checks

# View any review comments left by maintainers
gh pr view --comments

# If changes are requested, edit your file, then commit and push again
git add src/users/your-github-username.yaml
git commit -m "Address review feedback"
git push origin add-your-github-username
```

Once all checks pass and a maintainer approves the PR, it will be merged and your profile will go live! 🎉

## 📄 License

This project is licensed under the **GNU General Public License v3.0** - see the [LICENSE](LICENSE) file for details.

### What this means

- ✅ You can freely use, modify, and distribute this code
- ✅ You must disclose source code when distributing
- ✅ Changes must also be GPL-3.0 licensed
- ✅ Include copyright and license notices

---

## 🙏 Acknowledgments

- Built with [Eleventy](https://www.11ty.dev/)
- Styled with [TailwindCSS](https://tailwindcss.com/)
- Hosted on [GitHub Pages](https://pages.github.com/)
- Maintained by [@jbampton](https://github.com/jbampton) and the community

---

## 📞 Contact & Support

- **Report bugs**: [Open an issue](https://github.com/NextCommunity/NextCommunity.github.io/issues)
- **Ask questions**: [Start a discussion](https://github.com/NextCommunity/NextCommunity.github.io/discussions)
