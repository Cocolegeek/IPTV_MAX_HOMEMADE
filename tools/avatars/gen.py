# Écrit src/avatars.js et public/av/*.webp
import json,io; from comp import *
NL=dict(starwars='Star Wars',marvel='Marvel',dc='DC',potter='Harry Potter',lotr='Le Seigneur des anneaux',got='Game of Thrones',strange='Stranger Things',papel='La Casa de Papel',peaky='Peaky Blinders',squid='Squid Game')
TI=dict(starwars=1,marvel=0,dc=1,potter=0,lotr=2,got=1,strange=4,papel=0,peaky=0,squid=4)
NM=dict(vador='Dark Vador',yoda='Yoda',mandalorien='Le Mandalorien',luke='Luke',obiwan='Obi-Wan',ironman='Iron Man',spiderman='Spider-Man',wolverine='Wolverine',blackwidow='Black Widow',loki='Loki',batman='Batman',joker='Joker',harley='Harley Quinn',wonderwoman='Wonder Woman',superman='Superman',harry='Harry',hermione='Hermione',sirius='Sirius',rogue='Rogue',voldemort='Voldemort',frodon='Frodon',aragorn='Aragorn',gandalf='Gandalf',gollum='Gollum',sam='Sam',jon='Jon',daenerys='Daenerys',tyrion='Tyrion',arya='Arya',sansa='Sansa',eleven='Eleven',mike='Mike',steve='Steve',max='Max',hopper='Hopper',professeur='Le Professeur',tokyo='Tokyo',nairobi='Nairobi',berlin='Berlin',denver='Denver',tommy='Tommy',arthur='Arthur',polly='Polly',alfie='Alfie',ada='Ada',gihun='Gi-hun',hyunju='Hyun-ju',junhee='Jun-hee',daeho='Dae-ho',myunggi='Myung-gi')
LG=dict(starwars=['/f7R6S2CkV8BXNGQjJSSLP4tYpoS.png',3],marvel=['/837VMM4wOkODc1idNxGT0KQJlej.png',2.4],dc=['/2Tc1P3Ac8M479naPp1kYT3izLS5.png',3.4,1],
 potter=['/rwA4gNDN8NlB4E5Mg9LbFhYjZi8.png',4,1,[[.525,.634,.17,.14],[.516,.745,.484,.255]]],lotr=['/Ro4z3jx9V7zwkv7adXweXn5SUR.png',2.5,1,[[.125,.81,.757,.19]]],got=['/huXYbSsXMKDStsP6EI0crRGG6Oz.png',3.3,1],
 strange=['/uyVM5qGksUzCgwo6UU0UrHex8Oj.png',3.3],papel=['/uQQfIhgTyr1teb40y89fcmBlxN4.png',1.8],peaky=['/eKsi6bSHYJp6pGABTFjTp2uG8Ux.png',2,1],squid=['/lifhjTPgcScJaEA6SpWJUKNJ1kt.png',3.8])
R=ICI+'/../../'; D=R+'public/av/'; os.makedirs(D,exist_ok=True); [os.remove(D+x) for x in os.listdir(D)]
out=[];tot=0
for k in C:
    out.append(f"  {{ name: '{NL[k]}', logo: {json.dumps(LG[k]).replace(chr(34),chr(39))}, bg: {list(BG[k])}, tint: {TI[k]}, list: [")
    for c in C[k]:
        d=load(k,c); 
        if not d: print('manque',c[0]); continue
        j=d['j']; _,p=tile(k,c,d,(.70,.50,.40)); x,y,r=p[:3]
        W,H=img(j['p'],'w1280').size; m=Image.fromarray((d['m']*255).astype('u1')).transform((512,512),Image.EXTENT,(x*512,y*512,(x+r)*512,(y+r)*512),Image.BICUBIC)
        o=Image.new('RGBA',(512,512)); o.putalpha(m); b=io.BytesIO(); o.save(b,'WEBP',quality=40,alpha_quality=60,method=6); open(D+c[0]+'.webp','wb').write(b.getvalue()); tot+=len(b.getvalue())
        s=j['s']*r; paysage=W>H; size='w780' if s*780>=480 else 'w1280' if s*1280>=480 or not paysage else 'w1920'
        out.append(f"    ['{c[0]}', '{NM[c[0]]}', '/{size}{j['p']}', {j['l']+x*j['s']:.4f}, {j['u']+y*j['s']*W/H:.4f}, {s:.4f}, {', '.join(f'{v:.2f}' for v in p[3:])}],")
    out.append("  ] },")
print('masques',tot)
open(R+'src/avatars.js','w').write(open(ICI+'/avhead.js').read().replace('@@','\n'.join(out)))
