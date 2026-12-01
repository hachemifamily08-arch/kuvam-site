// Données du catalogue. Remplacez les prix, textes et couleurs par vos vrais produits.
// Pour une photo, ajoutez img: '/img/nom.jpg' et affichez-la dans app.js (voir README).

export const CONTACT = {
  city: 'Blida, Algérie',
  phone: 'À renseigner',
  email: 'À renseigner',
};

export const CATEGORIES = [
  { id: 'calligraphie', name: { fr: 'Calligraphie', ar: 'الخط العربي' } },
  { id: 'decor', name: { fr: 'Décoration', ar: 'ديكور' } },
  { id: 'meubles', name: { fr: 'Meubles', ar: 'أثاث' } },
];

export const PRODUCTS = [
  {
    id: 'cal-bismillah', cat: 'calligraphie', price: 4500, color: '#8a6a4a',
    name: { fr: 'Bismillah, bois gravé', ar: 'بسم الله، خشب منقوش' },
    desc: { fr: 'Calligraphie gravée à la main sur panneau de bois, prête à accrocher.', ar: 'خط منقوش يدويًا على لوح خشبي، جاهز للتعليق.' },
  },
  {
    id: 'cal-ayat', cat: 'calligraphie', price: 6200, color: '#5c6b57',
    name: { fr: 'Verset du Trône', ar: 'آية الكرسي' },
    desc: { fr: 'Grand format en relief, finition mate.', ar: 'قياس كبير بنقش بارز وتشطيب مطفي.' },
  },
  {
    id: 'dec-vase', cat: 'decor', price: 2800, color: '#b08257',
    name: { fr: 'Vase céramique ocre', ar: 'مزهرية خزفية' },
    desc: { fr: 'Vase décoratif tourné à la main.', ar: 'مزهرية مخروطة يدويًا.' },
  },
  {
    id: 'dec-miroir', cat: 'decor', price: 9500, color: '#7d7a72',
    name: { fr: 'Miroir arche', ar: 'مرآة قوسية' },
    desc: { fr: 'Miroir à cadre en bois, forme arche.', ar: 'مرآة بإطار خشبي على شكل قوس.' },
  },
  {
    id: 'mob-table', cat: 'meubles', price: 24000, color: '#6b4a32',
    name: { fr: 'Table basse en noyer', ar: 'طاولة صالون من الجوز' },
    desc: { fr: 'Table basse massive, pieds fuselés.', ar: 'طاولة صالون من الخشب الصلب بأرجل مدببة.' },
  },
  {
    id: 'mob-etagere', cat: 'meubles', price: 18000, color: '#c8a27a',
    name: { fr: 'Étagère murale', ar: 'رف حائط' },
    desc: { fr: 'Étagère murale en bois, fixation incluse.', ar: 'رف حائط خشبي مع وسائل التثبيت.' },
  },
];

export const WILAYAS = [
  'Adrar', 'Chlef', 'Laghouat', 'Oum El Bouaghi', 'Batna', 'Béjaïa', 'Biskra', 'Béchar', 'Blida',
  'Bouira', 'Tamanrasset', 'Tébessa', 'Tlemcen', 'Tiaret', 'Tizi Ouzou', 'Alger', 'Djelfa', 'Jijel',
  'Sétif', 'Saïda', 'Skikda', 'Sidi Bel Abbès', 'Annaba', 'Guelma', 'Constantine', 'Médéa',
  'Mostaganem', 'M’Sila', 'Mascara', 'Ouargla', 'Oran', 'El Bayadh', 'Illizi',
  'Bordj Bou Arréridj', 'Boumerdès', 'El Tarf', 'Tindouf', 'Tissemsilt', 'El Oued', 'Khenchela',
  'Souk Ahras', 'Tipaza', 'Mila', 'Aïn Defla', 'Naâma', 'Aïn Témouchent', 'Ghardaïa', 'Relizane',
  'Timimoun', 'Bordj Badji Mokhtar', 'Ouled Djellal', 'Béni Abbès', 'In Salah', 'In Guezzam',
  'Touggourt', 'Djanet', 'El M’Ghair', 'El Meniaa',
];
