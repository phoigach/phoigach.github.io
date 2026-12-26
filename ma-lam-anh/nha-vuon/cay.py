# Cây, chậu, bàn đá, đèn cho sân vườn m16 (sau canh.py)
from canh import *; from hoa import ra_hoa; from la import *
nap('jacaranda_tree', lambda n: n == 'jacaranda_tree_LOD1' or n == 'jacaranda_tree_trunk_LOD0'); nap('tree_small_02', lambda n: n in ('tree_small_02_LOD1',)); nap('island_tree_01', lambda n: n == 'island_tree_01_LOD1')
nap('island_tree_03', lambda n: n == 'island_tree_03_LOD1'); nap('pachira_aquatica_01', lambda n: True); nap('calathea_orbifolia_01', lambda n: n[-1] in 'abc'); nap('fern_02', lambda n: n[-1] in 'abc'); nap('anthurium_botany_01', lambda n: n[-1] in 'abc')
nap('shrub_02', lambda n: 'LOD0' in n); nap('shrub_04', lambda n: 'LOD0' in n); nap('shrub_sorrel_01', lambda n: True); nap('periwinkle_plant', lambda n: 'LOD0' in n); nap('potted_plant_01', lambda n: True); nap('potted_plant_02', lambda n: True)
CL = chatLa(); la_moi('jacaranda_tree_LOD1', CL); la_moi('island_tree_01_LOD1', CL, 30000, .09); la_moi('island_tree_03_LOD1', CL, 9000, .075)
print({k: [round(v, 2) for v in o.dimensions] for k, o in KHO.items() if 'tree' in k})
# bầu trời: ảnh trời thật, nắng xế buổi chiều từ bên trái phía trước
w = bpy.data.worlds.new('w'); S.world = w; w.use_nodes = True; N, L = w.node_tree.nodes, w.node_tree.links; b = N['Background']
e = N.new('ShaderNodeTexEnvironment'); e.image = bpy.data.images.load(f'{PH}/kloofendal_38d_partly_cloudy_puresky.hdr'); mp = N.new('ShaderNodeMapping'); mp.vector_type = 'POINT'; tc = N.new('ShaderNodeTexCoord'); L.new(tc.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], e.inputs[0]); L.new(e.outputs[0], b.inputs[0]); b.inputs[1].default_value = 1
XOAY = mp.inputs['Rotation']
# rặng cây sau tường rào và sau nhà che chân trời
for i in range(64):
    g = 2 * math.pi * i / 64; r = 19 + R.uniform(-2.5, 6); x, y = math.cos(g) * r, -3 + math.sin(g) * r * 1.05
    if y < SY0 + 1: continue   # đường trước cổng để trống
    if R.random() < .45: dat('jacaranda_tree_LOD1_la', x, y, -.3, R.uniform(.33, .5))
    else: dat('tree_small_02_LOD1', x * .86, y * .9, -.2, R.uniform(1.2, 1.9))
for i in range(150):
    g = 2 * math.pi * i / 150; r = 15.5 + R.uniform(-1.2, 1.5); x, y = math.cos(g) * r, -3 + math.sin(g) * r * 1.15
    if abs(x) > TX + .8 and y > SY0 or y > NY + 1: dat(R.choice(['shrub_02_a_LOD0', 'shrub_02_c_LOD0', 'pachira_aquatica_01_leaves_d']), x, y, 0, R.uniform(1.8, 2.8))
# bồn hoa: cây lớn, cây lá, hoa, viền thấp
def pachira(x, y, z, tl, k='d'):
    q = R.uniform(0, 6.28)
    for p in ('leaves', 'bark'): dat(f'pachira_aquatica_01_{p}_{k}', x, y, z, tl, q)
for s in (-1, 1):
    y = -14.6
    while y < 9:
        x = s * (SX + .95)
        k = R.random()
        if k < .40: pachira(x, y, .12, R.uniform(1.0, 1.45), 'd')
        elif k < .62: pachira(x, y, .12, R.uniform(1.3, 1.8), 'c')
        elif k < .80: dat(R.choice(['shrub_02_a_LOD0', 'shrub_02_c_LOD0', 'shrub_02_d_LOD0']), x, y, .12, R.uniform(.9, 1.4))
        else: dat('anthurium_botany_01_a', x, y, .12, R.uniform(.9, 1.2), nghieng=.06)
        for _ in range(3): dat('fern_02_' + R.choice('abc'), s * (SX + R.uniform(.45, .95)), y + R.uniform(-.5, .5), .12, R.uniform(.7, 1.0), nghieng=.08)
        for _ in range(3): dat('calathea_orbifolia_01_' + R.choice('abc'), s * (SX + R.uniform(.4, .8)), y + R.uniform(-.5, .5), .12, R.uniform(.75, 1.05), nghieng=.08)
        y += R.uniform(.5, .8)
    P = sorted(k for k in KHO if k.startswith('periwinkle')); Q = [k for k in KHO if k.startswith('shrub_04')]
    for i in range(900): dat(R.choice(P), s * (SX + R.uniform(.17, .48)), R.uniform(SY0, 8), .11, R.uniform(1.0, 1.6), nghieng=.2)
    for i in range(160): dat(R.choice(Q), s * (SX + R.uniform(.2, .6)), R.uniform(SY0, 8), .11, R.uniform(.9, 1.4), nghieng=.15)
# tán cây lớn sát ngoài tường rào hai bên và sau nhà, rặng thấp bít khoảng trống dưới tán
for s in (-1, 1):
    for y in (-12, -8, -3, 1.5, 6, 10.5): dat('jacaranda_tree_LOD1_la', s * (12.3 + R.uniform(-.5, 1)), y + R.uniform(-.8, .8), -.2, R.uniform(.25, .33))   # thấp vừa phải cho nắng lọt vào bồn hoa
    y = -15.5
    while y < 12: dat(R.choice(['shrub_02_a_LOD0', 'shrub_02_c_LOD0', 'shrub_02_b_LOD0']), s * (11.1 + R.uniform(-.2, .5)), y, 0, R.uniform(2.0, 2.7)); pachira(s * 11.6, y + .4, 0, R.uniform(1.7, 2.3), 'd'); y += 1.05
for x in range(-9, 10, 3): dat('jacaranda_tree_LOD1_la', x, 13 + R.uniform(-.7, 1), -.2, R.uniform(.38, .5))
for x in range(-30, 31, 4): dat('jacaranda_tree_LOD1_la', x + R.uniform(-1, 1), SY0 - 21 + R.uniform(-1.5, 1.5), -.2, R.uniform(.4, .55))
for s in (-1, 1):
    for y in range(-34, -13, 4): dat('jacaranda_tree_LOD1_la', s * (31 + R.uniform(-2, 2)), y, -.2, R.uniform(.4, .55)); dat('shrub_02_a_LOD0', s * 29, y, 0, 3); dat('shrub_02_c_LOD0', s * 29, y + 2, 0, 3)
x = -30
while x < 30: dat(R.choice(['shrub_02_a_LOD0', 'shrub_02_c_LOD0']), x, SY0 - 14.5 + R.uniform(-.4, .4), 0, R.uniform(2.2, 3.2)); pachira(x + .5, SY0 - 15, 0, R.uniform(2, 2.8), 'd'); x += 1.1
# cây có hoa trong sân (Yến 26/12/2026): hai cây hoa hồng, hai cây hoa vàng trong bồn, hoa giấy phủ đầu tường, bông trang đỏ dưới bồn
for x, y, tl, q, k, so in ((-9.3, -7.6, .36, 1.2, 'hong', 330), (9.3, -3.4, .34, 2.6, 'hong', 330), (-9.35, -1.6, .31, 4.1, 'vang', 380), (9.4, -10.8, .33, .4, 'vang', 380)): ra_hoa(dat('jacaranda_tree_LOD1_la', x, y, .1, tl, q), k, so, 1.25, nho=.07)
dat('island_tree_01_LOD1_la', 9.35, -7.4, .1, .95, 2.0)
for s in (-1, 1):
    for y in (-13.6, -9.4, -5.6, -.2, 4.5): ra_hoa(dat('shrub_02_a_LOD0', s * (SX + 1.35), y + R.uniform(-.4, .4), .75, R.uniform(1.0, 1.35)), 'giay', 70, .95, -.2)
    for y in (-14, -12.7, -11.4, -10, -8.6, -7.2, -5.8, -4.6, -3.3, -2.1, -.9, .4, 1.8): ra_hoa(dat('shrub_04_a_LOD0' if 'shrub_04_a_LOD0' in KHO else Q[0], s * (SX + .55), y, .11, 1.7), 'do', 60, 1.5, .1)
# chậu lục giác đá xanh có cây dáng như trong video, chậu đất nung hai bên bậc
def chau6(x, y, k=1.0):
    p = [(0, 0), (.50, 0), (.50, .07), (.44, .10), (.44, .13), (.55, .19), (.60, .52), (.66, .55), (.66, .64), (.58, .64), (.57, .57), (0, .57)]; q = R.uniform(0, 1)
    tien('chau6', [(a * k, b * k) for a, b in p], 'chau', (x, y, .004), 6, q); tien('datChau', [(.57 * k, .575 * k), (.3 * k, .60 * k), (0, .61 * k)], 'dat', (x, y, .004), 6, q)
def chum(x, y, k, ten=('potted_plant_01_', ('stem', 'pot', 'pebbles', 'leaves')), hoa=None):
    q = R.uniform(0, 6)
    for p in ten[1]:
        if ten[0] + p in KHO:
          o = dat(ten[0] + p, x, y, .004 + KHO[ten[0] + p]['z'] * k - (.045 * k if p == 'dirt' else 0), k * (.92 if p == 'dirt' else 1), q)
          if hoa and p == 'leaves': ra_hoa(o, *hoa)
T2 = ('potted_plant_02_', ('pot', 'leaves', 'dirt'))
for s in (-1, 1):
    chum(s * 3.78, -.62, 1.7, T2); chum(s * 3.5, -2.55, 1.3, hoa=('vang', 34, .95, -.1)); chum(s * 5.6, -.62, 1.5, hoa=('hong', 26, .7, -.1))
    chau6(s * 6.9, -4.1, .95); dat('island_tree_03_LOD1_la', s * 6.9, -4.1, .56, .55)
    # đèn hiên và đèn trụ
    hop((s * 1.62 - .045, s * 1.62 + .045), (-.10, 0), (F + 1.75, F + 2.05), 'den', .004); hop((s * 1.62 - .03, s * 1.62 + .03), (-.085, -.02), (F + 1.79, F + 2.01), 'bong', .002)
# bàn ghế đá bên phải
bx, by = 6.3, -7.6
hop((bx - .75, bx + .75), (by - .42, by + .42), (.70, .77), 'da', .015); [hop((bx + a - .1, bx + a + .1), (by - .28, by + .28), (.004, .70), 'da', .01) for a in (-.48, .48)]
for d in (-.85, .85): hop((bx - .7, bx + .7), (by + d - .17, by + d + .17), (.38, .44), 'da', .012); [hop((bx + a - .09, bx + a + .09), (by + d - .13, by + d + .13), (.004, .38), 'da', .01) for a in (-.45, .45)]
# vài lá rụng trên sân
def la(n=45):
    V, Fa = [], []
    for i in range(n):
        x, y = R.choice((-1, 1)) * (SX - abs(R.gauss(0, 1.8))), R.uniform(-13, 0); a = R.uniform(0, 6.28); l = R.uniform(.03, .055); k = len(V)
        for u, v, h in ((-1, 0, 0), (-.3, .42, .010), (.4, .34, .012), (1, 0, .003), (.4, -.34, .010), (-.3, -.42, .012)): V.append((x + l * (u * math.cos(a) - v * math.sin(a)), y + l * (u * math.sin(a) + v * math.cos(a)), .006 + h))
        Fa.append(tuple(range(k, k + 6)))
    M['la'] = mat('la', (.21, .095, .022), .6); them('laRung', V, Fa, 'la')
la(); tuoi()
