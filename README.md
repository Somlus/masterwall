# Masterwall

Works of art as your [Starscape](https://github.com/GlueWear/starscape) desktop background, changing by themselves. An app for Urbit.

![Hokusai's print of travellers in the wind as the desktop background, with the caption at the lower left](screenshots/desktop-full-screen.jpg)

- A new work every 30 minutes, or as often as you like, from 5 minutes to a week.
- Full screen when the picture's shape suits your window. When filling a wide window would cut away more than a third (a quarter for one work), the picture hangs whole on a dark mat. It switches as you resize the window.
- On a phone or tablet held upright, a part of the picture chosen for that shape fills the screen.
- A small frosted glass caption for your desktop: title, artist and date. Point at it or tap it for the buttons *Next picture* and *Keep this picture*.
- Choose the layout.
- Twenty works come with the app. If your ship has S3 storage, you can download up to 4,387 more into it: say how many, or how many MB, and how large a share each of thirteen kinds of art gets. Two kinds, *Violence* and *Nudes and erotic art*, start at nothing: none of their works is copied or shown unless you raise that slider yourself.
- Titles are in English. Where a work's title is in another language, the page shows that too, and says so if the English is our own translation.
- If you like, a question about the work under its title. It's off until you turn it on in the settings.
- Your own background is kept, and comes back when you switch the app off. Choose another background in Starscape and the app stops by itself.

Without storage of your own, the app needs no other server.

| Phone | Tablet, upright |
|---|---|
| <img src="screenshots/phone.jpg" width="260" alt="A painting by Jusepe de Ribera on a phone, with the caption among the icons"> | <img src="screenshots/tablet.jpg" width="400" alt="Hokusai's print again, on a tablet held upright"> |

## Install

You need [Starscape](https://github.com/GlueWear/starscape) on the same ship first. In the dojo:

    |install ~nolset %starscape

Then Masterwall:

    |install ~dister-somlus-savlev %masterwall

It is about 15 MB, nearly all of it pictures. Open Masterwall and press *Start*. The caption comes up at the lower left of your desktop.

![Masterwall's page: the picture that is up, its title, artist and date, and the buttons](screenshots/app-page.jpg)

## The caption

The caption is a small card on your Starscape desktop. *Show the caption*, on Masterwall's page, puts it at the lower left, or takes it away. The first time you press *Start* it goes there by itself; after that only you add, move or remove it. The rest of your desktop stays as it is. If other cards are already at the lower left, it takes the free place nearest to it.

You can drag it anywhere, and drag its corner to change its size. With the question on, make it two squares high. *Move it to the lower left* brings it back.

![The caption with its two buttons](screenshots/caption-buttons.jpg)

On a phone, press and hold Masterwall's icon on Starscape's home screen and choose *Make bigger*. The switch leaves phones alone.

## More pictures

Masterwall's page says whether your storage can be used, and if not, what to do. The storage that GroundSeg makes, with Remote Access on, works as it is. If the page can't reach it although Remote Access is on, switch Remote Access off and on for your ship in GroundSeg, then press *Try again*. Any other S3 storage needs a bucket whose files anyone can read, a key that can add, list and delete files, and cross-site (CORS) rules that allow GET, HEAD, PUT and DELETE from your ship's address, with all headers. Tlon's file hosting can't be used: it has no way for an app to delete a file.

![What the page says while no storage is connected](screenshots/connect-storage.jpg)

- Choose how many pictures and which kinds, then press *Download*. The page first says how many pictures and MB that is, and roughly how long it takes; with a big download it asks once more. It also names the storage address the pictures go to. Until you press the button, nothing is sent there, so check that the address is yours.
- Each picture joins the others as soon as it's stored. Until the first one is, the twenty built-in works are shown.
- The copying is done by a page in your browser. Keep Masterwall's page open, or your Starscape desktop with the caption on it, on a computer. On a phone or tablet only Masterwall's page copies. If you close them, it goes on where it was the next time one is open.
- *Pause* and *Go on* do what they say. *Stop, and keep these* makes what's there the amount you want.
- You can change the amount and the kinds at any time, also while it's copying. Pictures outside your new choice stop being shown at once. Their files are deleted only if you say so; if you keep them, choosing them again needs no copying.
- If your ship's storage address changes, or the public address its pictures are shown from, the copying stops and the built-in works are shown until you agree to the new address on Masterwall's page.
- The pictures come from Wikimedia Commons, at most one a second. Commons lists all of them as public domain or CC0.
- Anyone who has the address of a picture in your storage can open it, and that address contains your ship's name. While copying, Wikimedia sees your ship's web address and which pictures are asked for.
- If your storage goes offline, a built-in work takes over once a page or caption that's open notices, which takes up to five minutes. With neither open, your background can stay plain until the storage is back.

![Choosing which kinds of art to download](screenshots/choosing-pictures.jpg)

![The page while it copies](screenshots/copying.jpg)

If your ship is behind a proxy of your own, let it pass on the name the browser asked for (the `Host` header). Masterwall refuses changes when that name and the page's address differ.

## Remove it

1. If you downloaded pictures, press *Delete all downloaded pictures* and keep the page open until they're gone. Otherwise they stay in your storage, in the folder `masterwall`.
2. Switch Masterwall off. That puts your own background back.
3. Right-click its icon in Starscape and choose *Uninstall*, or type `|uninstall %masterwall` in the dojo.

Do them in that order: an app can't do anything once it has been removed. If you forget to switch it off, choose a background yourself in Starscape's settings: until then a downloaded picture stays up, and in place of a built-in one the desktop is plain. Nothing else is affected.

If you removed it and its downloaded pictures are still in your storage, install it again, type `|revive %masterwall` in the dojo, and press *Delete all downloaded pictures*. It still knows which they are, unless you used `|nuke`.

If you remove it and install the same version again, Urbit leaves it suspended until the next update. `|revive %masterwall` in the dojo starts it.

`|nuke %masterwall` in the dojo deletes the app's settings and what it remembers, including which background you had. Switch the app off before that too. If you nuke it while it is on, the picture on show stays, and you have to choose your own background again in Starscape's settings.

## Safety

See [SECURITY.md](SECURITY.md).

## How it works

Starscape keeps its background in the ship's `%settings`, and an open desktop follows changes there. The agent, `app/masterwall.hoon`, changes the two entries for the background on a timer. The switch for the caption changes two more, where Starscape keeps which cards are on the desktop, and leaves every other card in them as it's written. Each picture is an SVG file with no size of its own, so the browser draws it at exactly the window's size. Inside are two images, the whole work and a part of it for tall screens, and rules that choose between them by the window's shape. Changes to the settings are sent to `/apps/masterwall/change`, which takes them only from the app's own pages. The catalogue is `lib/works.hoon`. Scripts in `tools/` made both.

Downloaded pictures go from Wikimedia Commons to the browser, which puts each in the same kind of SVG frame (`web/wrap.js`) and sends it to the bucket. The ship never handles the pictures. It signs an address for each single upload and deletion (`lib/bucket.hoon`) and keeps the count of what's stored. `web/works.gz` is the list of 4,387 works; `web/plan.js` chooses from it by your shares. `lib/apart.hoon` names the works with violence or nudity, so that the ship itself never shows one while its slider is at nothing.

## Credits

Masterwall is made for **[Starscape](https://github.com/GlueWear/starscape)** by GlueWear (MIT License), which it needs and doesn't include. The libraries `default-agent`, `server`, `skeleton` and `docket`, and the files in `mar/`, come from Urbit (MIT License; the notice is in [licenses/urbit.txt](licenses/urbit.txt)).

The twenty built-in pictures are in the public domain or CC0. All were made from the files on Wikimedia Commons linked here: reduced to at most 1920 pixels, with a second image of a part for tall screens, and, for some, trimmed of the scan's border or mounting. The app's icon is a part of the first.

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
