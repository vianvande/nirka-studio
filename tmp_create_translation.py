from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen.canvas import Canvas
from pathlib import Path

out = Path('output/pdf/Wawancara-dengan-Orang-Terdekat-terjemahan-Indonesia.pdf')
font_dir = Path('C:/Windows/Fonts')
for name, file in [('Liberation','arial.ttf'), ('Liberation-Bold','arialbd.ttf'), ('Liberation-Italic','ariali.ttf')]:
    path=font_dir/file
    if path.exists(): pdfmetrics.registerFont(TTFont(name,str(path)))
base='Liberation' if 'Liberation' in pdfmetrics.getRegisteredFontNames() else 'Helvetica'
bold='Liberation-Bold' if 'Liberation-Bold' in pdfmetrics.getRegisteredFontNames() else 'Helvetica-Bold'
styles=getSampleStyleSheet()
styles.add(ParagraphStyle(name='DocTitle',parent=styles['Title'],fontName=bold,fontSize=21,leading=25,textColor=colors.HexColor('#17324d'),alignment=TA_CENTER,spaceAfter=8))
styles.add(ParagraphStyle(name='Subtitle',parent=styles['Normal'],fontName=base,fontSize=9,leading=13,textColor=colors.HexColor('#526579'),alignment=TA_CENTER,spaceAfter=19))
styles.add(ParagraphStyle(name='Section',parent=styles['Heading2'],fontName=bold,fontSize=13,leading=16,textColor=colors.HexColor('#176b68'),spaceBefore=8,spaceAfter=7,keepWithNext=True))
styles.add(ParagraphStyle(name='BodyID',parent=styles['BodyText'],fontName=base,fontSize=9.5,leading=14,spaceAfter=7))
styles.add(ParagraphStyle(name='Question',parent=styles['BodyText'],fontName=base,fontSize=9.3,leading=13,spaceBefore=3,spaceAfter=6))
styles.add(ParagraphStyle(name='Skill',parent=styles['BodyText'],fontName=base,fontSize=9.0,leading=12.5,leftIndent=12,spaceBefore=3,spaceAfter=3))
styles.add(ParagraphStyle(name='Small',parent=styles['BodyText'],fontName=base,fontSize=8.5,leading=11,textColor=colors.HexColor('#526579')))

def footer(canvas, doc):
    canvas.saveState(); w,h=A4
    canvas.setStrokeColor(colors.HexColor('#d8e2e9')); canvas.setLineWidth(.5); canvas.line(20*mm,16*mm,w-20*mm,16*mm)
    canvas.setFont(base,8); canvas.setFillColor(colors.HexColor('#607080'))
    canvas.drawString(20*mm,11*mm,'Terjemahan Bahasa Indonesia | Wawancara dengan Orang Terdekat')
    canvas.drawRightString(w-20*mm,11*mm,f'{doc.page}')
    canvas.restoreState()

def para(txt, style='BodyID'): return Paragraph(txt,styles[style])
def interview(n):
    s=[para(f'Wawancara {n}','Section')]
    s += [para('1. Saat memikirkan tentang saya, kata sifat atau frasa apa yang terlintas di benak Anda dan menurut Anda menggambarkan saya dengan baik?','Question'),
          para('2. Menurut Anda, apa kekuatan terbesar saya?','Question'),
          para('3. Menurut Anda, apa kelemahan terbesar saya atau hal-hal yang masih perlu saya tingkatkan?','Question'),
          para('4. Bidang keterampilan','Question'),
          para('Berikan penilaian dan komentar tentang keterampilan saya di bidang-bidang berikut. Anda dapat memberi nilai <b>Tinggi</b>, <b>Sedang</b>, atau <b>Rendah</b>. Jika Anda belum cukup mengenal saya dalam suatu bidang untuk memberi penilaian, Anda boleh menyatakannya lalu lanjut ke pertanyaan berikutnya tanpa memberi komentar. Untuk bidang yang dapat Anda nilai, komentar Anda sangat berguna. Silakan uraikan jawaban selengkap mungkin.','BodyID')]
    skills=['Kemampuan analitis dan pemecahan masalah','Kreativitas dan inovasi','Ketelitian dan kemampuan menuntaskan pekerjaan','Keterampilan interpersonal dan kemampuan bekerja sama dalam tim','Kemampuan kepemimpinan','Kemampuan menyampaikan dan mempresentasikan gagasan secara lisan','Kemampuan menyampaikan dan mempresentasikan gagasan secara tertulis','Kemampuan mendengarkan dan menunjukkan empati','Semangat dan motivasi','Kemampuan bekerja secara mandiri','Fleksibilitas dan kemampuan beradaptasi','Kemampuan merencanakan dan mengatur pekerjaan','Pemahaman dan kesadaran diri','Kemampuan menjaga keseimbangan kerja dan kehidupan serta mempertahankan perspektif']
    for i,sk in enumerate(skills):
        s += [para(f'<b>{chr(97+i)}.</b> {sk} &nbsp;&nbsp; <font color="#526579">NILAI: ____________________</font>','Skill'),para('Komentar: __________________________________________________________________','Skill'),Spacer(1,3)]
    s += [para('5. Jika Anda dapat menyarankan tiga hal yang bisa saya lakukan untuk meningkatkan kemampuan profesional, apa saja?','Question'),Spacer(1,12),para('________________________________________________________________________________','Small'),Spacer(1,10),para('________________________________________________________________________________','Small'),Spacer(1,10),para('________________________________________________________________________________','Small'),Spacer(1,8),para('6. Jika Anda dapat menyarankan tiga hal yang bisa saya lakukan untuk meningkatkan rasa terpenuhi dalam pekerjaan atau kehidupan pribadi, apa saja?','Question'),Spacer(1,12),para('________________________________________________________________________________','Small'),Spacer(1,10),para('________________________________________________________________________________','Small'),Spacer(1,10),para('________________________________________________________________________________','Small')]
    return s
story=[Spacer(1,22*mm),para('WAWANCARA DENGAN<br/>ORANG TERDEKAT','DocTitle'),para('Dikutip dari <i>Career Management &amp; Work-Life Integration</i><br/>karya Brad Harrington dan Douglas Hall','Subtitle'),para('Tujuan latihan ini adalah memperoleh masukan yang berguna tentang keterampilan dan kompetensi Anda dari orang-orang yang mengenal Anda dengan baik dan dapat memberikan wawasan yang bermanfaat. Anda dapat melakukan kegiatan ini beberapa kali dengan orang-orang dari berbagai lingkungan kehidupan, termasuk anggota keluarga, teman dekat, rekan kerja, orang-orang yang bekerja bersama Anda dalam kegiatan sukarela, serta orang lain yang pernah melihat Anda beraksi.','BodyID'),para('Sebelum memulai wawancara, lakukan langkah-langkah berikut:','Section')]
steps=[
'Tentukan berapa banyak wawancara yang ingin Anda lakukan. Pastikan setidaknya satu narasumber berasal dari lingkungan kerja dan satu lagi dari lingkungan rumah atau kehidupan pribadi.',
'Pilih orang yang mengenal Anda dengan baik, sudah lama mengenal Anda, dan cukup memahami cara Anda berperilaku. Saat mengatur sesi, Anda mungkin ingin menyampaikan panduan yang disarankan di bawah ini.',
'Jadwalkan waktu yang cocok bagi kedua pihak dan pilih tempat yang privat. Sediakan waktu setidaknya satu jam agar Anda dapat memperoleh masukan sebanyak mungkin.',
'Catat komentar narasumber dengan cara tertentu. Anda dapat membuat catatan atau, lebih baik lagi, merekam sesi dengan izin narasumber. Tegaskan bahwa informasi tersebut tidak akan dibagikan kepada orang lain. Siapkan formulir seperti yang ada di bawah ini untuk membantu Anda melakukan wawancara.'
]
for i,x in enumerate(steps,1): story.append(para(f'<b>{i}.</b> {x}','BodyID'))
story += [Spacer(1,5),para('Gunakan salinan formulir berikut untuk setiap narasumber.','Small'),PageBreak()]
story += interview(1)
story += [PageBreak()]
story += interview(2)
doc=SimpleDocTemplate(str(out),pagesize=A4,rightMargin=19*mm,leftMargin=19*mm,topMargin=18*mm,bottomMargin=23*mm,title='Wawancara dengan Orang Terdekat - Terjemahan Bahasa Indonesia',author='Terjemahan Bahasa Indonesia')
doc.build(story,onFirstPage=footer,onLaterPages=footer)
print(out.resolve())
