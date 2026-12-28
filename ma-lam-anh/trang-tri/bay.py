# Bày đồ: vị trí (x, z) mét trong phòng, tính từ ảnh toàn cảnh từng phòng
if ph=='khach':
    if c in('modern','scandinavian','indochine','luxury'):tham(2.75,1.6,2.4,1.7)
    elif c=='tancodien':tham(2.0,2.05,2.3,2.3,1)
    else:tham(1.75,2.6 if c!='heritage' else 2.2,1.7,2.4)
    if c in('sangam','marblekim'):den(.32,5.25,ST['den'],1,-1)
    else:
        ghe=dict(modern='mid_century_lounge_chair',luxury='mid_century_lounge_chair').get(c,'modern_arm_chair_01')
        mau(ghe,.85,0,4.45,q=math.radians(125),doi=('pillow',VAI) if c!='modern' else None);den(.3,5.2,ST['den'],1,-1)
        if c=='heritage':
            t=ban(.38,3.72);y=sach(.36,t,3.74,2,.4);mau('ceramic_vase_01' if c not in('heritage','indochine') else 'antique_ceramic_vase_01',.42,t,3.62,.2)
elif ph=='ngu':
    tham(2.45,1.7,2.7,1.9);den(.32,5.2,ST['den'],1,-1)
    if c not in('marblekim',):
        t=ban(.42,3.95);sach(.42,t,3.98,3,.3);mau('ceramic_vase_04' if c not in('heritage','indochine') else 'antique_ceramic_vase_01',.36,t,3.84,.24)
        if c!='heritage':tranh(0,0,3.05,1.62,.55,.8,1);tranh(0,0,3.75,1.62,.55,.8,2)
