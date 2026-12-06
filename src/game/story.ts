import type { CastKey } from "./cast";

export type Visual = "defne" | "phone" | "door" | "arkasoda" | "hud" | "sonuc" | "loca" | "dosya" | "takvim" | "takvim3" | "takvim4" | "kartvizit" | "locadis" | "ladder2" | "arkakapi" | "zarf";

export interface ChoiceOption {
  key: string;
  label: string;
  beats: Beat[];
  cep?: number;
}

export interface Beat {
  who: CastKey | "sen" | "anlati";
  text: string;
  place?: string;
  visual?: Visual;
  choice?: { id: string; options: ChoiceOption[] };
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
      { place: "Moda · Ev", who: "anlati", visual: "defne", text: "Bu Defne. Küçük kardeşin. 24 yaşında." },
      { who: "anlati", visual: "defne", text: "Beş gündür eve gelmedi. Telefonu kapalı." },
      { who: "anlati", visual: "phone", text: "Senden aldığı son mesaj bu oldu." },
      { place: "Kadıköy · Karakol · Sabah", who: "polis", text: "Yine mi siz? Bakın, kardeşiniz yetişkin bir kadın." },
      { who: "polis", text: "Evden eşyalarının bir kısmını almış. Kendi isteğiyle gitmiş, belli." },
      { who: "sen", text: "Telefonu beş gündür kapalı. Kimse ondan haber almadı." },
      { who: "polis", text: "Kayıt açtık, bekleyeceksiniz. Masamda ondan acil yüzlerce dosya var." },
      { who: "polis", text: "Gençler böyle yapar. Bir sevgili bulur, birkaç hafta ortadan kaybolur. Sonra döner." },
      { who: "anlati", visual: "dosya", text: "Polis için Defne sadece bir dosya numarası. Onu kimse aramayacak." },
      { place: "Moda · Ev · Akşam", who: "anne", text: "Polis ne dedi?" },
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
      { place: "Arka Soda · Kapı · 22:40", who: "anlati", visual: "arkasoda", text: "Arka Soda. Moda'nın ara sokaklarında, yirmi beş kişilik küçük bir bar." },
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
      { place: "Moda · Ev · Ertesi gün", who: "anlati", visual: "defne", text: "Defne'nin odası. Yatağı toplu. Dolabı yarı boş." },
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
      { place: "Arka Soda · Kapı", who: "riza", text: "Bundan sonra kapıda bu kağıt duracak. Kara liste." },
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
      { place: "Arka Soda · Kapı", who: "suleyman", text: "Cuma geceleri burası taşar. Kuyruk köşeye kadar uzar." },
      { who: "suleyman", text: "Kalabalıkta herkesi tek tek süzemezsin. Ama hata yaparsan da kimse affetmez." },
    ],
  };
}

export function afterNight4(name: string): SceneDef {
  return {
    id: "n4",
    beats: [
      { place: "Beş gün sonra", who: "anlati", visual: "takvim4", text: "Bir hafta oldu. Kapıda yüzlerce yüz gördün, hiçbiri Defne değildi." },
      { place: "Moda · Ev", who: "anne", text: `Polis aradı mı ${name}?` },
      { who: "sen", text: "Aramadı anne. Aramayacaklar da." },
      { who: "anne", text: "O zaman sen bul onu." },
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
      { place: "Arka Soda · Kapanış", who: "anlati", visual: "kartvizit", text: "Kartvizitin önünde tek kelime var: LOCA. Arkasında el yazısıyla: Perşembe, 01:00. Arka kapı." },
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
          { place: "Arka Soda · 04:00", who: "riza", text: `${nights}dir seni izliyorum ${name}. Kapıda gözün var.` },
          { who: "riza", visual: "loca", text: "Loca'nın müdürü Selim eski arkadaşımdır. Kapıya güvenilir birini arıyor. Seni önereceğim." },
          { who: "suleyman", text: "Hayırlı olsun. Ben de seninle geliyorum, merak etme." },
        ],
      }
    : {
        id: "karar",
        beats: [
          { place: "Arka Soda · 04:00", who: "riza", text: `${nights}dir seni izliyorum ${name}. Fena değilsin ama henüz hazır değilsin.` },
          { who: "riza", visual: "loca", text: "Biraz daha burada çalış. Kasayı ve mekanın itibarını toparla, o zaman seni Loca'ya öneririm." },
          { who: "suleyman", text: "Moralini bozma. Bir vardiya daha, olur bu iş." },
        ],
      };
}

export function locaIntro(name: string): SceneDef {
  return {
    id: "locaintro",
    beats: [
      { place: "Bir hafta sonra · Bebek", who: "anlati", visual: "locadis", text: "Bebek sahili. Kapının önünde sıra sıra lüks arabalar, vale bekleyen insanlar. Loca." },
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
      { place: "Bebek · Sabaha karşı", who: "anlati", text: "Tek gecede Arka Soda'nın bir haftalık kasası kadar para döndü. Ama kimse Defne'yi tanımıyor gibiydi." },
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
        { place: "Loca · Arka kapı · 01:00", who: "anlati", visual: "arkakapi", text: "Saat birde mola verip arka kapıya çıktın. Kimse yoktu. Yerde yeni söndürülmüş bir sigara, havada tanıdık bir parfüm." },
        { who: "anlati", text: "Kapının dibinde bir kibrit kutusu duruyordu. Üzerinde tek kelime: KLİNİK." },
        { who: "anlati", text: "Defne'nin parfümü. Birkaç dakika önce buradaydı. Ve sana bir şey bırakmış." },
      ]
    : [
        { place: "Loca · Arka kapı · 01:00", who: "anlati", visual: "arkakapi", text: "Saat birde mola verip arka kapıya çıktın. Kimse yoktu. Yerde yeni söndürülmüş bir sigara, havada tanıdık bir parfüm." },
        { who: "anlati", text: "Sokağın başında farları kapalı bir araba yavaşça uzaklaştı." },
        { who: "anlati", text: "Defne'nin parfümü. Buraya kadar gelmiş ama seni beklememiş. Ya da biri beklemesine izin vermemiş." },
      ];
  return {
    id: "l2",
    beats: [
      ...door,
      { place: "Loca · Kapanış", who: "sen", text: "Takım elbiseli adam Haluk'un adamıymış. Arka Soda'ya Defne'yi sormaya gelen oydu." },
      { who: "suleyman", text: `Haluk'tan uzak dur ${name}. Bu şehirde borcu olan herkes ona borçlu.` },
    ],
  };
}

export function afterLoca3(name: string): SceneDef {
  return {
    id: "l3",
    beats: [
      { place: "Bebek · Sahil · 04:30", who: "sen", text: "Defne burada Deniz adıyla çalışıyormuş. VIP masalarına bakıyormuş." },
      { who: "suleyman", text: "Deniz mi? Bilmiyordum." },
      { who: "anlati", text: "Süleyman bir süre denize baktı. Sigarasını yakarken eli hafifçe titriyordu." },
      { who: "suleyman", text: `Eve git ${name}. Annene bir şey söyleme, boşuna üzülmesin.` },
    ],
  };
}

export function afterLoca4(): SceneDef {
  return {
    id: "l4",
    beats: [
      { place: "Moda · Ev · Pazar", who: "anne", text: "Tamer uğradı. Seni sordu. Büyük {adam} olmuşsun diyor." },
      { who: "sen", text: "Kapıcıyım anne, büyük {adam} değil." },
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
      { place: "Loca · Kapanış", who: "suleyman", text: "Yarın Selim seni izleyecek. Kafanı topla. Başka hiçbir şey düşünme." },
      { place: "Bebek · Arka sokak · 04:20", who: "anlati", text: "Vardiya bitince Orhan arka sokakta seni bekliyordu." },
      { who: "orhan", text: "Bu gece hostes kızla konuştun. Melis. Gördüm." },
      { who: "orhan", visual: "zarf", text: "Sana ne anlattıysa söyle, bu zarf senin. On bin lira. Bu ay kirayı dert etmezsin." },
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
              cep: 10000,
              beats: [
                { who: "sen", text: "Deniz'in Haluk'un masasında çok vakit geçirdiğini söyledi. O kadar." },
                { who: "orhan", text: "Bu kadarı yeter." },
                { who: "anlati", text: "Zarfı cebine koydun. İçinde on bin lira vardı." },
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
      { place: "Bebek · Arka sokak · 04:40", who: "anlati", text: "Vardiya bitti. Arabana yürürken biri ismini söyledi." },
      { who: "nazli", text: `${name}. Korkma. Ben Komiser Nazlı. Defne'yi tanıyorum.` },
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
          { place: "Loca · 05:00", who: "selim", text: `Bu kapıda ${nights} dayandın ${name}. Bebek'te bu az şey değil.` },
          { who: "selim", visual: "ladder2", text: "Bortie'nin sahibi Kerem Bey kapıya güvenilir birini arıyor. Orası şehrin en büyük kulübü. Seni önerdim." },
          { who: "suleyman", text: "Bortie... Kerem'in başı dertte diyorlar. Ama oraya herkes uğrar." },
        ],
      }
    : {
        id: "lkarar",
        beats: [
          { place: "Loca · 05:00", who: "selim", text: `Fena değilsin ${name}. Ama Bebek hata kaldırmaz.` },
          { who: "selim", visual: "ladder2", text: "Kasayı ve itibarı toparla. O zaman seni Bortie'ye öneririm." },
        ],
      };
}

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
  nazli: "Komiser Nazlı",
  nur: "Nur Hanım",
  duru: "Duru",
  arda: "Arda",
  ozan: "Ozan",
  bora: "Bora",
  can: "Can",
};
