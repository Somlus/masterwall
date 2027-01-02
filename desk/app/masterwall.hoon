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
::    the picture from there. Nothing is copied. The titles are in a second
::    list, /web/works.gz, which only the pages read. Twenty works come with
::    the app (/lib/works), for when Wikimedia can't be reached.
::
::    IF WIKIMEDIA DOESN'T ANSWER, an open page or caption says so, and one of
::    the twenty stands in (.away) until the pictures load again.
::
::    ADVANCED (.deep) is off until you switch it on. With it, each kind has
::    a slider instead of a switch, and pictures can be copied into the
::    ship's own S3 storage; the open page does the copying, and /lib/bucket
::    signs its requests with the key in %storage, which it reads and never
::    changes. Once any are stored, those are shown. A stored q123.svg and
::    Q123 in the list are the same work. So whenever a file can't be used,
::    the same work comes from Wikimedia instead: see +real. That's so while
::    the storage doesn't load (.lost), isn't connected, or Advanced is off.
::
::    .off, the kinds left out, holds in both. In Advanced it follows the
::    sliders, and switching Advanced on sets the sliders by it.
::
::    THE CARD is this app's card on the Starscape desktop. Which cards are
::    there, and where, is in two more entries of that bucket: %desk, a list
::    as text, and %iconic, the apps that show as an icon. The switch on our
::    page puts our card in that list or takes it out, and so does the very
::    first start. Every other item stays just as it's written. Phones have
::    their own bucket, %phone, which we leave alone.
::
::    It reads %storage, reads and writes those four entries, and touches
::    nothing else outside this desk.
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
::      {"deep": true}                   Advanced on, or off. Off deletes
::                                       nothing
::      {"lost": true, "by": "k3f9"}     the storage doesn't load, or does
::      {"look": "fit"}                  fit, dark or sand: the mat around
::                                       stored and built-in pictures
::      {"shares": {"landscapes": 50}}   the sliders, 0 to 100, of every kind
::      {"op": "put", ...}               the storage: see +do in /lib/bucket
::
::    The last four are for Advanced only.
::
::    "on", "set" and "caption" can have "bare": true with them: that
::    browser has no desktop which the ship hasn't got. See +put-caption
::
::    Built-in pictures load from the address such a request came from, which
::    is always this ship's. No change can name another.
::
/+  default-agent, server, works, bucket
/*  page    %html  /web/index/html
/*  tile    %html  /web/card/html
/*  page-js  %js   /web/page/js
/*  card-js  %js   /web/card/js
/*  ship-js  %js   /web/ship/js
/*  display     %html  /web/show/html
/*  display-js  %js   /web/show/js
/*  style   %css   /web/style/css
/*  bucket-js  %js  /web/bucket/js
/*  plan-js    %js  /web/plan/js
/*  wrap-js    %js  /web/wrap/js
/*  words-js   %js  /web/words/js
/*  works-txt  %txt  /web/works/txt
/*  works-gz   %gz   /web/works/gz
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
::  here .away was about the storage, as 0.2.0 had nothing at Wikimedia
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
      =store:bucket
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
::  now: also a stored file, q123.svg
::  deep: Advanced is on. The rest here is only for that
::  lost: the storage isn't loading, says the browser .by
::
+$  lost  [since=@da by=@ta]
+$  state-5
  $:  %5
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
      deep=?
      =look
      lost=(unit lost)
      =store:bucket
  ==
+$  versioned-state
  $%(state-0 state-1 state-2 state-3 state-4 state-5)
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
  ^-  state-5
  [%5 | %new ~m30 | ~ ~ ~ '' ~ '' ~ shut ~ '' | %fit ~ new-store:bucket]
::  the kinds of art you'd left out before they had sliders
::
++  old-kinds
  |=  skip=(set @tas)
  ^-  (map @ta @ud)
  ?:  =(~ skip)  ~
  =/  off
    |=(ids=(list @tas) (lien ids |=(id=@tas (~(has in skip) id))))
  %-  ~(gas by *(map @ta @ud))
  %+  turn
    ^-  (list [@ta (list @tas)])
    :~  [%landscapes ~[%land]]               [%sea-and-boats ~[%land]]
        [%winter-scenes ~[%land]]            [%people-and-daily-life ~[%people]]
        [%portraits ~[%people]]              [%history-and-legends ~[%people]]
        [%towns-and-buildings ~[%town]]      [%animals ~[%nature]]
        [%still-life-and-flowers ~[%nature]]  [%religious ~[%belief]]
        [%asian-and-middle-eastern ~[%asia]]
    ==
  |=([id=@ta ids=(list @tas)] [id ?:((off ids) 0 50)])
::  a stored file, q123.svg, is the work Q123 in the list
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
=/  state=state-5  start-state
=/  catalogue=(list row)  (read-works works-txt)
=/  by-id=(map @ta row)
  (malt (turn catalogue |=(=row [id.row row])))
=/  kinds=(set @ta)  (silt (turn catalogue |=(=row kind.row)))
::  changes when the pages' list does, so a browser may keep the list
::
=/  works-tag=@t  (scot %uv (mug works-gz))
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
        ~  =/(new new-store:bucket new(shares (old-kinds skip.old)))
    ==
  ::  Advanced is on for those who had pictures downloaded, or on their way.
  ::  For the others the kinds stay left out that they had at nothing
  ::
  =?  old  ?=(%2 -.old)
    =/  deep=?
      ?|  ?=(^ have.store.old)  ?=(^ due.store.old)
          &(run.store.old todo.store.old)
      ==
    =/  off=(set @ta)  ?:(=(~ shares.store.old) shut (left-out:hc shares.store.old))
    =?  shares.store.old  deep  (level:hc off shares.store.old)
    :*  %5  on.old  why.old  every.old  keep.old
        ?:(deep now.old (bind now.old from-file))
        ?:(deep seen.old ~)  next.old  origin.old  was.old
        token.old  ~  off  ~  (new-link eny.bowl)
        deep  look.old
        ?.(deep ~ (bind away.old |=(=away [since.away by.away])))
        store.old
    ==
  =?  old  ?=(%3 -.old)
    :*  %4  on.old  why.old  every.old  keep.old  now.old  seen.old
        next.old  origin.old  was.old  token.old  away.old  off.old
        light.old  (new-link eny.bowl)
    ==
  =?  old  ?=(%4 -.old)
    :*  %5  on.old  why.old  every.old  keep.old  now.old  seen.old
        next.old  origin.old  was.old  token.old  away.old  off.old
        light.old  link.old  |  %fit  ~  new-store:bucket
    ==
  ?>  ?=(%5 -.old)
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
::  is this one of our pictures? A built-in one, a stored one, or one we
::  marked. What Starscape keeps is JSON, in which the address ends with a
::  quote
::
++  ours
  |=  val=@t
  ^-  ?
  =/  txt  (trip val)
  ?|  ?=(^ (find "/apps/masterwall/pic/" txt))
      ?=(^ (find "#masterwall\"" txt))
      ?=(^ (find (trip (cat 3 '/' (folder:bucket our.bowl))) txt))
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
::  those of one kind
::
++  pool-of
  |=  kind=@ta
  ^-  (list @ta)
  %+  murn  catalogue
  |=(=row ^-((unit @ta) ?.(&(fits.row =(kind kind.row)) ~ `id.row)))
::  the twenty that come with the app, but for the kinds left out. If that
::  leaves none: all. None is violent or nude
::
++  ids
  ^-  (list @ta)
  =/  some
    (skip all:works |=(=work:works (~(has in off.state) kind.work)))
  (turn ?~(some all:works some) |=(=work:works ^-(@ta id.work)))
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
++  shown
  ^-  (unit @ta)
  =/  id=(unit @ta)  (bind now.state real)
  ?~  away.state  id
  ?:  &(?=(^ id) (is-file u.id))  id
  `stand.u.away.state
::  may the present one stay up? One of the twenty only if you keep it, and
::  a work whose kind you left out never. Once there are stored ones, those
::  take over
::
++  good
  |=  id=@ta
  ^-  ?
  =/  got  (~(get by by-id) (from-file id))
  ?~  got  &(keep.state ?=(^ (find-work id)))
  ?:  (~(has in off.state) kind.u.got)  |
  ?:  |(keep.state (is-file (real id)))  &
  &(fits.u.got =(~ files))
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
::  one from Wikimedia by chance. In Advanced first a kind, by the sliders,
::  and then a work of that kind
::
++  pick-live
  ^-  (unit [id=@ta seen=(set @ta)])
  ?.  deep.state  (pick pool now.state seen.state)
  =/  all=(list [kind=@ta n=@ud])
    %+  turn  ~(tap in (~(dif in kinds) off.state))
    |=(kind=@ta [kind (max 1 (~(gut by shares.store.state) kind 0))])
  =/  sum=@ud  (roll all |=([[* n=@ud] sum=@ud] (add n sum)))
  ?:  =(0 sum)  (pick pool now.state seen.state)
  =/  at=@ud  (~(rad og (shas %kind eny.bowl)) sum)
  =/  kind=@ta
    |-  ^-  @ta
    ?~  all  %$
    ?:((lth at n.i.all) kind.i.all $(at (sub at n.i.all), all t.all))
  =/  can  (pool-of kind)
  =/  new  (pick can now.state seen.state)
  ?~  new  (pick pool now.state seen.state)
  `[id.u.new (~(uni in (~(dif in seen.state) (silt can))) seen.u.new)]
::
::  +|  %stored
::
++  is-file  |=(id=@ta ?=(^ (type-of:bucket id)))
++  host-of
  |=  address=@t
  ^-  @t
  =/  txt  (trip address)
  =/  at   (find "://" txt)
  ?~(at '' (crip (slag (add 3 u.at) txt)))
++  store-link  (look:bucket bowl (host-of origin.state))
::  the storage, if it's connected and is the one our files are in
::
++  place
  ^-  (unit place:bucket)
  ?.  deep.state  ~
  =/  =link:bucket  store-link
  ?.  ?=(%ready -.link)  ~
  ?.(=(where.store.state (where-is:bucket place.link)) ~ `place.link)
::  are there pictures in the storage, while you haven't agreed to its address
::  as it is now? Until you do, works come from Wikimedia
::
++  confirm
  ^-  ?
  ?:  |(!deep.state =(~ have.store.state))  |
  =/  =link:bucket  store-link
  &(?=(%ready -.link) !=(where.store.state (where-is:bucket place.link)))
::  a file that's ours, in what you chose, and of a kind you want. One whose
::  work isn't in the list is never shown
::
++  has-file
  |=  id=@ta
  ^-  ?
  ?.  (~(has by have.store.state) id)  |
  ?:  (~(has in rest.store.state) id)  |
  =/  got  (~(get by by-id) (from-file id))
  ?~(got | !(~(has in off.state) kind.u.got))
++  in-use  (sub ~(wyt by have.store.state) ~(wyt in rest.store.state))
::  the stored pictures the desktop may change to, now
::
++  files
  ^-  (list @ta)
  ?:  |(!deep.state ?=(^ lost.state) =(~ have.store.state))  ~
  ?:  =(~ place)  ~
  (skim ~(tap in ~(key by have.store.state)) has-file)
::  a stored file as it is, if it can be used now. If not: the same work from
::  Wikimedia
::
++  real
  |=  id=@ta
  ^-  @ta
  ?.  (is-file id)  id
  ?:  ?&  deep.state  ?=(~ lost.state)  (has-file id)
          !=(~ place)
      ==
    id
  (from-file id)
::  sliders to go with the kinds left out, and the other way around. With
::  all at nothing it's as if none was set
::
++  level
  |=  [off=(set @ta) shares=(map @ta @ud)]
  ^-  (map @ta @ud)
  %-  ~(gas by *(map @ta @ud))
  %+  turn  ~(tap in kinds)
  |=  kind=@ta
  =/  n  (~(gut by shares) kind 0)
  [kind ?:((~(has in off) kind) 0 ?:(=(0 n) 50 n))]
++  left-out
  |=  shares=(map @ta @ud)
  ^-  (set @ta)
  =/  off=(set @ta)
    (silt (skim ~(tap in kinds) |=(kind=@ta =(0 (~(gut by shares) kind 0)))))
  ?:(=(kinds off) shut off)
::  the mat, for pictures that have one
::
++  mat  ^-(look ?:(deep.state look.state %fit))
::
::  the picture as Starscape keeps it: a link, and what names are drawn over.
::  Ours at Wikimedia are marked, so we know them again. The id is one from
::  +shown or +real
::
++  pic-url
  |=  id=@ta
  ^-  (unit @t)
  ?:  (is-file id)
    =/  at  place
    ?~  at  ~
    `(rap 3 (public-url:bucket our.bowl u.at id) '#' mat ~)
  =/  got  (~(get by by-id) id)
  ?^  got  `(cat 3 (thumb-url u.got 1.920) '#masterwall')
  =/  work  (find-work id)
  ?~  work  ~
  `(rap 3 origin.state '/apps/masterwall/pic/' id '.svg?' tag.u.work '#' mat ~)
++  over-of
  |=  id=@ta
  ^-  @t
  ?:  (~(has by by-id) id)
    ?:((~(gut by light.state) id |) 'light' 'dark')
  ?:  =(%dark mat)  'dark'
  ?:  =(%sand mat)  'light'
  ?:  (is-file id)  ?:((~(has in light.store.state) id) 'light' 'dark')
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
::  the same, but only if something else is up
::
++  refresh
  ^-  (list card)
  ?.  ready  ~
  =/  own  (entry %own-picture)
  ?~  own  ~
  ?:((as-put u.own) ~ show)
::
::  +|  %time
::
++  rest
  ^-  (list card)
  ?~  next.state  ~
  [%pass /next/(scot %da u.next.state) %arvo %b %rest u.next.state]~
++  wait
  ^-  (quip card state-5)
  =/  old  rest
  ?:  |(!on.state keep.state)  [old state(next ~)]
  =/  at=@da  (add now.bowl every.state)
  [(snoc old [%pass /next/(scot %da at) %arvo %b %wait at]) state(next `at)]
++  advance
  ^-  (quip card state-5)
  ?.  on.state  [rest state(next ~)]
  =/  can  files
  =?  state  |(?=(^ can) ?=(~ away.state))
    =/  new  ?~(can pick-live (pick can now.state seen.state))
    ?~(new state state(now `id.u.new, seen seen.u.new))
  =?  state  &(?=(~ can) ?=(^ away.state))
    state(stand.u.away stand-in)
  =/  cards  show
  =^  more  state  wait
  [(weld cards more) state]
::  this one now, and kept
::
++  put-up
  |=  id=@ta
  ^-  (quip card state-5)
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
  ^-  (quip card state-5)
  ?.  on.state  [~ state]
  ?:  &(?=(^ away.state) =(~ files))
    ?.  (lien ids |=(id=@ta =(id stand.u.away.state)))  advance
    [refresh state]
  ?~  now.state  advance
  ?:((good u.now.state) [refresh state] advance)
::  a browser says Wikimedia doesn't load, or loads again. The one that said
::  it doesn't is believed at once when it says it does. Another has to wait
::  half an hour, or two that disagree would swap the picture back and forth
::
++  gone-away
  |=  by=@ta
  ^-  (quip card state-5)
  ?.  =(~ away.state)  [~ state]
  =.  away.state  `[now.bowl by stand-in]
  [?.(on.state ~ show) state]
++  come-back
  |=  by=@ta
  ^-  (quip card state-5)
  =/  old  away.state
  ?~  old  [~ state]
  ?.  |(=(by by.u.old) (gth now.bowl (add ~m30 since.u.old)))
    [~ state]
  =.  away.state  ~
  ?.  on.state  [~ state]
  ?.  =(~ files)  [~ state]
  ::  one you keep comes back. Otherwise another
  ::
  ?:(&(keep.state ?=(^ now.state) (good u.now.state)) [show state] advance)
::  and the same for the storage
::
++  gone-lost
  |=  by=@ta
  ^-  (quip card state-5)
  ?.  &(deep.state =(~ lost.state))  [~ state]
  =.  lost.state  `[now.bowl by]
  settle
++  back-lost
  |=  by=@ta
  ^-  (quip card state-5)
  =/  old  lost.state
  ?~  old  [~ state]
  ?.  |(=(by by.u.old) (gth now.bowl (add ~m30 since.u.old)))
    [~ state]
  =.  lost.state  ~
  ?.  on.state  [~ state]
  ::  one you keep comes back. Otherwise another, as it may be just that file
  ::
  ?:(&(keep.state ?=(^ now.state) (good u.now.state)) [refresh state] advance)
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
  ^-  (quip card state-5)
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
  =/  cards  ?^(moved moved show)
  ?:  |(keep.state &(?=(^ next.state) (gth u.next.state now.bowl)))
    [(weld bind cards) state]
  =^  more  state  wait
  [:(weld bind cards more) state]
::
::  +|  %changes
::
++  act
  |=  [=json from=@t]
  ^-  (quip card state-5)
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
    ::  in Advanced, the sliders say it
    ::
    ?<  deep.state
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
  ::  off: what's stored stays, and is there when you switch it on again
  ::
  ?:  (has 'deep')
    =/  new  (flag (get 'deep'))
    ?:  =(new deep.state)  [~ state]
    =.  state
      ?:  new
        state(deep &, shares.store (level off.state shares.store.state))
      state(deep |, lost ~, run.store |, todo.store ?=(^ out.store.state))
    settle
  ?:  (has 'lost')
    =/  by=@ta  (text (get 'by'))
    ?>  &((lte (met 3 by) 40) ((sane %ta) by))
    ?:((flag (get 'lost')) (gone-lost by) (back-lost by))
  ::  with pictures stored, the page's 'choose' does this, as that also says
  ::  which of them stay
  ::
  ?:  (has 'shares')
    ?>  deep.state
    =/  new  (get 'shares')
    ?>  ?=([%o *] new)
    =/  shares=(map @ta @ud)
      %-  ~(gas by *(map @ta @ud))
      (turn ~(tap by p.new) |=([kind=@t j=^json] [(@ta kind) (whole j)]))
    ?>  =(kinds ~(key by shares))
    ?>  (levy ~(val by shares) |=(n=@ud (lte n 100)))
    ?<  (levy ~(val by shares) |=(n=@ud =(0 n)))
    =.  shares.store.state  shares
    =.  rev.store.state  +(rev.store.state)
    =.  off.state  (left-out shares)
    settle
  ?:  (has 'look')
    ?>  deep.state
    =/  new  (text (get 'look'))
    =.  look.state
      ?+  new  ~|(%no-such-look !!)
        %fit   %fit
        %dark  %dark
        %sand  %sand
      ==
    [?.(on.state ~ show) state]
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
::  a request about the storage, its answer, and what it does to the picture
::
++  act-store
  |=  [=json from=@t]
  ^-  [[code=@ud body=^json] (list card) state-5]
  ?>  ?=([%o *] json)
  ::  with Advanced off, only the test whether the storage works
  ::
  ?.  |(deep.state =([~ %s 'try'] (~(get by p.json) 'op')))
    [[409 (frond:enjs:format %no s+'simple')] ~ state]
  =/  did=[ans=[code=@ud body=^json] new=store:bucket]
    (do:bucket bowl store.state (look:bucket bowl (host-of from)) json)
  =/  fresh  !=(where.store.state where.new.did)
  ::  tell the pages of a change of plan, and of every fifth picture
  ::
  =/  many  ~(wyt by have.new.did)
  =/  fifth  &(!=(many ~(wyt by have.store.state)) =(0 (mod many 5)))
  =/  said
    ?|  fifth  !=(rev.store.state rev.new.did)
        !=((copying:bucket store.state) (copying:bucket new.did))
    ==
  =?  off.state  !=(shares.store.state shares.new.did)
    (left-out shares.new.did)
  =.  store.state  new.did
  =?  lost.state  fresh  ~
  =^  cards  state  settle
  :_  [?:(|(said ?=(^ cards)) [tell cards] ~) state]
  ?.  ?=([%o *] body.ans.did)  ans.did
  ans.did(p.body (~(put by p.body.ans.did) 'rev' (numb:enjs:format rev.new.did)))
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
  ^-  (quip card state-5)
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
  ^-  (quip card state-5)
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
  ^-  (quip card state-5)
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
      list+s+(cat 3 '/apps/masterwall/works.js?' works-tag)
      works+a+(turn all:works as-json)
      display+s+(cat 3 '/apps/masterwall/show/' link.state)
      deep+b+deep.state
      look+s+mat
      stored+(numb ~(wyt by have.store.state))
      shares+?.(deep.state ~ o+(~(run by shares.store.state) |=(n=@ud (numb n))))
      lost+b+?=(^ lost.state)
      spare+spare
      confirm+b+confirm
      copy+b+&(deep.state (copying:bucket store.state))
      rev+(numb rev.store.state)
      :-  %adding
      ?.  &(deep.state (copying:bucket store.state))  ~
      (pairs ~[count+(numb in-use) goal+(numb goal.store.state)])
  ==
::  the work on show: where its picture is. Its title and artist are in the
::  list the pages have, by its number
::
++  now-json
  ^-  json
  =/  id  shown
  ?~  id  ~
  =/  got  (~(get by by-id) (from-file u.id))
  ?~  got  (fall (bind (find-work u.id) as-json) ~)
  =,  enjs:format
  ?:  (is-file u.id)
    =/  at  place
    ?~  at  ~
    %-  pairs
    :~  id+s+id.u.got
        stored+b+&
        kind+s+kind.u.got
        pic+s+(public-url:bucket our.bowl u.at u.id)
        over+s+(over-of u.id)
    ==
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
    ?:  &(?=(^ now.state) (~(has by by-id) (from-file u.now.state)))
      (~(get by by-id) (from-file u.now.state))
    =/  can  pool
    ?~(can ~ (~(get by by-id) i.can))
  ?~  got  ~
  s+(thumb-url u.got 330)
::  a stored picture to try, to see whether the storage loads again
::
++  spare
  ^-  json
  ?~  lost.state  ~
  =/  can=(list @ta)  (skim ~(tap in ~(key by have.store.state)) has-file)
  ?~  can  ~
  =/  at  place
  ?~  at  ~
  =/  id=@ta
    ?~  now.state  i.can
    =/  other  (skip `(list @ta)`can |=(id=@ta =(id u.now.state)))
    ?:  &(keep.state (has-file u.now.state))  u.now.state
    ?~(other i.can i.other)
  s+(public-url:bucket our.bowl u.at id)
++  as-json
  |=  =work:works
  ^-  json
  =,  enjs:format
  =/  wiki  (wiki:works id.work)
  %-  pairs
  :~  id+s+id.work           title+s+title.work
      article+s+work.wiki    about+s+artist.wiki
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
  ^-  (quip card state-5)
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
  ?:  (~(has by p.u.json) 'op')
    =/  did  (mule |.((act-store u.json u.from)))
    ?:  ?=(%| -.did)  [(no id 400 'form') state]
    =^  cards  state  +.p.did
    [(weld cards (answer id -.p.did)) state]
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
        [~ ~]  (open-file 'text/html; charset=utf-8' display)
    ::
        [[%status ~] ~ %json]
      =,  enjs:format
      :_  =-  `(as-octs:mimes:html (en:json:html -))
          %-  pairs
          :~  off+a+(turn ~(tap in off.state) |=(k=@ta s+k))
              list+s+(rap 3 '/apps/masterwall/show/' link.state '/works.js?' works-tag ~)
          ==
      [200 ~[['content-type' 'application/json'] ['cache-control' 'no-store'] ['x-content-type-options' 'nosniff']]]
    ::
        [[%works ~] ~ %js]  list-file
    ==
  ::  and the code and the look of that page, the same for anyone
  ::
  ?:  =([/show `%js] [sit ext.line])  (open-file 'text/javascript; charset=utf-8' display-js)
  ?:  =([/ship `%js] [sit ext.line])  (open-file 'text/javascript; charset=utf-8' ship-js)
  ?:  =([/style `%css] [sit ext.line])  (open-file 'text/css; charset=utf-8' style)
  ::  everything else is the owner's
  ::
  ?.  &(authenticated.req =(our src):bowl)
    ?:  &(=(~ ext.line) !?=([?(%token %store) ~] sit))
      =/  back=@t  ?:(?=([%show ~] sit) '/apps/masterwall/show' '/apps/masterwall')
      [[307 ~[['location' (cat 3 '/~/login?redirect=' back)] ['cache-control' 'no-store']]] ~]
    [[403 ~[['cache-control' 'no-store']]] ~]
  =/  host  (fall (get-header:http 'host' header-list.request.req) '')
  =/  =link:bucket  (look:bucket bowl host)
  =/  file  (cury own-file link)
  ?+    [sit ext.line]  gone
  ::  the storage, for the page's Advanced part
  ::
      [[%store ~] ~]
    =/  =json  (status:bucket bowl store.state link)
    ?>  ?=([%o *] json)
    =.  p.json  (~(put by p.json) 'token' s+token.state)
    =.  p.json  (~(put by p.json) 'deep' b+deep.state)
    :_  `(as-octs:mimes:html (en:json:html json))
    [200 ~[['content-type' 'application/json'] ['cache-control' 'no-store'] ['x-content-type-options' 'nosniff']]]
  ::  what a page sends back with a change, for one that was open over an update
  ::
      [[%token ~] ~]
    :_  `(as-octs:mimes:html (en:json:html (frond:enjs:format %token s+token.state)))
    [200 ~[['content-type' 'application/json'] ['cache-control' 'no-store'] ['x-content-type-options' 'nosniff']]]
  ::
      [[%works ~] ~ %js]       list-file
      [~ ~]                    (file 'text/html; charset=utf-8' page)
      [[%card ~] ~]            (file 'text/html; charset=utf-8' tile)
      [[%show ~] ~]            (file 'text/html; charset=utf-8' display)
      [[%page ~] ~ %js]        (file 'text/javascript; charset=utf-8' page-js)
      [[%card ~] ~ %js]        (file 'text/javascript; charset=utf-8' card-js)
      [[%bucket ~] ~ %js]      (file 'text/javascript; charset=utf-8' bucket-js)
      [[%plan ~] ~ %js]        (file 'text/javascript; charset=utf-8' plan-js)
      [[%wrap ~] ~ %js]        (file 'text/javascript; charset=utf-8' wrap-js)
      [[%words ~] ~ %js]       (file 'text/javascript; charset=utf-8' words-js)
  ==
++  gone  `simple-payload:http`[[404 ~[['cache-control' 'no-store']]] ~]
::  the list of works, as the pages get it
::
++  list-file
  ^-  simple-payload:http
  :_  `works-gz
  :-  200
  :~  ['content-type' 'text/javascript; charset=utf-8']
      ['content-encoding' 'gzip']
      ['cache-control' 'private, max-age=31536000, immutable']
      ['x-content-type-options' 'nosniff']
  ==
::  pictures come from Wikimedia, in Advanced also from the storage, and the
::  twenty from this ship, at the address they were last shown from. What
::  anyone can get says nothing of that address or of the storage
::
++  open-file  |=([type=@t body=@t] (send-file type body '' ''))
++  own-file
  |=  [=link:bucket type=@t body=@t]
  =/  sites  (sites:bucket link)
  %^  send-file  type  body
  [(cat 3 ' ' connect.sites) (rap 3 ' ' origin.state ' ' image.sites ~)]
++  send-file
  |=  [type=@t body=@t connect=@t image=@t]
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
          'connect-src \'self\' https://thumb.wikimedia.org'  connect
          '; img-src \'self\' https://thumb.wikimedia.org'  image
          '; frame-src \'self\'; frame-ancestors \'self\'; base-uri \'none\'; form-action \'none\''
      ==
  ==
--
