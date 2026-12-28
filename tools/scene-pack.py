"""把開源素材（ElizaWy/LPC）裁切、組合、換色成一張場景圖：assets/lpc/scene.png＋js/data-scene.js。另外收 assets/draw（用 Piskel 畫的）和 assets/kenney（Kenney 的車，CC0）。這裡不畫任何東西。
用法：git clone https://github.com/ElizaWy/LPC 之後  python tools/scene-pack.py <LPC 資料夾> <遊戲資料夾>
名稱要和遊戲裡 PX.sprite 的名稱一樣。"""
import sys,os,site,re,json,base64
sys.path.append(site.getusersitepackages())
from PIL import Image,ImageChops
R=sys.argv[1]+"/";G=sys.argv[2]+"/";OUT={};USED=set();C={};BAD=[]
FU="Objects/Furniture/";SE=FU+"Seating/";BE=FU+"Beds/";SM="Objects/Small Items/";FO=SM+"Food/";WA="Objects/Wall Items/";FL="Structure/Floor/"
def src(f):
    if f not in C:C[f]=Image.open(R+f+".png").convert("RGBA");USED.add(f)
    return C[f]
def cut(f,x,y,w,h,trim=True):
    i=src(f).crop((x,y,x+w,y+h))
    if trim:
        b=i.getbbox()
        if not b:BAD.append((f,x,y,w,h));return i
        i=i.crop(b)
    return i
def tint(i,col,k=1):
    c=tuple(int(col[j:j+2],16) for j in(1,3,5));m=ImageChops.multiply(i.convert("RGB"),Image.new("RGB",i.size,c))
    m=Image.blend(i.convert("RGB"),m,k);m.putalpha(i.getchannel("A"));return m
def hue(i,h):
    a=i.getchannel("A");H,S2,V=i.convert("RGB").convert("HSV").split();o=Image.merge("HSV",(H.point(lambda _:h),S2,V)).convert("RGB");o.putalpha(a);return o
def free(n,x=0,y=0,w=0,h=0):
    """assets/free：從 OpenGameArt、itch.io 下載的素材（作者在 CREDITS-scene.txt）"""
    i=Image.open(G+"assets/free/"+n+".png").convert("RGBA");i=i.crop((x,y,x+w,y+h)) if w else i;return i.crop(i.getbbox())
def soft(i):
    """純黑的外框改成遊戲用的深棕"""
    i=i.copy();p=i.load()
    for y in range(i.height):
        for x in range(i.width):
            r,g,b,a=p[x,y]
            if a and r+g+b<110:p[x,y]=(59,36,23,a)
    return i
def flip(i):return i.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
def comp(w,h,*L):
    """(圖, 中心 x, 底部 y) 由後往前疊"""
    o=Image.new("RGBA",(w,h))
    for i,x,y in L:o.alpha_composite(i,(max(0,round(x-i.width/2)),max(0,y-i.height)))
    return o
def fill(i,w,h):
    o=Image.new("RGBA",(w,h))
    for y in range(0,h,i.height):
        for x in range(0,w,i.width):o.paste(i,(x,y))
    return o
def nine(i,w,h,b):
    """保留邊框，中間重複，做成任意大小"""
    o=Image.new("RGBA",(w,h));W,H=i.size;m=i.crop((b,b,W-b,H-b));o.paste(fill(m,w-2*b,h-2*b),(b,b))
    for sy,dy in((0,0),(H-b,h-b)):
        o.paste(fill(i.crop((b,sy,W-b,sy+b)),w-2*b,b),(b,dy))
        for sx,dx in((0,0),(W-b,w-b)):o.paste(i.crop((sx,sy,sx+b,sy+b)),(dx,dy))
    for sx,dx in((0,0),(W-b,w-b)):o.paste(fill(i.crop((sx,b,sx+b,H-b)),b,h-2*b),(dx,b))
    return o
def put(n,i,keep=False):OUT[n]=i if keep else i.crop(i.getbbox())
def tile(n,f,x,y,w=32,h=32,t=None,k=1):
    i=cut(f,x,y,w,h,False);i=tint(i,t,k) if t else i;OUT["tile_"+n]=fill(i,64,64)

# ---------- 地板 ----------
HL=dict(blue="#cfe6f7",pink="#fbd5e0",gold="#fbe6a6",orange="#fbd3ae",green="#cbeed6",purple="#ddd0f3",leaf="#d9efc0",red="#f7bdb4",grey="#dcdce6",wood="#ffffff")
for h,c in HL.items():tile("tile_"+h,FL+"Tile B",0,0,t=c)
DX=dict(grey=32,wood=96,purple=128,blue=160,green=192,leaf=192,gold=224,orange=224,red=256,pink=256)
for h,x in DX.items():tile("check_"+h,FL+"Diamond Tile B",x,32 if h=="orange" else 0)
CX=dict(grey=(32,32),purple=(96,32),blue=(128,32),green=(160,32),leaf=(160,0),gold=(192,32),orange=(192,64),red=(224,32),red2=(224,32),pink=(224,0),wood=(256,0))
for h,(x,y) in CX.items():tile("carpet_"+h,FL+"Geometric Carpet C",x,y)
tile("hall",FL+"Tile B",0,32);tile("oak",FL+"Wood Floor A",128,32,32,64);tile("walnut",FL+"Wood Floor A",32,32,32,64)
tile("rack",FL+"Tile C",64,128,64,64);tile("concrete",FL+"Tile C",0,192,64,64);tile("cement",FL+"Tile C",64,0,64,64);tile("marble",FL+"Diamond Tile C",0,0)
tile("tatami",FL+"Wood Floor B",0,0,t="#dff0a8");tile("start",FL+"Herringbone A",64,0);tile("tech",FL+"Diamond Tile C",32,0);tile("design",FL+"Diamond Tile A",192,0)
tile("finance",FL+"Diamond Tile C",96,0);tile("gamey",FL+"Geometric Carpet C",96,0);tile("eco",FL+"Subfloor",0,0,64,32);tile("future",FL+"Tile A",32,0)
tile("walk",FL+"Tile C",0,0,64,64);tile("road",FL+"Gritty Dirt",32,32)
for s in("spring","summer","autumn","winter"):
    T="Terrain/";tile("grass_"+s,T+"terrain_"+s,96,32,64,64);tr=T+"trees_"+s;pl=T+"plants_"+s
    put("prop_tree_"+s,cut(tr,128,0,96,128));put("prop_tree2_"+s,cut(tr,128,384,96,128))
    b=[cut(pl,x,0,32,32) for x in(0,32,64)];put("prop_bush_"+s,b[0])
    put("prop_hedge_"+s,comp(76,32,(b[0],14,31),(b[1],62,31),(b[0],38,32)))
    for v in(0,1,2):put("yard_shrub%s%s"%(v or "",s),b[v if b[v].width>20 else 0])

# ---------- 牆、門、窗：遊戲照格線接起來 ----------
PW="Structure/Walls/Painted Walls";cols=[]
for r in range(4):
    for q in range(src(PW).width//96):
        i=cut(PW,q*96+8,r*128+20,32,14,False);
        if i.getchannel("A").getextrema()[0]<255:continue
        o=Image.new("RGBA",(32,20));o.paste(i,(0,0));o.paste(cut(PW,q*96+8,91,32,6,False),(0,14));n="wall_%d"%len(cols);OUT[n]=o;cols.append("#%02x%02x%02x"%i.getpixel((16,7))[:3])
SI="Structure/Walls/Siding, Plain";sid=[]
for r in range(src(SI).height//96):
    for q in range(src(SI).width//160):
        i=cut(SI,q*160+32,r*96+8,32,48,False)
        if i.getchannel("A").getextrema()[0]<255:continue
        OUT["siding_%d"%len(sid)]=i;sid.append("#%02x%02x%02x"%i.getpixel((8,3))[:3])
PB="Structure/Wall Borders/Plain Edged Border"
def cap(k,x):
    """牆頂：把邊框素材的亮邊和中間接成一條"""
    v=Image.new("RGBA",(8,32));h=Image.new("RGBA",(32,8))
    for i in range(8):v.paste(cut(PB,x+(39 if i in(0,7) else 36),32,1,32,False),(i,0));h.paste(cut(PB,x+64,7 if i in(0,7) else 3,32,1,False),(0,i))
    OUT["cap_%s_v"%k]=v;OUT["cap_%s_h"%k]=h
cap("in",0);cap("out",384)
DF="Structure/Doors/32x48px Doors/Doorframe A";OUT["door_post"]=cut(DF,311,98,12,30);OUT["door_leaf"]=cut("Structure/Doors/32x48px Doors/12 Panel Door A",26,96,12,64).crop((0,18,8,44))
OW="Structure/Windows/Ornamental Windows A"
def win(x,h):
    o=Image.new("RGBA",(32,h));o.paste(cut(OW,x,32,32,h-3,False),(0,0));o.paste(cut(OW,x,104,32,3,False),(0,h-3));return o
OUT["window"]=win(32,18);OUT["window_mid"]=win(32,42);OUT["window_lit"]=win(64,42)
WS="Structure/Stairs/Formal Interior Stairs A";stair=cut(WS,33,288,29,62,False);SG="Structure/Signs/Sign Backgrounds A"
wl=cut(PW,3*96+8,20,32,14,False)
plate=cut(SG,32,0,32,32);pl2=cut(SG,0,0,32,32);pl3=cut(SG,0,32,32,32)
OUT["lift"]=comp(30,62,(fill(wl,30,62),15,62),(nine(plate,26,48,4),15,61));OUT["lift_no"]=comp(30,62,(fill(wl,30,62),15,62),(nine(plate,26,48,4),15,61),(nine(pl2,18,40,4),15,57))
OUT["core"]=comp(62,62,(fill(wl,62,62),31,62),(stair,16,62),(nine(plate,28,48,4),46,61))
for k,t in dict(std=None,fast="#ffdf90",view="#a8dcff",fr="#d8a878").items():
    i=nine(pl3,10,40,4);OUT["leaf_"+k]=tint(i,t) if t else i
AW="Structure/Windows/Window Awnings A"
for k,(x,y) in dict(white=(64,22),gold=(160,22),red=(256,22),grey=(64,118),blue=(160,118),green=(256,118)).items():put("awning_"+k,cut(AW,x,y,32,17))

# ---------- 小東西 ----------
paper=cut(SM+"Loose Paper",38,10,20,14);paper2=cut(SM+"Loose Paper",70,10,20,14);papers=cut(SM+"Loose Paper",4,64,24,28);sheets=cut(SM+"Loose Paper",36,70,24,24);mug=cut(SM+"Coffee Maker",74,8,14,16)
cm=cut(SM+"Coffee Maker",4,0,24,32);phone=cut(SM+"Rotary Phones",36,46,24,18);phoneb=cut(SM+"Rotary Phones",36,78,24,18);phoneg=cut(SM+"Rotary Phones",36,110,24,18)
pot=cut(SM+"Flowers",130,66,28,30);vase=comp(24,36,(cut(SM+"Flowers",8,72,16,24),12,36),(cut(SM+"Flowers",6,32,22,18),12,18));rose=comp(24,36,(cut(SM+"Flowers",8,104,16,24),12,36),(cut(SM+"Flowers",230,64,22,18),12,18))
lap=cut(SM+"Laptop",36,4,24,26);lapw=cut(SM+"Laptop",100,4,24,26);lapoff=cut(SM+"Laptop",4,4,24,26);lapback=cut(SM+"Laptop",4,100,24,18);lapsideR=cut(SM+"Laptop",36,34,24,24)
box=cut(SM+"Boxes",34,2,28,26);pack=cut(SM+"Boxes",38,34,18,24);book=cut(SM+"Boxes",4,6,24,20);lampd=cut(SM+"Lighting, Table",196,32,28,26);lampt=cut(SM+"Lighting, Table",70,0,20,32)
photo=cut(SM+"Tabletop Portraits",32,0,32,24);bottles=cut(SM+"Kitchen Clutter A",160,64,30,22);bottle2=cut(SM+"Kitchen Clutter A",134,64,24,22);board1=cut(SM+"Kitchen Clutter A",32,70,32,18);board2=cut(SM+"Kitchen Clutter A",96,66,32,22);bowl=cut(SM+"Kitchen Clutter A",130,34,28,26)
tray=cut(SM+"Kitchen Clutter A",96,34,32,20);sack=cut(SM+"Kitchen Clutter A",36,100,26,24);wine=[cut(SM+"Kitchen Clutter A",x,130,16,26) for x in(8,40,72)];dish=cut(SM+"Dishes A",64,6,32,20);bowl2=cut(SM+"Dishes A",132,6,24,20);basket=cut(SM+"Baskets A",32,0,32,32);basketr=cut(SM+"Baskets A",0,32,30,32)
toolbox=cut(SM+"Tools, Carpentry",288,94,32,34);peg=[cut(SM+"Tools, Carpentry",x,0,w,32) for x,w in((0,64),(64,64),(128,96))];saws=cut(SM+"Tools, Carpentry",352,0,36,32)
def food(f):
    i=src(FO+f);return [cut(FO+f,x,y,32,32) for y in range(0,i.height-31,32) for x in range(0,i.width-31,32) if i.crop((x,y,x+32,y+32)).getbbox()]
bread=food("Bread A");cake=food("Dessert");veg=food("Vegetables A");fruit=food("Fruit A");meal=food("Meals");herb=food("Tea, Coffee, Medicinal Herbs")

# ---------- 螢幕：電視機加上筆電的畫面 ----------
TINT=dict(blue=None,pink=232,green=100,gold=32,red=4,purple=190,orange=18)
TV=FU+"TV, Widescreen";SZ=[(398,32,36,25),(325,23,52,34),(238,14,68,43),(134,5,84,52),(14,1,100,61)]
PLOT=[free("display",7,8,50,15),free("monitor",28,7,34,16),free("monitor",3,3,58,26),free("display",3,3,58,21),free("monitor",3,3,21,26),free("monitor",3,3,58,26).crop((0,0,30,18))]
def panel(i,w,h,c):
    """把灰色的圖表換成這個螢幕的顏色：底色深、線條亮；原本就有顏色的線留著"""
    o=Image.new("RGB",(w,h),tuple(round(v*.24+14) for v in c));p=o.load();ox,oy=max(0,(w-i.width)//2),max(0,(h-i.height)//2)
    for y in range(min(h,i.height)):
        for x in range(min(w,i.width)):
            r,g,b,a=i.getpixel((x,y));s=r+g+b
            if a and max(r,g,b)-min(r,g,b)>40:p[x+ox,y+oy]=(min(255,r+60),min(255,g+60),min(255,b+60))
            elif a and s>330:p[x+ox,y+oy]=c
            elif a and s>150:p[x+ox,y+oy]=tuple(round(v*.55) for v in c)
    return o
LIT=dict(blue=(128,200,248),pink=(248,160,200),green=(140,226,140),gold=(248,212,110),red=(248,130,118),purple=(196,160,246),orange=(248,176,96))
def tv(n,hu="blue",on=True):
    x,y,w,h=SZ[n];o=cut(TV,x,y,w,h,False).copy()
    if on:
        c=LIT[hu];W,H=w-4,h-5;L=[[(0,0,W,H,dict(pink=1,gold=1,purple=5,orange=5).get(hu,0))],[(0,0,W,H,1)],[(0,0,W,H,2)],[(0,0,W-22,H//2,3),(0,H//2,W-22,H-H//2,2),(W-22,0,22,H//2,4),(W-22,H//2,22,H-H//2,4)],[(0,0,60,H//2,2),(60,0,W-60,H//2,1),(0,H//2,W-60,H-H//2,1),(W-60,H//2,60,H-H//2,3)]][n]
        for a,b,q,r,k in L:o.paste(panel(PLOT[k],q,r,c),(a+2,b+2))
    return o
stand=cut(TV,0,84,30,12)
def mon(h,on=True):return comp(36,31,(stand,18,31),(tv(0,h,on),18,26))
put("monitor_off",mon("blue",False))
for h in TINT:put("monitor_"+h,mon(h))
OUT["bd_screenBack"]=OUT["bd_screenBack_on"]=OUT["monitor_off"]

# ---------- 桌椅 ----------
DO=FU+"Desk, Office";desk=dict(brown=cut(DO,128,78,64,40),navy=cut(DO,0,78,64,40),white=cut(DO,64,78,64,40),steel=cut(DO,0,142,64,40));big=cut(DO,96,10,96,44);bigb=cut(DO,0,10,96,44)
chairB=cut(SE+"Chair, Office",0,0,32,34);chairF=cut(SE+"Chair, Office",0,44,32,38);chairS=cut(SE+"Chair, Office",32,0,32,32)
def onDesk(d,L,extra=16):return comp(64,d.height+extra,(d,32,d.height+extra),*[(i,x,extra+y) for i,x,y in L])
for v,L in enumerate([[(papers,9,15),(mug,55,13)],[(book,10,13),(pot,54,14)],[(photo,10,12),(vase,55,14)],[(paper,10,12),(phone,53,14)]]):put("desk_wood_0%d"%(v+1),onDesk(desk["brown"],L))
for h in("wood","blue","pink","gold","green","orange","purple","grey","leaf","red"):OUT["chair_office_"+h]=chairB
DR=FU+"Dresser";dress=dict(orange=cut(DR,32,4,64,42),tan=cut(DR,160,4,64,42),white=cut(DR,288,4,64,42),red=cut(DR,32,132,64,42),olive=cut(DR,160,132,64,42),navy=cut(DR,288,132,64,42),brown=cut(DR,32,260,64,42))
dback=cut(DR,32,324,64,42);dside=cut(DR,0,268,24,76)
OUT["bd_chairSide"]=chairS;OUT["bd_deskBack"]=dback;OUT["bd_shelfBack"]=dback;OUT["bd_shelfSide"]=dside
ds=src(DO);side=Image.new("RGBA",(26,66));side.paste(cut(DO,198,0,26,44,False),(0,0));side.paste(cut(DO,198,62,26,22,False),(0,44))
for k in("","_on"):put("bd_deskSide"+k,comp(26,72,(side,13,72),(flip(lapsideR) if k else flip(cut(SM+"Laptop",4,34,24,24)),12,40)))
DC=SE+"Chair, Dining C";ROW=dict(gold=0,orange=0,red=1,pink=1,blue=2,green=3,leaf=3,wood=4,purple=5,grey=6,white=7)
for h,r in ROW.items():
    put("chair_guest_%s_front"%h,cut(DC,0,r*32,32,32));put("chair_guest_%s_back"%h,cut(DC,96,r*32,32,32));put("fi_seatSide_"+h,cut(DC,32,r*32,32,32))
RW=FU+"Table, Rough Wood";put("table_long",cut(RW,0,148,92,44));t=cut(RW,160,74,32,86);o=Image.new("RGBA",(t.width,62));o.paste(t.crop((0,0,t.width,40)),(0,0));o.paste(t.crop((0,t.height-22,t.width,t.height)),(0,40));put("fi_tableV",o)
rnd=cut(RW,160,30,32,34);put("fi_tbl2",rnd);put("fi_tea",comp(28,32,(cut(FU+"End Table",0,32,32,30),14,32),(mug,14,14)))
LS=SE+"Loveseat, Small - Casual Solid A";SC=dict(gold=(0,0),orange=(0,0),red=(64,0),pink=(64,0),blue=(128,0),green=(192,0),leaf=(192,0),wood=(0,192),purple=(64,192),grey=(128,192),white=(192,192))
for h,(x,y) in SC.items():
    f=cut(LS,x,y,64,32);put("fi_sofa_"+h,f);put("fi_sofaBack_"+h,cut(LS,x,y+160,64,32))
    a=cut(LS,x+36,y+67,28,44,False);b=cut(LS,x+36,y+142,28,13,False);o=Image.new("RGBA",(28,57));o.paste(a,(0,0));o.alpha_composite(b,(0,44));put("fi_sofaSide_"+h,o)
    if h in("pink","blue"):put("prop_sofa_"+h,f)
OUT["fi_sofa"]=OUT["fi_sofa_blue"];OUT["fi_sofaBack"]=OUT["fi_sofaBack_blue"];OUT["fi_sofaSide"]=OUT["fi_sofaSide_blue"];OUT["prop_sofa"]=OUT["fi_sofa_blue"]
SF=SE+"Chair, Sofa C";put("prop_armchair",cut(SF,0,0,32,32));put("fi_armBack",cut(SF,160,0,32,32));put("fi_armSide",flip(cut(SF,32,0,24,32)));put("prop_bosschair",cut(SF,0,256,32,32));put("prop_massage",cut(SF,0,320,32,32))
put("prop_bossdesk",comp(96,54,(big,48,54),(lap,48,30),(papers,16,28),(phone,78,26)));put("prop_counter",comp(96,60,(bigb,48,60),(lapback,46,34),(phoneb,20,32),(vase,80,34)))

# ---------- 櫃子、架子 ----------
CA=FU+"Cabinet";book2=cut(CA,64,101,64,68);half=cut(CA,160,133,32,36);shelf0=cut(CA,0,101,32,68,False);dishsh=cut(CA,32,101,32,68,False);glassc=cut(CA,96,229,64,43)
draw=cut(CA,96,5,32,69);door1=cut(CA,0,5,32,69);door2=cut(CA,32,5,32,69)
put("prop_shelf",book2);put("prop_cabinet",draw);put("prop_rack",half);put("fi_fileBack",door1);put("fi_fileSide",dside)
def shelf(n,L):
    o=Image.new("RGBA",(32*n,68))
    for i in range(n):o.paste(shelf0,(32*i,0))
    for i,x,y in L:o.alpha_composite(i,(max(0,round(x-i.width/2)),y-i.height))
    return o
b8=pack
put("fi_rackl",shelf(3,[(box,16,42),(pack,48,42),(box,80,42),(pack,12,66),(pack,30,66),(box,56,66),(pack,84,66)]));put("fi_parcels",shelf(2,[(pack,12,42),(box,46,42),(box,18,66),(pack,44,66),(pack,56,66)]))
put("prop_crate",cut(FU+"Crate",0,64,32,32));put("prop_carton",box);put("fi_glass",glassc);put("fi_vinyl",cut(CA,96,101,32,68));put("fi_medcab",tint(dishsh,"#ffffff"))
pil=[cut(SM+"Pillows",x,y,32,24) for x,y in((0,8),(0,72),(0,104),(0,40))]
put("fi_linensh",shelf(2,[(pil[0],16,40),(pil[2],48,40),(pil[1],16,64),(pil[0],48,64)]));put("fi_souvsh",cut(CA,32,101,64,68));put("fi_toyshelf",shelf(2,[(basket,16,42),(cut(SM+"Presents",0,0,32,32),46,40),(book,16,64),(basketr,48,66)]))
put("fi_locker",tint(door1,"#9fc4ff"));put("fi_luggage",shelf(1,[(book,16,40),(sack,16,65)]));put("fi_coldcab",cut(FU+"Fridge",30,0,36,64));put("prop_fridge",cut(FU+"Fridge",30,0,36,64))
def mine(x,y,w,h):i=Image.open(G+"assets/draw/equip-1.png").convert("RGBA").crop((x,y,x+w,y+h));return i.crop(i.getbbox())
rack=mine(0,0,36,70)
for f in range(6):OUT["rack_server_%d"%f]=rack
OUT["fi_ups"]=rack;put("prop_vending",cut(FU+"Vending Machine",16,0,32,64));put("prop_cooler",cut(FU+"Water Cooler",32,0,32,64));put("fi_printer",cut(FU+"Copy Machine",0,12,64,52))
put("bin_recycle",cut(FU+"Bin",0,0,32,32));put("extra_sort",comp(32,40,(cut(FU+"Bin",0,64,32,32),8,38),(cut(FU+"Bin",0,0,32,32),24,38)))

# ---------- 廚房、吧台 ----------
CT=FU+"Countertop"
def counter(n,L,fr=0,up=22):
    o=Image.new("RGBA",(32*n,38+up))
    for i in range(n):o.paste(cut(CT,100+(i%2)*32,140,32,20,False),(32*i,up));o.paste(cut(CT,(64+((i+fr)%3)*32) if fr>=0 else 32,192,32,18,False),(32*i,up+20))
    for i,x,y in L:o.alpha_composite(i,(max(0,round(x-i.width/2)),max(0,up+y-i.height)))
    return o
sink=cut(FU+"Sink, Countertop",32,36,32,28);oven=cut(FU+"Oven, Modern",0,8,32,48);iron=cut(FU+"Fireplace, Cast Iron",0,0,32,92)
put("prop_kitchen",counter(3,[(sink,16,18),(board1,48,17),(cm,80,16)]));put("fi_coffee",counter(2,[(cm,12,16),(mug,30,16),(cake[0],48,16)]));put("fi_stove",comp(64,50,(oven,16,50),(oven,48,50)));put("fi_cstove",comp(64,50,(oven,16,50),(oven,48,50),(bowl,48,22)));put("fi_ovenb",iron)
put("fi_prept",counter(2,[(board1,16,17),(board2,48,18)]));put("fi_sinkw",counter(2,[(sink,16,18),(sink,48,18)],-1));put("fi_barct",counter(2,[(wine[0],8,16),(wine[1],18,16),(wine[2],28,16),(bowl,48,18)]));put("fi_bfbar",counter(2,[(bread[0],12,17),(fruit[0],32,18),(cake[1],52,17)]));put("fi_pickw",counter(2,[(pack,12,18),(pack,30,18),(phone,50,15)]))
put("fi_ckdesk",counter(2,[(paper,14,14),(basket,44,17)],-1));put("fi_packt",counter(2,[(veg[0],12,17),(pack,34,18),(veg[1],52,17)],-1));put("fi_juicer",counter(2,[(fruit[0],14,17),(bowl,34,18),(bottles,52,17)]));put("fi_wstat",comp(32,46,(cut(FU+"End Table",32,64,32,30),16,46),(dish,16,28)))
put("fi_stallt",comp(66,64,(counter(2,[(veg[0],10,18),(veg[2%len(veg)],30,18),(fruit[0],50,18)],-1),33,64)));put("fi_tourt",counter(2,[(herb[0],14,16),(photo,34,14),(pot,52,16)]))
put("fi_harvest",comp(34,46,(basketr,17,46),(veg[0],17,30)));put("fi_seedbed",counter(2,[(pot,12,18),(pot,32,18),(pot,52,18)],-1));put("fi_seedt",OUT["fi_seedbed"])

# ---------- 工作桌類 ----------
def bench(d,L,up=26):return comp(64,d.height+up,(d,32,d.height+up),*[(i,x,up+y) for i,x,y in L])
put("fi_tool",bench(dress["tan"],[(peg[0],32,4),(toolbox,46,14),(saws,16,16)],30));put("fi_wbench",bench(dress["olive"],[(peg[1],32,4),(toolbox,18,14)],30));put("fi_toolrk",comp(64,62,(peg[0],32,30),(peg[1],32,61)));put("fi_toybench",bench(dress["orange"],[(toolbox,16,14),(cut(SM+"Presents",96,0,32,32),46,14)]))
put("fi_draft",bench(desk["brown"],[(sheets,16,15),(paper2,36,13),(lampd,53,13)]));put("fi_labeld",bench(desk["white"],[(lap,20,15),(papers,48,15)]));put("fi_chipb",bench(desk["steel"],[(mon("green"),22,14),(toolbox,50,16)]))
two=lambda h1,h2:[(mon(h1),17,14),(mon(h2),48,14)]
put("fi_editd",bench(desk["navy"],two("purple","pink")));put("fi_esdesk",bench(desk["navy"],two("red","purple")));put("fi_mctrl",bench(desk["steel"],two("green","blue")));put("fi_mixdesk",bench(desk["navy"],two("purple","blue")));put("fi_tester",bench(desk["white"],[(mon("green"),20,14),(bottles,50,14)]));put("fi_demos",comp(68,56,(stand,34,56),(tv(2,"blue"),34,50)))
put("fi_recdesk",bench(desk["brown"],[(phone,14,14),(lapback,34,14),(vase,54,14)]));put("fi_gdesk",comp(34,44,(cut(FU+"End Table",0,64,32,30),16,44),(lampt,16,28)));put("fi_tvset",comp(36,52,(cut(FU+"End Table",0,64,32,30),18,52),(mon("blue"),18,36)))
W2=FU+"Table, Card";ct=cut(W2,32,140,64,36,False);lab=Image.new("RGBA",(128,56));lab.paste(ct,(0,20));lab.paste(ct,(64,20))
for i,x in((bottles,20),(bowl2,44),(lapw,72),(bottle2,100),(bowl2,118)):lab.alpha_composite(i,(x-i.width//2,38-i.height))
put("prop_bench",lab)

# ---------- 看板、螢幕牆 ----------
wpaper=cut(WA+"Posters",130,4,26,40,False);mir=cut(WA+"Mirrors",0,0,64,32)
def wboard(w,h,L):
    o=nine(mir,w,h,5);o.paste(fill(wpaper.crop((2,2,24,38)),w-10,h-10),(5,5))
    for i,x,y in L:o.alpha_composite(i,(round(x-i.width/2),round(y-i.height/2)))
    return o
plank=cut(FU+"Shelf",0,10,96,18)
def cork(w,h,L):
    o=nine(cut(FU+"Shelf",0,8,96,22),w,h,4)
    for i,x,y in L:o.alpha_composite(i,(round(x-i.width/2),round(y-i.height/2)))
    return o
leg=cut("Structure/Fences/Plain Fence A",107,96,12,32)
def onlegs(b,h=12):return comp(b.width,b.height+h,(leg,10,b.height+h),(leg,b.width-10,b.height+h),(b,b.width/2,b.height))
pst=[cut(WA+"Posters",a,b,w,h) for a,b,w,h in((0,34,32,40),(36,32,24,28),(64,32,32,44),(130,66,26,28),(98,66,26,28))]
put("extra_whiteb",onlegs(wboard(62,38,[(paper,14,14),(paper2,32,22),(paper,48,14)])));put("prop_white",wboard(80,26,[(paper,16,13),(paper2,40,13),(paper,62,13)]));put("prop_board",cork(62,24,[(paper,12,12),(paper2,30,11),(paper,50,13)]))
put("fi_cardw",cork(62,46,[(paper,12,12),(paper2,30,14),(paper,50,12),(paper2,14,32),(paper,32,33),(paper2,50,31)]));OUT["fi_warmap"]=onlegs(cork(62,38,[(pst[0],32,19)]));put("fi_routemap",onlegs(cork(62,38,[(cut(WA+"Paintings, Landscape",8,34,46,30),32,19)])));put("fi_travmap",onlegs(cork(62,40,[(pst[1],14,20),(pst[3],33,20),(pst[4],50,20)])))
put("fi_keywall",cork(62,44,[(saws,18,22),(cut(SM+"Tools, Carpentry",224,4,96,26).crop((0,0,40,24)),42,20)]));put("extra_poster",pst[2]);put("fi_p_poster",pst[0]);put("fi_p_works",onlegs(cork(62,42,[(pst[1],14,21),(pst[4],33,21),(pst[3],50,21)])))
put("fi_proj",comp(84,62,(stand,42,62),(tv(3),42,54)));put("fi_screens",comp(96,64,(stand,24,64),(stand,72,64),(tv(3,"blue"),48,56)))
put("prop_clock",cut(FU+"Clock, Grandfather",8,33,17,17));put("prop_paint",cut(WA+"Paintings, Landscape",12,0,42,32));put("prop_frame",cut(WA+"Mirrors",36,32,24,30));put("prop_map",cut(WA+"Paintings, Landscape",0,66,90,30))
put("prop_lamp",cut(WA+"Lighting, Wall",0,0,30,32));put("prop_floorlamp",cut(FU+"Lighting, Floor",0,0,32,56));put("prop_softbox",cut(FU+"Lighting, Floor",68,126,26,58))
SS=FU+"Standing Screen";sc=cut(SS,128,0,32,64);put("fi_divider",comp(64,64,(sc,16,64),(sc,48,64)));put("fi_dividerSide",cut(SS,228,88,28,72))
put("extra_podium",comp(32,50,(half,16,50),(papers,16,30)));put("fi_mirror",comp(96,40,(nine(mir,94,38,6),48,40)));put("fi_bdrop",cut(WA+"Curtains",672,28,96,66))

# ---------- 盆栽、戶外 ----------
PL=FU+"Planter";put("plant_pot_01",cut(PL,128,30,32,60));put("plant_pot_02",cut(PL,64,0,32,90));put("plant_pot_03",pot);put("fi_bedf",cut(PL,0,30,64,56))
fw="Terrain/flowers"
for n,x in(("white",0),("pink",32),("gold",160)):put("prop_flower_"+n,cut(fw,x,96,32,32))
put("yard_bed",cut(fw,32,0,32,32));put("yard_bed1",cut(fw,160,0,32,32))
PF="Structure/Fences/Plain Fence A";OF="Structure/Fences/Ornamental Fence B";OUT["yard_fence"]=cut(PF,15,64,32,32,False);put("yard_fenceV",cut(PF,106,0,14,46));OUT["yard_fence1"]=cut(OF,18,108,32,20,False);put("yard_fenceV1",cut(OF,104,12,12,46))
put("yard_lamp",cut(FU+"Lighting, Outdoors",0,0,32,96));put("yard_porch",cut(SM+"Lighting, Table",4,46,24,40));seat=cut(FU+"Shelf",0,40,66,24);put("yard_bench",seat);put("fi_parkb",seat);put("yard_mail",cut(WA+"Mailboxes (tiling)",28,28,40,40))
SI2="Structure/Signs/Sign Icons A"
def sign(ic,w=26):return comp(44,46,(leg,22,46),(nine(cut(SG,0,32,32,32),w,26,4),22,28),(ic,22,24))
put("yard_sale",sign(cut(SI2,68,4,24,24)));put("yard_stake",leg.crop((0,8,leg.width,28)));put("mat",tray);put("fi_innsign",sign(cut(SI2,100,4,24,24),40));put("extra_statue",cut(FU+"Wolf Stone",0,0,64,66))
put("fi_x_tree",cut(FU+"Christmas Tree",0,0,96,128));t=OUT["fi_x_tree"];OUT["fi_x_tree2"]=OUT["extra_xmas"]=t.resize((t.width//2,t.height//2),0)
put("fi_x_fire",cut(FU+"Fireplace",104,12,80,76));put("fi_x_gifts",comp(34,36,(cut(SM+"Presents",32,0,32,32),20,32),(cut(SM+"Presents",0,0,32,32),15,36)))
OUT["soil_field0"]=fill(cut("Terrain/tilled_soil",18,24,48,32,False),96,64);OUT["soil_field1"]=tint(OUT["soil_field0"],"#b8a8a0")
tr=cut(FU+"Trough",66,192,62,34)
for k in("0","1"):put("gbed_box"+k,tr)
put("fi_gbath",comp(32,72,(cut(WA+"Mirrors",4,32,26,32),16,30),(cut(FU+"Sink, Pedestal",0,196,32,40),16,72)))

# ---------- 床 ----------
BB=BE+"Beds, Double B";HX=dict(red=0,gold=128,blue=256,wood=384,purple=512,green=640,grey=768,white=768,pink=0,orange=128,leaf=640)
SB=BE+"Beds, Single B";SX=dict(gold=(0,0),orange=(0,0),red=(128,0),pink=(128,0),blue=(256,0),green=(384,0),leaf=(384,0),wood=(0,224),purple=(128,224),grey=(256,224),white=(384,224))
mat=cut(BE+"Beds, Double Mattresses",0,84,64,76);hb=cut(BE+"Beds, Double Headboards",0,328,64,24);pw=cut(BE+"Beds, Double Mattresses",0,20,64,20)
CB=BE+"Beds, Child";CM=dict(red=0,gold=96,blue=192,wood=288,purple=480,green=384,grey=576,white=672,pink=0,orange=96,leaf=384);cmat=cut(BE+"Beds, Double Mattresses",0,84,64,76);BC=SM+"Fabric/Blankets, Crumpled";BX=dict(red=0,pink=0,gold=64,orange=64,blue=128,green=192,leaf=192,wood=256,purple=320,grey=384,white=448)
narrow=Image.new("RGBA",(30,cmat.height));narrow.paste(cmat.crop((0,0,15,cmat.height)),(0,0));narrow.paste(cmat.crop((cmat.width-15,0,cmat.width,cmat.height)),(15,0));pil1=cut(SM+"Pillows",0,0,32,32)
for h in HX:
    q=cut(BB,HX[h],70,64,60);z=cut(BC,BX[h],64,64,64);z1=cut(BC,BX[h],0,64,32);s1=cut(CB,CM[h],64,32,48)
    OUT["gbed_d0"+h]=comp(64,78,(hb,32,20),(cmat,32,78),(pw,32,28),(q,32,78));OUT["gbed_d2"+h]=comp(64,78,(hb,32,20),(cmat,32,78),(pw,30,30),(z,32,72))
    OUT["gbed_s0"+h]=comp(32,70,(narrow.crop((0,0,30,56)),16,70-14),(pil1,16,18),(s1,16,70));OUT["gbed_s2"+h]=comp(32,70,(narrow,16,70),(pil1,15,18),(z1,16,52))
put("fi_bed",cut(SB,384,320,80,64))

# ---------- 五個產業的部門家具：同一套樣板換顏色和桌上的東西 ----------
DK=dict(blue="steel",purple="navy",pink="white",green="brown",orange="brown",gold="brown",leaf="brown",red="navy",grey="steel",wood="brown")
def seatT(h,L):
    d=desk[DK[h]];return comp(64,74,(d,32,50),*[(i,x,15+y) for i,x,y in L],(chairB,32,74))
for h in DK:
    m=mon({"leaf":"green","grey":"blue","wood":"gold"}.get(h,h))
    K=dict(screen=[(m,32,14),(papers,8,15),(mug,56,13)],board=[(sheets,14,15),(paper2,34,13),(pot,54,14)],shield=[(m,18,14),(tv(0,"red"),48,12)],server=[(m,18,14),(m,48,14)],paper=[(lap,32,15),(papers,10,15),(phoneb,54,14)],
      food=[(board1,16,16),(bowl,44,17)],bar=[(wine[0],10,15),(wine[1],20,15),(wine[2],30,15),(bowl2,50,15)],flower=[(vase,14,15),(rose,34,15),(paper,52,13)],med=[(m,20,14),(bottles,50,14)],tool=[(toolbox,18,16),(paper,46,13)],box=[(pack,12,16),(box,36,17),(paper,56,13)])
    for k,L in K.items():put("seat_%s_%s"%(k,h),seatT(h,L))
for h in TINT:
    put("wall3_screen_"+h,comp(100,72,(stand,30,72),(stand,70,72),(tv(4,h),50,64)));put("wall2_screen_"+h,comp(68,56,(stand,34,56),(tv(2,h),34,50)))
P6=[(paper,14,14),(paper2,34,12),(paper,54,15),(paper2,74,13),(paper,16,34),(paper2,38,34),(paper,58,33),(paper2,78,35)]
put("wall3_board",onlegs(wboard(92,50,P6)));put("wall2_board",onlegs(wboard(62,46,P6[:3]+P6[4:7])));put("wall3_cork",onlegs(cork(92,46,P6)));put("wall2_cork",onlegs(cork(62,42,P6[:3]+P6[4:7])))
put("wall3_server",comp(96,64,(rack,16,64),(rack,48,64),(rack,80,64)));put("wall2_server",comp(64,64,(rack,16,64),(rack,48,64)));put("wall1_server",rack)
put("wall3_shelf",comp(96,68,(cut(CA,64,101,96,68),48,68)));put("wall2_shelf",book2);put("wall1_shelf",cut(CA,64,101,32,68));put("wall3_store",OUT["fi_rackl"]);put("wall2_store",OUT["fi_parcels"]);put("wall1_store",shelf(1,[(pack,10,42),(pack,22,42),(box,16,66)]))
put("wall3_shield",comp(100,72,(stand,30,72),(stand,70,72),(tv(4,"red"),50,64),(cut(SI2,36,4,24,24),50,42)))
put("wall3_bar",comp(96,68,(shelf(3,[(wine[i%3],8+i*11,42) for i in range(8)]+[(wine[(i+1)%3],8+i*11,66) for i in range(8)]),48,68)));put("wall3_dish",comp(96,68,(dishsh,16,68),(dishsh,48,68),(dishsh,80,68)));put("wall3_buffet",counter(3,[(bread[0],12,17),(cake[0],32,17),(meal[0],52,18),(fruit[0],76,18)]))
put("wall3_dine",comp(96,60,(cut(RW,0,148,92,44),48,60),(dish,24,34),(dish,48,34),(dish,72,34)))
for h in("blue","green","red","gold","white"):
    x,y=SX[h];put("bedv_"+h,cut(SB,x,y,64,96));x2,y2=dict(gold=(0,96),red=(128,96),blue=(256,96),green=(384,96),white=(384,320))[h];put("bedh_"+h,cut(SB,x2,y2,80,64))
put("wheelchair",cut("Objects/Moveable/Wheelchair, Blue",0,156,48,40) if src("Objects/Moveable/Wheelchair, Blue").height>190 else cut("Objects/Moveable/Wheelchair, Blue",0,0,64,64))


# ---------- 地毯、農作物 ----------
RG=FU+"Rugs/Diamond Rug, tiling"
for i,h in enumerate(("blue","green","gold","orange","purple","navy","grey","white")):OUT["rug_"+h]=cut(RG,i%4*96,i//4*96,96,96,False)
FW="Terrain/flowers";VG=FO+"Vegetables A";sprig=cut(FW,288,128,32,32);b2=cut(FW,288,64,32,32);b3=cut(FW,288,32,32,32);gr=[cut("Terrain/plants_summer",x,y,w,h) for x,y,w,h in((256,22,32,32),(256,62,32,46),(352,0,32,54))]
def v(x,y):return cut(VG,x,y,32,32)
PRO=dict(corn=v(192,256),tom=v(160,256),melon=v(0,0),cabb=v(224,0),mush=food("Mushrooms")[0],berry=cut(FO+"Fruit A",0,32,32,32),bean=v(64,32),spud=v(256,256))
for c,col in dict(corn=0,rice=0,tom=0,melon=0,cabb=0,mush=0,orch=1,berry=0,tea=0,bean=0,spud=0,leaf=0).items():
    if c=="rice":L=[sprig.crop((0,sprig.height-7,sprig.width,sprig.height)),sprig,gr[0],gr[1],tint(gr[1],"#ffd860")]
    elif c=="orch":L=[sprig.crop((0,sprig.height-7,sprig.width,sprig.height)),sprig,cut(FW,128,96,32,32),cut(FW,128,64,32,32),cut(FW,128,32,32,32)]
    elif c=="tea":L=[sprig.crop((0,sprig.height-7,sprig.width,sprig.height)),sprig,b2,b3,cut(FW,288,0,32,32)]
    else:
        L=[sprig.crop((0,sprig.height-7,sprig.width,sprig.height)),sprig,b2,b3,None];q=PRO.get(c);L[4]=comp(32,34,(cut(FW,288,0,32,32),16,34),(q,16,31)) if q else cut(FW,320,0,32,32)
    for i,g in enumerate(L):put("crop_%s%d"%(c,i),g)

# ---------- 其他共用家具 ----------
SMI=FU+"Smithing/";SEW=FU+"Sewing & Weaving/";fur=cut(SMI+"Furnace A",0,0,64,64);fire=cut(SMI+"Furnace A",0,86,64,24);grind=cut(SMI+"Grindstone",0,30,96,34);smelt=cut(SMI+"Smelter",0,82,64,46);smith=cut(SMI+"Workbench, Smith",64,0,64,64);anvil=cut(SMI+"Anvils",64,0,64,32)
sew=cut(SEW+"Workbench, Sewing Machine",0,0,64,64);form=cut(SEW+"Dress Form",0,0,32,32);form2=cut(SEW+"Dress Form",0,32,32,32);fabric=cut(SM+"Fabric/Fabric Baskets",0,16,64,48);rolls=cut(SM+"Fabric/Fabric Rolls, Groups",32,0,64,64)
barrel=cut(FU+"Barrel",0,0,32,64);barrels=cut(FU+"Barrel",96,0,64,64);ladder=cut(FU+"Ladder",0,0,32,96);chest=cut(FU+"Chest",0,0,64,64);vanity=cut(FU+"Desk, Vanity",0,0,64,96);mirS=cut(FU+"Mirror, Standing",0,0,48,64);saw=cut(FU+"Sawhorse",0,0,64,96);wire=cut(FU+"Workbench, Wire Drawing",0,0,64,96);cart=cut("Objects/Moveable/Shopping Cart",0,0,32,32);wheel=cut("Objects/Moveable/Wheelchair, Blue",0,152,48,40);bucket=cut(SM+"Buckets",32,16,32,32);ott=cut(SE+"Ottoman, Long A",0,64,64,32);ornate=cut(FU+"Table, Ornate Wood",64,64,96,64)
TRL="Structure/Misc/Trellis A";arch=cut(TRL,192,0,96,128);bench2=cut(FU+"Table, Workshop",32,68,96,54);bench1=cut(FU+"Workbench, Carpentry",12,8,84,64)
icon=dict(shield=cut(SI2,36,4,24,24),heal=cut(SI2,68,4,24,24),inn=cut(SI2,100,4,24,24),pub=cut(SI2,132,4,28,24))
def signT(i,w=44):return comp(64,56,(leg,18,56),(leg,46,56),(nine(cut(SG,0,32,32,32),w+14,34,4),32,42),(i,32,24+i.height//2))
end=cut(FU+"End Table",0,64,32,30)
def onEnd(*L):return comp(36,60,(end,18,60),*[(i,x,y) for i,x,y in L])
put("fi_ac",tint(OUT["fi_coldcab"],"#c8d8e8"));OUT["fi_aircon"]=OUT["fi_ac"];put("fi_print3",comp(36,72,(oven,18,72),(mon("orange"),18,34)));put("fi_lugg",comp(34,44,(cart,17,44)));put("fi_mcart",comp(56,44,(cart,16,44),(basketr,42,44),(pil[0],42,24)));put("hk_cart",cart);put("fi_keyrack",comp(32,56,(leg,16,56),(cork(32,30,[(cut(SM+"Tools, Carpentry",224,4,96,26).crop((0,0,24,24)),16,16)]),16,40)))
put("fi_helmet",comp(32,56,(form2,16,56)));put("fi_standee",comp(34,60,(leg,17,60),(pst[2],17,50)));put("fi_examt",onlegs(cork(62,40,[(pst[3],16,20),(paper,36,20),(paper2,52,20)])));put("fi_foodsign",signT(icon["pub"]));put("fi_farmsign",signT(v(0,0)));put("fi_scarec",comp(34,60,(leg,17,60),(form,17,42)));put("fi_sprnk",bucket);put("prop_bucket",bucket);put("fi_menub",comp(36,60,(leg,18,60),(wboard(34,42,[(paper,17,13),(paper2,17,29)]),18,50)))
put("fi_i_bell",onEnd((phoneg,18,42)));put("fi_p_photo",onEnd((photo,18,44)));OUT["fi_d_photo"]=OUT["fi_p_photo"];put("fi_d_line",comp(30,44,(pst[0],15,44)));put("fi_s_wood",barrel);put("fi_s_light",OUT["prop_floorlamp"]);put("fi_s_pot",comp(32,50,(cut(FU+"Vase-Studies",0,0,32,48),16,50)));put("fi_x_flower",vase);put("fi_x_rug",cut(FU+"Rugs/Swirling Vine Rug",0,64,160,64).crop((0,0,62,58)));put("fi_x_cocoa",onEnd((mug,12,44),(mug,26,43)))
put("extra_trophy",comp(64,60,(glassc,32,60),(icon["shield"],16,30),(icon["shield"],32,30),(icon["shield"],48,30)));put("fi_warcup",OUT["extra_trophy"]);put("fi_seacup",comp(34,64,(half,17,64),(icon["shield"],17,30)));TH=SE+"Thrones";put("fi_throne",cut(TH,64,0,32,64));put("extra_toys",comp(62,34,(basketr,16,34),(cut(SM+"Presents",96,0,32,32),44,34)))
wide=comp(160,72,(stand,30,72),(stand,130,72),(tv(3),30+12,60),(tv(3),118,60));put("extra_screen",wide);put("prop_backdrop",comp(192,66,(OUT["fi_bdrop"],48,66),(OUT["fi_bdrop"],144,66)));put("prop_planks",cut(FU+"Shelf",0,10,60,18));put("prop_table",rnd)
PO="Structure/Misc/Pool A";stone=cut(FL+"Diamond Tile C",0,0,32,32,False);water=cut(PO,16,16,64,64,False)
def pool(w,h):return comp(w,h,(fill(stone,w,h),w//2,h),(nine(cut(PO,0,0,96,96,False),w-12,h-12,16),w//2,h-6))
put("fi_onsen",pool(126,92));put("idp_hdpool",pool(126,62));put("yard_fountain",cut("Structure/Misc/Fountain A",0,0,64,96))

for n in("gpu","rack1","rack2","rack3","rack4","rack5"):OUT["fi_"+n]=rack
put("fi_rack0",comp(32,68,(cut(CA,0,101,32,68),16,68)));put("fi_washm",comp(34,50,(tint(oven,"#cfe4f4"),17,50)));OUT["prop_vending2"]=OUT["prop_vending"]
# ---------- 五個產業和其他行業的專用家具：名稱 → 樣板 ----------
fb=cut(FU+"Fridge",30,20,36,44)
def med(h,*L):return comp(40,72,(fb,20,72),(mon(h),20,34),*L)
def alias(n,m):OUT[n]=OUT[m]
SYS=dict(blue="sdarch sdarchwall sddist sdqueue sddata sddbwall sdrel sdobswall adselect adbench adtrain adloss adfine adrlhf adeval adevalwall hdtel hdhr hdsec hdit hdkids hdexec hdconc edrdesk netdesk iamdesk crypdesk infradesk edrwall",
 purple="sdddd sdeventwall sdmod sdmodwall sdpat sdpatwall adcomp adquant adserve adroute adrag adagent admon addrift hdfin hdaudit hdpurch hdwh",pink="sdapi sdapiwall sdux sduxwall sdhci sdhcidev adprod adux adint adapi adqa adreg",
 green="sdcode sdcodewall sdstate sdflowwall sdqa sdtestwall adcollect adcrawl adclean adwash adpipe advec adlabel hdpa hdlost hdflor hdiron appdesk devdesk clouddesk pipewall cloudwall",
 orange="sdsec sdsecwall sdperf sdperfwall sdsre sdflagwall adgpu adcluster adsec adinject adgov adaudit hdweak hdcarp hdenergy aidesk otdesk physdesk cctvwall",leaf="adpoc adpocwall adcs adhealth adpm adpmwall govdesk riskdesk compdesk polwall riskmap",gold="hdsales hdrev hdpr",red="vmdesk revdesk")
HU={n:h for h,t in SYS.items() for n in t.split()}
scr=lambda h:{"leaf":"green"}.get(h,h)
KS=dict(board="sdarch sdddd sdmod sdux sdstate adfine adrag adprod adpoc adlabel adpm",server="sddist sddata sdsre adpipe adtrain adserve adgpu",screen="sdrel sdapi sdhci sdcode sdqa sdperf adcollect adclean adselect adcomp admon adint adqa adcs adeval",paper="sdpat adgov",shield="sdsec adsec")
KW=dict(board="sdarchwall sdeventwall sdmodwall sduxwall sdflowwall adrlhf adagent adux adpocwall adpmwall",server="sdqueue sddbwall sdflagwall advec adloss adroute adcluster",screen="sdobswall sdapiwall sdhcidev sdcodewall sdtestwall sdperfwall adcrawl adwash adbench adquant addrift adapi adreg adhealth adevalwall",shelf="sdpatwall adaudit",shield="sdsecwall adinject")
pre=lambda n:("sdp_" if n[:2]=="sd" else "adp_")+n
for k,t in KS.items():
    for n in t.split():alias(pre(n),"seat_%s_%s"%(k,HU[n]))
for k,t in KW.items():
    for n in t.split():alias(pre(n),"wall3_screen_"+scr(HU[n]) if k=="screen" else "wall3_"+k)
# 旅宿
for k,t in dict(paper="hdconc hdtel hdfin",screen="hdsales hdrev hdpr hdaudit hdhr hdenergy",shield="hdsec",server="hdit hdweak",flower="hdflor hdexec",box="hdlost hdpurch hdwh",tool="hdpa hdcarp").items():
    for n in t.split():alias("idp_"+n,"seat_%s_%s"%(k,HU[n]))
def seatC(i):return comp(64,i.height+24,(i,32,i.height),(chairB,32,i.height+24))
def ctr(n,L,fr=0):return seatC(counter(n,L,fr))
D=dict(hdlugg=comp(64,56,(OUT["fi_luggage"],16,56),(cart,46,56)),hdsofa=comp(96,60,(OUT["fi_sofa_blue"],34,60),(OUT["fi_tea"],82,60)),hdphone=comp(64,56,(half,16,56),(half,48,56),(phone,16,22),(phoneg,48,22)),hdmop=comp(64,48,(cart,16,48),(bucket,46,48)),hdlostshelf=shelf(3,[(box,16,42),(basket,48,42),(book,80,40),(sack,16,65),(pack,48,66),(box,80,66)]),hdflower=comp(64,68,(glassc,32,68),(vase,16,36),(rose,48,36)),
 hdsvc=ctr(2,[(dish,16,16),(bowl2,44,16)]),hdsvc2=ctr(2,[(wine[0],10,16),(dish,32,16),(wine[2],54,16)]),hdsvc3=ctr(2,[(board1,18,17),(bowl2,48,16)]),hdbar=ctr(2,[(wine[0],8,16),(wine[1],20,16),(wine[2],32,16),(bowl,50,18)]),hdcafe=ctr(2,[(cm,14,16),(mug,34,15),(cake[0],52,16)]),hdrms=ctr(2,[(tray,20,17),(meal[0],48,17)]),hdwok=seatC(comp(64,72,(oven,16,60),(oven,48,60),(cut(FU+"Cauldron",0,0,32,32),18,32))),hdgrill=seatC(OUT["fi_stove"]),hdbake=ctr(2,[(bread[1],14,17),(bread[2],34,17),(cake[1],52,17)]),hdbanqk=ctr(2,[(meal[1],14,17),(meal[4],34,17),(meal[0],52,17)]),hdempc=ctr(2,[(meal[2],12,17),(meal[3],32,17),(dish,52,17)]),hdbutch=ctr(2,[(board2,18,18),(food("Meats A")[0],46,17)]),hdteppan=seatC(OUT["fi_stove"]),hdstew=ctr(2,[(sink,16,18),(sink,48,18)],-1),
 hdround=comp(96,60,(cut(FU+"Table, Ornate Wood",0,0,64,32),48,52),(chairF,14,56),(chairF,82,56)),hdwine=comp(96,68,(OUT["wall3_bar"].crop((0,0,64,68)),32,68),(rnd,80,66)),hdsushi=counter(3,[(board1,16,17),(food("Seafood A")[0],46,17),(bowl2,76,16)]),hdbottle=OUT["wall3_bar"],hdcake=comp(64,68,(glassc,32,68),(cake[0],16,34),(cake[1],48,34)),hdtray=comp(64,56,(cart,16,56),(counter(1,[(meal[0],16,17)]),48,56)),hdsteam=comp(64,64,(oven,16,64),(iron.crop((0,28,iron.width,iron.height)),48,64)),hdcoldline=counter(3,[(veg[0],14,17),(board2,44,18),(fruit[0],78,17)]),hdoven=comp(64,96,(iron,16,96),(iron,48,96)),hdheat=comp(64,64,(OUT["fi_coldcab"],18,64),(OUT["fi_coldcab"],48,64)),hdempc2=OUT["wall3_dine"],hdcold=comp(64,66,(OUT["fi_coldcab"],16,66),(OUT["fi_coldcab"],48,66)),hdknif=comp(64,64,(peg[1],32,30),(OUT["fi_stove"],32,64)),hddish=OUT["wall3_dish"],
 hdchart=OUT["wall3_screen_gold"],hdrevwall=OUT["wall3_screen_gold"],hdprwall=onlegs(cork(92,46,[(pst[0],20,23),(pst[2],50,23),(pst[1],78,23)])),hdspa=comp(64,66,(OUT["bedv_white"],32,66)) if OUT["bedv_white"].height<66 else OUT["bedh_white"],hdoil=comp(64,68,(dishsh,16,68),(dishsh,48,68)),hdkids=seatT("blue",[(basket,18,17),(cut(SM+"Presents",96,0,32,32),46,16)]),hdplay=comp(96,68,(OUT["fi_toyshelf"],32,68),(basketr,80,66)),hdrack=OUT["wall2_server"],hdpaint=comp(96,60,(barrels,28,60),(rolls,76,60)),hdboiler=comp(96,66,(fur,32,66),(barrels,78,66)),hdsafe=comp(64,66,(chest,32,66)),hdledger=OUT["wall3_board"],hdsample=OUT["wall3_shelf"],hdfreeze=comp(96,68,(OUT["fi_coldcab"],16,68),(OUT["fi_parcels"],64,68)),hdtrain=OUT["wall3_board"],hdcctv=OUT["wall3_screen_blue"],hdpms=OUT["wall2_server"],hdfx=OUT["wall2_screen_gold"],hdlinen=OUT["fi_linensh"],hdiron=seatC(sew),hdbuffet=OUT["wall3_buffet"],
 hdwedding=comp(96,110,(arch,48,110),(rose,14,108),(rose,82,108)),hdgallery=comp(128,64,(cut(WA+"Paintings, Landscape",0,66,90,30),50,32),(cut(WA+"Paintings, Landscape",12,0,42,32),24,64),(cut(WA+"Paintings, Landscape",8,34,46,30),74,64)),hdsauna=comp(96,64,(ott,32,62),(smelt,72,64),(bucket,14,40)),hdmech=comp(96,66,(rack,16,66),(rack,48,66),(barrel,80,66)),hdlife=comp(64,64,(chairF,32,60)))
for n,i in D.items():
    if n!="hdpool":put("idp_"+n,i)
# 資安
for k,t in dict(paper="govdesk compdesk crypdesk",board="riskdesk",screen="edrdesk infradesk appdesk clouddesk aidesk",server="netdesk devdesk otdesk",shield="vmdesk iamdesk physdesk revdesk").items():
    for n in t.split():alias("cy3_"+n,"seat_%s_%s"%(k,HU[n]))
for n in "edrwall pipewall cloudwall cctvwall".split():alias("cy3_"+n,"wall3_screen_"+scr(HU[n]))
alias("fi_monw","wall3_screen_purple");alias("cy3_polwall","wall3_board");alias("cy3_riskmap","wall3_screen_red");put("cy3_aimodel",bench(desk["navy"],[(mon("purple"),18,14),(mon("blue"),46,14)]));put("cy3_ottest",bench(dress["navy"],[(mon("green"),18,14),(toolbox,48,14)]))
for n in "ngfw vmscan fuzzbox hsmrack sastscan".split():OUT["cy3_"+n]=rack
put("cy3_mfaterm",comp(36,60,(half,18,60),(mon("blue"),18,30)))
for k,t in dict(screen="socdesk thidesk",shield="wardesk reddesk",tool="fordesk",paper="trndesk").items():
    for n in t.split():alias("ind2_"+n,"seat_%s_%s"%(k,"red" if k=="shield" else "green" if k=="screen" else "blue"))
put("ind2_mapwall",onlegs(cork(94,46,[(cut(WA+"Paintings, Landscape",0,66,90,30),47,23)])));alias("ind2_wallscr","wall3_screen_green");alias("ind2_evid","fi_locker");put("ind2_cyseat",comp(32,60,(end,16,42),(lap,16,28),(chairB,16,60)));alias("ind2_clsdesk","ind2_cyseat");alias("ind2_bunk","gbed_s0blue");put("ind2_cysign",signT(icon["shield"]))
# 教育
alias("ind2_tchdesk","seat_paper_wood");put("ind2_edcounter",seatC(OUT["fi_recdesk"]));alias("ind2_matdesk","seat_board_gold");alias("ind2_recdsk","seat_screen_pink");alias("ind2_edboard","wall2_cork");put("ind2_edaward",onlegs(cork(62,42,[(icon["shield"],14,21),(paper,32,21),(icon["shield"],50,21)])));put("ind2_cubby",shelf(2,[(basket,16,42),(basketr,48,42),(book,16,64),(sack,48,65)]));put("ind2_edtoy",shelf(1,[(basket,16,42),(cut(SM+"Presents",0,0,32,32),16,64)]));put("ind2_edsign",signT(book))
# 醫院
put("ind2_hpreg",seatC(OUT["fi_recdesk"]));put("ind2_hpcount",seatC(counter(2,[(bottles,18,17),(bottle2,46,17)])));put("ind2_hpmeds",comp(64,68,(dishsh,16,68),(cut(CA,96,101,32,68),48,68)));alias("ind2_hplabt","seat_med_green");alias("ind2_hpbed","bedh_blue");put("ind2_hpicub",comp(84,72,(OUT["bedh_white"],42,72),(mon("green"),62,30)));alias("ind2_hpexam","bedh_green");put("ind2_hpopbed",comp(84,72,(OUT["bedh_green"],42,72),(lampt,64,34)));put("ind2_hpmon",med("green"));alias("ind2_hplamp","prop_floorlamp");put("ind2_hpsterb",comp(34,50,(oven,17,50)));put("ind2_hpsign",signT(icon["heal"]));put("ind2_hpxray",comp(64,72,(tint(fb,"#d8e4f0"),18,72),(mon("blue"),18,34),(sc,48,72)))
for n,h in dict(endo="blue",echo="red",vent="green",dermlaser="pink",neuro="purple",occ="blue",transplant="red",anesthesia="orange",slit="blue").items():put("hosp_hpm_"+n,med(h))
put("hosp_hpm_trauma",comp(36,48,(cart,18,48),(bottles,18,24)));big2=lambda h,b:comp(92,80,(med(h),22,72),(OUT["bedh_"+b],54,80))
for n,h,b in(("cath","red","white"),("linac","blue","blue"),("pet","purple","white"),("nuc","gold","gold"),("proton","blue","green"),("laser","green","blue"),("robot","blue","green"),("deliv","pink","red"),("dial","blue","blue"),("chemochair","orange","gold")):put("hosp_hpm_"+n,big2(h,b))
for n,b in(("acu","gold"),("sleep","blue")):alias("hosp_hpm_"+n,"bedh_"+b)
alias("hosp_hpf_aesth","bedh_red");alias("hosp_hpf_couch","fi_sofa_green");put("hosp_hpm_incub",comp(64,60,(fb,20,60),(basket,20,26),(pil[0],20,20),(fb,46,60),(mon("pink"),46,22)));alias("hosp_hpm_dentchair","seat_med_blue")
for n in("entunit","path"):put("hosp_hpm_"+n,bench(desk["white"],[(mon("blue"),20,14),(bottles,50,14)]))
for n,h in(("ivf","pink"),("gene","purple")):put("hosp_hpm_"+n,comp(64,72,(med(h),18,72),(med("green"),46,72)))
put("hosp_hpf_kidtable",bench(desk["white"],[(basket,16,16),(book,46,13)]));put("hosp_hpf_herbcab",comp(64,69,(draw,16,69),(draw,48,69)));put("hosp_hpf_dentlab",bench(desk["white"],[(toolbox,18,16),(bottles,50,14)]));put("hosp_hpf_nutri",comp(64,60,(glassc,32,60),(fruit[0],16,28),(bread[0],34,28),(veg[0],50,28)))
# 建造、物流、玩具、電競、太空
for k,t in dict(box="retdesk packdesk",paper="scanst",board="drawtab modelt",tool="hostable paintbooth asmtable",screen="esrig esreplay esstream sccon scpayt").items():
    for n in t.split():alias("ind2_"+n,"seat_%s_%s"%(k,"purple" if n in("esrig","esreplay","esstream","sccon","scpayt") else "gold"))
E2=dict(matrack=seatC(OUT["fi_parcels"]),boardpile=comp(66,40,(OUT["prop_planks"],33,40),(OUT["prop_planks"],33,30),(OUT["prop_planks"],33,20)),paintcab=shelf(1,[(bucket,16,41),(bucket,16,65)]),scaff=comp(64,90,(ladder,14,90),(ladder,50,90)),sawbench=seatC(bench1),toolwall=OUT["fi_toolrk"],safesign=signT(paper),samplewall=OUT["wall2_board"],moldbed=seatC(smith),buildsign=signT(toolbox),belt=comp(96,56,(bench2,48,56),(box,20,28),(pack,48,26),(box,76,28)),docklev=seatC(comp(64,50,(OUT["prop_crate"],16,50),(box,46,48))),coldunit=OUT["idp_hdcold"],coldrack=comp(64,68,(OUT["fi_coldcab"],16,66),(shelf(1,[(pack,16,42),(box,16,66)]),48,68)),carlift=seatC(bench1),locker2=OUT["fi_locker"],highrack=OUT["fi_rackl"],shipsign=signT(box),moldmach=seatC(smelt),finrack=shelf(2,[(cut(SM+"Presents",0,0,32,32),16,40),(cut(SM+"Presents",32,0,32,32),48,40),(box,16,66),(basket,48,66)]),moldrack=shelf(2,[(anvil,16,40),(toolbox,48,42),(bucket,16,65),(pack,48,66)]),lathe=seatC(grind),qctable=seatC(OUT["fi_tester"]),showcase=comp(64,62,(glassc,32,62),(cut(SM+"Presents",96,0,32,32),16,32),(cut(SM+"Presents",128,0,32,32),46,32)),toysign=signT(cut(SM+"Presents",96,0,32,32)),esboard=OUT["wall2_board"],esring=OUT["prop_softbox"],esbunk=comp(64,88,(cut(SB,0,0,64,96),32,88)),eslocker=OUT["fi_locker"],esmind=comp(72,40,(OUT["prop_armchair"],18,38),(OUT["prop_armchair"],52,38)),esfitst=seatC(comp(64,40,(ott,32,34))),esstage=comp(96,66,(OUT["fi_bdrop"],48,66)),essign=signT(icon["shield"]),scscr=OUT["wall2_screen_blue"],scrack=OUT["fi_parcels"],scfuel=barrel,scclock=comp(32,72,(cut(FU+"Clock, Grandfather",0,20,32,76),16,72)),scsuit=OUT["fi_helmet"],scsign=signT(icon["shield"]))
for n,i in E2.items():put("ind2_"+n,i)

# ---------- 自己用 Piskel 畫的（assets/draw）和 Kenney 的車（assets/kenney，CC0） ----------
def car(n,k=2):i=Image.open(G+"assets/kenney/%s.png"%n).convert("RGBA");i=i.crop(i.getbbox());return i.resize((i.width*k,i.height*k),0)
dial=mine(37,0,32,70);put("hosp_hpm_dial",comp(92,80,(dial,16,76),(OUT["bedh_blue"],58,80)));put("ind2_hpdrip",mine(70,0,22,70))
for n in("prop_camera","ind2_escam"):put(n,mine(92,0,40,70))
for n in("fi_piano","ind2_edpiano"):put(n,mine(0,70,65,54))
put("ind2_charger",mine(66,70,26,54));put("ind2_scsatm",mine(92,70,40,54).resize((30,40),0) if 0 else mine(92,70,40,54));put("ind2_sctstand",mine(0,126,62,74));put("ind2_screcp",mine(64,126,68,60))
put("ind2_hpamb",car("ambulance"));put("fi_tractor",car("tractor",3));put("ind2_sccrane",car("towtruck"))
for c,n in(("#e48f7e","rounded_red"),("#7fb2d8","sedan_blue"),("#fffdf8","taxi"),("#efc160","rounded_yellow"),("#9bbd74","sedan"),("#ae9bd6","suv_closed")):i=car(n);OUT["car_"+c]=comp(68,36,(i,34,35))
XM=WA+"Christmas Wall Decor";put("fi_x_wreath",onEnd((cut(XM,0,0,32,30),18,44)));put("fi_x_sock",onlegs(cork(76,34,[(cut(XM,8,30,80,24),38,28)])));put("fi_t_beam",cut(SM+"Lumber",0,64,56,32))

# ---------- 下載的素材（assets/free）：蓋掉前面頂替的 ----------
fd=lambda n:free("food/"+n)
city=lambda *a:soft(free("city",*a))
SB2="traffic_sign_base";pict=lambda x,y,w=32,h=32:free("traffic_signs_pictograms",x,y,w,h)
def mast(b,ic,h):
    """路牌：桿子＋牌面＋符號"""
    pole=free("sign_poles",14,37,4,89).crop((0,0,4,h));return comp(max(b.width,8),h+b.height//2,(pole,b.width/2,h+b.height//2),(b,b.width/2,b.height),*([(ic,b.width/2,b.height//2+ic.height//2+1)] if ic else []))
# 戶外和施工
put("prop_cone",free("traffic_cones",69,37,21,24));put("yard_hydrant",city(102,34,20,30))
put("prop_warn",mast(free(SB2,100,130,24,23),pict(0,64),28))
wire=fill(Image.open(G+"assets/free/chain_link_fence_wire_texture_32x48.png").convert("RGBA").crop((32,0,64,48)),64,34)
bar=Image.new("RGBA",(62,38));bar.alpha_composite(wire.crop((0,0,58,30)),(2,3))
fr=Image.open(G+"assets/free/chain_link_fence_frame.png").convert("RGBA");rail=fill(fr.crop((28,41,60,48)),62,7);post=fr.crop((18,41,23,79))
for y in(0,29):bar.alpha_composite(rail,(0,y))
for x in(0,57):bar.alpha_composite(post,(x,0))
put("prop_barrier",comp(62,40,(bar,31,40),(free(SB2,69,131,22,21),31,30)))
bus=free("bus");q=bus.load()
for y in range(bus.height):
    for x in range(bus.width):
        if sum(q[x,y][:3])<300:q[x,y]=(0,0,0,0)
put("yard_bus",comp(106,72,(free("trash_bins",136,96,16,22),8,70),(seat,51,72),(mast(free(SB2,227,102,26,19),bus.crop(bus.getbbox()),52),92,71)))
put("extra_sort",comp(36,30,(free("trash_bins",136,96,16,22),9,30),(free("trash_bins",72,96,16,22),27,30)))
# 住院籠：貓狗在架子裡，前面是鐵絲網
cat=lambda c,x,y:free("cat",c*128+x*32,y*32,32,32);dog=lambda c,x,y:free("dog",c*128+x*32,y*32,32,32)
cage=shelf(2,[(cat(1,3,3),17,41),(dog(1,3,0),47,41),(dog(2,0,4),16,65),(cat(3,0,4),40,65)]);mesh=wire
for x in(3,35):
    for y in(16,43):cage.alpha_composite(mesh.crop((0,0,26,20)),(x,y))
put("fi_petcage",cage)
# 薑餅屋放在小桌上
put("fi_x_house",onEnd((free("gingerbread",70,10,11,17),18,44),(free("gingerbread",9,4,15,17),8,45),(free("gingerbread",9,4,15,17),29,45)))
# 食物
for n,i in dict(idp_hdrms=ctr(2,[(fd("16_burger_dish"),17,20),(fd("80_pancakes_dish"),47,20)]),wall3_buffet=counter(3,[(fd("66_loafbread_dish"),16,20),(fd("89_salmon_dish"),48,20),(fd("76_pudding_dish"),80,20)]),fi_bfbar=counter(2,[(fd("80_pancakes_dish"),16,20),(fd("39_friedegg_dish"),48,20)])).items():put(n,i)

# ---------- 行業設備（assets/gear）：檔名就是遊戲裡的名稱，一件一張，蓋掉前面頂替的 ----------
GEAR=sorted(x[:-4] for x in os.listdir(G+"assets/gear") if x.endswith(".png"))
for n in GEAR:put(n,Image.open(G+"assets/gear/"+n+".png").convert("RGBA"))

# ---------- 打包 ----------
if BAD:sys.exit("這些位置是空的："+repr(BAD))
IM={};uniq={};
for n,i in OUT.items():
    k=(i.size,i.tobytes());IM[n]=uniq.setdefault(k,n)
order=sorted(set(IM.values()),key=lambda n:(-OUT[n].height,-OUT[n].width));W=1024;x=y=h=0;at={}
for n in order:
    i=OUT[n]
    if x+i.width>W:x=0;y+=h;h=0
    at[n]=[x,y,i.width,i.height];x+=i.width;h=max(h,i.height)
S=Image.new("RGBA",(W,y+h))
for n in order:S.paste(OUT[n],tuple(at[n][:2]))
S.save(G+"assets/lpc/scene.png",optimize=True);b=base64.b64encode(open(G+"assets/lpc/scene.png","rb").read()).decode()
t="scene.png 由 ElizaWy/LPC（LPC Revised）的素材裁切、組合、換色而成。\n每一份素材都是 OGA-BY 3.0 或 CC0 授權；改過的圖以 OGA-BY 3.0 授權釋出。\nhttps://github.com/ElizaWy/LPC\nOGA-BY 3.0：https://static.opengameart.org/OGA-BY-3.0.txt\n";au=set()
t+="\nassets/draw：本遊戲自己用 Piskel 畫的\nassets/kenney：Kenney（www.kenney.nl）Pixel Vehicle Pack，CC0\nassets/gear：本遊戲自製的行業設備，由遊戲作者提供\n\nassets/free：下載的現成素材，有裁切、組合和換色\n貓狗：bluecarrot16，LPC Cats and Dogs，OGA-BY 3.0，https://opengameart.org/content/lpc-cats-and-dogs\n三角錐、路牌、鐵絲網、垃圾桶：Faufilage，LPC Modern Streets，CC0，https://opengameart.org/content/lpc-modern-streets\n消防栓：thekingphoenix，City Icons，CC0，https://opengameart.org/content/city-icons\n薑餅：WhitePaperChan，LPC gingerbread，CC0，https://opengameart.org/content/lpc-style-gingerbread\n盤裝食物：ghostpixxells，Free Pixel Foods，CC0，https://ghostpixxells.itch.io/pixelfood\n螢幕圖表：knekko，Screens / Displays，CC0，https://opengameart.org/content/screens-displays\n介面小圖示：Nikoichu，1-bit Pixel Icons，CC0，https://nikoichu.itch.io/pixel-icons\n"
for f in sorted(USED):
    d,nm=os.path.split(f)
    while not os.path.exists(R+d+"/Credits.txt"):d=os.path.dirname(d)
    s=open(R+d+"/Credits.txt",encoding="utf8",errors="replace").read().replace("\r","");E=[(m[1].strip(),m[2]) for m in re.finditer(r"(?m)^([^\n]+)\n-{4,}\n((?:.*\n?)*?)(?=^[^\n]+\n-{4,}|\Z)",s)]
    key=lambda v:re.sub(r"[^a-z0-9]","",v.lower());base=key(re.sub("_(spring|summer|autumn|winter)$","",nm));hit=[e for e in E if key(e[0])==base] or [e for e in E if key(e[0]) and (key(e[0]) in base or base in key(e[0]))]
    body=hit[0][1] if hit else "\n".join(e[1] for e in E);lic=" ".join(re.findall(r"LICENSE\(?S?\)?:(.*)",body));assert re.search("OGA-BY|CC0",lic),(f,lic)
    for a in re.findall(r"ARTIST\(?S?\)?:(.*)",body):au|={z.strip() for z in re.split(r",|;| and ",a) if z.strip()}
    t+="\n"+f+("" if hit else "（資料夾共用名單）")+"\n"+"\n".join(l.strip() for l in body.split("\n") if re.match(r"\s*(ARTIST|SOURCE|LICENSE)",l))+"\n"
open(G+"assets/lpc/CREDITS-scene.txt","w",encoding="utf8").write(t)
open(G+"js/data-scene.js","w",encoding="utf8").write('"use strict";\n/* 場景素材（LPC Revised）：assets/lpc/scene.png 轉成的文字，雙擊 index.html 也能用。作者和授權在 assets/lpc/CREDITS-scene.txt。\n   改過 scene.png 以後執行 node tools/lpc-pack.js；要加新的圖用 tools/scene-pack.py。at：名稱 → [x,y,寬,高]，或另一個名稱。 */\nvar SCN='+json.dumps(dict(gear={n:1 for n in GEAR},at={**at,**{n:m for n,m in IM.items() if n!=m}},walls=cols,siding=sid,au=sorted(au|{'Kenney','bluecarrot16','Faufilage','thekingphoenix','WhitePaperChan','ghostpixxells','knekko','Nikoichu'})),ensure_ascii=False,separators=(",",":"))+';\nSCN.src="data:image/png;base64,'+b+'";\n')
print(len(OUT),"names",len(order),"images",S.size,os.path.getsize(G+"assets/lpc/scene.png")//1024,"KB","authors",len(au),"walls",len(cols))
