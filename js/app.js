// ===== MediScan Pro — Intelligent Health Ecosystem =====

const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent';

// ─── STATE MANAGEMENT ───────────────────────────────────────────
let initialPatients = [];
try {
  const pData = localStorage.getItem('mediscan_patients');
  if (pData) initialPatients = JSON.parse(pData);
} catch (e) {
  console.error("Failed to parse patients data", e);
}

const DEFAULT_API_KEY = 'AIzaSyD_Gl_DSZjnvh7Sc10_B0pDrePRRH-xqRk';

const state = {
  apiKey: localStorage.getItem('mediscan_api_key') || DEFAULT_API_KEY,
  currentLang: localStorage.getItem('mediscan_lang') || 'en',
  theme: localStorage.getItem('mediscan_theme') || 'light',
  isLoggedIn: sessionStorage.getItem('mediscan_auth') === 'true',
  currentUser: sessionStorage.getItem('mediscan_user') || 'Doctor',
  patients: Array.isArray(initialPatients) ? initialPatients : [],
};

const SUPPORTED_LANGS = [
  { code: 'en', name: 'English', flag: '🇬🇧', native: 'English' },
  { code: 'hi', name: 'Hindi', flag: '🇮🇳', native: 'हिन्दी' },
  { code: 'ta', name: 'Tamil', flag: '🇮🇳', native: 'தமிழ்' },
  { code: 'ml', name: 'Malayalam', flag: '🇮🇳', native: 'മലയാളം' },
  { code: 'kn', name: 'Kannada', flag: '🇮🇳', native: 'ಕನ್ನಡ' },
  { code: 'te', name: 'Telugu', flag: '🇮🇳', native: 'తెలుగు' }
];

// ─── MOCK DATA (For Simulation Mode & Medicine DB) ───────────────
const MEDICINES_DB = [
  // General / OTC
  { name: 'Paracetamol (Acetaminophen)', type: 'Analgesic / Antipyretic', usage: 'Fever, Mild to Moderate Pain, Headache', dosage: 'Adults: 500mg–1000mg every 4–6 hrs (max 4g/day). Children: 10–15mg/kg every 4–6 hrs', sideEffects: 'Rare; liver damage in overdose', category: 'General' },
  { name: 'Ibuprofen', type: 'NSAID', usage: 'Inflammation, Muscle Pain, Arthritis, Fever, Menstrual Cramps', dosage: 'Adults: 200mg–400mg every 6–8 hrs with food (max 1200mg/day OTC). Children: 5–10mg/kg every 6–8 hrs', sideEffects: 'Stomach irritation, GI bleeding risk, avoid in kidney disease', category: 'General' },
  { name: 'Aspirin', type: 'NSAID / Antiplatelet', usage: 'Pain, Fever, Inflammation, Heart Attack Prevention', dosage: 'Pain/Fever: 325–650mg every 4 hrs. Cardiac: 75–100mg once daily (only with doctor guidance)', sideEffects: 'GI irritation, bleeding risk; avoid in children under 16', category: 'General' },
  { name: 'Diclofenac', type: 'NSAID', usage: 'Joint Pain, Back Pain, Dental Pain, Sports Injuries', dosage: 'Adults: 50mg 2–3 times daily with food (max 150mg/day)', sideEffects: 'Stomach upset, increased BP, kidney stress', category: 'General' },
  { name: 'Naproxen', type: 'NSAID', usage: 'Arthritis, Gout, Tendinitis, Menstrual Pain', dosage: 'Adults: 220–550mg twice daily with food', sideEffects: 'GI upset, ulcer risk with long-term use', category: 'General' },

  // Allergy
  { name: 'Cetirizine', type: 'Antihistamine (2nd gen)', usage: 'Allergic Rhinitis, Hives, Itching, Hay Fever', dosage: 'Adults & children >6 yrs: 10mg once daily. Children 2–6 yrs: 5mg once daily', sideEffects: 'Mild drowsiness, dry mouth', category: 'Allergy' },
  { name: 'Loratadine', type: 'Antihistamine (2nd gen)', usage: 'Seasonal Allergies, Running Nose, Sneezing', dosage: 'Adults: 10mg once daily. Children 2–5 yrs: 5mg once daily', sideEffects: 'Headache, drowsiness (rare)', category: 'Allergy' },
  { name: 'Fexofenadine', type: 'Antihistamine (2nd gen)', usage: 'Chronic Hives, Seasonal Allergies', dosage: 'Adults: 120–180mg once daily. Children 6–11 yrs: 30mg twice daily', sideEffects: 'Headache, nausea (minimal sedation)', category: 'Allergy' },
  { name: 'Chlorphenamine (Chlorpheniramine)', type: 'Antihistamine (1st gen)', usage: 'Allergies, Cold Symptoms, Insect Bites', dosage: 'Adults: 4mg every 4–6 hrs (max 24mg/day). Children 6–12 yrs: 2mg every 4–6 hrs', sideEffects: 'Drowsiness, dry mouth, urinary retention', category: 'Allergy' },
  { name: 'Levocetrizine', type: 'Antihistamine (2nd gen)', usage: 'Allergic Rhinitis, Chronic Hives', dosage: 'Adults: 5mg once daily (evening). Children 6–11 yrs: 2.5mg once daily', sideEffects: 'Drowsiness, dry mouth', category: 'Allergy' },

  // Respiratory / Cold / Cough
  { name: 'Dextromethorphan (DXM)', type: 'Cough Suppressant', usage: 'Dry Cough, Post-Viral Cough', dosage: 'Adults: 10–20mg every 4 hrs or 30mg every 6–8 hrs (max 120mg/day)', sideEffects: 'Drowsiness, dizziness; do not combine with MAOIs', category: 'Respiratory' },
  { name: 'Guaifenesin', type: 'Expectorant', usage: 'Productive / Wet Cough, Chest Congestion', dosage: 'Adults: 200–400mg every 4 hrs (max 2.4g/day). Children 6–12 yrs: 100–200mg every 4 hrs', sideEffects: 'Nausea, dizziness; drink plenty of water', category: 'Respiratory' },
  { name: 'Salbutamol (Albuterol)', type: 'Bronchodilator', usage: 'Asthma, Bronchospasm, Wheezing', dosage: 'Inhaler: 1–2 puffs (100mcg each) every 4–6 hrs as needed. Oral: 2–4mg 3–4 times daily', sideEffects: 'Tremors, rapid heartbeat, headache', category: 'Respiratory' },
  { name: 'Budesonide', type: 'Inhaled Corticosteroid', usage: 'Asthma (Long-term Control), Allergic Rhinitis', dosage: 'Inhaler: 200–800mcg per day in 1–2 divided doses (Rx only)', sideEffects: 'Oral thrush, hoarseness — rinse mouth after use', category: 'Respiratory' },
  { name: 'Montelukast', type: 'Leukotriene Receptor Antagonist', usage: 'Asthma Prevention, Allergic Rhinitis', dosage: 'Adults & >15 yrs: 10mg once daily (evening). Children 6–14 yrs: 5mg. 2–5 yrs: 4mg', sideEffects: 'Headache, mood changes (rare), vivid dreams', category: 'Respiratory' },
  { name: 'Diphenhydramine', type: 'Antihistamine / Sleep aid', usage: 'Allergies, Insomnia, Motion Sickness, Cough', dosage: 'Adults: 25–50mg every 4–6 hrs (max 300mg/day). Not for children <2 yrs', sideEffects: 'Strong sedation, dry mouth, urinary retention', category: 'Respiratory' },

  // Digestive
  { name: 'Omeprazole', type: 'Proton Pump Inhibitor (PPI)', usage: 'Acid Reflux (GERD), Heartburn, Peptic Ulcer', dosage: 'Adults: 20–40mg once daily before breakfast for 4–8 weeks', sideEffects: 'Headache, gas, diarrhea; long-term use may affect B12 levels', category: 'Digestive' },
  { name: 'Pantoprazole', type: 'Proton Pump Inhibitor (PPI)', usage: 'GERD, Stomach Ulcers, H. pylori (with antibiotics)', dosage: 'Adults: 20–40mg once daily, 30 mins before meal', sideEffects: 'Headache, diarrhea, abdominal pain', category: 'Digestive' },
  { name: 'Ranitidine / Famotidine', type: 'H2 Blocker', usage: 'Indigestion, Acid Reflux, Ulcers', dosage: 'Famotidine: 10–20mg twice daily. Max 40mg/day (OTC). Taken before meals', sideEffects: 'Headache, constipation, dizziness', category: 'Digestive' },
  { name: 'Antacid (Aluminum/Magnesium Hydroxide)', type: 'Antacid', usage: 'Instant Heartburn Relief, Indigestion, Stomach Acid', dosage: 'Adults: 10–20 mL or 1–2 tablets 1 hr after meals and at bedtime, as needed', sideEffects: 'Constipation (Al), Diarrhea (Mg)', category: 'Digestive' },
  { name: 'Domperidone', type: 'Antiemetic / Prokinetic', usage: 'Nausea, Vomiting, Bloating, Gastroparesis', dosage: 'Adults: 10mg 3 times daily before meals (max 30mg/day). Not for long-term use (Rx)', sideEffects: 'Dry mouth, headache, cardiac risk (rare)', category: 'Digestive' },
  { name: 'Ondansetron', type: 'Antiemetic (5-HT3 Blocker)', usage: 'Severe Nausea, Vomiting (chemo/post-op)', dosage: 'Adults: 4–8mg every 8 hrs. Children >4 yrs: 0.1–0.15mg/kg every 4–8 hrs (Rx)', sideEffects: 'Headache, constipation, QT prolongation (rare)', category: 'Digestive' },
  { name: 'Loperamide', type: 'Antidiarrheal', usage: 'Acute/Chronic Diarrhea, Traveler\'s Diarrhea', dosage: 'Adults: 4mg initially, then 2mg after each loose stool (max 16mg/day). Children >8 yrs: 2mg initially', sideEffects: 'Constipation, dizziness, abdominal cramps', category: 'Digestive' },
  { name: 'Lactulose', type: 'Osmotic Laxative', usage: 'Constipation, Hepatic Encephalopathy', dosage: 'Adults for constipation: 15–30mL once or twice daily. May take 48 hrs to work', sideEffects: 'Gas, bloating, abdominal cramps', category: 'Digestive' },
  { name: 'Bisacodyl', type: 'Stimulant Laxative', usage: 'Constipation, Bowel Prep before Procedures', dosage: 'Adults oral: 5–10mg at bedtime. Suppository: 10mg. Children >12 yrs: 5mg', sideEffects: 'Abdominal cramps, dehydration; avoid long-term use', category: 'Digestive' },

  // Antibiotics (Prescription Only)
  { name: 'Amoxicillin', type: 'Antibiotic (Penicillin)', usage: 'Throat Infections, Ear Infections, UTI, Pneumonia', dosage: 'Adults: 250–500mg every 8 hrs or 500–875mg every 12 hrs for 5–10 days (Rx)', sideEffects: 'Diarrhea, skin rash, allergic reaction', category: 'Prescription' },
  { name: 'Azithromycin', type: 'Antibiotic (Macrolide)', usage: 'Respiratory Infections, STIs, Skin Infections', dosage: 'Adults: 500mg Day 1, then 250mg Days 2–5 (Z-pack). (Rx)', sideEffects: 'Nausea, diarrhea, abdominal pain, ear ringing', category: 'Prescription' },
  { name: 'Doxycycline', type: 'Antibiotic (Tetracycline)', usage: 'Acne, Lyme Disease, Malaria Prevention, Respiratory Infections', dosage: 'Adults: 100mg twice daily with food/water (Rx). Not for children <8 yrs or pregnant', sideEffects: 'Photosensitivity, nausea; avoid lying down after dose', category: 'Prescription' },
  { name: 'Ciprofloxacin', type: 'Antibiotic (Fluoroquinolone)', usage: 'UTI, Typhoid, Diarrhea (Bacterial), Bone Infections', dosage: 'Adults: 250–750mg twice daily for 3–14 days depending on infection (Rx)', sideEffects: 'Tendon damage risk, nausea, photosensitivity', category: 'Prescription' },
  { name: 'Metronidazole', type: 'Antibiotic / Antiprotozoal', usage: 'H. pylori, Amoebiasis, Giardiasis, Dental Infections', dosage: 'Adults: 400mg 3 times daily for 5–7 days (Rx). Avoid alcohol during & 48 hrs after', sideEffects: 'Metallic taste, nausea, dark urine; avoid alcohol', category: 'Prescription' },

  // Pain / Nerve / Muscle
  { name: 'Mefenamic Acid', type: 'NSAID', usage: 'Menstrual Pain, Mild-Moderate Pain, Toothache', dosage: 'Adults: 500mg 3 times daily with food (max 7 days)', sideEffects: 'GI upset, drowsiness, dizziness', category: 'Pain' },
  { name: 'Tramadol', type: 'Opioid Analgesic (Centrally Acting)', usage: 'Moderate-Severe Pain (Post-Surgery, Chronic)', dosage: 'Adults: 50–100mg every 4–6 hrs (max 400mg/day) — Rx only. Not for children <12 yrs', sideEffects: 'Nausea, dizziness, constipation, addiction risk', category: 'Prescription' },
  { name: 'Pregabalin', type: 'Anticonvulsant / Neuropathic Pain', usage: 'Nerve Pain (Diabetic/Post-Herpetic), Fibromyalgia, Anxiety', dosage: 'Adults: 75mg twice daily, may increase to 300mg/day (Rx)', sideEffects: 'Dizziness, drowsiness, weight gain, blurred vision', category: 'Prescription' },
  { name: 'Baclofen', type: 'Muscle Relaxant', usage: 'Muscle Spasms, Multiple Sclerosis, Spinal Cord Injury', dosage: 'Adults: 5mg 3 times daily, increase to 25mg 3 times daily (Rx)', sideEffects: 'Drowsiness, weakness, dizziness; do not stop abruptly', category: 'Prescription' },
  { name: 'Methocarbamol', type: 'Muscle Relaxant', usage: 'Muscle Strains, Spasms, Back Pain', dosage: 'Adults: 750–1500mg 4 times daily for 2–3 days, then 750mg 4 times daily (Rx)', sideEffects: 'Drowsiness, dizziness, headache', category: 'Prescription' },

  // Skin
  { name: 'Hydrocortisone Cream (1%)', type: 'Topical Corticosteroid', usage: 'Eczema, Contact Dermatitis, Insect Bites, Rash, Itching', dosage: 'Apply thin layer to affected area 2–4 times daily. Do not use on face >7 days without Rx', sideEffects: 'Skin thinning with prolonged use, burning', category: 'Skin' },
  { name: 'Clotrimazole Cream', type: 'Antifungal', usage: 'Ringworm, Athlete\'s Foot, Jock Itch, Candida Skin Infection', dosage: 'Apply 2–3 times daily to clean dry skin for 2–4 weeks', sideEffects: 'Mild burning, itching, redness initially', category: 'Skin' },
  { name: 'Calamine Lotion', type: 'Topical Antipruritic', usage: 'Chickenpox, Sunburn, Mild Rashes, Insect Bites, Hives', dosage: 'Apply to affected area up to 4 times daily. Shake before use', sideEffects: 'Mild skin dryness', category: 'Skin' },
  { name: 'Benzoyl Peroxide (2.5–10%)', type: 'Topical Antibacterial', usage: 'Acne, Pimples, Blackheads', dosage: 'Apply once or twice daily to clean dry skin. Start with 2.5% to minimize irritation', sideEffects: 'Skin dryness, peeling, bleaches fabric/hair', category: 'Skin' },

  // Cardiovascular / Blood Pressure
  { name: 'Amlodipine', type: 'Calcium Channel Blocker', usage: 'Hypertension (High BP), Angina', dosage: 'Adults: 2.5–10mg once daily (Rx). May take 1–2 weeks for full effect', sideEffects: 'Ankle swelling, flushing, headache, dizziness', category: 'Prescription' },
  { name: 'Metoprolol', type: 'Beta Blocker', usage: 'Hypertension, Heart Failure, Arrhythmia, Angina', dosage: 'Adults: 25–100mg once or twice daily (Rx). Do not stop abruptly', sideEffects: 'Fatigue, bradycardia, cold extremities, depression', category: 'Prescription' },
  { name: 'Atorvastatin', type: 'Statin', usage: 'High Cholesterol, Cardiovascular Disease Prevention', dosage: 'Adults: 10–80mg once daily (evening) — Rx. Take with or without food', sideEffects: 'Muscle pain (myopathy), elevated liver enzymes', category: 'Prescription' },

  // Diabetes
  { name: 'Metformin', type: 'Biguanide (Antidiabetic)', usage: 'Type 2 Diabetes, Pre-Diabetes, PCOS', dosage: 'Adults: 500–850mg once or twice daily with meals. Max 2550mg/day (Rx)', sideEffects: 'Diarrhea, nausea initially; take with food', category: 'Prescription' },
  { name: 'Glibenclamide (Glyburide)', type: 'Sulfonylurea (Antidiabetic)', usage: 'Type 2 Diabetes (Insulin Stimulator)', dosage: 'Adults: 2.5–5mg once daily with breakfast (Rx). Max 20mg/day', sideEffects: 'Hypoglycemia, weight gain, nausea', category: 'Prescription' },

  // Mental Health
  { name: 'Sertraline (Zoloft)', type: 'SSRI Antidepressant', usage: 'Depression, Anxiety, PTSD, OCD, Panic Disorder', dosage: 'Adults: 50mg once daily. May increase to 200mg/day over weeks (Rx)', sideEffects: 'Nausea, insomnia, sexual dysfunction, dizziness', category: 'Prescription' },
  { name: 'Diazepam (Valium)', type: 'Benzodiazepine', usage: 'Anxiety, Seizures, Muscle Spasms, Alcohol Withdrawal', dosage: 'Anxiety: 2–10mg 2–4 times daily (Rx). Only for short-term use', sideEffects: 'Drowsiness, dependence risk, memory problems', category: 'Prescription' },
  { name: 'Melatonin', type: 'Sleep Hormone Supplement', usage: 'Insomnia, Jet Lag, Sleep Cycle Disorders', dosage: '0.5–5mg, 30–60 minutes before bedtime. Start with lowest dose', sideEffects: 'Drowsiness, headache, vivid dreams', category: 'General' },

  // Eye / Ear
  { name: 'Ofloxacin Eye/Ear Drops', type: 'Antibiotic Drops', usage: 'Bacterial Conjunctivitis (Pink Eye), Ear Infections', dosage: 'Eyes: 1–2 drops every 2–4 hrs for 2 days, then 4 times daily. Ears: 5 drops twice daily for 10 days (Rx)', sideEffects: 'Mild burning/stinging, temporary blurred vision', category: 'Prescription' },
  { name: 'Lubricating Eye Drops (Carboxymethylcellulose)', type: 'Artificial Tears', usage: 'Dry Eyes, Eye Irritation, Computer Eye Strain', dosage: '1–2 drops in affected eye(s) as needed, up to 4 times daily', sideEffects: 'Mild temporary blurring', category: 'General' },

  // Vitamins & Supplements
  { name: 'Vitamin C (Ascorbic Acid)', type: 'Vitamin / Antioxidant', usage: 'Immunity Boost, Scurvy Prevention, Wound Healing', dosage: 'Adults: 500–1000mg daily. Upper safe limit: 2000mg/day', sideEffects: 'Diarrhea and kidney stones in very high doses', category: 'Supplement' },
  { name: 'Vitamin D3 (Cholecalciferol)', type: 'Vitamin', usage: 'Bone Health, Calcium Absorption, Immune Support, Deficiency', dosage: 'Adults: 600–2000 IU daily. Deficiency: 4000–5000 IU under medical supervision', sideEffects: 'Rare at normal doses; toxicity at very high doses', category: 'Supplement' },
  { name: 'Zinc Supplement', type: 'Mineral Supplement', usage: 'Immunity, Wound Healing, Cold Duration Reduction', dosage: 'Adults: 8–11mg/day (RDA). Therapeutic: 25–50mg daily short-term (max 40mg/day)', sideEffects: 'Nausea, metallic taste; long-term excess affects copper absorption', category: 'Supplement' },
  { name: 'Iron (Ferrous Sulfate)', type: 'Mineral Supplement', usage: 'Iron-Deficiency Anemia, Fatigue, Pregnancy', dosage: 'Adults: 100–200mg elemental iron per day in 2–3 divided doses on empty stomach', sideEffects: 'Constipation, dark stools, nausea; take with Vitamin C to improve absorption', category: 'Supplement' },
];

const MOCK_LEVELS = {
  FEVER: {
    conditions: "**Viral Fever** (Prob: High), **Common Cold** (Prob: Medium), **Influenza** (Prob: Medium), **Dengue** (Prob: Low — if fever > 3 days)",
    medicines: "- **Paracetamol 500mg**: 1 tablet every 4–6 hrs (do not exceed 4g/day)\n- **ORS Solution**: For hydration if sweating heavily\n- Note: If fever exceeds 103°F or lasts > 3 days, see a doctor immediately",
    homecare: "- Drink 2–3 litres of water daily\n- Rest in a cool, well-ventilated room\n- Use a cold compress on the forehead\n- Wear light clothing",
  },
  COUGH: {
    conditions: "**Upper Respiratory Infection** (Prob: High), **Allergic Cough** (Prob: Medium), **Asthma** (Prob: Low), **Bronchitis** (Prob: Low)",
    medicines: "- **Dry Cough**: Dextromethorphan 15mg every 4–6 hrs OR Honey + Ginger tea\n- **Wet/Productive Cough**: Guaifenesin 200–400mg every 4 hrs; drink plenty of water\n- **Allergic Cough**: Cetirizine 10mg once at night\n- Note: If cough lasts > 2 weeks or has blood, see a doctor",
    homecare: "- Saltwater gargle (1/2 tsp salt in warm water)\n- Steam inhalation twice daily\n- Honey 1 teaspoon before bedtime (not for infants under 1 yr)\n- Avoid cold drinks and dust",
  },
  COLD: {
    conditions: "**Common Cold (Rhinovirus)** (Prob: Very High), **Influenza** (Prob: Medium)",
    medicines: "- **Paracetamol 500mg**: Every 6 hrs for fever/body ache\n- **Cetirizine 10mg**: Once daily for runny nose/sneezing\n- **Nasal Saline Drops**: 2–3 drops per nostril every 4–6 hrs\n- **Vitamin C 500mg**: Once daily to speed recovery",
    homecare: "- Rest for 24–48 hrs\n- Drink warm broth or soups\n- Inhale steam with a few drops of eucalyptus oil\n- Maintain hand hygiene to prevent spread",
  },
  HEADACHE: {
    conditions: "**Tension Headache** (Prob: Very High), **Migraine** (Prob: Medium), **Dehydration Headache** (Prob: Medium), **Sinus Headache** (Prob: Low)",
    medicines: "- **Paracetamol 500–1000mg**: At onset of headache; may repeat after 4–6 hrs\n- **Ibuprofen 400mg**: With food, for inflammation-type headaches\n- **For Migraine**: Sumatriptan 50mg (Rx only) — see a doctor\n- Note: Avoid overusing painkillers (max 2 days/week to avoid rebound headache)",
    homecare: "- Drink 2 glasses of water immediately\n- Apply cold or warm compress to forehead/neck\n- Rest in a dark, quiet room\n- Practice deep breathing and reduce screen time",
  },
  STOMACH: {
    conditions: "**Gastritis** (Prob: High), **Indigestion** (Prob: High), **Food Poisoning** (Prob: Medium), **IBS** (Prob: Low), **Appendicitis** (Prob: Low — if sharp lower-right pain)",
    medicines: "- **Antacid (Pantoprazole 20–40mg)**: 30 mins before meal for acid/ulcer pain\n- **ORS**: For diarrhea or vomiting — 1 sachet in 1L of water, sip slowly\n- **Domperidone 10mg**: Before meals for nausea/vomiting\n- **Loperamide 2mg**: After each loose stool for diarrhea (max 16mg/day)\n- Note: Avoid solids if actively vomiting; seek care if vomit has blood",
    homecare: "- Eat bland foods: banana, rice, applesauce, toast (BRAT diet)\n- Avoid spicy, oily, and dairy foods temporarily\n- Ginger tea for nausea\n- Stay hydrated with sips of water or coconut water",
  },
  ALLERGY: {
    conditions: "**Allergic Rhinitis** (Prob: High), **Contact Dermatitis** (Prob: Medium), **Drug/Food Allergy** (Prob: Low — if sudden after exposure)",
    medicines: "- **Cetirizine 10mg**: Once daily at night for runny nose, sneezing, itching\n- **Loratadine 10mg**: Once daily (less sedating alternative)\n- **Hydrocortisone 1% cream**: Apply twice daily for skin rashes/itching\n- **Calamine Lotion**: For hives or insect bite reactions\n- Note: If throat swells or breathing is difficult, call emergency immediately (anaphylaxis)",
    homecare: "- Identify and avoid triggers (dust, pollen, pet dander, specific foods)\n- Use air purifiers and keep windows closed during high pollen season\n- Shower after coming indoors\n- Apply cold compress to itchy skin",
  },
  BACK_PAIN: {
    conditions: "**Muscle Strain/Spasm** (Prob: Very High), **Disc Issues** (Prob: Medium), **Poor Posture** (Prob: High), **Kidney Stones** (Prob: Low — if flank pain with fever/blood in urine)",
    medicines: "- **Ibuprofen 400mg**: With food, 3 times daily for 3–5 days\n- **Diclofenac 50mg Gel**: Apply topically to painful area 3–4 times daily\n- **Muscle Relaxant (Baclofen/Methocarbamol)**: Only if prescribed\n- **Paracetamol 1000mg**: Every 6–8 hrs as an alternative to NSAIDs",
    homecare: "- Apply warm compress for 15–20 mins, 3–4 times daily\n- Rest but avoid complete bed rest > 2 days (slows healing)\n- Gentle stretching and walking\n- Improve sitting posture; use lumbar support",
  },
  DIABETES_QUERY: {
    conditions: "**Type 2 Diabetes** (Prob: High if elevated sugar), **Pre-Diabetes** (Prob: High), **Hypoglycemia (Low Sugar)** (Prob: Medium if symptoms after missing meals)",
    medicines: "- **Metformin 500–1000mg**: With meals (Rx — doctor must prescribe)\n- **Glibenclamide 2.5–5mg**: With breakfast (Rx)\n- **For Hypoglycemia**: 15g of fast sugar immediately (glucose tablets, juice, sugar in water)\n- Note: NEVER adjust diabetes medication without a doctor's guidance",
    homecare: "- Monitor blood sugar regularly\n- Eat a low glycemic diet (whole grains, vegetables, lean protein)\n- Exercise 30 mins daily\n- Avoid sugar-sweetened drinks completely",
  },
};

// ─── UTILITIES ─────────────────────────────────────────────────
function showToast(msg, isError = false) {
  const t = document.getElementById('toast');
  t.innerHTML = isError ? `❌ ${msg}` : `✅ ${msg}`;
  t.style.background = isError ? 'rgba(220,38,38,0.95)' : 'rgba(5,150,105,0.95)';
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 3500);
}

window.openModal = function(id) {
  document.getElementById(id)?.classList.add('active');
};

window.closeModal = function(id) {
  document.getElementById(id)?.classList.remove('active');
};

let confirmActionCallback = null;
window.showConfirm = function(text, callback) {
  document.getElementById('confirmModalText').textContent = text;
  confirmActionCallback = callback;
  window.openModal('confirmModal');
};

// ─── VIEW MANAGEMENT ───────────────────────────────────────────
function switchView(viewName) {
  document.querySelectorAll('.view-container').forEach(v => v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));

  const activeView = document.getElementById(`${viewName}View`);
  if (activeView) activeView.classList.add('active');

  const navItem = document.querySelector(`.nav-item[data-view="${viewName}"]`);
  if (navItem) navItem.classList.add('active');

  // Update navbar title using i18n if possible
  const titleKey = viewName === 'analysis' ? 'dashboard' : viewName;
  const i18nTitle = window.i18n ? window.i18n.t(titleKey) : viewName;
  document.getElementById('viewTitle').textContent = i18nTitle;
}

function renderLanguageSwitcher() {
  const btn = document.getElementById('langBtn');
  const dropdown = document.getElementById('langDropdown');
  if(!btn || !dropdown) return;

  // Toggle dropdown
  btn.onclick = (e) => {
    e.stopPropagation();
    dropdown.classList.toggle('open');
    btn.classList.toggle('open');
  };

  document.addEventListener('click', () => {
    dropdown.classList.remove('open');
    btn.classList.remove('open');
  });

  const current = SUPPORTED_LANGS.find(l => l.code === state.currentLang) || SUPPORTED_LANGS[0];
  document.getElementById('langFlagBadge').textContent = current.flag;
  document.getElementById('langBtnLabel').textContent = current.name;

  dropdown.innerHTML = '';
  SUPPORTED_LANGS.forEach(lang => {
    const opt = document.createElement('div');
    opt.className = `lang-option ${lang.code === state.currentLang ? 'active' : ''}`;
    opt.innerHTML = `
      <span class="flag">${lang.flag}</span>
      <div style="display:flex; flex-direction:column">
        <span class="lang-name">${lang.name}</span>
        <span class="lang-native">${lang.native}</span>
      </div>
    `;
    opt.onclick = async () => {
      state.currentLang = lang.code;
      if (window.i18n) {
        await window.i18n.setLanguage(lang.code);
      }
      if (window.voiceInput) {
        window.voiceInput.setLanguage(lang.code);
      }
      renderLanguageSwitcher();
      switchView(document.querySelector('.nav-item.active')?.dataset.view || 'analysis');
    };
    dropdown.appendChild(opt);
  });
}

function updateTheme(theme) {
  state.theme = theme;
  document.body.setAttribute('data-theme', theme);
  localStorage.setItem('mediscan_theme', theme);
  const btn = document.getElementById('themeToggle');
  btn.innerHTML = theme === 'dark' ? '☀️' : '🌙';
}

// ─── AUTH LOGIC ──────────────────────────────────────────────
function handleLogin() {
  const user = document.getElementById('usernameInput').value;
  if (user) {
    state.isLoggedIn = true;
    state.currentUser = user;
    sessionStorage.setItem('mediscan_auth', 'true');
    sessionStorage.setItem('mediscan_user', user);
    document.getElementById('loginView').style.display = 'none';
    document.getElementById('appView').style.display = 'flex';
    showToast(`Welcome back, ${user}`);
    renderDashboard();
  } else {
    showToast("Please enter a username", true);
  }
}

function handleLogout() {
  sessionStorage.removeItem('mediscan_auth');
  sessionStorage.removeItem('mediscan_user');
  location.reload();
}

// ─── PATIENT MANAGEMENT ───────────────────────────────────────
function renderPatients() {
  const grid = document.getElementById('patientsGrid');
  grid.innerHTML = '';
  state.patients.forEach((p, idx) => {
    const initials = p.name ? p.name.substring(0,2).toUpperCase() : 'PT';
    const card = document.createElement('div');
    card.className = 'data-card patient-card';
    card.innerHTML = `
      <div class="card-top">
        <div class="patient-avatar-circle">${initials}</div>
        <div style="flex:1; margin-left: 14px;">
           <h4 class="card-title-small" style="margin-bottom:4px;">${p.name}</h4>
           <p style="font-size: 0.85rem; color: var(--text-muted);">${p.gender || 'Not Specified'} • ${p.age} Yrs</p>
           <div class="patient-meta-tags">
             <span class="card-tag tag-blue">${p.blood || 'Unknown'} Blood</span>
             <span class="card-tag tag-green">${(p.history && p.history.length) || 0} Visits</span>
           </div>
        </div>
      </div>
      <div style="margin-top: 1rem; display: flex; justify-content: flex-end; border-top: 1px solid var(--glass-border); padding-top: 10px;">
        <button onclick="deletePatient(${idx})" style="padding: 5px 12px; color: var(--red); font-size:0.8rem; font-weight:700; border: none; background: rgba(220,38,38,0.1); border-radius:100px; cursor:pointer;">Delete Patient</button>
      </div>
    `;
    grid.appendChild(card);
  });
}

function addPatient() {
  window.openModal('patientModal');
}

window.deletePatient = function(idx) {
  window.showConfirm("This will permanently delete this patient from your records.", () => {
    state.patients.splice(idx, 1);
    localStorage.setItem('mediscan_patients', JSON.stringify(state.patients));
    renderPatients();
    updatePatientSelect();
    showToast("Patient Deleted");
  });
};

function updatePatientSelect() {
  const sel = document.getElementById('patientSelect');
  if(!sel) return;
  sel.innerHTML = '<option value="guest">Guest Session</option>';
  state.patients.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.name;
    opt.textContent = `${p.name} (${p.age} Yrs)`;
    sel.appendChild(opt);
  });
}

// ─── MEDICINE DB LOGIC ────────────────────────────────────────
function renderMedicines(filter = "") {
  const grid = document.getElementById('medicinesGrid');
  if(!grid) return;
  grid.innerHTML = '';
  const list = filter 
    ? MEDICINES_DB.filter(m => m.name.toLowerCase().includes(filter.toLowerCase()) || m.usage.toLowerCase().includes(filter.toLowerCase()))
    : MEDICINES_DB;

  list.forEach(m => {
    const tagColor = {
      'General': 'tag-green', 'Allergy': 'tag-blue', 'Respiratory': 'tag-blue',
      'Digestive': 'tag-violet', 'Prescription': 'tag-red', 'Pain': 'tag-red',
      'Skin': 'tag-amber', 'Supplement': 'tag-green'
    }[m.category] || 'tag-green';
    const card = document.createElement('div');
    card.className = 'data-card';
    card.innerHTML = `
      <div class="card-top">
        <span class="card-icon-small">💊</span>
        <span class="card-tag ${tagColor}">${m.category}</span>
      </div>
      <div>
        <h4 class="card-title-small">${m.name}</h4>
        <p style="font-size:0.82rem; color:var(--text-muted); margin:2px 0;"><em>${m.type}</em></p>
        <p style="font-size: 0.88rem; margin: 6px 0;"><strong>✅ Usage:</strong> ${m.usage}</p>
        <p style="font-size: 0.82rem; color: var(--cyan);"><strong>💊 Dosage:</strong> ${m.dosage}</p>
        <p style="font-size: 0.78rem; color: var(--amber); margin-top:4px;"><strong>⚠️ Side Effects:</strong> ${m.sideEffects}</p>
      </div>
    `;
    grid.appendChild(card);
  });
}


// ─── ERROR BOUNDARY ───────────────────────────────────────────
window.onerror = function(msg, url, lineNo, columnNo, error) {
  const errorMsg = `Error: ${msg} at line ${lineNo}`;
  console.error(errorMsg, error);
  if (typeof showToast === 'function') {
    showToast(errorMsg, true);
  }
  return false;
};

// ─── ANALYSIS ENGINE (Gemini + Simulation) ─────────────────────
async function analyzeSymptoms() {
  const inputEl = document.getElementById('symptomsInput');
  if (!inputEl) return;
  const symptoms = inputEl.value.trim();
  const loader = document.getElementById('loadingState');
  const analyzeBtn = document.getElementById('analyzeBtn');
  
  if (!symptoms) {
    showToast("Please describe symptoms first", true);
    return;
  }

  if (loader) loader.style.display = 'flex';
  if (analyzeBtn) analyzeBtn.disabled = true;

  try {
    let result = "";
    const apiKey = String(state.apiKey || "").trim();
    
    // Validate API Key format
    if (apiKey && apiKey.length > 5) {
       const langName = SUPPORTED_LANGS.find(l => l.code === state.currentLang)?.name || 'English';
       const ageGroup = document.querySelector('input[name="ageGroup"]:checked')?.value || 'adult';
       const prompt = `You are MediScan, an expert AI medical assistant with deep knowledge of pharmacology and clinical medicine.

Patient Symptoms: ${symptoms}
Age Group: ${ageGroup}
Response Language: ${langName.toUpperCase()}

IMPORTANT: Respond ENTIRELY in ${langName.toUpperCase()} language including all headings and text.

Provide a thorough structured analysis with these exact sections:

## 🔍 Possible Conditions
List the top 3-5 most likely conditions based on the symptoms, with estimated probability (High/Medium/Low) and brief explanation for each.

## 💊 Suggested Medicines
For each relevant OTC medicine, specify:
- Medicine name and type
- Exact dosage for the age group
- When and how to take it
- Any important warnings
Clearly label which medicines require a prescription (Rx).

## 🏠 Home Care Advice
Provide 4-6 specific, actionable home care tips relevant to the symptoms.

## ⚠️ When to See a Doctor
List specific warning signs or conditions that should prompt immediate medical attention.

## 📋 Disclaimer
Include a clear notice that this is AI-generated information and not a substitute for professional medical diagnosis or treatment.`;
       result = await callGeminiAPI(prompt, apiKey);
    } else {
       // SIMULATION MODE
       await new Promise(r => setTimeout(r, 1200));
       result = simulateAnalysis(symptoms);
       showToast("Simulation Mode: Results are based on presets.", false);
    }
    
    displayResults(result);
  } catch (err) {
    console.error("Analysis Error:", err);
    showToast(`Error: ${err.message || "Failed to connect to AI server"}`, true);
    // Fallback to simulation on failure
    const fallback = simulateAnalysis(symptoms);
    displayResults(fallback + "\n\n> NOTE: Real-time analysis failed. Showing simulated result.");
  } finally {
    if (loader) loader.style.display = 'none';
    if (analyzeBtn) analyzeBtn.disabled = false;
  }
}

function simulateAnalysis(input) {
  const low = input.toLowerCase();

  // Keyword overrides for specific requested conditions
  if (low.includes('blood') || low.includes('black stool') || low.includes('dehydration') || low.includes('unable to eat') || low.includes('severe right pain')) {
    return '## 🚨 Emergency signs\n\n- blood in stool\n- blood in vomit\n- black stool\n- severe dehydration\n- severe right-side pain\n- high fever\n- unable to eat or drink';
  }
  
  if (low.includes('burning') || low.includes('empty stomach') || low.includes('sour') || low.includes('acidity') || low.includes('gastritis')) {
    return '## 🔥 Gastritis / Acidity\n\n**Possible symptoms**\n- Burning pain in upper stomach\n- Chest burning / heartburn\n- Sour taste in mouth\n- Nausea\n- Vomiting\n- Loss of appetite\n- Bloating\n- Burping\n- Stomach pain after spicy food\n- Pain when stomach is empty\n- Feeling full quickly\n- Mild upper abdomen tenderness\n\n**Possible causes**\n- Spicy/oily food\n- Skipping meals\n- Too much tea/coffee\n- Stress\n- Painkiller tablets on empty stomach\n- Infection\n\n**Suggested medicines (general info)**\n- **Pantoprazole 20–40 mg** → before breakfast\n- **Antacid syrup/tablet** → after food\n- **Domperidone 10 mg** → for nausea\n\n**Home care**\n- Eat small meals\n- Avoid spicy food\n- Do not sleep immediately after eating\n- Drink warm water';
  }
  
  if (low.includes('heavy stomach') || low.includes('indigestion') || low.includes('fullness') || low.includes('gas ') || low.includes('burp')) {
     return '## 🍛 Indigestion / Gas / Dyspepsia\n\n**Possible symptoms**\n- Heavy stomach\n- Fullness after eating\n- Burping\n- Gas\n- Bloating\n- Mild cramps\n- Nausea\n- Food coming back to throat\n- Upper stomach discomfort\n- Feeling food is not digested properly\n\n**Possible causes**\n- Eating too fast\n- Junk food\n- Cold drinks\n- Oily food\n- Overeating\n\n**Suggested medicines**\n- **Antacid**\n- **Simethicone** for gas\n- **Pantoprazole**\n- **Digestive enzyme syrup** (if advised)\n\n**Home care**\n- Walk 10–15 min after food\n- Ginger tea\n- Warm water\n- Avoid soda / cool drinks';
  }
  
  if (low.includes('food poisoning') || low.includes('watery diarrhea') || low.includes('stale') || low.includes('outside food') || low.includes('bad-smelling stool')) {
    return '## 🤢 Food Poisoning / Gastroenteritis\n\n**Possible symptoms**\n- Sudden stomach cramps\n- Vomiting\n- Loose stools\n- Watery diarrhea\n- Nausea\n- Fever\n- Weakness\n- Sweating\n- Body pain\n- Headache\n- Symptoms after outside food\n- Bad-smelling stool\n\n**Possible causes**\n- Outside food\n- Stale food\n- Unclean water\n- Street food\n- Viral infection\n\n**Suggested medicines**\n- **ORS** → 1 sachet in 1L water\n- **Domperidone** → vomiting\n- **Loperamide** → loose stools (avoid if fever or blood)\n- **Paracetamol** → fever\n\n**Home care**\n- Coconut water\n- ORS\n- Banana\n- Rice / toast\n- Rest';
  }
  
  if (low.includes('ibs') || low.includes('alternate diarrhea') || low.includes('mucus') || low.includes('urgent toilet')) {
    return '## 💨 IBS (Irritable Bowel Syndrome)\n\n**Possible symptoms**\n- Repeated stomach pain\n- Lower abdomen cramps\n- Bloating\n- Gas\n- Diarrhea\n- Constipation\n- Alternate diarrhea + constipation\n- Mucus in stool\n- Urgent toilet feeling\n- Pain better after stool\n- Stress-related symptoms\n\n**Possible causes**\n- Stress\n- Anxiety\n- Certain foods\n- Poor sleep\n- Irregular meals\n\n**Suggested medicines**\n- **Probiotics**\n- **ORS** if diarrhea\n- **Fiber supplement** if constipation\n- Antispasmodic (doctor advice)\n\n**Home care**\n- Avoid stress\n- Regular sleep\n- Low spicy foods\n- More water';
  }
  
  if (low.includes('appendicitis') || low.includes('lower right') || low.includes('belly button') || low.includes('sharp stabbing')) {
    return '## ⚠️ Appendicitis (Important)\n\n**Possible symptoms**\n- Pain starts near belly button\n- Moves to **lower right abdomen**\n- Sharp stabbing pain\n- Fever\n- Vomiting\n- Loss of appetite\n- Pain while walking\n- Pain while coughing\n- Stomach swelling\n- Pain worsens every hour\n\n**Suggested action**\n🚨 **Immediate hospital visit**\nDo not depend only on tablets.\n\n<img src="https://my.clevelandclinic.org/-/scassets/images/org/health/articles/right-side-abdominal-pain.jpg" style="max-width:100%; border-radius:10px; margin-top:10px;">';
  }

  let base;
  if (low.includes('head') || low.includes('migraine')) {
    base = MOCK_LEVELS.HEADACHE;
  } else if (low.includes('stomach') || low.includes('vomit') || low.includes('nausea') || low.includes('diarrhea') || low.includes('abdomen') || low.includes('indigestion')) {
    base = MOCK_LEVELS.STOMACH;
  } else if (low.includes('allerg') || low.includes('hives') || low.includes('itch') || low.includes('rash') || low.includes('sneez')) {
    base = MOCK_LEVELS.ALLERGY;
  } else if (low.includes('back') || low.includes('spine') || low.includes('lumbar') || low.includes('muscle')) {
    base = MOCK_LEVELS.BACK_PAIN;
  } else if (low.includes('cold') || low.includes('runny') || low.includes('blocked nose')) {
    base = MOCK_LEVELS.COLD;
  } else if (low.includes('sugar') || low.includes('diabet') || low.includes('thirst') || low.includes('glucose')) {
    base = MOCK_LEVELS.DIABETES_QUERY;
  } else if (low.includes('cough') || low.includes('throat') || low.includes('wheez')) {
    base = MOCK_LEVELS.COUGH;
  } else {
    base = MOCK_LEVELS.FEVER;
  }

  return `
## 🔍 Possible Conditions
${base.conditions}

## 💊 Suggested Medicines
${base.medicines}

## 🏠 Home Care Advice
${base.homecare}

## 📋 Disclaimer
⚠️ This is a SIMULATED analysis for demonstration purposes only. Always consult a qualified medical doctor before taking any medication.
`;
}

async function callGeminiAPI(prompt, key) {
  try {
    const res = await fetch(`${GEMINI_API_BASE}?key=${key}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.4,
          maxOutputTokens: 2048
        }
      })
    });

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData?.error?.message || `API Error: ${res.status}`);
    }

    const data = await res.json();
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    if (!text) {
      throw new Error("Gemini returned an empty or invalid response. Please try again.");
    }

    return text;
  } catch (err) {
    console.error("Gemini API Failure:", err);
    throw err;
  }
}

function displayResults(markdown) {
  if (!markdown) {
    showToast("No analysis data received", true);
    return;
  }
  const container = document.getElementById('resultContent');
  const section = document.getElementById('resultsSection');
  
  // Basic markdown parser logic
  container.innerHTML = markdown
    .replace(/## (.+)/g, '<h3 style="margin-top: 1.5rem; color: var(--cyan);">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/- (.+)/g, '<li>$1</li>')
    .replace(/\n/g, '<br>');
  
  section.classList.add('active');
  section.scrollIntoView({ behavior: 'smooth' });

  // SAVE TO PATIENT HISTORY (New Feature)
  const patientSelect = document.getElementById('patientSelect');
  if (!patientSelect) return;

  const patientName = patientSelect.value;
  if (patientName && patientName !== 'guest') {
    const patient = state.patients.find(p => p.name === patientName);
    if (patient) {
      // Ensure history array exists
      if (!Array.isArray(patient.history)) {
        patient.history = [];
      }
      
      patient.history.push({
        date: new Date().toLocaleDateString(),
        symptoms: document.getElementById('symptomsInput')?.value || "Not recorded",
        result: markdown
      });
      localStorage.setItem('mediscan_patients', JSON.stringify(state.patients));
      showToast(`Saved to ${patientName}'s history`);
    }
  }
}

// ─── INITIALIZATION ───────────────────────────────────────────
function init() {
  // API Status check
  const statusLabel = document.getElementById('apiStatusLabel');
  if (statusLabel) {
    statusLabel.textContent = state.apiKey ? 'Gemini API Connected' : 'Simulation Mode Active';
  }

  // Auth check
  if (state.isLoggedIn) {
     document.getElementById('loginView').style.display = 'none';
     document.getElementById('appView').style.display = 'flex';
     renderDashboard();
  }

  // Nav listeners
  document.querySelectorAll('.nav-item[data-view]').forEach(item => {
    item.addEventListener('click', () => switchView(item.dataset.view));
  });

  // Action listeners
  document.getElementById('loginBtn')?.addEventListener('click', handleLogin);
  document.getElementById('logoutBtn')?.addEventListener('click', handleLogout);
  document.getElementById('themeToggle')?.addEventListener('click', () => updateTheme(state.theme === 'light' ? 'dark' : 'light'));
  document.getElementById('analyzeBtn')?.addEventListener('click', analyzeSymptoms);
  document.getElementById('addPatientBtn')?.addEventListener('click', addPatient);
  document.getElementById('medicineSearch')?.addEventListener('input', (e) => renderMedicines(e.target.value));
  document.getElementById('printBtn')?.addEventListener('click', () => window.print());
  document.getElementById('copyBtn')?.addEventListener('click', () => {
    const text = document.getElementById('resultContent').innerText;
    navigator.clipboard.writeText(text).then(() => showToast("Copied to clipboard!"));
  });

  // Settings listeners
  document.getElementById('saveApiKeyBtn')?.addEventListener('click', () => {
    const key = document.getElementById('apiKeySettingInput').value.trim();
    if (key) {
      state.apiKey = key;
      localStorage.setItem('mediscan_api_key', key);
      showToast("API Key Saved Successfully");
      updateSettingsStatus();
    }
  });

  document.getElementById('saveProfileBtn')?.addEventListener('click', () => {
    const name = document.getElementById('profileNameInput').value.trim();
    if (name) {
      state.currentUser = name;
      localStorage.setItem('mediscan_user', name);
      showToast("Profile Updated");
    }
  });

  document.getElementById('clearDataBtn')?.addEventListener('click', () => {
    window.showConfirm("Are you sure? All patient history will be permanently lost.", () => {
      localStorage.clear();
      location.reload();
    });
  });

  document.getElementById('confirmModalActionBtn')?.addEventListener('click', () => {
    if (confirmActionCallback) confirmActionCallback();
    window.closeModal('confirmModal');
  });

  document.getElementById('savePatientModalBtn')?.addEventListener('click', () => {
    const name = document.getElementById('modalPatientName').value.trim();
    const age = document.getElementById('modalPatientAge').value.trim();
    const gender = document.getElementById('modalPatientGender').value;
    const blood = document.getElementById('modalPatientBlood').value;
    
    if(!name || !age) {
       showToast("Please provide Name and Age", true);
       return;
    }
    state.patients.push({ name, age, gender, blood, history: [] });
    localStorage.setItem('mediscan_patients', JSON.stringify(state.patients));
    renderPatients();
    updatePatientSelect();
    showToast("Patient Added");
    window.closeModal('patientModal');
    document.getElementById('modalPatientName').value = '';
    document.getElementById('modalPatientAge').value = '';
  });

  // Data init
  renderPatients();
  renderMedicines();
  updatePatientSelect();
  renderLanguageSwitcher();
  updateSettingsStatus();

  if (window.i18n) {
    window.i18n.setLanguage(state.currentLang);
  }

  // Load current values
  const apiInput = document.getElementById('apiKeySettingInput');
  if(apiInput) apiInput.value = state.apiKey;
  const profileInput = document.getElementById('profileNameInput');
  if(profileInput) profileInput.value = state.currentUser;

  // Clear button
  document.getElementById('clearBtn')?.addEventListener('click', () => {
    const input = document.getElementById('symptomsInput');
    if(input) input.value = '';
    document.getElementById('resultsSection')?.classList.remove('active');
  });
}

function updateSettingsStatus() {
  const statusEl = document.getElementById('apiStatusMessage');
  const statusLabel = document.getElementById('apiStatusLabel');
  const apiKey = state.apiKey || "";
  const isReal = apiKey.length > 5;
  
  if (statusEl) {
    statusEl.innerHTML = isReal ? '<span style="color:var(--green)">✓ GEMINI LIVE CONNECTED</span>' : 'SIMULATION MODE ACTIVE';
  }
  if (statusLabel) {
    statusLabel.textContent = isReal ? 'Gemini API Connected' : 'Simulation Mode Active';
  }
}

function renderDashboard() {
  console.log("Dashboard Rendered");
  renderPatients();
  renderMedicines();
  renderLanguageSwitcher();
}

// Expose globals for HTML inline events
window.addSymptom = (text) => {
  const input = document.getElementById('symptomsInput');
  input.value += (input.value ? ', ' : '') + text;
};

document.addEventListener('DOMContentLoaded', init);
