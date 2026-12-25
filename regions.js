// Where wine comes from: every place the app knows, and how label text is matched to one.
// The reasoning and sources are in docs/wine-regions.md. No page code here.
//
// One place per line; indentation shows what is inside what.
//   name | id | other names | also inside | source
// A * before a name marks a famous wine name used as a heading instead of its place (Brunello, Port).
// Other names can carry a mark:
//   +Name  a wine made there. It is recognised, but searching for it doesn't bring up the whole place.
//   Name?  also a common producer name or word. In a wine's name it needs a second clue.
//   Name!  too common to trust in a wine's name. It counts only in the region or country field.
//   Name~  also used as a style elsewhere ("Port" from Australia). A stated region or country wins.
// Source: an EU register number, a US regulation, a national list, or "usage" for common trade usage.
// Never reuse or rename an id: wines are saved with them. If one is retired, add it to REPLACED.
const PLACE_LIST = `
France | fr | Francia!; Frankreich; French!; Vin de France | |
  Alsace | fr-alsace | Vin d'Alsace; Alsace grand cru; +Crémant d'Alsace; Elsass | | PDO-FR-A1101
  Beaujolais | fr-beaujolais | Beaujolais-Villages; Beaujolais Nouveau; Crus du Beaujolais | | PDO-FR-A0934
    Brouilly | fr-brouilly | | | PDO-FR-A0935
    Chénas | fr-chenas | | | PDO-FR-A1029
    Chiroubles | fr-chiroubles | | | PDO-FR-A0911
    Côte de Brouilly | fr-cote-de-brouilly | | | PDO-FR-A1027
    Fleurie | fr-fleurie | | | PDO-FR-A0930
    Juliénas | fr-julienas | | | PDO-FR-A1025
    Morgon | fr-morgon | | | PDO-FR-A1024
    Moulin-à-Vent | fr-moulin-a-vent | | | PDO-FR-A0933
    Régnié | fr-regnie | | | PDO-FR-A0912
    Saint-Amour | fr-saint-amour | St Amour | | PDO-FR-A1028
  Bordeaux | fr-bordeaux | Bordeaux Supérieur; +Crémant de Bordeaux | | PDO-FR-A0821
    Médoc | fr-medoc | Bas-Médoc; Left Bank! | | PDO-FR-A0730
      Haut-Médoc | fr-haut-medoc | | | PDO-FR-A0710
      Listrac-Médoc | fr-listrac-medoc | Listrac | | PDO-FR-A0276
      Margaux | fr-margaux | | | PDO-FR-A0329
      Moulis | fr-moulis | Moulis-en-Médoc | | PDO-FR-A0731
      Pauillac | fr-pauillac | | | PDO-FR-A0713
      Saint-Estèphe | fr-saint-estephe | St Estephe | | PDO-FR-A0178
      Saint-Julien | fr-saint-julien | St Julien | | PDO-FR-A0500
    Graves | fr-graves | Graves Supérieures | | PDO-FR-A1012
      Pessac-Léognan | fr-pessac-leognan | Pessac; Léognan | | PDO-FR-A0162
    Sauternes | fr-sauternes | Sauternes/Barsac; Sauternais | | PDO-FR-A0819
      Barsac | fr-barsac | | | PDO-FR-A0186
      Cérons | fr-cerons | | | PDO-FR-A0668
    Right Bank | fr-right-bank | Right Bank!; Libournais | | usage
      Saint-Émilion | fr-saint-emilion | St Emilion; Saint-Émilion Grand Cru; Saint Emilion Grand Cru Classé | | PDO-FR-A0988
      Pomerol | fr-pomerol | | | PDO-FR-A0273
      Lalande-de-Pomerol | fr-lalande-de-pomerol | | | PDO-FR-A0171
      Fronsac | fr-fronsac | | | PDO-FR-A1103
      Canon-Fronsac | fr-canon-fronsac | | | PDO-FR-A0924
      Lussac-Saint-Émilion | fr-lussac-saint-emilion | Lussac St Emilion | | PDO-FR-A1200
      Montagne-Saint-Émilion | fr-montagne-saint-emilion | Montagne St Emilion | | PDO-FR-A0990
      Puisseguin-Saint-Émilion | fr-puisseguin-saint-emilion | Puisseguin St Emilion | | PDO-FR-A0992
      Saint-Georges-Saint-Émilion | fr-saint-georges-saint-emilion | St Georges St Emilion | | PDO-FR-A0991
      Castillon | fr-castillon | Castillon Côtes de Bordeaux; Côtes de Castillon | | usage
      Francs | fr-francs | Francs?; Francs Côtes de Bordeaux; Côtes de Francs | | usage
    Entre-Deux-Mers | fr-entre-deux-mers | | | PDO-FR-A0406
      Cadillac | fr-cadillac | Cadillac Côtes de Bordeaux; Premières Côtes de Bordeaux | | PDO-FR-A0686
      Loupiac | fr-loupiac | | | PDO-FR-A0170
      Sainte-Croix-du-Mont | fr-sainte-croix-du-mont | Ste Croix du Mont | | PDO-FR-A0714
      Sainte-Foy | fr-sainte-foy | Sainte-Foy Côtes de Bordeaux; Sainte-Foy-Bordeaux | | PDO-FR-A0407
    Blaye and Bourg | fr-blaye-and-bourg | Blayais-Bourgeais | | usage
      Blaye | fr-blaye | Blaye Côtes de Bordeaux; Premières Côtes de Blaye | | PDO-FR-A0712
      Côtes de Bourg | fr-cotes-de-bourg | Bourg! | | PDO-FR-A0828
  Burgundy | fr-burgundy | Bourgogne; Burgundy~; Burgandy; Coteaux Bourguignons; Bourgogne Aligoté; Bourgogne Grand Ordinaire; +Crémant de Bourgogne; +Bourgogne Passe-tout-grains | | PDO-FR-A0650
    Chablis | fr-chablis | Chablis~; Petit Chablis; Chablis Premier Cru; Chablis 1er Cru; Chablis grand cru | | PDO-FR-A0736
    Grand Auxerrois | fr-grand-auxerrois | Auxerrois | | usage
      Irancy | fr-irancy | | | PDO-FR-A0591
      Saint-Bris | fr-saint-bris | St Bris | | PDO-FR-A0197
      Vézelay | fr-vezelay | | | PDO-FR-02406
    Côte de Nuits | fr-cote-de-nuits | Côte de Nuits-Villages | | PDO-FR-A0409
      Chambolle-Musigny | fr-chambolle-musigny | Chambolle | | PDO-FR-A1016
        Bonnes-Mares | fr-bonnes-mares | | | PDO-FR-A0490
        Musigny | fr-musigny | | | PDO-FR-A0582
      Fixin | fr-fixin | | | PDO-FR-A0642
      Gevrey-Chambertin | fr-gevrey-chambertin | Gevrey | | PDO-FR-A0168
        Chambertin | fr-chambertin | | | PDO-FR-A0313
        Chambertin-Clos de Bèze | fr-chambertin-clos-de-beze | Clos de Bèze | | PDO-FR-A0311
        Chapelle-Chambertin | fr-chapelle-chambertin | | | PDO-FR-A0316
        Charmes-Chambertin | fr-charmes-chambertin | | | PDO-FR-A0560
        Griotte-Chambertin | fr-griotte-chambertin | | | PDO-FR-A0562
        Latricières-Chambertin | fr-latricieres-chambertin | | | PDO-FR-A0564
        Mazis-Chambertin | fr-mazis-chambertin | | | PDO-FR-A0315
        Mazoyères-Chambertin | fr-mazoyeres-chambertin | | | PDO-FR-A0317
        Ruchottes-Chambertin | fr-ruchottes-chambertin | | | PDO-FR-A0559
      Marsannay | fr-marsannay | | | PDO-FR-A0175
      Morey-Saint-Denis | fr-morey-saint-denis | Morey St Denis | | PDO-FR-A0913
        Clos de la Roche | fr-clos-de-la-roche | | | PDO-FR-A0580
        Clos de Tart | fr-clos-de-tart | | | PDO-FR-A0491
        Clos des Lambrays | fr-clos-des-lambrays | | | PDO-FR-A0324
        Clos Saint-Denis | fr-clos-saint-denis | Clos St Denis | | PDO-FR-A0323
      Nuits-Saint-Georges | fr-nuits-saint-georges | Nuits St Georges | | PDO-FR-A0579
      Vosne-Romanée | fr-vosne-romanee | | | PDO-FR-A0504
        Echezeaux | fr-echezeaux | | | PDO-FR-A0321
        Grands-Echezeaux | fr-grands-echezeaux | | | PDO-FR-A0583
        La Grande Rue | fr-la-grande-rue | | | PDO-FR-A0581
        La Romanée | fr-la-romanee | | | PDO-FR-A0314
        La Tâche | fr-la-tache | | | PDO-FR-A0322
        Richebourg | fr-richebourg | | | PDO-FR-A0388
        Romanée-Conti | fr-romanee-conti | | | PDO-FR-A0584
        Romanée-Saint-Vivant | fr-romanee-saint-vivant | Romanée St Vivant | | PDO-FR-A0309
      Vougeot | fr-vougeot | | | PDO-FR-A0176
        Clos de Vougeot | fr-clos-de-vougeot | Clos Vougeot | | PDO-FR-A0310
      Hautes-Côtes de Nuits | fr-hautes-cotes-de-nuits | Bourgogne Hautes-Côtes de Nuits | | usage
    Côte de Beaune | fr-cote-de-beaune | Côte de Beaune-Villages | | PDO-FR-A0592
      Aloxe-Corton | fr-aloxe-corton | | | PDO-FR-A0932
        Corton | fr-corton | | fr-ladoix; fr-pernand-vergelesses | PDO-FR-A0319
        Corton-Charlemagne | fr-corton-charlemagne | | fr-ladoix; fr-pernand-vergelesses | PDO-FR-A0307
      Auxey-Duresses | fr-auxey-duresses | | | PDO-FR-A0647
      Beaune | fr-beaune | | | PDO-FR-A1022
      Blagny | fr-blagny | | | PDO-FR-A1023
      Chassagne-Montrachet | fr-chassagne-montrachet | | | PDO-FR-A1021
        Criots-Bâtard-Montrachet | fr-criots-batard-montrachet | | | PDO-FR-A0574
      Chorey-lès-Beaune | fr-chorey-les-beaune | | | PDO-FR-A0659
      Ladoix | fr-ladoix | Ladoix-Serrigny | | PDO-FR-A0590
      Maranges | fr-maranges | | | PDO-FR-A0718
      Meursault | fr-meursault | | | PDO-FR-A1017
      Monthelie | fr-monthelie | Monthélie | | PDO-FR-A0654
      Pernand-Vergelesses | fr-pernand-vergelesses | | | PDO-FR-A0643
      Pommard | fr-pommard | | | PDO-FR-A0193
      Puligny-Montrachet | fr-puligny-montrachet | | | PDO-FR-A0308
        Bâtard-Montrachet | fr-batard-montrachet | | fr-chassagne-montrachet | PDO-FR-A0571
        Bienvenues-Bâtard-Montrachet | fr-bienvenues-batard-montrachet | | | PDO-FR-A0657
        Chevalier-Montrachet | fr-chevalier-montrachet | | | PDO-FR-A0573
        Montrachet | fr-montrachet | Le Montrachet | fr-chassagne-montrachet | PDO-FR-A0402
      Saint-Aubin | fr-saint-aubin | St Aubin | | PDO-FR-A0822
      Saint-Romain | fr-saint-romain | St Romain | | PDO-FR-A0167
      Santenay | fr-santenay | | | PDO-FR-A0589
      Savigny-lès-Beaune | fr-savigny-les-beaune | Savigny! | | PDO-FR-A0660
      Volnay | fr-volnay | | | PDO-FR-A0198
      Hautes-Côtes de Beaune | fr-hautes-cotes-de-beaune | Bourgogne Hautes-Côtes de Beaune | | usage
    Côte Chalonnaise | fr-cote-chalonnaise | Bourgogne Côte Chalonnaise | | usage
      Bouzeron | fr-bouzeron | | | PDO-FR-A0576
      Givry | fr-givry | | | PDO-FR-A0578
      Mercurey | fr-mercurey | | | PDO-FR-A0404
      Montagny | fr-montagny | | | PDO-FR-A0403
      Rully | fr-rully | | | PDO-FR-A0937
    Mâconnais | fr-maconnais | Mâcon; Mâcon-Villages | | PDO-FR-A0649
      Pouilly-Fuissé | fr-pouilly-fuisse | | | PDO-FR-A0653
      Pouilly-Loché | fr-pouilly-loche | | | PDO-FR-A0652
      Pouilly-Vinzelles | fr-pouilly-vinzelles | | | PDO-FR-A0936
      Saint-Véran | fr-saint-veran | St Veran | | PDO-FR-A0577
      Viré-Clessé | fr-vire-clesse | | | PDO-FR-A0661
  Champagne | fr-champagne | Champagne~; Coteaux champenois; Rosé des Riceys | | PDO-FR-A1359
    Côte des Blancs | fr-cote-des-blancs | | | usage
      Avize | fr-avize | | | usage
      Cramant | fr-cramant | | | usage
      Le Mesnil-sur-Oger | fr-le-mesnil-sur-oger | | | usage
      Vertus | fr-vertus | | | usage
    Montagne de Reims | fr-montagne-de-reims | | | usage
      Ambonnay | fr-ambonnay | | | usage
      Bouzy | fr-bouzy | | | usage
      Verzenay | fr-verzenay | | | usage
    Vallée de la Marne | fr-vallee-de-la-marne | | | usage
      Aÿ | fr-ay | Ay? | | usage
    Côte des Bar | fr-cote-des-bar | Aube! | | usage
    Côte de Sézanne | fr-cote-de-sezanne | | | usage
  Corsica | fr-corsica | Corse; Vin de Corse; Île de Beauté | | PDO-FR-A0145
    Ajaccio | fr-ajaccio | | | PDO-FR-A0156
    Patrimonio | fr-patrimonio | | | PDO-FR-A0157
  Jura | fr-jura | Côtes du Jura; +Crémant du Jura; +Macvin du Jura | | PDO-FR-A0155
    Arbois | fr-arbois | | | PDO-FR-A0994
    Château-Chalon | fr-chateau-chalon | | | PDO-FR-A0187
    L'Étoile | fr-l-etoile | | | PDO-FR-A0598
  Languedoc | fr-languedoc | Coteaux du Languedoc; Languedoc-Roussillon; Midi! | | PDO-FR-A0922
    Cabardès | fr-cabardes | | | PDO-FR-A1011
    Clairette du Languedoc | fr-clairette-du-languedoc | | | PDO-FR-A0486
    Corbières | fr-corbieres | | | PDO-FR-A0671
    Corbières-Boutenac | fr-corbieres-boutenac | | | usage
    Faugères | fr-faugeres | | | PDO-FR-A0996
    Fitou | fr-fitou | | | PDO-FR-A0195
    La Clape | fr-la-clape | | | PDO-FR-02113
    Limoux | fr-limoux | Blanquette de Limoux; +Crémant de Limoux | | PDO-FR-A0921
    Malepère | fr-malepere | | | PDO-FR-A0196
    Minervois | fr-minervois | | | PDO-FR-A0330
    Minervois-La Livinière | fr-minervois-la-liviniere | | | usage
    Pays d'Oc | fr-pays-d-oc | Vin de Pays d'Oc; IGP d'Oc | | PGI-FR-A1367
    Pays d'Hérault | fr-pays-d-herault | Vin de Pays de l'Hérault; Pays de l'Hérault | | PGI-FR-A1370
      Côtes de Thongue | fr-cotes-de-thongue | | | PGI-FR-A1110
      Saint-Guilhem-le-Désert | fr-saint-guilhem-le-desert | | | PGI-FR-A1143
    Pays de l'Aude | fr-pays-de-l-aude | Coteaux du Littoral Audois | | usage
    Pic Saint-Loup | fr-pic-saint-loup | Coteaux du Languedoc Pic Saint Loup; Pic St Loup | | PDO-FR-02354
    Picpoul de Pinet | fr-picpoul-de-pinet | | | PDO-FR-N1672
    Sable de Camargue | fr-sable-de-camargue | Sables du Golfe du Lion; Sable-Camargue | | PGI-FR-A1227
    Saint-Chinian | fr-saint-chinian | St Chinian | | PDO-FR-A0203
    Terrasses du Larzac | fr-terrasses-du-larzac | | | PDO-FR-02084
    Muscat de Frontignan | fr-muscat-de-frontignan | Frontignan | | PDO-FR-A0675
  Loire | fr-loire | Loire Valley; Val de Loire; +Crémant de Loire | | PGI-FR-A1225
    Pays Nantais | fr-pays-nantais | Gros Plant du Pays nantais; Coteaux d'Ancenis | | PDO-FR-A0275
      *Muscadet | fr-muscadet | Muscadet Sèvre et Maine; Muscadet Sur Lie | | PDO-FR-A0497
    Anjou and Saumur | fr-anjou-and-saumur | Anjou-Saumur | | usage
      Anjou | fr-anjou | Anjou Villages; +Rosé d'Anjou; +Cabernet d'Anjou; +Rosé de Loire | | PDO-FR-A0820
      Bonnezeaux | fr-bonnezeaux | | | PDO-FR-A0926
      Coteaux de l'Aubance | fr-coteaux-de-l-aubance | | | PDO-FR-A0149
      Coteaux du Layon | fr-coteaux-du-layon | | | PDO-FR-A0826
      Quarts de Chaume | fr-quarts-de-chaume | | | PDO-FR-A0829
      Saumur | fr-saumur | +Saumur Brut | | PDO-FR-A0260
      Saumur-Champigny | fr-saumur-champigny | | | PDO-FR-A0147
      Savennières | fr-savennieres | | | PDO-FR-A0158
        Coulée de Serrant | fr-coulee-de-serrant | Savennières Coulée de Serrant | | PDO-FR-A0983
    Touraine | fr-touraine | | | PDO-FR-A0501
      Bourgueil | fr-bourgueil | | | PDO-FR-A0729
      Cheverny | fr-cheverny | | | PDO-FR-A0164
      Chinon | fr-chinon | | | PDO-FR-A0395
      Coteaux du Loir | fr-coteaux-du-loir | | | PDO-FR-A0299
      Cour-Cheverny | fr-cour-cheverny | | | PDO-FR-A0304
      Jasnières | fr-jasnieres | | | PDO-FR-A0393
      Montlouis | fr-montlouis | Montlouis-sur-Loire | | PDO-FR-A0169
      Saint-Nicolas-de-Bourgueil | fr-saint-nicolas-de-bourgueil | St Nicolas de Bourgueil | | PDO-FR-A0585
      Vouvray | fr-vouvray | | | PDO-FR-A0146
    Centre-Loire | fr-centre-loire | Central Vineyards; Upper Loire; Centre! | | usage
      Châteaumeillant | fr-chateaumeillant | | | PDO-FR-A0154
      Menetou-Salon | fr-menetou-salon | | | PDO-FR-A0300
      Pouilly-Fumé | fr-pouilly-fume | Blanc Fumé de Pouilly; Pouilly-sur-Loire | | PDO-FR-A0824
      Quincy | fr-quincy | | | PDO-FR-A0498
      Reuilly | fr-reuilly | | | PDO-FR-A0727
      Sancerre | fr-sancerre | | | PDO-FR-A0194
    Côte Roannaise | fr-cote-roannaise | | | PDO-FR-A0201
    Côtes d'Auvergne | fr-cotes-d-auvergne | | | PDO-FR-A0925
    Saint-Pourçain | fr-saint-pourcain | St Pourçain | | PDO-FR-A0586
  Provence | fr-provence | | | usage
    Bandol | fr-bandol | | | PDO-FR-A0485
    Bellet | fr-bellet | | | PDO-FR-A0663
    Cassis | fr-cassis | | | PDO-FR-A0396
    Coteaux d'Aix-en-Provence | fr-coteaux-d-aix-en-provence | | | PDO-FR-A0159
    Coteaux Varois | fr-coteaux-varois | Coteaux Varois en Provence | | PDO-FR-A0725
    Côtes de Provence | fr-cotes-de-provence | | | PDO-FR-A0392
    Les Baux-de-Provence | fr-les-baux-de-provence | Baux de Provence | | PDO-FR-A0272
    Palette | fr-palette | Palette? | | PDO-FR-A0185
  Rhône | fr-rhone | Rhône Valley; Côtes du Rhône; Côtes du Rhône Villages; Collines Rhodaniennes | | PDO-FR-A0325
    Northern Rhône | fr-northern-rhone | Rhône septentrional | | usage
      Château-Grillet | fr-chateau-grillet | | | PDO-FR-A0587
      Condrieu | fr-condrieu | | | PDO-FR-A0685
      Cornas | fr-cornas | | | PDO-FR-A0697
      Côte-Rôtie | fr-cote-rotie | | | PDO-FR-A0199
      Crozes-Hermitage | fr-crozes-hermitage | Crozes-Ermitage | | PDO-FR-A0389
      Hermitage | fr-hermitage | Ermitage | | PDO-FR-A1002
      Saint-Joseph | fr-saint-joseph | St Joseph | | PDO-FR-A0200
      Saint-Péray | fr-saint-peray | St Peray | | PDO-FR-A0398
      Diois | fr-diois | Clairette de Die; +Crémant de Die; Châtillon-en-Diois | | PDO-FR-A0301
    Southern Rhône | fr-southern-rhone | Rhône méridional | | usage
      Beaumes-de-Venise | fr-beaumes-de-venise | Muscat de Beaumes-de-Venise | | PDO-FR-A0724
      Cairanne | fr-cairanne | | | PDO-FR-02175
      Châteauneuf-du-Pape | fr-chateauneuf-du-pape | Chateauneuf | | PDO-FR-A0144
      Costières de Nîmes | fr-costieres-de-nimes | | | PDO-FR-A0161
      Gigondas | fr-gigondas | | | PDO-FR-A0143
      Grignan-les-Adhémar | fr-grignan-les-adhemar | Coteaux du Tricastin | | PDO-FR-A0929
      Laudun | fr-laudun | | | usage
      Lirac | fr-lirac | | | PDO-FR-A0331
      Luberon | fr-luberon | Côtes du Luberon | | PDO-FR-A0920
      Rasteau | fr-rasteau | | | PDO-FR-A0720
      Tavel | fr-tavel | | | PDO-FR-A0328
      Vacqueyras | fr-vacqueyras | | | PDO-FR-A0151
      Vaucluse | fr-vaucluse | | | PGI-FR-A1209
      Ventoux | fr-ventoux | Côtes du Ventoux | | PDO-FR-A0399
      Vinsobres | fr-vinsobres | | | PDO-FR-A0690
  Roussillon | fr-roussillon | Côtes du Roussillon; Côtes du Roussillon Villages; Côtes Catalanes | fr-languedoc | PDO-FR-A0919
    Banyuls | fr-banyuls | | | PDO-FR-A0672
    Collioure | fr-collioure | | | PDO-FR-A1049
    Maury | fr-maury | | | PDO-FR-A0719
    Rivesaltes | fr-rivesaltes | Muscat de Rivesaltes | | PDO-FR-A0623
  Savoie | fr-savoie | Vin de Savoie; Savoy; Roussette de Savoie; Seyssel | | PDO-FR-A0681
    Bugey | fr-bugey | Cerdon | | PDO-FR-A0174
  South West France | fr-south-west-france | Sud-Ouest; Southwest France; South West!; Comté Tolosan | | PGI-FR-A1231
    Bergerac | fr-bergerac | Côtes de Bergerac; Pécharmant | | PDO-FR-A0190
    Buzet | fr-buzet | | | PDO-FR-A0148
    Cahors | fr-cahors | | | PDO-FR-A0302
    Côtes de Duras | fr-cotes-de-duras | | | PDO-FR-A0165
    Côtes de Gascogne | fr-cotes-de-gascogne | | | PGI-FR-A1162
    Côtes du Marmandais | fr-cotes-du-marmandais | | | PDO-FR-A0683
    Fronton | fr-fronton | | | PDO-FR-A0595
    Gaillac | fr-gaillac | | | PDO-FR-A0502
    Irouléguy | fr-irouleguy | | | PDO-FR-A0708
    Jurançon | fr-jurancon | | | PDO-FR-A0827
    Madiran | fr-madiran | | | PDO-FR-A0687
    Monbazillac | fr-monbazillac | | | PDO-FR-A0153
    Pacherenc du Vic-Bilh | fr-pacherenc-du-vic-bilh | | | PDO-FR-A0593
    Saint-Mont | fr-saint-mont | St Mont | | PDO-FR-A0711
  Méditerranée | fr-mediterranee | IGP Méditerranée | | PGI-FR-A1154
Italy | it | Italia; Italie; Italien!; Italian!; Vino d'Italia | |
  Abruzzo | it-abruzzo | +Montepulciano d'Abruzzo; +Trebbiano d'Abruzzo; +Cerasuolo d'Abruzzo; Terre di Chieti; Colline Teramane; Controguerra; Pecorino d'Abruzzo | | PDO-IT-A0880
  Aosta Valley | it-aosta-valley | Valle d'Aosta; Vallée d'Aoste | | PDO-IT-A0296
  Basilicata | it-basilicata | | | PGI-IT-A0531
    Vulture | it-vulture | Aglianico del Vulture | | PDO-IT-A0222
  Calabria | it-calabria | | | PGI-IT-A0637
    Cirò | it-ciro | | | PDO-IT-A0610
  Campania | it-campania | | | PGI-IT-A0253
    Avellino | it-avellino | Fiano di Avellino; Irpinia | | PDO-IT-A0232
      Taurasi | it-taurasi | | | PDO-IT-A0237
      Tufo | it-tufo | Greco di Tufo | | PDO-IT-A0236
    Benevento | it-benevento | Beneventano; Falanghina del Sannio; Sannio; Falanghina del Beneventano; Taburno; Aglianico del Taburno | | PGI-IT-A0283
    Campi Flegrei | it-campi-flegrei | | | PDO-IT-A0239
    Costa d'Amalfi | it-costa-d-amalfi | Amalfi Coast | | PDO-IT-A0278
    Falerno del Massico | it-falerno-del-massico | | | PDO-IT-A0249
    Vesuvio | it-vesuvio | Vesuvius; +Lacryma Christi; +Lacrima Christi | | PDO-IT-A0252
  Emilia-Romagna | it-emilia-romagna | Emilia!; dell'Emilia; Rubicone | | PDO-IT-02770
    Colli Bolognesi | it-colli-bolognesi | | | PDO-IT-A0289
    Colli Piacentini | it-colli-piacentini | Gutturnio | | PDO-IT-A0312
    Modena | it-modena | Modena!; Lambrusco di Sorbara; Lambrusco Grasparossa di Castelvetro; Lambrusco Salamino di Santa Croce | | PDO-IT-A0347
    Reggiano | it-reggiano | | | PDO-IT-A0351
    Romagna | it-romagna | Sangiovese di Romagna; Romagna Sangiovese; Albana di Romagna; Romagna Albana | | PDO-IT-A0507
  Friuli-Venezia Giulia | it-friuli-venezia-giulia | Friuli; Venezia Giulia | | PDO-IT-02176
    Collio | it-collio | Collio Goriziano | | PDO-IT-A0908
    Friuli Colli Orientali | it-friuli-colli-orientali | Colli Orientali del Friuli | | PDO-IT-A0953
    Friuli Grave | it-friuli-grave | Grave del Friuli | | PDO-IT-A0954
    Friuli Isonzo | it-friuli-isonzo | Isonzo del Friuli | | PDO-IT-A0959
    Carso | it-carso | | | PDO-IT-A0910
  Lazio | it-lazio | Latium | | PGI-IT-A0771
    Castelli Romani | it-castelli-romani | | | PDO-IT-A0695
    Est! Est!! Est!!! | it-est-est-est | Est Est Est; Montefiascone | | usage
    Frascati | it-frascati | | | PDO-IT-A0750
    Cesanese del Piglio | it-cesanese-del-piglio | | | PDO-IT-A0680
  Liguria | it-liguria | | | usage
    Cinque Terre | it-cinque-terre | | | PDO-IT-A0352
    Colli di Luni | it-colli-di-luni | | it-tuscany | PDO-IT-A0353
  Lombardy | it-lombardy | Lombardia | | usage
    Franciacorta | it-franciacorta | Curtefranca | | PDO-IT-A1034
    Lugana | it-lugana | | it-veneto | PDO-IT-A1322
    Oltrepò Pavese | it-oltrepo-pavese | Bonarda dell'Oltrepò Pavese | | PDO-IT-A0971
    Valtellina | it-valtellina | Valtellina Superiore; Sforzato di Valtellina; Sforzato della Valtellina; Rosso di Valtellina | | PDO-IT-A1036
  Marche | it-marche | Le Marche; Rosso Piceno | | PGI-IT-A0484
    Castelli di Jesi | it-castelli-di-jesi | Verdicchio dei Castelli di Jesi; Castelli di Jesi Verdicchio Riserva | | PDO-IT-A0482
    Conero | it-conero | Rosso Conero | | PDO-IT-A0449
    Matelica | it-matelica | Verdicchio di Matelica | | PDO-IT-A0481
    Offida | it-offida | | | PDO-IT-A0477
  Molise | it-molise | Biferno | | PDO-IT-A0575
  Piedmont | it-piedmont | Piemonte | | PDO-IT-A1224
    Acqui | it-acqui | Brachetto d'Acqui | | PDO-IT-A1382
    Alba | it-alba | Alba?; Barbera d'Alba; Dolcetto d'Alba; Nebbiolo d'Alba | it-langhe | PDO-IT-A1063
    Alta Langa | it-alta-langa | | | PDO-IT-A1252
    Asti | it-asti | Moscato d'Asti; Barbera d'Asti; Dolcetto d'Asti; Freisa d'Asti; Asti Spumante | | PDO-IT-A1396
      Nizza | it-nizza | | | PDO-IT-01896
    Barbaresco | it-barbaresco | | it-langhe | PDO-IT-A1399
    Barolo | it-barolo | | it-langhe | PDO-IT-A1389
    Caluso | it-caluso | Erbaluce di Caluso | | PDO-IT-A1315
    Diano d'Alba | it-diano-d-alba | Dolcetto di Diano d'Alba | it-langhe | PDO-IT-A1324
    Dogliani | it-dogliani | Dolcetto di Dogliani | it-langhe | PDO-IT-A1330
    Gattinara | it-gattinara | | | PDO-IT-A1311
    Gavi | it-gavi | Cortese di Gavi | | PDO-IT-A1310
    Ghemme | it-ghemme | | | PDO-IT-A1263
    Langhe | it-langhe | Langhe Nebbiolo | | PDO-IT-A1189
    Monferrato | it-monferrato | Barbera del Monferrato; Cortese dell'Alto Monferrato | | PDO-IT-A1210
    Ovada | it-ovada | Dolcetto di Ovada | | PDO-IT-A1319
    Pinerolese | it-pinerolese | | | PDO-IT-A1232
    Roero | it-roero | | | PDO-IT-A1261
    Verduno | it-verduno | Verduno Pelaverga | it-langhe | PDO-IT-A1244
  Puglia | it-puglia | Apulia | | PGI-IT-A0601
    Brindisi | it-brindisi | | | PDO-IT-A0543
    Castel del Monte | it-castel-del-monte | | | PDO-IT-A0545
    Gioia del Colle | it-gioia-del-colle | | | PDO-IT-A0549
    Manduria | it-manduria | Primitivo di Manduria | | PDO-IT-A0565
    Salento | it-salento | | | PGI-IT-A0602
    Salice Salentino | it-salice-salentino | | | PDO-IT-A0567
  Sardinia | it-sardinia | Sardegna; +Cannonau di Sardegna; +Vermentino di Sardegna; +Monica di Sardegna; Isola dei Nuraghi; +Moscato di Sardegna | | PDO-IT-A1099
    Alghero | it-alghero | | | PDO-IT-A0904
    Carignano del Sulcis | it-carignano-del-sulcis | Sulcis | | PDO-IT-A1172
    Gallura | it-gallura | Vermentino di Gallura | | PDO-IT-A0903
  Sicily | it-sicily | Sicilia; Terre Siciliane | | PDO-IT-A0801
    Alcamo | it-alcamo | | | PDO-IT-A0774
    Etna | it-etna | | | PDO-IT-A0780
    Marsala | it-marsala | Marsala~ | | PDO-IT-A0785
    Menfi | it-menfi | | | PDO-IT-A0786
    Noto | it-noto | Noto! | | PDO-IT-A0790
    Pantelleria | it-pantelleria | Passito di Pantelleria; Moscato di Pantelleria | | PDO-IT-A0792
    Vittoria | it-vittoria | Vittoria?; Cerasuolo di Vittoria | | PDO-IT-A0803
  Trentino-Alto Adige | it-trentino-alto-adige | | | usage
    Alto Adige | it-alto-adige | Südtirol; Südtirol-Alto Adige; Alto Adige Südtirol; South Tyrol | | PDO-IT-A0293
    Trentino | it-trentino | | | PDO-IT-A0754
      Trento | it-trento | Trento?; Trentodoc; Trento DOC | | PDO-IT-A0752
      Teroldego Rotaliano | it-teroldego-rotaliano | | | PDO-IT-A0749
    Valdadige | it-valdadige | | | PDO-IT-A0474
  Tuscany | it-tuscany | Toscana; Toscano; Colli della Toscana Centrale; Alta Valle della Greve | | PGI-IT-A1517
    Bolgheri | it-bolgheri | Bolgheri Superiore | | PDO-IT-A1348
      Bolgheri Sassicaia | it-bolgheri-sassicaia | Sassicaia | | PDO-IT-A1671
    Carmignano | it-carmignano | | | PDO-IT-A1220
    Chianti | it-chianti | Chianti~; Colli Senesi; Colli Fiorentini | | PDO-IT-A1228
      Chianti Rufina | it-chianti-rufina | Rufina; Chianti Rùfina | | usage
      Chianti Colli Senesi | it-chianti-colli-senesi | | | usage
    Chianti Classico | it-chianti-classico | +Vin Santo del Chianti Classico | it-chianti | PDO-IT-A1235
    Cortona | it-cortona | | | PDO-IT-A1518
    Costa Toscana | it-costa-toscana | | | PGI-IT-A1434
    Elba | it-elba | | | PDO-IT-A1519
    Lucca | it-lucca | Lucca?; Colline Lucchesi | | PDO-IT-A1387
    Maremma | it-maremma | Maremma Toscana | | PDO-IT-A1413
    Montalcino | it-montalcino | +Rosso di Montalcino; +Moscadello di Montalcino; Sant'Antimo | | PDO-IT-A1456
      *Brunello | it-brunello | Brunello di Montalcino | | PDO-IT-A1199
    Montecucco | it-montecucco | | | PDO-IT-A1433
    Montepulciano | it-montepulciano | Montepulciano?; +Rosso di Montepulciano; +Vin Santo di Montepulciano | | PDO-IT-A1458
      *Vino Nobile | it-vino-nobile | Vino Nobile di Montepulciano; Nobile di Montepulciano | | PDO-IT-A1308
    San Gimignano | it-san-gimignano | Vernaccia di San Gimignano | | PDO-IT-A1464
    Scansano | it-scansano | | | usage
      *Morellino | it-morellino | Morellino di Scansano | | PDO-IT-A1260
    Suvereto | it-suvereto | | | PDO-IT-A1266
  Umbria | it-umbria | | | PGI-IT-A0857
    Montefalco | it-montefalco | Sagrantino di Montefalco; Montefalco Sagrantino | | PDO-IT-A0845
    Orvieto | it-orvieto | | it-lazio | PDO-IT-A0846
    Torgiano | it-torgiano | | | PDO-IT-A0851
  Veneto | it-veneto | delle Venezie; Tre Venezie | | PGI-IT-A0521
    Asolo | it-asolo | Montello e Colli Asolani; Montello | | PDO-IT-A0514
    Bardolino | it-bardolino | Chiaretto di Bardolino; Bardolino Chiaretto | it-verona | PDO-IT-A0436
    Breganze | it-breganze | | | PDO-IT-A0439
    Colli Berici | it-colli-berici | | | PDO-IT-A0450
    Colli Euganei | it-colli-euganei | | | PDO-IT-A0454
    Conegliano Valdobbiadene | it-conegliano-valdobbiadene | Conegliano; Valdobbiadene; Cartizze | | usage
    Custoza | it-custoza | Bianco di Custoza | | PDO-IT-A0468
    Garda | it-garda | Garda! | it-lombardy | PDO-IT-A1320
    Piave | it-piave | | | PDO-IT-A0464
    *Prosecco | it-prosecco | Prosecco~; Conegliano Valdobbiadene Prosecco; Conegliano-Valdobbiadene Prosecco Superiore; Valdobbiadene Prosecco; Valdobbiadene Prosecco Superiore; Asolo Prosecco; Prosecco di Treviso; Prosecco di Valdobbiadene; Prosecco di Conegliano | it-friuli-venezia-giulia | PDO-IT-A0516
    Soave | it-soave | Soave Classico; Recioto di Soave | it-verona | PDO-IT-A0472
    Valpolicella | it-valpolicella | Valpolicella Ripasso; Ripasso; Ripasso della Valpolicella | it-verona | PDO-IT-A0442
      *Amarone | it-amarone | Amarone della Valpolicella; Amarone Classico | | PDO-IT-A0435
      *Recioto | it-recioto | Recioto della Valpolicella | | PDO-IT-A0441
    Venezia | it-venezia | Venice! | | PDO-IT-A0517
    Verona | it-verona | Verona!; Veronese; Provincia di Verona | | PGI-IT-A0524
Spain | es | España; Espagne; Spanien; Spanish!; Vino de España | |
  Andalusia | es-andalusia | Andalucía | | usage
    Granada | es-granada | Granada? | | PDO-ES-A1475
    Málaga | es-malaga | Sierras de Málaga | | PDO-ES-A1481
    Montilla-Moriles | es-montilla-moriles | Montilla | | PDO-ES-A1479
    Condado de Huelva | es-condado-de-huelva | | | PDO-ES-A1485
    Sierra Sur de Jaén | es-sierra-sur-de-jaen | | | PGI-ES-A1416
  Aragon | es-aragon | Aragón | | usage
    Bajo Aragón | es-bajo-aragon | | | PGI-ES-A1362
    Calatayud | es-calatayud | | | PDO-ES-A0247
    Campo de Borja | es-campo-de-borja | | | PDO-ES-A0180
    Cariñena | es-carinena | | | PDO-ES-A0043
    Somontano | es-somontano | | | PDO-ES-A0534
    Valle del Cinca | es-valle-del-cinca | | | PGI-ES-A0181
    Ribera del Gállego | es-ribera-del-gallego | Ribera del Gállego-Cinco Villas | | PGI-ES-A0245
    Ribera del Queiles | es-ribera-del-queiles | | | PGI-ES-A0083
  Balearic Islands | es-balearic-islands | Islas Baleares; Illes Balears | | PGI-ES-A0947
    Ibiza | es-ibiza | Eivissa | | PGI-ES-A0110
    Mallorca | es-mallorca | Majorca | | PGI-ES-A0960
      Binissalem | es-binissalem | Binissalem-Mallorca | | PDO-ES-A1056
      Pla i Llevant | es-pla-i-llevant | | | PDO-ES-A1038
  Basque Country | es-basque-country | País Vasco; Euskadi | | usage
    *Txakoli | es-txakoli | Txakolina; Chacolí; Getariako Txakolina; Bizkaiko Txakolina; Arabako Txakolina | | PDO-ES-A0741
  Bierzo | es-bierzo | | es-castilla-y-leon | PDO-ES-A0615
  Canary Islands | es-canary-islands | Islas Canarias; Canarias | | PDO-ES-A1511
    Lanzarote | es-lanzarote | | | PDO-ES-A0113
    Tenerife | es-tenerife | | | usage
      Abona | es-abona | | | PDO-ES-A0975
      Tacoronte-Acentejo | es-tacoronte-acentejo | | | PDO-ES-A0115
      Valle de la Orotava | es-valle-de-la-orotava | | | PDO-ES-A1040
      Ycoden-Daute-Isora | es-ycoden-daute-isora | | | PDO-ES-A0114
      Valle de Güímar | es-valle-de-guimar | | | PDO-ES-A0980
    La Palma | es-la-palma | La Palma! | | PDO-ES-A0510
    El Hierro | es-el-hierro | | | PDO-ES-A1250
    Gran Canaria | es-gran-canaria | | | PDO-ES-A0112
  Castilla y León | es-castilla-y-leon | Castilla y Leon; Castile and León | | PGI-ES-A0948
    Arlanza | es-arlanza | | | PDO-ES-A0613
    Arribes | es-arribes | | | PDO-ES-A0614
    Cebreros | es-cebreros | | | PDO-ES-02348
    Cigales | es-cigales | | | PDO-ES-A0622
    León | es-leon | León!; Tierra de León | | PDO-ES-A0882
    Sardón de Duero | es-sardon-de-duero | Abadía Retuerta | | PDO-ES-02481
    Sierra de Salamanca | es-sierra-de-salamanca | | | PDO-ES-A0631
    Tierra del Vino de Zamora | es-tierra-del-vino-de-zamora | | | PDO-ES-A0634
  Castilla-La Mancha | es-castilla-la-mancha | Castilla; Tierra de Castilla; Vino de la Tierra de Castilla; Casa del Blanco; Pago Florentino | | PGI-ES-A0059
    Almansa | es-almansa | | | PDO-ES-A0044
    Dominio de Valdepusa | es-dominio-de-valdepusa | | | PDO-ES-A0052
    La Mancha | es-la-mancha | | | PDO-ES-A0045
    Manchuela | es-manchuela | | | PDO-ES-A0046
    Méntrida | es-mentrida | | | PDO-ES-A0047
    Ribera del Júcar | es-ribera-del-jucar | | | PDO-ES-A0049
    Uclés | es-ucles | | | PDO-ES-A0050
    Valdepeñas | es-valdepenas | | | PDO-ES-A0051
  Catalonia | es-catalonia | Catalunya; Cataluña | | PDO-ES-A1549
    Alella | es-alella | | | PDO-ES-A1423
    Conca de Barberà | es-conca-de-barbera | | | PDO-ES-A1422
    Costers del Segre | es-costers-del-segre | | | PDO-ES-A1523
    Empordà | es-emporda | | | PDO-ES-A1548
    Montsant | es-montsant | | | PDO-ES-A1550
    Penedès | es-penedes | Clàssic Penedès | | PDO-ES-A1551
    Pla de Bages | es-pla-de-bages | | | PDO-ES-A1557
    Tarragona | es-tarragona | | | PDO-ES-A1555
    Terra Alta | es-terra-alta | | | PDO-ES-A1556
  *Cava | es-cava | Cava~ | es-catalonia; es-penedes; es-aragon; es-valencia; es-extremadura; es-navarra | PDO-ES-A0735
  Extremadura | es-extremadura | | | PGI-ES-A1300
    Ribera del Guadiana | es-ribera-del-guadiana | | | PDO-ES-A1295
  Galicia | es-galicia | | | usage
    Monterrei | es-monterrei | | | PDO-ES-A1114
    Ribeira Sacra | es-ribeira-sacra | | | PDO-ES-A1128
    Ribeiro | es-ribeiro | | | PDO-ES-A1123
    Valdeorras | es-valdeorras | | | PDO-ES-A1132
  Jumilla | es-jumilla | | es-murcia | PDO-ES-A0109
  Madrid | es-madrid | Vinos de Madrid | | PDO-ES-A1525
  Murcia | es-murcia | Múrcia | | PGI-ES-A0608
    Bullas | es-bullas | | | PDO-ES-A0536
    Yecla | es-yecla | | | PDO-ES-A0606
  Navarra | es-navarra | Navarre; Pago de Arínzano; Pago de Otazu; Prado de Irache | | PDO-ES-A0127
  Priorat | es-priorat | Priorato | es-catalonia | PDO-ES-A1560
  Rías Baixas | es-rias-baixas | | es-galicia | PDO-ES-A1119
    Condado do Tea | es-condado-do-tea | | | usage
    O Rosal | es-o-rosal | | | usage
    Val do Salnés | es-val-do-salnes | Salnés! | | usage
  Ribera del Duero | es-ribera-del-duero | | es-castilla-y-leon | PDO-ES-A0626
  Rioja | es-rioja | La Rioja | | PDO-ES-A0117
    Rioja Alavesa | es-rioja-alavesa | | | usage
    Rioja Alta | es-rioja-alta | | | usage
    Rioja Oriental | es-rioja-oriental | Rioja Baja | | usage
  Rueda | es-rueda | | es-castilla-y-leon | PDO-ES-A0889
  *Sherry | es-sherry | Sherry~; Jerez; Jerez-Xérès-Sherry; Xérès; Jerez de la Frontera; +Manzanilla; Sanlúcar de Barrameda; Manzanilla de Sanlúcar; Cádiz! | | PDO-ES-A1483
  Toro | es-toro | Toro? | es-castilla-y-leon | PDO-ES-A0886
  Valencia | es-valencia | Comunidad Valenciana | | PDO-ES-A0872
    Alicante | es-alicante | Alicante? | | PDO-ES-A1526
    Utiel-Requena | es-utiel-requena | | | PDO-ES-A0874
Portugal | pt | Portuguese!; Vinho de Portugal | |
  Alentejo | pt-alentejo | Alentejano; Vinho Regional Alentejano | | PDO-PT-A1542
    Borba | pt-borba | | | usage
    Évora | pt-evora | | | usage
    Portalegre | pt-portalegre | | | usage
    Redondo | pt-redondo | | | usage
    Reguengos | pt-reguengos | | | usage
    Vidigueira | pt-vidigueira | | | usage
  Algarve | pt-algarve | | | PGI-PT-A1448
  Azores | pt-azores | Açores | | PGI-PT-A1447
    Biscoitos | pt-biscoitos | | | PDO-PT-A1444
    Graciosa | pt-graciosa | Graciosa? | | PDO-PT-A1446
    Pico | pt-pico | Pico!; Pico? | | PDO-PT-A1445
  Bairrada | pt-bairrada | | pt-beiras | PDO-PT-A1537
  Beiras | pt-beiras | Beira Atlântico | | PGI-PT-02350
    Beira Interior | pt-beira-interior | | | PDO-PT-A1546
    Lafões | pt-lafoes | | | PDO-PT-A1455
    Távora-Varosa | pt-tavora-varosa | Terras de Cister | | PDO-PT-A1541
  Dão | pt-dao | Terras do Dão | pt-beiras | PDO-PT-A1534
  Douro | pt-douro | Duriense; Douro Superior | | PDO-PT-A1539
    *Port | pt-port | Porto; Oporto; Port~; Vinho do Porto; Port Wine; Portwein | | PDO-PT-A1540
  Lisboa | pt-lisboa | Lisbon!; Estremadura | | PGI-PT-A1535
    Alenquer | pt-alenquer | | | PDO-PT-A1468
    Arruda | pt-arruda | | | PDO-PT-A1471
    Bucelas | pt-bucelas | | | PDO-PT-A1463
    Carcavelos | pt-carcavelos | | | PDO-PT-A1462
    Colares | pt-colares | | | PDO-PT-A1461
    Encostas d'Aire | pt-encostas-d-aire | | | PDO-PT-A1470
    Óbidos | pt-obidos | | | PDO-PT-A1469
    Torres Vedras | pt-torres-vedras | | | PDO-PT-A1465
  Madeira | pt-madeira | Madeira~; Madeirense; Vinho da Madeira | | PDO-PT-A0038
  Setúbal | pt-setubal | Península de Setúbal; Setúbal Peninsula; Terras do Sado; +Moscatel de Setúbal | | PDO-PT-A1457
    Palmela | pt-palmela | | | PDO-PT-A1460
  Tejo | pt-tejo | Ribatejo!; DoTejo | | PGI-PT-A1547
  Trás-os-Montes | pt-tras-os-montes | Transmontano | | PDO-PT-A1466
  *Vinho Verde | pt-vinho-verde | Minho! | | PDO-PT-A1545
    Lima | pt-lima | Lima! | | usage
    Monção e Melgaço | pt-moncao-e-melgaco | Monção; Melgaço | | usage
    Paiva | pt-paiva | Paiva! | | usage
Germany | de | Deutschland; Allemagne; Alemania; German!; Deutscher Wein | |
  Ahr | de-ahr | | | PDO-DE-A0867
    Walporzheim | de-walporzheim | | | usage
  Baden | de-baden | Badischer Landwein; Badischer | | PDO-DE-A1264
    Kaiserstuhl | de-kaiserstuhl | | | usage
      Achkarren | de-achkarren | | | usage
      Burkheim | de-burkheim | | | usage
      Ihringen | de-ihringen | | | usage
    Markgräflerland | de-markgraflerland | | | usage
    Ortenau | de-ortenau | | | usage
  Franken | de-franken | Franconia | | PDO-DE-A1267
    Escherndorf | de-escherndorf | | | usage
    Würzburg | de-wurzburg | | | usage
  Hessische Bergstrasse | de-hessische-bergstrasse | Hessische Bergstraße | | PDO-DE-A1268
  Mittelrhein | de-mittelrhein | | | PDO-DE-A1269
    Bacharach | de-bacharach | | | usage
  Mosel | de-mosel | Moselle; Mosel-Saar-Ruwer; Landwein der Mosel | | PDO-DE-A1270
    Bernkastel | de-bernkastel | Bernkasteler | | usage
    Brauneberg | de-brauneberg | Brauneberger | | usage
    Erden | de-erden | Erdener | | usage
    Graach | de-graach | Graacher | | usage
    Leiwen | de-leiwen | | | usage
    Piesport | de-piesport | Piesporter | | usage
    Saar | de-saar | Landwein der Saar; Saarburg | | PGI-DE-A1289
      Kanzem | de-kanzem | Kanzemer | | usage
      Ockfen | de-ockfen | Ockfener | | usage
      Scharzhofberg | de-scharzhofberg | Scharzhofberger | | usage
      Wiltingen | de-wiltingen | | | usage
    Ruwer | de-ruwer | Landwein der Ruwer | | PGI-DE-A1288
    Trittenheim | de-trittenheim | Trittenheimer | | usage
    Ürzig | de-urzig | Ürziger; Uerzig | | usage
    Wehlen | de-wehlen | Wehlener | | usage
    Winningen | de-winningen | Uhlen | | usage
    Zeltingen | de-zeltingen | Zeltinger | | usage
  Nahe | de-nahe | Nahegauer Landwein | | PDO-DE-A1271
    Bad Kreuznach | de-bad-kreuznach | | | usage
    Monzingen | de-monzingen | Monzinger | | usage
    Niederhausen | de-niederhausen | Niederhäuser | | usage
    Schlossböckelheim | de-schlossbockelheim | Schlossböckelheimer | | usage
  Pfalz | de-pfalz | Palatinate; Pfälzer Landwein; Rheinpfalz | | PDO-DE-A1272
    Deidesheim | de-deidesheim | Deidesheimer | | usage
    Forst | de-forst | Forst?; Forster | | usage
    Schweigen | de-schweigen | | | usage
    Ungstein | de-ungstein | | | usage
    Wachenheim | de-wachenheim | | | usage
  Rheingau | de-rheingau | Rheingauer Landwein | | PDO-DE-A1273
    Assmannshausen | de-assmannshausen | | | usage
    Erbach | de-erbach | Erbacher | | usage
    Geisenheim | de-geisenheim | | | usage
    Hattenheim | de-hattenheim | | | usage
    Hochheim | de-hochheim | Hochheimer | | usage
    Johannisberg | de-johannisberg | Johannisberger | | usage
    Kiedrich | de-kiedrich | Kiedricher | | usage
    Rauenthal | de-rauenthal | | | usage
    Rüdesheim | de-rudesheim | Rüdesheimer | | usage
  Rheinhessen | de-rheinhessen | Rheinhessian | | PDO-DE-A1274
    Nackenheim | de-nackenheim | | | usage
    Nierstein | de-nierstein | Niersteiner | | usage
    Oppenheim | de-oppenheim | | | usage
    Westhofen | de-westhofen | Westhofener | | usage
  Rhine | de-rhine | Rhein!; Landwein Rhein | | PGI-DE-A1286
  Saale-Unstrut | de-saale-unstrut | | | PDO-DE-A1275
  Sachsen | de-sachsen | Saxony | | PDO-DE-A1277
  Württemberg | de-wurttemberg | Wurttemberg | | PDO-DE-A1276
    Stetten | de-stetten | | | usage
Austria | at | Österreich; Autriche; Austrian! | |
  Burgenland | at-burgenland | | | PDO-AT-A0207
    Eisenberg | at-eisenberg | | | PDO-AT-A0215
    Leithaberg | at-leithaberg | Neusiedlersee-Hügelland | | PDO-AT-A0216
    Mittelburgenland | at-mittelburgenland | | | PDO-AT-A0214
    Neusiedlersee | at-neusiedlersee | Heideboden | | PDO-AT-A0219
    Rosalia | at-rosalia | Rosalia? | | PDO-AT-02594
    Rust | at-rust | Rust!; Ruster Ausbruch | | PDO-AT-02769
    Südburgenland | at-sudburgenland | | | PDO-AT-A0227
  Niederösterreich | at-niederosterreich | Lower Austria; Weinland | | PDO-AT-A0221
    Carnuntum | at-carnuntum | | | PDO-AT-A0217
    Kamptal | at-kamptal | | | PDO-AT-A0209
      Langenlois | at-langenlois | | | usage
    Kremstal | at-kremstal | | | PDO-AT-A0208
    Thermenregion | at-thermenregion | | | PDO-AT-A0229
    Traisental | at-traisental | | | PDO-AT-A0210
    Wachau | at-wachau | | | PDO-AT-A0205
    Wagram | at-wagram | Donauland | | PDO-AT-A0233
    Weinviertel | at-weinviertel | | | PDO-AT-A0206
  Styria | at-styria | Steiermark; Steirerland | | PDO-AT-A0225
    Südsteiermark | at-sudsteiermark | Southern Styria | | PDO-AT-A0228
    Vulkanland Steiermark | at-vulkanland-steiermark | Südoststeiermark | | PDO-AT-A0226
    Weststeiermark | at-weststeiermark | Schilcherland | | PDO-AT-A0234
  Vienna | at-vienna | Wien; Wiener Gemischter Satz | | PDO-AT-A0235
Hungary | hu | Magyarország; Hongrie; Hungarian! | |
  Balaton | hu-balaton | Balatoni | | PGI-HU-A1507
    Badacsony | hu-badacsony | Badacsonyi | | PDO-HU-A1506
    Balaton-felvidék | hu-balaton-felvidek | Balaton-felvidéki | | PDO-HU-A1509
    Balatonboglár | hu-balatonboglar | Balatonboglári | | PDO-HU-A1378
    Balatonfüred-Csopak | hu-balatonfured-csopak | Csopak; Balatonfüred-Csopaki | | PDO-HU-A1516
  Duna | hu-duna | Dunai; Duna-Tisza-közi | | PDO-HU-A1345
    Csongrád | hu-csongrad | | | PDO-HU-A1383
    Hajós-Baja | hu-hajos-baja | | | PDO-HU-A1388
    Kunság | hu-kunsag | Kunsági | | PDO-HU-A1332
  Eger | hu-eger | Egri | | PDO-HU-A1328
    *Bikavér | hu-bikaver | Egri Bikavér | | usage
  Etyek-Buda | hu-etyek-buda | Etyek-Budai | | PDO-HU-A1350
  Mátra | hu-matra | Mátrai | | PDO-HU-A1368
  Mór | hu-mor | Mór!; Móri | | PDO-HU-A1333
  Neszmély | hu-neszmely | Neszmélyi | | PDO-HU-A1335
  Pannonhalma | hu-pannonhalma | Pannonhalmi | | PDO-HU-A1338
  Pannon | hu-pannon | | | PDO-HU-A1380
  Pécs | hu-pecs | | | PDO-HU-A1385
  Somló | hu-somlo | Nagy-Somló; Somlói | | PDO-HU-A1376
  Sopron | hu-sopron | Soproni | | PDO-HU-A1504
  Szekszárd | hu-szekszard | Szekszárdi | | PDO-HU-A1349
  Tokaj | hu-tokaj | Tokaji; Tokaj-Hegyalja | | PDO-HU-A1254
  Tolna | hu-tolna | Tolnai | | PDO-HU-A1353
  Villány | hu-villany | Villányi | | PDO-HU-A1381
  Upper Hungary | hu-upper-hungary | Felső-Magyarország | | PGI-HU-A1329
  Bükk | hu-bukk | | | PDO-HU-A1500
Slovakia | sk | Slovensko | |
  Južnoslovenská | sk-juznoslovenska | Southern Slovakia | | PDO-SK-A1356
  Malokarpatská | sk-malokarpatska | Small Carpathians | | PDO-SK-A1360
  Nitrianska | sk-nitrianska | Nitra | | PDO-SK-A1357
  Tokaj (Slovakia) | sk-tokaj | Vinohradnícka oblasť Tokaj; Tokaj; Tokajská | | PDO-SK-A0120
Greece | gr | Ελλάδα; Hellas; Grèce; Greek! | |
  Aegean Islands | gr-aegean-islands | Aegean Sea; Aegean; Αιγαίο Πέλαγος | | PGI-GR-A1602
    Cyclades | gr-cyclades | Κυκλάδες | | PGI-GR-A1343
    Dodecanese | gr-dodecanese | | | usage
    Ikaria | gr-ikaria | | | usage
    Kos | gr-kos | Kos! | | usage
    Lemnos | gr-lemnos | Limnos; Λήμνος | | PDO-GR-A1614
    Paros | gr-paros | Πάρος | | PDO-GR-A1570
    Rhodes | gr-rhodes | Rodos; Ρόδος | | PDO-GR-A1612
    Samos | gr-samos | Σάμος | | PDO-GR-A1564
    Santorini | gr-santorini | Σαντορίνη | | PDO-GR-A1065
  Central Greece | gr-central-greece | Continental Greece; Sterea Ellada; Στερεά Ελλάδα | | PGI-GR-A1609
    Atalanti Valley | gr-atalanti-valley | Atalanti | | usage
    Attica | gr-attica | Attiki; Αττική | | PGI-GR-A1569
      Markopoulo | gr-markopoulo | | | usage
    Evia | gr-evia | Euboea; Εύβοια | | PGI-GR-A1559
    Fthiotida | gr-fthiotida | | | usage
    Thebes | gr-thebes | Thiva | | usage
  Crete | gr-crete | Kriti; Κρήτη | | PGI-GR-A1605
    Chania | gr-chania | Χανιά | | PGI-GR-A1059
      Kissamos | gr-kissamos | | | usage
    Dafnes | gr-dafnes | Daphnes; Δαφνές | | PDO-GR-A1390
    Heraklion | gr-heraklion | Heraklio; Iraklio; Ηράκλειο | | PGI-GR-A1565
    Peza | gr-peza | Πεζά | | PDO-GR-A1401
    Sitia | gr-sitia | Σητεία | | PDO-GR-A1613
  Epirus | gr-epirus | Ήπειρος | | PGI-GR-A1604
    Metsovo | gr-metsovo | | | usage
    Zitsa | gr-zitsa | Ζίτσα | | PDO-GR-A1532
  Ionian Islands | gr-ionian-islands | | | usage
    Cephalonia | gr-cephalonia | Kefalonia; Robola of Cephalonia; Robola of Kefalonia | | usage
    Corfu | gr-corfu | Kerkyra | | usage
    Zakynthos | gr-zakynthos | | | usage
  Macedonia | gr-macedonia | Μακεδονία; Makedonia | | PGI-GR-A1616
    Amyndeon | gr-amyndeon | Amyntaio; Amynteo; Αμύνταιο | | PDO-GR-A1395
    Drama | gr-drama | Drama!; Δράμα | | PGI-GR-A1057
    Epanomi | gr-epanomi | Επανομή | | PGI-GR-A0858
    Florina | gr-florina | | | usage
    Goumenissa | gr-goumenissa | Γουμένισσα | | PDO-GR-A1251
    Halkidiki | gr-halkidiki | Chalkidiki; Χαλκιδική | | PGI-GR-A1403
      Slopes of Meliton | gr-slopes-of-meliton | Πλαγιές Μελίτωνα; Côtes de Meliton | | PDO-GR-A1096
      Mount Athos | gr-mount-athos | Agio Oros | | usage
    Kavala | gr-kavala | | | usage
    Naoussa | gr-naoussa | Naousa; Νάουσα | | PDO-GR-A1610
    Pangeon | gr-pangeon | Pangaio | | usage
    Pella | gr-pella | Pella! | | usage
    Serres | gr-serres | | | usage
    Slopes of Paiko | gr-slopes-of-paiko | | | usage
    Thessaloniki | gr-thessaloniki | | | usage
    Velventos | gr-velventos | | | usage
  Peloponnese | gr-peloponnese | Peloponnesos; Peloponnisos; Πελοπόννησος | | PGI-GR-A1606
    Achaia | gr-achaia | Αχαΐα | | PGI-GR-A1568
    Arkadia | gr-arkadia | Arcadia | | usage
    Corinth | gr-corinth | Korinthos | | usage
    Ilia | gr-ilia | Ileia; Letrinoi | | usage
    Lakonia | gr-lakonia | Laconia | | usage
    Mantinia | gr-mantinia | Mantineia; Μαντινεία | | PDO-GR-A1554
    Messinia | gr-messinia | | | usage
      Trifilia | gr-trifilia | | | usage
    Monemvasia | gr-monemvasia | | | usage
    Nemea | gr-nemea | Νεμέα | | PDO-GR-A1573
    Patras | gr-patras | Patra; Πάτρα; Mavrodaphne of Patras; Muscat of Patras | | PDO-GR-A1239
  *Retsina | gr-retsina | Ρετσίνα | gr-central-greece; gr-macedonia; gr-thessaly | usage
  Thessaly | gr-thessaly | Thessalia; Θεσσαλία | | PGI-GR-A1601
    Karditsa | gr-karditsa | | | usage
    Krania | gr-krania | | | usage
    Magnesia | gr-magnesia | Magnissia | | usage
    Meteora | gr-meteora | | | usage
    Rapsani | gr-rapsani | Ραψάνη | | PDO-GR-A0116
    Tyrnavos | gr-tyrnavos | Τύρναβος | | PGI-GR-A0122
  Thrace (Greece) | gr-thrace | Θράκη; Thrace | | PGI-GR-A1611
    Avdira | gr-avdira | | | usage
    Ismaros | gr-ismaros | | | usage
United States | us | USA; US!; United States of America; American!; Estados Unidos; États-Unis; Etats-Unis | |
  Arizona | us-arizona | | | usage
    Sonoita | us-sonoita | | | 27 CFR 9.97
    Verde Valley | us-verde-valley | | | 27 CFR 9.280
    Willcox | us-willcox | | | 27 CFR 9.259
  Arkansas | us-arkansas | | | usage
  California | us-california | Californian | | usage
    Central Coast | us-central-coast | | | 27 CFR 9.75
      Edna Valley | us-edna-valley | San Luis Obispo Coast | | 27 CFR 9.35
      Arroyo Grande Valley | us-arroyo-grande-valley | | | 27 CFR 9.129
      San Luis Obispo County | us-san-luis-obispo-county | San Luis Obispo | | usage
    Central Valley (California) | us-central-valley | Central Valley; San Joaquin Valley; Fresno County; Madera? | | 27 CFR 9.92
    Clear Lake | us-clear-lake | | us-lake-county | 27 CFR 9.99
    Clarksburg | us-clarksburg | | | 27 CFR 9.95
    Contra Costa County | us-contra-costa-county | | us-san-francisco-bay | usage
    Dunnigan Hills | us-dunnigan-hills | Yolo County | | 27 CFR 9.145
    Lake County | us-lake-county | | | usage
      High Valley | us-high-valley | High Valley! | | 27 CFR 9.189
      Red Hills Lake County | us-red-hills-lake-county | | | 27 CFR 9.169
    Livermore Valley | us-livermore-valley | | us-san-francisco-bay | 27 CFR 9.46
    Lodi | us-lodi | | us-central-valley | 27 CFR 9.107
      Alta Mesa | us-alta-mesa | | | 27 CFR 9.195
    Los Carneros | us-los-carneros | Carneros | us-napa-valley; us-sonoma-county | 27 CFR 9.32
    Mendocino | us-mendocino | Mendocino County | us-north-coast | 27 CFR 9.93
      Anderson Valley | us-anderson-valley | | | 27 CFR 9.86
      Mendocino Ridge | us-mendocino-ridge | | | 27 CFR 9.158
      Potter Valley | us-potter-valley | | | 27 CFR 9.82
      Redwood Valley | us-redwood-valley | | | 27 CFR 9.153
      Yorkville Highlands | us-yorkville-highlands | | | 27 CFR 9.159
    Monterey | us-monterey | Monterey County | us-central-coast | 27 CFR 9.98
      Arroyo Seco | us-arroyo-seco | | | 27 CFR 9.59
      Carmel Valley | us-carmel-valley | | | 27 CFR 9.58
      Chalone | us-chalone | Chalone? | | 27 CFR 9.24
      Hames Valley | us-hames-valley | | | 27 CFR 9.147
      Santa Lucia Highlands | us-santa-lucia-highlands | | | 27 CFR 9.139
    Napa Valley | us-napa-valley | Napa; Napa County | us-north-coast | PDO-US-17738
      Atlas Peak | us-atlas-peak | | | 27 CFR 9.140
      Calistoga | us-calistoga | | | 27 CFR 9.209
      Chiles Valley | us-chiles-valley | | | 27 CFR 9.154
      Coombsville | us-coombsville | | | 27 CFR 9.223
      Diamond Mountain District | us-diamond-mountain-district | Diamond Mountain | | 27 CFR 9.166
      Howell Mountain | us-howell-mountain | | | 27 CFR 9.94
      Mount Veeder | us-mount-veeder | Mt Veeder | | 27 CFR 9.123
      Oak Knoll District | us-oak-knoll-district | Oak Knoll | | usage
      Oakville | us-oakville | Oakville? | | 27 CFR 9.134
      Rutherford | us-rutherford | Rutherford? | | 27 CFR 9.133
      Spring Mountain District | us-spring-mountain-district | Spring Mountain? | | 27 CFR 9.143
      St. Helena | us-st-helena | St. Helena?; Saint Helena? | | 27 CFR 9.149
      Stags Leap District | us-stags-leap-district | Stags Leap?; Stag's Leap? | | 27 CFR 9.117
      Yountville | us-yountville | | | 27 CFR 9.160
    North Coast | us-north-coast | | | 27 CFR 9.30
    Paso Robles | us-paso-robles | | us-central-coast | 27 CFR 9.84
    San Benito County | us-san-benito-county | Paicines; San Benito | us-central-coast | 27 CFR 9.39
      Mount Harlan | us-mount-harlan | | | usage
    San Francisco Bay | us-san-francisco-bay | | us-central-coast | 27 CFR 9.157
    Santa Barbara County | us-santa-barbara-county | Santa Barbara | us-central-coast | usage
      Ballard Canyon | us-ballard-canyon | | | 27 CFR 9.230
      Happy Canyon of Santa Barbara | us-happy-canyon-of-santa-barbara | Happy Canyon | | 27 CFR 9.217
      Los Olivos District | us-los-olivos-district | Los Olivos | | 27 CFR 9.253
      Santa Maria Valley | us-santa-maria-valley | | | 27 CFR 9.28
      Santa Ynez Valley | us-santa-ynez-valley | | | 27 CFR 9.54
      Sta. Rita Hills | us-sta-rita-hills | Santa Rita Hills | | 27 CFR 9.162
    Santa Clara Valley | us-santa-clara-valley | Santa Clara County | us-san-francisco-bay | 27 CFR 9.126
    Santa Cruz Mountains | us-santa-cruz-mountains | Santa Cruz County | | 27 CFR 9.31
    Sierra Foothills | us-sierra-foothills | | | 27 CFR 9.120
      Amador County | us-amador-county | Amador | | usage
        California Shenandoah Valley | us-california-shenandoah-valley | Shenandoah Valley | | 27 CFR 9.37
        Fiddletown | us-fiddletown | | | 27 CFR 9.81
      Calaveras County | us-calaveras-county | | | usage
      El Dorado | us-el-dorado | El Dorado County | | 27 CFR 9.61
    Sonoma County | us-sonoma-county | Sonoma | us-north-coast | usage
      Alexander Valley | us-alexander-valley | | | 27 CFR 9.53
      Bennett Valley | us-bennett-valley | | | 27 CFR 9.142
      Dry Creek Valley | us-dry-creek-valley | Dry Creek? | | 27 CFR 9.64
      Knights Valley | us-knights-valley | | | 27 CFR 9.76
      Moon Mountain District | us-moon-mountain-district | Moon Mountain | | usage
      Petaluma Gap | us-petaluma-gap | | | 27 CFR 9.261
      Russian River Valley | us-russian-river-valley | Russian River | | 27 CFR 9.66
        Chalk Hill | us-chalk-hill | Chalk Hill? | | 27 CFR 9.52
        Green Valley of Russian River Valley | us-green-valley-of-russian-river-valley | Green Valley! | | 27 CFR 9.57
      Sonoma Coast | us-sonoma-coast | | | 27 CFR 9.116
        Fort Ross-Seaview | us-fort-ross-seaview | Fort Ross | | 27 CFR 9.221
      Sonoma Mountain | us-sonoma-mountain | | | 27 CFR 9.102
      Sonoma Valley | us-sonoma-valley | | | 27 CFR 9.29
    South Coast (California) | us-south-coast | South Coast! | | 27 CFR 9.104
      Temecula Valley | us-temecula-valley | Temecula | | 27 CFR 9.50
    Suisun Valley | us-suisun-valley | | us-north-coast | 27 CFR 9.45
  Colorado | us-colorado | | | usage
    Grand Valley | us-grand-valley | | | 27 CFR 9.137
  Connecticut | us-connecticut | | | usage
  Georgia (US state) | us-georgia | Georgia | | usage
  Idaho | us-idaho | | | usage
    Snake River Valley | us-snake-river-valley | | us-oregon | 27 CFR 9.208
    Lewis-Clark Valley | us-lewis-clark-valley | | us-washington | 27 CFR 9.256
  Illinois | us-illinois | | | usage
  Indiana | us-indiana | | | usage
  Iowa | us-iowa | | | usage
  Kansas | us-kansas | | | usage
  Kentucky | us-kentucky | | | usage
  Maine | us-maine | Maine! | | usage
  Maryland | us-maryland | | | usage
  Massachusetts | us-massachusetts | | | usage
  Michigan | us-michigan | | | usage
    Lake Michigan Shore | us-lake-michigan-shore | | | 27 CFR 9.79
    Leelanau Peninsula | us-leelanau-peninsula | | | 27 CFR 9.40
    Old Mission Peninsula | us-old-mission-peninsula | | | 27 CFR 9.114
  Minnesota | us-minnesota | | | usage
  Missouri | us-missouri | | | usage
    Augusta | us-augusta | Augusta? | | 27 CFR 9.22
    Hermann | us-hermann | Hermann?; Hermann? | | 27 CFR 9.71
  Nebraska | us-nebraska | | | usage
  New Hampshire | us-new-hampshire | | | usage
  New Jersey | us-new-jersey | | | usage
    Outer Coastal Plain | us-outer-coastal-plain | | | 27 CFR 9.207
  New Mexico | us-new-mexico | | | usage
    Middle Rio Grande Valley | us-middle-rio-grande-valley | | | 27 CFR 9.119
  New York | us-new-york | New York State | | usage
    Finger Lakes | us-finger-lakes | | | 27 CFR 9.34
      Cayuga Lake | us-cayuga-lake | | | 27 CFR 9.127
      Seneca Lake | us-seneca-lake | | | 27 CFR 9.128
    Hudson River Region | us-hudson-river-region | Hudson Valley; Hudson River Valley | | 27 CFR 9.47
    Lake Erie | us-lake-erie | | us-pennsylvania; us-ohio | 27 CFR 9.83
    Long Island | us-long-island | | | 27 CFR 9.170
      North Fork of Long Island | us-north-fork-of-long-island | North Fork! | | 27 CFR 9.113
      The Hamptons | us-the-hamptons | | | usage
  North Carolina | us-north-carolina | | | usage
    Haw River Valley | us-haw-river-valley | | | 27 CFR 9.214
    Yadkin Valley | us-yadkin-valley | Yadkin County | | 27 CFR 9.174
  Ohio | us-ohio | | | usage
    Grand River Valley | us-grand-river-valley | | | 27 CFR 9.87
  Oregon | us-oregon | | | usage
    Southern Oregon | us-southern-oregon | | | 27 CFR 9.179
      Rogue Valley | us-rogue-valley | | | 27 CFR 9.132
      Applegate Valley | us-applegate-valley | | | 27 CFR 9.165
      Umpqua Valley | us-umpqua-valley | | | 27 CFR 9.89
        Elkton Oregon | us-elkton-oregon | | | 27 CFR 9.229
    Willamette Valley | us-willamette-valley | | | PGI-US-02439
      Chehalem Mountains | us-chehalem-mountains | | | 27 CFR 9.205
      Dundee Hills | us-dundee-hills | | | 27 CFR 9.180
      Eola-Amity Hills | us-eola-amity-hills | | | 27 CFR 9.202
      McMinnville | us-mcminnville | | | 27 CFR 9.181
      Ribbon Ridge | us-ribbon-ridge | | | 27 CFR 9.182
      Yamhill-Carlton | us-yamhill-carlton | Yamhill-Carlton District; Yamhill County | | 27 CFR 9.183
  Pennsylvania | us-pennsylvania | | | usage
    Lehigh Valley | us-lehigh-valley | | | 27 CFR 9.210
  Rhode Island | us-rhode-island | | | usage
    Southeastern New England | us-southeastern-new-england | | us-massachusetts; us-connecticut | 27 CFR 9.72
  Texas | us-texas | | | usage
    Texas High Plains | us-texas-high-plains | | | 27 CFR 9.144
    Texas Hill Country | us-texas-hill-country | | | 27 CFR 9.136
  Utah | us-utah | | | usage
  Vermont | us-vermont | | | usage
  Virginia | us-virginia | | | usage
    Monticello | us-monticello | Monticello? | | 27 CFR 9.48
    Shenandoah Valley | us-shenandoah-valley | | us-west-virginia | 27 CFR 9.60
  Washington | us-washington | Washington State | | usage
    Columbia Gorge | us-columbia-gorge | | us-oregon | 27 CFR 9.178
    Columbia Valley | us-columbia-valley | | us-oregon | 27 CFR 9.74
      Ancient Lakes of Columbia Valley | us-ancient-lakes-of-columbia-valley | Ancient Lakes | | 27 CFR 9.227
      Horse Heaven Hills | us-horse-heaven-hills | | | 27 CFR 9.188
      Lake Chelan | us-lake-chelan | | | 27 CFR 9.215
      Wahluke Slope | us-wahluke-slope | | | 27 CFR 9.192
      Yakima Valley | us-yakima-valley | | | 27 CFR 9.69
        Rattlesnake Hills | us-rattlesnake-hills | | | 27 CFR 9.193
        Red Mountain | us-red-mountain | | | 27 CFR 9.167
        Snipes Mountain | us-snipes-mountain | | | 27 CFR 9.213
    Puget Sound | us-puget-sound | | | 27 CFR 9.151
    Walla Walla Valley | us-walla-walla-valley | Walla Walla | us-oregon | 27 CFR 9.91
      The Rocks District of Milton-Freewater | us-the-rocks-district-of-milton-freewater | The Rocks District | | 27 CFR 9.249
  West Virginia | us-west-virginia | | | usage
  Wisconsin | us-wisconsin | | | usage
Canada | ca | Canadian! | |
  British Columbia | ca-british-columbia | | | usage
    Fraser Valley | ca-fraser-valley | | | usage
    Okanagan Valley | ca-okanagan-valley | Okanagan | | usage
      Golden Mile Bench | ca-golden-mile-bench | Golden Mile | | usage
      Kelowna | ca-kelowna | | | usage
      Naramata Bench | ca-naramata-bench | Naramata | | usage
      Okanagan Falls | ca-okanagan-falls | | | usage
    Similkameen Valley | ca-similkameen-valley | | | usage
    Vancouver Island | ca-vancouver-island | | | usage
  Nova Scotia | ca-nova-scotia | | | usage
  Ontario | ca-ontario | | | usage
    Niagara Peninsula | ca-niagara-peninsula | Niagara | | usage
      Beamsville Bench | ca-beamsville-bench | | | usage
      Four Mile Creek | ca-four-mile-creek | | | usage
      Lincoln Lakeshore | ca-lincoln-lakeshore | | | usage
      Niagara Escarpment | ca-niagara-escarpment | | | usage
      Niagara Lakeshore | ca-niagara-lakeshore | | | usage
      Niagara River | ca-niagara-river | | | usage
      Niagara-on-the-Lake | ca-niagara-on-the-lake | | | usage
      Short Hills Bench | ca-short-hills-bench | | | usage
      St. David's Bench | ca-st-david-s-bench | | | usage
      Twenty Mile Bench | ca-twenty-mile-bench | | | usage
      Vinemount Ridge | ca-vinemount-ridge | | | usage
    Prince Edward County | ca-prince-edward-county | | | usage
  Quebec | ca-quebec | Québec | | usage
Mexico | mx | México | |
  Aguascalientes | mx-aguascalientes | | | usage
  Baja California | mx-baja-california | | | usage
    Valle de Guadalupe | mx-valle-de-guadalupe | Guadalupe Valley | | usage
    Ensenada | mx-ensenada | | | usage
  Coahuila | mx-coahuila | | | usage
    Valle de Parras | mx-valle-de-parras | Parras | | usage
  Querétaro | mx-queretaro | | | usage
  Zacatecas | mx-zacatecas | | | usage
Argentina | ar | Argentine!; Argentinian!; Vinhos da Argentina | |
  Buenos Aires | ar-buenos-aires | | | INV
  Catamarca | ar-catamarca | | | INV
  Jujuy | ar-jujuy | | | INV
  La Pampa | ar-la-pampa | La Pampa? | | usage
  La Rioja (Argentina) | ar-la-rioja | La Rioja; La Rioja Argentina | | INV
    Famatina | ar-famatina | Famatina Valley | | INV
  Mendoza | ar-mendoza | | | INV
    Luján de Cuyo | ar-lujan-de-cuyo | Lujan | | INV
      Agrelo | ar-agrelo | | | INV
      Las Compuertas | ar-las-compuertas | | | INV
      Perdriel | ar-perdriel | | | usage
      Vistalba | ar-vistalba | | | INV
    Maipú | ar-maipu | Maipú? | | INV
    San Rafael | ar-san-rafael | | | INV
    Uco Valley | ar-uco-valley | Valle de Uco | | INV
      San Carlos | ar-san-carlos | San Carlos! | | INV
        La Consulta | ar-la-consulta | | | INV
        Paraje Altamira | ar-paraje-altamira | Altamira | | INV
      Tunuyán | ar-tunuyan | | | INV
        Los Chacayes | ar-los-chacayes | | | INV
        Vista Flores | ar-vista-flores | | | INV
      Tupungato | ar-tupungato | | | INV
        Gualtallary | ar-gualtallary | | | usage
  Patagonia | ar-patagonia | | | INV
    Neuquén | ar-neuquen | | | INV
    Río Negro | ar-rio-negro | | | INV
    Chubut | ar-chubut | | | INV
  Salta | ar-salta | | | INV
    Cafayate | ar-cafayate | Cafayate Valley; Valle de Cafayate | | INV
    Calchaquí Valley | ar-calchaqui-valley | Valles Calchaquíes | | INV
  San Juan | ar-san-juan | | | INV
    Pedernal Valley | ar-pedernal-valley | Pedernal | | INV
    Tulum Valley | ar-tulum-valley | | | INV
Chile | cl | Chilean!; Chileno! | |
  Aconcagua | cl-aconcagua | Aconcagua Valley; Valle de Aconcagua; Aconcagua Costa | | Decree 464
  Atacama | cl-atacama | | | Decree 464
  Bío Bío | cl-bio-bio | Bio-Bio Valley; Valle del Bío Bío; Biobío | | Decree 464
  Casablanca | cl-casablanca | Casablanca Valley; Valle de Casablanca | | Decree 464
  Central Valley (Chile) | cl-central-valley | Central Valley; Valle Central | | Decree 464
  Choapa | cl-choapa | | | Decree 464
  Colchagua | cl-colchagua | Colchagua Valley; Valle de Colchagua | cl-rapel | Decree 464
    Apalta | cl-apalta | Apalta Valley | | usage
  Curicó | cl-curico | Curico Valley; Valle de Curicó | cl-central-valley | Decree 464
    Lontué | cl-lontue | Lontue Valley | | Decree 464
  Elqui | cl-elqui | Elqui Valley; Valle del Elqui | | Decree 464
  Itata | cl-itata | Itata Valley; Valle del Itata | | Decree 464
  Limarí | cl-limari | Limarí Valley; Valle del Limarí | | Decree 464
  Maipo | cl-maipo | Maipo Valley; Valle del Maipo | cl-central-valley | Decree 464
    Pirque | cl-pirque | | | Decree 464
    Puente Alto | cl-puente-alto | | | Decree 464
  Malleco | cl-malleco | Malleco Valley; Valle del Malleco | | Decree 464
  Maule | cl-maule | Maule Valley; Valle del Maule | cl-central-valley | Decree 464
    Cauquenes | cl-cauquenes | | | Decree 464
    Loncomilla | cl-loncomilla | Loncomilla Valley | | Decree 464
  Osorno | cl-osorno | Osorno Valley | | Decree 464
  Rapel | cl-rapel | Rapel Valley; Valle del Rapel | cl-central-valley | Decree 464
    Cachapoal | cl-cachapoal | Cachapoal Valley; Valle del Cachapoal | | Decree 464
      Peumo | cl-peumo | | | Decree 464
  San Antonio | cl-san-antonio | San Antonio Valley; Valle de San Antonio | | Decree 464
    Leyda | cl-leyda | Leyda Valley; Valle de Leyda | | Decree 464
Uruguay | uy | Uruguayan! | |
  Canelones | uy-canelones | Juanico; Progreso; Atlántida | | usage
  Maldonado | uy-maldonado | | | usage
  Montevideo | uy-montevideo | | | usage
  Rivera | uy-rivera | Rivera!; Cerro Chapeu | | usage
  Salto | uy-salto | Salto!; Salto? | | usage
Brazil | br | Brasil; Brazilian! | |
  Rio Grande do Sul | br-rio-grande-do-sul | | | usage
    Campanha | br-campanha | Campanha Gaúcha | | usage
    Campos de Cima da Serra | br-campos-de-cima-da-serra | | | usage
    Serra do Sudeste | br-serra-do-sudeste | | | usage
    Serra Gaúcha | br-serra-gaucha | | | usage
      Pinto Bandeira | br-pinto-bandeira | | | usage
      Vale dos Vinhedos | br-vale-dos-vinhedos | | | PDO-BR-18033
  Santa Catarina | br-santa-catarina | Santa Catarina?; Planalto Catarinense | | usage
Peru | pe | Perú | |
  Ica | pe-ica | Ica! | | usage
Australia | au | Australian!; Australien | |
  South Eastern Australia | au-south-eastern-australia | South East Australia; SE Australia; Southeastern Australia | | Wine Australia
  Australian Capital Territory | au-australian-capital-territory | | | Wine Australia
  New South Wales | au-new-south-wales | NSW | | Wine Australia
    Canberra District | au-canberra-district | | au-australian-capital-territory | Wine Australia
    Central Ranges | au-central-ranges | | | Wine Australia
    Cowra | au-cowra | | | Wine Australia
    Gundagai | au-gundagai | | | Wine Australia
    Hilltops | au-hilltops | | | Wine Australia
    Hunter Valley | au-hunter-valley | Hunter? | | Wine Australia
    Mudgee | au-mudgee | | | Wine Australia
    Orange | au-orange | Orange?; Orange? | | Wine Australia
    Riverina | au-riverina | | | Wine Australia
    Shoalhaven Coast | au-shoalhaven-coast | | | Wine Australia
    Southern Highlands | au-southern-highlands | | | Wine Australia
    Tumbarumba | au-tumbarumba | | | Wine Australia
  Queensland | au-queensland | | | Wine Australia
    Granite Belt | au-granite-belt | | | Wine Australia
  South Australia | au-south-australia | | | Wine Australia
    Adelaide Hills | au-adelaide-hills | | au-mount-lofty-ranges | Wine Australia
      Lenswood | au-lenswood | | | Wine Australia
      Piccadilly Valley | au-piccadilly-valley | | | Wine Australia
    Barossa | au-barossa | | | Wine Australia
      Barossa Valley | au-barossa-valley | | | Wine Australia
      Eden Valley | au-eden-valley | | | Wine Australia
        High Eden | au-high-eden | | | Wine Australia
    Clare Valley | au-clare-valley | Clare? | au-mount-lofty-ranges | Wine Australia
    Coonawarra | au-coonawarra | | au-limestone-coast | Wine Australia
    Currency Creek | au-currency-creek | | au-fleurieu | Wine Australia
    Fleurieu | au-fleurieu | Southern Fleurieu | | Wine Australia
    Kangaroo Island | au-kangaroo-island | | au-fleurieu | Wine Australia
    Langhorne Creek | au-langhorne-creek | | au-fleurieu | Wine Australia
    Limestone Coast | au-limestone-coast | | | Wine Australia
    McLaren Vale | au-mclaren-vale | | au-fleurieu | Wine Australia
    Mount Benson | au-mount-benson | | au-limestone-coast | Wine Australia
    Mount Gambier | au-mount-gambier | | au-limestone-coast | Wine Australia
    Mount Lofty Ranges | au-mount-lofty-ranges | | | Wine Australia
    Padthaway | au-padthaway | | au-limestone-coast | Wine Australia
    Riverland | au-riverland | | | Wine Australia
    Wrattonbully | au-wrattonbully | | au-limestone-coast | Wine Australia
  Tasmania | au-tasmania | | | Wine Australia
    Coal River Valley | au-coal-river-valley | Coal River | | usage
    Freycinet Coast | au-freycinet-coast | | | usage
    Northern Tasmania | au-northern-tasmania | | | usage
    Pipers River | au-pipers-river | | | usage
    Southern Tasmania | au-southern-tasmania | | | usage
    Tamar Valley | au-tamar-valley | | | usage
  Victoria | au-victoria | Victoria?; Victoria? | | Wine Australia
    Alpine Valleys | au-alpine-valleys | | au-north-east-victoria | Wine Australia
    Beechworth | au-beechworth | | au-north-east-victoria | Wine Australia
    Bendigo | au-bendigo | | au-central-victoria | Wine Australia
    Central Victoria | au-central-victoria | | | Wine Australia
    Geelong | au-geelong | | au-port-phillip | Wine Australia
    Gippsland | au-gippsland | | | Wine Australia
    Goulburn Valley | au-goulburn-valley | | au-central-victoria | Wine Australia
      Nagambie Lakes | au-nagambie-lakes | | | Wine Australia
    Grampians | au-grampians | | au-western-victoria | Wine Australia
      Great Western | au-great-western | | | Wine Australia
    Heathcote | au-heathcote | | au-central-victoria | Wine Australia
    Henty | au-henty | | au-western-victoria | Wine Australia
    King Valley | au-king-valley | | au-north-east-victoria | Wine Australia
    Macedon Ranges | au-macedon-ranges | | au-port-phillip | Wine Australia
    Mornington Peninsula | au-mornington-peninsula | Mornington? | au-port-phillip | Wine Australia
    Murray Darling | au-murray-darling | | au-new-south-wales | Wine Australia
    North East Victoria | au-north-east-victoria | | | Wine Australia
    Port Phillip | au-port-phillip | | | Wine Australia
    Pyrenees | au-pyrenees | Pyrenees? | au-western-victoria | Wine Australia
    Rutherglen | au-rutherglen | | au-north-east-victoria | Wine Australia
    Strathbogie Ranges | au-strathbogie-ranges | | au-central-victoria | Wine Australia
    Sunbury | au-sunbury | | au-port-phillip | Wine Australia
    Swan Hill | au-swan-hill | | au-new-south-wales | Wine Australia
    Western Victoria | au-western-victoria | | | Wine Australia
    Yarra Valley | au-yarra-valley | | au-port-phillip | Wine Australia
  Western Australia | au-western-australia | | | Wine Australia
    Geographe | au-geographe | | au-south-west-australia | Wine Australia
      Ferguson Valley | au-ferguson-valley | | | usage
    Greater Perth | au-greater-perth | | | Wine Australia
    Great Southern | au-great-southern | | au-south-west-australia | Wine Australia
      Albany | au-albany | Albany! | | Wine Australia
      Denmark | au-denmark | Denmark!; Denmark? | | Wine Australia
      Frankland River | au-frankland-river | | | Wine Australia
      Mount Barker | au-mount-barker | | | Wine Australia
      Porongurup | au-porongurup | | | Wine Australia
    Margaret River | au-margaret-river | | au-south-west-australia | Wine Australia
    Pemberton | au-pemberton | | au-south-west-australia | Wine Australia
    South West Australia | au-south-west-australia | | | Wine Australia
    Swan District | au-swan-district | Swan Valley | au-greater-perth | Wine Australia
New Zealand | nz | Nouvelle-Zélande; Neuseeland | |
  Auckland | nz-auckland | | nz-north-island | NZ list
    Kumeu | nz-kumeu | | | NZ list
    Matakana | nz-matakana | | | NZ list
    Waiheke Island | nz-waiheke-island | Waiheke | | NZ list
  Canterbury | nz-canterbury | | nz-south-island | NZ list
    North Canterbury | nz-north-canterbury | | | NZ list
      Waipara | nz-waipara | Waipara Valley | | NZ list
  Central Otago | nz-central-otago | Otago | nz-south-island | NZ list
    Bannockburn | nz-bannockburn | Bannockburn? | | NZ list
    Gibbston | nz-gibbston | Gibbston?; Gibbston Valley | | NZ list
    Wanaka | nz-wanaka | | | NZ list
  Gisborne | nz-gisborne | | nz-north-island | NZ list
  Hawke's Bay | nz-hawke-s-bay | Hawkes Bay | nz-north-island | NZ list
    Bridge Pa | nz-bridge-pa | | | NZ list
    Gimblett Gravels | nz-gimblett-gravels | Gimblett Road | | NZ list
  Marlborough | nz-marlborough | | nz-south-island | NZ list
    Awatere Valley | nz-awatere-valley | Awatere | | NZ list
    Wairau Valley | nz-wairau-valley | Wairau | | NZ list
    Southern Valleys | nz-southern-valleys | | | NZ list
  Nelson | nz-nelson | Nelson?; Nelson? | nz-south-island | NZ list
  North Island | nz-north-island | | | NZ list
  Northland | nz-northland | | nz-north-island | NZ list
  South Island | nz-south-island | | | NZ list
  Wairarapa | nz-wairarapa | | nz-north-island | NZ list
    Gladstone | nz-gladstone | Gladstone?; Gladstone? | | NZ list
    Martinborough | nz-martinborough | | | NZ list
  Waitaki Valley | nz-waitaki-valley | Waitaki; North Otago | nz-south-island | NZ list
South Africa | za | South African!; Südafrika!; Afrique du Sud | |
  Breede River Valley | za-breede-river-valley | Breede | za-western-cape | WOSA
    Breedekloof | za-breedekloof | | | WOSA
      Slanghoek | za-slanghoek | | | WOSA
    Robertson | za-robertson | | | WOSA
      Bonnievale | za-bonnievale | | | WOSA
      McGregor | za-mcgregor | | | usage
    Worcester | za-worcester | Worcester? | | WOSA
  Cape Agulhas | za-cape-agulhas | | za-cape-south-coast | WOSA
    Elim | za-elim | | | WOSA
  Cape Point | za-cape-point | Cape Peninsula | za-coastal-region | WOSA
  Cape South Coast | za-cape-south-coast | | za-western-cape | WOSA
  Cape Town | za-cape-town | | za-coastal-region | WOSA
    Constantia | za-constantia | | | WOSA
    Durbanville | za-durbanville | | | WOSA
  Cederberg | za-cederberg | | za-western-cape | WOSA
  Coastal Region | za-coastal-region | | za-western-cape | WOSA
  Darling | za-darling | Darling?; Darling? | za-coastal-region | WOSA
    Groenekloof | za-groenekloof | | | WOSA
  Elgin | za-elgin | | za-cape-south-coast | WOSA
  Franschhoek | za-franschhoek | Franschhoek Valley | za-coastal-region | WOSA
  Klein Karoo | za-klein-karoo | Little Karoo | za-western-cape | WOSA
    Calitzdorp | za-calitzdorp | | | WOSA
  Northern Cape | za-northern-cape | Central Orange River | | WOSA
  Olifants River | za-olifants-river | | za-western-cape | WOSA
    Bamboes Bay | za-bamboes-bay | | | WOSA
    Citrusdal Mountain | za-citrusdal-mountain | | | usage
      Piekenierskloof | za-piekenierskloof | | | WOSA
    Lutzville Valley | za-lutzville-valley | Lutzville | | WOSA
  Overberg | za-overberg | | za-cape-south-coast | WOSA
  Paarl | za-paarl | | za-coastal-region | WOSA
    Simonsberg-Paarl | za-simonsberg-paarl | | | WOSA
    Voor Paardeberg | za-voor-paardeberg | | | WOSA
  Stellenbosch | za-stellenbosch | | za-coastal-region | WOSA
    Banghoek | za-banghoek | | | WOSA
    Bottelary | za-bottelary | | | WOSA
    Devon Valley | za-devon-valley | | | WOSA
    Jonkershoek Valley | za-jonkershoek-valley | Jonkershoek | | WOSA
    Polkadraai Hills | za-polkadraai-hills | | | WOSA
    Simonsberg-Stellenbosch | za-simonsberg-stellenbosch | | | WOSA
  Swartland | za-swartland | | za-coastal-region | WOSA
    Malmesbury | za-malmesbury | | | WOSA
  Swellendam | za-swellendam | | za-cape-south-coast | usage
    Malgas | za-malgas | | | WOSA
  Tulbagh | za-tulbagh | | za-coastal-region | WOSA
  Tygerberg | za-tygerberg | | za-coastal-region | usage
  Walker Bay | za-walker-bay | | za-cape-south-coast | WOSA
    Bot River | za-bot-river | | | WOSA
    Hemel-en-Aarde | za-hemel-en-aarde | Hemel-en-Aarde Valley; Hemel-en-Aarde Ridge; Upper Hemel-en-Aarde Valley | | WOSA
  Wellington | za-wellington | Wellington?; Wellington? | za-coastal-region | WOSA
  Western Cape | za-western-cape | | | WOSA
Bulgaria | bg | България | |
  Black Sea | bg-black-sea | Black Sea Coast | | usage
  Danubian Plain | bg-danubian-plain | Danubian Plains | | usage
  Struma Valley | bg-struma-valley | Struma River Valley | | usage
    Melnik | bg-melnik | Melnik! | | usage
  Thracian Valley | bg-thracian-valley | Thracian Lowlands; Trakiiska Nizina; Thrace | | usage
China | cn | | |
  Ningxia | cn-ningxia | | | usage
  Shandong | cn-shandong | | | usage
  Xinjiang | cn-xinjiang | | | usage
Croatia | hr | Hrvatska | |
  Dalmatia | hr-dalmatia | Dalmatian Coast; Dalmacija; Srednja i južna Dalmacija; Sjeverna Dalmacija | | PDO-HR-A1661
    Dingač | hr-dingac | | | PDO-HR-A1649
    Hvar | hr-hvar | | | usage
  Istria | hr-istria | Istra | | usage
  Slavonia | hr-slavonia | Slavonija; Kutjevo | | PDO-HR-A1660
  Plešivica | hr-plesivica | | | PDO-HR-A1654
Cyprus | cy | Κύπρος | |
  *Commandaria | cy-commandaria | Κουμανδαρία | | PDO-CY-A1622
  Limassol | cy-limassol | Lemesos; Λεμεσός | | PGI-CY-A1619
  Paphos | cy-paphos | Πάφος | | PGI-CY-A1618
Czech Republic | cz | Czechia; Česko | |
  Moravia | cz-moravia | Morava | | PDO-CZ-A0899
    Mikulov | cz-mikulov | Mikulovska; Mikulovsko | | PDO-CZ-A0897
    Velké Pavlovice | cz-velke-pavlovice | Velkopavlovicka | | PDO-CZ-A0896
  Bohemia | cz-bohemia | Čechy | | PDO-CZ-A0888
Georgia | ge | საქართველო; Republic of Georgia | |
  Imereti | ge-imereti | | | usage
  Kakheti | ge-kakheti | Kindzmarauli; Mukuzani; Tsinandali; Telavi | | usage
  Kartli | ge-kartli | | | usage
  Racha | ge-racha | Racha-Lechkhumi | | usage
Israel | il | | |
  Galilee | il-galilee | Upper Galilee; Galil | | usage
    Golan Heights | il-golan-heights | Golan | | usage
  Judean Hills | il-judean-hills | | | usage
  Negev | il-negev | | | usage
  Samson | il-samson | Samson! | | usage
Japan | jp | | |
  Hokkaido | jp-hokkaido | Hokkaidō | | usage
  Nagano | jp-nagano | | | usage
  Yamagata | jp-yamagata | | | usage
  Yamanashi | jp-yamanashi | | | usage
Lebanon | lb | Liban | |
  Bekaa Valley | lb-bekaa-valley | Bekaa; Beqaa | | usage
  Batroun | lb-batroun | | | usage
Luxembourg | lu | Luxemburg | |
  Moselle (Luxembourg) | lu-moselle | Moselle; Moselle luxembourgeoise; Coteaux de Schengen; Côtes de Remich; Côtes de Grevenmacher | | PDO-LU-A0452
Romania | ro | România | |
  Dealu Mare | ro-dealu-mare | | | PDO-RO-A1079
  Moldova (Romania) | ro-moldova | Moldovan Hills; Vrancea; Cotnari | | PDO-RO-A0135
  Murfatlar | ro-murfatlar | | | PDO-RO-A0624
  Transylvania | ro-transylvania | Târnave | | PDO-RO-A0365
  Oltenia | ro-oltenia | Drăgășani; Dealurile Olteniei | | PDO-RO-A0286
  Banat | ro-banat | Recaș; Recas | | PDO-RO-A0028
Slovenia | si | Slovenija | |
  Podravje | si-podravje | | | PGI-SI-A0995
    Štajerska | si-stajerska | Štajerska Slovenija | | PDO-SI-A0639
  Posavje | si-posavje | | | PGI-SI-A1061
  Primorska | si-primorska | Primorje | | PGI-SI-A1094
    Goriška Brda | si-goriska-brda | Brda | | PDO-SI-A0270
    Karst | si-karst | Kras | | PDO-SI-A0616
    Slovenian Istria | si-slovenian-istria | Slovenska Istra | | PDO-SI-A0609
    Vipava Valley | si-vipava-valley | Vipava; Vipavska dolina | | PDO-SI-A0448
Switzerland | ch | Schweiz; Suisse; Svizzera; Swiss! | |
  Geneva | ch-geneva | Genève | | usage
  Graubünden | ch-graubunden | Grisons; Bündner Herrschaft | | usage
  Neuchâtel | ch-neuchatel | | | usage
  Three Lakes | ch-three-lakes | Drei-Seen; Bielersee | | usage
  Ticino | ch-ticino | | | usage
  Valais | ch-valais | Wallis | | usage
    Chamoson | ch-chamoson | | | usage
    Salgesch | ch-salgesch | | | usage
    Vétroz | ch-vetroz | Vetroz | | usage
  Vaud | ch-vaud | | | usage
    Chablais | ch-chablais | Aigle; Yvorne; Ollon | | usage
    La Côte | ch-la-cote | Morges; Mont-sur-Rolle | | usage
    Lavaux | ch-lavaux | Dézaley; Epesses; Villette | | usage
  Zürich | ch-zurich | Zurich | | usage
Turkey | tr | Türkiye | |
  Aegean (Turkey) | tr-aegean | Aegean; Ege!; Ege Bölgesi | | usage
    Denizli | tr-denizli | | | usage
  Anatolia | tr-anatolia | Central Anatolia; Eastern Anatolia; Southeastern Anatolia | | usage
  Thrace (Turkey) | tr-thrace | Thrace; Trakya; Marmara | | usage
United Kingdom | gb | UK!; England; Wales; Great Britain; English & Welsh! | |
  England | gb-england | English! | | PDO-GB-A1585
    Cornwall | gb-cornwall | | | usage
    Devon | gb-devon | Devon! | | usage
    Hampshire | gb-hampshire | | | usage
    Kent | gb-kent | Kent! | | usage
    Sussex | gb-sussex | East Sussex; West Sussex | | PDO-GB-02365
  Wales | gb-wales | Welsh! | | PDO-GB-A1587
`;

const PLACES = (() => {
  const REPLACED = {}; // old id: new id
  // Phrases that contain a place name but don't say where the wine is from.
  const NOT_PLACES = ['Hospices de Beaune', 'Domaine de la Romanée-Conti', 'Porto Carras'];

  const SHORT = { st: 'saint', ste: 'sainte', sta: 'santa', mt: 'mount' };
  const words = s => String(s ?? '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/ß/g, 'ss').replace(/ı/g, 'i').replace(/&/g, ' and ')
    .split(/[^\p{L}\p{N}]+/u).filter(Boolean).map(w => SHORT[w] ?? w);
  const key = s => words(s).join(' ');

  // Read the list. Each alias points to one or more places, with how far it can be trusted.
  const byId = new Map(), aliases = new Map();
  let longest = 1;
  function addAlias(text, id, mark) {
    const k = key(text);
    if (!k) return;
    if (!aliases.has(k)) aliases.set(k, new Map());
    aliases.get(k).set(id, mark);
    longest = Math.max(longest, k.split(' ').length);
  }
  const path = [];
  for (const line of PLACE_LIST.split('\n')) {
    if (!line.trim()) continue;
    const depth = (line.length - line.trimStart().length) / 2;
    const [label, id, others = '', also = '', source = ''] = line.split('|').map(s => s.trim());
    const name = label.replace(/^\*/, ''), list = others.split(';').map(s => s.trim()).filter(Boolean);
    path.length = depth;
    byId.set(id, { id, name, famous: label !== name, parent: path[depth - 1] ?? null, depth, also: also.split(';').map(s => s.trim()).filter(Boolean), source,
      search: [name, ...list.filter(a => !a.startsWith('+')).map(a => a.replace(/[?!~]$/, ''))] });
    path[depth] = id;
    addAlias(name.replace(/ \(.*\)$/, ''), id, '');
    if (/\(/.test(name)) addAlias(name, id, '');
    for (const a of list) addAlias(a.replace(/^\+/, '').replace(/[?!~]$/, ''), id, a.match(/[?!~]$/)?.[0] ?? '');
  }
  const ignored = new Set(NOT_PLACES.map(key));

  const chain = id => { const out = []; for (let p = byId.get(id); p; p = byId.get(p.parent)) out.unshift(p.id); return out; };
  const alsoIn = id => chain(id).flatMap(a => byId.get(a).also);
  const inside = (id, outer) => chain(id).includes(outer) || alsoIn(id).some(a => chain(a).includes(outer));

  // Every place named in a piece of text, longest names first so "Chianti Classico" beats "Chianti".
  function mentions(text, fromName) {
    const w = words(text), out = new Map();
    for (let n = Math.min(longest, w.length); n; n--) for (let i = 0; i + n <= w.length; i++) {
      const part = w.slice(i, i + n);
      if (part.includes(null)) continue;
      const k = part.join(' '), found = aliases.get(k);
      if (!found && !ignored.has(k)) continue;
      for (const [id, mark] of found ?? []) {
        if (fromName && mark === '!') continue;
        // In a region or country field, any name we know is taken at its word.
        const now = fromName ? mark : '';
        if (out.get(id) !== '') out.set(id, now);
      }
      w.fill(null, i, i + n);
    }
    return out;
  }

  // Works from country to region to name; each step may only narrow the last.
  // state: sure, check (options need a person to choose) or none. id is the last level that was certain.
  function resolve({ country = '', region = '', name = '' }) {
    let base = null;
    const answer = (state, options = []) => ({ state, id: base, options });
    if (String(country ?? '').trim()) {
      // Only countries count here, so "Moldova" isn't taken for the Romanian region. An unknown one ends the search.
      const known = [...mentions(country)].filter(([id]) => !byId.get(id).depth);
      if (known.length !== 1) return answer('none');
      base = known[0][0];
    }
    for (const [text, fromName] of [[region, false], [name, true]]) {
      if (!text) continue;
      let found = [...mentions(text, fromName)];
      if (base) {
        const near = found.filter(([id]) => inside(id, base) || inside(base, id));
        // A borrowed style name is no contradiction abroad, but within its own country it is.
        const firm = found.filter(([id, mark]) => !mark || mark === '~' && chain(id)[0] === chain(base)[0]);
        if (!near.length && firm.length) return answer('check', firm.map(f => f[0]));
        found = near.filter(([id]) => id !== base && inside(id, base));
      }
      const deepest = found.filter(([id]) => !found.some(([other]) => other !== id && inside(other, id)));
      if (!deepest.length) continue;
      if (deepest.length > 1) {
        // Two places at once: go no further than the smallest one that holds both.
        const shared = chain(deepest[0][0]).filter(a => deepest.every(([id]) => inside(id, a))).pop();
        if (shared && (!base || inside(shared, base))) base = shared;
        return answer('check', deepest.map(d => d[0]));
      }
      const [id, mark] = deepest[0];
      const second = [base, ...found.map(f => f[0])].some(o => o && o !== id && byId.get(o).depth > 1 && inside(id, o));
      if (mark === '?' && !second) return answer('check', [id]);
      base = id;
    }
    return answer(base ? 'sure' : 'none');
  }

  // The headings for a place. If it crosses a border and the wine names the other side, it is shown there.
  function levels(id, stated) {
    let line = chain(id);
    if (stated && byId.get(stated).depth === 1 && !line.includes(stated)) {
      const from = line.findIndex((a, i) => i > 1 && byId.get(a).also.includes(stated));
      if (from > 0) line = [...chain(stated), ...line.slice(from)];
    }
    const at = line.map(a => byId.get(a)), famous = at.findIndex((p, i) => i > 1 && p.famous), sub = famous > 0 ? famous : 2;
    return { line, country: at[0]?.name ?? '', region: at[1]?.name ?? '', subregion: at[sub]?.name ?? '', smaller: at.length - 1 > sub ? at.at(-1).name : '' };
  }

  // Everything the app needs about one wine. Worked out from its text, unless a place was chosen for it.
  const memory = new Map();
  function of(w) {
    const k = JSON.stringify([w.country, w.region, w.name, w.place]);
    if (memory.has(k)) return memory.get(k);
    // "none" means someone looked and none of the suggestions were right.
    const chosen = byId.has(w.place) ? w.place : REPLACED[w.place] ?? (w.place === 'none' ? null : undefined);
    const read = chosen !== undefined ? { state: 'sure', id: chosen, options: [] } : resolve(w);
    const stated = resolve({ country: w.country, region: w.region }).id;
    const at = levels(read.id, stated), text = String(w.region ?? '').trim();
    const info = { ...read, ...at, chosen: chosen !== undefined,
      country: at.country || String(w.country ?? '').trim(),
      // Text we don't recognise is still the wine's region, exactly as typed.
      region: at.region || (resolve({ region: text }).state === 'sure' ? '' : text),
      search: [...new Set([...at.line, ...alsoIn(read.id)].flatMap(a => byId.get(a).search))].join(' ') };
    if (memory.size > 5000) memory.clear();
    memory.set(k, info);
    return info;
  }
  // A place someone else found for a wine: accepted only if it is certain and more exact than what we have.
  function moreExact(w, text, country) {
    const now = of(w), found = resolve({ country: now.country || country, region: text });
    if (now.chosen || found.state !== 'sure' || !byId.get(found.id).depth) return null;
    return !now.id || found.id !== now.id && inside(found.id, now.id) ? found.id : null;
  }
  // "Barolo, Piedmont, Italy", smallest first.
  const describe = id => chain(id).map(a => byId.get(a).name).reverse().join(', ');
  // A heading without the note that tells two places with one name apart.
  const short = name => name.replace(/ \(.*\)$/, '');

  return { all: byId, aliases, notPlaces: ignored, key, chain, inside, resolve, of, moreExact, describe, short };
})();
