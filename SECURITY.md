# Security

What Masterwall can and can't do, for version 0.2.0. The claims under "Tested" were tried on practice ships; the rest describes the code in `app/masterwall.hoon` and `lib/bucket.hoon`.

## What it reads

- Two entries of Starscape's in `%settings`: `background` and `own-picture` in the bucket `layout`. It reads them when you start it and after an update, and follows them while it's on.
- Two more in the same bucket, for the caption: `desk`, the cards on your Starscape desktop and where they are, and `iconic`, the apps that show as an icon. To know when they change it listens to all that Starscape keeps in `%settings`, also while it's switched off. It uses only these entries, and keeps none of it.
- Your ship's storage settings in `%storage`, **the secret key included**: it needs that to sign uploads. It asks for them each time and never keeps a copy, changes them, prints them, or sends the secret to a page. Where an app on Urbit can read the storage settings, every app you install can.
- Whether `%starscape` and `%settings` are running.
- Its own files.

It has no code for reading messages, contacts, groups or your ship's own keys. (Urbit doesn't confine apps: any app you install could. That's why the code is short enough to read.)

## What it writes

- Those same entries, and nothing else outside its own state. `desk` and `iconic` change only when you use the switch for the caption, move it with the button beside it, or start Masterwall for the very first time. Only Masterwall's own card is added or taken out. If something else changes the address in `own-picture` while it still names a Masterwall picture, the app puts its own back.
- If you download pictures: files in your storage bucket, only in the folder `masterwall/<your ship>/`, with names like `q12345.svg`. For each upload the ship signs an address that is good for two minutes, one exact name, one size and one type. It signs a deletion only for a file it has on record and that you said to delete. Other files are left alone, also in that folder, with one exception: a file there that is named like one of Masterwall's own pictures is taken for Masterwall's, and is deleted with them. The page goes by the names in its catalogue; the ship accepts any name made of `q` or `m`, digits, and `.svg`, `.jpg`, `.png` or `.webp`. It never changes the bucket's settings.
- It signs nothing for a storage address you haven't agreed to. You agree by pressing the button on Masterwall's page, which names the address, and also the public one if pictures are shown from another. The ship compares all of it: http or https, the server, the path, the bucket and the public address (Public URL Base). If any of it changes later, the ship stops signing and shows no downloaded pictures until you agree to the new one.

## How a change is let in

Changes are taken in one way: a POST to `/apps/masterwall/change`. The ship checks that

- you are logged in;
- the browser says a page at this same address sent it (`Origin` must name the ship's own address, and `Sec-Fetch-Site`, where the browser gives it, must say the same);
- it carries a token that only the app's own pages are given, a new one after every update.

Changes sent as ordinary pokes, which another website can make your browser do, are refused, from anyone. No change can say where pictures load from: the ship takes that from the address your checked request came from.

## Where it connects

- With no downloads, your browser loads nothing from outside the ship.
- With downloads, the page and the caption connect to `thumb.wikimedia.org` and to your own storage, and the browser is told to refuse anything else. Wikimedia sees your browser's network address, which pictures it asks for, and the web address of your ship: a browser always sends that with a request of this kind, and if your ship's name is part of the address, the name with it. No contact details, cookies or referring page are sent.
- What comes back from Wikimedia is accepted only if it's a JPEG, PNG or WebP picture of the expected shape, under 18 MB. It's stored inside an image file that carries no scripts.

## What is public

- The picture files, at `/apps/masterwall/pic/`, to anyone who can reach your ship's web address, read only. A browser may load your background from another of your ship's addresses, where it isn't logged in. They show that you have the app; not which picture is up, or your settings.
- Downloaded pictures, to anyone who has their address: a bucket that Starscape can load from is open to read. Your ship's name is part of the address.

Everything else on the web needs your login.

## Tested

- Logged out, over http and https: every page and script redirects to the login or answers 403; only pictures in the catalogue are given. POST, PUT and DELETE to the app are refused.
- Another ship: changes, subscriptions, and forged web requests are all refused.
- Another website, open in the browser where you're logged in, in Firefox and Chromium, right after login and two minutes later: can't change the app's settings, read its pages, or show them in a frame.
- A visitor who isn't logged in, opening 50,000 subscriptions: at most one stays open, everyone else still gets their pictures (the longest wait during it was 2 seconds), and afterwards the ship is as quick as before. Its memory grew by 24 MB by Urbit's own count, for its record of that visitor; in a second run the whole process grew by 71 MB.
- Malformed changes (wrong types, numbers out of range, very long text, addresses with code in them, deep nesting): each is refused and changes nothing.
- Markup in the catalogue's text is shown as text.
- An update keeps your settings and your original background. Removing the app leaves Starscape working.
- Requests about the storage: the same checks. Odd names, sizes and counts are refused. An address signed for one file is refused by the bucket for another name, size, type or method.
- The storage address changed by someone else, before the first download, after deleting everything, and with pictures stored: the ship signed nothing, and neither the page nor the caption contacted the new address.
- Only the public address changed, or only http to https: the built-in works were shown, the ship signed nothing, and neither the page nor the caption contacted either address until the button was pressed.
- Requests in which the name in `Host` and the one in `Origin` differ: refused, also with `Sec-Fetch-Site: same-origin`.
- Works of violence and nudity, with their slider at nothing: never shown, also when the files were still in the bucket, the app was installed anew, or the storage was offline.
- The secret key was in no answer to a page, and not in the ship's terminal log.
- Wrong keys, a wrong bucket, no cross-site permission, a bucket closed to readers, a full disk, a server that is gone, pages closed halfway, a killed browser and two pages at once: afterwards the ship's count was the same as the bucket's content.

## Not in it

No outside scripts, fonts, trackers or analytics. Links to Wikimedia Commons and GitHub are followed only if you click them. The pictures carry no camera or editing data.

## Known limits

- **Another website can change your ship's storage settings in `%storage`** while you are logged in, for example to point them at a server of its own. This too is how Urbit's web channel works today, with or without Masterwall, and it matters most for other apps: what you upload with them afterwards goes to that server. What Masterwall does then:
  - *With pictures downloaded:* it signs nothing and contacts nothing there. Its page says that your ship uses another bucket, names the new address, and waits for you. The same if only http or https, or the public address, was changed.
  - *With nothing downloaded yet:* the same. The new address stands beside the *Download* button, so look at it before you press. If you agree to an address that isn't yours, that server gets signed addresses for Masterwall's own folder, each good for one or two minutes, and serves your background, so it sees your browser's network address. It never gets the secret.
- **Another website can still write to `%settings` itself**, and so change Starscape's background, or other apps' settings, while you are logged in. That is how Urbit's web channel works today, with or without Masterwall, and an app can't close it. If the background is changed to something that isn't a Masterwall picture, Masterwall stops. It can't tell that from a choice of your own, so it keeps the background you had before you started it, and its page offers to put that back. Log out, or use a separate browser for your ship, if this worries you.
- **Another website can log you out of your ship** in Chrome and other Chromium browsers, by sending it a form. This too is Urbit's web server, with or without Masterwall. You log in again; nothing is lost.
- Any other app on your ship that has web pages shares its address, so the browser can't tell its pages from Masterwall's. An app you install can change Masterwall's settings, as it can most things on your ship.
- The counts come from the page in your own browser, which lists the bucket at the start and end of each visit. Files removed by other means are noticed then.
- The secret passes through the ship's memory, and Urbit's event log keeps what `%storage` was given when you connected it. That's so with or without Masterwall.
- If you connect another bucket, the pictures in the old one stay there.
- Removing the app while it's on doesn't put your background back. Switch it off first. `|nuke` deletes what the app remembers, your original background included.
- The caption reads the size of the Starscape window and its own place in it, to draw its glass, and listens there for the pointer being over it, to show its buttons. It changes nothing there.
- The app keeps one web address of your ship, so that Starscape can load the picture. It's in your own `%settings` too, and isn't sent anywhere.
- A web visitor who isn't logged in counts as a comet, and the ship can't tell one from a real comet. So a comet could hold one open subscription to a picture, which is closed when the next request comes. It can't ask the agent directly for a picture: Urbit refuses such a request before it reaches the app. (Seen with another ship; a real comet wasn't tested.)
- Another website can make your browser open listeners to the app, though it can't read what they're told. The app keeps the 16 newest, and as many of pages left open since before 0.2.0. An open page that had to make way comes back within half a minute.
- A visitor can make the ship work by asking for pictures over and over, as with anything public on the web.
- Each open desktop loads a picture of about three quarters of a megabyte at each change.
