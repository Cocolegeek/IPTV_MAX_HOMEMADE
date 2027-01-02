// Images de profil : personnages de films et de séries, 5 par licence. Les visuels viennent de TMDB, comme les affiches : rien n'en est livré ici.
// Seuls le cadrage, la lumière et le détourage (`public/av/<id>.webp`, une silhouette) sont à nous ; l'image est composée sur l'appareil puis gardée.
// Fait avec `tools/avatars` (voir son README).
import { kv } from './store.js';
import { idbGet, idbSet } from './cache.js';
import { GENERIC } from './generic.js';
export { GENERIC };

// Par licence : nom, logo (visuel, hauteur affichée en rem, tout en blanc, zones à effacer : sous-titre du film, en parts du logo), couleur du fond, couleur du profil. Par personnage : identifiant, nom, visuel, carré à garder (gauche, côté en parts de la largeur ; haut en part de la hauteur), lumière (rouge, vert, bleu).
export const AVATARS = [
  { name: 'Star Wars', logo: ['/f7R6S2CkV8BXNGQjJSSLP4tYpoS.png', 3], bg: [38, 70, 140], tint: 1, list: [
    ['vador', 'Dark Vador', '/w1920/b37U5gN6itEjaFcmaKhUOqG2Mkt.jpg', 0.3691, 0.0000, 0.2784, 0.75, 0.75, 0.75],
    ['luke', 'Luke', '/w1280/jBFxXKCrViA88hhO59fDx0Av4P.jpg', 0.5189, -0.0310, 0.4786, 0.99, 0.92, 0.86],
    ['leia', 'Leia', '/w1280/vJaOv2T0dQhPar5CdutiWnsq6wG.jpg', 0.0016, 0.0176, 0.5523, 1.50, 1.50, 1.50],
    ['han', 'Han Solo', '/w1920/xCLEq302jcV4MAKqihiBF91WIYU.jpg', 0.5468, -0.0548, 0.3844, 0.62, 0.65, 0.71],
    ['obiwan', 'Obi-Wan', '/w1280/ncdBw3q88vsrNuhyHc6UD65BgXC.jpg', 0.5199, -0.0600, 0.4904, 0.79, 0.89, 0.97],
    ['grogu', 'Grogu', '/w1920/5h3s6GEVWawLSOVlyvPz3sv88J3.jpg', 0.3249, 0.0109, 0.3902, 0.90, 0.90, 0.90],
    ['mandalorien', 'Le Mandalorien', '/w780/kkXe1qixFvNkyF3FvrbMjmIcsKC.jpg', 0.0999, 0.0000, 0.8102, 1.25, 1.25, 1.25],
  ] },
  { name: 'Marvel', logo: ['/837VMM4wOkODc1idNxGT0KQJlej.png', 2.4], bg: [138, 20, 32], tint: 0, list: [
    ['tony', 'Tony Stark', '/w1280/9uXgTnmImAI0w2ZDxVy5kVesUfs.jpg', 0.4300, -0.0354, 0.4075, 0.42, 0.55, 1.16],
    ['ironman', 'Iron Man', '/original/vbOcZ79h9OCI8sP1BVYYPOs6zzN.jpg', 0.2823, 0.1027, 0.5655, 0.95, 0.95, 0.95],
    ['captain', 'Captain America', '/w1280/hWqju5EapuE8d9N0Cg7lsrruVH6.jpg', 0.0325, -0.0936, 0.5934, 0.45, 0.65, 1.50],
    ['thor', 'Thor', '/w1280/AmHYKXhtFSxK7AN2kbMQ6wNSMwn.jpg', 0.2969, -0.0000, 0.4913, 0.70, 0.78, 0.87],
    ['hulk', 'Hulk', '/original/plNuq2rPmjLWxJyui1nALFgweQl.jpg', 0.2128, -0.0000, 0.2397, 1.20, 0.92, 1.25],
    ['peter', 'Peter Parker', '/w1280/zVS90oHE4hS9YkURL6EeRnYYR4L.jpg', 0.3098, -0.0923, 0.4361, 0.50, 0.70, 1.50],
  ] },
  { name: 'DC', logo: ['/2Tc1P3Ac8M479naPp1kYT3izLS5.png', 3.4, 1], bg: [28, 92, 170], tint: 1, list: [
    ['batman', 'Batman', '/w1920/mX3WOJPBzzl4kj4xU5lL7qfD6C3.jpg', 0.0342, 0.0000, 0.2848, 0.80, 0.80, 0.80],
    ['joker', 'Joker', '/w1280/89q8zjGxqNm42LE859O1LnuyTBK.jpg', 0.2697, -0.0204, 0.4751, 0.68, 0.68, 0.68],
    ['harley', 'Harley Quinn', '/w1280/uQFqIAR0l08iHUtpfuFTZ6bW8Pu.jpg', 0.2035, 0.0707, 0.4924, 1.10, 0.77, 0.87],
    ['wonderwoman', 'Wonder Woman', '/original/mX3WOJPBzzl4kj4xU5lL7qfD6C3.jpg', 0.3652, 0.1291, 0.2222, 1.15, 1.17, 1.33],
    ['superman', 'Superman', '/original/mX3WOJPBzzl4kj4xU5lL7qfD6C3.jpg', 0.6856, -0.0516, 0.2647, 0.69, 0.79, 0.86],
  ] },
  { name: 'Harry Potter', logo: ['/rwA4gNDN8NlB4E5Mg9LbFhYjZi8.png', 4, 1, [[0.525, 0.634, 0.17, 0.14], [0.516, 0.745, 0.484, 0.255]]], bg: [24, 92, 84], tint: 0, list: [
    ['harry', 'Harry', '/w1280/vDcgM72jzqqYLpBFuvwuwzeRXoE.jpg', 0.1948, 0.0872, 0.5134, 0.83, 1.03, 1.00],
    ['hermione', 'Hermione', '/w1280/5d1wR4KjC0AhMnknrgS3Llg4emc.jpg', 0.3361, 0.1962, 0.4922, 1.50, 1.50, 0.91],
    ['ron', 'Ron', '/w780/oV26MycB5LcYPmLOLGLSF0vHyCF.jpg', 0.0809, -0.2881, 0.7246, 0.72, 0.85, 1.05],
    ['dumbledore', 'Dumbledore', '/w1280/1Ftmzwfp1hcCAPZCOHIwEbPoFP4.jpg', 0.1399, -0.1306, 0.5229, 0.44, 0.67, 0.88],
    ['rogue', 'Rogue', '/w780/j8zujo1ip54IImxRC6cemXRoDw3.jpg', -0.0272, 0.2366, 0.8292, 0.82, 0.90, 0.82],
    ['voldemort', 'Voldemort', '/w780/vJGHok8s5zIDOefVsrXD6oyjt6M.jpg', -0.0927, -0.0457, 1.1360, 0.80, 0.80, 0.80],
  ] },
  { name: 'One Piece', logo: ['/ur3luprdGZFBlQZzRguvtILY5Ur.png', 3.4], bg: [36, 128, 196], tint: 1, list: [
    ['luffy', 'Luffy', '/w1280/s3PGcCUgbk2FABY5WRaDbtT6vJZ.jpg', 0.2399, 0.0120, 0.5201, 1.00, 1.00, 1.00],
    ['zoro', 'Zoro', '/w1280/2kqvOa0sBwe2srPSm9drZZanXLE.jpg', 0.2564, 0.0000, 0.5590, 1.00, 1.00, 1.00],
    ['nami', 'Nami', '/w1280/inpaPwuBWAEUGJjVUwHr8XbFOlh.jpg', 0.2261, 0.0206, 0.5379, 1.00, 1.00, 1.00],
    ['sanji', 'Sanji', '/w1280/61mM6cjB2ml2Y87GS0R8y9JnD8c.jpg', 0.1921, 0.0035, 0.5558, 1.00, 1.00, 1.00],
    ['robin', 'Robin', '/w1280/eRZTtxvh0WvtoeR7dI1N3ggYlSW.jpg', 0.0529, 0.0013, 0.4141, 1.00, 1.00, 1.00],
  ] },
  { name: 'Naruto', logo: ['/kaZ99sfclCKWnUgmW7AYrok03Am.png', 3.6], bg: [222, 112, 30], tint: 0, list: [
    ['naruto', 'Naruto', '/w1280/s97mhHJwvpII5A0Cb41DS2h2Tb6.jpg', 0.2252, 0.0100, 0.5497, 1.00, 1.00, 1.00],
    ['sasuke', 'Sasuke', '/w780/aWKGkL8qvgi4l36L65fYWZwYPbL.jpg', 0.1140, 0.0047, 0.7412, 1.00, 1.00, 1.00],
    ['sakura', 'Sakura', '/w1280/jaa9sZMu8p5fZxH6EbF1Bc7hwSX.jpg', 0.3205, 0.0217, 0.5062, 1.00, 1.00, 1.00],
    ['kakashi', 'Kakashi', '/w1280/uzH2C4utUgkhXQ6B8eOiZuJaf1P.jpg', 0.2238, 0.0082, 0.5528, 1.00, 1.00, 1.00],
    ['itachi', 'Itachi', '/w780/yQYU1LX82FTNYKw5xNFeS9lJqCq.jpg', 0.1332, 0.0020, 0.7436, 1.00, 1.00, 1.00],
  ] },
  { name: 'Dragon Ball Z', logo: ['/mD7tpJSS40h82JVsijVGyKDeb7j.png', 2.8], bg: [226, 140, 22], tint: 0, list: [
    ['goku', 'Goku', '/w1920/cmwYcwLnXCuqALS6je5FztTRhu8.jpg', 0.3658, 0.0059, 0.2830, 1.00, 1.00, 1.00],
    ['vegeta', 'Vegeta', '/w1920/cmwYcwLnXCuqALS6je5FztTRhu8.jpg', 0.6959, 0.0029, 0.2742, 1.00, 1.00, 1.00],
    ['gohan', 'Gohan', '/w1280/AlsuEkFt16ohBHiXQNyvJwm2f9g.jpg', 0.3307, 0.0018, 0.5442, 1.00, 1.00, 1.00],
    ['krilin', 'Krilin', '/w1280/xPFWOxv43Mj5WfVRT1UHPAm28jz.jpg', 0.0095, 0.0000, 0.5210, 1.00, 1.00, 1.00],
    ['piccolo', 'Piccolo', '/w1280/9DFR3UQ4JefJ46TcgJTpqhRonBC.jpg', 0.1392, -0.0000, 0.5168, 1.00, 1.00, 1.00],
    ['bulma', 'Bulma', '/original/s21rIVbuU5SlPqS7PW8cl2eiMoU.jpg', 0.2398, 0.0091, 0.5203, 1.00, 1.00, 1.00],
  ] },
  { name: 'Friends', logo: ['/yk1Xj2CdDYtRZfFIDWSvWIXU7WS.png', 2], bg: [112, 76, 176], tint: 3, list: [
    ['rachel', 'Rachel', '/w1280/xSKYAUoOpaHDW9nsIeTqtyJsCZ0.jpg', 0.2705, 0.5375, 0.4050, 1.50, 1.44, 1.34],
    ['monica', 'Monica', '/original/xSKYAUoOpaHDW9nsIeTqtyJsCZ0.jpg', 0.5973, 0.3765, 0.3479, 1.50, 1.50, 1.50],
    ['phoebe', 'Phoebe', '/original/xSKYAUoOpaHDW9nsIeTqtyJsCZ0.jpg', 0.0776, 0.3588, 0.3590, 1.50, 1.44, 1.42],
    ['joey', 'Joey', '/w1920/2P0kfBhSqPGbiFTYHyGLjWVUysR.jpg', 0.2323, -0.0421, 0.3718, 0.85, 0.74, 0.75],
    ['chandler', 'Chandler', '/w1920/v9jXwRkamJyt5ZwoC9eD3c2XHKJ.jpg', 0.2271, -0.0383, 0.3683, 0.78, 0.67, 0.80],
    ['ross', 'Ross', '/w1920/mqhEJWWRLiiSpXR8AxrwkKHoRD.jpg', 0.4942, -0.0868, 0.3586, 0.67, 0.63, 0.63],
  ] },
  { name: 'Stranger Things', logo: ['/uyVM5qGksUzCgwo6UU0UrHex8Oj.png', 3.3], bg: [150, 26, 60], tint: 4, list: [
    ['eleven', 'Eleven', '/w1280/ddVky9kT1BoCvrchMK2DwqSykLB.jpg', 0.2020, -0.0786, 0.6067, 0.79, 0.54, 0.68],
    ['mike', 'Mike', '/w1280/ytAB9RM6PEmMiZpXJmaypHgyoK7.jpg', 0.1342, 0.0238, 0.5491, 0.83, 0.71, 1.00],
    ['dustin', 'Dustin', '/w1280/kJfVYCTqz8hsfCLfFiKSxeBMAgo.jpg', 0.2664, 0.0180, 0.5242, 0.70, 0.59, 0.67],
    ['steve', 'Steve', '/w1280/kggLL9VcFLKVtDf6099uuB4jd8i.jpg', 0.3039, 0.1255, 0.4919, 0.58, 0.55, 0.70],
    ['max', 'Max', '/w1280/ecU1aviuviaXqrggqlT3NmQHKiD.jpg', 0.1937, 0.0969, 0.4870, 0.72, 0.67, 0.96],
    ['hopper', 'Hopper', '/original/nkWwNwbrE2VZvf953MegMvxnQJb.jpg', 0.1231, -0.0370, 0.5796, 0.60, 0.48, 0.62],
  ] },
  { name: 'Game of Thrones', logo: ['/huXYbSsXMKDStsP6EI0crRGG6Oz.png', 3.3, 1], bg: [70, 92, 120], tint: 1, list: [
    ['jon', 'Jon', '/w1280/25HHLKWpNKiy6e7zBhaoysK9hzv.jpg', 0.3374, -0.0498, 0.4508, 1.02, 1.19, 1.50],
    ['daenerys', 'Daenerys', '/w1920/33aRUmXK6m1lZVVhBgaRJfDansX.jpg', 0.3485, 0.0545, 0.2954, 0.81, 0.90, 1.00],
    ['tyrion', 'Tyrion', '/w1280/pu8uCj051VwbyuT0Sa0g4JZN0Ch.jpg', 0.2347, -0.0558, 0.4960, 0.49, 0.65, 0.78],
    ['arya', 'Arya', '/w1920/xl2l1a3kXGxWwZqGDgjowBk4x46.jpg', 0.1746, -0.0315, 0.3197, 0.49, 0.63, 0.78],
    ['sansa', 'Sansa', '/w1920/uj8FrQj1Ep4vhfpY9BmV39LtvLP.jpg', 0.3179, -0.0214, 0.3621, 0.58, 0.81, 1.18],
  ] },
  { name: 'House of the Dragon', logo: ['/sWW8VURTOT0yVLS6Jlxw6BQQUSZ.png', 3.6, 1], bg: [132, 22, 26], tint: 4, list: [
    ['rhaenyra', 'Rhaenyra', '/w1280/uNx4e2iwnHbPMxNPM23ohgN9c6k.jpg', 0.2132, -0.1028, 0.5580, 1.02, 0.77, 0.59],
    ['daemon', 'Daemon', '/w1280/qIkaUTTmkCtwbQIJLloMb0VZXyT.jpg', 0.2271, -0.0129, 0.5222, 0.76, 0.65, 0.57],
    ['alicent', 'Alicent', '/w1280/pXgrMgYDXleD0Y7kCsuSFpG9PHq.jpg', 0.2876, -0.0625, 0.4692, 0.77, 0.66, 0.56],
    ['viserys', 'Viserys', '/w1920/fonHNHEsFx7jHvyGxHKT3qJs3a7.jpg', 0.3334, -0.0640, 0.3263, 0.73, 0.66, 0.67],
    ['aemond', 'Aemond', '/original/pZwpcGYtB1hKieyj3Gvc2w0PDRV.jpg', 0.5599, 0.0334, 0.2498, 0.75, 0.71, 0.69],
    ['corlys', 'Corlys', '/w1280/u7TWkzuKVFw5vn4joOR7lyhlMXE.jpg', 0.2217, -0.0492, 0.5887, 0.85, 0.85, 0.85],
  ] },
  { name: 'Le Labyrinthe', logo: ['/huZtGuHSP9bAy2BjCZ9NkRmByRE.png', 2.9, 1], bg: [58, 104, 72], tint: 2, list: [
    ['newt', 'Newt', '/w1280/o4okXHntgFVZyNdRQYNTpewJh8d.jpg', 0.3160, -0.0722, 0.4743, 1.50, 1.50, 1.50],
    ['thomas', 'Thomas', '/w1280/nSHFuXOx8Rb0JcRdAR6V5K9w4hA.jpg', 0.2123, 0.0000, 0.4111, 1.50, 1.27, 1.08],
    ['teresa', 'Teresa', '/w1280/uIYW7TLDDI28Gjt7LLpArKj517N.jpg', 0.2913, -0.0288, 0.4377, 1.01, 0.99, 0.89],
    ['minho', 'Minho', '/w1280/AtIVcT95p6mTD2kCpvvq6Ghok4v.jpg', 0.1931, 0.0133, 0.4422, 1.15, 1.15, 1.01],
    ['brenda', 'Brenda', '/original/s7dImsNjOFKsI6iZxN863IWWxLh.jpg', 0.1774, -0.0360, 0.5877, 1.09, 0.98, 0.84],
  ] },
  { name: 'Hunger Games', logo: ['/oaFZDMNWOoCWjPwZZssnbbjPW5S.png', 2, 1], bg: [186, 92, 24], tint: 0, list: [
    ['katniss', 'Katniss', '/w1280/sfFRBRaoSyKgS6AB6LiBGa5ooOR.jpg', 0.1674, 0.0430, 0.6548, 1.35, 1.11, 0.92],
    ['peeta', 'Peeta', '/w1280/tuckoMs61UelhrV6yQHfCzK948Y.jpg', 0.2636, -0.0943, 0.4827, 0.95, 1.06, 1.01],
    ['gale', 'Gale', '/w1280/vY90NelTGHMpjSbreE1C4zhtLHc.jpg', 0.3082, -0.0583, 0.4083, 1.31, 1.18, 1.10],
    ['effie', 'Effie', '/w1920/5367QZrphEkAT0vQtzwNFDoAHCQ.jpg', 0.2839, 0.0775, 0.3339, 1.02, 1.05, 1.14],
    ['haymitch', 'Haymitch', '/w1280/yYDSv13VRe82P157bh5gtvM5Txe.jpg', 0.3926, -0.0673, 0.4447, 0.83, 0.98, 1.07],
  ] },
  { name: 'Twilight', logo: ['/7GJfflh9NgdV6NSBISKz5gsHfcY.png', 3.8, 1], bg: [88, 34, 64], tint: 3, list: [
    ['bella', 'Bella', '/w1280/slEvpPLSs7DdHzAkZEqYyd65KnM.jpg', 0.1944, -0.0098, 0.5570, 1.48, 1.50, 1.50],
    ['edward', 'Edward', '/w780/1pAFhMP8Ch3Zof5awljbL3u5wY0.jpg', 0.0267, -0.0058, 0.9686, 0.69, 0.75, 0.81],
    ['jacob', 'Jacob', '/w1920/zTBS2P4oECGLv5riLewvBMeafBM.jpg', 0.3412, -0.0781, 0.3863, 0.74, 0.88, 0.90],
    ['alice', 'Alice', '/w780/zctIFszehtRPBKYp526iMQpFXf.jpg', 0.1716, 0.0054, 0.8010, 0.94, 0.93, 0.98],
    ['carlisle', 'Carlisle', '/w780/9aElTqnyilQh7DSPmNjPK3xnfPn.jpg', 0.1319, -0.0090, 0.8207, 0.86, 0.76, 0.79],
  ] },
  { name: 'Pirates des Caraïbes', logo: ['/tmPlhyFl50eL4OKfrTFXrfq5KIu.png', 3.9, 0, [[0, 0.8, 1, 0.2]]], bg: [18, 104, 122], tint: 5, list: [
    ['jack', 'Jack Sparrow', '/w1280/uMwuUXRK0DzkV6tF5IxruxPssZJ.jpg', 0.2750, 0.0612, 0.5360, 0.52, 0.75, 0.96],
    ['will', 'Will', '/w1280/rMQWO6APD9TT430fl8ArettOHVj.jpg', 0.2000, 0.0728, 0.4289, 0.51, 0.81, 1.02],
    ['elizabeth', 'Elizabeth', '/original/a0LIpvfr5uINjitUtU5fdS5cr0v.jpg', 0.1435, 0.0688, 0.5330, 0.53, 0.79, 1.00],
    ['barbossa', 'Barbossa', '/w780/zZzyApNbtIlc1wQ6n7iFiyEPrEV.jpg', 0.1204, 0.0373, 0.8009, 0.55, 0.77, 0.90],
  ] },
  { name: 'Mercredi', logo: ['/3s2fGjW1l6ELksNps3TBxzeYag9.png', 3, 1], bg: [92, 70, 158], tint: 3, list: [
    ['wednesday', 'Mercredi', '/w780/7p6JEySCeQeJItgAw8hz8V6j8xn.jpg', 0.0236, -0.0480, 0.9265, 0.49, 0.59, 0.67],
    ['enid', 'Enid', '/w1280/dXZnTHnv0wHwFWfTqfhs5A0z7ZO.jpg', 0.3407, -0.0417, 0.4749, 0.66, 1.01, 1.39],
    ['morticia', 'Morticia', '/original/sq6SXGdKsxV7tMyup94TzoNBm8Q.jpg', 0.1136, 0.0998, 0.2939, 1.17, 1.25, 1.41],
    ['gomez', 'Gomez', '/original/sq6SXGdKsxV7tMyup94TzoNBm8Q.jpg', 0.6108, 0.1534, 0.3132, 0.82, 0.93, 1.05],
    ['fester', 'Fétide', '/original/aEmccS7KyFPQMAnuQ2C5sbyn5fc.jpg', 0.5257, 0.0650, 0.2205, 0.63, 0.85, 1.00],
  ] },
  { name: 'The Boys', logo: ['/5xR4n0PW6vDABfvHlN2l9UWKJgB.png', 3.4], bg: [36, 64, 118], tint: 1, list: [
    ['homelander', 'Le Protecteur', '/w1280/lvAJ9fcQNWbpx7anAvSOJjmGvfy.jpg', 0.2686, 0.0558, 0.4586, 0.68, 0.83, 0.93],
    ['butcher', 'Butcher', '/w1920/w8PPAJypy0ukcwfLxTWwecI1Up5.jpg', 0.4485, 0.0290, 0.3858, 0.72, 0.77, 0.83],
    ['hughie', 'Hughie', '/w1280/uFia9W3rDhpXW5WmLqKncCaoTt1.jpg', 0.5143, 0.0177, 0.4252, 1.50, 1.31, 1.28],
    ['starlight', 'Stella', '/w1920/yFW0vte1Q9lWcL57qulJ4BbluxZ.jpg', 0.3555, -0.0254, 0.3302, 1.01, 1.29, 1.30],
    ['kimiko', 'Kimiko', '/w1920/r3iRS2qxxFV0jIRvC0iKvqlvQtP.jpg', 0.4308, -0.0275, 0.3874, 0.66, 0.74, 0.77],
    ['soldierboy', 'Soldier Boy', '/w1920/ru2wiYTsIFg3Jr7teroliXKhlRK.jpg', 0.4932, 0.0363, 0.3446, 0.60, 0.68, 0.74],
  ] },
  { name: 'Vikings', logo: ['/g4t8s34ONUnxLm7AfgOI82t4ozu.png', 3.6, 1], bg: [58, 92, 126], tint: 1, list: [
    ['ragnar', 'Ragnar', '/w1920/new6dK6yNOcXysMvm8KDp7pKqod.jpg', 0.4041, 0.1324, 0.3348, 0.53, 0.68, 0.81],
    ['lagertha', 'Lagertha', '/w1920/gLFgCzZ7odyrLxJeOBgRYuba1aZ.jpg', 0.4647, -0.0016, 0.2935, 1.17, 1.23, 1.16],
    ['bjorn', 'Björn', '/w1280/mwhArS0AWSYKnES2Ne22vWgxl7Z.jpg', 0.4518, -0.0279, 0.4870, 0.90, 1.00, 1.06],
    ['floki', 'Floki', '/original/n3NMOuLsSm9yR0QJWVaupmQ5sha.jpg', 0.3539, -0.0161, 0.2617, 0.72, 0.91, 1.07],
    ['rollo', 'Rollo', '/w1920/iEjjqqFjjenJX1QcRWF9tP432vo.jpg', 0.5899, 0.0195, 0.2737, 0.97, 1.00, 1.28],
  ] },
  { name: 'Breaking Bad', logo: ['/chw44B2VnLha8iiTdyZcIW0ZELC.png', 3.9], bg: [28, 110, 62], tint: 2, list: [
    ['heisenberg', 'Heisenberg', '/original/vksfmM3yPYVPphCCC9BYrahI3KK.jpg', 0.1267, -0.0629, 0.3080, 0.88, 1.39, 1.10],
    ['jesse', 'Jesse', '/w1920/19rhuvssQyoDg7HUHXD2BcmlFL3.jpg', 0.0608, 0.0739, 0.3501, 1.12, 1.46, 1.50],
    ['saul', 'Saul', '/w1280/gcG57V96qWemZYCwfW7osDXl4f2.jpg', 0.5615, 0.0292, 0.4306, 0.72, 0.76, 0.81],
    ['hank', 'Hank', '/w1920/4yyVAkAQhzc5URhJJiy21biH3FJ.jpg', 0.3151, 0.1564, 0.3772, 0.59, 0.70, 0.82],
    ['gus', 'Gus', '/w1920/dBrs0Npmn76g81yel2mjK7mTaOj.jpg', 0.4760, -0.0145, 0.3903, 0.66, 0.66, 0.66],
  ] },
  { name: 'La Casa de Papel', logo: ['/uQQfIhgTyr1teb40y89fcmBlxN4.png', 1.8], bg: [150, 20, 26], tint: 0, list: [
    ['professeur', 'Le Professeur', '/original/vZiLV7dhfMUIIRdtiBRs2YSOPSo.jpg', 0.6351, -0.0305, 0.2437, 0.53, 0.70, 0.77],
    ['tokyo', 'Tokyo', '/original/jIyBqePiwlVRgffw1638t7eucNZ.jpg', 0.6561, -0.0095, 0.2382, 0.85, 1.03, 1.11],
    ['nairobi', 'Nairobi', '/original/dYaCUVOn0E37Noc1KwRbh0GwT5g.jpg', 0.5436, -0.0640, 0.2610, 0.91, 1.18, 1.28],
    ['berlin', 'Berlin', '/original/v077IMJdikUGxN4U9BoJo3kmsmJ.jpg', 0.6575, -0.0350, 0.2369, 0.88, 1.10, 1.18],
    ['denver', 'Denver', '/original/fafoNBKJHsBo5waoaLInMuMFbh1.jpg', 0.6257, -0.0281, 0.2372, 0.87, 1.03, 1.15],
  ] },
  { name: 'Squid Game', logo: ['/lifhjTPgcScJaEA6SpWJUKNJ1kt.png', 3.8], bg: [232, 70, 128], tint: 4, list: [
    ['gihun', 'Gi-hun', '/w1280/pYAYIJKgB9scHF1DOyNjCiGNBjh.jpg', 0.2326, -0.0604, 0.5137, 0.75, 0.93, 1.18],
    ['saebyeok', 'Sae-byeok', '/original/9JQiWtaN4z1Zx1j7beHtrDnFQr2.jpg', 0.5876, 0.0188, 0.2339, 0.86, 0.64, 0.66],
    ['sangwoo', 'Sang-woo', '/w1280/wVhzqcpiCDcgwwloS7T1Mr6UtXA.jpg', 0.0217, -0.1371, 0.5039, 0.63, 0.70, 0.77],
    ['ilnam', 'Il-nam', '/original/u3ue1wGa0SCvtW2cxkAUalQMHvV.jpg', 0.2226, 0.0745, 0.2326, 1.50, 1.18, 1.07],
    ['frontman', 'L’Agent', '/w780/quQIpNazuhM7rTGL31xNZleZY2G.jpg', 0.0229, 0.0804, 0.9014, 0.52, 0.70, 0.97],
  ] },
  { name: 'Bridgerton', logo: ['/bNWjCKZJTDKce8fuyRHSQ3B78ph.png', 1.7, 1], bg: [92, 136, 196], tint: 1, list: [
    ['daphne', 'Daphne', '/w1280/4MaXhVPRwuA7SI3EBcbrV5DGMYb.jpg', 0.4570, 0.2316, 0.4701, 1.50, 1.50, 1.50],
    ['simon', 'Simon', '/w1280/6b9jh75r5AGxtZMIkZEh8UP6AYp.jpg', 0.3653, 0.0000, 0.4228, 0.50, 0.64, 0.64],
    ['anthony', 'Anthony', '/w1280/3K2ItNIt21HHev05rYC6KhusHVn.jpg', 0.3120, 0.1265, 0.4083, 1.48, 1.18, 1.29],
    ['kate', 'Kate', '/original/91tOeFaBhalJA2nEMEYiyvYbyNj.jpg', 0.3672, 0.1270, 0.3452, 0.57, 0.63, 0.64],
    ['penelope', 'Penelope', '/w1280/bVnds3LKot6KJDrE5x62OjGfXA.jpg', 0.2847, 0.1771, 0.4249, 1.40, 1.18, 1.26],
    ['colin', 'Colin', '/w1280/3K2ItNIt21HHev05rYC6KhusHVn.jpg', 0.0508, 0.1260, 0.4163, 1.50, 1.23, 1.31],
  ] },
  { name: 'Sex Education', logo: ['/giHehxoTuynaEzlsLiDFdNns9Jz.png', 1.9, 1], bg: [222, 96, 70], tint: 0, list: [
    ['otis', 'Otis', '/w780/4QAeOx982ZXIJeekiYPdZOvIUiQ.jpg', 0.0097, 0.0125, 0.9196, 1.50, 1.34, 1.45],
    ['maeve', 'Maeve', '/original/yNM5P1eXdXgOPOovn0VkWqZ2Ufc.jpg', -0.1169, -0.0466, 0.9826, 1.50, 1.39, 1.42],
    ['eric', 'Eric', '/original/AnG0fJy6u3C4IWoAALnnDkAB58O.jpg', -0.0305, -0.0050, 0.9706, 1.00, 1.00, 1.00],
    ['aimee', 'Aimee', '/w780/nLr8PbS6be5jkHubfZFNIpPwC2D.jpg', 0.0285, -0.0231, 0.8631, 1.50, 1.50, 1.50],
    ['adam', 'Adam', '/original/2gVNlnloJf9RVZPPtSAApHQa8NS.jpg', 0.0695, -0.0227, 0.9985, 1.50, 1.50, 1.50],
  ] },
].map((g) => ({ name: g.name, logo: g.logo, list: g.list.map(([id, name, src, x, y, s, r, v, b]) => ({ id, name, src, x, y, s, light: [r, v, b], bg: g.bg, c: g.tint })) }));
const TMDB = 'https://image.tmdb.org/t/p';
// À augmenter dès qu'un cadrage, une lumière, un fond ou un détourage change : les images déjà composées sont refaites.
const V = 3;
const SIZE = 512; // net sur un écran 4K
const find = (id) => { for (const g of AVATARS) for (const x of g.list) if (x.id === id) return x; return null; };
// Images génériques : livrées toutes faites avec l'application.
const own = (id) => { for (const g of GENERIC) for (const x of g.list) if (x.id === id) return x; return null; };
// Image déjà prête, sans attendre (celles des profils) ; vide sinon.
const ready = {};
const kept = () => { const o = kv.get('avs', null); return o && o.v === V ? o.l : {}; };
export const avatarUrl = (id) => (id && own(id) ? `./avg/${id}.webp` : id && find(id) && (ready[id] || kept()[id])) || '';
export const avatarTint = (id) => { const x = own(id) || find(id); return x ? x.c : null; };

const pending = {};
export function avatarLoad(id) {
  if (own(id)) return Promise.resolve(avatarUrl(id));
  const x = find(id);
  if (!x) return Promise.resolve('');
  return pending[id] || (pending[id] = make(x).then((u) => { delete pending[id]; ready[id] = u; return u; }, () => { delete pending[id]; return ''; }));
}
const image = (src, cors) => new Promise((ok, no) => { const i = new Image(); if (cors) i.crossOrigin = 'anonymous'; i.onload = () => ok(i); i.onerror = no; i.src = src; });
async function make(x) {
  const had = avatarUrl(x.id) || await idbGet(`av${V}:` + x.id);
  if (had) return had;
  const [im, shape] = await Promise.all([image(TMDB + x.src, true), image(`./av/${x.id}.webp?${V}`)]);
  const c = document.createElement('canvas'), w = im.naturalWidth, h = im.naturalHeight, a = x.s * w;
  c.width = c.height = SIZE;
  const g = c.getContext('2d');
  g.drawImage(im, x.x * w, x.y * h, a, a, 0, 0, SIZE, SIZE);
  // Même lumière pour tous les visages d'une licence.
  const px = g.getImageData(0, 0, SIZE, SIZE), d = px.data;
  const lut = x.light.map((e) => { const t = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) t[i] = 255 * Math.pow(i / 255, e); return t; });
  for (let i = 0; i < d.length; i += 4) { d[i] = lut[0][d[i]]; d[i + 1] = lut[1][d[i + 1]]; d[i + 2] = lut[2][d[i + 2]]; }
  g.putImageData(px, 0, 0);
  // Bord net : le contour du détourage garde un reste de l'ancien décor. Dessous, on étale les couleurs du personnage lui-même (son coeur, réduit puis agrandi).
  const layer = (n) => { const e = document.createElement('canvas'); e.width = e.height = n; return [e, e.getContext('2d')]; };
  const cut = (src, n) => { const [e, t] = layer(SIZE); t.drawImage(src, 0, 0); t.globalCompositeOperation = 'destination-in'; while (n--) t.drawImage(shape, 0, 0, SIZE, SIZE); return e; };
  const sharp = cut(c, 1), small = {};
  for (let n = SIZE / 2, from = cut(c, 4); n >= 16; n /= 2) { const [e, t] = layer(n); t.drawImage(from, 0, 0, n, n); from = small[n] = e; }
  g.clearRect(0, 0, SIZE, SIZE);
  [16, 64].forEach((n) => { for (let i = 0; i < 4; i++) g.drawImage(small[n], 0, 0, SIZE, SIZE); });
  g.drawImage(sharp, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  g.drawImage(shape, 0, 0, SIZE, SIZE);
  g.globalCompositeOperation = 'destination-over';
  const f = g.createRadialGradient(SIZE * 0.5, SIZE * 0.38, 0, SIZE * 0.5, SIZE * 0.38, SIZE * 0.8);
  f.addColorStop(0, `rgb(${x.bg.map((v) => Math.min(255, Math.round(v * 1.25 + 25)))})`);
  f.addColorStop(1, `rgb(${x.bg.map((v) => Math.round(v * 0.55))})`);
  g.fillStyle = f;
  g.fillRect(0, 0, SIZE, SIZE);
  const u = c.toDataURL('image/jpeg', 0.92);
  idbSet(`av${V}:` + x.id, u);
  return u;
}
// Logo d'une licence, prêt à afficher (vide sans réseau : son nom prend la place).
export async function logoLoad(g) {
  const [src, , white, cuts] = g.logo, id = `avl${V}:` + src, had = await idbGet(id);
  if (had) return had;
  let im;
  try { im = await image(TMDB + '/w500' + src, true); } catch { return ''; }
  const c = document.createElement('canvas'), w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, t = c.getContext('2d');
  t.drawImage(im, 0, 0);
  (cuts || []).forEach(([x, y, a, b]) => t.clearRect(x * w, y * h, a * w, b * h));
  if (white) { t.globalCompositeOperation = 'source-in'; t.fillStyle = '#fff'; t.fillRect(0, 0, w, h); }
  const u = c.toDataURL('image/png');
  idbSet(id, u);
  return u;
}
// Garde à portée immédiate les seules images portées par un profil.
let turn = Promise.resolve();
export const avatarKeep = (ids) => (turn = turn.then(async () => {
  const l = {};
  for (const id of ids) if (id && !l[id] && !own(id)) { const u = avatarUrl(id) || await avatarLoad(id); if (u) l[id] = u; }
  kv.set('avs', { v: V, l });
}).catch(() => {}));
