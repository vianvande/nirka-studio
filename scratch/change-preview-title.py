from pathlib import Path
for filename in ['index.html','order.html']:
 p=Path(filename);s=p.read_text(encoding='utf-8-sig');s=s.replace('Nama<br><i>kalian</i>','Our<br><i>Wedding</i>').replace('Nama <i>kalian</i>','Our <i>Wedding</i>').replace('Nama kalian','Our Wedding').replace('NAMA KALIAN','OUR WEDDING');p.write_text(s,encoding='utf-8')
p=Path('scripts/create-brand-assets.py');s=p.read_text(encoding='utf-8-sig').replace("'Nama'","'Our'").replace("'Kalian'","'Wedding'").replace("(905,316)","(858,316)");p.write_text(s,encoding='utf-8')
for filename in ['design.md','PRD.md']:
 p=Path(filename);s=p.read_text(encoding='utf-8-sig').replace('“Nama kalian”','“Our Wedding”');s+='\nPenyesuaian copy preview: judul generik Our Wedding menggantikan Nama kalian; data isian pengguna tetap tidak diubah.\n';p.write_text(s,encoding='utf-8')
