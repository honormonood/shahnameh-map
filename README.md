# جهانِ شاهنامه · The world of the Shahnameh

An interactive map of the lands of Ferdowsi's Shahnameh, drawn on the real terrain of the Middle East, Iran and Central Asia.

**[Open the map](https://honormonood.github.io/shahnameh-map/)** · **[Rostam's seven khans](https://honormonood.github.io/shahnameh-map/?story=haftkhan)** · **[Esfandiar's seven khans](https://honormonood.github.io/shahnameh-map/?story=esfandiar)**

[![The seven khans of Rostam on the map](assets/preview.jpg)](https://honormonood.github.io/shahnameh-map/?story=haftkhan)

## هفت‌خانِ رستم

Rostam rides from Sistan to free Kay Kavus from the White Div. The map follows him from khan to khan and shows a scene and a beyt for each one.

| Khan | | Beyt |
| --- | --- | --- |
| 1 | Rakhsh and the lion · رخش و شیر | [سوی رخش رخشان برآمد دمان / چو آتش بجوشید رخش آن زمان](https://ganjoor.net/ferdousi/shahname/kkavoos/sh5#bn18) |
| 2 | The desert without water · بیابانِ بی‌آب | [بیفتاد رستم بر آن گرم خاک / زبان گشته از تشنگی چاک چاک](https://ganjoor.net/ferdousi/shahname/kkavoos/sh6#bn11) |
| 3 | The dragon · اژدها | [بمالید گوش اندر آمد شگفت / بلند اژدها را به دندان گرفت](https://ganjoor.net/ferdousi/shahname/kkavoos/sh7#bn40) |
| 4 | The witch · زنِ جادو | [چو آواز داد از خداوند مهر / دگرگونه‌تر گشت جادو به چهر](https://ganjoor.net/ferdousi/shahname/kkavoos/sh8#bn24) |
| 5 | Olad · اولاد | [بیفگند رستم کمند دراز / به خم اندر آمد سر سرفراز](https://ganjoor.net/ferdousi/shahname/kkavoos/sh9#bn49) |
| 6 | Arzhang Div · ارژنگ دیو | [سر و گوش بگرفت و یالش دلیر / سر از تن بکندش به کردار شیر](https://ganjoor.net/ferdousi/shahname/kkavoos/sh10#bn6) |
| 7 | The White Div · دیوِ سپید | [به تاریکی اندر یکی کوه دید / سراسر شده غار ازو ناپدید](https://ganjoor.net/ferdousi/shahname/kkavoos/sh11#bn21) |

## هفت‌خانِ اسفندیار

Esfandiar rides from Balkh to the Brazen Fort to free his two sisters. His fifth khan, the killing of the Simurgh, has a five-second animation.

[![The Simurgh attacks the wagon of blades and Esfandiar rises from the chest](assets/video/simurgh-animated.webp)](https://honormonood.github.io/shahnameh-map/?story=esfandiar&khan=5)

| Khan | | Beyt |
| --- | --- | --- |
| 1 | The two wolves · دو گرگ | [سراسر به شمشیرشان کرد چاک / گل انگیخت از خون ایشان ز خاک](https://ganjoor.net/ferdousi/shahname/7esfandyar/sh2#bn64) |
| 2 | The lion and the lioness · شیرِ نر و ماده | [ز سر تا میانش به دو نیم گشت / دل شیر ماده پر از بیم گشت](https://ganjoor.net/ferdousi/shahname/7esfandyar/sh3#bn19) |
| 3 | The dragon · اژدها | [به کامش چو تیغ اندر آمد بماند / چو دریای خون از دهان برفشاند](https://ganjoor.net/ferdousi/shahname/7esfandyar/sh4#bn35) |
| 4 | The witch · زنِ جادو | [بینداخت زنجیر در گردنش / بر آن سان که نیرو ببرد از تنش](https://ganjoor.net/ferdousi/shahname/7esfandyar/sh5#bn46) |
| 5 | The Simurgh · سیمرغ | [بر آن تیغها زد دو پا و دو پر / نماند ایچ سیمرغ را زیب و فر](https://ganjoor.net/ferdousi/shahname/7esfandyar/sh6#bn31) |
| 6 | Three days of snow · سه روز برف | [ببارید از ابر تاریک برف / زمینی پر از برف و بادی شگرف](https://ganjoor.net/ferdousi/shahname/7esfandyar/sh7#bn72) |
| 7 | The water without a bottom · دریای بی‌بن | [به دریا سبک‌بار شد بارگی / سپاه اندر آمد به یکبارگی](https://ganjoor.net/ferdousi/shahname/7esfandyar/sh8#bn26) |

A link can open one khan directly, for example [`?story=esfandiar&khan=5`](https://honormonood.github.io/shahnameh-map/?story=esfandiar&khan=5).

## What else is on the map

- 90 places from the poem, each with a verse, a short note and its location today
- 14 stories drawn as routes, from Zahhak to Yazdegerd
- Labels in Persian or English, modern borders, and a button that saves the map as an image

## Sources and limits

- Verses and couplet counts come from the text on [Ganjoor](https://ganjoor.net/ferdousi/shahname). Other editions differ. The English lines are plain translations made for this map.
- The poem does not say where the khans of either hero are, so they are spaced evenly along each road. A name marked with ؟ is unknown or disputed, and that includes Mazandaran.
- Only the Jeyhun is a border the poem states. The other edges between the lands are approximate and soft on purpose.
- Coastlines, rivers and modern borders: [Natural Earth](https://www.naturalearthdata.com/). Terrain: [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/), which combine SRTM, GMTED2010, ETOPO1 and other public elevation data.
- The paintings and the animation are AI-generated in the style of Safavid miniatures. They are not historical works.
- Fonts: Noto Nastaliq Urdu and Markazi Text, under the SIL Open Font License.

## Run it on your computer

The site is static, so any web server works:

```
python3 -m http.server
```

To change it, edit the files in `src/` and build again:

```
npm install
npm run build
```

Places, verses and routes are in `src/data.js`.

The website is published from the `gh-pages` branch. To update it, push `main` there too:

```
git push origin main:gh-pages
```
