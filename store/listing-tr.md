# Translate Switch - Çeviri Anahtarı — Chrome Web Mağazası sayfası (Türkçe)

## Summary (≤132 chars)
Yalnızca seçtiğiniz dili Chrome'un cihaz içi çevirmeniyle çevirir. ⌘K / Ctrl+K ile açıp kapatın; orijinal için üzerine gelin.

## Description
Translate Switch, sayfadaki yalnızca yabancı dildeki cümleleri sizin dilinize çevirir ve geri kalan her şeyi olduğu gibi bırakır. Sayfayı yeniden yüklemez veya yeniden oluşturmaz; Chrome'un cihaz üzerinde çalışan yerleşik çevirmenini veya isteğe bağlı Claude ya da Codex CLI motorunu kullanabilirsiniz.

Okuduğunuz sayfanın çevirisini açmak veya kapatmak için ⌘K (Mac) / Ctrl+K (Windows) tuşlarına basın. Anahtar sayfaya bir kez eklendikten sonra araç çubuğundaki simgeye tıklamanız gerekmez.

Özellikler
- ⌘K (Mac) / Ctrl+K (Windows) kısayolu çeviriyi anında açıp kapatır; her klavye düzeniyle çalışır.
- (yerleşik motor) Cihaz içi çeviri (Chrome'un yerleşik Translator API'si). Sayfa içeriği hiçbir sunucuya gönderilmez.
- Claude veya Codex CLI motorunda, çevrilecek sayfaların metni bu bilgisayarda yüklü CLI aracılığıyla Anthropic veya OpenAI’a, sağlayıcının koşulları kapsamında gönderilir. Saklama ve kullanım, sağlayıcının koşullarına ve gizlilik politikasına tabidir.
- Çevrilen metin açık bir arka plan ve noktalı alt çizgiyle vurgulanır; orijinali ve algılanan dili görmek için üzerine gelin.
- Kaynak dil: otomatik algılama veya sabit bir dil. Hedef dil: Chrome'un desteklediği 39 dilden herhangi biri (varsayılan olarak tarayıcınızın dili).
- Site bazında açın ya da tüm sitelere bir kez izin verin. Sayfa açılırken otomatik çeviri yalnızca ayarladığınız sitelerde yapılır; yeni bir sitede yalnızca anahtar eklenir ve çeviriyi ⌘K / Ctrl+K ya da anahtarla açarsınız.
- Taşınabilir, gizlenebilir anahtar düğmesi; ayarlanabilir vurgu rengi.
- Arayüz 40 dilde kullanılabilir.

İlk kullanım (yerleşik motor)
1. Simgeye tıklayın ve “Modeli indir” ile çeviri modelini bir kez indirin (her dil çifti için bir kez; tüm Chrome'da ortak kullanılır).
2. Geçerli sayfayı çevirmek için “Aç” düğmesine tıklayın (veya ⌘K / Ctrl+K tuşlarına basın). Bir sonraki ziyaretinizde anahtarın otomatik eklenmesini istiyorsanız siteye erişim izni verin.
3. Chrome, her yeni sitede ilk çeviriden önce sayfa içinde bir tıklama ister; anahtar “Çevirmek için tıklayın” gösterdiğinde ona basın.

İsteğe bağlı CLI kurulumu (Mac ve Windows)
Kendi Claude Code veya Codex CLI aracınızı yükleyip oturum açın ve Seçenekler’den seçin. İsteğe bağlı nativeMessaging iznini verin, gösterilen ana makine yükleyicisini indirip çalıştırın. Uzantı CLI dağıtmaz veya API anahtarı istemez. Yerleşik motora dönmek izni kaldırır. Ana makineyi kaldırmak için Mac yükleyicisini --uninstall veya Windows yükleyicisini -Uninstall ile çalıştırın.
Claude Code 2.1.336 ve Codex CLI 0.172.0 ile doğrulanmıştır. Diğer sürümler farklı davranabilir; sürüm değiştirdikten sonra işleyişi ve yalıtımı yeniden kontrol edin. Ana makine günlükleri yalnızca zaman, motor, çıkış kodu ve sabit bir hata türünü kaydeder; CLI çıktısını kaydetmez.

İzinler
- storage: ayarlarınızı kaydeder.
- activeTab, scripting: anahtarı simgeye tıkladığınız sekmeye ekler.
- İsteğe bağlı site erişimi: yalnızca açıkça izin verdiğiniz siteler için; böylece anahtar bir dahaki sefere otomatik eklenebilir.
- İsteğe bağlı nativeMessaging: yalnızca CLI motoru seçildiğinde, yüklü yerel ana makineyle iletişim kurmak için istenir.

Chrome 138 veya sonraki bir sürüm gerekir. Çeviri kalitesi seçilen motora bağlıdır.
