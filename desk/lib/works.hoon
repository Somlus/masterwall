::  works: the catalogue. Made by a script; one entry for each file in /pic
::
|%
+$  work
  $:  id=@tas  title=@t  artist=@t  year=@t  place=@t
      kind=@tas  question=@t
      credit=@t  licence=@t  source=@t
      ::  its shape, width over height, and the window shapes it fills, each
      ::  times 10.000
      ::
      shape=@ud  lo=@ud  hi=@ud
      ::  its two mats, whether names read on it as on light, and its version
      ::
      dark=@t  sand=@t  over=?(%light %dark)  tag=@t
  ==
::  the articles in Wikipedia: about the work, and about who made it. Empty if
::  there's none
::
++  wiki
  |=  id=@tas
  ^-  [work=@t artist=@t]
  ?+  id  ['' '']
    %ejiri            ['' 'Hokusai']
    %inwang           ['Inwangjesaekdo' 'Chŏng Sŏn']
    %pines            ['' 'Hasegawa Tōhaku']
    %old-trees        ['Old Trees, Level Distance' 'Guo Xi']
    %finches          ['' 'Emperor Huizong of Song']
    %morning-glories  ['' 'Suzuki Kiitsu']
    %rotterdam        ['' 'Paul Signac']
    %beets            ['' 'Leon Wyczółkowski']
    %jacob            ['' 'Jusepe de Ribera']
    %west-gate        ['' 'Paul Sandby']
    %pond             ['' 'Stanisław Witkiewicz']
    %pine-forest      ['Morning in a Pine Forest' 'Ivan Shishkin']
    %skagen           ['Summer Evening on Skagen\'s Southern Beach' 'Peder Severin Krøyer']
    %summers-day      ['Summer\'s Day' 'Berthe Morisot']
    %basket           ['' 'Balthasar van der Ast']
    %mont-blanc       ['' 'Ferdinand Hodler']
    %breezing-up      ['Breezing Up (A Fair Wind)' 'Winslow Homer']
    %loch-long        ['' 'Robert S. Duncanson']
    %golden-summer    ['Golden Summer, Eaglemont' 'Arthur Streeton']
  ==
++  all
  ^-  (list work)
  :~
    :*  %ejiri
        'Ejiri in Suruga Province'
        'Katsushika Hokusai'
        'about 1830'
        'Japan'
        %asian-and-middle-eastern
        'How can a mountain drawn with one line feel the way it does?'
        'Later edition, recut about 1930; picture from visipix.com'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Ejiri_in_the_Suruga_province.jpg'
        14.826  9.934  22.129
        '#322c25'  '#a29481'  %light  'c021e75d'
    ==
    :*  %inwang
        'Clearing After Rain on Mount Inwang'
        'Jeong Seon'
        '1751'
        'Korea'
        %asian-and-middle-eastern
        'He is said to have painted this for a dying friend, who was gone four days later. Is it still a landscape?'
        'National Museum of Korea'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Inwangjesaekdo.jpg'
        17.220  11.537  25.701
        '#312b25'  '#a09182'  %light  '56ccf69c'
    ==
    :*  %pines
        'Pine Trees'
        'Hasegawa Tōhaku'
        'late 1500s'
        'Japan'
        %asian-and-middle-eastern
        ''
        'Tokyo National Museum; one of a pair of screens'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Hasegawa_Touhaku_-_Pine_Trees_-_Google_Art_Project.jpg'
        22.404  15.011  33.438
        '#362b21'  '#ac9177'  %light  '5acda697'
    ==
    :*  %old-trees
        'Old Trees, Level Distance (detail)'
        'Guo Xi'
        'about 1080'
        'China'
        %asian-and-middle-eastern
        ''
        'Metropolitan Museum of Art; detail of a handscroll'
        'CC0'
        'https://commons.wikimedia.org/wiki/File:%E5%8C%97%E5%AE%8B_%E9%83%AD%E7%86%99_%E6%A8%B9%E8%89%B2%E5%B9%B3%E9%81%A0%E5%9C%96_%E5%8D%B7_-Old_Trees,_Level_Distance_MET_DP167812.jpg'
        16.495  11.052  24.619
        '#342b23'  '#a6907d'  %dark  'e0e90aee'
    ==
    :*  %finches
        'Finches and Bamboo'
        'Emperor Huizong'
        'early 1100s'
        'China'
        %asian-and-middle-eastern
        ''
        'Metropolitan Museum of Art'
        'CC0'
        'https://commons.wikimedia.org/wiki/File:%E5%8C%97%E5%AE%8B_%E5%BE%BD%E5%AE%97_%E7%AB%B9%E7%A6%BD%E5%9C%96_%E5%8D%B7-Finches_and_bamboo_MET_DP151504_CRD.jpg'
        18.533  12.417  27.661
        '#362b21'  '#ac8f77'  %light  '6dcd2980'
    ==
    :*  %morning-glories
        'Morning Glories'
        'Suzuki Kiitsu'
        'early 1800s'
        'Japan'
        %asian-and-middle-eastern
        ''
        'Metropolitan Museum of Art; one of a pair of screens'
        'CC0'
        'https://commons.wikimedia.org/wiki/File:%E6%9C%9D%E9%A1%94%E5%9B%B3%E5%B1%8F%E9%A2%A8-Morning_Glories_MET_DT1587.jpg'
        21.453  14.373  32.019
        '#342d23'  '#a7967c'  %light  'eb9eb7a6'
    ==
    :*  %jewel-rivers
        'Six Jewel Rivers (detail)'
        'Sakai Ōho'
        'about 1839'
        'Japan'
        %asian-and-middle-eastern
        ''
        'Metropolitan Museum of Art; detail of a handscroll'
        'CC0'
        'https://commons.wikimedia.org/wiki/File:MET_DT372445.jpg'
        18.623  12.477  27.795
        '#302c27'  '#9d9285'  %light  'e70bef58'
    ==
    :*  %rotterdam
        'The Port of Rotterdam'
        'Paul Signac'
        '1907'
        'France'
        %towns-and-buildings
        'In 1907 Signac broke Rotterdam into fragments. In 1940, bombs did. Can a painting stay innocent of what comes after it?'
        'Museum Boijmans Van Beuningen'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Paul_Signac_-_The_Port_of_Rotterdam_-_Google_Art_Project.jpg'
        13.061  8.751  19.494
        '#302c26'  '#9e9285'  %light  '01796e74'
    ==
    :*  %beets
        'Digging Beets I'
        'Leon Wyczółkowski'
        '1893'
        'Poland'
        %people-and-daily-life
        'At what point does beauty become a way of not seeing the labor?'
        'National Museum in Warsaw'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Leon_Wycz%C3%B3%C5%82kowski_-_Kopanie_burak%C3%B3w_I.jpg'
        13.343  8.940  17.790
        '#312c25'  '#a19382'  %dark  '5948bbf1'
    ==
    :*  %jacob
        'Jacob’s Dream'
        'Jusepe de Ribera'
        '1639'
        'Spain'
        %religious
        'Ribera painted the sleeper in full and the vision barely at all. Which one did he believe in?'
        'Museo del Prado'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:El_sue%C3%B1o_de_Jacob,_by_Jos%C3%A9_de_Ribera,_from_Prado_in_Google_Earth.jpg'
        13.223  8.860  19.736
        '#322c25'  '#a29281'  %dark  '5758870f'
    ==
    :*  %west-gate
        'An Unfinished View of the West Gate, Canterbury'
        'Paul Sandby'
        '1780 to 1785'
        'England'
        %landscapes
        'Who decides that this is unfinished?'
        'Yale Center for British Art'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Paul_Sandby_-_An_Unfinished_View_of_the_West_Gate,_Canterbury_-_Google_Art_Project.jpg'
        14.254  9.550  21.274
        '#332b23'  '#a6917d'  %light  '89d83946'
    ==
    :*  %pond
        'Pond in the Forest'
        'Stanisław Witkiewicz'
        '1895'
        'Poland'
        %landscapes
        ''
        'National Museum in Kraków'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Stanis%C5%82aw_Witkiewicz_-_Sadzawka_w_lesie_-_1891.jpg'
        15.471  10.366  23.092
        '#332d24'  '#a5957e'  %dark  '5fbbda0b'
    ==
    :*  %pine-forest
        'Morning in a Pine Forest'
        'Ivan Shishkin and Konstantin Savitsky'
        '1889'
        'Russia'
        %landscapes
        ''
        'Tretyakov Gallery'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Shishkin,_Ivan_-_Morning_in_a_Pine_Forest.jpg'
        14.758  9.888  22.027
        '#322c25'  '#a19381'  %dark  'c0f134f6'
    ==
    :*  %skagen
        'Summer Evening at the South Beach, Skagen (study)'
        'Peder Severin Krøyer'
        '1893'
        'Denmark'
        %sea-and-boats
        ''
        'Hirschsprung Collection'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Peder_Severin_Kr%C3%B8yer_-_Summer_evening_at_the_South_Beach,_Skagen._Anna_Acher_and_Marie_Kr%C3%B8yer_-_Google_Art_Project.jpg'
        15.868  10.631  23.683
        '#302c27'  '#9d9385'  %light  'f009afdf'
    ==
    :*  %summers-day
        'Summer’s Day'
        'Berthe Morisot'
        'about 1879'
        'France'
        %landscapes
        ''
        'National Gallery, London'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Berthe_Morisot_-_Jour_d%27%C3%A9t%C3%A9,_1879.jpg'
        16.467  11.033  24.577
        '#312d25'  '#a09482'  %light  'dddd8aca'
    ==
    :*  %basket
        'A Basket with Cherries, Apples, Peaches and Grapes'
        'Balthasar van der Ast'
        '1647'
        'the Netherlands'
        %still-life-and-flowers
        ''
        'Private collection'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Balthasar_van_der_Ast_-_A_basket_with_cherries,_apples,_peaches_and_a_bunch_of_grapes,_surrounded_by_apples,_peaches,_shells,_bees_and_a_dragonfly.jpg'
        16.946  11.354  25.293
        '#332b24'  '#a5907e'  %dark  'c1a6989a'
    ==
    :*  %mont-blanc
        'Lake Geneva with Mont Blanc at Dawn'
        'Ferdinand Hodler'
        '1918'
        'Switzerland'
        %landscapes
        ''
        'Musée d’Art et d’Histoire Genève'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Hodler_-_Genfersee_mit_Mont-Blanc_in_der_Morgend%C3%A4mmerung_-_1918.jpg'
        19.612  13.140  29.271
        '#322c24'  '#a39480'  %light  '9373c74e'
    ==
    :*  %breezing-up
        'Breezing Up (A Fair Wind)'
        'Winslow Homer'
        '1873 to 1876'
        'United States'
        %sea-and-boats
        ''
        'National Gallery of Art'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Winslow_Homer_-_Breezing_Up_(A_Fair_Wind).jpg'
        15.881  10.640  23.703
        '#322c25'  '#a29281'  %dark  '2e922dd0'
    ==
    :*  %loch-long
        'Loch Long'
        'Robert S. Duncanson'
        '1867'
        'United States'
        %landscapes
        ''
        'Indianapolis Museum of Art'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Duncanson,_Robert_Scott_-_Loch_Long_-_Google_Art_Project.jpg'
        17.266  11.568  25.770
        '#322c24'  '#a3927f'  %light  'd61ac477'
    ==
    :*  %golden-summer
        'Golden Summer, Eaglemont'
        'Arthur Streeton'
        '1889'
        'Australia'
        %landscapes
        ''
        'National Gallery of Australia'
        'Public domain'
        'https://commons.wikimedia.org/wiki/File:Arthur_Streeton_-_Golden_summer,_Eaglemont_-_Google_Art_Project.jpg'
        19.085  12.787  28.486
        '#352b22'  '#a9917a'  %light  '8f37b110'
    ==
  ==
--
