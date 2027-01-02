import { useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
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
  mins: number; // mock walking minutes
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
const MODE_FACTOR: Record<TravelMode, number> = { Walking: 1, Transit: 0.65, Driving: 0.5 };
const MODE_LABEL: Record<TravelMode, string> = { Walking: 'walk', Transit: 'by transit', Driving: 'drive' };
const DISTANCES = [10, 15, 20, 30];
const STOP_COLOURS = ['#12a150', '#4c3fb8', '#f08a1c', '#e5484d', '#0e8fa8', '#c2378f'];

const stopColour = (i: number) => STOP_COLOURS[i % STOP_COLOURS.length];
const catOf = (id: CategoryId) => CATEGORIES.find((c) => c.id === id) as Category;
const tierOf = (id: Tier) => TIERS.find((t) => t.id === id) as (typeof TIERS)[number];
const travel = (mins: number, mode: TravelMode) => Math.max(2, Math.round(mins * MODE_FACTOR[mode]));
const clock = (m: number) => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const durationText = (m: number) => (m < 60 ? `${m} min` : `${m / 60} hour${m === 60 ? '' : 's'}`);
const ukDate = (iso: string) => iso.split('-').reverse().join('/');
const longDate = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });

/* ------------------------------------------------------------------ */
/* Mock data (fictional venues)                                        */
/* ------------------------------------------------------------------ */

const VENUES: Venue[] = [
  {"id": 1, "name": "Lantern Noodle Bar", "category": "dining", "tier": "A", "area": "Soho", "lat": 51.5123, "lng": -0.1361, "emoji": "🍜", "blurb": "Hand-pulled noodles and shared small plates at a busy counter.", "rating": 4.7, "cost": 12, "mins": 4, "hours": "12:00–23:00", "duration": 60, "dress": "Casual", "offer": true},
  {"id": 2, "name": "Olive & Ember", "category": "dining", "tier": "A", "area": "Bloomsbury", "lat": 51.5233, "lng": -0.1284, "emoji": "🥙", "blurb": "Wood-fired flatbreads and mezze in a candlelit corner spot.", "rating": 4.6, "cost": 26, "mins": 9, "hours": "12:00–23:00", "duration": 60, "dress": "Casual", "offer": true},
  {"id": 3, "name": "The Corner Trattoria", "category": "dining", "tier": "A", "area": "Clerkenwell", "lat": 51.5219, "lng": -0.1075, "emoji": "🍝", "blurb": "Fresh pasta made daily, served family style.", "rating": 4.5, "cost": 17, "mins": 14, "hours": "12:00–23:00", "duration": 60, "dress": "Casual", "offer": false},
  {"id": 4, "name": "Saffron House", "category": "dining", "tier": "B", "area": "Mayfair", "lat": 51.5084, "lng": -0.1455, "emoji": "🍛", "blurb": "Modern Indian cooking with a menu built for sharing.", "rating": 4.8, "cost": 33, "mins": 9, "hours": "12:00–23:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 5, "name": "Marlowe Brasserie", "category": "dining", "tier": "B", "area": "South Bank", "lat": 51.5068, "lng": -0.1122, "emoji": "🥂", "blurb": "Classic French dishes and a long list of wines by the glass.", "rating": 4.6, "cost": 31, "mins": 14, "hours": "12:00–23:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 6, "name": "Kumo Izakaya", "category": "dining", "tier": "B", "area": "Notting Hill", "lat": 51.5133, "lng": -0.2016, "emoji": "🍣", "blurb": "Charcoal skewers and sashimi in a low-lit Japanese tavern.", "rating": 4.9, "cost": 31, "mins": 5, "hours": "12:00–23:00", "duration": 90, "dress": "Smart casual", "offer": false},
  {"id": 7, "name": "The Gilded Oak", "category": "dining", "tier": "C", "area": "Marylebone", "lat": 51.5192, "lng": -0.1562, "emoji": "🥩", "blurb": "Dry-aged steaks in a grand room with live piano.", "rating": 4.5, "cost": 75, "mins": 14, "hours": "12:00–23:00", "duration": 120, "dress": "Smart", "offer": true},
  {"id": 8, "name": "Aurelia", "category": "dining", "tier": "C", "area": "Shoreditch", "lat": 51.5225, "lng": -0.0811, "emoji": "🍽️", "blurb": "Seven-course seasonal tasting menu with matched pairings.", "rating": 4.8, "cost": 63, "mins": 5, "hours": "12:00–23:00", "duration": 120, "dress": "Smart", "offer": true},
  {"id": 9, "name": "Skyline Terrace", "category": "dining", "tier": "C", "area": "Spitalfields", "lat": 51.5174, "lng": -0.0766, "emoji": "🌆", "blurb": "Rooftop dining with views across the city.", "rating": 4.3, "cost": 61, "mins": 8, "hours": "12:00–23:00", "duration": 120, "dress": "Smart", "offer": false},
  {"id": 10, "name": "The Fox & Fiddle", "category": "bars", "tier": "A", "area": "Chelsea", "lat": 51.4902, "lng": -0.1646, "emoji": "🍺", "blurb": "Cosy corner pub with a fireplace and cask ales.", "rating": 4.2, "cost": 16, "mins": 5, "hours": "12:00–00:00", "duration": 60, "dress": "Casual", "offer": true},
  {"id": 11, "name": "The Old Cooper", "category": "bars", "tier": "A", "area": "Mayfair", "lat": 51.51, "lng": -0.1448, "emoji": "🍻", "blurb": "Historic riverside pub with low beams and quiet snugs.", "rating": 4.7, "cost": 24, "mins": 8, "hours": "12:00–00:00", "duration": 60, "dress": "Casual", "offer": true},
  {"id": 12, "name": "Taproom 42", "category": "bars", "tier": "A", "area": "South Bank", "lat": 51.5053, "lng": -0.1133, "emoji": "🍺", "blurb": "Rotating craft beers and a heated courtyard.", "rating": 4.4, "cost": 15, "mins": 15, "hours": "12:00–00:00", "duration": 60, "dress": "Casual", "offer": false},
  {"id": 13, "name": "Velvet Hour", "category": "bars", "tier": "B", "area": "St James's", "lat": 51.5068, "lng": -0.1385, "emoji": "🍸", "blurb": "Speakeasy cocktail bar hidden behind a bookshop door.", "rating": 4.6, "cost": 46, "mins": 8, "hours": "12:00–00:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 14, "name": "Cork & Barrel", "category": "bars", "tier": "B", "area": "Marylebone", "lat": 51.519, "lng": -0.1549, "emoji": "🍷", "blurb": "Natural wine bar with cheese boards and jazz on vinyl.", "rating": 4.5, "cost": 49, "mins": 15, "hours": "12:00–00:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 15, "name": "The Brass Monkey", "category": "bars", "tier": "B", "area": "Shoreditch", "lat": 51.5259, "lng": -0.0823, "emoji": "🎶", "blurb": "Lively bar with DJs from early evening.", "rating": 4.5, "cost": 40, "mins": 4, "hours": "12:00–00:00", "duration": 90, "dress": "Smart casual", "offer": false},
  {"id": 16, "name": "Meridian Lounge", "category": "bars", "tier": "C", "area": "Covent Garden", "lat": 51.5106, "lng": -0.1231, "emoji": "🌃", "blurb": "High-floor cocktail lounge overlooking the Thames.", "rating": 4.2, "cost": 79, "mins": 15, "hours": "12:00–00:00", "duration": 90, "dress": "Smart", "offer": true},
  {"id": 17, "name": "The Champagne Parlour", "category": "bars", "tier": "C", "area": "Holborn", "lat": 51.5163, "lng": -0.1127, "emoji": "🍾", "blurb": "Champagne flights and oysters in an art deco room.", "rating": 4.8, "cost": 84, "mins": 4, "hours": "12:00–00:00", "duration": 90, "dress": "Smart", "offer": true},
  {"id": 18, "name": "Smoked Oak Society", "category": "bars", "tier": "C", "area": "Kensington", "lat": 51.5043, "lng": -0.1918, "emoji": "🥃", "blurb": "Whisky and rare spirits tastings led by the bar team.", "rating": 4.6, "cost": 76, "mins": 9, "hours": "12:00–00:00", "duration": 90, "dress": "Smart", "offer": false},
  {"id": 19, "name": "Pixel Arcade", "category": "activity", "tier": "A", "area": "Clerkenwell", "lat": 51.5242, "lng": -0.1076, "emoji": "🕹️", "blurb": "Retro arcade games and a two-player high score board.", "rating": 4.3, "cost": 18, "mins": 4, "hours": "10:00–23:00", "duration": 60, "dress": "Casual", "offer": true},
  {"id": 20, "name": "Riverside Mini Golf", "category": "activity", "tier": "A", "area": "St James's", "lat": 51.5059, "lng": -0.136, "emoji": "⛳", "blurb": "Eighteen themed holes with a friendly rivalry guaranteed.", "rating": 4.2, "cost": 19, "mins": 9, "hours": "10:00–23:00", "duration": 60, "dress": "Casual", "offer": true},
  {"id": 21, "name": "Willow Gardens", "category": "activity", "tier": "A", "area": "Marylebone", "lat": 51.5196, "lng": -0.151, "emoji": "🌳", "blurb": "Lantern-lit garden paths for an easy stroll.", "rating": 4.8, "cost": 19, "mins": 14, "hours": "10:00–23:00", "duration": 60, "dress": "Casual", "offer": false},
  {"id": 22, "name": "Lock & Key Rooms", "category": "activity", "tier": "B", "area": "Notting Hill", "lat": 51.5139, "lng": -0.1987, "emoji": "🔐", "blurb": "Themed escape rooms designed for two players.", "rating": 4.4, "cost": 44, "mins": 9, "hours": "10:00–23:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 23, "name": "Bullseye Social", "category": "activity", "tier": "B", "area": "Covent Garden", "lat": 51.5114, "lng": -0.1223, "emoji": "🎯", "blurb": "Interactive darts and shuffleboard in private booths.", "rating": 4.5, "cost": 36, "mins": 14, "hours": "10:00–23:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 24, "name": "Strike Lanes", "category": "activity", "tier": "B", "area": "Holborn", "lat": 51.5191, "lng": -0.1152, "emoji": "🎳", "blurb": "Boutique bowling with booth service.", "rating": 4.4, "cost": 42, "mins": 5, "hours": "10:00–23:00", "duration": 90, "dress": "Smart casual", "offer": false},
  {"id": 25, "name": "Thames by Night", "category": "activity", "tier": "C", "area": "Spitalfields", "lat": 51.5207, "lng": -0.077, "emoji": "🚤", "blurb": "Private evening boat cruise along the river.", "rating": 4.3, "cost": 70, "mins": 14, "hours": "10:00–23:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 26, "name": "Apex Sim Racing", "category": "activity", "tier": "C", "area": "Fitzrovia", "lat": 51.5202, "lng": -0.1347, "emoji": "🏎️", "blurb": "Race each other in full-motion driving simulators.", "rating": 4.8, "cost": 85, "mins": 5, "hours": "10:00–23:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 27, "name": "Glasshouse Spa", "category": "activity", "tier": "C", "area": "Borough", "lat": 51.5032, "lng": -0.0898, "emoji": "🧖", "blurb": "Couples' thermal spa session with pool and sauna.", "rating": 4.9, "cost": 79, "mins": 8, "hours": "10:00–23:00", "duration": 90, "dress": "Smart casual", "offer": false},
  {"id": 28, "name": "Paws & Pours", "category": "dog", "tier": "A", "area": "South Bank", "lat": 51.5065, "lng": -0.1103, "emoji": "☕", "blurb": "Dog-friendly café with treats at the counter.", "rating": 4.3, "cost": 15, "mins": 5, "hours": "09:00–22:00", "duration": 60, "dress": "Casual", "offer": true},
  {"id": 29, "name": "The Wagging Tail", "category": "dog", "tier": "A", "area": "Notting Hill", "lat": 51.5116, "lng": -0.2, "emoji": "🐕", "blurb": "Pub garden with water bowls and blankets for dogs.", "rating": 4.2, "cost": 15, "mins": 8, "hours": "09:00–22:00", "duration": 60, "dress": "Casual", "offer": true},
  {"id": 30, "name": "Meadow Walk Park", "category": "dog", "tier": "A", "area": "Covent Garden", "lat": 51.5111, "lng": -0.126, "emoji": "🌿", "blurb": "Wide lawns and a fenced run for off-lead time.", "rating": 4.5, "cost": 21, "mins": 15, "hours": "09:00–22:00", "duration": 60, "dress": "Casual", "offer": false},
  {"id": 31, "name": "Hound & Hearth", "category": "dog", "tier": "B", "area": "Shoreditch", "lat": 51.5244, "lng": -0.0811, "emoji": "🍲", "blurb": "Gastropub that welcomes dogs at every table.", "rating": 4.3, "cost": 46, "mins": 8, "hours": "09:00–22:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 32, "name": "Barkside Kitchen", "category": "dog", "tier": "B", "area": "Spitalfields", "lat": 51.5208, "lng": -0.0761, "emoji": "🥘", "blurb": "Relaxed bistro with a dedicated menu for dogs.", "rating": 4.7, "cost": 44, "mins": 15, "hours": "09:00–22:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 33, "name": "Canine Social Club", "category": "dog", "tier": "B", "area": "Fitzrovia", "lat": 51.5216, "lng": -0.1353, "emoji": "🦴", "blurb": "Indoor play area for dogs and a bar for owners.", "rating": 4.8, "cost": 47, "mins": 4, "hours": "09:00–22:00", "duration": 90, "dress": "Smart casual", "offer": false},
  {"id": 34, "name": "The Kennel Clubhouse", "category": "dog", "tier": "C", "area": "Kensington", "lat": 51.5046, "lng": -0.1936, "emoji": "🐾", "blurb": "Members-style lounge with dog sitters on hand.", "rating": 4.3, "cost": 78, "mins": 15, "hours": "09:00–22:00", "duration": 120, "dress": "Smart casual", "offer": true},
  {"id": 35, "name": "Fernwood Terrace", "category": "dog", "tier": "C", "area": "Soho", "lat": 51.5126, "lng": -0.1359, "emoji": "🌺", "blurb": "Heated garden terrace dining with dog butlers.", "rating": 4.9, "cost": 72, "mins": 4, "hours": "09:00–22:00", "duration": 120, "dress": "Smart casual", "offer": true},
  {"id": 36, "name": "River Run Picnic", "category": "dog", "tier": "C", "area": "Bloomsbury", "lat": 51.5206, "lng": -0.127, "emoji": "🧺", "blurb": "Catered luxury picnic by the river for you and your dog.", "rating": 4.2, "cost": 58, "mins": 9, "hours": "09:00–22:00", "duration": 120, "dress": "Smart casual", "offer": false},
  {"id": 37, "name": "Steam & Stone", "category": "sober", "tier": "A", "area": "Marylebone", "lat": 51.5193, "lng": -0.1538, "emoji": "☕", "blurb": "Speciality coffee roastery with board games on the shelf.", "rating": 4.9, "cost": 10, "mins": 4, "hours": "09:00–22:00", "duration": 60, "dress": "Casual", "offer": true},
  {"id": 38, "name": "Juniper Zero", "category": "sober", "tier": "A", "area": "Shoreditch", "lat": 51.5223, "lng": -0.0818, "emoji": "🍹", "blurb": "Alcohol-free bar serving botanical mocktails.", "rating": 4.5, "cost": 18, "mins": 9, "hours": "09:00–22:00", "duration": 60, "dress": "Casual", "offer": true},
  {"id": 39, "name": "Scoop Social", "category": "sober", "tier": "A", "area": "Spitalfields", "lat": 51.5208, "lng": -0.0764, "emoji": "🍨", "blurb": "Small-batch ice cream parlour open late.", "rating": 4.5, "cost": 13, "mins": 14, "hours": "09:00–22:00", "duration": 60, "dress": "Casual", "offer": false},
  {"id": 40, "name": "Lotus Tea House", "category": "sober", "tier": "B", "area": "Holborn", "lat": 51.5194, "lng": -0.11, "emoji": "🍵", "blurb": "Guided tea tasting in a calm, plant-filled room.", "rating": 4.5, "cost": 45, "mins": 9, "hours": "09:00–22:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 41, "name": "Clear Skies", "category": "sober", "tier": "B", "area": "Kensington", "lat": 51.5042, "lng": -0.1951, "emoji": "🌿", "blurb": "Zero-proof cocktail bar with a seasonal menu.", "rating": 4.7, "cost": 38, "mins": 14, "hours": "09:00–22:00", "duration": 90, "dress": "Smart casual", "offer": true},
  {"id": 42, "name": "Cocoa Atelier", "category": "sober", "tier": "B", "area": "Soho", "lat": 51.5129, "lng": -0.1328, "emoji": "🍫", "blurb": "Chocolate and dessert pairing flights.", "rating": 4.6, "cost": 36, "mins": 5, "hours": "09:00–22:00", "duration": 90, "dress": "Smart casual", "offer": false},
  {"id": 43, "name": "Still Water Table", "category": "sober", "tier": "C", "area": "Borough", "lat": 51.5048, "lng": -0.0908, "emoji": "🥗", "blurb": "Plant-led tasting menu with non-alcoholic pairings.", "rating": 4.3, "cost": 75, "mins": 14, "hours": "09:00–22:00", "duration": 120, "dress": "Smart casual", "offer": true},
  {"id": 44, "name": "The Orangery Tea", "category": "sober", "tier": "C", "area": "Chelsea", "lat": 51.4917, "lng": -0.1605, "emoji": "🫖", "blurb": "Evening high tea under a glass roof.", "rating": 4.4, "cost": 78, "mins": 5, "hours": "09:00–22:00", "duration": 120, "dress": "Smart casual", "offer": true},
  {"id": 45, "name": "Serene Bathhouse", "category": "sober", "tier": "C", "area": "Mayfair", "lat": 51.5115, "lng": -0.1438, "emoji": "🕯️", "blurb": "Private thermal suite and sound bath for two.", "rating": 4.4, "cost": 69, "mins": 8, "hours": "09:00–22:00", "duration": 120, "dress": "Smart casual", "offer": false},
  {"id": 46, "name": "Northbank Gallery", "category": "culture", "tier": "A", "area": "Covent Garden", "lat": 51.5136, "lng": -0.1239, "emoji": "🖼️", "blurb": "Contemporary art gallery with late openings.", "rating": 4.4, "cost": 26, "mins": 5, "hours": "10:00–23:00", "duration": 90, "dress": "Casual", "offer": true},
  {"id": 47, "name": "The Little Picture House", "category": "culture", "tier": "A", "area": "Holborn", "lat": 51.5173, "lng": -0.1147, "emoji": "🎬", "blurb": "Independent cinema showing classic films.", "rating": 4.8, "cost": 16, "mins": 8, "hours": "10:00–23:00", "duration": 90, "dress": "Casual", "offer": true},
  {"id": 48, "name": "Page & Quill", "category": "culture", "tier": "A", "area": "Kensington", "lat": 51.5062, "lng": -0.1911, "emoji": "📚", "blurb": "Late-night bookshop with readings and talks.", "rating": 4.7, "cost": 17, "mins": 15, "hours": "10:00–23:00", "duration": 90, "dress": "Casual", "offer": false},
  {"id": 49, "name": "Clay Together", "category": "culture", "tier": "B", "area": "Fitzrovia", "lat": 51.5188, "lng": -0.137, "emoji": "🏺", "blurb": "Wheel-throwing pottery class for beginners.", "rating": 4.7, "cost": 30, "mins": 8, "hours": "10:00–23:00", "duration": 120, "dress": "Smart casual", "offer": true},
  {"id": 50, "name": "Basement Jazz Room", "category": "culture", "tier": "B", "area": "Borough", "lat": 51.5042, "lng": -0.0912, "emoji": "🎷", "blurb": "Intimate live jazz in a vaulted cellar.", "rating": 4.3, "cost": 49, "mins": 15, "hours": "10:00–23:00", "duration": 120, "dress": "Smart casual", "offer": true},
  {"id": 51, "name": "Laugh Track", "category": "culture", "tier": "B", "area": "Chelsea", "lat": 51.4918, "lng": -0.1623, "emoji": "🎤", "blurb": "Stand-up comedy club with front-row tables.", "rating": 4.9, "cost": 41, "mins": 4, "hours": "10:00–23:00", "duration": 120, "dress": "Smart casual", "offer": false},
  {"id": 52, "name": "Grand Lyric Theatre", "category": "culture", "tier": "C", "area": "Bloomsbury", "lat": 51.5238, "lng": -0.1268, "emoji": "🎭", "blurb": "West End musical with premium stalls seats.", "rating": 4.4, "cost": 65, "mins": 15, "hours": "10:00–23:00", "duration": 150, "dress": "Smart", "offer": true},
  {"id": 53, "name": "Candlelight Strings", "category": "culture", "tier": "C", "area": "Clerkenwell", "lat": 51.5229, "lng": -0.106, "emoji": "🎻", "blurb": "Classical concert in a candlelit hall.", "rating": 4.5, "cost": 86, "mins": 4, "hours": "10:00–23:00", "duration": 150, "dress": "Smart", "offer": true},
  {"id": 54, "name": "Atelier No. 9", "category": "culture", "tier": "C", "area": "St James's", "lat": 51.5064, "lng": -0.14, "emoji": "🎨", "blurb": "Private painting class with a working artist.", "rating": 4.8, "cost": 69, "mins": 9, "hours": "10:00–23:00", "duration": 150, "dress": "Smart", "offer": false}
];

const INITIAL_SELECTION = [10, 5, 14];
const INITIAL_FAVOURITES = [1, 5, 8, 13, 16, 22, 31, 40, 47, 50];
const INITIAL_WISHLIST = [3, 7, 14, 17, 25, 34, 43, 52];

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

const ICONS: Record<string, ReactNode> = {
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
/* Map                                                                 */
/* To use a real map later, replace <LondonMap /> with a Google Maps,  */
/* Mapbox or Leaflet component that takes the same props.              */
/* ------------------------------------------------------------------ */

type MapProps = { stops: Venue[]; nearby?: Venue[]; onPick?: (v: Venue) => void; height?: number };

const MAP_W = 400;
const MAP_H = 250;
const px = (lng: number) => ((lng + 0.215) / 0.15) * MAP_W;
const py = (lat: number) => ((51.534 - lat) / 0.056) * MAP_H;
const path = (pts: [number, number][]) => pts.map(([lng, lat], i) => `${i ? 'L' : 'M'}${px(lng).toFixed(1)},${py(lat).toFixed(1)}`).join(' ');

const THAMES: [number, number][] = [[-0.24, 51.474], [-0.2, 51.479], [-0.18, 51.481], [-0.165, 51.482], [-0.15, 51.4845], [-0.135, 51.4845], [-0.126, 51.487], [-0.1225, 51.494], [-0.1215, 51.501], [-0.119, 51.507], [-0.112, 51.5095], [-0.103, 51.5095], [-0.093, 51.5085], [-0.085, 51.507], [-0.076, 51.5055], [-0.068, 51.503], [-0.05, 51.506]];
const MAIN_ROADS: [number, number][][] = [
  [[-0.23, 51.508], [-0.196, 51.509], [-0.175, 51.512], [-0.159, 51.513], [-0.142, 51.515], [-0.131, 51.5165], [-0.12, 51.5175], [-0.1, 51.517], [-0.085, 51.514], [-0.05, 51.515]],
  [[-0.23, 51.498], [-0.19, 51.5015], [-0.152, 51.5027], [-0.134, 51.51], [-0.128, 51.508], [-0.115, 51.512], [-0.1, 51.514], [-0.088, 51.513]],
  [[-0.2, 51.545], [-0.196, 51.509], [-0.194, 51.5], [-0.17, 51.492], [-0.144, 51.498], [-0.134, 51.51]],
  [[-0.175, 51.545], [-0.168, 51.522], [-0.159, 51.513], [-0.152, 51.5027], [-0.144, 51.497], [-0.125, 51.4945], [-0.11, 51.495], [-0.1, 51.495], [-0.08, 51.498], [-0.05, 51.495]],
  [[-0.168, 51.519], [-0.157, 51.5225], [-0.13, 51.527], [-0.12, 51.531], [-0.105, 51.532], [-0.088, 51.526], [-0.078, 51.524], [-0.05, 51.52]],
  [[-0.142, 51.515], [-0.138, 51.512], [-0.134, 51.51], [-0.127, 51.501], [-0.122, 51.501], [-0.113, 51.499], [-0.1, 51.495], [-0.095, 51.47]],
  [[-0.13, 51.545], [-0.13, 51.527], [-0.13, 51.5165], [-0.128, 51.508], [-0.122, 51.508], [-0.113, 51.499]],
  [[-0.12, 51.545], [-0.12, 51.531], [-0.11, 51.52], [-0.104, 51.512], [-0.104, 51.505], [-0.1, 51.495]],
  [[-0.09, 51.545], [-0.088, 51.526], [-0.089, 51.513], [-0.088, 51.505], [-0.092, 51.5], [-0.1, 51.495]],
  [[-0.23, 51.52], [-0.205, 51.522], [-0.18, 51.52], [-0.168, 51.519]],
  [[-0.23, 51.49], [-0.2, 51.493], [-0.19, 51.5015]],
  [[-0.2, 51.47], [-0.165, 51.475], [-0.145, 51.476], [-0.125, 51.486], [-0.11, 51.485], [-0.05, 51.488]],
];
const PARKS: [number, number][][] = [
  [[-0.19, 51.502], [-0.188, 51.51], [-0.16, 51.512], [-0.153, 51.5035]],
  [[-0.164, 51.524], [-0.162, 51.535], [-0.146, 51.534], [-0.147, 51.525]],
  [[-0.15, 51.503], [-0.138, 51.507], [-0.14, 51.5025]],
  [[-0.14, 51.501], [-0.128, 51.505], [-0.127, 51.502], [-0.138, 51.5]],
  [[-0.166, 51.481], [-0.148, 51.483], [-0.147, 51.476], [-0.164, 51.476]],
  [[-0.215, 51.5], [-0.206, 51.507], [-0.203, 51.5]],
];
const MAP_LABELS: [string, number, number][] = [['NOTTING HILL', -0.2, 51.517], ['KENSINGTON', -0.193, 51.498], ['MARYLEBONE', -0.155, 51.5205], ['SOHO', -0.134, 51.5155], ['BLOOMSBURY', -0.127, 51.5245], ['THE CITY', -0.095, 51.516], ['SHOREDITCH', -0.08, 51.528], ['CHELSEA', -0.165, 51.489], ['WATERLOO', -0.112, 51.501], ['SOUTHWARK', -0.095, 51.5025], ['VICTORIA', -0.143, 51.4955]];
const SIDE_STREETS = Array.from({ length: 34 }, (_, i) => {
  const a = ((i * 47) % 100) / 100;
  return i % 2
    ? `M${-20 + i * 13},-10 q${20 - a * 40},120 ${a * 50 - 20},270`
    : `M-10,${i * 8 - 10} q200,${a * 50 - 25} 420,${a * 30 - 15}`;
});

function LondonMap({ stops, nearby = [], onPick, height = 230 }: MapProps) {
  const [tall, setTall] = useState(false);
  const [focus, setFocus] = useState<number | null>(null);
  const focused = stops.find((s) => s.id === focus) ?? stops[stops.length - 1];
  const h = tall ? 420 : height;

  return (
    <div className="cpd-map" style={{ height: h }}>
      <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label="Map of central London">
        <rect x="-50" y="-50" width="500" height="350" fill="#f1f0ec" />
        {PARKS.map((p, i) => <path key={i} d={`${path(p)}Z`} fill="#c5e8c9" stroke="#c5e8c9" strokeWidth="4" strokeLinejoin="round" />)}
        <path d={path([[-0.176, 51.507], [-0.17, 51.505], [-0.162, 51.505]])} fill="none" stroke="#a5d3f5" strokeWidth="3" strokeLinecap="round" />
        {SIDE_STREETS.map((d, i) => <path key={i} d={d} fill="none" stroke="#fff" strokeWidth="1.4" opacity="0.9" />)}
        <path d={path(THAMES)} fill="none" stroke="#9fd0f5" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
        {MAIN_ROADS.map((r, i) => <path key={`c${i}`} d={path(r)} fill="none" stroke="#d5d9e0" strokeWidth="5" strokeLinejoin="round" />)}
        {MAIN_ROADS.map((r, i) => <path key={`r${i}`} d={path(r)} fill="none" stroke={i < 2 || i === 4 ? '#fde9a8' : '#fff'} strokeWidth="3.2" strokeLinejoin="round" />)}
        {MAP_LABELS.map(([t, lng, lat]) => (
          <text key={t} x={px(lng)} y={py(lat)} className="cpd-map-label" textAnchor="middle">{t}</text>
        ))}
        <text x={px(-0.171)} y={py(51.509)} className="cpd-map-park" textAnchor="middle">Hyde Park</text>
        <text x={px(-0.155)} y={py(51.529)} className="cpd-map-park" textAnchor="middle">Regent's Park</text>
        <text x={px(-0.1)} y={py(51.5087)} className="cpd-map-river" textAnchor="middle">River Thames</text>

        {nearby.map((v) => (
          <circle key={v.id} cx={px(v.lng)} cy={py(v.lat)} r="4.5" fill="#fff" stroke={catOf(v.category).ink} strokeWidth="2.5"
            className="cpd-map-hit" onClick={() => onPick?.(v)}><title>{v.name}</title></circle>
        ))}
        {stops.length > 1 && (
          <polyline points={stops.map((s) => `${px(s.lng)},${py(s.lat)}`).join(' ')} fill="none" stroke="#6d3fd6"
            strokeWidth="2.5" strokeDasharray="5 4" strokeLinecap="round" strokeLinejoin="round" />
        )}
        {stops.map((s, i) => (
          <g key={s.id} transform={`translate(${px(s.lng)},${py(s.lat)})`} className="cpd-map-hit"
            onClick={() => { setFocus(s.id); onPick?.(s); }}>
            <title>{s.name}</title>
            <circle r={focused?.id === s.id ? 12 : 10} fill={stopColour(i)} stroke="#fff" strokeWidth="2.5" />
            <text y="4" textAnchor="middle" className="cpd-map-num">{i + 1}</text>
          </g>
        ))}
      </svg>
      <span className="cpd-map-area">Central London</span>
      <button type="button" className="cpd-map-expand" onClick={() => setTall(!tall)} aria-label={tall ? 'Shrink map' : 'Expand map'}>
        <Icon name="expand" />
      </button>
      {focused && <span className="cpd-map-tip">{focused.name}</span>}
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

function Facts({ v, mode }: { v: Venue; mode: TravelMode }) {
  return (
    <div className="cpd-facts">
      <span className="cpd-rating">★ {v.rating.toFixed(1)}</span>
      <span>{tierOf(v.tier).symbol} · ~£{v.cost}pp</span>
      <span className="cpd-away">{travel(v.mins, mode)} min {MODE_LABEL[mode]}</span>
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

function PlanReady({ stops, date, time, mode, onEdit }: {
  stops: Venue[]; date: string; time: TimeOfDay; mode: TravelMode; onEdit: () => void;
}) {
  const [openQr, setOpenQr] = useState<number | null>(null);
  let t = START_TIMES[time];
  const schedule = stops.map((v, i) => {
    const start = t;
    const end = start + v.duration;
    const next = stops[i + 1];
    if (next) t = end + Math.ceil(travel(next.mins, mode) / 5) * 5;
    return { v, start, end, next };
  });
  const total = stops.reduce((s, v) => s + v.cost, 0);
  const finish = schedule[schedule.length - 1].end;

  return (
    <div className="cpd">
      <LondonMap stops={stops} height={200} />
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
            {next && (
              <div className="cpd-leg">
                <span aria-hidden="true">↓</span>
                <div>
                  <strong>{travel(next.mins, mode)} min {MODE_LABEL[mode]}</strong>
                  <small>or {travel(next.mins, mode === 'Walking' ? 'Transit' : 'Walking')} min {MODE_LABEL[mode === 'Walking' ? 'Transit' : 'Walking']}</small>
                </div>
              </div>
            )}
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

  const available = useMemo(() => VENUES.filter((v) => {
    if (selected.includes(v.id)) return false;
    if (saved === 'fav') return favourites.includes(v.id);
    if (saved === 'wish') return wishlist.includes(v.id);
    if (tier && v.tier !== tier) return false;
    return travel(v.mins, mode) <= maxMins;
  }), [selected, saved, favourites, wishlist, tier, mode, maxMins]);

  const listed = saved ? available : category ? available.filter((v) => v.category === category) : [];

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
    return <PlanReady stops={stops} date={date} time={time} mode={mode} onEdit={() => goTo(false)} />;
  }

  const swapping = stops.find((s) => s.id === swapId);
  const showList = Boolean(saved || category);

  return (
    <div className="cpd">
      <LondonMap stops={stops} nearby={listed} onPick={pickOnMap} />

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
            {Object.keys(MODE_FACTOR).map((m) => <option key={m}>{m}</option>)}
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
                    <Facts v={v} mode={mode} />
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
            <p className="cpd-muted cpd-sub">Pick a category to see venues for your route.</p>
            <div className="cpd-cats">
              {CATEGORIES.map((c) => {
                const count = available.filter((v) => v.category === c.id).length;
                return (
                  <button key={c.id} type="button" className="cpd-cat" disabled={count === 0}
                    style={{ '--tint': c.tint, '--ink': c.ink } as CSSProperties} onClick={() => setCategory(c.id)}>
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
            {listed.map((v) => {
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
                    <Facts v={v} mode={mode} />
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
