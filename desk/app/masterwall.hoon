::  masterwall: works of art as your Starscape desktop background
::
::    Every so often, or once if you keep it, it picks a work from its list
::    (/web/works.txt) and puts it on your Starscape desktop, by changing the
::    two entries in %settings where Starscape itself keeps its background:
::
::      desk %starscape, bucket %layout, entries %background, %own-picture
::
::    What was there before is kept, and put back when you switch it off.
::
::    WHERE PICTURES COME FROM. Wikimedia Commons. The list has each work's
::    Wikidata number, its kind and where its picture is; the browser loads
::    the picture from there, and asks Wikidata for the title and artist.
::    Nothing is copied. Twenty works come with the app (/lib/works), for
::    when Wikimedia can't be reached.
::
::    IF WIKIMEDIA DOESN'T ANSWER, an open page or caption says so, and one of
::    the twenty stands in (.away) until the pictures load again.
::
::    THE CARD is this app's card on the Starscape desktop. Which cards are
::    there, and where, is in two more entries of that bucket: %desk, a list
::    as text, and %iconic, the apps that show as an icon. The switch on our
::    page puts our card in that list or takes it out, and so does the very
::    first start. Every other item stays just as it's written. Phones have
::    their own bucket, %phone, which we leave alone.
::
::    It reads and writes those four entries, and touches nothing else outside
::    this desk.
::
::    THE DISPLAY, /apps/masterwall/show, is only works, one after another,
::    filling the screen. It needs only a browser logged in to this ship,
::    not Starscape. The card and the page can put it on the whole screen
::    with one click, in a frame of their own, hence frame-src 'self'.
::
::    WHO CAN DO WHAT. Web pages are only for the owner, logged in. Three
::    things are public, read only. The twenty built-in pictures, at
::    /apps/masterwall/pic/: they have to be, as a background can be loaded
::    from another of the ship's addresses, where the browser isn't logged
::    in. The display, at /apps/masterwall/show/<link>, for a screen such as
::    a TV, to anyone with that link, a secret that {"relink": true}
::    replaces: the page, the kinds left out, and the list of works, nothing
::    else. And that page's code and style, ship.js, show.js and style.css,
::    which are the same for anyone.
::
::    CHANGES come one way: a POST to /apps/masterwall/change from the
::    app's own pages. +from-here checks that it is one. They are not
::    taken as pokes, because another website open in your browser can make
::    it send a poke for you. The body is JSON, one key each:
::
::      {"on": true}                     start. Only true will do, as for the
::                                       next two and "here"
::      {"off": true}                    stop, and put back what was there
::      {"next": true}                   the next work now
::      {"set": "Q123"}                  this work, and keep it. Starts if off
::      {"back": true}                   once stopped: put back what was there
::                                       before, or with false, forget it
::      {"keep": true}                   stay on this one, or stop staying
::      {"minutes": 30}                  change every so often, 1 to 10080
::      {"kind": "animals", "show": true}  a kind in, or out
::      {"light": true, "id": "Q123"}    a browser looked: names read on it as
::                                       on light, or not
::      {"caption": "on"}                the card on the desktop: on, off,
::                                       or corner, to move it there
::      {"here": true}                   load built-in pictures from this
::                                       address
::      {"relink": true}                 a new display link. The old one
::                                       stops
::      {"away": true, "by": "k3f9"}     Wikimedia doesn't load, or does
::
::    "on", "set" and "caption" can have "bare": true with them: that
::    browser has no desktop which the ship hasn't got. See +put-caption
::
::    Built-in pictures load from the address such a request came from, which
::    is always this ship's. No change can name another.
::
/+  default-agent, server, works
/*  page    %html  /web/index/html
/*  tile    %html  /web/card/html
/*  page-js  %js   /web/page/js
/*  card-js  %js   /web/card/js
/*  ship-js  %js   /web/ship/js
/*  display     %html  /web/show/html
/*  display-js  %js   /web/show/js
/*  style   %css   /web/style/css
/*  works-txt  %txt  /web/works/txt
|%
+$  card  card:agent:gall
+$  look  ?(%fit %dark %sand)
::  was: Starscape's two entries as they were, if it had them
::
+$  was  [background=(unit @t) own=(unit @t)]
::  why it's off: never started, switched off, or you chose a background
::
+$  why  ?(%new %off %yours)
+$  state-0
  $:  %0
      on=?
      =why
      every=@dr
      =look
      ask=?
      skip=(set @tas)
      keep=?
      now=(unit @tas)
      seen=(set @tas)
      next=(unit @da)
      origin=@t
      was=(unit was)
  ==
::  token: what our own pages send back with a change. See +from-here
::
+$  state-1
  $:  %1
      on=?
      =why
      every=@dr
      =look
      ask=?
      skip=(set @tas)
      keep=?
      now=(unit @tas)
      seen=(set @tas)
      next=(unit @da)
      origin=@t
      was=(unit was)
      token=@t
  ==
::  away: Wikimedia isn't loading, says the browser .by; .stand is on show
::
+$  away  [since=@da by=@ta stand=@ta]
::  0.2.0 kept pictures in the ship's own storage, in .store. Only what it
::  says of the one that was up is kept
::
+$  state-2
  $:  %2
      on=?
      =why
      every=@dr
      =look
      ask=?
      keep=?
      now=(unit @ta)
      seen=(set @ta)
      next=(unit @da)
      origin=@t
      was=(unit was)
      token=@t
      away=(unit away)
      store=*
  ==
::  now: a work in the list, by its Wikidata number, or one of the twenty
::  off: the kinds left out
::  light: what browsers found of a work: that names read on it as on light,
::  or not. Until one has, it's taken to be dark
::
+$  state-3
  $:  %3
      on=?
      =why
      every=@dr
      keep=?
      now=(unit @ta)
      seen=(set @ta)
      next=(unit @da)
      origin=@t
      was=(unit was)
      token=@t
      away=(unit away)
      off=(set @ta)
      light=(map @ta ?)
  ==
::  link: the display's address for a screen not logged in, a secret
::
+$  state-4
  $:  %4
      on=?
      =why
      every=@dr
      keep=?
      now=(unit @ta)
      seen=(set @ta)
      next=(unit @da)
      origin=@t
      was=(unit was)
      token=@t
      away=(unit away)
      off=(set @ta)
      light=(map @ta ?)
      link=@t
  ==
+$  versioned-state  $%(state-0 state-1 state-2 state-3 state-4)
::  row: one work in the list. See /tools/slim.mjs
::
+$  row  [id=@ta kind=@ta fits=? folder=@t file=@t thumb=@t]
::  val: what %settings keeps
::
+$  val  $~([%n 0] $%([%s p=@t] [%b p=?] [%n p=@] [%a p=(list val)]))
::  item: one on Starscape's desktop, and the same as it was written
::
+$  item  [=json raw=tape]
::  our card at the lower left, three squares wide and one high. Starscape
::  puts a card in the free place nearest to the one asked for, so row 99 is
::  the lowest there is, on any screen
::
++  corner  '{"id":"masterwall","x":0,"y":99,"w":3,"h":1}'
++  in-corner
  |=  =item
  ^-  ?
  ?.  ?=([%o *] json.item)  |
  =/  is  |=([key=@t n=@ta] =(`[%n n] (~(get by p.json.item) key)))
  &((is 'x' '0') (is 'y' '99') (is 'w' '3') (is 'h' '1'))
++  is-mine
  |=  =item
  ^-  ?
  ?.  ?=([%o *] json.item)  |
  =(`[%s 'masterwall'] (~(get by p.json.item) 'id'))
::  the items of a list, each just as it's written. For text already known to
::  be a list in JSON
::
++  split
  |=  txt=tape
  ^-  (list tape)
  =/  left=tape  (slag +((fall (find "[" txt) 0)) txt)
  =/  deep=@ud   0
  =/  quote=?    |
  =/  slash=?    |
  =|  one=tape
  =|  all=(list tape)
  |-  ^-  (list tape)
  ?~  left  ~
  =/  c=@tD  i.left
  ?:  quote
    %=  $
      left   t.left
      one    [c one]
      slash  &(!slash =('\\' c))
      quote  |(slash !=('"' c))
    ==
  ?:  &(=(0 deep) =(']' c))
    ?:  &(=(~ all) (levy one |=(a=@tD (lte a ' '))))  ~
    (flop [(flop one) all])
  ?:  &(=(0 deep) =(',' c))
    $(left t.left, all [(flop one) all], one ~)
  %=  $
    left   t.left
    one    [c one]
    quote  =('"' c)
    deep   ?:(|(=('{' c) =('[' c)) +(deep) ?:(|(=('}' c) =(']' c)) (dec deep) deep))
  ==
++  as-list
  |=  items=(list tape)
  ^-  @t
  (rap 3 '[' (crip (zing (join "," items))) ']' ~)
::  the list of works: a line each, the fields apart by tabs
::
++  read-works
  |=  lines=wain
  ^-  (list row)
  %+  murn  lines
  |=  line=@t
  ^-  (unit row)
  =/  f=(list @t)  (fields line)
  ::  the fourth, its shape, is for the pages
  ::
  ?.  ?=([@ @ @ @ @ @ *] f)  ~
  =/  thumb=@t  ?~(t.t.t.t.t.t.f '' i.t.t.t.t.t.t.f)
  `[(@ta i.f) (@ta i.t.f) =('y' i.t.t.f) i.t.t.t.t.f i.t.t.t.t.t.f thumb]
++  fields
  |=  line=@t
  ^-  (list @t)
  =/  txt=tape  (trip line)
  =|  one=tape
  =|  all=(list @t)
  |-  ^-  (list @t)
  ?~  txt  (flop [(crip (flop one)) all])
  ?:  =('\09' i.txt)  $(txt t.txt, all [(crip (flop one)) all], one ~)
  $(txt t.txt, one [i.txt one])
::  violence and nudity: left out until you put them in
::
++  shut  (silt `(list @ta)`~[%violence %nudes-and-erotic-art])
++  start-state
  ^-  state-4
  [%4 | %new ~m30 | ~ ~ ~ '' ~ '' ~ shut ~ '']
::  0.2.0 kept a downloaded work as a file, q123.svg: it's Q123 in the list
::
++  from-file
  |=  id=@ta
  ^-  @ta
  =/  txt=tape  (trip id)
  =/  n  (lent txt)
  ?.  &((gth n 5) =('q' (snag 0 txt)) =(".svg" (slag (sub n 4) txt)))  id
  (cat 3 'Q' (crip (scag (sub n 5) (slag 1 txt))))
++  most-pages  16
++  new-token
  |=  eny=@
  ^-  @t
  (scot %uv (end [3 16] eny))
::  32 hex digits: no dots, which a web address would take for its ending
::
++  new-link
  |=  eny=@
  ^-  @t
  (crip ((x-co:co 32) (end [3 16] (shas %link eny))))
--
=/  state=state-4  start-state
=/  catalogue=(list row)  (read-works works-txt)
=/  by-id=(map @ta row)
  (malt (turn catalogue |=(=row [id.row row])))
=/  kinds=(set @ta)  (silt (turn catalogue |=(=row kind.row)))
::  the list as the pages get it, and a tag that changes when it does, so a
::  browser may keep it
::
=/  list-text=@t  (of-wain:format works-txt)
=/  works-tag=@t  (scot %uv (mug list-text))
::  what the pages were last told of the card. Nothing yet, after an update
::
=/  told=@tas  %$
::  the open pages, each by a path of its own, the newest first
::
=/  pages=(list path)  ~
^-  agent:gall
=<
|_  =bowl:gall
+*  this  .
    def   ~(. (default-agent this %|) bowl)
    hc    ~(. +> bowl)
++  on-init
  ^-  (quip card _this)
  :_  this(token.state (new-token eny.bowl), link.state (new-link eny.bowl))
  :~  [%pass /eyre/connect %arvo %e %connect [~ /apps/masterwall] dap.bowl]
      hear-desktop:hc
  ==
::
++  on-save  !>(state)
++  on-load
  |=  ole=vase
  ^-  (quip card _this)
  =/  old  !<(versioned-state ole)
  =?  old  ?=(%0 -.old)
    :*  %1  on.old  why.old  every.old  look.old  ask.old  skip.old
        keep.old  now.old  seen.old  next.old  origin.old  was.old
        (new-token eny.bowl)
    ==
  =?  old  ?=(%1 -.old)
    :*  %2  on.old  why.old  every.old  look.old  ask.old
        keep.old  now.old  seen.old  next.old  origin.old  was.old  token.old
        ~  ~
    ==
  =?  old  ?=(%2 -.old)
    :*  %3  on.old  why.old  every.old  keep.old
        (bind now.old from-file)  ~  next.old  origin.old  was.old
        token.old  ~  shut  ~
    ==
  =?  old  ?=(%3 -.old)
    :*  %4  on.old  why.old  every.old  keep.old  now.old  seen.old
        next.old  origin.old  was.old  token.old  away.old  off.old
        light.old  (new-link eny.bowl)
    ==
  ?>  ?=(%4 -.old)
  ::  a new token every time. Open pages are told it at once
  ::
  =.  state  old(token (new-token eny.bowl))
  =^  cards  state  wake-up:hc
  [[tell:hc cards] this]
::
++  on-poke
  |=  [=mark =vase]
  ^-  (quip card _this)
  ?+    mark  (on-poke:def mark vase)
      %handle-http-request
    ?>  visitor:hc
    =+  !<([id=@ta req=inbound-request:eyre] vase)
    =/  old  (sweep:hc /http-response/[id])
    =^  cards  state  (asked:hc id req)
    [(weld old cards) this]
  ==
::
++  on-watch
  |=  =path
  ^-  (quip card _this)
  ?+    path  (on-watch:def path)
      [%http-response @ ~]
    ?>  visitor:hc
    [(sweep:hc path) this]
  ::
  ::  our own pages listen here. Another website can make the browser do it
  ::  too, over and over, and each listener costs work at every change. So
  ::  there's room for so many, and then the oldest has to go
  ::
      [%ui @ ~]
    ?>  &(=(our src):bowl (lte (met 3 i.t.path) 40))
    =/  all=(list ^path)  listeners:hc
    ?>  (lte (lent (skim all |=(a=^path =(a path)))) 1)
    =/  known=(list ^path)
      [path (skim pages |=(a=^path &(!=(a path) (lien all |=(b=^path =(a b))))))]
    =/  rest=(list ^path)
      (skip all |=(a=^path |(=(/ui a) (lien known |=(b=^path =(a b))))))
    =/  line=(list ^path)  (weld known rest)
    =/  over=(list ^path)  (slag most-pages line)
    :_  this(pages (scag most-pages line))
    :-  [%give %fact ~ %json !>(status:hc)]
    ?~(over ~ [%give %kick over `our.bowl]~)
  ::  a page that was open since before 0.2.0
  ::
      [%ui ~]
    ?>  =(our src):bowl
    ?>  (lte (lent (skim listeners:hc |=(a=^path =(/ui a)))) most-pages)
    :_  this
    [%give %fact ~ %json !>(status:hc)]~
  ==
::
++  on-agent
  |=  [=wire =sign:agent:gall]
  ^-  (quip card _this)
  ?+    wire  (on-agent:def wire sign)
      [%write ~]
    ?>  ?=(%poke-ack -.sign)
    ?~  p.sign  `this
    %-  (slog leaf+"masterwall: %settings didn't take a change" ~)
    [~[tell:hc] this]
  ::  something changed in what Starscape keeps: is it the card?
  ::
      [%desktop ~]
    ?+    -.sign  `this
        %kick  [~[hear-desktop:hc] this]
        %fact
      =/  new=@tas  caption:hc
      ?:  =(new told)  `this
      [~[tell:hc] this(told new)]
    ==
  ::
      [%watch @ ~]
    ?+    -.sign  `this
        %kick
      :_  this
      ?.(on.state ~ ~[(listen:hc i.t.wire)])
    ::
        %fact
      ?.  =(%settings-event p.cage.sign)  `this
      =^  cards  state  (heard:hc q.q.cage.sign)
      ?~  cards  `this
      [[tell:hc cards] this]
    ==
  ==
::
++  on-arvo
  |=  [=wire =sign-arvo]
  ^-  (quip card _this)
  ?+    wire  (on-arvo:def wire sign-arvo)
      [%eyre %connect ~]  `this
  ::
      [%next @ ~]
    ?.  ?=([%behn %wake *] sign-arvo)  `this
    ::  only the timer we're waiting for: others were replaced
    ::
    ?.  =(`i.t.wire (bind next.state |=(at=@da (scot %da at))))  `this
    =^  cards  state  advance:hc
    [[tell:hc cards] this]
  ==
::
++  on-peek   |=(path ~)
++  on-leave  on-leave:def
++  on-fail   on-fail:def
--
::
|_  =bowl:gall
+*  here  (scot %p our.bowl)
    when  (scot %da now.bowl)
::
::  +|  %starscape
::
::  web requests: the owner's come from the ship's web server as this ship.
::  Someone not logged in comes as a throwaway comet, and +serve gives them
::  the public pictures only. No other ship can ask
::
++  visitor
  ?:  =(our src):bowl  ?=([%eyre *] sap.bowl)
  =(%pawn (clan:title src.bowl))
::  a web request is answered, and its subscription closed, in the moment it
::  comes. So any other one a visitor still has was never a web request: close
::  it. However many are opened, one stays at most
::
++  sweep
  |=  but=path
  ^-  (list card)
  %+  murn  ~(tap by sup.bowl)
  |=  [=duct who=ship pax=path]
  ^-  (unit card)
  ?:  |(=(our.bowl who) =(but pax))  ~
  `[%give %kick ~[pax] `who]
::  is an agent running here?
::
++  runs
  |=  =dude:gall
  .^(? %gu /[here]/[dude]/[when]/$)
++  ready  &((runs %starscape) (runs %settings))
::  one of Starscape's two entries, if it's there and is text
::
++  entry
  |=  key=?(%background %own-picture)
  ^-  (unit @t)
  =/  raw  (peek key)
  ?~  raw  ~
  =/  got  ((soft ,[%entry %s p=@t]) u.raw)
  ?~(got ~ `p.u.got)
++  peek
  |=  key=?(%background %own-picture %desk %iconic)
  ^-  (unit *)
  =/  pax=path  /[here]/settings/[when]/has-entry/starscape/layout/[key]/noun
  ?.  .^(? %gx pax)  ~
  `.^(* %gx /[here]/settings/[when]/entry/starscape/layout/[key]/noun)
::
++  write
  |=  [key=?(%background %own-picture %desk) val=@t]
  ^-  card
  (put key %s val)
++  put
  |=  [key=?(%background %own-picture %desk %iconic) =val]
  ^-  card
  :*  %pass  /write  %agent  [our.bowl %settings]  %poke
      %settings-event
      !>([%put-entry %starscape %layout key val])
  ==
++  listen
  |=  key=@ta
  ^-  card
  [%pass /watch/[key] %agent [our.bowl %settings] %watch /entry/starscape/layout/[key]]
++  unlisten
  ^-  (list card)
  :~  [%pass /watch/background %agent [our.bowl %settings] %leave ~]
      [%pass /watch/own-picture %agent [our.bowl %settings] %leave ~]
  ==
::
::  +|  %caption
::
::  hear of changes to what Starscape keeps, also while we're switched off. Of
::  all of it, as %settings refuses to be asked for an entry it hasn't got
::
++  hear-desktop
  ^-  card
  [%pass /desktop %agent [our.bowl %settings] %watch /desk/starscape]
::  what's on the desktop: a list, no entry, or something that isn't a list
::
++  desktop
  ^-  $@(?(%none %odd) [%list p=(list item)])
  =/  raw  (peek %desk)
  ?~  raw  %none
  =/  got  ((soft ,[%entry %s p=@t]) u.raw)
  ?~  got  %odd
  =/  json  (de:json:html p.u.got)
  ?.  ?=([~ %a *] json)  %odd
  =/  items=(list ^json)  p.u.json
  =/  raws  (split (trip p.u.got))
  ?.  =((lent raws) (lent items))  %odd
  :-  %list
  |-  ^-  (list item)
  ?~  items  ~
  ?~  raws   ~
  [[i.items i.raws] $(items t.items, raws t.raws)]
++  iconic
  ^-  (list val)
  =/  raw  (peek %iconic)
  ?~  raw  ~
  =/  got  ((soft ,[%entry %a p=(list val)]) u.raw)
  ?~(got ~ p.u.got)
++  is-me  |=(=val =([%s 'masterwall'] val))
::  where our card is: set is the lower left, moved anywhere else
::
++  caption
  ^-  ?(%gone %none %odd %off %set %moved)
  ?.  ready  %gone
  =/  top  desktop
  ?@  top  top
  =/  mine  (skim p.top is-mine)
  ?~  mine  %off
  ?:(&(?=(~ t.mine) (in-corner i.mine) !(lien iconic is-me)) %set %moved)
::  our card at the lower left, last in the list: Starscape gives the earlier
::  ones their place first, so none has to make way for it.
::
::  It may not be possible. With something there that isn't a list, we'd
::  write over it, while an open Starscape puts its own copy back. And with no
::  entry, a browser may have a desktop it hasn't sent yet. It would take ours
::  for the newer one and drop its own. The page looks whether the browser
::  it's in has one; .bare says it hasn't. Others we can't ask: but each sends
::  its desktop at every change, so one that hasn't is rare
::
++  put-caption
  |=  bare=?
  ^-  (unit (list card))
  ?.  ready  ~
  =/  top  desktop
  ?:  ?=(%odd top)  ~
  ?:  &(?=(%none top) !bare)  ~
  =/  all=(list item)  ?@(top ~ p.top)
  =/  icons  iconic
  =/  kept   (skip icons is-me)
  :-  ~
  %+  weld
    ^-  (list card)
    ?:(=(icons kept) ~ ~[(put %iconic %a kept)])
  ^-  (list card)
  ~[(write %desk (as-list (snoc (others all) (trip corner))))]
++  take-caption
  ^-  (list card)
  =/  top  desktop
  ?@  top  ~
  ?.  (lien p.top is-mine)  ~
  ~[(write %desk (as-list (others p.top)))]
++  others
  |=  all=(list item)
  ^-  (list tape)
  (turn (skip all is-mine) |=(=item raw.item))
::
::  is this one of our pictures? A built-in one, or one we marked. What
::  Starscape keeps is JSON, in which the address ends with a quote
::
++  ours
  |=  val=@t
  ^-  ?
  =/  txt  (trip val)
  ?|  ?=(^ (find "/apps/masterwall/pic/" txt))
      ?=(^ (find "#masterwall\"" txt))
  ==
::
::  +|  %works
::
::  what the desktop may change to: the works of the kinds you want, in a
::  shape that fills a screen without cutting off too much
::
++  pool
  ^-  (list @ta)
  %+  murn  catalogue
  |=  =row
  ^-  (unit @ta)
  ?.  &(fits.row !(~(has in off.state) kind.row))  ~
  `id.row
::  the twenty that come with the app
::
++  ids  ^-((list @ta) (turn all:works |=(=work:works ^-(@ta id.work))))
++  find-work
  |=  id=@ta
  ^-  (unit work:works)
  =/  left  all:works
  |-
  ?~  left  ~
  ?:(=(id id.i.left) `i.left $(left t.left))
::  a picture at Wikimedia, as wide as asked. It has to be one of the widths
::  Wikimedia makes: 330, 500, 960, 1280 or 1920
::
++  thumb-url
  |=  [=row width=@ud]
  ^-  @t
  %+  rap  3
  :~  'https://thumb.wikimedia.org/wikipedia/commons/thumb/'
      (end [3 1] folder.row)  '/'  folder.row  '/'  file.row  '/'
      (crip (a-co:co width))  'px-'
      ?:(=('' thumb.row) file.row thumb.row)
  ==
::  what's on show: the present one, or what stands in for it
::
++  shown  ^-((unit @ta) ?~(away.state now.state `stand.u.away.state))
::  may the present one stay up? One of the twenty only if you keep it, and
::  a work whose kind you left out never
::
++  good
  |=  id=@ta
  ^-  ?
  =/  got  (~(get by by-id) id)
  ?~  got  &(keep.state ?=(^ (find-work id)))
  ?:  (~(has in off.state) kind.u.got)  |
  |(keep.state fits.u.got)
::  one by chance, each once before any comes round again
::
++  pick
  |=  [can=(list @ta) up=(unit @ta) seen=(set @ta)]
  ^-  (unit [id=@ta seen=(set @ta)])
  ?~  can  ~
  =/  not-now=(list @ta)
    ?~  up  can
    (skip `(list @ta)`can |=(id=@ta =(id u.up)))
  ?~  not-now  `[i.can (sy i.can ~)]
  =/  fresh=(list @ta)
    (skip `(list @ta)`not-now |=(id=@ta (~(has in seen) id)))
  =/  from=(list @ta)  ?~(fresh not-now fresh)
  =/  id=@ta  (snag (~(rad og eny.bowl) (lent from)) from)
  `[id ?~(fresh (sy id ~) (~(put in seen) id))]
::
::  the picture as Starscape keeps it: a link, and what names are drawn over.
::  Ours at Wikimedia are marked, so we know them again
::
++  pic-url
  |=  id=@ta
  ^-  (unit @t)
  =/  got  (~(get by by-id) id)
  ?^  got  `(cat 3 (thumb-url u.got 1.920) '#masterwall')
  =/  work  (find-work id)
  ?~  work  ~
  `(rap 3 origin.state '/apps/masterwall/pic/' id '.svg?' tag.u.work '#fit' ~)
++  over-of
  |=  id=@ta
  ^-  @t
  ?:  (~(has by by-id) id)
    ?:((~(gut by light.state) id |) 'light' 'dark')
  =/  work  (find-work id)
  ?~(work 'dark' over.u.work)
++  as-own
  |=  [id=@ta url=@t]
  ^-  @t
  (en:json:html (pairs:enjs:format ~[url+s+url over+s+(over-of id)]))
++  as-put
  |=  val=@t
  ^-  ?
  =/  id  shown
  ?~  id  &
  =/  url  (pic-url u.id)
  ?~  url  &
  =/  ours=tape  (trip (rap 3 '{"url":"' u.url '"' ~))
  =(ours (scag (lent ours) (trip val)))
++  show
  ^-  (list card)
  =/  id  shown
  ?~  id  ~
  ?.  ready  ~
  =/  url  (pic-url u.id)
  ?~  url  ~
  ~[(write %own-picture (as-own u.id u.url)) (write %background 'own')]
::
::  +|  %time
::
++  rest
  ^-  (list card)
  ?~  next.state  ~
  [%pass /next/(scot %da u.next.state) %arvo %b %rest u.next.state]~
++  wait
  ^-  (quip card state-4)
  =/  old  rest
  ?:  |(!on.state keep.state)  [old state(next ~)]
  =/  at=@da  (add now.bowl every.state)
  [(snoc old [%pass /next/(scot %da at) %arvo %b %wait at]) state(next `at)]
++  advance
  ^-  (quip card state-4)
  ?.  on.state  [rest state(next ~)]
  =?  state  ?=(~ away.state)
    =/  new  (pick pool now.state seen.state)
    ?~(new state state(now `id.u.new, seen seen.u.new))
  =?  state  ?=(^ away.state)
    state(stand.u.away stand-in)
  =/  cards  show
  =^  more  state  wait
  [(weld cards more) state]
::  this one now, and kept
::
++  put-up
  |=  id=@ta
  ^-  (quip card state-4)
  =.  state  state(now `id, seen (~(put in seen.state) id), keep &)
  =/  cards  show
  =^  more  state  wait
  [(weld cards more) state]
::  one of ours, for while Wikimedia doesn't load
::
++  stand-in
  ^-  @ta
  =/  up  shown
  =/  new  (pick ids up ~)
  ?~(new %ejiri id.u.new)
::  after something changed: may the present one stay?
::
++  settle
  ^-  (quip card state-4)
  ?.  on.state  [~ state]
  ?^  away.state  [~ state]
  ?~  now.state  advance
  ?:((good u.now.state) [~ state] advance)
::  a browser says Wikimedia doesn't load, or loads again. The one that said
::  it doesn't is believed at once when it says it does. Another has to wait
::  half an hour, or two that disagree would swap the picture back and forth
::
++  gone-away
  |=  by=@ta
  ^-  (quip card state-4)
  ?.  =(~ away.state)  [~ state]
  =.  away.state  `[now.bowl by stand-in]
  [?.(on.state ~ show) state]
++  come-back
  |=  by=@ta
  ^-  (quip card state-4)
  =/  old  away.state
  ?~  old  [~ state]
  ?.  |(=(by by.u.old) (gth now.bowl (add ~m30 since.u.old)))
    [~ state]
  =.  away.state  ~
  ?.  on.state  [~ state]
  ::  one you keep comes back. Otherwise another
  ::
  ?:(&(keep.state ?=(^ now.state) (good u.now.state)) [show state] advance)
::  has Starscape still got one of our pictures up? It may not after the app
::  was removed and installed again
::
++  still-up
  ^-  ?
  ?.  ready  &
  &(=([~ 'own'] (entry %background)) up)
++  up
  ^-  ?
  =/  own  (entry %own-picture)
  ?~(own | (ours u.own))
::  after an update: carry on where we were
::
++  wake-up
  ^-  (quip card state-4)
  =/  bind=(list card)
    :*  [%pass /eyre/connect %arvo %e %connect [~ /apps/masterwall] dap.bowl]
        [%pass /desktop %agent [our.bowl %settings] %leave ~]
        hear-desktop
        (sweep /)
    ==
  ?.  on.state  [bind state]
  ?.  still-up
    ::  a background was chosen while we were away: it stays
    ::
    =/  back=(list card)  ?:(up (restore |) ~)
    =^  cards  state  (stop %yours)
    [:(weld bind cards back) state]
  =^  moved  state  settle
  ?^  moved  [(weld bind moved) state]
  =/  cards  show
  ?:  |(keep.state &(?=(^ next.state) (gth u.next.state now.bowl)))
    [(weld bind cards) state]
  =^  more  state  wait
  [:(weld bind cards more) state]
::
::  +|  %changes
::
++  act
  |=  [=json from=@t]
  ^-  (quip card state-4)
  ?>  ?=([%o *] json)
  =/  has  ~(has by p.json)
  =/  get  |=(key=@t (~(got by p.json) key))
  =/  bare  =([~ %b &] (~(get by p.json) 'bare'))
  ?:  (has 'on')        ?>((flag (get 'on')) (start from bare ~))
  ?:  (has 'off')       ?>((flag (get 'off')) (stop %off))
  ?:  (has 'next')      ?>(&((flag (get 'next')) on.state) advance)
  ?:  (has 'set')
    =/  id=@ta  (@ta (text (get 'set')))
    ?<  (~(has in off.state) kind:(~(got by by-id) id))
    ?.  on.state  (start from bare `id)
    (put-up id)
  ?:  (has 'back')
    ?>  !on.state
    ?.  (flag (get 'back'))  [~ state(was ~)]
    ?>  &(?=(^ was.state) (runs %settings))
    [(restore &) state(was ~, why %off)]
  ?:  (has 'keep')
    =.  keep.state  (flag (get 'keep'))
    ::  keeping what stands in means that one, also after Wikimedia is back
    ::
    =?  now.state  &(keep.state ?=(^ away.state))  shown
    wait
  ?:  (has 'minutes')
    =/  n=@ud  (whole (get 'minutes'))
    ?>  &((gte n 1) (lte n 10.080))
    =.  every.state  (mul n ~m1)
    =.  keep.state  |
    wait
  ?:  (has 'kind')
    =/  kind=@ta  (@ta (text (get 'kind')))
    ?>  (~(has in kinds) kind)
    =.  off.state
      ?:  (flag (get 'show'))
        (~(del in off.state) kind)
      (~(put in off.state) kind)
    ::  one kind at least
    ::
    ?<  =(kinds off.state)
    settle
  ?:  (has 'light')
    =/  id=@ta  (@ta (text (get 'id')))
    ?>  (~(has by by-id) id)
    =/  before  (over-of id)
    =.  light.state  (~(put by light.state) id (flag (get 'light')))
    ?:  |(!on.state !=(`id shown) =(before (over-of id)))  [~ state]
    [show state]
  ?:  (has 'caption')
    =/  what  (text (get 'caption'))
    =/  here   caption
    =/  there  ?=(?(%set %moved) here)
    :_  state
    ?+  what  ~|(%no-such-place !!)
      %on      ?:(there ~ (need (put-caption bare)))
      %off     take-caption
      %corner  ?>(there (need (put-caption |)))
    ==
  ?:  (has 'away')
    =/  by=@ta  (text (get 'by'))
    ::  %ta and not %tas: a browser's own name may start with a digit
    ::
    ?>  &((lte (met 3 by) 40) ((sane %ta) by))
    ?:((flag (get 'away')) (gone-away by) (come-back by))
  ?:  (has 'relink')
    ?>  (flag (get 'relink'))
    [~ state(link (new-link eny.bowl))]
  ?:  (has 'here')
    ?>  (flag (get 'here'))
    =.  origin.state  from
    [?.(on.state ~ show) state]
  ~|(%no-such-change !!)
::
++  flag   |=(=json ?>(?=([%b *] json) p.json))
++  text   |=(=json ?>(&(?=([%s *] json) (lte (met 3 p.json) 200)) p.json))
++  whole
  |=  =json
  ^-  @ud
  ?>  &(?=([%n *] json) (lte (met 3 p.json) 6))
  (rash p.json dem)
::  an address like https://ship.example or http://localhost:8080 and no more:
::  it goes into a page's style and headers. The name may also be an IPv6
::  address, as in http://[fd00::1]:8080
::
++  is-address  |=(val=@t ^-(? ?=(^ (name-in val web-address))))
++  web-address  ;~(pfix ;~(pose (jest 'https://') (jest 'http://')) web-name)
++  web-name
  ;~  plug
    ;~  pose
      %+  cook  |=(a=tape ^-(@t (rap 3 '[' (crip a) ']' ~)))
      (ifix [sel ser] (plus ;~(pose (shim 'a' 'f') (shim '0' '9') col dot)))
    ::
      (cook |=(a=tape ^-(@t (crip a))) (plus ;~(pose (shim 'a' 'z') (shim '0' '9') dot hep)))
    ==
    ;~(pose ;~(pfix col (cook |=(a=tape ^-(@t (crip a))) (plus (shim '0' '9')))) (easy ''))
  ==
::  the name in one, without the port
::
++  name-in
  |*  [val=@t rule=rule]
  ^-  (unit @t)
  ?:  (gth (met 3 val) 200)  ~
  (bind (rush val rule) |=([name=@t port=@t] name))
::
::  switch on: with a work you chose, or one by chance
::
++  start
  |=  [from=@t bare=? want=(unit @ta)]
  ^-  (quip card state-4)
  ?>  ready
  =.  origin.state  from
  ?:  on.state  [show state]
  ::  only the very first time, and not if you've already put it somewhere
  ::
  =/  first=(list card)
    ?.  =(%new why.state)  ~
    =/  there  caption
    ?:  ?=(?(%set %moved) there)  ~
    (fall (put-caption bare) ~)
  =/  back  (entry %background)
  =/  own   (entry %own-picture)
  ::  never take one of our own pictures for what was there before. And if what
  ::  was there the last time was never put back, hold on to that
  ::
  =?  back  &(?=(^ own) (ours u.own) =(`'own' back))  ~
  =?  own   &(?=(^ own) (ours u.own))  ~
  =?  was.state  ?=(~ was.state)  `[back own]
  =.  on.state  &
  =^  cards  state  ?~(want advance (put-up u.want))
  :_  state
  :(weld cards unlisten ~[(listen %background) (listen %own-picture)] first)
::  put back what was there. If it had nothing, what Starscape starts with
::
++  restore
  |=  both=?
  ^-  (list card)
  ?~  was.state  ~
  ?.  (runs %settings)  ~
  =/  own  (write %own-picture (fall own.u.was.state 'null'))
  ?.  both  ~[own]
  ~[(write %background (fall background.u.was.state 'first')) own]
++  stop
  |=  =why
  ^-  (quip card state-4)
  ?.  on.state  [~ state]
  ::  what was there before is kept until it's put back: if something else took
  ::  our place, that may not have been your doing. The page offers it
  ::
  =/  back=(list card)  ?:(=(%off why) (restore &) ~)
  =?  was.state  ?=(^ back)  ~
  [:(weld unlisten rest back) state(on |, why why, next ~)]
::  Starscape's background was changed, by us or by you
::
++  heard
  |=  raw=*
  ^-  (quip card state-4)
  ?.  on.state  [~ state]
  =/  got
    ((soft ,[%put-entry %starscape %layout key=@tas %s val=@t]) raw)
  ?~  got  [~ state]
  ?+    key.u.got  [~ state]
      %background
    ?:  =('own' val.u.got)  [~ state]
    ::  you chose another: yours stays, and your own picture, if you had
    ::  one, goes back to where Starscape keeps it
    ::
    =/  back  (restore |)
    =^  cards  state  (stop %yours)
    [(weld cards back) state]
  ::
      %own-picture
    ?.  (ours val.u.got)  (stop %yours)
    ::  it's marked as ours, but is it the picture we put there? Something
    ::  else can write here too. Put ours back
    ::
    [?:((as-put val.u.got) ~ show) state]
  ==
::
::  +|  %pages
::
++  tell  `card`[%give %fact [/ui listeners] %json !>(status)]
++  listeners
  ^-  (list path)
  %+  murn  ~(tap by sup.bowl)
  |=  [=duct who=ship pax=path]
  ^-  (unit path)
  ?.(&(=(our.bowl who) ?=([%ui *] pax)) ~ `pax)
++  status
  ^-  json
  =,  enjs:format
  %-  pairs
  :~  on+b+on.state
      why+s+why.state
      starscape+b+ready
      minutes+(numb (div every.state ~m1))
      caption+s+caption
      keep+b+keep.state
      next+?~(next.state ~ (time u.next.state))
      address+s+origin.state
      token+s+token.state
      now+now-json
      away+b+?=(^ away.state)
      back+b+&(!on.state ?=(^ was.state))
      trial+trial
      off+a+(turn ~(tap in off.state) |=(k=@ta s+k))
      list+s+(cat 3 '/apps/masterwall/works.txt?' works-tag)
      works+a+(turn all:works as-json)
      display+s+(cat 3 '/apps/masterwall/show/' link.state)
  ==
::  a work in the list: where its picture is. Its title and artist the
::  pages ask of Wikidata
::
++  now-json
  ^-  json
  =/  id  shown
  ?~  id  ~
  =/  got  (~(get by by-id) u.id)
  ?~  got  (fall (bind (find-work u.id) as-json) ~)
  =,  enjs:format
  %-  pairs
  :~  id+s+u.id
      live+b+&
      kind+s+kind.u.got
      folder+s+folder.u.got
      file+s+file.u.got
      thumb+s+thumb.u.got
      pic+s+(thumb-url u.got 1.920)
      over+s+(over-of u.id)
      measured+b+(~(has by light.state) u.id)
  ==
::  a picture to try, to see whether Wikimedia loads: small, as it's only to
::  see that it comes
::
++  trial
  ^-  json
  ?~  away.state  ~
  =/  got=(unit row)
    ?:  &(?=(^ now.state) (~(has by by-id) u.now.state))
      (~(get by by-id) u.now.state)
    =/  can  pool
    ?~(can ~ (~(get by by-id) i.can))
  ?~  got  ~
  s+(thumb-url u.got 330)
++  as-json
  |=  =work:works
  ^-  json
  =,  enjs:format
  %-  pairs
  :~  id+s+id.work           title+s+title.work
      artist+s+artist.work   year+s+year.work
      place+s+place.work     question+s+question.work
      credit+s+credit.work   source+s+source.work
      licence+s+licence.work
      lo+(numb lo.work)      hi+(numb hi.work)      shape+(numb shape.work)
      over+s+over.work
      pic+s+(rap 3 '/apps/masterwall/pic/' id.work '.svg?' tag.work ~)
  ==
::
::  did this come from one of our own pages, at one of this ship's addresses?
::  If so, which address. All of this has to hold:
::
::    - the owner is logged in
::    - the browser says a page at this same address sent it. A web page
::      can't change or leave out what the browser says here. On https the
::      browser compares the two itself (sec-fetch-site), and the names have
::      to be the same too. Only the names, as a proxy in front of the ship
::      often leaves out the port. On plain http the browser may not say, so
::      we compare the whole of the page's address with the one asked
::    - it has our token, which other websites can't read
::
++  from-here
  |=  req=inbound-request:eyre
  ^-  (unit @t)
  ?.  &(authenticated.req =(our src):bowl)  ~
  =/  get  |=(key=@t (get-header:http key header-list.request.req))
  =/  origin  (get 'origin')
  ?~  origin  ~
  =/  host  (get 'host')
  =/  site  (get 'sec-fetch-site')
  =/  same=?
    ?^  site
      ?&  =('same-origin' u.site)
          ?~  host  &
          =/  name  (name-in (crip (cass (trip u.host))) web-name)
          &(?=(^ name) =(name (name-in u.origin web-address)))
      ==
    ?~  host  |
    ?|  =(u.origin (cat 3 'http://' u.host))
        =(u.origin (cat 3 'https://' u.host))
    ==
  ?.  same  ~
  ?.  &(!=('' token.state) =([~ token.state] (get 'x-masterwall')))  ~
  ?.((is-address u.origin) ~ origin)
::  a web request: a change, or something to read
::
++  asked
  |=  [id=@ta req=inbound-request:eyre]
  ^-  (quip card state-4)
  =/  line  (parse-request-line:server url.request.req)
  ?.  ?&  =(%'POST' method.request.req)
          =(/apps/masterwall/change site.line)
          =(~ ext.line)
      ==
    [(serve id req) state]
  ?.  &(authenticated.req =(our src):bowl)  [(no id 403 'login') state]
  =/  from  (from-here req)
  ?~  from  [(no id 403 'page') state]
  =/  body  body.request.req
  ?~  body  [(no id 400 'form') state]
  ?:  (gth p.u.body 100.000)  [(no id 413 'form') state]
  =/  json  (de:json:html q.u.body)
  ?.  ?=([~ %o *] json)  [(no id 400 'form') state]
  ::  a request that isn't well formed changes nothing
  ::
  =/  did  (mule |.((act u.json u.from)))
  ?:  ?=(%| -.did)  [(no id 400 'form') state]
  =^  cards  state  p.did
  ::  of the card we tell once %settings has the change: see /desktop
  ::
  ?:  &((~(has by p.u.json) 'caption') ?=(^ cards))
    [(weld cards (plain id 204)) state]
  [[tell (weld cards (plain id 204))] state]
++  answer
  |=  [id=@ta code=@ud =json]
  ^-  (list card)
  %+  give-simple-payload:app:server  id
  ^-  simple-payload:http
  :_  `(as-octs:mimes:html (en:json:html json))
  [code ~[['content-type' 'application/json'] ['cache-control' 'no-store'] ['x-content-type-options' 'nosniff']]]
++  no  |=([id=@ta code=@ud why=@t] (answer id code (frond:enjs:format %no s+why)))
++  plain
  |=  [id=@ta code=@ud]
  ^-  (list card)
  %+  give-simple-payload:app:server  id
  `simple-payload:http`[[code ~[['cache-control' 'no-store']]] ~]
::
++  serve
  |=  [id=@ta req=inbound-request:eyre]
  ^-  (list card)
  %+  give-simple-payload:app:server  id
  ^-  simple-payload:http
  =/  line  (parse-request-line:server url.request.req)
  =/  site=(list @t)
    ?.  ?=([%apps %masterwall *] site.line)  ~['?']
    t.t.site.line
  =/  sit  (skip site |=(a=@t =('' a)))
  ?.  ?=(?(%'GET' %'HEAD') method.request.req)
    [[405 ~[['allow' 'GET, HEAD']]] ~]
  ::  the one public thing: a picture that comes with the app
  ::
  ?:  &(?=([%pic @ ~] sit) =([~ ~.svg] ext.line))
    =/  work  (find-work i.t.sit)
    ?~  work  gone
    =/  pax=path  /[here]/[q.byk.bowl]/[when]/pic/[id.u.work]/svg
    ?.  .^(? %cu pax)  gone
    :_  `(as-octs:mimes:html .^(@t %cx pax))
    :-  200
    :~  ['content-type' 'image/svg+xml']
        ['cache-control' 'private, max-age=31536000, immutable']
        ['x-content-type-options' 'nosniff']
        :-  'content-security-policy'
        'default-src \'none\'; img-src data:; style-src \'unsafe-inline\'; sandbox'
    ==
  ::  the display by its link, for a screen not logged in: the page, the
  ::  kinds left out, and the list. With any other link, nothing
  ::
  ?:  ?=([%show @ *] sit)
    ?.  =(i.t.sit link.state)  gone
    ?+    [t.t.sit ext.line]  gone
        [~ ~]  (file 'text/html; charset=utf-8' display)
    ::
        [[%status ~] ~ %json]
      =,  enjs:format
      :_  =-  `(as-octs:mimes:html (en:json:html -))
          %-  pairs
          :~  off+a+(turn ~(tap in off.state) |=(k=@ta s+k))
              list+s+(rap 3 '/apps/masterwall/show/' link.state '/works.txt?' works-tag ~)
          ==
      [200 ~[['content-type' 'application/json'] ['cache-control' 'no-store'] ['x-content-type-options' 'nosniff']]]
    ::
        [[%works ~] ~ %txt]
      :_  `(as-octs:mimes:html list-text)
      :-  200
      :~  ['content-type' 'text/plain; charset=utf-8']
          ['cache-control' 'private, max-age=31536000, immutable']
          ['x-content-type-options' 'nosniff']
      ==
    ==
  ::  and the code and the look of that page, the same for anyone
  ::
  ?:  =([/show `%js] [sit ext.line])  (file 'text/javascript; charset=utf-8' display-js)
  ?:  =([/ship `%js] [sit ext.line])  (file 'text/javascript; charset=utf-8' ship-js)
  ?:  =([/style `%css] [sit ext.line])  (file 'text/css; charset=utf-8' style)
  ::  everything else is the owner's
  ::
  ?.  &(authenticated.req =(our src):bowl)
    ?:  &(=(~ ext.line) !?=([%token ~] sit))
      =/  back=@t  ?:(?=([%show ~] sit) '/apps/masterwall/show' '/apps/masterwall')
      [[307 ~[['location' (cat 3 '/~/login?redirect=' back)] ['cache-control' 'no-store']]] ~]
    [[403 ~[['cache-control' 'no-store']]] ~]
  ?+    [sit ext.line]  gone
  ::  what a page sends back with a change, for one that was open over an update
  ::
      [[%token ~] ~]
    :_  `(as-octs:mimes:html (en:json:html (frond:enjs:format %token s+token.state)))
    [200 ~[['content-type' 'application/json'] ['cache-control' 'no-store'] ['x-content-type-options' 'nosniff']]]
  ::
      [[%works ~] ~ %txt]
    :_  `(as-octs:mimes:html list-text)
    :-  200
    :~  ['content-type' 'text/plain; charset=utf-8']
        ['cache-control' 'private, max-age=31536000, immutable']
        ['x-content-type-options' 'nosniff']
    ==
  ::
      [~ ~]                    (file 'text/html; charset=utf-8' page)
      [[%card ~] ~]            (file 'text/html; charset=utf-8' tile)
      [[%show ~] ~]            (file 'text/html; charset=utf-8' display)
      [[%page ~] ~ %js]        (file 'text/javascript; charset=utf-8' page-js)
      [[%card ~] ~ %js]        (file 'text/javascript; charset=utf-8' card-js)
  ==
++  gone  `simple-payload:http`[[404 ~[['cache-control' 'no-store']]] ~]
::  pictures come from Wikimedia, names from Wikidata, and the twenty from
::  this ship, at the address they were last shown from
::
++  file
  |=  [type=@t body=@t]
  ^-  simple-payload:http
  :_  `(as-octs:mimes:html body)
  :-  200
  :~  ['content-type' type]
      ['cache-control' 'private, no-cache']
      ['x-content-type-options' 'nosniff']
      ['referrer-policy' 'no-referrer']
      :-  'content-security-policy'
      %+  rap  3
      :~  'default-src \'none\'; script-src \'self\'; style-src \'self\'; '
          'connect-src \'self\' https://thumb.wikimedia.org https://www.wikidata.org'
          '; img-src \'self\' https://thumb.wikimedia.org '  origin.state
          '; frame-src \'self\'; frame-ancestors \'self\'; base-uri \'none\'; form-action \'none\''
      ==
  ==
--
