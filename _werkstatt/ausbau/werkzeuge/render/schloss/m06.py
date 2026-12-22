"""M06: geöffneter Briefkasten in Anthrazit, innen ein leerer weißer Aufkleber, 4:3. Wand bei y=0, Betrachter bei −y."""
from hebel import *
br = argument(1, 640); pr = argument(2, 32)
s = neu()
lack = einfach('lack', (.058, .066, .073), .40, 0, .035, 1.6, .5, .45)
lacki = lack
wandm = einfach('wand', (.84, .825, .79), .92, 0, 1.6, .22, 0, .2)
B, H, T = 140, 330, 140
teile = []
# Gehäuse aus Blech, vorn offen
geh = quader('gehaeuse', (-B, B), (-T, 0), (0, H), lack, 1.2)
bool_(geh, quader('innen', (-B+1.5, B-1.5), (-T-5, -1.5), (1.5, H-1.5), lack)); glatt(geh, 30); teile.append(geh)
# Frontrahmen mit umgekanteter Lippe
ra = quader('rahmen', (-B+1.2, B-1.2), (-T+.6, -T+1.9), (1.2, H-1.2), lack)
bool_(ra, quader('oeff', (-B+13, B-13), (-T-5, -T+9), (13, 252), lack)); glatt(ra, 30); teile.append(ra)
for x0, x1, z0, z1 in ((-B+11.8, -B+13, 13, 252), (B-13, B-11.8, 13, 252), (-B+13, B-13, 11.8, 13), (-B+13, B-13, 252, 253.2)):
    teile.append(glatt(quader('lippe', (x0, x1), (-T+.7, -T+9), (z0, z1), lack, .3), 30))
# Einwurfklappe oben, geschlossen, Unterkante als Griffleiste nach vorn gebogen
pk = [(-T-1.2, 266), (-T-6.5, 263), (-T-7.6, 263.8), (-T-7.2, 265.2), (-T-2.6, 268.4), (-T-2.4, 322), (-T-1.2, 322)]
kl = prisma('klappe', runden(pk, [.8, .5, .5, .5, 2.5, .5, .3], 6), -B+6, B-6, 'x', .4, .4, 3, lack); glatt(kl, 30); teile.append(kl)
# Tür: Blechtafel mit umlaufender Kantung, im lokalen System Scharnier bei x=0, Tür nach −x, Innenseite +y
BT, HT = 2*B-22, 246
tb = quader('tuer', (-BT, 0), (-1.2, 11), (0, HT), lack, .9)
bool_(tb, quader('ti', (-BT+1.3, -1.3), (0, 20), (1.3, HT-1.3), lack)); glatt(tb, 30)
kant = quader('kant', (-BT+1.3, -1.3), (9.8, 11), (1.3, HT-1.3), lack)
bool_(kant, quader('ko', (-BT+12, -12), (5, 20), (12, HT-12), lack)); glatt(kant, 30)
# Schloss an der Tür: Stirnseite außen, Hebel innen
hz = hebelzylinder(r_flansch=10.5, lang=15, x_mutter=1.3, hebel=(30, 15, 1.8), h_winkel=180, r_g=9.0, flach=7.6)
M = Matrix.Translation((-BT+22, -1.2, HT/2))@Matrix.Rotation(radians(90), 4, 'Z')
for o in hz: o.data.transform(M@o.matrix_basis)
# Scharnierrollen
rollen = [walze('rolle', 3.0, z, z+34, 'z', (1.5, 1.5, 0), .5, 48, lack) for z in (22, HT-56)]
for o in rollen: glatt(o, 30)
tg = gruppe('tuer_g', [tb, kant]+hz+rollen); tg.location = (B-11, -T-1.5, 9); tg.rotation_euler.z = radians(122)
# Rückwand: zwei Befestigungsschrauben
for x in (-88, 88):
    sk = drehteil('ws', [(-1.5, 0), (-1.5, 6.5), (-1.9, 6.8), (-2.6, 6.6), (-4.2, 4.6), (-4.8, 2.2), (-4.9, 0)][::-1], 'y', 64, m_zink('n'), (x, 0, 210))
    bool_(sk, [quader('k', (x-.6, x+.6), (-9, -3.6), (206.6, 213.4), m_zink('n')), quader('k', (x-3.4, x+3.4), (-9, -3.6), (209.4, 210.6), m_zink('n'))]); glatt(sk, 28)
# Leerer weißer Aufkleber auf der rechten Innenwand
papier = einfach('papier', (.93, .925, .91), .75, 0, .01, 1.2, 0, .25)
um = runden([(-92, 140), (-26, 140.9), (-26.4, 172.0), (-92.4, 171.1)], 1.6, 6)
auf = prisma('aufkleber', um, B-1.5-.16, B-1.5+.02, 'x', .05, 0, 2, papier); glatt(auf, 30)
# Wand
wd = quader('wand', (-2500, 2500), (0, 20), (-1500, 1800), wandm)
# Licht: Tageslicht von links vorn durch ein großes Fenster, weiches Umfeld
welt(.9, .8, .55, .8, (1, .99, .97))
softbox('fenster', (-1500, -1500, 700), (0, -60, 160), 1300, 1500, 5.2, (.93, .97, 1.0), rand=.3)
softbox('flur', (300, -2100, 700), (0, -60, 160), 1500, 1000, 4.2, (1, .97, .93), rand=.6)
ziel = (80, -170, 160)
kamera((-470, -880, 268), ziel, 54, blende=5.6, fokus=(B-2, -60, 158))
rendern('m06', br, round(br*3/4), pr, transparent=False, sicht='AgX', look=LOOK, belichtung=.55)
