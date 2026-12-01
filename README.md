# vidunjayakody.com

Plain static files: HTML, CSS and one small script. No build step. Edit the HTML, commit, and GitHub Pages serves it.

```
index.html                 home: hero, pillars, featured work, photography, art, contact
projects.html              all projects
art.html                   art gallery
about.html                 bio and career timeline
writing/index.html         all posts (linked from the footer)
writing/post-template.html reading template (copy it for each post)
css/style.css              every colour, size and space token is in :root at the top
js/site.js                 mobile menu, hero load, dot-wave drawing, contact form
js/motion.js               scroll-linked animation (GSAP ScrollTrigger + SplitText, Lenis smooth scroll)
assets/img/hero-*.{webp,jpg}   hero photo (900 and 1528 px wide)
assets/img/art/            your artwork: name.webp (about 1100px wide) and name-560.webp
```

Text inside `<span class="ph">[SQUARE BRACKETS]</span>` is a placeholder and shows with a dashed gold outline. Replace the text and delete the wrapper.

Preview locally: `python -m http.server` in this folder, then open http://localhost:8000.

## Home page sections

In order: featured work (the nine projects from the previous site), photography, art, contact.

- **Project tile:** copy an `<a class="tile tile--project">` in `#work-grid`. Set `data-wave` to `a`, `b` or `c` for the dot-wave shape, and swap the icon SVG, title, description and `href`.
- **Art:** the home page's sideways gallery is the `<figure class="reel-item">` list in `#art`.

## Photography and contact (home page)

- **Photography** is your Behold feed (`feed-id="M9QSq4bJjrcB2AJ7iC38"`) for @vidun.gallery. Change the layout and number of photos in the Behold dashboard, not here.
- **Contact** posts to Formspree (`https://formspree.io/f/mzbwdyeo`). With JavaScript on, it sends without leaving the page and shows "Message sent" or a retry message below the button. Without JavaScript, it falls back to Formspree's own thank-you page.

## Scroll motion

The motion is **scroll-linked**: every animation's progress is the scroll position, so scrolling back plays it in reverse. It tells one story, a day passing from window light to dusk. All of it lives in `js/motion.js`, one commented block per section:

| Section | What scrolling does |
|---|---|
| Intro (hero + pillars) | Pinned together as one screen. Light bars sweep across the wall, dusk settles over the photo (no zoom or crop), the name lifts away letter by letter, and the pillar icons draw themselves. On phones it plays without pinning. |
| Featured work | Tiles arrive with columns at different speeds; dot waves sweep in and ripple with the scroll. |
| Photography | The feed opens like a lens aperture. |
| Art | Pinned sideways gallery; a gold line marks progress and the section warms to dusk red. |
| Contact | A large lotus draws itself. |
| Inner pages | Headings rise word by word; cards arrive as you reach them. |

Libraries load from jsDelivr at pinned versions: `gsap@3.13.0` (free for commercial use, SplitText included) and `lenis@1.3.4`.

**Always on.** Motion runs for every visitor, including those whose system asks for reduced motion.

**Tuning the feel.** At the top of `js/motion.js`:
- `SCRUB` (0.35) is how many seconds animations take to catch up with the scroll. Lower is snappier.
- Lenis `wheelMultiplier` (1.35) and `lerp` (0.14) set how far each wheel notch travels and how quickly it settles.
- Pin lengths are the `end: "+=…"` values: the intro pins for 55% of a screen, and the art gallery for 55% of its sideways travel.

Positions are re-measured on load and whenever the Instagram feed changes height, so adding content above a pinned section needs no changes.

## Add art

1. Export the piece at about 1100px wide as `assets/img/art/name.webp`, and at 560px as `name-560.webp`. Frames are portrait (7:10).
2. In `art.html`, copy a `<figure class="piece">` and update `src`, `srcset`, `width`/`height`, the `alt` text and the caption.
3. To show it in the home page's sideways gallery too, copy a `<figure class="reel-item">` in `index.html`.

The three small mandalas were upscaled 2x with Topaz so they stay sharp at gallery size.

## Add a project

Copy an `<article class="project">` in `projects.html` and give it an `id` so home tiles can link to `projects.html#that-id`. Links go in `.project__links`; leave that block out if there's nothing public to link to.

## Add a post

1. Copy `writing/post-template.html` to `writing/your-slug.html` and fill in the title, description, date and body. Plain `<p>`, `<h2>`, `<h3>`, `<ul>`, `<blockquote>`, `<pre><code>` and `<figure>` are all styled.
2. Copy an `<article class="post-item">` in `writing/index.html` and link it to the new file.

## Colours

| Token | Hex | Use |
|---|---|---|
| `--bg` | `#13110F` | page background (warm charcoal, matched to the hero wall) |
| `--text` | `#EEE7DC` | body text, 15.4:1 |
| `--text-dim` | `#A89F92` | secondary text, 7.1:1 |
| `--sand` | `#E8CFA6` | primary button, links |
| `--gold` | `#C8A272` | line icons, eyebrow, active nav underline |
| `--taupe` | `#B7A389` | surname in the hero |

## Motion

On load the hero photo starts dim and warms up while the text rises in. Everything after that is driven by scrolling; see Scroll motion above.
