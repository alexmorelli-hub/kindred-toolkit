import { memo, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties, PointerEvent, ReactNode } from 'react';

import './CoupleRoaming.css';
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

const TIERS: { id: Tier; lo: number; hi: number; symbol: string }[] = [
  { id: 'A', lo: 8, hi: 28, symbol: '£' },
  { id: 'B', lo: 28, hi: 55, symbol: '££' },
  { id: 'C', lo: 55, hi: 90, symbol: '£££' },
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
  {"photos":["roof","cocktail","champ"],"tags":["Glamorous","Scenic","Sleek"],"vibe":"Panoramic skyline views, plush seating and chilled deep house.","meters":[3,3,2],"why":"One of the best night views in the city, drink in hand.","menuTitle":"Drinks","menu":[["Signature cocktail","£20"],["Champagne cocktail","£24"],["Caviar blinis","£38"],["Oysters (6)","£28"]],"dog":0},
  {"photos":["roof","champ","fine"],"tags":["Opulent","Celebratory","Art deco"],"vibe":"Gold detailing, mirrored walls and a harpist at weekends.","meters":[2,2,3],"why":"A champagne flight with oysters is their signature date order.","menuTitle":"Drinks","menu":[["Champagne flight","£45"],["Glass of vintage","£26"],["Oysters (6)","£27"],["Afternoon fizz for two","£110"]],"dog":0},
  {"photos":["speak","whisky","fire"],"tags":["Sophisticated","Hushed","Club-like"],"vibe":"A library-style lounge with deep leather chairs and a roaring fire.","meters":[1,1,1],"why":"A guided tasting of rare whiskies you won't find elsewhere.","menuTitle":"Drinks","menu":[["Rare whisky flight","£55"],["Single malt dram","£18"],["Smoked cheese board","£20"],["Cheese pairing","£22"]],"dog":0},
  {"photos":["arcade","beer","gelato"],"tags":["Retro","Playful","Energetic"],"vibe":"Neon glow, chiptune soundtracks and friendly competition.","meters":[5,5,2],"why":"Settle who pays for dinner with a best-of-three.","menuTitle":"Prices","menu":[["Unlimited play (1 hr)","£15"],["Game tokens (20)","£10"],["Slushie","£5"],["Arcade nachos","£7"]],"dog":0},
  {"photos":["golf","cocktail","mezze"],"tags":["Playful","Colourful","Quirky"],"vibe":"Themed holes, bright lights and pop music. Lots of laughing.","meters":[4,4,4],"why":"Eighteen holes with surprises, and the loser buys the drinks.","menuTitle":"Prices","menu":[["18 holes","£14"],["9 holes","£10"],["Cocktail","£11"],["Sharing pizza","£15"]],"dog":0},
  {"photos":["garden","latte","picnic"],"tags":["Peaceful","Romantic","Scenic"],"vibe":"Quiet lantern-lit paths, birdsong by day and a soft glow after dark.","meters":[1,1,3],"why":"A calm, low-pressure way to get to know each other.","menuTitle":"Tickets & treats","menu":[["Garden entry","£10"],["Lantern trail","£14"],["Hot chocolate","£4"],["Pastry","£4"]],"dog":2},
  {"photos":["escape","cocktail","darts"],"tags":["Thrilling","Immersive","Teamwork"],"vibe":"Detailed film-quality sets and a ticking clock. Just the two of you.","meters":[4,2,1],"why":"Rooms built for two players, so you'll find out how you work as a team.","menuTitle":"Prices","menu":[["60-min room for two","£64"],["Mystery room","£32"],["Heist room","£35"],["Post-game drink","£8"]],"dog":0},
  {"photos":["darts","cocktail","bowl"],"tags":["Social","Competitive","Upbeat"],"vibe":"Private booths, auto-scoring games and a feel-good playlist.","meters":[4,4,3],"why":"Games are beginner-friendly and drinks come to your booth.","menuTitle":"Prices","menu":[["Darts booth (1 hr)","£30"],["Shuffleboard (1 hr)","£28"],["Cocktail jug","£26"],["Wings platter","£16"]],"dog":0},
  {"photos":["bowl","beer","cocktail"],"tags":["Retro","Fun","Lively"],"vibe":"Glossy lanes, disco lights and booth service.","meters":[4,4,2],"why":"Reserve a lane and order food without leaving your seat.","menuTitle":"Prices","menu":[["Two games","£24"],["Lane hire (1 hr)","£45"],["Burger & fries","£16"],["Milkshake","£7"]],"dog":0},
  {"photos":["boat","champ","fine"],"tags":["Romantic","Scenic","Exclusive"],"vibe":"A private boat gliding past the lit-up landmarks with a gentle soundtrack.","meters":[2,1,2],"why":"See the city's landmarks lit up from the water, with the boat to yourselves.","menuTitle":"Packages","menu":[["Private cruise (90 min)","£80"],["Champagne on board","£25"],["Canapé selection","£22"],["Sunset upgrade","£15"]],"dog":1},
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
const LONDON_VENUES: Venue[] = ROWS.map(([id, name, category, tier, area, lat, lng, emoji, blurb, rating, cost, hours, duration, dress, offer, profile]) =>
  ({ id, name, category, tier, area, lat, lng, emoji, blurb, rating, cost, hours, duration, dress, offer, profile }));

type Template = { profile: number; name: string; category: CategoryId; tier: Tier; blurb: string; suffix: string };
const TEMPLATES: Template[] = [
  {"profile":0,"name":"Lantern Noodle Bar","category":"dining","tier":"A","blurb":"Hand-pulled noodles and shared small plates at a busy counter.","suffix":"Noodle Bar"},
  {"profile":1,"name":"Olive & Ember","category":"dining","tier":"A","blurb":"Wood-fired flatbreads and mezze in a candlelit corner spot.","suffix":"Grill"},
  {"profile":2,"name":"The Corner Trattoria","category":"dining","tier":"A","blurb":"Fresh pasta made daily, served family style.","suffix":"Trattoria"},
  {"profile":3,"name":"Saffron House","category":"dining","tier":"B","blurb":"Modern Indian cooking with a menu built for sharing.","suffix":"Spice Kitchen"},
  {"profile":4,"name":"Marlowe Brasserie","category":"dining","tier":"B","blurb":"Classic French dishes and a long list of wines by the glass.","suffix":"Brasserie"},
  {"profile":5,"name":"Kumo Izakaya","category":"dining","tier":"B","blurb":"Charcoal skewers and sashimi in a low-lit Japanese tavern.","suffix":"Izakaya"},
  {"profile":6,"name":"The Gilded Oak","category":"dining","tier":"C","blurb":"Dry-aged steaks in a grand room with live piano.","suffix":"Steakhouse"},
  {"profile":7,"name":"Aurelia","category":"dining","tier":"C","blurb":"Seven-course seasonal tasting menu with matched pairings.","suffix":"Table"},
  {"profile":8,"name":"Skyline Terrace","category":"dining","tier":"C","blurb":"Rooftop dining with views across the city.","suffix":"Sky Terrace"},
  {"profile":9,"name":"The Fox & Fiddle","category":"bars","tier":"A","blurb":"Cosy corner pub with a fireplace and cask ales.","suffix":"Arms"},
  {"profile":10,"name":"The Old Cooper","category":"bars","tier":"A","blurb":"Historic riverside pub with low beams and quiet snugs.","suffix":"Tavern"},
  {"profile":11,"name":"Taproom 42","category":"bars","tier":"A","blurb":"Rotating craft beers and a heated courtyard.","suffix":"Taproom"},
  {"profile":12,"name":"Velvet Hour","category":"bars","tier":"B","blurb":"Speakeasy cocktail bar hidden behind a bookshop door.","suffix":"Cocktail Room"},
  {"profile":13,"name":"Cork & Barrel","category":"bars","tier":"B","blurb":"Natural wine bar with cheese boards and jazz on vinyl.","suffix":"Wine Cellar"},
  {"profile":14,"name":"The Brass Monkey","category":"bars","tier":"B","blurb":"Lively bar with DJs from early evening.","suffix":"Social"},
  {"profile":15,"name":"Meridian Lounge","category":"bars","tier":"C","blurb":"High-floor cocktail lounge overlooking the Thames.","suffix":"Sky Lounge"},
  {"profile":16,"name":"The Champagne Parlour","category":"bars","tier":"C","blurb":"Champagne flights and oysters in an art deco room.","suffix":"Champagne Bar"},
  {"profile":17,"name":"Smoked Oak Society","category":"bars","tier":"C","blurb":"Whisky and rare spirits tastings led by the bar team.","suffix":"Whisky Library"},
  {"profile":18,"name":"Pixel Arcade","category":"activity","tier":"A","blurb":"Retro arcade games and a two-player high score board.","suffix":"Arcade"},
  {"profile":19,"name":"Riverside Mini Golf","category":"activity","tier":"A","blurb":"Eighteen themed holes with a friendly rivalry guaranteed.","suffix":"Mini Golf"},
  {"profile":20,"name":"Willow Gardens","category":"activity","tier":"A","blurb":"Lantern-lit garden paths for an easy stroll.","suffix":"Gardens"},
  {"profile":21,"name":"Lock & Key Rooms","category":"activity","tier":"B","blurb":"Themed escape rooms designed for two players.","suffix":"Escape Rooms"},
  {"profile":22,"name":"Bullseye Social","category":"activity","tier":"B","blurb":"Interactive darts and shuffleboard in private booths.","suffix":"Darts Club"},
  {"profile":23,"name":"Strike Lanes","category":"activity","tier":"B","blurb":"Boutique bowling with booth service.","suffix":"Lanes"},
  {"profile":24,"name":"Harbour Lights Cruise","category":"activity","tier":"C","blurb":"Private evening boat cruise with city views.","suffix":"River Cruises"},
  {"profile":25,"name":"Apex Sim Racing","category":"activity","tier":"C","blurb":"Race each other in full-motion driving simulators.","suffix":"Sim Racing"},
  {"profile":26,"name":"Glasshouse Spa","category":"activity","tier":"C","blurb":"Couples' thermal spa session with pool and sauna.","suffix":"Spa"},
  {"profile":27,"name":"Paws & Pours","category":"dog","tier":"A","blurb":"Dog-friendly café with treats at the counter.","suffix":"Paw Café"},
  {"profile":28,"name":"The Wagging Tail","category":"dog","tier":"A","blurb":"Pub garden with water bowls and blankets for dogs.","suffix":"Hound Inn"},
  {"profile":29,"name":"Meadow Walk Park","category":"dog","tier":"A","blurb":"Wide lawns and a fenced run for off-lead time.","suffix":"Dog Meadow"},
  {"profile":30,"name":"Hound & Hearth","category":"dog","tier":"B","blurb":"Gastropub that welcomes dogs at every table.","suffix":"Hound & Hearth"},
  {"profile":31,"name":"Barkside Kitchen","category":"dog","tier":"B","blurb":"Relaxed bistro with a dedicated menu for dogs.","suffix":"Bark Kitchen"},
  {"profile":32,"name":"Canine Social Club","category":"dog","tier":"B","blurb":"Indoor play area for dogs and a bar for owners.","suffix":"Dog Club"},
  {"profile":33,"name":"The Kennel Clubhouse","category":"dog","tier":"C","blurb":"Members-style lounge with dog sitters on hand.","suffix":"Kennel Club"},
  {"profile":34,"name":"Fernwood Terrace","category":"dog","tier":"C","blurb":"Heated garden terrace dining with dog butlers.","suffix":"Garden Terrace"},
  {"profile":35,"name":"River Run Picnic","category":"dog","tier":"C","blurb":"Catered luxury picnic by the river for you and your dog.","suffix":"Picnics"},
  {"profile":36,"name":"Steam & Stone","category":"sober","tier":"A","blurb":"Speciality coffee roastery with board games on the shelf.","suffix":"Coffee House"},
  {"profile":37,"name":"Juniper Zero","category":"sober","tier":"A","blurb":"Alcohol-free bar serving botanical mocktails.","suffix":"Zero Bar"},
  {"profile":38,"name":"Scoop Social","category":"sober","tier":"A","blurb":"Small-batch ice cream parlour open late.","suffix":"Gelato"},
  {"profile":39,"name":"Lotus Tea House","category":"sober","tier":"B","blurb":"Guided tea tasting in a calm, plant-filled room.","suffix":"Tea House"},
  {"profile":40,"name":"Clear Skies","category":"sober","tier":"B","blurb":"Zero-proof cocktail bar with a seasonal menu.","suffix":"Sober Bar"},
  {"profile":41,"name":"Cocoa Atelier","category":"sober","tier":"B","blurb":"Chocolate and dessert pairing flights.","suffix":"Chocolatier"},
  {"profile":42,"name":"Still Water Table","category":"sober","tier":"C","blurb":"Plant-led tasting menu with non-alcoholic pairings.","suffix":"Green Table"},
  {"profile":43,"name":"The Orangery Tea","category":"sober","tier":"C","blurb":"Evening high tea under a glass roof.","suffix":"Orangery"},
  {"profile":44,"name":"Serene Bathhouse","category":"sober","tier":"C","blurb":"Private thermal suite and sound bath for two.","suffix":"Bathhouse"},
  {"profile":45,"name":"Northbank Gallery","category":"culture","tier":"A","blurb":"Contemporary art gallery with late openings.","suffix":"Gallery"},
  {"profile":46,"name":"The Little Picture House","category":"culture","tier":"A","blurb":"Independent cinema showing classic films.","suffix":"Cinema"},
  {"profile":47,"name":"Page & Quill","category":"culture","tier":"A","blurb":"Late-night bookshop with readings and talks.","suffix":"Books"},
  {"profile":48,"name":"Clay Together","category":"culture","tier":"B","blurb":"Wheel-throwing pottery class for beginners.","suffix":"Pottery"},
  {"profile":49,"name":"Basement Jazz Room","category":"culture","tier":"B","blurb":"Intimate live jazz in a vaulted cellar.","suffix":"Jazz Club"},
  {"profile":50,"name":"Laugh Track","category":"culture","tier":"B","blurb":"Stand-up comedy club with front-row tables.","suffix":"Comedy Club"},
  {"profile":51,"name":"Grand Lyric Theatre","category":"culture","tier":"C","blurb":"A hit musical with premium stalls seats.","suffix":"Theatre"},
  {"profile":52,"name":"Candlelight Strings","category":"culture","tier":"C","blurb":"Classical concert in a candlelit hall.","suffix":"Concert Hall"},
  {"profile":53,"name":"Atelier No. 9","category":"culture","tier":"C","blurb":"Private painting class with a working artist.","suffix":"Atelier"}
];
const NAME_PREFIX = ["Copper","Juniper","Little","Gilded","Hidden","Velvet","Amber","Indigo","Wild","Scarlet","Silver","Crooked","Golden","Ivy","Marble","Orchard","Sable","Coral","Linden","Harbour"];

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
const LONDON_PLACES: Place[] = ([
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

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u2019']/g, '').trim();

function searchPlaces(q: string): Place[] {
  const s = norm(q);
  if (!s) return W.featured;
  const score = (p: Place) => {
    const n = norm(p.name), d = norm(p.detail);
    if (n.startsWith(s)) return 0;
    if (n.includes(s)) return 1;
    if (d.split(' ').some((w) => w.startsWith(s)) || (d.split(' ').pop()!.length > 1 && s.startsWith(d.split(' ').pop() as string))) return 2;
    return 9;
  };
  return W.places.filter((p) => score(p) < 9).sort((a, b) => score(a) - score(b)).slice(0, 6);
}

function nearestName(pt: LatLng) {
  let best = W.places[0];
  for (const p of W.places) if (metres(p, pt) < metres(best, pt)) best = p;
  return metres(best, pt) < 150 ? best.name : `Near ${best.name}`;
}

/* ------------------------------------------------------------------ */
/* Destinations. Add countries and cities here.                        */
/* view = [lng, lat, span in degrees] used when zooming to a country.  */
/* water: 'ew' river east-west, 'ns' river north-south,                */
/*        'N' | 'S' | 'E' | 'W' coast on that side, '' none.           */
/* ------------------------------------------------------------------ */

type City = { name: string; lat: number; lng: number; tag: string; water: string; areas: string[] };
type Country = { id: string; name: string; flag: string; view: [number, number, number]; cur: string; rate: number; cities: City[] };

const city = (name: string, lat: number, lng: number, tag: string, water: string, areas: string): City =>
  ({ name, lat, lng, tag, water, areas: areas.split(', ') });

const COUNTRIES: Country[] = [
  { id: 'United Kingdom', name: 'United Kingdom', flag: '🇬🇧', view: [-2.5, 54.3, 11], cur: '£', rate: 1, cities: [
    city('London', 51.5074, -0.1278, 'Theatres, markets and riverside pubs', 'ew', 'Soho'),
    city('Edinburgh', 55.9533, -3.1883, 'Castle views and cosy closes', '', 'Old Town, New Town, Stockbridge, Leith, Grassmarket, Dean Village, Bruntsfield'),
    city('Manchester', 53.4808, -2.2426, 'Live music and industrial cool', 'ew', 'Northern Quarter, Ancoats, Spinningfields, Deansgate, Castlefield, Chorlton, Salford'),
    city('Bath', 51.3811, -2.359, 'Georgian streets and thermal spas', 'ew', 'Abbey Green, Walcot, Lansdown, Widcombe, Bathwick, Oldfield Park, Bear Flat'),
  ] },
  { id: 'France', name: 'France', flag: '🇫🇷', view: [2.3, 46.5, 12], cur: '€', rate: 1.15, cities: [
    city('Paris', 48.8566, 2.3522, 'Cafés, galleries and the Seine', 'ew', 'Le Marais, Saint-Germain, Montmartre, Latin Quarter, Canal Saint-Martin, Bastille, Belleville'),
    city('Lyon', 45.764, 4.8357, 'France’s food capital', 'ns', 'Presqu’île, Vieux Lyon, Croix-Rousse, Confluence, Part-Dieu, Guillotière, Fourvière'),
    city('Nice', 43.7102, 7.262, 'Riviera sun and seafront strolls', 'S', 'Vieux Nice, Carré d’Or, Le Port, Cimiez, Libération, Musiciens, Mont Boron'),
    city('Bordeaux', 44.8378, -0.5792, 'Wine bars and grand squares', 'ns', 'Saint-Pierre, Chartrons, Saint-Michel, Triangle d’Or, Bastide, Bacalan, Victoire'),
  ] },
  { id: 'Italy', name: 'Italy', flag: '🇮🇹', view: [12.5, 42, 12], cur: '€', rate: 1.15, cities: [
    city('Rome', 41.9028, 12.4964, 'Ancient ruins and long dinners', 'ns', 'Centro Storico, Monti, Trastevere, Prati, Testaccio, Campo de’ Fiori, San Lorenzo'),
    city('Florence', 43.7696, 11.2558, 'Renaissance art on every corner', 'ew', 'Duomo, Santa Croce, Oltrarno, Santo Spirito, San Lorenzo, San Niccolò, Santa Maria Novella'),
    city('Milan', 45.4642, 9.19, 'Design, fashion and aperitivo', '', 'Brera, Duomo, Navigli, Isola, Porta Venezia, Tortona, Porta Romana'),
    city('Venice', 45.4408, 12.3155, 'Canals and hidden courtyards', 'S', 'San Marco, Cannaregio, Dorsoduro, Castello, San Polo, Santa Croce, Rialto'),
  ] },
  { id: 'Spain', name: 'Spain', flag: '🇪🇸', view: [-3.7, 40.2, 12], cur: '€', rate: 1.15, cities: [
    city('Barcelona', 41.3874, 2.1686, 'Beaches, Gaudí and tapas', 'S', 'El Born, Gothic Quarter, Eixample, Gràcia, El Raval, Barceloneta, Sant Antoni'),
    city('Madrid', 40.4168, -3.7038, 'Late nights and world-class art', '', 'Sol, Malasaña, La Latina, Chueca, Salamanca, Lavapiés, Retiro'),
    city('Seville', 37.3891, -5.9845, 'Flamenco and orange-tree plazas', 'ns', 'Santa Cruz, Triana, Alfalfa, Alameda, Macarena, El Arenal, Nervión'),
    city('Valencia', 39.4699, -0.3763, 'Paella and futuristic architecture', 'ew', 'El Carmen, Ruzafa, Ciutat Vella, Eixample, Benimaclet, Cabanyal, Gran Vía'),
  ] },
  { id: 'Portugal', name: 'Portugal', flag: '🇵🇹', view: [-8, 39.6, 7], cur: '€', rate: 1.15, cities: [
    city('Lisbon', 38.7223, -9.1393, 'Tiled hills and fado bars', 'S', 'Baixa, Alfama, Chiado, Bairro Alto, Príncipe Real, Graça, Cais do Sodré'),
    city('Porto', 41.1579, -8.6291, 'Port cellars above the Douro', 'ew', 'Ribeira, Baixa, Cedofeita, Miragaia, Bonfim, Gaia, Boavista'),
    city('Faro', 37.0194, -7.9304, 'Lagoon islands in the Algarve', 'S', 'Cidade Velha, Baixa, Marina, Alto Rodes, Montenegro, São Luís, Penha'),
  ] },
  { id: 'Germany', name: 'Germany', flag: '🇩🇪', view: [10.4, 51.1, 10], cur: '€', rate: 1.15, cities: [
    city('Berlin', 52.52, 13.405, 'Nightlife, history and street food', 'ew', 'Mitte, Kreuzberg, Prenzlauer Berg, Neukölln, Friedrichshain, Charlottenburg, Schöneberg'),
    city('Munich', 48.1351, 11.582, 'Beer gardens and Alpine day trips', 'ns', 'Altstadt, Glockenbach, Schwabing, Maxvorstadt, Haidhausen, Au, Isarvorstadt'),
    city('Hamburg', 53.5511, 9.9937, 'Harbour life and live music', 'ew', 'Altstadt, St. Pauli, Sternschanze, HafenCity, Altona, St. Georg, Eimsbüttel'),
  ] },
  { id: 'Netherlands', name: 'Netherlands', flag: '🇳🇱', view: [5.3, 52.2, 5], cur: '€', rate: 1.15, cities: [
    city('Amsterdam', 52.3676, 4.9041, 'Canals, bikes and museums', 'ew', 'Jordaan, De Pijp, Centrum, Oud-West, Plantage, Noord, Museum Quarter'),
    city('Rotterdam', 51.9244, 4.4777, 'Bold architecture on the water', 'ew', 'Centrum, Kop van Zuid, Delfshaven, Kralingen, Katendrecht, Oude Noorden, Witte de With'),
    city('Utrecht', 52.0907, 5.1214, 'Wharf-side cafés and canals', 'ns', 'Binnenstad, Wittevrouwen, Lombok, Oudwijk, Tuinwijk, Oog in Al, Zuilen'),
  ] },
  { id: 'Greece', name: 'Greece', flag: '🇬🇷', view: [23.5, 38.5, 9], cur: '€', rate: 1.15, cities: [
    city('Athens', 37.9838, 23.7275, 'Rooftops facing the Acropolis', '', 'Plaka, Monastiraki, Psyrri, Koukaki, Kolonaki, Pangrati, Exarchia'),
    city('Thessaloniki', 40.6401, 22.9444, 'Seaside promenade and meze', 'W', 'Ladadika, Aristotelous, Ano Poli, Valaoritou, Rotonda, Kalamaria, Toumba'),
    city('Chania', 35.5138, 24.018, 'Venetian harbour in Crete', 'N', 'Old Town, Splantzia, Topanas, Nea Chora, Koum Kapi, Halepa, Evraiki'),
  ] },
  { id: 'United States of America', name: 'United States', flag: '🇺🇸', view: [-97, 38.5, 50], cur: '$', rate: 1.3, cities: [
    city('New York', 40.7128, -74.006, 'Skyline views and endless food', 'W', 'West Village, SoHo, Lower East Side, Chelsea, East Village, Midtown, Tribeca'),
    city('Los Angeles', 34.0522, -118.2437, 'Sunshine, studios and tacos', '', 'Downtown, Silver Lake, Echo Park, Arts District, Los Feliz, Koreatown, Highland Park'),
    city('San Francisco', 37.7749, -122.4194, 'Hills, fog and bay views', 'E', 'Mission, Hayes Valley, North Beach, SoMa, Castro, Marina, Haight-Ashbury'),
    city('Chicago', 41.8781, -87.6298, 'Jazz, deep dish and the lakefront', 'E', 'The Loop, River North, West Loop, Wicker Park, Lincoln Park, Gold Coast, Pilsen'),
    city('Miami', 25.7617, -80.1918, 'Art deco and Latin flavours', 'E', 'Brickell, Wynwood, Downtown, Little Havana, Design District, Edgewater, Coconut Grove'),
  ] },
  { id: 'Mexico', name: 'Mexico', flag: '🇲🇽', view: [-102, 23.5, 28], cur: 'MX$', rate: 24, cities: [
    city('Mexico City', 19.4326, -99.1332, 'Street tacos and leafy barrios', '', 'Roma Norte, Condesa, Centro Histórico, Juárez, Polanco, Coyoacán, San Rafael'),
    city('Oaxaca', 17.0732, -96.7266, 'Mole, mezcal and markets', '', 'Centro, Jalatlaco, Xochimilco, Reforma, El Llano, Santo Domingo, La Noria'),
    city('Guadalajara', 20.6597, -103.3496, 'Mariachi and tequila country', '', 'Americana, Centro, Lafayette, Providencia, Chapalita, Moderna, Santa Tere'),
  ] },
  { id: 'Brazil', name: 'Brazil', flag: '🇧🇷', view: [-52, -14, 40], cur: 'R$', rate: 7, cities: [
    city('Rio de Janeiro', -22.9068, -43.1729, 'Beaches beneath the mountains', 'S', 'Ipanema, Copacabana, Leblon, Botafogo, Santa Teresa, Lapa, Flamengo'),
    city('São Paulo', -23.5505, -46.6333, 'Huge food and art scene', '', 'Vila Madalena, Pinheiros, Jardins, Paulista, Liberdade, Itaim Bibi, Centro'),
    city('Salvador', -12.9777, -38.5016, 'Music and Afro-Brazilian culture', 'W', 'Pelourinho, Barra, Rio Vermelho, Santo Antônio, Comércio, Ondina, Graça'),
  ] },
  { id: 'United Arab Emirates', name: 'United Arab Emirates', flag: '🇦🇪', view: [54.3, 24.2, 6], cur: 'AED ', rate: 4.7, cities: [
    city('Dubai', 25.2048, 55.2708, 'Skyscrapers and desert escapes', 'W', 'Downtown, DIFC, Business Bay, City Walk, Al Satwa, Jumeirah, Za’abeel'),
    city('Abu Dhabi', 24.4539, 54.3773, 'Grand mosques and island museums', 'W', 'Corniche, Al Markaziyah, Al Bateen, Al Zahiyah, Al Reem, Al Khalidiyah, Tourist Club'),
  ] },
  { id: 'Thailand', name: 'Thailand', flag: '🇹🇭', view: [101, 13.5, 15], cur: '฿', rate: 44, cities: [
    city('Bangkok', 13.7563, 100.5018, 'Temples, night markets and rooftops', 'ns', 'Sukhumvit, Silom, Thonglor, Ari, Chinatown, Old Town, Sathorn'),
    city('Chiang Mai', 18.7883, 98.9853, 'Old city temples and mountain air', 'ns', 'Old City, Nimman, Night Bazaar, Santitham, Riverside, Chang Phueak, Haiya'),
    city('Phuket', 7.8804, 98.3923, 'Island hopping and Sino shophouses', 'S', 'Old Town, Talat Yai, Talat Nuea, Saphan Hin, Sam Kong, Koh Sire, Rassada'),
  ] },
  { id: 'Japan', name: 'Japan', flag: '🇯🇵', view: [137.5, 36.5, 16], cur: '¥', rate: 190, cities: [
    city('Tokyo', 35.6762, 139.6503, 'Neon streets and tiny ramen bars', '', 'Shibuya, Shinjuku, Harajuku, Ginza, Nakameguro, Shimokitazawa, Ebisu'),
    city('Kyoto', 35.0116, 135.7681, 'Temples, tea houses and geisha lanes', 'ns', 'Gion, Pontocho, Kawaramachi, Higashiyama, Karasuma, Nishijin, Fushimi'),
    city('Osaka', 34.6937, 135.5023, 'Japan’s street food capital', 'ew', 'Namba, Dotonbori, Umeda, Shinsaibashi, Tenma, Nakazakicho, Shinsekai'),
    city('Sapporo', 43.0618, 141.3545, 'Snow festivals and miso ramen', 'ns', 'Odori, Susukino, Maruyama, Nakajima Park, Tanukikoji, Sapporo Station, Soen'),
  ] },
  { id: 'Australia', name: 'Australia', flag: '🇦🇺', view: [134, -26, 42], cur: 'A$', rate: 1.95, cities: [
    city('Sydney', -33.8688, 151.2093, 'Harbour views and surf beaches', 'N', 'The Rocks, Surry Hills, Darlinghurst, Newtown, Paddington, Bondi, Barangaroo'),
    city('Melbourne', -37.8136, 144.9631, 'Laneway coffee and live music', 'ew', 'CBD, Fitzroy, Carlton, Southbank, Collingwood, Richmond, St Kilda'),
    city('Brisbane', -27.4698, 153.0251, 'Riverside dining in the sun', 'ew', 'CBD, South Bank, Fortitude Valley, West End, New Farm, Kangaroo Point, Paddington'),
    city('Perth', -31.9505, 115.8605, 'Beaches and laid-back bars', 'ew', 'CBD, Northbridge, Leederville, Subiaco, Mount Lawley, South Perth, Victoria Park'),
  ] },
];

/* ------------------------------------------------------------------ */
/* Map                                                                 */
/* To use a real map later, replace <CityMap /> with a Google Maps,  */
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

/* ------------------------------------------------------------------ */
/* Per-city mock data                                                  */
/* ------------------------------------------------------------------ */

type CityWorld = {
  city: City; country: Country; venues: Venue[]; places: Place[]; featured: Place[];
  start: Start; selected: number[]; favourites: number[]; wishlist: number[];
  roads: [number, number][][]; parks: [number, number][][]; water: string; coast: boolean;
  labels: [string, number, number][]; extras: [string, string, number, number][];
};

const seeded = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; };
};

// Every city's mock map shares one local coordinate frame.
const CX = 650, CY = 410;
const ll = (x: number, y: number): [number, number] => { const p = toLatLng(x, y); return [p.lng, p.lat]; };

function buildWorld(city: City, country: Country): CityWorld {
  if (city.name === 'London') {
    return {
      city, country, venues: LONDON_VENUES, places: LONDON_PLACES, featured: LONDON_PLACES.filter((_, i) => [0, 1, 12, 18, 23, 30, 41].includes(i)),
      start: LONDON_PLACES[0], selected: INITIAL_SELECTION, favourites: INITIAL_FAVOURITES, wishlist: INITIAL_WISHLIST,
      roads: MAIN_ROADS, parks: PARKS, water: path(THAMES), coast: false, labels: MAP_LABELS,
      extras: [['cpd-map-park', 'Hyde Park', -0.171, 51.509], ['cpd-map-park', "Regent's Park", -0.155, 51.529], ['cpd-map-river', 'River Thames', -0.1, 51.5092]],
    };
  }
  const rnd = seeded(city.name);
  const ph = rnd() * 6;
  const w = city.water;
  const coast = w.length === 1;
  const wave = (t: number) => Math.sin(t / 140 + ph) * 45 + Math.sin(t / 60 + ph * 2) * 12;
  // Signed distance (map units) from water; negative means in the sea.
  const shore = (x: number, y: number) => {
    if (w === 'ew') return Math.abs(y - (CY + 95 + wave(x))) - 14;
    if (w === 'ns') return Math.abs(x - (CX + 110 + wave(y))) - 14;
    if (w === 'S') return CY + 150 + wave(x) * 0.6 - y;
    if (w === 'N') return y - (CY - 150 + wave(x) * 0.6);
    if (w === 'E') return CX + 190 + wave(y) * 0.6 - x;
    if (w === 'W') return x - (CX - 190 + wave(y) * 0.6);
    return 999;
  };
  let water = '';
  const edge: [number, number][] = [];
  for (let t = -400; t <= 1700; t += 25) {
    if (w === 'ew') edge.push(ll(t, CY + 95 + wave(t)));
    if (w === 'ns') edge.push(ll(CX + 110 + wave(t), t));
    if (w === 'S') edge.push(ll(t, CY + 150 + wave(t) * 0.6));
    if (w === 'N') edge.push(ll(t, CY - 150 + wave(t) * 0.6));
    if (w === 'E') edge.push(ll(CX + 190 + wave(t) * 0.6, t));
    if (w === 'W') edge.push(ll(CX - 190 + wave(t) * 0.6, t));
  }
  if (w === 'S') edge.push(ll(1700, 1400), ll(-400, 1400));
  if (w === 'N') edge.push(ll(1700, -600), ll(-400, -600));
  if (w === 'E') edge.push(ll(1900, 1700), ll(1900, -400));
  if (w === 'W') edge.push(ll(-600, 1700), ll(-600, -400));
  if (edge.length) water = path(edge) + (coast ? 'Z' : '');

  const onLand = (x: number, y: number, gap: number): [number, number] => {
    for (let i = 0; i < 40 && shore(x, y) < gap; i++) {
      const opts: [number, number][] = [[x + 10, y], [x - 10, y], [x, y + 10], [x, y - 10]];
      [x, y] = opts.sort((a, b) => shore(b[0], b[1]) - shore(a[0], a[1]))[0];
    }
    return [x, y];
  };

  const hubs = city.areas.map((name, i) => {
    const a = ph + i * 2.4, d = i === 0 ? 0 : 110 + i * 32;
    const [x, y] = onLand(CX + Math.cos(a) * d * 1.25, clamp(CY + Math.sin(a) * d * 0.9, 90, 730), 45);
    return { name, x, y };
  });

  const roads: [number, number][][] = [];
  hubs.slice(1).forEach((h, i) => {
    const o = hubs[i % 2 === 0 ? 0 : Math.max(0, i - 1)];
    const mx = (o.x + h.x) / 2 + (rnd() - 0.5) * 40, my = (o.y + h.y) / 2 + (rnd() - 0.5) * 40;
    roads.push([ll(o.x, o.y), ll(mx, my), ll(h.x, h.y), ll(h.x + (h.x - mx) * 6, h.y + (h.y - my) * 6)]);
  });
  for (let i = 0; i < 4; i++) {
    const y = 120 + i * 190 + rnd() * 60, x = 200 + i * 300 + rnd() * 80;
    roads.push([ll(-100, y), ll(650, y + (rnd() - 0.5) * 120), ll(1400, y + (rnd() - 0.5) * 100)]);
    roads.push([ll(x, -100), ll(x + (rnd() - 0.5) * 120, 400), ll(x + (rnd() - 0.5) * 100, 950)]);
  }
  const parks: [number, number][][] = Array.from({ length: 9 }, (_, i) => {
    const h = hubs[i % hubs.length], r = i < 2 ? 45 : 14 + rnd() * 14;
    const [x, y] = onLand(h.x + (rnd() - 0.5) * 220, h.y + (rnd() - 0.5) * 180, r);
    return Array.from({ length: 7 }, (_, k) => ll(x + Math.cos(k * 0.9) * r * (0.8 + rnd() * 0.5), y + Math.sin(k * 0.9) * r * (0.7 + rnd() * 0.4)));
  });

  const venues: Venue[] = [];
  const used = new Set<string>();
  const add = (tpl: Template, h: (typeof hubs)[number], name: string) => {
    const a = rnd() * Math.PI * 2, d = 8 + rnd() * 40;
    const [x, y] = onLand(h.x + Math.cos(a) * d, h.y + Math.sin(a) * d, 8);
    const base = LONDON_VENUES[tpl.profile];
    used.add(name);
    venues.push({ ...base, ...toLatLng(x, y), id: venues.length + 1, name, area: h.name, blurb: tpl.blurb,
      rating: Math.round((4.2 + rnd() * 0.7) * 10) / 10, offer: rnd() < 0.6 });
  };
  hubs.forEach((h, i) => {
    for (const c of CATEGORIES) for (const t of TIERS) {
      const opts = TEMPLATES.filter((x) => x.category === c.id && x.tier === t.id);
      const n = i === 0 ? 2 : 1;
      const off = Math.floor(rnd() * 3);
      for (let k = 0; k < n; k++) {
        const tpl = opts[(off + k) % opts.length];
        let name = tpl.name;
        while (used.has(name)) name = `${NAME_PREFIX[Math.floor(rnd() * NAME_PREFIX.length)]} ${tpl.suffix}`;
        add(tpl, h, name);
      }
    }
  });
  const places: Place[] = hubs.map((h) => ({ name: h.name, detail: city.name, ...toLatLng(h.x, h.y) }));
  return {
    city, country, venues, places, featured: places, start: places[0], selected: [],
    favourites: [3, 14, 27, 45], wishlist: [8, 20, 33],
    roads, parks, water, coast, labels: places.map((p) => [p.name.toUpperCase(), p.lng, p.lat + 0.004]), extras: [],
  };
}

// The planner reads from the city that is currently open.
let W: CityWorld;
const worldCache = new Map<string, CityWorld>();
function openCity(city: City, country: Country) {
  const key = `${country.id}/${city.name}`;
  if (!worldCache.has(key)) worldCache.set(key, buildWorld(city, country));
  W = worldCache.get(key)!;
}

const money = (gbp: number) => {
  const { cur, rate } = W.country;
  let v = gbp * rate;
  if (rate !== 1) { const s = v >= 1000 ? 100 : v >= 200 ? 10 : v >= 50 ? 5 : 1; v = Math.max(s, Math.round(v / s) * s); }
  return cur + (Number.isInteger(v) ? v.toLocaleString('en-GB') : v.toFixed(2));
};

const BaseMap = memo(function BaseMap({ world }: { world: CityWorld }) {
  return (
    <g>
      <rect x="-600" y="-600" width={WORLD_W + 1200} height={WORLD_H + 1200} fill="#efeee9" />
      <path d={SIDE_STREETS} fill="none" stroke="#fff" strokeWidth="2.2" />
      {world.parks.map((p, i) => <path key={i} d={`${path(p)}Z`} fill="#c5e8c9" stroke="#c5e8c9" strokeWidth="5" strokeLinejoin="round" />)}
      {world.city.name === 'London' && <path d={path([[-0.176, 51.507], [-0.17, 51.505], [-0.162, 51.505]])} fill="none" stroke="#a5d3f5" strokeWidth="8" strokeLinecap="round" />}
      {world.water && !world.coast && <path d={world.water} fill="none" stroke="#9fd0f5" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" />}
      {world.roads.map((r, i) => <path key={`c${i}`} d={path(r)} fill="none" stroke="#d3d7df" strokeWidth="7" strokeLinejoin="round" />)}
      {world.roads.map((r, i) => <path key={`r${i}`} d={path(r)} fill="none" stroke={i < 2 || i === 4 ? '#fde9a8' : '#fff'} strokeWidth="5" strokeLinejoin="round" />)}
      {world.coast && <path d={world.water} fill="#9fd0f5" stroke="#f3e6c4" strokeWidth="6" />}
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
        {!q && <li className="cpd-search-hint">Type an area or landmark, or drag the pin.</li>}
        {results.map((p, i) => (
          <li key={p.name}>
            <button type="button" className={i === active ? 'is-active' : ''} onClick={() => onChoose(p)}>
              <Icon name="pin" size={14} /><span className="cpd-grow">{p.name}</span><small>{p.detail}</small>
            </button>
          </li>
        ))}
        {results.length === 0 && <li className="cpd-search-hint">No match in this mock map. Try “{W.places[1].name}”.</li>}
      </ul>
    </div>
  );
}

function CityMap({ start, stops, nearby = [], radius, onPick, onMoveStart, height = 280 }: MapProps) {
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
      <svg ref={svgRef} viewBox={`${vx} ${vy} ${view.w} ${vh}`} preserveAspectRatio="none" role="group" aria-label={`Map of ${W.city.name}`}>
        <BaseMap world={W} />
        {W.labels.map(([t, lng, lat]) => (
          <text key={t} transform={at(wx(lng), wy(lat))} className="cpd-map-label" textAnchor="middle">{t}</text>
        ))}
        {W.extras.map(([cls, txt, lng, lat]) => (
          <text key={txt} transform={at(wx(lng), wy(lat))} className={cls} textAnchor="middle">{txt}</text>
        ))}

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
      <span>{tierOf(v.tier).symbol} · ~{money(v.cost)}pp</span>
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
const priceText = (p: string) => (p === 'incl.' ? 'Included' : money(Number(p.slice(1))));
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
            <div><dt><Icon name="tag" size={13} /> Typical spend</dt><dd>~{money(v.cost)} per person</dd></div>
          </dl>
          {v.offer && <p className="cpd-detail-offer">10% off with the Roaming Special when you book through your plan.</p>}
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
      <TopBar title={`${W.city.name} plan`} onBack={onEdit} />
      <CityMap start={start} stops={stops} height={220} />
      <header className="cpd-ready">
        <h1>Your {W.city.name} Plan! 🎉</h1>
        <p>{longDate(date)} · {time.toLowerCase()}</p>
        <div className="cpd-ready-stats">
          <span>{stops.length} stop{stops.length === 1 ? '' : 's'}</span>
          <span>{clock(START_TIMES[time])}–{clock(finish)}</span>
          <span>~{money(total)} per person</span>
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
                <div><dt><Icon name="tag" size={13} /> Price</dt><dd>{tierOf(v.tier).symbol} (~{money(v.cost)}pp)</dd></div>
              </dl>
              {v.offer && (
                <div className="cpd-offer">
                  <button type="button" className="cpd-offer-btn" aria-expanded={openQr === v.id}
                    onClick={() => setOpenQr(openQr === v.id ? null : v.id)}>
                    <span className="cpd-offer-icon"><Icon name="qr" size={20} /></span>
                    <span className="cpd-grow">
                      <strong>10% Off - Roaming Special</strong>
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

function CityPlanner({ onBack, crumbs }: { onBack: () => void; crumbs: ReactNode }) {
  const [detailId, setDetailId] = useState<number | null>(null);
  const scrollBack = useRef(0);
  const [start, setStart] = useState<Start>(W.start);
  const [limit, setLimit] = useState(8);
  const [date, setDate] = useState('2027-01-01');
  const [time, setTime] = useState<TimeOfDay>('Evening');
  const [maxMins, setMaxMins] = useState(10);
  const [mode, setMode] = useState<TravelMode>('Walking');
  const [selected, setSelected] = useState<number[]>(W.selected);
  const [favourites, setFavourites] = useState<number[]>(W.favourites);
  const [wishlist, setWishlist] = useState<number[]>(W.wishlist);
  const [saved, setSaved] = useState<'fav' | 'wish' | null>(null);
  const [open, setOpen] = useState(false);
  const [inspect, setInspect] = useState<number | null>(null);
  const [swapId, setSwapId] = useState<number | null>(null);
  const [tier, setTier] = useState<Tier | null>(null);
  const [keysNote, setKeysNote] = useState(false);
  const [category, setCategory] = useState<CategoryId | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  const stops = selected.map((id) => W.venues.find((v) => v.id === id) as Venue);

  const available = useMemo(() => W.venues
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
    else onBack();
  };
  const saveFor = (id: number) => (
    <SaveButtons fav={favourites.includes(id)} wish={wishlist.includes(id)}
      onFav={() => setFavourites(flip(favourites, id))} onWish={() => setWishlist(flip(wishlist, id))} />
  );

  const detail = W.venues.find((v) => v.id === detailId);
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
      <TopBar title={W.city.name} onBack={goBack} />
      {crumbs}
      <CityMap start={start} stops={stops} nearby={shown} radius={radiusMetres(maxMins, mode)}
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
                  <strong>{t.id}</strong><span>{money(t.lo)}–{money(t.hi).replace(W.country.cur, '')}</span>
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
                    {v.offer && <em>10% off for roamers</em>}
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
          <button type="button" className="cpd-review" onClick={() => goTo(true)}>Review Plan</button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Globe                                                               */
/* ------------------------------------------------------------------ */

type Shape = { id: string; rings: number[][]; box: number[] };

const SHAPES: Shape[] = Object.entries(WORLD).map(([id, enc]) => {
  const box = [999, 999, -999, -999];
  const rings = enc.split('|').map((s) => {
    const d = s.split(',').map((n) => parseInt(n, 36));
    const r: number[] = [];
    let x = 0, y = 0;
    for (let i = 0; i < d.length; i += 2) {
      x += d[i]; y += d[i + 1];
      const lng = x / 10, lat = y / 10;
      r.push(lng, lat);
      box[0] = Math.min(box[0], lng); box[1] = Math.min(box[1], lat);
      box[2] = Math.max(box[2], lng); box[3] = Math.max(box[3], lat);
    }
    return r;
  });
  return { id, rings, box };
});

type Cam = { lng: number; lat: number; zoom: number };
const RAD = Math.PI / 180;
const wrap = (d: number) => ((((d + 180) % 360) + 360) % 360) - 180;
const zoomFor = (span: number) => 1 / (span * RAD * 0.62);
const countryCam = (c: Country): Cam => ({ lng: c.view[0], lat: c.view[1], zoom: zoomFor(c.view[2]) });

function inRing(r: number[], x: number, y: number) {
  let inside = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
    if ((r[i + 1] > y) !== (r[j + 1] > y) && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) inside = !inside;
  }
  return inside;
}

type Marker = { key: string; label: string; lat: number; lng: number };

function Globe({ from, target, highlight, markers, active, onMarker, onCountry, spin, entering }: {
  from: Cam; target: Cam; highlight: string | null; markers: Marker[]; active: string | null;
  onMarker: (key: string) => void; onCountry?: (id: string) => void; spin: boolean; entering: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const cam = useRef<Cam>({ ...from });
  const anim = useRef<{ from: Cam; to: Cam; t0: number; ms: number } | null>(null);
  const drag = useRef<{ x: number; y: number; cam: Cam; moved: boolean } | null>(null);
  const idle = useRef(spin);
  const hover = useRef<string | null>(null);
  const size = useRef({ w: 400, h: 400 });
  const props = useRef({ highlight, markers, active });
  props.current = { highlight, markers, active };
  const [pins, setPins] = useState<{ key: string; label: string; x: number; y: number }[]>([]);

  const radius = (c: Cam) => Math.min(size.current.w, size.current.h) * 0.44 * c.zoom;
  const project = (lng: number, lat: number) => {
    const c = cam.current, R = radius(c);
    const l = (lng - c.lng) * RAD, p = lat * RAD, p0 = c.lat * RAD;
    const cosc = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * Math.cos(p) * Math.cos(l);
    return { x: size.current.w / 2 + R * Math.cos(p) * Math.sin(l), y: size.current.h / 2 - R * (Math.cos(p0) * Math.sin(p) - Math.sin(p0) * Math.cos(p) * Math.cos(l)), v: cosc };
  };
  const unproject = (x: number, y: number) => {
    const c = cam.current, R = radius(c);
    const X = (x - size.current.w / 2) / R, Y = (size.current.h / 2 - y) / R;
    const rho = Math.hypot(X, Y);
    if (rho > 1) return null;
    if (rho === 0) return { lng: c.lng, lat: c.lat };
    const a = Math.asin(rho), p0 = c.lat * RAD;
    const lat = Math.asin(Math.cos(a) * Math.sin(p0) + (Y * Math.sin(a) * Math.cos(p0)) / rho);
    const lng = c.lng + Math.atan2(X * Math.sin(a), rho * Math.cos(a) * Math.cos(p0) - Y * Math.sin(a) * Math.sin(p0)) / RAD;
    return { lng: wrap(lng), lat: lat / RAD };
  };
  const countryAt = (x: number, y: number) => {
    const g = unproject(x, y);
    if (!g) return null;
    const s = SHAPES.find((s) => COUNTRIES.some((c) => c.id === s.id) && g.lng >= s.box[0] && g.lng <= s.box[2] && g.lat >= s.box[1] && g.lat <= s.box[3]
      && s.rings.some((r) => inRing(r, g.lng, g.lat)));
    return s ? s.id : null;
  };

  useEffect(() => {
    idle.current = spin;
    anim.current = { from: { ...cam.current }, to: target, t0: performance.now(), ms: entering ? 1300 : 1100 };
  }, [target, spin, entering]);

  useEffect(() => {
    const el = wrapRef.current!, cv = canvasRef.current!, ctx = cv.getContext('2d')!;
    const ro = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      size.current = { w: el.clientWidth, h: el.clientHeight };
      cv.width = el.clientWidth * dpr; cv.height = el.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    });
    ro.observe(el);
    let raf = 0, last = performance.now(), lastKey = '';
    const live = new Set(COUNTRIES.map((c) => c.id));

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(now - last, 50); last = now;
      const a = anim.current;
      if (a) {
        const t = Math.min(1, Math.max(0, (now - a.t0) / a.ms));
        const e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        const m = Math.min(1, e * 1.25); // centre a little ahead of the zoom
        cam.current = {
          lng: wrap(a.from.lng + wrap(a.to.lng - a.from.lng) * m),
          lat: a.from.lat + (a.to.lat - a.from.lat) * m,
          zoom: Math.exp(Math.log(a.from.zoom) + (Math.log(a.to.zoom) - Math.log(a.from.zoom)) * e),
        };
        if (t >= 1) anim.current = null;
      } else if (idle.current && !drag.current && !props.current.active) {
        cam.current = { ...cam.current, lng: wrap(cam.current.lng + dt * 0.004) };
      }
      const c = cam.current, { w, h } = size.current, P = props.current;
      const key = `${c.lng}|${c.lat}|${c.zoom}|${w}|${h}|${P.highlight}|${P.active}|${hover.current}|${P.markers.length}${P.markers[0]?.key}`;
      if (key === lastKey) return;
      lastKey = key;

      const R = radius(c), cx = w / 2, cy = h / 2;
      const l0 = c.lng * RAD, sp = Math.sin(c.lat * RAD), cp = Math.cos(c.lat * RAD);
      const pt = (lng: number, lat: number): [number, number, number] => {
        const l = lng * RAD - l0, p = lat * RAD, cphi = Math.cos(p), sphi = Math.sin(p), cl = Math.cos(l);
        return [cphi * Math.sin(l), cp * sphi - sp * cphi * cl, sp * sphi + cp * cphi * cl];
      };
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.shadowColor = 'rgba(124,77,219,0.45)'; ctx.shadowBlur = 40;
      const sea = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      sea.addColorStop(0, '#bfe3fb'); sea.addColorStop(1, '#7fb8e8');
      ctx.fillStyle = sea; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      ctx.save();
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();

      // graticule
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.beginPath();
      const step = c.zoom > 6 ? 5 : 20;
      const line = (f: (i: number) => [number, number], n: number) => {
        let pen = false;
        for (let i = 0; i <= n; i++) {
          const [x, y, v] = pt(...f(i));
          if (v < 0) { pen = false; continue; }
          if (pen) ctx.lineTo(cx + R * x, cy - R * y); else ctx.moveTo(cx + R * x, cy - R * y);
          pen = true;
        }
      };
      for (let g = -180; g < 180; g += step) line((i) => [g, -80 + i * 4], 40);
      for (let g = -80; g <= 80; g += step) line((i) => [-180 + i * 4, g], 90);
      ctx.stroke();

      const reach = c.zoom > 2 ? Math.min(180, (Math.asin(Math.min(1, Math.hypot(w, h) / 2 / R)) / RAD) * 1.2) : 999;
      const draw = (s: Shape, fill: string) => {
        if (reach < 999 && (s.box[3] < c.lat - reach || s.box[1] > c.lat + reach)) return;
        ctx.beginPath();
        let any = false;
        for (const r of s.rings) {
          const pts: [number, number, number][] = [];
          let vis = false;
          for (let i = 0; i < r.length; i += 2) { const q = pt(r[i], r[i + 1]); if (q[2] > 0) vis = true; pts.push(q); }
          if (!vis) continue;
          any = true;
          pts.forEach(([x, y, v], i) => {
            if (v < 0) { const n = Math.hypot(x, y) || 1; x /= n; y /= n; }
            if (i) ctx.lineTo(cx + R * x, cy - R * y); else ctx.moveTo(cx + R * x, cy - R * y);
          });
          ctx.closePath();
        }
        if (!any) return;
        ctx.fillStyle = fill; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 0.8; ctx.stroke();
      };
      for (const s of SHAPES) if (!live.has(s.id)) draw(s, '#eef0e6');
      for (const s of SHAPES) if (live.has(s.id)) {
        const on = s.id === P.highlight || s.id === P.active || s.id === hover.current;
        draw(s, on ? '#7c4ddb' : P.highlight ? '#d9d3ea' : '#b9a2f0');
      }
      if (c.zoom < 3) {
        const shade = ctx.createRadialGradient(cx - R * 0.35, cy - R * 0.4, R * 0.2, cx, cy, R);
        shade.addColorStop(0, 'rgba(255,255,255,0.18)'); shade.addColorStop(0.7, 'rgba(0,0,40,0)'); shade.addColorStop(1, 'rgba(20,10,70,0.28)');
        ctx.fillStyle = shade; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      }
      ctx.restore();

      const next: { key: string; label: string; x: number; y: number }[] = [];
      for (const mk of P.markers) {
        const q = project(mk.lng, mk.lat);
        if (q.v > 0.25 && q.x > 0 && q.x < w && q.y > 0 && q.y < h) next.push({ key: mk.key, label: mk.label, x: q.x, y: q.y });
      }
      setPins(next);
    };
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const local = (e: PointerEvent) => { const b = canvasRef.current!.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const zoomBy = (f: number) => {
    idle.current = false;
    anim.current = { from: { ...cam.current }, to: { ...cam.current, zoom: clamp(cam.current.zoom * f, 0.8, 60) }, t0: performance.now(), ms: 300 };
  };

  // Hide labels that would overlap a neighbour.
  const placed: { x: number; y: number; w: number }[] = [];
  const ordered = [...pins].sort((a, b) => (a.key === active ? -1 : b.key === active ? 1 : 0));
  const labelled = new Set<string>();
  for (const p of ordered) {
    const w = p.label.length * 6.6 + 26;
    if (!placed.some((o) => Math.abs(o.x - p.x) < (o.w + w) / 2 && Math.abs(o.y - p.y) < 26)) { placed.push({ x: p.x, y: p.y, w }); labelled.add(p.key); }
  }

  return (
    <div ref={wrapRef} className={`rm-globe ${entering ? 'is-entering' : ''}`}>
      <canvas ref={canvasRef} aria-label="Interactive globe"
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, cam: { ...cam.current }, moved: false }; }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d) { if (onCountry) { const [x, y] = local(e); hover.current = countryAt(x, y); e.currentTarget.style.cursor = hover.current ? 'pointer' : 'grab'; } return; }
          const dx = e.clientX - d.x, dy = e.clientY - d.y;
          if (!d.moved && Math.hypot(dx, dy) < 5) return;
          d.moved = true; idle.current = false; anim.current = null;
          const k = 1 / (radius(d.cam) * RAD);
          cam.current = { ...d.cam, lng: wrap(d.cam.lng - dx * k), lat: clamp(d.cam.lat + dy * k, -70, 75) };
        }}
        onPointerUp={(e) => {
          const d = drag.current; drag.current = null;
          if (d && !d.moved && onCountry) { const [x, y] = local(e); const id = countryAt(x, y); if (id) { hover.current = null; onCountry(id); } }
        }}
        onPointerCancel={() => { drag.current = null; }}
        onPointerLeave={() => { hover.current = null; }} />
      {!entering && pins.map((p) => (
        <button key={p.key} type="button" aria-label={p.label}
          className={`rm-pin ${highlight ? 'is-city' : ''} ${p.key === active ? 'is-on' : ''} ${labelled.has(p.key) ? '' : 'is-dot'}`}
          style={{ left: p.x, top: p.y }} onClick={() => onMarker(p.key)}>
          <i />{labelled.has(p.key) && <span>{p.label}</span>}
        </button>
      ))}
      {!entering && (
        <div className="cpd-map-ctrls">
          <button type="button" onClick={() => zoomBy(1.5)} aria-label="Zoom in">+</button>
          <button type="button" onClick={() => zoomBy(0.66)} aria-label="Zoom out">−</button>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Roaming: globe → country → city → planner                           */
/* ------------------------------------------------------------------ */

const GLOBE_CAM: Cam = { lng: 10, lat: 28, zoom: 1 };
const COUNTRY_MARKERS: Marker[] = COUNTRIES.map((c) => ({ key: c.id, label: `${c.flag} ${c.name}`, lng: c.view[0], lat: c.view[1] }));

// Pass onBack to control where the back button goes from the globe.
export default function Roaming({ onBack }: { onBack?: () => void } = {}) {
  const [country, setCountry] = useState<Country | null>(null);
  const [cityPick, setCityPick] = useState<City | null>(null);
  const [arrived, setArrived] = useState(false);
  const [cam, setCam] = useState<Cam>(GLOBE_CAM);
  const [from, setFrom] = useState<Cam>(GLOBE_CAM);
  const [q, setQ] = useState('');
  const [active, setActive] = useState<string | null>(null);
  const [toast, setToast] = useState('');
  const timer = useRef<number>(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const cityMarkers = useMemo<Marker[]>(() => (country ? country.cities.map((c) => ({ key: c.name, label: c.name, lat: c.lat, lng: c.lng })) : []), [country]);

  const pickCountry = (c: Country) => { setCountry(c); setCityPick(null); setCam(countryCam(c)); setQ(''); setActive(null); window.scrollTo(0, 0); };
  const pickCity = (c: Country, ct: City) => {
    setCountry(c); setCityPick(ct); setQ(''); setActive(null); window.scrollTo(0, 0);
    setCam({ lng: ct.lng, lat: ct.lat, zoom: Math.max(zoomFor(c.view[2]) * 6, 40) });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { openCity(ct, c); setArrived(true); }, 1350);
  };
  const toGlobe = () => { setFrom(cam); window.clearTimeout(timer.current); setCountry(null); setCityPick(null); setArrived(false); setCam(GLOBE_CAM); setQ(''); setActive(null); };
  const back = () => {
    if (cityPick && country) { window.clearTimeout(timer.current); setFrom(cam); setArrived(false); pickCountry(country); }
    else if (country) toGlobe();
    else if (onBack) onBack();
    else if (window.history.length > 1) window.history.back();
    else { setToast('This goes back to the previous page in your app.'); window.setTimeout(() => setToast(''), 2500); }
  };

  if (arrived && country && cityPick) {
    return (
      <div className="rm-arrive">
        <CityPlanner key={`${country.id}/${cityPick.name}`} onBack={back}
          crumbs={<Crumbs country={country} city={cityPick} onGlobe={toGlobe} onCountry={back} />} />
      </div>
    );
  }

  const s = norm(q);
  const countries = COUNTRIES.filter((c) => !s || norm(c.name).includes(s));
  const cityHits = s ? COUNTRIES.flatMap((c) => c.cities.filter((ct) => norm(ct.name).includes(s)).map((ct) => ({ c, ct }))) : [];
  const shownCities = country ? country.cities.filter((ct) => !s || norm(ct.name).includes(s)) : [];

  return (
    <div className="cpd rm">
      <TopBar title={country ? country.name : 'Roaming'} onBack={back} />
      {toast && <div className="cpd-toast" role="status">{toast}</div>}
      <div className="rm-stage">
        <Globe from={from} target={cam} highlight={country?.id ?? null} markers={country ? cityMarkers : COUNTRY_MARKERS} active={active}
          spin={!country} entering={!!cityPick}
          onCountry={country ? undefined : (id) => pickCountry(COUNTRIES.find((c) => c.id === id)!)}
          onMarker={(k) => country ? pickCity(country, country.cities.find((c) => c.name === k)!) : pickCountry(COUNTRIES.find((c) => c.id === k)!)} />
        {cityPick ? <div className="rm-entering">Flying to {cityPick.name}…</div>
          : <span className="cpd-map-tip">{country ? 'Tap a city to zoom in' : 'Drag to spin · tap a country'}</span>}
      </div>
      <Crumbs country={country} city={cityPick} onGlobe={toGlobe} onCountry={cityPick ? back : undefined} />

      {!cityPick && (
        <div className="cpd-body rm-panel" key={country?.id ?? 'world'}>
          <h1>{country ? `Where in ${country.name === 'United Kingdom' || country.name === 'United States' || country.name === 'Netherlands' || country.name === 'United Arab Emirates' ? 'the ' : ''}${country.name}?` : 'Where to next?'}</h1>
          <p className="cpd-muted cpd-sub">{country ? 'Choose a city to start planning.' : 'Pick a country on the globe or from the list.'}</p>
          <label className="rm-search">
            <Icon name="search" size={16} />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={country ? 'Search cities' : 'Search countries or cities'} aria-label="Search destinations" />
          </label>

          {!country && (
            <>
              <div className="rm-grid">
                {countries.map((c) => (
                  <button key={c.id} type="button" className="rm-country" onClick={() => pickCountry(c)}
                    onMouseEnter={() => setActive(c.id)} onMouseLeave={() => setActive(null)}>
                    <span className="rm-flag">{c.flag}</span>
                    <span><strong>{c.name}</strong><small>{c.cities.length} cities</small></span>
                  </button>
                ))}
              </div>
              {cityHits.slice(0, 6).map(({ c, ct }) => (
                <button key={c.id + ct.name} type="button" className="rm-city" onClick={() => pickCity(c, ct)}>
                  <span className="rm-flag">{c.flag}</span>
                  <span className="cpd-grow"><strong>{ct.name}</strong><small>{c.name}</small></span><b>›</b>
                </button>
              ))}
              {!countries.length && !cityHits.length && <p className="cpd-empty">No destinations match “{q}” yet.</p>}
            </>
          )}
          {country && shownCities.map((ct, i) => (
            <button key={ct.name} type="button" className="rm-city" onClick={() => pickCity(country, ct)}
              onMouseEnter={() => setActive(ct.name)} onMouseLeave={() => setActive(null)}>
              <span className="rm-city-img"><Photo id={['roof', 'cafe', 'gallery', 'garden', 'resto'][(i + country.name.length) % 5]} alt="" /></span>
              <span className="cpd-grow"><strong>{ct.name}</strong><small>{ct.tag}</small></span><b>›</b>
            </button>
          ))}
          {country && !shownCities.length && <p className="cpd-empty">No cities match “{q}” yet.</p>}
        </div>
      )}
    </div>
  );
}

function Crumbs({ country, city, onGlobe, onCountry }: { country: Country | null; city: City | null; onGlobe: () => void; onCountry?: () => void }) {
  return (
    <nav className="rm-crumbs" aria-label="Destination">
      <button type="button" className={country ? '' : 'is-on'} onClick={onGlobe} disabled={!country}>🌍 World</button>
      <span>›</span>
      {country ? <button type="button" className={city ? '' : 'is-on'} onClick={onCountry} disabled={!onCountry}>{country.flag} {country.name}</button> : <em>Country</em>}
      <span>›</span>
      {city ? <button type="button" className="is-on" disabled>{city.name}</button> : <em>City</em>}
    </nav>
  );
}
