# Security

What Masterwall can and can't do, for version 0.3.0. The claims under "Tested" say how and when they were tried; the rest describes the code in `app/masterwall.hoon`, `lib/bucket.hoon` and the pages in `web/`.

## What it reads

- Two entries of Starscape's in `%settings`: `background` and `own-picture` in the bucket `layout`. It reads them when you start it and after an update, and follows them while it's on.
- Two more in the same bucket, for the card: `desk`, the cards on your Starscape desktop and where they are, and `iconic`, the apps that show as an icon. To know when they change it listens to all that Starscape keeps in `%settings`, also while it's switched off. It uses only these entries, and keeps none of it.
- Your ship's storage settings in `%storage`, **the secret key included**: it needs that to sign uploads. It asks for them when a page of the app is opened and, with *Advanced* on, at each change. It never keeps a copy, changes them, prints them, or sends the secret to a page. Where an app on Urbit can read the storage settings, every app you install can.
- Whether `%starscape` and `%settings` are running.
- Its own files.

It has no code for reading messages, contacts, groups or your ship's own keys. (Urbit doesn't confine apps: any app you install could. That's why the code is short enough to read.)

## What it writes

- Those same entries, and nothing else outside its own state. `desk` and `iconic` change only when you use the switch for the card, move it with the button beside it, or start Masterwall for the very first time. Only Masterwall's own card is added or taken out. If something else changes the address in `own-picture` while it still names a Masterwall picture, the app puts its own back.
- In your storage: nothing, unless you open *Advanced*. Opening it stores one tiny picture, `check.svg`, in the folder `masterwall/<your ship>/`, and deletes it, to see whether the storage works.
- If you download pictures: files in your storage bucket, only in the folder `masterwall/<your ship>/`, with names like `q12345.svg`. For each upload the ship signs an address that is good for two minutes, one exact name, one size and one type. It signs a deletion only for a file it has on record and that you said to delete. Other files are left alone, also in that folder, with one exception: a file there that is named like one of Masterwall's own pictures is taken for Masterwall's, and is deleted with them. The page goes by the names in its catalogue; the ship accepts any name made of `q` or `m`, digits, and `.svg`, `.jpg`, `.png` or `.webp`. It never changes the bucket's settings.
- For a storage address you haven't agreed to it signs only that one test file, and not even that if pictures of yours are stored and the address has changed since. You agree by pressing the button on Masterwall's page, which names the address, and also the public one if pictures are shown from another. The ship compares all of it: http or https, the server, the path, the bucket and the public address (Public URL Base). If any of it changes later, the ship stops signing and shows nothing from there until you agree to the new one.

## How a change is let in

Changes are taken in one way: a POST to `/apps/masterwall/change`. The ship checks that

- you are logged in;
- the browser says a page at this same address sent it (`Origin` must name the ship's own address, and `Sec-Fetch-Site`, where the browser gives it, must say the same);
- it carries a token that only the app's own pages are given, a new one after every update.

Changes sent as ordinary pokes, which another website can make your browser do, are refused, from anyone. No change can say where the built-in pictures load from: the ship takes that from the address your checked request came from. The display link can't change anything.

## Where it connects

- The pages, the card and the display load pictures from `thumb.wikimedia.org`, in your browser. If your ship has S3 storage connected, the settings page and the card may also reach that; they do so only when you open *Advanced* or have it on. The browser is told to refuse anything else. Wikimedia sees your browser's network address, which works it asks for, and the web address of your ship: a browser sends that with a request of this kind, and if your ship's name is part of the address, the name with it. No contact details, cookies or referring page are sent.
- Starscape's own page loads your background from `thumb.wikimedia.org`, or from your storage if it's stored there. What it sends with that is Starscape's to decide; browsers usually send the web address of the page, your ship's.
- The ship itself connects to nothing outside. The pictures never pass through it.
- What comes back is shown as a picture, never run. What is copied to your storage is accepted only if it's a JPEG, PNG or WebP picture of the expected shape, under 18 MB, and is stored inside an image file that carries no scripts. The twenty built-in pictures come from the ship.

## What is public

- The twenty built-in pictures, at `/apps/masterwall/pic/`, to anyone who can reach your ship's web address, read only. A browser may load your background from another of your ship's addresses, where it isn't logged in. They show that you have the app; not which picture is up, or your settings.
- The display, at `/apps/masterwall/show/<link>`, to anyone who has the link: the page, the kinds you have switched off, and the list of works. The list is the same for everyone. It says nothing of your sliders, your storage or your ship's other addresses. Any other link is answered with 404. *New link* on the settings page makes another, and the old one stops at once.
- Downloaded pictures, to anyone who has their address: a bucket that Starscape can load from is open to read. Your ship's name is part of the address.
- The display's code and style, `/apps/masterwall/show.js`, `ship.js` and `style.css`. They are the same for everyone and hold nothing of yours.

Everything else on the web needs your login.

## Tested

On January 1, 2027, on the exact code of this version, on a practice ship with the real Starscape and an S3 storage of its own, in Chromium and partly also in Firefox:

- Logged out: the settings page, its scripts, the card, the state and the list of works aren't given, and a change is refused, also with the right token. A change from a login without the token is refused.
- The display link: gives the display, the kinds switched off and the list of works. Nothing in it names your sliders, your storage or another address of your ship. Any other link answers 404, and after *New link* the old one does too.
- Another website, open in the browser where you're logged in, in Firefox and Chromium: can't read the token or the storage page, change the app's settings, or show its page in a frame.
- A visitor who isn't logged in, opening 50,000 subscriptions: took 26 seconds, the ship's memory grew by about 1 MB, and it answered at once afterwards.
- Malformed changes (wrong types, numbers out of range, unknown or missing kinds, all kinds at nothing, and changes of *Advanced* with *Advanced* off): each is refused.
- Storage: the test file is signed for one name in Masterwall's own folder only. A test for another address, or of a bigger file, is refused. With pictures stored and the bucket changed, the ship signs nothing for the new one, also not the test, and the page asks you first. The secret was not in what the page is given.
- No storage, a wrong key, and storage lost while in use: the page says so, works come from Wikimedia, and the stored ones return when the storage does. With Wikimedia away as well, a built-in work comes up.
- Switching *Advanced* off, also in the middle of copying: no downloaded file is deleted.
- Works of violence and nudity: off after a new install, and never among 300 works picked with both switched off. With the slider at nothing, one that was still in the bucket never came up.
- Updates from 0.1.0, 0.1.1 and 0.2.0, and from 0.2.0 with downloads: the settings and your original background are kept, and the downloads.
- The ship's process killed, the app suspended past its time, and an update: the picture goes on changing by itself each time. A copy of the ship put back: everything as it was.
- An update from 0.2.0 with downloads on a ship whose memory was nearly full: nothing lost, and the app works.

## Not in it

No outside scripts, fonts, trackers or analytics. Links to Wikimedia Commons, Wikipedia and GitHub are followed only if you click them. The built-in pictures carry no camera or editing data.

## Known limits

- **Another website can change your ship's storage settings in `%storage`** while you are logged in, for example to point them at a server of its own. This too is how Urbit's web channel works today, with or without Masterwall, and it matters most for other apps: what you upload with them afterwards goes to that server. What Masterwall does then:
  - *With pictures downloaded:* it signs nothing and contacts nothing there. Its page says that your ship uses another bucket, names the new address, and waits for you. The same if only http or https, or the public address, was changed.
  - *With nothing downloaded yet:* opening *Advanced* sends the test file there, and the page names the new address. It stands beside the *Download* button too, so look at it before you press. If you agree to an address that isn't yours, that server gets signed addresses for Masterwall's own folder, each good for one or two minutes, and serves your background. Either way it sees your browser's network address. It never gets the secret.
- **Another website can still write to `%settings` itself**, and so change Starscape's background, or other apps' settings, while you are logged in. That is how Urbit's web channel works today, with or without Masterwall, and an app can't close it. If the background is changed to something that isn't a Masterwall picture, Masterwall stops. It can't tell that from a choice of your own, so it keeps the background you had before you started it, and its page offers to put that back. Log out, or use a separate browser for your ship, if this worries you.
- **Another website can log you out of your ship** in Chrome and other Chromium browsers, by sending it a form. This too is Urbit's web server, with or without Masterwall. You log in again; nothing is lost.
- **Anyone who has the display link can watch**, for as long as it stands, and can see which kinds you have switched off. It's in the browser's history wherever it was opened. *New link* is the remedy. Someone with it can also make your ship send the list of works, about a quarter of a megabyte, over and over.
- Any other app on your ship that has web pages shares its address, so the browser can't tell its pages from Masterwall's. An app you install can change Masterwall's settings, as it can most things on your ship.
- The counts come from the page in your own browser, which lists the bucket at the start and end of each visit. Files removed by other means are noticed then.
- The secret passes through the ship's memory, and Urbit's event log keeps what `%storage` was given when you connected it. That's so with or without Masterwall.
- If you connect another bucket, the pictures in the old one stay there.
- Removing the app while it's on doesn't put your background back. Switch it off first. `|nuke` deletes what the app remembers, your original background included.
- The card reads the size of the Starscape window and its own place in it, to draw its glass, and listens there for the pointer being over it, to show its buttons. For *Full screen*, the card, or the settings page in Starscape's Settings, asks the browser to let the box Starscape put it in fill the screen. It changes nothing there.
- Any open page of yours can say that Wikimedia doesn't answer, and the ship then shows a built-in work; or that the storage doesn't, and it then shows works from Wikimedia. Another browser can say it's back only after 30 minutes.
- The app keeps one web address of your ship, so that Starscape can load the built-in pictures. It's in your own `%settings` too, and isn't sent anywhere.
- A web visitor who isn't logged in counts as a comet, and the ship can't tell one from a real comet. So a comet could hold one open subscription to a picture, which is closed when the next request comes. It can't ask the agent directly for a picture: Urbit refuses such a request before it reaches the app. (Seen with another ship; a real comet wasn't tested.)
- Another website can make your browser open listeners to the app, though it can't read what they're told. The app keeps the 16 newest. An open page that had to make way comes back within half a minute.
- A visitor can make the ship work by asking for the built-in pictures over and over, as with anything public on the web.
- Pictures are big. Each open desktop loads one of about a megabyte at each change. The card, two squares by two or bigger, loads one of about 200 KB every 15 seconds while it's in sight, and the display up to about 3 MB at each change. They come from Wikimedia or your storage, not from your ship.
