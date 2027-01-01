# Security

What Masterwall can and can't do, for version 0.3.0. The claims under "Tested" say how and when they were tried; the rest describes the code in `app/masterwall.hoon` and the pages in `web/`.

## What it reads

- Two entries of Starscape's in `%settings`: `background` and `own-picture` in the bucket `layout`. It reads them when you start it and after an update, and follows them while it's on.
- Two more in the same bucket, for the card: `desk`, the cards on your Starscape desktop and where they are, and `iconic`, the apps that show as an icon. To know when they change it listens to all that Starscape keeps in `%settings`, also while it's switched off. It uses only these entries, and keeps none of it.
- Whether `%starscape` and `%settings` are running.
- Its own files.

It has no code for reading messages, contacts, groups, your storage settings or your ship's own keys. (Urbit doesn't confine apps: any app you install could. That's why the code is short enough to read.)

## What it writes

- Those same entries, and nothing else outside its own state. `desk` and `iconic` change only when you use the switch for the card, move it with the button beside it, or start Masterwall for the very first time. Only Masterwall's own card is added or taken out. If something else changes the address in `own-picture` while it still names a Masterwall picture, the app puts its own back.
- Nothing in your storage. This version has no code for it.

## How a change is let in

Changes are taken in one way: a POST to `/apps/masterwall/change`. The ship checks that

- you are logged in;
- the browser says a page at this same address sent it (`Origin` must name the ship's own address, and `Sec-Fetch-Site`, where the browser gives it, must say the same);
- it carries a token that only the app's own pages are given, a new one after every update.

Changes sent as ordinary pokes, which another website can make your browser do, are refused, from anyone. No change can say where the built-in pictures load from: the ship takes that from the address your checked request came from. The display link can't change anything.

## Where it connects

- The pages, the card and the display load pictures from `thumb.wikimedia.org` and names from `www.wikidata.org`, in your browser, and the browser is told to refuse anything else. Wikimedia and Wikidata see your browser's network address, which works it asks about, and the web address of your ship: a browser sends that with a request of this kind, and if your ship's name is part of the address, the name with it. No contact details, cookies or referring page are sent.
- Starscape's own page loads your background from `thumb.wikimedia.org`. What it sends with that is Starscape's to decide; browsers usually send the web address of the page, your ship's.
- The ship itself connects to nothing outside. The pictures never pass through it.
- What comes back is shown as a picture or as text, never run. The twenty built-in pictures come from the ship.

## What is public

- The twenty built-in pictures, at `/apps/masterwall/pic/`, to anyone who can reach your ship's web address, read only. A browser may load your background from another of your ship's addresses, where it isn't logged in. They show that you have the app; not which picture is up, or your settings.
- The display, at `/apps/masterwall/show/<link>`, to anyone who has the link: the page, the kinds you have switched off, and the list of works. The list is the same for everyone. Any other link is answered with 404. *New link* on the settings page makes another, and the old one stops at once.
- The display's code and style, `/apps/masterwall/show.js`, `ship.js` and `style.css`. They are the same for everyone and hold nothing of yours.

Everything else on the web needs your login.

## Tested

For this version, on a practice ship, and in Chromium against a stand-in for the ship that sends the same security headers:

- Logged out: the settings page and `/apps/masterwall/show` redirect to the login; the settings page's script and the list of works outside the display link answer 403. With the display link, the page, the kinds switched off and the list are given, and nothing else; with any other link, 404. After *New link*, the old link answers 404 and a screen still on it clears and says so.
- An update from 0.2.0's state: the settings and the original background are kept; a downloaded work that was up became the same work from Wikimedia, or the next one when its kind was off.
- Each change, well formed: it does what it says. A work that isn't in the list is refused.
- The pages, the card and the display load their pictures and names with nothing refused by the browser's rules, and the display by its link opens no connection to the ship.

For 0.2.0, and not run again for this version: the checks on a change (login, `Origin`, `Sec-Fetch-Site`, the token), which this version doesn't alter, were tried against another ship, against another website open in the same browser (Firefox and Chromium), with `Host` and `Origin` differing, and with malformed changes; a visitor who isn't logged in opening 50,000 subscriptions; markup in the catalogue's text; removing the app while Starscape keeps working.

## Not in it

No outside scripts, fonts, trackers or analytics. Links to Wikimedia Commons and GitHub are followed only if you click them. The built-in pictures carry no camera or editing data.

## Known limits

- **Another website can still write to `%settings` itself**, and so change Starscape's background, or other apps' settings, while you are logged in. That is how Urbit's web channel works today, with or without Masterwall, and an app can't close it. If the background is changed to something that isn't a Masterwall picture, Masterwall stops. It can't tell that from a choice of your own, so it keeps the background you had before you started it, and its page offers to put that back. Log out, or use a separate browser for your ship, if this worries you.
- **Another website can log you out of your ship** in Chrome and other Chromium browsers, by sending it a form. This too is Urbit's web server, with or without Masterwall. You log in again; nothing is lost.
- **Anyone who has the display link can watch**, for as long as it stands, and can see which kinds you have switched off. It's in the browser's history wherever it was opened. *New link* is the remedy. Someone with it can also make your ship send the list of works, about half a megabyte, over and over.
- Any other app on your ship that has web pages shares its address, so the browser can't tell its pages from Masterwall's. An app you install can change Masterwall's settings, as it can most things on your ship.
- Removing the app while it's on doesn't put your background back. Switch it off first. `|nuke` deletes what the app remembers, your original background included.
- The card reads the size of the Starscape window and its own place in it, to draw its glass, and listens there for the pointer being over it, to show its buttons. For *Full screen*, the card, or the settings page in Starscape's Settings, asks the browser to let the box Starscape put it in fill the screen. It changes nothing there.
- Any open page of yours can say that Wikimedia doesn't answer, and the ship then shows a built-in work. Another browser can say it's back only after 30 minutes.
- The app keeps one web address of your ship, so that Starscape can load the built-in pictures. It's in your own `%settings` too, and isn't sent anywhere.
- A web visitor who isn't logged in counts as a comet, and the ship can't tell one from a real comet. So a comet could hold one open subscription to a picture, which is closed when the next request comes. It can't ask the agent directly for a picture: Urbit refuses such a request before it reaches the app. (Seen with another ship; a real comet wasn't tested.)
- Another website can make your browser open listeners to the app, though it can't read what they're told. The app keeps the 16 newest. An open page that had to make way comes back within half a minute.
- A visitor can make the ship work by asking for the built-in pictures over and over, as with anything public on the web.
- Pictures are big. Each open desktop loads one of about a megabyte at each change. The card, two squares by two or bigger, loads one of about 200 KB every 15 seconds while it's in sight, and the display up to about 3 MB at each change. They come from Wikimedia, not from your ship.
