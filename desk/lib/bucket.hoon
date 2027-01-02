::  bucket: pictures kept in the ship's own S3 storage
::
::    The ship reads its %storage settings, says what state they're in, and
::    signs one request at a time for the open page. The page moves the
::    pictures. Their bytes never pass through the ship.
::
::    THE SECRET KEY is read in +sign, used there, and dropped. It isn't in
::    this app's state, in any answer, in any error, or in the page. A signed
::    address does show the access key ID: S3 requires that.
::
::    WHAT CAN BE SIGNED. Storing or deleting one file with a plain name, or
::    listing, all under masterwall/<this ship>/ and nowhere else. One more
::    name, check.svg, is for the test whether the storage works: a tiny
::    picture that the page stores, looks at, and deletes.
::
|%
+$  credentials    [endpoint=@t id=@t secret=@t]
+$  configuration
  $:  buckets=(set @t)  current=@t  region=@t  presigned=@t
      service=?(%presigned-url %credentials)  public=@t
  ==
::  place: where pictures go. Nothing secret
::
+$  place  [secure=? host=@t base=@t bucket=@t region=@t public=@t]
+$  link
  $%  [%absent ~]                  ::  no %storage agent on this ship
      [%odd ~]                     ::  settings in a form we don't know
      [%none ~]                    ::  nothing filled in
      [%hosted ~]                  ::  Tlon's own file hosting
      [%partial missing=(list @t)]
      [%bad field=@t]              ::  filled in, but can't be right
      [%inside host=@t]            ::  an address only GroundSeg itself can use
      [%ready =place]
  ==
+$  amount  $%([%works n=@ud] [%bytes n=@ud])
+$  store
  $:  where=@t                     ::  the address agreed to: see +where-is
      have=(map @ta @ud)           ::  stored files, and their bytes
      due=(map @ta @ud)            ::  signed for, not yet confirmed
      rest=(set @ta)               ::  stored, but outside what's chosen now
      out=(set @ta)                ::  of those, the ones the owner said to delete
      ask=?                        ::  still to ask: delete the rest, or keep?
      light=(set @ta)              ::  names read on these as on light
      =amount
      shares=(map @ta @ud)
      run=?
      todo=?                       ::  the copying isn't finished
      goal=@ud                     ::  pictures wanted, as the page worked it out
      rev=@ud                      ::  goes up when the owner changes something
      lease=[by=@ta till=@da]      ::  the one page that may copy now
  ==
++  largest  25.000.000            ::  bytes in one file
++  new-store  ^-(store ['' ~ ~ ~ ~ | ~ [%works 100] ~ | | 0 0 '' *@da])
::  is there work for an open page?
::
++  copying  |=(=store ^-(? &(todo.store |(run.store ?=(^ out.store)))))
++  most  20.000                   ::  files counted, at most
::
::  +|  %settings
::
++  settings
  |=  =bowl:gall
  ^-  $@(?(%absent %odd) [=credentials =configuration])
  =/  base=path  /(scot %p our.bowl)/storage/(scot %da now.bowl)
  ?.  .^(? %gu (snoc base %$))  %absent
  =/  one  ((soft ,[%credentials credentials]) .^(* %gx (weld base /credentials/noun)))
  =/  two  ((soft ,[%configuration configuration]) .^(* %gx (weld base /configuration/noun)))
  ?:  |(?=(~ one) ?=(~ two))  %odd
  [+.u.one +.u.two]
::  host: the name this page was asked for at. As Tlon's own app does, its
::  hosting is used only on a ship that Tlon hosts
::
++  look
  |=  [=bowl:gall host=@t]
  ^-  link
  =/  set  (settings bowl)
  ?@  set  ?-(set %absent [%absent ~], %odd [%odd ~])
  (judge credentials.set configuration.set host)
++  judge
  |=  [credentials configuration at=@t]
  ^-  link
  =/  theirs=?
    =(".tlon.network" (slag (sub (max 13 (met 3 at)) 13) (cass (trip at))))
  =/  missing=(list @t)
    %+  murn
      ^-  (list [@t @t])
      :~  ['Endpoint' endpoint]  ['Access Key ID' id]
          ['Secret Access Key' secret]  ['Bucket Name' current]
      ==
    |=([name=@t val=@t] ?:(=('' (trim val)) (some name) ~))
  ?:  &(=(%presigned-url service) |(theirs &(?=(^ missing) !=('' presigned))))
    [%hosted ~]
  ?:  =(4 (lent missing))  [%none ~]
  ?^  missing  [%partial missing]
  =/  spot  (rush (trim endpoint) address)
  ?~  spot  [%bad 'Endpoint']
  ?~  (rush current (plus ;~(pose alf nud dot hep cab)))  [%bad 'Bucket Name']
  =/  zone  (trim region)
  ?.  |(=('' zone) ?=(^ (rush zone (plus ;~(pose alf nud hep cab)))))  [%bad 'Region']
  =/  base  (trim public)
  =/  pub   (rush base address)
  ?:  &(!=('' base) ?=(~ pub))  [%bad 'Public URL base']
  ?:  |(=('host.docker.internal' host.u.spot) =('host.docker.internal:' (end [3 21] host.u.spot)))
    [%inside host.u.spot]
  :-  %ready
  :*  secure.u.spot  host.u.spot  base.u.spot  current
      ?:(=('' zone) 'us-east-1' zone)
      ?~  pub  (rap 3 (origin [secure host]:u.spot) base.u.spot '/' current ~)
      (rap 3 (origin [secure host]:u.pub) base.u.pub ~)
  ==
++  origin  |=([secure=? host=@t] ^-(@t (cat 3 ?:(secure 'https://' 'http://') host)))
++  trim
  |=  a=@t
  ^-  @t
  =/  cut  |=(b=tape ^-(tape ?~(b ~ ?.((lte i.b 32) b $(b t.b)))))
  (crip (flop (cut (flop (cut (trip a))))))
::  https://name:port/path, with https if it doesn't say. These go into the
::  page's rules, so nothing but plain characters
::
++  address
  %+  cook
    |=  [secure=? host=tape port=(unit @ud) base=tape]
    ^-  [secure=? host=@t base=@t]
    =/  usual  ?:(secure 443 80)
    :+  secure
      ?:  |(?=(~ port) =(usual u.port))  (crip host)
      (crip "{host}:{(a-co:co u.port)}")
    =/  back=tape  (flop base)
    %-  crip  %-  flop
    |-  ^-  tape
    ?~  back  ~
    ?.(=('/' i.back) back $(back t.back))
  ;~  plug
    ;~(pose (cold & (jest 'https://')) (cold | (jest 'http://')) (easy &))
    (plus ;~(pose low nud dot hep cab (cook |=(a=@ (add a 32)) hig)))
    ;~(pose (stag ~ ;~(pfix col dim:ag)) (easy ~))
    ;~(pose ;~(plug fas (star ;~(pose alf nud dot hep cab sig fas))) (easy ~))
  ==
::
::  +|  %signing
::
::  AWS Signature Version 4, in the address ("presigned"). heads: headers the
::  request must carry exactly, lower case and in order, all before 'host' or
::  after it as the alphabet has it
::
++  presign
  |=  $:  =credentials  region=@t  now=@da  for=@ud
          method=@t  host=@t  path=@t
          query=(list [@t @t])  heads=(list [@t @t])
      ==
  ^-  @t
  =/  =date  (yore now)
  =/  two    |=(a=@ud ^-(tape ((d-co:co 2) a)))
  =/  day    "{((d-co:co 4) y.date)}{(two m.date)}{(two d.t.date)}"
  =/  stamp  "{day}T{(two h.t.date)}{(two m.t.date)}{(two s.t.date)}Z"
  =/  scope  "{day}/{(trip region)}/s3/aws4_request"
  =/  heads=(list [@t @t])
    (sort `(list [@t @t])`[['host' host] heads] |=([a=[@t @t] b=[@t @t]] (aor (trip -.a) (trip -.b))))
  =/  names  (join-by ";" (turn heads |=([a=@t @t] (trip a))))
  =/  asked=tape
    %+  join-by  "&"
    %+  sort
      %+  turn
        ^-  (list [@t @t])
        %+  weld  query
        ^-  (list [@t @t])
        :~  ['X-Amz-Algorithm' 'AWS4-HMAC-SHA256']
            ['X-Amz-Credential' (rap 3 id.credentials '/' (crip scope) ~)]
            ['X-Amz-Date' (crip stamp)]
            ['X-Amz-Expires' (crip (a-co:co for))]
            ['X-Amz-SignedHeaders' (crip names)]
        ==
      |=([k=@t v=@t] "{(escape | k)}={(escape | v)}")
    aor
  =/  way  (escape & path)
  =/  canonical
    %+  join-by  "\0a"
    :~  (trip method)  way  asked
        (zing (turn heads |=([k=@t v=@t] "{(trip k)}:{(trip v)}\0a")))
        names  "UNSIGNED-PAYLOAD"
    ==
  =/  to-sign
    (join-by "\0a" ~["AWS4-HMAC-SHA256" stamp scope (hex (sha (crip canonical)))])
  =/  sig
    %+  mac
      (signing-key secret.credentials (crip day) region 's3')
    (crip to-sign)
  (crip :(weld way "?" asked "&X-Amz-Signature=" (hex sig)))
++  signing-key
  |=  [secret=@t day=@t region=@t service=@t]
  ^-  byts
  %+  mac
    (mac (mac (mac (big (cat 3 'AWS4' secret)) day) region) service)
  'aws4_request'
::  text as bytes, first byte highest, as the hashes want it
::
++  big  |=(a=@t ^-(byts [(met 3 a) (swp 3 a)]))
++  mac  |=([key=byts msg=@t] ^-(byts [32 (hmac-sha256l:hmac:crypto key (big msg))]))
++  sha  |=(a=@t ^-(byts [32 (sha-256l:^sha (big a))]))
++  hex  |=(a=byts ^-(tape (trip (en:base16:mimes:html a))))
++  join-by
  |=  [sep=tape all=(list tape)]
  ^-  tape
  ?~  all  ~
  |-  ^-  tape
  ?~  t.all  i.all
  :(weld i.all sep $(all t.all))
++  escape
  |=  [path=? txt=@t]
  ^-  tape
  %-  zing
  %+  turn  (trip txt)
  |=  c=@tD
  ^-  tape
  ?:  ?|  &((gte c 'a') (lte c 'z'))  &((gte c 'A') (lte c 'Z'))
          &((gte c '0') (lte c '9'))
          =('-' c)  =('.' c)  =('_' c)  =('~' c)  &(path =('/' c))
      ==
    [c ~]
  =/  digits  "0123456789ABCDEF"
  ['%' (snag (rsh 2 c) digits) (snag (end 2 c) digits) ~]
::  the only place the secret key is read
::
++  sign
  |=  $:  =bowl:gall  =place  for=@ud  method=@t  key=@t
          query=(list [@t @t])  heads=(list [@t @t])
      ==
  ^-  @t
  =/  set  (settings bowl)
  ?@  set  !!
  =/  path  (rap 3 base.place '/' bucket.place ?:(=('' key) '' (cat 3 '/' key)) ~)
  %^  cat  3  (origin secure.place host.place)
  (presign credentials.set(id (trim id.credentials.set), secret (trim secret.credentials.set)) region.place now.bowl for method host.place path query heads)
::
::  +|  %names
::
++  folder  |=(our=@p ^-(@t (rap 3 'masterwall/' (rsh 3 (scot %p our)) '/' ~)))
::  a file: a Wikidata (q) or Commons (m) number, and one of four endings
::
++  type-of
  |=  name=@t
  ^-  (unit @t)
  ?:  (gth (met 3 name) 80)  ~
  %+  rush  name
  ;~  pfix
    ;~(plug ;~(pose (just 'q') (just 'm')) (plus nud))
    ;~  pose
      (cold 'image/svg+xml' (jest '.svg'))
      (cold 'image/jpeg' (jest '.jpg'))
      (cold 'image/png' (jest '.png'))
      (cold 'image/webp' (jest '.webp'))
    ==
  ==
++  public-url
  |=  [our=@p =place name=@ta]
  ^-  @t
  (rap 3 public.place '/' (folder our) name ~)
::  all of an address the owner agrees to: the bucket, then whether it's https
::  and where the pictures are shown from. Each part is escaped, so that no
::  odd character can make two addresses look the same
::
++  where-is
  |=  =place
  ^-  @t
  (rap 3 (spot place) '|' (parts ~[?:(secure.place 'https' 'http') public.place]) ~)
++  spot   |=(=place (parts ~[host.place base.place bucket.place]))
++  parts  |=(a=(list @t) ^-(@t (crip (join-by "|" (turn a |=(b=@t (escape | b)))))))
::  how it was written until 0.1.1: the bucket alone
::
++  is-old  |=(where=@t ^-(? =(~ (find "|" (trip where)))))
::  the same bucket, whatever the rest says?
::
++  same-bucket
  |=  [where=@t =place]
  ^-  ?
  ?:  (is-old where)  =(where (rap 3 host.place base.place '/' bucket.place ~))
  =/  start  (cat 3 (spot place) '|')
  =(start (end [3 (met 3 start)] where))
::  has the owner agreed to this address, just as it is now? If not, why:
::  never, another bucket, another way to the same one, or agreed before we
::  kept all of it
::
++  agreed
  |=  [=store =place]
  ^-  ?(%yes %address %moved %again %update)
  ?:  =(where.store (where-is place))  %yes
  ?:  (same-bucket where.store place)  ?:((is-old where.store) %update %again)
  ?:(|(?=(^ have.store) ?=(^ due.store)) %moved %address)
++  bytes     |=(a=(map @ta @ud) ^-(@ud (~(rep by a) |=([[@ n=@ud] sum=@ud] (add n sum)))))
::
::  +|  %page
::
::  addresses the page may talk to, for its content rules
::
++  sites
  |=  =link
  ^-  [connect=@t image=@t]
  ?.  ?=(%ready -.link)  ['' '']
  =/  home  (origin [secure host]:place.link)
  =/  read  (rush public.place.link address)
  =/  open  ?~(read home (origin [secure host]:u.read))
  [?:(=(home open) home (rap 3 home ' ' open ~)) open]
::
++  link-json
  |=  =link
  ^-  json
  =,  enjs:format
  %-  pairs
  :-  is+s+-.link
  ?+  -.link  ~
    %partial  ~[missing+a+(turn missing.link |=(a=@t s+a))]
    %bad      ~[field+s+field.link]
    %inside   ~[host+s+host.link]
    %ready    :~  secure+b+secure.place.link  host+s+host.place.link
                  at+s+(cat 3 (origin [secure host]:place.link) base.place.link)
                  bucket+s+bucket.place.link  where+s+(where-is place.link)
                  public+s+public.place.link
              ==
  ==
++  status
  |=  [=bowl:gall =store =link]
  ^-  json
  =,  enjs:format
  %-  pairs
  :~  link+(link-json link)
      ship+s+(rsh 3 (scot %p our.bowl))
      folder+s+(folder our.bowl)
      base+?.(?=(%ready -.link) ~ s+(public-url our.bowl place.link ''))
      where+s+where.store
      agreed+s+?.(?=(%ready -.link) '' (agreed store place.link))
      run+b+run.store
      amount+(frond -.amount.store (numb n.amount.store))
      shares+o+(~(run by shares.store) |=(n=@ud (numb n)))
      have+o+(~(run by have.store) |=(n=@ud (numb n)))
      rest+a+(turn ~(tap in rest.store) |=(a=@ta s+a))
      out+a+(turn ~(tap in out.store) |=(a=@ta s+a))
      ask+b+ask.store
      rev+(numb rev.store)
      due+(numb ~(wyt by due.store))
      count+(numb ~(wyt by have.store))
      bytes+(numb (bytes have.store))
      largest+(numb largest)
      busy+b+(gth till.lease.store now.bowl)
      ::  seconds since the copying page was last heard of; it calls every 30
      ::
      quiet+(numb ?:((lte till.lease.store now.bowl) 90 (div (sub ~s90 (min ~s90 (sub till.lease.store now.bowl))) ~s1)))
  ==
::  what the page needs for storing one file. acl: ask that anyone may read it
::
++  put-it
  |=  [=bowl:gall =place name=@ta type=@t size=@ud acl=?]
  ^-  (list [@t json])
  =/  digital  =('.digitaloceanspaces.com' (rsh [3 (sub (max 23 (met 3 host.place)) 23)] host.place))
  =/  url
    %:  sign  bowl  place  120  'PUT'  (cat 3 (folder our.bowl) name)
      ?:(&(acl !digital) ~[['x-amz-acl' 'public-read']] ~)
      %+  weld
        ^-  (list [@t @t])
        ~[['content-length' (crip (a-co:co size))] ['content-type' type]]
      ^-  (list [@t @t])
      ?:(&(acl digital) ~[['x-amz-acl' 'public-read']] ~)
    ==
  :~  url+s+url  type+s+type  public+s+(public-url our.bowl place name)
      :-  %headers
      %-  pairs:enjs:format
      %+  weld  `(list [@t json])`['content-type'^s+type ~]
      `(list [@t json])`?:(&(acl digital) ['x-amz-acl'^s+'public-read' ~] ~)
  ==
::  do: one request from the page. {"op": ..., "by": <this open page>, ...}
::
++  do
  |=  [=bowl:gall =store =link =json]
  ^-  [[code=@ud body=^json] _store]
  ?>  ?=([%o *] json)
  =*  got  p.json
  =/  no   |=(why=@t [[409 (frond:enjs:format %no s+why)] store])
  =/  ok   |=(a=(list [@t ^json]) `[code=@ud body=^json]`[200 (pairs:enjs:format a)])
  =/  text  |=(key=@t =/(a (~(got by got) key) ?>(&(?=([%s *] a) (lte (met 3 p.a) 1.500)) p.a)))
  =/  whole  |=(a=^json ^-(@ud ?>(&(?=([%n *] a) (lte (met 3 p.a) 15)) (rash p.a dem))))
  =/  num   |=(key=@t (whole (~(got by got) key)))
  =/  flag  |=(key=@t =/(a (~(get by got) key) ?~(a | ?>(?=([%b *] u.a) p.u.a))))
  =/  names
    |=  key=@t
    ^-  (set @ta)
    =/  a  (~(got by got) key)
    ?>  &(?=([%a *] a) (lte (lent p.a) most))
    %-  sy  %+  turn  p.a
    |=(b=^json ?>(&(?=([%s *] b) ?=(^ (type-of p.b))) `@ta`p.b))
  =/  op  (text 'op')
  =/  next  +(rev.store)
  =?  goal.store  (~(has by got) 'goal')  (num 'goal')
  ::  settings: these work whether or not a bucket is connected
  ::
  ?:  =('choose' op)
    =/  much  (~(got by got) 'amount')
    ?>  ?=([%o *] much)
    =/  new-amount=amount
      ?:  (~(has by p.much) 'bytes')  [%bytes (whole (~(got by p.much) 'bytes'))]
      [%works (whole (~(got by p.much) 'works'))]
    =/  raw  (~(got by got) 'shares')
    ?>  &(?=([%o *] raw) (lte ~(wyt by p.raw) 40))
    =/  new=(map @ta @ud)
      %-  ~(run by p.raw)
      |=(a=^json =/(n (whole a) ?>((lte n 1.000) n)))
    ?>  (~(all in ~(key by new)) |=(a=@ta &((lte (met 3 a) 40) ((sane %ta) a))))
    ::  where: the storage address the page showed beside the button. Pressing it
    ::  is the owner's word that pictures may go there. Until then nothing is
    ::  signed: another website can change what's in %storage
    ::
    =/  here=@t  ?.(?=(%ready -.link) '' (where-is place.link))
    =/  told=?   (~(has by got) 'where')
    ?:  &(told !=(here (text 'where')))  (no 'reload')
    ::  what's outside the choice isn't shown from now on. Nothing is deleted
    ::  here: that takes a 'free' from the owner
    ::
    =/  rest  (~(int in (names 'rest')) ~(key by have.store))
    =/  more  ?=(^ (~(dif in rest) rest.store))
    =/  run   !(flag 'stop')
    :-  (ok ~)
    %=  store
      where   ?.(&(told =(~ have.store) =(~ due.store)) where.store here)
      amount  new-amount
      shares  new
      rest    rest
      out     (~(int in out.store) rest)
      ask     &(?=(^ rest) |(more ask.store))
      run     run
      todo    |(run ?=(^ out.store))
      rev     next
    ==
  ?:  =('run' op)   [(ok ~) store(run (flag 'run'), todo &, rev next)]
  ?:  =('keep' op)  [(ok ~) store(ask |, rev next)]
  ?:  =('free' op)  [(ok ~) store(ask |, out rest.store, todo &, rev next)]
  ?.  ?=(%ready -.link)  (no 'link')
  =*  place  place.link
  =/  here  (where-is place)
  ::  does the storage work? Opening the page's Advanced part asks for this,
  ::  at the address that's shown there. It changes nothing we keep, and isn't
  ::  the owner's word for the pictures
  ::
  ?:  =('try' op)
    ?.  =(here (text 'where'))  (no 'reload')
    ::  with files stored, not at an address that changed since they were
    ::
    =/  sure  (agreed store place)
    ?:  &(!=(%yes sure) |(?=(^ have.store) ?=(^ due.store)))  (no sure)
    ?:  (flag 'delete')
      =/  key  (cat 3 (folder our.bowl) 'check.svg')
      [(ok ~[url+s+(sign bowl place 60 'DELETE' key ~ ~)]) store]
    =/  size  (num 'size')
    ?>  &((gth size 0) (lte size 2.000))
    [(ok (put-it bowl place 'check.svg' 'image/svg+xml' size (flag 'acl'))) store]
  ?:  =('forget' op)
    ?.  =(here (text 'where'))  (no 'reload')
    [(ok ~) store(where here, have ~, due ~, rest ~, out ~, ask |, light ~, todo &, rev next)]
  ::  the same bucket by another way, or agreed before we kept all of it: what
  ::  we know of it stays
  ::
  ?:  =('agree' op)
    ?.  &(=(here (text 'where')) (same-bucket where.store place))  (no 'reload')
    [(ok ~) store(where here, rev next)]
  =/  who=@ta  (text 'by')
  ?>  &(!=('' who) (lte (met 3 who) 40))
  =/  free  |(=(who by.lease.store) (lte till.lease.store now.bowl))
  ?:  =('end' op)
    ?.  =(who by.lease.store)  [(ok ~) store]
    [(ok ~) store(lease ['' *@da], todo &(todo.store !(flag 'done')))]
  ?.  free  (no 'busy')
  ?:  &(!=(who by.lease.store) !=('begin' op))  (no 'lease')
  ::  another bucket than the one the count is about, or one the owner hasn't
  ::  agreed to yet
  ::
  =/  yes  (agreed store place)
  ?.  =(%yes yes)  (no yes)
  =.  store  store(lease [who (add now.bowl ~s90)])
  ?:  |(=('begin' op) =('beat' op))  [(ok ~) store]
  ?:  =('rest' op)
    =/  rest  (~(int in (names 'rest')) ~(key by have.store))
    :-  (ok ~)
    %=  store
      rest  rest
      out   (~(int in out.store) rest)
      ask   &(?=(^ rest) |(ask.store ?=(~ rest.store)))
    ==
  =/  file
    |.  ^-  [name=@ta type=@t]
    =/(name (text 'name') [name (need (type-of name))])
  ?+    op  ~|(%no-such-op !!)
      %list
    =/  token  (text 'token')
    =/  url
      %:  sign  bowl  place  60  'GET'  ''
        %+  weld  ?:(=('' token) ~ ~[['continuation-token' token]])
        ^-  (list [@t @t])
        ~[['list-type' '2'] ['max-keys' '1000'] ['prefix' (folder our.bowl)]]
        ~
      ==
    [(ok ~[url+s+url]) store]
  ::
      %put
    =+  (file)
    ?.  run.store  (no 'paused')
    =/  size  (num 'size')
    ?>  &((gth size 0) (lte size largest))
    =/  due   (~(del by due.store) name)
    =/  used
      %-  ~(uni by due)
      ^-  (map @ta @ud)
      %+  roll  ~(tap in (~(put in rest.store) name))
      |=([a=@ta left=_have.store] (~(del by left) a))
    =/  full
      ?-  -.amount.store
        %works  (gte ~(wyt by used) n.amount.store)
        %bytes  (gth (add size (bytes used)) n.amount.store)
      ==
    ?:  full  (no 'full')
    :_  store(due (~(put by due) name size))
    (ok (put-it bowl place name type size (flag 'acl')))
  ::
      %stored
    =+  (file)
    =/  size  (~(get by due.store) name)
    ?~  size  (no 'unknown')
    :-  (ok ~)
    %=  store
      have   (~(put by have.store) name u.size)
      due    (~(del by due.store) name)
      rest   (~(del in rest.store) name)
      out    (~(del in out.store) name)
      light  ?:((flag 'light') (~(put in light.store) name) (~(del in light.store) name))
    ==
  ::
      %delete
    =+  (file)
    ::  only what the owner said to delete
    ::
    ?.  (~(has in out.store) name)  (no 'kept')
    =/  url
      (sign bowl place 60 'DELETE' (cat 3 (folder our.bowl) name) ~ ~)
    [(ok ~[url+s+url]) store]
  ::
      %deleted
    =+  (file)
    :-  (ok ~)
    %=  store
      have   (~(del by have.store) name)
      due    (~(del by due.store) name)
      rest   (~(del in rest.store) name)
      out    (~(del in out.store) name)
      ask    &(ask.store !=(~ (~(del in rest.store) name)))
      light  (~(del in light.store) name)
    ==
  ::  fix: the page listed the folder; here's where our count was wrong
  ::
      %fix
    =/  found  (~(got by got) 'found')
    =/  gone   (~(got by got) 'gone')
    ?>  &(?=([%o *] found) ?=([%a *] gone))
    ?>  (lte (add ~(wyt by p.found) (lent p.gone)) 1.000)
    =/  new=(map @ta @ud)
      %-  ~(gas by have.store)
      %+  turn  ~(tap by p.found)
      |=([k=@t v=^json] ?>(?=(^ (type-of k)) [k (whole v)]))
    =.  have.store
      |-  ^-  (map @ta @ud)
      ?~  p.gone  new
      ?>  ?=([%s *] i.p.gone)
      $(p.gone t.p.gone, new (~(del by new) p.i.p.gone))
    ?>  (lte ~(wyt by have.store) most)
    =/  there  ~(key by have.store)
    =.  store
      %=  store
        light  (~(int in light.store) there)
        rest   (~(int in rest.store) there)
        out    (~(int in out.store) there)
      ==
    =?  store  (flag 'last')  store(due ~, ask &(ask.store ?=(^ rest.store)))
    [(ok ~[count+(numb:enjs:format ~(wyt by have.store)) bytes+(numb:enjs:format (bytes have.store))]) store]
  ==
--
