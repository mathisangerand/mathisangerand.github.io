# mathisangerand.github.io

Source of [mathisangerand.github.io](https://mathisangerand.github.io), built by GitHub Pages with Jekyll. No theme, no framework.

| To change | Edit |
|---|---|
| Name, email, description of the site | `_config.yml` |
| Home page text | `index.html` |
| Latest post on the home page | nothing to do: it takes the newest post, with its `scheme` and `description`. Layout: "latest" in `assets/style.css` |
| Updates on the home page | `_data/updates.yml` |
| Projects | `_data/projects.yml`, drawings in `_includes/` |
| Humans and AI page | introduction in `workshops.html`, slides, films and next series in `_data/workshop.yml` |
| CV page | `_data/cv.yml` |
| CV in PDF | `assets/cv/Mathis_Angerand_CV.pdf`, source in `cv-source/` |
| Colours and layout | `assets/style.css` |
| The rainbow title on the home page | which post: `_includes/post-title.html`, colours: `_includes/rainbow.html`, movement: "rainbow" in `assets/style.css` |
| The two animated drawings of the Research page | `assets/drawing.js`, the thoughts are in its first lines. Which project shows which drawing: `map` in `_data/projects.yml` |
| The logo | icon of the browser tab: `assets/favicon.svg`, picture shown when the site is shared: `assets/share.jpg`, 3600 by 1890, to keep under 300 KB for WhatsApp (after a change, give it a new name, here and in `_layouts/default.html`) |
| Symbols of the links (email, GitHub, RSS, download) | `_includes/icon.html` |
| A new post | a file named `YEAR-MONTH-DAY-title.md` in `_posts/`, starting from `_drafts/example-post.md`. The blog page shows its title, date, `summary` (three sentences at most) and `scheme` (a drawing, optional). A `pdf` (its path, optional) adds a download button. The `tags` are shown as keywords under the title of the post. The plan on the left is made from the `##` titles |

Code under the MIT licence (see `LICENSE`). The symbols are from [Octicons](https://github.com/primer/octicons) (MIT). The REBOND logo belongs to the association. Crimson Text is under the SIL Open Font License (see `assets/fonts/`).
