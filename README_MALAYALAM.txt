LYNEX_MODS — Livery Website + Google Login Admin Panel
======================================================

ZIP ഉള്ളടക്കം:
- index.html            പൊതുജനങ്ങൾക്ക് കാണുന്ന വെബ്സൈറ്റ്
- style.css             Dark Blue + Yellow ഡിസൈൻ
- public.js             Firebase-ൽ നിന്ന് Liveries കാണിക്കുന്നു
- admin.html            Admin Login / Dashboard
- admin.js              Google Login, Add/Edit/Delete, Image Upload
- firebase-config.js    Firebase Web App config (നീ പൂരിപ്പിക്കണം)
- firestore.rules       Database സുരക്ഷാനിയമങ്ങൾ
- storage.rules         Image storage സുരക്ഷാനിയമങ്ങൾ

പ്രധാന കുറിപ്പ്:
GitHub Pages static hosting മാത്രമാണ്. Google Login, database, image upload എന്നിവ
പ്രവർത്തിക്കാൻ Firebase backend project വേണം. Firebase-ൽ billing plan/quotas
മാറ്റുന്നതിന് മുമ്പ് pricing പരിശോധിക്കുക. API config വെബ്സൈറ്റിൽ കാണാവുന്നതാണ്;
യഥാർത്ഥ സുരക്ഷ Security Rules ആണ് നടപ്പാക്കുന്നത്.

A) Firebase project സജ്ജമാക്കുക (മൊബൈൽ Chrome-ൽ Desktop site ഉപയോഗിക്കുന്നത് സഹായിക്കും)
---------------------------------------------------------------------------------
1. https://console.firebase.google.com/ തുറന്ന് Google അക്കൗണ്ട് ഉപയോഗിച്ച് പ്രവേശിക്കുക.
2. Create a project തിരഞ്ഞെടുക്കുക. പേര്: lynex-mods (ലഭ്യമാണെങ്കിൽ).
3. Project സൃഷ്ടിച്ച ശേഷം Project Overview-ൽ Web app (</>) ചേർക്കുക.
4. App nickname: LYNEX_MODS Website. Register app ചെയ്യുക.
5. Firebase കാണിക്കുന്ന config object-ലെ apiKey, authDomain, projectId,
   storageBucket, messagingSenderId, appId എന്നിവ കോപ്പി ചെയ്യുക.
6. ZIP-ലെ firebase-config.js തുറന്ന് PASTE_... സ്ഥാനങ്ങളിൽ യഥാർത്ഥ മൂല്യങ്ങൾ ഇടുക.
   ADMIN_EMAIL സ്ഥാനത്ത് Admin ആയി ഉപയോഗിക്കുന്ന Google അക്കൗണ്ടിന്റെ ഇമെയിൽ ഇടുക.
7. Authentication > Get started > Sign-in method > Google > Enable > Save.
8. Authentication > Settings > Authorized domains-ൽ നിന്റെ GitHub Pages domain ചേർക്കുക:
   username.github.io (https:// ഇല്ലാതെ).
9. Firestore Database > Create database. തുടക്കത്തിൽ region തിരഞ്ഞെടുക്കുക.
10. Storage > Get started. ആവശ്യപ്പെട്ടാൽ project-നുള്ള Storage സജ്ജമാക്കുക.

B) Firebase Security Rules ചേർക്കുക
-----------------------------------
1. Firestore Database > Rules തുറക്കുക.
2. ZIP-ലെ firestore.rules ഉള്ളടക്കം പകർത്തുക.
3. YOUR_GOOGLE_EMAIL_HERE എന്നത് firebase-config.js-ൽ നൽകിയ അതേ admin email ആക്കുക.
4. Publish അമർത്തുക.
5. Storage > Rules തുറന്ന് storage.rules ഉള്ളടക്കം പകർത്തുക.
6. അവിടെയും YOUR_GOOGLE_EMAIL_HERE മാറ്റി Publish ചെയ്യുക.

ഇവയാണ് യഥാർത്ഥ access control. Admin page-ൽ login ബട്ടൺ മറച്ചുവയ്ക്കുന്നത് മാത്രം
സുരക്ഷയല്ല; Firebase Rules-ലാണ് എഴുത്ത്/തിരുത്തൽ/ഡിലീറ്റ് നിയന്ത്രിക്കുന്നത്.
Rules-ൽ admin email മാറ്റുമ്പോൾ രണ്ട് rules ഫയലുകളിലും ഒരേ email വേണം.

C) GitHub Pages-ൽ പ്രസിദ്ധീകരിക്കുക
---------------------------------
1. https://github.com തുറക്കുക.
2. New repository സൃഷ്ടിക്കുക. പേര്: username.github.io
   (username എന്നത് നിന്റെ GitHub username ആണ്). Public തിരഞ്ഞെടുക്കുക.
3. ZIP ഫോണിൽ Extract ചെയ്യുക.
4. Repository > Add file > Upload files വഴി ZIP-ന്റെ ഉള്ളിലെ എല്ലാ ഫയലുകളും
   നേരിട്ട് repository root-ലേക്ക് upload ചെയ്യുക. ഒരു subfolder-ിനുള്ളിൽ മാത്രം ഇടരുത്.
5. Commit changes അമർത്തുക.
6. Repository > Settings > Pages തുറക്കുക.
7. Deploy from a branch > main > /(root) > Save.
8. Publish കഴിഞ്ഞാൽ https://username.github.io തുറക്കുക.
9. Admin URL: https://username.github.io/admin.html

D) Admin Panel ഉപയോഗിക്കുക
--------------------------
1. /admin.html തുറക്കുക.
2. Google Account Login അമർത്തുക.
3. Rules-ൽ അനുവദിച്ച അതേ Google അക്കൗണ്ട് തിരഞ്ഞെടുക്കുക.
4. Livery name, description, preview image, MediaFire/download URL ചേർക്കുക.
5. Publish Livery അമർത്തുക.
6. Edit വഴി വിവരങ്ങൾ തിരുത്താം; Delete വഴി listing നീക്കാം.

E) പുതിയ മാറ്റങ്ങൾ / troubleshooting
-----------------------------------
- Firebase config മാറ്റിയാൽ firebase-config.js വീണ്ടും GitHub-ൽ upload/commit ചെയ്യുക.
- Rules മാറ്റിയാൽ Firebase Console-ൽ വീണ്ടും Publish ചെയ്യണം.
- "auth/unauthorized-domain": Authentication > Settings > Authorized domains-ൽ
  username.github.io ചേർത്തിട്ടുണ്ടോ പരിശോധിക്കുക.
- "Missing or insufficient permissions": firestore.rules-ലെയും storage.rules-ലെയും
  email ശരിയാണോ, login ചെയ്ത email അതേ തന്നെയാണോ പരിശോധിക്കുക.
- Website-ൽ livery കാണുന്നില്ലെങ്കിൽ Firestore-ൽ liveries collection ഉണ്ടോ നോക്കുക.
  ആദ്യ listing Admin Panel-ൽ Publish ചെയ്താൽ collection സ്വയം സൃഷ്ടിക്കപ്പെടും.
- Upload ചെയ്ത ചിത്രം 5 MB-ൽ താഴെയും JPG/PNG/WebP-യും ആയിരിക്കണം.

സുരക്ഷ:
- Google password ആരുമായും പങ്കിടരുത്; ഈ വെബ്സൈറ്റ് കോഡിൽ password ചേർക്കരുത്.
- firebase-config.js-ലെ API key പൊതുവായി കാണപ്പെടാം; അതുകൊണ്ട് Firebase Security Rules
  നിർബന്ധമാണ്.
- Admin email, Rules എന്നിവയിൽ ഒരേ വിലാസം ഉപയോഗിക്കുക.
- ഫയലുകൾ പങ്കിടാൻ അനുമതിയുള്ളതാണെന്ന് ഉറപ്പാക്കുക.
- Firebase-ന്റെ നിലവിലെ സൗജന്യ quota, Storage ലഭ്യത, billing വ്യവസ്ഥകൾ മാറാം.
  Project ഉപയോഗിക്കുന്നതിന് മുമ്പ് Firebase pricing പരിശോധിക്കുക:
  https://firebase.google.com/pricing
- Firebase documentation: https://firebase.google.com/docs
- GitHub Pages documentation: https://docs.github.com/pages
