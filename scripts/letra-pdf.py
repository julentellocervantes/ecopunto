# Letra de los PDF: saca de las fuentes de la app (variables y en woff2, que jsPDF no admite) tres ejemplares fijos en TTF, solo con los
# caracteres que se usan. Volver a pasarlo si cambian las fuentes:  pip install fonttools brotli && python3 scripts/letra-pdf.py
import os;from fontTools.ttLib import TTFont;from fontTools.varLib import instancer;from fontTools import subset
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','fonts','')
U=list(range(0x20,0x7F))+list(range(0xA0,0x180))+[0x2010,0x2011,0x2012,0x2013,0x2014,0x2018,0x2019,0x201C,0x201D,0x2022,0x2026,0x2030,0x2039,0x203A,0x20AC,0x2082,0x2192,0x2212,0x2248,0x2264,0x2265,0x2713,0x25B2,0x25BC,0x00B7]
for src,w,out in [('atkinson-next',400,'pdf-texto'),('atkinson-next',700,'pdf-texto-negrita'),('bigshoulders-stencil',900,'pdf-titulos')]:
    f=TTFont(R+src+'.woff2');ax={a.axisTag:(a.minValue,a.maxValue) for a in f['fvar'].axes};f.flavor=None
    lim={k:(w if k=='wght' else max(v[0],min(v[1],72 if k=='opsz' else v[0]))) for k,v in ax.items()};g=instancer.instantiateVariableFont(f,lim)
    o=subset.Options();o.layout_features=[];o.name_IDs=[0,1,2,3,4,5,6,13,14];o.notdef_outline=True;o.glyph_names=False;o.hinting=False;o.drop_tables+=['GPOS','GSUB','GDEF','STAT','HVAR','MVAR','avar','DSIG']
    s=subset.Subsetter(o);cm=g.getBestCmap();s.populate(unicodes=[u for u in U if u in cm]);s.subset(g);g.save(R+out+'.ttf')
    print(out+'.ttf',os.path.getsize(R+out+'.ttf'),'bytes')
