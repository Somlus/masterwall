::  gz: a file that is already compressed, sent to the browser as it is
::
|_  dat=octs
++  grow  |%  ++  mime  [/application/gzip dat]  --
++  grab  |%  ++  noun  octs  ++  mime  |=([mite p=octs] p)  --
++  grad  %mime
--
