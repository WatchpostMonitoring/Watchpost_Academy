# Watchpost Academy – training and certificates (Netlify)

Its own website, like the support site. Three courses, each with lessons, an exam and a printable certificate:
Watchpost Certified Operator, Supervisor, and Administrator and Installer.

```
public/index.html                 the whole academy (courses, lessons, exam, certificate)
public/courses.json               lessons and exam questions (no answers in here)
public/verify.html                "is this certificate real?" page
netlify/functions/grade.mjs       marks the exam on the server and issues the signed certificate number
netlify/functions/verify.mjs      checks a certificate number + name
netlify/functions/answers.json    the right answers (never sent to the browser)
netlify.toml
```

## Deploy (must be from GitHub, because of the functions)
1. New GitHub repo, e.g. `Watchpost-Academy`. Upload everything in this folder (`public` and `netlify` at the top level).
2. Netlify > Add new site > Import from GitHub > pick the repo > Deploy.
3. **Site configuration > Environment variables:** add `CERT_SECRET` = a long random phrase (20+ characters) you keep private. Redeploy. Do not change it later, or old certificates stop verifying.
4. **Forms > Enable form detection**, redeploy. Add an email notification for the form `academy-completion` to watchpost.monitoring@gmail.com, so you see each pass (name, company, email, course, score, number). This is also your list of certified people and leads.
5. Optional: change the address in the certificate text (`watchpostacademy.netlify.app`) in `public/index.html` to your real site address.

## Honest notes
- The exam is marked on the server, so the answers are not in the page. People can still retake it, and a determined person can look up answers elsewhere: this proves completion of training, not a government qualification.
- A certificate number is signed with your secret, so nobody can invent one that verifies. Verification needs the number and the holder's name.
- Lesson text is written from how Watchpost works. Read it once against the current program and edit `public/courses.json` where a label differs. Update `answers.json` if you change a question's options (answer = position of the correct option, starting at 0).
