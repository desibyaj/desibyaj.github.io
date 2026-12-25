'use strict';

/**
 * Desi Byaj Calculator (गांव का ब्याज / सैकड़ा ब्याज)
 * Pure Vanilla ES6 JavaScript — Zero external dependencies, 100% client-side.
 * Handles:
 *  - Indian numbering (en-IN) & live Hindi/Hinglish/English number-to-words
 *  - Desi 30-day month subtraction & Exact Calendar Days (365-day basis)
 *  - Simple Interest & Yearly Compounding with year-by-year breakdown
 *  - Chronological Partial Payments (interest settled first, remainder reduces principal)
 *  - Instant 3-mode language switching (Hindi / Hinglish / English)
 *  - High-DPI HTML5 Canvas Parchi PNG receipt download, WhatsApp share, Copy, Local Khata
 */
(() => {
    const STORAGE_KEY_LANG = 'desi_byaj_lang_v1';
    const STORAGE_KEY_KHATA = 'desi_byaj_khata_v1';
    const MS_PER_DAY = 86400000;
    const RATE_CHIPS_MONTHLY = [1, 1.5, 2, 3, 5];
    const RATE_CHIPS_ANNUAL = [12, 18, 24, 36, 60];

    // =========================================================================
    // 1. NUMBER-TO-WORDS LOOKUP TABLES (EXACT INDIAN 0-99)
    // =========================================================================

    const HINDI_0_TO_99 = [
        'शून्य', 'एक', 'दो', 'तीन', 'चार', 'पांच', 'छह', 'सात', 'आठ', 'नौ',
        'दस', 'ग्यारह', 'बारह', 'तेरह', 'चौदह', 'पंद्रह', 'सोलह', 'सत्रह', 'अठारह', 'उन्नीस',
        'बीस', 'इक्कीस', 'बाईस', 'तेईस', 'चौबीस', 'पच्चीस', 'छब्बीस', 'सत्ताईस', 'अट्ठाईस', 'उनतीस',
        'तीस', 'इकतीस', 'बत्तीस', 'तैंतीस', 'चौंतीस', 'पैंतीस', 'छत्तीस', 'सैंतीस', 'अड़तीस', 'उनतालीस',
        'चालीस', 'इकतालीस', 'बयालीस', 'तैंतालीस', 'चवालीस', 'पैंतालीस', 'छियालीस', 'सैंतालीस', 'अड़तालीस', 'उनचास',
        'पचास', 'इक्यावन', 'बावन', 'तिरेपन', 'चौवन', 'पचपन', 'छप्पन', 'सत्तावन', 'अट्ठावन', 'उनसठ',
        'साठ', 'इकसठ', 'बासठ', 'तिरेसठ', 'चौंसठ', 'पैंसठ', 'छियासठ', 'सड़सठ', 'अड़सठ', 'उनहत्तर',
        'सत्तर', 'इकहत्तर', 'बहत्तर', 'तिहत्तर', 'चौहत्तर', 'पचहत्तर', 'छिहत्तर', 'सतहत्तर', 'अठहत्तर', 'उनासी',
        'अस्सी', 'इक्यासी', 'बयासी', 'तिरासी', 'चौरासी', 'पचासी', 'छियासी', 'सत्तासी', 'अट्ठासी', 'नवासी',
        'नब्बे', 'इक्यानवे', 'बानवे', 'तिरानवे', 'चौरानवे', 'पचानवे', 'छियानवे', 'सत्तानवे', 'अट्ठानवे', 'निनानवे'
    ];

    const HINGLISH_0_TO_99 = [
        'Shunya', 'Ek', 'Do', 'Teen', 'Chaar', 'Paanch', 'Chhah', 'Saat', 'Aath', 'Nau',
        'Das', 'Gyaarah', 'Baarah', 'Terah', 'Chaudah', 'Pandrah', 'Solah', 'Satrah', 'Athaarah', 'Unnees',
        'Bees', 'Ikkees', 'Baaees', 'Teis', 'Chaubees', 'Pachchees', 'Chhabbees', 'Sattaees', 'Atthaees', 'Untees',
        'Tees', 'Iktees', 'Battees', 'Taintees', 'Chauntees', 'Paintees', 'Chhattees', 'Saintees', 'Adtees', 'Untaalees',
        'Chaalees', 'Iktaalees', 'Bayaalees', 'Taintaalees', 'Chawaalees', 'Paintaalees', 'Chhiyaalees', 'Saintaalees', 'Adtaalees', 'Unchaas',
        'Pachaas', 'Ikyaawan', 'Baawan', 'Tirepan', 'Chauwan', 'Pachpan', 'Chhappan', 'Sattaawan', 'Atthaawan', 'Unsath',
        'Saath', 'Iksath', 'Baasath', 'Tiresath', 'Chaunsath', 'Painsath', 'Chhiyaasath', 'Sadsath', 'Adsath', 'Unhattar',
        'Sattar', 'Ikhattar', 'Bahattar', 'Tihattar', 'Chauhattar', 'Pachhattar', 'Chhihattar', 'Satahattar', 'Athhattar', 'Unaasi',
        'Assi', 'Ikyaasi', 'Bayaasi', 'Tiraasi', 'Chauraasi', 'Pachaasi', 'Chhiyaasi', 'Sattaasi', 'Atthaasi', 'Nawaasi',
        'Nabbe', 'Ikyaanwe', 'Baanwe', 'Tiraanwe', 'Chauraanwe', 'Pachaanwe', 'Chhiyaanwe', 'Sattaanwe', 'Atthaanwe', 'Ninaanwe'
    ];

    const EN_0_TO_19 = [
        'Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
        'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
    ];

    const EN_TENS = [
        '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'
    ];

    // =========================================================================
    // 2. TRANSLATION DICTIONARY (HINDI / HINGLISH / ENGLISH)
    // =========================================================================

    const I18N = {
        hi: {
            htmlLang: 'hi',
            pageTitle: 'ब्याज कैलकुलेटर | Desi & Sekda Byaj — गांव का सैकड़ा ब्याज',
            skipToCalc: 'कैलकुलेटर पर जाएं',
            brandName: 'देसी ब्याज बही',
            offlineBadge: 'ऑफ़लाइन • निजता सुरक्षित',
            savedKhataBtn: 'मेरा खाता',
            h1Main: 'देसी ब्याज कैलकुलेटर',
            h1Sub: 'गांव का सैकड़ा (सेकड़ा) ब्याज • तारीख से तारीख तक',
            toolIntro: '1 सैकड़ा, 2 रुपये सेकड़ा या किसी भी सालाना ब्याज (जैसे 9.99%) का हिसाब 30-दिन देसी महिना व कैलेंडर दिन से फ्री निकालें और WhatsApp पर्ची भेजें।',
            principalLabel: 'मूलधन (Principal Amount)',
            resetBtn: 'रीसेट',
            rateLabel: 'ब्याज दर (Interest Rate)',
            rateModeMonthly: '₹ सैकड़ा / माह',
            rateModeAnnual: 'सालाना %',
            rateSuffixMonthly: 'प्रति सैकड़ा / माह',
            rateSuffixAnnual: '% सालाना',
            startDateLabel: 'उधार देने की तारीख',
            endDateLabel: 'हिसाब की तारीख',
            todayBtn: 'आज',
            methodLabel: 'दिन गिनने का तरीका',
            methodDesi: 'देसी 30-दिन महिना',
            methodExact: 'बैंक / कैलेंडर दिन',
            methodHintDesi: 'हर महीना 30 दिन मानकर गांव के बही-खाते जैसा सटीक घटाव।',
            methodHintExact: 'वास्तविक कैलेंडर दिन (28/29/30/31) गिनकर 365 दिन के आधार पर हिसाब।',
            typeLabel: 'ब्याज का प्रकार',
            typeSimple: 'साधारण ब्याज',
            typeCompound: 'चक्रवृद्धि (सालाना)',
            typeHintSimple: 'पूरी अवधि के लिए ब्याज केवल मूलधन पर जुड़ता है।',
            typeHintCompound: 'हर पूरे 12 महीने (साल) पर ब्याज मूलधन में जुड़कर अगले साल ब्याज लगता है।',
            partPayToggle: 'बीच में जमा जोड़ें (Part-Payment)',
            partPayRule: 'नियम: जमा की तारीख तक का ब्याज पहले कटता है, बाकी रकम मूलधन से घटती है।',
            addPartPayBtn: 'जमा तारीख जोड़ें',
            clearPartPayBtn: 'सभी हटाएं',
            parchiKicker: 'ब्याज पर्ची • BYAJ PARCHI',
            totalPayableLabel: 'कुल देय राशि (Total Payable)',
            resPrincipalLabel: 'मूलधन (Principal)',
            resInterestLabel: 'कुल ब्याज (Total Interest)',
            resTotalPaidLabel: 'बीच में कुल जमा (Paid)',
            resRemPrincipalLabel: 'शेष मूलधन (Remaining Principal)',
            ratioPrincipalLabel: 'मूलधन',
            ratioInterestLabel: 'ब्याज',
            dailyInterestLabel: 'प्रतिदिन ब्याज',
            monthlyInterestLabel: 'मासिक ब्याज',
            annualRateLabel: 'सालाना दर',
            compoundBreakdownTitle: 'सालाना चक्रवृद्धि विवरण',
            colPeriod: 'अवधि',
            colOpening: 'शुरुआती मूलधन',
            colInterest: 'ब्याज',
            colClosing: 'कुल राशि',
            partPayStatementTitle: 'हिसाब विवरण (बीच में जमा सहित)',
            colDates: 'अवधि',
            colBal: 'मूलधन',
            colAccrued: 'ब्याज',
            colPaid: 'जमा',
            colNextBal: 'शेष मूलधन',
            whatsappBtn: 'WhatsApp पर भेजें',
            downloadBtn: 'पर्ची PNG',
            copyBtn: 'कॉपी करें',
            saveKhataBtn: 'खाता सेव',
            khataNoteLabel: 'नाम या विवरण लिखें (वैकल्पिक)',
            khataNotePlaceholder: 'जैसे: रमेश जी - दुकान',
            confirmSaveBtn: 'सेव करें',
            cancelBtn: 'रद्द',
            khataSectionTitle: 'मेरा खाता — सेव किया गया हिसाब',
            khataPrivacyNote: 'यह हिसाब केवल आपके इसी फोन/ब्राउज़र में सुरक्षित रहता है। एक क्लिक में आज की तारीख तक नया ब्याज जांचें।',
            clearAllKhataBtn: 'सारा खाता साफ करें',
            clearAllConfirmBtn: 'पक्का साफ करें?',
            khataEmptyBefore: 'अभी कोई हिसाब सेव नहीं है। ऊपर ब्याज पर्ची में ',
            khataEmptyStrong: '“खाता सेव”',
            khataEmptyAfter: ' दबाकर किसी भी उधार का रिकॉर्ड सुरक्षित रखें।',
            presetsTitle: 'लोकप्रिय हिसाब — एक क्लिक में जांचें',
            presetsDesc: 'किसी भी कार्ड पर टैप करें, कैलकुलेटर अपने आप भरकर पूरा हिसाब दिखा देगा।',
            footerBrand: 'देसी ब्याज बही — Desi Byaj Calculator',
            footerDisclaimer: 'अस्वीकरण: यह कैलकुलेटर केवल हिसाब की सुविधा के लिए है। किसी भी वित्तीय लेन-देन से पहले दोनों पक्ष आपसी शर्तों और तारीखों की जांच स्वयं कर लें। आपका कोई भी डेटा सर्वर पर नहीं भेजा जाता।',
            footerAbout: 'गणना विधि और परिचय',
            footerPrivacy: 'निजता नीति व शर्तें',
            backToTop: 'ऊपर कैलकुलेटर पर जाएं ↑',
            // Dynamic labels & units
            chipRowPrincipalAria: 'त्वरित मूलधन चुनें',
            rateModeAria: 'ब्याज दर का प्रकार',
            rateChipRowAria: 'लोकप्रिय ब्याज दर चुनें',
            parchiAsideAria: 'ब्याज पर्ची परिणाम',
            ratioBarAria: (pPct, iPct) => `मूलधन ${pPct}% और ब्याज ${iPct}% का अनुपात`,
            partPayDateLabel: (n) => `जमा #${n} की तारीख`,
            partPayAmountLabel: (n) => `जमा #${n} की रकम`,
            partPayRemoveAria: (n) => `जमा #${n} हटाएं`,
            yearUnit: (n) => 'साल',
            monthUnit: (n) => (n === 1 ? 'माह' : 'माह'),
            dayUnit: (n) => 'दिन',
            exactDaysLabel: (n) => `${formatNumberIN(n, 0)} दिन`,
            methodPillDesi: 'देसी 30-दिन',
            methodPillExact: 'बैंक दिन',
            typePillSimple: 'साधारण',
            typePillCompound: 'चक्रवृद्धि',
            rateEquivMonthly: (m, a) => `₹${m} सैकड़ा प्रति माह = ${a}% सालाना`,
            rateEquivAnnual: (a, m) => `${a}% सालाना = ₹${m} सैकड़ा प्रति माह`,
            compYearLabel: (y) => `साल ${y} (12 माह)`,
            compYearDaysLabel: (y) => `साल ${y} (365 दिन)`,
            compRemLabel: (text) => `शेष (${text})`,
            compShortLabel: (text) => `अवधि (${text})`,
            finalSettlementLabel: 'अंतिम तारीख तक',
            unpaidIntSubnote: (amt) => `ब्याज बाकी: ${amt}`,
            overpaidSubnote: (amt) => `अतिरिक्त जमा: ${amt}`,
            // Validation & Toasts
            errPrincipal: 'कृपया ₹0 से बड़ा सही मूलधन दर्ज करें।',
            errRate: 'कृपया 0 से 1000 के बीच सही ब्याज दर दर्ज करें।',
            errDateMissing: 'कृपया उधार और हिसाब दोनों तारीखें चुनें।',
            errDateOrder: 'हिसाब की तारीख, उधार देने की तारीख से पहले नहीं हो सकती।',
            errPartPayDate: 'जमा की तारीख उधार और हिसाब की तारीख के बीच होनी चाहिए।',
            errPartPayAmount: 'कृपया ₹0 से बड़ी जमा रकम दर्ज करें।',
            toastCopied: 'ब्याज पर्ची क्लिपबोर्ड पर कॉपी हो गई।',
            toastCopyFail: 'कॉपी नहीं हो सका, कृपया टेक्स्ट चुनकर कॉपी करें।',
            toastPngDone: 'ब्याज पर्ची PNG डाउनलोड हो गई।',
            toastPngFail: 'PNG बनाने में समस्या आई। कृपया दोबारा प्रयास करें।',
            toastSaved: 'हिसाब “मेरा खाता” में सेव हो गया।',
            toastLoaded: 'हिसाब लोड होकर आज की तारीख तक अपडेट हो गया।',
            toastDeleted: 'रिकॉर्ड खाते से हटा दिया गया।',
            toastClearedAll: 'सारा सेव किया गया खाता साफ कर दिया गया।',
            toastReset: 'कैलकुलेटर रीसेट हो गया।',
            toastPreset: 'उदाहरण हिसाब कैलकुलेटर में भर दिया गया।',
            toastFixError: 'कृपया पहले लाल निशान वाली गलती सुधारें।',
            // Khata cards
            unnamedKhata: 'बिना नाम का हिसाब',
            savedOnPrefix: 'सेव:',
            loadTodayBtn: 'आज तक अपडेट करें',
            deleteBtn: 'हटाएं',
            khataPartPayBadge: (n) => `${n} बीच में जमा`,
            khataInterestPrefix: 'ब्याज:',
            // Presets helper words
            presetInterestPrefix: 'ब्याज:',
            presetDurationMonths: (m) => (m % 12 === 0 ? `${m / 12} साल` : m === 18 ? '1.5 साल' : `${m} महीने`),
            presetSaikda: (r) => `₹${r} सैकड़ा`,
            presetAnnual: (r) => `${r}% सालाना`,
            rateChartHeading: 'सैकड़ा / सेकड़ा ब्याज दर चार्ट (Sekda Byaj Rate Chart)',
            // Share & Receipt text
            shareHeader: 'देसी ब्याज पर्ची (हिसाब)',
            sharePeriod: 'अवधि',
            shareDuration: 'कुल समय',
            shareMethod: 'तरीका',
            sharePrincipal: 'मूलधन',
            shareRate: 'ब्याज दर',
            shareInterest: 'कुल ब्याज',
            sharePaid: 'बीच में कुल जमा',
            shareRemPrincipal: 'शेष मूलधन',
            shareGrandTotal: 'कुल देय राशि',
            shareDaily: 'प्रतिदिन ब्याज',
            sharePartPayHeading: 'बीच में जमा विवरण:',
            receiptFooterNote: 'देसी ब्याज बही • 100% ऑफ़लाइन और निजता सुरक्षित',
            receiptGeneratedLabel: 'जारी:'
        },
        hinglish: {
            htmlLang: 'hi-Latn',
            pageTitle: 'Sekda Byaj Calculator | Desi Gaon ka Byaj (1 & 2 Rupee Sekda)',
            skipToCalc: 'Calculator par jaayein',
            brandName: 'Desi Byaj Bahi',
            offlineBadge: 'Offline • Privacy Safe',
            savedKhataBtn: 'Mera Khata',
            h1Main: 'Desi & Sekda Byaj Calculator',
            h1Sub: 'Sekda Byaj • Gaon ka Byaj (Tarikh se Tarikh tak)',
            toolIntro: 'Sekda Byaj Calculator se 1 sekda, 2 rupee sekda ya kisi bhi byaj dar (jaise 9.99%) ka hisab 30-din mahina aur bank din ke hisab se free nikalein aur WhatsApp parchi bhejein.',
            principalLabel: 'Mooladhan (Principal Amount)',
            resetBtn: 'Reset',
            rateLabel: 'Byaj Dar (Interest Rate)',
            rateModeMonthly: '₹ Saikda / Mahina',
            rateModeAnnual: 'Salana %',
            rateSuffixMonthly: 'per ₹100 / month',
            rateSuffixAnnual: '% Salana',
            startDateLabel: 'Udhar Dene ki Tarikh',
            endDateLabel: 'Hisab ki Tarikh',
            todayBtn: 'Aaj',
            methodLabel: 'Din Ginne ka Tarika',
            methodDesi: 'Desi 30-Din Mahina',
            methodExact: 'Bank / Calendar Din',
            methodHintDesi: 'Har mahina 30 din maankar gaon ke bahi-khate jaisa sateek hisab.',
            methodHintExact: 'Asli calendar ke din (28/29/30/31) ginkar 365 din ke hisab se calculation.',
            typeLabel: 'Byaj ka Prakar',
            typeSimple: 'Sadharan Byaj',
            typeCompound: 'Chakravriddhi (Salana)',
            typeHintSimple: 'Poori avadhi ke liye byaj sirf mooladhan par lagta hai.',
            typeHintCompound: 'Har 12 mahine poore hone par byaj mooladhan me judkar agle saal byaj lagta hai.',
            partPayToggle: 'Beech me Jama Jodein (Part-Payment)',
            partPayRule: 'Niyam: Jama ki tarikh tak ka byaj pehle kat-ta hai, baki rakam mooladhan se ghat-ti hai.',
            addPartPayBtn: 'Jama Tarikh Jodein',
            clearPartPayBtn: 'Sab Hatayein',
            parchiKicker: 'BYAJ PARCHI • HISAB SLIP',
            totalPayableLabel: 'Kul Dey Rashi (Total Payable)',
            resPrincipalLabel: 'Mooladhan (Principal)',
            resInterestLabel: 'Kul Byaj (Total Interest)',
            resTotalPaidLabel: 'Beech me Kul Jama (Paid)',
            resRemPrincipalLabel: 'Shesh Mooladhan (Remaining)',
            ratioPrincipalLabel: 'Mooladhan',
            ratioInterestLabel: 'Byaj',
            dailyInterestLabel: 'Pratidin Byaj',
            monthlyInterestLabel: 'Masik Byaj',
            annualRateLabel: 'Salana Dar',
            compoundBreakdownTitle: 'Salana Chakravriddhi Vivaran',
            colPeriod: 'Avadhi',
            colOpening: 'Shuruati Mooladhan',
            colInterest: 'Byaj',
            colClosing: 'Kul Rashi',
            partPayStatementTitle: 'Hisab Vivaran (Part-Payment)',
            colDates: 'Avadhi',
            colBal: 'Mooladhan',
            colAccrued: 'Byaj',
            colPaid: 'Jama',
            colNextBal: 'Shesh Mooladhan',
            whatsappBtn: 'WhatsApp par Bhejein',
            downloadBtn: 'Parchi PNG',
            copyBtn: 'Copy Karein',
            saveKhataBtn: 'Khata Save',
            khataNoteLabel: 'Naam ya Note likhein (Optional)',
            khataNotePlaceholder: 'Jaise: Ramesh Ji - Dukaan',
            confirmSaveBtn: 'Save Karein',
            cancelBtn: 'Cancel',
            khataSectionTitle: 'Mera Khata — Saved Hisab',
            khataPrivacyNote: 'Yeh hisab sirf aapke phone/browser me safe rehta hai. Ek click me aaj tak ka naya byaj dekhein.',
            clearAllKhataBtn: 'Saara Khata Saaf Karein',
            clearAllConfirmBtn: 'Pakka Saaf Karein?',
            khataEmptyBefore: 'Abhi koi hisab save nahi hai. Upar Byaj Parchi me ',
            khataEmptyStrong: '“Khata Save”',
            khataEmptyAfter: ' dabakar kisi bhi udhar ka record safe rakhein.',
            presetsTitle: 'Lokpriya Hisab — Ek Click me Check Karein',
            presetsDesc: 'Kisi bhi card par tap karein, calculator apne aap bhar kar poora hisab dikha dega.',
            footerBrand: 'Desi Byaj Bahi — Desi Byaj Calculator',
            footerDisclaimer: 'Disclaimer: Yeh calculator sirf hisab ki suvidha ke liye hai. Kisi bhi len-den se pehle dono paksh shartein aur tarikhein khud check kar lein. Aapka koi bhi data server par nahi bheja jata.',
            footerAbout: 'Calculation Vidhi & About',
            footerPrivacy: 'Privacy Policy & Terms',
            backToTop: 'Upar Calculator par Jaayein ↑',
            chipRowPrincipalAria: 'Quick principal chunein',
            rateModeAria: 'Byaj dar ka prakar',
            rateChipRowAria: 'Lokpriya byaj dar chunein',
            parchiAsideAria: 'Byaj parchi natija',
            ratioBarAria: (pPct, iPct) => `Mooladhan ${pPct}% aur Byaj ${iPct}% ka anupat`,
            partPayDateLabel: (n) => `Jama #${n} ki Tarikh`,
            partPayAmountLabel: (n) => `Jama #${n} ki Rakam`,
            partPayRemoveAria: (n) => `Jama #${n} hatayein`,
            yearUnit: (n) => 'Saal',
            monthUnit: (n) => (n === 1 ? 'Mahina' : 'Mahine'),
            dayUnit: (n) => 'Din',
            exactDaysLabel: (n) => `${formatNumberIN(n, 0)} Din`,
            methodPillDesi: 'Desi 30-Din',
            methodPillExact: 'Bank Din',
            typePillSimple: 'Sadharan',
            typePillCompound: 'Chakravriddhi',
            rateEquivMonthly: (m, a) => `₹${m} Saikda / Mahina = ${a}% Salana`,
            rateEquivAnnual: (a, m) => `${a}% Salana = ₹${m} Saikda / Mahina`,
            compYearLabel: (y) => `Saal ${y} (12 Mah)`,
            compYearDaysLabel: (y) => `Saal ${y} (365 Din)`,
            compRemLabel: (text) => `Shesh (${text})`,
            compShortLabel: (text) => `Avadhi (${text})`,
            finalSettlementLabel: 'Antim Tarikh tak',
            unpaidIntSubnote: (amt) => `Byaj baki: ${amt}`,
            overpaidSubnote: (amt) => `Extra jama: ${amt}`,
            errPrincipal: 'Kripya ₹0 se bada sahi mooladhan daalein.',
            errRate: 'Kripya 0 se 1000 ke beech sahi byaj dar daalein.',
            errDateMissing: 'Kripya udhar aur hisab dono tarikhein chunein.',
            errDateOrder: 'Hisab ki tarikh udhar ki tarikh se pehle nahi ho sakti.',
            errPartPayDate: 'Jama ki tarikh udhar aur hisab ki tarikh ke beech honi chahiye.',
            errPartPayAmount: 'Kripya ₹0 se badi jama rakam daalein.',
            toastCopied: 'Byaj parchi clipboard par copy ho gayi.',
            toastCopyFail: 'Copy nahi ho saka, kripya text select karke copy karein.',
            toastPngDone: 'Byaj parchi PNG download ho gayi.',
            toastPngFail: 'PNG banane me dikkat aayi. Dobara koshish karein.',
            toastSaved: 'Hisab “Mera Khata” me save ho gaya.',
            toastLoaded: 'Hisab load hokar aaj ki tarikh tak update ho gaya.',
            toastDeleted: 'Record khate se hata diya gaya.',
            toastClearedAll: 'Saara saved khata saaf kar diya gaya.',
            toastReset: 'Calculator reset ho gaya.',
            toastPreset: 'Example hisab calculator me bhar diya gaya.',
            toastFixError: 'Kripya pehle red error theek karein.',
            unnamedKhata: 'Bina Naam ka Hisab',
            savedOnPrefix: 'Saved:',
            loadTodayBtn: 'Aaj tak Update Karein',
            deleteBtn: 'Hatayein',
            khataPartPayBadge: (n) => `${n} Part-Pay`,
            khataInterestPrefix: 'Byaj:',
            presetInterestPrefix: 'Byaj:',
            presetDurationMonths: (m) => (m % 12 === 0 ? `${m / 12} Saal` : m === 18 ? '1.5 Saal' : `${m} Mahine`),
            presetSaikda: (r) => `₹${r} Sekda`,
            presetAnnual: (r) => `${r}% Salana`,
            rateChartHeading: 'Sekda Byaj Dar Chart (1 Sekda, 2 Rupee Sekda & 9.99% Rate)',
            shareHeader: 'Desi Byaj Parchi (Hisab)',
            sharePeriod: 'Avadhi',
            shareDuration: 'Kul Samay',
            shareMethod: 'Tarika',
            sharePrincipal: 'Mooladhan',
            shareRate: 'Byaj Dar',
            shareInterest: 'Kul Byaj',
            sharePaid: 'Beech me Jama',
            shareRemPrincipal: 'Shesh Mooladhan',
            shareGrandTotal: 'Kul Dey Rashi',
            shareDaily: 'Pratidin Byaj',
            sharePartPayHeading: 'Beech me Jama Vivaran:',
            receiptFooterNote: 'Desi Byaj Bahi • 100% Offline & Privacy Safe',
            receiptGeneratedLabel: 'Date:'
        },
        en: {
            htmlLang: 'en-IN',
            pageTitle: 'Desi Byaj Calculator | Village Sekda Interest (Date to Date)',
            skipToCalc: 'Skip to calculator',
            brandName: 'Desi Byaj Ledger',
            offlineBadge: 'Offline • Privacy Safe',
            savedKhataBtn: 'Saved Khata',
            h1Main: 'Desi Byaj Calculator',
            h1Sub: 'Village Saikda / Sekda Interest • Date to Date',
            toolIntro: 'Calculate accurate Indian village (Saikda / Sekda) interest date-to-date for 1 Sekda, 2 Rupee Sekda, or annual rates (e.g. 9.99%) using 30-day months or exact calendar days.',
            principalLabel: 'Principal Amount',
            resetBtn: 'Reset',
            rateLabel: 'Interest Rate',
            rateModeMonthly: '₹ Saikda / Mo',
            rateModeAnnual: 'Annual %',
            rateSuffixMonthly: 'per ₹100 / month',
            rateSuffixAnnual: '% per annum',
            startDateLabel: 'Loan Start Date',
            endDateLabel: 'Settlement Date',
            todayBtn: 'Today',
            methodLabel: 'Day Count Method',
            methodDesi: 'Desi 30-Day Month',
            methodExact: 'Exact Calendar Days',
            methodHintDesi: 'Traditional village ledger subtraction treating every month as 30 days.',
            methodHintExact: 'Counts exact elapsed calendar days (28/29/30/31) using a 365-day year.',
            typeLabel: 'Interest Type',
            typeSimple: 'Simple Interest',
            typeCompound: 'Yearly Compound',
            typeHintSimple: 'Interest is calculated only on the principal for the full duration.',
            typeHintCompound: 'Every 12 completed months, accrued interest is added to the principal.',
            partPayToggle: 'Add Partial Payment (Part-Payment)',
            partPayRule: 'Rule: Accrued interest up to payment date is settled first; remainder reduces principal.',
            addPartPayBtn: 'Add Payment Date',
            clearPartPayBtn: 'Clear All',
            parchiKicker: 'BYAJ PARCHI • INTEREST SLIP',
            totalPayableLabel: 'Total Payable Amount',
            resPrincipalLabel: 'Principal Amount',
            resInterestLabel: 'Total Interest',
            resTotalPaidLabel: 'Total Partial Paid',
            resRemPrincipalLabel: 'Remaining Principal',
            ratioPrincipalLabel: 'Principal',
            ratioInterestLabel: 'Interest',
            dailyInterestLabel: 'Daily Interest',
            monthlyInterestLabel: 'Monthly Interest',
            annualRateLabel: 'Annual Rate',
            compoundBreakdownTitle: 'Yearly Compounding Breakdown',
            colPeriod: 'Period',
            colOpening: 'Opening Bal.',
            colInterest: 'Interest',
            colClosing: 'Closing Bal.',
            partPayStatementTitle: 'Mini Statement (With Partial Payments)',
            colDates: 'Period',
            colBal: 'Principal',
            colAccrued: 'Interest',
            colPaid: 'Paid',
            colNextBal: 'Rem. Principal',
            whatsappBtn: 'Share on WhatsApp',
            downloadBtn: 'Download PNG',
            copyBtn: 'Copy Text',
            saveKhataBtn: 'Save to Khata',
            khataNoteLabel: 'Name or Note (Optional)',
            khataNotePlaceholder: 'e.g. Ramesh Ji - Shop',
            confirmSaveBtn: 'Save',
            cancelBtn: 'Cancel',
            khataSectionTitle: 'Saved Khata — Local Ledger',
            khataPrivacyNote: 'Saved privately inside your browser only. Recalculate any entry up to today in one tap.',
            clearAllKhataBtn: 'Clear All Khata',
            clearAllConfirmBtn: 'Confirm Clear All?',
            khataEmptyBefore: 'No entries saved yet. Tap ',
            khataEmptyStrong: '“Save to Khata”',
            khataEmptyAfter: ' on the receipt card above to store a record locally.',
            presetsTitle: 'Popular Presets — One-Tap Check',
            presetsDesc: 'Tap any preset card to fill the calculator and view the full breakdown.',
            footerBrand: 'Desi Byaj Ledger — Desi Byaj Calculator',
            footerDisclaimer: 'Disclaimer: This calculator is provided for estimation convenience only. Please verify terms and dates mutually before any financial settlement. No data is sent to any server.',
            footerAbout: 'About & Methodology',
            footerPrivacy: 'Privacy Policy & Terms',
            backToTop: 'Back to Calculator ↑',
            chipRowPrincipalAria: 'Choose quick principal amount',
            rateModeAria: 'Interest rate mode',
            rateChipRowAria: 'Choose common interest rate',
            parchiAsideAria: 'Interest receipt summary',
            ratioBarAria: (pPct, iPct) => `Principal ${pPct}% and Interest ${iPct}% ratio`,
            partPayDateLabel: (n) => `Partial payment #${n} date`,
            partPayAmountLabel: (n) => `Partial payment #${n} amount`,
            partPayRemoveAria: (n) => `Remove partial payment #${n}`,
            yearUnit: (n) => (n === 1 ? 'Year' : 'Years'),
            monthUnit: (n) => (n === 1 ? 'Month' : 'Months'),
            dayUnit: (n) => (n === 1 ? 'Day' : 'Days'),
            exactDaysLabel: (n) => `${formatNumberIN(n, 0)} ${n === 1 ? 'Day' : 'Days'}`,
            methodPillDesi: 'Desi 30-Day',
            methodPillExact: 'Exact Days',
            typePillSimple: 'Simple',
            typePillCompound: 'Yearly Comp.',
            rateEquivMonthly: (m, a) => `₹${m} per ₹100/mo = ${a}% p.a.`,
            rateEquivAnnual: (a, m) => `${a}% p.a. = ₹${m} per ₹100/mo`,
            compYearLabel: (y) => `Year ${y} (12 mo)`,
            compYearDaysLabel: (y) => `Year ${y} (365 d)`,
            compRemLabel: (text) => `Rem. (${text})`,
            compShortLabel: (text) => `Period (${text})`,
            finalSettlementLabel: 'Until End Date',
            unpaidIntSubnote: (amt) => `Unpaid int: ${amt}`,
            overpaidSubnote: (amt) => `Excess paid: ${amt}`,
            errPrincipal: 'Please enter a valid principal amount greater than ₹0.',
            errRate: 'Please enter a valid interest rate between 0 and 1000.',
            errDateMissing: 'Please select both start date and settlement date.',
            errDateOrder: 'Settlement date cannot be earlier than start date.',
            errPartPayDate: 'Payment date must fall between start date and settlement date.',
            errPartPayAmount: 'Please enter a payment amount greater than ₹0.',
            toastCopied: 'Interest receipt copied to clipboard.',
            toastCopyFail: 'Could not copy automatically. Please copy manually.',
            toastPngDone: 'Byaj Parchi PNG downloaded.',
            toastPngFail: 'Could not generate PNG image. Please try again.',
            toastSaved: 'Saved to local Khata.',
            toastLoaded: 'Entry loaded and recalculated up to today.',
            toastDeleted: 'Entry deleted from Khata.',
            toastClearedAll: 'All saved Khata records cleared.',
            toastReset: 'Calculator reset to defaults.',
            toastPreset: 'Preset loaded into calculator.',
            toastFixError: 'Please fix the highlighted fields first.',
            unnamedKhata: 'Unnamed Entry',
            savedOnPrefix: 'Saved:',
            loadTodayBtn: 'Recalculate Today',
            deleteBtn: 'Delete',
            khataPartPayBadge: (n) => `${n} Part-Pay`,
            khataInterestPrefix: 'Interest:',
            presetInterestPrefix: 'Interest:',
            presetDurationMonths: (m) => (m % 12 === 0 ? `${m / 12} ${m === 12 ? 'Year' : 'Years'}` : m === 18 ? '1.5 Years' : `${m} Months`),
            presetSaikda: (r) => `₹${r} Saikda`,
            presetAnnual: (r) => `${r}% Annual`,
            rateChartHeading: 'Saikda Interest Rate Chart (Monthly vs. Annual)',
            shareHeader: 'Desi Byaj Parchi (Receipt)',
            sharePeriod: 'Period',
            shareDuration: 'Duration',
            shareMethod: 'Method',
            sharePrincipal: 'Principal',
            shareRate: 'Rate',
            shareInterest: 'Total Interest',
            sharePaid: 'Partial Paid',
            shareRemPrincipal: 'Remaining Principal',
            shareGrandTotal: 'Total Payable',
            shareDaily: 'Daily Interest',
            sharePartPayHeading: 'Partial Payments Breakdown:',
            receiptFooterNote: 'Desi Byaj Ledger • 100% Offline & Privacy Safe',
            receiptGeneratedLabel: 'Generated:'
        }
    };

    // Translations for below-the-fold static SEO sections (Rate Chart, Formula Guide, FAQ)
    const SECTION_TRANSLATIONS = {
        hi: {
            rateChartHeading: 'सैकड़ा / सेकड़ा ब्याज दर चार्ट (Sekda Byaj Rate Chart)',
            rateChartDesc: '₹10,000, ₹50,000 और ₹1,00,000 पर 1 सैकड़ा, 2 रुपये सेकड़ा व 9.99% सालाना जैसी प्रचलित दरों का 1 महीने और 1 साल का साधारण ब्याज।',
            rateHeaders: [
                'ब्याज दर (प्रति माह)',
                'सालाना दर (%)',
                { top: '₹10,000', sub: '1 माह / 1 साल' },
                { top: '₹50,000', sub: '1 माह / 1 साल' },
                { top: '₹1,00,000', sub: '1 माह / 1 साल' }
            ],
            rateRowLabels: ['~₹0.83 सेकड़ा (9.99% सालाना)', '1 सैकड़ा (₹1 / माह)', '₹1.5 सैकड़ा', '2 रुपये सेकड़ा (₹2 / माह)', '₹3 सैकड़ा', '₹5 सैकड़ा'],
            formulaGuideHeading: 'गांव का ब्याज निकालने का सही तरीका (Desi Byaj Formula)',
            formulaGuideDesc: 'देसी 30-दिन महिना और बैंक कैलेंडर दिन के बीच का गणित आसान उदाहरण के साथ समझें।',
            guideCard1Title: '1. देसी 30-दिन महिना विधि (Village / Baniya Method)',
            guideCard1Intro: ['भारत के गांवों और स्थानीय व्यापार में तारीख से तारीख का अंतर ', { strong: '30 दिन = 1 महीना' }, ' मानकर निकाला जाता है:'],
            guideCard1Steps: [
                ['हिसाब की तारीख ', { code: '(Y2, M2, D2)' }, ' में से उधार की तारीख ', { code: '(Y1, M1, D1)' }, ' घटाएं।'],
                ['यदि ', { code: 'D2 < D1' }, ' हो, तो ', { code: 'D2' }, ' में ', { strong: '30 जोड़ें' }, ' और ', { code: 'M2' }, ' में से 1 घटाएं।'],
                ['यदि ', { code: 'M2 < M1' }, ' हो, तो ', { code: 'M2' }, ' में ', { strong: '12 जोड़ें' }, ' और ', { code: 'Y2' }, ' में से 1 घटाएं।'],
                [{ strong: 'कुल महीने' }, ' = ', { code: '(साल × 12) + महीने + (दिन ÷ 30)' }]
            ],
            guideCard1Formula: 'साधारण ब्याज = मूलधन × (सैकड़ा दर ÷ 100) × कुल महीने',
            guideCard2Title: '2. बैंक / कैलेंडर दिन विधि (Exact Calendar Days)',
            guideCard2Intro: 'जब ब्याज असली कैलेंडर के दिनों (28, 29, 30 या 31 दिन वाले महीने) के हिसाब से तय हो:',
            guideCard2List: [
                'दोनों तारीखों के बीच के वास्तविक कुल दिन गिने जाते हैं।',
                'मासिक सैकड़ा दर को 12 से गुणा करके सालाना दर (%) बनाई जाती है (जैसे ₹2 सैकड़ा = 24% सालाना)।',
                '365 दिनों के आधार पर प्रतिदिन ब्याज निकाला जाता है।'
            ],
            guideCard2Formula: 'ब्याज = मूलधन × (सालाना दर ÷ 100) × (कुल दिन ÷ 365)',
            exampleTitle: 'उदाहरण: ₹50,000 पर ₹2 सैकड़ा (10 जनवरी 2025 से 22 मई 2026)',
            exampleBlock1Title: 'देसी 30-दिन महिना हिसाब (साधारण)',
            exampleBlock1List: [
                [{ strong: 'तारीख घटाव:' }, ' 22 - 10 = 12 दिन, 5 - 1 = 4 महीने, 2026 - 2025 = 1 साल'],
                [{ strong: 'कुल समय:' }, ' 1 साल, 4 महीने, 12 दिन = ', { code: '12 + 4 + (12 ÷ 30) = 16.4 महीने' }],
                [{ strong: '1 महीने का ब्याज:' }, ' ₹50,000 × 2 ÷ 100 = ', { strong: '₹1,000' }],
                [{ strong: 'कुल ब्याज:' }, ' ₹1,000 × 16.4 = ', { strong: '₹16,400' }],
                [{ strong: 'कुल देय राशि:' }, ' ₹50,000 + ₹16,400 = ', { strong: '₹66,400' }]
            ],
            exampleBlock2Title: 'इसी तारीख पर अन्य दो तरीकों से तुलना',
            exampleBlock2List: [
                [{ strong: 'सालाना चक्रवृद्धि (देसी 30-दिन):' }, ' पहले 12 माह का ब्याज ₹12,000 जुड़कर मूलधन ₹62,000 बना; शेष 4.4 माह का ब्याज ₹5,456। कुल ब्याज = ', { strong: '₹17,456' }, ' (कुल ₹67,456)।'],
                [{ strong: 'बैंक कैलेंडर दिन (497 दिन):' }, ' ', { code: '₹50,000 × 24% × (497 ÷ 365)' }, ' = ', { strong: '₹16,339.73' }, ' (लगभग ₹16,340; कुल ₹66,339.73)।']
            ],
            faqHeading: 'अक्सर पूछे जाने वाले सवाल (Desi Byaj FAQ)',
            faqDesc: 'गांव के सैकड़ा ब्याज, चक्रवृद्धि और बीच में जमा हिसाब से जुड़े आम सवालों के साफ जवाब।',
            faqs: [
                {
                    q: '1 सैकड़ा (1 sekda) और 2 रुपये सेकड़ा (2 rupee sekda) ब्याज कितना होता है?',
                    a: ['1 सैकड़ा (₹1 प्रति ₹100/माह) का मतलब 1% मासिक = ', { strong: '12% सालाना' }, ' ब्याज होता है (₹1 लाख पर ₹1,000 प्रति माह)। इसी तरह 2 रुपये सेकड़ा (2% मासिक = ', { strong: '24% सालाना' }, ') पर ₹1 लाख का 1 महीने का ब्याज ₹2,000 और 1 साल का साधारण ब्याज ₹24,000 होगा।']
                },
                {
                    q: '30 दिन का महीना (देसी तरीका) और कैलेंडर दिन में क्या अंतर है?',
                    a: ['देसी 30-दिन विधि में हर महीने को 30 दिन मानकर साल, महीने और दिन घटाए जाते हैं (दिन ÷ 30 से महीने बनते हैं)। कैलेंडर दिन विधि में दो तारीखों के बीच के वास्तविक दिन (28, 29, 30 या 31 दिन वाले महीने सहित) गिने जाते हैं और 365 दिन के आधार पर सालाना दर से ब्याज निकलता है।']
                },
                {
                    q: '1 लाख का 2 रुपये सैकड़ा के हिसाब से 1 महीने और 1 साल का ब्याज कितना होगा?',
                    a: ['₹1,00,000 पर ₹2 सैकड़ा (2% मासिक) के हिसाब से 1 महीने का ब्याज ', { strong: '₹2,000' }, ' होता है। 12 महीने (1 साल) का साधारण ब्याज ', { strong: '₹24,000' }, ' होगा और कुल देय राशि ', { strong: '₹1,24,000' }, ' बनेगी।']
                },
                {
                    q: 'चक्रवृद्धि ब्याज (ब्याज पर ब्याज) गांव में कैसे जुड़ता है?',
                    a: ['गांव के सालाना चक्रवृद्धि हिसाब में हर 12 महीने पूरे होने पर उस साल का बना ब्याज मूलधन में जोड़ दिया जाता है। अगले साल का ब्याज इस नए बढ़े हुए मूलधन पर लगता है, और बचे हुए अधूरे महीनों/दिनों पर साधारण ब्याज जुड़ता है।']
                },
                {
                    q: 'बीच में कुछ पैसे लौटाने (Part-Payment) पर ब्याज कैसे कम होता है?',
                    a: ['जिस तारीख को बीच में पैसा जमा होता है, पहले उस तारीख तक का ब्याज जोड़ा जाता है। जमा रकम से पहले वह ब्याज चुकता होता है और बची हुई रकम मूलधन से घट जाती है। इसके बाद आगे का ब्याज केवल घटे हुए शेष मूलधन पर ही चलता है।']
                },
                {
                    q: 'सैकड़ा ब्याज और बैंक के सालाना ब्याज में क्या फर्क है?',
                    a: ['सैकड़ा ब्याज हमेशा प्रति माह (Monthly) बताया जाता है, जबकि बैंक ब्याज दर प्रति वर्ष (Annual %) में बताता है। उदाहरण के लिए, बैंक का 12% सालाना ब्याज गांव के ₹1 सैकड़ा के बराबर होता है।']
                },
                {
                    q: 'क्या मैं इस ब्याज पर्ची को WhatsApp पर भेज या फोटो डाउनलोड कर सकता हूं?',
                    a: ['हां, ब्याज पर्ची के नीचे दिए गए ', { strong: '“WhatsApp पर भेजें”' }, ' बटन से पूरा लिखित हिसाब सीधे शेयर हो जाता है, और ', { strong: '“पर्ची PNG”' }, ' बटन से साफ छपी हुई रसीद सीधे आपके फोन में सेव हो जाती है।']
                },
                {
                    q: 'क्या मेरा उधार-खाता या हिसाब किसी सर्वर पर सेव होता है?',
                    a: ['नहीं। यह कैलकुलेटर 100% आपके ब्राउज़र के अंदर काम करता है। आप जो भी हिसाब “मेरा खाता” में सेव करते हैं, वह केवल आपके अपने फोन या कंप्यूटर के Local Storage में सुरक्षित रहता है और किसी बाहरी सर्वर पर नहीं भेजा जाता।']
                },
                {
                    q: '9.99% ब्याज कितना होता है? (दशमलव और सेकड़ा ब्याज कैसे निकालें)',
                    a: ['यदि बैंक या लोन की दर 9.99% सालाना है, तो यह लगभग ₹0.83 सैकड़ा प्रति माह होती है — यानी ₹1,00,000 पर 1 साल का साधारण ब्याज ', { strong: '₹9,990' }, ' (₹832.50/माह) और ₹10,000 पर ', { strong: '₹999/साल' }, ' होगा। यदि दर ₹9.99 सैकड़ा मासिक हो, तो सूत्र ', { code: '(मूलधन × दर × महीने) ÷ 100' }, ' से हर ₹100 पर ₹9.99 प्रति माह जुड़ता है।']
                },
                {
                    q: 'तारीख से तारीख हिसाब में 1 दिन या कुछ दिनों का ब्याज कैसे निकलता है?',
                    a: ['देसी 30-दिन विधि में 1 दिन का ब्याज निकालने के लिए 1 महीने के ब्याज को 30 से भाग (÷ 30) दिया जाता है। बैंक कैलेंडर दिन विधि में सालाना ब्याज को 365 से भाग (÷ 365) देकर प्रतिदिन ब्याज जुड़ता है।']
                }
            ]
        },
        hinglish: {
            rateChartHeading: 'Sekda Byaj Dar Chart (1 Sekda, 2 Rupee Sekda & 9.99% Rate)',
            rateChartDesc: '₹10,000, ₹50,000 aur ₹1,00,000 par 1 sekda, 2 rupee sekda aur 9.99% salana daron ka 1 mahine aur 1 saal ka sadharan byaj.',
            rateHeaders: [
                'Byaj Dar (Per Month)',
                'Salana Dar (%)',
                { top: '₹10,000', sub: '1 Mah / 1 Saal' },
                { top: '₹50,000', sub: '1 Mah / 1 Saal' },
                { top: '₹1,00,000', sub: '1 Mah / 1 Saal' }
            ],
            rateRowLabels: ['~₹0.83 Sekda (9.99% Salana)', '1 Sekda (₹1 / Mahina)', '₹1.5 Sekda', '2 Rupee Sekda (₹2 / Mah)', '₹3 Sekda', '₹5 Sekda'],
            formulaGuideHeading: 'Gaon ka Byaj Nikalne ka Sahi Tarika (Desi Byaj Formula)',
            formulaGuideDesc: 'Desi 30-din mahina aur Bank calendar din ke beech ka ganit aasaan udaharan se samjhein.',
            guideCard1Title: '1. Desi 30-Din Mahina Vidhi (Village / Baniya Method)',
            guideCard1Intro: ['Bharat ke gaon aur vyapar me tarikh se tarikh ka antar ', { strong: '30 din = 1 mahina' }, ' maankar nikala jata hai:'],
            guideCard1Steps: [
                ['Hisab ki tarikh ', { code: '(Y2, M2, D2)' }, ' me se udhar ki tarikh ', { code: '(Y1, M1, D1)' }, ' ghatayein.'],
                ['Agar ', { code: 'D2 < D1' }, ' ho, to ', { code: 'D2' }, ' me ', { strong: '30 jodein' }, ' aur ', { code: 'M2' }, ' se 1 ghatayein.'],
                ['Agar ', { code: 'M2 < M1' }, ' ho, to ', { code: 'M2' }, ' me ', { strong: '12 jodein' }, ' aur ', { code: 'Y2' }, ' se 1 ghatayein.'],
                [{ strong: 'Kul Mahine' }, ' = ', { code: '(Saal × 12) + Mahine + (Din ÷ 30)' }]
            ],
            guideCard1Formula: 'Sadharan Byaj = Mooladhan × (Saikda Dar ÷ 100) × Kul Mahine',
            guideCard2Title: '2. Bank / Calendar Din Vidhi (Exact Calendar Days)',
            guideCard2Intro: 'Jab byaj asli calendar ke dino (28, 29, 30 ya 31 din wale mahine) ke hisab se tay ho:',
            guideCard2List: [
                'Dono tarikhon ke beech ke asli kul din gine jate hain.',
                'Masik saikda dar ko 12 se guna karke salana dar (%) banayi jati hai (jaise ₹2 saikda = 24% salana).',
                '365 dino ke aadhar par pratidin byaj nikala jata hai.'
            ],
            guideCard2Formula: 'Byaj = Mooladhan × (Salana Dar ÷ 100) × (Kul Din ÷ 365)',
            exampleTitle: 'Udaharan: ₹50,000 par ₹2 Saikda (10 Jan 2025 se 22 May 2026)',
            exampleBlock1Title: 'Desi 30-Din Mahina Hisab (Sadharan)',
            exampleBlock1List: [
                [{ strong: 'Tarikh Ghataav:' }, ' 22 - 10 = 12 din, 5 - 1 = 4 mahine, 2026 - 2025 = 1 saal'],
                [{ strong: 'Kul Samay:' }, ' 1 saal, 4 mahine, 12 din = ', { code: '12 + 4 + (12 ÷ 30) = 16.4 mahine' }],
                [{ strong: '1 Mahine ka Byaj:' }, ' ₹50,000 × 2 ÷ 100 = ', { strong: '₹1,000' }],
                [{ strong: 'Kul Byaj:' }, ' ₹1,000 × 16.4 = ', { strong: '₹16,400' }],
                [{ strong: 'Kul Dey Rashi:' }, ' ₹50,000 + ₹16,400 = ', { strong: '₹66,400' }]
            ],
            exampleBlock2Title: 'Isi Tarikh par Anya Do Tarikon se Tulna',
            exampleBlock2List: [
                [{ strong: 'Salana Chakravriddhi (Desi 30-din):' }, ' Pehle 12 mah ka byaj ₹12,000 judkar mooladhan ₹62,000 bana; shesh 4.4 mah ka byaj ₹5,456. Kul byaj = ', { strong: '₹17,456' }, ' (Kul ₹67,456).'],
                [{ strong: 'Bank Calendar Din (497 din):' }, ' ', { code: '₹50,000 × 24% × (497 ÷ 365)' }, ' = ', { strong: '₹16,339.73' }, ' (lagbhag ₹16,340; Kul ₹66,339.73).']
            ],
            faqHeading: 'Aksar Pooche Jane Wale Sawal (Desi Byaj FAQ)',
            faqDesc: 'Gaon ke saikda byaj, chakravriddhi aur beech me jama hisab se jude aam sawalon ke saaf jawab.',
            faqs: [
                {
                    q: '1 sekda aur 2 rupee sekda byaj kitna hota hai?',
                    a: ['1 sekda ka matlab har ₹100 par har mahine ₹1 byaj (1% mahina = ', { strong: '12% salana' }, ') hota hai — yaani ₹1,00,000 par ₹1,000 mahina. Isi tarah 2 rupee sekda byaj (₹2 per ₹100/mah = ', { strong: '24% salana' }, ') par ₹1,00,000 ka 1 mahine ka ₹2,000 aur 1 saal ka ₹24,000 byaj hoga.']
                },
                {
                    q: '30 din ka mahina (Desi tarika) aur calendar din me kya antar hai?',
                    a: ['Desi 30-din vidhi me har mahine ko 30 din maankar saal, mahine aur din ghataye jate hain (din ÷ 30 se mahine bante hain). Calendar din vidhi me dono tarikhon ke beech ke asli din (28, 29, 30 ya 31 din wale mahine sahit) gine jate hain aur 365 din ke aadhar par salana dar se byaj nikalta hai.']
                },
                {
                    q: '1 lakh ka 2 rupaye saikda ke hisab se 1 mahine aur 1 saal ka byaj kitna hoga?',
                    a: ['₹1,00,000 par ₹2 saikda (2% masik) ke hisab se 1 mahine ka byaj ', { strong: '₹2,000' }, ' hota hai. 12 mahine (1 saal) ka sadharan byaj ', { strong: '₹24,000' }, ' hoga aur kul dey rashi ', { strong: '₹1,24,000' }, ' banegi.']
                },
                {
                    q: 'Chakravriddhi byaj (byaj par byaj) gaon me kaise judta hai?',
                    a: ['Gaon ke salana chakravriddhi hisab me har 12 mahine poore hone par us saal ka bana byaj mooladhan me jod diya jata hai. Agle saal ka byaj is naye badhe hue mooladhan par lagta hai, aur bache hue adhoore mahino/dino par sadharan byaj judta hai.']
                },
                {
                    q: 'Beech me kuch paise lautane (Part-Payment) par byaj kaise kam hota hai?',
                    a: ['Jis tarikh ko beech me paisa jama hota hai, pehle us tarikh tak ka byaj joda jata hai. Jama rakam se pehle woh byaj chukta hota hai aur bachi hui rakam mooladhan se ghat jati hai. Iske baad aage ka byaj sirf ghate hue shesh mooladhan par hi chalta hai.']
                },
                {
                    q: 'Saikda byaj aur bank ke salana byaj me kya farq hai?',
                    a: ['Saikda byaj hamesha prati mah (Monthly) bataya jata hai, jabki bank byaj dar prati varsh (Annual %) me batata hai. Udaharan ke liye, bank ka 12% salana byaj gaon ke ₹1 saikda ke barabar hota hai.']
                },
                {
                    q: 'Kya main is byaj parchi ko WhatsApp par bhej ya photo download kar sakta hoon?',
                    a: ['Haan, byaj parchi ke neeche diye gaye ', { strong: '“WhatsApp par Bhejein”' }, ' button se poora likhit hisab seedhe share ho jata hai, aur ', { strong: '“Parchi PNG”' }, ' button se saaf chhapi hui raseed seedhe aapke phone me save ho jati hai.']
                },
                {
                    q: 'Kya mera udhar-khata ya hisab kisi server par save hota hai?',
                    a: ['Nahi. Yeh calculator 100% aapke browser ke andar kaam karta hai. Aap jo bhi hisab “Mera Khata” me save karte hain, woh sirf aapke apne phone ya computer ke Local Storage me surakshit rehta hai aur kisi bahari server par nahi bheja jata.']
                },
                {
                    q: '9.99% byaj kitna hota hai? (Aur decimal / sekda byaj kaise nikale)',
                    a: ['Agar dar 9.99% salana hai, to yeh lagbhag ₹0.83 sekda prati mah hoti hai — yaani ₹1,00,000 par 1 saal ka sadharan byaj ', { strong: '₹9,990' }, ' (₹832.50/mahina) aur ₹10,000 par ', { strong: '₹999/saal' }, ' hoga. Agar dar ₹9.99 sekda masik ho, to formula ', { code: '(Mooladhan × Dar × Mahine) ÷ 100' }, ' se ₹100 par ₹9.99/mah judega.']
                },
                {
                    q: 'Tarikh se tarikh hisab me 1 din ya kuch dino ka byaj kaise nikalta hai?',
                    a: ['Desi 30-din vidhi me 1 din ka byaj nikalne ke liye 1 mahine ke byaj ko 30 se bhaag (÷ 30) diya jata hai. Bank calendar din vidhi me salana byaj ko 365 se bhaag (÷ 365) dekar pratidin byaj nikala jata hai.']
                }
            ]
        },
        en: {
            rateChartHeading: 'Saikda / Sekda Interest Rate Chart (Monthly vs. Annual)',
            rateChartDesc: 'Quick 1-month and 1-year simple interest comparison on ₹10,000, ₹50,000, and ₹1,00,000 for 1 Sekda, 2 Rupee Sekda, and 9.99% annual rates.',
            rateHeaders: [
                'Monthly Rate (Sekda / Saikda)',
                'Annual Rate (%)',
                { top: '₹10,000', sub: '1 Mo / 1 Yr' },
                { top: '₹50,000', sub: '1 Mo / 1 Yr' },
                { top: '₹1,00,000', sub: '1 Mo / 1 Yr' }
            ],
            rateRowLabels: ['~₹0.83 Sekda (9.99% p.a.)', '1 Sekda (₹1 / Mo)', '₹1.5 Sekda', '2 Rupee Sekda (₹2 / Mo)', '₹3 Sekda', '₹5 Sekda'],
            formulaGuideHeading: 'How Village Interest (Desi Byaj) Is Calculated',
            formulaGuideDesc: 'Understand the exact math behind the traditional Desi 30-day month subtraction and Exact Calendar Days method.',
            guideCard1Title: '1. Desi 30-Day Month Method (Village / Baniya Method)',
            guideCard1Intro: ['In Indian villages and local trade, date differences are computed assuming ', { strong: '30 days = 1 month' }, ':'],
            guideCard1Steps: [
                ['Subtract loan start date ', { code: '(Y1, M1, D1)' }, ' from settlement date ', { code: '(Y2, M2, D2)' }, '.'],
                ['If ', { code: 'D2 < D1' }, ', add ', { strong: '30' }, ' to ', { code: 'D2' }, ' and subtract 1 from ', { code: 'M2' }, '.'],
                ['If ', { code: 'M2 < M1' }, ', add ', { strong: '12' }, ' to ', { code: 'M2' }, ' and subtract 1 from ', { code: 'Y2' }, '.'],
                [{ strong: 'Total Months' }, ' = ', { code: '(Years × 12) + Months + (Days ÷ 30)' }]
            ],
            guideCard1Formula: 'Simple Interest = Principal × (Saikda Rate ÷ 100) × Total Months',
            guideCard2Title: '2. Exact Calendar Days Method (Bank Style)',
            guideCard2Intro: 'When interest is agreed on actual calendar days (including 28, 29, 30, and 31-day months):',
            guideCard2List: [
                'Exact elapsed days between Start Date and Settlement Date are counted.',
                'Monthly Saikda rate is multiplied by 12 to obtain Annual % (e.g., ₹2 Saikda = 24% p.a.).',
                'Daily interest is computed on a 365-day year basis.'
            ],
            guideCard2Formula: 'Interest = Principal × (Annual Rate % ÷ 100) × (Exact Days ÷ 365)',
            exampleTitle: 'Worked Example: ₹50,000 at ₹2 Saikda (10 Jan 2025 to 22 May 2026)',
            exampleBlock1Title: 'Desi 30-Day Month (Simple Interest)',
            exampleBlock1List: [
                [{ strong: 'Date Subtraction:' }, ' 22 - 10 = 12 days, 5 - 1 = 4 months, 2026 - 2025 = 1 year'],
                [{ strong: 'Total Duration:' }, ' 1 year, 4 months, 12 days = ', { code: '12 + 4 + (12 ÷ 30) = 16.4 months' }],
                [{ strong: '1 Month Interest:' }, ' ₹50,000 × 2 ÷ 100 = ', { strong: '₹1,000' }],
                [{ strong: 'Total Interest:' }, ' ₹1,000 × 16.4 = ', { strong: '₹16,400' }],
                [{ strong: 'Total Payable:' }, ' ₹50,000 + ₹16,400 = ', { strong: '₹66,400' }]
            ],
            exampleBlock2Title: 'Comparison With Yearly Compound & Exact Days',
            exampleBlock2List: [
                [{ strong: 'Yearly Compounding (Desi 30-Day):' }, ' First 12 months interest ₹12,000 is added to form ₹62,000 principal; remaining 4.4 months accrue ₹5,456. Total Interest = ', { strong: '₹17,456' }, ' (Payable ₹67,456).'],
                [{ strong: 'Exact Calendar Days (497 days):' }, ' ', { code: '₹50,000 × 24% × (497 ÷ 365)' }, ' = ', { strong: '₹16,339.73' }, ' (approx. ₹16,340; Total ₹66,339.73).']
            ],
            faqHeading: 'Frequently Asked Questions (Desi Byaj FAQ)',
            faqDesc: 'Clear answers about village Saikda rates, 30-day subtraction, yearly compounding, and partial payments.',
            faqs: [
                {
                    q: 'How much is 1 Sekda and 2 Rupee Sekda (Saikda) interest?',
                    a: ['1 Sekda (₹1 per ₹100/month) means 1% monthly = ', { strong: '12% per annum' }, ' (₹1,000/month on ₹1 Lakh). 2 Rupee Sekda (₹2 per ₹100/month = ', { strong: '24% per annum' }, ') equals ₹2,000/month and ₹24,000/year simple interest on ₹1,00,000.']
                },
                {
                    q: 'What is the difference between the Desi 30-day month and Exact Calendar Days?',
                    a: ['In the Desi 30-day method, every month is treated as 30 days and date parts are subtracted (days ÷ 30). In the Exact Calendar Days method, actual elapsed days (28, 29, 30, or 31 days per month) are counted and divided by 365 days against the annual rate.']
                },
                {
                    q: 'How much is the interest on ₹1 Lakh at ₹2 Saikda for 1 month and 1 year?',
                    a: ['On ₹1,00,000 at ₹2 Saikda (2% per month), 1 month interest is ', { strong: '₹2,000' }, '. For 12 months (1 year), simple interest is ', { strong: '₹24,000' }, ', making the total payable ', { strong: '₹1,24,000' }, '.']
                },
                {
                    q: 'How does yearly compounding (interest on interest) work in village loans?',
                    a: ['In yearly compounding, after every completed 12 months, that year’s accrued interest is added to the principal. The next year’s interest is calculated on the increased principal, and any remaining partial months/days accrue simple interest on it.']
                },
                {
                    q: 'How do partial payments (Part-Payments) reduce interest?',
                    a: ['Interest is accrued up to each partial payment date. The payment settles the accrued interest first, and any remaining amount directly reduces the principal. Future interest runs only on the reduced principal balance.']
                },
                {
                    q: 'How is village Saikda interest different from bank annual interest?',
                    a: ['Saikda interest is quoted per month per ₹100, whereas banks quote an annual percentage per year. For example, a 12% annual bank rate equals ₹1 Saikda per month.']
                },
                {
                    q: 'Can I share this interest slip on WhatsApp or download it as an image?',
                    a: ['Yes! Tap ', { strong: '“Share on WhatsApp”' }, ' to send a formatted ledger receipt text, or tap ', { strong: '“Download PNG”' }, ' to save a crisp printable Parchi image directly to your device.']
                },
                {
                    q: 'Is my loan or Khata data uploaded to any server?',
                    a: ['No. This calculator runs 100% locally inside your browser. Any entries you save to “Saved Khata” stay strictly in your device’s Local Storage and are never sent to any external server.']
                },
                {
                    q: 'How much is 9.99% interest (9.99 byaj)? How to calculate decimal rates?',
                    a: ['At 9.99% annual interest (~₹0.83 Sekda per month), 1-year simple interest on ₹1,00,000 is ', { strong: '₹9,990' }, ' (₹832.50/month) and ', { strong: '₹999/year' }, ' on ₹10,000. If quoted as ₹9.99 monthly Sekda, use ', { code: '(Principal × Rate × Months) ÷ 100' }, ' (₹9.99 per ₹100/month).']
                },
                {
                    q: 'How is 1 day or odd days interest calculated in date-to-date loans?',
                    a: ['In the Desi 30-day method, 1 day’s interest is 1 month’s interest divided by 30 (÷ 30). In the Exact Calendar Days method, annual interest is divided by 365 (÷ 365) and multiplied by exact elapsed days.']
                }
            ]
        }
    };

    // =========================================================================
    // 3. INDIAN NUMBER FORMATTING & NUMBER-TO-WORDS
    // =========================================================================

    const nfCache = new Map();
    function getFormatter(maxDecimals) {
        if (!nfCache.has(maxDecimals)) {
            nfCache.set(maxDecimals, new Intl.NumberFormat('en-IN', {
                minimumFractionDigits: 0,
                maximumFractionDigits: maxDecimals
            }));
        }
        return nfCache.get(maxDecimals);
    }

    function round2(num) {
        return Math.round((num + Number.EPSILON) * 100) / 100;
    }

    function cleanZero(num) {
        return Math.abs(num) < 0.005 ? 0 : num;
    }

    function formatNumberIN(num, maxDecimals = 2) {
        if (!Number.isFinite(num)) return '0';
        const val = cleanZero(round2(num));
        return getFormatter(maxDecimals).format(val);
    }

    function formatINR(num, maxDecimals = 2) {
        if (!Number.isFinite(num)) return '₹0';
        const val = cleanZero(round2(num));
        if (val < 0) {
            return `-₹${getFormatter(maxDecimals).format(Math.abs(val))}`;
        }
        return `₹${getFormatter(maxDecimals).format(val)}`;
    }

    function normalizeDigits(str) {
        return String(str || '').replace(/[\u0966-\u096F]/g, (ch) =>
            String(ch.charCodeAt(0) - 0x0966)
        );
    }

    function formatIndianIntegerStr(digitsOnly) {
        if (!digitsOnly) return '';
        const stripped = digitsOnly.replace(/^0+(?=\d)/, '');
        if (stripped.length <= 3) return stripped;
        const last3 = stripped.slice(-3);
        const rest = stripped.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
        return `${rest},${last3}`;
    }

    function formatPrincipalTyping(raw) {
        const normalized = normalizeDigits(raw).replace(/[^\d.]/g, '');
        if (!normalized) return '';
        const dotIdx = normalized.indexOf('.');
        if (dotIdx === -1) {
            return formatIndianIntegerStr(normalized);
        }
        const intPart = normalized.slice(0, dotIdx);
        const decPart = normalized.slice(dotIdx + 1).replace(/\./g, '').slice(0, 2);
        const formattedInt = intPart ? formatIndianIntegerStr(intPart) : '0';
        return `${formattedInt}.${decPart}`;
    }

    function parseFormattedNumber(raw) {
        const normalized = normalizeDigits(raw).replace(/,/g, '').trim();
        if (!normalized) return null;
        if (!/^\d*\.?\d*$/.test(normalized) || normalized === '.') return null;
        const n = Number(normalized);
        return Number.isFinite(n) ? n : null;
    }

    function enBelow100(n) {
        if (n < 20) return EN_0_TO_19[n];
        const tens = Math.floor(n / 10);
        const ones = n % 10;
        return ones ? `${EN_TENS[tens]} ${EN_0_TO_19[ones]}` : EN_TENS[tens];
    }

    function convertBelowCrore(n, lang) {
        if (n === 0) return '';
        const parts = [];
        const lakh = Math.floor(n / 100000);
        const thousand = Math.floor((n % 100000) / 1000);
        const hundred = Math.floor((n % 1000) / 100);
        const rem = n % 100;

        if (lang === 'en') {
            if (lakh) parts.push(`${enBelow100(lakh)} Lakh`);
            if (thousand) parts.push(`${enBelow100(thousand)} Thousand`);
            if (hundred) parts.push(`${EN_0_TO_19[hundred]} Hundred`);
            if (rem) parts.push(enBelow100(rem));
        } else if (lang === 'hinglish') {
            if (lakh) parts.push(`${HINGLISH_0_TO_99[lakh]} Lakh`);
            if (thousand) parts.push(`${HINGLISH_0_TO_99[thousand]} Hazaar`);
            if (hundred) parts.push(`${HINGLISH_0_TO_99[hundred]} Sau`);
            if (rem) parts.push(HINGLISH_0_TO_99[rem]);
        } else {
            if (lakh) parts.push(`${HINDI_0_TO_99[lakh]} लाख`);
            if (thousand) parts.push(`${HINDI_0_TO_99[thousand]} हजार`);
            if (hundred) parts.push(`${HINDI_0_TO_99[hundred]} सौ`);
            if (rem) parts.push(HINDI_0_TO_99[rem]);
        }
        return parts.join(' ');
    }

    function integerToIndianWords(numInt, lang) {
        if (numInt === 0) {
            return lang === 'en' ? 'Zero' : lang === 'hinglish' ? 'Shunya' : 'शून्य';
        }
        const crore = Math.floor(numInt / 10000000);
        const rest = numInt % 10000000;
        const chunks = [];
        if (crore > 0) {
            const croreWords = crore >= 10000000
                ? integerToIndianWords(crore, lang)
                : convertBelowCrore(crore, lang);
            const croreUnit = lang === 'en' ? 'Crore' : lang === 'hinglish' ? 'Crore' : 'करोड़';
            chunks.push(`${croreWords} ${croreUnit}`);
        }
        if (rest > 0) {
            chunks.push(convertBelowCrore(rest, lang));
        }
        return chunks.join(' ');
    }

    function numberToRupeesWords(amount, lang) {
        if (!Number.isFinite(amount) || amount < 0) return '';
        const totalPaise = Math.round(amount * 100);
        const rupees = Math.floor(totalPaise / 100);
        const paise = totalPaise % 100;

        if (rupees > 1e13) {
            return formatINR(amount, 2);
        }

        const rupeeText = integerToIndianWords(rupees, lang);
        let unitRupee;
        if (lang === 'en') {
            unitRupee = rupees === 1 ? 'Rupee' : 'Rupees';
        } else if (lang === 'hinglish') {
            unitRupee = rupees === 1 ? 'Rupaya' : 'Rupaye';
        } else {
            unitRupee = rupees === 1 ? 'रुपया' : 'रुपये';
        }

        if (paise === 0) {
            return `${rupeeText} ${unitRupee}`;
        }

        const paiseText = lang === 'en'
            ? enBelow100(paise)
            : lang === 'hinglish'
                ? HINGLISH_0_TO_99[paise]
                : HINDI_0_TO_99[paise];

        let unitPaisa;
        let joinWord;
        if (lang === 'en') {
            unitPaisa = paise === 1 ? 'Paisa' : 'Paise';
            joinWord = 'and';
        } else if (lang === 'hinglish') {
            unitPaisa = paise === 1 ? 'Paisa' : 'Paise';
            joinWord = 'aur';
        } else {
            unitPaisa = paise === 1 ? 'पैसा' : 'पैसे';
            joinWord = 'और';
        }

        return `${rupeeText} ${unitRupee} ${joinWord} ${paiseText} ${unitPaisa}`;
    }

    // =========================================================================
    // 4. LOCATION-AGNOSTIC CALENDAR DATE UTILITIES
    // =========================================================================

    function pad2(n) {
        return String(n).padStart(2, '0');
    }

    function formatIsoDate(year, month, day) {
        return `${String(year).padStart(4, '0')}-${pad2(month)}-${pad2(day)}`;
    }

    function parseIsoDate(isoStr) {
        if (typeof isoStr !== 'string') return null;
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoStr.trim());
        if (!m) return null;
        const year = Number(m[1]);
        const month = Number(m[2]);
        const day = Number(m[3]);
        if (month < 1 || month > 12 || day < 1 || day > 31) return null;
        const check = new Date(Date.UTC(year, month - 1, day));
        if (
            check.getUTCFullYear() !== year ||
            check.getUTCMonth() + 1 !== month ||
            check.getUTCDate() !== day
        ) {
            return null;
        }
        return { year, month, day };
    }

    function getTodayIso() {
        if (typeof Temporal !== 'undefined' && Temporal.Now?.plainDateISO) {
            return Temporal.Now.plainDateISO().toString();
        }
        const now = new Date();
        return formatIsoDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
    }

    function daysInCalendarMonth(year, month) {
        return new Date(Date.UTC(year, month, 0)).getUTCDate();
    }

    function subtractMonthsIso(isoStr, monthsBack) {
        const parsed = parseIsoDate(isoStr);
        if (!parsed) return isoStr;
        const totalM = parsed.year * 12 + (parsed.month - 1) - monthsBack;
        const targetYear = Math.floor(totalM / 12);
        const targetMonth = ((totalM % 12) + 12) % 12 + 1;
        const maxDay = daysInCalendarMonth(targetYear, targetMonth);
        const targetDay = Math.min(parsed.day, maxDay);
        return formatIsoDate(targetYear, targetMonth, targetDay);
    }

    function midpointIso(startIso, endIso) {
        const s = parseIsoDate(startIso);
        const e = parseIsoDate(endIso);
        if (!s || !e) return endIso;
        const t1 = Date.UTC(s.year, s.month - 1, s.day);
        const t2 = Date.UTC(e.year, e.month - 1, e.day);
        if (t2 <= t1) return startIso;
        const mid = new Date(Math.round((t1 + t2) / 2 / MS_PER_DAY) * MS_PER_DAY);
        return formatIsoDate(mid.getUTCFullYear(), mid.getUTCMonth() + 1, mid.getUTCDate());
    }

    const MONTH_NAMES_SHORT = {
        hi: ['जन', 'फ़र', 'मार्च', 'अप्रै', 'मई', 'जून', 'जुल', 'अग', 'सित', 'अक्तू', 'नव', 'दिस'],
        hinglish: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
        en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    };

    function formatDisplayDate(isoStr, lang) {
        const p = parseIsoDate(isoStr);
        if (!p) return '--';
        const names = MONTH_NAMES_SHORT[lang] || MONTH_NAMES_SHORT.en;
        return `${p.day} ${names[p.month - 1]} ${p.year}`;
    }

    function formatCompactDate(isoStr, lang) {
        const p = parseIsoDate(isoStr);
        if (!p) return '--';
        const names = MONTH_NAMES_SHORT[lang] || MONTH_NAMES_SHORT.en;
        const yrShort = String(p.year).slice(-2);
        return `${p.day} ${names[p.month - 1]} '${yrShort}`;
    }

    /**
     * Exact Desi 30-Day Month Subtraction:
     * Given (Y1, M1, D1) to (Y2, M2, D2):
     * - If D2 < D1: D2 += 30, M2 -= 1
     * - If M2 < M1: M2 += 12, Y2 -= 1
     * - years = Y2 - Y1, months = M2 - M1, days = D2 - D1
     * - totalMonths = (years * 12) + months + (days / 30)
     */
    function calcDesi30Diff(startIso, endIso) {
        const s = parseIsoDate(startIso);
        const e = parseIsoDate(endIso);
        if (!s || !e) return { years: 0, months: 0, days: 0, totalMonths: 0 };

        let y2 = e.year;
        let m2 = e.month;
        let d2 = e.day;

        if (d2 < s.day) {
            d2 += 30;
            m2 -= 1;
        }
        if (m2 < s.month) {
            m2 += 12;
            y2 -= 1;
        }

        const years = Math.max(0, y2 - s.year);
        const months = Math.max(0, m2 - s.month);
        const days = Math.max(0, d2 - s.day);
        const totalMonths = (years * 12) + months + (days / 30);
        return { years, months, days, totalMonths };
    }

    function calcExactDaysDiff(startIso, endIso) {
        const s = parseIsoDate(startIso);
        const e = parseIsoDate(endIso);
        if (!s || !e) return 0;
        const utc1 = Date.UTC(s.year, s.month - 1, s.day);
        const utc2 = Date.UTC(e.year, e.month - 1, e.day);
        return Math.max(0, Math.round((utc2 - utc1) / MS_PER_DAY));
    }

    function formatDurationText(desi, lang) {
        const t = I18N[lang];
        return `${desi.years} ${t.yearUnit(desi.years)}, ${desi.months} ${t.monthUnit(desi.months)}, ${desi.days} ${t.dayUnit(desi.days)}`;
    }

    function formatShortDurationText(months, days, lang) {
        const t = I18N[lang];
        const parts = [];
        if (months > 0) parts.push(`${months} ${t.monthUnit(months)}`);
        if (days > 0 || parts.length === 0) parts.push(`${days} ${t.dayUnit(days)}`);
        return parts.join(', ');
    }

    // =========================================================================
    // 5. CORE INTEREST CALCULATION ENGINE
    // =========================================================================

    function calcPeriodInterest({ principal, monthlyRate, annualRate, startIso, endIso, method, interestType }) {
        const desi = calcDesi30Diff(startIso, endIso);
        const exactDays = calcExactDaysDiff(startIso, endIso);

        if (principal <= 0 || monthlyRate <= 0 || startIso === endIso) {
            return {
                desi,
                exactDays,
                totalInterest: 0,
                compoundRows: []
            };
        }

        if (interestType === 'simple') {
            const totalInterest = method === 'exact'
                ? principal * (annualRate / 100) * (exactDays / 365)
                : principal * (monthlyRate / 100) * desi.totalMonths;

            return {
                desi,
                exactDays,
                totalInterest,
                compoundRows: []
            };
        }

        // Yearly Compounding
        const compoundRows = [];
        let currentP = principal;

        if (method === 'exact') {
            const fullYears = Math.floor(exactDays / 365);
            const remDays = exactDays % 365;

            for (let y = 1; y <= fullYears; y += 1) {
                const yearInt = currentP * (annualRate / 100);
                const closing = currentP + yearInt;
                compoundRows.push({
                    kind: 'year-days',
                    index: y,
                    days: 365,
                    opening: currentP,
                    interest: yearInt,
                    closing
                });
                currentP = closing;
            }

            if (remDays > 0 || fullYears === 0) {
                const remInt = currentP * (annualRate / 100) * (remDays / 365);
                const closing = currentP + remInt;
                compoundRows.push({
                    kind: fullYears === 0 ? 'short-days' : 'rem-days',
                    index: fullYears + 1,
                    days: remDays,
                    opening: currentP,
                    interest: remInt,
                    closing
                });
                currentP = closing;
            }
        } else {
            // Desi 30-Day Yearly Compounding: every 12 months compounds into principal
            const fullYears = Math.floor((desi.totalMonths + 1e-9) / 12);
            const remTotalMonths = Math.max(0, desi.totalMonths - fullYears * 12);
            const remMonths = fullYears > desi.years ? 0 : desi.months;
            const remDays = fullYears > desi.years ? 0 : desi.days;

            for (let y = 1; y <= fullYears; y += 1) {
                const yearInt = currentP * (annualRate / 100);
                const closing = currentP + yearInt;
                compoundRows.push({
                    kind: 'year',
                    index: y,
                    months: 12,
                    days: 0,
                    opening: currentP,
                    interest: yearInt,
                    closing
                });
                currentP = closing;
            }

            if (remTotalMonths > 1e-9 || fullYears === 0) {
                const remInt = currentP * (monthlyRate / 100) * remTotalMonths;
                const closing = currentP + remInt;
                compoundRows.push({
                    kind: fullYears === 0 ? 'short' : 'rem',
                    index: fullYears + 1,
                    months: remMonths,
                    days: remDays,
                    opening: currentP,
                    interest: remInt,
                    closing
                });
                currentP = closing;
            }
        }

        return {
            desi,
            exactDays,
            totalInterest: currentP - principal,
            compoundRows
        };
    }

    function calculateFullLedger(params) {
        const {
            principal,
            rate,
            rateMode,
            startDate,
            endDate,
            method,
            interestType,
            partPayments
        } = params;

        const monthlyRate = rateMode === 'monthly' ? rate : rate / 12;
        const annualRate = rateMode === 'monthly' ? rate * 12 : rate;

        const overallDesi = calcDesi30Diff(startDate, endDate);
        const overallExactDays = calcExactDaysDiff(startDate, endDate);

        // Filter valid chronological partial payments strictly inside [startDate, endDate]
        const validPayments = (partPayments || [])
            .map((p, idx) => ({ ...p, order: idx }))
            .filter((p) => {
                if (!parseIsoDate(p.date)) return false;
                if (p.date < startDate || p.date > endDate) return false;
                return Number.isFinite(p.amount) && p.amount > 0;
            })
            .sort((a, b) => (a.date === b.date ? a.order - b.order : a.date < b.date ? -1 : 1));

        if (validPayments.length === 0) {
            const base = calcPeriodInterest({
                principal,
                monthlyRate,
                annualRate,
                startIso: startDate,
                endIso: endDate,
                method,
                interestType
            });

            const monthlyInterest = principal * (monthlyRate / 100);
            const dailyInterest = method === 'exact'
                ? principal * (annualRate / 100) / 365
                : monthlyInterest / 30;

            return {
                valid: true,
                principal,
                monthlyRate,
                annualRate,
                overallDesi,
                overallExactDays,
                totalInterest: base.totalInterest,
                totalPaid: 0,
                remainingPrincipal: principal,
                unpaidInterestAtEnd: base.totalInterest,
                overpaidSurplus: 0,
                grandTotal: principal + base.totalInterest,
                dailyInterest,
                monthlyInterest,
                compoundRows: base.compoundRows,
                partPayRows: [],
                activePartPaymentCount: 0
            };
        }

        // Chronological Part-Payment Ledger
        let cursorIso = startDate;
        let remPrincipal = principal;
        let unpaidInterest = 0;
        let overpaidCredit = 0;
        let totalAccruedInterest = 0;
        let totalPaid = 0;
        const partPayRows = [];

        for (const pay of validPayments) {
            const seg = calcPeriodInterest({
                principal: remPrincipal,
                monthlyRate,
                annualRate,
                startIso: cursorIso,
                endIso: pay.date,
                method,
                interestType
            });

            const segInterest = seg.totalInterest;
            totalAccruedInterest += segInterest;
            const interestDue = unpaidInterest + segInterest;
            const paid = pay.amount;
            totalPaid += paid;

            const appliedToInterest = Math.min(paid, interestDue);
            unpaidInterest = Math.max(0, interestDue - appliedToInterest);

            const remAfterInt = paid - appliedToInterest;
            const appliedToPrincipal = Math.min(remAfterInt, remPrincipal);
            const openingPrincipal = remPrincipal;
            remPrincipal = Math.max(0, remPrincipal - appliedToPrincipal);

            const excess = remAfterInt - appliedToPrincipal;
            overpaidCredit += excess;

            partPayRows.push({
                fromIso: cursorIso,
                toIso: pay.date,
                openingPrincipal,
                accruedInterest: segInterest,
                paid,
                appliedToInterest,
                appliedToPrincipal,
                unpaidInterestAfter: unpaidInterest,
                closingPrincipal: remPrincipal,
                excessAfter: overpaidCredit,
                isFinal: false
            });

            cursorIso = pay.date;
        }

        // Final segment from last partial payment to End Date
        const finalSeg = calcPeriodInterest({
            principal: remPrincipal,
            monthlyRate,
            annualRate,
            startIso: cursorIso,
            endIso: endDate,
            method,
            interestType
        });

        totalAccruedInterest += finalSeg.totalInterest;
        unpaidInterest += finalSeg.totalInterest;

        partPayRows.push({
            fromIso: cursorIso,
            toIso: endDate,
            openingPrincipal: remPrincipal,
            accruedInterest: finalSeg.totalInterest,
            paid: 0,
            appliedToInterest: 0,
            appliedToPrincipal: 0,
            unpaidInterestAfter: unpaidInterest,
            closingPrincipal: remPrincipal,
            excessAfter: overpaidCredit,
            isFinal: true
        });

        const netRaw = remPrincipal + unpaidInterest - overpaidCredit;
        const grandTotal = Math.max(0, netRaw);
        const overpaidSurplus = netRaw < -0.005 ? Math.abs(netRaw) : 0;

        const monthlyInterest = remPrincipal * (monthlyRate / 100);
        const dailyInterest = method === 'exact'
            ? remPrincipal * (annualRate / 100) / 365
            : monthlyInterest / 30;

        return {
            valid: true,
            principal,
            monthlyRate,
            annualRate,
            overallDesi,
            overallExactDays,
            totalInterest: totalAccruedInterest,
            totalPaid,
            remainingPrincipal: remPrincipal,
            unpaidInterestAtEnd: Math.max(0, unpaidInterest - overpaidCredit),
            overpaidSurplus,
            grandTotal,
            dailyInterest,
            monthlyInterest,
            compoundRows: [],
            partPayRows,
            activePartPaymentCount: validPayments.length
        };
    }

    // =========================================================================
    // 6. DOM REFERENCES & APPLICATION STATE
    // =========================================================================

    const dom = {
        form: document.getElementById('byajForm'),
        khataJumpBtn: document.getElementById('khataJumpBtn'),
        khataCountBadge: document.getElementById('khataCountBadge'),
        langSwitcher: document.getElementById('langSwitcher'),
        langBtns: document.querySelectorAll('.lang-btn'),
        resetBtn: document.getElementById('resetBtn'),

        principalInput: document.getElementById('principalInput'),
        principalError: document.getElementById('principalError'),
        principalWords: document.getElementById('principalWords'),
        principalChipRow: document.getElementById('principalChipRow'),
        principalChips: document.querySelectorAll('#principalChipRow .quick-chip'),

        rateInput: document.getElementById('rateInput'),
        ratePrefix: document.getElementById('ratePrefix'),
        rateSuffix: document.getElementById('rateSuffix'),
        rateError: document.getElementById('rateError'),
        rateEquivalent: document.getElementById('rateEquivalent'),
        rateModeToggle: document.getElementById('rateModeToggle'),
        rateModeBtns: document.querySelectorAll('.mini-toggle-btn[data-rate-mode]'),
        rateChipRow: document.getElementById('rateChipRow'),

        startDate: document.getElementById('startDate'),
        endDate: document.getElementById('endDate'),
        todayBtn: document.getElementById('todayBtn'),
        dateError: document.getElementById('dateError'),

        methodBtns: document.querySelectorAll('.seg-btn[data-method]'),
        methodHint: document.getElementById('methodHint'),
        typeBtns: document.querySelectorAll('.seg-btn[data-type]'),
        typeHint: document.getElementById('typeHint'),

        togglePartPayBtn: document.getElementById('togglePartPayBtn'),
        partPayCountBadge: document.getElementById('partPayCountBadge'),
        partPayPanel: document.getElementById('partPayPanel'),
        partPayList: document.getElementById('partPayList'),
        addPartPayBtn: document.getElementById('addPartPayBtn'),
        clearPartPayBtn: document.getElementById('clearPartPayBtn'),

        parchiAside: document.getElementById('parchiAside'),
        resDateRange: document.getElementById('resDateRange'),
        resDurationBadge: document.getElementById('resDurationBadge'),
        resMethodPill: document.getElementById('resMethodPill'),
        resGrandTotal: document.getElementById('resGrandTotal'),
        resGrandTotalWords: document.getElementById('resGrandTotalWords'),
        resPrincipal: document.getElementById('resPrincipal'),
        resInterest: document.getElementById('resInterest'),
        resTotalPaidRow: document.getElementById('resTotalPaidRow'),
        resTotalPaid: document.getElementById('resTotalPaid'),
        resRemPrincipalRow: document.getElementById('resRemPrincipalRow'),
        resRemainingPrincipal: document.getElementById('resRemainingPrincipal'),
        resPrincipalPct: document.getElementById('resPrincipalPct'),
        resInterestPct: document.getElementById('resInterestPct'),
        ratioBar: document.getElementById('ratioBar'),
        ratioPrincipal: document.getElementById('ratioPrincipal'),
        ratioInterest: document.getElementById('ratioInterest'),
        resDailyInterest: document.getElementById('resDailyInterest'),
        resMonthlyInterest: document.getElementById('resMonthlyInterest'),
        resAnnualRate: document.getElementById('resAnnualRate'),

        compoundBreakdownWrap: document.getElementById('compoundBreakdownWrap'),
        compoundTableBody: document.getElementById('compoundTableBody'),
        partPayBreakdownWrap: document.getElementById('partPayBreakdownWrap'),
        partPayTableBody: document.getElementById('partPayTableBody'),

        whatsappBtn: document.getElementById('whatsappBtn'),
        downloadPngBtn: document.getElementById('downloadPngBtn'),
        copyBtn: document.getElementById('copyBtn'),
        saveKhataToggleBtn: document.getElementById('saveKhataToggleBtn'),
        saveKhataBox: document.getElementById('saveKhataBox'),
        khataNoteInput: document.getElementById('khataNoteInput'),
        confirmSaveKhataBtn: document.getElementById('confirmSaveKhataBtn'),
        cancelSaveKhataBtn: document.getElementById('cancelSaveKhataBtn'),

        khataSection: document.getElementById('khataSection'),
        khataEmptyState: document.getElementById('khataEmptyState'),
        khataList: document.getElementById('khataList'),
        clearAllKhataBtn: document.getElementById('clearAllKhataBtn'),

        presetCards: document.querySelectorAll('.preset-card'),
        rateChartSection: document.getElementById('rateChartSection'),
        formulaGuideSection: document.getElementById('formulaGuideSection'),
        faqSection: document.getElementById('faqSection'),
        footerBrand: document.querySelector('.footer-brand'),

        toast: document.getElementById('toast'),
        a11yAnnouncer: document.getElementById('a11yAnnouncer')
    };

    const todayDefault = getTodayIso();
    const state = {
        lang: 'hi',
        principal: 50000,
        rate: 2,
        rateMode: 'monthly',
        startDate: subtractMonthsIso(todayDefault, 12),
        endDate: todayDefault,
        method: 'desi30',
        interestType: 'simple',
        partPayments: [],
        khata: [],
        lastResult: null
    };

    let nextPartPayId = 1;
    let toastTimer = null;
    let announceTimer = null;
    let clearAllConfirmTimer = null;
    let clearAllPending = false;
    let siteBasePath = '/';

    // =========================================================================
    // 7. SAFE DOM HELPERS, TOAST & ACCESSIBILITY ERROR SYNC
    // =========================================================================

    function showToast(message, isError = false) {
        if (!dom.toast) return;
        clearTimeout(toastTimer);
        dom.toast.textContent = message;
        dom.toast.classList.toggle('is-error', Boolean(isError));
        dom.toast.classList.add('is-visible');
        toastTimer = setTimeout(() => {
            dom.toast.classList.remove('is-visible');
        }, 3200);
    }

    function announcePolite(text) {
        if (!dom.a11yAnnouncer) return;
        clearTimeout(announceTimer);
        dom.a11yAnnouncer.textContent = '';
        announceTimer = setTimeout(() => {
            dom.a11yAnnouncer.textContent = text;
        }, 180);
    }

    function setFieldDescribedError(inputEl, errorId, isShown) {
        if (!inputEl) return;
        inputEl.setAttribute('aria-invalid', isShown ? 'true' : 'false');
        const current = (inputEl.getAttribute('aria-describedby') || '')
            .split(/\s+/)
            .filter((id) => id && id !== errorId);
        if (isShown) current.push(errorId);
        if (current.length > 0) {
            inputEl.setAttribute('aria-describedby', current.join(' '));
        } else {
            inputEl.removeAttribute('aria-describedby');
        }
    }

    function showFieldError(inputEl, errorEl, message, announce = false) {
        if (errorEl) {
            errorEl.textContent = message;
            errorEl.hidden = false;
        }
        if (Array.isArray(inputEl)) {
            inputEl.forEach((el) => setFieldDescribedError(el, errorEl.id, true));
        } else {
            setFieldDescribedError(inputEl, errorEl.id, true);
        }
        if (announce && message) {
            announcePolite(message);
        }
    }

    function clearFieldError(inputEl, errorEl) {
        if (errorEl) {
            errorEl.textContent = '';
            errorEl.hidden = true;
        }
        if (Array.isArray(inputEl)) {
            inputEl.forEach((el) => setFieldDescribedError(el, errorEl.id, false));
        } else {
            setFieldDescribedError(inputEl, errorEl.id, false);
        }
    }

    function buildRichNodes(parts) {
        const frag = document.createDocumentFragment();
        const list = Array.isArray(parts) ? parts : [parts];
        for (const item of list) {
            if (typeof item === 'string') {
                frag.appendChild(document.createTextNode(item));
            } else if (item && item.strong) {
                const el = document.createElement('strong');
                el.textContent = item.strong;
                frag.appendChild(el);
            } else if (item && item.code) {
                const el = document.createElement('code');
                el.textContent = item.code;
                frag.appendChild(el);
            }
        }
        return frag;
    }

    function replaceContentWithParts(el, parts) {
        if (!el) return;
        el.replaceChildren(buildRichNodes(parts));
    }

    // =========================================================================
    // 8. STORAGE (LANGUAGE & LOCAL KHATA)
    // =========================================================================

    function loadLanguagePref() {
        try {
            const saved = localStorage.getItem(STORAGE_KEY_LANG);
            if (saved === 'hi' || saved === 'hinglish' || saved === 'en') {
                return saved;
            }
        } catch (_) {
            // Ignore storage errors in private contexts
        }
        return 'hi';
    }

    function saveLanguagePref(lang) {
        try {
            localStorage.setItem(STORAGE_KEY_LANG, lang);
        } catch (_) {
            // Ignore storage errors
        }
    }

    function loadKhataFromStorage() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY_KHATA);
            if (!raw) return [];
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];
            return parsed.filter((item) => item && typeof item === 'object' && Number.isFinite(item.principal));
        } catch (_) {
            return [];
        }
    }

    function saveKhataToStorage(list) {
        try {
            localStorage.setItem(STORAGE_KEY_KHATA, JSON.stringify(list));
        } catch (_) {
            // Ignore storage quota errors cleanly
        }
    }

    // =========================================================================
    // 9. LOCALIZATION & STATIC SEO CONTENT SYNC
    // =========================================================================

    function applyBelowFoldTranslations(lang) {
        // 1. Presets cards
        dom.presetCards.forEach((card) => {
            const p = Number(card.dataset.principal);
            const r = Number(card.dataset.rate);
            const rMode = card.dataset.rateMode || 'monthly';
            const months = Number(card.dataset.months);
            const type = card.dataset.type || 'simple';
            const method = card.dataset.method || 'desi30';

            const t = I18N[lang];
            const rateLabel = rMode === 'annual' ? t.presetAnnual(r) : t.presetSaikda(r);
            const durLabel = t.presetDurationMonths(months);
            const typeLabel = type === 'compound' ? t.typePillCompound : t.typePillSimple;
            const extraMethod = method === 'exact' ? ` • ${t.methodPillExact}` : '';

            // Exact preset calculation for preview result
            let interest = 0;
            if (type === 'compound') {
                const fullYears = Math.floor(months / 12);
                const remM = months % 12;
                let cur = p;
                const ann = rMode === 'monthly' ? (r * 12) / 100 : r / 100;
                const mo = rMode === 'monthly' ? r / 100 : (r / 12) / 100;
                for (let i = 0; i < fullYears; i += 1) cur *= 1 + ann;
                cur += cur * mo * remM;
                interest = cur - p;
            } else {
                const mo = rMode === 'monthly' ? r / 100 : (r / 12) / 100;
                interest = p * mo * months;
            }

            const metaEl = card.querySelector('.preset-meta');
            const resEl = card.querySelector('.preset-result');
            if (metaEl) metaEl.textContent = `${rateLabel} • ${durLabel} • ${typeLabel}${extraMethod}`;
            if (resEl) resEl.textContent = `${t.presetInterestPrefix} ${formatINR(interest, 0)}`;
        });

        // 2. Rate Chart, Formula Guide, Worked Example, FAQ
        const st = SECTION_TRANSLATIONS[lang];
        if (!st) return;

        // Rate Chart
        const rH = dom.rateChartSection?.querySelector('#rateChartHeading');
        const rD = dom.rateChartSection?.querySelector('.section-desc');
        if (rH) rH.textContent = st.rateChartHeading;
        if (rD) rD.textContent = st.rateChartDesc;
        const ths = dom.rateChartSection?.querySelectorAll('thead th');
        ths?.forEach((th, idx) => {
            const spec = st.rateHeaders[idx];
            if (!spec) return;
            if (typeof spec === 'string') {
                th.textContent = spec;
            } else {
                const frag = document.createDocumentFragment();
                frag.appendChild(document.createTextNode(spec.top));
                frag.appendChild(document.createElement('br'));
                const span = document.createElement('span');
                span.className = 'th-sub';
                span.textContent = spec.sub;
                frag.appendChild(span);
                th.replaceChildren(frag);
            }
        });
        dom.rateChartSection?.querySelectorAll('tbody th').forEach((th, idx) => {
            if (st.rateRowLabels[idx]) th.textContent = st.rateRowLabels[idx];
        });

        // Formula Guide
        const gH = dom.formulaGuideSection?.querySelector('#formulaGuideHeading');
        const gD = dom.formulaGuideSection?.querySelector('.section-desc');
        if (gH) gH.textContent = st.formulaGuideHeading;
        if (gD) gD.textContent = st.formulaGuideDesc;

        const cards = dom.formulaGuideSection?.querySelectorAll('.guide-card');
        if (cards && cards[0]) {
            const c1 = cards[0];
            const h3 = c1.querySelector('h3');
            const p = c1.querySelector('p');
            const lis = c1.querySelectorAll('.guide-steps li');
            const fbox = c1.querySelector('.formula-box');
            if (h3) h3.textContent = st.guideCard1Title;
            if (p) replaceContentWithParts(p, st.guideCard1Intro);
            lis.forEach((li, i) => {
                if (st.guideCard1Steps[i]) replaceContentWithParts(li, st.guideCard1Steps[i]);
            });
            if (fbox) fbox.textContent = st.guideCard1Formula;
        }
        if (cards && cards[1]) {
            const c2 = cards[1];
            const h3 = c2.querySelector('h3');
            const p = c2.querySelector('p');
            const lis = c2.querySelectorAll('.guide-list li');
            const fbox = c2.querySelector('.formula-box');
            if (h3) h3.textContent = st.guideCard2Title;
            if (p) p.textContent = st.guideCard2Intro;
            lis.forEach((li, i) => {
                if (st.guideCard2List[i]) li.textContent = st.guideCard2List[i];
            });
            if (fbox) fbox.textContent = st.guideCard2Formula;
        }

        const workedCard = dom.formulaGuideSection?.querySelector('.worked-example-card');
        if (workedCard) {
            const wh3 = workedCard.querySelector('h3');
            const blocks = workedCard.querySelectorAll('.example-block');
            if (wh3) wh3.textContent = st.exampleTitle;
            if (blocks[0]) {
                const h4 = blocks[0].querySelector('h4');
                if (h4) h4.textContent = st.exampleBlock1Title;
                blocks[0].querySelectorAll('li').forEach((li, i) => {
                    if (st.exampleBlock1List[i]) replaceContentWithParts(li, st.exampleBlock1List[i]);
                });
            }
            if (blocks[1]) {
                const h4 = blocks[1].querySelector('h4');
                if (h4) h4.textContent = st.exampleBlock2Title;
                blocks[1].querySelectorAll('li').forEach((li, i) => {
                    if (st.exampleBlock2List[i]) replaceContentWithParts(li, st.exampleBlock2List[i]);
                });
            }
        }

        // FAQ
        const fH = dom.faqSection?.querySelector('#faqHeading');
        const fD = dom.faqSection?.querySelector('.section-desc');
        if (fH) fH.textContent = st.faqHeading;
        if (fD) fD.textContent = st.faqDesc;
        dom.faqSection?.querySelectorAll('.faq-item').forEach((item, idx) => {
            const faq = st.faqs[idx];
            if (!faq) return;
            const sum = item.querySelector('summary');
            const p = item.querySelector('.faq-body p');
            if (sum) sum.textContent = faq.q;
            if (p) replaceContentWithParts(p, faq.a);
        });
    }

    function syncRouteLinks() {
        if (window.location.protocol === 'file:') return;
        document.querySelectorAll('[data-route]').forEach((el) => {
            const route = el.dataset.route ?? '';
            el.setAttribute('href', `${siteBasePath}${route}`);
        });
    }

    function applyTranslations(syncBelowFold = true) {
        const t = I18N[state.lang];
        document.documentElement.lang = t.htmlLang;
        document.title = t.pageTitle;

        dom.langBtns.forEach((btn) => {
            const active = btn.dataset.lang === state.lang;
            btn.classList.toggle('is-active', active);
            if (active) {
                btn.setAttribute('aria-current', 'page');
            } else {
                btn.removeAttribute('aria-current');
            }
        });
        syncRouteLinks();

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            if (key === 'khataEmptyMsg') {
                el.replaceChildren(
                    document.createTextNode(t.khataEmptyBefore),
                    (() => {
                        const s = document.createElement('strong');
                        s.textContent = t.khataEmptyStrong;
                        return s;
                    })(),
                    document.createTextNode(t.khataEmptyAfter)
                );
                return;
            }
            if (key === 'rateSuffixMonthly' || key === 'rateSuffixAnnual') {
                el.textContent = state.rateMode === 'annual' ? t.rateSuffixAnnual : t.rateSuffixMonthly;
                return;
            }
            if (Object.hasOwn(t, key) && typeof t[key] === 'string') {
                el.textContent = t[key];
            }
        });

        if (dom.khataNoteInput) dom.khataNoteInput.placeholder = t.khataNotePlaceholder;
        if (dom.footerBrand) dom.footerBrand.textContent = t.footerBrand;
        if (dom.principalChipRow) dom.principalChipRow.setAttribute('aria-label', t.chipRowPrincipalAria);
        if (dom.rateModeToggle) dom.rateModeToggle.setAttribute('aria-label', t.rateModeAria);
        if (dom.rateChipRow) dom.rateChipRow.setAttribute('aria-label', t.rateChipRowAria);
        if (dom.parchiAside) dom.parchiAside.setAttribute('aria-label', t.parchiAsideAria);

        // Update part-payment rows labels if any exist
        renderPartPaymentRows();

        // Update hints, rate chips, dynamic texts, below-the-fold sections & Khata
        updateRateModeUI(false);
        updateMethodTypeHints();
        if (syncBelowFold) {
            applyBelowFoldTranslations(state.lang);
        }
        renderKhataList();
        recalculateAndRender();
    }

    // =========================================================================
    // 10. UI SYNC HELPERS (CHIPS, RATE MODE, PART-PAYMENTS)
    // =========================================================================

    function updatePrincipalChipsUI() {
        const val = parseFormattedNumber(dom.principalInput.value);
        dom.principalChips.forEach((chip) => {
            const amt = Number(chip.dataset.amount);
            chip.classList.toggle('is-selected', val !== null && Math.abs(val - amt) < 0.001);
        });
    }

    function renderRateChips() {
        const chips = state.rateMode === 'annual' ? RATE_CHIPS_ANNUAL : RATE_CHIPS_MONTHLY;
        const currentRate = parseFormattedNumber(dom.rateInput.value);
        const frag = document.createDocumentFragment();

        chips.forEach((r) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'quick-chip';
            btn.dataset.rate = String(r);
            btn.textContent = state.rateMode === 'annual' ? `${r}%` : `₹${r}`;
            if (currentRate !== null && Math.abs(currentRate - r) < 0.0001) {
                btn.classList.add('is-selected');
            }
            frag.appendChild(btn);
        });

        dom.rateChipRow.replaceChildren(frag);
    }

    function updateRateChipsSelection() {
        const currentRate = parseFormattedNumber(dom.rateInput.value);
        dom.rateChipRow.querySelectorAll('.quick-chip').forEach((chip) => {
            const r = Number(chip.dataset.rate);
            chip.classList.toggle('is-selected', currentRate !== null && Math.abs(currentRate - r) < 0.0001);
        });
    }

    function updateRateModeUI(convertValue = false) {
        const t = I18N[state.lang];
        if (convertValue) {
            const current = parseFormattedNumber(dom.rateInput.value);
            if (current !== null && current >= 0) {
                const converted = state.rateMode === 'annual'
                    ? Number((current * 12).toFixed(4))
                    : Number((current / 12).toFixed(4));
                state.rate = converted;
                dom.rateInput.value = String(converted);
            }
        }

        dom.rateModeBtns.forEach((btn) => {
            const active = btn.dataset.rateMode === state.rateMode;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });

        if (state.rateMode === 'annual') {
            dom.ratePrefix.hidden = true;
            dom.rateSuffix.textContent = t.rateSuffixAnnual;
        } else {
            dom.ratePrefix.hidden = false;
            dom.rateSuffix.textContent = t.rateSuffixMonthly;
        }

        renderRateChips();
        updateRateEquivalentHint();
    }

    function updateRateEquivalentHint() {
        const t = I18N[state.lang];
        const r = parseFormattedNumber(dom.rateInput.value);
        if (r === null || r < 0) {
            dom.rateEquivalent.textContent = '';
            return;
        }
        if (state.rateMode === 'monthly') {
            const annual = formatNumberIN(r * 12, 2);
            const monthly = formatNumberIN(r, 2);
            dom.rateEquivalent.textContent = t.rateEquivMonthly(monthly, annual);
        } else {
            const monthly = formatNumberIN(r / 12, 2);
            const annual = formatNumberIN(r, 2);
            dom.rateEquivalent.textContent = t.rateEquivAnnual(annual, monthly);
        }
    }

    function updateMethodTypeHints() {
        const t = I18N[state.lang];
        dom.methodBtns.forEach((btn) => {
            const active = btn.dataset.method === state.method;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        dom.methodHint.textContent = state.method === 'exact' ? t.methodHintExact : t.methodHintDesi;

        dom.typeBtns.forEach((btn) => {
            const active = btn.dataset.type === state.interestType;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        dom.typeHint.textContent = state.interestType === 'compound' ? t.typeHintCompound : t.typeHintSimple;
    }

    function setPartPayExpanded(expanded) {
        dom.togglePartPayBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        dom.partPayPanel.hidden = !expanded;
    }

    function updatePartPayBadge() {
        const activeCount = state.partPayments.filter((p) =>
            parseIsoDate(p.date) &&
            p.date >= state.startDate &&
            p.date <= state.endDate &&
            Number.isFinite(p.amount) &&
            p.amount > 0
        ).length;

        dom.partPayCountBadge.textContent = String(activeCount);
        dom.partPayCountBadge.hidden = activeCount === 0;
        dom.clearPartPayBtn.hidden = state.partPayments.length === 0;
    }

    function validatePartPayItem(item) {
        const t = I18N[state.lang];
        const validDates = Boolean(parseIsoDate(state.startDate) && parseIsoDate(state.endDate) && state.endDate >= state.startDate);
        const dateMissing = !parseIsoDate(item.date);
        const dateOutOfRange = !dateMissing && validDates && (item.date < state.startDate || item.date > state.endDate);
        const amountInvalid = item.rawAmount.trim() !== '' && (!Number.isFinite(item.amount) || item.amount <= 0);

        const warnings = [];
        if (dateOutOfRange || (item.touchedDate && dateMissing)) {
            warnings.push(t.errPartPayDate);
        }
        if (amountInvalid || (item.touchedAmount && item.rawAmount.trim() === '')) {
            warnings.push(t.errPartPayAmount);
        }

        return {
            dateInvalid: Boolean(dateOutOfRange || (item.touchedDate && dateMissing)),
            amountInvalid: Boolean(amountInvalid || (item.touchedAmount && item.rawAmount.trim() === '')),
            warningText: warnings.join(' ')
        };
    }

    function renderPartPaymentRows() {
        const t = I18N[state.lang];
        const frag = document.createDocumentFragment();

        state.partPayments.forEach((item, index) => {
            const num = index + 1;
            const row = document.createElement('div');
            row.className = 'part-pay-row';
            row.dataset.id = String(item.id);

            const dateLabel = document.createElement('label');
            dateLabel.className = 'visually-hidden';
            dateLabel.htmlFor = `pp-date-${item.id}`;
            dateLabel.textContent = t.partPayDateLabel(num);

            const dateInput = document.createElement('input');
            dateInput.type = 'date';
            dateInput.id = `pp-date-${item.id}`;
            dateInput.className = 'part-pay-date';
            dateInput.value = item.date;
            if (parseIsoDate(state.startDate)) dateInput.min = state.startDate;
            if (parseIsoDate(state.endDate)) dateInput.max = state.endDate;

            const amtWrap = document.createElement('div');
            amtWrap.className = 'part-pay-amount-wrap';

            const amtPrefix = document.createElement('span');
            amtPrefix.setAttribute('aria-hidden', 'true');
            amtPrefix.textContent = '₹';

            const amtLabel = document.createElement('label');
            amtLabel.className = 'visually-hidden';
            amtLabel.htmlFor = `pp-amt-${item.id}`;
            amtLabel.textContent = t.partPayAmountLabel(num);

            const amtInput = document.createElement('input');
            amtInput.type = 'text';
            amtInput.id = `pp-amt-${item.id}`;
            amtInput.className = 'part-pay-amount';
            amtInput.inputMode = 'decimal';
            amtInput.autocomplete = 'off';
            amtInput.placeholder = '5,000';
            amtInput.value = item.rawAmount;

            amtWrap.append(amtPrefix, amtLabel, amtInput);

            const removeBtn = document.createElement('button');
            removeBtn.type = 'button';
            removeBtn.className = 'part-pay-remove-btn';
            removeBtn.setAttribute('aria-label', t.partPayRemoveAria(num));
            removeBtn.innerHTML = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;

            const warnEl = document.createElement('p');
            warnEl.className = 'part-pay-row-warn';
            warnEl.id = `pp-warn-${item.id}`;

            const status = validatePartPayItem(item);
            dateInput.setAttribute('aria-invalid', status.dateInvalid ? 'true' : 'false');
            amtInput.setAttribute('aria-invalid', status.amountInvalid ? 'true' : 'false');
            if (status.warningText) {
                warnEl.textContent = status.warningText;
                warnEl.hidden = false;
                if (status.dateInvalid) dateInput.setAttribute('aria-describedby', warnEl.id);
                if (status.amountInvalid) amtInput.setAttribute('aria-describedby', warnEl.id);
            } else {
                warnEl.hidden = true;
            }

            row.append(dateLabel, dateInput, amtWrap, removeBtn, warnEl);
            frag.appendChild(row);
        });

        dom.partPayList.replaceChildren(frag);
        updatePartPayBadge();
    }

    function updatePartPayRowValidationUI(row, item) {
        if (!row || !item) return;
        const dateInput = row.querySelector('.part-pay-date');
        const amtInput = row.querySelector('.part-pay-amount');
        const warnEl = row.querySelector('.part-pay-row-warn');
        if (!dateInput || !amtInput || !warnEl) return;

        if (parseIsoDate(state.startDate)) dateInput.min = state.startDate;
        if (parseIsoDate(state.endDate)) dateInput.max = state.endDate;

        const status = validatePartPayItem(item);
        dateInput.setAttribute('aria-invalid', status.dateInvalid ? 'true' : 'false');
        amtInput.setAttribute('aria-invalid', status.amountInvalid ? 'true' : 'false');

        if (status.warningText) {
            warnEl.textContent = status.warningText;
            warnEl.hidden = false;
            if (status.dateInvalid) dateInput.setAttribute('aria-describedby', warnEl.id);
            else dateInput.removeAttribute('aria-describedby');
            if (status.amountInvalid) amtInput.setAttribute('aria-describedby', warnEl.id);
            else amtInput.removeAttribute('aria-describedby');
        } else {
            warnEl.textContent = '';
            warnEl.hidden = true;
            dateInput.removeAttribute('aria-describedby');
            amtInput.removeAttribute('aria-describedby');
        }
        updatePartPayBadge();
    }

    function updateAllPartPayRowsValidationUI() {
        dom.partPayList.querySelectorAll('.part-pay-row').forEach((row) => {
            const item = state.partPayments.find((p) => String(p.id) === row.dataset.id);
            if (item) updatePartPayRowValidationUI(row, item);
        });
    }

    function addPartPaymentRow(dateVal = '', amountVal = null, focusField = true) {
        const defaultDate = dateVal || (
            parseIsoDate(state.startDate) && parseIsoDate(state.endDate) && state.endDate >= state.startDate
                ? midpointIso(state.startDate, state.endDate)
                : getTodayIso()
        );
        const item = {
            id: nextPartPayId++,
            date: defaultDate,
            amount: amountVal !== null ? amountVal : 0,
            rawAmount: amountVal !== null && amountVal > 0 ? formatNumberIN(amountVal, 2) : '',
            touchedDate: false,
            touchedAmount: false
        };
        state.partPayments.push(item);
        setPartPayExpanded(true);
        renderPartPaymentRows();
        if (focusField) {
            const el = document.getElementById(`pp-amt-${item.id}`);
            if (el) el.focus();
        }
    }

    // =========================================================================
    // 11. VALIDATION & LIVE PARCHI RENDERING
    // =========================================================================

    function validateAllInputs(showErrorsOnEmpty = false, announce = false) {
        const t = I18N[state.lang];
        let valid = true;

        // Principal
        const pVal = parseFormattedNumber(dom.principalInput.value);
        if (pVal === null || pVal <= 0) {
            valid = false;
            if (showErrorsOnEmpty) {
                showFieldError(dom.principalInput, dom.principalError, t.errPrincipal, announce);
            }
        } else {
            state.principal = pVal;
            clearFieldError(dom.principalInput, dom.principalError);
        }

        // Rate
        const rVal = parseFormattedNumber(dom.rateInput.value);
        if (rVal === null || rVal < 0 || rVal > 1000) {
            valid = false;
            if (showErrorsOnEmpty) {
                showFieldError(dom.rateInput, dom.rateError, t.errRate, announce);
            }
        } else {
            state.rate = rVal;
            clearFieldError(dom.rateInput, dom.rateError);
        }

        // Dates
        const sParsed = parseIsoDate(dom.startDate.value);
        const eParsed = parseIsoDate(dom.endDate.value);
        if (!sParsed || !eParsed) {
            valid = false;
            if (showErrorsOnEmpty) {
                showFieldError([dom.startDate, dom.endDate], dom.dateError, t.errDateMissing, announce);
            }
        } else if (dom.endDate.value < dom.startDate.value) {
            valid = false;
            showFieldError([dom.startDate, dom.endDate], dom.dateError, t.errDateOrder, announce);
        } else {
            state.startDate = dom.startDate.value;
            state.endDate = dom.endDate.value;
            clearFieldError([dom.startDate, dom.endDate], dom.dateError);
        }

        return valid;
    }

    function renderInvalidParchiState() {
        const t = I18N[state.lang];
        state.lastResult = null;
        dom.resDateRange.textContent = '--';
        dom.resDurationBadge.textContent = '--';
        const methodText = state.method === 'exact' ? t.methodPillExact : t.methodPillDesi;
        const typeText = state.interestType === 'compound' ? t.typePillCompound : t.typePillSimple;
        dom.resMethodPill.textContent = `${methodText} • ${typeText}`;

        dom.resGrandTotal.textContent = '₹0';
        dom.resGrandTotalWords.textContent = '';
        dom.resPrincipal.textContent = '₹0';
        dom.resInterest.textContent = '+ ₹0';
        dom.resTotalPaidRow.hidden = true;
        dom.resRemPrincipalRow.hidden = true;
        dom.resPrincipalPct.textContent = '0%';
        dom.resInterestPct.textContent = '0%';
        dom.ratioPrincipal.style.width = '100%';
        dom.ratioInterest.style.width = '0%';
        dom.resDailyInterest.textContent = '₹0';
        dom.resMonthlyInterest.textContent = '₹0';
        dom.resAnnualRate.textContent = '0%';
        dom.compoundBreakdownWrap.hidden = true;
        dom.partPayBreakdownWrap.hidden = true;
    }

    function renderParchiResult(res) {
        const t = I18N[state.lang];
        state.lastResult = res;

        dom.resDateRange.textContent = `${formatDisplayDate(state.startDate, state.lang)} → ${formatDisplayDate(state.endDate, state.lang)}`;

        if (state.method === 'exact') {
            const desiTxt = formatDurationText(res.overallDesi, state.lang);
            dom.resDurationBadge.textContent = `${t.exactDaysLabel(res.overallExactDays)} (${desiTxt})`;
        } else {
            dom.resDurationBadge.textContent = formatDurationText(res.overallDesi, state.lang);
        }

        const methodText = state.method === 'exact' ? t.methodPillExact : t.methodPillDesi;
        const typeText = state.interestType === 'compound' ? t.typePillCompound : t.typePillSimple;
        dom.resMethodPill.textContent = `${methodText} • ${typeText}`;

        dom.resGrandTotal.textContent = formatINR(res.grandTotal, 2);
        dom.resGrandTotalWords.textContent = res.overpaidSurplus > 0
            ? `${numberToRupeesWords(res.grandTotal, state.lang)} (${t.overpaidSubnote(formatINR(res.overpaidSurplus, 2))})`
            : numberToRupeesWords(res.grandTotal, state.lang);

        dom.resPrincipal.textContent = formatINR(res.principal, 2);
        dom.resInterest.textContent = `+ ${formatINR(res.totalInterest, 2)}`;

        if (res.activePartPaymentCount > 0) {
            dom.resTotalPaidRow.hidden = false;
            dom.resRemPrincipalRow.hidden = false;
            dom.resTotalPaid.textContent = `- ${formatINR(res.totalPaid, 2)}`;
            dom.resRemainingPrincipal.textContent = formatINR(res.remainingPrincipal, 2);
        } else {
            dom.resTotalPaidRow.hidden = true;
            dom.resRemPrincipalRow.hidden = true;
        }

        // Ratio bar
        const denom = res.principal + res.totalInterest;
        let pPct = 100;
        let iPct = 0;
        if (denom > 0) {
            pPct = (res.principal / denom) * 100;
            iPct = (res.totalInterest / denom) * 100;
        }
        const pPctLabel = pPct.toFixed(1);
        const iPctLabel = iPct.toFixed(1);
        dom.resPrincipalPct.textContent = `${pPctLabel}%`;
        dom.resInterestPct.textContent = `${iPctLabel}%`;
        dom.ratioPrincipal.style.width = `${pPct}%`;
        dom.ratioInterest.style.width = `${iPct}%`;
        dom.ratioBar.setAttribute('aria-label', t.ratioBarAria(pPctLabel, iPctLabel));

        // Micro stats
        dom.resDailyInterest.textContent = formatINR(res.dailyInterest, 2);
        dom.resMonthlyInterest.textContent = formatINR(res.monthlyInterest, 2);
        dom.resAnnualRate.textContent = `${formatNumberIN(res.annualRate, 2)}%`;

        // Conditional tables
        if (res.partPayRows.length > 0) {
            dom.compoundBreakdownWrap.hidden = true;
            dom.partPayBreakdownWrap.hidden = false;

            const frag = document.createDocumentFragment();
            res.partPayRows.forEach((row) => {
                const tr = document.createElement('tr');

                const tdPeriod = document.createElement('td');
                tdPeriod.textContent = row.isFinal
                    ? `${formatCompactDate(row.fromIso, state.lang)} → ${formatCompactDate(row.toIso, state.lang)}`
                    : `${formatCompactDate(row.fromIso, state.lang)} → ${formatCompactDate(row.toIso, state.lang)}`;

                const tdOpen = document.createElement('td');
                tdOpen.className = 'num';
                tdOpen.textContent = formatINR(row.openingPrincipal, 2);

                const tdInt = document.createElement('td');
                tdInt.className = 'num val-amber';
                tdInt.textContent = `+${formatINR(row.accruedInterest, 2)}`;

                const tdPaid = document.createElement('td');
                tdPaid.className = 'num val-lime';
                tdPaid.textContent = row.isFinal ? '—' : `-${formatINR(row.paid, 2)}`;

                const tdRem = document.createElement('td');
                tdRem.className = 'num';
                tdRem.appendChild(document.createTextNode(formatINR(row.closingPrincipal, 2)));
                if (row.unpaidInterestAfter > 0.005) {
                    const sub = document.createElement('span');
                    sub.className = 'ledger-subnote';
                    sub.textContent = t.unpaidIntSubnote(formatINR(row.unpaidInterestAfter, 2));
                    tdRem.appendChild(sub);
                } else if (row.excessAfter > 0.005) {
                    const sub = document.createElement('span');
                    sub.className = 'ledger-subnote';
                    sub.textContent = t.overpaidSubnote(formatINR(row.excessAfter, 2));
                    tdRem.appendChild(sub);
                }

                tr.append(tdPeriod, tdOpen, tdInt, tdPaid, tdRem);
                frag.appendChild(tr);
            });
            dom.partPayTableBody.replaceChildren(frag);
        } else if (state.interestType === 'compound' && res.compoundRows.length > 0) {
            dom.partPayBreakdownWrap.hidden = true;
            dom.compoundBreakdownWrap.hidden = false;

            const frag = document.createDocumentFragment();
            res.compoundRows.forEach((row) => {
                const tr = document.createElement('tr');

                const tdPeriod = document.createElement('td');
                if (row.kind === 'year') {
                    tdPeriod.textContent = t.compYearLabel(row.index);
                } else if (row.kind === 'year-days') {
                    tdPeriod.textContent = t.compYearDaysLabel(row.index);
                } else if (row.kind === 'rem-days') {
                    tdPeriod.textContent = t.compRemLabel(t.exactDaysLabel(row.days));
                } else if (row.kind === 'short-days') {
                    tdPeriod.textContent = t.compShortLabel(t.exactDaysLabel(row.days));
                } else if (row.kind === 'rem') {
                    tdPeriod.textContent = t.compRemLabel(formatShortDurationText(row.months, row.days, state.lang));
                } else {
                    tdPeriod.textContent = t.compShortLabel(formatShortDurationText(row.months, row.days, state.lang));
                }

                const tdOpen = document.createElement('td');
                tdOpen.className = 'num';
                tdOpen.textContent = formatINR(row.opening, 2);

                const tdInt = document.createElement('td');
                tdInt.className = 'num val-amber';
                tdInt.textContent = `+${formatINR(row.interest, 2)}`;

                const tdClose = document.createElement('td');
                tdClose.className = 'num';
                tdClose.textContent = formatINR(row.closing, 2);

                tr.append(tdPeriod, tdOpen, tdInt, tdClose);
                frag.appendChild(tr);
            });
            dom.compoundTableBody.replaceChildren(frag);
        } else {
            dom.compoundBreakdownWrap.hidden = true;
            dom.partPayBreakdownWrap.hidden = true;
        }
    }

    function recalculateAndRender() {
        const pVal = parseFormattedNumber(dom.principalInput.value);
        dom.principalWords.textContent = pVal !== null && pVal >= 0
            ? numberToRupeesWords(pVal, state.lang)
            : '';

        updatePrincipalChipsUI();
        updateRateChipsSelection();
        updateRateEquivalentHint();
        updatePartPayBadge();

        const isValid = validateAllInputs(false, false);
        if (!isValid) {
            renderInvalidParchiState();
            return;
        }

        const result = calculateFullLedger({
            principal: state.principal,
            rate: state.rate,
            rateMode: state.rateMode,
            startDate: state.startDate,
            endDate: state.endDate,
            method: state.method,
            interestType: state.interestType,
            partPayments: state.partPayments
        });

        renderParchiResult(result);
    }

    function ensureValidForAction() {
        const t = I18N[state.lang];
        const valid = validateAllInputs(true, true);
        if (valid && state.lastResult) return true;

        showToast(t.toastFixError, true);
        const firstInvalid = dom.form.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return false;
    }

    // =========================================================================
    // 12. WHATSAPP SHARE, COPY TEXT & CANVAS PNG RECEIPT
    // =========================================================================

    function buildFormattedReceiptText(forWhatsApp = false) {
        const t = I18N[state.lang];
        const res = state.lastResult;
        if (!res) return '';

        const bold = (s) => (forWhatsApp ? `*${s}*` : s);
        const methodText = state.method === 'exact' ? t.methodPillExact : t.methodPillDesi;
        const typeText = state.interestType === 'compound' ? t.typePillCompound : t.typePillSimple;
        const durText = state.method === 'exact'
            ? `${t.exactDaysLabel(res.overallExactDays)} (${formatDurationText(res.overallDesi, state.lang)})`
            : formatDurationText(res.overallDesi, state.lang);

        const rateDesc = state.rateMode === 'monthly'
            ? `${t.presetSaikda(formatNumberIN(state.rate, 2))} (${formatNumberIN(res.annualRate, 2)}% ${t.rateModeAnnual})`
            : `${formatNumberIN(state.rate, 2)}% ${t.rateModeAnnual} (${t.presetSaikda(formatNumberIN(res.monthlyRate, 2))})`;

        const lines = [
            bold(t.shareHeader),
            '--------------------------------',
            `${t.sharePeriod}: ${formatDisplayDate(state.startDate, state.lang)} - ${formatDisplayDate(state.endDate, state.lang)}`,
            `${t.shareDuration}: ${durText}`,
            `${t.shareMethod}: ${methodText} • ${typeText}`,
            '',
            `${t.sharePrincipal}: ${formatINR(res.principal, 2)}`,
            `${t.shareRate}: ${rateDesc}`,
            `${t.shareInterest}: ${formatINR(res.totalInterest, 2)}`
        ];

        if (res.activePartPaymentCount > 0) {
            lines.push(`${t.sharePaid}: -${formatINR(res.totalPaid, 2)}`);
            lines.push(`${t.shareRemPrincipal}: ${formatINR(res.remainingPrincipal, 2)}`);
        }

        lines.push('--------------------------------');
        lines.push(bold(`${t.shareGrandTotal}: ${formatINR(res.grandTotal, 2)}`));
        lines.push(`(${numberToRupeesWords(res.grandTotal, state.lang)})`);
        lines.push(`${t.shareDaily}: ${formatINR(res.dailyInterest, 2)}`);

        if (res.partPayRows.length > 0) {
            lines.push('');
            lines.push(t.sharePartPayHeading);
            res.partPayRows.forEach((row) => {
                const segRange = `${formatCompactDate(row.fromIso, state.lang)} -> ${formatCompactDate(row.toIso, state.lang)}`;
                if (row.isFinal) {
                    lines.push(`• ${segRange}: +${formatINR(row.accruedInterest, 2)} (${t.colNextBal}: ${formatINR(row.closingPrincipal, 2)})`);
                } else {
                    lines.push(`• ${segRange}: +${formatINR(row.accruedInterest, 2)} | ${t.colPaid}: ${formatINR(row.paid, 2)} -> ${formatINR(row.closingPrincipal, 2)}`);
                }
            });
        }

        return lines.join('\n');
    }

    function wrapCanvasLines(ctx, text, maxWidth) {
        if (!text) return [];
        const words = text.split(/\s+/);
        const lines = [];
        let current = '';

        for (const word of words) {
            const candidate = current ? `${current} ${word}` : word;
            if (ctx.measureText(candidate).width <= maxWidth) {
                current = candidate;
            } else {
                if (current) lines.push(current);
                current = word;
            }
        }
        if (current) lines.push(current);
        return lines;
    }

    function drawRoundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    }

    function drawDashedDivider(ctx, x1, x2, y) {
        ctx.save();
        ctx.strokeStyle = '#D4CBB9';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([7, 5]);
        ctx.beginPath();
        ctx.moveTo(x1, y);
        ctx.lineTo(x2, y);
        ctx.stroke();
        ctx.restore();
    }

    async function downloadParchiPng() {
        if (!ensureValidForAction()) return;
        const t = I18N[state.lang];
        const res = state.lastResult;

        try {
            if (document.fonts?.ready) {
                await Promise.race([
                    document.fonts.ready,
                    new Promise((resolve) => setTimeout(resolve, 1000))
                ]);
            }

            const fontStack = "'Plus Jakarta Sans', 'Noto Sans Devanagari', system-ui, sans-serif";
            const W = 900;
            const padX = 48;
            const innerX = 80;
            const innerW = W - innerX * 2;

            // Measure wrapped words height before finalizing canvas height
            const measureCanvas = document.createElement('canvas');
            const mCtx = measureCanvas.getContext('2d');
            mCtx.font = `500 20px ${fontStack}`;
            const wordsStr = res.overpaidSurplus > 0
                ? `${numberToRupeesWords(res.grandTotal, state.lang)} (${t.overpaidSubnote(formatINR(res.overpaidSurplus, 2))})`
                : numberToRupeesWords(res.grandTotal, state.lang);
            const wordLines = wrapCanvasLines(mCtx, wordsStr, innerW);

            const summaryRowCount = res.activePartPaymentCount > 0 ? 5 : 3;
            const summaryBoxH = 24 + summaryRowCount * 40 + 16;

            const hasPartRows = res.partPayRows.length > 0;
            const hasCompRows = !hasPartRows && state.interestType === 'compound' && res.compoundRows.length > 0;
            const tableRows = hasPartRows
                ? res.partPayRows.slice(0, 12)
                : hasCompRows
                    ? res.compoundRows.slice(0, 12)
                    : [];
            const tableSectionH = tableRows.length > 0 ? 52 + 38 + tableRows.length * 36 + 20 : 0;

            const H = 40 + 115 + 32 + 92 + wordLines.length * 28 + 26 + summaryBoxH + 20 + 84 + tableSectionH + 90;

            const canvas = document.createElement('canvas');
            const scale = 2;
            canvas.width = W * scale;
            canvas.height = H * scale;
            const ctx = canvas.getContext('2d');
            ctx.scale(scale, scale);

            // Outer Soft Off-White Canvas
            ctx.fillStyle = '#F4F5F7';
            ctx.fillRect(0, 0, W, H);

            // Crisp White FinTech Card
            const cardX = padX;
            const cardY = 28;
            const cardW = W - padX * 2;
            const cardH = H - 56;

            ctx.fillStyle = '#FFFFFF';
            drawRoundRect(ctx, cardX, cardY, cardW, cardH, 20);
            ctx.fill();
            ctx.strokeStyle = '#ECEEF2';
            ctx.lineWidth = 2;
            ctx.stroke();

            // Top Fresh Lime Accent Stripe (clipped inside top radius)
            ctx.save();
            drawRoundRect(ctx, cardX, cardY, cardW, cardH, 20);
            ctx.clip();
            ctx.fillStyle = '#8CC63F';
            ctx.fillRect(cardX, cardY, cardW, 10);
            ctx.restore();

            let y = cardY + 46;

            // Header Left
            ctx.fillStyle = '#4A7512';
            ctx.font = `700 15px ${fontStack}`;
            ctx.textAlign = 'left';
            ctx.fillText(t.parchiKicker.toUpperCase(), innerX, y);

            ctx.fillStyle = '#5B6370';
            ctx.font = `600 18px ${fontStack}`;
            ctx.fillText(
                `${formatDisplayDate(state.startDate, state.lang)}  →  ${formatDisplayDate(state.endDate, state.lang)}`,
                innerX,
                y + 30
            );

            // Header Right: Duration Pill
            const durText = state.method === 'exact'
                ? `${t.exactDaysLabel(res.overallExactDays)}`
                : formatDurationText(res.overallDesi, state.lang);
            ctx.font = `700 16px ${fontStack}`;
            const pillTextW = ctx.measureText(durText).width;
            const pillW = Math.min(340, pillTextW + 28);
            const pillH = 34;
            const pillX = innerX + innerW - pillW;
            const pillY = y - 16;

            ctx.fillStyle = '#F0F8E4';
            drawRoundRect(ctx, pillX, pillY, pillW, pillH, 17);
            ctx.fill();
            ctx.strokeStyle = '#D5EBB5';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = '#4A7512';
            ctx.textAlign = 'center';
            ctx.fillText(durText, pillX + pillW / 2, pillY + 23);

            const methodText = state.method === 'exact' ? t.methodPillExact : t.methodPillDesi;
            const typeText = state.interestType === 'compound' ? t.typePillCompound : t.typePillSimple;
            ctx.fillStyle = '#6B7280';
            ctx.font = `500 14px ${fontStack}`;
            ctx.textAlign = 'right';
            ctx.fillText(`${methodText} • ${typeText}`, innerX + innerW, pillY + pillH + 22);

            y += 66;
            drawDashedDivider(ctx, innerX, innerX + innerW, y);
            y += 38;

            // Hero Total Payable
            ctx.textAlign = 'left';
            ctx.fillStyle = '#5B6370';
            ctx.font = `600 17px ${fontStack}`;
            ctx.fillText(t.totalPayableLabel, innerX, y);

            y += 52;
            ctx.fillStyle = '#111827';
            ctx.font = `700 50px ${fontStack}`;
            ctx.fillText(formatINR(res.grandTotal, 2), innerX, y);

            y += 30;
            ctx.fillStyle = '#4A7512';
            ctx.font = `600 20px ${fontStack}`;
            wordLines.forEach((line) => {
                ctx.fillText(line, innerX, y);
                y += 28;
            });

            y += 12;

            // Summary Box
            ctx.fillStyle = '#F7F8FA';
            drawRoundRect(ctx, innerX, y, innerW, summaryBoxH, 14);
            ctx.fill();
            ctx.strokeStyle = '#ECEEF2';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            const rateStr = state.rateMode === 'monthly'
                ? `${t.presetSaikda(formatNumberIN(state.rate, 2))} (${formatNumberIN(res.annualRate, 2)}%)`
                : `${formatNumberIN(state.rate, 2)}% p.a. (${t.presetSaikda(formatNumberIN(res.monthlyRate, 2))})`;

            const summaryRows = [
                { label: t.resPrincipalLabel, val: formatINR(res.principal, 2), color: '#111827' },
                { label: t.rateLabel, val: rateStr, color: '#111827' },
                { label: t.resInterestLabel, val: `+ ${formatINR(res.totalInterest, 2)}`, color: '#9C5609' }
            ];
            if (res.activePartPaymentCount > 0) {
                summaryRows.push({ label: t.resTotalPaidLabel, val: `- ${formatINR(res.totalPaid, 2)}`, color: '#4A7512' });
                summaryRows.push({ label: t.resRemPrincipalLabel, val: formatINR(res.remainingPrincipal, 2), color: '#111827' });
            }

            let ry = y + 36;
            summaryRows.forEach((sr) => {
                ctx.textAlign = 'left';
                ctx.fillStyle = '#5B6370';
                ctx.font = `500 18px ${fontStack}`;
                ctx.fillText(sr.label, innerX + 20, ry);

                ctx.textAlign = 'right';
                ctx.fillStyle = sr.color;
                ctx.font = `700 19px ${fontStack}`;
                ctx.fillText(sr.val, innerX + innerW - 20, ry);
                ry += 40;
            });

            y += summaryBoxH + 20;

            // Micro stats row (3 boxes)
            const statGap = 12;
            const statW = (innerW - statGap * 2) / 3;
            const statH = 74;
            const stats = [
                { label: t.dailyInterestLabel, val: formatINR(res.dailyInterest, 2) },
                { label: t.monthlyInterestLabel, val: formatINR(res.monthlyInterest, 2) },
                { label: t.annualRateLabel, val: `${formatNumberIN(res.annualRate, 2)}%` }
            ];

            stats.forEach((st, idx) => {
                const sx = innerX + idx * (statW + statGap);
                ctx.fillStyle = '#F7F8FA';
                drawRoundRect(ctx, sx, y, statW, statH, 14);
                ctx.fill();
                ctx.strokeStyle = '#ECEEF2';
                ctx.lineWidth = 1;
                ctx.stroke();

                ctx.textAlign = 'center';
                ctx.fillStyle = '#5B6370';
                ctx.font = `500 14px ${fontStack}`;
                ctx.fillText(st.label, sx + statW / 2, y + 27);

                ctx.fillStyle = '#111827';
                ctx.font = `700 19px ${fontStack}`;
                ctx.fillText(st.val, sx + statW / 2, y + 54);
            });

            y += statH + 24;

            // Breakdown Table (if Compounding or Partial Payments)
            if (tableRows.length > 0) {
                ctx.textAlign = 'left';
                ctx.fillStyle = '#111827';
                ctx.font = `700 16px ${fontStack}`;
                ctx.fillText(hasPartRows ? t.partPayStatementTitle : t.compoundBreakdownTitle, innerX, y + 14);
                y += 32;

                // Header Bar
                ctx.fillStyle = '#F3F4F6';
                drawRoundRect(ctx, innerX, y, innerW, 36, 8);
                ctx.fill();
                ctx.fillStyle = '#5B6370';
                ctx.font = `700 14px ${fontStack}`;

                if (hasPartRows) {
                    const c1 = innerX + 12;
                    const c2 = innerX + 320;
                    const c3 = innerX + 460;
                    const c4 = innerX + 595;
                    const c5 = innerX + innerW - 12;
                    ctx.textAlign = 'left';
                    ctx.fillText(t.colDates, c1, y + 23);
                    ctx.textAlign = 'right';
                    ctx.fillText(t.colBal, c2, y + 23);
                    ctx.fillText(t.colAccrued, c3, y + 23);
                    ctx.fillText(t.colPaid, c4, y + 23);
                    ctx.fillText(t.colNextBal, c5, y + 23);

                    y += 38;
                    tableRows.forEach((row) => {
                        ctx.strokeStyle = '#ECEEF2';
                        ctx.beginPath();
                        ctx.moveTo(innerX, y + 34);
                        ctx.lineTo(innerX + innerW, y + 34);
                        ctx.stroke();

                        ctx.font = `500 14px ${fontStack}`;
                        ctx.fillStyle = '#111827';
                        ctx.textAlign = 'left';
                        ctx.fillText(`${formatCompactDate(row.fromIso, state.lang)} → ${formatCompactDate(row.toIso, state.lang)}`, c1, y + 22);

                        ctx.textAlign = 'right';
                        ctx.fillText(formatINR(row.openingPrincipal, 2), c2, y + 22);
                        ctx.fillStyle = '#9C5609';
                        ctx.fillText(`+${formatINR(row.accruedInterest, 2)}`, c3, y + 22);
                        ctx.fillStyle = '#4A7512';
                        ctx.fillText(row.isFinal ? '—' : `-${formatINR(row.paid, 2)}`, c4, y + 22);
                        ctx.fillStyle = '#111827';
                        ctx.font = `700 14px ${fontStack}`;
                        ctx.fillText(formatINR(row.closingPrincipal, 2), c5, y + 22);
                        y += 36;
                    });
                } else {
                    const c1 = innerX + 12;
                    const c2 = innerX + 380;
                    const c3 = innerX + 555;
                    const c4 = innerX + innerW - 12;
                    ctx.textAlign = 'left';
                    ctx.fillText(t.colPeriod, c1, y + 23);
                    ctx.textAlign = 'right';
                    ctx.fillText(t.colOpening, c2, y + 23);
                    ctx.fillText(t.colInterest, c3, y + 23);
                    ctx.fillText(t.colClosing, c4, y + 23);

                    y += 38;
                    tableRows.forEach((row) => {
                        ctx.strokeStyle = '#ECEEF2';
                        ctx.beginPath();
                        ctx.moveTo(innerX, y + 34);
                        ctx.lineTo(innerX + innerW, y + 34);
                        ctx.stroke();

                        let periodTxt = '';
                        if (row.kind === 'year') periodTxt = t.compYearLabel(row.index);
                        else if (row.kind === 'year-days') periodTxt = t.compYearDaysLabel(row.index);
                        else if (row.kind === 'rem-days') periodTxt = t.compRemLabel(t.exactDaysLabel(row.days));
                        else if (row.kind === 'short-days') periodTxt = t.compShortLabel(t.exactDaysLabel(row.days));
                        else if (row.kind === 'rem') periodTxt = t.compRemLabel(formatShortDurationText(row.months, row.days, state.lang));
                        else periodTxt = t.compShortLabel(formatShortDurationText(row.months, row.days, state.lang));

                        ctx.font = `500 14px ${fontStack}`;
                        ctx.fillStyle = '#111827';
                        ctx.textAlign = 'left';
                        ctx.fillText(periodTxt, c1, y + 22);

                        ctx.textAlign = 'right';
                        ctx.fillText(formatINR(row.opening, 2), c2, y + 22);
                        ctx.fillStyle = '#9C5609';
                        ctx.fillText(`+${formatINR(row.interest, 2)}`, c3, y + 22);
                        ctx.fillStyle = '#111827';
                        ctx.font = `700 14px ${fontStack}`;
                        ctx.fillText(formatINR(row.closing, 2), c4, y + 22);
                        y += 36;
                    });
                }
                y += 14;
            }

            // Footer
            drawDashedDivider(ctx, innerX, innerX + innerW, cardY + cardH - 56);
            ctx.fillStyle = '#6B7280';
            ctx.font = `500 14px ${fontStack}`;
            ctx.textAlign = 'left';
            ctx.fillText(t.receiptFooterNote, innerX, cardY + cardH - 26);

            ctx.textAlign = 'right';
            ctx.fillText(`${t.receiptGeneratedLabel} ${formatDisplayDate(getTodayIso(), state.lang)}`, innerX + innerW, cardY + cardH - 26);

            // Download trigger
            const filename = `byaj-parchi-${state.endDate || getTodayIso()}.png`;
            if (canvas.toBlob) {
                canvas.toBlob((blob) => {
                    if (!blob) {
                        showToast(t.toastPngFail, true);
                        return;
                    }
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = filename;
                    document.body.appendChild(link);
                    link.click();
                    link.remove();
                    setTimeout(() => URL.revokeObjectURL(url), 1000);
                    showToast(t.toastPngDone);
                }, 'image/png');
            } else {
                const link = document.createElement('a');
                link.href = canvas.toDataURL('image/png');
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                link.remove();
                showToast(t.toastPngDone);
            }
        } catch (_) {
            showToast(t.toastPngFail, true);
        }
    }

    async function copyReceiptText() {
        if (!ensureValidForAction()) return;
        const t = I18N[state.lang];
        const text = buildFormattedReceiptText(false);

        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(text);
                showToast(t.toastCopied);
                return;
            }
        } catch (_) {
            // Fall back to execCommand below
        }

        try {
            const ta = document.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            const ok = document.execCommand('copy');
            ta.remove();
            showToast(ok ? t.toastCopied : t.toastCopyFail, !ok);
        } catch (_) {
            showToast(t.toastCopyFail, true);
        }
    }

    function shareOnWhatsApp() {
        if (!ensureValidForAction()) return;
        const text = buildFormattedReceiptText(true);
        const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
        window.open(url, '_blank', 'noopener,noreferrer');
    }

    // =========================================================================
    // 13. LOCAL KHATA (SAVE, RENDER, LOAD TODAY, DELETE)
    // =========================================================================

    function renderKhataList() {
        const t = I18N[state.lang];
        const count = state.khata.length;
        dom.khataCountBadge.textContent = String(count);
        dom.khataCountBadge.hidden = count === 0;
        dom.khataEmptyState.hidden = count > 0;
        dom.clearAllKhataBtn.hidden = count === 0;

        if (count === 0) {
            dom.khataList.replaceChildren();
            return;
        }

        const frag = document.createDocumentFragment();
        state.khata.forEach((entry) => {
            const card = document.createElement('article');
            card.className = 'khata-card';

            const top = document.createElement('div');
            top.className = 'khata-top';

            const nameEl = document.createElement('h3');
            nameEl.className = 'khata-name';
            nameEl.textContent = entry.note || t.unnamedKhata;

            const savedEl = document.createElement('span');
            savedEl.className = 'khata-saved-date';
            savedEl.textContent = `${t.savedOnPrefix} ${formatCompactDate(entry.savedDate || getTodayIso(), state.lang)}`;

            top.append(nameEl, savedEl);

            const meta = document.createElement('div');
            meta.className = 'khata-meta';

            const chipPrincipal = document.createElement('span');
            chipPrincipal.className = 'khata-chip';
            chipPrincipal.textContent = formatINR(entry.principal, 2);

            const chipRate = document.createElement('span');
            chipRate.className = 'khata-chip';
            chipRate.textContent = entry.rateMode === 'annual'
                ? t.presetAnnual(formatNumberIN(entry.rate, 2))
                : t.presetSaikda(formatNumberIN(entry.rate, 2));

            const chipDates = document.createElement('span');
            chipDates.className = 'khata-chip';
            chipDates.textContent = `${formatCompactDate(entry.startDate, state.lang)} → ${formatCompactDate(entry.endDate, state.lang)}`;

            const chipMode = document.createElement('span');
            chipMode.className = 'khata-chip';
            chipMode.textContent = `${entry.method === 'exact' ? t.methodPillExact : t.methodPillDesi} • ${entry.interestType === 'compound' ? t.typePillCompound : t.typePillSimple}`;

            meta.append(chipPrincipal, chipRate, chipDates, chipMode);

            if (Array.isArray(entry.partPayments) && entry.partPayments.length > 0) {
                const chipPP = document.createElement('span');
                chipPP.className = 'khata-chip';
                chipPP.textContent = t.khataPartPayBadge(entry.partPayments.length);
                meta.appendChild(chipPP);
            }

            const amounts = document.createElement('div');
            amounts.className = 'khata-amounts';

            const totalEl = document.createElement('strong');
            totalEl.className = 'khata-amount';
            totalEl.textContent = formatINR(entry.grandTotal, 2);

            const intEl = document.createElement('span');
            intEl.className = 'khata-interest-sub';
            intEl.textContent = `${t.khataInterestPrefix} ${formatINR(entry.totalInterest, 2)}`;

            amounts.append(totalEl, intEl);

            const actions = document.createElement('div');
            actions.className = 'khata-card-actions';

            const loadBtn = document.createElement('button');
            loadBtn.type = 'button';
            loadBtn.className = 'khata-load-btn';
            loadBtn.dataset.action = 'load-khata';
            loadBtn.dataset.id = String(entry.id);
            loadBtn.textContent = t.loadTodayBtn;

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.className = 'khata-del-btn';
            delBtn.dataset.action = 'delete-khata';
            delBtn.dataset.id = String(entry.id);
            delBtn.textContent = t.deleteBtn;

            actions.append(loadBtn, delBtn);
            card.append(top, meta, amounts, actions);
            frag.appendChild(card);
        });

        dom.khataList.replaceChildren(frag);
    }

    function saveCurrentToKhata() {
        if (!ensureValidForAction()) return;
        const t = I18N[state.lang];
        const res = state.lastResult;
        const note = dom.khataNoteInput.value.trim();

        const validPPs = state.partPayments
            .filter((p) => parseIsoDate(p.date) && p.date >= state.startDate && p.date <= state.endDate && p.amount > 0)
            .map((p) => ({ date: p.date, amount: p.amount }));

        const entry = {
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            note,
            savedDate: getTodayIso(),
            principal: state.principal,
            rate: state.rate,
            rateMode: state.rateMode,
            startDate: state.startDate,
            endDate: state.endDate,
            method: state.method,
            interestType: state.interestType,
            partPayments: validPPs,
            grandTotal: round2(res.grandTotal),
            totalInterest: round2(res.totalInterest)
        };

        state.khata.unshift(entry);
        saveKhataToStorage(state.khata);
        renderKhataList();

        dom.khataNoteInput.value = '';
        dom.saveKhataBox.hidden = true;
        showToast(t.toastSaved);
    }

    function loadKhataEntryToday(entryId) {
        const entry = state.khata.find((item) => String(item.id) === String(entryId));
        if (!entry) return;
        const t = I18N[state.lang];

        const today = getTodayIso();
        state.principal = entry.principal;
        state.rate = entry.rate;
        state.rateMode = entry.rateMode === 'annual' ? 'annual' : 'monthly';
        state.startDate = entry.startDate;
        state.endDate = today >= entry.startDate ? today : entry.endDate;
        state.method = entry.method === 'exact' ? 'exact' : 'desi30';
        state.interestType = entry.interestType === 'compound' ? 'compound' : 'simple';
        state.partPayments = (entry.partPayments || []).map((p) => ({
            id: nextPartPayId++,
            date: p.date,
            amount: p.amount,
            rawAmount: formatNumberIN(p.amount, 2),
            touchedDate: false,
            touchedAmount: false
        }));

        syncControlsFromState();
        dom.saveKhataBox.hidden = true;
        document.getElementById('top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(t.toastLoaded);
    }

    function deleteKhataEntry(entryId) {
        const t = I18N[state.lang];
        state.khata = state.khata.filter((item) => String(item.id) !== String(entryId));
        saveKhataToStorage(state.khata);
        renderKhataList();
        showToast(t.toastDeleted);
    }

    // =========================================================================
    // 14. FULL FORM SYNC, PRESETS & RESET
    // =========================================================================

    function syncControlsFromState() {
        dom.principalInput.value = formatNumberIN(state.principal, 2);
        dom.rateInput.value = String(state.rate);
        dom.startDate.value = state.startDate;
        dom.endDate.value = state.endDate;

        clearFieldError(dom.principalInput, dom.principalError);
        clearFieldError(dom.rateInput, dom.rateError);
        clearFieldError([dom.startDate, dom.endDate], dom.dateError);

        setPartPayExpanded(state.partPayments.length > 0);
        renderPartPaymentRows();
        updateRateModeUI(false);
        updateMethodTypeHints();
        recalculateAndRender();
    }

    function resetCalculator() {
        const t = I18N[state.lang];
        const today = getTodayIso();
        state.principal = 50000;
        state.rate = 2;
        state.rateMode = 'monthly';
        state.startDate = subtractMonthsIso(today, 12);
        state.endDate = today;
        state.method = 'desi30';
        state.interestType = 'simple';
        state.partPayments = [];

        dom.saveKhataBox.hidden = true;
        dom.khataNoteInput.value = '';
        syncControlsFromState();
        showToast(t.toastReset);
    }

    function applyPreset(card) {
        const t = I18N[state.lang];
        const today = getTodayIso();
        const months = Number(card.dataset.months) || 12;

        state.principal = Number(card.dataset.principal) || 50000;
        state.rate = Number(card.dataset.rate) || 2;
        state.rateMode = card.dataset.rateMode === 'annual' ? 'annual' : 'monthly';
        state.endDate = today;
        state.startDate = subtractMonthsIso(today, months);
        state.method = card.dataset.method === 'exact' ? 'exact' : 'desi30';
        state.interestType = card.dataset.type === 'compound' ? 'compound' : 'simple';
        state.partPayments = [];

        dom.saveKhataBox.hidden = true;
        syncControlsFromState();
        document.getElementById('top')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        showToast(t.toastPreset);
    }

    // =========================================================================
    // 15. EVENT LISTENERS
    // =========================================================================

    function bindEvents() {
        dom.form.addEventListener('submit', (e) => e.preventDefault());

        // Language switcher (supports crawlable <a> routes + instant SPA switch)
        dom.langSwitcher.addEventListener('click', (e) => {
            const btn = e.target.closest('.lang-btn[data-lang]');
            if (!btn) return;
            if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
            if (window.location.protocol === 'file:') return;
            e.preventDefault();
            const nextLang = btn.dataset.lang;
            if (!nextLang || nextLang === state.lang || !I18N[nextLang]) return;
            clearTimeout(clearAllConfirmTimer);
            clearAllPending = false;
            state.lang = nextLang;
            saveLanguagePref(nextLang);
            applyTranslations(true);
            const route = btn.dataset.route ?? '';
            if (window.history && typeof window.history.replaceState === 'function') {
                try {
                    window.history.replaceState(null, '', `${siteBasePath}${route}`);
                    syncRouteLinks();
                } catch (_) {
                    // Ignore history restriction errors
                }
            }
        });

        // Header Khata jump
        dom.khataJumpBtn.addEventListener('click', () => {
            dom.khataSection?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });

        // Principal input with cursor-preserving Indian comma formatting
        dom.principalInput.addEventListener('input', () => {
            const input = dom.principalInput;
            const raw = input.value;
            const sel = input.selectionStart ?? raw.length;
            const meaningfulBefore = normalizeDigits(raw.slice(0, sel)).replace(/[^\d.]/g, '').length;

            const formatted = formatPrincipalTyping(raw);
            if (formatted !== raw) {
                input.value = formatted;
                let count = 0;
                let newPos = formatted.length;
                for (let i = 0; i < formatted.length; i += 1) {
                    if (/[\d.]/.test(formatted[i])) count += 1;
                    if (count >= meaningfulBefore) {
                        newPos = meaningfulBefore === 0 ? 0 : i + 1;
                        break;
                    }
                }
                if (meaningfulBefore === 0) newPos = 0;
                input.setSelectionRange(newPos, newPos);
            }

            const parsed = parseFormattedNumber(input.value);
            if (parsed !== null && parsed > 0) {
                clearFieldError(dom.principalInput, dom.principalError);
            }
            recalculateAndRender();
        });

        dom.principalInput.addEventListener('blur', () => {
            const parsed = parseFormattedNumber(dom.principalInput.value);
            if (parsed !== null && parsed > 0) {
                dom.principalInput.value = formatNumberIN(parsed, 2);
            }
            validateAllInputs(true, true);
            recalculateAndRender();
        });

        dom.principalChipRow.addEventListener('click', (e) => {
            const chip = e.target.closest('.quick-chip[data-amount]');
            if (!chip) return;
            const amt = Number(chip.dataset.amount);
            if (!Number.isFinite(amt)) return;
            state.principal = amt;
            dom.principalInput.value = formatNumberIN(amt, 2);
            clearFieldError(dom.principalInput, dom.principalError);
            recalculateAndRender();
        });

        // Rate mode & input
        dom.rateModeToggle.addEventListener('click', (e) => {
            const btn = e.target.closest('.mini-toggle-btn[data-rate-mode]');
            if (!btn) return;
            const nextMode = btn.dataset.rateMode;
            if (!nextMode || nextMode === state.rateMode) return;
            state.rateMode = nextMode;
            updateRateModeUI(true);
            recalculateAndRender();
        });

        dom.rateInput.addEventListener('input', () => {
            const rVal = parseFormattedNumber(dom.rateInput.value);
            if (rVal !== null && rVal >= 0 && rVal <= 1000) {
                clearFieldError(dom.rateInput, dom.rateError);
            }
            recalculateAndRender();
        });

        dom.rateInput.addEventListener('blur', () => {
            validateAllInputs(true, true);
            recalculateAndRender();
        });

        dom.rateChipRow.addEventListener('click', (e) => {
            const chip = e.target.closest('.quick-chip[data-rate]');
            if (!chip) return;
            const r = Number(chip.dataset.rate);
            if (!Number.isFinite(r)) return;
            state.rate = r;
            dom.rateInput.value = String(r);
            clearFieldError(dom.rateInput, dom.rateError);
            recalculateAndRender();
        });

        // Dates
        const onDateChange = () => {
            validateAllInputs(true, true);
            updateAllPartPayRowsValidationUI();
            recalculateAndRender();
        };
        dom.startDate.addEventListener('change', onDateChange);
        dom.endDate.addEventListener('change', onDateChange);

        dom.todayBtn.addEventListener('click', () => {
            const today = getTodayIso();
            dom.endDate.value = today;
            state.endDate = today;
            onDateChange();
        });

        // Calculation Method & Interest Type
        dom.methodBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const m = btn.dataset.method;
                if (!m || m === state.method) return;
                state.method = m;
                updateMethodTypeHints();
                recalculateAndRender();
            });
        });

        dom.typeBtns.forEach((btn) => {
            btn.addEventListener('click', () => {
                const tp = btn.dataset.type;
                if (!tp || tp === state.interestType) return;
                state.interestType = tp;
                updateMethodTypeHints();
                recalculateAndRender();
            });
        });

        // Reset
        dom.resetBtn.addEventListener('click', resetCalculator);

        // Partial Payments toggle & row controls
        dom.togglePartPayBtn.addEventListener('click', () => {
            const isOpen = dom.togglePartPayBtn.getAttribute('aria-expanded') === 'true';
            setPartPayExpanded(!isOpen);
            if (!isOpen && state.partPayments.length === 0) {
                addPartPaymentRow('', null, false);
            }
        });

        dom.addPartPayBtn.addEventListener('click', () => {
            addPartPaymentRow('', null, true);
            recalculateAndRender();
        });

        dom.clearPartPayBtn.addEventListener('click', () => {
            state.partPayments = [];
            renderPartPaymentRows();
            recalculateAndRender();
        });

        dom.partPayList.addEventListener('input', (e) => {
            const row = e.target.closest('.part-pay-row');
            if (!row) return;
            const item = state.partPayments.find((p) => String(p.id) === row.dataset.id);
            if (!item) return;

            if (e.target.classList.contains('part-pay-amount')) {
                const input = e.target;
                const raw = input.value;
                const sel = input.selectionStart ?? raw.length;
                const meaningfulBefore = normalizeDigits(raw.slice(0, sel)).replace(/[^\d.]/g, '').length;
                const formatted = formatPrincipalTyping(raw);

                if (formatted !== raw) {
                    input.value = formatted;
                    let count = 0;
                    let newPos = formatted.length;
                    for (let i = 0; i < formatted.length; i += 1) {
                        if (/[\d.]/.test(formatted[i])) count += 1;
                        if (count >= meaningfulBefore) {
                            newPos = meaningfulBefore === 0 ? 0 : i + 1;
                            break;
                        }
                    }
                    if (meaningfulBefore === 0) newPos = 0;
                    input.setSelectionRange(newPos, newPos);
                }

                item.rawAmount = input.value;
                const parsed = parseFormattedNumber(input.value);
                item.amount = parsed !== null ? parsed : 0;
                const warnEl = row.querySelector('.part-pay-row-warn');
                if (parsed !== null && parsed > 0) {
                    input.setAttribute('aria-invalid', 'false');
                    if (warnEl && item.date >= state.startDate && item.date <= state.endDate) {
                        warnEl.hidden = true;
                    }
                }
                recalculateAndRender();
            }
        });

        dom.partPayList.addEventListener('change', (e) => {
            const row = e.target.closest('.part-pay-row');
            if (!row) return;
            const item = state.partPayments.find((p) => String(p.id) === row.dataset.id);
            if (!item) return;

            if (e.target.classList.contains('part-pay-date')) {
                item.date = e.target.value;
                item.touchedDate = true;
                updatePartPayRowValidationUI(row, item);
                recalculateAndRender();
            }
        });

        dom.partPayList.addEventListener('focusout', (e) => {
            const row = e.target.closest('.part-pay-row');
            if (!row) return;
            const item = state.partPayments.find((p) => String(p.id) === row.dataset.id);
            if (!item) return;

            if (e.target.classList.contains('part-pay-amount')) {
                item.touchedAmount = true;
                if (item.amount > 0) {
                    item.rawAmount = formatNumberIN(item.amount, 2);
                    e.target.value = item.rawAmount;
                }
                updatePartPayRowValidationUI(row, item);
                recalculateAndRender();
            } else if (e.target.classList.contains('part-pay-date')) {
                item.touchedDate = true;
                updatePartPayRowValidationUI(row, item);
                recalculateAndRender();
            }
        });

        dom.partPayList.addEventListener('click', (e) => {
            const removeBtn = e.target.closest('.part-pay-remove-btn');
            if (!removeBtn) return;
            const row = removeBtn.closest('.part-pay-row');
            if (!row) return;
            state.partPayments = state.partPayments.filter((p) => String(p.id) !== row.dataset.id);
            renderPartPaymentRows();
            recalculateAndRender();
        });

        // Parchi Actions
        dom.whatsappBtn.addEventListener('click', shareOnWhatsApp);
        dom.downloadPngBtn.addEventListener('click', downloadParchiPng);
        dom.copyBtn.addEventListener('click', copyReceiptText);

        dom.saveKhataToggleBtn.addEventListener('click', () => {
            if (!ensureValidForAction()) return;
            const willShow = dom.saveKhataBox.hidden;
            dom.saveKhataBox.hidden = !willShow;
            if (willShow) {
                dom.khataNoteInput.focus();
            }
        });

        dom.cancelSaveKhataBtn.addEventListener('click', () => {
            dom.saveKhataBox.hidden = true;
            dom.saveKhataToggleBtn.focus();
        });

        dom.confirmSaveKhataBtn.addEventListener('click', saveCurrentToKhata);

        dom.khataNoteInput.addEventListener('keydown', (e) => {
            if (e.isComposing) return;
            if (e.key === 'Enter') {
                e.preventDefault();
                saveCurrentToKhata();
            } else if (e.key === 'Escape') {
                e.preventDefault();
                dom.saveKhataBox.hidden = true;
                dom.saveKhataToggleBtn.focus();
            }
        });

        // Saved Khata Actions (Event Delegation)
        dom.khataList.addEventListener('click', (e) => {
            const btn = e.target.closest('button[data-action]');
            if (!btn) return;
            const id = btn.dataset.id;
            if (btn.dataset.action === 'load-khata') {
                loadKhataEntryToday(id);
            } else if (btn.dataset.action === 'delete-khata') {
                deleteKhataEntry(id);
            }
        });

        dom.clearAllKhataBtn.addEventListener('click', () => {
            const t = I18N[state.lang];
            if (!clearAllPending) {
                clearAllPending = true;
                dom.clearAllKhataBtn.textContent = t.clearAllConfirmBtn;
                clearTimeout(clearAllConfirmTimer);
                clearAllConfirmTimer = setTimeout(() => {
                    clearAllPending = false;
                    dom.clearAllKhataBtn.textContent = I18N[state.lang].clearAllKhataBtn;
                }, 4000);
                return;
            }
            clearTimeout(clearAllConfirmTimer);
            clearAllPending = false;
            state.khata = [];
            saveKhataToStorage(state.khata);
            renderKhataList();
            dom.clearAllKhataBtn.textContent = t.clearAllKhataBtn;
            showToast(t.toastClearedAll);
        });

        // Interactive Presets
        dom.presetCards.forEach((card) => {
            card.addEventListener('click', () => applyPreset(card));
        });
    }

    // =========================================================================
    // 16. INITIALIZATION
    // =========================================================================

    function computeSiteBasePath(pageLang) {
        const rawPath = window.location.pathname.replace(/index\.html$/, '');
        if (pageLang === 'hinglish' || pageLang === 'en') {
            return rawPath.replace(new RegExp(`${pageLang}/$`), '');
        }
        return rawPath.endsWith('/') ? rawPath : `${rawPath}/`;
    }

    function registerOfflineServiceWorker() {
        if (!('serviceWorker' in navigator) || window.location.protocol === 'file:') return;
        const register = () => {
            navigator.serviceWorker.register(`${siteBasePath}sw.js`, { scope: siteBasePath }).catch(() => {
                // Non-fatal if browser blocks SW registration
            });
        };
        if (document.readyState === 'complete') {
            register();
        } else {
            window.addEventListener('load', register, { once: true });
        }
    }

    function init() {
        const pageLang = document.documentElement.dataset.pageLang;
        const hasValidPageLang = pageLang === 'hi' || pageLang === 'hinglish' || pageLang === 'en';
        siteBasePath = computeSiteBasePath(hasValidPageLang ? pageLang : 'hi');
        state.lang = hasValidPageLang ? pageLang : loadLanguagePref();
        state.khata = loadKhataFromStorage();

        dom.principalInput.value = formatNumberIN(state.principal, 2);
        dom.rateInput.value = String(state.rate);
        dom.startDate.value = state.startDate;
        dom.endDate.value = state.endDate;

        bindEvents();
        applyTranslations(false);
        registerOfflineServiceWorker();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
