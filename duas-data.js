(() => {
  'use strict';

  const DUA_CATEGORIES = [
    { id: 'daily', name: 'Daily Routines', subtitle: 'Wake, eat, home, sleep', icon: '☀️', gradient: 'linear-gradient(135deg, #2563EB, #1E40AF)' },
    { id: 'morning_evening', name: 'Morning & Evening', subtitle: 'Adhkar & protection', icon: '🌅', gradient: 'linear-gradient(135deg, #D97706, #B45309)' },
    { id: 'salah', name: 'Salah & Worship', subtitle: 'Masjid, Adhan, Prayer', icon: '🕌', gradient: 'linear-gradient(135deg, #059669, #065F46)' },
    { id: 'hardship', name: 'Hardship & Relief', subtitle: 'Anxiety, grief, ease', icon: '💜', gradient: 'linear-gradient(135deg, #7C3AED, #5B21B6)' },
    { id: 'travel', name: 'Travel', subtitle: 'Starting & returning', icon: '✈️', gradient: 'linear-gradient(135deg, #0891B2, #0E7490)' },
    { id: 'occasions', name: 'Special Occasions', subtitle: 'Iftar, Laylatul Qadr, Rain', icon: '🌙', gradient: 'linear-gradient(135deg, #E11D48, #9F1239)' }
  ];

  const DUAS_COLLECTION = [
    // ---- 1. DAILY ROUTINES ----
    {
      id: 'daily_wake',
      category: 'daily',
      title: 'Upon Waking Up',
      arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ',
      transliteration: 'Al-ḥamdu lillāhi alladhī aḥyānā baʿda mā amātanā wa ilayhi n-nushūr.',
      translation: 'All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.',
      source: 'Sahih al-Bukhari 6312',
      repeat: 1
    },
    {
      id: 'daily_eat_before',
      category: 'daily',
      title: 'Before Eating',
      arabic: 'بِسْمِ اللَّهِ',
      transliteration: 'Bismillāh. (If forgotten at start: Bismillāhi fī awwalihi wa ākhirih.)',
      translation: 'In the name of Allah. (If forgotten: In the name of Allah at its beginning and its end.)',
      source: 'Sunan Abi Dawud 3767 · Sahih',
      repeat: 1
    },
    {
      id: 'daily_eat_after',
      category: 'daily',
      title: 'After Eating',
      arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنِي هَذَا وَرَزَقَنِيهِ مِنْ غَيْرِ حَوْلٍ مِنِّي وَلَا قُوَّةٍ',
      transliteration: 'Al-ḥamdu lillāhi alladhī aṭʿamanī hādhā wa razaqanīhi min ghayri ḥawlin minnī wa lā quwwah.',
      translation: 'All praise is for Allah who fed me this and provided it for me without any might or power from myself.',
      source: 'Jamiʿ at-Tirmidhi 3458 · Hasan',
      repeat: 1
    },
    {
      id: 'daily_leave_home',
      category: 'daily',
      title: 'Leaving the Home',
      arabic: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
      transliteration: 'Bismillāh, tawakkaltu ʿala llāh, wa lā ḥawla wa lā quwwata illā billāh.',
      translation: 'In the name of Allah, I place my trust in Allah; there is no might nor power except through Allah.',
      source: 'Sunan Abi Dawud 5095 · Sahih',
      repeat: 1
    },
    {
      id: 'daily_sleep',
      category: 'daily',
      title: 'Before Sleeping',
      arabic: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا',
      transliteration: 'Bismika llāhumma amūtu wa aḥyā.',
      translation: 'In Your name, O Allah, I die and I live.',
      source: 'Sahih al-Bukhari 6324',
      repeat: 1
    },

    // ---- 2. MORNING & EVENING ADHKAR ----
    {
      id: 'me_kursi',
      category: 'morning_evening',
      title: 'Ayat al-Kursi (Protection Morning & Evening)',
      arabic: 'اللَّهُ لَا إِلَـٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ',
      transliteration: 'Allāhu lā ilāha illā huwa l-ḥayyu l-qayyūm, lā taʾkhudhuhu sinatun wa lā nawm, lahu mā fi s-samāwāti wa mā fi l-arḍ, man dha lladhī yashfaʿu ʿindahu illā bi-idhnih, yaʿlamu mā bayna aydīhim wa mā khalfahum, wa lā yuḥīṭūna bi-shayʾin min ʿilmihi illā bi-mā shāʾ, wasiʿa kursiyyuhu s-samāwāti wa l-arḍ, wa lā yaʾūduhu ḥifẓuhumā, wa huwa l-ʿaliyyu l-ʿaẓīm.',
      translation: 'God: there is no god but Him, the Ever Living, the Ever Watchful. Neither slumber nor sleep overtakes Him. All that is in the heavens and in the earth belongs to Him. Who is there that can intercede with Him except by His leave? He knows what is before them and what is behind them, but they do not comprehend any of His knowledge except what He wills. His throne extends over the heavens and the earth; it does not weary Him to preserve them both. He is the Most High, the Tremendous.',
      source: 'Quran 2:255 (Al-Baqarah) · Hisnul Muslim',
      repeat: 1
    },
    {
      id: 'me_sayyid_istighfar',
      category: 'morning_evening',
      title: 'Sayyidul Istighfar (Master Supplication for Forgiveness)',
      arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
      transliteration: 'Allāhumma anta rabbī lā ilāha illā ant, khalaqtanī wa ana ʿabduk, wa ana ʿalā ʿahdika wa waʿdika ma staṭaʿt, aʿūdhu bika min sharri mā ṣanaʿt, abūʾu laka bi-niʿmatika ʿalayy, wa abūʾu bi-dhanbī faghfir lī fa-innahu lā yaghfiru dh-dhunūba illā ant.',
      translation: 'O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide to Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for verily none can forgive sins except You.',
      source: 'Sahih al-Bukhari 6306',
      repeat: 1
    },
    {
      id: 'me_bismillah_protection',
      category: 'morning_evening',
      title: 'Protection From All Harm',
      arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
      transliteration: 'Bismillāhi alladhī lā yaḍurru maʿa smihi shayʾun fi l-arḍi wa lā fi s-samāʾi wa huwa s-samīʿu l-ʿalīm.',
      translation: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
      source: 'Sunan Abi Dawud 5088 · Sahih',
      repeat: 3
    },
    {
      id: 'me_raditu',
      category: 'morning_evening',
      title: 'Contentment With Allah, Islam & the Prophet ﷺ',
      arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
      transliteration: 'Raḍītu billāhi rabban, wa bil-islāmi dīnan, wa bi-Muḥammadin ṣalla llāhu ʿalayhi wa sallama nabiyyā.',
      translation: 'I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (peace and blessings be upon him) as my Prophet.',
      source: 'Sunan Abi Dawud 5072 · Sahih',
      repeat: 3
    },
    {
      id: 'me_subhanallah',
      category: 'morning_evening',
      title: 'Subḥānallāhi wa biḥamdih',
      arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
      transliteration: 'Subḥānallāhi wa biḥamdih.',
      translation: 'Glory be to Allah and praise be to Him.',
      source: 'Sahih Muslim 2692 (100x morning & evening)',
      repeat: 100
    },

    // ---- 3. SALAH & WORSHIP ----
    {
      id: 'salah_enter_masjid',
      category: 'salah',
      title: 'Entering the Masjid',
      arabic: 'اللَّهُمَّ افْتَحْ لِي أَبْوَابَ رَحْمَتِكَ',
      transliteration: 'Allāhumma ftaḥ lī abwāba raḥmatik.',
      translation: 'O Allah, open for me the gates of Your mercy.',
      source: 'Sahih Muslim 713',
      repeat: 1
    },
    {
      id: 'salah_leave_masjid',
      category: 'salah',
      title: 'Leaving the Masjid',
      arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ مِنْ فَضْلِكَ',
      transliteration: 'Allāhumma innī asʾaluka min faḍlik.',
      translation: 'O Allah, I ask You from Your bounty.',
      source: 'Sahih Muslim 713',
      repeat: 1
    },
    {
      id: 'salah_after_adhan',
      category: 'salah',
      title: 'After the Adhan',
      arabic: 'اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ',
      transliteration: 'Allāhumma rabba hādhihi d-daʿwati t-tāmmah, wa ṣ-ṣalāti l-qāʾimah, āti Muḥammadan il-wasīlata wa l-faḍīlah, wabʿathhu maqāman maḥmūdan illadhī waʿadtah.',
      translation: 'O Allah, Lord of this perfect call and established prayer, grant Muhammad the intercession and favor, and raise him to the honored station You have promised him.',
      source: 'Sahih al-Bukhari 614',
      repeat: 1
    },
    {
      id: 'salah_after_salam',
      category: 'salah',
      title: 'Immediately After Salah',
      arabic: 'أَسْتَغْفِرُ اللَّهَ (ثَلَاثًا) اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
      transliteration: 'Astaghfirullāh (3x). Allāhumma anta s-salāmu wa minka s-salām, tabārakta yā dha l-jalāli wa l-ikrām.',
      translation: 'I seek the forgiveness of Allah (3x). O Allah, You are Peace and from You comes peace. Blessed are You, O Possessor of Majesty and Honor.',
      source: 'Sahih Muslim 591',
      repeat: 3
    },
    {
      id: 'salah_tasbih_33',
      category: 'salah',
      title: 'Post-Salah Tasbih (Subḥānallāh · Alḥamdulillāh · Allāhu Akbar)',
      arabic: 'سُبْحَانَ اللَّهِ · الْحَمْدُ لِلَّهِ · اللَّهُ أَكْبَرُ',
      transliteration: 'Subḥānallāh (33x) · Al-ḥamdulillāh (33x) · Allāhu Akbar (33x).',
      translation: 'Glory be to Allah · Praise be to Allah · Allah is the Greatest.',
      source: 'Sahih Muslim 597',
      repeat: 33
    },
    {
      id: 'salah_help_worship',
      category: 'salah',
      title: 'Help in Remembering & Worshipping Allah',
      arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ، وَشُكْرِكَ، وَحُسْنِ عِبَادَتِكَ',
      transliteration: 'Allāhumma aʿinnī ʿalā dhikrika, wa shukrika, wa ḥusni ʿibādatik.',
      translation: 'O Allah, help me to remember You, to give thanks to You, and to worship You in the best of manners.',
      source: 'Sunan Abi Dawud 1522 · Sahih',
      repeat: 1
    },

    // ---- 4. HARDSHIP ----
    {
      id: 'hard_yunus',
      category: 'hardship',
      title: 'Dua of Prophet Yunus (AS) in Distress',
      arabic: 'لَا إِلَـٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
      transliteration: 'Lā ilāha illā anta subḥānaka innī kuntu mina ẓ-ẓālimīn.',
      translation: 'There is no god but You; glory be to You! I was indeed among the wrongdoers.',
      source: 'Quran 21:87 (Al-Anbiya) · Tirmidhi 3505',
      repeat: 3
    },
    {
      id: 'hard_anxiety',
      category: 'hardship',
      title: 'For Relief From Anxiety & Sorrow',
      arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ',
      transliteration: 'Allāhumma innī aʿūdhu bika mina l-hammi wa l-ḥazan, wa l-ʿajzi wa l-kasal, wa l-bukhli wa l-jubn, wa ḍalaʿi d-dayni wa ghalabati r-rijāl.',
      translation: 'O Allah, I seek refuge in You from worry and grief, from helplessness and laziness, from cowardice and stinginess, and from being overwhelmed by debt and overpowered by people.',
      source: 'Sahih al-Bukhari 6369',
      repeat: 1
    },
    {
      id: 'hard_ease',
      category: 'hardship',
      title: 'When Facing Something Difficult',
      arabic: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
      transliteration: 'Allāhumma lā sahla illā mā jaʿaltahu sahlā, wa anta tajʿalu l-ḥazna idhā shiʾta sahlā.',
      translation: 'O Allah, there is no ease except in what You make easy, and You make the difficult easy whenever You will.',
      source: 'Sahih Ibn Hibban 974 · Hisnul Muslim',
      repeat: 1
    },
    {
      id: 'hard_ya_hayyu',
      category: 'hardship',
      title: 'Seeking Mercy & Setting All Affairs Right',
      arabic: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ',
      transliteration: 'Yā ḥayyu yā qayyūmu bi-raḥmatika astaghīth, aṣliḥ lī shaʾnī kullahu wa lā takilnī ilā nafsī ṭarfata ʿayn.',
      translation: 'O Ever-Living, O Sustainer, in Your mercy I seek relief. Set right all of my affairs and do not leave me to myself even for the blink of an eye.',
      source: 'Sunan an-Nasaʾi al-Kubra 10405 · Hasan',
      repeat: 1
    },

    // ---- 5. TRAVEL ----
    {
      id: 'travel_start',
      category: 'travel',
      title: 'Starting a Journey (Car / Flight)',
      arabic: 'سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَـٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ، اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ',
      transliteration: 'Subḥāna lladhī sakhkhara lanā hādhā wa mā kunnā lahu muqrinīn, wa innā ilā rabbinā la-munqalibūn. Allāhumma innā nasʾaluka fī safarinā hādha l-birra wa t-taqwā, wa mina l-ʿamali mā tarḍā. Allāhumma hawwin ʿalaynā safaranā hādhā waṭwi ʿannā buʿdah.',
      translation: 'Glory be to Him who has subjected this to us, for we could never have done so ourselves, and surely to our Lord we shall return. O Allah, we ask You in this journey of ours for righteousness, piety, and deeds pleasing to You. O Allah, make this journey easy for us and fold up its distance for us.',
      source: 'Sahih Muslim 1342 · Quran 43:13–14',
      repeat: 1
    },
    {
      id: 'travel_return',
      category: 'travel',
      title: 'Returning From Travel',
      arabic: 'آيِبُونَ تَائِبُونَ عَابِدُونَ لِرَبِّنَا حَامِدُونَ',
      transliteration: 'Āyibūna tāʾibūna ʿābidūna li-rabbinā ḥāmidūn.',
      translation: 'We are returning, repenting, worshipping, and praising our Lord.',
      source: 'Sahih Muslim 1342',
      repeat: 1
    },

    // ---- 6. SPECIAL OCCASIONS ----
    {
      id: 'occ_iftar',
      category: 'occasions',
      title: 'Breaking the Fast (Iftar in Ramadan)',
      arabic: 'ذَهَبَ الظَّمَأُ وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ',
      transliteration: 'Dhahaba ẓ-ẓamaʾu wabtallati l-ʿurūqu wa thabata l-ajru in shāʾallāh.',
      translation: 'The thirst has gone, the veins are moistened, and the reward is assured, if Allah wills.',
      source: 'Sunan Abi Dawud 2357 · Hasan',
      repeat: 1
    },
    {
      id: 'occ_laylatul_qadr',
      category: 'occasions',
      title: 'Laylatul Qadr (Night of Decree)',
      arabic: 'اللَّهُمَّ إِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّي',
      transliteration: 'Allāhumma innaka ʿafuwwun tuḥibbu l-ʿafwa faʿfu ʿannī.',
      translation: 'O Allah, You are Pardoning and You love to pardon, so pardon me.',
      source: 'Jamiʿ at-Tirmidhi 3513 · Sahih',
      repeat: 3
    },
    {
      id: 'occ_new_moon',
      category: 'occasions',
      title: 'Upon Sighting the New Crescent Moon (Ramadan / New Month)',
      arabic: 'اللَّهُمَّ أَهِلَّهُ عَلَيْنَا بِالْيُمْنِ وَالْإِيمَانِ، وَالسَّلَامَةِ وَالْإِسْلَامِ، رَبِّي وَرَبُّكَ اللَّهُ',
      transliteration: 'Allāhumma ahillahu ʿalaynā bil-yumni wa l-īmān, wa s-salāmati wa l-islām, rabbī wa rabbuka llāh.',
      translation: 'O Allah, bring it over us with blessing and faith, safety and Islam. My Lord and your Lord is Allah.',
      source: 'Jamiʿ at-Tirmidhi 3451 · Hasan',
      repeat: 1
    },
    {
      id: 'occ_rain',
      category: 'occasions',
      title: 'When It Rains',
      arabic: 'اللَّهُمَّ صَيِّبًا نَافِعًا',
      transliteration: 'Allāhumma ṣayyiban nāfiʿā.',
      translation: 'O Allah, make it a beneficial rain.',
      source: 'Sahih al-Bukhari 1032',
      repeat: 1
    },
    {
      id: 'occ_sick',
      category: 'occasions',
      title: 'Visiting the Sick',
      arabic: 'لَا بَأْسَ طَهُورٌ إِنْ شَاءَ اللَّهُ',
      transliteration: 'Lā baʾsa ṭahūrun in shāʾallāh.',
      translation: 'Do not worry; it will be a purification (from sins), if Allah wills.',
      source: 'Sahih al-Bukhari 3616',
      repeat: 1
    },
    {
      id: 'occ_rabbana',
      category: 'occasions',
      title: 'Comprehensive Quranic Dua (Good in Both Worlds)',
      arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
      transliteration: 'Rabbanā ātinā fi d-dunyā ḥasanatan wa fi l-ākhirati ḥasanatan wa qinā ʿadhāba n-nār.',
      translation: 'Our Lord, give us good in this world and in the Hereafter, and protect us from the torment of the Fire.',
      source: 'Quran 2:201 (Al-Baqarah) · Sahih al-Bukhari 6389',
      repeat: 1
    }
  ];

  if (typeof window !== 'undefined') {
    window.DEENFLOW_DUAS = { DUA_CATEGORIES, DUAS_COLLECTION };
  }
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DUA_CATEGORIES, DUAS_COLLECTION };
  }
})();
