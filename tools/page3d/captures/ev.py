import json,subprocess,datetime
def get(p):
    return json.loads(subprocess.check_output(['curl','-s','-m','30','https://site.api.espn.com/apis/site/v2/sports/'+p]))
out=[]
now=datetime.datetime.now(datetime.timezone.utc)
def add(p,label,days):
    for d in days:
        day=(now+datetime.timedelta(days=d)).strftime('%Y%m%d')
        try: evs=get(p+('/scoreboard?dates='+day)).get('events',[])
        except Exception as e: continue
        for e in evs:
            c=e['competitions'][0]['competitors']
            h=[x for x in c if x['homeAway']=='home'][0]['team']['displayName'];a=[x for x in c if x['homeAway']=='away'][0]['team']['displayName']
            t=int(datetime.datetime.fromisoformat(e['date'].replace('Z','+00:00')).timestamp())
            out.append([label,f'{h} - {a}',t])
add('basketball/nba','NBA',[-1,0,1])
add('rugby/270559','Top 14',range(0,6))
add('rugby/271937','Champions Cup',range(0,10))
seen=set();o=[]
for x in sorted(out,key=lambda x:x[2]):
    if (x[1],x[2]) not in seen and x[2]>now.timestamp()-7200: seen.add((x[1],x[2]));o.append(x)
json.dump(o,open('events.json','w'))
from collections import Counter
print(Counter(x[0] for x in o)); print([x for x in o if x[0]!='NBA'][:4], o[:3])
