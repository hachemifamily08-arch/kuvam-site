# Kuvam Décoration : boutique et configurateur modulaire

Site statique (HTML, CSS, JavaScript sans compilation) avec une fonction Cloudflare pour enregistrer les commandes. Français et arabe (RTL).

## Structure

```
index.html            page unique (shell)
css/style.css         styles
js/i18n.js            textes FR / AR et bascule de langue
js/data.js            catalogue, catégories, wilayas, contact  ← à modifier en premier
js/cart.js            panier (localStorage)
js/configurator.js    configurateur modulaire : devis temps réel + aperçu 3D (Three.js)
js/app.js             routeur (hash), pages, commande
functions/api/order.js  POST /api/order (Cloudflare Pages Function)
```

## Mise en ligne sur Cloudflare Pages

1. Mettez le dossier dans un dépôt GitHub (par exemple `kuvam-site`).
2. Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Build command : *vide*. Build output directory : `/`. Déployez.
4. Pour enregistrer les commandes : **Storage & Databases → KV** → créez un namespace (ex. `kuvam-orders`), puis dans le projet Pages **Settings → Bindings** ajoutez une liaison KV nommée **`ORDERS`** pointant vers ce namespace. Redéployez.
5. Domaine : **Custom domains** → ajoutez `kuvam-decoration.com` (le domaine doit être géré par Cloudflare ou pointé vers Pages).

## Personnaliser

- **Produits, prix, catégories** : `js/data.js`.
- **Prix du configurateur** (caisson, types, finitions, socle) : constantes en haut de `js/configurator.js`.
- **Textes** : `js/i18n.js`.
- **Photos** : placez-les dans `/img/`, ajoutez `img: '/img/nom.jpg'` à un produit et affichez `<img>` dans `productCard` et `produit` (`js/app.js`).
- **Couleurs** : variables CSS en haut de `css/style.css`.

## Limites connues de cette version

- **Sécurité des prix** : la fonction `order.js` enregistre le total envoyé par le navigateur. Avant d'encaisser de vrais paiements, il faut recalculer le total côté serveur à partir du catalogue (et de la formule du configurateur).
- **Paiement en ligne par carte** : l'option est affichée mais désactivée. Elle demande un prestataire (passerelle de paiement compatible avec les cartes algériennes) à choisir et à brancher.
- **Notifications** : les commandes sont stockées dans KV. Pour être prévenu par e-mail ou WhatsApp, ajoutez un appel à un service (ex. Resend, Twilio ou API WhatsApp Business) dans `order.js`.
- **Aperçu 3D** : le caisson « étagère » est affiché fermé. Un rendu d'étagère ouverte demande un modèle dédié.
- **Images produits** : les vignettes sont des couleurs de remplacement tant que vous n'avez pas ajouté de photos.
