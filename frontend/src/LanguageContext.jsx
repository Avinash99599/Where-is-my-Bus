import React, { createContext, useContext, useState, useEffect } from 'react';

export const translations = {
  en: {
    appTitle: "WHERE IS MY BUS!",
    tagline: "Real-time Bus Tracking",
    gpsBadge: "GPS Enabled · Live Tracking",
    skipIntro: "Click anywhere to skip",
    activeBuses: "buses active",
    poweredBy: "Powered by CBIT · Academic Demo",
    allBuses: "All Buses",
    live: "LIVE",
    next: "Next",
    eta: "ETA",
    viewRoute: "View Route",
    noRoutes: "No routes found",
    tryDifferent: "Try a different From / To stop name",
    sidebarHint: "Tap any bus to view route and all stops.",
    passedStops: "Passed Stops",
    allStops: "All Stops",
    arrivingIn: "Arriving in",
    nextStop: "Next Stop",
    start: "Start",
    end: "End",
    passed: "Passed",
    searchPlaceholderText: "Search stops or routes...",
    searchFrom: "From: stop or area name...",
    searchTo: "To: destination stop...",
    routeFound: "route found",
    routesFound: "routes found",
    allRoutesMsg: "All routes · type to filter",
    voice: "Voice",
    listening: "Listening…",
    clear: "Clear",
    startPoint: "Start Point",
    endPoint: "End Point",
    justNow: "Just now",
    backToAll: "Back to All Buses",
    map: "Map",
    satellite: "Satellite",
    loadingRoute: "Loading road route…",
    liveActive: "Live Tracking Active",
    mins: "mins"
  },
  te: {
    appTitle: "నా బస్సు ఎక్కడ!",
    tagline: "లైవ్ బస్ ట్రాకింగ్ సిస్టమ్",
    gpsBadge: "జీపీఎస్ ఆన్ చేయబడింది · లైవ్ ట్రాకింగ్",
    skipIntro: "స్కిప్ చేయడానికి ఎక్కడైనా క్లిక్ చేయండి",
    activeBuses: "క్రియాశీల బస్సులు",
    poweredBy: "CBIT ద్వారా ఆధారితం · అకడమిక్ డెమో",
    allBuses: "అన్ని బస్సులు",
    live: "లైవ్",
    next: "తదుపరి",
    eta: "రాక సమయం",
    viewRoute: "రూట్ చూడండి",
    noRoutes: "ఏ మార్గాలు కనుగొనబడలేదు",
    tryDifferent: "వేరే ప్రాంతం లేదా స్టెప్పును ప్రయత్నించండి",
    sidebarHint: "బస్సు ఆపులు మరియు వివరాల కోసం ఒక బస్సుపై నొక్కండి.",
    passedStops: "దాటిన స్టాప్‌లు",
    allStops: "అన్ని స్టాప్‌లు",
    arrivingIn: "రాక సమయం",
    nextStop: "తదుపరి నిలయం",
    start: "ప్రారంభం",
    end: "ముగింపు",
    passed: "వెళ్ళిపోయింది",
    searchPlaceholderText: "మార్గం లేదా బస్ ఐడి వెతకండి...",
    searchFrom: "ఎక్కడినుండి: స్టాప్ లేదా ప్రాంతం పేరు...",
    searchTo: "ఎక్కడికి: గమ్యస్థానం స్టాప్...",
    routeFound: "మార్గం కనుగొనబడింది",
    routesFound: "మార్గాలు కనుగొనబడ్డాయి",
    allRoutesMsg: "అన్ని మార్గాలు · ఫిల్టర్ కోసం టైప్ చేయండి",
    voice: "వాయిస్",
    listening: "వింటున్నాం...",
    clear: "కడిగివేయు",
    startPoint: "ప్రారంభ స్థానం",
    endPoint: "గమ్యస్థానం",
    justNow: "ఇప్పుడే",
    backToAll: "అన్ని బస్సులకు వెళ్ళండి",
    map: "మ్యాప్",
    satellite: "ఉపగ్రహ",
    loadingRoute: "మార్గం లోడ్ అవుతోంది…",
    liveActive: "లైవ్ ట్రాకింగ్ ఆక్టివ్ గా ఉంది",
    mins: "నిమిషాలు"
  },
  hi: {
    appTitle: "मेरी बस कहां है!",
    tagline: "रियल-टाइम बस ट्रैकिंग",
    gpsBadge: "जीपीएस सक्षम · लाइव ट्रैकिंग",
    skipIntro: "छोड़ने के लिए कहीं भी क्लिक करें",
    activeBuses: "सक्रिय बसें हैं",
    poweredBy: "CBIT द्वारा संचालित · शैक्षणिक डेमो",
    allBuses: "सभी बसें",
    live: "लाइव",
    next: "अगला",
    eta: "ईटीए",
    viewRoute: "मार्ग देखें",
    noRoutes: "कोई मार्ग नहीं मिला",
    tryDifferent: "कोई अन्य स्टॉप नाम आज़माएं",
    sidebarHint: "मार्ग और सभी स्टॉप देखने के लिए किसी भी बस पर टैप करें।",
    passedStops: "छूटे हुए स्टॉप",
    allStops: "सभी स्टॉप",
    arrivingIn: "पहुंचने में",
    nextStop: "अगला स्टॉप",
    start: "शुरू",
    end: "समाप्त",
    passed: "पार हो गया",
    searchPlaceholderText: "मार्ग या बस आईडी खोजें...",
    searchFrom: "कहाँ से: स्टॉप या क्षेत्र का नाम...",
    searchTo: "कहा तक: गंतव्य स्टॉप...",
    routeFound: "मार्ग मिला",
    routesFound: "मार्ग मिले",
    allRoutesMsg: "सभी मार्ग · फ़िल्टर करने के लिए टाइप करें",
    voice: "आवाज़",
    listening: "सुन रहे हैं...",
    clear: "साफ़",
    startPoint: "आरंभिक बिंदु",
    endPoint: "अंतिम बिंदु",
    justNow: "अभी-अभी",
    backToAll: "सभी बसों पर वापस जाएं",
    map: "नक्शा",
    satellite: "उपग्रह",
    loadingRoute: "सड़क मार्ग लोड हो रहा है…",
    liveActive: "लाइव ट्रैकिंग सक्रिय",
    mins: "मिनट"
  }
};

export const dataTranslations = {
  te: {
    "Secunderabad to Lingampally": "సికింద్రాబాద్ నుండి లింగంపల్లి",
    "Lingampally to Secunderabad": "లింగంపల్లి నుండి సికింద్రాబాద్",
    "Secunderabad Bus Station": "సికింద్రాబాద్ బస్ స్టాప్",
    "Secunderabad": "సికింద్రాబాద్",
    "Paradise": "ప్యారడైజ్",
    "Rasoolpura": "రసూల్పురా",
    "Prakash Nagar": "ప్రకాష్ నగర్",
    "Begumpet": "బేగంపేట్",
    "Panjagutta": "పంజాగుట్ట",
    "Madhapur": "మాదాపూర్",
    "Hitec City": "హైటెక్ సిటీ",
    "Police Station Gachibowli": "పోలీస్ స్టేషన్ గచ్చిబౌలి",
    "Gachibowli": "గచ్చిబౌలి",
    "Kothaguda": "కొత్తగూడ",
    "Lingampally Bus Stop": "లింగంపల్లి బస్ స్టాప్",
    "Lingampally": "లింగంపల్లి",
    " am": " ఉదయం",
    " pm": " మధ్యాహ్నం"
  },
  hi: {
    "Secunderabad to Lingampally": "सिकंदराबाद से लिंगमपल्ली",
    "Lingampally to Secunderabad": "लिंगमपल्ली से सिकंदराबाद",
    "Secunderabad Bus Station": "सिकंदराबाद बस स्टेशन",
    "Secunderabad": "सिकंदराबाद",
    "Paradise": "पैराडाइज",
    "Rasoolpura": "रसूलपुरा",
    "Prakash Nagar": "प्रकाश नगर",
    "Begumpet": "बेगमपेट",
    "Panjagutta": "पंजगुट्टा",
    "Madhapur": "माधापुर",
    "Hitec City": "हाईटेक सिटी",
    "Police Station Gachibowli": "पुलिस स्टेशन गचीबावली",
    "Gachibowli": "गचीबावली",
    "Kothaguda": "कोठागुडा",
    "Lingampally Bus Stop": "लिंगमपल्ली बस स्टॉप",
    "Lingampally": "लिंगमपल्ली",
    " am": " पूर्वाह्न",
    " pm": " अपराह्न"
  }
};

const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [lang, setLang] = useState(localStorage.getItem('bus_app_lang') || 'en');

  const changeLang = (newLang) => {
    setLang(newLang);
    localStorage.setItem('bus_app_lang', newLang);
  };

  const t = translations[lang] || translations['en'];
  
  // Data translation helper
  const td = (text) => {
    if (!text || lang === 'en') return text;
    // Fast full match
    if (dataTranslations[lang][text]) return dataTranslations[lang][text];
    
    // Partial Match replace (useful for times where formatting is appended)
    let translated = text;
    Object.keys(dataTranslations[lang]).forEach(key => {
      if (translated.includes(key)) {
        translated = translated.replace(new RegExp(key, 'g'), dataTranslations[lang][key]);
      }
    });
    return translated;
  };

  return (
    <LanguageContext.Provider value={{ lang, changeLang, t, td }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
