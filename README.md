# Masterwall

Works of art as your [Starscape](https://github.com/GlueWear/starscape) desktop background, changing by themselves. An app for Urbit.

![Abraham Bloemaert's Landscape with Farmhouse as the desktop background, with the card at the lower left](screenshots/desktop-full-screen.jpg)

- 4,386 works from Wikimedia Commons. Your browser loads each one straight from Wikimedia when it's needed: no storage, nothing to set up.
- A new work every 30 minutes, or as often as you like, from 5 minutes to a week. Or *Never*, to keep the one that's up.
- Thirteen kinds of art to choose from. Two, *Violence* and *Nudes and erotic art*, stay off until you switch them on.
- Titles in English. Where the work's own title is in another language, the settings page shows it too. The card links to Wikipedia's article on the work, or else on the artist, if there is one.
- A card for your desktop. Thin, it's a small frosted glass caption: title, artist and date, with *Keep* and *Next*. Two squares by two or bigger, it shows other works, one after another, and *Make it my desktop* puts the one you like there.
- The display: only the works, filling the whole screen, one after another. One click from the card or from the settings page.
- A display link, for a screen that isn't logged in to your ship, such as a TV. It shows the works and nothing else.
- Twenty works come with the app, for when Wikimedia can't be reached.
- *Advanced*, if you want it: how much you get of each kind, and copies of the pictures in S3 storage of your own, so they don't depend on Wikimedia.
- Your own background is kept, and comes back when you switch the app off. Choose another background in Starscape and the app stops by itself.

The app needs no server of its own.

## Install

You need [Starscape](https://github.com/GlueWear/starscape) on the same ship first. In the dojo:

    |install ~nolset %starscape

Then Masterwall:

    |install ~dister-somlus-savlev %masterwall

It is about 15 MB, nearly all of it the twenty built-in pictures. Open Masterwall and press *Start*. The card comes up at the lower left of your desktop.

If your ship is behind a proxy of your own, let it pass on the name the browser asked for (the `Host` header). Masterwall refuses changes when that name and the page's address differ.

## The settings

Masterwall's page is also its page in Starscape's Settings, and looks like Starscape's own.

![Masterwall's settings: the work that is up, its title, artist and date, the buttons, and the settings under them](screenshots/settings.jpg)

- *Change the picture*: every 5 minutes to every week, or *Never*, which keeps the work that's up. *Next picture* moves on either way.
- *Show the card* puts the card at the lower left of your desktop, or takes it away. The first time you press *Start* it goes there by itself; after that only you add, move or remove it. The rest of your desktop stays as it is. If other cards are already at the lower left, it takes the free place nearest to it. If you've moved it, *Move it to the lower left* brings it back.
- *Display link*: see [The display link](#the-display-link).
- *Kinds*: switch each on or off, for the desktop, the card and the display alike. One stays on at least. Switching off the kind of the work that's up moves on at once.
- *Advanced*: see [Advanced](#advanced). You can leave it closed.
- *Source code*, at the bottom: see [Source code, and how to check it](#source-code-and-how-to-check-it).

## The card

Point at the card, or tap it, and its buttons appear. Drag it anywhere, and drag its corner to change its size.

Thin, it's the caption of the work on your desktop, with *Keep*, which stops the changing until you press *Resume*, *Next*, and a link to Wikipedia: *Wikipedia: work* if there's an English article about the work itself, *Wikipedia: artist* if there's only one about who made it, and no link if there's neither. It opens in a new tab.

![The thin card with its buttons](screenshots/caption-buttons.jpg)

Two squares by two or bigger, it shows other works, one after another, every 15 seconds. It starts with the work on your desktop, whose picture Starscape already has, and it keeps the next one loaded, so *Next* is quick. If the next one isn't there yet, the button shows Starscape's spokes until it is. Point at it for the work's name, the link to Wikipedia, *Make it my desktop*, *Next* and *Full screen*. While the buttons are up, the works stay where they are.

![The card, three squares by three, showing a work, with its name and buttons](screenshots/card.jpg)

On a phone, press and hold Masterwall's icon on Starscape's home screen and choose *Make bigger*. The switch for the card leaves phones alone.

## The display

Only the works, filling the screen, one after another. Of the kinds you chose, it shows the works whose shape suits the screen, so that filling it cuts off at most a third, or a quarter above and below for portraits, people, animals and the like. It starts with the work you were looking at, and keeps the next one loaded.

*Full screen* on the card, and *Show as a display* on the settings page, put it on the whole screen with one click. Inside Starscape, the box the card or the page is in fills the screen, with the display in it. Esc, or *Leave full screen*, brings you back.

Its name stays in the lower left. Move the pointer or tap the screen for its buttons, which go again three seconds after: full screen, *Next*, how often it changes (every minute, 5, 15 or 30 minutes; each browser keeps its own), and *Settings*. The F key goes full screen and the right arrow to the next work. Where the browser allows it, on https or on the ship's own computer, the screen stays awake.

Any browser logged in to your ship can open it at `/apps/masterwall/show`.

Nearly all the works are wider than they are high. On a screen held upright the display shows those that lose the least, and still cuts a good deal off.

![The display: a painting filling the screen, its name at the lower left, and the buttons at the top right](screenshots/display.jpg)

### The display link

For a screen that isn't logged in to your ship, such as a TV or a spare laptop, without giving it your ship's login code. Copy it from the settings page and open it in that screen's browser.

- It shows the works and their names, with *Next*, *Full screen* and how often they change. It can't change anything on your ship.
- Every five minutes it asks your ship which kinds are off, so a change there reaches it. It holds no connection open.
- Anyone who has the link can watch, and can see which kinds you have switched off. *New link* stops the old one: a screen still on it clears within five minutes and says so.
- It stays the same across updates, until you make a new one.
- The screen has to be able to reach your ship's web address. A hosted ship can be reached from anywhere; one on your own computer usually only from the same network, at that computer's address on it.

## Advanced

Closed until you open it on the settings page, and nothing in it is needed. *Use the advanced settings* switches it on. Switching it off goes back to the simple settings, and deletes nothing.

**How much of each kind.** A slider for each kind instead of a switch: the further to the right, the more you get of it. At the far left you get none. This needs no storage. *Make all equal* leaves *Violence* and *Nudes and erotic art* as you set them.

**Pictures in your own storage.** Masterwall can copy pictures into your ship's S3 storage and show them from there. When you open *Advanced*, it first tries whether that works: it stores one tiny picture there, looks at it as your desktop would, and deletes it. If that fails, the page says why and what to do, and this part stays off. Everything else works without it.

The storage that GroundSeg makes, with Remote Access on, works as it is. If the page can't reach it although Remote Access is on, switch Remote Access off and on for your ship in GroundSeg, then press *Check again*. Any other S3 storage needs a bucket whose files anyone can read, a key that can add, list and delete files, and cross-site (CORS) rules that allow GET, HEAD, PUT and DELETE from your ship's address, with all headers. Tlon's file hosting can't be used: it has no way for an app to delete a file.

![Advanced: the sliders, and the storage](screenshots/advanced.jpg)

- Choose how many pictures, then press *Download*. The page first says how many pictures and MB that is, where they go, and roughly how long it takes; with a big download it asks once more. Check that the address is yours.
- Once one is stored, your desktop shows the stored ones, and each picture joins them as soon as it's there. The bigger card and the display go on showing works from Wikimedia, of the same kinds.
- The copying is done by a page in your browser. Keep the settings page open, or your Starscape desktop with the card on it, on a computer. On a phone or tablet only the settings page copies. If you close them, it goes on where it was the next time one is open.
- *Pause* and *Go on* do what they say. *Stop, and keep these* makes what's there the amount you want.
- You can change the amount and the sliders at any time, also while it's copying. The amount stays when you move a slider, so more of one kind then means fewer of the others. Pictures outside your new choice stop being shown at once. Their files are deleted only if you say so; if you keep them, choosing them again needs no copying.
- *Around the picture* puts a dark or a sand mat around pictures from your storage.
- The pictures come from Wikimedia Commons, at most one a second. While copying, Wikimedia sees your ship's web address and which pictures are asked for.
- Anyone who has the address of a picture in your storage can open it, and that address contains your ship's name.
- If your ship's storage address changes, or the public address its pictures are shown from, nothing more is copied or shown from there until you agree to the new address on the page.
- If your storage stops working, the works come straight from Wikimedia, once a page or card that's open notices, which takes up to five minutes. When it works again, the stored ones are back.

![The page while it copies](screenshots/copying.jpg)

**If you come from 0.2.0.** If you had downloaded pictures, they, your sliders and your mat are as they were, and *Advanced* is on. If you hadn't, you get the simple settings, with the kinds you had at nothing switched off.

## Remove it

1. If you downloaded pictures, press *Delete all downloaded pictures* under *Advanced* and keep the page open until they're gone. Otherwise they stay in your storage, in the folder `masterwall`.
2. Switch Masterwall off. That puts your own background back.
3. Right-click its icon in Starscape and choose *Uninstall*, or type `|uninstall %masterwall` in the dojo.

Do them in that order: an app can't do anything once it has been removed. If you forget to switch it off, choose a background yourself in Starscape's settings: until then the work that was up stays, and in place of a built-in one the desktop is plain. Nothing else is affected.

If you removed it and its downloaded pictures are still in your storage, install it again, type `|revive %masterwall` in the dojo, and press *Delete all downloaded pictures*. It still knows which they are, unless you used `|nuke`.

If you remove it and install the same version again, Urbit leaves it suspended until the next update. `|revive %masterwall` in the dojo starts it.

`|nuke %masterwall` in the dojo deletes the app's settings and what it remembers, including which background you had and the display link. Switch the app off before that too. If you nuke it while it is on, the picture on show stays, and you have to choose your own background again in Starscape's settings.

## Safety

See [SECURITY.md](SECURITY.md).

## Source code, and how to check it

The code is at [github.com/Somlus/masterwall](https://github.com/Somlus/masterwall), and Masterwall's page links to it. Your ship installs from ~dister-somlus-savlev. To check that it runs the code of this page, open the Terminal app on your ship and run:

    .^(@uv %cz /=masterwall=)

The answer has to be the line for your version:

| Version | Code fingerprint |
|---|---|
| 0.3.0 | 0vv.8oitr.luhvr.fqq88.61kn4.a4248.8at1p.8t8r2.khhmb.v0qt5.55joj |

## How it works

Starscape keeps its background in the ship's `%settings`, and an open desktop follows changes there. The agent, `app/masterwall.hoon`, changes the two entries for the background on a timer: a link to Wikimedia's picture of the work, 1920 pixels wide and marked `#masterwall` so the app knows its own again. Starscape draws it to cover the screen. The switch for the card changes two more entries, where Starscape keeps which cards are on the desktop, and leaves every other card in them as it's written. Changes to the settings are sent to `/apps/masterwall/change`, which takes them only from the app's own pages.

The list of works is `web/works.txt`, one line each: its Wikidata number, its kind, whether it suits a desktop, its shape, and where its picture is at Wikimedia. The ship picks the desktop's works from it. The pages have a list of their own, `web/works.gz`, with the names, the same pictures and the Wikipedia articles; the card and the display pick from that. `tools/list.mjs` and `tools/slim.mjs` made them, with the corrections in `tools/changes.json`. Whether names on the desktop read best light or dark, the first browser to show a work measures and tells the ship.

Every open page checks every five minutes that Wikimedia answers. If it doesn't, the ship puts up one of the twenty built-in works until it does. Each is an SVG file with no size of its own, so the browser draws it at exactly the window's size. Inside are two images, the whole work and a part of it for tall screens, and rules that choose between them by the window's shape. Their catalogue is `lib/works.hoon`; scripts in `tools/` made both.

Downloaded pictures go from Wikimedia Commons to the browser, which puts each in the same kind of SVG frame (`web/wrap.js`) and sends it to the bucket. The ship never handles the pictures. It signs an address for each single upload and deletion (`lib/bucket.hoon`) and keeps the count of what's stored. `web/plan.js` chooses by your sliders. A stored picture and the one at Wikimedia are known to be the same work, so either can stand in for the other.

The display is `web/show.html`. Its link is a secret kept by the ship, 32 hexadecimal digits; with it, a browser that isn't logged in gets that page, the kinds you have off, and the list, and nothing else.

## Credits

Masterwall is made for **[Starscape](https://github.com/GlueWear/starscape)** by GlueWear (MIT License), which it needs and doesn't include. The libraries `default-agent`, `server`, `skeleton` and `docket`, and the files in `mar/`, come from Urbit (MIT License; the notice is in [licenses/urbit.txt](licenses/urbit.txt)).

The 4,386 works are on Wikimedia Commons, which lists all of them as public domain or CC0. Most of their names come from Wikidata (CC0), many put into English or corrected here. The twenty built-in pictures are in the public domain or CC0. All were made from the files on Wikimedia Commons linked here: reduced to at most 1920 pixels, with a second image of a part for tall screens, and, for some, trimmed of the scan's border or mounting. The app's icon is a made-up picture of a carved woodblock, after the first.

| Work | Artist | Date | Collection | Rights | Source |
|---|---|---|---|---|---|
| Ejiri in Suruga Province | Katsushika Hokusai | about 1830 | Later edition, recut about 1930; picture from visipix.com | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ejiri_in_the_Suruga_province.jpg) |
| Clearing After Rain on Mount Inwang | Jeong Seon | 1751 | National Museum of Korea | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Inwangjesaekdo.jpg) |
| Pine Trees | Hasegawa Tōhaku | late 1500s | Tokyo National Museum; one of a pair of screens | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Hasegawa_Touhaku_-_Pine_Trees_-_Google_Art_Project.jpg) |
| Old Trees, Level Distance (detail) | Guo Xi | about 1080 | Metropolitan Museum of Art; detail of a handscroll | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%E5%8C%97%E5%AE%8B_%E9%83%AD%E7%86%99_%E6%A8%B9%E8%89%B2%E5%B9%B3%E9%81%A0%E5%9C%96_%E5%8D%B7_-Old_Trees,_Level_Distance_MET_DP167812.jpg) |
| Finches and Bamboo | Emperor Huizong | early 1100s | Metropolitan Museum of Art | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%E5%8C%97%E5%AE%8B_%E5%BE%BD%E5%AE%97_%E7%AB%B9%E7%A6%BD%E5%9C%96_%E5%8D%B7-Finches_and_bamboo_MET_DP151504_CRD.jpg) |
| Morning Glories | Suzuki Kiitsu | early 1800s | Metropolitan Museum of Art; one of a pair of screens | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:%E6%9C%9D%E9%A1%94%E5%9B%B3%E5%B1%8F%E9%A2%A8-Morning_Glories_MET_DT1587.jpg) |
| Six Jewel Rivers (detail) | Sakai Ōho | about 1839 | Metropolitan Museum of Art; detail of a handscroll | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:MET_DT372445.jpg) |
| The Port of Rotterdam | Paul Signac | 1907 | Museum Boijmans Van Beuningen | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Paul_Signac_-_The_Port_of_Rotterdam_-_Google_Art_Project.jpg) |
| Digging Beets I | Leon Wyczółkowski | 1893 | National Museum in Warsaw | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Leon_Wycz%C3%B3%C5%82kowski_-_Kopanie_burak%C3%B3w_I.jpg) |
| Jacob’s Dream | Jusepe de Ribera | 1639 | Museo del Prado | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:El_sue%C3%B1o_de_Jacob,_by_Jos%C3%A9_de_Ribera,_from_Prado_in_Google_Earth.jpg) |
| An Unfinished View of the West Gate, Canterbury | Paul Sandby | 1780 to 1785 | Yale Center for British Art | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Paul_Sandby_-_An_Unfinished_View_of_the_West_Gate,_Canterbury_-_Google_Art_Project.jpg) |
| Pond in the Forest | Stanisław Witkiewicz | 1895 | National Museum in Kraków | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Stanis%C5%82aw_Witkiewicz_-_Sadzawka_w_lesie_-_1891.jpg) |
| Morning in a Pine Forest | Ivan Shishkin and Konstantin Savitsky | 1889 | Tretyakov Gallery | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Shishkin,_Ivan_-_Morning_in_a_Pine_Forest.jpg) |
| Summer Evening at the South Beach, Skagen (study) | Peder Severin Krøyer | 1893 | Hirschsprung Collection | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Peder_Severin_Kr%C3%B8yer_-_Summer_evening_at_the_South_Beach,_Skagen._Anna_Acher_and_Marie_Kr%C3%B8yer_-_Google_Art_Project.jpg) |
| Summer’s Day | Berthe Morisot | about 1879 | National Gallery, London | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Berthe_Morisot_-_Jour_d%27%C3%A9t%C3%A9,_1879.jpg) |
| A Basket with Cherries, Apples, Peaches and Grapes | Balthasar van der Ast | 1647 | Private collection | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Balthasar_van_der_Ast_-_A_basket_with_cherries,_apples,_peaches_and_a_bunch_of_grapes,_surrounded_by_apples,_peaches,_shells,_bees_and_a_dragonfly.jpg) |
| Lake Geneva with Mont Blanc at Dawn | Ferdinand Hodler | 1918 | Musée d’Art et d’Histoire Genève | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Hodler_-_Genfersee_mit_Mont-Blanc_in_der_Morgend%C3%A4mmerung_-_1918.jpg) |
| Breezing Up (A Fair Wind) | Winslow Homer | 1873 to 1876 | National Gallery of Art | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Winslow_Homer_-_Breezing_Up_(A_Fair_Wind).jpg) |
| Loch Long | Robert S. Duncanson | 1867 | Indianapolis Museum of Art | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Duncanson,_Robert_Scott_-_Loch_Long_-_Google_Art_Project.jpg) |
| Golden Summer, Eaglemont | Arthur Streeton | 1889 | National Gallery of Australia | Public domain | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Arthur_Streeton_-_Golden_summer,_Eaglemont_-_Google_Art_Project.jpg) |
