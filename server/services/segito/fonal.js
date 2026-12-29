// ============================================================
//  A beszélgetés fonala: miről volt szó, és mit kérdez most
//
//  „és mennyibe kerül?”, „meddig tart?”, „kell hozzá fiók?”: az ilyen mondatban nincs
//  benne, miről szól. A fonal.js megkeresi a beszélgetés tárgyát (akár több kérdéssel
//  korábbról, egy „köszi” után is), és a visszakerdesek.js-ből az ahhoz tartozó választ adja.
//
//  A válasz témája „téma~szempont” alakú (pl. „kiemeles~ido”): a kliens ezt küldi vissza,
//  ebből tudjuk a következő kérdésnél, hogy még mindig ugyanarról van szó.
// ============================================================

const ny = require("./nyelv");
const T = require("./temak");
const { V, ALAP, FIZETOS, FIOK_KELL, FIOK_NEM } = require("./visszakerdesek");

const alap = tema => String(tema || "").split("~")[0];
const vanSzempont = tema => String(tema || "").includes("~");
const sorszam = { hu: 0, ro: 1, en: 2 };

// ---------- mit kérdez ----------

// Sorrendben az első illő nyer. A mintát kivéve a mondatból csak töltelékszó maradhat,
// különben új kérdésről van szó („mennyibe kerül egy lakás”), és a rendes út válaszol.
const SZEMPONT = {
    hu: [
        ["kapcs", /\b((kinek|hova|hol) (is )?(irjak|irhatok|szoljak|szolhatok|forduljak|fordulhatok|telefonaljak|panaszkodjak|jelezzem)( (nektek|ha gond van))?|kivel (beszeljek|beszelhetek))\b/],
        ["lepes", /\b(mi (a|az) |es (a|az) )?(elso|masodik|harmadik|negyedik|otodik|kovetkezo|[1-5])( ?(ik|es|as|os))? ?(lepes\w*|pont\w*)\b/],
        ["resz", /\b(reszletes\w*|bovebb\w*|(mondj|irj|mesel\w*) (tobbet|el tobbet|rola)|mondj meg|fejtsd ki|(magyarazd|mondd|mond|ird) el(\s(ujra|megegyszer|meg egyszer))?|nem (teljesen )?ertem|nem ertettem|nem vilagos|hogy erted( ezt| azt)?|ez mit jelent|mit jelent (ez|az)|peldaul|lepesrol lepesre)\b/],
        ["segit", /\b((meg)?csinalod( helyettem)?|(meg )?tudod csinalni|csinald meg|(meg)?csinalnad|intezd el|elintezed|megcsinaljatok|(meg)?tudnad csinalni|segitesz( benne)?|segits( benne| ebben)?|tudsz segiteni( ebben| benne)?)\b/],
        ["fizmod", /\b(hogy(an)? (kell |lehet |tudok |tudom |tudnek )?(ki)?fizet\w*|(bank)?kartya\w*( is)?( fizet\w*)?|atutal\w*|utalas\w*|keszpenz\w*|revolut\w*|hol (kell |tudok |tudom )?(ki)?fizet\w*)\b/],
        ["ar", /\b(mennyi(be|t|ert)? (is )?(penzbe )?(kerul\w*|az ara\w*|penz\w*|fizetek|kell fizet\w*|a dija|koltseg\w*)|mibe kerul\w*|kerul (valami(be|t)|penzbe)|(penzbe|valamibe) kerul|kell (erte |ezert |hozza )?fizet\w*|fizet\w* kell( erte| ezert)?|fizetos\w*|ingyen(es|esen|ben)?( van| kapom| lehet)?|(mi|mennyi) (az |lesz az )?ara|az ara|ara mennyi|(van|lesz) (valami )?(koltseg\w*|dija|ara)|draga|mennyiert)\b/],
        ["fiok", /\b((kell|szukseges|muszaj)( (hozza|ehhez|ahhoz|erre|ide))?( egy)? ?(fiok|regisztral\w*|regisztracio|belep\w*|bejelentkez\w*|be lepni|profil)|be kell (hozza |ehhez )?(lep\w*|jelentkez\w*)( hozza| ehhez)?|(fiok|regisztracio|belepes|bejelentkezes|regisztralas) (nelkul|kell|szukseges)( is)?( (megy|lehet|mukodik|jo|kell))?|fiokom kell legyen|ha nincs fiokom|nincs fiokom|nem vagyok regisztralva|regisztralni kell|belepve kell)\b/],
        ["ertesit", /\b((honnan|hogyan|hogy|mikor) (fogom |fogja )?(tudom|tudni|megtudom|tudjam|tudok|tudja|tudjak|ertesulok|ertesul)( meg)?( rola)?( hogy)?( ha)?( valaki)?( (ir|irt|erdeklodik|jelentkezik|foglal\w*|elfogad\w*|sikerult|valaszol\w*|jott|kesz|jova\w*))?|(szoltok|szolsz|ertesitesz|ertesitetek|ertesitenek|szolnak|jeleztek|jelzitek)( rola| nekem)?( (ha|majd|errol|erre))*( (jon|lesz|van) (uj|valami|valasz))?|(?<!nem )(kapok|jon|lesz|kap) (errol |rola |majd |valami(lyen)? )?(ertesites\w*|email\w*|levelet|uzenetet)( rola| errol)?|(meg)?tudja (o|a masik|a hirdeto)( is)?|ertesul rola|tudni fogja|tudni fogjak|(kell )?(nekik |neki )?(kulon )?szoln\w*( kell)?( nekik| neki)?( kulon)?)\b/],
        ["kilatja", /\b(mit (lat\w*|lathat\w*)( (belolem|rolam|o))?|(ki|kik|mindenki|mas|masok|barki|valaki|a hirdeto|az emberek) (is )?(lat\w*|lathat\w*)( (ezt|azt|is))*|latjak (az emberek|a tobbiek)|latjak( (ezt|masok|mas|mindenki|is))+|(lat\w*|lathat\w*) (mas|masok|mindenki|barki)( is)?|nyilvanos\w*( ez)?|publikus\w*|latszik masoknak)\b/],
        ["vissza", /\b(vissza (is )?kapcsol\w*|(vissza|meg) ?(lehet|tudom|tudok) ?(csinal\w*|von\w*|allit\w*|hoz\w*|kapni)|vissza ?(csinal\w*|allit\w*|von\w*|hoz\w*|fordithat\w*)|(meg)?gondol\w* (meg )?mag\w*|meggondol\w*|(ha )?(el)?ront\w*( (el|valamit|benne))*|(ha )?(el)?rosszul (ir\w*|csinal\w*|add\w*)( be| meg)?|(ha )?hibaz\w*|(kesobb|utana|utolag|menet kozben) (is )?(at|meg|le)? ?(modosit\w*|valtoztat\w*|ir\w*|javit\w*|mond\w*|mondhat\w*|torol\w*|allit\w*)|(at|meg) ?(lehet|tudom) (is )?(kesobb |utolag )?(ir\w*|valtoztat\w*|modosit\w*|javitani)( kesobb| utolag)?|torolhet\w*|(modosit\w*|valtoztat\w*|javit\w*) (kesobb|utolag|utana)|(ha )?megsem kell|(ha )?megse(m)?( (akarom|kell|kene))?|vegleges\w*|lemondhat\w*|visszavonhat\w*|(le|ki) (is )?(mondhat\w*|lehet mondani|tudom mondani|szallhat\w*|lephet\w*))\b/],
        ["ido", /\b(meddig (tart|ervenyes\w*|jo|el|megy|kell varni|kell varjak|mukodik|aktiv|vagyok|lehet|marad)( (ez|igy|fent|meg))*|meddig|(mennyi|hany) (ideig|ido\w*|nap\w*|ora\w*|perc\w*|het\w*|honap\w*)( (alatt|mulva|utan|kell|lesz|van|tart|vesz igenybe|telik|megy|kesz))*|mennyit kell varn\w*|mennyit varjak|mikor(ra|tol|ig)?( (fog|lesz|van|kesz|tortenik|indul|kezdodik|jon|kapom|kell|jelenik meg|latszik|latszodik|hivnak|hivtok|valaszol\w*|valaszoltok|er veget|jar le))*|milyen (gyors\w*|hosszu\w*|gyakran|surun)( (szol\w*|kuld\w*|jon\w*|ertesit\w*|kapok))?|sokaig( tart)?|gyors\w*( ez)?|(azonnal|rogton)( (latszik|latszodik|ervenyes|megjelenik|eltunik|el|fent van))*)\b/],
        ["utana", /\b((es )?(mi (van|lesz|tortenik|jon|kovetkezik)|mit (kell )?(csinal\w*|tegyek|tudok csinalni)) (ezutan|azutan|utana|aztan|akkor|majd|ezek utan)( mi (van|lesz|jon))?|(ezutan|azutan|utana|aztan|ezek utan|es akkor|ha (ez )?(kesz|megvan|megcsinaltam|lejar|vege|letelik)) ?(mi|mit)? ?(van|lesz|tortenik|jon|kovetkezik|csinal\w*|tegyek|kell csinal\w*|tudok csinal\w*)?|mi tortenik( (vele|velem|ezzel|ha kesz))?|mi lesz( (vele|ezzel|velem))?|hogyan tovabb|mi a (kovetkezo|teendo\w*)|es mi lesz)\b/],
        ["hany", /\b((mennyiszer|hanyszor) (is )?(irhat\w*|modosithat\w*|valtoztathat\w*|csinalhat\w*|kerhet\w*)( at| meg)?|(hanyat|hany darabot|mennyit|hanyszor|hany darab\w*|hany) ?(lehet\w*|tudok|teheto\w*|tehet\w*|rakhat\w*|menthet\w*|adhat\w*|van|fer( bele)?)?( (fel|egyszerre|feltolt\w*|menteni|tenni|rakni|adni|csinalni|osszesen|maximum))*|van (valami(lyen)? )?(limit\w*|korlat\w*|hatar\w*|maximum\w*)|mi a (limit|maximum|korlat)|legfeljebb( mennyi| hany)?|tobbet is( lehet)?|korlatlan\w*)\b/],
        ["kell", /\b(mi(k|t|ket)? (minden |mindent )?(kell(enek)?|szukseges\w*|kerul|kernek|kertek|kell megadn\w*|kell beirn\w*|kell keszitsek|kell elokeszit\w*)( (hozza|ehhez|ahhoz|megadn\w*|tudn\w*|beirn\w*|legyen|legyen meg|nalam legyen))*|milyen (adat\w*|irat\w*|papir\w*|dolgok) ?(kell(enek)?|szukseges\w*)?( (hozza|ehhez|ahhoz))?)\b/],
        ["tenyleg", /\b(biztos(an)?( (vagy|ez|hogy|igy|eltun\w*|torlodik|megmarad\w*|mukodik|megjon|jo))*( benne)?|tuti|tenyleg|igaz ez|komolyan)\b/],
        ["biztos", /\b(biztonsagos\w*|(be|meg)?kot\w* (valamire|valamihez|engem)|mennyire (pontos\w*|biztos\w*|megbizhato\w*|hiteles)|(pontos|megbizhato|hiteles) ?(ez|az)?|megbizhat\w*( benne)?|(kotelez\w*|elkotelez\w*)( (valamire|engem|ez))*|hiheto\w*)\b/],
        ["telefon", /\b((telefon(on|rol|omon|omrol|nal)|mobil(on|rol|omon|omrol|nal)?|tablet\w*|ipad\w*|iphone\w*|android\w*)( is)?( (megy|lehet|mukodik|jo|megcsinalhat\w*|meg tudom csinalni|csinalhat\w*|van))?)\b/],
        ["nemmegy", /\b(nem (megy|mukodik|engedi|enged|sikerul\w*|tudom megcsinalni|jon ossze|jo|talalom|latom|latok( (ilyet|semmit|ilyen gombot))?|jelenik meg|nyilik meg|reagal|csinal semmit|lehet)|nincs (ott|ilyen|meg|sehol|ilyen gomb)( (nalam|semmi|gomb))*|hibat ir( ki)?|elakadtam|miert nem (megy|engedi|mukodik|lehet|latom|jo|sikerul)|sehol (nem latom|nincs|se)|ha nem (megy|sikerul|mukodik|jo))\b/],
        ["miert", /\b(miert( (kell|van|jo|igy|fontos|erdemes|jo nekem))*|minek( kell)?|mire (jo|valo|kell)|mi (az )?ertelme|mi ertelme|megeri|erdemes|mennyivel jobb|mi(ben)? (az )?elonye\w*|jo ez nekem|mit (er|jelent) ez|mit nyerek vele|mi a haszna)\b/],
        ["hol", /\b(hol( (vannak|nezem|nezzem|allitom|allithatom|csinalom|van|lesz|talal\w*|lat\w*|latszik|kell|nezhet\w*|tudom megnezni|erem el|tudom))*( (ez|azt|ezt|meg|az|kesobb|utana|majd))*|merre( van| talalom| keressem)?|melyik (oldalon|menuben|gomb\w*)|hova (kell |menjek|kattints\w*|nyomjak)( menni| kattintani| nyomni)?)\b/],
        ["ar", /^((es|az|ez|na|jo|de|akkor) )*(mennyi|mennyi az|mennyi ez|mennyi lesz|(az )?mennyi (havonta|evente|egy (honap\w*|ev\w*))|koltseg\w*|ara|az ara)$/],
        ["hogyan", /\b(hogy(an)?( (kell|lehet|csinal\w*|tudom|megy|mukodik|is|akkor|van))*( (ezt|ez|azt|megcsinalni|csinalni))*|es ezt hogy(an)?)\b/]
    ],
    ro: [
        ["kapcs", /\b((cui|unde) (sa )?(ii )?(scriu|ma adresez|spun|sun|reclam)|cu cine (vorbesc|pot vorbi))\b/],
        ["lepes", /\b(primul|al doilea|al treilea|al patrulea|urmatorul|pasul|2|3|4) ?(pas|pasul|[1-5])\b/],
        ["resz", /\b(mai (detaliat|pe larg|multe detalii|exact|mult)|detaliat|(spune|explica|zi) mi mai (mult\w*|bine|detaliat)|explica( mi)?( din nou)?|nu (am )?intele[gs]\w*|nu e clar|ce inseamna( asta)?|cum adica|pas cu pas)\b/],
        ["segit", /\b(poti (sa )?(o )?(faci tu|sa ma ajuti|ma ajuta)|fa tu|faci tu( asta)?|ma ajuti|ma poti ajuta|faceti voi)\b/],
        ["fizmod", /\b(cum (pot (sa )?|se |sa )?(plates\w*|plati\w*|achit\w*)|(cu )?card\w*( se poate)?|transfer( bancar)?|numerar|cash|revolut)\b/],
        ["ar", /\b(cat (ma )?(costa|e|este|platesc|ar costa)( (asta|pretul))?|costa( (ceva|bani|cat))?|(e |este |sunt )?gratis|(e |este )?gratuit\w*|(trebuie|se) (sa )?plates\w*|contra cost|ce pret( are)?|care e pretul|pretul|platit\w*|e scump)\b/],
        ["fiok", /\b((am nevoie|imi trebuie|trebuie|e nevoie|necesita)( de| sa am)?( un)? ?cont\w*|(trebuie|e nevoie) sa (ma|fiu|am) (inregistr\w*|autentific\w*|logh?\w*|cont)|fara (cont|inregistrare|autentificare)|nu am cont|trebuie inregistrare)\b/],
        ["ertesit", /\b((cum|de unde|cand) (o sa )?(stiu|aflu)( (ca|daca))?( (a acceptat|accepta|raspunde|e gata|a raspuns))?|(ma|imi) (anuntati|anunti|anunta|spuneti|scrieti|trimiteti)( (daca|cand|si|un email|email|notificare))*( (apare|vine) (ceva|unul) nou)?|(?<!nu )primesc (o |un |vreo |si )?(notificar\w*|email\w*|mesaj\w*)|afla (si )?(el|celalalt))\b/],
        ["kilatja", /\b((cine|toti|toata lumea|altii|oricine) (mai |pot |poate )?(vad|vede|vedea|sa vada)( (asta|o))?|(vad|se vede|vede) (si )?(altii|toti|oricine|toata lumea|public)|(e |este )?public\w*)\b/],
        ["vissza", /\b((pot|se poate|o pot) (sa )?(o |il )?(anul\w*|revoc\w*|retrag\w*|recuper\w*|refac\w*|reven\w*|modific\w*|schimb\w*|editez\w*)( (mai tarziu|dupa|apoi|ulterior|inapoi))?|(daca )?ma razgandesc|(daca )?m am razgandit|(daca )?(am )?gresesc( ceva)?|daca am gresit|(e |este )?definitiv\w*|ireversibil\w*|daca nu mai (vreau|am nevoie))\b/],
        ["ido", /\b((cat|cate) (timp|dureaza|zile|ore|minute|luni|saptamani|de repede|astept|trebuie sa astept|de des)( (primesc|trimiteti|email\w*|notificar\w*|dureaza|e|este|valabil\w*|ramane|activ\w*|trebuie|am))*|pana cand( (e|este|ramane|valabil\w*|activ\w*))*|cand( (e gata|apare|incepe|expira|se termina|primesc|va fi|vine|ma suna\w*))*|dureaza( mult)?|imediat|repede|la cat timp)\b/],
        ["utana", /\b((si )?(ce (se intampla|urmeaza|fac|vine|e|trebuie sa fac)) ?(dupa( aceea| asta)?|apoi|atunci|pe urma|mai departe)?( cu (el|ea|asta))?|(si )?(dupa( aceea| asta)?|apoi|pe urma|atunci)( ce( (fac|urmeaza|se intampla|e))?)?|urmatorul pas)\b/],
        ["hany", /\b((cate|cati|cat)( de multe)?( (pot|se pot|maxim|bucati))*( (pune|adauga|salva|incarca|publica|sa pun|sa adaug|avea))?|exista (o )?(limita|limitare)|(e |este )?(limitat\w*|nelimitat\w*)|care e limita|maxim\w*)\b/],
        ["kell", /\b(ce (imi )?(trebuie|am nevoie|date|acte|documente)( (sa am|sa completez|pentru asta|trebuie|sunt necesare|imi trebuie))*|de ce am nevoie)\b/],
        ["tenyleg", /\b((esti )?sigur( ca)?|chiar asa|serios|e adevarat)\b/],
        ["biztos", /\b(e (in siguranta|exact|precis|corect|de incredere)|cat de (exact\w*|precis\w*|sigur\w*)|precis\w*|exact\w*|(ma )?oblig\w*( la ceva)?)\b/],
        ["telefon", /\b((si )?(de |pe )(telefon\w*|mobil\w*|tablet\w*|ipad|iphone|android)( (merge|se poate|pot))?|merge (si )?(de )?pe (telefon\w*|mobil\w*|tablet\w*|ipad|iphone|android))\b/],
        ["nemmegy", /\b(nu (merge|functioneaza|ma lasa|reusesc|vad|gasesc|apare|pot)( (nimic|butonul|asa ceva))?|nu (e|este) (acolo|nicaieri)|da eroare|m am blocat|daca nu merge|de ce nu (merge|pot|apare))\b/],
        ["miert", /\b(de ce( (trebuie|asa|e bine|e nevoie))*|la ce (e bun\w*|foloseste|ajuta)|(se )?merita|ce rost are|care e avantajul|ce avantaj\w*)\b/],
        ["hol", /\b(unde( (e|este|gasesc|vad|apare|il|o|se|pot|trebuie|se vede|sa|apas))*( (asta|asa ceva|dupa|mai tarziu))*|in ce meniu|pe ce buton)\b/],
        ["hogyan", /\b(cum( (fac|se face|merge|functioneaza|pot|sa fac|anume))*( (asta|exact))*)\b/]
    ],
    en: [
        ["kapcs", /\b(who (do|can|should) i (write|talk|contact|call|email|ask|turn)( to)?|where (do|can) i (write|complain))\b/],
        ["lepes", /\b(what is |whats |what s )?(the )?(first|second|third|fourth|next|step) ?(step|[1-5]|one)\b/],
        ["resz", /\b(more detail\w*|in detail|tell me more|explain( (it|that|again|more|better))*|i (dont|don t|didnt|didn t) (understand|get it|get that)|what do you mean|what does (that|this|it) mean|step by step|can you elaborate|not clear)\b/],
        ["segit", /\b((can|could|will) you (do (it|that|this)|help)( for me| me)*|do it for me|help me( with (it|that|this))?)\b/],
        ["fizmod", /\b(how (do|can|should) i pay|(by |with )?(a )?(credit |bank )?card|bank transfer|transfer|cash|revolut)\b/],
        ["ar", /\b(how much( (is|does|will|would) (it|that|this))?( cost)?( me)?|(does|will) (it|that|this) cost( (anything|something|me|money))*|(is|are) (it|that|this|they) free|free( of charge)?|do i (have to|need to) pay( for (it|that|this))?|what s the price|whats the price|the price|paid|is (it|that) expensive)\b/],
        ["fiok", /\b(do i (need|have) to (sign (in|up)|register|log ?in|have an account|be (logged|signed) in)( for (it|that|this))?|(do i )?need an account( for (it|that|this))?|without (an account|registering|signing (in|up)|registration)|i (dont|don t) have an account)\b/],
        ["ertesit", /\b(how (do|will|can|would) i (know|find out)( (if|when|that))?( (they|he|she) (accept\w*|repl\w*|answer\w*)| it s ready| its ready)?|(will|do|can) (you|they|i) (notify|tell|let|email|alert|inform|get (a |an )?(notification|email|notified|notice)|be notified)( (me|know))*( (when|if|about it))*( (something|a|there s|theres) new( one)?( comes)?)?|(do|will) they (know|find out|see it))\b/],
        ["kilatja", /\b((who|everyone|everybody|anyone|others|other people) (can |will |could )?see( (it|that|this))?|can (others|anyone|everyone|people|other people|everybody|they) see( (it|that|this|me))?|(is (it|that|this) )?(public|visible|private)( to others)?)\b/],
        ["vissza", /\b(can i (undo|cancel|reverse|withdraw|change|edit|modify|restore|take back|get back)( (it|that|this))?( (back|later|afterwards|after))*|(what )?(if )?i change my mind|(what )?(if )?i (make a mistake|mess (it )?up|made a mistake|get it wrong)|(is (it|that|this) )?(permanent|final|reversible|undoable)|undo( it)?|i no longer (need|want) it)\b/],
        ["ido", /\b(how (long|soon|fast|quickly|often|many (days|hours|minutes|weeks|months))( (does|is|will|do|would|can|should) (it|that|this|i|they|you))*( (take|last|valid|stay|wait|be|active|have to wait|call|need))*( for| up| online)?|when( (will|is|does|do|can) (it|that|this|i|they|you))*( (be|ready|start|end|expire|appear|get it|call|happen|call me|show))*|until when|immediately|right away|instantly|is it (quick|fast))\b/],
        ["utana", /\b((and )?what (happens|comes|do i do|should i do|is|s)? ?(next|then|after( (that|this|wards))?|afterwards)|(and )?(then|after that|next|afterwards)( what)?|what happens( (to|with) (it|that|this|me))?|now what|what now)\b/],
        ["hany", /\b(how many( (can|may|could) i)?( (add|upload|save|have|post|do|send))?|(is there|any) (a |any )?(limit|maximum)|what s the (limit|maximum)|whats the (limit|maximum)|unlimited|at most)\b/],
        ["kell", /\b(what (do|will|would) i need( (for (it|that|this)|to (enter|have|provide)))*|what (is|s) (needed|required)( for (it|that|this))?|what (documents|data|details|papers)( (do i need|are needed))?)\b/],
        ["tenyleg", /\b(are you sure|really|for sure|is (that|it|this) (true|correct))\b/],
        ["biztos", /\b(is (it|that|this) (safe|secure|accurate|reliable|binding)|how (accurate|reliable|safe|precise|exact)( is (it|that|this))?|accurate|binding|safe)\b/],
        ["telefon", /\b(((on|from) (my |a |the )?(phone|mobile|tablet|ipad|iphone|android)( too| as well)?)|(does|will) it work on (my |a )?(phone|mobile|tablet|ipad|iphone|android)|can i do (it|that|this) on (my |a )?(phone|mobile|tablet|ipad|iphone))\b/],
        ["nemmegy", /\b((it )?(doesnt|doesn t|does not|isnt|isn t|wont|won t|didnt|didn t|not) (work\w*|let me|open|appear|there|show\w*)|i (cant|can t|cannot|dont|don t) (see|find|do|get)( (it|that|this|anything|the button|it to work))*|there is no such( button)?|i m stuck|im stuck|get an error|why (can t|cant) i|what if it (doesnt|doesn t) work)\b/],
        ["miert", /\b(why( (is|do|does|should|would) (that|it|this|i))*( (need|have to|do it|do that|bother))*|what (is|s) (it|that|this|the point)( (good )?for)?|what is the point|is it worth it|worth it|what are the benefits|whats the (point|benefit)|what s the (point|benefit))\b/],
        ["hol", /\b(where( (is|do|can|will|are|does) (it|that|this|i|they))*( (find|see|be|check|click|show|appear))*( (it|that|this|later))*|which (menu|button|page))\b/],
        ["hogyan", /\b(how( (do|can|does|should) (i|it|that|this))*( (do|work))*( (it|that|this))*)\b/]
    ]
};

// Töltelék: ezek mellett is csak visszakérdezés marad
const TOLTELEK = {
    hu: new Set("a az ez ezt azt ezek azok ezeket ennek annak ehhez ahhoz ezzel azzal ezert azert erre arra errol arrol rola hozza hozzam ide itt ott erte nekem nekunk nekik neki en te ti mi o is es s meg pedig akkor egyaltalan pontosan majd kerem legyszives legyszi lecci de hogy hogyha na no jo ok oke amugy egyebkent most mar csak vagy viszont ha kell lehet tudom tudok utana valamit nagyjabol kb korulbelul szoval igazabol ugye valami egy van lesz kesobb tenyleg esetleg mondjuk vajon azert ezzel vele benne belole ebbol abbol szia koszi hello akarom szeretnem ilyen olyan mind mindez egesz ertem aha ja igen nem ma nalatok nalam elotte hasznalni hasznalhatom atirtam modositottam javitottam emberek itthon belole".split(" ")),
    ro: new Set("a al ale o un una si dar iar deci pentru asta aceasta acesta acest aceea acela asa mie imi mi ma eu tu voi el ea lui de la in pe cu ca sa daca atunci acum inca mai doar sau ok bine buna salut va rog te cam aproximativ exact totusi oare chiar e este sunt am ai are fi va pot poate se trebuie si asta il mersi multumesc nu da aici acolo".split(" ")),
    en: new Set("a an the it that this these those and but so then for to of in on at with about me my i you they we us he she is are do does did will would can could should or if ok okay well please just also too roughly exactly actually really hi hello thanks um there here not yes no one some any be have has need as".split(" "))
};

const ERTEM = /^((aha|ja|jaa|ok|oke|okes|jo|jol van|rendben|ertem|vilagos|igen|persze|szuper|kiraly|hat jo|na jo|a|ah|igy mar)\s?)+( (ertem|ok|oke|jo|vilagos|koszi))?$|^((aha|ok|okay|bine|da|am inteles|inteleg|clar|desigur)\s?)+$|^((aha|ok|okay|yes|yeah|yep|sure|i see|got it|right|fine|alright|understood)\s?)+$/;

const SORSZO = { elso: 1, masodik: 2, harmadik: 3, negyedik: 4, otodik: 5, primul: 1, doilea: 2, treilea: 3, patrulea: 4, first: 1, second: 2, third: 3, fourth: 4 };

// A mondat szempontja, és ami a mondatból a mintán és a töltelékszavakon kívül marad
function szempontja(szoveg, n) {
    const t = ny.szavakra(szoveg).join(" ");
    if (!t || t.split(" ").length > 10) return null;
    let felig = null;       // ahol maradt még szó a mondatból: csak ha nincs teljesen illő
    for (const [k, minta] of SZEMPONT[n]) {
        const m = t.match(minta);
        if (!m) continue;
        // kétszer is kérdezheti ugyanazt másképp („meddig tart, mennyi idő?”)
        const marad = t.replace(minta, " | ").replace(minta, " ").split(" ").filter(w => w && w !== "|" && !TOLTELEK[n].has(w));
        if (marad.length) { if (marad.length <= 3 && !felig) felig = { k, t, marad }; continue; }
        return { k, t, marad: [] };
    }
    return felig;
}

// ---------- miről volt szó ----------

// Egy válasz „mellékes”, ha a rá vonatkozó kérdésben nem volt saját tárgy („és ha elrontom?”)
const mellekes = (kerdes, n) => !!kerdes && !kerdes.tema && ![...(e => [...e.targy].filter(k => e.f.get(k) === 1))(ny.elemez(kerdes.content, n))].length && ny.szavakra(kerdes.content).length <= 7;

// A beszélgetés tárgyai, a legutóbbitól visszafelé (köszönés, „nem értettem” nem számít)
function targyak(uzenetek, n) {
    const ki = [];
    for (let i = uzenetek.length - 1; i >= 0 && ki.length < 4; i--) {
        const m = uzenetek[i];
        if (m.role !== "assistant" || !m.tema) continue;
        const id = alap(m.tema), t = T.tema(id);
        if (t ? (t.beszelgetes || t.kerdez || id === "mas-tema") : !/^\*(kereses|piac|becsles|hirdetes)$/.test(id)) continue;
        if (!ki.some(x => x.id === id)) ki.push({ id, t: t || null });
        // akinek volt saját tárgya, az új téma kezdete: annál régebbi már nem számít
        if (!vanSzempont(m.tema) && !mellekes(uzenetek[i - 1], n)) break;
    }
    return ki;
}

const targy = (uzenetek, n) => targyak(uzenetek, n)[0] || null;

// ---------- a válasz ----------

function ertek(id, k) {
    if (k === "kapcs") return /^(bejelentes|csalas)$/.test(id) ? "@bejelentes" : "@kapcsolat";
    const v = V[id] || {};
    return v[k] || null;
}

function sajatos(id, t) {
    const l = (V[id] || {}).ha;
    const x = l && l.find(([minta]) => minta.test(t));
    return x ? x[1] : null;
}

// Amit a témánál nem írtunk le külön, de biztosan tudjuk
function altalanos(id, k, c) {
    if (id === "mas-tema") return null;
    if (k === "ar" && !FIZETOS.has(id) && !/^(hiba|velemeny|csalas)$/.test(id) && (T.tema(id) || {}).id && !(T.tema(id) || {}).admin) return ALAP.ingyenes;
    if (k === "fiok") return FIOK_KELL.has(id) ? (c.belepve ? ALAP.fiokVan : ALAP.fiokKell) : FIOK_NEM.has(id) ? ALAP.fiokNem : null;
    if (k === "telefon" && T.tema(id) && !["gyorskereso", "betumeret"].includes(id)) return ALAP.telefon;
    if (k === "tenyleg" && T.tema(id)) return ALAP.tenyleg;
    if (k === "segit" && T.tema(id)) return ALAP.segit;
    return null;
}

// A számozott lépések egy válaszban
const lepesek = szoveg => [...String(szoveg).matchAll(/^\s*\d+\.\s+(.+)$/gm)].map(m => m[1].trim());

function lepes(id, szempont, c, n) {
    const i = sorszam[n], t = T.tema(id);
    if (!t) return null;
    const sajat = (V[id] || {}).lepesek, v = typeof t.v[i] === "function" ? t.v[i](c) : t.v[i];
    const l = sajat ? sajat.map(x => x[i]) : lepesek(v);
    if (!l.length) return null;
    const w = szempont.t.split(" "), szo = w.map(x => SORSZO[x] || (/^[1-5]/.test(x) ? Number(x[0]) : 0)).find(Boolean);
    const db = szo || 1;
    if (db > l.length) return ALAP.nincsLepes[i].replace("{n}", l.length).replace("{s}", l[l.length - 1]);
    return ALAP.lepes[i].replace("{n}", db).replace("{s}", l[db - 1]);
}

// Részletesebben: a lépések egyenként, ha tudunk hozzá többet
function reszletes(id, n) {
    const l = (V[id] || {}).lepesek;
    return l ? l.map((x, j) => `${j + 1}. ${x[sorszam[n]]}`).join("\n") : null;
}

module.exports = { alap, vanSzempont, szempontja, targyak, targy, ertek, sajatos, altalanos, lepes, reszletes, ERTEM, ALAP, V, sorszam };
