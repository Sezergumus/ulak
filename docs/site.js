(() => {
  // English lives in the markup; only the Turkish copy is stored here.
  const TR = {
    title: "Ulak - Windows İçin Doğrudan Yerel Ağ Dosya Paylaşımı",
    skip: "İçeriğe geç",
    nav_how: "Nasıl çalışır",
    nav_tech: "Teknik detaylar",
    h1: "Dosyan yan odaya gidecek, buluta değil.",
    lead: "Ulak, Windows bilgisayarındaki dosya ve klasörleri aynı ağdaki bilgisayar ve telefonlarla doğrudan paylaşır. Yükleme yok, üyelik yok, ikinci kopya yok.",
    cta: "Windows için indir",
    cta_note:
      "Ücretsiz ve açık kaynak. Erken alfa, 21 MB, kurulum gerektirmez.",
    how_title: "Üç adım, tek sefer.",
    s1_t: "Sayıyı karşılaştır",
    s1_d: "Yakındaki bilgisayarlar kendiliğinden görünür. İki ekranda da aynı altı hane çıkar; ikisinde de onayla, eşleşme kalıcı olsun.",
    s2_t: "Kimin göreceğini seç",
    s2_d: "Dosyayı ya da klasörü bırak; davetle, seçtiğin cihazlarla veya ağdaki herkesle paylaş.",
    s3_t: "İhtiyacı olanı alsın",
    s3_d: "Karşı taraf klasöre göz atar, istediğini indirir. Telefonlar QR kodu okutup tarayıcıdan girer.",
    when_title: "Ağlar aksar. Ulak buna hazır.",
    w1_t: "Wi-Fi yarıda koparsa",
    w1_d: "İndirme son kaydedilen noktadan sürdürülür. Dosyanın tamamı kontrol edilmeden “indirildi” denmez.",
    w2_t: "Karşı bilgisayar kapalıysa",
    w2_d: "Yine de izin ver. İzin bekler; iki bilgisayar da açık olduğunda indirebilir.",
    w3_t: "Wi-Fi’dan kabloya geçersen",
    w3_d: "Eşleşen bilgisayarlar modemin verdiği adresle değil, kendi anahtarlarıyla tanınır.",
    w4_t: "Klasör çok büyükse",
    w4_d: "Dosyalar durdukları yerden okunur. Önce ziplenmez, uygulama klasörüne kopyalanmaz.",
    w5_t: "Pencereyi kapatırsan",
    w5_d: "Paylaşım sistem tepsisinde sürer. Ctrl + Alt + U, Ulak’ı her uygulamadan geri getirir.",
    tech_title: "Sınırları belli, açıkça yazılı.",
    tech_lead:
      "İşi Rust çekirdeği yapar; pencere ve komut satırı yalnızca ondan ister. Çalıştığı sınırlar bunlar.",
    t1: "Okuma ve yazma tamponu",
    t2: "Aynı anda aktarım",
    t2v: "4 giden, 4 gelen",
    t3: "Cihaz kimliği",
    t4: "Dosya kontrolü",
    t5: "Misafir bağlantısının süresi",
    t5v: "5 dakika",
    t6: "Misafir oturumunun süresi",
    t6v: "8 saat veya 30 dakika boşta",
    cli: "Komut satırından da",
    d1: "Protokol",
    d2: "Mimari",
    d3: "Neler test edildi",
    dl_title: "Bu akşam iki bilgisayarda dene.",
    zip: "Komut satırıyla zip",
    n1_t: "Windows seni uyaracak",
    n1_d: "Uygulama henüz imzalı değil, bu yüzden SmartScreen çıkabilir. Ek bilgi, ardından Yine de çalıştır’ı seç ya da kaynaktan derle.",
    n2_t: "Bu bir erken alfa",
    n2_d: "Otomatik testler geçiyor. Ayrı bilgisayarlar, gerçek telefonlar, Explorer sürükle-bırak ve 50 GB dosya denemeleri sürüyor.",
    f1: "Kaynak kod",
    f2: "Tüm sürümler",
    f3: "MIT lisansı",
  };
  const nodes = [...document.querySelectorAll("[data-i18n]")];
  const EN = Object.fromEntries(
    nodes.map((el) => [el.dataset.i18n, el.textContent]),
  );
  EN.title = document.title;
  const buttons = [...document.querySelectorAll("[data-set-lang]")];
  const setLang = (lang) => {
    const copy = lang === "tr" ? TR : EN;
    document.documentElement.lang = lang;
    document.title = copy.title;
    nodes.forEach((el) => (el.textContent = copy[el.dataset.i18n]));
    buttons.forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.setLang === lang)),
    );
  };
  const read = () => {
    try {
      return localStorage.getItem("ulak-lang");
    } catch {
      return null;
    }
  };
  buttons.forEach((b) =>
    b.addEventListener("click", () => {
      setLang(b.dataset.setLang);
      try {
        localStorage.setItem("ulak-lang", b.dataset.setLang);
      } catch {
        // The choice still applies to this visit.
      }
    }),
  );
  setLang(
    read() ??
      (navigator.language?.toLowerCase().startsWith("tr") ? "tr" : "en"),
  );

  // Point the download links at the newest release; the markup keeps a working fallback.
  const updateRelease = async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const response = await fetch(
        "https://api.github.com/repos/Sezergumus/ulak/releases?per_page=1",
        { signal: controller.signal },
      );
      if (!response.ok) return;
      const [latest] = await response.json();
      if (!latest?.tag_name) return;
      const link = (extension, selector) => {
        const asset = latest.assets?.find((item) =>
          item.name.endsWith(extension),
        );
        if (asset)
          document
            .querySelectorAll(selector)
            .forEach((el) => (el.href = asset.browser_download_url));
      };
      link(".exe", "[data-release-exe]");
      link(".zip", "[data-release-zip]");
      document
        .querySelectorAll("[data-release-tag]")
        .forEach((el) => (el.textContent = latest.tag_name));
    } catch {
      // Offline or rate limited: the static links still work.
    } finally {
      clearTimeout(timer);
    }
  };
  void updateRelease();
})();
