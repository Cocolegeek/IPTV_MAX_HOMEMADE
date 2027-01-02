-- Interface du lecteur Potimarron TV (mpv) : barre façon YouTube, panneau « Audio et sous-titres », vitesse, format de l'image.
-- Script maison, sans aucune dépendance : il remplace l'interface de base de mpv (--osc=no).
-- Options : --script-opts=potimarron-live=yes|no (direct : la barre est le programme en cours),
--           potimarron-autonext=yes|no (série : enchaîne seul l'épisode suivant ; sinon la carte « Épisode suivant » attend un clic),
--           potimarron-marks = repères exacts de TheIntroDB, « début intro:fin intro:début résumé:fin résumé:début générique » (secondes, -1 = absent) par élément, séparés par « | ».
--           potimarron-skipil / skipis / skipcr = durée et début de l'intro, avance du générique de fin, appris pour la série (0 ou -1 = pas encore).
local mp = require 'mp'
local options = require 'mp.options'
local utils = require 'mp.utils'

local o = { inside = false, live = false, autonext = true, skipil = 0, skipis = -1, skipcr = 0, marks = '' }
options.read_options(o, 'potimarron')

local ov = mp.create_osd_overlay('ass-events')
local RED, WHITE, DARK = 'EE1C25', 'FFFFFF', '12141B'
local FONT = 'Segoe UI'

local S = {
  W = 1280, H = 720, s = 1,
  visible = true, last = 0, shown = false,
  mx = -1, my = -1, drag = nil, vdrag = false,
  menu = nil, idx = 0, count = 1,
  hud = nil, flash = nil, vol_until = 0,
  pause = false, pos = 0, dur = nil, buf = nil, vol = 100, mute = false, fs = false, speed = 1,
  cache_pause = false, core_idle = false, loading = false, loaded = false,
  aid = 'auto', sid = 'auto', title = '', aspect = 1,
  regions = {}, seek_sent = 0, click = nil, dbl = 0,
  titles = {}, next_manual = -1, np_at = -1, intro_done = -1, skip_last = nil, seeking = false,
  base = 0, total = 0, typed = '', -- direct : place de la liste reçue dans la liste complète, numéro en cours de saisie
  plots = {}, pcts = {}, pics = {}, -- résumé de chaque épisode, et s'il a une vignette
  heads = {}, epis = {}, -- nom de la série et « S1 : E2 « titre » » de chaque élément de la liste
  vlabels = nil, vcur = 0, -- qualités de la chaîne en cours (HD, Full HD, 4K…)
}

local function now() return mp.get_time() end
local function clamp(v, a, b) return math.max(a, math.min(b, v)) end
local function f1(n) return string.format('%.1f', n) end

-- Windows, lecteur posé dans la fenêtre de l'application (`inside`) : Windows range une fenêtre enfant sous celles qui existent déjà, donc sous la page ;
-- on la fait passer devant. Recommencé quand la taille change, au cas où la page aurait recréé les siennes.
if o.inside and mp.get_property('platform') == 'windows' then
  local ok, ffi = pcall(require, 'ffi')
  if ok then
    ffi.cdef 'int SetWindowPos(void *w, void *after, int x, int y, int cx, int cy, unsigned int flags); int EnableWindow(void *w, int on);'
    local user32 = ffi.load('user32')
    local function front()
      local id = mp.get_property_native('window-id')
      if not id then return end
      local w = ffi.cast('void *', ffi.cast('intptr_t', id))
      user32.EnableWindow(w, 1) -- mpv se rend inerte dans la fenêtre d'un autre : sans cela, ni clic ni survol
      user32.SetWindowPos(w, nil, 0, 0, 0, 0, 0x4013) -- sans bouger, sans changer la taille, sans prendre le clavier, sans attendre
    end
    for _, p in ipairs({ 'window-id', 'osd-width', 'osd-height', 'fullscreen' }) do mp.observe_property(p, 'native', front) end
  else mp.msg.warn('lecteur intégré : ffi absent') end
end

-- ---------- primitives ASS ----------
local out
local function E(s) out[#out + 1] = s end
local function c3(hex) return hex:sub(5, 6) .. hex:sub(3, 4) .. hex:sub(1, 2) end
local function a2(op) return string.format('%02X', clamp(math.floor((1 - (op or 1)) * 255 + 0.5), 0, 255)) end
local function join(t)
  for i, v in ipairs(t) do if type(v) == 'number' then t[i] = f1(v) end end
  return table.concat(t, ' ')
end
local function fill(path, color, op)
  E(string.format('{\\an7\\pos(0,0)\\bord0\\shad0\\1c&H%s&\\1a&H%s&\\p1}%s', c3(color), a2(op), path))
end
local function stroke(path, color, op, w)
  E(string.format('{\\an7\\pos(0,0)\\shad0\\1a&HFF&\\bord%s\\3c&H%s&\\3a&H%s&\\p1}%s', f1(w), c3(color), a2(op), path))
end
-- Forme pleine aux angles arrondis : remplissage + contour de même couleur (la jointure ronde du contour arrondit les pointes).
local function solid(path, color, op, w)
  E(string.format('{\\an7\\pos(0,0)\\shad0\\bord%s\\1c&H%s&\\3c&H%s&\\1a&H%s&\\3a&H%s&\\p1}%s', f1(w), c3(color), c3(color), a2(op), a2(op), path))
end
-- Chemin écrit dans une grille 24 × 24 (M, L, C, H, V, séparés par des espaces), centré en (cx, cy) et mis à l'échelle z / 22.
local function P(cx, cy, z, d, open)
  local u, t, segs, px, py = z / 22, {}, {}, 0, 0
  for w in d:gmatch('%S+') do t[#t + 1] = w end
  local sx, sy
  local function X(v) return cx + (v - 12) * u end
  local function Y(v) return cy + (v - 12) * u end
  local i = 1
  while i <= #t do
    local c = t[i]; i = i + 1
    if c == 'M' then px, py = tonumber(t[i]), tonumber(t[i + 1]); sx, sy = px, py; i = i + 2
    elseif c == 'L' or c == 'H' or c == 'V' then
      local nx, ny
      if c == 'L' then nx, ny = tonumber(t[i]), tonumber(t[i + 1]); i = i + 2
      elseif c == 'H' then nx, ny = tonumber(t[i]), py; i = i + 1
      else nx, ny = px, tonumber(t[i]); i = i + 1 end
      segs[#segs + 1] = { 'l', px, py, nx, ny }; px, py = nx, ny
    elseif c == 'C' then
      local v = {}
      for k = 0, 5 do v[k + 1] = tonumber(t[i + k]) end
      segs[#segs + 1] = { 'b', px, py, v[1], v[2], v[3], v[4], v[5], v[6] }; px, py = v[5], v[6]; i = i + 6
    end
  end
  local o_ = { 'm', X(sx), Y(sy) }
  for _, g in ipairs(segs) do
    if g[1] == 'l' then o_[#o_ + 1] = 'l'; o_[#o_ + 1] = X(g[4]); o_[#o_ + 1] = Y(g[5])
    else o_[#o_ + 1] = 'b'; for k = 4, 8, 2 do o_[#o_ + 1] = X(g[k]); o_[#o_ + 1] = Y(g[k + 1]) end end
  end
  -- Trait ouvert : libass referme tout contour ; on repasse donc par le même chemin à l'envers (surface nulle), le contour donne un trait aux bouts ronds.
  if open then
    for k = #segs, 1, -1 do
      local g = segs[k]
      if g[1] == 'l' then o_[#o_ + 1] = 'l'; o_[#o_ + 1] = X(g[2]); o_[#o_ + 1] = Y(g[3])
      else o_[#o_ + 1] = 'b'; o_[#o_ + 1] = X(g[6]); o_[#o_ + 1] = Y(g[7]); o_[#o_ + 1] = X(g[4]); o_[#o_ + 1] = Y(g[5]); o_[#o_ + 1] = X(g[2]); o_[#o_ + 1] = Y(g[3]) end
    end
  end
  return join(o_)
end
local function rect(x1, y1, x2, y2) return join({ 'm', x1, y1, 'l', x2, y1, x2, y2, x1, y2 }) end
local function rrect(x1, y1, x2, y2, r)
  r = math.max(0, math.min(r, (x2 - x1) / 2, (y2 - y1) / 2))
  local k = r * (1 - 0.5523) -- coins vraiment circulaires (pastilles rondes)
  return join({ 'm', x1 + r, y1, 'l', x2 - r, y1, 'b', x2 - k, y1, x2, y1 + k, x2, y1 + r, 'l', x2, y2 - r, 'b', x2, y2 - k, x2 - k, y2, x2 - r, y2,
    'l', x1 + r, y2, 'b', x1 + k, y2, x1, y2 - k, x1, y2 - r, 'l', x1, y1 + r, 'b', x1, y1 + k, x1 + k, y1, x1 + r, y1 })
end
local function circ(cx, cy, r, ccw)
  local k = 0.5523 * r
  if ccw then
    return join({ 'm', cx - r, cy, 'b', cx - r, cy + k, cx - k, cy + r, cx, cy + r, 'b', cx + k, cy + r, cx + r, cy + k, cx + r, cy,
      'b', cx + r, cy - k, cx + k, cy - r, cx, cy - r, 'b', cx - k, cy - r, cx - r, cy - k, cx - r, cy })
  end
  return join({ 'm', cx - r, cy, 'b', cx - r, cy - k, cx - k, cy - r, cx, cy - r, 'b', cx + k, cy - r, cx + r, cy - k, cx + r, cy,
    'b', cx + r, cy + k, cx + k, cy + r, cx, cy + r, 'b', cx - k, cy + r, cx - r, cy + k, cx - r, cy })
end
local function poly(pts)
  local t = { 'm', pts[1], pts[2], 'l' }
  for i = 3, #pts do t[#t + 1] = pts[i] end
  return join(t)
end
local function esc(str)
  return (tostring(str):gsub('\\', '\\\239\187\191'):gsub('{', '\\{'):gsub('}', '\\}'):gsub('\n', ' '))
end
local function text(str, x, y, size, color, op, an, bold, clip)
  E(string.format('{\\an%d\\pos(%s,%s)\\fn%s\\fs%s\\b%d\\bord0\\shad0\\1c&H%s&\\1a&H%s&\\q2%s}%s', an or 7, f1(x), f1(y), FONT, f1(size), bold and 1 or 0,
    c3(color or WHITE), a2(op), clip and string.format('\\clip(%d,%d,%d,%d)', clip[1], clip[2], clip[3], clip[4]) or '', esc(str)))
end

-- ---------- zones cliquables ----------
local function region(x1, y1, x2, y2, fn, tag, extra)
  S.regions[#S.regions + 1] = { x1 = x1, y1 = y1, x2 = x2, y2 = y2, fn = fn, tag = tag, extra = extra }
end
local function over(x1, y1, x2, y2) return S.mx >= x1 and S.mx <= x2 and S.my >= y1 and S.my <= y2 end
local function hit()
  for i = #S.regions, 1, -1 do
    local r = S.regions[i]
    if over(r.x1, r.y1, r.x2, r.y2) then return r end
  end
end

-- ---------- icônes (centre cx, cy, taille z) ----------
local ICON = {}
-- Icônes « trait arrondi » (style moderne) : épaisseur 2 sur une grille 24 × 24.
local function sw(z, k) return z / 22 * (k or 2) * 0.58 end -- \bord compte de chaque côté du trait : épaisseur réelle = 2 × bord
function ICON.play(cx, cy, z, c, op)
  solid(P(cx, cy, z, 'M 8.2 5.8 L 8.2 18.2 L 18.8 12 L 8.2 5.8'), c, op, sw(z, 2.2))
end
function ICON.pause(cx, cy, z, c, op)
  local u = z / 22
  fill(rrect(cx - 5.4 * u, cy - 6.6 * u, cx - 1.6 * u, cy + 6.6 * u, 1.9 * u), c, op)
  fill(rrect(cx + 1.6 * u, cy - 6.6 * u, cx + 5.4 * u, cy + 6.6 * u, 1.9 * u), c, op)
end
function ICON.next(cx, cy, z, c, op)
  local u = z / 22
  solid(P(cx, cy, z, 'M 6.8 6.6 L 6.8 17.4 L 15.2 12 L 6.8 6.6'), c, op, sw(z, 2))
  fill(rrect(cx + 5.6 * u, cy - 6.1 * u, cx + 8.2 * u, cy + 6.1 * u, 1.3 * u), c, op)
end
function ICON.prev(cx, cy, z, c, op)
  local u = z / 22
  solid(P(cx, cy, z, 'M 17.2 6.6 L 17.2 17.4 L 8.8 12 L 17.2 6.6'), c, op, sw(z, 2))
  fill(rrect(cx - 8.2 * u, cy - 6.1 * u, cx - 5.6 * u, cy + 6.1 * u, 1.3 * u), c, op)
end
function ICON.back(cx, cy, z, c, op)
  stroke(P(cx, cy, z, 'M 14.6 5.6 L 8.2 12 L 14.6 18.4', true), c, op, sw(z, 2.3))
end
function ICON.chev(cx, cy, z, c, op)
  stroke(P(cx, cy, z, 'M 9.4 5.6 L 15.8 12 L 9.4 18.4', true), c, op, sw(z, 2.3))
end
function ICON.check(cx, cy, z, c, op)
  stroke(P(cx, cy, z, 'M 5 12.6 L 9.8 17.2 L 19 7.2', true), c, op, sw(z, 2.4))
end
function ICON.volume(cx, cy, z, c, op, level, muted)
  solid(P(cx, cy, z, 'M 4.6 9.6 L 8 9.6 L 12.2 5.8 L 12.2 18.2 L 8 14.4 L 4.6 14.4 L 4.6 9.6'), c, op, sw(z, 1.6))
  if muted or level <= 0 then
    stroke(P(cx, cy, z, 'M 16 9.4 L 21 14.6', true), c, op, sw(z, 2))
    stroke(P(cx, cy, z, 'M 21 9.4 L 16 14.6', true), c, op, sw(z, 2))
    return
  end
  stroke(P(cx, cy, z, 'M 15.9 9.2 C 17.4 10.7 17.4 13.3 15.9 14.8', true), c, op, sw(z, 2))
  if level > 40 then stroke(P(cx, cy, z, 'M 18.7 6.3 C 21.7 9.3 21.7 14.7 18.7 17.7', true), c, op, sw(z, 2)) end
end
function ICON.cc(cx, cy, z, c, op, on)
  stroke(rrect(cx - z * 0.46, cy - z * 0.32, cx + z * 0.46, cy + z * 0.32, z * 0.12), c, op, z * 0.09)
  local function half(x)
    stroke(join({ 'm', x + z * 0.15, cy - z * 0.11, 'b', x + z * 0.05, cy - z * 0.17, x - z * 0.15, cy - z * 0.15, x - z * 0.15, cy, 'b', x - z * 0.15, cy + z * 0.15, x + z * 0.05, cy + z * 0.17, x + z * 0.15, cy + z * 0.11 }), c, op, z * 0.075)
  end
  half(cx - z * 0.17)
  half(cx + z * 0.19)
  if on then fill(rect(cx - z * 0.46, cy + z * 0.46, cx + z * 0.46, cy + z * 0.54), RED, 1) end
end
function ICON.globe(cx, cy, z, c, op)
  local r = z * 0.42
  stroke(circ(cx, cy, r), c, op, z * 0.085)
  stroke(join({ 'm', cx, cy - r, 'b', cx + r * 0.55, cy - r * 0.55, cx + r * 0.55, cy + r * 0.55, cx, cy + r, 'b', cx - r * 0.55, cy + r * 0.55, cx - r * 0.55, cy - r * 0.55, cx, cy - r }), c, op, z * 0.07)
  fill(rect(cx - r, cy - z * 0.035, cx + r, cy + z * 0.035), c, op)
end
-- Roue crantée en contour : dents arrondies (profil lissé) et moyeu rond.
function ICON.gear(cx, cy, z, c, op)
  local u, n, pts = z / 22, 8, {}
  for i = 0, 119 do
    local a = i / 120 * 2 * math.pi
    local r
    local k = math.cos(n * a)
    local sq = (math.exp(2.6 * k) - math.exp(-2.6 * k)) / (math.exp(2.6 * k) + math.exp(-2.6 * k))
    r = (8.3 + 1.3 * sq / 0.9890) * u
    pts[#pts + 1] = (i == 0 and 'm' or 'l'); pts[#pts + 1] = cx + math.cos(a) * r; pts[#pts + 1] = cy + math.sin(a) * r
  end
  pts[#pts + 1] = 'l'; pts[#pts + 1] = pts[2]; pts[#pts + 1] = pts[3]
  stroke(join(pts), c, op, sw(z, 1.9))
  stroke(circ(cx, cy, 3.2 * u), c, op, sw(z, 1.9))
end
-- Audio et sous-titres : bulle pleine avec deux rangées de tirets (comme sur Netflix).
function ICON.cc(cx, cy, z, c, op)
  fill(rrect(cx - 9.4 * z / 22, cy - 8.2 * z / 22, cx + 9.4 * z / 22, cy + 5.6 * z / 22, 2.4 * z / 22), c, op)
  fill(P(cx, cy, z, 'M 5.4 5.2 L 5.4 10.6 L 10.6 5.2 Z'), c, op)
  stroke(P(cx, cy, z, 'M 6 8 L 10.2 8', true), '000000', 0.8, sw(z, 1.9))
  stroke(P(cx, cy, z, 'M 12 8 L 14.8 8', true), '000000', 0.8, sw(z, 1.9))
  stroke(P(cx, cy, z, 'M 6 11.4 L 8.6 11.4', true), '000000', 0.8, sw(z, 1.9))
  stroke(P(cx, cy, z, 'M 10.4 11.4 L 18 11.4', true), '000000', 0.8, sw(z, 1.9))
end
function ICON.fullscreen(cx, cy, z, c, op, a1, exit)
  local w = sw(z, 2.2)
  if exit then
    stroke(P(cx, cy, z, 'M 9 3.8 L 9 6.6 C 9 7.9 7.9 9 6.6 9 L 3.8 9', true), c, op, w)
    stroke(P(cx, cy, z, 'M 15 3.8 L 15 6.6 C 15 7.9 16.1 9 17.4 9 L 20.2 9', true), c, op, w)
    stroke(P(cx, cy, z, 'M 9 20.2 L 9 17.4 C 9 16.1 7.9 15 6.6 15 L 3.8 15', true), c, op, w)
    stroke(P(cx, cy, z, 'M 15 20.2 L 15 17.4 C 15 16.1 16.1 15 17.4 15 L 20.2 15', true), c, op, w)
  else
    stroke(P(cx, cy, z, 'M 3.8 9 L 3.8 6.6 C 3.8 5.1 5.1 3.8 6.6 3.8 L 9 3.8', true), c, op, w)
    stroke(P(cx, cy, z, 'M 15 3.8 L 17.4 3.8 C 18.9 3.8 20.2 5.1 20.2 6.6 L 20.2 9', true), c, op, w)
    stroke(P(cx, cy, z, 'M 3.8 15 L 3.8 17.4 C 3.8 18.9 5.1 20.2 6.6 20.2 L 9 20.2', true), c, op, w)
    stroke(P(cx, cy, z, 'M 20.2 15 L 20.2 17.4 C 20.2 18.9 18.9 20.2 17.4 20.2 L 15 20.2', true), c, op, w)
  end
end
function ICON.list(cx, cy, z, c, op)
  local w = sw(z, 2.2)
  for _, y in ipairs({ 6.6, 12, 17.4 }) do
    stroke(P(cx, cy, z, 'M 9.4 ' .. y .. ' L 20 ' .. y, true), c, op, w)
    stroke(P(cx, cy, z, 'M 4.4 ' .. y .. ' L 4.5 ' .. y, true), c, op, w)
  end
end
-- Format de l'image : écran avec deux chevrons (comme sur YouTube).
function ICON.aspect(cx, cy, z, c, op)
  local u = z / 22
  stroke(rrect(cx - 9.2 * u, cy - 6.4 * u, cx + 9.2 * u, cy + 6.4 * u, 2.6 * u), c, op, sw(z, 2))
  stroke(P(cx, cy, z, 'M 9.3 9.4 L 6.7 12 L 9.3 14.6', true), c, op, sw(z, 2))
  stroke(P(cx, cy, z, 'M 14.7 9.4 L 17.3 12 L 14.7 14.6', true), c, op, sw(z, 2))
end
-- Reculer de 10 s : flèche circulaire (pointe en haut, vers la gauche) avec « 10 » au centre.
function ICON.replay(cx, cy, z, c, op)
  stroke(P(cx, cy, z, 'M 5.6 7.4 C 3.8 10 3.8 14 6 16.8 C 8.4 19.8 12.8 20.6 16 18.6 C 19.4 16.4 20.6 12 18.6 8.6 C 17.2 6.2 14.6 5 12 5', true), c, op, sw(z, 2))
  stroke(P(cx, cy, z, 'M 15.2 2.2 L 12 5 L 15.2 7.8', true), c, op, sw(z, 2))
  text('10', cx, cy + z * 0.04, z * 0.36, c, op, 5, true)
end
function ICON.dots(cx, cy, z, c, op) for i = -1, 1 do fill(circ(cx + i * z * 0.3, cy, z * 0.08), c, op) end end

-- ---------- données du lecteur ----------
local function fmt(t)
  if not t or t < 0 then t = 0 end
  t = math.floor(t)
  local h, m, s = math.floor(t / 3600), math.floor(t / 60) % 60, t % 60
  if h > 0 then return string.format('%d:%02d:%02d', h, m, s) end
  return string.format('%d:%02d', m, s)
end
local LANG = { fra = 'Français', fre = 'Français', fr = 'Français', eng = 'Anglais', en = 'Anglais', spa = 'Espagnol', es = 'Espagnol', deu = 'Allemand', ger = 'Allemand', de = 'Allemand',
  ita = 'Italien', it = 'Italien', por = 'Portugais', pt = 'Portugais', jpn = 'Japonais', ja = 'Japonais', kor = 'Coréen', ko = 'Coréen', zho = 'Chinois', chi = 'Chinois', zh = 'Chinois',
  rus = 'Russe', ru = 'Russe', ara = 'Arabe', ar = 'Arabe', tur = 'Turc', tr = 'Turc', hin = 'Hindi', hi = 'Hindi', nld = 'Néerlandais', dut = 'Néerlandais', nl = 'Néerlandais',
  swe = 'Suédois', sv = 'Suédois', pol = 'Polonais', pl = 'Polonais', und = 'Langue inconnue' }
local function tracks(kind)
  local list, r = mp.get_property_native('track-list') or {}, {}
  for _, t in ipairs(list) do if t.type == kind then r[#r + 1] = t end end
  return r
end
local function lang_name(t, i)
  return LANG[(t.lang or ''):lower()] or (t.lang and t.lang ~= '' and t.lang) or ('Piste ' .. i)
end
local CODEC = { subrip = 'SRT', srt = 'SRT', ass = 'ASS', ssa = 'SSA', webvtt = 'WebVTT', mov_text = 'Texte', hdmv_pgs_subtitle = 'Image (PGS)', dvd_subtitle = 'Image (DVD)', dvb_subtitle = 'Image (DVB)',
  ac3 = 'Dolby Digital', eac3 = 'Dolby Digital+', truehd = 'Dolby TrueHD', dts = 'DTS', aac = 'AAC', mp3 = 'MP3', opus = 'Opus', flac = 'FLAC', vorbis = 'Vorbis' }
-- Seconde ligne d'une piste : titre éventuel, format, canaux (audio) ou « forcés », « malentendants » (sous-titres).
local function track_detail(t)
  local p = {}
  if t.title and t.title ~= '' and t.title:lower() ~= (t.lang or ''):lower() and not LANG[t.title:lower()] then p[#p + 1] = t.title end
  if t.type == 'audio' then
    local ch = t['demux-channel-count']
    if ch == 6 then p[#p + 1] = '5.1' elseif ch == 8 then p[#p + 1] = '7.1' elseif ch == 2 then p[#p + 1] = 'Stéréo' elseif ch == 1 then p[#p + 1] = 'Mono' end
  else
    if t.forced then p[#p + 1] = 'Forcés' end
    if t['hearing-impaired'] then p[#p + 1] = 'Pour malentendants' end
    if t.external then p[#p + 1] = 'Fichier externe' end
  end
  if t.codec and t.codec ~= '' then p[#p + 1] = CODEC[t.codec:lower()] or t.codec:upper() end
  return table.concat(p, ' · ')
end
local function current_track(kind)
  for i, t in ipairs(tracks(kind)) do
    if t.selected then
      if kind == 'sub' and mp.get_property_bool('sub-visibility') == false then break end
      return lang_name(t, i)
    end
  end
  return kind == 'sub' and 'Désactivés' or 'Automatique'
end
local ASPECTS = {
  { 'Ajusté', function() mp.set_property('video-aspect-override', '-1'); mp.set_property('panscan', '0') end },
  { 'Remplir l’écran', function() mp.set_property('video-aspect-override', '-1'); mp.set_property('panscan', '1') end },
  { '16:9', function() mp.set_property('panscan', '0'); mp.set_property('video-aspect-override', '16:9') end },
  { '4:3', function() mp.set_property('panscan', '0'); mp.set_property('video-aspect-override', '4:3') end },
  { '2,35:1', function() mp.set_property('panscan', '0'); mp.set_property('video-aspect-override', '2.35:1') end },
}

-- ---------- messages ----------
local function hud(kind, txt, x, secs)
  S.hud = { kind = kind, text = txt, x = x or 0.5, at = now(), till = now() + (secs or 1.1) }
end
local redraw
local function activity() S.last = now(); S.visible = true end

-- ---------- menus ----------
local function close_menu() S.menu = nil; if redraw then redraw() end end
local function menu_back()
  if S.menu and S.menu.seasons then S.menu.items[S.menu.sel].fn()
  elseif S.menu and S.menu.parent then S.menu = S.menu.parent; if redraw then redraw() end else close_menu() end
end
local function open_menu(title, items, parent, sel)
  S.menu = { title = title, items = items, parent = parent, sel = sel or 1, scroll = 0 }
  activity(); redraw()
end
local function round1(v) return math.floor(v * 10 + (v >= 0 and 0.5 or -0.5)) / 10 end
local function sub_delay_label(v) return (string.format('%+.1f s', v):gsub('%.', ',')) end
local function sub_delay(d, quiet)
  local v = round1((mp.get_property_number('sub-delay') or 0) + d)
  mp.set_property_number('sub-delay', v)
  if not quiet and not (S.menu and S.menu.kind == 'langs') then hud('text', 'Décalage des sous-titres : ' .. sub_delay_label(v), 0.5, 1.4) end
  redraw()
end
-- Panneau « Audio et sous-titres » façon télévision Netflix : un panneau à droite, « Sous-titres » puis « Audio » dans une seule liste,
-- coche blanche sur le choix actuel, contour blanc sur la ligne sélectionnée. Un choix s'applique tout de suite et le panneau reste ouvert.
-- Deux panneaux : « Audio et sous-titres » (pistes seulement, bouton à bulle) et « Réglages » (roue : qualité de l'image, sous-titres activés / désactivés).
local function langs_rows(m)
  local rows = {}
  if m.mode == 'set' then
    if m.q and #m.q > 1 then
      rows[#rows + 1] = { head = S.vfilm and 'Version du film' or 'Qualité de l’image' }
      for i, it in ipairs(m.q) do rows[#rows + 1] = { c = 3, i = i, it = it } end
    end
    if m.subs then
      rows[#rows + 1] = { head = 'Sous-titres' }
      for i, it in ipairs(m.t) do rows[#rows + 1] = { c = 4, i = i, it = it } end
    end
  else
    if m.subs then
      rows[#rows + 1] = { head = 'Sous-titres' }
      for i, it in ipairs(m.s) do rows[#rows + 1] = { c = 2, i = i, it = it } end
    end
    if #m.a > 0 then
      rows[#rows + 1] = { head = 'Audio' }
      for i, it in ipairs(m.a) do rows[#rows + 1] = { c = 1, i = i, it = it } end
    end
  end
  if m.mode ~= 'set' and m.subs and not m.s[1].check then
    rows[#rows + 1] = { head = 'Décalage des sous-titres : ' .. sub_delay_label(mp.get_property_number('sub-delay') or 0) }
    rows[#rows + 1] = { c = 5, i = 1, it = { label = 'Plus tôt' } }
    rows[#rows + 1] = { c = 5, i = 2, it = { label = 'Plus tard' } }
  end
  if #rows == 0 then rows[#rows + 1] = { none = 'Aucun réglage pour ce flux' } end
  m.rows = rows
end
local function selectable(row) return row and row.it end
-- Un seul panneau de réglages, façon Netflix : Qualité (chaînes), Sous-titres, Audio. Pas de sous-menus, pas de texte superflu :
-- la seconde ligne d'une piste (format, canaux) n'apparaît que pour distinguer deux pistes de même nom.
local function open_langs(col, parent, mode)
  local au, su = {}, { { label = 'Désactivés', detail = '', check = true } }
  local visible = mp.get_property_bool('sub-visibility') ~= false
  local function has(t, re) return t.title and t.title:lower():find(re) ~= nil end
  -- Pas de doublons : une seule ligne par langue (et par genre pour les sous-titres : normaux, forcés, malentendants).
  -- Audio : la piste la plus riche (canaux) de chaque langue, l'audiodescription seulement s'il n'y a rien d'autre dans la langue.
  -- Sous-titres : « malentendants » seulement s'il n'y a pas de sous-titres normaux dans la langue. La coche va à la ligne qui regroupe la piste active.
  local groups, order = {}, {}
  local function add(key, it, rank)
    local g = groups[key]
    if not g then g = { it = it, rank = rank }; groups[key] = g; order[#order + 1] = key
    elseif rank > g.rank then it.check = it.check or g.it.check; g.it = it; g.rank = rank
    else g.it.check = g.it.check or it.check end
    return g
  end
  local desc = {}
  for i, t in ipairs(tracks('audio')) do
    local lang = lang_name(t, i)
    local ad = t['visual-impaired'] or has(t, 'descript') or has(t, 'audiodesc') or has(t, 'commentaire') or has(t, 'commentary')
    local it = { label = lang, detail = '', check = t.selected, id = t.id }
    if ad then desc[#desc + 1] = { lang = lang, it = it } else add('a' .. lang, it, t['demux-channel-count'] or 0) end
  end
  for _, d in ipairs(desc) do
    if not groups['a' .. d.lang] then add('a' .. d.lang, d.it, 0); d.it.label = d.lang .. ' (audiodescription)' else groups['a' .. d.lang].it.check = groups['a' .. d.lang].it.check or d.it.check end
  end
  for _, k in ipairs(order) do au[#au + 1] = groups[k].it end
  -- Sous-titres : chaque piste a sa ligne (plusieurs pistes de la même langue ne sont plus fusionnées : une seule fonctionne parfois bien).
  -- Deuxième ligne : titre, format, « forcés », « malentendants » ; deux pistes identiques en tout point sont numérotées.
  local seen = {}
  for i, t in ipairs(tracks('sub')) do
    local lang = lang_name(t, i)
    local kind = (t.forced or has(t, 'forc')) and 'f' or (t['hearing-impaired'] or has(t, 'sdh') or has(t, '%f[%w]cc%f[%W]') or has(t, 'malentend') or has(t, 'hearing') or has(t, 'sourd')) and 'h' or 'n'
    local suffix = kind == 'f' and ' (forcés)' or kind == 'h' and ' (malentendants)' or ''
    local label, detail = lang .. suffix, track_detail(t)
    local key = label .. '|' .. detail
    seen[key] = (seen[key] or 0) + 1
    if seen[key] > 1 then detail = detail .. (detail ~= '' and ' · ' or '') .. 'n° ' .. seen[key] end
    local on = t.selected and visible
    su[#su + 1] = { label = label, detail = detail, check = on, id = t.id }
    if on then su[1].check = false end
  end
  local q
  if o.live and S.vlabels and #S.vlabels > 1 then
    q = {}
    for i, label in ipairs(S.vlabels) do q[#q + 1] = { label = label, detail = '', check = (i - 1) == S.vcur } end
  end
  local on_now = visible and mp.get_property('sid') ~= 'no' and mp.get_property('sid') ~= nil
  local tg = { { label = 'Activés', detail = '', check = on_now }, { label = 'Désactivés', detail = '', check = not on_now } }
  local m = { kind = 'langs', mode = mode or 'av', title = (mode == 'set') and 'Réglages' or 'Audio et sous-titres', parent = parent, a = au, s = su, t = tg, q = q, subs = #su > 1, top = 1, cur = 1, follow = true }
  langs_rows(m)
  -- curseur sur le choix actuel de la liste demandée (sous-titres si on vient de « S », sinon audio)
  local want = (col == 2 and m.subs) and 2 or 1
  for r, row in ipairs(m.rows) do if row.it and row.c == want and row.it.check then m.cur = r end end
  if not selectable(m.rows[m.cur]) or m.rows[m.cur].head then for r, row in ipairs(m.rows) do if selectable(row) then m.cur = r; break end end end
  S.menu = m
  activity(); redraw()
end
local function langs_pick(m, c, i)
  if c == 5 then sub_delay(i == 1 and -0.5 or 0.5); langs_rows(m); return end
  local list = c == 1 and m.a or c == 2 and m.s or c == 4 and m.t or m.q
  local it = list[i]
  if not it then return end
  if c == 3 then
    close_menu()
    if (i - 1) ~= S.vcur then mp.commandv('script-message', 'flux-quality', tostring(i - 1)) end
    return
  elseif c == 4 then
    -- sous-titres activés / désactivés : à l'activation, la première piste est prise si aucune n'est choisie
    if i == 1 then
      mp.set_property('sub-visibility', 'yes')
      local sid = mp.get_property('sid')
      if sid == 'no' or sid == nil then
        local t1 = tracks('sub')[1]
        if t1 then mp.set_property('sid', tostring(t1.id)) end
      end
    else
      mp.set_property('sub-visibility', 'no')
    end
  elseif c == 1 then
    if it.id then mp.set_property('aid', tostring(it.id)) end
  elseif it.id then
    mp.set_property('sid', tostring(it.id)); mp.set_property('sub-visibility', 'yes')
  else
    mp.set_property('sid', 'no')
  end
  for _, x in ipairs(list) do x.check = (x == it) end
  langs_rows(m)
  for r, row in ipairs(m.rows) do if row.c == c and row.i == i then m.cur = r end end
end
-- Ligne sélectionnable suivante ou précédente (les titres de section et « aucune piste » sont sautés).
local function langs_step(m, d)
  local r = m.cur
  repeat r = r + d until r < 1 or r > #m.rows or selectable(m.rows[r])
  if m.rows[r] and selectable(m.rows[r]) then m.cur = r; m.follow = true end
  redraw()
end
local function sub_scale(d)
  local v = clamp(round1((mp.get_property_number('sub-scale') or 1) + d), 0.5, 2.5)
  mp.set_property_number('sub-scale', v)
  redraw()
end
local function goto_index(i, resume) mp.commandv('script-message', 'flux-goto', tostring(i), resume and 'resume' or '') end
local function ep_title(i) return S.titles[i + 1] or ('Épisode ' .. (i + 1)) end
-- Série : panneau avec vignettes. Une saison à la fois ; au-delà d'une saison, son titre ouvre la liste des saisons.
local function season_of(i) return (S.epis[i + 1] or ''):match('^S(%d+) : E') end
local function seasons()
  local order, map = {}, {}
  for i = 0, S.count - 1 do
    local sn = season_of(i)
    if sn then
      if not map[sn] then map[sn] = {}; order[#order + 1] = sn end
      table.insert(map[sn], i)
    end
  end
  return order, map
end
local show_eps, show_seasons
local function set_eps(m, dir)
  m.kind, m.scroll, m.dir, m.since = 'eps', 0, dir or 0, now()
  S.menu = m
  activity(); redraw()
end
function show_eps(season, dir)
  local order, map = seasons()
  local list = map[season]
  if not list then return end
  local items, sel = {}, 1
  for _, i in ipairs(list) do
    local en, rest = (S.epis[i + 1] or ''):match('^S%d+ : E(%d+)(.*)$')
    local name = rest and rest:match('« (.+) »')
    items[#items + 1] = { label = ep_title(i), idx = i, num = en, title = name or ('Épisode ' .. en), sub = (i == S.idx and 'En cours · ' or '') .. 'Saison ' .. season .. ' · Épisode ' .. en, plot = S.plots[i + 1] or '', pct = S.pcts[i + 1] or 0,
      fn = function() close_menu(); if i ~= S.idx then goto_index(i, true) end end } -- un épisode entamé reprend où il s'est arrêté
    if i == S.idx then sel = #items end
  end
  local many = #order > 1
  set_eps({ title = many and 'Saison ' .. season or 'Épisodes', items = items, sel = sel, season = season, many = many }, dir)
end
function show_seasons(season)
  local order, map = seasons()
  local items, sel, playing = {}, 1, season_of(S.idx)
  for _, sn in ipairs(order) do
    local list, sum, pic = map[sn], 0, nil
    for _, i in ipairs(list) do sum = sum + (S.pcts[i + 1] or 0); if not pic and S.pics[i + 1] then pic = i end end
    local count = #list .. (#list > 1 and ' épisodes' or ' épisode')
    items[#items + 1] = { label = 'Saison ' .. sn, idx = pic or list[1], num = sn, title = 'Saison ' .. sn, sub = (sn == playing and 'En cours · ' or '') .. count, plot = '',
      pct = sum == 0 and 0 or math.max(1, math.floor(sum / #list)), fn = function() show_eps(sn, 1) end }
    if sn == season then sel = #items end
  end
  set_eps({ title = 'Saisons', items = items, sel = sel, season = season, seasons = true }, -1)
end
local function open_episodes(parent)
  if not o.live and season_of(S.idx) then show_eps(season_of(S.idx)); return end
  local items = {}
  for i = 0, S.count - 1 do
    local at = i
    items[#items + 1] = { label = ep_title(i), check = i == S.idx, fn = function() close_menu(); if at ~= S.idx then goto_index(at, true) end end }
  end
  open_menu(o.live and 'Chaînes' or 'Épisodes', items, parent, S.idx + 1)
  if o.live then S.menu.kind = 'chans' end
end
-- Chaîne en plusieurs qualités : on change seulement de flux, la chaîne reste la même (l'application recharge l'adresse).
local function has_qualities() return o.live and S.vlabels and #S.vlabels > 1 end
-- Direct sans choix de qualité : la roue ouvre les pistes, jamais un panneau vide.
local function toggle_menu() if S.menu then close_menu() else open_langs(1, nil, (o.live and not has_qualities()) and 'av' or 'set') end end
local function toggle_av() if S.menu then close_menu() else open_langs(1, nil, 'av') end end

-- ---------- actions ----------
local function toggle_pause() mp.commandv('cycle', 'pause') end
-- Direct différé : mpv garde en mémoire (cache) ce qui est passé et ce qui arrive pendant une pause ; on recule et on avance dans ce cache,
-- et « Revenir au direct » saute à la fin du cache.
local function live_range()
  local st = mp.get_property_native('demuxer-cache-state')
  local rs = st and st['seekable-ranges']
  return rs and rs[#rs] or nil
end
-- Heure réelle (secondes Unix) de l'image affichée : départ du replay + position, ou heure actuelle moins le retard sur le direct.
-- L'application (desktop/mpv.js) fournit le programme en cours (flux-epg), le replay du serveur (flux-replay) et s'il existe pour cette chaîne (flux-arch).
S.replay, S.arch, S.win, S.progs = 0, false, nil, {}
local function behind_s() return (S.replay or 0) > 0 and 0 or math.max(0, (S.lag or 0) - (S.lag_base or 0)) end
local function wall_now()
  if (S.replay or 0) > 0 then return S.replay + (S.pos or 0) end
  return os.time() - behind_s()
end
local function behind() return o.live and ((S.replay or 0) > 0 or behind_s() > 4) end
-- Fenêtre de la barre : le programme en cours ; sans programme, la dernière heure si la chaîne a un replay.
local function programme()
  local t = os.time()
  if S.win and S.win.start <= t and S.win['end'] > t then return S.win end
  local w = S.progs[S.idx + 1] -- en attendant la réponse du serveur : ce que l'application savait déjà
  if w and w.start <= t and w['end'] > t then return w end
  return nil
end
local function live_window()
  local t = os.time()
  local w = programme()
  if w then return w end
  if S.arch then return { start = t - 3600, ['end'] = t } end
  return nil
end
local function go_live()
  if (S.replay or 0) > 0 then
    mp.commandv('script-message', 'flux-live-back')
  else
    local r = live_range()
    if r then mp.commandv('seek', tostring(r['end'] - 0.5), 'absolute') end
  end
  mp.set_property_bool('pause', false)
  S.lag_base = nil
  activity(); redraw()
end
-- Aller à l'heure T : dans la mémoire du lecteur si possible, sinon replay du serveur ; T proche de maintenant = retour au direct.
local function seek_wall(T, back) -- back : on recule (-10 s depuis le direct ne doit pas ramener au direct)
  if not back and T >= os.time() - 12 then return go_live() end
  local r, pos = live_range(), S.pos
  if r and pos then
    local target = pos + (T - wall_now())
    if target >= r.start + 1 and target <= r['end'] - 0.5 then
      mp.commandv('seek', tostring(target), 'absolute')
      activity(); redraw()
      return
    end
  end
  if S.arch then
    mp.commandv('script-message', 'flux-replay-at', tostring(math.floor(T)))
    hud('text', 'Replay…', 0.5, 2)
  else
    hud('text', 'Cette chaîne n’a pas de replay', 0.5, 2.4)
  end
  activity(); redraw()
end
local function seek_live(d)
  if not S.pos then return end
  local t = wall_now() + d
  hud('seek', (d > 0 and '+' or '−') .. math.abs(d) .. ' s', d > 0 and 0.78 or 0.22, 0.7)
  seek_wall(t, d < 0)
end
local function span(n) -- durée lisible : « 45 s », « 2 min 30 s », « 1 h 05 »
  n = math.abs(n)
  if n < 60 then return n .. ' s' end
  if n < 3600 then local m, r = math.floor(n / 60), n % 60; return m .. ' min' .. (r > 0 and (' ' .. r .. ' s') or '') end
  return math.floor(n / 3600) .. ' h ' .. string.format('%02d', math.floor(n % 3600 / 60))
end
local function seek_rel(d, total)
  if o.live then return seek_live(d) end
  if not mp.get_property_bool('seekable') then return end
  mp.commandv('seek', tostring(d), 'relative')
  local t = total or d -- touche maintenue : le total depuis le début de l'appui
  hud('seek', (t > 0 and '+' or '−') .. span(t), t > 0 and 0.78 or 0.22, 0.7)
  activity(); redraw()
end
local function add_volume(d)
  mp.commandv('add', 'volume', tostring(d))
  S.vol_until = now() + 1.6
  activity(); redraw()
end
-- Curseur de volume vertical (posé au-dessus du bouton) : haut = 100, bas = 0 ; ne déplace rien dans la barre.
local function set_volume_y(y, y1, y2)
  mp.set_property_number('volume', math.floor(clamp((y2 - y) / (y2 - y1), 0, 1) * 100 + 0.5))
  S.vol_until = now() + 1.6
end
-- Juste après un relâchement sur la barre, la position lue met un instant à rejoindre la cible : on affiche la cible (pas de saut en arrière).
local function shown_pos()
  local z = S.settle
  if z then
    if now() - z.at > 1.5 or (S.pos and math.abs(S.pos - z.t) < 1.5) then S.settle = nil else return z.t end
  end
  return S.pos
end
local function seek_to_x(x, bx1, bx2, exact)
  if o.live then
    local w = live_window()
    if not w then return end
    local off = clamp((x - bx1) / (bx2 - bx1), 0, 1) * (w['end'] - w.start)
    S.drag = off
    if exact then S.drag = nil; seek_wall(w.start + off) end
    return
  end
  if not S.dur then return end
  local t = clamp((x - bx1) / (bx2 - bx1), 0, 1) * S.dur
  S.drag = t
  if exact or now() - S.seek_sent > 0.12 then
    S.seek_sent = now()
    mp.commandv('seek', tostring(t), exact and 'absolute+exact' or 'absolute+keyframes')
  end
end
-- Format de l'image : un clic passe au suivant (Ajusté, Remplir, 16:9, 4:3, 2,35:1), le nom s'affiche un instant, sans fenêtre.
local function cycle_aspect()
  local n = S.aspect % #ASPECTS + 1
  S.aspect = n
  ASPECTS[n][2]()
  hud('text', ASPECTS[n][1], 0.5, 1.3)
  activity(); redraw()
end
local function toggle_fs() mp.commandv('cycle', 'fullscreen') end
local function channel(step) mp.commandv('script-message', step > 0 and 'flux-next' or 'flux-prev') end

-- ---------- dessin ----------
local function gradient(y1, y2, dark_at_top, maxop)
  local n = 26
  local top, h = math.floor(y1), math.ceil(y2 - y1)
  for i = 0, n - 1 do
    local k = dark_at_top and (1 - (i + 0.5) / n) or ((i + 0.5) / n)
    local ya, yb = top + math.floor(h * i / n), top + math.floor(h * (i + 1) / n)
    fill(rect(0, ya, S.W, yb), '000000', maxop * k ^ 1.6)
  end
end

local function button(cx, cy, size, icon, fn, tag, a1, a2_)
  local r = size / 2
  local hov = over(cx - r, cy - r, cx + r, cy + r)
  if hov then fill(circ(cx, cy, r), WHITE, 0.17) end
  ICON[icon](cx, cy, size * 0.6, WHITE, 1, a1, a2_)
  region(cx - r, cy - r, cx + r, cy + r, fn, tag)
end

-- ---------- commandes façon Netflix : films, séries et direct, même mise en page ----------
local function text_w(str, size) return (select(2, tostring(str):gsub('[^\128-\191]', '')) * 0.5 + 0.3) * size end

-- Texte coupé proprement (« … ») à une largeur donnée.
local function fit(str, size, width)
  if text_w(str, size) <= width then return str end
  local out, n, max = '', 0, math.max(1, math.floor((width / size - 0.3) / 0.5) - 1)
  for ch in tostring(str):gmatch('[%z\1-\127\194-\244][\128-\191]*') do
    if n >= max then break end
    out = out .. ch; n = n + 1
  end
  return (out:gsub('[%s,:%-]+$', '')) .. '…'
end
-- Majuscules, lettres accentuées comprises (string.upper ne connaît que l'ASCII).
local function upper(str) return (string.upper(str):gsub('\195([\160-\190])', function(c) return c == '\183' and '\195\183' or '\195' .. string.char(c:byte() - 32) end)) end

local function is_fr(lang) lang = (lang or ''):lower(); return lang == 'fr' or lang == 'fra' or lang == 'fre' end
local function sub_is_on() return mp.get_property_bool('sub-visibility') ~= false and (mp.get_property('sid') or 'no') ~= 'no' end
-- Meilleure piste de sous-titres d'une langue : texte (lisible partout) avant image, ni forcés ni malentendants, titre sans « forced » ou « commentaire ».
local TEXT_SUB = { subrip = 1, srt = 1, ass = 1, ssa = 1, webvtt = 1, mov_text = 1, text = 1 }
local function sub_score(t)
  local title = (t.title or ''):lower()
  local sc = 0
  if TEXT_SUB[(t.codec or ''):lower()] then sc = sc + 8 end
  if not t.forced and not title:find('forc') then sc = sc + 4 end
  if not t['hearing-impaired'] and not title:find('sdh') and not title:find('malentend') then sc = sc + 2 end
  if not title:find('comment') then sc = sc + 1 end
  return sc
end
local function best_sub(match)
  local best
  for _, t in ipairs(tracks('sub')) do
    if match(t) and (not best or sub_score(t) > sub_score(best)) then best = t end
  end
  return best
end
-- Choix rapides : une entrée par langue d'audio, avec ou sans sous-titres français, le français en premier.
local function av_options()
  local subs_on = sub_is_on()
  local ntext = #tracks('sub')
  local frsub = best_sub(function(t) return is_fr(t.lang) and not t.forced and not (t.title or ''):lower():find('forc') end)
  local seen, list, n = {}, {}, 0
  for i, t in ipairs(tracks('audio')) do
    n = n + 1
    local key = (t.lang and t.lang ~= '' and t.lang ~= 'und') and t.lang:lower():sub(1, 2) or ('#' .. i)
    if is_fr(t.lang) then key = 'fr' end
    local e = seen[key]
    if not e then e = { t = t, i = i, fr = key == 'fr' }; seen[key] = e; list[#list + 1] = e
    elseif t.selected and not e.t.selected then e.t, e.i = t, i end
  end
  table.sort(list, function(a, b) if a.fr ~= b.fr then return a.fr end return a.i < b.i end)
  local opts = {}
  for _, e in ipairs(list) do
    local name = lang_name(e.t, e.i)
    opts[#opts + 1] = { label = name, aid = e.t.id, active = e.t.selected and not subs_on }
    if not e.fr and frsub then opts[#opts + 1] = { label = name .. ' + sous-titres', aid = e.t.id, sid = frsub.id, active = e.t.selected and subs_on } end
  end
  return opts, (n > 1 or ntext > 0)
end
local function av_apply(op)
  mp.set_property('aid', tostring(op.aid))
  if op.sid then mp.set_property('sid', tostring(op.sid)); mp.set_property('sub-visibility', 'yes')
  else mp.set_property('sid', 'no') end
end

local learn_early -- définie plus bas (repères du générique)
local function draw_top()
  local s, W = S.s, S.W
  gradient(0, 170 * s, true, 0.62)
  local m, sz = 48 * s, 58 * s
  local cy = 62 * s
  local label
  local function ib(i, icon, fn, tag, name)
    local cx = m + sz / 2 + (i - 1) * (sz + 12 * s)
    fill(circ(cx, cy, sz / 2), '000000', 0.45)
    if over(cx - sz / 2, cy - sz / 2, cx + sz / 2, cy + sz / 2) then label = name end
    button(cx, cy, sz, icon, fn, tag)
  end
  ib(1, 'back', function() mp.commandv('quit') end, 'back', 'Retour')
  if o.live then
    -- direct : chaîne précédente, suivante, puis -10 s, présent seulement si la chaîne permet de reculer (en dernier : rien ne se décale)
    local n = 2
    if S.count > 1 then
      ib(2, 'prev', function() channel(-1) end, 'prev', 'Chaîne précédente')
      ib(3, 'next', function() channel(1) end, 'next', 'Chaîne suivante')
      n = 4
    end
    if S.lag or S.arch then ib(n, 'replay', function() seek_rel(-10) end, 'rew10', 'Reculer de 10 s') end
  else ib(2, 'replay', function() seek_rel(-10) end, 'rew10', 'Reculer de 10 s') end
  if not o.live and S.count > 1 and S.idx < S.count - 1 then ib(3, 'next', function() learn_early(); channel(1) end, 'nextep', 'Épisode suivant') end
  text(upper(label or 'Options'), m + 6 * s, cy + sz / 2 + 22 * s, 17 * s, WHITE, 0.85, 4, true)
  -- titre à droite : la série (ou le film) puis « S1 : E2 « titre » »
  local head = S.heads[S.idx + 1] or ''
  local epi = S.epis[S.idx + 1] or ''
  if o.live then local w = programme(); epi = w and w.title or '' end -- direct : le programme en cours sous le nom de la chaîne
  local title = head ~= '' and head or (S.title ~= '' and S.title or mp.get_property('media-title') or '')
  local x = W - m
  local clip = { (o.live and 4 or 3) * (m + sz), 0, W, 170 * s }
  local room = (x - clip[1]) * 0.94
  title, epi = fit(title, 36 * s, room), fit(epi, 25 * s, room)
  text(title, x, cy - (epi ~= '' and 14 or 0) * s, 34 * s, WHITE, 1, 6, true, clip)
  if epi ~= '' then text(epi, x, cy + 24 * s, 25 * s, WHITE, 0.85, 6, false, clip) end
end

local function draw_bottom()
  local s, W, H = S.s, S.W, S.H
  gradient(H - 260 * s, H, false, 0.72)
  local m = 48 * s
  local by = H - 138 * s
  local psz = 80 * s
  -- ligne 1 : lecture / pause · temps écoulé · barre rouge · temps restant
  fill(circ(m + psz / 2, by, psz / 2), '000000', 0.45)
  button(m + psz / 2, by, psz, S.pause and 'play' or 'pause', toggle_pause, 'pp')
  local fsz = 23 * s
  local tx = m + psz + 20 * s
  local live, win = o.live, o.live and live_window() or nil
  local dur = S.dur or 0
  local pos = S.drag or shown_pos() or 0
  local bx1, bx2 = tx + 96 * s, W - m - 96 * s
  if live then
    -- direct : la barre est le programme en cours, entre ses deux heures ; sans programme, elle est pleine et ne recule qu'avec le retard
    if win then
      dur = win['end'] - win.start; pos = S.drag or (wall_now() - win.start)
      text(os.date('%H:%M', win.start), tx, by, fsz, WHITE, 1, 4, true)
      text(os.date('%H:%M', win['end']), W - m, by, fsz, WHITE, 1, 6, false)
    else dur, pos, bx1, bx2 = 300, 300 - behind_s(), tx, W - m end
  else text(fmt(pos), tx, by, fsz, WHITE, 1, 4, false) end
  local hover = (not live or win) and over(bx1 - 10 * s, by - 24 * s, bx2 + 10 * s, by + 24 * s) or S.drag ~= nil
  local th = (hover and 9 or 6) * s
  local frac = dur > 0 and clamp(pos / dur, 0, 1) or 0
  fill(rrect(bx1, by - th / 2, bx2, by + th / 2, th / 2), WHITE, 0.28)
  if live then fill(rrect(bx1, by - th / 2, bx1 + (bx2 - bx1) * (win and clamp((os.time() - win.start) / dur, 0, 1) or 1), by + th / 2, th / 2), WHITE, 0.42) -- jusqu'à maintenant
  elseif S.buf and dur > 0 then fill(rrect(bx1, by - th / 2, bx1 + (bx2 - bx1) * clamp(S.buf / dur, 0, 1), by + th / 2, th / 2), WHITE, 0.42) end
  if frac > 0 then fill(rrect(bx1, by - th / 2, bx1 + (bx2 - bx1) * frac, by + th / 2, th / 2), RED, 1) end
  fill(circ(bx1 + (bx2 - bx1) * frac, by, (hover and 12 or 9) * s), RED, 1)
  if not live then text(fmt(math.max(0, dur - pos)), W - m, by, fsz, WHITE, 1, 6, false) end
  if hover then
    local px0 = S.drag and (bx1 + (bx2 - bx1) * frac) or S.mx
    local tf = clamp((px0 - bx1) / (bx2 - bx1), 0, 1)
    local tt = fmt(tf * dur)
    if live then local at = math.floor(win.start + tf * dur); tt = at >= os.time() - 12 and 'Direct' or os.date('%H:%M', at) end
    local w = text_w(tt, 21 * s) + 28 * s
    local px = clamp(px0, bx1 + w / 2, bx2 - w / 2)
    fill(rrect(px - w / 2, by - 76 * s, px + w / 2, by - 36 * s, 10 * s), '000000', 0.78)
    text(tt, px, by - 56 * s, 21 * s, WHITE, 1, 5, true)
  end
  if not live or win then region(bx1 - 10 * s, by - 24 * s, bx2 + 10 * s, by + 24 * s, nil, 'seek', { x1 = bx1, x2 = bx2 }) end

  -- ligne 2 : choix de langue en pastilles · épisodes ... volume · image · réglages · plein écran
  local cy, h = H - 52 * s, 52 * s
  local function pill_btn(x, label, active, fn, tag)
    local fs = 20 * s
    local w = text_w(label, fs) + 40 * s + (active and 28 * s or 0)
    fill(rrect(x, cy - h / 2, x + w, cy + h / 2, h / 2), active and WHITE or '000000', active and 0.92 or 0.45)
    if over(x, cy - h / 2, x + w, cy + h / 2) then fill(rrect(x, cy - h / 2, x + w, cy + h / 2, h / 2), active and '000000' or WHITE, active and 0.1 or 0.2) end
    local lx = x + 20 * s
    if active then ICON.check(lx + 10 * s, cy, 24 * s, DARK, 1); lx = lx + 28 * s end
    text(label, lx, cy, fs, active and DARK or WHITE, 1, 4, true)
    region(x, cy - h / 2, x + w, cy + h / 2, fn, tag)
    return x + w + 14 * s
  end
  -- côté droit d'abord (sa largeur limite la rangée de gauche)
  local rx = W - m
  local size = 52 * s
  local function round(icon, fn, tag, a1, a2_)
    fill(circ(rx - size / 2, cy, size / 2), '000000', 0.45)
    button(rx - size / 2, cy, size, icon, fn, tag, a1, a2_)
    local c = rx - size / 2
    rx = rx - size - 10 * s
    return c
  end
  round('fullscreen', toggle_fs, 'fs', nil, S.fs)
  round('gear', toggle_menu, 'gear')
  round('aspect', cycle_aspect, 'aspect')
  local vl = S.mute and 0 or S.vol
  local vx = round('volume', function() mp.commandv('cycle', 'mute') end, 'mute', vl, S.mute)
  local vh, vtop = 160 * s, cy - h / 2 - 10 * s - 160 * s
  local on_btn = over(vx - size / 2 - 4 * s, cy - size / 2 - 4 * s, vx + size / 2 + 4 * s, cy + size / 2 + 4 * s)
  local on_zone = over(vx - size / 2 - 4 * s, vtop - 6 * s, vx + size / 2 + 4 * s, cy + size / 2)
  local vopen = on_btn or (S.vopen and on_zone) or S.vdrag or now() < S.vol_until
  S.vopen = vopen
  if vopen then
    local pw = size
    fill(rrect(vx - pw / 2, vtop, vx + pw / 2, vtop + vh, pw / 2), '000000', 0.6)
    local vy1, vy2 = vtop + 20 * s, vtop + vh - 20 * s
    local pct = clamp(vl / 100, 0, 1)
    fill(rrect(vx - 2.5 * s, vy1, vx + 2.5 * s, vy2, 2.5 * s), WHITE, 0.3)
    fill(rrect(vx - 2.5 * s, vy2 - (vy2 - vy1) * pct, vx + 2.5 * s, vy2, 2.5 * s), WHITE, 1)
    fill(circ(vx, vy2 - (vy2 - vy1) * pct, 8 * s), WHITE, 1)
    region(vx - pw / 2, vtop, vx + pw / 2, vtop + vh, nil, 'vol', { y1 = vy1, y2 = vy2 })
  end
  if S.count > 1 and not live then round('list', function() open_episodes(nil) end, 'eps') end
  local limit = rx - 8 * s
  local x = m + psz + 20 * s
  if live then
    -- première pastille, de largeur fixe : « En direct » (repère) ou « Revenir au direct » (bouton) ; puis la liste des chaînes
    local w = 210 * s
    fill(rrect(x, cy - h / 2, x + w, cy + h / 2, h / 2), '000000', 0.45)
    if behind() then
      if over(x, cy - h / 2, x + w, cy + h / 2) then fill(rrect(x, cy - h / 2, x + w, cy + h / 2, h / 2), WHITE, 0.2) end
      text('Revenir au direct', x + w / 2, cy, 20 * s, WHITE, 1, 5, true)
      region(x, cy - h / 2, x + w, cy + h / 2, go_live, 'golive')
    else
      fill(circ(x + 52 * s, cy, 5.5 * s), RED, 1)
      text('En direct', x + 70 * s, cy, 20 * s, WHITE, 1, 4, true)
      region(x, cy - h / 2, x + w, cy + h / 2, nil, 'live')
    end
    x = x + w + 14 * s
    if S.count > 1 then x = pill_btn(x, 'Chaînes', false, function() open_episodes(nil) end, 'eps') end
  end
  local opts, has_av = av_options()
  local other = live and #opts < 2 and 'Audio et sous-titres' or 'Autres…'
  local other_w = text_w(other, 20 * s) + 40 * s
  if has_av then
    if #opts > 1 then
      for i = 1, math.min(live and 2 or 3, #opts) do
        local o_ = opts[i]
        -- « Autres… » garde sa place : une pastille de langue ne s'ajoute que s'il en reste après elle
        if x + text_w(o_.label, 20 * s) + 40 * s + (o_.active and 28 * s or 0) + 14 * s + other_w > limit then break end
        x = pill_btn(x, o_.label, o_.active, function() av_apply(o_) end, 'av' .. i)
      end
    end
    if x + other_w <= limit then x = pill_btn(x, other, false, toggle_av, 'cc') end
  end
end

local function draw_center()
  local s, W, H = S.s, S.W, S.H
  local t = now()
  if S.flash then
    local k = (t - S.flash.at) / 0.55
    if k >= 1 then S.flash = nil else
      local r = (44 + 26 * k) * s
      fill(circ(W / 2, H / 2, r), '000000', 0.55 * (1 - k))
      ICON[S.flash.icon](W / 2, H / 2, 46 * s * (1 + 0.5 * k), WHITE, 1 - k)
    end
  end
  -- Chargement / mise en mémoire : anneau fin, comète lumineuse qui tourne, lecture qui respire. N'apparaît qu'après 0,25 s
  -- (pas de clignotement pour une micro-coupure), en fondu, et s'efface en fondu.
  local busy = S.loading or S.cache_pause or (S.loaded and S.core_idle and not S.pause)
  local k = 0
  if busy then
    if not S.busy_at then S.busy_at = t; S.out_at = nil end
    k = clamp((t - S.busy_at - 0.25) / 0.4, 0, 1)
    S.spin_peak = k
  elseif S.busy_at then
    S.busy_at = nil; S.out_at = t
  end
  if not busy and S.out_at then
    local f = 1 - (t - S.out_at) / 0.28
    if f <= 0 then S.out_at = nil else k = math.min(S.spin_peak or 0, f) end
  end
  if k > 0 then
    local ease = k * k * (3 - 2 * k)
    local cx, cy, R, th = W / 2, H / 2, 31 * s, 3 * s
    fill(circ(cx, cy, 70 * s), '000000', 0.30 * ease)
    fill(circ(cx, cy, 52 * s), '000000', 0.34 * ease)
    -- piste
    local function arc(a0, a1, op)
      local n = math.max(2, math.ceil((a1 - a0) / 0.12))
      local pts = {}
      for i = 0, n do local a = a0 + (a1 - a0) * i / n; pts[#pts + 1] = cx + math.cos(a) * (R + th / 2); pts[#pts + 1] = cy + math.sin(a) * (R + th / 2) end
      for i = n, 0, -1 do local a = a0 + (a1 - a0) * i / n; pts[#pts + 1] = cx + math.cos(a) * (R - th / 2); pts[#pts + 1] = cy + math.sin(a) * (R - th / 2) end
      fill(poly(pts), WHITE, op)
    end
    arc(0, 2 * math.pi, 0.13 * ease)
    -- comète : vitesse légèrement modulée pour un mouvement organique, queue qui s'efface
    local base = t * 2 * math.pi * 0.78
    local head = base + 0.55 * math.sin(base)
    -- (arcs emboîtés qui finissent tous sur la tête : l'opacité cumulée croît vers la tête, sans raccord visible)
    local sweep, N = math.rad(235), 26
    for j = 0, N - 1 do
      local a0 = head - sweep * (1 - j / N) ^ 1.25
      arc(a0, head, ease * 0.19)
    end
    local hx, hy = cx + math.cos(head) * R, cy + math.sin(head) * R
    fill(circ(hx, hy, th * 0.5), WHITE, ease)
    for g = 1, 3 do fill(circ(hx, hy, th * (0.9 + g * 0.7)), WHITE, 0.045 * ease) end
    -- lecture au centre, qui respire
    local z = 20 * s * (1 + 0.06 * math.sin(t * 3.2))
    ICON.play(cx, cy, z, WHITE, (0.78 + 0.16 * math.sin(t * 3.2 - 1)) * ease)
  end
  local h = S.hud
  if h then
    if t > h.till then S.hud = nil else
      local k = clamp((h.till - t) / 0.3, 0, 1)
      if h.kind == 'seek' then
        local cx = W * h.x
        fill(circ(cx, H / 2, 54 * s), '000000', 0.6 * k)
        text(h.text, cx, H / 2, 26 * s, WHITE, k, 5, true)
      else
        local w = (select(2, h.text:gsub('[^\128-\191]', '')) * 11 + 44) * s
        local cx = W * h.x
        local y = H * 0.17
        fill(rrect(cx - w / 2, y - 24 * s, cx + w / 2, y + 24 * s, 24 * s), '000000', 0.72 * k)
        text(h.text, cx, y, 19 * s, WHITE, k, 5, false)
      end
    end
  end
end

-- Générique : les durées sont apprises par série (renvoyées à l'application avec « flux-learn »), avec des valeurs de départ.
local LEARN = { il = { 'skipil', 10, 240 }, is = { 'skipis', 1, 600 }, cr = { 'skipcr', 15, 360 } }
local function learn(kind, v)
  local k = LEARN[kind]
  v = clamp(math.floor(v + 0.5), k[2], k[3])
  o[k[1]] = v
  mp.commandv('script-message', 'flux-learn', kind, tostring(v))
end
-- Fin de l'intro donnée par le fichier : chapitre « Intro », « Opening », « Générique »… en cours, s'il y en a un.
local function intro_chapter(pos)
  local l = mp.get_property_native('chapter-list') or {}
  for i, c in ipairs(l) do
    local t = (c.title or ''):lower()
    local named = t:find('intro') or t:find('opening') or t:find('^op$') or t:find('générique')
    if named and not t:find('fin') and l[i + 1] and pos >= c.time and pos < l[i + 1].time - 2 then return l[i + 1].time end
  end
end
-- « Passer l'intro » : exact s'il y a un chapitre ; sinon pendant les 5 premières minutes avec les commandes,
-- et de lui-même pendant 12 s là où l'intro de la série a déjà été passée (mêmes règles que src/skip.js).
-- Repères exacts (TheIntroDB) de l'élément en cours, contrôlés d'après la durée réelle ; l'intro ou le résumé en cours : étiquette et cible.
local MARKS = nil
local function marks_now()
  if not MARKS then
    MARKS = {}
    for row in (o.marks or ''):gmatch('[^|]+') do
      local m = {}
      for v in row:gmatch('[^:]+') do m[#m + 1] = tonumber(v) or -1 end
      while #m < 5 do m[#m + 1] = -1 end
      MARKS[#MARKS + 1] = m
    end
  end
  local m, d = MARKS[(S.idx or 0) + 1], S.dur or 0
  if o.live or not m or d <= 0 then return nil end
  local r = { -1, -1, -1, -1, -1 }
  if m[2] > m[1] and m[1] >= 0 and m[2] < d * 0.5 and m[2] - m[1] < 400 then r[1], r[2] = m[1], m[2] end
  if m[4] > m[3] and m[3] >= 0 and m[4] < d * 0.4 then r[3], r[4] = m[3], m[4] end
  if m[5] > d * 0.5 and m[5] < d - 5 then r[5] = m[5] end
  return r
end
local function exact_now()
  local m, t = marks_now(), S.pos or 0
  if not m or S.menu or not S.loaded then return nil end
  if m[2] >= 0 and t >= m[1] and t < m[2] - 1 then return 'Passer l’intro', m[2] end
  if m[4] >= 0 and t >= m[3] and t < m[4] - 1 then return 'Passer le résumé', m[4] end
  return nil
end
local function intro_due()
  if exact_now() then return true end
  do return false end -- « Passer l'intro » retiré (28/12/2026) : sans le moment exact de l'intro, le saut tombait mal ; code gardé, désactivé
  local dur, pos = S.dur or 0, S.pos or 0
  if o.live or S.count <= 1 or not S.loaded or S.menu or S.intro_done == S.idx then return false end
  if intro_chapter(pos) then return true end
  return dur > 600 and pos >= 3 and pos <= 300 and (S.visible or (o.skipis >= 0 and pos >= o.skipis - 3 and pos <= o.skipis + 12))
end
local function skip_intro()
  local label, target = exact_now()
  if label then mp.commandv('seek', tostring(target), 'absolute'); redraw(); return end
  local from = S.pos or 0
  local exact = intro_chapter(from)
  local to = exact or math.min(from + (o.skipil > 0 and o.skipil or 85), (S.dur or 0) - 30)
  S.intro_done = S.idx
  if not exact then S.skip_last = { il = to - from, at = now(), own = true }; learn('is', from) end
  mp.commandv('seek', tostring(to), 'absolute')
  redraw()
end
-- Juste après « Passer l'intro », les déplacements à la main corrigent la durée apprise.
mp.register_event('seek', function()
  if not S.seeking then S.seek_from = S.pos end
  S.seeking = true
end)
mp.register_event('playback-restart', function()
  if not S.seeking then return end
  S.seeking = false
  local l, pos = S.skip_last, mp.get_property_number('time-pos')
  if not l or not pos or not S.seek_from then return end
  if l.own then l.own = false; S.pos = pos; return end
  if now() - l.at < 12 then l.il = l.il + pos - S.seek_from; l.at = now(); learn('il', l.il) end
  S.pos = pos
end)

-- Carte « Épisode suivant » dès le générique de fin (appris par série ; sinon 2 % de la durée, entre 20 et 50 s avant la fin) ; l'enchaînement automatique n'a lieu qu'à la fin réelle de l'épisode (la carte permet de passer le générique).
local function next_lead()
  local dur = S.dur or 0
  local m = marks_now()
  if m and m[5] > 0 and dur > m[5] then return dur - m[5] end
  return o.skipcr > 0 and o.skipcr or clamp(math.floor(dur * 0.02 + 0.5), 20, 50)
end
local function next_due()
  if o.live or S.count <= 1 or S.idx >= S.count - 1 or not S.loaded or S.menu then return false end
  local dur = S.dur or 0
  return dur > 120 and (dur - (S.pos or 0)) <= next_lead()
end
local function next_wait() return math.max(0, math.ceil(8 - ((S.pos or 0) - (S.np_at >= 0 and S.np_at or (S.pos or 0))))) end
local function next_dismiss()
  if (S.dur or 0) > 0 then learn('cr', S.dur - (S.pos or 0)) end
  S.next_manual = S.idx -- l'enchaînement automatique est refusé : la carte reste, sans compte à rebours ; en fin d'épisode la lecture reste sur la dernière image
  mp.set_property('keep-open', 'always'); S.menu = nil; S.visible = false; redraw() -- la vidéo reste seule à l'écran
end
local function next_play() S.next_manual = -1; mp.set_property('keep-open', 'no'); S.np_at = -1; goto_index(S.idx + 1) end
-- Épisode suivant demandé avant la fin sans la carte : le reste est considéré comme le générique de fin.
function learn_early()
  if not o.live and not next_due() and (S.dur or 0) - (S.pos or 0) > 20 then learn('cr', S.dur - S.pos) end
end
local function draw_intro()
  if not intro_due() or next_due() then return end
  local s, W, H = S.s, S.W, S.H
  local label = exact_now() or 'Passer l’intro'
  local w, h = (label == 'Passer le résumé' and 200 or 170) * s, 46 * s
  local x2 = W - 48 * s
  local x1 = x2 - w
  local y2 = (S.visible and (H - 200 * s) or (H - 48 * s))
  local y1 = y2 - h
  local hv = over(x1, y1, x2, y2)
  fill(rrect(x1, y1, x2, y2, 23 * s), hv and WHITE or '080A0F', hv and 0.95 or 0.6)
  stroke(rrect(x1, y1, x2, y2, 23 * s), WHITE, 0.85, 2 * s)
  text(label, (x1 + x2) / 2, (y1 + y2) / 2, 17 * s, hv and '000000' or WHITE, 1, 5, true)
  region(x1, y1, x2, y2, skip_intro, 'skipintro')
end
local function draw_next()
  if not next_due() then return end
  -- Deux pastilles discrètes en bas à droite (comme Netflix) : « Voir le générique » (refuse l'enchaînement) et « Épisode suivant », qui se remplit jusqu'à la vraie fin de l'épisode.
  local s, W, H = S.s, S.W, S.H
  local manual = S.next_manual == S.idx
  local h = 46 * s
  local subs = (mp.get_property('sid') or 'no') ~= 'no' -- au-dessus des sous-titres quand il y en a
  local y2 = (S.visible and (H - 178 * s) or (subs and (H - 150 * s) or (H - 44 * s)))
  local y1 = y2 - h
  local x2 = W - 36 * s
  local x1 = x2 - 214 * s
  local r = h / 2
  local hv = over(x1, y1, x2, y2)
  fill(rrect(x1, y1, x2, y2, r), manual and WHITE or 'B8B8B8', 0.96)
  if not manual then
    local lead = next_lead()
    local f = lead > 0 and clamp(1 - ((S.dur or 0) - (mp.get_property_number('time-pos') or S.pos or 0)) / lead, 0, 1) or 0
    if f > 0.02 then fill(rrect(x1, y1, x1 + math.max(h, f * (x2 - x1)), y2, r), WHITE, 1) end
  end
  if hv then stroke(rrect(x1, y1, x2, y2, r), '000000', 0.35, 2 * s) end
  ICON.play(x1 + 32 * s, (y1 + y2) / 2, 17 * s, '000000', 1)
  text('Épisode suivant', x1 + 126 * s, (y1 + y2) / 2, 16 * s, '000000', 1, 5, true)
  region(x1, y1, x2, y2, next_play, 'nextgo')
  if not manual then
    local bx2 = x1 - 14 * s
    local bx1 = bx2 - 210 * s
    local h2 = over(bx1, y1, bx2, y2)
    fill(rrect(bx1, y1, bx2, y2, r), h2 and '4A4A4A' or '2B2B2B', 0.88)
    text('Voir le générique', (bx1 + bx2) / 2, (y1 + y2) / 2, 16 * s, WHITE, 1, 5, true)
    region(bx1, y1, bx2, y2, next_dismiss, 'nextskip')
  end
end

-- Direct : numéro de chaîne tapé au clavier (celui affiché devant son nom) ; 0 tout seul = chaîne précédente.
local number_timer
local function number_go()
  if number_timer then number_timer:kill(); number_timer = nil end
  local n = tonumber(S.typed) or 0
  S.typed = ''
  if n >= 1 and n <= S.total then mp.commandv('script-message', 'flux-channel', tostring(n)) end
  redraw()
end
local function number_key(d)
  if not o.live or S.menu or S.total <= 1 then return end
  if S.typed == '' and d == '0' then mp.commandv('script-message', 'flux-last'); return end
  S.typed = S.typed .. d
  if number_timer then number_timer:kill() end
  number_timer = mp.add_timeout(#S.typed >= #tostring(S.total) and 0.5 or 1.6, number_go)
  redraw()
end
local function draw_number()
  if S.typed == '' then return end
  local s, W = S.s, S.W
  local n = tonumber(S.typed) or 0
  local name = S.titles[n - S.base] and S.titles[n - S.base]:gsub('^%d+ · ', '') or (n > S.total and 'Aucune chaîne' or '')
  local w = math.max(110 * s, text_w(name, 18 * s) + 40 * s)
  local x2, y1 = W - 36 * s, 90 * s
  fill(rrect(x2 - w, y1, x2, y1 + (name ~= '' and 84 or 60) * s, 16 * s), '080A0F', 0.8)
  text(S.typed, x2 - 20 * s, y1 + 30 * s, 34 * s, WHITE, 1, 6, true)
  if name ~= '' then text(name, x2 - 20 * s, y1 + 62 * s, 18 * s, 'B8BCC8', 1, 6, false) end
end

local function draw_menu()
  local s, W, H = S.s, S.W, S.H
  local m = S.menu
  local w = 350 * s
  local x2 = W - 28 * s
  local x1 = x2 - w
  local rowh = 46 * s
  local maxrows = clamp(math.floor((H - 260 * s) / rowh), 3, 9)
  local vis = math.min(#m.items, maxrows)
  local y2 = H - 112 * s
  local y1 = y2 - (54 * s + vis * rowh + 10 * s)
  fill(rrect(x1, y1, x2, y2, 14 * s), DARK, 0.95)
  stroke(rrect(x1, y1, x2, y2, 14 * s), WHITE, 0.12, 1.2 * s)
  region(x1, y1, x2, y2, function() end, 'menu')
  -- en-tête : retour + titre
  local hy = y1 + 27 * s
  local hov = over(x1, y1, x2, y1 + 54 * s)
  if hov then fill(rrect(x1 + 6 * s, y1 + 6 * s, x2 - 6 * s, y1 + 48 * s, 10 * s), WHITE, 0.08) end
  if m.parent then ICON.back(x1 + 28 * s, hy, 22 * s, WHITE, 1) end
  text(m.title, x1 + (m.parent and 54 or 24) * s, hy, 19 * s, WHITE, 1, 4, true)
  region(x1, y1, x2, y1 + 54 * s, menu_back, 'mback')
  fill(rect(x1 + 14 * s, y1 + 54 * s, x2 - 14 * s, y1 + 55 * s), WHITE, 0.12)
  -- lignes (défilement si besoin)
  m.scroll = clamp(m.scroll or 0, 0, math.max(0, #m.items - vis))
  if m.sel < m.scroll + 1 then m.scroll = m.sel - 1 elseif m.sel > m.scroll + vis then m.scroll = m.sel - vis end
  for r = 1, vis do
    local i = m.scroll + r
    local it = m.items[i]
    local ry1 = y1 + 58 * s + (r - 1) * rowh
    local ry2 = ry1 + rowh
    local mid = (ry1 + ry2) / 2
    local hv = over(x1, ry1, x2, ry2)
    if hv then m.sel = i end
    if m.sel == i then fill(rrect(x1 + 6 * s, ry1 + 2 * s, x2 - 6 * s, ry2 - 2 * s, 10 * s), WHITE, hv and 0.12 or 0.09) end
    if it.check then ICON.check(x1 + 28 * s, mid, 20 * s, WHITE, 1) end
    local lx = x1 + (m.parent and 54 or 24) * s
    if m.title ~= 'Réglages' then lx = x1 + 54 * s end
    text(it.label, lx, mid, 18 * s, WHITE, 1, 4, it.check, { x1, ry1, x2 - (it.value and 150 or 20) * s, ry2 })
    if it.value then text(it.value, x2 - 40 * s, mid, 15 * s, 'B8BCC8', 1, 6, false, { x2 - 190 * s, ry1, x2 - 36 * s, ry2 }) end
    if it.arrow then ICON.chev(x2 - 24 * s, mid, 16 * s, 'B8BCC8', 1) end
    region(x1, ry1, x2, ry2, it.fn, 'item')
  end
  if #m.items > vis then
    local frac = m.scroll / (#m.items - vis)
    local ty1 = y1 + 62 * s
    local th = vis * rowh - 8 * s
    local bh = math.max(24 * s, th * vis / #m.items)
    fill(rrect(x2 - 8 * s, ty1 + (th - bh) * frac, x2 - 5 * s, ty1 + (th - bh) * frac + bh, 1.5 * s), WHITE, 0.35)
  end
end

-- Panneau de réglages (qualité, sous-titres, audio) : à droite, pleine hauteur ; la vidéo reste visible, assombrie, à gauche.
local function draw_langs()
  local s, W, H = S.s, S.W, S.H
  local m = S.menu
  local pw = clamp(W * 0.40, 440 * s, 660 * s)
  local x1, x2 = W - pw, W
  fill(rect(0, 0, x1, H), '000000', 0.58)
  region(0, 0, x1, H, close_menu, 'mclose')
  -- bord adouci : quelques bandes de plus en plus sombres avant le panneau
  for k = 1, 5 do fill(rect(x1 - k * 7 * s, 0, x1 - (k - 1) * 7 * s, H), '000000', 0.05 * (6 - k)) end
  fill(rect(x1, 0, x2, H), '0C0D12', 0.97)
  region(x1, 0, x2, H, function() end, 'menu')
  -- en haut à gauche : simple flèche de retour
  local bx, by = 52 * s, 56 * s
  if over(bx - 26 * s, by - 26 * s, bx + 26 * s, by + 26 * s) then fill(circ(bx, by, 24 * s), WHITE, 0.14) end
  ICON.back(bx, by, 26 * s, WHITE, 1)
  region(bx - 26 * s, by - 26 * s, bx + 26 * s, by + 26 * s, menu_back, 'mback')
  -- liste : hauteurs de lignes, défilement par ligne entière
  local pad = 30 * s
  local headh, rowh = 50 * s, 56 * s
  local foot = 0
  local ty, by2 = 44 * s, H - 36 * s - foot
  local vh = by2 - ty
  local rows = m.rows
  local function hgt(r) return rows[r].head and headh or rowh end
  -- le curseur doit rester visible : on cale la première ligne affichée
  if m.follow then
    if m.cur < m.top then m.top = m.cur; if m.top > 1 and rows[m.top - 1].head then m.top = m.top - 1 end end
    local function fits(top) local acc = 0; for r = top, m.cur do acc = acc + hgt(r) end return acc <= vh end
    while m.top < m.cur and not fits(m.top) do m.top = m.top + 1 end
    m.follow = false
  end
  m.top = clamp(m.top, 1, #rows)
  local y = ty
  local last = m.top - 1
  for r = m.top, #rows do
    local row = rows[r]
    local h = hgt(r)
    if y + h > by2 + 1 then break end
    last = r
    local ry1, ry2 = y, y + h
    local mid = (ry1 + ry2) / 2
    if row.head then
      text(row.head, x1 + pad, mid + 4 * s, 20 * s, WHITE, 1, 4, true)
    elseif row.none then
      text(row.none, x1 + pad, mid, 16 * s, 'B8BCC8', 1, 4)
    else
      local it = row.it
      local hv = over(x1 + pad - 8 * s, ry1, x2 - pad + 8 * s, ry2)
      if hv and m.cur ~= r then m.cur = r end
      if m.cur == r then
        fill(rrect(x1 + pad - 8 * s, ry1 + 3 * s, x2 - pad + 8 * s, ry2 - 3 * s, 6 * s), WHITE, 0.07)
        stroke(rrect(x1 + pad - 8 * s, ry1 + 3 * s, x2 - pad + 8 * s, ry2 - 3 * s, 6 * s), WHITE, 1, 2.2 * s)
      end
      if it.check then ICON.check(x1 + pad + 16 * s, mid, 20 * s, WHITE, 1) end
      local lx = x1 + pad + 44 * s
      local clip = { lx, ry1, x2 - pad, ry2 }
      if it.detail and it.detail ~= '' then
        text(it.label, lx, mid - 10 * s, 17 * s, WHITE, 1, 4, it.check, clip)
        text(it.detail, lx, mid + 12 * s, 13 * s, 'B8BCC8', 1, 4, false, clip)
      else
        text(it.label, lx, mid, 17 * s, WHITE, 1, 4, it.check, clip)
      end
      region(x1 + pad - 8 * s, ry1, x2 - pad + 8 * s, ry2, function() langs_pick(m, row.c, row.i) end, 'item')
    end
    y = y + h
  end
  m.last = last
  if m.top > 1 or last < #rows then
    local total, before = 0, 0
    for r = 1, #rows do total = total + hgt(r); if r < m.top then before = before + hgt(r) end end
    local bh = math.max(30 * s, vh * vh / total)
    local sy = ty + (vh - bh) * (before / math.max(1, total - vh))
    fill(rrect(x2 - 8 * s, sy, x2 - 5 * s, sy + bh, 1.5 * s), WHITE, 0.35)
  end
end

-- Vignettes (overlay-add de mpv) : pixels préparés par l'application (desktop/stills.js), toujours au-dessus du dessin ASS.
-- `pics.want` = celles du dessin en cours ; seules les différences avec l'écran sont envoyées à mpv.
local pics = { ready = {}, asked = {}, want = {}, on = {} }
local function still(i, x, y, w, h, sel, pct)
  if not S.pics[i] then return false end
  local key = i .. ':' .. w .. 'x' .. h .. (sel and 's' or '') .. 'p' .. pct
  if pics.ready[key] then pics.want[#pics.want + 1] = { key = key .. '@' .. x .. ',' .. y, file = pics.ready[key], x = x, y = y, w = w, h = h }; return true
  elseif not pics.asked[key] then
    pics.asked[key] = true
    mp.commandv('script-message', 'flux-still', tostring(i - 1), tostring(w), tostring(h), sel and '1' or '0', tostring(pct))
  end
  return false
end
local function show_pics()
  for n = 1, math.max(#pics.want, #pics.on) do
    local a, b = pics.want[n], pics.on[n]
    if a and not (b and b.key == a.key) then
      mp.commandv('overlay-add', tostring(n), tostring(a.x), tostring(a.y), a.file, '0', 'bgra', tostring(a.w), tostring(a.h), tostring(a.w * 4))
    elseif b and not a then mp.commandv('overlay-remove', tostring(n)) end
  end
  pics.on, pics.want = pics.want, {}
end
mp.register_script_message('flux-still-ready', function(i, w, h, sel, pct, file)
  pics.ready[(tonumber(i) + 1) .. ':' .. w .. 'x' .. h .. (sel == '1' and 's' or '') .. 'p' .. pct] = file
  if S.menu and S.menu.kind == 'eps' then redraw() end
end)

-- Coupe un texte en `max` lignes au plus, d'après une largeur de lettre moyenne.
local function wrap(str, size, width, max)
  local lines, cur = {}, ''
  for w in tostring(str):gmatch('%S+') do
    local try = cur == '' and w or cur .. ' ' .. w
    if cur ~= '' and text_w(try, size) > width then
      if #lines == max - 1 then lines[max] = cur .. '…'; return lines end
      lines[#lines + 1] = cur; cur = w
    else cur = try end
  end
  if cur ~= '' then lines[#lines + 1] = cur end
  return lines
end

-- Voile de sélection : dégradé horizontal, coins arrondis (bandes en pixels entiers, découpées par le contour).
local function veil(x1, y1, x2, y2, r)
  local path, n = rrect(x1, y1, x2, y2, r), 28
  x1, x2 = math.floor(x1), math.ceil(x2)
  for k = 0, n - 1 do
    local a, b = x1 + math.floor((x2 - x1) * k / n), x1 + math.floor((x2 - x1) * (k + 1) / n)
    E(string.format('{\\an7\\pos(0,0)\\bord0\\shad0\\1c&H%s&\\1a&H%s&\\clip(%s)\\p1}%s', c3(WHITE), a2(0.21 - 0.17 * k / (n - 1)), path, rect(a, y1, b, y2)))
  end
end

local anim -- minuterie d'animation (créée plus bas)
-- Panneau « Épisodes » : à droite, pleine hauteur, fondu vers l'image ; vignette, titre, saison et court résumé.
local function draw_eps()
  local s, W, H = S.s, S.W, S.H
  local m = S.menu
  local pw = math.min(W, clamp(W * 0.44, 470 * s, 620 * s))
  local x1, x2 = W - pw, W
  region(0, 0, x1, H, close_menu, 'mclose')
  x1 = math.floor(x1)
  local steps = 24
  local band = math.floor(150 * s / steps) -- bandes en pixels entiers : pas de trait visible entre elles
  for k = 0, steps - 1 do
    fill(rect(x1 - (steps - k) * band, 0, x1 - (steps - k - 1) * band, H), '0C0D12', 0.9 * ((k + 0.5) / steps) ^ 1.6)
  end
  fill(rect(x1, 0, x2, H), '0C0D12', 0.9)
  region(x1, 0, x2, H, function() end, 'menu')
  local pad = 22 * s
  local hy = 46 * s
  if not m.many then
    if over(x1 + pad - 6 * s, hy - 22 * s, x1 + pad + 38 * s, hy + 22 * s) then fill(circ(x1 + pad + 16 * s, hy, 21 * s), WHITE, 0.14) end
    ICON.back(x1 + pad + 16 * s, hy, 24 * s, WHITE, 1)
    region(x1 + pad - 6 * s, hy - 22 * s, x1 + pad + 38 * s, hy + 22 * s, menu_back, 'mback')
  end
  -- Titre : « Saison 2 » ouvre la liste des saisons (clic, flèche gauche, ou haut puis OK).
  if m.many then
    local tx2 = x1 + pad + 50 * s + text_w(m.title, 23 * s) + 46 * s
    if m.sel == 0 or over(x1 + pad - 6 * s, hy - 24 * s, tx2, hy + 24 * s) then veil(x1 + pad - 10 * s, hy - 25 * s, tx2, hy + 25 * s, 13 * s) end
    ICON.back(x1 + pad + 16 * s, hy, 24 * s, WHITE, 1)
    region(x1 + pad - 10 * s, hy - 25 * s, tx2, hy + 25 * s, function() show_seasons(m.season) end, 'mback')
  end
  text(m.title, x1 + pad + 50 * s, hy, 23 * s, WHITE, 1, 4, true)
  local tw = math.floor(168 * s)
  local th = math.floor(tw * 9 / 16)
  local top, rowh = 84 * s, th + 20 * s
  local vis = math.max(1, math.min(#m.items, math.floor((H - top - 14 * s) / rowh)))
  local low = math.max(1, m.sel) -- 0 = le titre est sélectionné
  if not m.placed then m.placed = true; m.scroll = low - 1 - math.floor(vis / 3) end -- l'épisode en cours s'ouvre au tiers du panneau
  m.scroll = clamp(m.scroll or 0, 0, math.max(0, #m.items - vis))
  if low < m.scroll + 1 then m.scroll = low - 1 elseif low > m.scroll + vis then m.scroll = low - vis end
  m.vis = vis
  -- la souris choisit quand elle bouge ; au clavier, une souris immobile ne reprend pas la main
  if m.mx ~= S.mx or m.my ~= S.my then
    for r = 1, vis do if over(x1, top + (r - 1) * rowh, x2, top + r * rowh) then m.sel = m.scroll + r end end
    m.mx, m.my = S.mx, S.my
  end
  -- Passage épisodes / saisons : les lignes arrivent en glissant.
  local t = now()
  local p = clamp((t - (m.since or 0)) / 0.24, 0, 1)
  local slide = math.floor((m.dir or 0) * 36 * s * (1 - p) ^ 3)
  local fade = (m.dir or 0) == 0 and 1 or 1 - (1 - p) ^ 3
  -- Le voile glisse d'une ligne à l'autre.
  local goal = math.max(0, m.sel - m.scroll - 1)
  local gap = goal - (m.at or goal)
  local dt = clamp(t - (m.at_t or t), 0, 0.05)
  if math.abs(gap) > 3 or math.abs(gap) < 0.01 then m.at = goal else m.at = goal - gap * math.exp(-dt * 20) end
  m.at_t, m.gliding = t, m.at ~= goal or (p < 1 and (m.dir or 0) ~= 0)
  if m.gliding and anim and not anim._on then anim._on = true; anim:resume() end
  if m.sel > 0 then
    local vy = top + m.at * rowh
    veil(x1 + pad - 10 * s + slide, vy + 1 * s, x2 - pad + 4 * s + slide, vy + rowh - 1 * s, 13 * s)
  end
  for r = 1, vis do
    local i = m.scroll + r
    local it = m.items[i]
    local ry1 = top + (r - 1) * rowh
    local ry2 = ry1 + rowh
    local on = m.sel == i
    local ix, iy = math.floor(x1 + pad) + slide, math.floor(ry1 + 10 * s)
    local pct = it.pct -- avancement : trait rouge en bas de la vignette
    local n1 = it.idx + 1
    -- Sans vignette (ou en attendant) : fond sombre et numéro.
    -- Ligne sélectionnée : vignette un peu plus grande et plus vive.
    local gx, gy = on and math.floor(4 * s) or 0, on and math.floor(2.25 * s) or 0
    if not (on and still(n1, ix - gx, iy - gy, tw + 2 * gx, th + 2 * gy, true, pct)) and not still(n1, ix, iy, tw, th, false, pct) then
      if on then fill(rrect(ix - gx, iy - gy, ix + tw + gx, iy + th + gy, th * 0.09), '1F212C', fade) end
      fill(rrect(ix, iy, ix + tw, iy + th, th * 0.09), '1F212C', fade)
      text(it.num, ix + tw / 2, iy + th / 2, 26 * s, WHITE, 0.35 * fade, 5, true)
      if pct > 0 then
        local by, bh = iy + th + gy, math.max(3, math.floor(th * 0.04 + 0.5))
        local edge = rrect(ix - gx, iy - gy, ix + tw + gx, by, th * 0.09)
        local function part(a, b, color, op)
          E(string.format('{\\an7\\pos(0,0)\\bord0\\shad0\\1c&H%s&\\1a&H%s&\\clip(%s)\\p1}%s', c3(color), a2(op), rect(a, by - bh, b, by), edge))
        end
        part(ix - gx, ix + tw + gx, WHITE, 0.32 * fade)
        part(ix - gx, ix - gx + (tw + 2 * gx) * math.max(3, pct) / 100, RED, fade)
      end
    end
    local lx, rx = ix + tw + 18 * s, x2 - pad - 6 * s
    local clip = { lx, ry1, rx, ry2 }
    local plot = wrap(it.plot, 14 * s, (rx - lx) * 1.08, 2)
    local y = (ry1 + ry2) / 2 - (42 + #plot * 18) * s / 2
    text(it.title, lx, y, 18 * s, WHITE, (on and 1 or 0.84) * fade, 7, true, clip)
    text(it.sub, lx, y + 22 * s, 13.5 * s, on and 'E2E4EA' or 'B8BCC8', fade, 7, false, clip)
    for n, l in ipairs(plot) do text(l, lx, y + (26 + n * 18) * s, 14 * s, on and 'E2E4EA' or 'B8BCC8', (on and 1 or 0.85) * fade, 7, false, clip) end
    region(x1, ry1, x2, ry2, it.fn, 'item')
  end
  if #m.items > vis then
    local track = vis * rowh - 8 * s
    local bh = math.max(30 * s, track * vis / #m.items)
    local sy = top + 4 * s + (track - bh) * m.scroll / (#m.items - vis)
    fill(rrect(x2 - 9 * s, sy, x2 - 6 * s, sy + bh, 1.5 * s), WHITE, 0.35)
  end
end

-- Panneau « Chaînes » : même habillage que « Épisodes » ; numéro, nom, programme en cours s'il est connu, point rouge sur la chaîne regardée.
local function draw_chans()
  local s, W, H = S.s, S.W, S.H
  local m = S.menu
  local pw = math.min(W, 460 * s)
  local x1, x2 = math.floor(W - pw), W
  region(0, 0, x1, H, close_menu, 'mclose')
  local steps = 24
  local band = math.floor(150 * s / steps)
  for k = 0, steps - 1 do
    fill(rect(x1 - (steps - k) * band, 0, x1 - (steps - k - 1) * band, H), '0C0D12', 0.9 * ((k + 0.5) / steps) ^ 1.6)
  end
  fill(rect(x1, 0, x2, H), '0C0D12', 0.9)
  region(x1, 0, x2, H, function() end, 'menu')
  local pad, hy = 22 * s, 46 * s
  if over(x1 + pad - 6 * s, hy - 22 * s, x1 + pad + 38 * s, hy + 22 * s) then fill(circ(x1 + pad + 16 * s, hy, 21 * s), WHITE, 0.14) end
  ICON.back(x1 + pad + 16 * s, hy, 24 * s, WHITE, 1)
  region(x1 + pad - 6 * s, hy - 22 * s, x1 + pad + 38 * s, hy + 22 * s, menu_back, 'mback')
  text(m.title, x1 + pad + 50 * s, hy, 23 * s, WHITE, 1, 4, true)
  local top, rowh = 84 * s, 62 * s
  local vis = math.max(1, math.min(#m.items, math.floor((H - top - 14 * s) / rowh)))
  if not m.placed then m.placed = true; m.scroll = m.sel - 1 - math.floor(vis / 3) end -- la chaîne regardée s'ouvre au tiers du panneau
  m.scroll = clamp(m.scroll or 0, 0, math.max(0, #m.items - vis))
  if m.sel < m.scroll + 1 then m.scroll = m.sel - 1 elseif m.sel > m.scroll + vis then m.scroll = m.sel - vis end
  m.vis = vis
  -- la souris choisit quand elle bouge ; au clavier, une souris immobile ne reprend pas la main
  if m.mx ~= S.mx or m.my ~= S.my then
    for r = 1, vis do if over(x1, top + (r - 1) * rowh, x2, top + r * rowh) then m.sel = m.scroll + r end end
    m.mx, m.my = S.mx, S.my
  end
  local t = os.time()
  for r = 1, vis do
    local i = m.scroll + r
    local it = m.items[i]
    local ry1 = top + (r - 1) * rowh
    local ry2, mid, on = ry1 + rowh, ry1 + rowh / 2, m.sel == i
    if on then veil(x1 + pad - 10 * s, ry1 + 2 * s, x2 - pad + 4 * s, ry2 - 2 * s, 13 * s) end
    local num, name = it.label:match('^(%d+) · (.*)$')
    text(num or '', x1 + pad + 44 * s, mid, 16 * s, 'B8BCC8', 0.85, 6, true)
    local lx, rx = x1 + pad + 62 * s, x2 - pad - 26 * s
    local clip = { lx, ry1, rx, ry2 }
    local w = i == S.idx + 1 and programme() or S.progs[i]
    local prog = w and w.start <= t and w['end'] > t and w.title or ''
    text(fit(name or it.label, 19 * s, rx - lx), lx, prog ~= '' and mid - 11 * s or mid, 19 * s, WHITE, (on or it.check) and 1 or 0.84, 4, true, clip)
    if prog ~= '' then text(fit(prog, 15 * s, rx - lx), lx, mid + 13 * s, 15 * s, on and 'E2E4EA' or 'B8BCC8', 1, 4, false, clip) end
    if it.check then fill(circ(x2 - pad - 12 * s, mid, 4.5 * s), RED, 1) end
    region(x1, ry1, x2, ry2, it.fn, 'item')
  end
  if #m.items > vis then
    local track = vis * rowh - 8 * s
    local bh = math.max(30 * s, track * vis / #m.items)
    local sy = top + 4 * s + (track - bh) * m.scroll / (#m.items - vis)
    fill(rrect(x2 - 9 * s, sy, x2 - 6 * s, sy + bh, 1.5 * s), WHITE, 0.35)
  end
end

local function layout()
  local W, H = mp.get_osd_size()
  if not W or W <= 0 then W, H = 1280, 720 end
  S.W, S.H, S.s = W, H, clamp(H / 720, 0.7, 3.5)
end

function redraw()
  layout()
  out = {}
  S.regions = {}
  -- Panneau Audio et sous-titres ouvert : la vidéo seule derrière, sans barres (comme sur Netflix)
  if S.visible and not (S.menu and S.menu.kind) then
    draw_top(); draw_bottom()
  end
  draw_center()
  draw_intro()
  draw_next()
  draw_number()
  if S.menu then if S.menu.kind == 'langs' then draw_langs() elseif S.menu.kind == 'eps' then draw_eps() elseif S.menu.kind == 'chans' then draw_chans() else draw_menu() end end
  show_pics()
  if #out == 0 then
    if S.shown then ov:remove(); S.shown = false end
  else
    ov.res_x, ov.res_y, ov.data = S.W, S.H, table.concat(out, '\n')
    ov:update()
    S.shown = true
  end
end

-- ---------- boucle : temps, masquage automatique, animations ----------
local function tick()
  S.pos = mp.get_property_number('time-pos') or S.pos
  S.dur = mp.get_property_number('duration')
  -- Avancement de l'épisode en cours (90 dernières secondes : terminé).
  if not o.live and S.loaded and S.file_idx == S.idx and S.pos and S.pos > 5 and (S.dur or 0) > 0 then
    local p = math.floor(S.pos / S.dur * 100 + 0.5)
    S.pcts[S.idx + 1] = (S.dur - S.pos < 90 or p >= 95) and 100 or math.max(1, p)
  end
  if next_due() then
    if S.np_at < 0 then S.np_at = S.pos or 0 end
  else S.np_at = -1 end
  local cache = mp.get_property_number('demuxer-cache-time')
  S.buf = cache
  if o.live and (S.replay or 0) == 0 then
    local r = live_range()
    S.lag = r and S.pos and math.max(0, r['end'] - S.pos) or nil
    if S.lag then S.lag_base = math.min(S.lag_base or S.lag, S.lag) end
  end
  if S.pause then S.visible = true end
  if S.visible and not S.menu and not S.drag and not S.vdrag and not S.pause and now() - S.last > 3 then S.visible = false end
  redraw()
  local busy = (S.menu and S.menu.gliding) or S.flash or S.hud or S.loading or S.cache_pause or S.out_at or (S.loaded and S.core_idle and not S.pause)
  if busy then if not anim._on then anim._on = true; anim:resume() end
  elseif anim._on then anim._on = false; anim:stop() end
end
local slow = mp.add_periodic_timer(0.25, tick)
anim = mp.add_periodic_timer(1 / 30, function() redraw() end)
anim:stop(); anim._on = false

-- ---------- souris et clavier ----------
local function on_move()
  S.mx, S.my = mp.get_mouse_pos()
  if S.drag ~= nil then
    local r
    for _, g in ipairs(S.regions) do if g.tag == 'seek' then r = g end end
    if r then seek_to_x(S.mx, r.extra.x1, r.extra.x2, false) end
  elseif S.vdrag then
    for _, g in ipairs(S.regions) do if g.tag == 'vol' then set_volume_y(S.my, g.extra.y1, g.extra.y2) end end
  end
  activity(); redraw()
end
local function on_leave() S.mx, S.my = -1, -1; S.last = now() - 2; redraw() end

local MENU_TAGS = { item = true, menu = true, mback = true, mclose = true, step = true }
local function on_click(e)
  S.mx, S.my = mp.get_mouse_pos()
  if e.event == 'up' then
    if S.drag ~= nil then
      for _, g in ipairs(S.regions) do if g.tag == 'seek' then seek_to_x(S.mx, g.extra.x1, g.extra.x2, true) end end
      if not o.live and S.drag then S.settle = { t = S.drag, at = now() } end
      S.drag = nil
    end
    S.vdrag = false
    activity(); redraw()
    return
  end
  if e.event ~= 'down' and e.event ~= 'press' then return end
  activity()
  if now() - (S.swallow or 0) < 0.5 then return end
  local r = hit()
  if S.menu then
    -- Fenêtre ouverte : seuls ses propres éléments répondent. Un clic ailleurs (vidéo, barre de commandes, 2e clic d'un
    -- double-clic) ferme juste la fenêtre, sans rien déclencher dans le lecteur.
    if r and MENU_TAGS[r.tag] and r.fn then r.fn(); if r.tag == 'mclose' then S.swallow = now() end
    elseif not (r and MENU_TAGS[r.tag]) then close_menu(); S.swallow = now() end
    redraw(); return
  end
  if r and r.tag == 'seek' then
    seek_to_x(S.mx, r.extra.x1, r.extra.x2, false); redraw(); return
  end
  if r and r.tag == 'vol' then S.vdrag = true; set_volume_y(S.my, r.extra.y1, r.extra.y2); redraw(); return end
  if r and r.fn then r.fn(); redraw(); return end
  if r then return end
  -- zone vidéo : un clic = lecture / pause (après un court délai, pour laisser passer un double-clic)
  if now() - S.dbl < 0.4 then return end
  if S.click then S.click:kill() end
  S.click = mp.add_timeout(0.28, function() S.click = nil; toggle_pause() end)
end
local function on_dbl()
  if S.click then S.click:kill(); S.click = nil end
  S.dbl = now()
  S.mx, S.my = mp.get_mouse_pos()
  if S.menu or now() - (S.swallow or 0) < 0.5 then return end
  if hit() then return end
  toggle_fs()
end
local function on_wheel(d)
  local m = S.menu
  if m and m.kind == 'langs' then
    m.top = clamp(m.top + d, 1, math.max(1, #m.rows)); redraw(); return
  end
  if m and (m.kind == 'eps' or m.kind == 'chans') then
    m.scroll = clamp((m.scroll or 0) + d, 0, math.max(0, #m.items - (m.vis or 1)))
    m.sel = clamp(m.sel, m.scroll + 1, m.scroll + (m.vis or 1)); redraw(); return
  end
  if m and over(S.W - 380 * S.s, 0, S.W, S.H) then
    m.scroll = clamp((m.scroll or 0) + d, 0, math.max(0, #m.items - 3)); redraw(); return
  end
  add_volume(d > 0 and -5 or 5)
end

-- Touche maintenue : un appui = 10 s ; au-delà d'une demi-seconde la vitesse monte avec la durée (de 30 s par seconde jusqu'à 30 min par seconde, en continu).
local hold = { seen = -9, t0 = 0, last = 0, sum = 0 }
local function hold_seek(dir)
  local t = now()
  if t - hold.seen > 0.6 then
    hold.t0 = t; hold.last = t; hold.seen = t; hold.sum = 10 * dir
    seek_rel(10 * dir)
    return
  end
  hold.seen = t
  local held, dt = t - hold.t0, t - hold.last
  if held < 0.45 or dt < 0.1 then return end
  hold.last = t
  local cap = math.max(60, math.min(1800, (mp.get_property_number('duration') or 1920) / 8)) -- la vidéo entière en 8 s au plus
  local rate = math.min(cap, 30 * 2 ^ ((held - 0.45) / 0.833))
  local d = dir * math.floor(rate * math.min(dt, 0.15))
  hold.sum = hold.sum + d
  seek_rel(d, hold.sum)
end
local function k_left()
  local m = S.menu
  if m and m.kind == 'langs' then
    menu_back()
    return
  end
  if m and m.seasons then return end
  if m and m.many then show_seasons(m.season); return end
  if m then menu_back() else hold_seek(-1) end
end
local function k_right()
  local m = S.menu
  if m and m.kind == 'langs' then return end
  if m and m.seasons then menu_back(); return end
  if S.menu then local it = S.menu.items[S.menu.sel]; if it and it.arrow and it.fn then it.fn() end else hold_seek(1) end
end
local function k_up()
  if S.menu and S.menu.kind == 'langs' then langs_step(S.menu, -1)
  elseif S.menu then S.menu.sel = clamp(S.menu.sel - 1, S.menu.many and 0 or 1, #S.menu.items); redraw()
  elseif o.live then channel(-1) else add_volume(5) end
end
local function k_down()
  if S.menu and S.menu.kind == 'langs' then langs_step(S.menu, 1)
  elseif S.menu then S.menu.sel = clamp(S.menu.sel + 1, 1, #S.menu.items); redraw()
  elseif o.live then channel(1) else add_volume(-5) end
end
local function k_enter()
  if not S.menu and next_due() then next_play(); return end
  if S.typed ~= '' then number_go(); return end
  if intro_due() and not S.visible then skip_intro(); return end
  local m = S.menu
  if m and m.kind == 'langs' then
    local row = m.rows[m.cur]
    if row and row.it then langs_pick(m, row.c, row.i) end
    redraw(); return
  end
  if m and m.many and m.sel == 0 then show_seasons(m.season); return end
  if S.menu then local it = S.menu.items[S.menu.sel]; if it and it.fn then it.fn(); redraw() end else toggle_pause() end
end
local function k_back()
  if S.typed ~= '' then S.typed = ''; redraw()
  elseif S.menu then menu_back()
  elseif next_due() and S.next_manual ~= S.idx then next_dismiss()
  elseif S.fs then mp.set_property_bool('fullscreen', false) -- Échap sort du plein écran (barre des tâches visible) ; il faut Échap encore pour quitter
  else mp.commandv('quit') end
end

local function bind(key, name, fn, opts) mp.add_forced_key_binding(key, name, fn, opts) end
bind('mouse_move', 'pt_move', on_move)
bind('mouse_leave', 'pt_leave', on_leave)
bind('mbtn_left', 'pt_click', on_click, { complex = true })
bind('mbtn_left_dbl', 'pt_dbl', on_dbl)
bind('mbtn_right', 'pt_menu', toggle_menu)
bind('wheel_up', 'pt_wup', function() on_wheel(-1) end)
bind('wheel_down', 'pt_wdown', function() on_wheel(1) end)
bind('LEFT', 'pt_left', k_left, { repeatable = true })
bind('RIGHT', 'pt_right', k_right, { repeatable = true })
bind('UP', 'pt_up', k_up, { repeatable = true })
bind('DOWN', 'pt_down', k_down, { repeatable = true })
bind('ENTER', 'pt_enter', k_enter)
bind('KP_ENTER', 'pt_kpenter', k_enter)
bind('ESC', 'pt_esc', k_back)
bind('BS', 'pt_bs', k_back)
bind('Shift+LEFT', 'pt_sleft', function() if not S.menu then seek_rel(-60) end end, { repeatable = true })
bind('Shift+RIGHT', 'pt_sright', function() if not S.menu then seek_rel(60) end end, { repeatable = true })
bind('END', 'pt_golive', function() if o.live and not S.menu then go_live() end end)
bind('a', 'pt_audio', function() open_langs(1, nil, 'av') end)
bind('c', 'pt_subs', function() open_langs(2, nil, 'av') end)
-- Comme Netflix : S passe l'intro (ou le résumé) quand le bouton est proposé.
for _, k in ipairs({ 's', 'S' }) do bind(k, 'pt_skip_' .. k, function() if not S.menu and intro_due() then skip_intro() end end) end
bind('Z', 'pt_sub_early', function() sub_delay(-0.1) end, { repeatable = true })
bind('X', 'pt_sub_late', function() sub_delay(0.1) end, { repeatable = true })
for d = 0, 9 do
  bind(tostring(d), 'pt_num' .. d, function() number_key(tostring(d)) end)
  bind('KP' .. d, 'pt_kp' .. d, function() number_key(tostring(d)) end)
end
bind('MENU', 'pt_menukey', toggle_menu)
bind('n', 'pt_nextep', function() if not o.live and not S.menu and S.count > 1 then learn_early(); next_play() end end)

-- ---------- propriétés et événements ----------
local function watch(name, kind, fn) mp.observe_property(name, kind, function(_, v) fn(v); redraw() end) end
watch('pause', 'bool', function(v)
  -- Pause longue sur le direct : le cache de mpv est limité ; au-delà de 2 min, la lecture reprend à l'heure de la pause grâce au replay du serveur.
  if o.live then
    if v then S.pause_at, S.pause_wall = now(), wall_now()
    elseif S.pause_wall and S.arch and now() - (S.pause_at or 0) > 120 then
      mp.commandv('script-message', 'flux-replay-at', tostring(math.floor(S.pause_wall)))
    end
    if not v then S.pause_wall = nil end
  end
  if v ~= nil and v ~= S.pause and S.loaded then S.flash = { icon = v and 'pause' or 'play', at = now() } end
  S.pause = v or false
  activity()
end)
watch('volume', 'number', function(v) S.vol = v or 100 end)
watch('mute', 'bool', function(v) S.mute = v or false end)
watch('fullscreen', 'bool', function(v) S.fs = v or false end)
watch('speed', 'number', function(v) S.speed = v or 1 end)
watch('paused-for-cache', 'bool', function(v) S.cache_pause = v or false end)
watch('core-idle', 'bool', function(v) S.core_idle = v or false end)
watch('sid', 'string', function(v) S.sid = v end)
watch('aid', 'string', function(v) S.aid = v end)
watch('force-media-title', 'string', function(v) S.title = v or '' end)
watch('osd-width', 'number', function() end)
watch('osd-height', 'number', function() end)
mp.observe_property('panscan', 'number', function(_, v) if v and v > 0 and S.aspect == 1 then S.aspect = 2 end end)

mp.register_event('start-file', function() S.lag, S.lag_base = nil, nil; S.loading = true; S.loaded = false; activity(); redraw() end)
mp.register_event('file-loaded', function()
  S.loading = false; S.loaded = true; S.file_idx = S.idx; activity(); mp.set_property('keep-open', 'no')
  -- Film ou série avec sous-titres demandés : la meilleure piste française (sinon anglaise), pas la première venue.
  if not o.live and (mp.get_property('sid') or 'no') ~= 'no' then
    local t = best_sub(function(t) return is_fr(t.lang) end) or best_sub(function(t) return (t.lang or ''):lower():sub(1, 2) == 'en' end)
    if t and not t.selected then mp.set_property('sid', tostring(t.id)) end
  end
  redraw()
end)
mp.register_event('end-file', function() S.loading = false; S.loaded = false; redraw() end)
-- L'application indique la position dans la liste (chaînes, épisodes) : boutons précédent / suivant.
mp.register_script_message('flux-titles', function(json)
  local t = utils.parse_json(json)
  if type(t) == 'table' then S.titles = t end
end)
mp.register_script_message('flux-heads', function(json)
  local t = utils.parse_json(json)
  if type(t) == 'table' then S.heads, S.epis, S.plots, S.pics = t.heads or {}, t.epis or {}, t.plots or {}, t.pics or {}; S.pcts = t.pcts or {}; redraw() end
end)
mp.register_script_message('flux-variants', function(json)
  local t = (json and json ~= '') and utils.parse_json(json) or nil
  if type(t) == 'table' and type(t.labels) == 'table' then S.vlabels, S.vcur, S.vfilm = t.labels, tonumber(t.cur) or 0, (t.film == true) else S.vlabels, S.vcur, S.vfilm = nil, 0, false end
  redraw()
end)
mp.register_script_message('flux-epg', function(json)
  local t = (json and json ~= '') and utils.parse_json(json) or nil
  if type(t) == 'table' and tonumber(t.start) and tonumber(t['end']) then S.win = { start = tonumber(t.start), ['end'] = tonumber(t['end']), title = t.title or '' } else S.win = nil end
  redraw()
end)
-- Direct : programmes déjà connus de l'application, « début|fin|titre » par chaîne de la liste.
mp.register_script_message('flux-progs', function(json)
  local t = utils.parse_json(json)
  S.progs = {}
  for i, v in ipairs(type(t) == 'table' and t or {}) do
    local a, b, n = tostring(v):match('^(%d+)|(%d+)|(.*)$')
    S.progs[i] = a and { start = tonumber(a), ['end'] = tonumber(b), title = n } or false
  end
  redraw()
end)
mp.register_script_message('flux-arch', function(v) S.arch = (v == '1'); redraw() end)
mp.register_script_message('flux-replay', function(t) S.replay = math.floor(tonumber(t) or 0); S.lag, S.lag_base = nil, nil; redraw() end)
mp.register_script_message('flux-base', function(b, n) S.base, S.total = tonumber(b) or 0, tonumber(n) or 0 end)
mp.register_script_message('flux-index', function(i, n) S.idx, S.count = tonumber(i) or 0, tonumber(n) or 1; redraw() end)

redraw()
