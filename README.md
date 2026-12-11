# Radha Tech and Services website

Plain HTML, CSS and JavaScript. No install or build step: open `index.html`,
or upload this folder to Netlify, Vercel or any web host.

## Before launch
0. **Activate email delivery.** Messages go to aashish33lamsal@gmail.com via
   FormSubmit. Put the site online (the form does not work from a file opened
   on your computer), send one test message, then click the activation link
   FormSubmit emails to that inbox (check spam). Send a second test to confirm.
   The activation email also offers a random string: use it in `formEndpoint`
   in place of the address to keep the address out of the public code.
1. Edit `CONFIG` at the top of `index.js`: email, phone,
   location, social links, privacy and terms URLs, real projects.
2. Set `showProjectPlaceholders: false` (the work section then hides until
   you add projects).
3. Turn on spam filtering and rate limiting in your form service. The checks
   in `index.js` only stop simple bots. The form sends JSON by POST.
4. Once you have a domain: add `<link rel="canonical">` and `og:url` to
   `index.html`, make `og:image` a full URL, and add `sitemap.xml`
   (then list it in `robots.txt`).
5. Replace the temporary feather logo (`favicon.svg` and the header/footer
   mark) with your official one, and add app icons.
6. Test in Safari, Firefox and on real phones.
# radhaTech
