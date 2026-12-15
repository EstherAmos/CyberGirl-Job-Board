# CyberGirl landing page (React + Vite)

The CyberGirl landing page, rebuilt from the original HTML/CSS/JS into React components.
The original `style.css` is kept as-is (`src/style.css`).

## Run it

```bash
npm install
npm run dev       # local dev server
npm run build     # production build in dist/
npm run preview   # preview the production build
```

## Structure

```
src/
  main.jsx            entry point, imports style.css
  App.jsx             assembles the page; holds the shared "role" state
  style.css           original stylesheet (unchanged)
  components/
    Navbar.jsx
    Hero.jsx
    About.jsx
    Talent.jsx        section with the skill cards
    SkillCard.jsx     one card
    Why.jsx           "Why CyberGirl?" steps
    Band.jsx          quote band
    Signup.jsx        sign-up form
    Footer.jsx
  data/
    talentCards.js    card content + images
    steps.js          "Why us" step content
  assets/images/      photos
```

## Connecting the sign-up form

Open `src/components/Signup.jsx` and set `FORM_ACTION` to your form endpoint
(Formspree, Getform, etc.). While it is `'#'`, the form shows
"The form is not connected yet, so nothing was sent."
