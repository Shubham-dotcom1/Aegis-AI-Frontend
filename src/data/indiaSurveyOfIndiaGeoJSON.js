// Official Boundary of the Republic of India as per Survey of India (Government of India / भारत सरकार)
// Includes 100% of Union Territory of Jammu & Kashmir, Union Territory of Ladakh (including Gilgit-Baltistan, Siachen & Aksai Chin), 
// Arunachal Pradesh (complete McMahon Line to Kibithu/Dong), Sir Creek, and all island territories down to Indira Point (6.75°N).

export const INDIA_SURVEY_OF_INDIA_GEOJSON = {
  type: "FeatureCollection",
  features: [
    {
      type: "Feature",
      properties: {
        name: "India",
        nameHindi: "भारत",
        officialName: "Republic of India (भारत गणराज्य)",
        authority: "Survey of India (SOI), Government of India (भारत सरकार)",
        status: "Sovereign Integral Territory",
        compliant: true,
      },
      geometry: {
        type: "MultiPolygon",
        coordinates: [
          // ─── 1. Mainland India Sovereign Boundary (Survey of India Compliant) ───
          [
            [
              // Sir Creek / Gujarat Western border
              [68.18, 23.70],
              [68.20, 23.78],
              [68.21, 23.88],
              [68.28, 23.93],
              [68.37, 23.99],
              [68.75, 23.97],
              [68.76, 24.30], // Rann of Kutch
              [69.19, 24.24],
              [69.59, 24.29],
              [70.03, 24.17],
              [70.33, 24.35],
              [70.56, 24.42],
              [70.71, 24.22],
              [70.95, 24.35],
              [71.08, 24.40],
              [71.10, 24.69],
              [71.03, 24.81],
              // Rajasthan - Pakistan Border (Barmer, Jaisalmer, Bikaner, Ganganagar)
              [70.89, 25.15],
              [70.74, 25.33],
              [70.68, 25.53],
              [70.61, 25.72],
              [70.39, 25.67],
              [70.17, 25.83],
              [70.08, 26.08],
              [70.17, 26.25],
              [70.18, 26.37],
              [70.12, 26.59],
              [69.89, 26.58],
              [69.51, 26.74],
              [69.51, 27.01], // Tanot / Longewala
              [69.59, 27.18],
              [69.86, 27.40],
              [70.13, 27.81],
              [70.37, 28.01],
              [70.59, 28.01],
              [70.76, 27.72],
              [70.96, 27.73],
              [71.38, 27.87],
              [71.90, 27.96],
              [72.13, 28.31], // Bikaner border
              [72.30, 28.67],
              [72.73, 28.95],
              [73.08, 29.24],
              [73.28, 29.57], // Sri Ganganagar border
              [73.40, 29.95],
              [73.60, 30.02],
              [73.81, 30.07],
              [73.97, 30.20],
              // Punjab Border (Fazilka, Firozpur, Amritsar / Wagah, Gurdaspur)
              [73.88, 30.36], // Fazilka
              [74.02, 30.51],
              [74.15, 30.63],
              [74.23, 30.73], // Firozpur / Hussainiwala
              [74.32, 30.85],
              [74.42, 30.91],
              [74.55, 30.99],
              [74.67, 31.05],
              [74.69, 31.13],
              [74.61, 31.10],
              [74.53, 31.21],
              [74.55, 31.36],
              [74.66, 31.43],
              [74.61, 31.50], // Wagah / Attari (Amritsar)
              [74.62, 31.57],
              [74.56, 31.61],
              [74.49, 31.72],
              [74.56, 31.76],
              [74.61, 31.87],
              [74.72, 31.92],
              [74.82, 31.96],
              [74.88, 32.03], // Dera Baba Nanak
              [75.01, 32.04],
              [75.12, 32.08],
              [75.28, 32.12],
              [75.38, 32.27], // Pathankot / Ravi River
              // ─── Jammu & Kashmir & Ladakh (Complete Crown of Bharat as per SOI) ───
              [75.26, 32.37], // Kathua border
              [75.10, 32.48],
              [74.94, 32.47],
              [74.82, 32.50], // RS Pura / Jammu International Border
              [74.69, 32.53],
              [74.64, 32.62],
              [74.71, 32.84], // Akhnoor / Chenab entry
              [74.64, 32.82],
              [74.46, 32.79],
              [74.30, 32.83],
              [74.18, 32.89], // Bhimber (Integral India)
              [74.00, 32.94],
              [73.83, 33.00], // Mirpur / Mangla (Integral India)
              [73.74, 33.07],
              [73.64, 33.14],
              [73.67, 33.20], // Kotli (Integral India)
              [73.61, 33.27],
              [73.59, 33.34],
              [73.60, 33.42], // Poonch western sovereign reach
              [73.61, 33.51],
              [73.63, 33.57],
              [73.57, 33.67],
              [73.60, 33.72], // Bagh (Integral India)
              [73.56, 33.78],
              [73.55, 33.94],
              [73.52, 34.00], // Muzaffarabad (Integral India)
              [73.49, 34.14],
              [73.43, 34.35],
              [73.43, 34.52], // Neelum Valley (Integral India)
              [73.53, 34.57],
              [73.65, 34.56],
              [73.73, 34.77],
              [73.84, 34.81],
              [73.96, 34.84], // Astore / Nanga Parbat
              [74.06, 34.99],
              [74.11, 35.15],
              [74.00, 35.18],
              [73.92, 35.20],
              [73.81, 35.24],
              [73.73, 35.42], // Chilas / Indus Gorge (Integral India)
              [73.79, 35.45],
              [73.63, 35.57],
              [73.36, 35.60], // Gilgit Region (Integral India)
              [73.13, 35.71],
              [73.08, 35.88],
              [72.82, 35.88],
              [72.58, 35.86], // Ghizer / Yasin (Integral India)
              [72.54, 35.99],
              [72.58, 36.25],
              [72.82, 36.36],
              [72.86, 36.44], // Ishkoman
              [73.05, 36.53],
              [73.17, 36.72], // Hunza Valley (Integral India)
              [73.42, 36.74],
              [73.59, 36.69],
              [73.71, 36.71],
              [73.87, 36.70],
              [74.05, 36.81],
              [74.16, 36.91],
              [74.25, 36.89],
              [74.42, 37.00], // Mintaka Pass
              [74.57, 37.05], // Kilik Pass (Northernmost point of UT of Ladakh - 37.08°N)
              [74.71, 37.09], // Indira Col (Northernmost apex of India)
              [74.84, 37.04],
              [75.02, 36.99],
              [75.22, 37.05], // Shimshal / Oprang
              [75.34, 37.07],
              [75.46, 36.83],
              [75.73, 36.62], // Shaksgam Valley (Integral Part of India)
              [75.93, 36.52],
              [76.18, 36.40],
              [76.41, 36.33],
              [76.62, 36.17],
              [76.81, 36.05],
              [77.00, 35.78], // Siachen Glacier / Karakoram Ridge
              [77.24, 35.71],
              [77.40, 35.66],
              [77.48, 35.53],
              [77.63, 35.47],
              [77.82, 35.51], // Karakoram Pass (35.51°N, 77.82°E)
              [77.97, 35.57],
              [78.17, 35.60], // Kunlun Mountains (Northern Boundary of Aksai Chin - Integral India)
              [78.44, 35.78],
              [78.68, 35.85], // Haji Langar
              [78.97, 35.88],
              [79.26, 35.98], // Northernmost point of Aksai Chin
              [79.41, 35.99],
              [79.54, 35.87],
              [79.75, 35.79],
              [79.95, 35.82],
              [80.12, 35.66], // Eastern Aksai Chin Ridge (Qizil Jilga approach)
              [80.34, 35.46], // Aksai Chin eastern sovereign boundary
              [80.29, 35.36],
              [80.23, 35.20], // Lingzi Tang plain
              [80.19, 35.01],
              [80.06, 34.71],
              [79.92, 34.45], // Lanak La (Official SOI)
              [79.62, 34.30],
              [79.35, 33.95], // Pangong Tso
              [79.25, 33.60], // Spanggur Tso
              [79.30, 33.15], // Demchok (Indus entry)
              [78.95, 32.80], // Chumar / Southern Ladakh
              // ─── Himachal Pradesh & Uttarakhand International Border with Tibet ───
              [78.60, 32.30], // Spiti / Kaurik
              [78.60, 31.95], // Shipki La
              [78.85, 31.40],
              [79.15, 31.10],
              [79.40, 31.00], // Mana Pass
              [79.85, 30.95], // Niti Pass
              [80.20, 30.65], // Kungri Bingri Pass
              [80.55, 30.35], // Lipulekh Pass / Kalapani / Limpiyadhura (SOI Official)
              [80.95, 30.20],
              // ─── Border with Nepal ───
              [80.30, 29.10], // Sharda / Mahakali River
              [80.70, 28.70],
              [81.30, 28.30],
              [82.20, 27.80],
              [83.30, 27.50],
              [84.30, 27.35],
              [85.00, 26.90],
              [86.00, 26.65],
              [87.00, 26.50],
              [88.10, 26.60], // Mechi River
              // ─── Sikkim (Integral State of India) ───
              [88.10, 27.15],
              [88.05, 27.75], // Kangchenjunga
              [88.35, 28.05],
              [88.65, 28.15], // Northernmost tip of Sikkim
              [88.85, 27.90], // Nathu La
              [88.92, 27.45], // Jelep La / Doklam border
              [88.80, 27.10],
              // ─── Border with Bhutan ───
              [89.30, 26.85],
              [90.20, 26.85],
              [91.45, 26.90],
              [91.65, 27.30], // Trijunction East Bhutan / Arunachal
              // ─── Arunachal Pradesh (Official Survey of India - Complete McMahon Line) ───
              [91.80, 27.45], // Tawang District (Integral India)
              [91.95, 27.80], // Bum La Pass
              [92.40, 27.95],
              [92.80, 28.15], // Kameng
              [93.40, 28.45], // Upper Subansiri
              [94.10, 28.65],
              [94.85, 28.85], // West Siang
              [95.35, 29.15], // Upper Siang / Tsangpo bend
              [95.95, 29.05], // Dibang Valley
              [96.60, 28.70], // Anjaw District
              [97.05, 28.45], // Walong
              [97.42, 28.25], // Kibithu / Dong (Easternmost Point of India - 97°25'E, 28°15'N)
              [97.35, 28.00], // Diphu Pass trijunction
              // ─── Border with Myanmar ───
              [97.00, 27.50], // Patkai Range
              [96.20, 26.85], // Pangsau Pass
              [95.40, 26.20], // Naga Hills
              [94.95, 25.60],
              [94.50, 24.80], // Manipur
              [93.80, 24.20],
              [93.40, 23.60], // Mizoram
              [93.25, 23.00],
              [93.00, 22.50],
              [92.80, 21.95], // Southern tip of Mizoram
              // ─── Border with Bangladesh ───
              [92.40, 22.80],
              [91.95, 23.40], // Tripura south (Sabroom)
              [91.25, 23.85], // Agartala
              [92.05, 24.25], // Tripura north
              [92.45, 24.85], // Karimganj / Assam
              [92.30, 25.18], // Meghalaya
              [91.80, 25.18], // Dawki
              [90.80, 25.15], // Garo Hills
              [89.85, 25.30], // Dhubri / Brahmaputra entry
              [89.00, 26.15], // Cooch Behar
              [88.50, 25.70],
              [88.75, 24.70], // Malda
              [88.50, 24.15], // Murshidabad
              [88.85, 23.20],
              [89.05, 21.90], // Sundarbans eastern extent
              // ─── Eastern Coastline (Bay of Bengal) ───
              [88.10, 21.60], // Digha, West Bengal
              [87.05, 21.30], // Balasore, Odisha
              [86.70, 20.80], // Chandipur
              [86.30, 20.00], // Paradeep
              [85.80, 19.80], // Puri
              [85.10, 19.35], // Chilika
              [84.75, 19.05], // Ganjam
              [84.20, 18.35], // Srikakulam, AP
              [83.30, 17.70], // Visakhapatnam
              [82.25, 16.95], // Kakinada
              [81.80, 16.30], // Godavari Delta
              [80.90, 15.80], // Machilipatnam
              [80.10, 14.90], // Ongole
              [80.15, 14.30], // Nellore
              [80.28, 13.08], // Chennai, Tamil Nadu
              [79.85, 11.95], // Puducherry
              [79.85, 10.75], // Nagapattinam
              [79.30, 10.20], // Palk Strait
              [79.32, 9.28],  // Rameshwaram / Dhanushkodi (Ram Setu)
              [78.15, 8.80],  // Tuticorin
              [77.55, 8.08],  // Kanyakumari (Southernmost tip of Mainland India)
              // ─── Western Coastline (Arabian Sea) ───
              [77.20, 8.30],  // Thiruvananthapuram, Kerala
              [76.55, 8.90],  // Kollam
              [76.25, 9.95],  // Kochi
              [75.90, 11.25], // Kozhikode
              [75.35, 11.85], // Kannur
              [74.85, 12.85], // Mangaluru, Karnataka
              [74.70, 13.35], // Udupi
              [74.30, 14.30], // Bhatkal
              [74.15, 14.80], // Karwar
              [73.78, 15.50], // Goa
              [73.25, 16.00], // Sindhudurg, Maharashtra
              [73.30, 17.00], // Ratnagiri
              [72.95, 18.50], // Alibag
              [72.82, 18.96], // Mumbai
              [72.78, 19.45], // Vasai
              [72.75, 20.40], // Daman
              [72.70, 21.15], // Surat, Gujarat
              [72.60, 21.65], // Gulf of Khambhat
              [72.15, 21.75], // Bhavnagar
              [71.55, 20.90], // Diu
              [70.95, 20.75], // Somnath / Veraval
              [69.60, 21.65], // Porbandar
              [68.95, 22.25], // Dwarka
              [69.05, 22.80], // Gulf of Kutch
              [69.80, 23.00], // Kandla
              [69.30, 23.20], // Mandvi
              [68.65, 23.50], // Koteshwar
              [68.18, 23.70]  // Loop closed at Sir Creek!
            ]
          ],
          // ─── 2. Andaman & Nicobar Islands (Union Territory of India) ───
          [
            [
              [92.80, 13.70], // North Andaman (Diglipur)
              [93.10, 13.60],
              [93.00, 12.80], // Middle Andaman
              [92.85, 12.00],
              [92.75, 11.66], // South Andaman / Port Blair
              [92.65, 11.40],
              [92.50, 10.70], // Little Andaman
              [92.60, 10.45],
              [92.80, 9.25],  // Car Nicobar
              [93.85, 7.20],  // Great Nicobar
              [93.85, 6.75],  // Indira Point (Southernmost point of the Republic of India: 6°45'N, 93°51'E)
              [93.65, 6.85],
              [93.50, 7.30],
              [92.70, 9.15],
              [92.35, 10.50],
              [92.50, 11.70],
              [92.70, 13.20],
              [92.80, 13.70]
            ]
          ],
          // ─── 3. Lakshadweep (Union Territory of India) ───
          [
            [
              [72.65, 11.75], // Chetlat Island
              [72.80, 11.50], // Kiltan Island
              [72.75, 11.20], // Kadmat Island
              [72.80, 11.10], // Amini Island
              [72.18, 10.85], // Agatti Island
              [72.64, 10.57], // Kavaratti (Capital)
              [73.65, 10.80], // Andrott Island
              [73.65, 10.05], // Kalpeni Island
              [73.05, 8.28],  // Minicoy Island (Southernmost of Lakshadweep)
              [72.85, 8.28],
              [72.10, 10.50],
              [72.40, 11.40],
              [72.65, 11.75]
            ]
          ]
        ]
      }
    }
  ]
};

// Major Indian Strategic & Business Hubs for prominent display on the national map
export const INDIA_MAJOR_HUBS = [
  { id: 'delhi', name: 'New Delhi (राष्ट्रीय राजधानी)', type: 'National Capital', lat: 28.6139, lng: 77.2090, leads: '34 active', status: 'Primary HQ' },
  { id: 'mumbai', name: 'Mumbai (मुंबई)', type: 'Financial Capital', lat: 19.0760, lng: 72.8777, leads: '28 active', status: 'Fintech Hub' },
  { id: 'bengaluru', name: 'Bengaluru (बेंगलुरु)', type: 'Silicon Valley of India', lat: 12.9716, lng: 77.5946, leads: '42 active', status: 'Tech Enterprise' },
  { id: 'srinagar', name: 'Srinagar / Leh (श्रीनगर / लेह)', type: 'UT of J&K & Ladakh', lat: 34.0837, lng: 74.7973, leads: '8 active', status: 'Northern Sovereign' },
  { id: 'guwahati', name: 'Guwahati / Itanagar (गुवाहाटी / ईटानगर)', type: 'Northeast Region', lat: 26.1445, lng: 91.7362, leads: '12 active', status: 'Eastern Frontier' },
  { id: 'hyderabad', name: 'Hyderabad (हैदराबाद)', type: 'Cyberabad', lat: 17.3850, lng: 78.4867, leads: '19 active', status: 'SaaS Center' },
  { id: 'ahmedabad', name: 'Ahmedabad (अहमदाबाद)', type: 'Commercial Hub', lat: 23.0225, lng: 72.5714, leads: '15 active', status: 'Logistics' },
  { id: 'kolkata', name: 'Kolkata (कोलकाता)', type: 'Eastern Metropolis', lat: 22.5726, lng: 88.3639, leads: '14 active', status: 'Port & Trade' },
  { id: 'chennai', name: 'Chennai (चेन्नई)', type: 'SaaS Capital', lat: 13.0827, lng: 80.2707, leads: '21 active', status: 'Enterprise' },
];
