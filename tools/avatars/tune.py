# z = taille du visage ; dx < 0 : vers la gauche ; g = lumière (> 1 : plus sombre) ; w = zones à effacer du détourage (parts de la découpe de cut.py, voir grid.py)
Z=dict(squid=.57)
T=dict(vador=dict(z=.58,dx=-.07),voldemort=dict(z=.6,dx=-.05),ironman=dict(z=.53,dy=.02),eleven=dict(z=.54),wonderwoman=dict(z=.57),joker=dict(z=.52),
 obiwan=dict(g=1.22,z=.54,dx=.01),wolverine=dict(z=.57,dx=.07,w=[[(0,.4),(.25,.4),(.25,.68),(.15,.77),(.2,.84),(.27,.92),(.3,1),(0,1)]]),
 mandalorien=dict(w=[[(.25,.1),(.455,.1),(.455,.166),(.41,.17),(.375,.187),(.35,.215),(.335,.25),(.325,.3),(.25,.3)],[(.455,.1),(.7,.1),(.7,.3),(.66,.3),(.64,.25),(.615,.215),(.58,.187),(.54,.17),(.455,.166)]]),
 yoda=dict(z=.5,w=[[(0,.2),(.13,.2),(.15,.34),(.2,.43),(.3,.49),(.3,.6),(.28,.68),(0,.68)]]),
 hermione=dict(z=.5,w=[[(0,0),(.31,0),(.33,.2),(.3,.36),(.265,.45),(.255,.6),(.27,.69),(.345,.77),(.3,.82),(.12,.91),(0,.95)],[(.86,.52),(.93,.4),(1,.4),(1,1),(.95,.9),(.89,.72)]]),
 spiderman=dict(z=.58,w=[[(.8,.38),(1,.38),(1,.82),(.96,.76),(.9,.69),(.84,.665),(.8,.64)]]))
NOSKIN=dict(vador=.75,yoda=None,mandalorien=None,spiderman=.85,voldemort=.8,joker=.68,batman=.8)
