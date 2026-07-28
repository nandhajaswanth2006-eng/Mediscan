const fs = require('fs');
const path = require('path');

const addendum = require('./locales/en_addendum.json');

const localesDir = path.join(__dirname, 'locales');
const langs = ['en', 'hi', 'ta', 'te', 'kn', 'ml'];

const translations = {
  'hi': {
    "conditions_dir": "स्थितियों की निर्देशिका",
    "conditions_desc": "सामान्य लक्षणों, कारणों और घरेलू देखभाल के लिए व्यापक मार्गदर्शिका।",
    "cond_gastritis_icon": "🔥", "cond_gastritis_tag": "पेट", "cond_gastritis_title": "गैस्ट्राइटिस / एसिडिटी",
    "cond_gastritis_symptoms": "<ul><li>ऊपरी पेट में जलन</li><li>सीने में जलन</li><li>मुंह में खट्टा स्वाद</li><li>मतली</li><li>उल्टी</li><li>भूख न लगना</li><li>सूजन</li><li>डकार</li><li>मसालेदार खाने के बाद दर्द</li><li>खाली पेट दर्द</li></ul>",
    "cond_gastritis_causes": "<ul><li>मसालेदार/तैलीय भोजन</li><li>खाना छोड़ना</li><li>बहुत अधिक चाय/कॉफी</li><li>तनाव</li><li>खाली पेट दर्द निवारक</li><li>संक्रमण</li></ul>",
    "cond_gastritis_meds": "<ul><li><b>Pantoprazole 20–40 mg</b> → नाश्ते से पहले</li><li><b>Antacid</b> → भोजन के बाद</li><li><b>Domperidone 10 mg</b> → मतली के लिए</li></ul>",
    "cond_gastritis_care": "<ul><li>कम मात्रा में खाएं</li><li>मसालेदार भोजन से बचें</li><li>ताजा पानी पिएं</li></ul>",
    "cond_gastritis_extra": "",
    
    "cond_indigestion_icon": "🍛", "cond_indigestion_tag": "पाचन", "cond_indigestion_title": "बदहजमी / गैस",
    "cond_indigestion_symptoms": "<ul><li>भारी पेट</li><li>डकार</li><li>गैस</li><li>सूजन</li><li>हल्की ऐंठन</li><li>मतली</li><li>खाना गले में आना</li></ul>",
    "cond_indigestion_causes": "<ul><li>जल्दी खाना</li><li>जंक फूड</li><li>कोल्ड ड्रिंक</li><li>तैलीय भोजन</li><li>अधिक खाना</li></ul>",
    "cond_indigestion_meds": "<ul><li><b>Antacid</b></li><li><b>Simethicone</b></li><li><b>Pantoprazole</b></li></ul>",
    "cond_indigestion_care": "<ul><li>भोजन के बाद 10-15 मिनट टहलें</li><li>अदरक की चाय</li><li>गर्म पानी</li><li>सोडा से बचें</li></ul>",
    "cond_indigestion_extra": "",
    
    "cond_food_poisoning_icon": "🤢", "cond_food_poisoning_tag": "संक्रमण", "cond_food_poisoning_title": "फूड पॉइज़निंग",
    "cond_food_poisoning_symptoms": "<ul><li>अचानक पेट में ऐंठन</li><li>उल्टी</li><li>दस्त</li><li>मतली</li><li>बुखार</li><li>कमजोरी</li><li>शरीर दर्द</li><li>सिरदर्द</li><li>बाहर का खाना खाने के बाद लक्षण</li></ul>",
    "cond_food_poisoning_causes": "<ul><li>बाहर का खाना</li><li>बासी खाना</li><li>गंदा पानी</li><li>स्ट्रीट फूड</li></ul>",
    "cond_food_poisoning_meds": "<ul><li><b>ORS</b> → 1 लीटर पानी में</li><li><b>Domperidone</b> → उल्टी</li><li><b>Loperamide</b> → दस्त</li><li><b>Paracetamol</b> → बुखार</li></ul>",
    "cond_food_poisoning_care": "<ul><li>नारियल पानी</li><li>ओआरएस</li><li>केला</li><li>चावल</li><li>आराम</li></ul>",
    "cond_food_poisoning_extra": "",
    
    "cond_ibs_icon": "💨", "cond_ibs_tag": "आंत", "cond_ibs_title": "आईबीएस (IBS)",
    "cond_ibs_symptoms": "<ul><li>बार-बार पेट दर्द</li><li>निचले पेट में ऐंठन</li><li>सूजन</li><li>गैस</li><li>दस्त</li><li>कब्ज</li><li>शौच के बाद दर्द में आराम</li></ul>",
    "cond_ibs_causes": "<ul><li>तनाव</li><li>चिंता</li><li>कुछ खाद्य पदार्थ</li><li>खराब नींद</li><li>अनियमित भोजन</li></ul>",
    "cond_ibs_meds": "<ul><li><b>Probiotics</b></li><li><b>ORS</b> दस्त होने पर</li><li><b>Fiber</b> कब्ज होने पर</li></ul>",
    "cond_ibs_care": "<ul><li>तनाव से बचें</li><li>नियमित नींद</li><li>कम मसालेदार भोजन</li><li>अधिक पानी</li></ul>",
    "cond_ibs_extra": "",
    
    "cond_appendicitis_icon": "⚠️", "cond_appendicitis_tag": "आपातकाल", "cond_appendicitis_title": "एपेंडिसाइटिस",
    "cond_appendicitis_symptoms": "<ul><li>नाभि के पास से दर्द शुरू</li><li><b>निचले दाहिने पेट</b> में जाता है</li><li>तेज चुभने वाला दर्द</li><li>बुखार</li><li>उल्टी</li><li>भूख न लगना</li><li>चलने/खांसने पर दर्द</li></ul>",
    "cond_appendicitis_causes": "", "cond_appendicitis_meds": "", "cond_appendicitis_care": "",
    "cond_appendicitis_extra": "🚨 तुरंत अस्पताल जाएं! केवल गोलियों पर निर्भर न रहें।<br><img src='https://my.clevelandclinic.org/-/scassets/images/org/health/articles/right-side-abdominal-pain.jpg' style='max-width:100%; border-radius:10px; margin-top:10px;'>",
    
    "emergency_title": "🚨 आपातकालीन संकेत",
    "emergency_points": "<ul><li>मल में खून</li><li>उल्टी में खून</li><li>काला मल</li><li>गंभीर निर्जलीकरण</li><li>गंभीर दाहिने तरफ दर्द</li><li>तेज बुखार</li><li>खाने-पीने में असमर्थ</li></ul><br><div style='display:flex;gap:10px;'><img src='https://my.clevelandclinic.org/-/scassets/images/org/health/articles/4167-abdominal-pain' style='max-width:48%; border-radius:10px;'><img src='https://www.manipalhospitals.com/uploads/image_gallery/symptoms-of-adbdominal-pain.jpg' style='max-width:48%; border-radius:10px;'></div>",
    "symp_title": "संभावित लक्षण", "caus_title": "संभावित कारण", "meds_title": "सुझाई गई दवाएं", "care_title": "घरेलू देखभाल"
  },
  'ta': {
    "conditions_dir": "நிலைகள் வழிகாட்டி",
    "conditions_desc": "பொதுவான அறிகுறிகள், காரணங்கள் மற்றும் வீட்டு பராமரிப்புக்கான விரிவான வழிகாட்டி.",
    "cond_gastritis_icon": "🔥", "cond_gastritis_tag": "வயிறு", "cond_gastritis_title": "இரைப்பை அழற்சி / அசிடிட்டி",
    "cond_gastritis_symptoms": "<ul><li>மேல் வயிற்றில் எரியும் வலி</li><li>நெஞ்செரிச்சல்</li><li>வாயில் புளிப்பு சுவை</li><li>குமட்டல்</li><li>வாந்தி</li><li>பசியின்மை</li><li>வயிறு வீக்கம்</li><li>காரமான உணவுக்குப் பிறகு வலி</li></ul>",
    "cond_gastritis_causes": "<ul><li>காரமான/எண்ணெய் உணவு</li><li>உணவை தவிர்ப்பது</li><li>அதிக தேநீர்/காபி</li><li>மனஅழுத்தம்</li><li>வெறும் வயிற்றில் வலி நிவாரணி</li></ul>",
    "cond_gastritis_meds": "<ul><li><b>Pantoprazole 20–40 mg</b> → காலை உணவுக்கு முன்</li><li><b>Antacid</b> → உணவுக்குப் பின்</li><li><b>Domperidone 10 mg</b> → குமட்டலுக்கு</li></ul>",
    "cond_gastritis_care": "<ul><li>சிறிய உணவாக சாப்பிடவும்</li><li>கார உணவுகளை தவிர்க்கவும்</li><li>வெதுவெதுப்பான நீர் குடிக்கவும்</li></ul>",
    "cond_gastritis_extra": "",
    
    "cond_indigestion_icon": "🍛", "cond_indigestion_tag": "செரிமானம்", "cond_indigestion_title": "செரிமானமின்மை / வாயு",
    "cond_indigestion_symptoms": "<ul><li>கனமான வயிறு</li><li>உண்ட பின் முழுமை</li><li>ஏப்பம்</li><li>வாயு</li><li>குமட்டல்</li></ul>",
    "cond_indigestion_causes": "<ul><li>வேகமாக சாப்பிடுவது</li><li>ஜங்க் ஃபுட்</li><li>குளிர் பானங்கள்</li><li>எண்ணெய் உணவு</li></ul>",
    "cond_indigestion_meds": "<ul><li><b>Antacid</b></li><li><b>Simethicone</b></li><li><b>Pantoprazole</b></li></ul>",
    "cond_indigestion_care": "<ul><li>உணவிற்குப் பின் 10-15 நிமிடம் நடக்கவும்</li><li>இஞ்சி தேநீர்</li><li>வெதுவெதுப்பான நீர்</li></ul>",
    "cond_indigestion_extra": "",
    
    "cond_food_poisoning_icon": "🤢", "cond_food_poisoning_tag": "தொற்று", "cond_food_poisoning_title": "உணவு விஷம் / ஃபுட் பாய்சன்",
    "cond_food_poisoning_symptoms": "<ul><li>திடீர் வயிற்றுப் பிடிப்புகள்</li><li>வாந்தி</li><li>தளர்வான மலம்</li><li>நீர் வயிற்றுப்போக்கு</li><li>குமட்டல்</li><li>காய்ச்சல்</li><li>தலைவலி</li></ul>",
    "cond_food_poisoning_causes": "<ul><li>வெளியே உணவு</li><li>பழைய உணவு</li><li>அசுத்தமான நீர்</li></ul>",
    "cond_food_poisoning_meds": "<ul><li><b>ORS</b> → 1 லிட்டர் நீரில்</li><li><b>Domperidone</b> → வாந்தி</li><li><b>Loperamide</b> → தளர்வான மலம்</li><li><b>Paracetamol</b> → காய்ச்சல்</li></ul>",
    "cond_food_poisoning_care": "<ul><li>இளநீர்</li><li>ORS</li><li>வாழைப்பழம்</li><li>ஓய்வு</li></ul>",
    "cond_food_poisoning_extra": "",
    
    "cond_ibs_icon": "💨", "cond_ibs_tag": "குடல்", "cond_ibs_title": "ஐபிஎஸ் (IBS)",
    "cond_ibs_symptoms": "<ul><li>மீண்டும் மீண்டும் வயிற்று வலி</li><li>கீழ் வயிற்று தசைப்பிடிப்பு</li><li>வயிற்றுப்போக்கு</li><li>மலச்சிக்கல்</li><li>மலத்திற்குப் பிறகு வலி குறையும்</li></ul>",
    "cond_ibs_causes": "<ul><li>மனஅழுத்தம்</li><li>கவலை</li><li>தூக்கமின்மை</li></ul>",
    "cond_ibs_meds": "<ul><li><b>Probiotics</b></li><li><b>ORS</b> வயிற்றுப்போக்கு</li></ul>",
    "cond_ibs_care": "<ul><li>மனஅழுத்தம் தவிர்க்கவும்</li><li>சரியான தூக்கம்</li><li>அதிக நீர்</li></ul>",
    "cond_ibs_extra": "",
    
    "cond_appendicitis_icon": "⚠️", "cond_appendicitis_tag": "அவசரம்", "cond_appendicitis_title": "குடல்வால் அழற்சி (Appendicitis)",
    "cond_appendicitis_symptoms": "<ul><li>நப்பு அருகில் வலி தொடங்கி</li><li><b>கீழ் வலது வயிறு</b> நோக்கி நகரும்</li><li>கூர்மையான வலி</li><li>காய்ச்சல்</li><li>வாந்தி</li><li>நடக்கும் போது வலி</li></ul>",
    "cond_appendicitis_causes": "", "cond_appendicitis_meds": "", "cond_appendicitis_care": "",
    "cond_appendicitis_extra": "🚨 உடனடியாக மருத்துவமனைக்குச் செல்லுங்கள்!<br><img src='https://my.clevelandclinic.org/-/scassets/images/org/health/articles/right-side-abdominal-pain.jpg' style='max-width:100%; border-radius:10px; margin-top:10px;'>",
    
    "emergency_title": "🚨 அவசர அறிகுறிகள்",
    "emergency_points": "<ul><li>மலத்தில் இரத்தம்</li><li>வாந்தியில் இரத்தம்</li><li>கருப்பு மலம்</li><li>கடுமையான நீரிழப்பு</li><li>கடுமையான வலது பக்க வலி</li><li>அதிக காய்ச்சல்</li><li>சாப்பிடவோ குடிக்கவோ இயலாமை</li></ul><br><div style='display:flex;gap:10px;'><img src='https://my.clevelandclinic.org/-/scassets/images/org/health/articles/4167-abdominal-pain' style='max-width:48%; border-radius:10px;'><img src='https://www.manipalhospitals.com/uploads/image_gallery/symptoms-of-adbdominal-pain.jpg' style='max-width:48%; border-radius:10px;'></div>",
    "symp_title": "சாத்தியமான அறிகுறிகள்", "caus_title": "காரணங்கள்", "meds_title": "பரிந்துரைக்கப்பட்ட மருந்துகள்", "care_title": "வீட்டு பராமரிப்பு"
  }
};

// Auto-fallback mapping for ml, te, kn (use English base, then override with custom subset if provided)
for (let lang of langs) {
  const filePath = path.join(localesDir, \`\${lang}.json\`);
  if (!fs.existsSync(filePath)) continue;
  
  const current = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  
  if (lang === 'en') {
    Object.assign(current, addendum);
  } else {
    // Basic fallback to english + then overlay translation
    Object.assign(current, addendum); 
    if (translations[lang]) {
      Object.assign(current, translations[lang]);
    }
  }
  
  fs.writeFileSync(filePath, JSON.stringify(current, null, 2));
  console.log(\`Updated \${lang}.json\`);
}
console.log("All locale files updated!");
