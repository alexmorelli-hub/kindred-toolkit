import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent, ReactNode } from 'react';
import './CouplePlanDate.css';
import { PHOTOS } from '../../data/VenuePhotos';
import { WORLD } from '../../data/WorldShapes';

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
  profile: number;
};

type Profile = {
  photos: string[]; // keys in venuePhotos.ts: venue, food/experience, vibe
  tags: string[];
  vibe: string;
  meters: number[]; // energy, noise, lighting (1-5)
  why: string;
  menuTitle: string;
  menu: string[][];
  dog: number; // 0 no, 1 outside only, 2 welcome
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

const PROFILES: Profile[] = [
  {"photos":["resto","ramen","sushi"],"tags":["Buzzing","Casual","Lively"],"vibe":"Steamy open kitchen, a long shared counter and upbeat music. It's loud in a fun way and great for a relaxed first date.","meters":[4,4,2],"why":"The broth simmers for 18 hours and the noodles are pulled in front of you.","menuTitle":"Menu","menu":[["Tonkotsu ramen","£14"],["Crispy gyoza","£7"],["Chilli oil wontons","£8"],["Yuzu soda","£4"]],"dog":0},
  {"photos":["resto","mezze","wine"],"tags":["Warm","Sociable","Rustic"],"vibe":"Candlelit tables around an open grill, with low chatter and a mellow playlist.","meters":[3,3,2],"why":"Everything is made for sharing, so you get to try half the menu together.","menuTitle":"Menu","menu":[["Mezze for two","£24"],["Wood-fired flatbread","£6"],["Lamb kofta skewers","£13"],["Baklava","£6"]],"dog":1},
  {"photos":["resto","pasta","wine"],"tags":["Romantic","Cosy","Neighbourly"],"vibe":"A snug family-run room with check tablecloths, soft Italian records and staff who remember you.","meters":[2,2,2],"why":"Fresh pasta at a fair price, and it feels like a proper date night.","menuTitle":"Menu","menu":[["Tagliatelle ragù","£15"],["Truffle cacio e pepe","£16"],["Burrata salad","£9"],["Tiramisu","£7"]],"dog":1},
  {"photos":["resto","curry","cocktail"],"tags":["Vibrant","Intimate","Stylish"],"vibe":"Jewel-toned booths, warm spice in the air and a gentle soundtrack. Easy to talk over dinner.","meters":[3,2,2],"why":"The chef's sharing feast takes the guesswork out of ordering.","menuTitle":"Menu","menu":[["Sharing feast for two","£68"],["Butter chicken","£19"],["Paneer tikka","£14"],["Garlic naan","£5"],["Mango lassi","£5"]],"dog":0},
  {"photos":["resto","moules","wine"],"tags":["Classic","Romantic","Elegant"],"vibe":"Brass fittings, white tablecloths and a pianist in the corner. Polished but never stiff.","meters":[3,3,3],"why":"Ask for a window booth. It's one of the prettiest tables in the area.","menuTitle":"Menu","menu":[["Moules marinière","£24"],["French onion soup","£10"],["Steak frites","£29"],["Crème brûlée","£9"]],"dog":1},
  {"photos":["speak","sushi","ramen"],"tags":["Moody","Intimate","Hidden"],"vibe":"Low amber light, smoky charcoal grill and quiet lo-fi beats.","meters":[3,3,1],"why":"Counter seats let you watch the chefs work side by side.","menuTitle":"Menu","menu":[["Omakase sushi set","£36"],["Yakitori selection","£16"],["Spicy tuna roll","£12"],["Sake flight","£15"]],"dog":0},
  {"photos":["resto","steak","whisky"],"tags":["Grand","Sophisticated","Celebratory"],"vibe":"High ceilings, leather booths and live piano. Made for anniversaries.","meters":[3,3,2],"why":"Steaks are aged in-house for 45 days and carved at the table.","menuTitle":"Menu","menu":[["Dry-aged ribeye","£48"],["Chateaubriand for two","£120"],["Beef tartare","£18"],["Sticky toffee pudding","£12"]],"dog":0},
  {"photos":["resto","fine","champ"],"tags":["Refined","Intimate","Special"],"vibe":"Just twelve tables, hushed conversation and attentive service.","meters":[1,1,2],"why":"A seven-course tasting menu that changes with the season.","menuTitle":"Menu","menu":[["Seven-course tasting","£85"],["Wine pairing","£55"],["Scallop with brown butter","incl."],["Dark chocolate dessert","incl."]],"dog":0},
  {"photos":["roof","fine","champ"],"tags":["Glamorous","Scenic","Romantic"],"vibe":"Floor-to-ceiling views, sunset cocktails and a soft house soundtrack.","meters":[3,3,3],"why":"Book for golden hour and watch the city lights come on.","menuTitle":"Menu","menu":[["Three-course set","£70"],["Seared sea bass","£34"],["Lobster linguine","£38"],["Signature spritz","£16"]],"dog":0},
  {"photos":["pub","beer","fire"],"tags":["Cosy","Traditional","Friendly"],"vibe":"Crackling fire, worn armchairs and regulars chatting at the bar.","meters":[2,2,2],"why":"Grab the armchairs by the fire before the evening crowd arrives.","menuTitle":"Drinks","menu":[["Cask ale pint","£6"],["House red","£7"],["Sunday roast","£19"],["Scotch egg","£7"]],"dog":2},
  {"photos":["fire","beer","pub"],"tags":["Historic","Snug","Characterful"],"vibe":"Centuries-old beams, tucked-away snugs and no loud music.","meters":[2,2,2],"why":"The riverside terrace is lovely on a clear evening.","menuTitle":"Drinks","menu":[["Local lager pint","£6.50"],["Mulled cider","£6"],["Pie of the day","£17"],["Ploughman's","£14"]],"dog":2},
  {"photos":["pub","beer","dogpub"],"tags":["Laid-back","Social","Upbeat"],"vibe":"A buzzy taproom with a heated courtyard and indie music.","meters":[4,4,4],"why":"Twenty rotating taps and the staff happily pour tasters.","menuTitle":"Drinks","menu":[["Tasting flight","£10"],["Craft IPA pint","£7"],["Loaded fries","£8"],["Smash burger","£13"]],"dog":2},
  {"photos":["speak","cocktail","whisky"],"tags":["Secretive","Sultry","Intimate"],"vibe":"Hidden behind a bookcase, with velvet seats and slow jazz.","meters":[2,2,1],"why":"Tell the bartender what you like and they'll invent a drink for you.","menuTitle":"Drinks","menu":[["Smoked old fashioned","£16"],["Passionfruit martini","£15"],["Bartender's choice","£17"],["Bar snacks board","£14"]],"dog":0},
  {"photos":["speak","wine","fire"],"tags":["Relaxed","Romantic","Unfussy"],"vibe":"Candlelit wine bar with vinyl playing and small marble tables.","meters":[2,2,2],"why":"The staff will guide you through a flight matched to your taste.","menuTitle":"Drinks","menu":[["Natural wine flight","£18"],["Glass of orange wine","£10"],["Cheese board","£16"],["Charcuterie","£17"]],"dog":1},
  {"photos":["darts","cocktail","beer"],"tags":["Lively","Fun","High-energy"],"vibe":"DJs from early evening, a packed dance floor later on and big booths.","meters":[5,5,2],"why":"Perfect when you want the night to keep going.","menuTitle":"Drinks","menu":[["Espresso martini","£14"],["Sharing punch bowl","£32"],["Craft beer","£8"],["Loaded nachos","£12"]],"dog":0},
  {"photos":["roof","cocktail","champ"],"tags":["Glamorous","Scenic","Sleek"],"vibe":"Panoramic skyline views, plush seating and chilled deep house.","meters":[3,3,2],"why":"One of the best night views in London, drink in hand.","menuTitle":"Drinks","menu":[["Signature cocktail","£20"],["Champagne cocktail","£24"],["Caviar blinis","£38"],["Oysters (6)","£28"]],"dog":0},
  {"photos":["roof","champ","fine"],"tags":["Opulent","Celebratory","Art deco"],"vibe":"Gold detailing, mirrored walls and a harpist at weekends.","meters":[2,2,3],"why":"A champagne flight with oysters is their signature date order.","menuTitle":"Drinks","menu":[["Champagne flight","£45"],["Glass of vintage","£26"],["Oysters (6)","£27"],["Afternoon fizz for two","£110"]],"dog":0},
  {"photos":["speak","whisky","fire"],"tags":["Sophisticated","Hushed","Club-like"],"vibe":"A library-style lounge with deep leather chairs and a roaring fire.","meters":[1,1,1],"why":"A guided tasting of rare whiskies you won't find elsewhere.","menuTitle":"Drinks","menu":[["Rare whisky flight","£55"],["Single malt dram","£18"],["Smoked cheese board","£20"],["Cheese pairing","£22"]],"dog":0},
  {"photos":["arcade","beer","gelato"],"tags":["Retro","Playful","Energetic"],"vibe":"Neon glow, chiptune soundtracks and friendly competition.","meters":[5,5,2],"why":"Settle who pays for dinner with a best-of-three.","menuTitle":"Prices","menu":[["Unlimited play (1 hr)","£15"],["Game tokens (20)","£10"],["Slushie","£5"],["Arcade nachos","£7"]],"dog":0},
  {"photos":["golf","cocktail","mezze"],"tags":["Playful","Colourful","Quirky"],"vibe":"Themed holes, bright lights and pop music. Lots of laughing.","meters":[4,4,4],"why":"Eighteen holes with surprises, and the loser buys the drinks.","menuTitle":"Prices","menu":[["18 holes","£14"],["9 holes","£10"],["Cocktail","£11"],["Sharing pizza","£15"]],"dog":0},
  {"photos":["garden","latte","picnic"],"tags":["Peaceful","Romantic","Scenic"],"vibe":"Quiet lantern-lit paths, birdsong by day and a soft glow after dark.","meters":[1,1,3],"why":"A calm, low-pressure way to get to know each other.","menuTitle":"Tickets & treats","menu":[["Garden entry","£10"],["Lantern trail","£14"],["Hot chocolate","£4"],["Pastry","£4"]],"dog":2},
  {"photos":["escape","cocktail","darts"],"tags":["Thrilling","Immersive","Teamwork"],"vibe":"Detailed film-quality sets and a ticking clock. Just the two of you.","meters":[4,2,1],"why":"Rooms built for two players, so you'll find out how you work as a team.","menuTitle":"Prices","menu":[["60-min room for two","£64"],["Mystery room","£32"],["Heist room","£35"],["Post-game drink","£8"]],"dog":0},
  {"photos":["darts","cocktail","bowl"],"tags":["Social","Competitive","Upbeat"],"vibe":"Private booths, auto-scoring games and a feel-good playlist.","meters":[4,4,3],"why":"Games are beginner-friendly and drinks come to your booth.","menuTitle":"Prices","menu":[["Darts booth (1 hr)","£30"],["Shuffleboard (1 hr)","£28"],["Cocktail jug","£26"],["Wings platter","£16"]],"dog":0},
  {"photos":["bowl","beer","cocktail"],"tags":["Retro","Fun","Lively"],"vibe":"Glossy lanes, disco lights and booth service.","meters":[4,4,2],"why":"Reserve a lane and order food without leaving your seat.","menuTitle":"Prices","menu":[["Two games","£24"],["Lane hire (1 hr)","£45"],["Burger & fries","£16"],["Milkshake","£7"]],"dog":0},
  {"photos":["boat","champ","fine"],"tags":["Romantic","Scenic","Exclusive"],"vibe":"A private boat gliding past the lit-up landmarks with a gentle soundtrack.","meters":[2,1,2],"why":"See Tower Bridge and the London Eye lit up, with the boat to yourselves.","menuTitle":"Packages","menu":[["Private cruise (90 min)","£80"],["Champagne on board","£25"],["Canapé selection","£22"],["Sunset upgrade","£15"]],"dog":1},
  {"photos":["sim","beer","arcade"],"tags":["Adrenaline","High-tech","Competitive"],"vibe":"Full-motion rigs, engine roar and a pit-lane lounge.","meters":[5,4,2],"why":"Go head to head on famous circuits with a coach to help.","menuTitle":"Prices","menu":[["Grand Prix session","£65"],["Hot lap challenge","£30"],["Coaching add-on","£20"],["Energy mocktail","£8"]],"dog":0},
  {"photos":["spa","tea","vegan"],"tags":["Serene","Luxurious","Restorative"],"vibe":"Warm pools under a glass roof, soft lighting and near silence.","meters":[1,1,2],"why":"A private couples' suite with no phones allowed.","menuTitle":"Treatments","menu":[["Couples' thermal session","£75"],["30-min massage","£60"],["Herbal tea ritual","incl."],["Spa lunch","£28"]],"dog":0},
  {"photos":["dogcafe","latte","treats"],"tags":["Wholesome","Friendly","Relaxed"],"vibe":"A sunny café where dogs nap under tables and owners swap stories.","meters":[2,2,5],"why":"Your dog gets their own pup cup when you order.","menuTitle":"Menu","menu":[["Flat white","£4"],["Pup cup","£3"],["Avocado toast","£11"],["Doggy biscuit jar","£5"]],"dog":2},
  {"photos":["dogpub","beer","treats"],"tags":["Homely","Easygoing","Welcoming"],"vibe":"A leafy pub garden full of happy dogs, blankets and fire pits.","meters":[3,3,4],"why":"Blankets, bowls and treats are waiting at every table.","menuTitle":"Menu","menu":[["Pint of ale","£6"],["Fish & chips","£17"],["Dog sausage","£3"],["Halloumi burger","£15"]],"dog":2},
  {"photos":["dogpark","picnic","latte"],"tags":["Outdoorsy","Carefree","Fresh"],"vibe":"Open lawns, tree-lined paths and plenty of space to run.","meters":[3,2,5],"why":"The fenced meadow means dogs can safely run off the lead.","menuTitle":"Kiosk & extras","menu":[["Guided dog walk","£12"],["Picnic box","£16"],["Coffee","£4"],["Dog ice cream","£4"]],"dog":2},
  {"photos":["fire","roast","dogpub"],"tags":["Cosy","Hearty","Welcoming"],"vibe":"A proper gastropub with dogs curled up by the fire.","meters":[2,3,3],"why":"Dogs are welcome in the dining room, not just the bar.","menuTitle":"Menu","menu":[["Sunday roast","£24"],["Steak & ale pie","£21"],["Doggy dinner bowl","£6"],["Sticky toffee pudding","£9"]],"dog":2},
  {"photos":["dogcafe","brunch","treats"],"tags":["Bright","Cheerful","Casual"],"vibe":"Plants, big windows and a dedicated menu for four-legged guests.","meters":[3,3,5],"why":"You and your dog can order from matching menus.","menuTitle":"Menu","menu":[["Sharing brunch board","£32"],["Shakshuka","£15"],["Chicken & rice dog bowl","£7"],["Barkday cake","£12"]],"dog":2},
  {"photos":["doglounge","cocktail","dogpark"],"tags":["Playful","Social","Upbeat"],"vibe":"An indoor play space for dogs beside a stylish bar for owners.","meters":[4,4,4],"why":"Your dog makes friends while you have a drink in peace.","menuTitle":"Prices","menu":[["Day pass","£18"],["Play session & lunch","£32"],["Spritz","£11"],["Mezze platter","£16"]],"dog":2},
  {"photos":["doglounge","champ","fine"],"tags":["Exclusive","Plush","Pampering"],"vibe":"A members-style lounge where staff look after your dog while you dine.","meters":[2,2,3],"why":"On-site dog sitters and a canine tasting menu.","menuTitle":"Menu","menu":[["Three-course dinner","£65"],["Canine tasting menu","£20"],["Dog massage","£30"],["Glass of champagne","£18"]],"dog":2},
  {"photos":["dogterrace","fine","wine"],"tags":["Leafy","Romantic","Elegant"],"vibe":"A heated garden terrace wrapped in greenery and fairy lights.","meters":[2,2,3],"why":"Fine dining outdoors without leaving the dog at home.","menuTitle":"Menu","menu":[["Chef's set menu","£62"],["Herb-crusted lamb","£36"],["Dog butler service","£15"],["Garden spritz","£14"]],"dog":2},
  {"photos":["picnic","champ","dogpark"],"tags":["Idyllic","Romantic","Unhurried"],"vibe":"A styled picnic set up by the river, with cushions and room for the dog.","meters":[1,1,5],"why":"Turn up and everything is laid out for you.","menuTitle":"Packages","menu":[["Luxury picnic for two","£130"],["Prosecco upgrade","£25"],["Dog picnic box","£15"],["Grazing board","£30"]],"dog":2},
  {"photos":["cafe","latte","choc"],"tags":["Chilled","Creative","Bright"],"vibe":"Big windows, the smell of fresh roasting and shelves of board games.","meters":[2,2,5],"why":"Stay as long as you like over coffee and a game.","menuTitle":"Menu","menu":[["Flat white","£4"],["Pour-over","£5"],["Cinnamon bun","£4"],["Toastie","£8"]],"dog":2},
  {"photos":["cafe","mocktail","mezze"],"tags":["Fresh","Sociable","Uplifting"],"vibe":"All the atmosphere of a cocktail bar with none of the alcohol.","meters":[3,3,3],"why":"Inventive botanical drinks that feel like a real night out.","menuTitle":"Menu","menu":[["Juniper spritz","£8"],["Smoky paloma","£9"],["Mocktail flight","£18"],["Spiced nuts","£5"]],"dog":1},
  {"photos":["cafe","gelato","choc"],"tags":["Sweet","Playful","Nostalgic"],"vibe":"A cheerful late-night parlour with pastel booths.","meters":[3,3,5],"why":"Try as many flavours as you like before choosing.","menuTitle":"Menu","menu":[["Two scoops","£6"],["Sundae for two","£14"],["Affogato","£6"],["Waffle stack","£9"]],"dog":1},
  {"photos":["teahouse","tea","hightea"],"tags":["Tranquil","Mindful","Elegant"],"vibe":"Paper lanterns, low tables and the quiet ritual of tea.","meters":[1,1,3],"why":"A guided tasting is a lovely, unhurried way to spend time together.","menuTitle":"Menu","menu":[["Guided tea tasting","£28"],["Matcha ceremony","£22"],["Dim sum selection","£18"],["Mochi trio","£9"]],"dog":0},
  {"photos":["speak","mocktail","vegan"],"tags":["Stylish","Moody","Grown-up"],"vibe":"A candlelit bar with serious mixology and a soul soundtrack.","meters":[3,3,2],"why":"Seasonal zero-proof cocktails crafted like the real thing.","menuTitle":"Menu","menu":[["Seasonal flight","£24"],["Smoked orchard","£12"],["Garden gimlet","£12"],["Small plates trio","£20"]],"dog":0},
  {"photos":["teahouse","choc","latte"],"tags":["Indulgent","Cosy","Sweet"],"vibe":"A warm chocolate workshop with the scent of cocoa everywhere.","meters":[2,2,3],"why":"Pair single-origin chocolates with desserts made in front of you.","menuTitle":"Menu","menu":[["Chocolate pairing flight","£30"],["Hot chocolate","£7"],["Fondant","£12"],["Truffle box","£18"]],"dog":0},
  {"photos":["resto","vegan","mocktail"],"tags":["Calm","Refined","Modern"],"vibe":"Minimalist room, soft light and hushed conversation.","meters":[1,1,3],"why":"A plant-led tasting menu with inventive non-alcoholic pairings.","menuTitle":"Menu","menu":[["Tasting menu","£70"],["Zero-proof pairing","£30"],["Beetroot tartare","incl."],["Wild mushroom course","incl."]],"dog":0},
  {"photos":["teahouse","hightea","tea"],"tags":["Elegant","Graceful","Romantic"],"vibe":"Evening tea under a glass roof with a live harpist.","meters":[1,2,4],"why":"A rare evening high tea, beautifully presented.","menuTitle":"Menu","menu":[["Evening high tea","£65"],["Reserve tea pairing","£20"],["Patisserie selection","incl."],["Scones & clotted cream","incl."]],"dog":0},
  {"photos":["spa","tea","teahouse"],"tags":["Restorative","Silent","Luxurious"],"vibe":"Steaming private pools and a guided sound bath for two.","meters":[1,1,1],"why":"Total switch-off time together, away from screens.","menuTitle":"Treatments","menu":[["Private suite (2 hrs)","£85"],["Sound bath","£30"],["Herbal infusion","incl."],["Light supper","£25"]],"dog":0},
  {"photos":["gallery","latte","paint"],"tags":["Thoughtful","Airy","Inspiring"],"vibe":"Spacious white rooms and quiet conversation around the art.","meters":[1,1,5],"why":"Late openings with fewer crowds, and plenty to talk about.","menuTitle":"Tickets","menu":[["Exhibition entry","£12"],["Late opening","£15"],["Guided tour","£8"],["Gallery café cake","£5"]],"dog":0},
  {"photos":["cinema","choc","wine"],"tags":["Nostalgic","Cosy","Intimate"],"vibe":"Velvet loveseats, old film posters and a tiny screen.","meters":[1,1,1],"why":"Book a loveseat and have snacks brought to you.","menuTitle":"Tickets","menu":[["Classic screening","£13"],["Loveseat for two","£30"],["Popcorn","£5"],["Ice cream tub","£5"]],"dog":0},
  {"photos":["books","latte","tea"],"tags":["Bookish","Quiet","Charming"],"vibe":"Floor-to-ceiling shelves, reading nooks and the smell of old books.","meters":[1,1,3],"why":"Pick a book for each other, then stay for the evening reading.","menuTitle":"Events","menu":[["Author talk","£10"],["Poetry night","£12"],["Book swap evening","£8"],["Chai latte","£4"]],"dog":0},
  {"photos":["pottery","paint","wine"],"tags":["Hands-on","Creative","Relaxed"],"vibe":"A sunny studio, aprons on and clay everywhere. Expect to laugh.","meters":[3,2,4],"why":"You'll each go home with something you made.","menuTitle":"Classes","menu":[["Beginners' wheel class","£40"],["Couples' vase class","£45"],["Glazing","£10"],["Glass of wine","£8"]],"dog":0},
  {"photos":["jazz","cocktail","whisky"],"tags":["Soulful","Intimate","Atmospheric"],"vibe":"A candlelit brick vault where the band is just a few feet away.","meters":[3,4,1],"why":"World-class musicians in a room that holds only sixty.","menuTitle":"Tickets","menu":[["Live set entry","£25"],["Front table","£40"],["Jazz & supper","£50"],["Old fashioned","£14"]],"dog":0},
  {"photos":["comedy","beer","cocktail"],"tags":["Hilarious","Lively","Informal"],"vibe":"A snug basement club with quick-fire comics and a buzzing crowd.","meters":[5,5,2],"why":"Front-row tables put you right in the middle of the show.","menuTitle":"Tickets","menu":[["Show ticket","£22"],["Front-row table","£35"],["Comedy & dinner","£48"],["Cocktail","£12"]],"dog":0},
  {"photos":["theatre","champ","cinema"],"tags":["Spectacular","Grand","Magical"],"vibe":"Gilded balconies, red velvet and that hush before the curtain rises.","meters":[3,3,2],"why":"Premium stalls seats with interval drinks waiting for you.","menuTitle":"Tickets","menu":[["Premium stalls","£85"],["Interval champagne","£16"],["Programme","£8"],["Pre-theatre supper","£35"]],"dog":0},
  {"photos":["strings","wine","champ"],"tags":["Enchanting","Romantic","Moving"],"vibe":"Hundreds of candles lighting a historic hall as the quartet plays.","meters":[1,2,1],"why":"Film scores and classics performed in a breathtaking setting.","menuTitle":"Tickets","menu":[["Zone A seat","£60"],["Zone B seat","£55"],["Pre-concert drink","£12"],["Meet the musicians","£20"]],"dog":0},
  {"photos":["paint","gallery","wine"],"tags":["Inspiring","Private","Creative"],"vibe":"A working artist's studio, just for the two of you.","meters":[2,1,4],"why":"Paint each other's portrait with a professional guiding you.","menuTitle":"Classes","menu":[["Private class","£80"],["Portrait session","£90"],["Canvas to take home","incl."],["Wine & nibbles","£15"]],"dog":0}
];

type Row = [number, string, CategoryId, Tier, string, number, number, string, string, number, number, string, number, string, boolean, number];
const ROWS: Row[] = [
  [1,"Lantern Noodle Bar","dining","A","Soho",51.5144,-0.138,"🍜","Hand-pulled noodles and shared small plates at a busy counter.",4.8,24,"12:00–23:00",60,"Casual",true,0],
  [2,"Olive & Ember","dining","A","Soho",51.5147,-0.1398,"🥙","Wood-fired flatbreads and mezze in a candlelit corner spot.",4.3,26,"12:00–23:00",60,"Casual",true,1],
  [3,"The Corner Trattoria","dining","A","Covent Garden",51.5129,-0.1268,"🍝","Fresh pasta made daily, served family style.",4.3,24,"12:00–23:00",60,"Casual",false,2],
  [4,"Saffron House","dining","B","Soho",51.5145,-0.1341,"🍛","Modern Indian cooking with a menu built for sharing.",4.8,52,"12:00–23:00",90,"Smart casual",true,3],
  [5,"Marlowe Brasserie","dining","B","Soho",51.5112,-0.1368,"🥂","Classic French dishes and a long list of wines by the glass.",4.5,44,"12:00–23:00",90,"Smart casual",true,4],
  [6,"Kumo Izakaya","dining","B","Covent Garden",51.5105,-0.1252,"🍣","Charcoal skewers and sashimi in a low-lit Japanese tavern.",4.3,30,"12:00–23:00",90,"Smart casual",false,5],
  [7,"The Gilded Oak","dining","C","Soho",51.5127,-0.1327,"🥩","Dry-aged steaks in a grand room with live piano.",4.2,86,"12:00–23:00",120,"Smart",true,6],
  [8,"Aurelia","dining","C","Soho",51.5143,-0.1334,"🍽️","Seven-course seasonal tasting menu with matched pairings.",4.5,72,"12:00–23:00",120,"Smart",true,7],
  [9,"Skyline Terrace","dining","C","Covent Garden",51.5118,-0.1247,"🌆","Rooftop dining with views across the city.",4.4,67,"12:00–23:00",120,"Smart",false,8],
  [10,"The Fox & Fiddle","bars","A","Soho",51.5135,-0.1389,"🍺","Cosy corner pub with a fireplace and cask ales.",4.5,18,"12:00–00:00",60,"Casual",true,9],
  [11,"The Old Cooper","bars","A","Soho",51.5151,-0.1374,"🍻","Historic riverside pub with low beams and quiet snugs.",4.9,12,"12:00–00:00",60,"Casual",true,10],
  [12,"Taproom 42","bars","A","Covent Garden",51.511,-0.1237,"🍺","Rotating craft beers and a heated courtyard.",4.4,19,"12:00–00:00",60,"Casual",false,11],
  [13,"Velvet Hour","bars","B","Soho",51.514,-0.1289,"🍸","Speakeasy cocktail bar hidden behind a bookshop door.",4.3,33,"12:00–00:00",90,"Smart casual",true,12],
  [14,"Cork & Barrel","bars","B","Soho",51.5116,-0.1314,"🍷","Natural wine bar with cheese boards and jazz on vinyl.",4.9,51,"12:00–00:00",90,"Smart casual",true,13],
  [15,"The Brass Monkey","bars","B","Covent Garden",51.5125,-0.1209,"🎶","Lively bar with DJs from early evening.",4.8,45,"12:00–00:00",90,"Smart casual",false,14],
  [16,"Meridian Lounge","bars","C","Soho",51.516,-0.1375,"🌃","High-floor cocktail lounge overlooking the Thames.",4.5,76,"12:00–00:00",90,"Smart",true,15],
  [17,"The Champagne Parlour","bars","C","Soho",51.5107,-0.1377,"🍾","Champagne flights and oysters in an art deco room.",4.4,60,"12:00–00:00",90,"Smart",true,16],
  [18,"Smoked Oak Society","bars","C","Covent Garden",51.5132,-0.1235,"🥃","Whisky and rare spirits tastings led by the bar team.",4.5,87,"12:00–00:00",90,"Smart",false,17],
  [19,"Pixel Arcade","activity","A","Soho",51.5146,-0.1315,"🕹️","Retro arcade games and a two-player high score board.",4.3,11,"10:00–23:00",60,"Casual",true,18],
  [20,"Riverside Mini Golf","activity","A","Soho",51.5141,-0.1376,"⛳","Eighteen themed holes with a friendly rivalry guaranteed.",4.7,16,"10:00–23:00",60,"Casual",true,19],
  [21,"Willow Gardens","activity","A","Covent Garden",51.5129,-0.1249,"🌳","Lantern-lit garden paths for an easy stroll.",4.7,14,"10:00–23:00",60,"Casual",false,20],
  [22,"Lock & Key Rooms","activity","B","Soho",51.5146,-0.1366,"🔐","Themed escape rooms designed for two players.",4.5,36,"10:00–23:00",90,"Smart casual",true,21],
  [23,"Bullseye Social","activity","B","Soho",51.5135,-0.1269,"🎯","Interactive darts and shuffleboard in private booths.",4.9,48,"10:00–23:00",90,"Smart casual",true,22],
  [24,"Strike Lanes","activity","B","Covent Garden",51.5154,-0.1247,"🎳","Boutique bowling with booth service.",4.3,42,"10:00–23:00",90,"Smart casual",false,23],
  [25,"Thames by Night","activity","C","Soho",51.5134,-0.1285,"🚤","Private evening boat cruise along the river.",4.6,59,"10:00–23:00",90,"Smart casual",true,24],
  [26,"Apex Sim Racing","activity","C","Soho",51.5134,-0.131,"🏎️","Race each other in full-motion driving simulators.",4.4,82,"10:00–23:00",90,"Smart casual",true,25],
  [27,"Glasshouse Spa","activity","C","Covent Garden",51.5106,-0.1267,"🧖","Couples' thermal spa session with pool and sauna.",4.5,60,"10:00–23:00",90,"Smart casual",false,26],
  [28,"Paws & Pours","dog","A","Soho",51.5151,-0.1294,"☕","Dog-friendly café with treats at the counter.",4.4,21,"09:00–22:00",60,"Casual",true,27],
  [29,"The Wagging Tail","dog","A","Soho",51.5153,-0.1363,"🐕","Pub garden with water bowls and blankets for dogs.",4.9,25,"09:00–22:00",60,"Casual",true,28],
  [30,"Meadow Walk Park","dog","A","Covent Garden",51.5116,-0.1221,"🌿","Wide lawns and a fenced run for off-lead time.",4.5,14,"09:00–22:00",60,"Casual",false,29],
  [31,"Hound & Hearth","dog","B","Soho",51.515,-0.1345,"🍲","Gastropub that welcomes dogs at every table.",4.6,36,"09:00–22:00",90,"Smart casual",true,30],
  [32,"Barkside Kitchen","dog","B","Soho",51.5162,-0.1307,"🥘","Relaxed bistro with a dedicated menu for dogs.",4.6,51,"09:00–22:00",90,"Smart casual",true,31],
  [33,"Canine Social Club","dog","B","Covent Garden",51.5115,-0.1183,"🦴","Indoor play area for dogs and a bar for owners.",4.6,43,"09:00–22:00",90,"Smart casual",false,32],
  [34,"The Kennel Clubhouse","dog","C","Soho",51.5138,-0.1317,"🐾","Members-style lounge with dog sitters on hand.",4.6,66,"09:00–22:00",120,"Smart casual",true,33],
  [35,"Fernwood Terrace","dog","C","Soho",51.517,-0.1331,"🌺","Heated garden terrace dining with dog butlers.",4.4,84,"09:00–22:00",120,"Smart casual",true,34],
  [36,"River Run Picnic","dog","C","Covent Garden",51.5113,-0.1203,"🧺","Catered luxury picnic by the river for you and your dog.",4.6,87,"09:00–22:00",120,"Smart casual",false,35],
  [37,"Steam & Stone","sober","A","Soho",51.5125,-0.1338,"☕","Speciality coffee roastery with board games on the shelf.",4.4,12,"09:00–22:00",60,"Casual",true,36],
  [38,"Juniper Zero","sober","A","Soho",51.5178,-0.1348,"🍹","Alcohol-free bar serving botanical mocktails.",4.3,10,"09:00–22:00",60,"Casual",true,37],
  [39,"Scoop Social","sober","A","Covent Garden",51.5133,-0.1203,"🍨","Small-batch ice cream parlour open late.",4.4,11,"09:00–22:00",60,"Casual",false,38],
  [40,"Lotus Tea House","sober","B","Soho",51.5155,-0.1319,"🍵","Guided tea tasting in a calm, plant-filled room.",4.6,34,"09:00–22:00",90,"Smart casual",true,39],
  [41,"Clear Skies","sober","B","Soho",51.5142,-0.1318,"🌿","Zero-proof cocktail bar with a seasonal menu.",4.5,40,"09:00–22:00",90,"Smart casual",true,40],
  [42,"Cocoa Atelier","sober","B","Covent Garden",51.5103,-0.1253,"🍫","Chocolate and dessert pairing flights.",4.6,34,"09:00–22:00",90,"Smart casual",false,41],
  [43,"Still Water Table","sober","C","Soho",51.5112,-0.1394,"🥗","Plant-led tasting menu with non-alcoholic pairings.",4.5,69,"09:00–22:00",120,"Smart casual",true,42],
  [44,"The Orangery Tea","sober","C","Soho",51.5092,-0.1357,"🫖","Evening high tea under a glass roof.",4.2,78,"09:00–22:00",120,"Smart casual",true,43],
  [45,"Serene Bathhouse","sober","C","Covent Garden",51.5129,-0.1217,"🕯️","Private thermal suite and sound bath for two.",4.4,62,"09:00–22:00",120,"Smart casual",false,44],
  [46,"Northbank Gallery","culture","A","Soho",51.5135,-0.1319,"🖼️","Contemporary art gallery with late openings.",4.6,11,"10:00–23:00",90,"Casual",true,45],
  [47,"The Little Picture House","culture","A","Soho",51.5114,-0.1288,"🎬","Independent cinema showing classic films.",4.7,20,"10:00–23:00",90,"Casual",true,46],
  [48,"Page & Quill","culture","A","Covent Garden",51.5146,-0.1255,"📚","Late-night bookshop with readings and talks.",4.8,23,"10:00–23:00",90,"Casual",false,47],
  [49,"Clay Together","culture","B","Soho",51.5132,-0.1322,"🏺","Wheel-throwing pottery class for beginners.",4.5,30,"10:00–23:00",120,"Smart casual",true,48],
  [50,"Basement Jazz Room","culture","B","Soho",51.5119,-0.136,"🎷","Intimate live jazz in a vaulted cellar.",4.6,49,"10:00–23:00",120,"Smart casual",true,49],
  [51,"Laugh Track","culture","B","Covent Garden",51.5129,-0.1216,"🎤","Stand-up comedy club with front-row tables.",4.3,38,"10:00–23:00",120,"Smart casual",false,50],
  [52,"Grand Lyric Theatre","culture","C","Soho",51.511,-0.1293,"🎭","West End musical with premium stalls seats.",4.5,81,"10:00–23:00",150,"Smart",true,51],
  [53,"Candlelight Strings","culture","C","Soho",51.5111,-0.1349,"🎻","Classical concert in a candlelit hall.",4.5,75,"10:00–23:00",150,"Smart",true,52],
  [54,"Atelier No. 9","culture","C","Covent Garden",51.5139,-0.1192,"🎨","Private painting class with a working artist.",4.2,77,"10:00–23:00",150,"Smart",false,53],
  [55,"Little Noodle Bar","dining","A","Covent Garden",51.5127,-0.1253,"🍜","Hand-pulled noodles and shared small plates at a busy counter.",4.7,25,"12:00–23:00",60,"Casual",true,0],
  [56,"Harbour Spice Kitchen","dining","B","Covent Garden",51.5106,-0.1249,"🍛","Modern Indian cooking with a menu built for sharing.",4.8,41,"12:00–23:00",90,"Smart casual",true,3],
  [57,"Scarlet Steakhouse","dining","C","Covent Garden",51.5145,-0.1204,"🥩","Dry-aged steaks in a grand room with live piano.",4.6,82,"12:00–23:00",120,"Smart",false,6],
  [58,"Silver Arms","bars","A","Covent Garden",51.5107,-0.1248,"🍺","Cosy corner pub with a fireplace and cask ales.",4.8,20,"12:00–00:00",60,"Casual",true,9],
  [59,"Golden Cocktail Room","bars","B","Covent Garden",51.5114,-0.1241,"🍸","Speakeasy cocktail bar hidden behind a bookshop door.",4.5,36,"12:00–00:00",90,"Smart casual",true,12],
  [60,"Amber Sky Lounge","bars","C","Covent Garden",51.5142,-0.126,"🌃","High-floor cocktail lounge overlooking the Thames.",4.4,62,"12:00–00:00",90,"Smart",false,15],
  [61,"Hidden Arcade","activity","A","Covent Garden",51.5126,-0.1283,"🕹️","Retro arcade games and a two-player high score board.",4.8,12,"10:00–23:00",60,"Casual",true,18],
  [62,"Wild Escape Rooms","activity","B","Covent Garden",51.5115,-0.1223,"🔐","Themed escape rooms designed for two players.",4.5,36,"10:00–23:00",90,"Smart casual",true,21],
  [63,"Ivy River Cruises","activity","C","Covent Garden",51.5141,-0.1257,"🚤","Private evening boat cruise along the river.",4.7,80,"10:00–23:00",90,"Smart casual",false,24],
  [64,"Harbour Paw Café","dog","A","Covent Garden",51.5128,-0.1245,"☕","Dog-friendly café with treats at the counter.",4.2,11,"09:00–22:00",60,"Casual",true,27],
  [65,"Wild Hound & Hearth","dog","B","Covent Garden",51.5118,-0.1254,"🍲","Gastropub that welcomes dogs at every table.",4.8,30,"09:00–22:00",90,"Smart casual",true,30],
  [66,"Hidden Kennel Club","dog","C","Covent Garden",51.5132,-0.1247,"🐾","Members-style lounge with dog sitters on hand.",4.7,66,"09:00–22:00",120,"Smart casual",false,33],
  [67,"Indigo Coffee House","sober","A","Covent Garden",51.5094,-0.1221,"☕","Speciality coffee roastery with board games on the shelf.",4.9,13,"09:00–22:00",60,"Casual",true,36],
  [68,"Marble Tea House","sober","B","Covent Garden",51.514,-0.1201,"🍵","Guided tea tasting in a calm, plant-filled room.",4.6,41,"09:00–22:00",90,"Smart casual",true,39],
  [69,"Little Green Table","sober","C","Covent Garden",51.5113,-0.1239,"🥗","Plant-led tasting menu with non-alcoholic pairings.",4.5,63,"09:00–22:00",120,"Smart casual",false,42],
  [70,"Copper Gallery","culture","A","Covent Garden",51.5101,-0.1229,"🖼️","Contemporary art gallery with late openings.",4.2,17,"10:00–23:00",90,"Casual",true,45],
  [71,"Wild Pottery","culture","B","Covent Garden",51.5102,-0.1223,"🏺","Wheel-throwing pottery class for beginners.",4.9,46,"10:00–23:00",120,"Smart casual",true,48],
  [72,"Harbour Theatre","culture","C","Covent Garden",51.5125,-0.1211,"🎭","West End musical with premium stalls seats.",4.8,80,"10:00–23:00",150,"Smart",false,51],
  [73,"Indigo Trattoria","dining","A","Marylebone",51.5214,-0.1481,"🍝","Fresh pasta made daily, served family style.",4.7,14,"12:00–23:00",60,"Casual",true,2],
  [74,"Marble Spice Kitchen","dining","B","Marylebone",51.5203,-0.157,"🍛","Modern Indian cooking with a menu built for sharing.",4.8,42,"12:00–23:00",90,"Smart casual",true,3],
  [75,"Coral Table","dining","C","Marylebone",51.5181,-0.158,"🍽️","Seven-course seasonal tasting menu with matched pairings.",4.8,88,"12:00–23:00",120,"Smart",false,7],
  [76,"Silver Taproom","bars","A","Marylebone",51.5201,-0.1572,"🍺","Rotating craft beers and a heated courtyard.",4.3,13,"12:00–00:00",60,"Casual",true,11],
  [77,"Amber Cocktail Room","bars","B","Marylebone",51.5214,-0.1529,"🍸","Speakeasy cocktail bar hidden behind a bookshop door.",4.3,39,"12:00–00:00",90,"Smart casual",true,12],
  [78,"Coral Champagne Bar","bars","C","Marylebone",51.519,-0.1473,"🍾","Champagne flights and oysters in an art deco room.",4.4,80,"12:00–00:00",90,"Smart",false,16],
  [79,"Copper Gardens","activity","A","Marylebone",51.5203,-0.1539,"🌳","Lantern-lit garden paths for an easy stroll.",4.5,23,"10:00–23:00",60,"Casual",true,20],
  [80,"Orchard Escape Rooms","activity","B","Marylebone",51.5188,-0.1511,"🔐","Themed escape rooms designed for two players.",4.8,43,"10:00–23:00",90,"Smart casual",true,21],
  [81,"Juniper Sim Racing","activity","C","Marylebone",51.521,-0.1517,"🏎️","Race each other in full-motion driving simulators.",4.8,62,"10:00–23:00",90,"Smart casual",false,25],
  [82,"Orchard Dog Meadow","dog","A","Marylebone",51.5214,-0.1508,"🌿","Wide lawns and a fenced run for off-lead time.",4.7,24,"09:00–22:00",60,"Casual",true,29],
  [83,"Orchard Hound & Hearth","dog","B","Marylebone",51.5182,-0.157,"🍲","Gastropub that welcomes dogs at every table.",4.7,44,"09:00–22:00",90,"Smart casual",true,30],
  [84,"Sable Garden Terrace","dog","C","Marylebone",51.5183,-0.1579,"🌺","Heated garden terrace dining with dog butlers.",4.6,63,"09:00–22:00",120,"Smart casual",false,34],
  [85,"Sable Gelato","sober","A","Marylebone",51.5192,-0.1586,"🍨","Small-batch ice cream parlour open late.",4.4,22,"09:00–22:00",60,"Casual",true,38],
  [86,"Harbour Tea House","sober","B","Marylebone",51.5227,-0.1516,"🍵","Guided tea tasting in a calm, plant-filled room.",4.9,46,"09:00–22:00",90,"Smart casual",true,39],
  [87,"Wild Orangery","sober","C","Marylebone",51.5189,-0.1549,"🫖","Evening high tea under a glass roof.",4.6,74,"09:00–22:00",120,"Smart casual",false,43],
  [88,"Copper Books","culture","A","Marylebone",51.519,-0.154,"📚","Late-night bookshop with readings and talks.",4.9,26,"10:00–23:00",90,"Casual",true,47],
  [89,"Golden Pottery","culture","B","Marylebone",51.5185,-0.1588,"🏺","Wheel-throwing pottery class for beginners.",4.3,32,"10:00–23:00",120,"Smart casual",true,48],
  [90,"Velvet Concert Hall","culture","C","Marylebone",51.5205,-0.1495,"🎻","Classical concert in a candlelit hall.",4.5,88,"10:00–23:00",150,"Smart",false,52],
  [91,"Golden Noodle Bar","dining","A","Fitzrovia",51.5232,-0.1379,"🍜","Hand-pulled noodles and shared small plates at a busy counter.",4.3,23,"12:00–23:00",60,"Casual",true,0],
  [92,"Orchard Brasserie","dining","B","Fitzrovia",51.5208,-0.1392,"🥂","Classic French dishes and a long list of wines by the glass.",4.5,30,"12:00–23:00",90,"Smart casual",true,4],
  [93,"Wild Sky Terrace","dining","C","Fitzrovia",51.5233,-0.1341,"🌆","Rooftop dining with views across the city.",4.2,64,"12:00–23:00",120,"Smart",false,8],
  [94,"Hidden Arms","bars","A","Fitzrovia",51.5238,-0.1369,"🍺","Cosy corner pub with a fireplace and cask ales.",4.4,21,"12:00–00:00",60,"Casual",true,9],
  [95,"Indigo Wine Cellar","bars","B","Fitzrovia",51.5203,-0.1387,"🍷","Natural wine bar with cheese boards and jazz on vinyl.",4.7,33,"12:00–00:00",90,"Smart casual",true,13],
  [96,"Sable Whisky Library","bars","C","Fitzrovia",51.519,-0.1408,"🥃","Whisky and rare spirits tastings led by the bar team.",4.7,86,"12:00–00:00",90,"Smart",false,17],
  [97,"Ivy Arcade","activity","A","Fitzrovia",51.5214,-0.1333,"🕹️","Retro arcade games and a two-player high score board.",4.8,15,"10:00–23:00",60,"Casual",true,18],
  [98,"Coral Darts Club","activity","B","Fitzrovia",51.5235,-0.1363,"🎯","Interactive darts and shuffleboard in private booths.",4.6,46,"10:00–23:00",90,"Smart casual",true,22],
  [99,"Amber Spa","activity","C","Fitzrovia",51.5189,-0.135,"🧖","Couples' thermal spa session with pool and sauna.",4.8,65,"10:00–23:00",90,"Smart casual",false,26],
  [100,"Crooked Paw Café","dog","A","Fitzrovia",51.52,-0.1353,"☕","Dog-friendly café with treats at the counter.",4.4,16,"09:00–22:00",60,"Casual",true,27],
  [101,"Amber Bark Kitchen","dog","B","Fitzrovia",51.5197,-0.1371,"🥘","Relaxed bistro with a dedicated menu for dogs.",4.3,37,"09:00–22:00",90,"Smart casual",true,31],
  [102,"Hidden Picnics","dog","C","Fitzrovia",51.5195,-0.1379,"🧺","Catered luxury picnic by the river for you and your dog.",4.3,84,"09:00–22:00",120,"Smart casual",false,35],
  [103,"Ivy Coffee House","sober","A","Fitzrovia",51.5202,-0.1419,"☕","Speciality coffee roastery with board games on the shelf.",4.3,10,"09:00–22:00",60,"Casual",true,36],
  [104,"Gilded Sober Bar","sober","B","Fitzrovia",51.5237,-0.1361,"🌿","Zero-proof cocktail bar with a seasonal menu.",4.8,41,"09:00–22:00",90,"Smart casual",true,40],
  [105,"Gilded Bathhouse","sober","C","Fitzrovia",51.5184,-0.1387,"🕯️","Private thermal suite and sound bath for two.",4.4,79,"09:00–22:00",120,"Smart casual",false,44],
  [106,"Amber Gallery","culture","A","Fitzrovia",51.5189,-0.1364,"🖼️","Contemporary art gallery with late openings.",4.2,26,"10:00–23:00",90,"Casual",true,45],
  [107,"Linden Jazz Club","culture","B","Fitzrovia",51.5212,-0.1396,"🎷","Intimate live jazz in a vaulted cellar.",4.3,35,"10:00–23:00",120,"Smart casual",true,49],
  [108,"Velvet Atelier","culture","C","Fitzrovia",51.5208,-0.1318,"🎨","Private painting class with a working artist.",4.3,59,"10:00–23:00",150,"Smart",false,53],
  [109,"Hidden Grill","dining","A","Mayfair",51.5104,-0.1427,"🥙","Wood-fired flatbreads and mezze in a candlelit corner spot.",4.7,20,"12:00–23:00",60,"Casual",true,1],
  [110,"Golden Izakaya","dining","B","Mayfair",51.5115,-0.1496,"🍣","Charcoal skewers and sashimi in a low-lit Japanese tavern.",4.5,49,"12:00–23:00",90,"Smart casual",true,5],
  [111,"Crooked Steakhouse","dining","C","Mayfair",51.5112,-0.1414,"🥩","Dry-aged steaks in a grand room with live piano.",4.8,63,"12:00–23:00",120,"Smart",false,6],
  [112,"Ivy Tavern","bars","A","Mayfair",51.5119,-0.1506,"🍻","Historic riverside pub with low beams and quiet snugs.",4.5,16,"12:00–00:00",60,"Casual",true,10],
  [113,"Harbour Social","bars","B","Mayfair",51.513,-0.1441,"🎶","Lively bar with DJs from early evening.",4.2,32,"12:00–00:00",90,"Smart casual",true,14],
  [114,"Golden Sky Lounge","bars","C","Mayfair",51.5104,-0.1479,"🌃","High-floor cocktail lounge overlooking the Thames.",4.6,68,"12:00–00:00",90,"Smart",false,15],
  [115,"Wild Mini Golf","activity","A","Mayfair",51.5121,-0.1463,"⛳","Eighteen themed holes with a friendly rivalry guaranteed.",4.7,15,"10:00–23:00",60,"Casual",true,19],
  [116,"Golden Lanes","activity","B","Mayfair",51.5123,-0.1441,"🎳","Boutique bowling with booth service.",4.6,41,"10:00–23:00",90,"Smart casual",true,23],
  [117,"Velvet River Cruises","activity","C","Mayfair",51.5126,-0.1499,"🚤","Private evening boat cruise along the river.",4.2,68,"10:00–23:00",90,"Smart casual",false,24],
  [118,"Scarlet Hound Inn","dog","A","Mayfair",51.5111,-0.1472,"🐕","Pub garden with water bowls and blankets for dogs.",4.4,11,"09:00–22:00",60,"Casual",true,28],
  [119,"Indigo Dog Club","dog","B","Mayfair",51.5146,-0.1468,"🦴","Indoor play area for dogs and a bar for owners.",4.4,36,"09:00–22:00",90,"Smart casual",true,32],
  [120,"Golden Kennel Club","dog","C","Mayfair",51.51,-0.1494,"🐾","Members-style lounge with dog sitters on hand.",4.5,73,"09:00–22:00",120,"Smart casual",false,33],
  [121,"Amber Zero Bar","sober","A","Mayfair",51.5081,-0.1475,"🍹","Alcohol-free bar serving botanical mocktails.",4.9,10,"09:00–22:00",60,"Casual",true,37],
  [122,"Gilded Chocolatier","sober","B","Mayfair",51.509,-0.1496,"🍫","Chocolate and dessert pairing flights.",4.4,42,"09:00–22:00",90,"Smart casual",true,41],
  [123,"Sable Green Table","sober","C","Mayfair",51.5114,-0.144,"🥗","Plant-led tasting menu with non-alcoholic pairings.",4.5,61,"09:00–22:00",120,"Smart casual",false,42],
  [124,"Wild Cinema","culture","A","Mayfair",51.5145,-0.146,"🎬","Independent cinema showing classic films.",4.6,26,"10:00–23:00",90,"Casual",true,46],
  [125,"Ivy Comedy Club","culture","B","Mayfair",51.5105,-0.1421,"🎤","Stand-up comedy club with front-row tables.",4.9,50,"10:00–23:00",120,"Smart casual",true,50],
  [126,"Marble Theatre","culture","C","Mayfair",51.5101,-0.1454,"🎭","West End musical with premium stalls seats.",4.6,82,"10:00–23:00",150,"Smart",false,51],
  [127,"Juniper Trattoria","dining","A","Shoreditch",51.5269,-0.0844,"🍝","Fresh pasta made daily, served family style.",4.5,15,"12:00–23:00",60,"Casual",true,2],
  [128,"Orchard Spice Kitchen","dining","B","Shoreditch",51.5238,-0.0839,"🍛","Modern Indian cooking with a menu built for sharing.",4.5,45,"12:00–23:00",90,"Smart casual",true,3],
  [129,"Ivy Table","dining","C","Shoreditch",51.5264,-0.0807,"🍽️","Seven-course seasonal tasting menu with matched pairings.",4.4,74,"12:00–23:00",120,"Smart",false,7],
  [130,"Scarlet Taproom","bars","A","Shoreditch",51.5247,-0.0825,"🍺","Rotating craft beers and a heated courtyard.",4.9,19,"12:00–00:00",60,"Casual",true,11],
  [131,"Copper Cocktail Room","bars","B","Shoreditch",51.5246,-0.0777,"🍸","Speakeasy cocktail bar hidden behind a bookshop door.",4.2,35,"12:00–00:00",90,"Smart casual",true,12],
  [132,"Ivy Champagne Bar","bars","C","Shoreditch",51.5226,-0.0799,"🍾","Champagne flights and oysters in an art deco room.",4.8,81,"12:00–00:00",90,"Smart",false,16],
  [133,"Golden Gardens","activity","A","Shoreditch",51.5257,-0.0743,"🌳","Lantern-lit garden paths for an easy stroll.",4.9,12,"10:00–23:00",60,"Casual",true,20],
  [134,"Indigo Escape Rooms","activity","B","Shoreditch",51.5254,-0.0832,"🔐","Themed escape rooms designed for two players.",4.9,37,"10:00–23:00",90,"Smart casual",true,21],
  [135,"Sable Sim Racing","activity","C","Shoreditch",51.5264,-0.0758,"🏎️","Race each other in full-motion driving simulators.",4.8,62,"10:00–23:00",90,"Smart casual",false,25],
  [136,"Indigo Dog Meadow","dog","A","Shoreditch",51.5238,-0.0814,"🌿","Wide lawns and a fenced run for off-lead time.",4.6,24,"09:00–22:00",60,"Casual",true,29],
  [137,"Gilded Hound & Hearth","dog","B","Shoreditch",51.5253,-0.0796,"🍲","Gastropub that welcomes dogs at every table.",4.6,33,"09:00–22:00",90,"Smart casual",true,30],
  [138,"Crooked Garden Terrace","dog","C","Shoreditch",51.5255,-0.0841,"🌺","Heated garden terrace dining with dog butlers.",4.5,66,"09:00–22:00",120,"Smart casual",false,34],
  [139,"Linden Gelato","sober","A","Shoreditch",51.5228,-0.0812,"🍨","Small-batch ice cream parlour open late.",4.7,14,"09:00–22:00",60,"Casual",true,38],
  [140,"Scarlet Tea House","sober","B","Shoreditch",51.5231,-0.0802,"🍵","Guided tea tasting in a calm, plant-filled room.",4.3,39,"09:00–22:00",90,"Smart casual",true,39],
  [141,"Sable Orangery","sober","C","Shoreditch",51.5232,-0.0821,"🫖","Evening high tea under a glass roof.",4.4,79,"09:00–22:00",120,"Smart casual",false,43],
  [142,"Linden Books","culture","A","Shoreditch",51.5233,-0.0807,"📚","Late-night bookshop with readings and talks.",4.4,17,"10:00–23:00",90,"Casual",true,47],
  [143,"Amber Pottery","culture","B","Shoreditch",51.5238,-0.0765,"🏺","Wheel-throwing pottery class for beginners.",4.7,36,"10:00–23:00",120,"Smart casual",true,48],
  [144,"Juniper Concert Hall","culture","C","Shoreditch",51.524,-0.0808,"🎻","Classical concert in a candlelit hall.",4.4,58,"10:00–23:00",150,"Smart",false,52],
  [145,"Harbour Noodle Bar","dining","A","South Bank",51.5048,-0.1118,"🍜","Hand-pulled noodles and shared small plates at a busy counter.",4.4,12,"12:00–23:00",60,"Casual",true,0],
  [146,"Velvet Brasserie","dining","B","South Bank",51.5037,-0.118,"🥂","Classic French dishes and a long list of wines by the glass.",4.5,45,"12:00–23:00",90,"Smart casual",true,4],
  [147,"Crooked Sky Terrace","dining","C","South Bank",51.5062,-0.1133,"🌆","Rooftop dining with views across the city.",4.7,84,"12:00–23:00",120,"Smart",false,8],
  [148,"Little Arms","bars","A","South Bank",51.5025,-0.1129,"🍺","Cosy corner pub with a fireplace and cask ales.",4.8,16,"12:00–00:00",60,"Casual",true,9],
  [149,"Marble Wine Cellar","bars","B","South Bank",51.5052,-0.1162,"🍷","Natural wine bar with cheese boards and jazz on vinyl.",4.8,41,"12:00–00:00",90,"Smart casual",true,13],
  [150,"Hidden Whisky Library","bars","C","South Bank",51.5014,-0.1174,"🥃","Whisky and rare spirits tastings led by the bar team.",4.4,75,"12:00–00:00",90,"Smart",false,17],
  [151,"Velvet Arcade","activity","A","South Bank",51.5053,-0.1167,"🕹️","Retro arcade games and a two-player high score board.",4.3,20,"10:00–23:00",60,"Casual",true,18],
  [152,"Little Darts Club","activity","B","South Bank",51.5039,-0.1172,"🎯","Interactive darts and shuffleboard in private booths.",4.6,51,"10:00–23:00",90,"Smart casual",true,22],
  [153,"Marble Spa","activity","C","South Bank",51.5051,-0.112,"🧖","Couples' thermal spa session with pool and sauna.",4.7,60,"10:00–23:00",90,"Smart casual",false,26],
  [154,"Scarlet Paw Café","dog","A","South Bank",51.5046,-0.1189,"☕","Dog-friendly café with treats at the counter.",4.4,14,"09:00–22:00",60,"Casual",true,27],
  [155,"Indigo Bark Kitchen","dog","B","South Bank",51.5053,-0.1152,"🥘","Relaxed bistro with a dedicated menu for dogs.",4.7,48,"09:00–22:00",90,"Smart casual",true,31],
  [156,"Harbour Picnics","dog","C","South Bank",51.5027,-0.109,"🧺","Catered luxury picnic by the river for you and your dog.",4.8,72,"09:00–22:00",120,"Smart casual",false,35],
  [157,"Sable Coffee House","sober","A","South Bank",51.5029,-0.1131,"☕","Speciality coffee roastery with board games on the shelf.",4.4,22,"09:00–22:00",60,"Casual",true,36],
  [158,"Sable Sober Bar","sober","B","South Bank",51.5063,-0.114,"🌿","Zero-proof cocktail bar with a seasonal menu.",4.5,41,"09:00–22:00",90,"Smart casual",true,40],
  [159,"Golden Bathhouse","sober","C","South Bank",51.5029,-0.1184,"🕯️","Private thermal suite and sound bath for two.",4.7,69,"09:00–22:00",120,"Smart casual",false,44],
  [160,"Golden Gallery","culture","A","South Bank",51.5037,-0.1191,"🖼️","Contemporary art gallery with late openings.",4.6,15,"10:00–23:00",90,"Casual",true,45],
  [161,"Little Jazz Club","culture","B","South Bank",51.5011,-0.1137,"🎷","Intimate live jazz in a vaulted cellar.",4.4,30,"10:00–23:00",120,"Smart casual",true,49],
  [162,"Indigo Atelier","culture","C","South Bank",51.5043,-0.1178,"🎨","Private painting class with a working artist.",4.6,88,"10:00–23:00",150,"Smart",false,53],
  [163,"Copper Grill","dining","A","Borough",51.5004,-0.095,"🥙","Wood-fired flatbreads and mezze in a candlelit corner spot.",4.2,19,"12:00–23:00",60,"Casual",true,1],
  [164,"Coral Izakaya","dining","B","Borough",51.5035,-0.0907,"🍣","Charcoal skewers and sashimi in a low-lit Japanese tavern.",4.7,40,"12:00–23:00",90,"Smart casual",true,5],
  [165,"Little Steakhouse","dining","C","Borough",51.5034,-0.0877,"🥩","Dry-aged steaks in a grand room with live piano.",4.3,84,"12:00–23:00",120,"Smart",false,6],
  [166,"Indigo Tavern","bars","A","Borough",51.5008,-0.0928,"🍻","Historic riverside pub with low beams and quiet snugs.",4.8,20,"12:00–00:00",60,"Casual",true,10],
  [167,"Marble Social","bars","B","Borough",51.5041,-0.0942,"🎶","Lively bar with DJs from early evening.",4.9,51,"12:00–00:00",90,"Smart casual",true,14],
  [168,"Hidden Sky Lounge","bars","C","Borough",51.5031,-0.0958,"🌃","High-floor cocktail lounge overlooking the Thames.",4.7,80,"12:00–00:00",90,"Smart",false,15],
  [169,"Harbour Mini Golf","activity","A","Borough",51.502,-0.0893,"⛳","Eighteen themed holes with a friendly rivalry guaranteed.",4.8,21,"10:00–23:00",60,"Casual",true,19],
  [170,"Copper Lanes","activity","B","Borough",51.4999,-0.0902,"🎳","Boutique bowling with booth service.",4.8,47,"10:00–23:00",90,"Smart casual",true,23],
  [171,"Copper River Cruises","activity","C","Borough",51.5026,-0.0966,"🚤","Private evening boat cruise along the river.",4.8,71,"10:00–23:00",90,"Smart casual",false,24],
  [172,"Ivy Hound Inn","dog","A","Borough",51.5023,-0.09,"🐕","Pub garden with water bowls and blankets for dogs.",4.3,22,"09:00–22:00",60,"Casual",true,28],
  [173,"Velvet Dog Club","dog","B","Borough",51.5047,-0.0933,"🦴","Indoor play area for dogs and a bar for owners.",4.6,38,"09:00–22:00",90,"Smart casual",true,32],
  [174,"Juniper Kennel Club","dog","C","Borough",51.5035,-0.0967,"🐾","Members-style lounge with dog sitters on hand.",4.4,62,"09:00–22:00",120,"Smart casual",false,33],
  [175,"Velvet Zero Bar","sober","A","Borough",51.5014,-0.0879,"🍹","Alcohol-free bar serving botanical mocktails.",4.2,25,"09:00–22:00",60,"Casual",true,37],
  [176,"Juniper Chocolatier","sober","B","Borough",51.5042,-0.0928,"🍫","Chocolate and dessert pairing flights.",4.5,48,"09:00–22:00",90,"Smart casual",true,41],
  [177,"Indigo Green Table","sober","C","Borough",51.5017,-0.0948,"🥗","Plant-led tasting menu with non-alcoholic pairings.",4.6,72,"09:00–22:00",120,"Smart casual",false,42],
  [178,"Velvet Cinema","culture","A","Borough",51.5018,-0.0895,"🎬","Independent cinema showing classic films.",4.8,19,"10:00–23:00",90,"Casual",true,46],
  [179,"Coral Comedy Club","culture","B","Borough",51.5021,-0.0884,"🎤","Stand-up comedy club with front-row tables.",4.8,45,"10:00–23:00",120,"Smart casual",true,50],
  [180,"Golden Theatre","culture","C","Borough",51.5021,-0.0896,"🎭","West End musical with premium stalls seats.",4.6,88,"10:00–23:00",150,"Smart",false,51],
  [181,"Little Trattoria","dining","A","Kensington",51.5042,-0.1952,"🍝","Fresh pasta made daily, served family style.",4.2,14,"12:00–23:00",60,"Casual",true,2],
  [182,"Golden Spice Kitchen","dining","B","Kensington",51.5035,-0.188,"🍛","Modern Indian cooking with a menu built for sharing.",4.7,31,"12:00–23:00",90,"Smart casual",true,3],
  [183,"Indigo Table","dining","C","Kensington",51.5019,-0.1888,"🍽️","Seven-course seasonal tasting menu with matched pairings.",4.8,72,"12:00–23:00",120,"Smart",false,7],
  [184,"Indigo Taproom","bars","A","Kensington",51.5015,-0.1939,"🍺","Rotating craft beers and a heated courtyard.",4.3,15,"12:00–00:00",60,"Casual",true,11],
  [185,"Silver Cocktail Room","bars","B","Kensington",51.5068,-0.1896,"🍸","Speakeasy cocktail bar hidden behind a bookshop door.",4.8,34,"12:00–00:00",90,"Smart casual",true,12],
  [186,"Harbour Champagne Bar","bars","C","Kensington",51.5063,-0.1934,"🍾","Champagne flights and oysters in an art deco room.",4.3,82,"12:00–00:00",90,"Smart",false,16],
  [187,"Velvet Gardens","activity","A","Kensington",51.504,-0.1878,"🌳","Lantern-lit garden paths for an easy stroll.",4.8,14,"10:00–23:00",60,"Casual",true,20],
  [188,"Little Escape Rooms","activity","B","Kensington",51.5061,-0.1955,"🔐","Themed escape rooms designed for two players.",4.6,45,"10:00–23:00",90,"Smart casual",true,21],
  [189,"Marble Sim Racing","activity","C","Kensington",51.5055,-0.1888,"🏎️","Race each other in full-motion driving simulators.",4.6,74,"10:00–23:00",90,"Smart casual",false,25],
  [190,"Scarlet Dog Meadow","dog","A","Kensington",51.5042,-0.1909,"🌿","Wide lawns and a fenced run for off-lead time.",4.3,12,"09:00–22:00",60,"Casual",true,29],
  [191,"Marble Hound & Hearth","dog","B","Kensington",51.5063,-0.192,"🍲","Gastropub that welcomes dogs at every table.",4.6,35,"09:00–22:00",90,"Smart casual",true,30],
  [192,"Scarlet Garden Terrace","dog","C","Kensington",51.5058,-0.1943,"🌺","Heated garden terrace dining with dog butlers.",4.6,72,"09:00–22:00",120,"Smart casual",false,34],
  [193,"Little Gelato","sober","A","Kensington",51.5062,-0.1959,"🍨","Small-batch ice cream parlour open late.",4.3,22,"09:00–22:00",60,"Casual",true,38],
  [194,"Gilded Tea House","sober","B","Kensington",51.5034,-0.1937,"🍵","Guided tea tasting in a calm, plant-filled room.",4.5,52,"09:00–22:00",90,"Smart casual",true,39],
  [195,"Orchard Orangery","sober","C","Kensington",51.5064,-0.1927,"🫖","Evening high tea under a glass roof.",4.5,58,"09:00–22:00",120,"Smart casual",false,43],
  [196,"Amber Books","culture","A","Kensington",51.5033,-0.1915,"📚","Late-night bookshop with readings and talks.",4.6,19,"10:00–23:00",90,"Casual",true,47],
  [197,"Silver Pottery","culture","B","Kensington",51.5016,-0.1929,"🏺","Wheel-throwing pottery class for beginners.",4.3,36,"10:00–23:00",120,"Smart casual",true,48],
  [198,"Amber Concert Hall","culture","C","Kensington",51.5047,-0.1942,"🎻","Classical concert in a candlelit hall.",4.4,66,"10:00–23:00",150,"Smart",false,52],
  [199,"Linden Noodle Bar","dining","A","Notting Hill",51.5135,-0.2042,"🍜","Hand-pulled noodles and shared small plates at a busy counter.",4.5,22,"12:00–23:00",60,"Casual",true,0],
  [200,"Little Brasserie","dining","B","Notting Hill",51.5146,-0.1966,"🥂","Classic French dishes and a long list of wines by the glass.",4.3,50,"12:00–23:00",90,"Smart casual",true,4],
  [201,"Velvet Sky Terrace","dining","C","Notting Hill",51.5148,-0.1987,"🌆","Rooftop dining with views across the city.",4.8,76,"12:00–23:00",120,"Smart",false,8],
  [202,"Gilded Arms","bars","A","Notting Hill",51.5142,-0.1997,"🍺","Cosy corner pub with a fireplace and cask ales.",4.3,23,"12:00–00:00",60,"Casual",true,9],
  [203,"Little Wine Cellar","bars","B","Notting Hill",51.5157,-0.2028,"🍷","Natural wine bar with cheese boards and jazz on vinyl.",4.8,34,"12:00–00:00",90,"Smart casual",true,13],
  [204,"Amber Whisky Library","bars","C","Notting Hill",51.5098,-0.1995,"🥃","Whisky and rare spirits tastings led by the bar team.",4.5,68,"12:00–00:00",90,"Smart",false,17],
  [205,"Harbour Arcade","activity","A","Notting Hill",51.5132,-0.1969,"🕹️","Retro arcade games and a two-player high score board.",4.7,17,"10:00–23:00",60,"Casual",true,18],
  [206,"Harbour Darts Club","activity","B","Notting Hill",51.5127,-0.2024,"🎯","Interactive darts and shuffleboard in private booths.",4.3,39,"10:00–23:00",90,"Smart casual",true,22],
  [207,"Gilded Spa","activity","C","Notting Hill",51.5125,-0.202,"🧖","Couples' thermal spa session with pool and sauna.",4.4,67,"10:00–23:00",90,"Smart casual",false,26],
  [208,"Gilded Paw Café","dog","A","Notting Hill",51.5122,-0.2015,"☕","Dog-friendly café with treats at the counter.",4.7,19,"09:00–22:00",60,"Casual",true,27],
  [209,"Coral Bark Kitchen","dog","B","Notting Hill",51.5156,-0.1996,"🥘","Relaxed bistro with a dedicated menu for dogs.",4.6,48,"09:00–22:00",90,"Smart casual",true,31],
  [210,"Amber Picnics","dog","C","Notting Hill",51.5128,-0.1963,"🧺","Catered luxury picnic by the river for you and your dog.",4.7,84,"09:00–22:00",120,"Smart casual",false,35],
  [211,"Amber Coffee House","sober","A","Notting Hill",51.5127,-0.2012,"☕","Speciality coffee roastery with board games on the shelf.",4.7,12,"09:00–22:00",60,"Casual",true,36],
  [212,"Hidden Sober Bar","sober","B","Notting Hill",51.5155,-0.1999,"🌿","Zero-proof cocktail bar with a seasonal menu.",4.7,40,"09:00–22:00",90,"Smart casual",true,40],
  [213,"Little Bathhouse","sober","C","Notting Hill",51.5122,-0.1974,"🕯️","Private thermal suite and sound bath for two.",4.5,61,"09:00–22:00",120,"Smart casual",false,44],
  [214,"Marble Gallery","culture","A","Notting Hill",51.5128,-0.1982,"🖼️","Contemporary art gallery with late openings.",4.8,12,"10:00–23:00",90,"Casual",true,45],
  [215,"Coral Jazz Club","culture","B","Notting Hill",51.5124,-0.1983,"🎷","Intimate live jazz in a vaulted cellar.",4.7,40,"10:00–23:00",120,"Smart casual",true,49],
  [216,"Harbour Atelier","culture","C","Notting Hill",51.5158,-0.1965,"🎨","Private painting class with a working artist.",4.2,79,"10:00–23:00",150,"Smart",false,53],
  [217,"Crooked Grill","dining","A","Chelsea",51.4925,-0.1618,"🥙","Wood-fired flatbreads and mezze in a candlelit corner spot.",4.8,15,"12:00–23:00",60,"Casual",true,1],
  [218,"Harbour Izakaya","dining","B","Chelsea",51.4897,-0.1635,"🍣","Charcoal skewers and sashimi in a low-lit Japanese tavern.",4.2,35,"12:00–23:00",90,"Smart casual",true,5],
  [219,"Hidden Steakhouse","dining","C","Chelsea",51.4926,-0.1636,"🥩","Dry-aged steaks in a grand room with live piano.",4.7,70,"12:00–23:00",120,"Smart",false,6],
  [220,"Harbour Tavern","bars","A","Chelsea",51.4883,-0.1663,"🍻","Historic riverside pub with low beams and quiet snugs.",4.2,16,"12:00–00:00",60,"Casual",true,10],
  [221,"Ivy Social","bars","B","Chelsea",51.4902,-0.1638,"🎶","Lively bar with DJs from early evening.",4.5,48,"12:00–00:00",90,"Smart casual",true,14],
  [222,"Velvet Sky Lounge","bars","C","Chelsea",51.491,-0.1629,"🌃","High-floor cocktail lounge overlooking the Thames.",4.4,87,"12:00–00:00",90,"Smart",false,15],
  [223,"Silver Mini Golf","activity","A","Chelsea",51.491,-0.1573,"⛳","Eighteen themed holes with a friendly rivalry guaranteed.",4.7,14,"10:00–23:00",60,"Casual",true,19],
  [224,"Orchard Lanes","activity","B","Chelsea",51.4887,-0.1648,"🎳","Boutique bowling with booth service.",4.5,49,"10:00–23:00",90,"Smart casual",true,23],
  [225,"Linden River Cruises","activity","C","Chelsea",51.487,-0.1618,"🚤","Private evening boat cruise along the river.",4.5,72,"10:00–23:00",90,"Smart casual",false,24],
  [226,"Gilded Hound Inn","dog","A","Chelsea",51.4886,-0.1671,"🐕","Pub garden with water bowls and blankets for dogs.",4.6,26,"09:00–22:00",60,"Casual",true,28],
  [227,"Sable Dog Club","dog","B","Chelsea",51.4914,-0.1671,"🦴","Indoor play area for dogs and a bar for owners.",4.4,31,"09:00–22:00",90,"Smart casual",true,32],
  [228,"Scarlet Kennel Club","dog","C","Chelsea",51.4866,-0.1629,"🐾","Members-style lounge with dog sitters on hand.",4.7,77,"09:00–22:00",120,"Smart casual",false,33],
  [229,"Silver Zero Bar","sober","A","Chelsea",51.4883,-0.162,"🍹","Alcohol-free bar serving botanical mocktails.",4.6,12,"09:00–22:00",60,"Casual",true,37],
  [230,"Indigo Chocolatier","sober","B","Chelsea",51.4915,-0.1596,"🍫","Chocolate and dessert pairing flights.",4.6,42,"09:00–22:00",90,"Smart casual",true,41],
  [231,"Juniper Green Table","sober","C","Chelsea",51.4902,-0.1637,"🥗","Plant-led tasting menu with non-alcoholic pairings.",4.8,75,"09:00–22:00",120,"Smart casual",false,42],
  [232,"Scarlet Cinema","culture","A","Chelsea",51.487,-0.1652,"🎬","Independent cinema showing classic films.",4.8,21,"10:00–23:00",90,"Casual",true,46],
  [233,"Linden Comedy Club","culture","B","Chelsea",51.4887,-0.1612,"🎤","Stand-up comedy club with front-row tables.",4.7,48,"10:00–23:00",120,"Smart casual",true,50],
  [234,"Gilded Theatre","culture","C","Chelsea",51.4894,-0.1607,"🎭","West End musical with premium stalls seats.",4.8,61,"10:00–23:00",150,"Smart",false,51],
  [235,"Coral Trattoria","dining","A","Clerkenwell",51.522,-0.108,"🍝","Fresh pasta made daily, served family style.",4.4,19,"12:00–23:00",60,"Casual",true,2],
  [236,"Copper Spice Kitchen","dining","B","Clerkenwell",51.5238,-0.1057,"🍛","Modern Indian cooking with a menu built for sharing.",4.8,46,"12:00–23:00",90,"Smart casual",true,3],
  [237,"Golden Table","dining","C","Clerkenwell",51.5252,-0.1021,"🍽️","Seven-course seasonal tasting menu with matched pairings.",4.4,67,"12:00–23:00",120,"Smart",false,7],
  [238,"Copper Taproom","bars","A","Clerkenwell",51.5235,-0.1076,"🍺","Rotating craft beers and a heated courtyard.",4.4,14,"12:00–00:00",60,"Casual",true,11],
  [239,"Orchard Cocktail Room","bars","B","Clerkenwell",51.5221,-0.1034,"🍸","Speakeasy cocktail bar hidden behind a bookshop door.",4.8,52,"12:00–00:00",90,"Smart casual",true,12],
  [240,"Juniper Champagne Bar","bars","C","Clerkenwell",51.5261,-0.1032,"🍾","Champagne flights and oysters in an art deco room.",4.4,73,"12:00–00:00",90,"Smart",false,16],
  [241,"Coral Gardens","activity","A","Clerkenwell",51.5255,-0.1037,"🌳","Lantern-lit garden paths for an easy stroll.",4.3,11,"10:00–23:00",60,"Casual",true,20],
  [242,"Gilded Escape Rooms","activity","B","Clerkenwell",51.526,-0.1068,"🔐","Themed escape rooms designed for two players.",4.9,38,"10:00–23:00",90,"Smart casual",true,21],
  [243,"Ivy Sim Racing","activity","C","Clerkenwell",51.5219,-0.1054,"🏎️","Race each other in full-motion driving simulators.",4.7,88,"10:00–23:00",90,"Smart casual",false,25],
  [244,"Marble Dog Meadow","dog","A","Clerkenwell",51.5236,-0.1067,"🌿","Wide lawns and a fenced run for off-lead time.",4.8,13,"09:00–22:00",60,"Casual",true,29],
  [245,"Amber Hound & Hearth","dog","B","Clerkenwell",51.5259,-0.1056,"🍲","Gastropub that welcomes dogs at every table.",4.6,39,"09:00–22:00",90,"Smart casual",true,30],
  [246,"Wild Garden Terrace","dog","C","Clerkenwell",51.525,-0.1081,"🌺","Heated garden terrace dining with dog butlers.",4.8,76,"09:00–22:00",120,"Smart casual",false,34],
  [247,"Indigo Gelato","sober","A","Clerkenwell",51.5225,-0.0995,"🍨","Small-batch ice cream parlour open late.",4.3,17,"09:00–22:00",60,"Casual",true,38],
  [248,"Wild Tea House","sober","B","Clerkenwell",51.525,-0.102,"🍵","Guided tea tasting in a calm, plant-filled room.",4.5,32,"09:00–22:00",90,"Smart casual",true,39],
  [249,"Marble Orangery","sober","C","Clerkenwell",51.5225,-0.1037,"🫖","Evening high tea under a glass roof.",4.8,58,"09:00–22:00",120,"Smart casual",false,43],
  [250,"Harbour Books","culture","A","Clerkenwell",51.5218,-0.1082,"📚","Late-night bookshop with readings and talks.",4.5,12,"10:00–23:00",90,"Casual",true,47],
  [251,"Velvet Pottery","culture","B","Clerkenwell",51.526,-0.1061,"🏺","Wheel-throwing pottery class for beginners.",4.4,38,"10:00–23:00",120,"Smart casual",true,48],
  [252,"Coral Concert Hall","culture","C","Clerkenwell",51.5236,-0.1001,"🎻","Classical concert in a candlelit hall.",4.3,86,"10:00–23:00",150,"Smart",false,52],
  [253,"Juniper Noodle Bar","dining","A","King's Cross",51.5306,-0.1281,"🍜","Hand-pulled noodles and shared small plates at a busy counter.",4.6,10,"12:00–23:00",60,"Casual",true,0],
  [254,"Juniper Brasserie","dining","B","King's Cross",51.5352,-0.1223,"🥂","Classic French dishes and a long list of wines by the glass.",4.7,41,"12:00–23:00",90,"Smart casual",true,4],
  [255,"Silver Sky Terrace","dining","C","King's Cross",51.5304,-0.1267,"🌆","Rooftop dining with views across the city.",4.6,74,"12:00–23:00",120,"Smart",false,8],
  [256,"Sable Arms","bars","A","King's Cross",51.5307,-0.1241,"🍺","Cosy corner pub with a fireplace and cask ales.",4.6,15,"12:00–00:00",60,"Casual",true,9],
  [257,"Gilded Wine Cellar","bars","B","King's Cross",51.5321,-0.1258,"🍷","Natural wine bar with cheese boards and jazz on vinyl.",4.5,38,"12:00–00:00",90,"Smart casual",true,13],
  [258,"Indigo Whisky Library","bars","C","King's Cross",51.5354,-0.1242,"🥃","Whisky and rare spirits tastings led by the bar team.",4.8,77,"12:00–00:00",90,"Smart",false,17],
  [259,"Orchard Arcade","activity","A","King's Cross",51.5343,-0.1242,"🕹️","Retro arcade games and a two-player high score board.",4.9,11,"10:00–23:00",60,"Casual",true,18],
  [260,"Linden Darts Club","activity","B","King's Cross",51.5341,-0.1292,"🎯","Interactive darts and shuffleboard in private booths.",4.4,49,"10:00–23:00",90,"Smart casual",true,22],
  [261,"Copper Spa","activity","C","King's Cross",51.531,-0.128,"🧖","Couples' thermal spa session with pool and sauna.",4.6,81,"10:00–23:00",90,"Smart casual",false,26],
  [262,"Wild Paw Café","dog","A","King's Cross",51.5324,-0.1232,"☕","Dog-friendly café with treats at the counter.",4.3,15,"09:00–22:00",60,"Casual",true,27],
  [263,"Linden Bark Kitchen","dog","B","King's Cross",51.5311,-0.1266,"🥘","Relaxed bistro with a dedicated menu for dogs.",4.7,49,"09:00–22:00",90,"Smart casual",true,31],
  [264,"Juniper Picnics","dog","C","King's Cross",51.5338,-0.1245,"🧺","Catered luxury picnic by the river for you and your dog.",4.4,77,"09:00–22:00",120,"Smart casual",false,35],
  [265,"Wild Coffee House","sober","A","King's Cross",51.5308,-0.1237,"☕","Speciality coffee roastery with board games on the shelf.",4.7,26,"09:00–22:00",60,"Casual",true,36],
  [266,"Velvet Sober Bar","sober","B","King's Cross",51.534,-0.1257,"🌿","Zero-proof cocktail bar with a seasonal menu.",4.5,51,"09:00–22:00",90,"Smart casual",true,40],
  [267,"Harbour Bathhouse","sober","C","King's Cross",51.5321,-0.1237,"🕯️","Private thermal suite and sound bath for two.",4.5,69,"09:00–22:00",120,"Smart casual",false,44],
  [268,"Juniper Gallery","culture","A","King's Cross",51.5352,-0.1206,"🖼️","Contemporary art gallery with late openings.",4.6,14,"10:00–23:00",90,"Casual",true,45],
  [269,"Hidden Jazz Club","culture","B","King's Cross",51.5307,-0.1241,"🎷","Intimate live jazz in a vaulted cellar.",4.9,30,"10:00–23:00",120,"Smart casual",true,49],
  [270,"Ivy Atelier","culture","C","King's Cross",51.5323,-0.1226,"🎨","Private painting class with a working artist.",4.5,67,"10:00–23:00",150,"Smart",false,53],
  [271,"Orchard Grill","dining","A","Angel",51.5324,-0.1074,"🥙","Wood-fired flatbreads and mezze in a candlelit corner spot.",4.2,17,"12:00–23:00",60,"Casual",true,1],
  [272,"Scarlet Izakaya","dining","B","Angel",51.5344,-0.1061,"🍣","Charcoal skewers and sashimi in a low-lit Japanese tavern.",4.4,44,"12:00–23:00",90,"Smart casual",true,5],
  [273,"Indigo Steakhouse","dining","C","Angel",51.5333,-0.1078,"🥩","Dry-aged steaks in a grand room with live piano.",4.9,77,"12:00–23:00",120,"Smart",false,6],
  [274,"Amber Tavern","bars","A","Angel",51.5325,-0.103,"🍻","Historic riverside pub with low beams and quiet snugs.",4.7,11,"12:00–00:00",60,"Casual",true,10],
  [275,"Silver Social","bars","B","Angel",51.5306,-0.1111,"🎶","Lively bar with DJs from early evening.",4.8,35,"12:00–00:00",90,"Smart casual",true,14],
  [276,"Marble Sky Lounge","bars","C","Angel",51.5292,-0.1023,"🌃","High-floor cocktail lounge overlooking the Thames.",4.3,70,"12:00–00:00",90,"Smart",false,15],
  [277,"Juniper Mini Golf","activity","A","Angel",51.5337,-0.1054,"⛳","Eighteen themed holes with a friendly rivalry guaranteed.",4.3,15,"10:00–23:00",60,"Casual",true,19],
  [278,"Amber Lanes","activity","B","Angel",51.5335,-0.1093,"🎳","Boutique bowling with booth service.",4.7,45,"10:00–23:00",90,"Smart casual",true,23],
  [279,"Marble River Cruises","activity","C","Angel",51.5322,-0.1102,"🚤","Private evening boat cruise along the river.",4.3,73,"10:00–23:00",90,"Smart casual",false,24],
  [280,"Amber Hound Inn","dog","A","Angel",51.5315,-0.1091,"🐕","Pub garden with water bowls and blankets for dogs.",4.2,18,"09:00–22:00",60,"Casual",true,28],
  [281,"Crooked Dog Club","dog","B","Angel",51.5312,-0.102,"🦴","Indoor play area for dogs and a bar for owners.",4.6,38,"09:00–22:00",90,"Smart casual",true,32],
  [282,"Sable Kennel Club","dog","C","Angel",51.5342,-0.1104,"🐾","Members-style lounge with dog sitters on hand.",4.7,66,"09:00–22:00",120,"Smart casual",false,33],
  [283,"Gilded Zero Bar","sober","A","Angel",51.5329,-0.1072,"🍹","Alcohol-free bar serving botanical mocktails.",4.9,21,"09:00–22:00",60,"Casual",true,37],
  [284,"Hidden Chocolatier","sober","B","Angel",51.5291,-0.1055,"🍫","Chocolate and dessert pairing flights.",4.8,30,"09:00–22:00",90,"Smart casual",true,41],
  [285,"Silver Green Table","sober","C","Angel",51.5302,-0.1042,"🥗","Plant-led tasting menu with non-alcoholic pairings.",4.8,70,"09:00–22:00",120,"Smart casual",false,42],
  [286,"Silver Cinema","culture","A","Angel",51.5354,-0.1062,"🎬","Independent cinema showing classic films.",4.7,19,"10:00–23:00",90,"Casual",true,46],
  [287,"Golden Comedy Club","culture","B","Angel",51.5306,-0.1088,"🎤","Stand-up comedy club with front-row tables.",4.3,46,"10:00–23:00",120,"Smart casual",true,50],
  [288,"Hidden Theatre","culture","C","Angel",51.5323,-0.1034,"🎭","West End musical with premium stalls seats.",4.5,75,"10:00–23:00",150,"Smart",false,51],
  [289,"Hidden Trattoria","dining","A","Bloomsbury",51.5222,-0.1288,"🍝","Fresh pasta made daily, served family style.",4.4,24,"12:00–23:00",60,"Casual",true,2],
  [290,"Hidden Spice Kitchen","dining","B","Bloomsbury",51.5203,-0.1212,"🍛","Modern Indian cooking with a menu built for sharing.",4.6,44,"12:00–23:00",90,"Smart casual",true,3],
  [291,"Hidden Table","dining","C","Bloomsbury",51.5247,-0.1291,"🍽️","Seven-course seasonal tasting menu with matched pairings.",4.4,67,"12:00–23:00",120,"Smart",false,7],
  [292,"Crooked Taproom","bars","A","Bloomsbury",51.5236,-0.1262,"🍺","Rotating craft beers and a heated courtyard.",4.2,10,"12:00–00:00",60,"Casual",true,11],
  [293,"Linden Cocktail Room","bars","B","Bloomsbury",51.5227,-0.1201,"🍸","Speakeasy cocktail bar hidden behind a bookshop door.",4.7,51,"12:00–00:00",90,"Smart casual",true,12],
  [294,"Little Champagne Bar","bars","C","Bloomsbury",51.5218,-0.1231,"🍾","Champagne flights and oysters in an art deco room.",4.7,79,"12:00–00:00",90,"Smart",false,16],
  [295,"Gilded Gardens","activity","A","Bloomsbury",51.5216,-0.1198,"🌳","Lantern-lit garden paths for an easy stroll.",4.4,18,"10:00–23:00",60,"Casual",true,20],
  [296,"Ivy Escape Rooms","activity","B","Bloomsbury",51.524,-0.1224,"🔐","Themed escape rooms designed for two players.",4.5,40,"10:00–23:00",90,"Smart casual",true,21],
  [297,"Scarlet Sim Racing","activity","C","Bloomsbury",51.5225,-0.1275,"🏎️","Race each other in full-motion driving simulators.",4.3,70,"10:00–23:00",90,"Smart casual",false,25],
  [298,"Amber Dog Meadow","dog","A","Bloomsbury",51.5227,-0.1269,"🌿","Wide lawns and a fenced run for off-lead time.",4.7,17,"09:00–22:00",60,"Casual",true,29],
  [299,"Sable Hound & Hearth","dog","B","Bloomsbury",51.5235,-0.1226,"🍲","Gastropub that welcomes dogs at every table.",4.5,34,"09:00–22:00",90,"Smart casual",true,30],
  [300,"Orchard Garden Terrace","dog","C","Bloomsbury",51.5211,-0.129,"🌺","Heated garden terrace dining with dog butlers.",4.6,80,"09:00–22:00",120,"Smart casual",false,34],
  [301,"Copper Gelato","sober","A","Bloomsbury",51.5219,-0.1236,"🍨","Small-batch ice cream parlour open late.",4.8,22,"09:00–22:00",60,"Casual",true,38],
  [302,"Juniper Tea House","sober","B","Bloomsbury",51.5248,-0.1288,"🍵","Guided tea tasting in a calm, plant-filled room.",4.4,40,"09:00–22:00",90,"Smart casual",true,39],
  [303,"Little Orangery","sober","C","Bloomsbury",51.5228,-0.1222,"🫖","Evening high tea under a glass roof.",4.8,76,"09:00–22:00",120,"Smart casual",false,43],
  [304,"Scarlet Books","culture","A","Bloomsbury",51.5253,-0.1253,"📚","Late-night bookshop with readings and talks.",4.3,25,"10:00–23:00",90,"Casual",true,47],
  [305,"Harbour Pottery","culture","B","Bloomsbury",51.5254,-0.128,"🏺","Wheel-throwing pottery class for beginners.",4.2,52,"10:00–23:00",120,"Smart casual",true,48],
  [306,"Little Concert Hall","culture","C","Bloomsbury",51.5206,-0.1279,"🎻","Classical concert in a candlelit hall.",4.5,71,"10:00–23:00",150,"Smart",false,52],
  [307,"Wild Noodle Bar","dining","A","Victoria",51.4969,-0.1409,"🍜","Hand-pulled noodles and shared small plates at a busy counter.",4.5,22,"12:00–23:00",60,"Casual",true,0],
  [308,"Hidden Brasserie","dining","B","Victoria",51.4946,-0.145,"🥂","Classic French dishes and a long list of wines by the glass.",4.5,45,"12:00–23:00",90,"Smart casual",true,4],
  [309,"Copper Sky Terrace","dining","C","Victoria",51.4971,-0.1428,"🌆","Rooftop dining with views across the city.",4.4,79,"12:00–23:00",120,"Smart",false,8],
  [310,"Indigo Arms","bars","A","Victoria",51.4967,-0.1439,"🍺","Cosy corner pub with a fireplace and cask ales.",4.6,22,"12:00–00:00",60,"Casual",true,9],
  [311,"Copper Wine Cellar","bars","B","Victoria",51.4982,-0.1438,"🍷","Natural wine bar with cheese boards and jazz on vinyl.",4.7,47,"12:00–00:00",90,"Smart casual",true,13],
  [312,"Little Whisky Library","bars","C","Victoria",51.4943,-0.1468,"🥃","Whisky and rare spirits tastings led by the bar team.",4.8,83,"12:00–00:00",90,"Smart",false,17],
  [313,"Silver Arcade","activity","A","Victoria",51.497,-0.1441,"🕹️","Retro arcade games and a two-player high score board.",4.2,16,"10:00–23:00",60,"Casual",true,18],
  [314,"Golden Darts Club","activity","B","Victoria",51.4926,-0.1463,"🎯","Interactive darts and shuffleboard in private booths.",4.8,35,"10:00–23:00",90,"Smart casual",true,22],
  [315,"Silver Spa","activity","C","Victoria",51.4945,-0.1466,"🧖","Couples' thermal spa session with pool and sauna.",4.6,69,"10:00–23:00",90,"Smart casual",false,26],
  [316,"Ivy Paw Café","dog","A","Victoria",51.4989,-0.1451,"☕","Dog-friendly café with treats at the counter.",4.6,17,"09:00–22:00",60,"Casual",true,27],
  [317,"Crooked Bark Kitchen","dog","B","Victoria",51.4971,-0.1449,"🥘","Relaxed bistro with a dedicated menu for dogs.",4.6,34,"09:00–22:00",90,"Smart casual",true,31],
  [318,"Little Picnics","dog","C","Victoria",51.4958,-0.1388,"🧺","Catered luxury picnic by the river for you and your dog.",4.8,67,"09:00–22:00",120,"Smart casual",false,35],
  [319,"Gilded Coffee House","sober","A","Victoria",51.4941,-0.1419,"☕","Speciality coffee roastery with board games on the shelf.",4.7,11,"09:00–22:00",60,"Casual",true,36],
  [320,"Harbour Sober Bar","sober","B","Victoria",51.4935,-0.1404,"🌿","Zero-proof cocktail bar with a seasonal menu.",4.2,38,"09:00–22:00",90,"Smart casual",true,40],
  [321,"Sable Bathhouse","sober","C","Victoria",51.4932,-0.1443,"🕯️","Private thermal suite and sound bath for two.",4.4,78,"09:00–22:00",120,"Smart casual",false,44],
  [322,"Wild Gallery","culture","A","Victoria",51.4981,-0.147,"🖼️","Contemporary art gallery with late openings.",4.3,16,"10:00–23:00",90,"Casual",true,45],
  [323,"Ivy Jazz Club","culture","B","Victoria",51.4951,-0.1451,"🎷","Intimate live jazz in a vaulted cellar.",4.7,38,"10:00–23:00",120,"Smart casual",true,49],
  [324,"Hidden Atelier","culture","C","Victoria",51.4985,-0.1427,"🎨","Private painting class with a working artist.",4.4,78,"10:00–23:00",150,"Smart",false,53]
];
const VENUES: Venue[] = ROWS.map(([id, name, category, tier, area, lat, lng, emoji, blurb, rating, cost, hours, duration, dress, offer, profile]) =>
  ({ id, name, category, tier, area, lat, lng, emoji, blurb, rating, cost, hours, duration, dress, offer, profile }));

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
/* Venue details                                                       */
/* ------------------------------------------------------------------ */

const DOG_INFO = [
  { short: 'No dogs', title: 'No dogs allowed', text: 'Only assistance dogs are welcome here.' },
  { short: 'Dogs outside', title: 'Dogs welcome outside', text: 'Well-behaved dogs can join you at outdoor tables. Water bowls available.' },
  { short: 'Dog friendly', title: 'Dog friendly', text: 'Dogs are welcome inside and out, with water bowls and treats on hand.' },
];
const METERS: [string, string, string][] = [['Energy', 'Chilled', 'Buzzing'], ['Noise', 'Quiet', 'Lively'], ['Lighting', 'Low-lit', 'Bright']];
const priceText = (p: string) => (p === 'incl.' ? 'Included' : p);
const reviewCount = (v: Venue) => 120 + ((v.id * 137) % 1400);

function photoCaptions(v: Venue): [string, string][] {
  const p = PROFILES[v.profile];
  const food = v.category === 'dining' || v.category === 'sober' || v.category === 'dog';
  const second = v.category === 'bars' ? 'Drinks' : food ? 'Food & drink' : 'The experience';
  return [[p.photos[0], 'The venue'], [p.photos[1], second], [p.photos[2], 'The vibe']];
}

function Photo({ id, alt }: { id: string; alt: string }) {
  return <img className="cpd-photo" src={PHOTOS[id]} alt={alt} loading="lazy" draggable={false} />;
}

function DogBadge({ level }: { level: number }) {
  return <span className={`cpd-dog cpd-dog-${level}`}><span aria-hidden="true">🐾</span> {DOG_INFO[level].short}</span>;
}

function VibeTags({ v, max = 3 }: { v: Venue; max?: number }) {
  return <div className="cpd-vibes">{PROFILES[v.profile].tags.slice(0, max).map((t) => <span key={t}>{t}</span>)}</div>;
}

function TopBar({ title, onBack, children }: { title: string; onBack: () => void; children?: ReactNode }) {
  return (
    <div className="cpd-topbar">
      <button type="button" className="cpd-backbtn" onClick={onBack}><Icon name="back" size={18} /> Back</button>
      <span className="cpd-topbar-title">{title}</span>
      <div className="cpd-topbar-right">{children}</div>
    </div>
  );
}

function SaveButtons({ fav, wish, onFav, onWish }: { fav: boolean; wish: boolean; onFav: () => void; onWish: () => void }) {
  return (
    <div className="cpd-save">
      <button type="button" aria-pressed={fav} aria-label="Favourite" className={fav ? 'is-on' : ''} onClick={onFav}><Icon name="heart" filled={fav} /></button>
      <button type="button" aria-pressed={wish} aria-label="Wishlist" className={wish ? 'is-on' : ''} onClick={onWish}><Icon name="bookmark" filled={wish} /></button>
    </div>
  );
}

function VenueDetail({ v, from, mode, inPlan, actionLabel, onAction, onBack, save }: {
  v: Venue; from: LatLng; mode: TravelMode; inPlan: boolean; actionLabel: string;
  onAction: () => void; onBack: () => void; save: ReactNode;
}) {
  const p = PROFILES[v.profile];
  const c = catOf(v.category);
  const shots = photoCaptions(v);
  const [shot, setShot] = useState(0);
  const [fullMenu, setFullMenu] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const goShot = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
  };
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  const dog = DOG_INFO[p.dog];

  return (
    <div className="cpd cpd-detail" style={{ '--tint': c.tint, '--ink': c.ink } as CSSProperties}>
      <TopBar title={v.name} onBack={onBack}>{save}</TopBar>

      <div className="cpd-gallery">
        <div className="cpd-track" ref={track}
          onScroll={(e) => setShot(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}>
          {shots.map(([id, cap]) => (
            <figure key={cap}><Photo id={id} alt={`${cap} at ${v.name}`} /><figcaption>{cap}</figcaption></figure>
          ))}
        </div>
        {shot > 0 && <button type="button" className="cpd-arrow cpd-prev" aria-label="Previous photo" onClick={() => goShot(shot - 1)}>‹</button>}
        {shot < shots.length - 1 && <button type="button" className="cpd-arrow cpd-next" aria-label="Next photo" onClick={() => goShot(shot + 1)}>›</button>}
      </div>
      <div className="cpd-thumbs">
        {shots.map(([id, cap], i) => (
          <button key={cap} type="button" className={i === shot ? 'is-on' : ''} onClick={() => goShot(i)}>
            <Photo id={id} alt="" /><span>{cap}</span>
          </button>
        ))}
      </div>

      <div className="cpd-body">
        <h1>{v.name}</h1>
        <p className="cpd-muted">{c.short} · {v.area}</p>
        <Facts v={v} mode={mode} from={from} />
        <p className="cpd-muted cpd-reviews">{reviewCount(v).toLocaleString('en-GB')} reviews</p>

        <div className="cpd-glance">
          <button type="button" onClick={() => jump('cpd-sec-vibe')}><span>✨</span><small>Vibe</small><strong>{p.tags[0]}</strong></button>
          <button type="button" onClick={() => jump('cpd-sec-menu')}><span>📋</span><small>{p.menuTitle}</small><strong>See prices</strong></button>
          <button type="button" className={`cpd-dog-${p.dog}`} onClick={() => jump('cpd-sec-dog')}><span>🐾</span><small>Dogs</small><strong>{['Not allowed', 'Outside only', 'Welcome'][p.dog]}</strong></button>
        </div>

        <div className="cpd-why">
          <strong>Why you'll love it</strong>
          <p>{p.why}</p>
        </div>
        <p className="cpd-blurb">{v.blurb}</p>

        <section id="cpd-sec-vibe" className="cpd-sec">
          <h2>The vibe</h2>
          <VibeTags v={v} />
          <p className="cpd-blurb">{p.vibe}</p>
          {METERS.map(([label, lo, hi], i) => (
            <div key={label} className="cpd-meter">
              <span className="cpd-meter-label">{label}</span>
              <small>{lo}</small>
              <div className="cpd-meter-bar">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= p.meters[i] ? 'is-on' : ''} />)}</div>
              <small>{hi}</small>
            </div>
          ))}
        </section>

        <section id="cpd-sec-menu" className="cpd-sec">
          <h2>{p.menuTitle}</h2>
          <div className="cpd-musttry">
            <Photo id={p.photos[1]} alt={p.menu[0][0]} />
            <div><small>Most popular</small><strong>{p.menu[0][0]}</strong><span>{priceText(p.menu[0][1])}</span></div>
          </div>
          <ul className="cpd-menu">
            {p.menu.slice(1, fullMenu ? undefined : 3).map(([item, price]) => (
              <li key={item}><span>{item}</span><strong>{priceText(price)}</strong></li>
            ))}
          </ul>
          {p.menu.length > 3 && (
            <button type="button" className="cpd-link" onClick={() => setFullMenu(!fullMenu)}>{fullMenu ? 'Show less' : 'See full list'}</button>
          )}
        </section>

        <section id="cpd-sec-dog" className="cpd-sec">
          <h2>Bringing a dog?</h2>
          <div className={`cpd-dogbox cpd-dog-${p.dog}`}>
            {p.dog === 2 ? <Photo id={v.category === 'dog' ? p.photos[0] : 'treats'} alt="Dog at the venue" /> : <span className="cpd-dogbox-icon">🐾</span>}
            <div><strong>{dog.title}</strong><p>{dog.text}</p></div>
          </div>
        </section>

        <section className="cpd-sec">
          <h2>Good to know</h2>
          <dl className="cpd-meta">
            <div><dt><Icon name="clock" size={13} /> Opening hours</dt><dd>{v.hours}</dd></div>
            <div><dt><Icon name="timer" size={13} /> Time needed</dt><dd>{durationText(v.duration)}</dd></div>
            <div><dt><Icon name="shirt" size={13} /> Dress code</dt><dd>{v.dress}</dd></div>
            <div><dt><Icon name="tag" size={13} /> Typical spend</dt><dd>~£{v.cost} per person</dd></div>
          </dl>
          {v.offer && <p className="cpd-detail-offer">10% off with the Date Night Special when you book through your plan.</p>}
        </section>
      </div>

      <div className="cpd-sticky">
        <button type="button" className={inPlan ? 'cpd-secondary' : 'cpd-review'} onClick={onAction}>{actionLabel}</button>
      </div>
    </div>
  );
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

function PlanReady({ start, stops, date, time, mode, onEdit, onOpen }: {
  onOpen: (id: number) => void; start: Start; stops: Venue[]; date: string; time: TimeOfDay; mode: TravelMode; onEdit: () => void;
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
      <TopBar title="Your date plan" onBack={onEdit} />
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
              <button type="button" className="cpd-stop-open" onClick={() => onOpen(v.id)}>
                <Photo id={PROFILES[v.profile].photos[0]} alt={v.name} />
                <span className="cpd-grow">
                  <span className="cpd-stop-badge">Stop {i + 1}</span>
                  <strong className="cpd-stop-name">{v.name}</strong>
                  <span className="cpd-muted">{v.area} · {catOf(v.category).short}</span>
                  <span className="cpd-link">View details ›</span>
                </span>
              </button>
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

// Pass onBack to control where the back button goes from the main planner screen.
export default function CouplePlanDate({ onBack }: { onBack?: () => void } = {}) {
  const [detailId, setDetailId] = useState<number | null>(null);
  const [toast, setToast] = useState('');
  const scrollBack = useRef(0);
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
  const openDetail = (id: number) => { scrollBack.current = window.scrollY; setDetailId(id); window.scrollTo(0, 0); };
  const closeDetail = () => {
    setDetailId(null);
    requestAnimationFrame(() => window.scrollTo(0, scrollBack.current));
  };
  const pickOnMap = (v: Venue) => openDetail(v.id);
  const closeList = () => { setCategory(null); setSaved(null); setSwapId(null); };
  const goBack = () => {
    if (saved || category) { closeList(); window.scrollTo(0, 0); }
    else if (onBack) onBack();
    else if (window.history.length > 1) window.history.back();
    else { setToast('This goes back to the previous page in your app.'); setTimeout(() => setToast(''), 2500); }
  };
  const saveFor = (id: number) => (
    <SaveButtons fav={favourites.includes(id)} wish={wishlist.includes(id)}
      onFav={() => setFavourites(flip(favourites, id))} onWish={() => setWishlist(flip(wishlist, id))} />
  );

  const detail = VENUES.find((v) => v.id === detailId);
  if (detail) {
    const inPlan = selected.includes(detail.id);
    return (
      <VenueDetail key={detail.id} v={detail} from={start} mode={mode} inPlan={inPlan} save={saveFor(detail.id)} onBack={closeDetail}
        actionLabel={inPlan ? (confirmed ? 'Back to your plan' : 'Remove from plan') : swapId !== null ? 'Swap in this venue' : '+ Add to plan'}
        onAction={() => {
          if (!inPlan) add(detail.id);
          else if (!confirmed) remove(detail.id);
          closeDetail();
        }} />
    );
  }

  if (confirmed && stops.length > 0) {
    return <PlanReady start={start} stops={stops} date={date} time={time} mode={mode} onEdit={() => goTo(false)} onOpen={openDetail} />;
  }

  const swapping = stops.find((s) => s.id === swapId);
  const showList = Boolean(saved || category);

  return (
    <div className="cpd">
      <TopBar title="Plan a date" onBack={goBack} />
      {toast && <div className="cpd-toast" role="status">{toast}</div>}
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
                      <button type="button" onClick={() => openDetail(v.id)}>Details</button>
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
              <button type="button" className="cpd-chip" onClick={closeList}>All categories</button>
            </div>
            {shown.map((v) => {
              const c = catOf(v.category);
              const p = PROFILES[v.profile];
              return (
                <article key={v.id} className="cpd-venue" style={{ '--tint': c.tint, '--ink': c.ink } as CSSProperties}>
                  <div className="cpd-venue-art">
                    <button type="button" className="cpd-collage" aria-label={`View ${v.name}`} onClick={() => openDetail(v.id)}>
                      {p.photos.map((id) => <Photo key={id} id={id} alt="" />)}
                    </button>
                    {v.offer && <em>10% off date night</em>}
                    {saveFor(v.id)}
                  </div>
                  <div className="cpd-venue-body">
                    <div className="cpd-venue-open" role="button" tabIndex={0} onClick={() => openDetail(v.id)}
                      onKeyDown={(e) => { if (e.key === 'Enter') openDetail(v.id); }}>
                      <h3>{v.name}</h3>
                      <p className="cpd-muted">{v.area}{saved ? ` · ${c.short}` : ''}</p>
                      <Facts v={v} mode={mode} from={start} />
                      <div className="cpd-cardtags"><VibeTags v={v} max={2} /><DogBadge level={p.dog} /></div>
                      <p className="cpd-blurb">{p.why}</p>
                      <p className="cpd-try"><span>Popular:</span> {p.menu[0][0]} · {priceText(p.menu[0][1])}</p>
                    </div>
                    <div className="cpd-card-actions">
                      <button type="button" className="cpd-more-info" onClick={() => openDetail(v.id)}>Menu & info</button>
                      <button type="button" className="cpd-add" onClick={() => add(v.id)}>
                        {swapping ? 'Swap in' : '+ Add to plan'}
                      </button>
                    </div>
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
