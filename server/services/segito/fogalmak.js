// ============================================================
//  A segítő szótára: milyen szavak jelentik ugyanazt
//
//  Egy fogalom sok szó: „lemondani”, „felmondani”, „anulare”, „cancel” mind LEMOND.
//  A témák (temak/*.js) fogalmakból állnak, ezért elég egyszer, itt megtanítani egy szót,
//  és minden kérdésben felismeri, mindhárom nyelven.
//
//  Írásmód (ékezet nélkül, kisbetűvel, szóközzel elválasztva):
//    szo      pontosan ez a szó
//    szo*     így kezdődik (ragozva is)
//    ket_szo* egymás utáni szavak
//  Magyar igekötős igéket egybe kell írni („lemond*”): a „le akarom mondani”,
//  „leakarom mondani” és „mondom le” alakot a nyelv.js ide alakítja.
//
//  Fajta: m = művelet, t = tárgy, j = állapot vagy körülmény, k = kérdőszó
// ============================================================

const FOGALMAK = [

    // ===================== MŰVELETEK =====================

    ["LEMOND", "m", {
        hu: "lemond* felmond* megszakit* visszamond* nem_tudok_elmen* nem_tudunk_elmen* nem_tudok_men* nem_tudok_odamen* nem_erek_ra* nem_erunk_ra* megsem* leallit* nem_hosszabbit* nem_ujit* kiszall* nem_megyek_el* nem_megyunk_el* nem_megyek* megsem_*",
        ro: "anul* rezili* renunt* nu_pot_ajung* nu_mai_pot_ven* nu_mai_vin* intrerup* incetez* inceta* nu_mai_pot_ajung* nu_pot_sa_ajung* nu_mai_ajung* nu_mai_platesc*",
        en: "cancel* terminat* cant_make_it* cannot_make_it* cant_come* not_coming* stop_my* stop_pay* stop_the_pay* stop_paying"
    }],
    ["TOROL", "m", {
        hu: "torol* torl* kitorol* kitorl* eltorol* eltavolit* eltuntet* levesz* leven* levetel* leveh* levett* levet levedd levegy* leszed* megszuntet* megszunj* megsemmisit* kiven* kivesz* kiveh* kiszed* kitoroljetek* kitoroljenek* vegyetek_le* szedjetek_le* levenn* kirug*",
        ro: "sterg* elimin* scot scoat* scoti retrag* inchid* dau_jos* iau_jos* luati_jos* da_jos* sa_dispara* concediat* dat_afara* scot_afar* dau_afar*",
        en: "delet* remov* take_down take_it_down take_*_down taking_down eras* get_rid* close_my* take_off* pull_down* fired* take_*_off delist* unpublish*"
    }],
    ["MODOSIT", "m", {
        hu: "modosit* szerkeszt* megvaltoztat* valtoztat* valt* atvalt* megvaltoztas* valtoztas* atir* kijavit* javit* javits* csere* cserel* lecserel* kicserel* megcserel* korrigal* helyesbit* frissiten* frissitse* frissitem atallit* felulir* mas_ar* uj_ar* megirtam_rosszul* elirt* mas_email* mas_telefon* mas_szam* csokkenten* csokkentem csokkentsem leviszem levinnem levinni* emelnem megemel* emelni* megvaltozott* valtozott* atnevez* atirj* irjam_at* uj_a_szam* uj_szam* uj_telefon* uj_a_telefon* elkoltoz* koltoz* igazit* frissit* elirtam* igazitan* belenyul* belejav* helyrehoz*",
        ro: "modific* schimb* edit* actualizez* actualizar* corect* rectific* alt_pret* alta_adres* alt_email* alt_numar* trec_la* scad_pretul* reduc* micsorez* s_a_schimb* mi_am_schimb* m_am_mutat* corectez* alta_adresa_de_email* am_ales_*_gresit* am_gresit*",
        en: "edit* chang* modif* updat* correct* alter* amend* fix_a* fix_my* fix_the* different_price* switch_to* upgrad* downgrad* lower_the* lower_my* reduce* raise* new_phone* new_number* new_email* new_address* moved_house* mistyped* typo*"
    }],
    ["FELAD", "m", {
        hu: "felad* feladh* felten* feltesz* feltev* feltet* felteh* felrak* kozzetesz* kozzetet* kozzeten* publikal* meghirdet* hirdetek hirdetnek hirdetni hirdethet* hirdetem hirdessem hirdessek hirdetnem kirak* kitesz* kitenn* bekuld* bejuttat* felker* uj_hirdetes uj_hirdetest hirdetn* posztol* kiposztol* beteszem* betenni* berakni* berakom* kirakni* feldob* kozzetenn* eladora* felteven* meg_hianyz*",
        ro: "public* post* pun pune puneti adaug* adaugar* lansez* sa_pun* introduc* anunt_nou anuntul_nou postez* pun_la_vanz* scot_la_vanz* pun_pe_site* il_pun* o_pun* urc_pe* ce_mai_lips*",
        en: "post* publish* list_my* list_a* list_the* put_up* submit* add* creat* advertise_my* new_listing new_ad put_it* put_my* put_a* place_an* listing_my* still_missing*"
    }],
    ["FELTOLT", "m", {
        hu: "feltolt* csatol* behuz* beilleszt* bemasol* beszur* import* athoz* toltenek_fel*",
        ro: "incarc* urc* atas* adaug* lipesc* pun* import* preiau* preluat*",
        en: "upload* attach* add* paste* import*"
    }],
    ["FELVESZ", "m", {
        hu: "hozzaad* felvesz* felven* felveh* felvit* felvisz* felvin* rogzit* meghiv* bevesz* beven* behiv* beir* belepest_ad* adjak_belep* adok_belep* hozzaferest_ad* bevin* felviszek* rogzitek* felvetel*",
        ro: "adaug* invit* introduc* dau_acces* ii_dau_acces* sa_dau_acces*",
        en: "add* invit* enter* record* give_access* give_*_access*"
    }],
    ["KERES", "m", {
        hu: "keres* megkeres* rakeres* talal* megtalal* ratalal* talalh* bongesz* nezelod* kikeres* leszur* ajanlotok* ajanlanatok* javasoltok* kutat*",
        ro: "caut* gases* gasi* gaseasca cautare* cautarea recomandati*",
        en: "search* find* look_for* looking* brows* locate recommend*"
    }],
    ["MENT", "m", {
        hu: "ment mentem menthet* mentes* mentsem mentse mentsek menteni mentsd mentett* elment* elmentsem elmentes* elmentsek megjegyez* megjegyzi* eltarol* rament*",
        ro: "salv* memor* retin*",
        en: "save* saving* keep* remember bookmark*"
    }],
    ["LETOLT", "m", {
        hu: "letolt* lement* export* kiment* nyomtat* kinyomtat* kiexport* fajlba*",
        ro: "descarc* export* imprim* printez* tipar* listez*",
        en: "download* export* print*"
    }],
    ["FIZET", "m", {
        hu: "fizet* kifizet* befizet* megfizet* utal utaln* utalj* utalas* utalom utalok utalha* atutal* bankkartya* kartya* kartyav* bankkart* revolut* keszpenz* apple_pay* google_pay* reszlet* kiegyenlit* fizetn* fizetem* fizetes*",
        ro: "plat* plat plati* achit* card card* transfer* virament* revolut* numerar* cash rate am_platit* platit* platesc* plata* transfer_banc*",
        en: "pay* paid card cards credit_card* debit_card* bank_transfer* wire* revolut* cash instal* payment* make_a_payment* stop_paying"
    }],
    ["AR", "m", {
        hu: "ar ara arak arat arai araid arakat arrol arban arert arakrol mennyibe mibe_kerul* kerul kerulne kerulnek dij dija dijak dijat dijszab* dijkotel* koltseg* tarif* osszeg* mennyit_ker* mennyit_kell* mennyiert* mennyi_penz* olcso* dragabb* draga* havidij* arlista* arjegyzek* mennyi_a mennyi_az mennyi_egy legolcso* legdraga* mibe_van* mennyibe_van* mennyit_fizet* aratok* araitok*",
        ro: "pret* cost* cat_cost* tarif* taxa taxe taxei suma cat_platesc* cat_trebuie* scump* ieftin* cu_cat* lista_de_pret* cat_e_un cat_e_o cat_este_un cat_este_o cat_ma_cost* cat_ar_cost* cat_vine* preturile_voastr* preturi_aveti*",
        en: "price* pricing cost* fee fees how_much charge* rate rates expensive cheap* price_list* your_price*"
    }],
    ["INGYEN", "j", {
        hu: "ingyen* dijmentes* dijtalan* fizetos* fizetni_kell* kell_fizet* ingyenes* kell_erte_fizet* penzbe_ker* ingyenes_verzio*",
        ro: "gratis* gratuit* gratui* contra_cost* trebuie_sa_plat*",
        en: "free free_of* no_cost* for_free cost_anything*"
    }],
    ["RENDEL", "m", {
        hu: "rendel* megrendel* elofizetn* elofizetek elofizethet* elofizetnek elofizetnem elofizessek atterek* bekapcsol*_csomag* igenyel* beszerez* valasszam* valasszak* melyiket_ajanl*",
        ro: "comand comanda comandam comandi comandat abonez* abonam_* cumpar* aleg* activez* achizition*",
        en: "order ordering subscrib* purchas* buy* sign_up_for* get_a* choos*"
    }],
    ["VISSZAVON", "m", {
        hu: "visszavon* visszavonn* visszacsinal* visszalep* meggondol*",
        ro: "retrag* revoc* ma_razgand* m_am_razgandit*",
        en: "withdraw* take_back* revok* undo* chang*_my_mind"
    }],
    ["VISSZATERIT", "m", {
        hu: "elall* visszater* visszakap* visszafizet* visszaigenyel* visszaker* penzvissza* vissza_a_penz* penzt_vissza* penzem_vissza* penz_vissza* visszaut* garancia* 14_nap* kerhetem_vissza* kerem_vissza* visszakeres*",
        ro: "ramburs* returnez* returnar* banii_inapoi* bani_inapoi* inapoi_bani* restitu* garantie* 14_zile* retragere_din_contract* retragere_contract* drept_de_retrag* recuperez_bani* recuperez_banii* recuperare_ban* inapoi_ban*",
        en: "refund* money_back* reimburs* withdrawal* 14_day* guarantee* get_my_money* withdraw_from_the_contract* my_money_back* money_returned*"
    }],
    ["BELEP", "m", {
        hu: "belep* bejelentkez* bejut* belogol* login* log_in* loginol* beengedn* beenged* bemenn* bejutn* lepjek_be nem_beenged* nem_megy_be* bemegy* bejutok*",
        ro: "autentific* loghez* logar* loghea* logez* ma_conectez conectar* conectez* intru* intra intrat* loga logat logheze* accesez* sa_intru* acces_in_cont* acces_la_cont* accesul_la_cont*",
        en: "log_in* login* sign_in* signin* log_on* logging_in access_my* wont_let_me_in let_me_in get_into* get_in access_to_my_acc* locked_out*"
    }],
    ["REGISZTRAL", "m", {
        hu: "regisztral* regisztrac* regelni regelj* regelek regelnem fiokot_csinal* fiokot_letrehoz* fiokot_nyit* fiokot_keszit* uj_fiok* letrehozni_fiok* letrehoz* nincs_fiok* nincs_meg_fiok* meg_nincs_fiok* nincsen_fiok* csinal*_fiok* fiok_letrehoz* fiok_nyit* fiokot_szeret* beregisztral* feliratkoz* csinal*_account* csinal*_profil* csinal*_kontot* tag_lenn* tagga*",
        ro: "inregistr* cont_nou* creez* creare* crea deschid_cont* deschid_un_cont* imi_fac* fac_cont fac_contul* fac_un_cont nu_am_cont nu_am_inca_cont vreau_cont inscriu* inscrie* ma_inscriu* imi_creez* sa_ma_inscriu*",
        en: "register* registr* sign_up signing_up signup* create_account* create_an_account* new_account* open_account* open_an_account* make_an_account* dont_have_an_account* no_account* have_no_account* become_a_member* join_the_site*"
    }],
    ["KILEP", "m", {
        hu: "kilep* kijelentkez* kilog* kileptet* elment_egy* elment_a* elment_az*",
        ro: "deconect* delog* ies iesi* iesire* parases* ies_din* a_plecat*",
        en: "log_out* logout* sign_out* signout* logging_out leave leaving log_off* has_left* left_the*"
    }],
    ["ELFELEJT", "m", {
        hu: "elfelejt* elfeled* elfeledt* nem_emleksz* nem_jut_eszembe* elveszit* elveszet* nem_tudom_a_jelsz* nem_tudom_mi_a_jelsz* uj_jelszot_ker* uj_jelszo_ker* elvesztet* elvesztes* nem_tudom_a_jelszo* nem_tudom_a_jelszav*",
        ro: "uitat* uit pierdut* nu_mai_stiu* nu_mi_amint* nu_mi_mai_amint* nu_stiu_parol* nu_mai_tin* nu_tin_minte*",
        en: "forgot* forget* lost* cant_remember* dont_remember* cannot_remember* dont_know_my_pas*"
    }],
    ["VISSZAALLIT", "m", {
        hu: "visszaallit* reset* helyreallit* ujra_beallit* ujat_kerek* visszahoz* visszahozhat*",
        ro: "reset* recuper* restaur* readuc* parola_noua*",
        en: "reset* recover* restor* bring_back*"
    }],
    ["IR", "m", {
        hu: "irjak irok irni irhat* irnek irom irsz megir* irhassak kuld* kuldh* elkuld* beker*",
        ro: "trimit* scriu scrie* scriem scris* solicit*",
        en: "send* write* writing* drop_a_line request_doc*"
    }],
    ["BEKAPCSOL", "m", {
        hu: "bekapcsol* aktival* engedelyez* beallit* allit* allits* allitsam megad* hol_allit* konfigural*",
        ro: "activ* activez* pornes* setez* seteaz* setare* configur* setar* aprind*",
        en: "turn_on* enabl* activat* set_up* setup* set configur* setting_up switch_on*"
    }],
    ["KIKAPCSOL", "m", {
        hu: "kikapcsol* letilt* elnemit* leiratkoz* nem_ker* nem_akar* ne_kapj* ne_kuld* ne_kuldj* ne_jojj* ne_jojjon* kevesebb* abbahagy* tul_sok* sok_email* zavar* eleg_volt* kiiratkoz* ne_ertesit* ne_zavar* nem_kell_mar* mar_nem_kell* nem_kell_tobb* ne_ujul* leallit* idegesit* bosszant* unom* emailt_kuldtok* emailt_kuldotok* emaileket_kuldtok* ne_kuldozget* nem_szeretn* nem_szeretnem* nem_kerek* nem_kivan* mar_nem_keres* ne_legyen*",
        ro: "dezactiv* opresc* opreste* opri* dezabon* nu_mai_vreau* nu_vreau* prea_mult* mai_putin* sting* nu_mai_trimit* nu_mai_primesc nu_mai_am_nevoie* sa_nu_se* nu_mai_doresc* nu_doresc* sa_nu* nu_mai_trim* deranj*",
        en: "turn_off* turn_*_off disabl* unsubscrib* stop_send* stop_get* stop_receiv* stop_the* dont_want* too_many* mute* deactivat* switch_off* opt_out* fewer* no_longer_need* dont_need* dont_renew* stop stop_email* stop_mail* annoy* bother* not_want* no_more* ads_bother*"
    }],
    ["ERTESIT", "t", {
        hu: "ertesit* szolj szolj* szolnak* szoln* szolni szoljon* szoljatok* szolna* jelez* jelzes* jelezz* figyelmeztet* riaszt* hirlevel* kapjak_email* emailt_kap* harang* csengo* ertesul*",
        ro: "notific* alert* instiint* ma_anunt* sa_ma_anunt* sa_ma_anuntati anuntati_ma* clopotel* newsletter* anuntat anuntata anuntati sa_fiu_anunt* fiu_anunt*",
        en: "notif* alert* let_me_know* tell_me_when* remind* newsletter* bell"
    }],
    ["FOGLAL", "m", {
        hu: "foglal* lefoglal* idopontot_ker* idopontot_kap* idopontot_egyeztet* egyeztet* megnezn* megnezh* megnezhes* megnezem_elo* elmenn* bejelentkezni_megn* megtekintenem* megtekintenenk* megneznem* megneznenk* kimenn* bejarn* szemle* megnezhetj*",
        ro: "program_o* programez* programar* rezerv* vizitez* sa_vad sa_vizitez* vizita* sa_vedem* vizionez*",
        en: "book* schedul* arrang* visit see_the_house* see_the_flat* see_the_property* see_the_apartment* view_the* reserv* come_and_see* take_a_look*"
    }],
    ["ATHELYEZ", "m", {
        hu: "athelyez* atten* attesz* attet* elhalaszt* halaszt* atrak* atutemez* atfoglal* masik_idopont* mas_idopont* kesobbre* korabbra* atvisz* atvin* atad* atad",
        ro: "reprogram* mut muta mutar* mutam aman* alta_ora* alta_zi* schimb_ora schimb_orele* transfer_anunt* transfer_la*",
        en: "reschedul* move moving postpon* another_time* different_time* change_the_time* transfer*"
    }],
    ["ELFOGAD", "m", {
        hu: "elfogad* jovahagy* visszaigazol* megerosit* leigazol*",
        ro: "accept* aprob* confirm*",
        en: "accept* approv* confirm*"
    }],
    ["ELUTASIT", "m", {
        hu: "elutasit* visszautasit* nem_fogadom* nem_fogadok*",
        ro: "refuz* resping*",
        en: "declin* reject* refus* turn_down*"
    }],
    ["VALASZOL", "m", {
        hu: "megvalasz* visszair* valasz valaszt valaszol* valaszom* valaszuk* valaszat*",
        ro: "raspun*",
        en: "answer* repl* respond*"
    }],
    ["KAPCSOLAT", "m", {
        hu: "kapcsolatfelvet* kapcsolatba* kapcsolat* elerhetoseg* elerhet* elerni* ugyfelszolg* felhiv* hivhat* hivni hivjam hivjalak* beszel* emberrel* ember* felveszem_a_kapcs* felvenni_a_kapcs* ugyintez* support* szupport* telefonal* cimetek* emailcimetek* telefonszamotok* emailetek* irodatok* irodatokat segitseg* segitene segitsen segitsetek segits",
        ro: "contact* suport* sun suna* vorbi* vorbesc* discut* asistenta* om_real* operator_uman* relatii_cu* adresa_voastra* emailul_vostru* numarul_vostru* telefonul_vostru* biroul_vostru* aveti_birou* ajutati_ma* cine_ma_poate* cine_ma_ajut*",
        en: "contact* support* call calling speak* talk* human* reach* real_person* get_in_touch* customer_service* your_email* your_phone* your_address* your_number* your_office* help_me* who_can_help*"
    }],
    ["BEJELENT", "m", {
        hu: "bejelent* bejelents* jelenten* jelentsek* jelenthet* jelentem feljelent* panasz* reklamal* kepeimet_haszn* kepeimet_lop* engedelyem_nelkul* engedely_nelkul* kepeimmel*",
        ro: "semnal* raport* reclam reclamat* reclamati* plang* sesiz* imi_folos* folosesc_pozele* fara_acord* foloses*_poze*",
        en: "report* complain* flag* using_my_photo* stole_my* without_permission* without_my*"
    }],
    ["KIEMEL", "t", {
        hu: "kiemel* elore_sorol* elore_ker* elore_hoz* elorebb* elol_leg* elol_jelen* legelol* elso_hely* boost* nepszerusit* tobben_lass* lista_elej* elejere* elokel* legyen_elso* elso_legyen* tobben_lat*",
        ro: "promov* evidentiat* evidentiez* in_fata* primul_loc* primele_loc* mai_vizibil* sus_in_lista* boost* primul prima_pozit* pe_primul* mai_multa_lume* mai_multi_oameni*",
        en: "promot* featur* boost* highlight* top_of* more_visib* first_in* be_first* to_be_first* first_place* more_people*"
    }],
    ["ELAD", "m", {
        hu: "eladn* eladom eladok eladhat* eladas* eladja* eladnak* eladj eladhas* adom_el adnam_el megszabadul* arul*",
        ro: "vand vanda vandut_* vind* vindem vandem vanzar* sa_vand* scap_de*",
        en: "sell* selling*"
    }],
    ["KIAD", "m", {
        hu: "kiadn* kiadom kiadok kiadhat* kiadas_hosszu* berbead* berbe_ad* berbeadn* kiadjam kiadnam berlot* berlonek*",
        ro: "dau_in_chirie* dau_spre* sa_inchiriez_apartamentul_meu* inchiriez_apartamentul_meu* inchiriez_casa_mea* dau_cu_chirie* pun_in_chirie* chirias* de_dat_in_chirie* dat_in_chirie* vreau_sa_dau_in* dau_garsonier* dau_apartament*",
        en: "rent_out* rent_my* rent_*_out let_out* let_my* renting_out* tenant*"
    }],
    ["BEREL", "m", {
        hu: "berel* berles* berlet* kiberel* kivennek_egy*",
        ro: "inchiriez* inchiri* inchirier*",
        en: "rent renting lease*"
    }],
    ["VESZ", "m", {
        hu: "vasarlas* venni vennek vennem vevo_vagyok* lakasvasar* ingatlanvasar* hazvasar* vasarolni vasarolnek megvett* megven* megvesz* megvasarol*",
        ro: "cumpar* achizitie* sa_cumpar*",
        en: "buying* buy_a* buy_an* purchase_a*"
    }],
    ["CSATLAKOZ", "m", {
        hu: "csatlakoz* beszall* belep*_irod*",
        ro: "alatur* intru_in_agent*",
        en: "join*"
    }],
    ["KOVET", "m", {
        hu: "kovet* nyomon* nyomonkov* hol_tart* allapot* status* mi_van_vele* mi_ujsag_vele* hogy_all*",
        ro: "urmaresc* urmari* stadiu* stare* status* ce_se_mai_aude*",
        en: "follow* track* progress* status* any_news*"
    }],
    ["OSSZEHASONLIT", "m", {
        hu: "osszehasonlit* osszevet* hasonlit*",
        ro: "compar*",
        en: "compar*"
    }],
    ["LEZAR", "m", {
        hu: "lezar* bezar* befejez* megtalaltam* megvan_a* megvan_mar* mar_megvan*",
        ro: "inchid* finalizez* am_gasit_deja* am_gasit*",
        en: "close closing finish* i_found* found_it*"
    }],
    ["MEGOSZT", "m", {
        hu: "megoszt* megosztan* elkuldeni_a_hirdet* tovabbkuld* tovabbit* elkuldeni* elkuldh* elkuldjem* atkuld*",
        ro: "distribui* partaj* trimit_anuntul* trimit_unui* sa_trimit_anunt*",
        en: "share* sharing* forward* send_this* send_it_to*"
    }],

    // ===================== ÁLLAPOT, KÖRÜLMÉNY =====================

    ["NEM_MEGY", "j", {
        hu: "nem_mukod* nem_megy* nem_ment nem_tud* nem_sikerul* nem_lehet* nem_enged* nem_nyil* nem_tolt* nem_reagal* nem_csinal* nem_hajland* nem_birom* nem_birok* nem_ment_at* nem_fogad_el* nem_veszi* hiba hibas hibat hibaba* hibauz* hibak* hibazik* elakad* beragad* lefagy* kidobott* problem* gond gondom* gondok* baj baja bajom* nem_jo nem_jol* dob_ki kiir* nem_akar_* error* nem_beenged* nem_kapcsol* nem_bekapcsol* mi_hianyz* mi_kell_meg* nem_aktiv* nem_megnyil* nem_betolt* nem_feltolt* nem_elment* nem_elindul* nem_elfogad* nem_toltod* nem_mentod* semmi_nem_tort* nem_tortent* nem_megy_be* kidob* semmi_nem* semmi_sem* nem_tudok* nem_tudjuk* lassu* akadoz* meg_hianyz* nem_hagyja* semmi inaktiv*",
        ro: "nu_merg* nu_function* nu_pot* nu_*_pot* nu_*_merg* nu_*_las* nu_reusi* nu_*_reus* nu_reus* nu_se_desch* nu_ma_las* nu_imi_merg* nu_mi_merg* eroare* erori* problem* blocat* nu_se_incarc* imposibil* nu_raspunde_sit* da_eroare* ce_lips* ce_mai_lips* nu_este_activ* nu_e_activ* nu_s_a_intampl* nimic_nu* s_a_blocat* inactiv* nu_*_deschide* nu_*_incarc* nimic",
        en: "not_work* doesnt_work* isnt_work* dont_work* cant cannot can_not wont unable* error* problem* stuck* broken* fail* issue* trouble* not_able* doesnt_let* wont_let* not_load* doesnt_load* crash* wont_let_me_in what_is_missing* whats_missing* not_active* isnt_active* nothing_happen* nothing_load* nothing_work* nothing inactive* wont_open* doesnt_open* not_open* slow*"
    }],
    ["NEM_LATSZIK", "j", {
        hu: "nem_lat* nem_talal* nem_jelen* nem_latsz* nem_szerepel* nem_hoz* nincs* eltunt* hianyz* hova_let* hova_tunt* nem_leled* nincsen* miert_nincs* nem_megjelen* nem_megtalal* sehol* nincs_sehol* nem_leli* nem_lelem*",
        ro: "nu_vad* nu_vedea* nu_gases* nu_apar* nu_se_vede* nu_se_afis* disparut* lips* nu_este* nu_e nu_exista* nicaieri* nu_il_gases* nu_il_mai_gas* nu_o_mai_gas* nu_*_gases*",
        en: "cant_see* cant_find* not_show* not_visib* doesnt_show* doesnt_appear* disappear* missing* not_appear* isnt_show* not_there isnt_there not_find* dont_see* cannot_find* cannot_see* vanish* nowhere* cant_find_it*"
    }],
    ["NEM_JON", "j", {
        hu: "nem_jon* nem_jott* nem_jot* nem_erkez* nem_kap* meg_nem_jot* meg_nem_kap* meg_nem_erkez* nem_kuld* nem_jo_meg* nem_kuldt* nem_megjon* nem_megjott* nem_megerkez* nem_megkap* nem_megkaptam* senki_sem* senki_nem* senkit* senki nem_szolt* nem_ertesit*",
        ro: "nu_vin* nu_a_ven* nu_au_ven* nu_prim* nu_am_prim* nu_a_ajuns* nu_ajung* nu_mi_a_ven* nu_soses* nu_a_sosit* nu_mi_ati_trim* nu_ati_trim* nimeni* nu_m_ati_anunt* nu_mi_ati_spus*",
        en: "not_receiv* dont_receiv* didnt_receiv* havent_receiv* didnt_get* dont_get* not_arriv* hasnt_arriv* didnt_arriv* havent_got* never_arriv* never_got* never_receiv* not_get* not_com* didnt_com* hasnt_com* nobody* no_one* didnt_notif* did_not_notif*"
    }],
    ["NEM_VALASZOL", "j", {
        hu: "nem_valasz* nem_irt* nem_jelentkez* nem_reagalt* nem_ir_vissza* nem_ir* nem_veszi_fel* nem_vette_fel* nem_visszaigaz* nem_igazolt* nem_ir_senki* nem_hiv* nem_keres_senki* nem_jelentk*",
        ro: "nu_raspun* nu_mi_raspun* nu_a_raspun* nu_mi_a_raspun* nu_mi_scri* nu_mi_au_confirm* nu_a_confirm* nu_au_confirm* nu_*_raspun* nu_*_scri*",
        en: "not_answer* no_answer* doesnt_answer* didnt_answer* not_repl* no_repl* no_respons* hasnt_repl* hasnt_answer* doesnt_repl* didnt_repl* not_respond* doesnt_respond* never_repl* isnt_repl* isnt_answer* hasnt_been_confirm* not_confirm* not_been_confirm* got_no_answer* got_no_reply*"
    }],
    ["MIKOR", "j", {
        hu: "mikor* mennyi_ido* mennyi_ideig* mennyi_ideje* hany_nap* hany_ora* hany_het* hany_honap* milyen_sokaig* milyen_gyors* mennyi_utan* milyen_hossz*",
        ro: "cand cat_timp* cate_zile* cat_dureaz* pana_cand* in_cat_timp* cat_sta* cate_ore* cate_luni* cat_este_activ*",
        en: "when how_long* how_many_days* how_soon* until_when* how_fast* how_quick*"
    }],
    ["MIERT", "j", {
        hu: "miert* mi_az_oka* minek*",
        ro: "de_ce* din_ce_motiv*",
        en: "why how_come"
    }],
    ["MI_AZ", "j", {
        hu: "mi_az mi_ez mi_is_az mi_a mit_jelent* mit_jelentenek mire_jo* mire_valo* micsoda* magyaraz* mit_takar* mit_mutat* mirol_szol* mik_ezek* mik_azok* mit_ad* mit_tartalmaz* mit_tud* mi_van_ben* milyen_csomag* mi_van_a_*_csomag* mit_ad_a*",
        ro: "ce_inseamn* ce_este* ce_e ce_sunt* la_ce_foloses* la_ce_e_bun* explic* ce_contine* ce_include* ce_ofer* ce_arata* ce_reprezint* ce_poate* ce_pachet*",
        en: "what_is* what_are* what_does* whats mean* explain* what_do* includ* what_for what_can what_plan*"
    }],
    ["KOTELEZO", "j", {
        hu: "kotelez* muszaj* kell_e* koteles* elkotelez* szukseges* szukseg* nelkul*",
        ro: "obligat* obliga* trebuie_sa* necesar* neaparat* angajeaz* fara_cont* nevoie*",
        en: "mandator* binding* oblig* required* have_to* need_to* necessary* without* commit* need_an* need_a*"
    }],
    ["HANY", "j", {
        hu: "hany* hanyat* mennyi_hirdet* mennyi_lakas* mennyi_kep* mennyit_tolt* maximum* legfeljebb* limit* korlat*",
        ro: "cati cate cat_de_mult* maxim* limit* cel_mult*",
        en: "how_many* maximum* limit* max at_most*"
    }],
    ["MEGJELEN", "j", {
        hu: "megjelen* felkerul* kikerul* lathato* latszani* latszodni* elesed* elesit*",
        ro: "apare* apara* sa_apara* vizibil* se_vede*",
        en: "appear* visible* show_up* go_live* goes_live* showing"
    }],
    ["LEJAR", "j", {
        hu: "lejar* lejarat* lejart* megujul* megujit* megujitas* hosszabbit* meghosszabbit* kifut* automatikusan_ujul* aktiv_marad* fent_marad* fent_lesz* fennmarad* meddig* marad_fent* fent_van* mennyi_ideig*",
        ro: "expir* reinnoi* prelung* se_termin* ramane_activ* se_innoies* cat_timp* pana_cand* ramane_online*",
        en: "expir* renew* extend* run_out* runs_out* stay_onlin* stays_onlin* stay_activ* automatic_renew* how_long* until_when* stay_up* stays_up*"
    }],
    ["ELADO", "j", {
        hu: "elado elados",
        ro: "de_vanzare*",
        en: "for_sale*"
    }],
    ["KIADO", "j", {
        hu: "kiado kiados alberlet* berelheto*",
        ro: "de_inchiriat* chirie chirii",
        en: "for_rent* to_let to_rent*"
    }],
    ["HIBAS", "j", {
        hu: "rossz rosszat rosszul rosszak veletlen* tevedes* tevedtem elrontot* elirt* hibasan* teves* nem_jo_*",
        ro: "gresit* gresita din_greseala* greseala* eronat*",
        en: "wrong mistake* accident* incorrect* mistyped"
    }],
    ["ELADTAM", "j", {
        hu: "eladtam* eladtuk* kiadtam* kiadtuk* sikerult_elad* sikerult_kiad* elkelt_a_lakasom* elkelt_a_hazam*",
        ro: "am_vandut* am_inchiriat* am_reusit_sa_vand*",
        en: "i_sold* i_have_sold* ive_sold* i_rented* we_sold* already_rented_out*"
    }],
    ["KELL", "k", {
        hu: "kell kellene kene muszaj",
        ro: "trebuie",
        en: "need must should have_to do_i_have_to*"
    }],
    ["OLDAL", "j", {
        hu: "oldal oldalon oldalt oldalatok* oldalra weboldal* honlap* app appot appon appban ingatlanpro* rendszer* felulet* itt",
        ro: "site siteul siteului site_ul* platform* aplicatia ingatlanpro* aici",
        en: "site website* ingatlanpro* platform* here"
    }, 0.3],
    ["PENZ", "j", {
        hu: "penz penzt penzem* penzunk* penzbe*",
        ro: "bani banii*",
        en: "money"
    }],
    ["GYAKORISAG", "j", {
        hu: "hetente* naponta* havonta* egyszer_egy* naponta_egyszer* hetente_egyszer* milyen_gyakran*",
        ro: "saptamanal* zilnic* lunar* o_data_pe* cat_de_des*",
        en: "weekly* daily* monthly* once_a* how_often*"
    }],
    ["MI_LESZ", "j", {
        hu: "mi_lesz* mi_tortenik* mi_van_ha* mi_lenne_ha* mi_tortent*",
        ro: "ce_se_intampla* ce_se_va* ce_urmeaza* ce_va_fi*",
        en: "what_happens* what_will* what_would*"
    }],
    ["MULT", "j", {
        hu: "irtam* kuldtem* elkuldtem* fizettem* kifizettem* befizettem* utaltam* atutaltam* elutaltam* feladtam* feltettem* felraktam* hirdettem hirdetem_mar* regisztraltam* foglaltam* lefoglaltam* rendeltem* megrendeltem* kertem* jelentkeztem* kitoltottem*",
        ro: "am_scris* i_am_scris* am_platit* am_facut_plata* am_publicat* am_pus* am_comandat* am_rezervat* am_trimis* am_inregistrat* m_am_inregistrat* am_completat*",
        en: "i_wrote* i_sent* i_paid* i_have_paid* payment_went* i_posted* i_published* i_ordered* i_booked* i_registered* i_signed_up* i_filled*"
    }, 0.55],
    ["GYORSAN", "j", {
        hu: "gyorsabban* gyorsan* hamarabb* mielobb* minel_elobb* surgos*",
        ro: "mai_repede* rapid* urgent*",
        en: "faster quicker quickly* sooner urgent*"
    }],
    ["NAP", "j", {
        hu: "hetfo* kedd* szerda* csutortok* pentek* szombat* vasarnap* hetvege* holnap* delutan* delelott* reggel* este estere esteig jovo_het* orakor orara oratol ora",
        ro: "luni marti miercuri joi vineri sambat* duminic* weekend* maine poimaine dimineat* dupa_amiaz* seara ora orele",
        en: "monday* tuesday* wednesday* thursday* friday* saturday* sunday* weekend* tomorrow* morning* afternoon* evening* oclock"
    }, 0.15],
    ["HELYNEV", "j", {
        hu: "sepsiszentgyorg* szentgyorg* kezdivasarhel* kezdin kezdire barot* kovaszn* csikszered* szeredan szeredai* udvarhel* szekelyudvarhel* gyergyo* gyergyoszentmiklos* brass* kolozsv* marosvasarhel* vasarhel* nagyvarad* temesv* bukarest* szeben* nagyszeben* aradon aradi szatmar* nagybany* beszterc* torda* segesv* tusnad* elopatak* arkos* illyefalv* uzon* zagon* bodok* haromszek* hargit* szekelyfold* erdely*",
        ro: "sfantu_gheorgh* sf_gheorgh* gheorgheni* covasna* targu_secuiesc* tg_secuiesc* baraolt* miercurea* ciuc odorhei* brasov* cluj* targu_mures* tg_mures* oradea* timisoara* bucurest* sibiu* arad* satu_mare* baia_mare* bistrit* turda* sighisoara* harghita* transilvan*",
        en: "sfantu* gheorghe* covasna* targu_secuiesc* baraolt* miercurea* odorhei* brasov* cluj* targu_mures* oradea* timisoara* bucharest* sibiu* transylvan* romania*"
    }, 0.2],
    ["SZEMELY", "j", {
        hu: "ferjem* felesegem* lanyom* fiam* anyam* apam* anyosom* aposom* unokam* nagymamam* nagyapam* szuleim* szulem* testverem* baratom* baratnom* baratno* parom* szomszed* csaladom* rokon* exem* volt_ferj* volt_felese* nagynen* nagybac*",
        ro: "sotul* sotului* sotia* sotiei* fiica* fiul* mama mamei tata tatalui soacra* nepot* prieten* vecin* parinti* parintilor* fratele* sora fostul* fosta",
        en: "husband* wife* daughter* son mother* father* mom dad parents* friend* neighbour* neighbor* boyfriend* girlfriend* ex cousin* brother* sister*"
    }, 0.1],
    ["KULFOLD", "j", {
        hu: "kulfold* nemetorszag* anglia* magyarorszag* olaszorszag*",
        ro: "strainat* plecat_din_tara* din_afara* germania* anglia* italia* ungaria*",
        en: "abroad* foreign* overseas*"
    }, 0.5],
    ["HOL", "k", {
        hu: "hol hova merre honnan melyik_oldal* hol_van* hol_lat* hol_tal* ahol hova_kell*",
        ro: "unde pe_unde din_ce_pagina*",
        en: "where"
    }],
    ["HOGYAN", "k", {
        hu: "hogyan hogyankell* mikent mikepp* hogy_kell* hogy_tud* hogy_lehet* hogy_megy* milyen_modon* mit_kell_csinal* mit_kell_tenn* mit_csinaljak* mi_a_teendo* teendo* lepes* nem_tudom_hol nem_tudom_hogy* nem_tudom_mi nem_tudom_mit nem_tudom_mennyi* nem_tudom_melyik* nem_tudom_ki* nem_tudom_mert* nem_ertem_hogy* nem_ertem*",
        ro: "cum in_ce_mod* ce_trebuie_sa_fac* ce_sa_fac* ce_fac pasi* nu_stiu_unde nu_stiu_cum nu_stiu_ce nu_stiu_care nu_inteleg*",
        en: "how what_should_i* what_do_i_do* what_to_do* steps dont_know_how* dont_know_where* dont_know_what* dont_understand* not_sure_how*"
    }],

    // ===================== TÁRGYAK =====================

    ["CSOMAG", "t", {
        hu: "csomag* elofizetes* elofiz* abonam* tagsag* premium* dijcsomag* pro_csomag* ugynoki_csom* milyen_csomag* mi_van_a_*_csomag* elofizetok* havidij* abonament* abonamen* aratok* araitok* tobb_hirdet*",
        ro: "pachet* abonament* abonare* subscript* premium* planul* ce_pachet* preturile_voastr* preturi_aveti* mai_multe_anunt*",
        en: "plan plans package* subscription* membership* premium* subscriber* what_plan* your_price* more_listing* more_ads"
    }],
    ["SZAMLA", "t", {
        hu: "szamla szamlat szamlam* szamlai* szamlak* szamlaz* szamlar* szamlan* dijbeker* bizonylat* nyugta* faktur* factur* proforma*",
        ro: "factur* chitant* proform* bon_fiscal* bonul*",
        en: "invoic* bill bills billing receipt* proforma*"
    }],
    ["RENDELES", "t", {
        hu: "rendeles* megrendeles*",
        ro: "comanda comanda_* comenzi* comenzile* comenzii*",
        en: "order orders my_order*"
    }],
    ["HIRDETES", "t", {
        hu: "hirdetes* hirdi* hirdetmeny* hirdetesem* hirdeteseim* hirdetesunk* hirdeteseink* uj_hirdetes uj_hirdetest regi_hirdet* tobb_hirdet* anunc* apro_hirdet* felhivas*",
        ro: "anunt* anuntul* anuntur* anunt_nou anuntul_nou anunturi_vechi* mai_multe_anunt*",
        en: "listing* ad ads advert adverts advertisement* my_post* new_listing new_ad old_listing* old_ads more_listing* more_ads"
    }],
    ["VIDEO", "t", {
        hu: "video* youtube* dron*",
        ro: "video* filmulet* youtube* drona*",
        en: "video* youtube* drone*"
    }],
    ["CEGADAT", "t", {
        hu: "adoszam* cui cif cegadat* szekhely* cegjegyzek*",
        ro: "cui cui_ul* cif cod_fiscal* date_firma* sediu*",
        en: "tax_number* vat_number* cui company_details* tax_id*"
    }],
    ["JELLEMZO", "t", {
        hu: "negyzetmeter* nm alapterulet* szobaszam* szobakat leiras* emelet* evjarat* epitesi_ev* futes* butorozott* erkely* lift* panel* tegla* terasz* kertes* kertte* pince* furdo* konyha* kilatas* klima* legkond* foldszint* tetoter* ujepit* parkolo* garazza* garazsos* van_garaz* butoros* kutyabarat* allatbarat* gazfutes* szigetel* rezsi* kozmu*",
        ro: "suprafat* descrier* etaj* camerelor* anul_constr* incalzir* mobilat* balcon* lift* panou* caramida* terasa* curte curtea gradina* pivnit* baie bucatari* parter* mansard* constructie_noua* parcare* cu_garaj* decomandat* utilitat* intretiner*",
        en: "description* size square_met* sqm floor floors heating furnished* balcony* elevator* garden* terrace* basement* bathroom* kitchen* ground_floor* attic* new_build* parking* with_garage* with_a_garage* brick* utilit*"
    }],
    ["INGATLAN", "t", {
        hu: "ingatlan* lakas* haz hazat hazam* hazak* hazr* hazn* hazunk* telek* telk* garzon* tombhaz* nyaralo* uzlethelyis* epulet* lakasom* hazam hazamat hazamra hazamert hazamnak hazamrol telkem* ingatlanom* ingatlanaim* lakasunk* hazunk* garzonom* szoba szobam* szobat uzlet* villa* garazs* hazreszt* blokk_lakas* bloklakas* garszon* garzonier* apartman* foldterulet* szantofold* blokk blokkban blokkot blokkhaz* garszonyer* garzonyer* garszoniera* kert kertet kertem kertemet birtok* tanya* hetvegi_haz* hazikon*",
        ro: "apartament* casa casei case casele propriet* imobil* teren* garsonier* locuint* spatiu_com* vila vile camera camere* garaj* bloc* casuta* penthouse* gradina_mea*",
        en: "flat flats house* apartment* propert* plot plots home homes land studio* room rooms villa* garage* condo* cottage* penthouse*"
    }],
    ["ENYEM", "j", {
        hu: "hirdetesem* hirdeteseim* hirdetesunk* hirdeteseink* lakasom* hazam hazamat hazamra hazamert hazamnak hazamrol telkem* ingatlanom* ingatlanaim* lakasunk* hazunk* garzonom* sajat sajatom* enyem* szobam* garazsom* uzletem* nyaralom* amit_kerek* amit_felte* amit_felad* amit_hirdet*",
        ro: "meu mea mei mele noastr* nostru",
        en: "my mine our"
    }, 0.4],
    ["FIOK", "t", {
        hu: "fiok* profil* account* felhasznaloi_fiok* accom* akkaunt* kitoroljetek* kitoroljenek* kont kontom* kontot* userem*",
        ro: "cont contul* contului* conturi* profil* userul* user*",
        en: "account* profile* user_account*"
    }],
    ["JELSZO", "t", {
        hu: "jelsz* pw paszword* password* jelszav* jelige*",
        ro: "parol* password* parola_noua*",
        en: "password* passwd* passcode* pw"
    }],
    ["EMAIL", "t", {
        hu: "email* emil* mail* levelek* levelet* leveleket* level levele* gmail* email_cim* emailcim* emailt_kuldtok* emailt_kuldotok* emaileket_kuldtok*",
        ro: "email* mail* e_mail* gmail* scrisor* adresa_de_email* adresa_email* alta_adresa_de_email* alt_email*",
        en: "email* mail* gmail* e_mail* email_address* stop_email* stop_mail* new_email*"
    }],
    ["TELEFON", "t", {
        hu: "telefonszam* mobilszam* telefonja* telszam* szamat szama telefon telefont* mobil uj_a_szam* uj_szam* uj_telefon* uj_a_telefon* szamom szamomat szamunk*",
        ro: "numar_de_telefon* numarul_de_telefon* nr_de_tel* numarul* telefon telefonul* mi_am_schimbat_numar*",
        en: "phone_num* phone telephone* mobile_num* number new_phone* new_number*"
    }],
    ["NEV", "t", {
        hu: "nev nevem nevet nevemet nevunk* felhasznalonev* neve adatom adataim* adatokat szemelyes_ada*",
        ro: "nume numele* numelui* datele* date_pers*",
        en: "name names username* details my_data*"
    }],
    ["KERESES", "t", {
        hu: "mentett_keres* keresesem* keresesei* keresest keresesek* mentett_szur* kereseseim* mentett_kereseseim* figyelo*",
        ro: "cautari_salvat* cautare_salvat* cautari cautarea_mea* cautarile_mele* cautare_salv*",
        en: "saved_search* my_search* searches"
    }],
    ["IGENY", "t", {
        hu: "igeny* keresesi_igeny* vevoi_igeny* igenyem* keresek_oldal* keresek_menu* mit_keresek*",
        ro: "cerere* cereri* cererea* cererile*",
        en: "wanted* buyer_request* wanted_ad* buyer_need*"
    }],
    ["KEDVENC", "t", {
        hu: "kedvenc* csillag* csillagoz* megjelol* megjelolt* szivecsk* sziv",
        ro: "favorit* stelut* stea* inimi*",
        en: "favourit* favorit* star starred heart* shortlist* wishlist*"
    }],
    ["MEGTEKINTES", "t", {
        hu: "megtekintes* megtekintest* idopont* bemutat* talalkoz* foglalas* foglalt* foglalasom* lakasnez* hazne* randi*",
        ro: "vizion* programar* intalnir* vizita*",
        en: "viewing* appointment* visit visits tour tours meeting* booking*"
    }],
    ["ELLENAJANLAT", "t", {
        hu: "ellenajanl*",
        ro: "contraofert*",
        en: "counter_offer* counteroffer*"
    }],
    ["AJANLAT", "t", {
        hu: "ajanlat* alku* lealku* alkudoz* alkudh* licit* vetelar* arajanl* alkukep* olcsobban* kevesebbet_ajanl* kevesebbert* alacsonyabb_ar* ajanlanek* tett_ajanlat* ajanlatot_tett*",
        ro: "ofert* negoci* mai_ieftin_as* mai_putin_pentru*",
        en: "offer* bid bids negotiat* haggl* bargain* for_less* made_an_offer*"
    }],
    ["UZENET", "t", {
        hu: "uzenet* uzen uzenh* uzenj* uzenn* beszelget* chat* postalad* bejovo* irt_nekem* irtak_nekem* valaki_irt* privat_uz*",
        ro: "mesaj* conversat* chat* inbox* mi_a_scris*",
        en: "messag* inbox* conversation* chat* wrote_to_me* wrote_me*"
    }],
    ["TERKEP", "t", {
        hu: "terkep* mapon* google_map*",
        ro: "hart* google_map*",
        en: "map maps on_the_map*"
    }],
    ["HELY", "t", {
        hu: "hely helye helyet helyen* helyzet* helyszin* cim cime cimet cimem* pontos_hely* elhelyezked* jelolo* koordin* hol_van_a_haz* utca* lokacio* cimemet* pontos_cim* hol_van_pontosan* hol_van_ez* hol_van_a_lakas* merre_van* hazszam* lepcsohaz* scara* kulterulet* iranyitoszam*",
        ro: "loc_ locati* adres* pozit* marcaj* localiz* strad* unde_este_casa* adresa_exact* unde_se_afla* unde_este_situat* scara* blocul_si* cod_postal*",
        en: "locat* address* position* pin marker* street* exact_address* exact_locat* where_is_this* house_num* postcode* zip_code*"
    }],
    ["STATISZTIKA", "t", {
        hu: "statisztik* piaci_elemz* elemzes* kimutatas* grafikon* diagram* piaci_adat* piaci_helyz* ingatlanpiac*",
        ro: "statistic* analiz* grafic* piata* date_de_piata*",
        en: "statistic* stats market_analys* market_data* analytic* chart* graph* market"
    }],
    ["ARTREND", "t", {
        hu: "artrend* arvaltoz* trend* arak_valtoz* dragul* emelked* csokkennek* merre_menn* hova_menn* arak_mozg* aremelked* arcsokken* olcsobb*_lett* dragabb*_lett* olcsobbod* nottek* novek* estek esik*",
        ro: "tendint* evolut* cresc* scad* se_scump* se_ieftin* s_au_ieftin* s_au_scump* s_a_ieftin* s_a_scump*",
        en: "trend* rising falling going_up going_down increas* decreas* price_chang* getting_cheap* getting_expens* getting_more* went_up* went_down* gone_up*"
    }],
    ["ELOZMENY", "t", {
        hu: "elozmeny* korabbi* regebbi* multbeli* regi_adat* visszamenol* tavaly* mult_havi* mult_honap* regi_stat* regebben*",
        ro: "istoric* anterior* trecut* anul_trecut* luna_trecuta* mai_vechi*",
        en: "histor* past earlier* previous* last_year* last_month* older* old_stat*"
    }],
    ["MEDIAN", "t", {
        hu: "median* atlag*",
        ro: "median* medie media",
        en: "median* average*"
    }],
    ["PDF", "t", {
        hu: "pdf*",
        ro: "pdf*",
        en: "pdf*"
    }],
    ["LATOGATOTTSAG", "t", {
        hu: "latogatotts* hanyan_nez* hanyan_lat* hanyan_lattak* hanyan_kattint* hany_megtekint* megtekintesszam* kattint* nezettseg* nezettsege* megnyitas* hanyan_nyit* hany_embert* erdeklodok_szam* hany_ember* ki_megnez* kik_megnez* ki_nezte* kik_nezt* ki_latta* kik_lattak* mennyien*",
        ro: "vizualizar* cati_au_vaz* cati_au_viz* cate_vizualiz* cati_oameni* accesar* trafic* cate_persoane* cine_a_vaz* cine_mi_a_vaz* cati_mi_au*",
        en: "views how_many_people* page_view* impression* how_many_view* how_many_saw* seen_my* viewed_my* traffic who_saw* who_viewed* who_looked*"
    }],
    ["ERTEKBECSLES", "t", {
        hu: "ertekbecs* felbecs* becsl* becsul* becsuld* mennyit_er* mennyit_erhet* erteke* erteket* megbecs*",
        ro: "evalu* estim* valoar* valoreaz* cat_face*",
        en: "valuat* estimat* worth* apprais* value values"
    }],
    ["IRODA", "t", {
        hu: "iroda irodat irodam* iroda* ingatlaniroda* ugynokseg* ceg cegem* ceget cegun* cegkent* cegnek* milyen_irod* melyik_irod* melyik_ingatlaniroda* milyen_ingatlaniroda*",
        ro: "agenti* agentia* firma firmei firme* biroul* ce_agent*",
        en: "agency agencies company* firm firms office* which_agenc* what_agenc*"
    }],
    ["UGYNOK", "t", {
        hu: "ugynok* kolleg* munkatars* csapat* dolgozo* alkalmazott* brok* ingatlanos* tarsam* kapcsolattart* uj_ember* titkarno* asszisztens* kirug*",
        ro: "agent agentul* agenti agentii_* coleg* echip* angajat* colaborator* secretar* asistent asistentul* concediat* dat_afara*",
        en: "agent agents colleag* team* coworker* employee* staff* teammate* secretar* assistant* fired*"
    }],
    ["UGYFEL", "t", {
        hu: "ugyfel* vevom* vevoket* vevot* uj_vevo* uj_elado* kliens* crm* erdeklodo* ugyfelek* vevoim* eladoim*",
        ro: "client* crm cumparator* interesat*",
        en: "client* customer* crm lead leads buyer buyers"
    }],
    ["NAPTAR", "t", {
        hu: "naptar* google_calend* ics",
        ro: "calendar* agenda*",
        en: "calendar* agenda* ics"
    }],
    ["IRAT", "t", {
        hu: "irat* dokumentum* papir* fajl* szkennel* igazolas* okmany* tulajdoni_lap*",
        ro: "document* act acte actele* fisier* hartii* extras_de_carte*",
        en: "document* paper* files* paperwork* deed*"
    }],
    ["MEGBIZAS", "t", {
        hu: "eladjuk* megbizas* megbizo* helyettem* helyetted* intezzetek* intezitek* ti_adj* adjatok_el* megbiz* bizzam* rabizn* ratok_biz* eladjatok* intezi_valaki* el_tudjatok_ad* eladnatok* eltudjatok* megcsinaljatok* csinaljatok* megcsinalnatok*",
        ro: "vindem_noi* vindeti_voi* vindeti_* in_locul_meu* pentru_mine* mandat* va_ocupati* se_ocupa* vinde_voi* puteti_vinde* sa_vindeti* faceti_voi*",
        en: "sell_it_for* you_sell* sell_for_me* on_my_behalf* sell_*_for_me handle_the_sale* sell_my_*_for_me full_service* could_you_sell* can_you_sell* do_you_handle* handle_it*"
    }],
    ["SIKERDIJ", "t", {
        hu: "sikerdij* jutalek* szazalek* hany_szazalek* kozvetitoi* mennyit_kertek* mennyit_vesztek_el* vesztek_el* elvesztek",
        ro: "comision* procent* cat_luati*",
        en: "commission* success_fee* percent* charge_for_sell* do_you_take*"
    }],
    ["SZERZODES", "t", {
        hu: "szerzodes* alair* alairn*",
        ro: "contract* semn semnez* semnat* semnar* semnatur*",
        en: "contract* sign signing signed signatur* agreement*"
    }],
    ["KEP", "t", {
        hu: "kep kepe kepek* kepet kepem kepeim kepeket kepekkel foto* fenykep* borito* fokep* kepes kepeset kepeseket* fenykepes*",
        ro: "poza poze pozel* fotograf* imagin* foto* copert* cu_poze*",
        en: "photo* pictur* image* cover pics with_photo* with_pictur*"
    }],
    ["KORKEP", "t", {
        hu: "360 360* korkep* panorama* korbejar* korbenez* virtualis_tur* virtualis_bej* szobarol_szobara*",
        ro: "360 360* panoram* tur_virtual* turul_virtual* din_camera_in_camera*",
        en: "360 360* panoram* virtual_tour* room_to_room*"
    }],
    ["NYELV", "t", {
        hu: "nyelv* magyarul magyarra romanul romanra angolul angolra fordit* lefordit*",
        ro: "limba limbii limbi romana romaneste maghiara ungureste engleza traduc*",
        en: "languag* english romanian hungarian translat*"
    }],
    ["SOTET", "t", {
        hu: "sotet* vilagos* ejszakai* fekete* hatter* szinek szine tema temat dark* feher* szemem* vakit*",
        ro: "intunecat* luminos* tema noapte* fundal* dark* alb alba albul* ochii*",
        en: "dark* light_mode* night* theme* background* white eyes bright*"
    }],
    ["ADATVEDELEM", "t", {
        hu: "adatved* gdpr* adatkezel* mit_taroltok* mit_taroln* milyen_adat* adataimmal* kovetitek* biztonsagban* tarol* tarolj* taroltok*",
        ro: "confidential* gdpr* protectia_dat* prelucr* ce_date*",
        en: "privac* gdpr* data_protect* personal_data* what_data*"
    }],
    ["SUTI", "t", {
        hu: "suti sutik sutit sutiket suti* cookie*",
        ro: "cookie*",
        en: "cookie*"
    }],
    ["ASZF", "t", {
        hu: "aszf* feltetelek* felhasznalasi* szabalyzat* szabalyok* jogi_nyil* nem_szabad* tilos* tiltott*",
        ro: "termeni* condit* regulament* reguli* nu_am_voie* interzis*",
        en: "terms* conditions* rules* not_allowed* am_i_not_allowed* prohibited* forbidden*"
    }],
    ["UZEMELTETO", "t", {
        hu: "uzemeltet* impresszum* ki_csinalta* kie_az* kie_ez* kik_vagytok* kik_all* ki_all* tulajdonosa_az_old* ki_a_tulajdonos* ki_keszitette* ceg_mogotte*",
        ro: "cine_sunteti* proprietarul_sit* administr* cine_detine* cine_a_facut* cine_e_in_spat* al_cui*",
        en: "who_runs* who_owns* who_are_you* operator* who_made* who_is_behind* owner_of_the_site* imprint* legal_notice*"
    }],
    ["CSALAS", "t", {
        hu: "csal* csalo* atver* atvert* hamis* kamu* gyanus* megteveszto* megbizhato* biztonsagos* atvagn* lehuz* eloleget* foglalot_ker* svindli* eloleg* foglalot* becsap* meghekkel* feltort* feltor* ellopt* lopas*",
        ro: "inselat* inselac* insel* teapa* fals* fraud* escroc* suspect* sigur* de_incredere* avans* spart sparte pacalit* furat*",
        en: "scam* fraud* fake* suspicious* cheat* trustworth* safe legit* deposit* scammed* hacked* stole* tricked*"
    }],
    ["REKLAM", "t", {
        hu: "reklam* hirdetesi_felulet* reklamhely* banner* hirdetofelul* szponzor*",
        ro: "reclam* reclame* banner* publicitat* spatiu_publicit* sponsor*",
        en: "advertising* banner* ad_space* adspace* sponsor* advertise commercials of_the_ads ads_bother* no_ads without_ads hide_ads hide_the_ads ad_free* the_ads"
    }],
    ["SZURO", "t", {
        hu: "szur* szurok* szures* leszuk* szukit* kapcsolo* beallitom_mit* csak_kep* csak_fenykep* mutass_csak* csak_olyan* kepes kepeset kepeseket* fenykepes* csak_azokat* csak_az* ne_mutas* ne_lassam* csak_ahol* csak_olyat* csak_kertes* csak_lifte* csak_magan*",
        ro: "filtr* filtre* filtrez* doar_anunt* doar_cele* cu_poze* doar_cu* fara_agent* sa_nu_arat* doar_case* doar_apart*",
        en: "filter* narrow* refin* only_listing* only_show* show_only* with_photo* with_pictur* only_with* only_house* only_flat* no_agenc* only_from*"
    }],
    ["KERULET", "t", {
        hu: "kerulet* negyed* varosresz* varosreszek* lakonegyed* kozpont* belvaros*",
        ro: "cartier* zona zone zonele* centru* central*",
        en: "neighbo* district* area areas centre* center* downtown*"
    }],
    ["FALU", "t", {
        hu: "falu falva* falvak* faluban* falun kornyek* tavolsag* kozseg* kozeli_tel* varos_mellett* km kilometer*",
        ro: "sat satul* sate satele* comuna comune* imprejur* distanta* langa_oras* km",
        en: "villag* surround* distanc* nearby* outside_the_city* km"
    }],
    ["VAROS", "t", {
        hu: "varos varost varosok* varosban megye* megyet telepules*",
        ro: "oras orasul* orase* judet*",
        en: "city cities town towns county*"
    }],
    ["FORRAS", "t", {
        hu: "forras* honnan_van* honnan_szarm* honnan_szerz* honnan_vesz* honnan_jon* mas_oldal* masik_oldal* mas_oldalr* olx* storia* imobiliare* publi24* szedi* szeditek* atvett* mas_weboldal* masik_weboldal*",
        ro: "surs* de_unde* provin* olx* storia* imobiliare* publi24* alte_sit* alt_sit* de_unde_luati* alt_site* pe_alt_site* ma_duce_pe*",
        en: "source* where_do_the* come_from* comes_from* olx* storia* imobiliare* other_site* another_site* other_websit* where_do_you_get* another_web* other_web* different_site* different_web* opens_another*"
    }],
    ["FRISS", "j", {
        hu: "friss* naprakesz* aktualis* aktualisak* elavult* regi_hirdet* mennyire_friss* regi_hirdet* frissitit* frissitik* frissul* frissites*",
        ro: "actualizat* actualizeaz* proaspet* recent* cat_de_noi* la_zi* anunturi_vechi* vechi se_actualiz*",
        en: "fresh* up_to_date* recent* outdated* current updated old_listing* old_ads is_it_updated*"
    }],
    ["ELKELT", "j", {
        hu: "elkelt* mar_nincs* eladtak* elkel* eladva* mar_elkelt* nem_elerhet* mar_nem* nem_aktualis* kiadtak* megvettek* mar_eladt*",
        ro: "s_a_vandut* vandut* nu_mai_e* nu_mai_este* indisponibil* nu_mai_exist* s_a_inchiri*",
        en: "sold* gone* unavailab* no_longer* already_rent* rented* not_availab* isnt_availab* no_longer_avail*"
    }],
    ["DUPLIKALT", "t", {
        hu: "duplikal* dupla duplan* ketszer* ismetlod* ugyanaz* ugyanazt* tobbszor* masolat* ketto_van*",
        ro: "duplicat* duplic* dublur* de_doua_ori* acelasi* repeta*",
        en: "duplicat* twice* same_listing* repeated* double"
    }],
    ["NEZET", "t", {
        hu: "tablazat* kartya_nezet* elrendez* oszlop* sorrend* rendez* sorbarend* sorba* nezet nezetet nezetben* egy_sorban* nagyobb_kartya* kisebb_kartya* legolcsobb_elore* legolcsobb_elol* legolcso*_elol* legolcso*_elore* betu* betumeret* elrendezes* kinezet*",
        ro: "tabel* aranj* sortar* sortez* ordon* vizualizare_tabel* coloan* pe_rand* cele_mai_ieftine_primele* cele_mai_ieftine_primul* ordine_dupa* litere* scris_mic* aspect*",
        en: "table* layout* sort sorting sorted order_by* view_mode* columns* per_row* rows cheapest_first* font* letters text_size* bigger_text* look_and_feel"
    }],
    ["IPKOD", "t", {
        hu: "ip_kod* ip kod kodja kodot kodja* azonosito*",
        ro: "cod_ip* ip cod codul*",
        en: "ip_code* ip code codes id"
    }],
    ["APP", "t", {
        hu: "applikacio* alkalmazas* mobilapp* play_aruhaz* app_store* telefonra* kezdokepern* van_app* android* iphone* ipad* telefonos_app* mobil_app* letolteni_az_app* telepit*",
        ro: "aplicat* play_store* app_store* ecranul_princip* android* iphone* instalez*",
        en: "application mobile_app* play_store* app_store* home_screen* an_app android* iphone* ipad* install* download_the_app* the_app"
    }],
    ["GYORSKERESO", "t", {
        hu: "gyorskeres* ctrl* billentyuparancs* gyorsbillent* gyorsgomb*",
        ro: "cautare_rapid* ctrl* scurtatur*",
        en: "quick_search* ctrl* shortcut* keyboard*"
    }],
    ["LINK", "t", {
        hu: "link* url* hivatkozas* mashol_mar* mashol_is_fent* mar_meghird* mar_felad* mar_hirdet* mar_fent*",
        ro: "link* url* deja_publicat* deja_pe* am_deja* deja_public*",
        en: "link* url* already_posted* already_onlin* already_listed* already_on*"
    }],
    ["VAROLISTA", "t", {
        hu: "varolista* varakozolista* varakozo*",
        ro: "lista_de_astept* asteptare*",
        en: "waiting_list* waitlist* wait_list*"
    }],
    ["IDOSAV", "t", {
        hu: "szabad_ido* idosav* megtekintesi_ido* mikor_fogad* mikor_johet* mikor_jojjen* foglalhato_ido* azonnali_vissz* mikor_ere* mikor_erek* mikor_mutat* megmutatni megmutatom* megmutath* megmutassam*",
        ro: "interval* program_de_viz* ore_libere* orar* cand_pot_ven* disponibilit* pot_arata* cand_pot_arata*",
        en: "time_slot* slot slots availab* viewing_hours* viewing_times* opening_hours* show_the_flat* show_my* show_the_house*"
    }],
    ["MAPPA", "t", {
        hu: "mappa* mappak*",
        ro: "dosar* folder* mape*",
        en: "folder*"
    }],
    ["KERES_BEJOVO", "t", {
        hu: "keresek_a_hirdet* beerkezo* megtekintes_keres* ker_megtekint* kert_megtekint* kerese_erk* keres_erk* erkezett* erdeklodo_ir* megkereses* kaptam kaptunk kaptam_egy* valaki* irt_nekem* irtak_nekem* tett_ajanlat* ajanlatot_tett* jott jott_egy*",
        ro: "cereri_de_viz* cerere_de_viz* a_cerut* au_cerut* primit* am_primit* cineva*",
        en: "viewing_request* incoming* someone_request* requested_a* received got_a got_an i_received* i_got* someone* somebody* made_an_offer*"
    }],
    ["HITEL", "t", {
        hu: "hitel* kolcson* elso_haz* babavaro* jelzalog* torleszt* kredit* onero* onresz*",
        ro: "credit* imprumut* prima_casa* noua_casa* ipotec* rata_la* rate_la_banc*",
        en: "loan* mortgage* financ* down_payment*"
    }],
    ["ADO", "t", {
        hu: "ado adot adoja adoz* illetek* ingatlanado* adozni*",
        ro: "impozit* taxe_not* fisc*",
        en: "tax taxes taxation* stamp_dut*"
    }],
    ["JOG", "t", {
        hu: "ugyved* jogasz* kozjegyz* telekkonyv* birosag* jogi_tan* adasvetel* notarius* notarus* intabul* megegyezt*",
        ro: "avocat* notar* carte_funciar* cadastr* jurist* vanzare_cumpar* intabul* antecontract*",
        en: "lawyer* notar* land_regist* legal_advic* attorney* deed*"
    }],
    ["MEGBIZHATO", "j", {
        hu: "pontos* pontatlan* mennyire_pontos* megbizhatosag* hiteles* mi_alapjan* mibol_szamol* hogyan_szamol* hogy_szamol* hogyan_szamit* hinni hiheto* elhiggy* bizni mennyire_jo* szamolja* szamol szamolj* kiszamol* mibol* realis* helyes",
        ro: "exact* precis* corect_este* cat_de_corect* cum_se_calcul* cum_calcul* pe_baza_ce* fiabil* se_bazeaz* pe_ce_se* sigura_este*",
        en: "accurat* reliab* precis* how_is_it_calculat* calculat* based_on* exact trust* realistic*"
    }],
    ["KERT_AR", "t", {
        hu: "kert_ar* hirdetesi_ar* tenyleges_ar* eladasi_ar* valodi_ar* valos_ar* eladasi_arak* iranyar*",
        ro: "pret_cerut* preturi_cerut* pret_real* preturi_real* pret_final* preturi_de_vanz*",
        en: "asking_price* sale_price* selling_price* real_price* actual_price* final_price*"
    }],
    ["ZAROLT", "j", {
        hu: "zarolt* lakat* le_van_zar* elhomalyos* homalyos* nem_nyithat* csak_csomag*",
        ro: "blocat* incuiat* restriction* neclar*",
        en: "locked* blurred* restrict* paywall*"
    }],
    ["MEGNEZETT", "t", {
        hu: "megnezett* megnezettek* megneztem* megtekintett* mar_lattam* mar_nez* legutobb_nez* korabban_nez* legutobbi* lattam* neztem* multkor* mar_megnezett*",
        ro: "vazute* vizualizate* vizionate* am_vazut* deja_vaz* vazusem*",
        en: "viewed* already_seen* recently_view* i_saw* i_looked* i_viewed* seen saw i_have_seen* looked_at*"
    }],
    ["LISTAZ", "j", {
        hu: "hol_latom* hol_nezhet* lista listat listaja* osszes* mindet* hol_vannak* milyen_irod* melyik_irod* melyik_ingatlaniroda* milyen_ingatlaniroda*",
        ro: "unde_vad* unde_gases* lista toate* vad_lista* ce_agent*",
        en: "where_are* list_of* all_my* view_my* see_my* where_can_i_see where_do_i_see which_agenc* what_agenc*"
    }],
    ["HIRDETO", "t", {
        hu: "hirdeto* hirdetoje* hirdetonek* hirdetovel* eladoval* eladonak* elado_neve* tulajdonos* tulaj* tulajjal* tulajnak*",
        ro: "vanzator* proprietar* proprietarul* cel_care_vinde* cel_care_a_public*",
        en: "seller* owner owners advertiser* landlord*"
    }],
    ["VEVO", "t", {
        hu: "vevok vevo vevonek* vevot* aki_keres* akik_keres* vevoknek* kik_keres* ki_keres* van_aki* aki_ilyen* ki_akar_ven*",
        ro: "cumparator* cine_caut* cei_care_caut* cine_cumpar*",
        en: "buyer buyers people_look* who_is_looking* who_looks* people_looking*"
    }],
    ["VELEMENY", "t", {
        hu: "velemeny* javaslat* javasol* otlet* visszajelz* eszrevet* fejleszt* panaszom*",
        ro: "parere* sugesti* propuner* propun_sa* feedback* imbunatat*",
        en: "feedback* suggest* idea* improv* opinion*"
    }],

    // ===================== A MUNKATÁRSAKNAK (Admin) =====================

    ["ADMIN", "t", {
        hu: "admin* adminisztr* kezelofelul*",
        ro: "admin* administrare*",
        en: "admin*"
    }],
    ["BEOLVAS", "m", {
        hu: "beolvas* importal* import* leszed*_hirdet* szinkron* begyujt*",
        ro: "import* sincron*",
        en: "import* sync* scrap*"
    }],
    ["ELLENORIZ", "m", {
        hu: "ellenoriz* ellenorzes* atnez* atnezn* felulvizsg* jovahagyasra* moderal*",
        ro: "verific* revizui* moder*",
        en: "review* check* verif* moderat*"
    }],
    ["PENZUGY", "t", {
        hu: "penzugy* bevetel* kiadas kiadasok* kiadast* konyvel* profit* nyereseg* anaf* efactura* spv*",
        ro: "financiar* venit* cheltuiel* contabil* profit* anaf* efactura* spv*",
        en: "financ* revenue* income* expens* accounting* profit* anaf* efactura* spv*"
    }],
    ["FELHASZNALO", "t", {
        hu: "felhasznalok* felhasznalo felhasznalot jogosultsag* munkatarsak* hozzaferes* szerepkor* elofizetok*",
        ro: "utilizator* drepturi* permisiun* acces_pentru* abonatilor abonati",
        en: "user users permission* role roles access_right* subscribers"
    }]
];

// ---------- szavak, amelyek nem árulják el, miről van szó ----------

const TOLTELEK = {
    hu: `lehetoseg lehetoseget foglalkozni foglalkozom foglalkozik tisztelt megkerdezni kerdezni halo jelenleg kozben tehetem tehetek ugye dehat      mai         a az egy es s is vagy de ha hogy mert mint mar meg csak nem ne se sem ez azt ezt ezek azok ebben abban erre arra ennek annak ettol attol ezzel azzal ott ide oda igy ugy ilyen olyan ennyi annyi
        en te o mi ti ok engem teged minket titeket nekem neked neki nekunk nektek nekik velem veled vele velunk rolam rolad rola tolem toled tole ram rad ra hozzam hozzad hozza enyem tied
        ami aki amit akit amik akik amikor ahogy amely amelyik valami valaki valamit valamikor barmi minden semmi senki sehol sehogy sehova mindig soha neha
        van vannak volt voltak lesz lesznek lenne legyen lett vagyok vagy vagyunk lehet lehetne lehetseges szabad tudok tudom tudod tudsz tudja tudna tudnam tudnad tudnek tudni tudnal tudtam tudjak tudunk
        akarok akarom akarod akar akarsz akarja akarnam szeretnek szeretnem szeretnel szeretne szeretnenk szeretem kivanok kivanom ohajtom fogok fogom fog probalom probalok probaltam probal megprobaltam
        kerem kerlek legyszi legyszives legyszivesen please pls koszi koszonom elore udv szia sziasztok hello jo napot szep tisztelt valahogy
        csinal csinaljak csinalni csinalok csinaljam tesz tenni tegyek teszek intezni elintezni intezzem hasznalni hasznalom hasznaljam hasznalhatom hasznalat mukodik mukodni mukodnek megy menni menjek megyek jon jonni
        most ma  tegnap majd aztan utana elott elobb kozben eddig azota regen mindjart azonnal mostanaban egyszer
        nagyon kicsit eleg talan esetleg biztos sajnos szoval tehat ugye hat na nos amugy egyebkent viszont azonban ellenben akkor meg
        mit mi ki kit kivel kinek kik milyen melyik melyiket mifele hogyan hogy hol hova honnan mikor miert mennyi mennyibe hany
        program internet
        gomb gombot gombbal menu menuben menupont ikon ablak kerdes kerdesem kerdezni kerdeznem segits segits segitene segitseg segitenel info informacio
        szeretnem tudni erdekel erdekelne erdekelni kivancsi mondd mond meg nekem magyarazd ird le
        szerint szerintem miatt ellen helyett nelkul alatt felett mellett kozott utan ellenere fele vegett reszere szamara keresztul altal
        uj regi jo nagy kicsi masik mas tobb kevesebb elso masodik utolso kovetkezo ugyanaz sajat
        mod modot resz reszen dolog dolgot fajta ugyan pont
        nap napot napon het heten honap honapban ev evben ora orat perc
        mi az ez egyik masik ketto harom`,
    ro: `este azi ieri as dori doresc nou      cel cea cei cele un o unui unei unor niste al ale ai lui lor tau ta tale voastra si sau ori dar iar ci deci ca sa daca pentru ca nu da ba mai inca doar chiar tot toata toate foarte prea asa
        la in pe cu din de despre spre intre peste sub prin fara langa dupa inainte pana contra
        eu tu el ea noi voi ei ele ma te il o ne va ii le mi ti i imi iti isi si se mie tie lui ei asta acesta aceasta aia acela aceea acestea astea ce care cine cui cand cum unde cat cata cati cate
         e sunt esti suntem sunteti era erau fi fost fie as ai ar am ati vrea vreau vrei vrem doresc doreste as_vrea pot poti poate putem puteti putea stiu sti stii stie
        am are avem aveti au avea fac face faci facem faceti facut facand merge merg functiona functioneaza folosesc folosi folosit
        va rog rugam multumesc mersi buna ziua  salut hei
        acum    apoi atunci mereu niciodata deja
        ul pagina paginii buton butonul butonului meniu meniul intrebare intreb ajuta ajutor ajutati informatii
        ceva cineva nimic nimeni undeva altceva alt alta alte altul nou noua noi vechi bun buna mare mic
        zi zile saptamana luna luni an ani ora ore minute`,
    en: `would id    later a an the and or but if so then than that this these those it its is are am was were be been being do does did done doing have has had having will would shall should can could may might
        i me you your yours he she we us they them their what which who whom whose when where why how
        to of in on for with at by from into about over under after before between through during without up down out off
        not no yes dont doesnt didnt isnt arent wasnt im ive id youre theres there
        want like please thanks thank hi hello hey just also too very really still yet already only even again
        get got make made take use using used go going work works working
        page pages button menu icon screen question ask help info information
        some any something anything nothing someone anyone everyone thing things way
        new old good big small other another more less first second last next same
        day days week weeks month months year years hour hours minute minutes now today tomorrow yesterday
        tell know see show let try trying tried possible able`
};

module.exports = { FOGALMAK, TOLTELEK };
