import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import './CouplePlanDate.css';

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type Tier = 'A' | 'B' | 'C';
type CategoryId = 'dining' | 'bars' | 'activity' | 'dog' | 'sober' | 'culture';
type TimeOfDay = 'Morning' | 'Afternoon' | 'Evening';
type TravelMode = 'Walking' | 'Transit' | 'Driving';

type Venue = {
  id: number;
  name: string;
  category: CategoryId;
  tier: Tier;
  area: string;
  lat: number;
  lng: number;
  emoji: string;
  blurb: string;
  rating: number;
  cost: number; // typical spend per person in £
  hours: string;
  duration: number; // minutes
  dress: string;
  offer: boolean;
};

type Category = { id: CategoryId; label: string; short: string; icon: string; blurb: string; tint: string; ink: string };

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

const CATEGORIES: Category[] = [
  { id: 'dining', label: 'Restaurants & Dining', short: 'Dining', icon: '🍽️', blurb: 'Tables worth booking', tint: '#fff1e6', ink: '#c2570c' },
  { id: 'bars', label: 'Bars & Pubs', short: 'Bars & Pubs', icon: '🍺', blurb: 'Pints, wine and cocktails', tint: '#f1ebff', ink: '#6d3fd6' },
  { id: 'activity', label: 'Activity Venues', short: 'Activity', icon: '🎯', blurb: 'Games and things to do', tint: '#e6f1ff', ink: '#1d64c8' },
  { id: 'dog', label: 'Dog-Friendly', short: 'Dog-Friendly', icon: '🐕', blurb: 'Bring the dog along', tint: '#fdebf1', ink: '#be2d62' },
  { id: 'sober', label: 'Sober Dating', short: 'Sober Dating', icon: '🌱', blurb: 'Alcohol-free spots', tint: '#e5f6ec', ink: '#1b7f4b' },
  { id: 'culture', label: 'Creative & Culture', short: 'Culture', icon: '🎨', blurb: 'Art, music and shows', tint: '#fdf5d8', ink: '#946c00' },
];

const TIERS: { id: Tier; range: string; symbol: string }[] = [
  { id: 'A', range: '£8–28', symbol: '£' },
  { id: 'B', range: '£28–55', symbol: '££' },
  { id: 'C', range: '£55–90', symbol: '£££' },
];

const START_TIMES: Record<TimeOfDay, number> = { Morning: 10 * 60, Afternoon: 14 * 60, Evening: 18 * 60 };
const MODE_LABEL: Record<TravelMode, string> = { Walking: 'walk', Transit: 'by transit', Driving: 'drive' };
const DISTANCES = [10, 15, 20, 30];
const STOP_COLOURS = ['#12a150', '#4c3fb8', '#f08a1c', '#e5484d', '#0e8fa8', '#c2378f'];

const stopColour = (i: number) => STOP_COLOURS[i % STOP_COLOURS.length];
const catOf = (id: CategoryId) => CATEGORIES.find((c) => c.id === id) as Category;
const tierOf = (id: Tier) => TIERS.find((t) => t.id === id) as (typeof TIERS)[number];
const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const durationText = (m: number) => (m < 60 ? `${m} min` : `${m / 60} hour${m === 60 ? '' : 's'}`);
const ukDate = (iso: string) => iso.split('-').reverse().join('/');
const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

/* ------------------------------------------------------------------ */
/* Mock data (fictional venues)                                        */
/* ------------------------------------------------------------------ */

type Row = [number, string, CategoryId, Tier, string, number, number, string, string, number, number, string, number, string, boolean];
const ROWS: Row[] = [
  [1,"Lantern Noodle Bar","dining","A","Soho",51.5144,-0.138,"🍜","Hand-pulled noodles and shared small plates at a busy counter.",4.8,24,"12:00–23:00",60,"Casual",true],
  [2,"Olive & Ember","dining","A","Soho",51.5147,-0.1398,"🥙","Wood-fired flatbreads and mezze in a candlelit corner spot.",4.3,26,"12:00–23:00",60,"Casual",true],
  [3,"The Corner Trattoria","dining","A","Covent Garden",51.5129,-0.1268,"🍝","Fresh pasta made daily, served family style.",4.3,24,"12:00–23:00",60,"Casual",false],
  [4,"Saffron House","dining","B","Soho",51.5145,-0.1341,"🍛","Modern Indian cooking with a menu built for sharing.",4.8,52,"12:00–23:00",90,"Smart casual",true],
  [5,"Marlowe Brasserie","dining","B","Soho",51.5112,-0.1368,"🥂","Classic French dishes and a long list of wines by the glass.",4.5,44,"12:00–23:00",90,"Smart casual",true],
  [6,"Kumo Izakaya","dining","B","Covent Garden",51.5105,-0.1252,"🍣","Charcoal skewers and sashimi in a low-lit Japanese tavern.",4.3,30,"12:00–23:00",90,"Smart casual",false],
  [7,"The Gilded Oak","dining","C","Soho",51.5127,-0.1327,"🥩","Dry-aged steaks in a grand room with live piano.",4.2,86,"12:00–23:00",120,"Smart",true],
  [8,"Aurelia","dining","C","Soho",51.5143,-0.1334,"🍽️","Seven-course seasonal tasting menu with matched pairings.",4.5,72,"12:00–23:00",120,"Smart",true],
  [9,"Skyline Terrace","dining","C","Covent Garden",51.5118,-0.1247,"🌆","Rooftop dining with views across the city.",4.4,67,"12:00–23:00",120,"Smart",false],
  [10,"The Fox & Fiddle","bars","A","Soho",51.5135,-0.1389,"🍺","Cosy corner pub with a fireplace and cask ales.",4.5,18,"12:00–00:00",60,"Casual",true],
  [11,"The Old Cooper","bars","A","Soho",51.5151,-0.1374,"🍻","Historic riverside pub with low beams and quiet snugs.",4.9,12,"12:00–00:00",60,"Casual",true],
  [12,"Taproom 42","bars","A","Covent Garden",51.511,-0.1237,"🍺","Rotating craft beers and a heated courtyard.",4.4,19,"12:00–00:00",60,"Casual",false],
  [13,"Velvet Hour","bars","B","Soho",51.514,-0.1289,"🍸","Speakeasy cocktail bar hidden behind a bookshop door.",4.3,33,"12:00–00:00",90,"Smart casual",true],
  [14,"Cork & Barrel","bars","B","Soho",51.5116,-0.1314,"🍷","Natural wine bar with cheese boards and jazz on vinyl.",4.9,51,"12:00–00:00",90,"Smart casual",true],
  [15,"The Brass Monkey","bars","B","Covent Garden",51.5125,-0.1209,"🎶","Lively bar with DJs from early evening.",4.8,45,"12:00–00:00",90,"Smart casual",false],
  [16,"Meridian Lounge","bars","C","Soho",51.516,-0.1375,"🌃","High-floor cocktail lounge overlooking the Thames.",4.5,76,"12:00–00:00",90,"Smart",true],
  [17,"The Champagne Parlour","bars","C","Soho",51.5107,-0.1377,"🍾","Champagne flights and oysters in an art deco room.",4.4,60,"12:00–00:00",90,"Smart",true],
  [18,"Smoked Oak Society","bars","C","Covent Garden",51.5132,-0.1235,"🥃","Whisky and rare spirits tastings led by the bar team.",4.5,87,"12:00–00:00",90,"Smart",false],
  [19,"Pixel Arcade","activity","A","Soho",51.5146,-0.1315,"🕹️","Retro arcade games and a two-player high score board.",4.3,11,"10:00–23:00",60,"Casual",true],
  [20,"Riverside Mini Golf","activity","A","Soho",51.5141,-0.1376,"⛳","Eighteen themed holes with a friendly rivalry guaranteed.",4.7,16,"10:00–23:00",60,"Casual",true],
  [21,"Willow Gardens","activity","A","Covent Garden",51.5129,-0.1249,"🌳","Lantern-lit garden paths for an easy stroll.",4.7,14,"10:00–23:00",60,"Casual",false],
  [22,"Lock & Key Rooms","activity","B","Soho",51.5146,-0.1366,"🔐","Themed escape rooms designed for two players.",4.5,36,"10:00–23:00",90,"Smart casual",true],
  [23,"Bullseye Social","activity","B","Soho",51.5135,-0.1269,"🎯","Interactive darts and shuffleboard in private booths.",4.9,48,"10:00–23:00",90,"Smart casual",true],
  [24,"Strike Lanes","activity","B","Covent Garden",51.5154,-0.1247,"🎳","Boutique bowling with booth service.",4.3,42,"10:00–23:00",90,"Smart casual",false],
  [25,"Thames by Night","activity","C","Soho",51.5134,-0.1285,"🚤","Private evening boat cruise along the river.",4.6,59,"10:00–23:00",90,"Smart casual",true],
  [26,"Apex Sim Racing","activity","C","Soho",51.5134,-0.131,"🏎️","Race each other in full-motion driving simulators.",4.4,82,"10:00–23:00",90,"Smart casual",true],
  [27,"Glasshouse Spa","activity","C","Covent Garden",51.5106,-0.1267,"🧖","Couples' thermal spa session with pool and sauna.",4.5,60,"10:00–23:00",90,"Smart casual",false],
  [28,"Paws & Pours","dog","A","Soho",51.5151,-0.1294,"☕","Dog-friendly café with treats at the counter.",4.4,21,"09:00–22:00",60,"Casual",true],
  [29,"The Wagging Tail","dog","A","Soho",51.5153,-0.1363,"🐕","Pub garden with water bowls and blankets for dogs.",4.9,25,"09:00–22:00",60,"Casual",true],
  [30,"Meadow Walk Park","dog","A","Covent Garden",51.5116,-0.1221,"🌿","Wide lawns and a fenced run for off-lead time.",4.5,14,"09:00–22:00",60,"Casual",false],
  [31,"Hound & Hearth","dog","B","Soho",51.515,-0.1345,"🍲","Gastropub that welcomes dogs at every table.",4.6,36,"09:00–22:00",90,"Smart casual",true],
  [32,"Barkside Kitchen","dog","B","Soho",51.5162,-0.1307,"🥘","Relaxed bistro with a dedicated menu for dogs.",4.6,51,"09:00–22:00",90,"Smart casual",true],
  [33,"Canine Social Club","dog","B","Covent Garden",51.5115,-0.1183,"🦴","Indoor play area for dogs and a bar for owners.",4.6,43,"09:00–22:00",90,"Smart casual",false],
  [34,"The Kennel Clubhouse","dog","C","Soho",51.5138,-0.1317,"🐾","Members-style lounge with dog sitters on hand.",4.6,66,"09:00–22:00",120,"Smart casual",true],
  [35,"Fernwood Terrace","dog","C","Soho",51.517,-0.1331,"🌺","Heated garden terrace dining with dog butlers.",4.4,84,"09:00–22:00",120,"Smart casual",true],
  [36,"River Run Picnic","dog","C","Covent Garden",51.5113,-0.1203,"🧺","Catered luxury picnic by the river for you and your dog.",4.6,87,"09:00–22:00",120,"Smart casual",false],
  [37,"Steam & Stone","sober","A","Soho",51.5125,-0.1338,"☕","Speciality coffee roastery with board games on the shelf.",4.4,12,"09:00–22:00",60,"Casual",true],
  [38,"Juniper Zero","sober","A","Soho",51.5178,-0.1348,"🍹","Alcohol-free bar serving botanical mocktails.",4.3,10,"09:00–22:00",60,"Casual",true],
  [39,"Scoop Social","sober","A","Covent Garden",51.5133,-0.1203,"🍨","Small-batch ice cream parlour open late.",4.4,11,"09:00–22:00",60,"Casual",false],
  [40,"Lotus Tea House","sober","B","Soho",51.5155,-0.1319,"🍵","Guided tea tasting in a calm, plant-filled room.",4.6,34,"09:00–22:00",90,"Smart casual",true],
  [41,"Clear Skies","sober","B","Soho",51.5142,-0.1318,"🌿","Zero-proof cocktail bar with a seasonal menu.",4.5,40,"09:00–22:00",90,"Smart casual",true],
  [42,"Cocoa Atelier","sober","B","Covent Garden",51.5103,-0.1253,"🍫","Chocolate and dessert pairing flights.",4.6,34,"09:00–22:00",90,"Smart casual",false],
  [43,"Still Water Table","sober","C","Soho",51.5112,-0.1394,"🥗","Plant-led tasting menu with non-alcoholic pairings.",4.5,69,"09:00–22:00",120,"Smart casual",true],
  [44,"The Orangery Tea","sober","C","Soho",51.5092,-0.1357,"🫖","Evening high tea under a glass roof.",4.2,78,"09:00–22:00",120,"Smart casual",true],
  [45,"Serene Bathhouse","sober","C","Covent Garden",51.5129,-0.1217,"🕯️","Private thermal suite and sound bath for two.",4.4,62,"09:00–22:00",120,"Smart casual",false],
  [46,"Northbank Gallery","culture","A","Soho",51.5135,-0.1319,"🖼️","Contemporary art gallery with late openings.",4.6,11,"10:00–23:00",90,"Casual",true],
  [47,"The Little Picture House","culture","A","Soho",51.5114,-0.1288,"🎬","Independent cinema showing classic films.",4.7,20,"10:00–23:00",90,"Casual",true],
  [48,"Page & Quill","culture","A","Covent Garden",51.5146,-0.1255,"📚","Late-night bookshop with readings and talks.",4.8,23,"10:00–23:00",90,"Casual",false],
  [49,"Clay Together","culture","B","Soho",51.5132,-0.1322,"🏺","Wheel-throwing pottery class for beginners.",4.5,30,"10:00–23:00",120,"Smart casual",true],
  [50,"Basement Jazz Room","culture","B","Soho",51.5119,-0.136,"🎷","Intimate live jazz in a vaulted cellar.",4.6,49,"10:00–23:00",120,"Smart casual",true],
  [51,"Laugh Track","culture","B","Covent Garden",51.5129,-0.1216,"🎤","Stand-up comedy club with front-row tables.",4.3,38,"10:00–23:00",120,"Smart casual",false],
  [52,"Grand Lyric Theatre","culture","C","Soho",51.511,-0.1293,"🎭","West End musical with premium stalls seats.",4.5,81,"10:00–23:00",150,"Smart",true],
  [53,"Candlelight Strings","culture","C","Soho",51.5111,-0.1349,"🎻","Classical concert in a candlelit hall.",4.5,75,"10:00–23:00",150,"Smart",true],
  [54,"Atelier No. 9","culture","C","Covent Garden",51.5139,-0.1192,"🎨","Private painting class with a working artist.",4.2,77,"10:00–23:00",150,"Smart",false],
  [55,"Little Table","dining","A","Covent Garden",51.5141,-0.1206,"🥘","A relaxed neighbourhood spot with a short, changing menu.",4.6,19,"12:00–23:00",60,"Casual",true],
  [56,"Golden Table","dining","B","Covent Garden",51.5112,-0.1216,"🥘","Generous sharing plates and house-made bread.",4.6,48,"12:00–23:00",90,"Smart casual",true],
  [57,"Copper Canteen","dining","C","Covent Garden",51.514,-0.1221,"🥘","Generous sharing plates and house-made bread.",4.4,88,"12:00–23:00",120,"Smart",false],
  [58,"Velvet Tavern","bars","A","Covent Garden",51.5121,-0.1174,"🍺","A friendly local with good drinks and plenty of corners to talk.",4.8,11,"12:00–00:00",60,"Casual",true],
  [59,"Golden Tavern","bars","B","Covent Garden",51.5126,-0.1206,"🍸","A lively spot for a drink before or after dinner.",4.2,31,"12:00–00:00",90,"Smart casual",true],
  [60,"Amber Cellar","bars","C","Covent Garden",51.5123,-0.1245,"🍸","A friendly local with good drinks and plenty of corners to talk.",4.3,79,"12:00–00:00",90,"Smart",false],
  [61,"Ivy Arena","activity","A","Covent Garden",51.5162,-0.1224,"🧩","Playful games and challenges for two.",4.5,21,"10:00–23:00",60,"Casual",true],
  [62,"Ivy Games","activity","B","Covent Garden",51.515,-0.1257,"🎳","Playful games and challenges for two.",4.8,32,"10:00–23:00",90,"Smart casual",true],
  [63,"Marble Arena","activity","C","Covent Garden",51.51,-0.1215,"🎳","Playful games and challenges for two.",4.7,64,"10:00–23:00",90,"Smart casual",false],
  [64,"Ivy Hound Garden","dog","A","Covent Garden",51.5106,-0.1231,"🦮","A laid-back spot with space for you and your dog.",4.3,14,"09:00–22:00",60,"Casual",true],
  [65,"Orchard Retriever","dog","B","Covent Garden",51.5146,-0.1248,"🐩","Dog-friendly seating and a relaxed crowd.",4.7,35,"09:00–22:00",90,"Smart casual",true],
  [66,"Orchard Hound House","dog","C","Covent Garden",51.5132,-0.1241,"🐩","A laid-back spot with space for you and your dog.",4.8,60,"09:00–22:00",120,"Smart casual",false],
  [67,"Crooked Pantry","sober","A","Covent Garden",51.5135,-0.1266,"☕","Zero-proof serves and a sociable atmosphere.",4.8,24,"09:00–22:00",60,"Casual",true],
  [68,"Scarlet Coffee House","sober","B","Covent Garden",51.5131,-0.121,"☕","Great coffee, tea and bakes in a cosy room.",4.7,32,"09:00–22:00",90,"Smart casual",true],
  [69,"Scarlet Zero Bar","sober","C","Covent Garden",51.5126,-0.1279,"🍵","Zero-proof serves and a sociable atmosphere.",4.4,86,"09:00–22:00",120,"Smart casual",false],
  [70,"Marble Gallery","culture","A","Covent Garden",51.5148,-0.126,"🎭","An intimate space for art and performance.",4.5,13,"10:00–23:00",90,"Casual",true],
  [71,"Orchard Playhouse","culture","B","Covent Garden",51.5134,-0.1268,"🎻","A creative outing with something new each month.",4.8,51,"10:00–23:00",120,"Smart casual",true],
  [72,"Coral Gallery","culture","C","Covent Garden",51.5118,-0.1289,"🖼️","A creative outing with something new each month.",4.5,65,"10:00–23:00",150,"Smart",false],
  [73,"Velvet Osteria","dining","A","Marylebone",51.5186,-0.1511,"🥘","A relaxed neighbourhood spot with a short, changing menu.",4.5,21,"12:00–23:00",60,"Casual",true],
  [74,"Little Osteria","dining","B","Marylebone",51.5172,-0.1548,"🍜","Seasonal small plates cooked over fire.",4.8,48,"12:00–23:00",90,"Smart casual",true],
  [75,"Golden Grill","dining","C","Marylebone",51.5187,-0.1581,"🍜","A relaxed neighbourhood spot with a short, changing menu.",4.6,63,"12:00–23:00",120,"Smart",false],
  [76,"Hidden Cellar","bars","A","Marylebone",51.5184,-0.1511,"🍷","A friendly local with good drinks and plenty of corners to talk.",4.2,26,"12:00–00:00",60,"Casual",true],
  [77,"Copper Arms","bars","B","Marylebone",51.5209,-0.1516,"🍺","A friendly local with good drinks and plenty of corners to talk.",4.2,43,"12:00–00:00",90,"Smart casual",true],
  [78,"Coral Lounge","bars","C","Marylebone",51.5186,-0.1578,"🍺","A friendly local with good drinks and plenty of corners to talk.",4.3,60,"12:00–00:00",90,"Smart",false],
  [79,"Amber Quest","activity","A","Marylebone",51.5205,-0.1509,"🧩","An easygoing activity where beginners fit right in.",4.2,14,"10:00–23:00",60,"Casual",true],
  [80,"Blue Yard","activity","B","Marylebone",51.5177,-0.1517,"🧩","Playful games and challenges for two.",4.7,45,"10:00–23:00",90,"Smart casual",true],
  [81,"Scarlet Club","activity","C","Marylebone",51.5176,-0.1527,"🎳","Competitive fun with a bar on site.",4.4,88,"10:00–23:00",90,"Smart casual",false],
  [82,"Gilded Paw Café","dog","A","Marylebone",51.5212,-0.1507,"🐩","A laid-back spot with space for you and your dog.",4.8,12,"09:00–22:00",60,"Casual",true],
  [83,"Velvet Hound Garden","dog","B","Marylebone",51.5185,-0.1503,"🐩","Dog-friendly seating and a relaxed crowd.",4.8,51,"09:00–22:00",90,"Smart casual",true],
  [84,"Sable Hound House","dog","C","Marylebone",51.5164,-0.1512,"🐕","A laid-back spot with space for you and your dog.",4.8,88,"09:00–22:00",120,"Smart casual",false],
  [85,"Silver Coffee House","sober","A","Marylebone",51.5198,-0.1501,"🧁","Zero-proof serves and a sociable atmosphere.",4.2,13,"09:00–22:00",60,"Casual",true],
  [86,"Hidden Patisserie","sober","B","Marylebone",51.5188,-0.151,"🍵","Great coffee, tea and bakes in a cosy room.",4.3,50,"09:00–22:00",90,"Smart casual",true],
  [87,"Orchard Zero Bar","sober","C","Marylebone",51.5207,-0.1519,"🧁","Great coffee, tea and bakes in a cosy room.",4.5,67,"09:00–22:00",120,"Smart casual",false],
  [88,"Juniper Gallery","culture","A","Marylebone",51.52,-0.1577,"🎭","A creative outing with something new each month.",4.4,14,"10:00–23:00",90,"Casual",true],
  [89,"Scarlet Cinema","culture","B","Marylebone",51.5187,-0.153,"🎭","An intimate space for art and performance.",4.5,31,"10:00–23:00",120,"Smart casual",true],
  [90,"Hidden Gallery","culture","C","Marylebone",51.5212,-0.1521,"🎭","A creative outing with something new each month.",4.6,77,"10:00–23:00",150,"Smart",false],
  [91,"Orchard Grill","dining","A","Fitzrovia",51.5202,-0.1394,"🍜","Generous sharing plates and house-made bread.",4.3,18,"12:00–23:00",60,"Casual",true],
  [92,"Golden Canteen","dining","B","Fitzrovia",51.5191,-0.1326,"🍽️","A relaxed neighbourhood spot with a short, changing menu.",4.6,47,"12:00–23:00",90,"Smart casual",true],
  [93,"Amber Canteen","dining","C","Fitzrovia",51.5212,-0.1406,"🍜","A relaxed neighbourhood spot with a short, changing menu.",4.9,79,"12:00–23:00",120,"Smart",false],
  [94,"Ivy Lounge","bars","A","Fitzrovia",51.5212,-0.1397,"🍸","A lively spot for a drink before or after dinner.",4.2,14,"12:00–00:00",60,"Casual",true],
  [95,"Copper Social","bars","B","Fitzrovia",51.518,-0.1361,"🍺","Seasonal serves in a warm, low-lit room.",4.8,31,"12:00–00:00",90,"Smart casual",true],
  [96,"Coral Arms","bars","C","Fitzrovia",51.5189,-0.1333,"🍸","A lively spot for a drink before or after dinner.",4.8,72,"12:00–00:00",90,"Smart",false],
  [97,"Orchard Club","activity","A","Fitzrovia",51.5226,-0.1423,"🧩","Playful games and challenges for two.",4.5,20,"10:00–23:00",60,"Casual",true],
  [98,"Velvet Arena","activity","B","Fitzrovia",51.5193,-0.1332,"🎳","Playful games and challenges for two.",4.3,49,"10:00–23:00",90,"Smart casual",true],
  [99,"Blue Club","activity","C","Fitzrovia",51.5207,-0.1393,"🧩","An easygoing activity where beginners fit right in.",4.7,58,"10:00–23:00",90,"Smart casual",false],
  [100,"Wild Hound Garden","dog","A","Fitzrovia",51.5201,-0.1368,"🐕","Dogs are welcome inside and out, with treats on the house.",4.4,26,"09:00–22:00",60,"Casual",true],
  [101,"Hidden Retriever","dog","B","Fitzrovia",51.5201,-0.138,"🦮","Dogs are welcome inside and out, with treats on the house.",4.7,47,"09:00–22:00",90,"Smart casual",true],
  [102,"Wild Hound House","dog","C","Fitzrovia",51.5212,-0.1354,"🦮","Dog-friendly seating and a relaxed crowd.",4.3,79,"09:00–22:00",120,"Smart casual",false],
  [103,"Hidden Coffee House","sober","A","Fitzrovia",51.5233,-0.1365,"🍵","A calm alcohol-free spot with inventive drinks.",4.6,15,"09:00–22:00",60,"Casual",true],
  [104,"Little Zero Bar","sober","B","Fitzrovia",51.5219,-0.1381,"🍵","Great coffee, tea and bakes in a cosy room.",4.4,44,"09:00–22:00",90,"Smart casual",true],
  [105,"Ivy Tea Room","sober","C","Fitzrovia",51.5214,-0.1361,"🧁","Zero-proof serves and a sociable atmosphere.",4.3,79,"09:00–22:00",120,"Smart casual",false],
  [106,"Coral Studio","culture","A","Fitzrovia",51.5219,-0.1432,"🎻","A creative outing with something new each month.",4.8,24,"10:00–23:00",90,"Casual",true],
  [107,"Golden Gallery","culture","B","Fitzrovia",51.5189,-0.1383,"🖼️","An intimate space for art and performance.",4.4,33,"10:00–23:00",120,"Smart casual",true],
  [108,"Hidden Playhouse","culture","C","Fitzrovia",51.5184,-0.1342,"🎭","A creative outing with something new each month.",4.7,86,"10:00–23:00",150,"Smart",false],
  [109,"Copper Table","dining","A","Mayfair",51.5128,-0.1468,"🍽️","Generous sharing plates and house-made bread.",4.6,19,"12:00–23:00",60,"Casual",true],
  [110,"Scarlet Canteen","dining","B","Mayfair",51.5107,-0.1475,"🍜","A relaxed neighbourhood spot with a short, changing menu.",4.3,42,"12:00–23:00",90,"Smart casual",true],
  [111,"Blue Grill","dining","C","Mayfair",51.5142,-0.1488,"🍽️","Generous sharing plates and house-made bread.",4.6,81,"12:00–23:00",120,"Smart",false],
  [112,"Velvet Lounge","bars","A","Mayfair",51.5116,-0.1489,"🍷","A lively spot for a drink before or after dinner.",4.3,13,"12:00–00:00",60,"Casual",true],
  [113,"Amber Social","bars","B","Mayfair",51.5101,-0.1474,"🍺","A friendly local with good drinks and plenty of corners to talk.",4.3,31,"12:00–00:00",90,"Smart casual",true],
  [114,"Wild Social","bars","C","Mayfair",51.51,-0.1465,"🍺","Seasonal serves in a warm, low-lit room.",4.2,61,"12:00–00:00",90,"Smart",false],
  [115,"Gilded Club","activity","A","Mayfair",51.5092,-0.1456,"🎳","An easygoing activity where beginners fit right in.",4.8,26,"10:00–23:00",60,"Casual",true],
  [116,"Ivy Yard","activity","B","Mayfair",51.5121,-0.1455,"🧩","Playful games and challenges for two.",4.7,45,"10:00–23:00",90,"Smart casual",true],
  [117,"Ivy Quest","activity","C","Mayfair",51.5089,-0.1494,"🎳","An easygoing activity where beginners fit right in.",4.6,68,"10:00–23:00",90,"Smart casual",false],
  [118,"Orchard Paw Café","dog","A","Mayfair",51.5108,-0.1423,"🐩","Dogs are welcome inside and out, with treats on the house.",4.4,16,"09:00–22:00",60,"Casual",true],
  [119,"Sable Dog House","dog","B","Mayfair",51.5102,-0.147,"🦮","A laid-back spot with space for you and your dog.",4.5,46,"09:00–22:00",90,"Smart casual",true],
  [120,"Hidden Hound Garden","dog","C","Mayfair",51.5087,-0.1441,"🦮","A laid-back spot with space for you and your dog.",4.3,82,"09:00–22:00",120,"Smart casual",false],
  [121,"Copper Coffee House","sober","A","Mayfair",51.5105,-0.1488,"🍵","Zero-proof serves and a sociable atmosphere.",4.6,14,"09:00–22:00",60,"Casual",true],
  [122,"Wild Coffee House","sober","B","Mayfair",51.5144,-0.1442,"🧁","Zero-proof serves and a sociable atmosphere.",4.9,52,"09:00–22:00",90,"Smart casual",true],
  [123,"Little Tea Room","sober","C","Mayfair",51.5101,-0.142,"🧁","A calm alcohol-free spot with inventive drinks.",4.3,60,"09:00–22:00",120,"Smart casual",false],
  [124,"Golden Hall","culture","A","Mayfair",51.5113,-0.1492,"🎭","An intimate space for art and performance.",4.4,12,"10:00–23:00",90,"Casual",true],
  [125,"Ivy Cinema","culture","B","Mayfair",51.5113,-0.1477,"🖼️","A creative outing with something new each month.",4.9,34,"10:00–23:00",120,"Smart casual",true],
  [126,"Orchard Hall","culture","C","Mayfair",51.5103,-0.1498,"🎻","An intimate space for art and performance.",4.6,66,"10:00–23:00",150,"Smart",false],
  [127,"Gilded Grill","dining","A","Shoreditch",51.5243,-0.0748,"🥘","Seasonal small plates cooked over fire.",4.6,13,"12:00–23:00",60,"Casual",true],
  [128,"Velvet Kitchen","dining","B","Shoreditch",51.5228,-0.0812,"🍜","Seasonal small plates cooked over fire.",4.7,41,"12:00–23:00",90,"Smart casual",true],
  [129,"Ivy Table","dining","C","Shoreditch",51.5227,-0.0842,"🍽️","Seasonal small plates cooked over fire.",4.5,70,"12:00–23:00",120,"Smart",false],
  [130,"Ivy Social","bars","A","Shoreditch",51.5268,-0.0769,"🍺","A friendly local with good drinks and plenty of corners to talk.",4.8,22,"12:00–00:00",60,"Casual",true],
  [131,"Ivy Arms","bars","B","Shoreditch",51.5221,-0.0831,"🍺","A lively spot for a drink before or after dinner.",4.3,43,"12:00–00:00",90,"Smart casual",true],
  [132,"Golden Social","bars","C","Shoreditch",51.526,-0.0781,"🍸","Seasonal serves in a warm, low-lit room.",4.6,63,"12:00–00:00",90,"Smart",false],
  [133,"Amber Yard","activity","A","Shoreditch",51.5256,-0.0784,"🧩","An easygoing activity where beginners fit right in.",4.9,11,"10:00–23:00",60,"Casual",true],
  [134,"Marble Club","activity","B","Shoreditch",51.5214,-0.0809,"🎲","Competitive fun with a bar on site.",4.5,45,"10:00–23:00",90,"Smart casual",true],
  [135,"Golden Club","activity","C","Shoreditch",51.5249,-0.0831,"🎲","Competitive fun with a bar on site.",4.6,80,"10:00–23:00",90,"Smart casual",false],
  [136,"Velvet Paw Café","dog","A","Shoreditch",51.5223,-0.08,"🦮","Dog-friendly seating and a relaxed crowd.",4.9,23,"09:00–22:00",60,"Casual",true],
  [137,"Coral Retriever","dog","B","Shoreditch",51.5231,-0.0851,"🐕","A laid-back spot with space for you and your dog.",4.6,46,"09:00–22:00",90,"Smart casual",true],
  [138,"Little Paw Café","dog","C","Shoreditch",51.5249,-0.0811,"🦮","Dog-friendly seating and a relaxed crowd.",4.8,67,"09:00–22:00",120,"Smart casual",false],
  [139,"Coral Coffee House","sober","A","Shoreditch",51.5228,-0.0762,"🧁","Zero-proof serves and a sociable atmosphere.",4.6,19,"09:00–22:00",60,"Casual",true],
  [140,"Marble Zero Bar","sober","B","Shoreditch",51.5278,-0.0798,"☕","Zero-proof serves and a sociable atmosphere.",4.4,42,"09:00–22:00",90,"Smart casual",true],
  [141,"Coral Tea Room","sober","C","Shoreditch",51.5223,-0.0813,"🍵","A calm alcohol-free spot with inventive drinks.",4.4,67,"09:00–22:00",120,"Smart casual",false],
  [142,"Coral Hall","culture","A","Shoreditch",51.5232,-0.0749,"🖼️","A characterful venue for a cultural date.",4.9,21,"10:00–23:00",90,"Casual",true],
  [143,"Juniper Studio","culture","B","Shoreditch",51.524,-0.0818,"🖼️","A characterful venue for a cultural date.",4.7,43,"10:00–23:00",120,"Smart casual",true],
  [144,"Silver Cinema","culture","C","Shoreditch",51.5239,-0.0787,"🎭","A characterful venue for a cultural date.",4.8,61,"10:00–23:00",150,"Smart",false],
  [145,"Hidden Table","dining","A","South Bank",51.5043,-0.1129,"🥘","Generous sharing plates and house-made bread.",4.4,19,"12:00–23:00",60,"Casual",true],
  [146,"Wild Grill","dining","B","South Bank",51.5063,-0.1124,"🍜","Seasonal small plates cooked over fire.",4.5,46,"12:00–23:00",90,"Smart casual",true],
  [147,"Crooked Table","dining","C","South Bank",51.5047,-0.1127,"🍽️","A relaxed neighbourhood spot with a short, changing menu.",4.8,67,"12:00–23:00",120,"Smart",false],
  [148,"Hidden Tavern","bars","A","South Bank",51.5069,-0.1109,"🍷","Seasonal serves in a warm, low-lit room.",4.7,16,"12:00–00:00",60,"Casual",true],
  [149,"Silver Tavern","bars","B","South Bank",51.5023,-0.1111,"🍷","A friendly local with good drinks and plenty of corners to talk.",4.2,40,"12:00–00:00",90,"Smart casual",true],
  [150,"Sable Tavern","bars","C","South Bank",51.5048,-0.1097,"🍷","Seasonal serves in a warm, low-lit room.",4.7,75,"12:00–00:00",90,"Smart",false],
  [151,"Velvet Games","activity","A","South Bank",51.5035,-0.1154,"🧩","Playful games and challenges for two.",4.8,11,"10:00–23:00",60,"Casual",true],
  [152,"Silver Quest","activity","B","South Bank",51.5041,-0.1116,"🎲","Competitive fun with a bar on site.",4.5,34,"10:00–23:00",90,"Smart casual",true],
  [153,"Ivy Club","activity","C","South Bank",51.5037,-0.1092,"🧩","An easygoing activity where beginners fit right in.",4.5,63,"10:00–23:00",90,"Smart casual",false],
  [154,"Coral Dog House","dog","A","South Bank",51.5065,-0.1107,"🦮","Dogs are welcome inside and out, with treats on the house.",4.4,17,"09:00–22:00",60,"Casual",true],
  [155,"Amber Hound House","dog","B","South Bank",51.506,-0.1147,"🐩","Dog-friendly seating and a relaxed crowd.",4.8,46,"09:00–22:00",90,"Smart casual",true],
  [156,"Gilded Dog House","dog","C","South Bank",51.5037,-0.1124,"🐩","Dogs are welcome inside and out, with treats on the house.",4.4,62,"09:00–22:00",120,"Smart casual",false],
  [157,"Golden Patisserie","sober","A","South Bank",51.5065,-0.109,"🧁","Zero-proof serves and a sociable atmosphere.",4.5,26,"09:00–22:00",60,"Casual",true],
  [158,"Wild Pantry","sober","B","South Bank",51.5041,-0.113,"🧁","A calm alcohol-free spot with inventive drinks.",4.6,47,"09:00–22:00",90,"Smart casual",true],
  [159,"Amber Pantry","sober","C","South Bank",51.5036,-0.1135,"🍵","Great coffee, tea and bakes in a cosy room.",4.4,82,"09:00–22:00",120,"Smart casual",false],
  [160,"Sable Gallery","culture","A","South Bank",51.5072,-0.112,"🎭","An intimate space for art and performance.",4.2,14,"10:00–23:00",90,"Casual",true],
  [161,"Silver Hall","culture","B","South Bank",51.5052,-0.1187,"🎻","An intimate space for art and performance.",4.5,45,"10:00–23:00",120,"Smart casual",true],
  [162,"Blue Playhouse","culture","C","South Bank",51.5057,-0.1094,"🎭","An intimate space for art and performance.",4.8,68,"10:00–23:00",150,"Smart",false],
  [163,"Sable Osteria","dining","A","Borough",51.5007,-0.0912,"🍜","Generous sharing plates and house-made bread.",4.6,26,"12:00–23:00",60,"Casual",true],
  [164,"Amber Kitchen","dining","B","Borough",51.5058,-0.0897,"🥘","Generous sharing plates and house-made bread.",4.3,49,"12:00–23:00",90,"Smart casual",true],
  [165,"Wild Table","dining","C","Borough",51.5009,-0.0939,"🍽️","A relaxed neighbourhood spot with a short, changing menu.",4.4,80,"12:00–23:00",120,"Smart",false],
  [166,"Little Arms","bars","A","Borough",51.5054,-0.0922,"🍸","A lively spot for a drink before or after dinner.",4.8,25,"12:00–00:00",60,"Casual",true],
  [167,"Silver Cellar","bars","B","Borough",51.5037,-0.0888,"🍸","Seasonal serves in a warm, low-lit room.",4.8,40,"12:00–00:00",90,"Smart casual",true],
  [168,"Scarlet Social","bars","C","Borough",51.5032,-0.0884,"🍺","A friendly local with good drinks and plenty of corners to talk.",4.5,72,"12:00–00:00",90,"Smart",false],
  [169,"Little Yard","activity","A","Borough",51.5024,-0.0912,"🎳","Competitive fun with a bar on site.",4.3,15,"10:00–23:00",60,"Casual",true],
  [170,"Golden Yard","activity","B","Borough",51.5022,-0.0969,"🧩","Competitive fun with a bar on site.",4.4,34,"10:00–23:00",90,"Smart casual",true],
  [171,"Copper Games","activity","C","Borough",51.5043,-0.0961,"🎳","Playful games and challenges for two.",4.8,81,"10:00–23:00",90,"Smart casual",false],
  [172,"Little Dog House","dog","A","Borough",51.5008,-0.0917,"🦮","Dog-friendly seating and a relaxed crowd.",4.7,26,"09:00–22:00",60,"Casual",true],
  [173,"Amber Retriever","dog","B","Borough",51.5042,-0.0921,"🦮","Dogs are welcome inside and out, with treats on the house.",4.7,49,"09:00–22:00",90,"Smart casual",true],
  [174,"Scarlet Hound Garden","dog","C","Borough",51.505,-0.0934,"🐕","A laid-back spot with space for you and your dog.",4.7,80,"09:00–22:00",120,"Smart casual",false],
  [175,"Blue Tea Room","sober","A","Borough",51.5032,-0.0969,"☕","A calm alcohol-free spot with inventive drinks.",4.9,14,"09:00–22:00",60,"Casual",true],
  [176,"Little Patisserie","sober","B","Borough",51.5025,-0.0979,"🍵","Zero-proof serves and a sociable atmosphere.",4.2,43,"09:00–22:00",90,"Smart casual",true],
  [177,"Hidden Tea Room","sober","C","Borough",51.5043,-0.0887,"☕","Zero-proof serves and a sociable atmosphere.",4.5,87,"09:00–22:00",120,"Smart casual",false],
  [178,"Ivy Studio","culture","A","Borough",51.5004,-0.094,"🎭","An intimate space for art and performance.",4.9,17,"10:00–23:00",90,"Casual",true],
  [179,"Silver Playhouse","culture","B","Borough",51.5053,-0.0881,"🖼️","A creative outing with something new each month.",4.5,32,"10:00–23:00",120,"Smart casual",true],
  [180,"Blue Cinema","culture","C","Borough",51.5064,-0.0941,"🖼️","An intimate space for art and performance.",4.8,64,"10:00–23:00",150,"Smart",false],
  [181,"Silver Table","dining","A","Kensington",51.5056,-0.1966,"🍽️","Seasonal small plates cooked over fire.",4.2,20,"12:00–23:00",60,"Casual",true],
  [182,"Sable Table","dining","B","Kensington",51.5022,-0.1883,"🥘","Generous sharing plates and house-made bread.",4.8,35,"12:00–23:00",90,"Smart casual",true],
  [183,"Orchard Table","dining","C","Kensington",51.5035,-0.191,"🍜","A relaxed neighbourhood spot with a short, changing menu.",4.5,59,"12:00–23:00",120,"Smart",false],
  [184,"Gilded Arms","bars","A","Kensington",51.5051,-0.1942,"🍷","A friendly local with good drinks and plenty of corners to talk.",4.6,15,"12:00–00:00",60,"Casual",true],
  [185,"Crooked Cellar","bars","B","Kensington",51.5055,-0.1963,"🍸","Seasonal serves in a warm, low-lit room.",4.7,45,"12:00–00:00",90,"Smart casual",true],
  [186,"Crooked Lounge","bars","C","Kensington",51.5039,-0.1885,"🍷","Seasonal serves in a warm, low-lit room.",4.8,64,"12:00–00:00",90,"Smart",false],
  [187,"Sable Yard","activity","A","Kensington",51.5044,-0.1942,"🎳","Competitive fun with a bar on site.",4.4,18,"10:00–23:00",60,"Casual",true],
  [188,"Copper Club","activity","B","Kensington",51.5036,-0.1978,"🎲","Competitive fun with a bar on site.",4.6,48,"10:00–23:00",90,"Smart casual",true],
  [189,"Juniper Games","activity","C","Kensington",51.505,-0.1927,"🧩","Competitive fun with a bar on site.",4.2,81,"10:00–23:00",90,"Smart casual",false],
  [190,"Coral Paw Café","dog","A","Kensington",51.5011,-0.1925,"🐕","A laid-back spot with space for you and your dog.",4.8,10,"09:00–22:00",60,"Casual",true],
  [191,"Crooked Hound House","dog","B","Kensington",51.505,-0.1981,"🦮","A laid-back spot with space for you and your dog.",4.5,38,"09:00–22:00",90,"Smart casual",true],
  [192,"Silver Retriever","dog","C","Kensington",51.5047,-0.1901,"🐩","Dog-friendly seating and a relaxed crowd.",4.4,59,"09:00–22:00",120,"Smart casual",false],
  [193,"Sable Patisserie","sober","A","Kensington",51.5039,-0.1948,"☕","A calm alcohol-free spot with inventive drinks.",4.3,23,"09:00–22:00",60,"Casual",true],
  [194,"Gilded Zero Bar","sober","B","Kensington",51.5037,-0.1948,"🍵","Great coffee, tea and bakes in a cosy room.",4.7,38,"09:00–22:00",90,"Smart casual",true],
  [195,"Wild Zero Bar","sober","C","Kensington",51.5046,-0.1959,"🧁","Great coffee, tea and bakes in a cosy room.",4.8,84,"09:00–22:00",120,"Smart casual",false],
  [196,"Scarlet Playhouse","culture","A","Kensington",51.5021,-0.1937,"🎻","A creative outing with something new each month.",4.5,21,"10:00–23:00",90,"Casual",true],
  [197,"Marble Playhouse","culture","B","Kensington",51.5057,-0.1937,"🎭","An intimate space for art and performance.",4.4,31,"10:00–23:00",120,"Smart casual",true],
  [198,"Marble Studio","culture","C","Kensington",51.5022,-0.1957,"🎻","An intimate space for art and performance.",4.8,81,"10:00–23:00",150,"Smart",false],
  [199,"Crooked Kitchen","dining","A","Notting Hill",51.5099,-0.2027,"🥘","A relaxed neighbourhood spot with a short, changing menu.",4.4,21,"12:00–23:00",60,"Casual",true],
  [200,"Orchard Kitchen","dining","B","Notting Hill",51.5121,-0.1948,"🍽️","Generous sharing plates and house-made bread.",4.4,50,"12:00–23:00",90,"Smart casual",true],
  [201,"Velvet Canteen","dining","C","Notting Hill",51.512,-0.1995,"🍽️","A relaxed neighbourhood spot with a short, changing menu.",4.5,73,"12:00–23:00",120,"Smart",false],
  [202,"Coral Social","bars","A","Notting Hill",51.5158,-0.201,"🍷","Seasonal serves in a warm, low-lit room.",4.4,22,"12:00–00:00",60,"Casual",true],
  [203,"Copper Tavern","bars","B","Notting Hill",51.5112,-0.1997,"🍷","A friendly local with good drinks and plenty of corners to talk.",4.7,46,"12:00–00:00",90,"Smart casual",true],
  [204,"Scarlet Lounge","bars","C","Notting Hill",51.5147,-0.2018,"🍺","A friendly local with good drinks and plenty of corners to talk.",4.3,76,"12:00–00:00",90,"Smart",false],
  [205,"Silver Arena","activity","A","Notting Hill",51.5117,-0.1984,"🧩","An easygoing activity where beginners fit right in.",4.8,22,"10:00–23:00",60,"Casual",true],
  [206,"Gilded Games","activity","B","Notting Hill",51.5111,-0.1953,"🎳","Playful games and challenges for two.",4.4,42,"10:00–23:00",90,"Smart casual",true],
  [207,"Golden Quest","activity","C","Notting Hill",51.5158,-0.2014,"🧩","An easygoing activity where beginners fit right in.",4.8,60,"10:00–23:00",90,"Smart casual",false],
  [208,"Marble Paw Café","dog","A","Notting Hill",51.5158,-0.2032,"🐕","Dogs are welcome inside and out, with treats on the house.",4.6,18,"09:00–22:00",60,"Casual",true],
  [209,"Velvet Hound House","dog","B","Notting Hill",51.5115,-0.2019,"🐕","Dog-friendly seating and a relaxed crowd.",4.4,41,"09:00–22:00",90,"Smart casual",true],
  [210,"Silver Dog House","dog","C","Notting Hill",51.5117,-0.2006,"🐩","Dogs are welcome inside and out, with treats on the house.",4.3,59,"09:00–22:00",120,"Smart casual",false],
  [211,"Coral Zero Bar","sober","A","Notting Hill",51.5141,-0.2027,"🧁","Zero-proof serves and a sociable atmosphere.",4.4,24,"09:00–22:00",60,"Casual",true],
  [212,"Crooked Tea Room","sober","B","Notting Hill",51.5126,-0.197,"🍵","Great coffee, tea and bakes in a cosy room.",4.8,51,"09:00–22:00",90,"Smart casual",true],
  [213,"Hidden Pantry","sober","C","Notting Hill",51.5147,-0.2011,"🍵","Zero-proof serves and a sociable atmosphere.",4.9,62,"09:00–22:00",120,"Smart casual",false],
  [214,"Golden Playhouse","culture","A","Notting Hill",51.5145,-0.2003,"🎭","A characterful venue for a cultural date.",4.4,26,"10:00–23:00",90,"Casual",true],
  [215,"Amber Cinema","culture","B","Notting Hill",51.5129,-0.1988,"🎻","An intimate space for art and performance.",4.6,50,"10:00–23:00",120,"Smart casual",true],
  [216,"Ivy Playhouse","culture","C","Notting Hill",51.5113,-0.2028,"🎭","A characterful venue for a cultural date.",4.8,83,"10:00–23:00",150,"Smart",false],
  [217,"Hidden Osteria","dining","A","Chelsea",51.4928,-0.1651,"🍜","A relaxed neighbourhood spot with a short, changing menu.",4.4,16,"12:00–23:00",60,"Casual",true],
  [218,"Coral Kitchen","dining","B","Chelsea",51.4866,-0.1643,"🍜","Generous sharing plates and house-made bread.",4.8,35,"12:00–23:00",90,"Smart casual",true],
  [219,"Blue Canteen","dining","C","Chelsea",51.487,-0.1639,"🥘","A relaxed neighbourhood spot with a short, changing menu.",4.4,71,"12:00–23:00",120,"Smart",false],
  [220,"Blue Tavern","bars","A","Chelsea",51.4876,-0.162,"🍷","Seasonal serves in a warm, low-lit room.",4.4,17,"12:00–00:00",60,"Casual",true],
  [221,"Blue Arms","bars","B","Chelsea",51.4866,-0.1635,"🍷","Seasonal serves in a warm, low-lit room.",4.7,32,"12:00–00:00",90,"Smart casual",true],
  [222,"Wild Arms","bars","C","Chelsea",51.4889,-0.16,"🍸","A friendly local with good drinks and plenty of corners to talk.",4.8,74,"12:00–00:00",90,"Smart",false],
  [223,"Coral Yard","activity","A","Chelsea",51.4907,-0.1579,"🎳","Competitive fun with a bar on site.",4.5,25,"10:00–23:00",60,"Casual",true],
  [224,"Wild Yard","activity","B","Chelsea",51.4923,-0.1621,"🎳","Playful games and challenges for two.",4.8,42,"10:00–23:00",90,"Smart casual",true],
  [225,"Little Games","activity","C","Chelsea",51.4886,-0.164,"🧩","An easygoing activity where beginners fit right in.",4.7,63,"10:00–23:00",90,"Smart casual",false],
  [226,"Orchard Hound Garden","dog","A","Chelsea",51.4873,-0.1591,"🐕","A laid-back spot with space for you and your dog.",4.6,23,"09:00–22:00",60,"Casual",true],
  [227,"Wild Retriever","dog","B","Chelsea",51.4921,-0.1586,"🐩","Dog-friendly seating and a relaxed crowd.",4.4,35,"09:00–22:00",90,"Smart casual",true],
  [228,"Golden Retriever","dog","C","Chelsea",51.4919,-0.1652,"🐕","Dogs are welcome inside and out, with treats on the house.",4.4,63,"09:00–22:00",120,"Smart casual",false],
  [229,"Velvet Tea Room","sober","A","Chelsea",51.4882,-0.167,"🍵","A calm alcohol-free spot with inventive drinks.",4.9,14,"09:00–22:00",60,"Casual",true],
  [230,"Little Pantry","sober","B","Chelsea",51.4915,-0.1623,"🧁","Great coffee, tea and bakes in a cosy room.",4.7,42,"09:00–22:00",90,"Smart casual",true],
  [231,"Coral Pantry","sober","C","Chelsea",51.4909,-0.1576,"☕","Zero-proof serves and a sociable atmosphere.",4.3,59,"09:00–22:00",120,"Smart casual",false],
  [232,"Wild Studio","culture","A","Chelsea",51.4919,-0.1644,"🖼️","An intimate space for art and performance.",4.8,22,"10:00–23:00",90,"Casual",true],
  [233,"Scarlet Gallery","culture","B","Chelsea",51.4871,-0.1593,"🎭","A creative outing with something new each month.",4.3,32,"10:00–23:00",120,"Smart casual",true],
  [234,"Scarlet Studio","culture","C","Chelsea",51.4869,-0.1604,"🖼️","A creative outing with something new each month.",4.4,70,"10:00–23:00",150,"Smart",false],
  [235,"Crooked Grill","dining","A","Clerkenwell",51.5236,-0.1066,"🥘","Generous sharing plates and house-made bread.",4.6,16,"12:00–23:00",60,"Casual",true],
  [236,"Hidden Kitchen","dining","B","Clerkenwell",51.5219,-0.1044,"🍜","Generous sharing plates and house-made bread.",4.3,33,"12:00–23:00",90,"Smart casual",true],
  [237,"Little Grill","dining","C","Clerkenwell",51.5216,-0.1026,"🍜","Generous sharing plates and house-made bread.",4.3,86,"12:00–23:00",120,"Smart",false],
  [238,"Crooked Arms","bars","A","Clerkenwell",51.5225,-0.1067,"🍷","A friendly local with good drinks and plenty of corners to talk.",4.6,18,"12:00–00:00",60,"Casual",true],
  [239,"Coral Cellar","bars","B","Clerkenwell",51.5237,-0.1031,"🍸","Seasonal serves in a warm, low-lit room.",4.6,47,"12:00–00:00",90,"Smart casual",true],
  [240,"Marble Lounge","bars","C","Clerkenwell",51.5244,-0.0999,"🍸","A friendly local with good drinks and plenty of corners to talk.",4.4,60,"12:00–00:00",90,"Smart",false],
  [241,"Copper Yard","activity","A","Clerkenwell",51.524,-0.1059,"🎲","Playful games and challenges for two.",4.8,23,"10:00–23:00",60,"Casual",true],
  [242,"Orchard Quest","activity","B","Clerkenwell",51.5246,-0.1094,"🎲","An easygoing activity where beginners fit right in.",4.5,31,"10:00–23:00",90,"Smart casual",true],
  [243,"Velvet Yard","activity","C","Clerkenwell",51.5208,-0.1089,"🧩","Playful games and challenges for two.",4.4,64,"10:00–23:00",90,"Smart casual",false],
  [244,"Copper Dog House","dog","A","Clerkenwell",51.5229,-0.1017,"🐕","A laid-back spot with space for you and your dog.",4.8,11,"09:00–22:00",60,"Casual",true],
  [245,"Juniper Dog House","dog","B","Clerkenwell",51.5222,-0.1014,"🐕","Dogs are welcome inside and out, with treats on the house.",4.7,38,"09:00–22:00",90,"Smart casual",true],
  [246,"Ivy Retriever","dog","C","Clerkenwell",51.5213,-0.1049,"🐕","A laid-back spot with space for you and your dog.",4.6,58,"09:00–22:00",120,"Smart casual",false],
  [247,"Little Coffee House","sober","A","Clerkenwell",51.5228,-0.1038,"☕","A calm alcohol-free spot with inventive drinks.",4.6,17,"09:00–22:00",60,"Casual",true],
  [248,"Copper Patisserie","sober","B","Clerkenwell",51.5249,-0.1091,"🍵","Zero-proof serves and a sociable atmosphere.",4.8,33,"09:00–22:00",90,"Smart casual",true],
  [249,"Ivy Pantry","sober","C","Clerkenwell",51.5213,-0.1033,"🍵","Great coffee, tea and bakes in a cosy room.",4.8,77,"09:00–22:00",120,"Smart casual",false],
  [250,"Gilded Hall","culture","A","Clerkenwell",51.5223,-0.107,"🎭","An intimate space for art and performance.",4.5,21,"10:00–23:00",90,"Casual",true],
  [251,"Copper Playhouse","culture","B","Clerkenwell",51.5267,-0.106,"🎻","A characterful venue for a cultural date.",4.6,44,"10:00–23:00",120,"Smart casual",true],
  [252,"Copper Gallery","culture","C","Clerkenwell",51.5264,-0.106,"🖼️","A creative outing with something new each month.",4.4,61,"10:00–23:00",150,"Smart",false],
  [253,"Juniper Grill","dining","A","King's Cross",51.5342,-0.1235,"🍜","A relaxed neighbourhood spot with a short, changing menu.",4.2,14,"12:00–23:00",60,"Casual",true],
  [254,"Marble Canteen","dining","B","King's Cross",51.5319,-0.1249,"🍜","Generous sharing plates and house-made bread.",4.3,34,"12:00–23:00",90,"Smart casual",true],
  [255,"Amber Table","dining","C","King's Cross",51.5337,-0.1235,"🍜","A relaxed neighbourhood spot with a short, changing menu.",4.5,59,"12:00–23:00",120,"Smart",false],
  [256,"Marble Tavern","bars","A","King's Cross",51.5351,-0.1256,"🍸","Seasonal serves in a warm, low-lit room.",4.9,16,"12:00–00:00",60,"Casual",true],
  [257,"Hidden Arms","bars","B","King's Cross",51.5357,-0.1261,"🍸","A friendly local with good drinks and plenty of corners to talk.",4.3,40,"12:00–00:00",90,"Smart casual",true],
  [258,"Velvet Social","bars","C","King's Cross",51.5327,-0.1218,"🍷","Seasonal serves in a warm, low-lit room.",4.5,80,"12:00–00:00",90,"Smart",false],
  [259,"Sable Quest","activity","A","King's Cross",51.5338,-0.1212,"🎳","Playful games and challenges for two.",4.8,15,"10:00–23:00",60,"Casual",true],
  [260,"Coral Club","activity","B","King's Cross",51.5329,-0.1221,"🧩","An easygoing activity where beginners fit right in.",4.6,42,"10:00–23:00",90,"Smart casual",true],
  [261,"Marble Yard","activity","C","King's Cross",51.5355,-0.123,"🎲","Competitive fun with a bar on site.",4.8,85,"10:00–23:00",90,"Smart casual",false],
  [262,"Blue Dog House","dog","A","King's Cross",51.5347,-0.1292,"🐩","Dog-friendly seating and a relaxed crowd.",4.8,13,"09:00–22:00",60,"Casual",true],
  [263,"Golden Dog House","dog","B","King's Cross",51.5309,-0.1241,"🐩","Dog-friendly seating and a relaxed crowd.",4.5,42,"09:00–22:00",90,"Smart casual",true],
  [264,"Hidden Paw Café","dog","C","King's Cross",51.5347,-0.1267,"🐕","Dog-friendly seating and a relaxed crowd.",4.2,87,"09:00–22:00",120,"Smart casual",false],
  [265,"Sable Pantry","sober","A","King's Cross",51.5315,-0.1263,"🧁","A calm alcohol-free spot with inventive drinks.",4.6,11,"09:00–22:00",60,"Casual",true],
  [266,"Gilded Patisserie","sober","B","King's Cross",51.5326,-0.1267,"☕","Great coffee, tea and bakes in a cosy room.",4.4,49,"09:00–22:00",90,"Smart casual",true],
  [267,"Amber Tea Room","sober","C","King's Cross",51.5293,-0.1245,"☕","Great coffee, tea and bakes in a cosy room.",4.5,85,"09:00–22:00",120,"Smart casual",false],
  [268,"Sable Hall","culture","A","King's Cross",51.5338,-0.1224,"🖼️","An intimate space for art and performance.",4.8,14,"10:00–23:00",90,"Casual",true],
  [269,"Gilded Gallery","culture","B","King's Cross",51.5327,-0.13,"🎭","An intimate space for art and performance.",4.2,31,"10:00–23:00",120,"Smart casual",true],
  [270,"Blue Studio","culture","C","King's Cross",51.5362,-0.124,"🖼️","A characterful venue for a cultural date.",4.5,75,"10:00–23:00",150,"Smart",false],
  [271,"Hidden Canteen","dining","A","Angel",51.5335,-0.1052,"🍜","Seasonal small plates cooked over fire.",4.7,12,"12:00–23:00",60,"Casual",true],
  [272,"Coral Canteen","dining","B","Angel",51.5331,-0.1105,"🥘","Seasonal small plates cooked over fire.",4.8,32,"12:00–23:00",90,"Smart casual",true],
  [273,"Scarlet Kitchen","dining","C","Angel",51.5296,-0.1055,"🍽️","A relaxed neighbourhood spot with a short, changing menu.",4.8,83,"12:00–23:00",120,"Smart",false],
  [274,"Marble Social","bars","A","Angel",51.5336,-0.1048,"🍷","A friendly local with good drinks and plenty of corners to talk.",4.9,17,"12:00–00:00",60,"Casual",true],
  [275,"Sable Social","bars","B","Angel",51.5333,-0.1096,"🍸","Seasonal serves in a warm, low-lit room.",4.2,51,"12:00–00:00",90,"Smart casual",true],
  [276,"Little Lounge","bars","C","Angel",51.5315,-0.1048,"🍷","A lively spot for a drink before or after dinner.",4.9,64,"12:00–00:00",90,"Smart",false],
  [277,"Gilded Quest","activity","A","Angel",51.5353,-0.1084,"🧩","Competitive fun with a bar on site.",4.9,23,"10:00–23:00",60,"Casual",true],
  [278,"Marble Games","activity","B","Angel",51.5294,-0.1041,"🎲","An easygoing activity where beginners fit right in.",4.8,38,"10:00–23:00",90,"Smart casual",true],
  [279,"Amber Games","activity","C","Angel",51.5333,-0.1054,"🧩","Competitive fun with a bar on site.",4.7,63,"10:00–23:00",90,"Smart casual",false],
  [280,"Silver Paw Café","dog","A","Angel",51.5322,-0.1077,"🐩","Dog-friendly seating and a relaxed crowd.",4.3,21,"09:00–22:00",60,"Casual",true],
  [281,"Sable Paw Café","dog","B","Angel",51.533,-0.1073,"🐩","Dog-friendly seating and a relaxed crowd.",4.9,52,"09:00–22:00",90,"Smart casual",true],
  [282,"Juniper Paw Café","dog","C","Angel",51.5287,-0.1071,"🐩","Dogs are welcome inside and out, with treats on the house.",4.7,64,"09:00–22:00",120,"Smart casual",false],
  [283,"Juniper Coffee House","sober","A","Angel",51.5305,-0.1082,"☕","A calm alcohol-free spot with inventive drinks.",4.8,23,"09:00–22:00",60,"Casual",true],
  [284,"Copper Tea Room","sober","B","Angel",51.5328,-0.1048,"🍵","Great coffee, tea and bakes in a cosy room.",4.3,46,"09:00–22:00",90,"Smart casual",true],
  [285,"Hidden Zero Bar","sober","C","Angel",51.5345,-0.1056,"🍵","Zero-proof serves and a sociable atmosphere.",4.4,85,"09:00–22:00",120,"Smart casual",false],
  [286,"Copper Studio","culture","A","Angel",51.5301,-0.1075,"🎭","A creative outing with something new each month.",4.9,22,"10:00–23:00",90,"Casual",true],
  [287,"Wild Gallery","culture","B","Angel",51.5327,-0.1079,"🎻","An intimate space for art and performance.",4.6,41,"10:00–23:00",120,"Smart casual",true],
  [288,"Little Gallery","culture","C","Angel",51.534,-0.1066,"🖼️","A creative outing with something new each month.",4.9,67,"10:00–23:00",150,"Smart",false],
  [289,"Copper Osteria","dining","A","Bloomsbury",51.5227,-0.1209,"🥘","Generous sharing plates and house-made bread.",4.2,21,"12:00–23:00",60,"Casual",true],
  [290,"Gilded Canteen","dining","B","Bloomsbury",51.5216,-0.1231,"🥘","Seasonal small plates cooked over fire.",4.5,40,"12:00–23:00",90,"Smart casual",true],
  [291,"Little Kitchen","dining","C","Bloomsbury",51.5242,-0.1215,"🥘","Seasonal small plates cooked over fire.",4.5,64,"12:00–23:00",120,"Smart",false],
  [292,"Juniper Arms","bars","A","Bloomsbury",51.5226,-0.1237,"🍷","A friendly local with good drinks and plenty of corners to talk.",4.6,21,"12:00–00:00",60,"Casual",true],
  [293,"Scarlet Arms","bars","B","Bloomsbury",51.5209,-0.1273,"🍺","A friendly local with good drinks and plenty of corners to talk.",4.5,44,"12:00–00:00",90,"Smart casual",true],
  [294,"Crooked Social","bars","C","Bloomsbury",51.5228,-0.1293,"🍷","A lively spot for a drink before or after dinner.",4.2,65,"12:00–00:00",90,"Smart",false],
  [295,"Amber Arena","activity","A","Bloomsbury",51.5231,-0.1271,"🎳","Playful games and challenges for two.",4.6,13,"10:00–23:00",60,"Casual",true],
  [296,"Juniper Club","activity","B","Bloomsbury",51.5225,-0.1206,"🎲","Playful games and challenges for two.",4.8,36,"10:00–23:00",90,"Smart casual",true],
  [297,"Hidden Arena","activity","C","Bloomsbury",51.5243,-0.1243,"🧩","Competitive fun with a bar on site.",4.3,70,"10:00–23:00",90,"Smart casual",false],
  [298,"Scarlet Hound House","dog","A","Bloomsbury",51.5218,-0.1247,"🐩","Dogs are welcome inside and out, with treats on the house.",4.9,18,"09:00–22:00",60,"Casual",true],
  [299,"Amber Paw Café","dog","B","Bloomsbury",51.5231,-0.1304,"🐩","Dog-friendly seating and a relaxed crowd.",4.5,34,"09:00–22:00",90,"Smart casual",true],
  [300,"Golden Paw Café","dog","C","Bloomsbury",51.5197,-0.1213,"🦮","Dogs are welcome inside and out, with treats on the house.",4.8,58,"09:00–22:00",120,"Smart casual",false],
  [301,"Wild Tea Room","sober","A","Bloomsbury",51.5238,-0.1283,"🍵","A calm alcohol-free spot with inventive drinks.",4.9,13,"09:00–22:00",60,"Casual",true],
  [302,"Blue Patisserie","sober","B","Bloomsbury",51.5221,-0.1264,"🧁","Great coffee, tea and bakes in a cosy room.",4.4,51,"09:00–22:00",90,"Smart casual",true],
  [303,"Copper Pantry","sober","C","Bloomsbury",51.5224,-0.1276,"🧁","A calm alcohol-free spot with inventive drinks.",4.7,65,"09:00–22:00",120,"Smart casual",false],
  [304,"Velvet Playhouse","culture","A","Bloomsbury",51.5233,-0.1309,"🖼️","A characterful venue for a cultural date.",4.6,15,"10:00–23:00",90,"Casual",true],
  [305,"Scarlet Hall","culture","B","Bloomsbury",51.5233,-0.1302,"🎭","A characterful venue for a cultural date.",4.3,46,"10:00–23:00",120,"Smart casual",true],
  [306,"Wild Hall","culture","C","Bloomsbury",51.5221,-0.1213,"🎭","An intimate space for art and performance.",4.5,77,"10:00–23:00",150,"Smart",false],
  [307,"Juniper Canteen","dining","A","Victoria",51.4964,-0.145,"🍽️","Generous sharing plates and house-made bread.",4.3,13,"12:00–23:00",60,"Casual",true],
  [308,"Velvet Grill","dining","B","Victoria",51.4948,-0.1444,"🥘","Generous sharing plates and house-made bread.",4.6,30,"12:00–23:00",90,"Smart casual",true],
  [309,"Marble Kitchen","dining","C","Victoria",51.4961,-0.1496,"🍽️","A relaxed neighbourhood spot with a short, changing menu.",4.6,82,"12:00–23:00",120,"Smart",false],
  [310,"Scarlet Tavern","bars","A","Victoria",51.4965,-0.1453,"🍷","A friendly local with good drinks and plenty of corners to talk.",4.4,13,"12:00–00:00",60,"Casual",true],
  [311,"Juniper Cellar","bars","B","Victoria",51.498,-0.1457,"🍷","A lively spot for a drink before or after dinner.",4.7,47,"12:00–00:00",90,"Smart casual",true],
  [312,"Silver Arms","bars","C","Victoria",51.4956,-0.1383,"🍺","A friendly local with good drinks and plenty of corners to talk.",4.3,78,"12:00–00:00",90,"Smart",false],
  [313,"Velvet Quest","activity","A","Victoria",51.4945,-0.1442,"🎳","An easygoing activity where beginners fit right in.",4.5,23,"10:00–23:00",60,"Casual",true],
  [314,"Crooked Games","activity","B","Victoria",51.4976,-0.1461,"🎳","An easygoing activity where beginners fit right in.",4.5,31,"10:00–23:00",90,"Smart casual",true],
  [315,"Amber Club","activity","C","Victoria",51.4969,-0.1405,"🧩","An easygoing activity where beginners fit right in.",4.6,70,"10:00–23:00",90,"Smart casual",false],
  [316,"Hidden Dog House","dog","A","Victoria",51.4971,-0.1416,"🐩","Dogs are welcome inside and out, with treats on the house.",4.4,25,"09:00–22:00",60,"Casual",true],
  [317,"Coral Hound Garden","dog","B","Victoria",51.4938,-0.144,"🐩","Dogs are welcome inside and out, with treats on the house.",4.2,43,"09:00–22:00",90,"Smart casual",true],
  [318,"Ivy Paw Café","dog","C","Victoria",51.4961,-0.1399,"🐕","Dog-friendly seating and a relaxed crowd.",4.9,69,"09:00–22:00",120,"Smart casual",false],
  [319,"Marble Tea Room","sober","A","Victoria",51.4972,-0.1458,"🧁","Zero-proof serves and a sociable atmosphere.",4.6,11,"09:00–22:00",60,"Casual",true],
  [320,"Ivy Zero Bar","sober","B","Victoria",51.496,-0.1477,"☕","Great coffee, tea and bakes in a cosy room.",4.7,31,"09:00–22:00",90,"Smart casual",true],
  [321,"Ivy Coffee House","sober","C","Victoria",51.4975,-0.144,"☕","A calm alcohol-free spot with inventive drinks.",4.8,71,"09:00–22:00",120,"Smart casual",false],
  [322,"Hidden Cinema","culture","A","Victoria",51.4969,-0.1461,"🖼️","A characterful venue for a cultural date.",4.7,12,"10:00–23:00",90,"Casual",true],
  [323,"Copper Hall","culture","B","Victoria",51.4945,-0.1426,"🎭","A creative outing with something new each month.",4.4,34,"10:00–23:00",120,"Smart casual",true],
  [324,"Sable Cinema","culture","C","Victoria",51.4997,-0.1452,"🎻","A creative outing with something new each month.",4.5,70,"10:00–23:00",150,"Smart",false]
];
const VENUES: Venue[] = ROWS.map(([id, name, category, tier, area, lat, lng, emoji, blurb, rating, cost, hours, duration, dress, offer]) =>
  ({ id, name, category, tier, area, lat, lng, emoji, blurb, rating, cost, hours, duration, dress, offer }));

const INITIAL_SELECTION = [10, 4, 14];
const INITIAL_FAVOURITES = [1, 5, 8, 13, 16, 22, 31, 40, 47, 50];
const INITIAL_WISHLIST = [3, 7, 14, 17, 25, 34, 43, 52];

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

const ICONS: Record<string, ReactNode> = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
  pin: <><path d="M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
  route: <><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="6" r="2.5" /><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" /></>,
  heart: <path d="M12 20s-8-4.9-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.1 12 20 12 20z" />,
  bookmark: <path d="M6 3h12v18l-6-4-6 4z" />,
  reset: <><path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5" /><path d="M4 4v4.5h4.5" /></>,
  chevron: <path d="m6 9 6 6 6-6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  key: <><circle cx="8" cy="15" r="4" /><path d="m11 12 9-9M16 8l3 3M14 10l2 2" /></>,
  back: <path d="M19 12H5m6-6-6 6 6 6" />,
  timer: <><circle cx="12" cy="13" r="8" /><path d="M12 9v4l2 2M9 2h6" /></>,
  shirt: <path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 0 1-8 0z" />,
  tag: <><path d="M3 12V4h8l10 10-8 8z" /><circle cx="7.5" cy="8" r="1.2" /></>,
  expand: <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />,
  qr: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><path d="M14 14h3v3h-3zM20 14v1M14 21h1M18 18h3v3h-3z" /></>,
};

function Icon({ name, size = 16, filled = false }: { name: string; size?: number; filled?: boolean }) {
  return (
    <svg className="cpd-icon" width={size} height={size} viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/* Geography                                                           */
/* ------------------------------------------------------------------ */

type LatLng = { lat: number; lng: number };
type Place = LatLng & { name: string; detail: string };

const M_PER_LAT = 111000;
const M_PER_LNG = 69300;
const DETOUR = 1.25; // streets are longer than a straight line
const SPEED: Record<TravelMode, number> = { Walking: 80, Transit: 220, Driving: 280 }; // metres per minute

const metres = (a: LatLng, b: LatLng) => Math.hypot((a.lat - b.lat) * M_PER_LAT, (a.lng - b.lng) * M_PER_LNG);
const minutesBetween = (a: LatLng, b: LatLng, mode: TravelMode) => Math.max(1, Math.round((metres(a, b) * DETOUR) / SPEED[mode]));
const radiusMetres = (mins: number, mode: TravelMode) => (mins * SPEED[mode]) / DETOUR;

/* Mock place search. Swap searchPlaces() for a geocoding API later. */
const PLACES: Place[] = ([
  ['Soho', 'W1D', 51.5136, -0.1340], ['Covent Garden', 'WC2E', 51.5117, -0.1240], ['Seven Dials', 'WC2H', 51.5138, -0.1270],
  ['Oxford Circus', 'W1B', 51.5152, -0.1419], ['Tottenham Court Road', 'W1T', 51.5165, -0.1310], ['Piccadilly Circus', 'W1J', 51.5101, -0.1342],
  ['Leicester Square', 'WC2H', 51.5104, -0.1302], ['Chinatown', 'W1D', 51.5115, -0.1310], ['Trafalgar Square', 'WC2N', 51.5080, -0.1281],
  ['Fitzrovia', 'W1T', 51.5205, -0.1380], ['Mayfair', 'W1K', 51.5110, -0.1460], ['Bond Street', 'W1S', 51.5142, -0.1494],
  ['Marylebone', 'W1U', 51.5195, -0.1530], ['Baker Street', 'NW1', 51.5226, -0.1571], ['Marble Arch', 'W1H', 51.5136, -0.1586],
  ['Bloomsbury', 'WC1B', 51.5220, -0.1260], ['British Museum', 'WC1B', 51.5194, -0.1270], ['Holborn', 'WC1V', 51.5174, -0.1200],
  ["King's Cross", 'N1C', 51.5315, -0.1240], ['Euston', 'NW1', 51.5282, -0.1337], ['Angel', 'Islington N1', 51.5322, -0.1058],
  ['Clerkenwell', 'EC1R', 51.5230, -0.1050], ['Farringdon', 'EC1M', 51.5203, -0.1053], ['Shoreditch', 'E1', 51.5245, -0.0800],
  ['Old Street', 'EC1V', 51.5260, -0.0875], ['Spitalfields', 'E1', 51.5197, -0.0755], ['Liverpool Street', 'EC2M', 51.5178, -0.0823],
  ['Bank', 'City of London EC3V', 51.5133, -0.0886], ["St Paul's", 'EC4M', 51.5138, -0.0984], ['South Bank', 'SE1', 51.5050, -0.1140],
  ['Waterloo', 'SE1', 51.5031, -0.1132], ['London Eye', 'SE1', 51.5033, -0.1195], ['Borough Market', 'SE1', 51.5055, -0.0910],
  ['London Bridge', 'SE1', 51.5049, -0.0865], ['Westminster', 'SW1A', 51.5007, -0.1246], ['Victoria', 'SW1V', 51.4952, -0.1441],
  ['Buckingham Palace', 'SW1A', 51.5014, -0.1419], ['Knightsbridge', 'SW1X', 51.5015, -0.1607], ['Sloane Square', 'SW1W', 51.4924, -0.1565],
  ['Chelsea', 'SW3', 51.4900, -0.1620], ['South Kensington', 'SW7', 51.4941, -0.1738], ['Kensington', 'W8', 51.5040, -0.1930],
  ['High Street Kensington', 'W8', 51.5009, -0.1925], ['Notting Hill', 'W11', 51.5130, -0.2000], ['Notting Hill Gate', 'W11', 51.5094, -0.1967],
  ['Portobello Road', 'W11', 51.5150, -0.2040], ['Hyde Park', 'W2', 51.5073, -0.1657], ['Paddington', 'W2', 51.5154, -0.1755],
] as [string, string, number, number][]).map(([name, detail, lat, lng]) => ({ name, detail, lat, lng }));

const DEFAULT_START = PLACES[0];
const norm = (s: string) => s.toLowerCase().replace(/['’]/g, '').trim();

function searchPlaces(q: string): Place[] {
  const s = norm(q);
  if (!s) return PLACES.filter((_, i) => [0, 1, 12, 18, 23, 30, 41].includes(i));
  const score = (p: Place) => {
    const n = norm(p.name), d = norm(p.detail);
    if (n.startsWith(s)) return 0;
    if (n.includes(s)) return 1;
    if (d.split(' ').some((w) => w.startsWith(s)) || s.startsWith(d.split(' ').pop() as string)) return 2;
    return 9;
  };
  return PLACES.filter((p) => score(p) < 9).sort((a, b) => score(a) - score(b)).slice(0, 6);
}

function nearestName(pt: LatLng) {
  let best = PLACES[0];
  for (const p of PLACES) if (metres(p, pt) < metres(best, pt)) best = p;
  return metres(best, pt) < 150 ? best.name : `Near ${best.name}`;
}

/* ------------------------------------------------------------------ */
/* Map                                                                 */
/* To use a real map later, replace <LondonMap /> with a Google Maps,  */
/* Mapbox or Leaflet component that takes the same props.              */
/* ------------------------------------------------------------------ */

type MapProps = {
  start: LatLng & { name: string };
  stops: Venue[];
  nearby?: Venue[];
  radius?: number; // metres
  onPick?: (v: Venue) => void;
  onMoveStart?: (p: LatLng & { name: string }) => void; // omit to lock the pin
  height?: number;
};

// World coordinates: 1 unit = 10 metres.
const U = 10;
const WORLD_W = 1300;
const WORLD_H = 820;
const wx = (lng: number) => ((lng + 0.235) * M_PER_LNG) / U;
const wy = (lat: number) => ((51.545 - lat) * M_PER_LAT) / U;
const toLatLng = (x: number, y: number): LatLng => ({ lng: (x * U) / M_PER_LNG - 0.235, lat: 51.545 - (y * U) / M_PER_LAT });
const path = (pts: [number, number][]) => pts.map(([lng, lat], i) => `${i ? 'L' : 'M'}${wx(lng).toFixed(1)},${wy(lat).toFixed(1)}`).join(' ');
const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

const THAMES: [number, number][] = [[-0.25, 51.473], [-0.2, 51.479], [-0.18, 51.481], [-0.165, 51.482], [-0.15, 51.4845], [-0.135, 51.4845], [-0.126, 51.487], [-0.1225, 51.494], [-0.1215, 51.501], [-0.119, 51.507], [-0.112, 51.5095], [-0.103, 51.5095], [-0.093, 51.5085], [-0.085, 51.507], [-0.076, 51.5055], [-0.068, 51.503], [-0.04, 51.506]];
const MAIN_ROADS: [number, number][][] = [
  [[-0.25, 51.508], [-0.196, 51.509], [-0.175, 51.512], [-0.159, 51.513], [-0.142, 51.5152], [-0.131, 51.5165], [-0.12, 51.5175], [-0.1, 51.517], [-0.085, 51.514], [-0.04, 51.515]],
  [[-0.25, 51.498], [-0.19, 51.5015], [-0.152, 51.5027], [-0.134, 51.51], [-0.128, 51.508], [-0.115, 51.512], [-0.1, 51.514], [-0.088, 51.513]],
  [[-0.2, 51.56], [-0.196, 51.509], [-0.194, 51.5], [-0.17, 51.492], [-0.144, 51.498], [-0.134, 51.51]],
  [[-0.175, 51.56], [-0.168, 51.522], [-0.159, 51.513], [-0.152, 51.5027], [-0.144, 51.497], [-0.125, 51.4945], [-0.11, 51.495], [-0.1, 51.495], [-0.08, 51.498], [-0.04, 51.495]],
  [[-0.168, 51.519], [-0.157, 51.5225], [-0.13, 51.527], [-0.12, 51.531], [-0.105, 51.532], [-0.088, 51.526], [-0.078, 51.524], [-0.04, 51.52]],
  [[-0.142, 51.515], [-0.138, 51.512], [-0.134, 51.51], [-0.127, 51.501], [-0.122, 51.501], [-0.113, 51.499], [-0.1, 51.495], [-0.095, 51.46]],
  [[-0.13, 51.56], [-0.13, 51.527], [-0.131, 51.5165], [-0.128, 51.508], [-0.122, 51.508], [-0.113, 51.499]],
  [[-0.12, 51.56], [-0.12, 51.531], [-0.11, 51.52], [-0.104, 51.512], [-0.104, 51.505], [-0.1, 51.495]],
  [[-0.09, 51.56], [-0.088, 51.526], [-0.089, 51.513], [-0.088, 51.505], [-0.092, 51.5], [-0.1, 51.495]],
  [[-0.25, 51.52], [-0.205, 51.522], [-0.18, 51.52], [-0.168, 51.519]],
  [[-0.25, 51.49], [-0.2, 51.493], [-0.19, 51.5015]],
  [[-0.2, 51.46], [-0.165, 51.475], [-0.145, 51.476], [-0.125, 51.486], [-0.11, 51.485], [-0.04, 51.488]],
  [[-0.148, 51.53], [-0.142, 51.515], [-0.147, 51.506]],
  [[-0.16, 51.507], [-0.13, 51.5125], [-0.112, 51.518], [-0.1, 51.53], [-0.09, 51.56]],
  [[-0.125, 51.53], [-0.12, 51.5175], [-0.117, 51.511], [-0.11, 51.495], [-0.115, 51.46]],
  [[-0.075, 51.56], [-0.078, 51.524], [-0.076, 51.505], [-0.08, 51.498], [-0.075, 51.46]],
  [[-0.14, 51.56], [-0.135, 51.526], [-0.136, 51.516], [-0.134, 51.51]],
  [[-0.25, 51.53], [-0.19, 51.528], [-0.16, 51.535], [-0.12, 51.531], [-0.08, 51.535], [-0.04, 51.53]],
];
const PARKS: [number, number][][] = [
  [[-0.19, 51.502], [-0.188, 51.51], [-0.16, 51.512], [-0.153, 51.5035]],
  [[-0.164, 51.524], [-0.162, 51.535], [-0.146, 51.534], [-0.147, 51.525]],
  [[-0.15, 51.503], [-0.138, 51.507], [-0.14, 51.5025]],
  [[-0.14, 51.501], [-0.128, 51.505], [-0.127, 51.502], [-0.138, 51.5]],
  [[-0.166, 51.481], [-0.148, 51.483], [-0.147, 51.476], [-0.164, 51.476]],
  [[-0.215, 51.5], [-0.206, 51.507], [-0.203, 51.5]],
  [[-0.1362, 51.5155], [-0.1348, 51.5157], [-0.1346, 51.5149], [-0.136, 51.5147]],
  [[-0.1185, 51.517], [-0.116, 51.517], [-0.116, 51.5158], [-0.1185, 51.5158]],
  [[-0.127, 51.5222], [-0.125, 51.5222], [-0.125, 51.521], [-0.127, 51.521]],
  [[-0.1435, 51.509], [-0.142, 51.509], [-0.142, 51.508], [-0.1435, 51.508]],
  [[-0.088, 51.5255], [-0.086, 51.5255], [-0.086, 51.524], [-0.088, 51.524]],
];
const MAP_LABELS: [string, number, number][] = [['NOTTING HILL', -0.203, 51.516], ['KENSINGTON', -0.195, 51.499], ['PADDINGTON', -0.178, 51.518], ['MARYLEBONE', -0.155, 51.5215], ['MAYFAIR', -0.147, 51.5125], ['SOHO', -0.136, 51.512], ['FITZROVIA', -0.138, 51.5225], ['COVENT GARDEN', -0.121, 51.514], ['BLOOMSBURY', -0.127, 51.5245], ["KING'S CROSS", -0.123, 51.534], ['CLERKENWELL', -0.106, 51.525], ['THE CITY', -0.095, 51.516], ['SHOREDITCH', -0.08, 51.5275], ['CHELSEA', -0.165, 51.489], ['WATERLOO', -0.112, 51.501], ['SOUTHWARK', -0.097, 51.504], ['VICTORIA', -0.143, 51.4945], ['WESTMINSTER', -0.13, 51.498], ['KNIGHTSBRIDGE', -0.163, 51.499]];
const SIDE_STREETS = (() => {
  let d = '';
  for (let i = 0; i < 90; i++) {
    const j = ((i * 37) % 23) - 11;
    d += `M${i * 15},-10 q${j * 2},200 ${j},410 t${-j},420 `;
    if (i < 60) d += `M-10,${i * 14} q320,${j * 1.5} 660,${j} t660,${-j} `;
  }
  return d;
})();

const BaseMap = memo(function BaseMap() {
  return (
    <g>
      <rect x="-400" y="-400" width={WORLD_W + 800} height={WORLD_H + 800} fill="#efeee9" />
      <path d={SIDE_STREETS} fill="none" stroke="#fff" strokeWidth="2.2" />
      {PARKS.map((p, i) => <path key={i} d={`${path(p)}Z`} fill="#c5e8c9" stroke="#c5e8c9" strokeWidth="5" strokeLinejoin="round" />)}
      <path d={path([[-0.176, 51.507], [-0.17, 51.505], [-0.162, 51.505]])} fill="none" stroke="#a5d3f5" strokeWidth="8" strokeLinecap="round" />
      <path d={path(THAMES)} fill="none" stroke="#9fd0f5" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />
      {MAIN_ROADS.map((r, i) => <path key={`c${i}`} d={path(r)} fill="none" stroke="#d3d7df" strokeWidth="7" strokeLinejoin="round" />)}
      {MAIN_ROADS.map((r, i) => <path key={`r${i}`} d={path(r)} fill="none" stroke={i < 2 || i === 4 ? '#fde9a8' : '#fff'} strokeWidth="5" strokeLinejoin="round" />)}
    </g>
  );
});

type View = { cx: number; cy: number; w: number };

function fitView(points: LatLng[], r: number, aspect: number): View {
  const xs = points.map((p) => wx(p.lng)), ys = points.map((p) => wy(p.lat));
  const x0 = Math.min(xs[0] - r, ...xs), x1 = Math.max(xs[0] + r, ...xs);
  const y0 = Math.min(ys[0] - r, ...ys), y1 = Math.max(ys[0] + r, ...ys);
  const w = clamp(Math.max((x1 - x0) * 1.3, (y1 - y0) * 1.6 * aspect), 160, WORLD_W);
  return { cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 - (w / aspect) * 0.06, w };
}

function StartSearch({ current, onChoose, onClose }: { current: string; onChoose: (p: Place) => void; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const results = searchPlaces(q);
  return (
    <div className="cpd-search" role="dialog" aria-label="Set starting point">
      <div className="cpd-search-box">
        <Icon name="search" size={15} />
        <input autoFocus value={q} placeholder={`Move from ${current}…`} aria-label="Search for a starting point"
          onChange={(e) => { setQ(e.target.value); setActive(0); }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && results[active]) onChoose(results[active]);
            if (e.key === 'Escape') onClose();
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
            if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
          }} />
        <button type="button" onClick={onClose} aria-label="Close search"><Icon name="close" size={15} /></button>
      </div>
      <ul className="cpd-search-list">
        {!q && <li className="cpd-search-hint">Type an area, station or postcode, or drag the pin.</li>}
        {results.map((p, i) => (
          <li key={p.name}>
            <button type="button" className={i === active ? 'is-active' : ''} onClick={() => onChoose(p)}>
              <Icon name="pin" size={14} /><span className="cpd-grow">{p.name}</span><small>{p.detail}</small>
            </button>
          </li>
        ))}
        {results.length === 0 && <li className="cpd-search-hint">No match in this mock map. Try “Shoreditch” or “W11”.</li>}
      </ul>
    </div>
  );
}

function LondonMap({ start, stops, nearby = [], radius, onPick, onMoveStart, height = 280 }: MapProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null);
  const [width, setWidth] = useState(400);
  const [tall, setTall] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const [searching, setSearching] = useState(false);
  const [live, setLive] = useState<LatLng | null>(null);
  const h = tall ? 460 : height;
  const aspect = width / h;
  const r = radius ? radius / U : 25;
  const fit = () => fitView(onMoveStart ? [start] : [start, ...stops], r, aspect);
  const [view, setView] = useState<View>(fit);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth || 400));
    ro.observe(el);
    setWidth(el.clientWidth || 400);
    // Stop the page scrolling while the pin is being dragged on touch screens.
    const hold = (e: TouchEvent) => { if ((e.target as Element).closest('.cpd-start.is-movable')) e.preventDefault(); };
    el.addEventListener('touchstart', hold, { passive: false });
    return () => { ro.disconnect(); el.removeEventListener('touchstart', hold); };
  }, []);

  // Re-fit when the radius or map shape changes.
  useEffect(() => { setView(fit()); }, [r, aspect]); // eslint-disable-line react-hooks/exhaustive-deps

  const vh = view.w / aspect;
  const vx = view.cx - view.w / 2;
  const vy = view.cy - vh / 2;
  const k = view.w / width; // world units per screen pixel
  const pin = live ?? start;
  const sx = wx(pin.lng), sy = wy(pin.lat);
  const focused = stops.find((s) => s.id === focus);
  const at = (x: number, y: number) => `translate(${x},${y}) scale(${k})`;

  const toWorld = (e: PointerEvent) => {
    const b = (svgRef.current as SVGSVGElement).getBoundingClientRect();
    return { x: vx + (e.clientX - b.left) * k, y: vy + (e.clientY - b.top) * k };
  };
  const onDown = (e: PointerEvent<SVGGElement>) => {
    if (!onMoveStart) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const w = toWorld(e);
    drag.current = { x: e.clientX, y: e.clientY, ox: sx - w.x, oy: sy - w.y, moved: false };
  };
  const dragPoint = (e: PointerEvent) => {
    const d = drag.current!, w = toWorld(e);
    return toLatLng(clamp(w.x + d.ox, vx + 12 * k, vx + view.w - 12 * k), clamp(w.y + d.oy, vy + 50 * k, vy + vh - 10 * k));
  };
  const onMove = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.hypot(e.clientX - d.x, e.clientY - d.y) < 5) return;
    d.moved = true;
    setLive(dragPoint(e));
  };
  const onUp = (e: PointerEvent<SVGGElement>) => {
    const d = drag.current;
    if (!d) return;
    if (d.moved) {
      const p = dragPoint(e);
      onMoveStart?.({ ...p, name: nearestName(p) });
      setView((v) => ({ ...v, cx: wx(p.lng), cy: wy(p.lat) - (v.w / aspect) * 0.06 }));
    } else {
      setSearching(true);
    }
    drag.current = null;
    setLive(null);
  };
  const choose = (p: Place) => {
    onMoveStart?.({ lat: p.lat, lng: p.lng, name: p.name });
    setView(fitView([p], r, aspect));
    setSearching(false);
  };
  const zoom = (f: number) => setView((v) => ({ ...v, w: clamp(v.w * f, 100, WORLD_W) }));
  const label = live ? nearestName(live) : start.name;
  const route = [pin, ...stops].map((s) => `${wx(s.lng)},${wy(s.lat)}`).join(' ');

  return (
    <div className="cpd-map" ref={boxRef} style={{ height: h }}>
      <svg ref={svgRef} viewBox={`${vx} ${vy} ${view.w} ${vh}`} preserveAspectRatio="none" role="group" aria-label="Map of central London">
        <BaseMap />
        {MAP_LABELS.map(([t, lng, lat]) => (
          <text key={t} transform={at(wx(lng), wy(lat))} className="cpd-map-label" textAnchor="middle">{t}</text>
        ))}
        <text transform={at(wx(-0.171), wy(51.509))} className="cpd-map-park" textAnchor="middle">Hyde Park</text>
        <text transform={at(wx(-0.155), wy(51.529))} className="cpd-map-park" textAnchor="middle">Regent's Park</text>
        <text transform={at(wx(-0.1), wy(51.5092))} className="cpd-map-river" textAnchor="middle">River Thames</text>

        {radius && (
          <circle cx={sx} cy={sy} r={r} fill="rgba(37,99,235,0.10)" stroke="#2563eb" strokeWidth={1.8 * k}
            strokeDasharray={`${6 * k} ${5 * k}`} pointerEvents="none" />
        )}
        {nearby.map((v) => (
          <circle key={v.id} cx={wx(v.lng)} cy={wy(v.lat)} r={5 * k} fill="#fff" stroke={catOf(v.category).ink} strokeWidth={2.5 * k}
            className="cpd-map-hit" onClick={() => onPick?.(v)}><title>{v.name}</title></circle>
        ))}
        {stops.length > 0 && (
          <polyline points={route} fill="none" stroke="#6d3fd6" strokeWidth={2.5 * k} strokeDasharray={`${5 * k} ${4 * k}`}
            strokeLinecap="round" strokeLinejoin="round" pointerEvents="none" />
        )}
        {stops.map((s, i) => (
          <g key={s.id} transform={at(wx(s.lng), wy(s.lat))} className="cpd-map-hit" onClick={() => { setFocus(focus === s.id ? null : s.id); onPick?.(s); }}>
            <title>{s.name}</title>
            <circle r={focused?.id === s.id ? 13 : 11} fill={stopColour(i)} stroke="#fff" strokeWidth="2.5" />
            <text y="4" textAnchor="middle" className="cpd-map-num">{i + 1}</text>
          </g>
        ))}

        <g transform={at(sx, sy)} className={`cpd-start ${onMoveStart ? 'is-movable' : ''} ${live ? 'is-dragging' : ''}`}
          role={onMoveStart ? 'button' : 'img'} tabIndex={onMoveStart ? 0 : undefined}
          aria-label={onMoveStart ? `Starting point: ${start.name}. Drag to move, or press to search.` : `Starting point: ${start.name}`}
          onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp}
          onPointerCancel={() => { drag.current = null; setLive(null); }}
          onKeyDown={(e) => { if (onMoveStart && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); setSearching(true); } }}>
          <ellipse rx="7" ry="3" fill="rgba(0,0,0,0.25)" />
          <g className="cpd-start-body">
            <circle cy="-20" r="22" fill="transparent" />
            <path d="M0 0C-4-9-14-15-14-25a14 14 0 0 1 28 0C14-15 4-9 0 0z" fill="#2563eb" stroke="#fff" strokeWidth="2.5" />
            <path d="M-6-25 0-31l6 6v6H-6z" fill="#fff" />
          </g>
        </g>
      </svg>

      {onMoveStart ? (
        <button type="button" className="cpd-from" onClick={() => setSearching(true)}>
          <Icon name="search" size={14} />
          <span className="cpd-grow"><small>Starting from</small>{label}</span>
          <em>Change</em>
        </button>
      ) : <span className="cpd-map-area">From {start.name}</span>}

      <div className="cpd-map-ctrls">
        <button type="button" onClick={() => zoom(0.7)} aria-label="Zoom in">+</button>
        <button type="button" onClick={() => zoom(1.4)} aria-label="Zoom out">−</button>
        <button type="button" onClick={() => setTall(!tall)} aria-label={tall ? 'Shrink map' : 'Expand map'}><Icon name="expand" size={15} /></button>
      </div>
      {focused ? <span className="cpd-map-tip">{focused.name}</span>
        : onMoveStart && !live && <span className="cpd-map-tip">Drag the blue pin, or tap it to search</span>}

      {searching && <StartSearch current={start.name} onChoose={choose} onClose={() => setSearching(false)} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Small pieces                                                        */
/* ------------------------------------------------------------------ */

function SelectChip({ icon, label, value, onChange, children }: {
  icon: string; label: string; value: string; onChange: (v: string) => void; children: ReactNode;
}) {
  return (
    <label className="cpd-chip">
      <Icon name={icon} size={13} />
      <span>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-label={label}>{children}</select>
    </label>
  );
}

function Facts({ v, mode, from }: { v: Venue; mode: TravelMode; from: LatLng }) {
  return (
    <div className="cpd-facts">
      <span className="cpd-rating">★ {v.rating.toFixed(1)}</span>
      <span>{tierOf(v.tier).symbol} · ~£{v.cost}pp</span>
      <span className="cpd-away">{minutesBetween(from, v, mode)} min {MODE_LABEL[mode]}</span>
    </div>
  );
}

function MockQr({ seed }: { seed: number }) {
  const n = 21;
  const finder = (x: number, y: number) => (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
  const cells: ReactNode[] = [];
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      let on: boolean;
      if (finder(x, y)) {
        const a = x % 14, b = y % 14;
        on = a === 0 || a === 6 || b === 0 || b === 6 || (a > 1 && a < 5 && b > 1 && b < 5);
      } else {
        on = ((x * 31 + y * 17 + x * y * 7 + seed * 13) % 11) < 5;
      }
      if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
    }
  }
  return <svg className="cpd-qr" viewBox={`-1 -1 ${n + 2} ${n + 2}`} aria-label="Sample QR code">{cells}</svg>;
}

/* ------------------------------------------------------------------ */
/* Confirmed plan                                                      */
/* ------------------------------------------------------------------ */

type Start = LatLng & { name: string };

function Leg({ from, to, mode, prefix }: { from: LatLng; to: LatLng; mode: TravelMode; prefix?: string }) {
  const alt: TravelMode = mode === 'Walking' ? 'Transit' : 'Walking';
  return (
    <div className="cpd-leg">
      <span aria-hidden="true">↓</span>
      <div>
        <strong>{prefix}{minutesBetween(from, to, mode)} min {MODE_LABEL[mode]}</strong>
        <small>or {minutesBetween(from, to, alt)} min {MODE_LABEL[alt]}</small>
      </div>
    </div>
  );
}

function PlanReady({ start, stops, date, time, mode, onEdit }: {
  start: Start; stops: Venue[]; date: string; time: TimeOfDay; mode: TravelMode; onEdit: () => void;
}) {
  const [openQr, setOpenQr] = useState<number | null>(null);
  let t = START_TIMES[time];
  const schedule = stops.map((v, i) => {
    const start = t;
    const end = start + v.duration;
    const next = stops[i + 1];
    if (next) t = end + Math.ceil(minutesBetween(v, next, mode) / 5) * 5;
    return { v, start, end, next };
  });
  const total = stops.reduce((s, v) => s + v.cost, 0);
  const finish = schedule[schedule.length - 1].end;

  return (
    <div className="cpd">
      <LondonMap start={start} stops={stops} height={220} />
      <header className="cpd-ready">
        <h1>Date Plan Ready! 🎉</h1>
        <p>{longDate(date)} · {time.toLowerCase()}</p>
        <div className="cpd-ready-stats">
          <span>{stops.length} stop{stops.length === 1 ? '' : 's'}</span>
          <span>{clock(START_TIMES[time])}–{clock(finish)}</span>
          <span>~£{total} per person</span>
        </div>
      </header>

      <div className="cpd-body">
        <Leg from={start} to={stops[0]} mode={mode} prefix={`From ${start.name}: `} />
        {schedule.map(({ v, start, end, next }, i) => (
          <div key={v.id}>
            <article className="cpd-stop">
              <span className="cpd-stop-badge">Stop {i + 1}</span>
              <h2>{v.name}</h2>
              <p className="cpd-muted">{v.area} · {catOf(v.category).short}</p>
              <dl className="cpd-meta">
                <div><dt><Icon name="clock" size={13} /> Time</dt><dd>{clock(start)}–{clock(end)}</dd></div>
                <div><dt><Icon name="timer" size={13} /> Duration</dt><dd>{durationText(v.duration)}</dd></div>
                <div><dt><Icon name="shirt" size={13} /> Dress Code</dt><dd>{v.dress}</dd></div>
                <div><dt><Icon name="tag" size={13} /> Price</dt><dd>{tierOf(v.tier).symbol} (~£{v.cost}pp)</dd></div>
              </dl>
              {v.offer && (
                <div className="cpd-offer">
                  <button type="button" className="cpd-offer-btn" aria-expanded={openQr === v.id}
                    onClick={() => setOpenQr(openQr === v.id ? null : v.id)}>
                    <span className="cpd-offer-icon"><Icon name="qr" size={20} /></span>
                    <span className="cpd-grow">
                      <strong>10% Off - Date Night Special</strong>
                      <small>{openQr === v.id ? 'Tap to hide QR code' : 'Tap to view QR code'}</small>
                    </span>
                    <span className={`cpd-chev ${openQr === v.id ? 'is-open' : ''}`}><Icon name="chevron" /></span>
                  </button>
                  {openQr === v.id && (
                    <div className="cpd-qr-wrap"><MockQr seed={v.id} /><small>Sample code · DN{1000 + v.id * 37}</small></div>
                  )}
                </div>
              )}
            </article>
            {next && <Leg from={v} to={next} mode={mode} />}
          </div>
        ))}
        <button type="button" className="cpd-secondary" onClick={onEdit}>← Edit Plan</button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Planner                                                             */
/* ------------------------------------------------------------------ */

export default function CouplePlanDate() {
  const [start, setStart] = useState<Start>(DEFAULT_START);
  const [limit, setLimit] = useState(8);
  const [date, setDate] = useState('2027-01-01');
  const [time, setTime] = useState<TimeOfDay>('Evening');
  const [maxMins, setMaxMins] = useState(10);
  const [mode, setMode] = useState<TravelMode>('Walking');
  const [selected, setSelected] = useState<number[]>(INITIAL_SELECTION);
  const [favourites, setFavourites] = useState<number[]>(INITIAL_FAVOURITES);
  const [wishlist, setWishlist] = useState<number[]>(INITIAL_WISHLIST);
  const [saved, setSaved] = useState<'fav' | 'wish' | null>(null);
  const [open, setOpen] = useState(false);
  const [inspect, setInspect] = useState<number | null>(null);
  const [swapId, setSwapId] = useState<number | null>(null);
  const [tier, setTier] = useState<Tier | null>(null);
  const [keysNote, setKeysNote] = useState(false);
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const stops = selected.map((id) => VENUES.find((v) => v.id === id) as Venue);

  const available = useMemo(() => VENUES
    .filter((v) => {
      if (selected.includes(v.id)) return false;
      if (saved === 'fav') return favourites.includes(v.id);
      if (saved === 'wish') return wishlist.includes(v.id);
      if (tier && v.tier !== tier) return false;
      return metres(start, v) <= radiusMetres(maxMins, mode);
    })
    .sort((a, b) => metres(start, a) - metres(start, b)), [selected, saved, favourites, wishlist, tier, mode, maxMins, start]);

  const listed = saved ? available : category ? available.filter((v) => v.category === category) : [];
  const shown = listed.slice(0, limit);
  const wider = DISTANCES.find((d) => d > maxMins);

  const flip = (list: number[], id: number) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const remove = (id: number) => {
    setSelected((s) => s.filter((x) => x !== id));
    if (swapId === id) setSwapId(null);
  };
  const add = (id: number) => {
    if (swapId !== null) {
      setSelected((s) => s.map((x) => (x === swapId ? id : x)));
      setSwapId(null);
      setInspect(id);
    } else {
      setSelected((s) => [...s, id]);
    }
  };
  const move = (i: number, by: number) => setSelected((s) => {
    const next = [...s];
    [next[i], next[i + by]] = [next[i + by], next[i]];
    return next;
  });
  const reset = () => {
    setSelected([]); setOpen(false); setInspect(null); setSwapId(null);
    setCategory(null); setTier(null); setSaved(null);
  };
  const goTo = (done: boolean) => { setConfirmed(done); setSwapId(null); window.scrollTo(0, 0); };
  const pickOnMap = (v: Venue) => {
    if (selected.includes(v.id)) { setOpen(true); setInspect(v.id); }
    else document.getElementById(`cpd-venue-${v.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  if (confirmed && stops.length > 0) {
    return <PlanReady start={start} stops={stops} date={date} time={time} mode={mode} onEdit={() => goTo(false)} />;
  }

  const swapping = stops.find((s) => s.id === swapId);
  const showList = Boolean(saved || category);

  return (
    <div className="cpd">
      <LondonMap start={start} stops={stops} nearby={shown} radius={radiusMetres(maxMins, mode)}
        onPick={pickOnMap} onMoveStart={(p) => { setStart(p); setLimit(8); }} />

      <div className="cpd-filters">
        <div className="cpd-filter-row">
          <label className="cpd-chip">
            <Icon name="calendar" size={13} />
            <span>{ukDate(date)}</span>
            <input type="date" value={date} aria-label="Date"
              onClick={(e) => { try { e.currentTarget.showPicker?.(); } catch { /* not supported */ } }}
              onChange={(e) => e.target.value && setDate(e.target.value)} />
          </label>
          <SelectChip icon="clock" label={time} value={time} onChange={(v) => setTime(v as TimeOfDay)}>
            {Object.keys(START_TIMES).map((t) => <option key={t}>{t}</option>)}
          </SelectChip>
          <SelectChip icon="pin" label={`${maxMins} min`} value={String(maxMins)} onChange={(v) => setMaxMins(Number(v))}>
            {DISTANCES.map((d) => <option key={d} value={d}>Within {d} min</option>)}
          </SelectChip>
          <SelectChip icon="route" label={mode} value={mode} onChange={(v) => setMode(v as TravelMode)}>
            {Object.keys(SPEED).map((m) => <option key={m}>{m}</option>)}
          </SelectChip>
        </div>
        <div className="cpd-filter-row">
          <button type="button" className={`cpd-chip ${saved === 'fav' ? 'is-on' : ''}`} aria-pressed={saved === 'fav'}
            onClick={() => setSaved(saved === 'fav' ? null : 'fav')}>
            <Icon name="heart" size={13} filled={saved === 'fav'} /> Favourites
          </button>
          <button type="button" className={`cpd-chip ${saved === 'wish' ? 'is-on' : ''}`} aria-pressed={saved === 'wish'}
            onClick={() => setSaved(saved === 'wish' ? null : 'wish')}>
            <Icon name="bookmark" size={13} filled={saved === 'wish'} /> Wishlist
          </button>
          <button type="button" className="cpd-chip cpd-reset" onClick={reset} disabled={stops.length === 0}>
            <Icon name="reset" size={13} /> Reset
          </button>
        </div>
      </div>

      <section className="cpd-selected" aria-label="Selected venues">
        <div className="cpd-selected-head">
          <button type="button" className="cpd-toggle" aria-expanded={open} aria-controls="cpd-selected-list"
            disabled={stops.length === 0} onClick={() => setOpen((o) => !o)}>
            <span className="cpd-toggle-title">
              {stops.length === 0 ? 'No venues selected' : `${stops.length} venue${stops.length === 1 ? '' : 's'} selected`}
              {stops.length > 0 && <span className={`cpd-chev ${open ? 'is-open' : ''}`}><Icon name="chevron" size={15} /></span>}
            </span>
            {!open && (
              <span className="cpd-summary">
                {stops.length === 0 ? 'Pick a category below to start' : stops.map((s) => s.name).join(' → ')}
              </span>
            )}
          </button>
          <button type="button" className="cpd-confirm" disabled={stops.length === 0} onClick={() => goTo(true)}>
            Confirm Plan
          </button>
        </div>

        {open && stops.length > 0 && (
          <ol id="cpd-selected-list" className="cpd-picked">
            {stops.map((v, i) => (
              <li key={v.id} className="cpd-picked-item" style={{ '--stop': stopColour(i) } as CSSProperties}>
                <div className="cpd-picked-row">
                  <button type="button" className="cpd-picked-main" aria-expanded={inspect === v.id}
                    onClick={() => setInspect(inspect === v.id ? null : v.id)}>
                    <span className="cpd-num">{i + 1}</span>
                    <span className="cpd-grow">
                      <strong>{v.name}</strong>
                      <small>{catOf(v.category).short} · {v.area}</small>
                    </span>
                  </button>
                  <button type="button" className="cpd-remove" aria-label={`Remove ${v.name}`} onClick={() => remove(v.id)}>
                    <Icon name="close" size={13} />
                  </button>
                </div>
                {inspect === v.id && (
                  <div className="cpd-inspect">
                    <p>{v.blurb}</p>
                    <Facts v={v} mode={mode} from={start} />
                    <p className="cpd-muted">Open {v.hours} · {durationText(v.duration)} · {v.dress}</p>
                    <div className="cpd-inspect-actions">
                      <button type="button" disabled={i === 0} onClick={() => move(i, -1)}>↑ Earlier</button>
                      <button type="button" disabled={i === stops.length - 1} onClick={() => move(i, 1)}>↓ Later</button>
                      <button type="button" onClick={() => { setSwapId(v.id); setSaved(null); setCategory(v.category); }}>Swap</button>
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ol>
        )}
      </section>

      <div className="cpd-body">
        {!saved && (
          <section className="cpd-spend">
            <h3>Typical spend <span className="cpd-muted">per person</span></h3>
            <div className="cpd-spend-row">
              {TIERS.map((t) => (
                <button key={t.id} type="button" className={`cpd-tier ${tier === t.id ? 'is-on' : ''}`} aria-pressed={tier === t.id}
                  onClick={() => setTier(tier === t.id ? null : t.id)}>
                  <strong>{t.id}</strong><span>{t.range}</span>
                </button>
              ))}
              <button type="button" className="cpd-tier cpd-keys" aria-expanded={keysNote} onClick={() => setKeysNote(!keysNote)}>
                <Icon name="key" size={16} /><span>Keys</span>
              </button>
            </div>
            {keysNote && <p className="cpd-note">Keys concierge, with hand-picked high-end suggestions, is coming soon.</p>}
          </section>
        )}

        {swapping && (
          <div className="cpd-note cpd-swap">
            <span>Pick a replacement for <strong>{swapping.name}</strong></span>
            <button type="button" onClick={() => setSwapId(null)}>Cancel</button>
          </div>
        )}

        {!showList ? (
          <section>
            <h2>{stops.length ? 'Add another activity' : 'Choose your first stop'}</h2>
            <p className="cpd-muted cpd-sub">Within {maxMins} min {MODE_LABEL[mode]} of your starting point.</p>
            {available.length === 0 && (
              <div className="cpd-note cpd-swap">
                <span>No venues in this radius. Move the pin{wider ? ' or search further.' : '.'}</span>
                {wider && <button type="button" onClick={() => setMaxMins(wider)}>Try {wider} min</button>}
              </div>
            )}
            <div className="cpd-cats">
              {CATEGORIES.map((c) => {
                const count = available.filter((v) => v.category === c.id).length;
                return (
                  <button key={c.id} type="button" className="cpd-cat" disabled={count === 0}
                    style={{ '--tint': c.tint, '--ink': c.ink } as CSSProperties} onClick={() => { setCategory(c.id); setLimit(8); }}>
                    <span className={`cpd-badge ${count ? '' : 'is-none'}`}>{count ? `✓ ${count} open` : 'None nearby'}</span>
                    <span className="cpd-cat-icon" aria-hidden="true">{c.icon}</span>
                    <strong>{c.label}</strong>
                    <small>{c.blurb}</small>
                  </button>
                );
              })}
            </div>
          </section>
        ) : (
          <section>
            <div className="cpd-list-head">
              <h2>{saved === 'fav' ? 'Favourites' : saved === 'wish' ? 'Wishlist' : catOf(category as CategoryId).label}</h2>
              <button type="button" className="cpd-chip" onClick={() => { setCategory(null); setSaved(null); setSwapId(null); }}>
                <Icon name="back" size={13} /> Back
              </button>
            </div>
            {shown.map((v) => {
              const c = catOf(v.category);
              const fav = favourites.includes(v.id);
              const wish = wishlist.includes(v.id);
              return (
                <article key={v.id} id={`cpd-venue-${v.id}`} className="cpd-venue" style={{ '--tint': c.tint, '--ink': c.ink } as CSSProperties}>
                  <div className="cpd-venue-art">
                    <span aria-hidden="true">{v.emoji}</span>
                    {v.offer && <em>10% off date night</em>}
                    <div className="cpd-save">
                      <button type="button" aria-pressed={fav} aria-label="Favourite" className={fav ? 'is-on' : ''}
                        onClick={() => setFavourites(flip(favourites, v.id))}><Icon name="heart" filled={fav} /></button>
                      <button type="button" aria-pressed={wish} aria-label="Wishlist" className={wish ? 'is-on' : ''}
                        onClick={() => setWishlist(flip(wishlist, v.id))}><Icon name="bookmark" filled={wish} /></button>
                    </div>
                  </div>
                  <div className="cpd-venue-body">
                    <h3>{v.name}</h3>
                    <p className="cpd-muted">{v.area}{saved ? ` · ${c.short}` : ''}</p>
                    <Facts v={v} mode={mode} from={start} />
                    <p className="cpd-blurb">{v.blurb}</p>
                    <div className="cpd-tags">
                      <span className="cpd-open">Open {v.hours}</span>
                      <span>{durationText(v.duration)}</span>
                      <span>{v.dress}</span>
                    </div>
                    <button type="button" className="cpd-add" onClick={() => add(v.id)}>
                      {swapping ? 'Swap in this venue' : '+ Add to plan'}
                    </button>
                  </div>
                </article>
              );
            })}
            {listed.length > limit && (
              <button type="button" className="cpd-secondary cpd-more" onClick={() => setLimit(limit + 8)}>
                Show more ({listed.length - limit} left)
              </button>
            )}
            {listed.length === 0 && (
              <p className="cpd-empty">{saved ? 'Nothing left here. Save venues with the heart or bookmark.' : 'No more venues match. Try another spend range or a longer travel time.'}</p>
            )}
          </section>
        )}

        {stops.length > 0 && (
          <button type="button" className="cpd-review" onClick={() => goTo(true)}>Review Date Plan</button>
        )}
      </div>
    </div>
  );
}
