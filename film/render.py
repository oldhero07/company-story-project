"""Render a 63-second, seekable company film using timed, procedural animation."""
from functools import lru_cache
from math import sin, cos, pi
from pathlib import Path
import subprocess, json, sys
from PIL import Image, ImageDraw, ImageFont
import numpy as np

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT/'site'
FPS = 24
ink,forest,cream,lime,amber,muted='#122c21','#1c462f','#ffffe9','#cce275','#ffab70','#60734f'
records=json.loads((SITE/'data/filings.json').read_text())['filings']
rows={r['id']:r for r in records}
def money(id,metric='revenue'):
    row=rows[id]
    return row[metric]*{'rupees':.00001,'lakhs':1,'crores':100}[row['unit']]
base,odd,last = map(money,['S1204','S1239','S1266'])
assert len(records)==19 and len(rows)==18 and rows['S1171']['note']=='Revised'
assert round((last/base-1)*100,2)==76.27 and odd==8.91

@lru_cache(None)
def font(size,weight):
    family={'bold':'Sans-Bold','sans':'Sans','book':'Serif','italic':'Serif-Italic','mono':'SansMono-Bold'}[weight]
    return ImageFont.truetype('DejaVu'+family+'.ttf',size)
def ease(t):
    t=max(0,min(t,1))
    return t*t*(3-2*t)
def label(x,y,s,size,color=ink,style='sans',anchor='mm'):
    d.text((round(x),round(y)),str(s),fill=color,font=font(size,style),anchor=anchor)
def pill(x,y,s,bg=ink,fg=cream):
    r=font(22,'bold').getlength(s)/2+25
    d.rounded_rectangle((x-r,y-24,x+r,y+24),24,bg)
    label(x,y,s,22,fg,'bold')
def line(points,color=ink,w=3):
    d.line(points,color,w,joint='curve')

def parcel(x,y,k):
    # Three faces, folded tape and a printed handling mark.
    def points(coords):return [(round(x+k*a),round(y+k*b)) for a,b in coords]
    def shape(coords,c):d.polygon(points(coords),fill=c)
    shape([(-143,-72),(24,-130),(144,-83),(-24,-23)],'#ffe1a0')
    shape([(-143,-72),(-24,-23),(-24,116),(-143,64)],'#c87b35')
    shape([(-24,-23),(144,-83),(144,56),(-24,116)],'#f8b75d')
    shape([(-83,-93),(-40,-108),(81,-61),(39,-46)],forest)
    shape([(39,-46),(81,-61),(81,-4),(39,12)],ink)
    shape([(-118,-23),(-55,2),(-55,49),(-118,24)],'#ffe9b7')
    for a in range(10):
        j=-111+a*5
        line(points([(j,(-111-j)*-.4-12),(j,(-111-j)*-.4+12)]),ink,round((a%3+1)*k))
    for a in [94,114]:
        line(points([(a,54),(a,22),(a-6,33),(a,22),(a+6,28)]),ink,max(1,round(4*k)))
    line(points([(84,65),(130,49)]),ink,max(1,round(4*k)))

def belt(t):
    d.polygon([(0,493),(900,433),(900,557),(0,617)],forest)
    for x in range(-100,900,66):
        a=x+(t*66)%66
        line([(a,493-a/15),(a+60,613-a/15)],'#82a46a',22)
        line([(a,493-a/15),(a+60,613-a/15)],'#c4cd91',3)
    d.polygon([(0,617),(900,557),(900,598),(0,658)],ink)
    for x in range(30,900,58):
        d.circle((x,638-x/15),7,'#c2d29b')
    for start in [-430,10,450,890,1330]:
        x=start+88*(t-2.5)
        parcel(x,561-x/15-121,1.08)

def doc(x,y,code,title,number,unit,highlight=False):
    d.rounded_rectangle((x-245,y-143,x+257,y+169),24,'#a3b470')
    d.rounded_rectangle((x-250,y-155,x+250,y+155),24,cream,ink,3)
    label(x-215,y-105,title,26,ink,'bold','lm')
    label(x+216,y-105,code,24,muted,'mono','rm')
    line([(x-216,y-64),(x+216,y-64)],'#ced7ac')
    label(x,y+7,number,64,ink,'book')
    pill(x,y+98,unit,amber if highlight else lime,ink)
def column(x,zero,h,title,value,color):
    y=zero-h
    d.rounded_rectangle((x-93,min(y,zero),x+93,max(y,zero)),14,color)
    label(x,y-32 if h>=0 else y+30,value,34,ink,'bold')
    label(x,628,title,27,ink,'sans')
def background():
    y,x=np.mgrid[:900,:900]
    light=np.clip(1-np.sqrt(((x-460)/620)**2+((y-330)/580)**2),0,1)[...,None]
    a=np.array([213,225,160]) + light*np.array([39,29,72])
    # Smooth gradients keep keyframes lightweight on mobile.
    return Image.fromarray(a.clip(0,255).astype('uint8'))
bg=background()
captions=[
('Did sales really jump more than','100 times in one year?'),
('To find out, let’s follow the filings','of Tarangini Packaging.'),
('In 2016, two directors started','with one lakh rupees.'),
('The first accounts showed a loss.','A year later, the business turned a profit.'),
('In 2019, new shares','raised ₹45 lakh.'),
('Then came a loss of over','₹22 lakh.'),
('The next year’s accounts are missing.','We can’t tell when the recovery began.'),
('But the revised accounts for','2021–22 show a profit.'),
('By March 2023, sales','reached ₹6.38 crore.'),
('A year later, the filing says','just ₹8.91 lakh.'),
('That unit could be wrong. Keep the figure','and compare the years on either side.'),
('Sales reached ₹11.25 crore.','That’s 76% growth in two years.')]
titles=['The sales puzzle','Tarangini Packaging','Starting capital','A first profit','15,000 new shares','Back in the red','A change on the board','Revised accounts','Annual revenue','A unit to check','Compare two years','The clearer picture']
dates=['2024–25','2016–25','JUL 2016','2016–18','FEB 2019','2019–20','2020–21','2021–22','2022–23','2023–24','2022–25','2022–25']
def frame(t):
    global d
    im=bg.copy()
    d=ImageDraw.Draw(im)
    i=int(t//5)
    u=t%5
    p=ease(u/1.2)
    label(48,59,'TARANGINI    /    COMPANY STORY',22,ink,'mono','lm')
    label(852,59,dates[i],24,ink,'mono','rm')
    line([(48,100),(852,100)],'#93a371',2)
    if i==0:
        label(450,174,'100× sales?',92,ink,'book')
        belt(t)
    else:
        label(450,174+14*(1-p),titles[i],58,ink,'book')
    if i==1:
        for j in range(4):
            offset=(1-ease((u-.22*j)/.8))*940
            doc(370+50*j+offset,392+j*28,'S1001','INCORPORATION','11 July 2016','Private limited')
    if i==2:
        for j,name in enumerate(['Meera Joshi','Arvind Rao']):
            x=280+340*j
            y=340+110*(1-ease((u-.2*j)/.72))
            d.circle((x,y),84,forest)
            d.circle((x,y-22),28,lime)
            d.pieslice((x-55,y+11,x+55,y+109),180,360,lime)
            label(x,y+128,name,29,ink,'bold')
        label(450,568,'₹1,00,000',82,ink,'book')
    if i in [3,5]:
        pair=[('2016–17','S1014'),('2017–18','S1042')] if i==3 else [('2018–19','S1081'),('2019–20','S1129')]
        pill(450,260,'Profit   /   ₹ lakh')
        for j,(yr,code) in enumerate(pair):
            n=money(code,'profit')
            column(280+340*j,438,n*(26 if i==3 else 4.9)*ease((u-.15-j*1.45)/1.15),yr,f'{n:+.1f}',forest if n>0 else amber)
        line([(90,438),(810,438)],ink)
    if i==4:
        for j in range(15):
            x=118+j%5*165
            y=264+j//5*88+700*(1-ease((u-j*.11)/.58))
            d.rounded_rectangle((x-69,y-32,x+69,y+32),9,forest)
            label(x,y,'1,000',25,cream,'mono')
        label(450,563,'₹45 lakh',82,ink,'book')
    if i==6:
        outgoing, incoming = rows['S1130'], rows['S1131']
        assert outgoing['filed']==incoming['filed']=='2020-12-02'
        assert outgoing['form']=='Director left' and incoming['form']=='Director joined'
        pill(450,269,'Filed 2 December 2020')
        for j,(director,action,color) in enumerate([(outgoing,'Left the board',amber),(incoming,'Joined the board',lime)]):
            x=255+390*j
            y=478+55*(1-ease((u-j*.35)/.75))
            d.rounded_rectangle((x-180,y-157,x+180,y+157),24,cream,ink,2)
            d.circle((x,y-83),45,forest)
            d.circle((x,y-96),15,color)
            d.pieslice((x-29,y-78,x+29,y-25),180,360,color)
            label(x,y+3,director['name'],39,ink,'book')
            pill(x,y+65,action,color,ink)
            label(x,y+122,director['id'],23,muted,'mono')
    if i==7:
        q=ease((u-1.2)/.9)
        doc(450-850*q,442-45*q,'S1166','ORIGINAL','₹31.5 lakh','Reported profit')
        doc(450+850*(1-q),470,'S1171','REVISED','₹29.8 lakh','Selected profit')
    if i in [8,9]:
        doc(450-780*ease(u/.9) if i==9 else 450,440+6*sin(t*2),'S1204','REVENUE','₹6.38','crore')
        if i==9:doc(450+780*(1-ease(u/.9)),440+6*sin(t*2),'S1239','REVENUE','₹8.91','lakh  •  verify unit',True)
    if i in [10,11]:
        q=ease((t-52.1)/1.25)
        pill(450,247,'Revenue   /   ₹ lakh' if i==10 else '+76.27% over two years',forest,cream)
        for j,n in enumerate([base,odd,last]):
            x=[180+90*q,450,720-90*q][j]
            if j==1 and q>0:continue
            column(x,572,n*.2*ease((t-50-.2*j)/.85),['2022–23','2023–24','2024–25'][j],f'{n:,.2f}' if j!=0 else '638',amber if j==1 else forest)
        line([(77,572),(823,572)],ink)
        if i==11:
            line([(289,390),(289+220*p,390-75*p)],ink,5)
            if p==1:d.polygon([(521,311),(491,307),(503,332)],ink)
    d.rectangle((0,682,900,900),ink)
    for j,s in enumerate(captions[i]):label(450,750+j*50,s,36,cream,'sans')
    for j in range(12):
        x=48+68*j
        line([(x,862),(x+56,862)],'#46624d',5)
        if j<=i:line([(x,862),(x+56*(1 if j<i else u/5),862)],lime,5)
    return im

def closing_card():
    global d
    im=bg.copy()
    d=ImageDraw.Draw(im)
    label(450,85,'TARANGINI PACKAGING   /   2016–2025',24,forest,'mono')
    d.ellipse((295,389,605,427),'#bacc87')
    parcel(450,293,1.02)
    label(450,515,'Scroll for more',90,ink,'book')
    label(450,607,'Explore the financials and filings below.',35,forest)
    d.circle((450,751),65,ink)
    line([(450,720),(450,780)],cream,8)
    line([(422,754),(450,782),(478,754)],cream,8)
    return im

if __name__=='__main__':
    card=closing_card()
    card.save(ROOT/'previews/closing.png')
    if '--proof' in sys.argv:
        proof=Image.new('RGB',(1200,900))
        for i in range(12):
            proof.paste(frame(i*5+3.8).resize((300,300)),(300*(i%4),300*(i//4)))
        proof.save(ROOT/'previews/film.jpg',quality=92)
    else:
        frame(0).save(SITE/'cover.webp',quality=94)
        cmd=['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','900x900','-r',str(FPS),'-i','-','-i',str(ROOT/'film/voice.m4a'),'-c:v','libx264','-threads','2','-preset','veryfast','-crf','21','-g','12','-pix_fmt','yuv420p','-c:a','copy','-movflags','+faststart',str(SITE/'story.mp4')]
        with subprocess.Popen(cmd,stdin=subprocess.PIPE) as proc:
            for n in range(60*FPS):proc.stdin.write(frame(n/FPS).tobytes())
            for _ in range(3*FPS):proc.stdin.write(card.tobytes())
        if proc.returncode:raise SystemExit(proc.returncode)
