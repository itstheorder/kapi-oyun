import { m } from "./money";
import type { CastKey } from "./cast";

export type Visual = "defne" | "phone" | "door" | "arkasoda" | "hud" | "sonuc" | "loca" | "dosya" | "takvim" | "takvim3" | "takvim4" | "kartvizit" | "locadis" | "ladder2" | "arkakapi" | "zarf" | "bortiedis" | "ladder3" | "otopark" | "uyari" | "klinik" | "arama" | "sokak" | "sahil" | "taksi" | "ev" | "ofis" | "klinikdis";

export interface ChoiceOption {
  key: string;
  label: string;
  beats: Beat[];
  cep?: number;
  locked?: string; // seçilemiyorsa nedeni (önceki kararlar ya da para yetmiyor)
  needCep?: number; // cepte en az bu kadar para olmalı (seçilince ekrandaki cebe bakılır)
  gear?: string; // seçilince alınan şey (ör. senet ödendi)
}

export interface Beat {
  who: CastKey | "sen" | "anlati";
  text: string;
  place?: string;
  visual?: Visual;
  choice?: { id: string; options: ChoiceOption[] };
  name?: string; // konuşanın bu satırda görünen adı (kimliği henüz bilinmiyorsa)
}

export type Flags = Record<string, string>;
export interface SceneDef {
  id: string;
  beats: Beat[];
}

export function introScene(name: string): SceneDef {
  return {
    id: "intro",
    beats: [
      { place: "Moda, ev", who: "anlati", visual: "defne", text: "Bu Defne. Küçük kardeşin. 24 yaşında." },
      { who: "anlati", visual: "defne", text: "Beş gündür eve gelmedi. Telefonu kapalı." },
      { who: "anlati", visual: "phone", text: "Senden aldığı son mesaj bu oldu." },
      { place: "Kadıköy, karakol, sabah", who: "polis", text: "Yine mi siz? Bakın, kardeşiniz yetişkin bir kadın." },
      { who: "polis", text: "Evden eşyalarının bir kısmını almış. Kendi isteğiyle gitmiş, belli." },
      { who: "sen", text: "Telefonu beş gündür kapalı. Kimse ondan haber almadı." },
      { who: "polis", text: "Kayıt açtık, bekleyeceksiniz. Masamda ondan acil yüzlerce dosya var." },
      { who: "polis", text: "Gençler böyle yapar. Bir sevgili bulur, birkaç hafta ortadan kaybolur. Sonra döner." },
      { who: "anlati", visual: "dosya", text: "Polis için Defne sadece bir dosya numarası. Onu kimse aramayacak." },
      { place: "Moda, ev, akşam", who: "anne", text: "Polis ne dedi?" },
      { who: "sen", text: "Kendi gitmiş diyorlar. Beklememizi söylediler." },
      { who: "anne", text: `Defne öyle bir kız değil ${name}. Bir yere gidecek olsa bana söylerdi.` },
      { who: "anne", text: "Süleyman Ağabey aradı. Babanın eski dostu. Defne'yi duymuş, akşam uğrayacakmış." },
      { who: "anlati", visual: "door", text: "Saat dokuzda kapı çalıyor." },
      { who: "suleyman", text: "Uzun zaman oldu. Babanın hakkı çok üstümde, Allah rahmet eylesin." },
      { who: "suleyman", text: "Defne'yi duydum. En son nerede görülmüş?" },
      { who: "sen", text: "Arka Soda diye bir yerde. Son mesajında öyle yazıyor." },
      { who: "suleyman", visual: "arkasoda", text: "Bilirim orayı. Moda'da küçük bir bar, gençlerin takıldığı bir yer. Kapısında ben duruyorum." },
      { who: "suleyman", visual: "arkasoda", text: "Mekanın sahibi Rıza Bey kapıya birini daha arıyor." },
      { who: "suleyman", text: "Gel benimle çalış. Oraya gelen gidenin hepsi kapıdan geçer. Defne'yi gören biri mutlaka çıkar." },
      { who: "sen", text: "Ne zaman başlıyorum?" },
      { who: "suleyman", text: "Bu gece." },
    ],
  };
}

export function briefing(name: string): SceneDef {
  return {
    id: "brifing",
    beats: [
      { place: "Arka Soda, kapı, 22:40", who: "anlati", visual: "arkasoda", text: "Arka Soda. Moda'nın ara sokaklarında, yirmi beş kişilik küçük bir bar." },
      { who: "suleyman", text: `Dinle ${name}. Bu kapıda tek bir iş var: kim girer, kim girmez. Karar senin.` },
      { who: "suleyman", visual: "sonuc", text: "İçeri aldığın herkes kasaya para bırakır. Ama yanlış adamı alırsan içeride olay çıkar." },
      { who: "suleyman", visual: "sonuc", text: "Sarhoşu alırsan kavga çıkar. Reşit olmayanı alırsan polis gelir, ceza yazar. Hepsi Rıza Bey'in cebinden çıkar." },
      { who: "suleyman", visual: "hud", text: "Doğru insanları alırsan mekanın itibarı artar. Kasa, itibar ve içerideki kişi sayısı yukarıda yazar." },
      { who: "suleyman", visual: "loca", text: "Bu işte adın çıkarsa seni daha büyük mekanlar ister. Rıza Bey memnun kalırsa seni Bebek'teki Loca'ya önerir." },
      { who: "suleyman", visual: "loca", text: "Büyük kulüp, daha çok insan demek. Defne'yi tanıyan birini bulma şansın da artar." },
      { who: "suleyman", text: "Hadi. Kapılar açılıyor." },
    ],
  };
}

export function afterNight1(name: string): SceneDef {
  return {
    id: "n1",
    beats: [
      { place: "Moda, ev, ertesi gün", who: "anlati", visual: "defne", text: "Defne'nin odası. Yatağı toplu. Dolabı yarı boş." },
      { who: "anne", text: "Süleyman'ı yıllardır görmemiştim. Birden çıkıp geldi." },
      { who: "anne", text: `O kapıda ne işin var senin ${name}?` },
      { who: "sen", text: "Defne'yi bulana kadar oradayım anne." },
    ],
  };
}

export function afterNight2(): SceneDef {
  return {
    id: "n2",
    beats: [
      { place: "Dört gün sonra", who: "anlati", visual: "takvim", text: "Arada iki gece daha kapıdaydın. Defne'den hâlâ haber yok." },
      { who: "anne", text: "Bir şey öğrendin mi?" },
      { who: "sen", text: "Daha değil anne." },
      { place: "Arka Soda, kapı", who: "riza", text: "Bundan sonra kapıda bu kağıt duracak. Kara liste." },
      { who: "riza", text: "Bu adamlar benim mekanıma bir daha girmeyecek. Gözünü dört aç." },
    ],
  };
}

export function afterNight3(): SceneDef {
  return {
    id: "n3",
    beats: [
      { place: "İki gün sonra", who: "anlati", visual: "takvim3", text: "O numarayı iki günde yüz kere aradın. Hep kapalı. Ama artık bir şey biliyorsun: Defne yaşıyor." },
      { who: "anlati", text: "Annene söylemedin. Mesaj öyle istiyordu." },
      { place: "Arka Soda, kapı", who: "suleyman", text: "Cuma geceleri burası taşar. Kuyruk köşeye kadar uzar." },
      { who: "suleyman", text: "Kalabalıkta herkesi tek tek süzemezsin. Ama hata yaparsan da kimse affetmez." },
    ],
  };
}

export function afterNight4(name: string): SceneDef {
  return {
    id: "n4",
    beats: [
      { place: "Beş gün sonra", who: "anlati", visual: "takvim4", text: "Bir hafta oldu. Kapıda yüzlerce yüz gördün, hiçbiri Defne değildi." },
      { place: "Moda, ev", who: "anne", text: `Polis aradı mı ${name}?` },
      { who: "sen", text: "Aramadı anne. Aramayacaklar da." },
      { who: "anne", text: "O zaman sen bul onu." },
      { who: "anne", text: "Baban da bir ara birine borçlanmıştı. Doktor derlerdi adamına. Allah korusun, Defne de öyle birine bulaşmasın." },
    ],
  };
}

export function afterNight5(name: string): SceneDef {
  const after: Beat[] = [
    { who: "suleyman", text: `Rıza Bey cuma günü seni izleyecek ${name}. İyi iş çıkarırsan seni Bebek'teki Loca'ya önerir.` },
    { who: "sen", text: "Sen ne dersin abi? Takım elbiseli adam kimdi?" },
    { who: "suleyman", text: "O adamı daha önce hiç görmedim. Uzak dur ondan." },
  ];
  const quiet: Beat = { who: "sen", text: "Bir şey yok abi. Defne'nin iş yerinden bir arkadaşı, merak etmiş." };
  return {
    id: "n5",
    beats: [
      { place: "Arka Soda, kapanış", who: "anlati", visual: "kartvizit", text: "Kartvizitin önünde tek kelime var: LOCA. Arkasında el yazısıyla: Perşembe, 01:00. Arka kapı." },
      { who: "anlati", visual: "kartvizit", text: "Defne'nin el yazısı. Bunu şimdilik bir tek sen biliyorsun." },
      { who: "suleyman", text: "Ece'yle uzun konuştunuz. Ne istedi o kız?" },
      {
        who: "anlati",
        visual: "kartvizit",
        text: "Süleyman'a ne söyleyeceksin?",
        choice: {
          id: "kartvizit",
          options: [
            {
              key: "suleyman",
              label: "Kartviziti göster",
              beats: [
                { who: "sen", text: "Defne'nin çantasından düşmüş. Arkasında bir not var." },
                { who: "suleyman", text: "Perşembe, arka kapı... Loca'ya bizim gibiler kapıdan bile giremez. Ama kapısında çalışırsan içeride kim var kim yok, hepsini görürsün." },
                { who: "suleyman", text: "İyi ki bana söyledin. Tek başına oraya gidersen başına iş açarsın." },
                ...after,
              ],
            },
            {
              key: "agabey",
              label: "Geçiştir, Ağabey'e sor",
              beats: [
                quiet,
                { who: "anlati", text: "Kartviziti cebine koydun. Bu şehirde herkesi tanıyan biri varsa o da Ağabey. Yarın gece ona soracaksın." },
                ...after,
              ],
            },
            {
              key: "kimse",
              label: "Kimseye söyleme",
              beats: [
                quiet,
                { who: "suleyman", text: "Peki." },
                { who: "anlati", text: "Süleyman sana bir süre baktı. Sonra sigarasını yaktı." },
                ...after,
              ],
            },
          ],
        },
      },
    ],
  };
}

export function verdictScene(pass: boolean, name: string, extra: number): SceneDef {
  const nights = extra ? `Altı gece ve ${extra} ekstra vardiya` : "Altı gece";
  return pass
    ? {
        id: "karar",
        beats: [
          { place: "Arka Soda, 04:00", who: "riza", text: `${nights}dir seni izliyorum ${name}. Kapıda gözün var.` },
          { who: "riza", visual: "loca", text: "Loca'nın müdürü Selim eski arkadaşımdır. Kapıya güvenilir birini arıyor. Seni önereceğim." },
          { who: "suleyman", text: "Hayırlı olsun. Ben de seninle geliyorum, merak etme." },
        ],
      }
    : {
        id: "karar",
        beats: [
          { place: "Arka Soda, 04:00", who: "riza", text: `${nights}dir seni izliyorum ${name}. Fena değilsin ama henüz hazır değilsin.` },
          { who: "riza", visual: "loca", text: "Biraz daha burada çalış. Kasayı ve mekanın itibarını toparla, o zaman seni Loca'ya öneririm." },
          { who: "suleyman", text: "Moralini bozma. Bir vardiya daha, olur bu iş." },
        ],
      };
}

export function locaIntro(name: string): SceneDef {
  return {
    id: "locaintro",
    beats: [
      { place: "Bir hafta sonra, Bebek", who: "anlati", visual: "locadis", text: "Bebek sahili. Kapının önünde sıra sıra lüks arabalar, vale bekleyen insanlar. Loca." },
      { who: "selim", text: `Rıza seni çok övdü ${name}. Ben Selim. Burada işler Arka Soda'daki gibi yürümez.` },
      { who: "selim", text: "Kapüşonlu, tişört giyen giremez. Saat birden sonra sadece rezervasyon listesindekiler girer." },
      { who: "selim", text: "Bir de bazı misafirlerimiz var ki onlara kural işlemez. Onları bekletmek, bu işi bırakmak demek." },
      { who: "suleyman", text: "Burada herkes birini tanır. Gözünü dört aç, ağzını kapalı tut." },
      { who: "sen", text: "Defne buraya geldiyse, onu gören biri mutlaka vardır." },
      { who: "anlati", visual: "ladder2", text: "Loca'da harcanan para Arka Soda'nın birkaç katı. Selim Bey memnun kalırsa yol şehrin en büyük kulübüne çıkar." },
    ],
  };
}

export function afterLoca1(flags: Flags = {}): SceneDef {
  const told = flags.kartvizit === "suleyman";
  return {
    id: "l1",
    beats: [
      { place: "Bebek, sabaha karşı", who: "anlati", text: "Tek gecede Arka Soda'nın bir haftalık kasası kadar para döndü. Ama kimse Defne'yi tanımıyor gibiydi." },
      { who: "suleyman", text: "Acele etme. Burada insanlar konuşmaz, ama dikkat edersen gözleri konuşur." },
      ...(told
        ? ([
            { who: "sen", text: "Kartvizitteki not perşembe diyordu. Saat bir, arka kapı." },
            { who: "suleyman", text: "O zaman perşembe gecesi saat birde bir mola verirsin. Kapıya ben bakarım." },
          ] as Beat[])
        : ([
            { who: "anlati", visual: "kartvizit", text: "Perşembe, 01:00. Arka kapı. Perşembe gecesi saat birde bir bahane bulup arka kapıya çıkacaksın." },
          ] as Beat[])),
    ],
  };
}

export function afterLoca2(name: string, flags: Flags = {}): SceneDef {
  const alone = flags.kartvizit === "kimse";
  const door: Beat[] = alone
    ? [
        { place: "Loca, arka kapı, 01:00", who: "anlati", visual: "arkakapi", text: "Saat birde mola verip arka kapıya çıktın. Kimse yoktu. Yerde yeni söndürülmüş bir sigara, havada tanıdık bir parfüm." },
        { who: "anlati", text: "Kapının dibinde bir kibrit kutusu duruyordu. Üzerinde tek kelime: KLİNİK." },
        { who: "anlati", text: "Defne'nin parfümü. Birkaç dakika önce buradaydı. Ve sana bir şey bırakmış." },
      ]
    : [
        { place: "Loca, arka kapı, 01:00", who: "anlati", visual: "arkakapi", text: "Saat birde mola verip arka kapıya çıktın. Kimse yoktu. Yerde yeni söndürülmüş bir sigara, havada tanıdık bir parfüm." },
        { who: "anlati", text: "Sokağın başında farları kapalı bir araba yavaşça uzaklaştı." },
        { who: "anlati", text: "Defne'nin parfümü. Buraya kadar gelmiş ama seni beklememiş. Ya da biri beklemesine izin vermemiş." },
      ];
  return {
    id: "l2",
    beats: [
      ...door,
      { place: "Loca, kapanış", who: "sen", text: "Takım elbiseli adam Haluk'un adamıymış. Arka Soda'ya Defne'yi sormaya gelen oydu." },
      { who: "suleyman", text: `Haluk'tan uzak dur ${name}. Bu şehirde borcu olan herkes ona borçlu.` },
    ],
  };
}

export function afterLoca3(name: string): SceneDef {
  return {
    id: "l3",
    beats: [
      { place: "Bebek, sahil, 04:30", who: "sen", text: "Defne burada Deniz adıyla çalışıyormuş. VIP masalarına bakıyormuş." },
      { who: "suleyman", text: "Deniz mi? Bilmiyordum." },
      { who: "anlati", text: "Süleyman bir süre denize baktı. Sigarasını yakarken eli hafifçe titriyordu." },
      { who: "sen", text: "Melis, Haluk'un masasında Doktor diye birinden bahsedildiğini söyledi." },
      { who: "suleyman", text: "Bebek'te herkesin bir Doktor hikayesi vardır. Çoğu uydurma." },
      { who: "suleyman", text: `Eve git ${name}. Annene bir şey söyleme, boşuna üzülmesin.` },
    ],
  };
}

export function afterLoca4(): SceneDef {
  return {
    id: "l4",
    beats: [
      { place: "Moda, ev, pazar", who: "anne", text: "Tamer uğradı. Seni sordu. Büyük {adam} olmuşsun diyor." },
      { who: "sen", text: "Kapıda duruyorum anne, büyük {adam} değil." },
      { who: "anne", text: "Defne'nin odasını toplamaya kıyamıyorum." },
    ],
  };
}

export function afterLoca5(): SceneDef {
  const tail: Beat[] = [
    { who: "anlati", text: "Haluk, Defne'den bir şey istiyor. Orhan silahlı. Ve sen hâlâ kimin kime çalıştığını bilmiyorsun." },
  ];
  return {
    id: "l5",
    beats: [
      { place: "Loca, kapanış", who: "suleyman", text: "Yarın Selim seni izleyecek. Kafanı topla. Başka hiçbir şey düşünme." },
      { place: "Loca, bar, 04:05", who: "profesor", text: "Yarın büyük gece demek kardeşim. Sana küçük bir hediyem var." },
      { who: "profesor", text: "Selim'in kameraları her yeri görmez. Kapının solu, vale köşesi, sigara içilen yer. Oralar kördür." },
      { who: "profesor", text: "Kapıda insanlar cebine bir şey sıkıştırmak ister. Nerede durduğunu bilmek iyidir." },
      {
        who: "anlati",
        text: "Ağabey'e ne diyeceksin?",
        choice: {
          id: "hediye",
          options: [
            {
              key: "kabul",
              label: "Teşekkür et, aklında tut",
              beats: [
                { who: "sen", text: "Sağ ol Ağabey. Aklımda." },
                { who: "profesor", text: "Bir gün sen de bana bir iyilik yaparsın." },
              ],
            },
            {
              key: "ret",
              label: "Gerek yok de",
              beats: [
                { who: "sen", text: "Sağ ol ama gerek yok. Ben para almıyorum." },
                { who: "profesor", text: "Doğru adamsın. Selim'in şansı varmış." },
              ],
            },
          ],
        },
      },
      { place: "Bebek, arka sokak, 04:20", who: "anlati", text: "Vardiya bitince Orhan arka sokakta seni bekliyordu." },
      { who: "orhan", text: "Bu gece hostes kızla konuştun. Melis. Gördüm." },
      { who: "orhan", visual: "zarf", text: "Sana ne anlattıysa söyle, bu zarf senin. Kırk bin lira. Bu ay kirayı dert etmezsin." },
      {
        who: "anlati",
        visual: "zarf",
        text: "Orhan'a ne diyeceksin?",
        choice: {
          id: "zarf",
          options: [
            {
              key: "soyle",
              label: "Melis'in anlattıklarını söyle",
              cep: m(10000),
              beats: [
                { who: "sen", text: "Deniz'in Haluk'un masasında çok vakit geçirdiğini söyledi. O kadar." },
                { who: "orhan", text: "Bu kadarı yeter." },
                { who: "anlati", text: "Zarfı cebine koydun. İçinde kırk bin lira vardı." },
                ...tail,
              ],
            },
            {
              key: "sus",
              label: "Bir şey bilmiyorum de",
              beats: [
                { who: "sen", text: "Melis'le konuşmadım. Bir şey bilmiyorum." },
                { who: "orhan", text: "Peki. Ama ben her şeyi bir kere sorarım." },
                { who: "anlati", text: "Orhan zarfı cebine geri koydu ve karanlığa yürüdü." },
                ...tail,
              ],
            },
          ],
        },
      },
    ],
  };
}

export function nazliScene(name: string, flags: Flags = {}): SceneDef {
  return {
    id: "nazli",
    beats: [
      { place: "Bebek, arka sokak, 04:40", who: "anlati", text: "Vardiya bitti. Kapıda sana takılan {karsi}, dediği gibi arka sokakta seni bekliyordu." },
      { who: "nazli", name: "{nazli}", text: `Söz vermiştim ${name}. Hadi, bir şeyler içelim.` },
      {
        who: "anlati",
        text: "Ne yapacaksın?",
        choice: {
          id: "nazli_ilk",
          options: [
            {
              key: "yuru",
              label: "Sen de ona yürü",
              beats: [
                { who: "sen", text: "Bu saatte açık tek yer sahildeki büfe. Gel, ben ısmarlıyorum." },
                { who: "nazli", name: "{nazli}", text: "Dur. Özür dilerim. Sana böyle yaklaşmamalıydım." },
                { who: "nazli", text: "Kapıda rol yapmam gerekiyordu, Selim'in kameraları her yerde. Ben Komiser {nazli}. Defne'yi tanıyorum." },
              ],
            },
            {
              key: "ret",
              label: "İlgilenmiyorum de",
              beats: [
                { who: "sen", text: "Kusura bakma, ilgilenmiyorum. İyi geceler." },
                { who: "nazli", name: "{nazli}", text: "Kendini bir şey sanma. Seninle içmeye gelmedim." },
                { who: "nazli", text: "Ben polisim. Komiser {nazli}. Defne'yi tanıyorum." },
              ],
            },
          ],
        },
      },
      { who: "nazli", text: "Defne bizim için çalışıyordu. Kulüpler üzerinden aklanan parayı aylarca belgeledi." },
      { who: "nazli", text: "Kaydında her şey var, bir isim hariç. Parayı yöneten adam. Herkes ona Doktor diyor ama yüzünü gören yok." },
      { who: "nazli", text: "Defne o isim bulunana kadar saklanacak. Yerini ben bile bilmiyorum, bilmemem de daha iyi." },
      ...(flags.kartvizit === "kimse"
        ? ([
            { who: "sen", text: "Arka kapıda bana bir kibrit kutusu bıraktı. Üstünde Klinik yazıyor." },
            { who: "nazli", text: "Klinik... Bunu kimseye gösterme. Kimseye." },
          ] as Beat[])
        : []),
      ...(flags.zarf === "soyle"
        ? ([
            { who: "nazli", text: "Bir şey daha. Melis dün gece işi bıraktı. Biri onu korkutmuş." },
            { who: "nazli", text: "Orhan'la arka sokakta konuştuğunu biliyorum. Bir daha yapma." },
          ] as Beat[])
        : flags.zarf === "sus"
          ? ([{ who: "nazli", text: "Orhan'a bir şey söylememişsin. İyi yaptın. Melis hâlâ işinin başında, bize lazım." }] as Beat[])
          : []),
      { who: "sen", text: "Neden bana daha önce söylemediniz?" },
      { who: "nazli", text: "Çünkü seni o kapıya kimin koyduğunu bilmiyordum. Hâlâ da emin değilim." },
      { who: "nazli", text: "Sen kapıdasın. Bu şehirde gecenin içinden geçen herkes önünden geçiyor. Bana göz ol." },
      { who: "sen", text: "Kardeşimi bulmama yardım edecek misiniz?" },
      { who: "nazli", text: "Doktor'u bulmama yardım et. Kardeşin kendiliğinden ortaya çıkar." },
    ],
  };
}

export function locaVerdict(pass: boolean, name: string, extra: number): SceneDef {
  const nights = extra ? `altı gece ve ${extra} ekstra vardiya` : "altı gece";
  return pass
    ? {
        id: "lkarar",
        beats: [
          { place: "Loca, 05:00", who: "selim", text: `Bu kapıda ${nights} dayandın ${name}. Bebek'te bu az şey değil.` },
          { who: "selim", visual: "ladder2", text: "Bortie'nin sahibi Kerem Bey kapıya güvenilir birini arıyor. Orası şehrin en büyük kulübü. Seni önerdim." },
          { who: "suleyman", text: "Bortie... Kerem'in başı dertte diyorlar. Ama oraya herkes uğrar." },
        ],
      }
    : {
        id: "lkarar",
        beats: [
          { place: "Loca, 05:00", who: "selim", text: `Fena değilsin ${name}. Ama Bebek hata kaldırmaz.` },
          { who: "selim", visual: "ladder2", text: "Kasayı ve itibarı toparla. O zaman seni Bortie'ye öneririm." },
        ],
      };
}

// ================= BORTIE =================
export function bortieIntro(name: string): SceneDef {
  return {
    id: "bortieintro",
    beats: [
      { place: "Bir hafta sonra, Maslak", who: "anlati", visual: "bortiedis", text: "Maslak. Eski bir fabrikadan bozma, üç katlı bir kulüp. Bortie. Bir gecede iki bin kişi geçer bu kapıdan." },
      { who: "kerem", text: `Hoş geldin ${name}. Ben Kerem. Bortie benim. Şimdilik.` },
      { who: "kerem", text: "Kurallar Loca'daki gibi. Bir farkla: konser gecelerinde bilet de soracaksın. Biletteki isim kimlikle aynı olacak." },
      { who: "kerem", text: "İyi iş çıkarırsan iyi para veririm. Gecelik yirmi bin." },
      { who: "suleyman", text: "Kerem'in kulüp yüzünden büyük borcu var. Kime olduğunu herkes bilir, kimse söylemez." },
      { who: "sen", text: "Haluk'a mı?" },
      { who: "suleyman", text: "Sen kapına bak." },
      { who: "anlati", visual: "ladder3", text: "Bortie'de dönen para Loca'nın birkaç katı. Komiser {nazliya} göre gecenin içinden geçen her para buradan da geçiyor." },
    ],
  };
}

export function afterBortie1(): SceneDef {
  return {
    id: "b1",
    beats: [
      { place: "Maslak, 05:00", who: "anlati", text: "Tek gecede yüzlerce kimlik, yüzlerce yüz. Defne'ye benzeyen kimse yoktu." },
      { place: "Telefon, gizli numara", who: "nazli", text: "Kerem kulübü ayakta tutmak için borç almış. Para Doktor'dan geliyorsa izi buradan sürebiliriz. Kimden aldığını öğren." },
      { who: "sen", text: "Kapıdakine kimse hesap göstermez." },
      { who: "nazli", text: "Kapıdakine herkes bir şey söyler. Sen dinle yeter." },
    ],
  };
}

export function afterBortie2(): SceneDef {
  return {
    id: "b2",
    beats: [
      { place: "Maslak, kapanış", who: "suleyman", text: "Orhan'ı Kerem'in odasına sen mi aldın? İyi yaptın. O adamı kapıda tutmak olmaz." },
      { who: "sen", text: "Haluk'un parasını mı istedi?" },
      { who: "suleyman", text: "Haluk'un parası diye bir şey yok. Haluk da birine çalışır." },
      { who: "sen", text: "Doktor'a mı?" },
      { who: "suleyman", text: "O adı burada yüksek sesle söyleme." },
      { place: "Taksi, 05:20", who: "anlati", visual: "uyari", text: "Eve dönerken telefonun titredi. Bilinmeyen numara. Tek satır." },
      { who: "anlati", visual: "uyari", text: "Geri aradın. Kapalı. Ama yazış şeklini tanıyorsun. Defne." },
    ],
  };
}

export function afterBortie3(flags: Flags = {}): SceneDef {
  const al = flags.canta === "al";
  return {
    id: "b3",
    beats: [
      ...(al
        ? ([
            { place: "Maslak, kapanış", who: "suleyman", text: "Bu gece için sağ ol. Bunu unutmam." },
            { who: "sen", text: "Çantada ne vardı?" },
            { who: "suleyman", text: "Bilmesen daha iyi. Ben de bilmiyorum zaten." },
          ] as Beat[])
        : ([
            { place: "Maslak, kapanış", who: "suleyman", text: "Kural kural, haklısın. Ama bazı kapıları kapatınca tekrar açmak zor olur." },
            { who: "anlati", text: "Süleyman bütün gece telefonla konuştu. Hep sesini alçaltarak." },
          ] as Beat[])),
      { place: "Telefon, gizli numara", who: "nazli", text: "Bu hafta kapıda olağan dışı bir şey oldu mu?" },
      {
        who: "anlati",
        text: "{nazliya} ne diyeceksin?",
        choice: {
          id: "nazli",
          options: [
            {
              key: "anlat",
              label: "Çantalı adamı anlat",
              beats: [
                { who: "sen", text: "Süleyman'ın kimliksiz bir misafiri vardı. Elinde siyah bir evrak çantası." },
                { who: "nazli", text: "Süleyman. Babanın arkadaşı, değil mi?" },
                { who: "nazli", text: "Bunu kimseye söyleme. Ben bakacağım." },
                { who: "anlati", text: "Telefonu kapattığında elin ağırlaşmıştı. Babanın en eski dostunu bir polise anlatmıştın." },
              ],
            },
            {
              key: "sakla",
              label: "Bir şey olmadı de",
              beats: [
                { who: "sen", text: "Olağan bir hafta. Kalabalık, o kadar." },
                { who: "nazli", text: "Peki. Ama bir şey saklıyorsan, bunu tek başına taşıyamazsın." },
                { who: "anlati", text: "Süleyman seni bu kapıya getiren adamdı. Onu bir polise anlatmak sana ağır geldi." },
              ],
            },
          ],
        },
      },
    ],
  };
}

export function afterBortie4(name: string, flags: Flags = {}): SceneDef {
  return {
    id: "b4",
    beats: [
      { place: "Bortie, otopark, 04:30", who: "anlati", visual: "otopark", text: "Vardiya bitince otoparka indin. Süleyman siyah bir arabanın yanında duruyordu." },
      { who: "anlati", visual: "otopark", text: "Arabanın camı yarıya kadar inikti. Süleyman içeri bir zarf uzattı." },
      { who: "anlati", visual: "otopark", text: "Zarfı alan elin parmaklarında bir dolma kalem vardı. Cam kalktı, araba sessizce çıktı." },
      ...(flags.nazli === "anlat" ? ([{ who: "anlati", text: "Otoparkın karşısında, motoru çalışan bir sivil araç da vardı. Sonradan fark ettin." }] as Beat[]) : []),
      { who: "suleyman", text: `Gördün demek. Otur ${name}. Sana bir şey anlatmam lazım.` },
      { who: "suleyman", text: "Babanın borcu vardı. Büyük bir borç. Öldüğünde o borç bana kaldı." },
      { who: "suleyman", text: "Yıllardır o borcu ödemek için birine çalışıyorum. Kapılar, zarflar, kimin girip kimin girmeyeceği." },
      { who: "suleyman", text: "Seni o kapıya ben koymadım. Üstümdeki adam istedi. Defne'nin {abisi} kapıda dursun, gözümün önünde olsun dedi." },
      { who: "sen", text: "Defne'yi o mu kaçırdı?" },
      { who: "suleyman", text: "Defne kaçmadı, saklanıyor. O adam da onu arıyor. Sen kapıda durdukça Defne'nin bir gün sana geleceğini biliyor." },
      { who: "sen", text: "Adı ne?" },
      { who: "suleyman", text: "Bilsem bile söyleyemem. Söylersem ikimiz de biteriz." },
      { who: "suleyman", text: "Ben bu şehirde fazla kaldım. Bundan sonra kendine dikkat et." },
      { who: "anlati", text: "Süleyman kalktı, ceketini ilikledi, bir daha arkasına bakmadan otoparktan çıktı." },
      { place: "Ertesi gün", who: "anlati", text: "Süleyman'ın telefonu kapalıydı. Evinin ışıkları yanmıyordu. Sabaha karşı tek bir mesaj gelmişti: \"Kusura bakma. Gitmem lazımdı. Annene iyi bak.\"" },
    ],
  };
}

export function afterBortie5(flags: Flags = {}): SceneDef {
  return {
    id: "b5",
    beats: [
      { place: "Maslak, sahil yolu, 05:10", who: "nazli", text: "Süleyman dün sabah şehirden çıktı. Ya da çıkarıldı. Henüz bilmiyoruz." },
      ...(flags.nazli === "anlat"
        ? ([{ who: "nazli", text: "Senin sayende onu izliyorduk. Yine de gözümüzün önünden kayboldu. Biri ona haber verdi." }] as Beat[])
        : ([{ who: "nazli", text: "Keşke daha önce bilseydik. Onu kimse izlemiyordu." }] as Beat[])),
      { who: "nazli", text: "Bir şey daha. Haluk, Kerem'den alacağını bir şirkete devretmiş. Artık Kerem'in borcu o şirkete. Kâğıt üstünde sahibi yok." },
      { who: "nazli", text: "Kerem'in odasına bu hafta biri girip çıkmış. Giriş defterinde yok, kameralarda da yok." },
      { who: "sen", text: "Kameralarda nasıl olmaz?" },
      { who: "nazli", text: "Kameraların nerede olduğunu bilen biri." },
      ...(flags.iyilik === "evet"
        ? ([{ who: "anlati", text: "Ağabey'in kimliksiz arkadaşını o gece bir daha görmedin. Çıkış kapısından hiç çıkmamıştı." }] as Beat[])
        : []),
    ],
  };
}

export function bortieVerdict(pass: boolean, name: string, extra: number, flags: Flags = {}): SceneDef {
  const nights = extra ? `altı gece ve ${extra} ekstra vardiya` : "altı gece";
  if (!pass)
    return {
      id: "bkarar",
      beats: [
        { place: "Bortie, 05:00", who: "kerem", text: `Fena değilsin ${name}. Ama bu kapı hata kaldırmaz.` },
        { who: "kerem", text: "Kasayı ve itibarı toparla. Bir vardiya daha." },
      ],
    };
  return {
    id: "bkarar",
    beats: [
      { place: "Bortie, 05:00", who: "kerem", text: `Bu kapıyı ${nights} tuttun ${name}. Sağ ol.` },
      { who: "kerem", text: "Ama bu benim son gecemdi. Bortie satıldı. Borcumu alan şirket kulübü de aldı." },
      { who: "sen", text: "Kime sattın?" },
      { who: "kerem", text: "Bilmiyorum. Avukatlar geldi, imzaladım, bitti. Adamın yüzünü bile görmedim." },
      { place: "Maslak, sahil yolu, 05:40", who: "nazli", text: "Doktor'un parası artık Bortie'de. Ama Doktor'un kendisi orada değil." },
      { who: "nazli", visual: "klinik", text: "Paranın izi Nişantaşı'nda bir yere çıkıyor. Üyelikle girilen bir kulüp. Adı Klinik." },
      ...(flags.kartvizit === "kimse"
        ? ([
            { who: "sen", text: "Klinik. Defne'nin Loca'da bıraktığı kibrit kutusunda bu yazıyordu." },
            { who: "nazli", text: "O zaman Defne de oraya bakıyormuş. Biz geç kaldık." },
          ] as Beat[])
        : []),
      { who: "nazli", text: "Kapısına güvenilir birini arıyorlarmış. Kerem seni önermiş. Kabul et." },
      { who: "anlati", visual: "klinik", text: "Klinik. Kapısında isim sorulmayan, yüzün yetmediği bir yer." },
    ],
  };
}

// ================= KLİNİK =================
export function klinikIntro(name: string): SceneDef {
  return {
    id: "klinikintro",
    beats: [
      { place: "Nişantaşı, 21 Aralık", who: "anlati", visual: "klinik", text: "Nişantaşı'nda tabelası olmayan bir kapı. İçeri sadece üyeler girer. Klinik." },
      { who: "nazli", text: `Kerem seni önerdi, ben de üstüne bastım. Klinik'in kapısı artık sende ${name}.` },
      { who: "nazli", text: "Doktor'un parası buradan geçiyor. Kimin girip çıktığını bana sen söyleyeceksin." },
      { place: "Klinik, ofis", who: "leyla", text: "Ben Leyla. Kulübü ben yönetirim. Sahibini sorma, ben de bilmem." },
      { who: "leyla", text: "Burada üye kartı kimlikten önemlidir. Kartı olmayan, süresi dolan, başkasının kartıyla gelen girmez." },
      { who: "leyla", text: "Gecelik yirmi sekiz bin. Bir de şunu bil: burada kimse kimseyi tanımaz. Sen de tanımazsın." },
    ],
  };
}

export function afterKlinik1(): SceneDef {
  return {
    id: "k1",
    beats: [
      { place: "Nişantaşı, 05:10", who: "anlati", text: "Eve dönerken telefonun çaldı. Gizli numara." },
      { place: "Telefon, gizli numara", who: "suleyman", text: "Klinik'e girmişsin. Duydum." },
      { who: "sen", text: "Süleyman Ağabey? Neredesin sen?" },
      { who: "suleyman", text: "Türkmenistan'dayım. Aşkabat. Burada bir inşaatta bekçilik yapıyorum. Kimse burada beni aramaz." },
      { who: "suleyman", text: "Orada kimseye güvenme. Kurucu üyelere hiç." },
      { who: "sen", text: "Kim haber verdi sana? Neden kaçtın?" },
      { who: "suleyman", text: "Kalsaydım, bir gün o otoparkta ben de bir zarfın içinden çıkardım. Beni arama. Annene selam söyle." },
    ],
  };
}

export function afterKlinik2(): SceneDef {
  return {
    id: "k2",
    beats: [
      { place: "Klinik, ofis, kapanış", who: "leyla", text: "Bir şey daha. Kasada babanın imzasıyla bir senet var. Teminatı annenin oturduğu ev." },
      { who: "leyla", text: "Senedin tamamını kimse kapıda çalışarak kapatamaz. Süleyman yıllarca her ay taksidini ödedi." },
      { who: "leyla", text: "Süleyman gidince üç taksit birikti. Yüz yirmi bin. Ödenirse senet kasada uyur. Ödenmezse icraya gider." },
      { who: "sen", text: "Senedin sahibi kim?" },
      { who: "leyla", text: "Söyledim. Burada kimse kimseyi tanımaz." },
      {
        who: "anlati",
        text: "Birikmiş taksitler ne olacak?",
        choice: {
          id: "senet_k2",
          options: [
            {
              key: "odedi",
              label: "Şimdi öde",
              needCep: m(30000),
              cep: -m(30000),
              gear: "senet",
              beats: [
                { who: "leyla", text: "Makbuzun. Bundan sonraki taksitler de gecikmesin." },
                { who: "anlati", text: "Cebin boşaldı ama annenin evi bu ay güvende." },
              ],
            },
            {
              key: "sonra",
              label: "Sonra öderim",
              beats: [
                { who: "leyla", text: "Ne zaman getirirsen. Ama çok bekletme, icra beklemez." },
                { who: "anlati", text: "Kapanışlarda kasaya uğrayıp ödeyebilirsin." },
              ],
            },
          ],
        },
      },
    ],
  };
}

export function afterKlinik3(flags: Flags = {}): SceneDef {
  return {
    id: "k3",
    beats: [
      { place: "Nişantaşı, arka sokak, 04:50", who: "anlati", text: flags.defne_kapi === "al" ? "Defne arka sokakta bekliyordu. Saçını kesmiş, boyamış. Yine de o." : "Kapıda çevirdiğin Defne arka sokakta bekliyordu. Saçını kesmiş, boyamış. Yine de o." },
      { who: "defne", text: "{Abi}. Kızma. Başka yolu yoktu." },
      { who: "defne", text: "Kayıtta her şey var, bir yüz hariç. Doktor, Klinik'in kurucu üyelerinden biri." },
      { who: "defne", text: "{nazlinin} ekibinde sızıntı var. Süleyman'a kaçmadan önce biri haber verdi." },
      { who: "defne", text: "Bana bir yer lazım. Birkaç gün." },
      {
        who: "anlati",
        text: "Defne'ye ne diyeceksin?",
        choice: {
          id: "defne_plan",
          options: [
            {
              key: "nazli",
              label: "{nazliya} güven, onunla buluş",
              beats: [
                { who: "sen", text: "{nazli} seni korur. Sızıntı varsa onu da o bulur." },
                { who: "defne", text: "Peki. Senin için. Ama bir şey olursa kaydı sen sakla." },
              ],
            },
            {
              key: "sakla",
              label: "Seni ben saklarım",
              beats: [
                { who: "sen", text: "Kimseye söyleme. Benim evde kal. {nazliya} bile." },
                { who: "defne", text: "Annemin yanına gidemem, orayı biliyorlar. Seninkini bilmiyorlar. Umarım." },
              ],
            },
          ],
        },
      },
    ],
  };
}

export function afterKlinik4(flags: Flags = {}): SceneDef {
  return {
    id: "k4",
    beats: [
      ...(flags.k4 === "al"
        ? ([{ place: "Klinik, 04:30", who: "anlati", text: "Ağabey'in kartsız misafiri sabaha karşı yukarıdan indi. Koltuğunun altında Kerem'in dosyaları vardı." }] as Beat[])
        : ([{ place: "Klinik, 04:30", who: "anlati", text: "Ağabey misafirini kapıda bıraktı, tek başına çıktı. Bütün gece yukarıda kaldı." }] as Beat[])),
      { place: "Telefon, gizli numara", who: "nazli", text: "Kurucu üyelerin listesini buldum. Beş kişi." },
      { who: "nazli", text: "Selim Gür. Haluk Bayrak. Yurt dışında iki ortak. Bir de Öner Tüter." },
      { who: "nazli", text: "Haluk'un hesapları çökmüş, kaçmaya hazırlanıyor. Doktor oysa, yılbaşından önce yakalamalıyız." },
      { who: "sen", text: "Öner Tüter yıllardır gelir. Herkes ona Ağabey der." },
      { who: "nazli", text: "Herkesin bir Ağabey'i vardır. Bana Haluk lazım." },
      ...(flags.defne_plan === "sakla"
        ? ([
            { place: "Moda, ev, 05:30", who: "anlati", text: "Eve döndüğünde Defne pencerenin kenarında, ışığı kapatmış oturuyordu." },
            { who: "defne", text: "Sokağın başında bir araba var. İki saattir çalışıyor, kimse inmiyor." },
            { who: "sen", text: "Uyu. Sabaha kadar ben bakarım." },
          ] as Beat[])
        : ([
            { place: "Telefon, 05:30", who: "anlati", text: "Eve dönerken telefona tek satır mesaj düştü. Defne'den." },
            { who: "defne", text: "{nazli} beni bir otele yerleştirdi. Kapıda iki polis var. Yine de uyuyamıyorum." },
          ] as Beat[])),
    ],
  };
}

export function afterKlinik5(flags: Flags = {}, hasRecorder = false): SceneDef {
  return {
    id: "k5",
    beats: [
      { place: "Klinik, üst kat, 04:40", who: "anlati", text: "Kapanışta yukarı çıktın. Ağabey pencerenin önünde, elinde dolma kalemle bir şeyler yazıyordu." },
      ...(hasRecorder ? ([{ who: "anlati", text: "Cebindeki ses kayıt cihazının küçük ışığı yanıyordu." }] as Beat[]) : []),
      { who: "profesor", text: "Haluk yarın gidiyor. Borcu çok, kalbi zayıf. Ben kalıyorum." },
      { who: "profesor", text: "Bu şehirde her kapının bir anahtarı vardır kardeşim. Ben anahtarları toplarım." },
      { who: "profesor", text: "Yılbaşından sonra Klinik'in kapısının başı sen ol. Maaşının üstüne haftada altmış bin. İlk hafta şimdiden peşin." },
      {
        who: "anlati",
        text: "Ağabey zarfı masaya bıraktı.",
        choice: {
          id: "teklif",
          options: [
            {
              key: "kabul",
              label: "Zarfı al",
              cep: m(15000),
              beats: [
                { who: "sen", text: "Sağ ol Ağabey." },
                { who: "profesor", text: "Ben sağ olayım. Baban da böyle derdi." },
              ],
            },
            {
              key: "ret",
              label: "Düşüneyim de",
              beats: [
                { who: "sen", text: "Biraz düşüneyim Ağabey." },
                { who: "profesor", text: "Düşün. Ama yılbaşından önce. Ondan sonra teklifler değişir." },
              ],
            },
          ],
        },
      },
    ],
  };
}

// ---- final: seçimlerin ve paranın sona etkisi ----
export const ESCAPE_COST = m(25000);
export interface FinalCtx { cep: number; gear: string[]; bribeTotal: number }

// Nazlı'ya güven ve Ağabey'e yakınlık: oyun boyunca verilen kararların toplamı
export function endingScores(f: Flags, c: FinalCtx) {
  let nazli = 0;
  let agabey = 0;
  if (f.kartvizit === "kimse") nazli++;
  if (f.kartvizit === "agabey") agabey++;
  if (f.zarf === "sus") nazli++;
  if (f.zarf === "soyle") agabey++;
  if (f.hediye === "ret") nazli++;
  if (f.hediye === "kabul") agabey++;
  if (f.canta === "ret") nazli++;
  if (f.canta === "al") agabey++;
  if (f.nazli === "anlat") nazli++;
  if (f.iyilik === "evet") agabey++;
  if (f.defne_plan === "nazli") nazli++;
  if (f.k4 === "ret") nazli++;
  if (f.k4 === "al") agabey++;
  if (f.teklif === "kabul") agabey += 2;
  if (c.bribeTotal >= m(8000)) agabey++;
  const evidence = c.gear.includes("kayit") || (f.defne_plan === "nazli" && nazli >= 4);
  return { nazli, agabey, evidence };
}

export function finaleScene(name: string, f: Flags, c: FinalCtx): SceneDef {
  const sc = endingScores(f, c);
  const senet = c.gear.includes("senet");
  const goodLock = !sc.evidence ? "Elinde ona karşı kanıt yok" : sc.agabey > sc.nazli ? "{nazli} sana güvenmiyor" : undefined;
  const hidden = f.defne_plan === "sakla";
  return {
    id: "final",
    beats: [
      { place: "Klinik, üst kat, 00:40", who: "anlati", text: "Gece yarısı geçti. Aşağıda müzik, yukarıda tek bir lamba. Ağabey seni çağırttı." },
      { who: "profesor", text: "Gel kardeşim. Otur. Yeni yılın ilk sözü senin olsun." },
      { who: "anlati", text: "Masada dolma kalem duruyordu. Bortie'nin otoparkında zarfı alan elin parmaklarındaki kalem." },
      { who: "sen", text: "Otoparktaki arabada sen vardın." },
      { who: "profesor", text: "Bana Doktor derler. Hiç doktor olmadım. Ama insanların neresinin ağrıdığını bilirim." },
      { who: "profesor", text: "Baban da benim için çalışırdı. Süleyman da. Sen de çalışıyorsun, farkında değilsin sadece." },
      ...(senet
        ? ([{ who: "profesor", text: "Taksitleri ödemişsin. Akıllıca. Senet kasada uyuyor, elimde annenin evi kalmadı." }] as Beat[])
        : ([{ who: "profesor", text: "Babanın senedi kasamda. Taksitler gecikti. Bir imzamla annenin evi icraya gider." }] as Beat[])),
      { who: "profesor", text: "Defne'nin elindeki kayıt bana gelsin. Sen de bu kapıda kal. Herkes kazanır." },
      ...(c.gear.includes("kayit") ? ([{ who: "anlati", text: "Cebindeki kayıt cihazı dün geceki konuşmayı saklıyordu. Bu geceyi de kaydediyordu." }] as Beat[]) : []),
      {
        who: "anlati",
        text: "Ne yapacaksın?",
        choice: {
          id: "son",
          options: [
            {
              key: "iyi",
              label: "Kaydı {nazliya} ver",
              locked: goodLock,
              beats: [
                { who: "sen", text: "Kayıt sana gelmeyecek Ağabey. Bu gece kimse kapıdan çıkmıyor." },
                { who: "anlati", text: "Merdivenlerde ayak sesleri. {nazli} ve ekibi kapıdaydı. Ağabey kalemini kapattı, cebine koydu." },
                { who: "profesor", text: "Baban da inatçıydı kardeşim." },
                { who: "nazli", text: "Öner Tüter. Doktor. Yılın ilk gözaltısı." },
                { place: "Moda, ev, 1 Ocak", who: "defne", text: "{Abi}. Bitti mi?" },
                senet
                  ? { who: "anne", text: "İkiniz birden kapıdan girdiniz. Başka bir şey istemiyorum." }
                  : { who: "anne", text: "Ev icraya düştü, mahkemeye kaldı dediler. Olsun. İkiniz de buradasınız." },
              ],
            },
            {
              key: "notr",
              label: "Defne'yi şehirden çıkar",
              needCep: ESCAPE_COST,
              cep: -ESCAPE_COST,
              beats: [
                { who: "sen", text: "Düşüneyim Ağabey. Yeni yıl, yeni teklifler." },
                { place: "Edirne yolu, 1 Ocak, 06:10", who: "anlati", text: "Defne'yi sabaha karşı arabaya bindirdin. Cebindeki paranın hepsi bir şoföre ve bir pasaporta gitti." },
                { who: "defne", text: "Kayıt bende kalsın. Bir gün biri dinler." },
                { who: "anlati", text: "Defne sınırı geçti. Öner Tüter'in kartı Klinik'te hâlâ geçerli. Sen her gece o kapıda duruyorsun." },
              ],
            },
            {
              key: "kotu_ajan",
              label: "Teklifi kabul et",
              beats: [
                { who: "sen", text: "Tamam Ağabey. Kapı bende." },
                { who: "profesor", text: "Hoş geldin kardeşim. Babanın oğluna yakışır." },
                { who: "anlati", text: "Ertesi hafta Defne'den tek bir mesaj geldi. \"Sen de mi {abi}?\" Sonra numarası kapandı." },
                { who: "anlati", text: "Klinik'in kapısı senin. Kimin girip kimin giremeyeceğine artık sen değil, o karar veriyor." },
              ],
            },
            {
              key: "kotu_kayip",
              label: "Hiçbir şey söyleme, çık",
              beats: [
                { who: "anlati", text: "Bir şey demeden kalktın. Ağabey arkandan seslenmedi bile." },
                ...(hidden
                  ? ([{ place: "Moda, 2 Ocak", who: "anlati", text: "İki gün sonra eve döndüğünde kapı açıktı. Defne yoktu. Kimseye söylememiştin, kimse aramadı." }] as Beat[])
                  : ([{ place: "Telefon, 2 Ocak", who: "nazli", text: "Defne'nin kaldığı yeri bulmuşlar. Geç kaldık. Sızıntıyı hâlâ bilmiyorum." }] as Beat[])),
                { who: "anlati", text: "Öner Tüter'in kartı Klinik'te hâlâ geçerli. Defne'den bir daha haber alamadın." },
              ],
            },
          ],
        },
      },
    ],
  };
}

export const ENDINGS: Record<string, { title: string; kind: "iyi" | "notr" | "kotu"; text: string }> = {
  iyi: { title: "İyi son", kind: "iyi", text: "Doktor yakalandı. Defne eve döndü." },
  notr: { title: "Nötr son", kind: "notr", text: "Defne kurtuldu ama Doktor serbest. Sen hâlâ kapıdasın." },
  kotu_ajan: { title: "Kötü son", kind: "kotu", text: "Ağabey'in adamı oldun. Defne seninle konuşmuyor." },
  kotu_kayip: { title: "Kötü son", kind: "kotu", text: "Defne'den bir daha haber alamadın. Doktor serbest." },
};

export const FINAL_MESSAGES = ["İyiyim.", "Beni arama.", "Kimseye söyleme. Annem dahil.", "Kapıda kal."];

export const NAMES: Record<string, string> = {
  suleyman: "Süleyman Ağabey",
  profesor: "Ağabey",
  tamer: "Tamer",
  kenan: "Kenan",
  sinan: "Sinan",
  ece: "Ece",
  anne: "Annen",
  defne: "Defne",
  riza: "Rıza Bey",
  polis: "Komiser Yardımcısı",
  selim: "Selim Bey",
  haluk: "Haluk Bey",
  orhan: "Orhan",
  melis: "Melis",
  nazli: "Komiser {nazli}",
  nur: "Nur Hanım",
  duru: "Duru",
  arda: "Arda",
  ozan: "Ozan",
  bora: "Kaan",
  can: "Can",
  kerem: "Kerem Bey",
  leyla: "Leyla Hanım",
};

// Görseli olmayan anlatı ekranında üst kısım boş kalmasın: yere ve metne göre uygun görsel
export function sceneVisualFor(place: string, text: string): Visual {
  const p = place.toLocaleLowerCase("tr-TR");
  const t = text.toLocaleLowerCase("tr-TR");
  if (p.startsWith("telefon") || /telefon(un|a)? (çaldı|titredi)|mesaj|gizli numara|aradı/.test(t)) return "arama";
  if (p.includes("otopark")) return "otopark";
  if (p.includes("taksi") || p.includes("yolu")) return p.includes("sahil") ? "sahil" : "taksi";
  if (p.includes("sahil")) return "sahil";
  if (p.includes("arka sokak") || p.includes("sokak")) return "sokak";
  if (p.includes("ofis") || p.includes("üst kat")) return "ofis";
  if (p.includes("ev")) return "ev";
  if (p.includes("gün sonra")) return "takvim";
  if (p.includes("arka soda")) return "arkasoda";
  if (p.includes("loca") || p.includes("bebek")) return "locadis";
  if (p.includes("bortie") || p.includes("maslak")) return "bortiedis";
  if (p.includes("klinik") || p.includes("nişantaşı")) return "klinikdis";
  return "sokak";
}
