# id, wikidata, title, artist, year, place, subject kind, region kind, focus x, y, sides limit, ends limit, trim l t r b, approved question
J,E,O='asia','europe','elsewhere'
LAND,PEOPLE,TOWN,PLANTS,BELIEF='land','people','town','nature','belief'
WORKS=[
('ejiri','Q18173403','Ejiri in Suruga Province','Katsushika Hokusai','about 1830','Japan',LAND,J,.5,.55,.33,.33,(.004,.004,.004,.012),'How can a mountain drawn with one line feel the way it does?'),
('inwang','Q12615728','Clearing After Rain on Mount Inwang','Jeong Seon','1751','Korea',LAND,J,.5,.3,.33,.33,(0,0,0,0),'He is said to have painted this for a dying friend, who was gone four days later. Is it still a landscape?'),
('pines','Q28803776','Pine Trees','Hasegawa Tōhaku','late 1500s','Japan',LAND,J,.6,.5,.33,.33,(.034,.04,.034,.06),''),
('old-trees','Q29383298','Old Trees, Level Distance (detail)','Guo Xi','about 1080','China',LAND,J,.5,.5,.33,.33,(.257,.05,.004,.07),''),
('finches','Q29383312','Finches and Bamboo','Emperor Huizong','early 1100s','China',PLANTS,J,.55,.5,.33,.33,(0,0,0,0),''),
('morning-glories','Q43603464','Morning Glories','Suzuki Kiitsu','early 1800s','Japan',PLANTS,J,.5,.5,.33,.33,(.021,.045,.021,.05),''),
('jewel-rivers','Q78759382','Six Jewel Rivers (detail)','Sakai Ōho','about 1839','Japan',PEOPLE,J,.72,.5,.33,.33,(0,.02,0,.02),''),
('rotterdam','Q14852381','The Port of Rotterdam','Paul Signac','1907','France',TOWN,E,.5,.85,.33,.33,(.004,.004,.004,.004),'In 1907 Signac broke Rotterdam into fragments. In 1940, bombs did. Can a painting stay innocent of what comes after it?'),
('beets','Q24686044','Digging Beets I','Leon Wyczółkowski','1893','Poland',PEOPLE,E,.5,.1,.33,.25,(.004,.004,.004,.004),'At what point does beauty become a way of not seeing the labor?'),
('jacob','Q2052008','Jacob’s Dream','Jusepe de Ribera','1639','Spain',BELIEF,E,.55,.9,.33,.33,(.006,.006,.006,.006),'Ribera painted the sleeper in full and the vision barely at all. Which one did he believe in?'),
('west-gate','Q23737223','An Unfinished View of the West Gate, Canterbury','Paul Sandby','1780 to 1785','England',TOWN,E,.6,.8,.33,.33,(.004,.004,.006,.006),'Who decides that this is unfinished?'),
('pond','Q117801717','Pond in the Forest','Stanisław Witkiewicz','1895','Poland',LAND,E,.5,.6,.33,.33,(.004,.004,.004,.004),''),
('pine-forest','Q2666439','Morning in a Pine Forest','Ivan Shishkin and Konstantin Savitsky','1889','Russia',LAND,E,.5,.6,.33,.33,(0,0,0,0),''),
('skagen','Q37985888','Summer Evening at the South Beach, Skagen (study)','Peder Severin Krøyer','1893','Denmark',LAND,E,.65,.1,.33,.33,(.006,.008,.008,.01),''),
('summers-day','Q14942039','Summer’s Day','Berthe Morisot','about 1879','France',PEOPLE,E,.4,.12,.33,.33,(.008,.012,.01,.012),''),
('basket','Q131316803','A Basket with Cherries, Apples, Peaches and Grapes','Balthasar van der Ast','1647','the Netherlands',PLANTS,E,.5,.7,.33,.33,(.003,.003,.003,.003),''),
('mont-blanc','Q117598795','Lake Geneva with Mont Blanc at Dawn','Ferdinand Hodler','1918','Switzerland',LAND,E,.5,.6,.33,.33,(.006,.01,.006,.012),''),
('breezing-up','Q4960357','Breezing Up (A Fair Wind)','Winslow Homer','1873 to 1876','United States',PEOPLE,O,.4,.7,.33,.33,(0,0,0,0),''),
('loch-long','Q20702604','Loch Long','Robert S. Duncanson','1867','United States',LAND,O,.5,.5,.33,.33,(.006,.01,.006,.01),''),
('golden-summer','Q18165620','Golden Summer, Eaglemont','Arthur Streeton','1889','Australia',LAND,O,.7,.6,.33,.33,(0,0,0,0),''),
]
# For a screen taller than it is wide: a part of the picture at its full height, 70 wide to
# 100 high. First its left edge, then the left edge of the 46.2 to 100 part that a phone shows,
# both as fractions of the trimmed picture's width.
TALL={
 'ejiri':(0,.04),              # Fuji, the bent trees and the woman losing her papers
 'inwang':(.46,.595),          # the friend's house whole, under the wet cliffs
 'pines':(.2,.27),             # the darkest clump, the one nearest you, from top to root
 'old-trees':(.33,.35),        # the pavilion and the bare trees below it
 'finches':(.27,.395),         # one finch whole; a tablet has both
 'morning-glories':(.27,.33),  # where the vine is thickest
 'jewel-rivers':(.505,.632),   # the rider and one servant whole; a tablet has all three
 'rotterdam':(.464,.64),       # the purple sail, with the steamers behind
 'beets':(.03,.09),            # the standing woman whole
 'jacob':(.44,.57),            # the sleeping face, both hands, and the light falling on them
 'west-gate':(.18,.22),        # the gate tower, and the women by the river
 'pond':(.3,.37),              # the leaning birch and its reflection
 'pine-forest':(.26,.27),      # the mother and two cubs; a tablet has the third
 'skagen':(.35,.44),           # the two women whole, and the curve of the shore
 'summers-day':(.36,.405),     # the woman facing us, whole
 'basket':(.32,.385),          # the middle of the basket, with the shells
 'mont-blanc':(.6,.616),       # two swans whole, under the lit ridge; a tablet has three
 'breezing-up':(.24,.362),     # the boys and the high side of the boat
 'loch-long':(.18,.205),       # the people on the shore, and the light in the gap
 'golden-summer':(.515,.638),  # the shepherd whole, his sheep and the farmhouse
}
