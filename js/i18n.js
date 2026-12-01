const DICT = {
  fr: {
    brand: 'Kuvam Décoration',
    nav_home: 'Accueil', nav_catalog: 'Boutique', nav_config: 'Configurateur', nav_contact: 'Contact',
    cart: 'Panier', add_cart: 'Ajouter au panier', added: 'Ajouté au panier', total: 'Total',
    checkout: 'Commander', empty_cart: 'Votre panier est vide.', continue_shopping: 'Continuer mes achats',
    remove: 'Retirer', qty: 'Quantité',
    name: 'Nom complet', phone: 'Téléphone', wilaya: 'Wilaya', select_wilaya: 'Choisir une wilaya',
    address: 'Adresse complète', payment: 'Mode de paiement',
    cod: 'Paiement à la livraison', online: 'Carte bancaire (bientôt disponible)',
    place_order: 'Confirmer la commande', order_ok: 'Merci, votre commande est enregistrée.',
    order_ref: 'Référence :', order_err: 'Une erreur est survenue, merci de réessayer.',
    hero_title: 'Décorez votre intérieur, à votre mesure',
    hero_sub: 'Calligraphies, objets décoratifs et meubles modulables fabriqués à Blida.',
    hero_cta: 'Créer mon meuble', shop_cats: 'Voir la boutique', featured: 'Nos coups de cœur',
    see_all: 'Tout voir', all: 'Tout', no_products: 'Aucun produit dans cette catégorie.',
    not_found: 'Produit introuvable.', delivery_note: 'Paiement à la livraison. Livraison dans toute l’Algérie.',
    configurator_title: 'Configurateur modulaire',
    cfg_intro: 'Choisissez la taille, la finition et le contenu de chaque caisson de 350 mm. Le devis se met à jour en direct.',
    cfg_cols: 'Largeur (colonnes)', cfg_rows: 'Hauteur (rangées)', cfg_finish: 'Finition',
    cfg_plinth: 'Ajouter un socle', cfg_click_hint: 'Cliquez sur une case pour changer son contenu.',
    price_live: 'Devis en temps réel', modules: 'caisson(s)', col: 'colonne',
    no_webgl: 'La prévisualisation 3D n’est pas disponible sur cet appareil, le devis reste exact.',
    contact_title: 'Contact', contact_text: 'Écrivez-nous ou appelez-nous pour un projet sur mesure.',
  },
  ar: {
    brand: 'كوام ديكوراسيون',
    nav_home: 'الرئيسية', nav_catalog: 'المتجر', nav_config: 'المُصمِّم', nav_contact: 'اتصل بنا',
    cart: 'السلة', add_cart: 'أضف إلى السلة', added: 'أُضيف إلى السلة', total: 'المجموع',
    checkout: 'اطلب الآن', empty_cart: 'السلة فارغة.', continue_shopping: 'متابعة التسوق',
    remove: 'حذف', qty: 'الكمية',
    name: 'الاسم الكامل', phone: 'الهاتف', wilaya: 'الولاية', select_wilaya: 'اختر الولاية',
    address: 'العنوان الكامل', payment: 'طريقة الدفع',
    cod: 'الدفع عند الاستلام', online: 'بطاقة بنكية (قريبًا)',
    place_order: 'تأكيد الطلب', order_ok: 'شكرًا، تم تسجيل طلبك.',
    order_ref: 'المرجع:', order_err: 'حدث خطأ، يرجى المحاولة مرة أخرى.',
    hero_title: 'زيّن منزلك على مقاسك',
    hero_sub: 'خط عربي ومنتجات ديكور وأثاث معياري مصنوع في البليدة.',
    hero_cta: 'صمّم أثاثي', shop_cats: 'تصفح المتجر', featured: 'اختياراتنا',
    see_all: 'عرض الكل', all: 'الكل', no_products: 'لا توجد منتجات في هذه الفئة.',
    not_found: 'المنتج غير موجود.', delivery_note: 'الدفع عند الاستلام. التوصيل إلى كل ولايات الجزائر.',
    configurator_title: 'المُصمِّم المعياري',
    cfg_intro: 'اختر المقاس والتشطيب ومحتوى كل وحدة بعرض 350 مم. يتحدّث السعر مباشرة.',
    cfg_cols: 'العرض (أعمدة)', cfg_rows: 'الارتفاع (صفوف)', cfg_finish: 'التشطيب',
    cfg_plinth: 'إضافة قاعدة', cfg_click_hint: 'انقر على أي خانة لتغيير محتواها.',
    price_live: 'السعر المحدّث فورًا', modules: 'وحدة', col: 'عمود',
    no_webgl: 'المعاينة ثلاثية الأبعاد غير متاحة على هذا الجهاز، لكن السعر دقيق.',
    contact_title: 'اتصل بنا', contact_text: 'راسلنا أو اتصل بنا لمشروع على المقاس.',
  },
};

let lang = localStorage.getItem('kuvam_lang') || 'fr';
if (!DICT[lang]) lang = 'fr';

export const getLang = () => lang;

export function setLang(l) {
  lang = DICT[l] ? l : 'fr';
  localStorage.setItem('kuvam_lang', lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
}

export const t = (key) => DICT[lang][key] ?? DICT.fr[key] ?? key;

setLang(lang);
