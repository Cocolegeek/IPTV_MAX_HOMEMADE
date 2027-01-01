import json,subprocess,random,urllib.parse
import re
K=re.search(r"TMDB_DEFAULT_KEY = '([0-9a-f]+)'",open(__import__('os').path.join(__import__('os').path.dirname(__file__),'../../../src/store.js')).read()).group(1)
def get(path,**q):
    q.update(api_key=K,language='fr-FR')
    u='https://api.themoviedb.org/3'+path+'?'+urllib.parse.urlencode(q)
    return json.loads(subprocess.check_output(['curl','-s','-m','30',u]))
def search(kind,name):
    r=get('/search/'+kind,query=name)['results']
    return r[0] if r else None
movies=['Dune : Deuxième partie','Oppenheimer','Interstellar','Vice-versa 2','Top Gun : Maverick','Inception','The Batman','Gladiator II','Le Comte de Monte-Cristo','Avatar : la voie de l\'eau','Spider-Man: Across the Spider-Verse','Wicked','Deadpool & Wolverine','Le Robot sauvage','Alien: Romulus','F1','Superman','Sinners','Barbie','Joker','John Wick : Chapitre 4','Mission: Impossible – The Final Reckoning','Jurassic World : Renaissance','Les Quatre Fantastiques : Premiers pas','Toy Story','Coco','Le Roi lion','Shrek','La La Land','Whiplash','Parasite','Le Seigneur des anneaux : La Communauté de l\'anneau','Harry Potter à l\'école des sorciers','Matrix','Gladiator','Pulp Fiction','The Dark Knight','Avengers: Endgame','Intouchables','Ratatouille','Vaiana 2','Mufasa','Nosferatu','Anora','Conclave','The Substance','Zootopie 2','Predator: Badlands','Tron: Ares','Weapons']
series=['The Last of Us','Stranger Things','Breaking Bad','Game of Thrones','House of the Dragon','The Bear','Severance','Arcane','Mercredi','Shōgun','The Boys','Fallout','Andor','Peaky Blinders','Lupin','Squid Game','The Office','Dark','Succession','True Detective','Black Mirror','The White Lotus','Adolescence','Silo','Slow Horses','One Piece','The Mandalorian','Bref','Chernobyl','Better Call Saul']
out={'movie':[],'tv':[]}
for kind,l in (('movie',movies),('tv',series)):
    for n in l:
        r=search(kind,n)
        if r and r.get('poster_path'): out[kind].append(r)
# détails pour les fiches
out['seasons']={}
for s in out['tv'][:6]:
    d=get('/tv/%d'%s['id'])
    out['seasons'][s['id']]=[get('/tv/%d/season/%d'%(s['id'],x['season_number'])) for x in d['seasons'] if x['season_number']>0][:4]
json.dump(out,open('tmdb.json','w'))
print(len(out['movie']),len(out['tv']))
