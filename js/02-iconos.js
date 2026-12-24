/* ---------- Iconos propios animados (sustituyen a los emojis en toda la app) ---------- */
const ICO=(function(){
const P='class="p"',F='class="f"',S='class="s"';
/* clave: [color, dibujo, animación] · f = relleno con degradado, s = trazo, p = papel, a = parte que se mueve */
const I={
/* v37 · destinos nuevos del buscador */
pill:["#2E7D6B",`<g class="a"><path ${F} d="M10.6 4.6a4.5 4.5 0 0 1 6.4 6.4l-6 6a4.5 4.5 0 0 1-6.4-6.4z"/><path ${P} d="M7.6 7.6l6.4 6.4-3 3a4.5 4.5 0 0 1-6.4-6.4z"/><path ${S} d="M7.6 7.6l6.4 6.4"/></g>`,"wig"],
shirt:["#8A4F9E",`<path class="f a" d="M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3a3 3 0 0 1-8 0z"/>`,"pop"],
chair:["#6B5B45",`<g class="a"><path ${F} d="M7 3h10v8H7z"/><path ${F} d="M5 12h14v3H5z"/><path ${S} d="M7 15v6M17 15v6"/></g>`,"tilt"],
bolt:["#5F7486",`<g class="a"><path ${F} d="M7 3h10l2 4-2 4H7L5 7z"/><path ${F} d="M10 11h4v9l-2 1.5L10 20z"/><path ${S} d="M10 14h4M10 17h4"/></g>`,"wig"],
wood:["#A0713D",`<g class="a"><path ${F} d="M3 5h18v3.5H3zM3 15.5h18V19H3z"/><path ${F} d="M5 8.5h3v7H5zM10.5 8.5h3v7h-3zM16 8.5h3v7h-3z"/></g>`,"squash"],
/* v49 · comercios */
meat:["#B4483C",`<g class="a"><path ${F} d="M13 3c4 0 7 3 7 6.500 0 4-4 6-7.500 6-3 0-4.500-2-4.500-5C8 6.500 9.500 3 13 3z"/><path ${S} d="M9 14l-4 4M4 16.500a1.700 1.700 0 1 0 1.500 3 1.700 1.700 0 1 0 2-1.500"/><path ${P} d="M13 7a2.300 2.300 0 1 0 .1 0z"/></g>`,"wig"],
tyre:["#3F474C",`<g class="a"><circle ${F} cx="12" cy="12" r="9.500"/><circle ${P} cx="12" cy="12" r="4.500"/><path ${S} d="M12 2.500v3M12 18.500v3M2.500 12h3M18.500 12h3M5.300 5.300l2.100 2.100M16.600 16.600l2.100 2.100M18.700 5.300l-2.100 2.100M7.400 16.600l-2.100 2.100"/></g>`,"wig"],
syringe:["#C7A008",`<g class="a"><path ${F} d="M13 5l6 6-8.500 8.500-6-6z"/><path ${S} d="M16 8l4-4M18 2l4 4M7.500 16.500L3 21M9.500 8.500l3 3M7 11l3 3"/></g>`,"wig"],
brick:["#9A6B4F",`<g class="a"><path ${F} d="M3 6h18v12H3z"/><path ${S} d="M3 12h18M9 6v6M15 12v6"/></g>`,"squash"],
/* v50 · residuos con su código LER */
drum:["#8A6A12",`<g class="a"><path ${F} d="M5 3.500h14v17H5z"/><path ${S} d="M5 8.500h14M5 15.500h14"/><path ${P} d="M12 9.300c1.300 1.600 1.900 2.300 1.900 3.200a1.900 1.900 0 0 1-3.800 0c0-.9.600-1.600 1.900-3.200z"/></g>`,"squash"],
filter:["#6C7A3A",`<g class="a"><path ${S} d="M9 2.500h6"/><path ${F} d="M6 4.500h12v4H6z"/><path ${F} d="M7 8.500h10v12H7z"/><path class="s" style="stroke:#fff" d="M10 11.500v6M14 11.500v6"/></g>`,"wig"],
carbat:["#7D2E2E",`<path ${S} d="M6 7V4.500h3.500V7M14.500 7V4.500H18V7"/><rect ${F} x="3" y="7" width="18" height="13" rx="1"/><path class="s a" style="stroke:#fff" d="M6 13.500h4M14 13.500h4M16 11.500v4"/>`,"blink"],
brake:["#B5541F",`<g class="a"><path ${F} d="M5 8l4-4.500h6v3h4v14H5z"/><path ${S} d="M9 3.500V8H5"/><path class="s" style="stroke:#fff" d="M9 12l6 5M15 12l-6 5"/></g>`,"wig"],
cool:["#1D8A99",`<g class="a"><path ${F} d="M5 8l4-4.500h6v3h4v14H5z"/><path ${S} d="M9 3.500V8H5"/><path class="s" style="stroke:#fff" d="M12 11v7M9 12.700l6 3.600M15 12.700l-6 3.600"/></g>`,"wig"],
rag:["#9C5A7B",`<g class="a"><path ${F} d="M4 4.500h16v12c-1.200 2-2.700 2-4 .5-1.200 2.500-3 2.500-4 .5-1 2-2.800 2-4-.5-1.300 1.500-2.800 1.500-4-.5z"/><circle ${P} cx="9" cy="9.500" r="1.700"/><circle ${P} cx="14.500" cy="12" r="1.100"/></g>`,"wig"],
bucket:["#C7502E",`<path ${S} d="M6.500 7.500a5.500 4.500 0 0 1 11 0"/><path ${F} d="M4.500 7.500h15L17.500 20.500h-11z"/><path class="p a" d="M12 10.500c1.500 1.900 2.200 2.800 2.200 3.900a2.200 2.200 0 0 1-4.400 0c0-1.100.7-2 2.200-3.900z"/>`,"rise"],
solvent:["#7A4FB5",`<path ${F} d="M9 2.500h6v4l3.500 4.500v10h-13V11L9 6.500z"/><path class="p a" d="M12.300 10.500c2 2.300 2.900 3.700 2.900 5.200a3.100 3.100 0 0 1-6.200 0c0-1.200.6-2 1.500-2.700.1.900.4 1.300.9 1.500 0-1.500.2-2.700.9-4z"/>`,"rise"],
brush:["#3E7CB1",`<g class="a"><path ${F} d="M4 3.500h16v7H4z"/><path ${S} d="M7 10.500v2.500M12 10.500v3.500"/><path ${F} d="M10 14h4v7h-4z"/></g>`,"wig"],
drop:["#2F8F7B",`<path class="f a" d="M12 2.500c4.300 5.300 6.500 8.300 6.500 11.700a6.500 6.500 0 0 1-13 0c0-3.400 2.200-6.400 6.500-11.700z"/><path class="s" style="stroke:#fff" d="M8.800 14.500a3.300 3.300 0 0 0 3.200 3.300"/>`,"bob"],
spray:["#A3324A",`<path ${S} d="M10 3h4v3h-4zM17.500 3h.01M20 5h.01M17.500 7h.01"/><path ${F} d="M7 9.500A3.500 3.500 0 0 1 10.500 6h3A3.500 3.500 0 0 1 17 9.500v11H7z"/><path class="p a" d="M7 12h10v4.500H7z"/>`,"pop"],
ink:["#35507A",`<g class="a"><path ${S} d="M8 8V4h8v4"/><path ${F} d="M4 8h16v12.500H4z"/><path ${P} d="M8 12h8v5H8z"/></g>`,"bob"],
/* v51 · a qué se dedica cada uno (alta) y el aceite de cocina, que se confundía con el vidrio */
cloche:["#F2C21F",`<path class="f a" d="M3.500 15.500a8.500 8.500 0 0 1 17 0z"/><path ${S} d="M12 7V4.500M10.300 4h3.400M6.800 13.300A5.500 5.500 0 0 1 10 10"/><path ${F} d="M2 17h20l-1.700 3.500H3.700z"/>`,"bob"],
shop:["#2B8150",`<path ${F} d="M4.500 10h15v11h-15z"/><path ${P} d="M12.500 13.500H17V21h-4.500z"/><path class="f a" d="M4 3h16l2 6a2.500 2.500 0 0 1-5 0 2.500 2.500 0 0 1-5 0 2.500 2.500 0 0 1-5 0 2.500 2.500 0 0 1-5 0z"/><path ${S} d="M7 9l1-6M12 9V3M17 9l-1-6"/>`,"bob"],
works:["#D9711C",`<path ${F} d="M2.500 21V9.500l6 3.500V9.500l6 3.500V4.500H19L20.500 21z"/><path ${P} d="M5.500 16h3v2.500h-3zM11 16h3v2.500h-3z"/><path class="s a" d="M16.800 2c1.400-1.200 2.700.4 4.200-.8"/>`,"rise"],
office:["#1F5FAF",`<path ${F} d="M4.500 3h10v18h-10z"/><path ${F} d="M14.500 9h5v12h-5z"/><path class="p a" d="M7 6h2v2H7zM10.500 6h2v2h-2zM7 10.500h2v2H7zM10.500 10.500h2v2h-2zM7 15h2v2H7zM10.500 15h2v2h-2z"/><path ${S} d="M2.500 21h19"/>`,"blink"],
care:["#8A4F9E",`<path ${F} d="M3 11l9-7.500L21 11v10H3z"/><path class="p a" d="M12 18.500c-3.400-2.200-4.300-3.700-3.800-5.100.6-1.500 2.700-1.600 3.800.3 1.100-1.900 3.200-1.800 3.800-.3.500 1.400-.4 2.900-3.800 5.100z"/>`,"pop"],
oil:["#D9711C",`<path ${F} d="M6 8.500h10V21H6z"/><path ${F} d="M8 3.500h4.500v5H8z"/><path ${S} d="M16 11h3.500V5.500h-7"/><path class="p a" d="M11 11.500c1.400 1.800 2.100 2.700 2.100 3.700a2.100 2.100 0 0 1-4.200 0c0-1 .7-1.900 2.100-3.700z"/>`,"rise"],
box:["#7A6A3A",`<g class="a"><path ${F} d="M6 3.500h12L20.500 8h-17z"/><path ${F} d="M3.500 8h17v12.500h-17z"/><path ${P} d="M10 8h4v5h-4z"/></g>`,"pop"],
search:["#F2C21F",`<g class="a"><circle ${F} cx="10" cy="10" r="6"/><path ${S} d="M14.5 14.5 20 20"/><path class="s" style="stroke:#fff" d="M7.5 8.6a3 3 0 0 1 2.6-2"/></g>`,"wig"],
scale:["#1F5FAF",`<path ${S} d="M12 4v16M7 20h10"/><g class="a"><path ${S} d="M5 7h14"/><path ${F} d="M3 13l2-6 2 6a2 2 0 0 1-4 0z"/><path ${F} d="M17 13l2-6 2 6a2 2 0 0 1-4 0z"/></g>`,"tilt"],
tools:["#D9711C",`<path class="f a" d="M14.7 6.3a4 4 0 0 0-5.4 5.1L4 16.7 7.3 20l5.3-5.3a4 4 0 0 0 5.1-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>`,"wig"],
camera:["#F2C21F",`<path ${F} d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle class="p a" cx="12" cy="13" r="3.5"/>`,"pop"],
gear:["#8C8F8A",`<g class="a"><path ${S} d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/><circle ${F} cx="12" cy="12" r="5"/><circle ${P} cx="12" cy="12" r="2"/></g>`,"spin"],
paper:["#1F5FAF",`<path ${F} d="M6 3h8l4 4v14H6z"/><path class="s a" d="M9 11h6M9 14h6M9 17h4"/><path ${P} d="M14 3v4h4"/>`,"blink"],
can:["#F2C21F",`<g class="a"><path ${F} d="M7 5h10v15a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1z"/><path ${S} d="M7 9h10M7 16h10M10 3h4"/></g>`,"squash"],
bottle:["#2B8150",`<path ${F} d="M10 2h4v4l2 3v12a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V9l2-3z"/><circle class="p a" cx="11.5" cy="17" r="1.1"/><circle class="p a" cx="13" cy="13" r=".8"/>`,"rise"],
apple:["#C23A2C",`<path ${F} d="M12 8c-2-2-7-1.5-7 4 0 4 3 8 5 8 1 0 1.3-.5 2-.5s1 .5 2 .5c2 0 5-4 5-8 0-5.5-5-6-7-4z"/><path ${S} d="M12 8V5"/><path class="a" style="fill:#2B8150;stroke:currentColor;stroke-width:1.5" d="M12 5c1-2 3-2.5 4.5-2-.5 1.8-2.5 2.6-4.5 2z"/>`,"wig"],
battery:["#2B8150",`<rect ${S} x="6" y="5" width="12" height="16" rx="2"/><path ${S} d="M10 2.5h4"/><rect class="f a" x="8.5" y="8" width="7" height="10.5" rx="1"/>`,"fill"],
laptop:["#D9711C",`<rect ${F} x="4" y="5" width="16" height="11" rx="1.5"/><path ${S} d="M2 19h20"/><path class="s a" style="stroke:#fff" d="M7.5 9h5M7.5 12h8"/>`,"type"],
printer:["#5B3E8C",`<path ${S} d="M7 9V3h10v6"/><path class="p a" d="M7 13h10v8H7z"/><rect ${F} x="3" y="9" width="18" height="7" rx="2"/>`,"feed"],
bulb:["#F2C21F",`<path class="f a" d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/><path ${S} d="M9.5 19h5M10.5 22h3"/>`,"glow"],
flask:["#A8326A",`<path ${F} d="M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path ${S} d="M9 3h6"/><circle class="p a" cx="11" cy="17" r="1.2"/><circle class="p a" cx="14" cy="14.5" r=".9"/>`,"rise"],
trash:["#5E6366",`<path ${F} d="M6 8h12l-1 13H7z"/><path ${S} d="M10 11v7M14 11v7"/><g class="a"><path ${S} d="M4 6h16M10 6V4h4v2"/></g>`,"lid"],
desktop:["#1F5FAF",`<rect ${F} x="3" y="4" width="18" height="12" rx="1.5"/><path ${S} d="M9 20h6M12 16v4"/><path class="s a" style="stroke:#fff" d="M7 8l3 2-3 2M12 12h4"/>`,"blink"],
phone:["#1F5FAF",`<g class="a"><rect ${F} x="7" y="2.5" width="10" height="19" rx="2"/><path class="s" style="stroke:#fff" d="M11 18h2"/></g>`,"buzz"],
tablet:["#1F5FAF",`<g class="a"><rect ${F} x="5" y="3" width="14" height="18" rx="2"/><circle ${P} cx="12" cy="18" r=".8"/></g>`,"bob"],
disk:["#5E6366",`<rect ${F} x="4" y="3" width="16" height="18" rx="2"/><g class="a"><circle ${P} cx="12" cy="11" r="5"/><path ${S} d="M12 11l3-3"/></g>`,"spin"],
server:["#5E6366",`<rect ${F} x="4" y="3" width="16" height="7" rx="1.5"/><rect ${F} x="4" y="14" width="16" height="7" rx="1.5"/><circle class="a" style="fill:#7CE3A1" cx="8" cy="6.5" r="1.2"/><circle class="a" style="fill:#7CE3A1" cx="8" cy="17.5" r="1.2"/>`,"blink"],
gamepad:["#5B3E8C",`<path ${F} d="M7 8h10a4 4 0 0 1 4 4v3a3 3 0 0 1-5.4 1.8L14.5 15h-5l-1.1 1.8A3 3 0 0 1 3 15v-3a4 4 0 0 1 4-4z"/><path class="s" style="stroke:#fff" d="M8 10.5v3M6.5 12h3"/><circle class="p a" cx="16" cy="12" r="1.1"/>`,"pop"],
watch:["#1F5FAF",`<path ${S} d="M9 6V3h6v3M9 18v3h6v-3"/><rect ${F} x="7" y="6" width="10" height="12" rx="2.5"/><path class="s a" style="stroke:#fff" d="M12 9v3l2 1"/>`,"blink"],
tv:["#1F5FAF",`<rect ${F} x="2.5" y="5" width="19" height="13" rx="2"/><path ${S} d="M8 21h8M9 2l3 3 3-3"/><path class="s a" style="stroke:#fff" d="M5.5 8.5h13"/>`,"scan"],
router:["#1F5FAF",`<rect ${F} x="3" y="13" width="18" height="7" rx="2"/><path ${S} d="M7 13V9"/><g class="a"><path ${S} d="M14 9a4 4 0 0 1 5 0M12.5 6.3a7 7 0 0 1 8 0"/></g><circle ${P} cx="7" cy="16.5" r="1"/>`,"blink"],
switch:["#1F5FAF",`<rect ${F} x="2" y="8" width="20" height="8" rx="2"/><g class="a"><circle cx="6" cy="12" r="1.1" style="fill:#7CE3A1"/><circle cx="10" cy="12" r="1.1" style="fill:#7CE3A1"/><circle cx="14" cy="12" r="1.1" style="fill:#7CE3A1"/></g><path class="s" style="stroke:#fff" d="M18 11v2"/>`,"blink"],
projector:["#5B3E8C",`<rect ${F} x="2" y="8" width="14" height="9" rx="2"/><circle ${P} cx="9" cy="12.5" r="2.5"/><path class="s a" d="M17.5 10.5l4-2M17.5 15l4 2"/>`,"blink"],
monitor:["#1F5FAF",`<rect ${F} x="3" y="4" width="18" height="12" rx="1"/><path ${S} d="M12 16v4M8 20h8"/><path class="a" style="fill:rgba(255,255,255,.7)" d="M6 7h5v3H6z"/>`,"blink"],
keyboard:["#5E6366",`<rect ${F} x="2" y="7" width="20" height="10" rx="2"/><g class="a"><path class="s" style="stroke:#fff" d="M6 10.5h.01M9 10.5h.01M12 10.5h.01M15 10.5h.01M18 10.5h.01M8 14h8"/></g>`,"type"],
plug:["#F2C21F",`<path ${S} d="M9 2v5M15 2v5M12 17v5"/><path class="f a" d="M6 7h12v4a6 6 0 0 1-12 0z"/>`,"glow"],
chip:["#2B8150",`<path ${S} d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><rect ${F} x="6" y="6" width="12" height="12" rx="1.5"/><rect class="a" style="fill:#F2C21F" x="10" y="10" width="4" height="4"/>`,"blink"],
link:["#8C8F8A",`<path class="s a" d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1"/><path ${S} d="M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>`,"wig"],
car:["#C23A2C",`<g class="a"><path ${F} d="M3 15.5v-3l2-5h11l3 5h2v3z"/><circle ${P} cx="7.5" cy="16.5" r="2"/><circle ${P} cx="16.5" cy="16.5" r="2"/></g><path class="s" style="opacity:.5" d="M1 20h4"/>`,"drive"],
tree:["#2B8150",`<path ${S} d="M12 22v-6"/><path class="f a" d="M12 2c3.5 0 6 2.7 6 6.2 0 .5 0 1-.2 1.5A4 4 0 0 1 16 17H8a4 4 0 0 1-1.8-7.3C6 9.2 6 8.7 6 8.2 6 4.7 8.5 2 12 2z"/>`,"sway"],
mirror:["#8C8F8A",`<ellipse ${F} cx="12" cy="10" rx="6" ry="8"/><path ${S} d="M12 18v4M9 22h6"/><path class="s a" style="stroke:#fff" d="M9.2 7.5l2.6-2M9.2 10.5l4.6-4"/>`,"blink"],
cup:["#F2C21F",`<path ${F} d="M6 7h12l-1.5 14h-9z"/><path ${S} d="M5 7h14M12 7l2-5h3"/><path class="s a" style="stroke:#fff" d="M8.5 12h7"/>`,"bob"],
glass:["#7FB0F0",`<path ${F} d="M7 3h10l-1.5 18h-7z"/><path class="p a" d="M8 10h8l-1 10H9z"/>`,"slosh"],
jar:["#E3B53C",`<path ${S} d="M8 3h8v3H8z"/><path ${F} d="M6 8a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path class="p a" d="M9 12h6v4H9z"/>`,"pop"],
m1:["#E3B53C",`<path ${S} d="M8 2l3 7M16 2l-3 7"/><g class="a"><circle ${F} cx="12" cy="15" r="6"/><path ${P} d="M12 12l.9 1.9 2.1.3-1.5 1.4.4 2.1-1.9-1-1.9 1 .4-2.1-1.5-1.4 2.1-.3z"/></g>`,"wig"],
m2:["#A9AEB2",`<path ${S} d="M8 2l3 7M16 2l-3 7"/><g class="a"><circle ${F} cx="12" cy="15" r="6"/><circle ${P} cx="12" cy="15" r="2.4"/></g>`,"wig"],
m3:["#B07A45",`<path ${S} d="M8 2l3 7M16 2l-3 7"/><g class="a"><circle ${F} cx="12" cy="15" r="6"/><circle ${P} cx="12" cy="15" r="1.6"/></g>`,"wig"],
sprout:["#2B8150",`<path ${S} d="M12 21v-8"/><g class="a"><path ${F} d="M12 13C12 8 8 6 4 6c0 4 3 7 8 7z"/><path ${F} d="M12 11c0-4 3-6 7-6 0 3.5-2.5 6-7 6z"/></g>`,"sway"],
recycle:["#2B8150",`<g class="a"><path ${S} d="M14.22 5.15A7.2 7.2 0 0 1 19.20 12.25"/><path ${F} d="M18.85 14.22 22.75 11.29 17.42 9.56 Z"/><path ${S} d="M16.82 17.35A7.2 7.2 0 0 1 8.18 18.11"/><path ${F} d="M6.65 16.82 7.25 21.66 11.41 17.92 Z"/><path ${S} d="M4.96 13.50A7.2 7.2 0 0 1 8.62 5.64"/><path ${F} d="M10.50 4.96 6.01 3.05 7.17 8.53 Z"/></g>`,"spin"],
target:["#C23A2C",`<circle ${F} cx="12" cy="12" r="9"/><circle ${P} cx="12" cy="12" r="5.5"/><circle class="f a" cx="12" cy="12" r="2.2"/>`,"pop"],
school:["#1F5FAF",`<path ${F} d="M3 10l9-6 9 6v11H3z"/><path class="p" d="M10 21v-5h4v5"/><path class="s" d="M12 4V1"/><path class="a" style="fill:#F2C21F;stroke:currentColor;stroke-width:1.2" d="M12 1h4l-1 1 1 1h-4z"/>`,"flag"],
globe:["#1F5FAF",`<circle ${F} cx="12" cy="12" r="9"/><g class="a"><path class="s" style="stroke:#fff;opacity:.8" d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></g><path style="fill:#4DB57B" d="M7 7.5c1.5-.5 3 .5 3 2s-2 2-3 3-2-.5-2.3-1.7C5 9.5 5.8 8 7 7.5zM15 13c1.2-.3 3 .5 3 1.8s-1.8 2.7-3 2.7-1.5-1-1.2-2.3.1-1.9 1.2-2.2z"/>`,"spin2"],
lock:["#8C8F8A",`<rect ${F} x="5" y="11" width="14" height="10" rx="2"/><path class="s a" d="M8 11V8a4 4 0 0 1 8 0v3"/>`,"bob"],
award:["#F2C21F",`<path ${S} d="M8 2l3 7M16 2l-3 7"/><g class="a"><circle ${F} cx="12" cy="15" r="6"/><path ${P} d="M12 11.8l1 2 2.2.3-1.6 1.6.4 2.2-2-1-2 1 .4-2.2-1.6-1.6 2.2-.3z"/></g>`,"spin2"],
barcode:["#1F5FAF",`<path ${S} d="M4 6v12M7 6v12M11 6v12M14 6v12M18 6v12M20 6v12"/><path style="fill:none;stroke:currentColor;stroke-width:2.8" d="M9 6v12M16 6v12"/><path ${S} d="M2 4v-1.5h3M22 4v-1.5h-3M2 20v1.5h3M22 20v1.5h-3"/><path class="a" style="stroke:#E2402F;stroke-width:2.2;stroke-linecap:square" d="M2.5 8.5h19"/>`,"scan"],
check:["#2B8150",`<circle ${F} cx="12" cy="12" r="9.5"/><path class="s a" style="stroke:#fff;stroke-width:2.4" d="M7.5 12.5l3 3 6-6.5"/>`,"draw"],
plus:["#2B8150",`<circle ${F} cx="12" cy="12" r="9.5"/><path class="s a" style="stroke:#fff;stroke-width:2.4" d="M12 7.5v9M7.5 12h9"/>`,"pop"],
warn:["#F2C21F",`<path ${F} d="M12 3l10 18H2z"/><path class="s a" d="M12 10v5M12 18h.01"/>`,"blink"],
down:["#1F5FAF",`<path class="s a" d="M12 3v12M7 10l5 5 5-5"/><path ${S} d="M5 20h14"/>`,"bob"],
qr:["#1F1A14",`<path class="p" d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3z"/><path class="s" d="M5.5 5.5h2v2h-2zM16.5 5.5h2v2h-2zM5.5 16.5h2v2h-2zM14 14h2M19 14h2v2M14 18v3M17 17h1v4h3M21 19v2"/><path class="a" style="stroke:#F2C21F;stroke-width:2.2;stroke-linecap:square" d="M2 8h20"/>`,"scan"],
up:["#1F5FAF",`<path class="s a" d="M12 16V4M7 9l5-5 5 5"/><path ${S} d="M5 20h14"/>`,"bob"]};
const EM={"🔎":"search","⚖":"scale","🛠":"tools","📷":"camera","⚙":"gear","📄":"paper","🥫":"can","🍾":"bottle","🫒":"oil","🍎":"apple","🔋":"battery","💻":"laptop","🖨":"printer","💡":"bulb","🧪":"flask","🗑":"trash","🖥":"desktop","📱":"phone","📲":"tablet","💾":"disk","🗄":"server","🎮":"gamepad","⌚":"watch","📺":"tv","📡":"router","🔀":"switch","📽":"projector","🔲":"monitor","⌨":"keyboard","🔌":"plug","🧩":"chip","🔗":"link","🚗":"car","🌳":"tree","🪞":"mirror","🥤":"cup","🥛":"glass","🍯":"jar","🥇":"m1","🥈":"m2","🥉":"m3","🌱":"sprout","♻":"recycle","🎯":"target","🏫":"school","🌍":"globe","🔒":"lock","🏅":"award","✓":"check","➕":"plus","⚠":"warn","⬇":"down","⬆":"up","🔳":"qr","💊":"pill","👕":"shirt","🪑":"chair","🧱":"brick","🔩":"bolt","🪵":"wood","🍖":"meat","🛞":"tyre","💉":"syringe","🛢":"drum","🌀":"filter","🪫":"carbat","🧴":"brake","🧊":"cool","🧻":"rag","🪣":"bucket","⚗":"solvent","🎨":"brush","💧":"drop","💨":"spray","🖌":"ink","📦":"box"};
const RE=new RegExp("("+Object.keys(EM).map(reEsc).join("|")+")\\uFE0F?","gu");
/* Estilo «serigrafía de plantilla»: una plancha de color plano desplazada (como la sombra dura de las tarjetas)
   y encima el trazo de tinta cortado con los puentes de la letra stencil. Sin degradados. */
const defs=document.createElementNS("http://www.w3.org/2000/svg","svg");defs.setAttribute("width","0");defs.setAttribute("height","0");defs.setAttribute("aria-hidden","true");defs.style.position="absolute";
defs.innerHTML='<defs><mask id="ic-cut" maskUnits="userSpaceOnUse" x="-4" y="-4" width="32" height="32"><rect x="-4" y="-4" width="32" height="32" fill="#fff"/><path d="M11.35 -4h1.3v9.6h-1.3zM-4 14.35h8.6v1.3H-4zM19.4 14.35H28v1.3h-8.6z" fill="#000"/></mask>'+
 '<pattern id="ic-dots" patternUnits="userSpaceOnUse" width="2.4" height="2.4" patternTransform="rotate(30)"><circle cx="1.2" cy="1.2" r=".55" fill="#fff" fill-opacity=".55"/></pattern></defs>';
document.body.prepend(defs);
/* cada icono arranca en un punto distinto de su ciclo para que no se muevan todos a la vez */
let seq=0;
const html=k=>{const d=I[k];if(!d)return"";if(O3.has(k))return`<span class="ic o3 o3-${k}" aria-hidden="true"></span>`;const n=seq++,dl=-((n*0.73)%2.4).toFixed(2);
 return `<span class="ic" data-a="${d[2]}" style="--ic:${d[0]};--dl:${dl}s;--rg:${(n%3)}" aria-hidden="true"><svg viewBox="0 0 24 24"><g class="pl">${d[1]}</g><g class="ink" mask="url(#ic-cut)">${d[1]}</g><g class="em"><path d="M20.2 3.6l1.6-1.6M21.4 7h2.2M17.6 1.6V-.6"/></g></svg></span>`};
const SKIP=/^(SCRIPT|STYLE|TEXTAREA|TITLE|INPUT)$/;
function swap(root){if(!root)return;if(root.nodeType===3){root=root.parentNode;if(!root)return}
 if(root.nodeType!==1||root.closest&&root.closest("svg"))return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];let n;while(n=w.nextNode()){RE.lastIndex=0;if(RE.test(n.data))L.push(n)}
 L.forEach(n=>{const p=n.parentNode;if(!p||SKIP.test(p.nodeName)||(p.closest&&p.closest("svg")))return;
  if(p.nodeName==="OPTION"){n.data=n.data.replace(RE,"").replace(/^\s+/,"");return}
  const t=document.createElement("template");t.innerHTML=esc(n.data).replace(RE,(m,e)=>html(EM[e]));n.replaceWith(t.content)})}
swap(document.body);
new MutationObserver(ms=>{for(const m of ms){if(m.type==="characterData")swap(m.target);else m.addedNodes.forEach(swap)}}).observe(document.body,{childList:true,subtree:true,characterData:true});
return{html,swap,EM}})();
/* v56 · El objeto en 3D de un emoji, y el de un tipo de residuo (vacío si no lo hay) */
const O3E=e=>{const k=ICO.EM[String(e||"").replace(/\uFE0F/g,"")];return O3.has(k)?k:""},o3=(...K)=>K.map(k=>`<i class="o3 o3-${k}" aria-hidden="true"></i>`).join(""),o3T=k=>{const n=O3E((CAT[k]||T[k]||{}).e);return n?o3(n):""};
