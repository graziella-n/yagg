# Yaqeen & Ahmed — Pearl Shell Invitation

Static site: no build step, no server. Upload the folder to any static host (Netlify, Vercel, GitHub Pages).

## Fill in before sharing (`config.js`)
- `date` — "YYYY-MM-DD" (now 2027-01-07). This fills the calendar, countdown, add-to-calendar buttons and closing date.
  To try a date without saving it, add `?date=YYYY-MM-DD` to the address.
- `venueName`
- `emailjs` — the three IDs below.
- Venue drawing: the inline SVG in the venue section of `index.html` is a generic engraved elevation, NOT the real Five Stars facade.

## Email delivery
Messages go to the `email` address in `config.js` through FormSubmit (https://formsubmit.co).
1. Publish the site, open it, and send one test message. It will show an error the first time.
2. Open the inbox (and spam), find the FormSubmit activation email and click the link. Nothing is delivered until this is done. If the site moves to a new address, activate again if asked.
3. Send a second test message; it should arrive.
EmailJS is used instead if all three `emailjs` IDs are filled in.

## Sound
`nasheed.mp3` starts when the shell is opened; guests can mute it.

## Files
All files sit in one folder. Upload them all to the root of a GitHub repository, then enable Settings → Pages.
